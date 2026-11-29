---
mission: cc-schema-apply
project: critter-connect
branch: agent/cc-schema-apply
status: done
started: 2026-11-28 20:40 UTC
---

# Mission: Apply the schema map's five database proposals, read-only agent login included (Critter Connect, H23)

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


<!-- Start: mission start critter-connect /srv/critter-ai/agent-state/missions/briefs/2026-11-28-cc-schema-apply.md --skills db -->

### Goal

The owner approved all five draft proposals that `cc-schema-map` left in `db/proposals/` (handoff H23, answered 2026-11-28; Notes). This mission runs them on the live `phaser_june`, and on the dev copy `phaser_june_dev` where a proposal says so, finishes the parts each one leaves for later, and brings the repo's schema files and docs in line. Players see no change. When it's done:

1. **P01 is in use, not just created.** The role `critter_reader` exists with the grants `01-read-only-agent-role.sql` gives it, has a password and `LOGIN`, and the settings file `/srv/critter-ai/agent-state/secrets/critter-connect.env.local.read-only` (mode 600) holds its `DATABASE_URL` through PgBouncer (`db.critterconnect.org:6432/phaser_june`, `sslmode=require`). The agent does what the draft leaves to the owner (password, `LOGIN`, file); the owner does nothing. Through that file, by the guarded subshell in P01's header:
   - `select current_user` prints `critter_reader`, and reads of the mapped tables work (`select count(*) from species` gives the live count);
   - a write is refused: an `INSERT` into `species` and a `CREATE TABLE public.…`, each in a transaction that would roll back anyway, both fail with a permission error (also after `SET default_transaction_read_only = off`);
   - after P05, `CREATE TEMP TABLE` fails too;
   - connecting to `phaser_june_dev` as `critter_reader` fails.
2. **P02 to P05 are applied** on every database their headers name, dev copy first: 4 redundant indexes dropped (P02), 3 unread timestamp columns dropped (P03), `pgcrypto` and `uuid-ossp` dropped (P04), PUBLIC's `TEMPORARY` on `phaser_june` revoked (P05). Each file's own post-checks pass on each database it ran on.
3. **The repo describes the result.** Each proposal's "Same later change" lines are done:
   - `db/schema.sql` loses the four `CREATE INDEX` lines, the three columns and the two extensions (its header lists the extensions that stay);
   - `init/01-extensions.sql` and `init/README.md` lose the two extensions;
   - `deploy/db/dev-role.sql` gains `REVOKE CONNECT ON DATABASE phaser_june_dev FROM PUBLIC`, and `deploy/db/app-role.sql` gains `REVOKE TEMPORARY ON DATABASE phaser_june FROM PUBLIC`, so a refreshed copy or a restore keeps them (edited, never run);
   - `docs/DATABASE_SCHEMA.md` (roles and grants, indexes, columns, extensions; findings F1 and F3 to F6 marked done with the date) and the ERD in `docs/schema/` (source `.mmd` and the light and dark renders, redrawn with diagram-design) match;
   - `docs/DATABASE_ACCESS.md` gives read-only work the `critter_reader` route, with P01's guarded subshell, and says writes keep using `postgres`;
   - each proposal file stays where it is, with its `DRAFT: not applied` line replaced by what ran where and when (UTC), so its rollback stays at hand.
4. **Live, the dev copy and the files agree.** `db/analysis/schema-check.sql` exits 0 (same) against the live database on the final commit, and against the dev copy with only the drift kinds `docs/DATABASE_SCHEMA.md` already lists for it.

### Why

Every agent and script logs in to the live game database as the superuser `postgres`, so a read-only task stays read-only only because its query file says so. A login that can't write makes the database enforce it. The other four are cleanup the map found, so `db/schema.sql` and the map describe only what the game uses. The owner wants all of it done by agents, with no step left for him.

### Scope

In:
- **The live `phaser_june` and the dev copy `phaser_june_dev`:** only the five proposal files (after the fixes under Decision rules), the statements that give `critter_reader` its password and `LOGIN`, the read-only tests in Goal 1, and a proposal's own rollback if a check fails.
- `db/proposals/*.sql`, `db/schema.sql`, `db/analysis/schema-check.sql` (only if it must learn the new role or ACLs to compare them)
- `init/01-extensions.sql`, `init/README.md`, `deploy/db/app-role.sql`, `deploy/db/dev-role.sql`
- `docs/DATABASE_SCHEMA.md`, `docs/schema/*`, `docs/DATABASE_ACCESS.md`; in `AGENTS.md`, `docs/DEPLOY.md` and `docs/DRIZZLE_ORM_GUIDE.md`, only lines the changes make false
- `/srv/critter-ai/agent-state/secrets/critter-connect.env.local.read-only` (new, mode 600)
- The handoff file `/srv/critter-ai/handoff/critter-connect.md`: close H23; new items only where a Decision rule says so

Out:
- **Any other database object or statement:** no other table, index, view, grant, role or row, live or dev copy. No content build, view refresh, `VACUUM`, import or dev-copy refresh (`dropdb`/`pg_dump`). `app-role.sql` and `dev-role.sql` are edited, never run.
- The large-object functions P01's header describes (`lo_create` and the rest): left open, as the draft says. Say so in the Summary.
- F2, the clue and fact id rule: the owner answered `later`.
- `src/`, `scripts/`, `tests/`, `db/content/`, `.github/`, `docker-compose.yml`, PgBouncer and the rest of the Hetzner server's setup, `deploy/backup/pg-backup.sh`, the untracked `.env.local` (its stale comment stays), and the ops repo (the control room updates the server map in `~/AGENTS.md` after the release, from the Summary).

### Definition of done

- **Baseline, before any write:** run `schema-check.sql` live and on the dev copy, the `datacl` of both databases, the `aclexplode` grant inventory for `critter_app`, `critter_dev` and PUBLIC on both, and the extension and index lists; record them in the plan (numbered query files and their output in `/srv/critter-ai/agent-state/missions/cc-schema-apply/queries/`, as `cc-schema-map` did). Save `/api/places/` (`jq -S .`) and the `species`, `clues` and `facts` lengths of `/api/clue-game/pool/` to `/srv/critter-ai/agent-state/missions/cc-schema-apply/`. Run one baseline `npm run e2e:fresh` against the dev copy (block below) and record its check count. If live differs from what a proposal's pre-checks expect, Decision rules say what to do.
- **Before each live write:** a fresh dump, `ssh play.critterconnect.org /opt/critter-connect/deploy/backup/pg-backup.sh`, confirmed in `ssh play.critterconnect.org "ls -l /var/backups/critter-connect/daily"`. Before the first live write, also run `/srv/critter-ai/ops/bin/game-backup-pull` and check that `pull.log` says it copied that file. One dump may cover several writes run back to back in one session.
- **How writes run:** each proposal's header gives its commands, with its target guard (`-v target=…`). The dev copy goes first wherever the header names it. Live writes run outside 03:00–04:45 UTC (the nightly dump and its pull), one at a time, and never while an E2E or a dev-copy write runs. **Never print a connection string or password:** don't `cat` an env file, and use no `set -x`, `env` or `echo` of a URL (handoff H9 records passwords printed before).
- **After every write,** on each database it touched: its post-checks pass; `bash deploy/check.sh` passes; `/api/places/` equals the saved copy and the three pool lengths are unchanged. After each proposal's dev-copy run, and before its live run, one `npm run e2e:fresh` passes against the dev copy with the baseline's check count. A network blip may be retried twice, a minute apart. Any other failure runs that proposal's rollback on that database (Decision rules).
- **E2E runs only against the dev copy:**
  ```
  ( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy || exit 1; set +a
    [ "$(psql "$DATABASE_URL" -tAc 'select current_database()')" = phaser_june_dev ] || exit 1
    CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:fresh )
  ```
  Keep the baseline and final runs' artifacts in `/srv/critter-ai/agent-state/missions/cc-schema-apply/`.
- **On the final commit:** `npm run typecheck`, `npm run lint` and `npm test` exit 0; a final `npm run e2e:fresh` against the dev copy passes with the baseline's check count; Goal 1's tests pass again through the read-only file; Goal 4's checks pass; the ERD source parses and its renders show the same tables and columns as `db/schema.sql`; `git diff --stat origin/main` touches only files Scope lists.
- **Reviews:** the usual Fable and Astra architecture reviews. At the end, Astra's code review (`## Code review (Astra)`), then, once its fix steps are done, a Gemini 4 Neon (High) code review under `## Code review (Gemini)` with `gemini-review --code origin/main <plan>` (ops `docs/missions.md`, "Gemini final review"). Real MUST-FIX items from either become steps. Neither reviewer connects to a database; they read the query logs.
- **Handoff:** H23 set to `closed` and moved to Closed, with a "Picked up" line saying what ran where, the commit and the dumps used.
- **The Summary contains:**
  - per proposal: where it ran, the UTC commit times, the dump file it relied on, and its post-check results;
  - how an agent does read-only work from now on: the settings file and P01's guarded subshell, ready to copy into the ops server map;
  - what stays open: large objects (P01's header), F2 (`later`);
  - whether the owner needs a production content build (expected: no);
  - the mission's cost (`mission usage`).
- **Release:** critter-connect's release rules (CI's `check` job must pass, a failed `e2e` job is rerun once and then reported, a failed deploy or smoke test is reverted and redeployed). The deploy ships no database change, so a failed smoke test means a code revert, never a database rollback.

### Decision rules

- **The drafts are the plan.** Change a proposal only to fix a real review finding or a pre-check that fails for a reason the draft didn't foresee, and never widen what it changes. First fold in the two suggestions `cc-schema-map` left for when a proposal is picked (Notes).
- **Proposals are independent.** If one's pre-checks fail, or one fails a check after its write and its rollback ran, record it, add one handoff item with the evidence (`Blocks: nothing`), and go on with the others. P05 completes P01 but doesn't depend on it.
- **The password, generated by the agent and never shown:**
  - Generate it on the VPS (at least 32 random characters, safe in a URL, e.g. `openssl rand -hex 24`) straight into the settings file, mode 600, without printing it.
  - Set it on the role as a SCRAM-SHA-256 verifier computed on the VPS, never as plain text in a SQL statement: `pg_stat_statements` is installed and would keep the statement's text, and so might the server log. psql's `\password` needs a terminal, so compute the verifier with a short script (RFC 5802/7677: PBKDF2-SHA-256, 4096 iterations, a random 16-byte salt) and send `ALTER ROLE critter_reader PASSWORD 'SCRAM-SHA-256$4096:…'`. Then `ALTER ROLE critter_reader LOGIN`.
  - Run both as `postgres` on `phaser_june`, through `scripts/db`, after P01's post-checks.
- **If PgBouncer refuses `critter_reader`'s login:** don't touch PgBouncer or the server (out of scope). Set the role back to `NOLOGIN`, delete the settings file, record what PgBouncer said, and add a handoff item. The role and its grants stay.
- **P04's dev-copy route** (`./scripts/db -d phaser_june_dev …` as `postgres`) is untested. If it lands anywhere else, its guard stops it; then find a route that names `phaser_june_dev` explicitly, and never weaken the guard.
- The mission may choose the order of the five, within the rules above.

### Notes

- **The owner's answers to H23 (2026-11-28):** P01 to P05 apply. For P01, an agent generates the password, sets `LOGIN` and writes the settings file. P04: no tool of his outside the repo (QGIS, ArcGIS, saved queries) calls `uuid_generate_v4()`, `crypt()` or `digest()`. F2: later. They're written in H23 with `Status: done`.
- **Two suggestions left for when a proposal is picked** (`cc-schema-map`'s Summary, "Left as suggestions"): Astra SC1, P02's guard checks the covering unique indexes by name, not by their columns; Gemini SC3, P01's `writes_none` post-check could also cover PostgreSQL 17's `MAINTAIN` privilege and foreign tables.
- **Who does what:** the mission runs with `--skills db`. In the Architecture stage, the `db-designer` subagent checks the five proposals against the live database (read-only) and owns the `docs/DATABASE_SCHEMA.md` and ERD changes; the mission sessions run the writes. `db-designer` sets diagram-design's dials itself and never asks.
- **Facts:**
  - Live is PostgreSQL 17.5 with PostGIS 3.5.2 on Hetzner. Both databases are reached through PgBouncer (`AUTH_TYPE: scram-sha-256` with an `auth_user`, `docker-compose.yml`), which routes `phaser_june` and `phaser_june_dev`.
  - `.env.local` is the live database as `postgres`, and `scripts/db` falls back to it whenever `DATABASE_URL` isn't exported, so load every other settings file with `|| exit 1`.
  - Roles are cluster-wide: `critter_reader` will exist in both databases' catalogs, and P01's `REVOKE CONNECT … FROM PUBLIC` on `phaser_june_dev` is what keeps it out of the copy. CI's e2e connects to the copy as `critter_dev`, its owner, which that revoke doesn't affect.
  - `ssh play.critterconnect.org` logs in as root with `~/.ssh/critter-deploy`. The Oracle VPS's `pg_restore` is version 16 and can't read the version 17 dumps; use `docker exec -i postgis pg_restore --list` on Hetzner if a dump needs checking.
  - The game itself writes nothing to the database, so an E2E run only reads.
- `cc-schema-map`'s plan (`plans/2026-11-26-cc-schema-map.md`), `docs/DATABASE_SCHEMA.md` and its query logs in `/srv/critter-ai/agent-state/missions/cc-schema-map/queries/` hold the evidence behind each proposal. `db-retire`'s plan (`plans/2026-11-15-db-retire.md`) is a worked example of guarded live writes with dumps, dev copy first.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

## Baseline

From `8a52edcd` (branch `agent/cc-schema-apply`, on `origin/main` `84b3ba56`; live `version.txt` = `84b3ba56`), 2026-11-28 ~20:45 UTC. No database write. State folder `S=/srv/critter-ai/agent-state/missions/cc-schema-apply`; query files and outputs in `$S/queries/` [NN].

- Install: `node_modules` present, `npm ls --depth=0` clean. Migrate: n/a (no migration history; `db/schema.sql` is never run).
- `npm run typecheck`: pass. `npm run lint`: exit 0. `npm test`: 186/186 pass.
- `npm run e2e:fresh` against the dev copy (the brief's guarded subshell, `current_database() = phaser_june_dev`): **1563/1563** checks pass, seed 7. Artifact `$S/e2e-baseline/` (`report.json`, screenshots, `run.log`). Every later e2e must reach 1563.
- `bash deploy/check.sh`: pass. API snapshots: `$S/places-baseline.json` (`/api/places/`, `jq -S .`, sha256 `e724c6b6…`), `$S/pool-lengths-baseline.json` (`{"species":76,"clues":3653,"facts":491}`).
- **[01] live / [02] dev `schema-check.sql`** (origin/main's file plus a database guard; `-qAt`): 372 / 371 lines, both exit 0. Diff = only the drift `docs/DATABASE_SCHEMA.md` lists: owners (`critter_dev` on the copy: 2 schemas, 16 relations) and the database grants (live `PUBLIC TEMPORARY` + `critter_app CONNECT`; copy `PUBLIC CONNECT,TEMPORARY`).
- **[03] live / [04] dev inventory** (read only):
  - `datacl`: `phaser_june` `{=T/postgres,postgres=CTc/postgres,critter_app=c/postgres}`; `phaser_june_dev` NULL (default: `=Tc/critter_dev,critter_dev=CTc/critter_dev`), so PUBLIC can connect to the copy today.
  - Roles (non-`pg_`): `critter_app` (login, `statement_timeout=15s`), `critter_dev` (login, `60s`), `postgres` (super). No `critter_reader`.
  - Grants: PUBLIC: CONNECT/TEMPORARY on 5 databases' defaults, EXECUTE on 824 functions, SELECT on `spatial_ref_sys` + 4 extension views, USAGE on `public`. `critter_app`: CONNECT `phaser_june`, USAGE `public`, SELECT on `species`, `species_deduction_clues`, `species_facts`, `content_sources`, both matviews (same in the copy, copied by its refresh). `critter_dev`: owner on the copy (CONNECT/CREATE/TEMPORARY, all on 48 relations, 4 schemas).
  - Extensions (both): `pg_stat_statements 1.11`, `pgcrypto 1.3`, `plpgsql 1.0`, `postgis 3.5.2`, `uuid-ossp 1.1`. Large objects: 0.
  - Indexes (both): 26 in the three schemas, the 4 redundant ones among them.
  - Rows (both): 76 species, 3653 clues, 491 facts.
- **Each proposal's pre-checks, read as booleans** ([03] live, [04] dev: identical): P01 copy exists t, role absent t, `dev_public_connect_before` t; P02 redundant 4 of 4, covering unique valid 2 of 2; P03 columns 3 of 3, dependents 0; P04 extensions 2 of 2 (46 members), outside dependents 0; P05 `critter_app` TEMPORARY t (via PUBLIC), `postgres` t. **Live matches every draft's expectation**: no Decision rule triggered.

## Architecture

From `architect`, 2026-11-28, on `5d24e455` (fetched; `origin/main` = `84b3ba56`). Read: the five proposals, `$S/p01-finish/`, `scripts/db`, `deploy/db/*.sql`, `db/schema.sql`, `db/analysis/schema-check.sql`, `docker-compose.yml`, `deploy/backup/pg-backup.sh`, `docs/DEPLOY.md`, `docs/DATABASE_ACCESS.md`, and db-retire's state-folder tools. No database touched. The Data model below (db-designer) holds the per-proposal evidence and the exact edits; this part reviews them and gives the order of work. The Data model's Order gives P02 to P04 a live dump each, and its Target design gives the end state of the database. Where the Order differs from the Units below, the Units take precedence (AD4). **Revised** 2026-11-28 on `b74b845e` after the Fable and Astra reviews (each item in Revision notes): psql's exit status and `state.sql` decide what committed (AD2), the copy follows live when live skips a proposal (AD3, U5r, AD9), every write gets the brief's smoke check and its rollback rule (AD10), Goal 1 follows what P01 and P05 actually left (AD11), and the refresh runbook creates the copy closed (finding 9).

### Findings

Ranked by impact.

1. **MUST-FIX (draft): `reader-login.mjs sql` writes the verifier to stdout** (`$S/p01-finish/reader-login.mjs:5-7, 55-66`).
   - The only thing that keeps it out of the session transcript, which the runner stores, is the operator's `| ./scripts/db -f -`. A forgotten pipe or a `| tee` would put it there for good.
   - The verifier counts as login material: with its StoredKey, one captured SCRAM exchange gives the ClientKey (RFC 5802 §9).
   - It breaks fail-safe design and the spirit of the brief's never-print rule.
   - **Fix:** replace `sql` with `apply <file>`. It runs the self-test, builds the same SQL, and gives it to psql itself: `spawnSync(<worktree>/scripts/db, ['-v', 'VERBOSITY=sqlstate', '-f', '-'], { input: sql, stdio: ['pipe', 'inherit', 'inherit'], env: <process.env without DATABASE_URL> })`, and exits with psql's status (AD2). Then no mode writes a secret to stdout.
   - The SQL's own guard (`postgres` on `phaser_june`) stays the real guard. psql echoes no statement text (no `-a`/`-e`), and with `VERBOSITY=sqlstate` an error prints only its SQLSTATE, so not even a syntax error can quote the verifier (Fable SC1); the helper's format regex stays as a second guard.
2. **Goal 1's write tests can't show a permission error under the role's default, and the brief's `SET` would leak.** D4 holds, and transaction pooling makes it worse (`docker-compose.yml:52`, `POOL_MODE: transaction`).
   - Under `default_transaction_read_only = on`, Postgres refuses an `INSERT` or `CREATE` with 25006 before it checks privileges.
   - A bare `SET default_transaction_read_only = off` runs as its own transaction on some server connection, and the next transaction may land on another one.
   - Worse, the connection it ran on keeps `off` for the next `critter_reader` client: in transaction mode PgBouncer runs no `server_reset_query`. The brief's literal test is unreliable, and it would weaken the next agent's default.
   - Decided in **AD1**. The draft `reader-tests.sql` is right, with two edits:
     - It prints the species count but doesn't check it. Pass `-v species_live=<n>` and assert `count(*) = :species_live`. `<n>` is read as `postgres` just before (`env -u DATABASE_URL ./scripts/db -tAc 'select count(*) from species'`, a read).
     - The copy-refused case is a separate shell snippet (Data model). Put both in one script, `$S/p01-finish/reader-check.sh` (it takes the phase from P05's committed state, AD11), so the final Verification reruns the identical test. Exit 0 means Goal 1 passes.
   - Leave 15 s between two runs of the copy case. PgBouncer's `server_login_retry` may answer a quick repeat with a cached error.
3. **The guards and the window live only in prose.**
   - About 15 database runs are ahead: the proposals on each database, the login, the tests, any rollback and the final checks. Each would retype one of four env and guard snippets: the brief's e2e block, the headers' dev block, P04's `-d` route and P01's reader subshell.
   - Nothing enforces 03:00–04:45 UTC or the dump confirmation. A wrong-database run is still stopped by each file's `guard_target`, but those two rules have no guard.
   - db-retire solved exactly this with state-folder tools that carried 5 live writes (`plans/2026-11-15-db-retire.md:534-570`; `/srv/critter-ai/agent-state/missions/db-retire/{db,offpeak,dump,live-check,places}.sh`).
   - **Fix (DRY, an established interface):** copy them and adapt the paths (Toolkit, below).
4. **The db-designer's proposal edits are right, and none widens a change.** Checked against the files:
   - D1, `writes_none` gains `MAINTAIN` and relkind `f` (`01:90-96`; PG17 syntax, and live is 17.5);
   - D2, `plain_nologin` (`01:82-83`);
   - D3, the header (`01:30-38`, `127-128`);
   - SC1, the covering indexes matched by full definition (`02:49-51`);
   - D6, `both_installed` (`04:40`);
   - line 1's `Applied:`.

   Two additions to D3, both in the Data model's header text: for the next rotation, P01's header names the helper's VPS path (`$S/p01-finish/reader-login.mjs`) beside the method, keeps `\password critter_reader` at a terminal as the route that needs no helper (psql hashes the password on the client, so only a verifier reaches the server; Fable MISSED 3), and says that "PgBouncer may keep the old secret for a pool it already holds; a refused login right after a rotation needs a PgBouncer reload (owner)".
5. **P01 without default privileges is correct.**
   - Nothing routine recreates a relation:
     - the content build upserts and deletes rows (`scripts/content.ts:28-37`);
     - `scripts/import-natural-earth.mjs:62` truncates;
     - `scripts/iucn.ts` inserts;
     - `REFRESH MATERIALIZED VIEW` keeps grants.
   - So the reader's 16 grants survive every routine job, and a new table stays closed and fails loud (42501) until someone grants it.
   - Default privileges would be a grant outside P01, and would open future tables by default.
6. **Adding `critter_reader` to `db/schema.sql:246-253`'s DO block is correct.**
   - The block covers one case: someone recreates a view from this file's text, which drops the view's grants.
   - After P01, live grants the reader SELECT on both materialized views, so the block must give both roles their read back. Use a second `IF EXISTS … critter_reader` in the same form, and make the comment name both roles.
   - This doesn't make `schema.sql` the record of the reader's grants. P01 is that record: no rerunnable reader file exists, and Scope adds none.
7. **P01 makes `docs/DEPLOY.md:110` false, and the designer's replacement is right in substance.**
   - After P01, the dump GRANTs to `critter_reader`, and pg_restore reports an error for each GRANT to a missing role.
   - A plain `pg_dump -Fc` (`pg-backup.sh:20`) carries neither the database ACL nor role settings.
   - Keep it one step:
     - before the restore: `CREATE ROLE critter_app NOLOGIN; CREATE ROLE critter_reader NOLOGIN;`;
     - after it: `app-role.sql`, which now also revokes PUBLIC's TEMPORARY, so P05 needs nothing more here;
     - then P01's statements from `GRANT CONNECT ON DATABASE phaser_june` through `ALTER ROLE critter_reader SET statement_timeout`, rerun as they stand (pointing at P01 rather than copying them, DRY). A dump from before P01, such as U1's own, holds none of the reader's schema and table grants, and each statement is safe to repeat (Astra SC1);
     - then its login "as `db/proposals/01-read-only-agent-role.sql`'s header says", and a mapped-table read through the read-only file (`select count(*) from species`) before reader access counts as restored.
8. **`schema-check.sql` needs no code change, but one comment clause becomes false.**
   - Its role section prints only roles that hold a grant (`schema-check.sql:139-141`). The copy holds none of the reader's grants, so the reader's 20 lines show on live only, with no code change.
   - Lines 6-7 ("owners and the database's grants differ by design; anything else is drift") are then false.
   - **Fix (DRY):** point at the one list rather than repeat it: "…and diff the two outputs: they differ only in the ways docs/DATABASE_SCHEMA.md#dev-copy-phaser_june_dev lists; anything else is drift." See AD6.
9. **`docs/DATABASE_ACCESS.md` needs four things beyond the designer's list:**
   - The bold opening of "Agents on the Oracle VPS" (`:184-186`) says agents "use the live `phaser_june` as `postgres`". It becomes: as `postgres` for writes, as `critter_reader` for reads.
   - The new reader subsection adds: "no session-level `SET`: through transaction pooling it reaches the next client; use `SET LOCAL` inside the query file's transaction".
   - The rewrite of `:64-67` keeps "Run writes only when explicitly authorized, name the affected tables, and use an explicit transaction."
   - **The refresh runbook opens the copy to the reader while it restores live's grants** (`:219-225`, Astra MF1). `createdb` gives PUBLIC CONNECT; after P01 the dump grants `critter_reader` SELECT on the mapped tables; and a session admitted before step 2's `dev-role.sql` keeps its connection after the REVOKE, because CONNECT is checked only when a session starts. `dev-role.sql`'s new REVOKE (Goal 3) closes the door too late. **Fix (docs only; the mission refreshes nothing):** step 1 creates the copy with connections off, closes it to PUBLIC from the maintenance database, then opens it for the restore:

     ```bash
     docker exec postgis dropdb -U postgres --if-exists phaser_june_dev
     docker exec postgis psql -X -q -v ON_ERROR_STOP=1 -U postgres -d postgres \
       -c 'CREATE DATABASE phaser_june_dev ALLOW_CONNECTIONS false' \
       -c 'REVOKE CONNECT ON DATABASE phaser_june_dev FROM PUBLIC' \
       -c 'ALTER DATABASE phaser_june_dev ALLOW_CONNECTIONS true'
     docker exec postgis sh -c 'pg_dump -U postgres phaser_june | psql -q -v ON_ERROR_STOP=1 -U postgres -d phaser_june_dev'
     ```

     Each `-c` runs on its own, outside a transaction block, as `CREATE DATABASE` needs. `postgres`, the owner until step 2, keeps CONNECT for the restore, and the ACL is then `{=T/postgres,postgres=CTc/postgres}`; step 2's owner change makes it `{=T/critter_dev,critter_dev=CTc/critter_dev}`, as now. `dev-role.sql`'s REVOKE then changes nothing on a copy made this way, and still closes one made the old way. Step 2's text says it "repeats the close".
10. **SHOULD-CONSIDER, in the map:** the new Findings table lists F1–F6 only. N1 isn't a cc-schema-map finding and has no action in Scope, so the one clause in Extensions ("installed, not loaded") is enough.
11. **Rollback caveats** (no change to the proposal files):
    - P03's rollback adds the columns back at the end of each table. After a rollback on both databases, `db/schema.sql` keeps them, moved to the end to match. After a rollback on the copy only (U5r), the copy's column order differs from live's (AD9).
    - P01's rollback `\connect`s fine through `scripts/db`: psql keeps `PGPASSWORD`, and `postgres` reaches the copy through PgBouncer [07]. Its two transactions commit separately, so a failure between them leaves the copy cleaned and live not: `rollback-p01.sql` checks `current_database()` and `current_user` after each `\connect` (Fable SC3), and `state.sql` reads each database after it (AD2).
    - Every in-file post-check runs before `COMMIT`, so a failing one aborts the whole transaction. Rollbacks are only for failures found after `COMMIT` (e2e, `check.sh`, the APIs). It also means a change found committed proves that every in-file check passed, which AD2's exit rule relies on.

**Fine as they are:**

- P03: every reader in `src/` lists its columns (`src/lib/cluePool.ts:13-22`), with no `SELECT *` and no plpgsql function.
- P04 and its dev route [07], and P05.
- The designer's `app-role.sql`, `dev-role.sql` and `init/` edits. A superuser's REVOKE acts as the owner, so after `dev-role.sql:24`'s owner change the copy's ACL is `{=T/critter_dev,critter_dev=CTc/critter_dev}`, the same as P01 leaves it.
- The ERD drafts and the Goal 4 expected-output generator [10].

### Target design

#### Toolkit (state folder only, AD5)

U0 writes these from db-retire's tools, with this mission's paths. None prints a URL, and none uses `set -x` or `env`.

| File | Contract |
|---|---|
| `$S/offpeak.sh` | db-retire's, verbatim: exits 1 inside 03:00–04:45 UTC. |
| `$S/db.sh <mode> <scripts/db args>` | Loads one route. Checks that `./scripts/db -tA -F/ -c 'select current_user, current_database()'` prints the mode's pair (no URL in argv). Then runs `exec ./scripts/db "$@"` from the worktree, so the caller gets psql's own exit status (AD2). Its own refusals (unknown mode, a failed load, a wrong pair, `offpeak.sh`) print `db.sh: refused: <why>` and exit 1 before anything runs. Modes below. |
| `$S/state.sql` | **New** (AD2). Read only (`BEGIN TRANSACTION READ ONLY` … `ROLLBACK`), guarded on `current_database() IN ('phaser_june', 'phaser_june_dev')`, so it runs on either database through any mode. One line per change: `p01 <critter_reader exists> <its relation grants in this database> <PUBLIC CONNECT on phaser_june_dev>`, `login <rolcanlogin>`, `p02 <redundant indexes present, of 4>`, `p03 <timestamp columns present, of 3>`, `p04 <extensions present, of 2>`, `p05 <PUBLIC TEMPORARY on phaser_june>`. Applied reads `t 16 f` live (`t 0 f` on the copy, which predates the grants), `t`, `0`, `0`, `0`, `f`; not applied reads `f 0 t`, `f`, `4`, `3`, `2`, `t`. Any other value means someone else changed the database: that proposal stops, with a handoff item. Saved as `$S/queries/NN-state-<db>.out` each time. |
| `$S/dump.sh` | db-retire's: `offpeak.sh`, then `pg-backup.sh` over ssh. Parses `backup ok:`, runs `ls -l` on that file in `daily/` and prints its name. |
| `$S/live-check.sh <tag>` | Saves `/api/places/` (`jq -S .`) as `$S/places-<tag>.json` and `cmp`s it with `places-baseline.json`, which it never writes. Checks the pool's three lengths (`jq -c '{species: (.species\|length), clues: (.clues\|length), facts: (.facts\|length)}'`) equal `pool-lengths-baseline.json`. Runs `bash deploy/check.sh`. A curl or ssh network error is retried twice, a minute apart; then any non-200, difference or `BAD` exits 1 (AD10). |
| `$S/e2e.sh <tag>` | Loads the dev-copy file with `\|\| exit 1`, checks the pair with `$S/db.sh dev -tAc 'select 1'` (the brief's `current_database()` guard plus the user, without the brief's `psql "$DATABASE_URL"`, which puts the URL in argv; Fable SC5), then runs the brief's `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:fresh` and requires `1563/1563 checks passed`. Copies the artifact and `run.log` to `$S/e2e-<tag>/`. Deletes the worktree's copy and the previous intermediate `$S/e2e-*`, never `e2e-baseline` or the final run. |
| `$S/p01-finish/reader-login.mjs` | `self-test`, `env <file>`, `apply <file>` (finding 1). `apply` adds `-v VERBOSITY=sqlstate` to psql's arguments, so an error prints its SQLSTATE and no message or statement text at all (Fable SC1, made stricter: `terse` still prints a syntax error's token). It exits with psql's status (AD2). |
| `$S/p01-finish/reader-check.sh` | Goal 1 (finding 2; AD1 table). No argument: it takes the phase from P05's committed state and prints it (AD11). |
| `$S/p01-finish/reader-grants.sql` | **New** (AD11). P01's post-check queries as edited (D1, D2), in a `BEGIN TRANSACTION READ ONLY` … `ROLLBACK`, guarded on `postgres` and `phaser_june`. Run as `db.sh live` only when the reader can't log in: it shows the role and its grants are as P01 left them. |
| `$S/rollback-p0N.sql`, `$S/p01-finish/reader-nologin.sql` | Each proposal's rollback block, uncommented, in `BEGIN … COMMIT`, under that proposal's own guard lines (`\set ON_ERROR_STOP on`, the `\if :{?target}` block, `guard_target`). `rollback-p01.sql` also checks `current_database()` and `current_user` = `postgres` after each `\connect` (Fable SC3). `reader-nologin.sql` guards on `postgres` and `phaser_june`, then runs `ALTER ROLE critter_reader NOLOGIN PASSWORD NULL`; it is also the login's own rollback. All are written before any write and run only on failure; `state.sql` follows each, on every database it touched. |

The `db.sh` modes:

| Mode | Route | Required pair |
|---|---|---|
| `dev` | the dev-copy file, loaded with `\|\| exit 1` | `critter_dev/phaser_june_dev` |
| `dev-postgres` | P04 only: `unset DATABASE_URL`, then `-d phaser_june_dev` ahead of the args (the pair check uses it too) | `postgres/phaser_june_dev` |
| `live` | `unset DATABASE_URL`, then `offpeak.sh` | `postgres/phaser_june` |
| `reader` | the read-only file, loaded with `\|\| exit 1` (P01's header subshell) | `critter_reader/phaser_june` |

**A write:**

```sh
date -u +%FT%TZ
$S/db.sh <mode> -v target=<db> -f db/proposals/0N-….sql > $S/queries/NN-p0N-<db>.out 2>&1
echo "exit $?"
date -u +%FT%TZ
```

- The second stamp is the commit time, for line 1 and the Summary.
- Read the `.out` after each run; it holds no secret.
- **The exit status decides what happened (AD2):** `0` committed; `1` with `db.sh: refused`, nothing ran; `3`, nothing committed; anything else (`2`: no connection, or it dropped), unknown until `state.sql` has read that database. The same holds for `apply` and every rollback.
- New query files are numbered from [12].

#### Units

One unit per session. Each starts with `git fetch origin --prune` and names its branch and commit (AGENTS.md; Astra SC2), and ends with the app working, committed and pushed. If `origin/main` has moved, U6 to U8 rebase first when it touches a file they edit.

| Unit | Does | Done when |
|---|---|---|
| **U0 Prep** (no database write) | Makes the designer's proposal edits plus finding 4's additions, the edits to the drafts (findings 1, 2; AD11's phase), the toolkit, `state.sql`, `reader-grants.sql` and the rollback files. Checks: `reader-login.mjs self-test`; its refusals, tried on `/tmp` files (the designer's list); `bash -n` on each script; `db.sh dev` and `db.sh live` print the right pair (a read); `db.sh reader` fails with `db.sh: refused` (no file yet); `state.sql` through `db.sh dev` and `db.sh live` reads "not applied" on all six lines (a read). | typecheck, lint and test pass; the proposal edits are committed before any proposal runs. |
| **U1 Live: P01, P05, the login, Goal 1** | Start rule. `dump.sh`, then `game-backup-pull`; `pull.log`'s last line says `copied <that file>`. P01 (`db.sh live`), `live-check.sh p01`, and `db.sh dev -tAc 'select 1'` (CI's route still reaches the copy). P05, then `live-check.sh p05`. Once P01 is applied: `reader-login.mjs env <read-only file>`, then `apply`, then `live-check.sh login` (Fable MF3), then `reader-check.sh`. Line 1 of files 01 and 05. | P01's and P05's post-checks pass, or their failure is handled as the table below says. The brief's "before each live write" and "after every write" hold for all three writes. Goal 1 as AD11 reads it: all four bullets when the login works and P05 committed; otherwise the bullets AD11 marks unmet, with their handoff item. |
| **U2 P02, dev copy** | `db.sh dev -v target=phaser_june_dev -f db/proposals/02-…`, then `live-check.sh p02-dev` (the brief's "after every write"; Fable MF3, Astra MF5), then `e2e.sh p02`. | Post-checks and `live-check.sh` pass; the e2e reaches 1563. |
| **U3 P03, dev copy** | The same, with 03. | The same. |
| **U4 P04, dev copy** | `db.sh dev-postgres -v target=phaser_june_dev -f db/proposals/04-…`, then `live-check.sh p04-dev`, then `e2e.sh p04`. | The same. |
| **U5 Live: P02, P03, P04** | Start rule, then `dump.sh`. Then, for each proposal whose dev unit passed, in that order: `db.sh live -v target=phaser_june -f …`, then `live-check.sh p0N`. A proposal stopped by lock timeouts after its two retries gets one more attempt after the last of the three (AD2). A live after-write failure runs its live rollback here; the copy's follows in U5r (AD3). Last, `state.sql` on live and on the copy: each proposal is now applied on both, or listed for U5r. Line 1 of files 02 to 04. | Goal 2 for every proposal applied. Each one not applied on live has its handoff item and is listed for U5r. One dump covers the three, back to back in one session (brief). |
| **U5r The copy follows live** (only if U5 listed a proposal; otherwise checked off as "none needed") | For each listed proposal, in order: `rollback-p0N.sql` on the copy (`db.sh dev`; P04 through `db.sh dev-postgres`), `state.sql` on the copy, `live-check.sh p0N-dev-rb`, then `e2e.sh p0N-rb` (AD3). P03's columns come back last (AD9). Line 1 records "copy: applied <UTC>, rolled back <UTC>; live: not applied (<why>)". | The copy's `state.sql` reads "not applied" for each; each `live-check.sh` passes and each e2e reaches 1563. |
| **U6 Repo SQL and DEPLOY** | `db/schema.sql` (Data model's edits, plus finding 6), `init/01-extensions.sql`, `init/README.md`, `deploy/db/app-role.sql`, `deploy/db/dev-role.sql`, `docs/DEPLOY.md:110` (finding 7), `schema-check.sql:6-7` (finding 8). `<D>` is each proposal's live date, from its line 1. Only for what is applied on live: a proposal not applied keeps its lines; P03 rolled back on both moves its three columns to the end (finding 11). | typecheck, lint and test pass; `git diff --stat origin/main` stays within Scope. |
| **U7 Map and ERD** | The `db-designer` subagent, which owns both (Notes), applies its Data model list to `docs/DATABASE_SCHEMA.md` (with finding 10, line 332, and, if U5r rolled P03 back, AD9's drift kind). It copies `$S/erd-build/` into `docs/schema/`, rebuilt if `<D>` isn't 2026-11-28 (or left as committed if P03 isn't applied on live). | The ERD parses to 11 entities, 115 columns and 8 links (`parse-mmd.mjs`; 118 if P03 isn't applied), and the renders match `db/schema.sql`. |
| **U8 Access doc** | `docs/DATABASE_ACCESS.md`: Data model's edits plus finding 9, the runbook's closed step 1 included. `AGENTS.md` and `docs/DRIZZLE_ORM_GUIDE.md` need nothing: no line of theirs names a dropped object, or says that reads go as `postgres`. | typecheck and lint pass. |
| **U9 Goal 4, Goal 1 again, H23** | Runs `db.sh reader -qAt -f db/analysis/schema-check.sql` (live, AD7; `db.sh live` if there's no reader login) and `db.sh dev -qAt -f …`, saving both to `$S/queries/`. Then `diff <(LC_ALL=C sort <out>) $S/queries/10-dd-expected-<db>.sorted` on each. If any proposal was skipped or rolled back, edit [10]'s sets and regenerate first (P03 on the copy only: AD9). Reads the live output against `db/schema.sql` (columns, indexes, extensions). Runs `rg -n 'created_at\|updated_at\|ix_deduction_clues_(species\|category)\|ix_species_facts_\|pgcrypto\|uuid-ossp' --glob '!plans/**' --glob '!db/proposals/**'`: every hit is a "dropped <D>" note, or belongs to a proposal not applied (Fable SC2; today it hits only `db/schema.sql`, `docs/DATABASE_SCHEMA.md`, `docs/schema/phaser-june.mmd` and `init/`). Runs `reader-check.sh`, whose printed phase must match P05's line 1, or, with no reader login, `reader-grants.sql` (AD11). Closes H23. | Goal 4: both diffs empty. Goal 1 as in U1. |

Then the brief's ending:

1. Astra's code review, then its fix steps.
2. Gemini's code review, then its fix steps.
3. The final Verification: typecheck, lint, test, `e2e.sh final`, `reader-check.sh` (or `reader-grants.sql`, AD11), Goal 4's diffs, the `rg` read, the ERD, and `git diff --stat`.
4. The Summary, then the release.

U2 to U4 may run in one session, in that order, each with its own `live-check.sh` and e2e so a failure still names its proposal; a failure's rollback and handoff item finish before the next proposal starts (Fable SC4). U6 to U8 may merge too. All come after U5 (and U5r), so the dates are known and the files describe what ran.

**Start rule for the live units (U1, U5):**

- Start only when `date -u +%H%M` is outside 0230–0445. Inside it, wait in the session until 04:45 UTC; don't end the session. A background wait stops at 2 h, so chain two (for example to 04:00, then to 04:45; Fable SC4).
- `offpeak.sh` refuses 03:00–04:45 outright, in both `dump.sh` and `db.sh live`, reads included.
- The dev units and the reader's reads have no window.

**An interrupted live unit:**

- The next session runs `state.sql` first, on live (`db.sh live`) and, in U5, on the copy.
- It then takes a new dump (a dump covers one session's writes) and runs only what's missing.
- A proposal that already ran stops cleanly at its first pre-check.
- The login resumes too: `env` refuses an existing file, and `apply` reuses it while the role is still `NOLOGIN`.

#### Goal 1: how it runs, what passes (AD1)

`reader-check.sh` (no argument) runs three things:

1. It reads, as `postgres`, the live count and P05's committed state in one read: `env -u DATABASE_URL ./scripts/db -tA -F' ' -c "select count(*), has_database_privilege('public', 'phaser_june', 'TEMPORARY') from species"`. `f` (P05 committed) selects `phase=after-p05`, `t` selects `before-p05`, and it prints the phase (AD11).
2. It runs `$S/db.sh reader -v phase=$phase -v species_live=$n -f $S/p01-finish/reader-tests.sql`.
3. It runs `out=$($S/db.sh reader -d phaser_june_dev -tA -c 'select 1' 2>&1)`, which must fail with the expected message. `db.sh`'s own pair check runs on `phaser_june` first.

| Check | Pass |
|---|---|
| `current_user, current_database()` | `critter_reader/phaser_june` |
| `count(*) FROM species` | equals `n` |
| one table per schema, `clue_match_places` and `species_id_seq` | each read succeeds |
| `INSERT … SELECT 1 WHERE false`, under the role's default | 25006: the read-only default refuses it |
| the same `INSERT`, in `BEGIN READ WRITE` | 42501 |
| `CREATE TABLE public.critter_reader_probe`, in `BEGIN READ WRITE` | 42501 |
| `CREATE TEMP TABLE`, in `BEGIN READ WRITE` | 42501 when P05 committed (`after-p05`); 00000 when it didn't (`before-p05`), and Goal 1's third bullet is then recorded unmet |
| connecting to `phaser_june_dev` | refused: `permission denied for database "phaser_june_dev"` |

Every write attempt runs in a transaction that ends in `ROLLBACK`.

**Without a reader login** (PgBouncer refused it, so the role is `NOLOGIN` again and the file is gone), `reader-check.sh` can't run. `$S/db.sh live -f $S/p01-finish/reader-grants.sql` then shows, as `postgres`, that the role and its grants are as P01 left them, and Goal 1 is recorded unmet, bullets 1, 2 and 4 untested through the role, with the refusal's handoff item (AD11). P01 stays.

#### Failure handling (AD2, AD3, AD10, AD11)

| What fails | Where | Action |
|---|---|---|
| **The exit status** of a write, `apply` or a rollback is not 0 | any run | `1` with `db.sh: refused`: nothing ran; fix the cause and run it again. `3` (a statement failed under `ON_ERROR_STOP`, a lock timeout included): nothing committed, since each file's `COMMIT` is its last statement and the server rolls back what psql leaves open; read the `.out` and go to the matching row. Anything else (`2`: no connection, or it dropped after `COMMIT` was sent): the state is unknown, so run `state.sql` on that database first. Changed: it committed, and every in-file check passed, since `ON_ERROR_STOP` sends no `COMMIT` after a failed check; record that the `.out` was cut short and go on with the after-write checks. Unchanged: treat it as a blip (next row). (AD2; Fable MF1, Astra MF2) |
| A network blip, or `lock_timeout` (5 s) | any run | Retry twice, a minute apart. On live in U5, a proposal stopped by lock timeouts gets one more attempt after the unit's last proposal (AD2). Then, on the copy: add a handoff item (`Blocks: nothing`) and don't run it live. On live: "not applied on live", below. |
| An in-file pre- or post-check | any run | psql stopped inside the transaction, so nothing changed. Record the output and add one handoff item. On the copy: don't run it live. On live: "not applied on live", below. |
| **Not applied on live** at the end of U5 (a pre- or post-check, lock timeouts, or a live rollback) while the copy has it | U5r | Roll the copy back (AD3; Fable MF2, Astra MF3): `rollback-p0N.sql` on the copy (P04 through `dev-postgres`), `state.sql`, `live-check.sh p0N-dev-rb`, `e2e.sh p0N-rb`. P03's columns come back last (AD9). Its repo edits are skipped. |
| After `COMMIT` on the copy: an e2e under 1563, or `live-check.sh p0N-dev` fails | U2–U4 | Run `rollback-p0N.sql` on the copy, then `state.sql`, `live-check.sh p0N-dev-rb` and `e2e.sh p0N-rb`. Skip its live run, and add a handoff item. |
| After `COMMIT` on live: `live-check.sh` fails after its network retries (`check.sh` BAD, an API not 200, `/api/places/` differs, a pool length changed) | U1, U5 | The brief's rule (AD10): that write's rollback on live (`rollback-p0N.sql`; for the login, `reader-nologin.sql` and delete the file), then `state.sql` and `live-check.sh <tag>-rb`. P02 to P04's copy rollback follows in U5r (AD3); P01, P05 and the login have no copy run. Add a handoff item. `places-baseline.json` stays as the Baseline saved it. |
| `live-check.sh` still fails after that rollback | any | The write wasn't the cause (an owner's content build, a site fault). No further write runs in this mission until the owner answers: add a handoff item (`Blocks: the remaining writes`) and go on with work that needs none (AD10). |
| PgBouncer refuses `critter_reader` | U1 | The brief's rule: run `reader-nologin.sql` and delete the file. Record psql's first stderr line (it holds no secret) and add a handoff item. The role and its grants stay: `reader-grants.sql` checks them as `postgres`, and Goal 1 is recorded unmet (AD11). |
| `reader-check.sh`: a check of P01 fails (a read, a write's SQLSTATE, the copy reached) | U1, U9 | Run `reader-nologin.sql`, delete the file, then `rollback-p01.sql` (two transactions; it gives PUBLIC its CONNECT on the copy back, since `dev_public_connect_before` was t), then `state.sql` on both databases. Add a handoff item. P05 stays. |
| `reader-check.sh`: only the TEMP check fails | U1, U9 | It tests P05, not P01 (AD11): run `rollback-p05.sql`, `state.sql`, `live-check.sh p05-rb`, and add a handoff item. P01 and the login stay. |
| A rollback's exit status is not 0 | any | `state.sql` on every database it touches, both for P01, each read separately. Rerun it only while its change is still there (`rollback-p01.sql` only while the role exists; its first transaction is safe to repeat). If it still fails after the blip retries: no further write on that database; add a handoff item. |
| `pg-backup.sh` or `game-backup-pull` | U1, U5 | No live write in this session. Apply the blip rule, then add a handoff item (`Blocks: live P0N`). |

#### Decisions

- **AD1, Goal 1:** `BEGIN READ WRITE` stands for "after `SET default_transaction_read_only = off`". It is the same switch, but for one transaction, so it can't leak to another client through transaction pooling (finding 2). Under the default, 25006 counts as refused. A permission error (42501) can only appear once read-only is off, and there it's required. The Summary says so.
- **AD2, exit status and retries:** psql's exit status says whether a run may have committed. `3` means it didn't, since each file's `COMMIT` is its last statement. Any other non-zero status means "unknown" until `state.sql` has read that database, and a change found there proves every in-file check passed. A lost connection is never taken as "nothing committed", so an applied change is never filed as failed (Fable MF1, Astra MF2). A lock timeout counts like a network blip (twice, a minute apart; nothing committed, nothing to roll back), plus one attempt at U5's end on live, which costs less than rolling the copy back (Fable MF2).
- **AD3, the copy follows live:** a proposal that ends U5 without its change on live, whether rolled back after a live `COMMIT` or never applied there (a pre- or post-check, or lock timeouts), is rolled back on the copy too, in U5r, followed by `state.sql`, `live-check.sh` and an e2e. Live, the copy and the repo files then keep agreeing (Goal 4), and CI never tests a schema live doesn't have. The proposal's repo edits are skipped, and its line 1 records what ran and what was rolled back where (Fable MF2, Astra MF3).
- **AD4, how the work is split:**
  - P01, P05, the login and Goal 1 share one live session under one dump. `ALTER ROLE` is in no dump anyway, and the PgBouncer question comes up first, so any handoff reaches the owner earliest.
  - P02 to P04 run on the copy one at a time, each with its live-check and e2e, one per session or all three in one (Fable SC4). Their live runs share one session under one dump: 2 mission dumps instead of 4, less load on the server and its disk, and fewer sessions that have to avoid the window.
  - P01 and P05 get no e2e of their own. They have no dev-copy run, and the copy's e2e connects as its owner `critter_dev`, whom neither touches. U1's `db.sh dev` read and U2's e2e show that CI's role still reaches the copy.
- **AD5, where the tools live:** only in the state folder. Scope excludes `scripts/`, `db/proposals/` admits `*.sql` only, and `git diff --stat origin/main` must stay within Scope. P01's header carries the method and the helper's VPS path.
- **AD6, `schema-check.sql`:** the header comment changes, and only to point at the map's drift list (finding 8). Its code needs nothing (Scope: "only if it must learn"), but the comment would otherwise be false.
- **AD7, reads after the login:** live read-only checks run as `critter_reader` (`db.sh reader`), Goal 4's schema check included, so the mission uses the route it documents. If a read the role is meant for fails, add a handoff item (a gap in P01) and rerun that check as `postgres`. Two exceptions: `state.sql` runs as `postgres` (`db.sh live`), because it is part of a write's handling and must work with or without the reader; and without a reader login every live read runs as `postgres` (AD11).
- **AD8, the new drift kind:** the copy lacks the reader's 20 lines because it predates P01, and a refresh is out of Scope. U7 lists this kind in the map before U9 compares, so Goal 4's "kinds the map lists" holds.
- **AD9, P03's column order after a copy-only rollback (U5r):** the rollback adds the three columns back last. `schema-check.sql` numbers columns by position, so the copy then lists `species` `created_at`, `updated_at` at 15–16 and the clues' `created_at` at 10, while live keeps 10–11 and 07, and the columns between shift. Accepted as a drift kind, like AD8: U7 lists it in the map's dev-copy section (and its "Same as live" bullet then excepts those columns' order), and U9 regenerates [10]'s dev file with the three lines moved last. `db/schema.sql` follows live. Nothing reads by position: `src/lib/cluePool.ts:13-22` names its columns, and the build's `json_populate_recordset` matches by name. The next refresh (out of Scope) restores the order. After a rollback on both databases, both have them last, they agree, and `db/schema.sql` moves them to the end (finding 11).
- **AD10, a failed smoke check follows the brief:** after any write, on either database, a failing `live-check.sh` runs that write's rollback (the brief's "any other failure"), a changed payload with HTTP 200 included. `places-baseline.json` is never rewritten. If the check still fails after the rollback, the write wasn't the cause, so no further write runs until the owner answers; otherwise every later write would fail the same comparison and be rolled back for nothing. This replaces the first draft's "don't roll back, save a new baseline" row (Fable MISSED 2, Astra MF5).
- **AD11, Goal 1 follows what committed:** `reader-check.sh` takes the TEMP expectation from P05's committed state (PUBLIC's TEMPORARY on `phaser_june`, read as `postgres`) and prints it; U9 checks it matches P05's line 1. A failing TEMP check is P05's to roll back, never P01's; only a failing check of P01 rolls P01 back. If P05 isn't applied, Goal 1's third bullet is recorded unmet. If the login was refused, `reader-grants.sql` checks the role's grants as `postgres`, and Goal 1 is recorded unmet in the Summary and the handoff item (Astra MF4).

#### Rejected alternatives

- **A literal session `SET default_transaction_read_only = off` in Goal 1:** through transaction pooling it may miss the next transaction, and it stays on the server connection for the next reader client.
- **`PGOPTIONS='-c default_transaction_read_only=off'`:** PgBouncer refuses unknown startup options.
- **Default privileges for `critter_reader`:** they would open future tables, and they're outside P01.
- **The helper or the tools in `scripts/` or `db/proposals/`:** outside Scope.
- **psql's `\password` through a fake terminal (`script`):** the password would pass through a pty and the session's output.
- **A libpq binding for the verifier:** none is installed (no psycopg or psycopg2), and network installs are off.
- **All five live writes in one session:** too long for one unit, and it mixes the login's PgBouncer branch with the schema changes.
- **One live session and dump per proposal (db-retire's layout):** 4 dumps and 4 sessions to keep out of the window, for writes that take milliseconds. The brief lets one dump cover writes run back to back.
- **One e2e after all three dev-copy runs:** a failure couldn't name its proposal.
- **An e2e after P01 or P05:** it can't see either change (AD4).
- **Rolling back only the database that failed:** live and the copy would then disagree, and Goal 4 would report it as drift.
- **Not rolling back when the APIs answer 200 with different content (the first draft):** the brief says any other failure runs the rollback; AD10 keeps the reason for it, a content change underneath, as its "still fails after the rollback" stop.
- **Leaving a proposal applied on the copy when live skips it:** the copy would have a schema live doesn't, a larger drift than P03's column order, and CI would test it.
- **Restoring P03's column order on the copy by rebuilding its tables:** a rewrite outside the proposal, and a refresh is out of Scope.
- **A fixed `after-p05` in U1 and U9:** a P05 failure would fail Goal 1's tests and roll back a working P01 (Astra MF4).
- **`VERBOSITY=terse` in `apply`:** a syntax error's message still quotes the token near it; `sqlstate` prints none.
- **Treating any failed run as "nothing committed":** a connection lost after `COMMIT` was sent may have committed (AD2).

#### Risks

- **PgBouncer and the new login:**
  - It is expected to work. The Data model shows PgBouncer's default `auth_query` running as `postgres`, and `critter_dev` already logs in this way.
  - If PgBouncer refuses it, the Decision rule applies, with no change to the server.
  - No session connects as the reader before `apply` commits.
- **Transaction pooling:**
  - A session `SET` leaks between clients of a pool (AD1, finding 9).
  - The role's own settings (`default_transaction_read_only`, `statement_timeout`) apply on every server connection that PgBouncer opens as the reader, so they hold.
- **Prepared statements after P03:**
  - The live app uses postgres.js with named prepared statements (`src/db/index.ts:19-23`), straight to the db container. It re-plans once the `DROP COLUMN` invalidates them.
  - "cached plan must not change result type" needs a `SELECT *` or a plpgsql function, and neither exists.
  - `live-check.sh p03` proves this through the app's own connection.
- **Locks on live:**
  - P02 and P03 hold ACCESS EXCLUSIVE on `species`, the clues and the facts for milliseconds. While one waits (at most 5 s), pool requests queue behind it.
  - `dump.sh` returns only once `pg_dump`, which holds ACCESS SHARE on every table, has finished, and the window keeps the nightly dump away.
  - A long reader, such as an owner's open QGIS transaction, makes the write time out (AD2).
- **Dumps:**
  - Each is 117 MB (`pull.log`). Hetzner keeps the 2 extra ones for 14 days, and `game-backup-pull` keeps 3 here (9.3 GB free).
  - Line 1 and the Summary name the dump each write relied on.
- **Secrets:**
  - The password exists only in the mode-600 file and in the helper's memory. The verifier exists only in psql's stdin and `pg_authid`.
  - A failed `ALTER ROLE` would put its text in the server log (`log_min_error_statement = error`). The guards before it make that unlikely, and the verifier alone can't log in.
- **CI:** its e2e may read the copy during a dev-copy write. The write's `lock_timeout` covers that (AD2).

### Data model

From `db-designer`, 2026-11-28, read-only. `S=/srv/critter-ai/agent-state/missions/cc-schema-apply`. New queries [05]–[11] in `$S/queries/` (each `.sql` beside its `.out`; every file `BEGIN TRANSACTION READ ONLY` … `ROLLBACK`, guarded by `current_database()`); cc-schema-map's log cited as [m NN]. Drafts for the implementing sessions, none run against a database: `$S/p01-finish/` (login helper, Goal 1 tests), `$S/erd-build/` (ERD source and renders), `$S/queries/10-dd-expected-*.sorted` (Goal 4). Nothing was written to either database.

**Verdict:** all five drafts still match live and the copy, and none has a defect that changes what it does. Edits to make before running: the two Notes suggestions, two cheap guards, header text. Two catches for the Steps: Goal 1's write tests must use `BEGIN READ WRITE` (D4), and `pg_stat_statements` is installed but not loaded (N1).

#### Per proposal, against live [05] and the copy [06][07]

| | Still matches | Defects and edits |
|---|---|---|
| **P01** | No `critter_reader` yet. The copy's `datacl` is still NULL, so PUBLIC can connect. The three schemas hold 21 relations: 7 `r`, 4 `v`, 2 `m` and 5 `S` in `public`, plus 1 and 2 `r`. None is foreign or partitioned. Only the built-in `pg_monitor` memberships exist [11]. The same on the copy [06]. | **D1 (SC3):** `writes_none` misses PG17's `MAINTAIN` and relkind `f`. 17.5 accepts `MAINTAIN`: owner t, `critter_app` f [05]. The edited check, dry-run for `critter_app`, gives `writes_none` t on both databases [05][06]. **D2:** `plain_nologin` doesn't check `CREATEDB`, `CREATEROLE` or `REPLICATION`; add them. **D3:** the header still gives the login to the owner (lines 30-31), and the refresh note (127-128) says "until dev-role.sql does it". Rewrite both (below). Idempotent: a second run stops at `role_absent`, and a wrong database or a missing target stops at `guard_target`. |
| **P02** | The 4 indexes match by name and definition. The covering indexes match by definition: 2 [05][06]. | **SC1:** match the covering pair by full `pg_get_indexdef` (name, table, method, columns, no predicate), like the four. That count is 2 on both databases. `ix_deduction_clues_species` is still being scanned: `idx_scan` 166 live and 250 on the copy, against 87 on 11-26 [m01]. Something looks clues up by species; afterwards the unique index (leading `species_id`) serves those lookups, which the post-check EXPLAIN shows. No other defect. A second run stops at `four_redundant`. |
| **P03** | Same column lists on both databases [05][06]. | None. `src/` lists its columns everywhere (`src/lib/cluePool.ts:13-22`) and has no `SELECT *`. So postgres.js's prepared statements keep their result type ("cached plan must not change result type" can't occur). The build's `json_populate_recordset(NULL::<table>)` (`scripts/content.ts:33`) follows the new row type. A second run stops at `three_columns`. |
| **P04** | 46 members and 0 outside dependents on both. Owner `postgres` on both, so `critter_dev` can't drop them. The rollback's versions 1.3 and 1.1 are the server defaults [05][06]. **The untested dev-copy route works:** `./scripts/db -d phaser_june_dev` with `.env.local` lands on `phaser_june_dev` as `postgres` through PgBouncer [07]. | **D6 (minor):** nothing checks that both extensions are present. On a second run `no_outside_dependents` passes vacuously, and the `DROP` itself stops ("does not exist"), so nothing changes. Add `both_installed` for a clean stop. |
| **P05** | `critter_app` has TEMPORARY through PUBLIC, and `postgres` through its own grant [05]. `critter_dev` has it too, through PUBLIC; it can't connect to live, and it loses TEMPORARY along with PUBLIC. | None. A second run stops at `app_has_temp_before`. |

Rollbacks are comment blocks with no target guard. When one runs, put it in a file headed by its proposal's own guard lines (`\if :{?target}` … `guard_target`).

**Exact edits** (the implementing session makes them; no edit widens a change):

```sql
-- P01, replaces lines 82-83:
SELECT 1 / (NOT rolsuper AND NOT rolcanlogin AND NOT rolbypassrls AND NOT rolcreatedb AND NOT rolcreaterole
            AND NOT rolreplication)::int AS plain_nologin
FROM pg_roles WHERE rolname = 'critter_reader';
-- P01, replaces lines 92-96 (comment at 86-89: add "MAINTAIN (PG17) and foreign tables included"):
       1 / (NOT bool_or(CASE WHEN c.relkind = 'S' THEN has_sequence_privilege('critter_reader', c.oid, 'USAGE, UPDATE')
                             ELSE has_table_privilege('critter_reader', c.oid,
                                                      'INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN') END))::int AS writes_none
FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname IN ('public', 'oneearth', 'natural_earth') AND c.relkind IN ('r', 'p', 'v', 'm', 'f', 'S');
-- P02, replaces lines 49-51 (comment 34-35: "...both covering unique indexes are valid, matched by full definition"):
SELECT 1 / (count(*) = 2)::int AS covering_valid FROM pg_index
WHERE indisunique AND indisvalid AND pg_get_indexdef(indexrelid) IN (
  'CREATE UNIQUE INDEX uq_deduction_clues_species_cat_order ON public.species_deduction_clues USING btree (species_id, category, reveal_order)',
  'CREATE UNIQUE INDEX species_facts_species_id_category_sort_order_key ON public.species_facts USING btree (species_id, category, sort_order)');
-- P04, after line 40:
SELECT 1 / (count(*) = 2)::int AS both_installed FROM pg_extension WHERE extname IN ('pgcrypto', 'uuid-ossp');
```

- **P01 header, lines 30-35:** "The role is created NOLOGIN. Read the post-checks' output first. Then an agent (owner, H23, 2026-11-28) gives it its login. A fresh random password goes straight into the settings file (mode 600). The role gets that password only as a SCRAM-SHA-256 verifier computed on the Oracle VPS (RFC 5802/7677: PBKDF2-SHA-256, 4096 iterations, a random 16-byte salt), never as plain text in SQL: `ALTER ROLE critter_reader PASSWORD 'SCRAM-SHA-256$4096:<salt>$<StoredKey>:<ServerKey>'; ALTER ROLE critter_reader LOGIN;`. To rotate, do the same with a new file: the helper is /srv/critter-ai/agent-state/missions/cc-schema-apply/p01-finish/reader-login.mjs on the Oracle VPS (env, then apply). With no helper: \password critter_reader at a terminal in ./scripts/db (psql hashes it on the client, so only a verifier reaches the server), then the settings file by hand, mode 600. PgBouncer may keep the old secret for a pool it already holds; a refused login right after a rotation needs a PgBouncer reload (owner)." Keep the PgBouncer sentence. In the guarded subshell (line 38), check both names, as the runbook does: `[ "$(./scripts/db -tA -F/ -c 'select current_user, current_database()')" = critter_reader/phaser_june ]`.
- **P01 lines 127-128:** "docs/DATABASE_ACCESS.md#runbook's step 1 creates a refreshed copy closed to PUBLIC, and deploy/db/dev-role.sql repeats the close after it (since <D>)."
- **Every file's line 1:** `-- Applied: <db> <UTC> as <role> (dump <file>); post-checks passed.` One clause per database. The rollback block stays.

#### P01's finishing step: the login (agent-owned)

**PgBouncer will accept the new role without any change:**

- `docker-compose.yml:47-56` sets `AUTH_TYPE: scram-sha-256` and `DATABASE_URLS` (as `postgres`), with no `AUTH_FILE`, `AUTH_USER` or `AUTH_QUERY`.
- The image writes `[databases] phaser_june = host=db port=5432 auth_user=postgres` (the owner's grep, `docs/DATABASE_ACCESS.md:243-245`), so every other role is looked up with PgBouncer's default `auth_query`. That query runs as `postgres`, a superuser, and finds any role that has `LOGIN` and a password.
- Neither `auth_user` nor `userlist.txt` needs an entry for `critter_reader`, and PgBouncer needs no restart.
- Proof: `critter_dev`, also not the `auth_user`, logs in the same way. [06] and [09] ran as `critter_dev` through `db.critterconnect.org:6432` ([08] shows the dev-copy file's host, port and user). The runbook's check (`docs/DATABASE_ACCESS.md` step 4) shows PgBouncer passing the server's `permission denied for database` back to the client.
- With `AUTH_TYPE scram-sha-256`, PgBouncer can authenticate only a stored SCRAM secret. It then logs in to Postgres with the client's SCRAM keys, which works because it read that same verifier from Postgres.
- **CONNECT:** `phaser_june` gives PUBLIC no CONNECT (`{=T/postgres,…}` [05]). So `critter_reader` needs its own grant, which is P01 line 68. The `auth_query` connection is `postgres`'s and needs nothing for the new role.

**The settings that matter** [05]:

- `password_encryption = scram-sha-256` and `scram_iterations = 4096`. A string that already has the verifier's format is stored as given, whatever these say.
- **N1:** `shared_preload_libraries` is empty, and no `pg_stat_statements.*` setting exists, also not through `session_`/`local_preload_libraries` [11]. So the extension is installed but its library isn't loaded, and it records nothing today. The brief's concern doesn't arise now; it would if the library were ever loaded.
- `log_statement = none` and `log_min_duration_statement = -1`, so a successful `ALTER ROLE` isn't logged. `log_min_error_statement = error`, so a failed one would be, with its text.

The verifier is what makes all of this safe. It can't log in by itself. An offline guess against it means guessing 192 random bits. With one sniffed SCRAM exchange as well, a client could be impersonated, but every exchange runs inside TLS (`sslmode=require`).

**Connections:** the new user adds one PgBouncer pool, of at most 20 server connections. `max_connections` is 100, with 3 reserved [11], and agents use one connection at a time.

**How it runs.** The helper `$S/p01-finish/reader-login.mjs` is a draft that writes no secret to any output:

1. `node $S/p01-finish/reader-login.mjs self-test` checks the PBKDF2 and HMAC chain against RFC 7677's example exchange. It passes: client proof and server signature match.
2. `node … env /srv/critter-ai/agent-state/secrets/critter-connect.env.local.read-only` creates the file.
   - Its content is `DATABASE_URL=postgresql://critter_reader:<48 hex>@db.critterconnect.org:6432/phaser_june?sslmode=require`, unquoted like the dev-copy file [08].
   - It is mode 600 (`wx`, so it never overwrites). The password comes from Node's `randomBytes`, so it is never in argv, a shell variable or stdout.
3. `node … apply <file>` (finding 1; the draft's `sql` mode, piped to `./scripts/db -f -`, becomes this) runs `./scripts/db -v VERBOSITY=sqlstate -f -` itself, with `DATABASE_URL` removed from its environment (so `.env.local`, `postgres`), and hands it one transaction on stdin:
   - guard `current_database() = 'phaser_june' AND current_user = 'postgres'`;
   - `reader_is_plain_nologin`;
   - `ALTER ROLE … PASSWORD '<verifier>'` and `ALTER ROLE … LOGIN`;
   - `reader_logs_in`.

   Before it starts psql, the helper refuses a file that isn't mode 600, isn't `critter_reader`'s, or whose password isn't 48 hex characters. It also checks the verifier's format, since Postgres would treat a malformed verifier as a plain password. It exits with psql's status (AD2). Tried on throwaway files in `/tmp` (the draft): a second `env` is refused, the wrong role is refused, a world-readable file is refused. U0 repeats these refusals against `apply`; each exits before psql starts. `apply` never runs on a valid file before U1: it removes `DATABASE_URL`, so it would reach live.
4. Don't try to log in as `critter_reader` before step 3 commits, so that PgBouncer holds no result for it.
5. **If the login fails:**
   - Rollback per the Decision rule: a guarded `BEGIN; … ALTER ROLE critter_reader NOLOGIN PASSWORD NULL; … COMMIT;`, then delete the settings file.
   - On a later rotation, PgBouncer may keep the old secret for the pool it already has; a refusal right after a rotation can need a PgBouncer reload, which is the owner's.

**Goal 1's tests** are drafted in `$S/p01-finish/reader-tests.sql`. They run through `reader-check.sh`, which loads the guarded route (`db.sh reader`) and passes the phase it read from P05's committed state (AD11):

- **The guard:** `current_user = critter_reader` on `phaser_june`, and a known phase.
- **Reads:** `species` (76), `clue_match_places`, `natural_earth.countries`, `oneearth.eco_sym_colors`, and `species_id_seq`.
- **D4, writes:**
  - Under the role's default, every transaction is read only. Postgres then refuses a write with **25006 before it checks privileges**, so a permission error (42501) can only show in `BEGIN READ WRITE`.
  - A bare `SET default_transaction_read_only = off` isn't certain to reach the next transaction's server connection through transaction pooling.
  - So the file expects:
    - `INSERT` (`SELECT 1 WHERE false`, no row even if misrouted) in a default transaction: 25006;
    - the same `INSERT` in `BEGIN READ WRITE`: 42501;
    - `CREATE TABLE public.…` in `BEGIN READ WRITE`: 42501;
    - `CREATE TEMP TABLE`: 42501 after P05 (00000 with `phase=before-p05`).
  - Each runs in a transaction that ends `ROLLBACK`; psql's `:SQLSTATE` capture was checked on the copy [09].
- **The copy is refused**, in the same subshell, the runbook's pattern:

  ```sh
  out=$(./scripts/db -d phaser_june_dev -tA -c 'select 1' 2>&1) && { echo 'FAIL: reached phaser_june_dev'; exit 1; }
  case $out in *'permission denied for database "phaser_june_dev"'*) echo OK ;; *) echo "FAIL: ${out%%$'\n'*}"; exit 1 ;; esac
  ```

**Left open, as P01 says:** large objects, through PUBLIC's EXECUTE on `lo_*` (`lo_compat_privileges` is off and there are 0 objects [05]).

#### Order

1. **P01, then P05, back to back under one dump, both live only.** They are catalog-only, with no lock on any table players read. P01's REVOKE of the copy's CONNECT runs from live, since `pg_database` is shared.
2. **The login step and Goal 1's tests.** `reader-check.sh` picks `after-p05` or `before-p05` from P05's committed state (AD11). After this, every read-only check of the later steps can use `critter_reader`.
3. **P02, P03 and P04, one at a time,** each as: the dev copy, its post-checks, an e2e on the copy (1563 checks), then live after a dump.
   - P02 and P03 run on the copy as `critter_dev`.
   - P04 runs on the copy as `postgres` through `-d phaser_june_dev` [07].
   - Any order among the three works. P02 first is the shortest lock.
4. **The repo files and docs** (below), once every write has landed.
5. **Goal 4.**

The rules hold throughout: live writes outside 03:00–04:45 UTC, never while an e2e runs, and P01 before step 2's tests.

#### Goal 4: the expected schema check

`schema-check.sql` needs **no code change**: its generic grant and role sections print `critter_reader` by themselves. Only its header comment (lines 6-7) lists the expected live/copy drift; it adds "and `critter_reader`'s grants and role line (live only)".

`$S/queries/10-dd-expected-schema-check.py` applies the five changes to the Baseline's [01] and [02]. It writes `10-dd-expected-live.sorted` (381 lines) and `10-dd-expected-dev.sorted` (360). The check is `diff <(LC_ALL=C sort <final>.out) $S/queries/10-dd-expected-<db>.sorted`, and exit 0 means as designed.

**On both databases:**

- 2 `extension` lines and 2 `grant extension` lines go;
- 4 `index` lines go;
- 3 `column` lines go, and the columns after them renumber: `species` 10–14, clues 07–09.

**On live, the database grants become** `critter_app CONNECT` and `critter_reader CONNECT`. PUBLIC's `TEMPORARY` goes, and these lines are added:

- 16 `grant <relation> to critter_reader SELECT`;
- 3 `grant schema … USAGE`;
- `role critter_reader login settings {default_transaction_read_only=on,statement_timeout=30s}`.

**On the copy,** `grant database to PUBLIC CONNECT,TEMPORARY` becomes `… PUBLIC TEMPORARY`.

**Live against the copy** then differs in the owners, the database grants, and the 20 `critter_reader` lines. If the login was refused, the role line reads `nologin`. If a proposal ended rolled back or not applied, U9 takes its lines out of the generator's sets first; for P03 rolled back on the copy only, the dev file keeps the three column lines, moved last (AD9).

#### Repo edits (after the writes; `<D>` is the proposal's live date)

- **`db/schema.sql`**
  - Header lines 17-19 become: "Extensions, as live has them (<D>): postgis; pg_stat_statements (installed for monitoring, but shared_preload_libraries doesn't load it, so it collects nothing); init/01-extensions.sql installs both. plpgsql is built in. pgcrypto and uuid-ossp were dropped on <D> (db/proposals/04)."
  - Delete lines 46-47 (`species.created_at`, `updated_at`), line 64 (the clues' `created_at`), lines 70-71 and lines 85-86 (the 4 `CREATE INDEX`).
  - Line 69 gets the comment `-- also serves per-species lookups and the cascade from species`.
  - The DO block (lines 246-253) also re-grants the views to `critter_reader` when it exists, in the same `IF EXISTS` form. Recreating a view drops its grants, and live has the reader's SELECT on both views after P01.
- **`init/01-extensions.sql`:** delete lines 5-6. **`init/README.md:7`:** "Enable postgis and pg_stat_statements".
- **`deploy/db/app-role.sql`:** after line 15, inside the DO block, as line 15 does it: `EXECUTE format('REVOKE TEMPORARY ON DATABASE %I FROM PUBLIC', current_database());`. Comment: "a recreated database starts from the default ACL (proposal 05)". On `phaser_june` this is the brief's literal statement.
- **`deploy/db/dev-role.sql`:** after line 24 (the owner change, so the grantor is `critter_dev`, as P01 leaves it): `REVOKE CONNECT ON DATABASE phaser_june_dev FROM PUBLIC;`. Comment: "createdb gives PUBLIC CONNECT, which would let the live-only roles critter_app and critter_reader in (proposal 01)".
- **`docs/DATABASE_SCHEMA.md`** (this agent's to describe; the implementer edits it):
  - **Line 3:** "as on 2026-11-26, plus cc-schema-apply's five changes (<D>, `db/proposals/`)". Name this mission's query log beside cc-schema-map's.
  - **`species` (54, 60, 66):**
    - drop the `created_at`, `updated_at` row;
    - drop the column-order bullet;
    - "Written by" says P03 dropped them on <D> (F3).
  - **Clues (80, 91-94):**
    - drop the row;
    - Indexes keep the unique and the GIN, with "the unique index serves per-species lookups and the cascade (P02, <D>, F4)".
  - **Facts (120):** the same note.
  - **Extensions (283-289):**
    - drop the `pgcrypto`/`uuid-ossp` bullet ("dropped <D>, F5");
    - for `pg_stat_statements`, "installed, not loaded (N1)";
    - "`init/01-extensions.sql` installs postgis and pg_stat_statements".
  - **Roles and grants (292-320):**
    - add the row `critter_reader | yes | no | default_transaction_read_only=on, statement_timeout=30s | agents' read-only work on live, through PgBouncer (read-only settings file)`;
    - the `postgres` row's use becomes "writes by agents and scripts";
    - add a bullet: SELECT on the 11 mapped relations and 5 sequences, USAGE on the 3 schemas, CONNECT on `phaser_june` only; effective, it reads 21 of 21 and writes none, `MAINTAIN` included; no TEMPORARY; large objects still open; no default privileges, so a new table stays closed until granted;
    - line 307 becomes "can't create temporary tables since P05 (<D>, F6)";
    - line 308: PUBLIC holds nothing on `phaser_june`;
    - line 310: "PUBLIC, and with it `critter_app` and `critter_reader`", without the 46;
    - drop the two `pgcrypto`/`uuid-ossp` lines from the code block.
  - **Dev copy (324, 332, 338, 339):**
    - the drift is owners, database grants, and `critter_reader`'s grants and role line, live only;
    - the copy's ACL is `{=T/critter_dev,critter_dev=CTc/critter_dev}`, so only `critter_dev` and `postgres` connect;
    - a refresh copies the reader's relation and schema grants (harmless without CONNECT); the runbook's step 1 creates the copy closed, and `dev-role.sql` repeats the close (finding 9);
    - column numbers: both databases now have gaps;
    - line 332 (Fable MISSED 1): `species_deduction_clues` moves into "every column", since P03 dropped the one column the hash left out (<D>); unchanged if P03 isn't applied;
    - only if U5r rolled P03 back on the copy: the column-order kind (AD9), as a bullet beside "Column numbers", and "Same as live" excepts the order of those three columns.
  - **Schema check (369):** the diff comment matches `schema-check.sql`'s.
  - **Diagrams (382):** 118 becomes 115 columns, twice.
  - **New `## Findings` table** before `## Dev copy`:
    - F1: done <D>, P01 with its login, and P05;
    - F2: open, the owner said `later` (H23);
    - F3: done <D>, P03;
    - F4: done <D>, P02;
    - F5: done <D>, P04;
    - F6: done <D>, P05;
    - N1: noted; the server's config is out of scope.

    The inline "(finding Fn)" mentions get "done <D>".
- **ERD (`docs/schema/`):**
  - **What changes:** `species` loses `created_at` and `updated_at`, and `species_deduction_clues` loses `created_at`. No other table, column or link changes, since the ERD draws no roles, extensions or plain indexes.
  - **Drafts, ready to copy:** `$S/erd-build/phaser-june.mmd` and `$S/erd-build/out/phaser-june{,-dark}.{html,svg}`.
    - **The `.mmd`** loses the 3 lines plus the `timestamptz` legend term, and gains a provenance line. Mermaid 12.2.0 parses it to 11 entities, 115 columns and 8 relationships, the cardinalities unchanged (`$S/erd-build/parse-mmd.out`).
    - **The renders:** the old generator rebuilds the committed HTML byte for byte. The new one changes only "+ 14" → "+ 12 more columns" (`species`), "+ 6" → "+ 5" (clues) and the eyebrow date. `self_check.py --offline` passes and both SVGs parse.
  - **Dials, kept from cc-schema-map:** ER type, detail `faithful` (11 nodes in 4 zones), size `fit` 960×928, audience `engineer`, HTML exported to SVG with `export_svg.py --system-fonts`, profile `critter-connect` (the repo's `.diagram-design`). No plugin file was touched.
  - If the live date isn't 2026-11-28, rerun `python3 -I $S/erd-build/build.py $S/erd-build/out <D>` and the two exports.
- **`docs/DATABASE_ACCESS.md`:**
  - Lines 64-67 become: "`.env.local`'s role is `postgres`, a superuser: use it for writes only (content builds, view refreshes, imports, schema changes; owner, 2026-11-01). Read-only work uses `critter_reader`."
  - Under "Agents on the Oracle VPS", a new `### Read-only work: critter_reader` gives the file, the URL shape with `<password>`, and the guarded subshell with the `-F/` check. Query files keep `BEGIN TRANSACTION READ ONLY`.
  - Runbook step 1 creates the copy closed, as finding 9 gives it (Astra MF1); step 2 adds "and repeats the close of the copy to PUBLIC".
- **`docs/DEPLOY.md:110`:** P01 makes this line false, because the dump will then grant to `critter_reader` too. The new text:

  > `CREATE ROLE critter_app NOLOGIN; CREATE ROLE critter_reader NOLOGIN;` (the dump holds no roles; it grants to these two). After the restore, `deploy/db/app-role.sql`, then for the reader the statements of `db/proposals/01-read-only-agent-role.sql` from `GRANT CONNECT ON DATABASE phaser_june` through `ALTER ROLE critter_reader SET statement_timeout`, each safe to repeat (a dump from before <D> has none of the reader's schema and table grants), then its password and LOGIN as that file's header says. Reader access is back once `select count(*) from species` works through the read-only file.

  The reason: database-level grants and role settings aren't in a dump made without `--create`, and a dump older than P01 has no reader grants at all (Astra SC1).
- **`AGENTS.md`, `docs/DRIZZLE_ORM_GUIDE.md`:** no line becomes false.

#### Target design

- **Schema:** the same 11 relations. `species` has 14 columns and `species_deduction_clues` 9. The clues and facts keep their PK, unique and GIN indexes, and lose the four prefix indexes.
- **Extensions:** `postgis`, `pg_stat_statements` (inert, N1) and `plpgsql`.
- **Roles:**
  - `postgres` does writes;
  - `critter_app` is unchanged, minus TEMPORARY;
  - `critter_reader` reads live only.
- **Database ACLs:**
  - live `{postgres=CTc/postgres,critter_app=c/postgres,critter_reader=c/postgres}`;
  - the copy `{=T/critter_dev,critter_dev=CTc/critter_dev}`.
- **Code:** no read or write in `src/` or `scripts/` changes. No query names a dropped object, and the pool and places APIs return the same bytes.

## Architecture review (Fable)

From `architecture-reviewer`, 2026-11-28, on `2150d940` (fetched; `origin/main` = `84b3ba56`). Read the five proposals, `$S/p01-finish/`, `$S/queries/` [05]–[11], `scripts/db`, `schema-check.sql`, `db/schema.sql`, `deploy/db/*.sql`, `pg-backup.sh`, `game-backup-pull`, `docker-compose.yml`, the API routes and db-retire's tools. No database touched.

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **A lost connection doesn't mean "nothing was committed"** (Failure handling, row 1). If the link drops after psql sent `COMMIT`, the change may be in. The retry then stops at the first pre-check (`role_absent`, `four_redundant`, `reader_is_plain_nologin`…), and row 2 files an applied change as failed: its other database, its checks and its repo edits are skipped while the database has it. Fix: split row 1 by psql's exit status, which `scripts/db` passes through and the write template already prints.
   - Exit 3 (a statement failed under `ON_ERROR_STOP`, `lock_timeout` included): nothing committed, since `COMMIT` is each file's last statement. Retry as written.
   - Exit 2 (no connection, or it dropped): state unknown. Run the "interrupted live unit" state read first, on that database. Change present: it committed; go on to the after-write checks, and record that the post-check output was cut short (U9's schema check covers it). Change absent: retry.
   - The same for `reader-login.mjs apply` and for every rollback file.
2. **No rule for a proposal that ends unapplied on live after its dev-copy run committed** (rows 1 and 2: a live pre-check fails, or `lock_timeout` three times; U5). AD3 covers only a rollback after a live `COMMIT`. As written, the copy keeps the change, live doesn't, the repo edits are skipped, and Goal 4's dev diff shows a drift kind the map doesn't list. Fix: extend AD3 to "a proposal that isn't applied on live at the end of U5 gets `rollback-p0N.sql` on the copy (P04 through `dev-postgres`), then `e2e.sh`", and say so in both rows. For `lock_timeout` only, one more attempt at the end of U5 before giving up is cheaper than the rollback.
3. **The brief's "after every write" checks are missing on three writes.** The DoD asks, after every write, for `deploy/check.sh` and the two API comparisons. U2–U4 (dev-copy writes) run only the post-checks and the e2e, and U1 runs nothing between `apply` and `reader-check.sh`. Add `live-check.sh p0N-dev` to U2–U4 and `live-check.sh login` after `apply` (one line each; the reviewers read the logs against the DoD).

MISSED:
1. `docs/DATABASE_SCHEMA.md:332` ("`species_deduction_clues` all but `created_at`") becomes false after P03; the Data model's Dev copy list names only 324, 338 and 339.
2. The row "APIs answer 200 but content differs: don't roll back, save a new baseline" departs from the brief's "any other failure runs that proposal's rollback", and no AD records it. The reasoning holds (none of the five changes a row; `/api/places` is ordered; the pool check is lengths only), so record it as a decision, and keep `places-baseline.json`: save the new snapshot under another name.
3. Rotation and the restore step (`docs/DEPLOY.md:110`, "as P01's header describes") depend on `reader-login.mjs`, which lives outside git in one mission's state folder (AD5). Keep `\password critter_reader` at a terminal (owner; psql hashes client-side) in P01's header as the route that needs no helper.

SHOULD-CONSIDER:
1. `apply`: add `-v VERBOSITY=terse` to the psql args. No error then prints a `LINE` with statement text, whatever the cause; it costs one flag and doesn't rely on the regex argument.
2. A mechanical check in U6 and the final Verification beside the manual read of `schema.sql`: `rg -n 'created_at|updated_at|ix_deduction_clues_(species|category)|ix_species_facts_|pgcrypto|uuid-ossp' --glob '!plans/**' --glob '!db/proposals/**'` hits only the intended "dropped on <D>" notes. It finds MISSED 1.
3. `rollback-p01.sql` spans two databases: put a `current_database()` check after each `\connect`, not only the target guard at the top.
4. Fewer sessions (KISS): U2–U4 fit one unit (three write + e2e pairs, each e2e still names its proposal), and U6 with U8 another. In the start rule, a background wait caps at 2 h and 02:30→04:45 is 2 h 15: chain two, or start the buffer at 02:45.
5. `e2e.sh` keeps the brief's `psql "$DATABASE_URL"` guard, which puts the URL in argv, while `db.sh` was built to avoid that. Let `e2e.sh` call `db.sh dev`'s pair check, then export the file for the e2e (DRY).

## Architecture review (Astra)

From `astra-review`, 2026-11-28, on `44a0c1db`. No database touched.

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. **Close the dev copy before restoring data.** The refresh runbook restores live grants while the new database still allows PUBLIC to connect. A reader session admitted during that window survives the later revoke. Create the copy with connections disabled, revoke PUBLIC `CONNECT` from another database, then enable connections for the restore. [Refresh runbook](/srv/critter-ai/worktrees/cc-schema-apply/docs/DATABASE_ACCESS.md:219) · [PostgreSQL privilege rules](https://www.postgresql.org/docs/17/ddl-priv.html)
2. **Resolve uncertain commits before retrying.** A lost connection after `COMMIT` can leave a proposal applied. Check the affected database before retrying, skipping, or rolling back. For P01’s two-transaction rollback, check each database separately.
3. **Reconcile dev when live skips a proposal.** U2–U4 can commit on dev before a live pre-check or lock timeout prevents application. Roll back the dev change and verify the resulting schema. P03 needs explicit handling because its rollback appends the timestamp columns, changing their order.
4. **Make verification follow the actual P01 and P05 outcomes.** U1 and U9 require `after-p05` even if P05 failed. That can trigger rollback of a working P01. Select the TEMP expectation from P05’s committed state. If reader login failed, verify the retained grants as `postgres` and record Goal 1 as unmet.
5. **Preserve the acceptance baseline.** U2–U4 and the login step omit required post-write smoke checks. Run them after each write. A changed payload with HTTP 200 still fails the comparison. Preserve the original snapshot and follow the brief’s rollback rule.

SHOULD-CONSIDER:

1. Cover restores from the required pre-P01 dump. It lacks the reader’s schema and relation grants. Verify a mapped-table read before declaring reader access restored.
2. Recheck remote freshness before execution. This review covered `agent/cc-schema-apply` at `44a0c1db`. The read-only checkout blocked the fetch.

## Revision notes

From `architect`, 2026-11-28, on `b74b845e`. No database touched; no draft in `$S/p01-finish/` edited (U0 makes the edits the contracts below describe; the rest of the toolkit doesn't exist yet). Every MUST-FIX and MISSED item is resolved in the design.

**Fable**

- MF1, a lost connection may have committed: resolved. Failure handling's first row splits by exit status (`3` nothing committed; anything else, `state.sql` first; a change found proves the in-file checks passed); AD2 revised; new `state.sql` in the Toolkit; the write template states the rule; the same for `apply` and every rollback.
- MF2, live unapplied after the copy committed: resolved. AD3 revised; new unit U5r rolls the copy back (P04 through `dev-postgres`), then `state.sql`, `live-check.sh` and an e2e; lock timeouts get one more try at U5's end first (AD2). P03's column order: AD9.
- MF3, smoke checks missing on three writes: resolved. `live-check.sh p0N-dev` in U2–U4, `live-check.sh login` in U1, and a `live-check.sh` after every rollback.
- MISSED 1, `docs/DATABASE_SCHEMA.md:332`: added to the Data model's Dev copy list, and to U7.
- MISSED 2, the "don't roll back on a 200" row: replaced, not recorded as-is. It follows the brief's rollback rule (AD10, as Astra MF5 asks), `places-baseline.json` never changes, and the reason behind the old row is kept as AD10's stop when a failure outlasts the rollback.
- MISSED 3, rotation without the helper: P01's header text (Data model) keeps `\password critter_reader` at a terminal beside the helper's path; finding 4 says so.
- SC1, `VERBOSITY=terse` in `apply`: adopted as `VERBOSITY=sqlstate`, which is stricter (terse still quotes a syntax error's token). Toolkit row and the Data model's login step 3.
- SC2, the `rg` read: adopted in U9 and the final Verification. Today it hits only files the mission edits.
- SC3, `current_database()` after each `\connect`: adopted in `rollback-p01.sql` (Toolkit, finding 11).
- SC4, fewer sessions and the 2 h wait cap: both adopted. U2–U4 may share a session, each with its own live-check and e2e; the start rule chains two background waits.
- SC5, `e2e.sh`'s URL in argv: adopted. `e2e.sh` checks the pair through `db.sh dev`, which also checks the user.

**Astra**

- MF1, the copy is open while the refresh restores grants: resolved as a docs edit within Scope (finding 9, Data model's `DATABASE_ACCESS.md` list, U8). Step 1 creates the copy with `ALLOW_CONNECTIONS false`, revokes PUBLIC CONNECT from the `postgres` database, then allows connections and restores; `dev-role.sql`'s REVOKE stays (Goal 3) and repeats it. P01's refresh note points at the runbook.
- MF2, uncertain commits: resolved as Fable MF1. P01's two-transaction rollback is read on each database separately, and reruns only while the role exists.
- MF3, the copy when live skips a proposal: resolved as Fable MF2 (U5r, AD3). P03: AD9 makes the copy's new column order an explicit drift kind; U7 lists it and U9 regenerates [10]'s dev file with the three columns last; `db/schema.sql` follows live.
- MF4, verification follows the actual outcomes: resolved (AD11). `reader-check.sh` takes no phase and reads P05's committed state; U9 checks it against P05's line 1; a TEMP failure is P05's rollback, never P01's; with no reader login, `reader-grants.sql` checks the grants as `postgres` and Goal 1 is recorded unmet.
- MF5, smoke after every write, baseline kept: resolved as Fable MF3 and MISSED 2 (AD10). A changed payload with HTTP 200 is a failure and runs the rollback.
- SC1, restore from the pre-P01 dump: adopted. The `DEPLOY.md:110` text reruns P01's GRANT and SET statements and checks a mapped-table read through the read-only file (finding 7, Data model).
- SC2, recheck freshness: adopted. Every unit starts with `git fetch origin --prune`; U6 to U8 rebase first if `origin/main` changed a file they edit.

## Steps

`S=/srv/critter-ai/agent-state/missions/cc-schema-apply`. The Units (Target design) in their order, one session per step. Split per the lead (2026-11-28): a session runs at most one proposal's writes. So U0 is S1–S2, U1 is S3 (P01 and its login) and S4 (P05), and U5 is S8–S10, one live proposal and one dump each. This refines AD4 (5 mission dumps, not 2). What runs, and in what order, is unchanged.

**Every step:**
1. Start: `git fetch origin --prune`; name the branch and commit; `git status` clean (session rule 1 otherwise).
2. Never print a URL or password: no `cat` of a settings file, no `set -x`, no `env`, no `echo` of a URL. Every `.out` in `$S/queries/` must be secret-free; S3 greps its login output before reading it.
3. End: one Log line (UTC, what ran, results). `npm run typecheck` and `npm run lint` must pass (the pre-push hook runs them). Then commit the plan with its files and push.

**Every database step (S3–S11):**
1. **State first.** Run `$S/db.sh live -f $S/state.sql` and/or `$S/db.sh dev -f $S/state.sql` on the databases the step touches, saved as `$S/queries/NN-state-<db>.out` (NN = the next free number, from [12]). Each line must read what earlier steps left (the Toolkit's applied and not-applied values). If the step's own change already reads applied, an interrupted session committed it: go to its after-write checks ("An interrupted live unit"). Any other value stops that proposal, with a handoff item.
2. **Nothing else running.** `pgrep -af 'e2e(-fresh|-site)?\.mjs'` prints nothing. Before a dev-copy write, `gh run list -R kc0588615/phaser-june --status in_progress` also prints nothing (CI's e2e reads the copy). Otherwise wait.
3. **Live steps:** follow the Start rule (outside 02:30–04:45 UTC; inside it, wait in the session with two chained background waits). Then run `f=$($S/dump.sh | tail -n 1)` before the first write; `$f` goes in the Write record.
4. **A write** uses the Target design's "A write" template, with its `.out` in `$S/queries/`. The exit status decides what happened (Failure handling, row 1). Read the `.out`: every in-file check printed and `COMMIT` was reached.
5. **After every write,** on each database it touched: `state.sql` reads it applied, and `$S/live-check.sh <tag>` passes. A dev-copy write also needs `$S/e2e.sh <tag>` to print `1563/1563 checks passed` (it runs the brief's guarded dev-copy e2e).
6. **Any failure:** follow the Failure handling table, row by row. Its handoff items use the handoff format, with `Blocks: nothing` unless the row says otherwise.
7. **Record:** the step's Write record row. The proposal's line 1, `-- Applied: <db> <UTC> as <role> (dump <file>); post-checks passed.`, one clause per database: the dev clause in its dev step, live's added in its live step. Decisions for any judgement call.

**Write record** (the Summary reads it)

| Write | DB | Dump | Start → commit (UTC) | Exit | `.out`, post-checks | live-check | e2e |
|---|---|---|---|---|---|---|---|
| P01 | live | `phaser_june-2026-11-28T223650Z.dump` (pulled) | 22:37:12 → 22:37:13 | 0 | [18], all post-checks 1; `dev_public_connect_before` t; state [19] `p01 t 16 f`, copy [20] `t 0 f` | `p01` OK; `db.sh dev` reaches copy | — |
| login | live | (P01's) | 22:37:37 → 22:37:38 | 0 | [21] guard, `reader_is_plain_nologin`, `reader_logs_in` 1; secret grep 0; state [22] `login t` | `login` OK | — |
| P05 | live | `phaser_june-2026-11-28T223948Z.dump` | 22:40:10 → 22:40:11 | 0 | [25], `app_has_temp_before`, `app_has_no_temp`, `app_still_connects` 1; datacl drops PUBLIC; state [26] `p05 f` | `p05` OK; reader-check [27] `after-p05`, TEMP 42501 | — |
| P02 | dev | — | 22:41:57 → 22:41:57 | 0 | [29], `four_redundant`, `covering_valid`, `dropped` 1; plans use the covering unique indexes; state [28] `p02 4` → [30] `p02 0` | `p02-dev` OK | `e2e-p02/` 1563/1563 |
| P03 | dev | — | 22:57:24 → 22:57:25 | 0 | [32], `guard_target`, `three_columns`, `no_dependents`, `dropped` 1; pool queries plan; state [31] `p03 3` → [33] `p03 0` | `p03-dev` OK | `e2e-p03/` 1563/1563 |
| P04 | dev | — | 23:12:49 → 23:12:50 | 0 | [35] via `dev-postgres` (landed `phaser_june_dev`), `guard_target`, `both_installed`, `no_outside_dependents`, `dropped` 1; 3 extensions remain; state [34] `p04 2` → [36] `p04 0` | `p04-dev` OK | `e2e-p04/` 1563/1563 |
| P02 | live | `phaser_june-2026-11-28T232808Z.dump` | 23:28:27 → 23:28:28 | 0 | [39], `guard_target`, `four_redundant`, `covering_valid`, `dropped` 1; plans use the covering unique indexes; state [37] `p02 4` (copy [38] `p02 0`) → [40] `p02 0` | `p02` OK [41] | — |
| P03 | live | `phaser_june-2026-11-28T233007Z.dump` | 23:30:27 → 23:30:27 | 0 | [44], `guard_target`, `three_columns`, `no_dependents`, `dropped` 1; pool queries plan; state [42] `p03 3` (copy [43] `p03 0`) → [45] `p03 0` | `p03` OK [46] | — |
| P04 | live | `phaser_june-2026-11-28T233149Z.dump` | 23:32:09 → 23:32:10 | 0 | [49], `guard_target`, `both_installed`, `no_outside_dependents`, `dropped` 1; 3 extensions remain; state [47] `p04 2` (copy [48] `p04 0`) → [50] `p04 0` | `p04` OK [51] | — |

- [x] S1 · **Toolkit, then read-only dry runs** (U0, part 1). Failure modes below come first. No database write. Its `db.sh live` reads run outside 03:00–04:45 UTC.
  - Write into `$S/`, to the Toolkit's contracts: `offpeak.sh` (db-retire's, verbatim), `db.sh` (4 modes), `state.sql`, `dump.sh`, `live-check.sh`, `e2e.sh`, and `rollback-p01.sql` … `rollback-p05.sql`. Start from db-retire's `db.sh`, `dump.sh`, `live-check.sh` and `offpeak.sh` (`/srv/critter-ai/agent-state/missions/db-retire/`), with this mission's paths. Then `chmod +x $S/*.sh`.
  - Verify (reads only):
    - `bash -n` passes on each `.sh`, and `$S/offpeak.sh` exits as the clock says.
    - The `db.sh` tests under Failure modes pass. `reader` is refused, since there's no read-only file yet.
    - `$S/db.sh dev -tAc 'select 1'`, and the same with `dev-postgres` and `live`: each passes its pair check.
    - `state.sql` through `db.sh live` and `db.sh dev`, saved as `$S/queries/12-state-live.out` and `13-state-dev.out`: all six lines read "not applied" (`f 0 t`, `f`, `4`, `3`, `2`, `t`).
    - Each rollback file, diffed against its proposal's `-- Rollback:` block uncommented, differs only by the guard lines and `BEGIN`/`COMMIT`. `rollback-p01.sql` checks `current_database()` and `current_user` after each `\connect`.
    - `$S/live-check.sh s1` exits 0, and `sha256sum $S/places-baseline.json` still starts `e724c6b6`.
    - `$S/e2e.sh s1` prints `1563/1563 checks passed`, and both `$S/e2e-s1/` and `$S/e2e-baseline/` exist. This proves the tool before any write depends on it.
  - Record: the Log only. No repo file changes.

- [x] S2 · **Proposal edits and P01's finishing tools** (U0, part 2). Failure modes below come first. No database write.
  - Repo, from the Data model's "Exact edits" and its P01 header text, with finding 4's additions:
    - `db/proposals/01-read-only-agent-role.sql`: `plain_nologin` (D2); `writes_none` with `MAINTAIN` and relkind `f`, plus its comment (D1); header lines 30-38 (D3: the helper's path, the `\password` route, the PgBouncer sentence, the `-F/` pair check in the subshell); and the refresh note (127-128), with `<D>` left literal for S3 to fill.
    - `db/proposals/02-drop-redundant-indexes.sql`: `covering_valid` by full definition, and the comment at 34-35 (SC1).
    - `db/proposals/04-drop-unused-extensions.sql`: `both_installed` after line 40 (D6).
    - Line 1 stays `DRAFT: not applied` until each proposal runs.
  - State folder, `$S/p01-finish/`:
    - `reader-login.mjs`: replace `sql` with `apply <file>` (finding 1). It runs the self-test, then spawns `<worktree>/scripts/db -v VERBOSITY=sqlstate -f -` with `DATABASE_URL` removed and the SQL on stdin only, and exits with psql's status. Update the header comment.
    - `reader-tests.sql`: assert `count(*) = :species_live` (finding 2).
    - New: `reader-check.sh` (Goal 1, steps 1–3: it takes the phase from P05's state and prints it), `reader-grants.sql` (AD11) and `reader-nologin.sql` (Toolkit).
  - Verify:
    - `node $S/p01-finish/reader-login.mjs self-test` passes.
    - The `reader-login.mjs` tests under Failure modes pass, run on `/tmp` files with a dummy password.
    - `bash -n` passes on `reader-check.sh`, and the script exits non-zero at `db.sh: refused` (no read-only file yet).
    - `$S/db.sh live -f $S/p01-finish/reader-grants.sql` exits 3 at its first check, since the role doesn't exist yet (read only).
    - The edited `writes_none` and `covering_valid` match the queries that [05] and [06] dry-ran. Read them side by side: only the role name differs.
    - `npm test` exits 0, and `git diff --stat origin/main` lists only `db/proposals/0{1,2,4}-*.sql` and the plan.
  - Record: the Log. These edits are committed before S3 (U0's done rule).

- [x] S3 · **Live: P01, then its login; Goal 1 before P05** (U1, part 1). The first live write.
  - Run the Start rule, then the state read (live and copy read not applied).
  - The dump:
    - `f=$($S/dump.sh | tail -n 1)`, then `/srv/critter-ai/ops/bin/game-backup-pull`.
    - `tail -n 1 /srv/critter-ai/agent-state/game-backups/pull.log` must say `copied $f`.
    - If either fails, no live write runs (Failure handling, last row).
  - P01:
    - Run `$S/db.sh live -v target=phaser_june -f db/proposals/01-read-only-agent-role.sql` through the write template, saved as `NN-p01-live.out`. It must exit 0.
    - `state.sql` reads `p01 t 16 f` on live and `p01 t 0 f` on the copy.
    - `$S/live-check.sh p01` passes, and `$S/db.sh dev -tAc 'select 1'` passes (CI's route still reaches the copy).
  - The login (Data model, "How it runs"). Nothing connects as the reader before `apply` commits.
    - `node $S/p01-finish/reader-login.mjs env /srv/critter-ai/agent-state/secrets/critter-connect.env.local.read-only`, then `stat -c %a` on the file prints `600`.
    - Run the write template with `node $S/p01-finish/reader-login.mjs apply <that file>` in place of `db.sh`, saved as `NN-login-live.out`. It must exit 0. Before reading the output, `grep -cE 'SCRAM-SHA-256\$|critter_reader:[0-9a-f]{48}@' <out>` must print 0.
    - `state.sql` reads `login t` on live, and `$S/live-check.sh login` passes.
  - Goal 1: `$S/p01-finish/reader-check.sh > $S/queries/NN-reader-check-s3.out 2>&1` exits 0 and prints the phase `before-p05`. Bullets 1, 2 and 4 pass. The TEMP check gives 00000, so bullet 3 waits for S4. A rerun waits 15 s first (finding 2).
  - If PgBouncer refuses the login, or a P01 check in `reader-check.sh` fails: follow their Failure handling rows.
  - Record: the Write record (P01, login). P01's line 1 gets its live clause plus `login <UTC>`, and the `<D>` in its refresh note is filled. Then the Log.

- [x] S4 · **Live: P05; Goal 1 complete** (U1, part 2).
  - Run the Start rule, then the state read. Live reads `p01 t 16 f` and `p05 t`, with `login t` (or `f` if S3 recorded a refusal).
  - `f=$($S/dump.sh | tail -n 1)`.
  - P05:
    - Run `$S/db.sh live -v target=phaser_june -f db/proposals/05-revoke-public-temp.sql`, saved as `NN-p05-live.out`. It must exit 0.
    - `state.sql` reads `p05 f` on live, and `$S/live-check.sh p05` passes.
  - Goal 1: `reader-check.sh > $S/queries/NN-reader-check-s4.out 2>&1` exits 0 and prints the phase `after-p05`. All four bullets pass (TEMP gives 42501).
    - If only the TEMP check fails, P05 is rolled back (Failure handling) and P01 stays.
    - With no reader login (S3), run `$S/db.sh live -f $S/p01-finish/reader-grants.sql` instead. It must exit 0, and Goal 1 is recorded unmet (AD11).
  - Record: the Write record (P05), P05's line 1, and the Log.

- [x] S5 · **Dev copy: P02** (U2).
  - Run the state read (the copy reads `p02 4`), then check that nothing else is running.
  - Run `$S/db.sh dev -v target=phaser_june_dev -f db/proposals/02-drop-redundant-indexes.sql`, saved as `NN-p02-dev.out`. It must exit 0.
  - `state.sql` reads `p02 0` on the copy, `$S/live-check.sh p02-dev` passes, and `$S/e2e.sh p02` prints `1563/1563`.
  - A failure after `COMMIT` follows the Failure handling row for U2–U4: roll back the copy, and P02 gets no live run (S8 then records "skipped").
  - Record: the Write record. Line 1 gets its dev clause, replacing the `DRAFT` line. Then the Log.

- [x] S6 · **Dev copy: P03** (U3). As S5, with `db/proposals/03-drop-unread-timestamps.sql`. `state.sql` goes from `p03 3` to `p03 0`. The tags are `p03-dev` (live-check) and `p03` (e2e).

- [x] S7 · **Dev copy: P04** (U4). As S5, with `$S/db.sh dev-postgres -v target=phaser_june_dev -f db/proposals/04-drop-unused-extensions.sql`. `state.sql` goes from `p04 2` to `p04 0`. The tags are `p04-dev` and `p04`. If the run lands anywhere else, its guard stops it. Then find a route that names `phaser_june_dev`, and never weaken the guard (Decision rules).

- [x] S8 · **Live: P02** (U5, part 1). Only if S5 passed; otherwise check it off as "skipped (S5: <why>)".
  - Run the Start rule and the state read (live `p02 4`, copy `p02 0`), then `f=$($S/dump.sh | tail -n 1)`.
  - Run `$S/db.sh live -v target=phaser_june -f db/proposals/02-drop-redundant-indexes.sql`, saved as `NN-p02-live.out`. It must exit 0.
  - `state.sql` reads `p02 0` on live, and `$S/live-check.sh p02` passes.
  - Lock timeouts: retry twice, a minute apart. If it still times out, it gets one last attempt in S10 (AD2).
  - Any other failure follows Failure handling. The copy's rollback then comes in S11.
  - Record: the Write record, line 1's live clause, and the Log.

- [x] S9 · **Live: P03** (U5, part 2). As S8, with 03; it needs S6 to have passed. `state.sql` goes from `p03 3` to `p03 0`, and the tag is `p03`. `live-check.sh p03` is the proof that the app's prepared statements re-plan (Risks).

- [x] S10 · **Live: P04, the deferred attempts, the tally** (U5, part 3).
  - As S8, with 04; it needs S7 to have passed. `state.sql` goes from `p04 2` to `p04 0`, and the tag is `p04`.
  - Then, under this step's dump and back to back: one more attempt for each proposal that S8, S9 or this step left at lock timeouts, each followed by `state.sql` and `live-check.sh p0N`. This is the one exception to one proposal per session (AD2).
  - Last, `state.sql` on live and on the copy. Each of P02 to P04 is now either applied on both, or not applied on live with its handoff item, and then listed under Decisions for S11.
  - Record: the Write record and the Log.

- [x] S11 · **The copy follows live** (U5r). Check it off as "none needed" if S10 listed nothing. **None needed:** S10's tally (live [50], copy [52]) reads P02–P04 applied on both.
  - One listed proposal per session. If S10 listed more than one, first split this step into S11a, S11b and so on, in list order with P03 last (AD9).
  - For each, roll it back on the copy: `$S/db.sh dev -v target=phaser_june_dev -f $S/rollback-p0N.sql` (P04 through `dev-postgres`), saved as `NN-p0N-dev-rb.out`. It must exit 0.
  - Then `state.sql` reads not applied on the copy, `$S/live-check.sh p0N-dev-rb` passes, and `$S/e2e.sh p0N-rb` prints `1563/1563`.
  - Record: line 1 reads "copy: applied <UTC>, rolled back <UTC>; live: not applied (<why>)". Then the Write record and the Log.

- [x] S12 · **Repo SQL, DEPLOY and the access doc** (U6 and U8, which the Units allow to merge). No database touched.
  - If `origin/main` has moved and touches a file below, rebase first (Units).
  - `<D>` is each proposal's live date, from its line 1. Edit only for what is applied on live: a proposal not applied keeps its lines, and P03 rolled back on both moves its columns last (finding 11).
  - The edits come from the Data model's "Repo edits":
    - `db/schema.sql`: header lines 17-19, the 3 columns, the 4 indexes, the comment at line 69, and the DO block gaining `critter_reader` (finding 6);
    - `init/01-extensions.sql` and `init/README.md`;
    - `deploy/db/app-role.sql` and `deploy/db/dev-role.sql`;
    - `docs/DEPLOY.md:110` (finding 7);
    - the comment at `db/analysis/schema-check.sql:6-7` (finding 8, AD6);
    - `docs/DATABASE_ACCESS.md` (finding 9): lines 64-67, the bold opening of "Agents on the Oracle VPS", a new `### Read-only work: critter_reader` with P01's guarded subshell and the line against session-level `SET`, runbook step 1 creating the copy closed, and step 2's "repeats the close".
  - Verify:
    - `npm run typecheck`, `npm run lint` and `npm test` exit 0.
    - V8 passes, and `rg -n '<D>' db deploy init docs` prints nothing.
    - V5's `rg` read hits only "dropped <D>" notes, `docs/DATABASE_SCHEMA.md` and `docs/schema/phaser-june.mmd` (both S13's).

- [x] S13 · **Map and ERD** (U7). The `db-designer` subagent makes the edits; the session verifies and commits.
  - `docs/DATABASE_SCHEMA.md`: the Data model's list. That covers line 3; species, clues and facts; extensions; roles and grants; the dev copy, with line 332 and AD8's drift kind; the schema check; diagrams at 115 columns; and the new `## Findings` table (F1–F6 with their dates, plus N1). AD9's drift kind goes in only if S11 rolled P03 back on the copy.
  - `docs/schema/`: copy in `$S/erd-build/phaser-june.mmd` and `$S/erd-build/out/phaser-june{,-dark}.{html,svg}`.
    - If P03's live date isn't 2026-11-28, first run `python3 -I $S/erd-build/build.py $S/erd-build/out <D>`, then the skill's `export_svg.py --system-fonts` on each HTML.
    - If P03 isn't applied on live, leave `docs/schema/` as committed.
  - Verify: V6 (expect `11,118,8` if P03 isn't applied on live), then typecheck and lint.

- [x] S14 · **Goal 4, Goal 1 again, H23** (U9).
  - If any proposal was skipped or rolled back, first edit the sets in `$S/queries/10-dd-expected-schema-check.py` and rerun it (`python3 -I`, in `$S/queries/`). For P03 rolled back on the copy only, the dev file keeps its three lines, moved last (AD9). Record it under Decisions.
  - Run V3, V4 and V5, with outputs in `$S/queries/`.
    - If the live diff through `db.sh reader` isn't empty, rerun it as `db.sh live` to tell what the role can see from real drift.
    - If a read the role is meant for fails, add a handoff item (AD7).
  - `reader-check.sh`'s printed phase must match P05's line 1 (AD11).
  - Handoff: set H23 to `Status: closed` and move it under `## Closed`. Its `**Picked up:**` line names what ran where (Write record), the commit and the dumps. New items only from Failure handling.
  - Record: the Log.

- [x] S14a · **Astra MF1: the schema map's live check reads as `critter_reader`.** In `docs/DATABASE_SCHEMA.md`'s schema-check block (≈ line 376), the live run goes through the guarded reader subshell (as `docs/DATABASE_ACCESS.md#read-only-work-critter_reader`: load the read-only file `|| exit 1`, `:?` check, `current_user/current_database` = `critter_reader/phaser_june`); one comment line says WSL has no reader file and runs it as `.env.local`'s `postgres` (a read-only query). No DB write. Verify: run the edited block as written on the Oracle VPS (outside 03:00–04:45 UTC); live line 1 is `database phaser_june `, the diff exits 0 or 1 (not 2), and the live output sorted equals `$S/queries/10-dd-expected-live.sorted`; typecheck, lint 0.
- [x] S14b · **Astra MF2: P01's rotation text.** `db/proposals/01-read-only-agent-role.sql`'s header (≈ lines 38–43): the helper's `apply` only gives the first login (it requires `NOT rolcanlogin`), so rotation is `\password critter_reader` in `./scripts/db` as `postgres` (client-side hash), then the mode-600 settings file by hand, then the reader's guarded subshell to prove it; PgBouncer reload note kept. No rotation is run. `docs/DATABASE_ACCESS.md`'s "Rotating its password: that file's header" stays true. Verify: `rg -n 'rotate|rotat' db/proposals/01-read-only-agent-role.sql` reads as above; typecheck, lint 0.
- [x] S14c · **Astra MF3: V1's reproduce line.** In this plan's V1, drop "or the brief's guarded block (Definition of done)" (it puts `DATABASE_URL` in `psql`'s arguments); reproduce is `$S/e2e.sh <tag>` only. The Brief itself is the owner's text and stays. Verify: `grep -n 'Reproduce' plans/2026-11-28-cc-schema-apply.md` shows only `e2e.sh`.
- [x] S14d · **Astra MF4: DEPLOY's rebuild checks P02–P04.** `docs/DEPLOY.md` rebuild step 6: after the restore, a dump from before 2026-11-28 23:32 UTC (P04's live commit; P02 23:28, P03 23:30) predates P02–P04, so run `db/proposals/02`, `03`, `04` in order as their headers say (first confirm from each header that an already-applied database stops at its pre-check, before any change), before step 7 copies the database to dev. No DB write. Verify: read the step back; V8 empty; typecheck, lint 0.

**Then the code reviews, which are not checklist items** (session rule 6 runs them):
1. Astra's, under `## Code review (Astra)`. Its MUST-FIX steps are inserted here, before S15.
2. Once those steps are done, Gemini's (`gemini-review --code origin/main <plan>`), under `## Code review (Gemini)`. Its MUST-FIX steps are inserted here too.

- [x] S15 · **Final Verification and Summary** (session rule 7). Run this only once both code reviews are recorded and every step they added is checked. Until then, a session's unit is the next review, and this step stays unchecked.
  - Run V1–V10 in order, one job at a time, and record each result in the Log.
  - Write `## Summary`, per the brief's list:
    - per proposal: where it ran, its UTC commit times, its dump and its post-check results (Write record);
    - read-only work from now on: the settings file and P01's guarded subshell, ready for the ops server map;
    - Goal 1 as AD1 reads it (`BEGIN READ WRITE` stands for the session `SET`), and any bullet left unmet;
    - still open: large objects (P01's header) and F2 (`later`);
    - production content build: not needed, since no content changed;
    - the reviews' SHOULD-CONSIDER items;
    - the cost, from `mission usage`.
  - Set `status: done`, commit and push. The release follows as its own unit (session rule 8). There, a failed smoke test means a code revert, never a database rollback.

### Failure modes

Operational failures (exit status, blips, lock timeouts, checks, rollbacks, PgBouncer, smoke) are in the Architecture's Failure handling table; this section doesn't repeat them. It lists the ways S1's and S2's tools could fail, written before their code, each with its isolated test.

- **`db.sh`:**
  1. An unknown mode: prints `db.sh: refused`, exits 1.
  2. A missing or unloadable settings file (`reader` before S3): refused, and never falls back to `.env.local`.
  3. The wrong user/database pair: refused before the caller's args run.
  4. `live` inside 03:00–04:45: refused by `offpeak.sh`.
  5. psql's status lost: `$S/db.sh dev -v ON_ERROR_STOP=1 -f <(printf 'select 1/0;\n')` must exit 3.
  6. A URL printed: no mode's stdout or stderr matches `postgres(ql)?://`.
- **`reader-login.mjs`:**
  1. A self-test mismatch: every mode refuses.
  2. `env` on an existing path: refused, and the file is unchanged.
  3. `apply` on a missing file, a file not mode 600, a URL user other than `critter_reader`, or a password that isn't 48 hex characters: exits 1 before psql starts.
  4. A malformed verifier: refused before psql starts.
  5. A secret on any output: none of the runs above prints the dummy password or `SCRAM-SHA-256$`.
  6. `apply` reaching live during a test: never. Only S3 runs it on a valid file. Its psql-status passthrough is read in the code, and S3's exit line shows it.
- **`live-check.sh`:**
  1. It rewrites the baseline: `places-baseline.json`'s sha256 must be unchanged after S1's run.
  2. It hides a failure: read the code; any non-200, difference or `BAD` must exit 1.
- **`e2e.sh`:**
  1. It runs against the wrong database: `db.sh dev`'s pair check refuses first.
  2. It passes short of 1563: it requires the literal `1563/1563 checks passed`.
  3. It deletes a kept artifact: `e2e-baseline/` (and later `e2e-final/`) must survive S1's run.
- **`state.sql`:**
  1. It writes: it runs inside `BEGIN TRANSACTION READ ONLY` … `ROLLBACK`.
  2. It runs on the wrong database: its guard stops it.
  3. It reads a value outside the two expected sets: that means someone else changed the database (Toolkit).
- **`reader-check.sh`:**
  1. A wrong phase: the script prints the phase it read, and U9 compares it with P05's line 1.
  2. No settings file: `db.sh reader` refuses (S2's test).
  3. The copy case passing on some other error: only `permission denied for database "phaser_june_dev"` counts.
- **Rollback files:**
  1. A body that differs from the proposal's own block: S1's diff catches it.
  2. A run on the wrong database: each keeps `guard_target`, and `rollback-p01.sql` checks the database and user after each `\connect`.

### Risks / open questions

- **Dumps:** the split takes 5 mission dumps, not AD4's 2. At 117 MB each, Hetzner keeps them 14 days, and only S3's is pulled here.
- **The window:** a live step that starts near 02:30 UTC waits up to 2 h 15 in the session.
- **A content build by the owner** between steps changes `/api/places/` and fails `live-check.sh`. The rollback then doesn't clear it, so AD10 stops all writes until the owner answers.
- **The ERD:** if a proposal other than P03 ends unapplied, the ERD doesn't change. Only P03 touches drawn columns.

## Verification

Run in S15, and again in the release. Work in the worktree on `agent/cc-schema-apply` with a clean tree, after `git fetch origin --prune`. Run one job at a time, outside 03:00–04:45 UTC (V9 reads through `db.sh live`). `S=/srv/critter-ai/agent-state/missions/cc-schema-apply`; `NN` is the next free query number.

- **V1 · E2E (first).**
  - `$S/e2e.sh final` must print `1563/1563 checks passed`, the Baseline's count.
  - Artifact: `$S/e2e-final/` (`report.json`, screenshots, `run.log`), kept beside `$S/e2e-baseline/`.
  - Reproduce: run `$S/e2e.sh <tag>` at the final commit. It uses seed 7, and the same seed gives the same run.
- **V2 · Repo checks.** `npm run typecheck`, `npm run lint` and `npm test` exit 0 (186/186).
- **V3 · Goal 1.**
  - `$S/p01-finish/reader-check.sh > $S/queries/NN-reader-check-final.out 2>&1; echo "exit $?"` prints `exit 0`, with a phase that matches P05's line 1 (`after-p05`).
  - With no reader login, `$S/db.sh live -f $S/p01-finish/reader-grants.sql` exits 0 instead, and Goal 1 is reported unmet (AD11).
- **V4 · Goal 4.** Both diffs print their word. The expected files are as S14 left them; the dev one holds only the drift kinds `docs/DATABASE_SCHEMA.md#dev-copy-phaser_june_dev` lists.
  ```bash
  $S/db.sh reader -qAt -f db/analysis/schema-check.sql > $S/queries/NN-final-live-schema-check.out   # db.sh live if no reader login
  $S/db.sh dev    -qAt -f db/analysis/schema-check.sql > $S/queries/NN-final-dev-schema-check.out
  diff <(LC_ALL=C sort $S/queries/NN-final-live-schema-check.out) $S/queries/10-dd-expected-live.sorted && echo live-same
  diff <(LC_ALL=C sort $S/queries/NN-final-dev-schema-check.out)  $S/queries/10-dd-expected-dev.sorted  && echo dev-listed-drift-only
  ```
- **V5 · `db/schema.sql` matches live.**
  - `rg -n 'created_at|updated_at|ix_deduction_clues_(species|category)|ix_species_facts_|pgcrypto|uuid-ossp' --glob '!plans/**' --glob '!db/proposals/**'`: every hit is a "dropped <D>" note, or belongs to a proposal not applied.
  - `rg -n '<D>' db deploy init docs` and `rg -n '^-- DRAFT: not applied' db/proposals` print nothing (the second may list a proposal applied nowhere).
  - The column order, checked against V4's live output, prints `same-order` 5 times:
  ```bash
  L=$S/queries/NN-final-live-schema-check.out
  for t in content_sources species species_deduction_clues species_facts habitat_colormap; do
    diff <(grep "^column $t " $L | awk '{print $4}') \
         <(sed -n "/^CREATE TABLE $t (/,/^);/p" db/schema.sql | sed '1d;$d' | grep -v -E '^ *(UNIQUE|PRIMARY KEY|CONSTRAINT|--)' | awk '{print $1}') && echo "$t same-order"; done
  ```
- **V6 · ERD.** Every line passes. The ERD source parses, and the renders show the same tables and columns as `db/schema.sql` (`$L` is V5's live output):
  ```bash
  node $S/erd-build/parse-mmd.mjs docs/schema/phaser-june.mmd 11,115,8          # exit 0; 11,118,8 if P03 isn't applied on live
  P=$(ls -d ~/.claude/plugins/cache/diagram-design/diagram-design/*/ | tail -1)
  for h in docs/schema/phaser-june.html docs/schema/phaser-june-dark.html; do
    python3 -I ${P}skills/diagram-design/scripts/self_check.py --offline $h; python3 -I ${P}scripts/verify-geometry.py $h; done   # 0 findings each
  for s in docs/schema/phaser-june.svg docs/schema/phaser-june-dark.svg; do python3 -I -c 'import sys,xml.etree.ElementTree as E; E.parse(sys.argv[1])' $s; done
  for t in content_sources species species_deduction_clues species_facts habitat_colormap; do     # same-columns 5 times
    diff <(sed -n "/^$t {/,/^}/p" docs/schema/phaser-june.mmd | sed '1d;$d' | awk '{print $2}') \
         <(sed -n "/^CREATE TABLE $t (/,/^);/p" db/schema.sql | sed '1d;$d' | grep -v -E '^ *(UNIQUE|PRIMARY KEY|CONSTRAINT|--)' | awk '{print $1}') && echo "$t same-columns"; done
  diff <(grep -E '^relation ' $L | grep -v ' sequence ' | awk '{print $2}' | sed 's/.*\.//' | sort) \
       <(grep -E '^[a-z_]+ \{$' docs/schema/phaser-june.mmd | awk '{print $1}' | sort) && echo entities-match
  grep -c -E 'created_at|updated_at' docs/schema/*.svg docs/schema/*.html           # 0 each, when P03 is applied on live
  ```
- **V7 · Smoke.** `$S/live-check.sh final` exits 0: `/api/places/` equals `places-baseline.json`, the pool lengths equal `{"species":76,"clues":3653,"facts":491}`, and `bash deploy/check.sh` passes.
- **V8 · Scope.** Run `git diff --stat origin/main`. This must print nothing:
  ```bash
  git diff --name-only origin/main | grep -v -E '^(plans/2026-11-28-cc-schema-apply\.md|db/proposals/0[1-5]-[a-z-]+\.sql|db/schema\.sql|db/analysis/schema-check\.sql|init/(01-extensions\.sql|README\.md)|deploy/db/(app|dev)-role\.sql|docs/(DATABASE_SCHEMA|DATABASE_ACCESS|DEPLOY|DRIZZLE_ORM_GUIDE)\.md|docs/schema/[^/]+|AGENTS\.md)$'
  ```
- **V9 · Final state.** `state.sql` through `db.sh live` and `db.sh dev`, saved as `$S/queries/NN-state-live-final.out` and `NN-state-dev-final.out`. Each proposal reads as the Write record says. Applied reads `t 16 f` live (`t 0 f` on the copy), then `t`, `0`, `0`, `0`, `f`.
- **V10 · No secret leaked.**
  - `stat -c '%a %U' /srv/critter-ai/agent-state/secrets/critter-connect.env.local.read-only` prints `600 critter-ai`.
  - `rg -l 'critter_reader:[0-9a-f]{48}@|SCRAM-SHA-256\$4096:[A-Za-z0-9+/]{20}' /srv/critter-ai/worktrees/cc-schema-apply $S` prints nothing.

## Code review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. [docs/DATABASE_SCHEMA.md:376](docs/DATABASE_SCHEMA.md:376) — In a fresh shell, the live schema check loads `.env.local` and runs as `postgres`. Use the guarded `critter_reader` invocation here and in the [one-off read example](docs/DATABASE_ACCESS.md:77).
2. [db/proposals/01-read-only-agent-role.sql:38](db/proposals/01-read-only-agent-role.sql:38) — The recommended password-rotation helper requires `NOT rolcanlogin`. It aborts before changing the active reader’s password. Document rotation with `\password critter_reader` and update the mode-600 settings file after success.
3. [plans/2026-11-28-cc-schema-apply.md:924](plans/2026-11-28-cc-schema-apply.md:924) — The E2E reproduction instructions still recommend a fallback that expands the password-bearing `DATABASE_URL` into `psql`’s process arguments. Use the existing `e2e.sh` command exclusively.
4. [docs/DEPLOY.md:110](docs/DEPLOY.md:110) — The rebuild restores P01 and P05 permissions but never checks P02–P04. The last recorded mission dump predates P04, so following the runbook with that dump reinstalls both removed extensions and copies them to dev. Check the restored schema and apply outstanding proposals before refreshing dev.

SHOULD-CONSIDER:

- [docs/DATABASE_ACCESS.md:262](docs/DATABASE_ACCESS.md:262) — Make refresh stop if `pg_dump` fails. The pipeline reports only `psql`’s status, so a dump interrupted between complete SQL statements can leave a partial copy and still report success.

**Disposition (2026-11-28):** MUST-FIX 1 (schema check's live run), 2, 3 and 4 accepted as S14a–S14d. MUST-FIX 1's second half (`DATABASE_ACCESS.md:77`) rejected: Decisions. SHOULD-CONSIDER (refresh's `pg_dump | psql` pipe hides a failed dump) goes to the Summary for the owner.

## Code review (Gemini)

VERDICT: APPROVE
MUST-FIX: none
SHOULD-CONSIDER:
1. [docs/DEPLOY.md:110](docs/DEPLOY.md:110) — "then its password and LOGIN as that file's header says" points to P01's header, whose first-login helper (`reader-login.mjs`) hardcodes the mission worktree path that won't exist after merge; stating `ALTER ROLE critter_reader LOGIN;` + `\password critter_reader` directly (matching `critter_app` and `critter_dev`) makes rebuild self-contained.
2. [docs/DEPLOY.md:110](docs/DEPLOY.md:110) — P04 live committed at `2026-11-28T23:32:10Z`; using `2026-11-28 23:33 UTC` (or `23:32:10Z`) avoids a 10-second boundary ambiguity.
3. [docs/DATABASE_ACCESS.md:208](docs/DATABASE_ACCESS.md:208) (and [docs/DATABASE_SCHEMA.md:377](docs/DATABASE_SCHEMA.md:377), [db/proposals/01-read-only-agent-role.sql:47](db/proposals/01-read-only-agent-role.sql:47)) — Add `unset DATABASE_URL;` at the start of the guarded subshell (as `db.sh` does) for defense-in-depth before the `current_user/current_database` check.
4. [docs/DATABASE_ACCESS.md:262](docs/DATABASE_ACCESS.md:262) — `sh -c 'pg_dump ... | psql ...'` hides a `pg_dump` failure behind `psql`'s exit status; `bash -o pipefail -c` would fail loud on an interrupted dump (also noted by Astra).
5. [docs/DATABASE_ACCESS.md:286-303](docs/DATABASE_ACCESS.md:286) — Add a `critter_reader` refusal check on `phaser_june_dev` to Runbook step 4 so refreshes verify the closed copy directly.

**Disposition (2026-11-29):** no MUST-FIX, so no steps added. SHOULD-CONSIDER 1–5 go to the Summary for the owner (4 repeats Astra's).

## Release

- Rebase: none needed (branch already on `origin/main` `84b3ba56`). Full Verification re-run 00:28–00:45 UTC: V1–V10 pass. E2E 1563/1563 (`$S/e2e-release/`), typecheck/lint 0, test 186/186, reader-check exit 0 phase after-p05 [67], schema-check live-same [68] / dev-listed-drift-only [69], V5 [70], V6 [71], smoke OK [72], V8 in scope (20 files), state unchanged from S15 [73] live / [74] copy, secret file 600 critter-ai, secret scan none.
- PR #91 (https://github.com/kc0588615/phaser-june/pull/91); CI `check` pass 3m10s, `e2e` pass 12m3s (run 46207832878).
- Merge commit `4c554567eaf6c100ed65a829cb3b7e4611eaba24` (`gh pr merge 91 --merge`).
- `deploy critter-connect` exit 0, last line: `deploy critter-connect: live at https://critterconnect.org`. Log: `/srv/critter-ai/agent-state/missions/cc-schema-apply/deploy-release.log`.
- Smoke: `version.txt` = `4c554567…`; play.critterconnect.org/ 200, critterconnect.org/ 200; `live-check.sh release-deployed` OK [75] (`/api/places/` = baseline, pool lengths 76/3653/491, `deploy/check.sh` 39 OK). No page changed (docs, SQL and ERD only); no DB change shipped.

Result: done

## Decisions

- 2026-11-28 · Architecture decisions AD1–AD8 (Goal 1's pass criteria under transaction pooling, retries, rollbacks on both databases, unit split, tools in the state folder, `schema-check.sql` comment only, reads as `critter_reader`, the new drift kind): `## Architecture` → Target design → Decisions.
- 2026-11-28 · Revision after Fable and Astra: AD2 revised (psql's exit status and `state.sql` decide what committed; lock timeouts get one more try at U5's end), AD3 revised (the copy follows live, new unit U5r), AD7 revised (`state.sql` and no-login reads as `postgres`); new AD9 (P03's column order after a copy-only rollback is a listed drift kind), AD10 (a failed smoke check rolls back per the brief; the baseline never changes; a failure that outlasts the rollback stops all writes), AD11 (Goal 1 follows what P01 and P05 committed; a P05 failure never rolls back P01). Same place; item by item in Revision notes.
- 2026-11-28 · Steps: one proposal's writes per session (S1–S15), so U1 splits into S3 (P01 + login) and S4 (P05), U5 into S8–S10: 5 live dumps instead of AD4's 2. Order and commands unchanged; smaller sessions keep each write, its checks and its rollback inside one session's time budget.
- 2026-11-28 · S2: `reader-check.sh` step 1 reads the count and P05's state through `$S/db.sh live` rather than a bare `env -u DATABASE_URL ./scripts/db`: same route, plus the toolkit's pair check and off-peak guard (DRY). `reader-grants.sql` opens with `role_exists`, so a missing role stops at a check of its own rather than at `::regrole`. The `reader-login.mjs` failure-mode tests are kept as `$S/p01-finish/reader-login-tests.sh` (a copy of the helper pointed at a fake `scripts/db` in `/tmp`, so no test can reach a database), repeatable for a later rotation.
- 2026-11-28 · S10 tally: P02, P03, P04 applied on live and the copy (state [50] live, [52] copy); no lock timeouts in S8–S10, so no deferred attempts. S11 has nothing listed: "none needed".
- 2026-11-28 · S12: `docs/DATABASE_ACCESS.md` gains a `### The dev copy` heading after the new reader subsection, so the copy's paragraphs and its Runbook don't read as part of `critter_reader`'s; its opening says "This part" instead of "The rest of this section". All five proposals are applied on live, so every edit used `<D>` = 2026-11-28 and none was skipped.
- 2026-11-28 · Astra code review MF1, second half rejected: `docs/DATABASE_ACCESS.md:77` lists `scripts/db`'s forms (writes and WSL's `--production` included) under Direct PgBouncer access; lines 64–67 already send read-only work to `critter_reader`, and its section shows the guarded subshell. A reader example there would repeat that section (DRY) and doesn't apply on WSL, which has no reader file.

## Log

- 2026-11-28 20:58 UTC · Baseline: typecheck, lint, test 186/186, e2e (dev copy) 1563/1563, check.sh pass; read-only queries [01]-[04] live and dev, API snapshots saved; every proposal's pre-checks hold on both databases.
- 2026-11-28 21:36 UTC · Architecture: db-designer re-checked P01–P05 read-only live + dev [05]–[11] (all match; drafts p01-finish/, erd-build/, expected schema-check); architect wrote Findings + Target design (AD1–AD8, units U0–U9); one MUST-FIX (reader-login.mjs must not print the verifier). No DB write.
- 2026-11-28 21:45 UTC · Fable review: APPROVE_WITH_CHANGES, 3 MUST-FIX (exit-2 connection loss vs committed, dev-applied/live-unapplied rollback rule, live-check after every write), 3 missed, 5 should-consider. No DB query.
- 2026-11-28 21:48 UTC · Astra review: APPROVE_WITH_CHANGES, 5 MUST-FIX (dev copy closed during refresh, uncertain commits checked before retry, dev rollback when live skips incl. P03 column order, verification follows actual P01/P05 outcome, smoke after every write), 2 should-consider. No DB query.
- 2026-11-28 22:01 UTC · Revision: architect resolved all 8 MUST-FIX + 3 MISSED, adopted all 7 SHOULD-CONSIDER (exit-status + state.sql for uncertain commits, U5r copy follows live, AD9 P03 column order, AD10 smoke + brief rollback rule after every write, AD11 checks follow actual P01/P05, refresh runbook creates copy closed). No DB touched.
- 2026-11-28 22:12 UTC · Steps: planner wrote S1–S15 (+ Failure modes for the toolkit, Write record table) and Verification V1–V10 from the revised Units; no DB touched.
- 2026-11-28 22:30 UTC · S1: toolkit in `$S/` (offpeak.sh verbatim, db.sh 4 modes, state.sql, dump.sh, live-check.sh, e2e.sh, rollback-p01…p05.sql; bash -n ok). db.sh FM1–6 pass (unknown mode, reader with no file, wrong pair on a /tmp copy, live at a shimmed 03:30, `select 1/0` exits 3, no URL on any output; caller's SQL never ran on a refusal); pair checks dev, dev-postgres (P04's route reaches `postgres/phaser_june_dev`), live pass. [12] live / [13] dev state.sql: `f 0 t`, `f`, `4`, `3`, `2`, `t` on both. Rollback diffs: only guard lines, BEGIN/COMMIT, and p01's two post-`\connect` checks. live-check.sh s1 OK (39 OK lines), baseline sha256 still `e724c6b6`, a changed baseline or pool length exits 1 (/tmp test). e2e.sh s1 1563/1563 (`$S/e2e-s1/`, baseline kept). No secret in outputs; typecheck, lint pass. state.sql's wrong-database guard read only (PgBouncer routes no other database to test). No DB write.
- 2026-11-28 22:35 UTC · S2: proposal edits (P01 D1 `writes_none` + MAINTAIN/relkind f, D2 `plain_nologin` + createdb/createrole/replication, D3 header: agent login, helper path, `\password` route, PgBouncer reload sentence, `-F/` pair check; refresh note with `<D>`; P02 SC1 `covering_valid` by full definition; P04 D6 `both_installed`); line 1 still DRAFT. `$S/p01-finish/`: `reader-login.mjs` `sql` → `apply` (self-test in every mode, spawns `scripts/db -v VERBOSITY=sqlstate -f -` without DATABASE_URL, psql's status), `reader-tests.sql` asserts `species_live`, new `reader-check.sh`, `reader-grants.sql`, `reader-nologin.sql`, `reader-login-tests.sh`. Verify: self-test pass; FM1–FM6 22/22 PASS (fake scripts/db, exit 7 passed through, no secret on output); `reader-check.sh` exit 1 at `db.sh: refused` [14]; `reader-grants.sql` exit 3 at `role_exists` [15] (reads only); edited checks match [05] dry runs (role name only); test 186/186, typecheck, lint pass; diff vs origin/main: only `db/proposals/0{1,2,4}` + plan; secret scan clean. No DB write.
- 2026-11-28 22:39 UTC · S3 (from `4f3be410`, origin/main `84b3ba56`): state [16] live / [17] dev not applied; dump `phaser_june-2026-11-28T223650Z.dump` (121.8 MB), `game-backup-pull` copied it. P01 live exit 0, committed 22:37:13Z, every post-check 1 [18]; state [19] `p01 t 16 f`, copy [20] `t 0 f`; `live-check.sh p01` OK; `db.sh dev` still reaches the copy. Read-only file written (600 critter-ai); `reader-login.mjs apply` exit 0, committed 22:37:38Z [21] (secret grep 0); state [22] `login t`; `live-check.sh login` OK. PgBouncer accepted the reader. `reader-check.sh` exit 0 [23], phase before-p05: reader sees 76 species; INSERT 25006 (default) / 42501 (READ WRITE); CREATE TABLE 42501; TEMP 00000 (bullet 3 waits for S4); copy refused. P01 line 1 + `<D>` filled.
- 2026-11-28 22:42 UTC · S4 (from `9bfce453`, origin/main `84b3ba56`): state [24] live `p01 t 16 f`, `login t`, `p05 t`; dump `phaser_june-2026-11-28T223948Z.dump` (121.8 MB, in `daily/`). P05 live exit 0, committed 22:40:11Z, every post-check 1 [25] (datacl now `{postgres=CTc,critter_app=c,critter_reader=c}`); state [26] `p05 f`; `live-check.sh p05` OK. `reader-check.sh` exit 0 [27], phase after-p05: all four Goal 1 bullets pass (INSERT 25006/42501, CREATE 42501, TEMP 42501, copy refused); secret grep 0. P05 line 1 filled.
- 2026-11-28 22:56 UTC · S5 (from `b45619ed`, origin/main `84b3ba56`): copy state [28] `p02 4`, nothing else running. P02 dev exit 0, committed 22:41:57Z, every check 1, EXPLAINs use the covering unique indexes [29]; state [30] `p02 0`; `live-check.sh p02-dev` OK; `e2e.sh p02` 1563/1563 (`$S/e2e-p02/`, `e2e-s1/` pruned). P02 line 1 dev clause.
- 2026-11-28 23:11 UTC · S6 (from `607b3b96`, origin/main `84b3ba56`): copy state [31] `p03 3`, nothing else running. P03 dev exit 0, committed 22:57:25Z, every check 1, both pool queries plan [32]; state [33] `p03 0`; `live-check.sh p03-dev` OK; `e2e.sh p03` 1563/1563 (`$S/e2e-p03/`, `e2e-p02/` pruned). P03 line 1 dev clause.
- 2026-11-28 23:26 UTC · S7 (from `b57fb807`, origin/main `84b3ba56`): copy state [34] `p04 2`, nothing else running. P04 dev via `db.sh dev-postgres` (the untested `-d` route reached `postgres/phaser_june_dev`; guard passed) exit 0, committed 23:12:50Z, every check 1, `pg_stat_statements`, `plpgsql`, `postgis` remain [35]; state [36] `p04 0`; `live-check.sh p04-dev` OK; `e2e.sh p04` 1563/1563 (`$S/e2e-p04/`, `e2e-p03/` pruned). P04 line 1 dev clause.
- 2026-11-28 23:30 UTC · S8 (from `b4123c55`, origin/main `84b3ba56`): state [37] live `p02 4`, [38] copy `p02 0`; nothing else running; dump `phaser_june-2026-11-28T232808Z.dump` (121.8 MB, in `daily/`). P02 live exit 0, committed 23:28:28Z, every check 1, EXPLAINs use the covering unique indexes [39]; state [40] `p02 0`; `live-check.sh p02` OK [41]. P02 line 1 live clause.
- 2026-11-28 23:31 UTC · S9 (from `3da49ff8`, origin/main `84b3ba56`): state [42] live `p03 3`, [43] copy `p03 0`; nothing else running; dump `phaser_june-2026-11-28T233007Z.dump` (121.8 MB, in `daily/`). P03 live exit 0, committed 23:30:27Z, every check 1, both pool queries plan [44]; state [45] `p03 0`; `live-check.sh p03` OK [46] (API unchanged, so the app's prepared statements re-planned). P03 line 1 live clause.
- 2026-11-28 23:33 UTC · S10 (from `69fdc61f`, origin/main `84b3ba56`): state [47] live `p04 2`, [48] copy `p04 0`; nothing else running; dump `phaser_june-2026-11-28T233149Z.dump` (121.8 MB, in `daily/`). P04 live exit 0, committed 23:32:10Z, every check 1, `pg_stat_statements`, `plpgsql`, `postgis` remain [49]; state [50] `p04 0`; `live-check.sh p04` OK [51]. No deferred attempts. Tally: live [50] and copy [52] both read every proposal applied. P04 line 1 live clause.
- 2026-11-28 23:36 UTC · S11 (from `1c13919d`, origin/main `84b3ba56`): none needed; S10 listed no proposal unapplied on live ([50] live, [52] copy all applied). No DB touched.
- 2026-11-28 23:45 UTC · S12 (from `974af4a9`, origin/main `84b3ba56`): no DB touched. Edited `db/schema.sql` (header, 3 columns, 4 indexes, clue-index comment, DO block re-grants views to `critter_reader`), `init/01-extensions.sql`, `init/README.md`, `deploy/db/app-role.sql` (REVOKE TEMPORARY from PUBLIC), `deploy/db/dev-role.sql` (REVOKE CONNECT on the copy from PUBLIC), `docs/DEPLOY.md` rebuild step 6, `schema-check.sql` header comment, `docs/DATABASE_ACCESS.md` (writes-only `postgres`, reader subsection + guarded subshell + no session `SET`, runbook step 1 creates the copy closed, step 2 repeats the close). typecheck, lint 0; `npm test` 186/186; V8 empty; `<D>` and `DRAFT` greps empty; V5 hits only `docs/DATABASE_SCHEMA.md`, `docs/schema/phaser-june.mmd` (S13) and schema.sql's "dropped" note; column order vs [10]'s expected live: same-order ×5.
- 2026-11-28 23:58 UTC · S13 (from `4e864c12`, origin/main `84b3ba56`): no DB touched. db-designer edited `docs/DATABASE_SCHEMA.md` (header + `[aNN]` log citations, species/clues/facts, extensions N1, roles+grants incl. `critter_reader` row/bullet, PUBLIC nothing on live, new `## Findings` F1–F6+N1, dev copy drift incl. reader lines + ACLs + gaps, schema-check comment, 115 columns; shifted `deploy/db/` line refs) and copied `$S/erd-build/` mmd + 4 renders into `docs/schema/` (provenance line dated). V6: parse 11,115,8; self_check OK + geometry 0 findings ×2; SVGs parse; same-columns ×5; entities-match (vs [10] expected live); 0 timestamp hits in renders. V5 rg: only dated "dropped" notes; V8 empty; `<D>` grep empty; typecheck, lint 0.
- 2026-11-28 23:52 UTC · S14 (from `5029d1a8`, origin/main `84b3ba56`): no DB write. All five applied, so `10-dd-expected-schema-check.py` unchanged. V3 `reader-check.sh` exit 0 [53], phase after-p05 = P05 line 1 (76 species; INSERT 25006/42501, CREATE 42501, TEMP 42501, copy refused; secret grep 0). V4 via `db.sh reader` [54] live-same, `db.sh dev` [55] dev-listed-drift-only. V5 [56]: rg hits only dated "dropped" notes; `<D>`, DRAFT greps empty; same-order ×5. H23 closed, moved under Closed with its Picked up line. typecheck, lint 0.
- 2026-11-28 23:55 UTC · Astra code review (`astra-review --code origin/main`, exit 0): APPROVE_WITH_CHANGES, 4 MUST-FIX (schema check live as reader, P01 rotation text, V1 reproduce fallback, DEPLOY rebuild P02–P04), 1 SHOULD-CONSIDER (refresh pipe). Accepted as S14a–S14d; MF1's DATABASE_ACCESS:77 half rejected (Decisions). No DB touched.

- 2026-11-28 23:58 UTC · S14a (from `c44a0904`, origin/main `84b3ba56`): no DB write. `docs/DATABASE_SCHEMA.md` schema-check block: live run via the guarded `critter_reader` subshell + WSL comment line. Ran as written: exit 1 (differ), live line 1 `database phaser_june `, live sorted = `10-dd-expected-live.sorted` (live-same) [57], diff [58]; with the reader file missing it stops at exit 2 (no fallback to `postgres`). typecheck, lint 0.
- 2026-11-29 00:00 UTC · S14b (from `d2eccea3`, origin/main `84b3ba56`): no DB touched, no rotation run. `db/proposals/01-read-only-agent-role.sql` header: helper named as first-login only (`apply` needs `NOT rolcanlogin`); rotation = `\password critter_reader` in `./scripts/db` as postgres, settings file by hand (mode 600), guarded subshell's check must pass; PgBouncer reload note kept. Comments only; DATABASE_ACCESS "that file's header" still true. rg rotat reads as intended; typecheck, lint 0.
- 2026-11-29 00:01 UTC · S14c (from `df7a9278`, origin/main `84b3ba56`): plan only, no DB. V1's Reproduce line now `$S/e2e.sh <tag>` only (dropped the brief's guarded block, which puts `DATABASE_URL` in psql args); Brief untouched. `grep -n Reproduce` shows only e2e.sh.
- 2026-11-29 00:05 UTC · S14d (from `cb1d4d04`, origin/main `84b3ba56`): no DB touched. `docs/DEPLOY.md` rebuild step 6: a dump from before 2026-11-28 23:32 UTC brings back what P02–P04 dropped, so run 02, 03, 04 in order with their headers' live command, before step 7's dev copy; checked each header: pre-check (`four_redundant`, `three_columns`, `both_installed`) inside BEGIN under ON_ERROR_STOP, so an already-applied database stops before any change. V8 empty; typecheck, lint 0.
- 2026-11-29 00:20 UTC · Gemini code review (`gemini-review --code origin/main`, exit 0): APPROVE, no MUST-FIX, 5 SHOULD-CONSIDER (rebuild's reader login inline, P04 boundary time, `unset DATABASE_URL` in the guarded subshell, refresh `pipefail`, refresh checks reader refused on copy) → Summary. No DB touched.
- 2026-11-29 00:28 UTC · S15 (from `d0fbc55f`, origin/main `84b3ba56`): final Verification, no DB write. V1 `e2e.sh final` 1563/1563 (`$S/e2e-final/`, kept beside `e2e-baseline/`; `e2e-p04/` pruned). V2 typecheck, lint 0, test 186/186. V3 `reader-check.sh` exit 0 [59], phase after-p05 = P05 line 1 (76 species; INSERT 25006/42501, CREATE 42501, TEMP 42501, copy refused). V4 `db.sh reader` [60] live-same, `db.sh dev` [61] dev-listed-drift-only. V5 [62]: only dated "dropped" notes; `<D>`, DRAFT greps empty; same-order ×5. V6 [63]: parse 11,115,8; self_check + geometry 0 findings ×2; SVGs parse; same-columns ×5; entities-match; 0 timestamp hits. V7 `live-check.sh final` OK [64]. V8 empty (20 files). V9 live [65] `p01 t 16 f`, `login t`, 0, 0, 0, `f`; copy [66] `p01 t 0 f`, rest same. V10 `600 critter-ai`; secret rg none. (V5's bare `rg` read stdin in a non-tty shell; reran with an explicit path and `</dev/null`.)
- 2026-11-29 00:58 UTC · Release: Verification re-run V1–V10 pass (e2e 1563/1563, `$S/e2e-release/`); PR #91 CI check + e2e pass; merged `4c554567`; `deploy critter-connect` OK; version.txt `4c554567`, smoke OK [75].

## Summary

All five proposals are applied: P01 and P05 on live only, and P02, P03 and P04 on the dev copy first, then on live. P01's role is in use: `critter_reader` has a password and `LOGIN`, and its settings file is in place. The repo's schema files, docs and ERD match the result. Players saw no change: `/api/places/` and the pool lengths matched the baseline after every write, and so did the final check. No rollback ran and no new handoff item was needed. H23 is closed.

**Per proposal** (the Write record has every check; query logs `[NN]` in `/srv/critter-ai/agent-state/missions/cc-schema-apply/queries/`; dumps in Hetzner's `/var/backups/critter-connect/daily/`):

| Proposal | Where | Committed (UTC, 2026-11-28) | Dump | Post-checks |
|---|---|---|---|---|
| P01 read-only role | live | 22:37:13; password + `LOGIN` 22:37:38 | `phaser_june-2026-11-28T223650Z.dump` (also pulled to the Oracle VPS by `game-backup-pull`) | all 1 [18], [21]; copy refused by its existing CONNECT ACL [20] |
| P05 PUBLIC `TEMPORARY` revoked | live | 22:40:11 | `phaser_june-2026-11-28T223948Z.dump` | all 1 [25]; `critter_app` still connects |
| P02 drop 4 redundant indexes | copy, then live | copy 22:41:57, live 23:28:28 | live: `phaser_june-2026-11-28T232808Z.dump` | all 1 on both [29], [39]; the pool queries use the covering unique indexes; e2e 1563/1563 after the copy run |
| P03 drop 3 timestamp columns | copy, then live | copy 22:57:25, live 23:30:27 | live: `phaser_june-2026-11-28T233007Z.dump` | all 1 on both [32], [44]; e2e 1563/1563 after the copy run |
| P04 drop `pgcrypto`, `uuid-ossp` | copy (as `postgres`), then live | copy 23:12:50, live 23:32:10 | live: `phaser_june-2026-11-28T233149Z.dump` | all 1 on both [35], [49]; `pg_stat_statements`, `plpgsql`, `postgis` remain; e2e 1563/1563 after the copy run |

Each proposal's line 1 now says what ran where; its rollback block stays in the file.

**Final Verification (S15, 2026-11-29 00:09–00:28 UTC):** every check passed, V1 to V10. E2E 1563/1563 against the dev copy; artifact `/srv/critter-ai/agent-state/missions/cc-schema-apply/e2e-final/` (`report.json`, screenshots, `run.log`; reproduce with `$S/e2e.sh <tag>`, seed 7). typecheck, lint 0; `npm test` 186/186. Goal 1 passes through the read-only file [59]. Goal 4: `schema-check.sql` live as `critter_reader` matches the expected file [60], and the copy shows only listed drift [61]. ERD parses (11 tables, 115 columns, 8 relationships) and matches `db/schema.sql` [63]. Smoke OK [64]; scope: 20 files, all in Scope; secret scan clean.

**Goal 1, as AD1 reads it:** the brief's "also after `SET default_transaction_read_only = off`" is tested as `BEGIN READ WRITE`. It is the same switch for one transaction, so through PgBouncer's transaction pooling it can't leak to the next client. Under the default, an `INSERT` fails 25006 (read-only transaction). With read-only off, `INSERT` and `CREATE TABLE` fail 42501 (permission denied), and so does `CREATE TEMP TABLE` after P05. Connecting to `phaser_june_dev` is refused. Every bullet is met.

**Read-only work from now on** (for the ops server map; the source is `docs/DATABASE_ACCESS.md#read-only-work-critter_reader`):
- Settings: `/srv/critter-ai/agent-state/secrets/critter-connect.env.local.read-only` (mode 600, `critter-ai`), with `DATABASE_URL` as `critter_reader` through PgBouncer `db.critterconnect.org:6432/phaser_june?sslmode=require`. Oracle VPS only; WSL has no reader file.
- Run reads through the guarded subshell. Load the file with `|| exit 1`, because `scripts/db` otherwise falls back to `.env.local`, which is `postgres`:
  ```bash
  ( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.read-only || exit 1; set +a
    : "${DATABASE_URL:?read-only settings not loaded}"
    [ "$(./scripts/db -tA -F/ -c 'select current_user, current_database()')" = critter_reader/phaser_june ] ||
      { echo 'FAIL: not critter_reader on phaser_june'; exit 1; }
    ./scripts/db -f <query file> )
  ```
- Writes keep using `postgres` (`.env.local`). A table added later needs `GRANT SELECT … TO critter_reader`. Rotation: `\password critter_reader` as `postgres`, then update the file by hand (P01's header).

**Still open:**
- Large objects: `critter_reader` can still create large objects (EXECUTE on `lo_create` and the rest, P01's header). This was left open on purpose, as the draft says.
- F2, the clue and fact id rule: owner answered `later`.

**Production content build:** not needed. No content changed.

**Reviews:** architecture reviews: Fable and Astra both APPROVE_WITH_CHANGES, and every MUST-FIX was resolved in Revision. Code reviews: Astra APPROVE_WITH_CHANGES, with 4 MUST-FIX fixed as S14a–S14d (half of MF1 rejected, see Decisions); Gemini APPROVE, no MUST-FIX. SHOULD-CONSIDER items for the owner, none applied:
1. Refresh runbook (`docs/DATABASE_ACCESS.md` ≈262): `sh -c 'pg_dump … | psql …'` reports only `psql`'s status, so an interrupted dump can leave a partial copy and still report success. Use `bash -o pipefail -c` (Astra, and Gemini SC4).
2. `docs/DEPLOY.md` rebuild step 6 points to P01's header for the reader's password and `LOGIN`. That header's first-login helper lives in the mission state folder. State `ALTER ROLE critter_reader LOGIN;` plus `\password critter_reader` inline instead, as for `critter_app` and `critter_dev` (Gemini SC1).
3. The same step's boundary "before 2026-11-28 23:32 UTC": P04 committed at 23:32:10Z, so 23:33 would remove a 10-second ambiguity (Gemini SC2).
4. Add `unset DATABASE_URL;` at the start of the guarded subshell (`DATABASE_ACCESS.md` ≈208, `DATABASE_SCHEMA.md` ≈377, P01 header ≈47) for defense in depth (Gemini SC3).
5. Refresh runbook step 4: also check that `critter_reader` is refused on `phaser_june_dev` (Gemini SC5).

**Cost** (`mission usage cc-schema-apply`, list price, through S15's first start): 26 sessions, 195 minutes. Opus 5.5 $40.79 and Fable 5.2 $3.67, about $44.46. Astra's and Gemini's runs are not counted there.

**Release:** done 2026-11-29. PR #91 merged (`4c554567`) after CI `check` and `e2e` passed; `deploy critter-connect` OK, live `version.txt` = `4c554567`, smoke OK. No database change shipped; the writes were already live.
