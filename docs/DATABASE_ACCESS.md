# Database Access

> Verified 2026-08-29: the WSL tunnel reached database `phaser_june` as role
> `postgres` on PostgreSQL 17.5. Agents, scripts and dev servers use the public
> PgBouncer endpoint in `DATABASE_URL`; the live app connects as `critter_app`
> straight to the db container.

> 2026-09-26 owner handoff: password rotated, SSH keys only, UFW enabled.
> See [hardening status](DEPLOY.md#hardening-status-2026-09-26) for credential
> locations, firewall caveats and remaining tasks. These changes were reported
> by the owner, not independently re-tested during the documentation update.

## Connection map

There is one PostgreSQL server. `db.critterconnect.org` resolves to the Hetzner
host; PostgreSQL itself remains inside its Docker network.

```text
Dev servers, scripts, agents / compatible psql
  └─ TLS ─► db.critterconnect.org:6432 ─► PgBouncer (transaction mode)
                                             └─► 172.18.0.2:5432 PostgreSQL

Live app container (critter_app, deploy/app.env)
  └─ db:5432 on the Docker network ─► PostgreSQL (no PgBouncer, no TLS)

WSL agents / raw PostgreSQL
  └─ 127.0.0.1:55432 ─► SSH to Hetzner:22 ─► 172.18.0.2:5432 PostgreSQL

Windows / QGIS
  └─ 127.0.0.1:5433 ─► separate Windows SSH tunnel ─► PostgreSQL
```

| Port | Scope | Purpose |
|---|---|---|
| 6432 | Public | PgBouncer with TLS; dev servers, scripts, agents, CI |
| 5432 | Docker-internal | Raw PostgreSQL; the live app connects here; not internet-accessible |
| 55432 | WSL loopback | Agent/raw PostgreSQL SSH tunnel |
| 5433 | Windows loopback | Separate QGIS/Windows tunnel |
| 22 | Allowed by host UFW; provider firewall separate | Key-only SSH and tunnel transport |

Repository deployment config sets PgBouncer to **transaction mode**. Do not
depend on connection-wide `SET`, `LISTEN`/`NOTIFY`, session advisory locks, or
session-scoped temporary objects through port 6432. Use the raw tunnel when
server-session affinity matters.

## Choose the route

| Client or task | Route | Tunnel required? |
|---|---|---|
| Live app (container) | critter_app → db:5432 (deploy/app.env) | No |
| Dev server, e2e, npm run content/iucn | DATABASE_URL → port 6432 | No |
| `npm run trace` (bird ranges: `legend` uses no database; `trace` and `measure` read only; `load --target phaser_june_dev\|phaser_june` writes `range_traced`, after asserting the database and role, `critter_dev` or `postgres`) | DATABASE_URL → port 6432 | No |
| Bird reference data (`ref`, dev copy only): `scripts/bird-ref.ts load` rebuilds its four tables, after refusing anything but `phaser_june_dev` as `critter_dev` ([Reference data](#reference-data-ref)) | dev-copy DATABASE_URL → port 6432 | No |
| Human `psql`, PgBouncer-compatible SQL | `./scripts/db` → port 6432 | No |
| Codex/other WSL agents | `127.0.0.1:55432` → raw PostgreSQL | Yes |
| Session-bound SQL, raw imports, recovery | `127.0.0.1:55432` → raw PostgreSQL | Yes |
| Windows/QGIS | Windows-local port 5433 | Separate tunnel |
| Docker/log/config operations | SSH shell | SSH, no SQL forward required |

## Credentials and safety

Always obtain credentials from `DATABASE_URL`; never paste a connection URL,
password, token, or private key into commands, documentation, or logs.
`.env.local` is gitignored.

`.env.local`'s role is `postgres`, a superuser: use it for writes only (content
builds, view refreshes, imports, schema changes; owner, 2026-11-01). Read-only
work uses `critter_reader`
([Read-only work](#read-only-work-critter_reader)). Run writes only when
explicitly authorized, name the affected tables, and use an explicit transaction.

## Direct PgBouncer access

Use the helper for human `psql` work that is compatible with transaction
pooling:

```bash
./scripts/db                                      # interactive shell
./scripts/db "select count(*) from species;"      # one-off query
./scripts/db -f change.sql                        # stop on first SQL error
./scripts/db -1 -f change.sql                     # one transaction
./scripts/db --production -1 -f change.sql        # WSL: same database, through the 55432 tunnel
```

The helper loads `DATABASE_URL` from the environment or `.env.local`, parses it
in memory, and passes discrete `PG*` variables to `psql`. The password is not
placed in process arguments. Non-interactive calls use `-X` and
`ON_ERROR_STOP=1`. Every form reaches the database `DATABASE_URL` names, which
on WSL and the Oracle VPS is the live `phaser_june`.

### `pgbouncer=true`

Do not add `pgbouncer=true` to new URLs. It is not a libpq/`psql` connection
parameter and can break introspection or client startup. The app removes it for
backward compatibility; `scripts/db` ignores it while parsing the URL. Tracked
environment examples intentionally omit it.

The public endpoint currently uses `sslmode=require`. That encrypts traffic but
does not provide the same server-identity guarantee as `verify-full` with a
trusted root certificate.

WSL currently has `psql` 14.23 while the server is PostgreSQL 17.5. Basic SQL
was verified, but use PostgreSQL 17 client tools for `pg_dump`, `pg_restore`,
and other version-sensitive administration.

## WSL agent/raw tunnel

Agents follow the `postgres-tunnel` skill and connect only through
`127.0.0.1:55432`. The working WSL key is `~/.ssh/hetzner-vps`.

In one WSL terminal, start the tunnel and keep that terminal open:

```bash
ssh -N \
  -o ConnectTimeout=10 \
  -o IdentitiesOnly=yes \
  -o ExitOnForwardFailure=yes \
  -o PreferredAuthentications=publickey \
  -i ~/.ssh/hetzner-vps \
  -L 127.0.0.1:55432:172.18.0.2:5432 \
  root@<vps-ip>
```

A successful `ssh -N` session stays silent and occupies the terminal. In a
second WSL terminal, verify the listener:

```bash
ss -ltn '( sport = :55432 )'
pg_isready -h 127.0.0.1 -p 55432 -U postgres -d phaser_june
```

Agents then use the credential-safe helper shipped with the skill:

```bash
node "$HOME/.agents/skills/postgres-tunnel/scripts/psql-tunnel.mjs" \
  -c 'SELECT current_database(), current_user;'
```

The helper preserves the database/user from `DATABASE_URL`, overrides the host
and port to `127.0.0.1:55432`, and disables database TLS only for this local
forward. The SSH channel encrypts traffic to the server. Never apply
`sslmode=disable` to public port 6432.

From the repo, `./scripts/db --production …` and `CLUE_USE_TUNNEL=1 npm run
content|iucn …` (`scripts/connect.ts`) take the same tunnel to the same database.

### Port 22 timeout

If SSH remains silent but `ss` shows no listener, check whether the connection
is still `SYN-SENT`:

```bash
ss -tnp
```

Check both host UFW and the separate Hetzner Firewall. The 2026-09-26 handoff
reports port 22 allowed by UFW; it does not establish the current provider
firewall rules. If a provider TCP/22 source allowlist is still configured, a
changed public IPv4 may cause a timeout. Update that allowlist with the current
egress address as a `/32` source.

```bash
curl -4 https://ifconfig.me/ip
```

Restart the SSH command after changing the rule. A timeout can also indicate a
routing problem or unavailable host, so confirm the listener rather than
assuming silence means success.

### Stale tunnel

`ss` shows the `ssh` listener on 55432 but `psql` fails with "server closed the
connection unexpectedly" and `pg_isready` says "no response": the SSH session
behind the listener has died (sleep, network change) while its process still
holds the port. The terminal still shows the `ssh -N` command, so it looks
alive. Stop it (Ctrl-C) and start it again; the key asks for its passphrase
each time, and it's up once the prompt goes silent. `ps -o etime -p <pid>` (pid
from `ss -ltnp`) tells a fresh session from an old one.

While the tunnel is down, the repo scripts (`npm run content`, `npm run iucn`)
and `./scripts/db` still work: they use `DATABASE_URL` through PgBouncer.
Content builds, range imports and `REFRESH MATERIALIZED VIEW CONCURRENTLY`
(90 s to 2.5 minutes for `clue_match_places`) all ran that way on 2026-09-29.

## Agents on the Oracle VPS

**Since 2026-11-01 (owner's decision), agents on the Oracle box use the live
`phaser_june` through PgBouncer (`db.critterconnect.org:6432`, TLS): as `postgres`
for writes, and since 2026-11-28 as `critter_reader` for reads (below).**
Writes reach real players. (The game itself writes nothing, so an e2e run only reads.) Backups
run nightly; take a fresh dump (`deploy/backup/pg-backup.sh` on the server) before a
schema change or bulk write.

### Read-only work: critter_reader

`critter_reader` (`db/proposals/01-read-only-agent-role.sql`, 2026-11-28) can
read the mapped tables, views and sequences of live `phaser_june` and write none
of them; it can't connect to the dev copy. Its settings are in the Oracle VPS's
`/srv/critter-ai/agent-state/secrets/critter-connect.env.local.read-only` (mode
600, outside git):

```text
DATABASE_URL=postgres://critter_reader:<password>@db.critterconnect.org:6432/phaser_june?sslmode=require
```

Load it so that a failed load stops: `scripts/db` otherwise falls back to
`.env.local`, which is `postgres`, and the role protects nothing.

```bash
( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.read-only || exit 1; set +a
  : "${DATABASE_URL:?read-only settings not loaded}"
  [ "$(./scripts/db -tA -F/ -c 'select current_user, current_database()')" = critter_reader/phaser_june ] ||
    { echo 'FAIL: not critter_reader on phaser_june'; exit 1; }
  ./scripts/db -f <query file> )
```

Query files keep `BEGIN TRANSACTION READ ONLY`. No session-level `SET`: through
PgBouncer's transaction pooling it reaches the next client; use `SET LOCAL` inside
the query file's transaction. A table added later stays closed to the role until
someone grants it (`GRANT SELECT ON <schema.table> TO critter_reader;`). Rotating
its password: that file's header.

`db/proposals/06-traced-ranges.sql` grants it `SELECT` on the new `range_traced`
and `range_polygons` (and again on the two materialized views it recreates), so
it reads 13 mapped relations once that proposal runs on live (live: pending H27).
Until then, a read of either object as `critter_reader` fails on live with
"relation does not exist" (`docs/DATABASE_SCHEMA.md#traced-ranges-public`).

### The dev copy

CI's e2e job connects to the copy below as `critter_dev` (GitHub secret
`E2E_DATABASE_URL`), so a schema change the app reads must reach `phaser_june_dev`
too, or that job goes red. The refresh steps are below.

This part describes the scrubbed copy they used before: role
`critter_dev` on database `phaser_june_dev`, which still exists. It has no player
identities, and its settings are kept on the Oracle box if agents go back to it. Port 55432 and
the `postgres-tunnel` skill are WSL-only. How the VPS itself runs lives in its
ops repo.

Its settings (the Oracle box's `.env.local` before 2026-11-01, now the dev-copy file below):

```text
DATABASE_URL=postgres://critter_dev:<password>@db.critterconnect.org:6432/phaser_june_dev?sslmode=require
```

The role's login was set 2026-10-18. Its password is in the Oracle VPS's
`/srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy` (the old
`.env.local` above, kept outside git; agents export it in a subshell that first checks
`current_database()` is `phaser_june_dev`) and in CI's `E2E_DATABASE_URL` secret
(rotate: `\password critter_dev`, then update both). The live app connects as
`critter_app` straight to the db container, not through PgBouncer (seen
2026-10-18 from its client address), so a PgBouncer restart doesn't touch it.

#### Reference data (`ref`)

Schema `ref` on the dev copy holds bird reference data for choosing birds and
drafting profiles (plan `plans/2026-12-06-cc-birds-list.md`): `birdlife_checklist`
(BirdLife's Data Zone checklist), `avonet_birdlife` and `avonet_crosswalk` (AVONET's
traits and its BirdLife-to-eBird crosswalk), and `ebird_taxonomy` (eBird's 2021 and
2026 species lists). Each table's comment names its file and terms. The app, the
content build and the tests never read it, and it exists only on `phaser_june_dev`.
The files stay outside git in the Oracle VPS's `/srv/critter-ai/agent-state/data/birds/`
(their terms forbid redistribution); `scripts/bird-ref.ts` names them.

A refresh (Runbook step 1) wipes it: reload it after step 2. Reload, from the repo
on the Oracle box, with the copy's settings exported (it refuses without them or
with another `--target`, and inside its transaction unless it is connected to
`phaser_june_dev` as `critter_dev`). Each run drops and rebuilds only its four
tables, in one transaction, and prints one count per table:

```bash
( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy || exit 1; set +a
  [ "$(./scripts/db -tA -F/ -c 'select current_user, current_database()')" = critter_dev/phaser_june_dev ] || exit 1
  node scripts/run-typescript.mjs scripts/bird-ref.ts load /srv/critter-ai/agent-state/data/birds --target phaser_june_dev )
```

### Runbook

Steps 1 and 3 run on the Hetzner host (`pg_dump` 17 lives in the container),
step 2 from WSL through the tunnel. To refresh the copy later, repeat 1–2.

1. Copy prod. The copy is created closed to PUBLIC before the restore brings in
   live's grants, so no live-only role (`critter_app`, `critter_reader`) gets a
   session in it; each `-c` runs on its own, as `CREATE DATABASE` needs:

   ```bash
   docker exec postgis dropdb -U postgres --if-exists phaser_june_dev
   docker exec postgis psql -X -q -v ON_ERROR_STOP=1 -U postgres -d postgres \
     -c 'CREATE DATABASE phaser_june_dev ALLOW_CONNECTIONS false' \
     -c 'REVOKE CONNECT ON DATABASE phaser_june_dev FROM PUBLIC' \
     -c 'ALTER DATABASE phaser_june_dev ALLOW_CONNECTIONS true'
   docker exec postgis sh -c 'pg_dump -U postgres phaser_june | psql -q -v ON_ERROR_STOP=1 -U postgres -d phaser_june_dev'
   ```

2. `deploy/db/dev-role.sql`: removes player identities from the copy, hands it
   to `critter_dev`, grants prod's connecting roles explicitly, then closes prod
   to PUBLIC, and repeats the close of the copy to PUBLIC.

   ```bash
   node "$HOME/.agents/skills/postgres-tunnel/scripts/psql-tunnel.mjs" -f deploy/db/dev-role.sql
   ```

3. Once only (done 2026-10-19, backup `docker-compose.yml.bak-20261019`),
   PgBouncer: in `/opt/postgis/docker-compose.yml` replace the `pgbouncer`
   service's `DATABASE_URL` with `DATABASE_URLS` as in the repo copy, then
   recreate it. `restart` keeps the old config; `--no-deps` keeps compose from
   recreating `postgis` too (its config changed since it last started):

   ```bash
   cd /opt/postgis && docker compose up -d --no-deps pgbouncer
   docker exec pgbouncer grep -A3 '^\[databases\]' /etc/pgbouncer/pgbouncer.ini
   # phaser_june = host=db port=5432 auth_user=postgres
   # phaser_june_dev = host=db port=5432 auth_user=postgres
   ```

4. Checks:

   ```bash
   # live game: 200, and the round loads at https://play.critterconnect.org/explore
   curl -s -o /dev/null -w '%{http_code}\n' https://play.critterconnect.org/api/clue-game/pool/
   # On the Oracle box, from the repo, with the copy's settings (never .env.local: that is the
   # live database as postgres). Prints OK, or FAIL and exits 1.
   ( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy || exit 1; set +a
     : "${DATABASE_URL:?dev-copy settings not loaded}"
     # critter_dev reaches the copy...
     [ "$(./scripts/db -tA -F/ -c 'select current_user, current_database()')" = critter_dev/phaser_june_dev ] \
       || { echo 'FAIL: not critter_dev on phaser_june_dev'; exit 1; }
     ./scripts/db -tA -c 'select count(*) from species'
     # ...but not prod
     out=$(DATABASE_URL=${DATABASE_URL/\/phaser_june_dev//phaser_june} ./scripts/db -tA -c 'select 1' 2>&1) \
       && { echo 'FAIL: critter_dev reached phaser_june'; exit 1; }
     case $out in *'permission denied for database "phaser_june"'*) echo OK ;; *) echo "FAIL: ${out%%$'\n'*}"; exit 1 ;; esac )
   ```

## Windows/QGIS

Windows/QGIS uses its own Windows-local tunnel on port 5433. WSL agents must
not use it, and Windows `127.0.0.1` listeners should not be assumed reachable
from WSL.

The saved QGIS database password still needs updating after the 2026-09-26
rotation. Obtain it privately from `.env.local`'s `DATABASE_URL`; URL-decode
the password component if percent-encoded. See the hardening status for SSH
key passphrase tasks affecting both WSL and Windows copies.

## Deletion requests

Requests arrive at `privacy@critterconnect.org`, a Namecheap mail forward that reaches the owner (owner, 2026-11-14).
Agents can't read that mailbox; the owner answers and runs these steps.

**What the game keeps about a player now: nothing that names them.** No accounts, names or emails. The game's code
sends only GET requests (`src/lib/getJson.ts`). `deploy/Caddyfile` has no `log` directive, so Caddy writes no access
log; it still logs a request it can't pass to the app (a 502 while a deploy restarts it, say) with the client's IP
address and user agent, in `docker logs caddy`. The app's own logs are the API routes' `console.error` lines: an
error, no IP or player. The Field Journal is in the player's browser; clearing its data for play.critterconnect.org
deletes it. So for anyone who never had an account, nothing we hold can be found from their email: say so.

**The old rows are out of the live database.** Until early October 2026 it kept accounts (a Clerk user id; no email)
and the rounds played with or without one (the newest 2026-10-01); the accounts were the owner's own test accounts
(owner, 2026-11-14). M13 (`agent/db-retire`) renamed both tables out of the app's reach on 2026-11-15 and dropped them
on 2026-11-15, live and in the dev copy `phaser_june_dev`, so neither holds anything about any player. Dumps taken
before the drop still hold them until they age out, by 2027-01-12 (Copies, below). For a request about an
account, say so, and delete the user in Clerk's dashboard if it is still there.

**Copies.** A dump ages out only while the job that prunes it runs and succeeds. The game server's nightly
`deploy/backup/pg-backup.sh` deletes daily dumps after 14 days and weekly ones after 56, and nothing on a night its
dump fails; an `OFFSITE` mirror, if set, follows only when that run's `rsync --delete` succeeds. The Oracle VPS's
`/srv/critter-ai/ops/bin/game-backup-pull` keeps the newest 3 and drops older ones only when it copies a new one. So,
while those jobs run, the account is in none of their finished `*.dump` files about 8 weeks after the deletion. A
failed or killed backup run leaves its `daily/*.dump.partial`, which no job prunes (both prunes match `*.dump` only)
and the mirror copies. So after a deletion, delete any `*.partial` on the game server
(`ssh play.critterconnect.org 'find /var/backups/critter-connect -name "*.partial"'`); the next successful run's
`rsync --delete` drops them from `OFFSITE`. A killed pull can likewise leave `*.part` in the Oracle VPS's
`agent-state/game-backups/`. A dump copied elsewhere by hand stays until someone deletes it. These steps never restore or edit a dump.
If one taken before 2026-11-15 22:21 UTC is ever restored, it brings the two player tables back (and, from
before 21:23 UTC that day, the app's write grants on them): right after the restore, run `deploy/db/app-role.sql`, which
takes back every grant but the app's reads, and, on `phaser_june`, the `DROP TABLE IF EXISTS` line of
`deploy/db/dev-role.sql` (a dev-copy refresh runs it on the copy by itself).

## Related

- `AGENTS.md` — authoritative agent policy
- `db/schema.sql` — the tables and views the app uses
- `docs/DATABASE_SCHEMA.md` — the live database's objects, readers, roles, grants and dev-copy drift; ERD `docs/schema/`; check `db/analysis/schema-check.sql`
- `docs/DRIZZLE_ORM_GUIDE.md` — Drizzle client and queries
- [PostgreSQL 17 `psql`](https://www.postgresql.org/docs/17/app-psql.html)
- [PostgreSQL 17 libpq connections](https://www.postgresql.org/docs/17/libpq-connect.html)
- [PostgreSQL SSH tunnels](https://www.postgresql.org/docs/17/ssh-tunnels.html)
- [PgBouncer configuration](https://github.com/pgbouncer/pgbouncer/blob/master/doc/config.md)
