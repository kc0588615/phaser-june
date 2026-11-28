---
mission: cc-schema-apply
project: critter-connect
branch: agent/cc-schema-apply
status: active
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
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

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

## Architecture review (Fable)

## Architecture review (Astra)

## Revision notes

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-11-28 20:58 UTC · Baseline: typecheck, lint, test 186/186, e2e (dev copy) 1563/1563, check.sh pass; read-only queries [01]-[04] live and dev, API snapshots saved; every proposal's pre-checks hold on both databases.

## Summary
