---
mission: cc-turtle-ids
project: critter-connect
branch: agent/cc-turtle-ids
status: active
started: 2027-01-02 12:23 UTC
---

# Mission: cc-turtle-ids: correct nine turtles' IUCN numbers, make the write scripts safe, prove tiny ranges show

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


Approved by the owner in chat on 2027-01-02, after a three-agent database review. Evidence: `/srv/critter-ai/agent-state/reviews/2027-01-02-db-deslop/` (`SUMMARY.md`; `reports/claude.md` C1, C2, C6; `reports/astra.md` A01–A05; `reports/gemini.md` F-01, F-03). Read those findings first and check them against today's `main`.

### Owner's words (2027-01-02)
- "yes, you can do 1 and 2" (1: the nine turtles; 2: the content build can change the wrong database, and a build from an old or empty copy takes animals out of play without warning).
- On eleven frog and toad maps with no stated source: "ignore, iucn is the source. it is derived from shapefiles IUCN gave to us to use."
- On three tiny ranges: "fix it by using a marker or something when the polygon is too small to display."
- On the small safeguards (photo credit check, unique names, backup test, old notes): "ignore".

### Goal
1. **Nine numbers are right, and no map is lost.** In `species.iucn_id`, `iucn.id_no` and the profile's `iucnId`:

   | species id | now | correct |
   |---:|---:|---:|
   | 4 | 9605 | 17585 |
   | 12 | 104303 | 9942 |
   | 15 | 9041 | 12696 |
   | 17 | 28859 | 3898 |
   | 18 | 22971 | 39621 |
   | 19 | 9010 | 9023 |
   | 20 | 9781 | 163423 |
   | 21 | 3901 | 9014 |
   | 22 | 3902 | 9017 |

   The correct number is the one in each animal's own Red List link; Wikidata agrees on all nine. On 2027-01-02, live: each old number has exactly one `iucn` row, none of the new ones is used in `species`, `iucn` or `range_traced`, and no foreign key points at either column. So renumber both tables together in one transaction. **Keep the polygons, their other columns and the map credit exactly as they are.** No shapefile import.
2. **It can't come back:** `checkProfile` refuses a profile whose `iucnId` isn't the number in its `redList.url`. The other 108 pass today.
3. **The write scripts refuse the wrong database.** `content -- build`, `iucn -- import` and `scripts/import-natural-earth.mjs` need an explicit target and check database and role inside the transaction before any write, with a short lock timeout. Reuse the trace loader's check (`scripts/trace-range.ts`, `LOAD_ROLES`) as one shared helper; don't write a second one.
4. **A build can't quietly drop animals.** `content -- build` refuses, before deleting anything, when the profiles are empty or would take a playable animal out of play. An intended removal is named by id on the command line.
5. **No animal loses its map quietly.** `content -- ranges` and `content -- build` refuse, before the first file or row changes, when an animal has no range polygon.
6. **Tiny ranges can be seen.** Pinta Island Tortoise (22), Pygmy Three-toed Sloth (30) and De Winton's Golden Mole (32) have a stored shape with zero area. From the code, the journal already adds a dot and ring under 200,000 km² (`RangeMap.tsx`) and the globe an icon on every found range (`Globe.tsx`). Check first, with screenshots of all three on the journal map and the globe, phone and desktop. If all show clearly, change nothing and say so. If one doesn't, add the smallest marker that fixes it, in the client. No change to the views.

### The live write (release only)
- The owner's yes above covers exactly one live write: the 18-row renumbering, as a `db/proposals/` script with pre-checks, post-checks and its rollback. Nothing else is written to live: no content build, no view refresh, no import.
- Prove it on `phaser_june_dev` first, including the rollback, then leave the dev copy renumbered.
- On live, during the release, after the merge and deploy: take a fresh dump (`pg-backup.sh`) and confirm it exists, run the script once in one transaction, and stop without committing if any pre-check differs from the table above.
- Afterwards prove: 117 animals still join to a range polygon through `range_polygons`; the nine polygons are byte for byte the same; `/api/clue-game/ranges/` and `/api/clue-game/pool/` return the same content as before; `schema-check.sql` is still clean.

### Rules
- Test every refusal on `phaser_june_dev` only, never on live.
- The testing rules in `~/AGENTS.md` apply: for logic tested alone, write the ways it can fail first.
- Update the docs and commands these changes make false, and only those.

### Out
- The frog and toad maps and their credit; the turtles' map shapes and credit; photo, name and backup safeguards; old notes the change doesn't touch; the database connection limit; new SQL constraints; full content checks inside the build; a count check for the country file.
- critwire: its own mission, `critwire-turtle-ids`, follows this one.

### Definition of done
- Typecheck, lint, `npm test`, build, and the full E2E once at the end. While working, only the parts touched.
- Artifact: `/srv/critter-ai/agent-state/missions/cc-turtle-ids/e2e-final/`, with the item 6 screenshots beside it.
- Usual reviews: Fable, Astra and Gemini on the architecture, Astra on the code.
- Release as usual, then the live write. If the write fails its checks, leave live as it is, keep the release, and add a handoff item.
- One handoff item at most: the new build command, and that the owner must pull `main` in WSL before his next content build, because an old copy would put the wrong numbers back.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

2027-01-02, `agent/cc-turtle-ids` `e8e93d72` = `origin/main` `b4f3e676` + this plan. `$S` = `/srv/critter-ai/agent-state/missions/cc-turtle-ids`.

- Packages were installed at the mission's start. No migration was run: the repo has none. `.env.local` points at **live** `phaser_june` as `postgres`, though its comment says dev copy. Dev settings: `agent-state/secrets/critter-connect.env.local.dev-copy`.
- `npm run typecheck` 0; `npm run lint` 0; `npm test` 329 pass, 0 fail; `next build` passes (`$S/baseline/build.log`).
- **E2E, the parts this mission can touch, `journal,groups,requests`:** 986/986 in 19 min (`$S/baseline/e2e/report.json`). The full run wasn't repeated: only two plan files differ from `5b7a6199`, which the last mission played whole here today (`cc-picture-pairs/e2e-final/`), and CI on `b4f3e676` is green in every job.
- **Live before the change:** `version.txt` = `b4f3e676` = `origin/main`, so the release ships only this mission.
- Disk 4.7 GB free (90% used).

**The database, live and dev** (read only: `$S/scripts/facts.sql`; outputs `$S/baseline/facts-*.txt`, `schema-*.out`):

- The brief's table holds on both: each old number has one `iucn` row, no new number is used in `species`, `iucn` or `range_traced`, and no foreign key points at either column. Nothing else in the app's schemas holds the number.
- The nine polygons and their other columns have the same md5 on live and dev (the "before" for the proof).
- 117 of 117 animals join to a polygon; `clue_match_ranges` has 117 rows, `iucn` 207, `range_traced` 39.
- `species`, clues and facts are the same on both, by whole-table md5. `clue_match_ranges` differs, in shapes, as `docs/DATABASE_SCHEMA.md` says it may. So compare each database with its own "before".
- `iucn` has the trigger `iucn_one_source`, on `UPDATE OF id_no` too: the renumbering fires it, and it needs READ COMMITTED. `species` has no trigger.
- Everything is owned by `postgres` on live and `critter_dev` on dev, as `LOAD_ROLES` has it.
- Live API answers before: `$S/baseline/live-pool.json` sha256 `11274454…`, `live-ranges.json` `f6a0f468…`. Neither has the `iucn_id`; the pool's Red List links already hold the correct numbers.

**The code** (`$S/scripts/refs.sh`, output `$S/baseline/refs.txt`):

- Nine of 117 profiles differ from their link, exactly the brief's nine. Each old number stands once in its profile and nowhere else in the repo's code or docs (plans, pictures and map files not searched).
- `content -- build` and `-- ranges` take no target and check none; `iucn -- import` and `import-natural-earth.mjs` neither. The last one reads `NATURAL_EARTH_DATABASE_URL` or `DATABASE_URL` from the environment, never `.env.local`, and is plain `.mjs`, while `connect.ts` and the trace loader's check are TypeScript.
- `content -- build` deletes the clues and facts first, then upserts, so an animal missing from the profiles keeps its `species` row but has no clues. `content -- ranges` logs "no range map" and carries on, writing file by file.
- **Order trap:** the merged profiles and the old live numbers disagree until the live write. A content build on live in between would renumber `species` alone, and the next view refresh would lose the nine maps. Goal 5's check stops that, if it joins on the profiles' numbers.

**Tiny ranges (goal 6), looked at on the live site** (same commit): `$S/tiny-before/sheet.png`, made by `$S/scripts/tiny-shots.mjs <base> <folder> <phone|desktop>`.

- **Journal map:** the shape itself is 0.1 px, but a dot and a pulsing ring mark all three, phone and desktop: dot 3.8 px (phone) or 4.3 px, ring about 14 or 16 px where it was frozen for the picture. All three can be found at a glance. In light mode the mark is 2.38 to 1 on the sea and 4.32 on land (computed from the colours). Dark mode wasn't looked at.
- **Globe:** all three have their 28 px icon in the right place, phone and desktop, with their continent picked.

## Architecture

Checked on `b4f3e676`, with light read-only queries on live and dev. Revised once after the three reviews. Nothing was written, and the SQL below has not been run as a whole.

### Findings, by impact

1. **Nine turtles are filed under another number, in three places** (single source of truth; C1, A01, F-01). `db/content/animals/{04,12,15,17,18,19,20,21,22}-*.json:11`, `species.iucn_id`, `iucn.id_no`. The three agree with each other, so the maps show today. Change one alone and that animal loses its map at the next refresh, because both views join `range_polygons.id_no = species.iucn_id`. Fix: one script for both tables, and the nine profiles in the same PR.
2. **A build can take animals out of play and say "Built."** (fail fast; A02). `scripts/content.ts:209-210` deletes every clue and fact, then loads what the folder holds. `readProfiles` returns `[]` for an empty folder, `assertProfilesReady` (`:98`) finds no problem in nothing, and `load` skips empty lists (`:36`). One missing file drops one animal the same way. Two builds can also cross: each statement sees the other's commit, so the second deletes an animal the first just added. Fix: part 5.
3. **Three commands write to whatever `DATABASE_URL` says** (fail fast; C6, A03, F-03). `content.ts:162,204`, `iucn.ts:130-132`, `import-natural-earth.mjs:11-17,97`. `connect()` falls back to `.env.local`, which is live as a superuser (`connect.ts:8`). The country import also lets a second variable, `NATURAL_EARTH_DATABASE_URL`, win over `DATABASE_URL` (`:11`). None sets a lock timeout, so a blocked write waits for ever. Fix: part 4.
4. **A missing map is one line in a log** (fail fast; A05). `content.ts:189` prints "no range map", keeps that animal's old countries and goes on writing the other files. `build` never looks at the polygons. A row alone is no proof either: `iucn.wkb_geometry` takes a null, `iucn -- import` would store an empty shape, and both views drop some rows by presence. Fix: part 6.
5. **Nothing compares the two numbers a profile holds** (C2). `checkProfile` (`src/clueGame/profiles.ts:384-386`) asks only that `iucnId` is a whole number. That is how finding 1 got in. Fix: part 3.
6. **The one good check is private to one script** (DRY). `LOAD_ROLES` and its test sit inside `trace-range.ts:342,354-364`. Fix: part 4.
7. **Small:** once the build reads `range_polygons`, `range_traced` must exist (the view is made of it), so the `to_regclass` branch in `content.ts:205-208` can never be false. Drop it and always run `assertTracedRangesTrue`.

**Fine as they are:** each of the three scripts already has exactly one write transaction, with every database read inside it. The app never reads `iucn_id`. `/pool/` and `/places/` sort their animals by id, so rows that move on disk change no answer. `scripts/birdRef/guard.ts` stays: it is stricter (dev only), has its own tests and isn't in the brief. Tiny ranges: part 7.

### 1. The renumbering: `db/proposals/07-renumber-nine-turtles.sql`

House style of 02 to 06: a header with the commands and the risk, `-v target=`, one transaction, `1 / (…)::int` guards. The same file is the rollback, with `-v rollback=true`. So what is proved on dev is what would run on live, and no check is written twice.

```sql
\if :{?rollback} … \else \set rollback false \endif   -- each on its own line
SELECT 1 / (:'rollback' IN ('true', 'false'))::int AS guard_rollback;
\if :rollback   -- from_col=correct, to_col=wrong; otherwise from_col=wrong, to_col=correct
BEGIN ISOLATION LEVEL READ COMMITTED;       -- iucn_one_source refuses any other level
SET LOCAL lock_timeout = '5s';
SET LOCAL search_path = public;
-- guard_target and guard_role, as in 06
LOCK TABLE species, iucn, range_traced IN SHARE ROW EXCLUSIVE MODE;
CREATE TEMP TABLE nine ON COMMIT DROP AS
SELECT species_id, :from_col AS was, :to_col AS becomes, map_md5, rest_md5
FROM (VALUES (4, 9605, 17585, '72049f74…', 'e5b90cee…'), …) AS t(species_id, wrong, correct, map_md5, rest_md5);
```

- **The table** holds the brief's three columns and, per animal, two fingerprints from the Baseline, which are the same on live and dev: `md5(ST_AsEWKB(wkb_geometry))` for the polygon, and `md5((to_jsonb(i) - 'id_no' - 'wkb_geometry')::text)` for every other column. Before and after are compared with the same constants.
- **Lock, then check.** The lock keeps every other writer out (build, import, trace load) and no reader: players wait for nothing. At `READ COMMITTED`, each check after it sees the latest commit.
- **Before:** first print the nine rows as they stand. Then: all nine species hold `was`; each `was` has exactly one `iucn` row and both fingerprints match; no `becomes` in `species`, `iucn` or `range_traced`; no species without a range polygon.
- **The writes:** `UPDATE species`, then `UPDATE iucn`, joined to `nine`, each `RETURNING` into a count that must be 9. So 18 rows, or none. The order doesn't matter: there is no foreign key, `iucn_one_source` looks only at `range_traced`, and the old and new numbers don't overlap, so `species_iucn_id_key` can't trip halfway.
- **After, before `COMMIT`:** all nine species hold `becomes`; each finds, by its own `iucn_id`, one `iucn` row with both fingerprints; no `was` is left in the three tables; no species without a range polygon. Going through the species' own number is the join both views make, so it also shows that the next refresh finds the nine maps.
- **A repeat run** stops at the first guard with the printed rows showing why, and changes nothing. If the connection drops at `COMMIT`, ask `SELECT iucn_id FROM species WHERE id = 4`: 17585 means it is done.
- **The header** says dev's run time, and for live "straight after this file's merge; `species` 4 has `iucn_id` 17585 where it has run". That line can't go stale on `main`, as 06's did.

**Who and how.** The mission session, with `./scripts/db`.
- **Dev**, under the dev-copy guard, in this order:
  1. With the new profiles and the old numbers still there, run `content -- ranges` and `content -- build` from a copy made as in part 8. Both must refuse and name all nine: the order trap, for real.
  2. Apply; apply again (refuses); `-v rollback=tru` (refuses); roll back; apply. Leave it applied.
- **Dev again, in the release**, after the merge, the deploy and its smoke test: the guide's own step 9 (`docs/SHAPEFILE_BEST_PRACTICES.md:65`), `content -- build --target phaser_june_dev` from merged `main`, once `main`'s CI run has finished. It is the first build that commits. No refresh, since no map changed. The four content tables must equal what they were at the end of the rehearsal, and `content -- check` must find no error. If it fails, stop before the live write and hand off: the owner heals live with this same command (part 2).
- **Live**, last:
  1. Read the nine rows and save both API answers again.
  2. Run `pg-backup.sh`, and go on only at `backup ok: <file>`, with the file listed on the server.
  3. Run the script once.
  4. Prove from outside, as `critter_reader`: the nine fingerprints, found through `species.iucn_id` = `range_polygons.id_no`, and 117 animals joined.
  5. `schema-check.sql` equals the Baseline's. Compare the API answers as `jq -S` output, so key order can't matter.
- **Nothing that could lead to a revert comes after the live write.** Old profiles on `main` beside renumbered tables are the trap's last cell.
- **If a check inside the script fails,** nothing was written: keep the release, add the handoff item. **If the outside proof fails after the commit,** also stop and hand off. The rollback on live waits for the owner's word, because his yes covers one write.

### 2. The order trap

| When | Build from merged `main` on live | Build from an old checkout on live |
|---|---|---|
| After the merge, before the live write | **Refused** by part 6, all nine named, nothing deleted | Writes the old numbers, which live still has: no harm |
| After the live write | Passes, and changes no number | **Puts the nine old numbers back.** The maps go at the next refresh |

- Part 6 closes the first row because it joins on the **profile's** number, never on `species.iucn_id`.
- No code can close the last cell: an old checkout has the old script. That is the handoff item: pull `main` first, then `npm run content -- build --target phaser_june`. It heals: pull `main`, build again, refresh if the views were refreshed meanwhile. The polygons are never touched.
- **Dev has the same trap** from its renumbering until the merge: a build of `main` there by someone else puts the nine old numbers back, and a refresh after it would lose nine maps in every PR's CI. The release's dev build puts the numbers right whatever happened. Read the nine just before it, for the record. If `clue_match_ranges` is then short of 117 rows, refresh both views after it.
- Players see nothing in between. Nothing in the app reads the number, and a refresh at any moment finds both tables in step.
- If the live write fails, this state simply lasts: the game is right, and live builds refuse until it is settled.

### 3. `checkProfile`

One rule after `:386`. The link must be exactly the page for that number:

```ts
const linked = profile.redList?.url?.match(/^https:\/\/www\.iucnredlist\.org\/species\/(\d+)\/\d+$/)?.[1];
if (profile.redList?.url && Number.isInteger(profile.iucnId) && linked !== String(profile.iucnId))
  problems.push(`iucnId ${profile.iucnId} isn't the number in redList.url ${profile.redList.url} (https://www.iucnredlist.org/species/<iucnId>/<assessment id>)`);
```

- Tried on the 117 profiles: it refuses exactly the brief's nine.
- An odd link (another site, `http`, no assessment, a `#` part) fails with the same line, which shows the right form. A missing link or a missing `iucnId` keeps today's line and gets no second one.
- It reaches `npm test`, `preview`, `ranges` and `build` with no other change, since all four call `checkProfile`.

### 4. One target guard: `scripts/target.ts`

```ts
const OWNERS = { phaser_june_dev: 'critter_dev', phaser_june: 'postgres' } as const;  // was LOAD_ROLES
export type Target = keyof typeof OWNERS;
export function parseTarget(given: readonly string[] | undefined): Target; // throws unless it is one name, and a known one
export function targetRefusal(target: Target, seen: { db: string; role: string }): string | null;  // today's words
/** The one way a script opens a write: a transaction that gives up on a lock after 5 s and is on the target, or throws. */
export async function writeTo<T>(sql: postgres.Sql, target: Target, work: (tx: postgres.TransactionSql) => Promise<T>): Promise<T>;
```

- **Inside the transaction, first thing:** `writeTo` sends `SET LOCAL lock_timeout = '5s'`, then reads `current_database()` and `current_user`, then runs `work`. A script can't open a write and forget the check.
- **Four callers** swap `sql.begin(` for `writeTo(sql, target, `: `content.ts` build, `iucn.ts` import, `import-natural-earth.mjs`, and `trace-range.ts` load, which loses `LOAD_ROLES` and its own test. The loader keeps its own argument reading and gains the lock timeout, so a second load of the same bird gives up after 5 s where it waited.
- **`.mjs` and TypeScript:** `import-natural-earth.mjs` imports `./target.ts` as it is. Node 24 strips the types itself; the repo pins Node 24, and I tried it on 24.21. So `target.ts` holds only erasable types and one `import type`. Node also prints a `MODULE_TYPELESS_PACKAGE_JSON` warning, which is harmless; the header says both.
- **One way to name the database:** the country import drops `NATURAL_EARTH_DATABASE_URL` and reads `DATABASE_URL`, as the project's rule says. Nothing else in the repo names the old variable. It still never reads `.env.local`.
- **The commands.** `parseTarget` runs before any file is read or any connection is made.
  - `npm run content -- build --target phaser_june_dev|phaser_june [--remove <id>]…`
  - `npm run iucn -- import <file.shp> "<Genus species>" … --target phaser_june_dev|phaser_june`
  - `node scripts/import-natural-earth.mjs <countries.geojson> --target phaser_june_dev|phaser_june`
- These three parse with Node's `util.parseArgs`, which refuses an unknown flag or a flag with no value. By default it also lets a second `--target` win without a word, so the flag is read as a list and must hold one. A word that doesn't belong (`build x`, a second country file) is refused too. The modes that don't write (`find`, `check`, `ranges`, `photos`, `preview`) refuse `--target` and `--remove`.

### 5. No animal dropped without a name

- **Playable** means what the game means: the animal has a row in `species_deduction_clues` (`pool.ts:80`, and both views). A `species` row with no clues is already out of play and doesn't count.
- **No profiles at all:** `assertProfilesReady` throws "No profiles in db/content/animals". That covers `ranges` too. No flag gets past it.
- **In the build's transaction, before the first `DELETE`:**
  1. `LOCK TABLE species_deduction_clues IN SHARE ROW EXCLUSIVE MODE`. Two builds now run one after the other, and the second sees what the first wrote, or gives up after 5 s. Players still read.
  2. Read the playable animals, with names.
  3. Leaving = playable, minus the animals in `rows.clues` (what this build will write).
  4. Leaving must equal the `--remove` ids exactly. Otherwise throw one line that names every difference.
- **A named id that isn't leaving is refused,** whether its profile is still there or it is already out of play. It is a typo or an old command, and a wrong id must not pass beside a right one. So the same `--remove` line works once; after that, run without it.
- `--remove` may repeat, and takes whole numbers only.
- A removal does what it does today: the clues and facts go, the `species` row stays.

Lives in `content.ts` as `assertOnlyNamedLeave(tx, clueAnimals, named)`.

### 6. No animal without a map

A new small file, `scripts/keptRanges.ts`, beside `countryShapes.ts`. It holds the presence rule once for both of `content.ts`'s queries, and the check both commands call:

```ts
/** The polygons both views draw for each animal in $1, a JSON list of { id, iucn_id }. Change with db/schema.sql's `kept`. */
export const KEPT_POLYGONS_CTE = `ranges AS (
  SELECT p.id AS species_id, i.wkb_geometry AS geom, i.presence
  FROM json_to_recordset($1::json) AS p(id integer, iucn_id bigint) JOIN range_polygons i ON i.id_no = p.iucn_id
), kept_polygons AS (
  SELECT r.species_id, r.geom FROM ranges r
  WHERE r.presence IN (1, 2) OR NOT EXISTS (SELECT 1 FROM ranges x WHERE x.species_id = r.species_id AND x.presence IN (1, 2))
)`;
/** Refuses unless every animal has a real polygon among them. Names every one that doesn't, with its iucnId. */
export async function assertEveryAnimalMapped(tx: postgres.TransactionSql, profiles: readonly AnimalProfile[]): Promise<void>;
```

- **A map** is a kept row with `ST_Dimension(geom) = 2 AND NOT ST_IsEmpty(geom)`. That refuses a null, an empty shape and a point. It refuses an animal whose only good polygon is one the views drop. A polygon of no area passes. Traced birds count, since `range_polygons` holds them.
- Tried on dev, read only: eight made-up animals give the right five refusals; all 117 pass in 0.15 s.
- `RANGES_SQL` takes its first step from the same text, so `kept` becomes `ST_Union(ST_MakeValid(geom))` over `kept_polygons`. Postgres plans both forms the same.
- **`ranges`:** in its read-only transaction, before the long query. Then build every new `range` in memory, throwing if an animal has no result, and only then write the first file. Today it writes as it goes.
- **`build`:** before the lock and the deletes. It takes no lock on the maps: a map deleted a second after a build does the same harm.
- The build's order is then: target, traced credits, maps, lock, leaving animals, delete, load.

### 7. Tiny ranges: closed, nothing changes

- **They aren't empty.** Their stored polygons are 15, 4 and 8 km²: real, but far under a pixel. All three pass part 6.
- **Light mode:** I looked at `$S/tiny-before/sheet.png`. All three are marked and easy to find on the journal map and on the globe, phone and desktop. That is the brief's "If all show clearly, change nothing and say so".
- **Dark mode needs no look.** The globe's map has one set of colours in both modes. The journal's mark (`#6fa8bc`) and land are fixed too, and only the sea changes: the mark is 5.39 to 1 on the dark sea (`#1f2e2b`), against 2.39 on the light one. Dark is the easier case.
- The light sea's 2.39 is the colour of all 117 range maps, not of the tiny ones. Changing it is a redesign the brief doesn't ask for. One line in the Summary.

### 8. How each refusal is tested

Every one on `phaser_june_dev` only. To test "wrong database", connect to **dev** and say `--target phaser_june`; never the other way round.

**No test can change a row, even when the guard it tests is broken.** So no branch build commits on dev before the merge, and nothing here needs a way back. Each case is made so that something else stops it:

| Case | What stops it if the guard fails |
|---|---|
| Anything refused before connecting (T1, R1, `--remove abc`) | `DATABASE_URL` is a dead address, `127.0.0.1:9` |
| Every other build | One fact in the copy ends in a NUL character (`\u0000`). `checkProfile` lets it pass and Postgres refuses it. Facts load last, so a build that passes every check deletes, loads three tables, fails on the fourth and rolls back |
| `iucn -- import` | A made-up shapefile whose id dev already has: the import skips it |
| `import-natural-earth` | One country with `"coordinates": "broken"`, which Postgres refuses. Not a two-point shape: Postgres takes that one |
| `trace -- load` | A made-up trace under a number `iucn` holds: the one-source trigger refuses it |

A refusal counts only in its own words, never in the fallback's.

**`tests/db/write-guards.sh`**, beside the other dev-only scripts:
- It starts under the dev-copy guard and stops unless it is `critter_dev` on `phaser_june_dev`.
- It runs each command under `env -i` with `PATH`, `HOME` and one `DATABASE_URL`. So nothing inherited, `NATURAL_EARTH_DATABASE_URL` or `CLUE_USE_TUNNEL` for example, can send a write elsewhere.
- It copies `scripts`, `src`, `db`, `package.json` and `tsconfig.json` to a temporary folder (5 MB) and links `node_modules`. It edits profiles only there. The folder has no `.env.local`, so a lost setting stops with "DATABASE_URL is required".
- While the refused builds run, another session holds `species_facts`, the first table a build deletes from. So a refusal in its own words, not a lock timeout, came before the first delete. Both locks it takes (this one and T5's) are `SHARE ROW EXCLUSIVE`: no reader waits, CI's included.
- At the end, one fingerprint of the content tables, `iucn`, `range_traced` and the countries is unchanged, and so is every profile file. Its output is the artifact.
- `setval` survives a rollback, so the full set runs last and dev's sequences end where they were.

What can go wrong, written before the code:

| | Failure | Shown by |
|---|---|---|
| T1 | No `--target`, an unknown one, two of them, a misspelt flag or a stray word is accepted | the script, all three commands |
| T2 | The right role on the wrong database is accepted | `tests/db/target.test.ts`, both ways: `postgres` on `phaser_june_dev` for `phaser_june`, and `critter_dev` on `phaser_june` for `phaser_june_dev`. The script shows that all four callers refuse; there the role is wrong too, since dev has one login |
| T3 | The right database with the wrong role is accepted | `tests/db/target.test.ts`, both ways |
| T4 | The check runs after a write, or outside the transaction | the script: builds refuse while `species_facts` is held; the fingerprint is unchanged for all four |
| T5 | A held lock blocks for ever | the script: one session holds the clue table, the full set gives up in about 5 s |
| T6 | The right target is refused | the script: the full set gets as far as the bad fact; the `iucn` import says "already in iucn, skipped" |
| R1 | An empty folder builds | the script |
| R2 | One missing profile builds, or the message names only the first of two | the script |
| R3 | `--remove` with another id, an id that stays, or `abc` passes | the script |
| R4 | A named removal is refused | the script: the set without one profile, with `--remove <id>`, gets as far as the bad fact |
| R5 | A second build commits between the check and the delete | T5's lock, which is the same one |
| M1 | `ranges` writes some files before it refuses | the script: a profile with a free number in both fields |
| M2 | `build` deletes before it refuses, or checks `species.iucn_id` | the script; the order trap on dev |
| M3 | A traced bird, or an extinct animal's range, counts as no map | the full set again; `ranges` below |
| M4 | A null, an empty or a non-polygon shape counts as a map, or one the presence rule drops; or a zero-area one doesn't | `tests/db/kept-ranges.mjs` |
| P1 | A number that isn't the link's passes, a number that only starts it too (`901` for `9017`), or the assessment's own number | `tests/clueGame/content.test.ts` |
| P2 | An odd link passes (the forms in part 3) | the same |
| P3 | A missing link or a missing `iucnId` crashes, or gives two lines | the same |
| P4 | A good profile is refused | the test there today, over all 117. It fails on the nine until they are corrected |

- **`tests/db/kept-ranges.mjs`** calls the real `assertEveryAnimalMapped` on dev, in a transaction that always rolls back. A temporary table named `range_polygons` holds eight made-up animals and hides the view. It is `.mjs` and imports the `.ts`, as the country import does. `write-guards.sh` runs it.
- So T2's and T3's pairs, M4 and P1 to P3 get isolated tests. The rest run the real commands.
- **Not tried:** the right target on `import-natural-earth`. It would empty the countries before anything could fail, and a count check is out by the brief. T2 shows that it goes through `writeTo`.

**On dev after the renumbering:** `content -- ranges`, from the worktree, leaves `git diff db/content` empty: the new numbers find the same maps. It only reads the database.

**The first build that commits** is the release's, from merged `main` (part 1). By then the full set has shown all but the load of the facts and the `COMMIT`, and neither changes here.

### 9. Lines that become false

- `AGENTS.md:37`: the owner's build command.
- `docs/CONTENT_SOURCES.md:9`, `docs/DEPLOY.md:55` and `:78`, and `db/analysis/clue-match/05_text_quality.sql:6`: the build command.
- `docs/SHAPEFILE_BEST_PRACTICES.md`:
  - `:18` and `:51`: the import command.
  - `:38`: the readers of `range_polygons` now include `build`.
  - `:56`: "no range map … stop" becomes a refusal before any file.
  - `:59`: the command, and what it refuses.
  - `:65`: the dev build.
  - `:72`: a removed profile needs `--remove <id>`.
- `docs/DATABASE_SCHEMA.md:26`, `:28`, `:224`, `:235`, `:272`, `:276`, and the comment at `docs/schema/phaser-june.mmd:134`: what `build` reads. `:41`: the command, and that it checks before it deletes.
- In code: the headers of `content.ts` and `iucn.ts`, the usage lines of `iucn.ts` and `import-natural-earth.mjs`, and the `iucnId` comment at `profiles.ts:37`.
- **For the handoff item,** since the mission may not edit them: `~/AGENTS.md:92` gives the old build command too. (`~/.claude/CLAUDE.md` only says "the production content build", which stays true.)
- **Left alone:** comments that only name the command (`db/schema.sql:29`, `phaser-june.mmd:25`, `tests/clueGame/contentPool.ts:1`), the code line numbers in `DATABASE_SCHEMA.md` (the page dates them itself), old research notes and plans, and `docs/DATABASE_ACCESS.md` and `docs/CLUE_MATCH.md` (nothing in them turns false). No CI job, deploy script or skill calls these commands.

### Rejected

- **Import IUCN's shapefiles for the nine** (C1, F-01): the brief keeps the drawn polygons.
- **A separate rollback file:** the same checks twice, and dev would prove a different file.
- **The live write before the merge:** the brief sets the order, and a build from old `main` would undo it.
- **`build` refuses when it would change a number in `species`:** a changed number is a normal content change (`SHAPEFILE_BEST_PRACTICES.md:72`). The map is what matters.
- **The check in `connect()`:** reads would need a target, and it would run outside the transaction.
- **An `assertTarget(tx)` that each script calls:** it can be forgotten, and it would both set and check.
- **`import-natural-earth` as TypeScript with `connect()`:** it would begin to read `.env.local`, which is live, and change a documented command.
- **Folding in `bird-ref`'s guard:** another rule, working, tested, not asked for.
- **A percentage limit, or `--allow-removals` with no ids:** one lost animal would still pass.
- **A snapshot and a tested restore of dev's four content tables** before a branch build: more to write and to get wrong than tests that can't change a row.
- **A database of our own for the tests,** named like dev: a second copy to fill and keep true, and the brief says dev.
- **An advisory lock for builds:** it works only if every writer takes it; a table lock holds for all.
- **A `CHECK` on `species`, an idle timeout, full content checks in the build, a count check for the country file, loading the countries in one statement:** out by the brief, or not in it.

## Architecture review (Fable)

```
VERDICT: APPROVE_WITH_CHANGES
MUST-FIX:
1. The accepted runs (part 8) build a branch into dev without the way back the project asks for.
   docs/SHAPEFILE_BEST_PRACTICES.md:67 allows that only with a snapshot and a tested restore of the
   four tables `build` writes, said in the PR. Part 8 has neither. Its way back is the full build,
   which is the code under test: if a new check wrongly refuses it, dev stays one animal short, and
   an old checkout's build would put the old numbers back beside the renumbered `iucn`.
   Before accepted run 2: snapshot `content_sources`, `species`, `species_deduction_clues` and
   `species_facts` (a `\copy` of each is enough), prove the restore once, and say so in the PR.
   Record under Decisions that the rule's `src` condition isn't met (`profiles.ts` changes) and why
   that is safe here: the rows end as they were.
2. T6's country case can empty dev's `natural_earth.countries`. `import-natural-earth.mjs:67-68`
   skips a feature with no geometry, or one that isn't a Polygon or MultiPolygon. A file "broken"
   that way raises nothing: the TRUNCATE commits and the script prints "Imported 0 countries". The
   brief keeps a count check out, so nothing stops it. Drop the case (T2 already shows the script
   goes through `writeTo`, and the build shows the right target is accepted). Or pin the fixture to
   a Polygon whose coordinates Postgres refuses, try that geometry first in a read-only statement,
   and add the table to item 1's snapshot.
MISSED:
1. The order trap on dev. From the dev renumbering until the merge, `origin/main` holds the old
   numbers and has no map check. A build of `main` into dev in that time (step 9 of the new-animal
   order, another mission) puts the nine old numbers back in dev's `species`. The next refresh
   there loses nine maps, and every PR's CI fails on it. Part 2 covers live only. After the merge,
   read the nine on dev again, and build merged `main` there if they moved.
SHOULD-CONSIDER:
1. Take the nine "after" fingerprints through the views' own join (`species.iucn_id` =
   `range_polygons.id_no`). The views aren't refreshed, so "both views' row fingerprints unchanged"
   holds whatever happened and says nothing about the next refresh.
2. `~/AGENTS.md` and `~/.claude/CLAUDE.md` also give the bare `npm run content -- build`. The
   mission may not edit them, so name them in the handoff item.
3. `db/analysis/clue-match/05_text_quality.sql:6` gives the bare build command too. Add it to part 9.
4. Node prints a MODULE_TYPELESS_PACKAGE_JSON warning when a `.mjs` imports a `.ts` in a package
   with no `"type"`, as here (tried on 24.21; the import works). Say so in `target.ts`'s header, and
   match words in the test's output, not whole output.
5. T5's holding session should take SHARE ROW EXCLUSIVE and nothing stronger, so CI's readers on
   dev never wait.
```

## Architecture review (Astra)

```
VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Part 8 — Production exposure.** `import-natural-earth.mjs` prioritizes `NATURAL_EARTH_DATABASE_URL` over the guarded `DATABASE_URL`. An inherited production URL would make T2’s production target valid. Explicitly clear the override or bind it to the verified dev connection.
2. **Part 8 — Unsafe recovery.** The removal rehearsal violates `docs/SHAPEFILE_BEST_PRACTICES.md:67`. The branch changes `profiles.ts` and lacks a tested restore. Isolate the rehearsal or satisfy the documented safeguards before changing shared dev data.
3. **Part 8 — Country data loss.** T6’s malformed country fixture can silently pass and commit an empty `natural_earth.countries` table. Remove that case or guarantee rollback and provide a tested restore.
4. **Part 6 — Incomplete map guarantee.** `iucn.wkb_geometry` is nullable, and the importer does not explicitly reject empty polygons. Require a non-null, non-empty polygon among the rows selected by the views’ presence rules. Preserve valid zero-area ranges.

SHOULD-CONSIDER:
1. Coordinate dev builds between renumbering and merge. An older build can restore the incorrect IDs.
2. Serialize map validation with range replacements so a concurrent change cannot invalidate a successful build check.
3. Verify the nine polygons through the underlying species-to-range join. Unrefreshed materialized views cannot establish that the next refresh will succeed.
4. Strengthen T4 and R5. Unchanged fingerprints cannot prove guard ordering, and a lock timeout alone cannot prove concurrent builds preserve newly added animals.
```

## Architecture review (Gemini)

```
VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Part 8 — Unverified database-name guard in `targetRefusal`** (`plans/2027-01-02-cc-turtle-ids.md:231`, `plans/2027-01-02-cc-turtle-ids.md:240-241`; compare `scripts/trace-range.ts:342`, `scripts/trace-range.ts:360-363`, `tests/birdRef/guard.test.ts:31-42`): T2 claims to test "Right role, wrong database", but running against `phaser_june_dev` as `critter_dev` with `--target phaser_june` (which expects `postgres`) mismatches *both* database and role. Because T3 only tests "Right database, wrong role", a `targetRefusal` bug that omitted the `seen.db !== target` check and checked only `seen.role` would pass every test in the matrix, violating the brief's target-guard requirement and `AGENTS.md`'s isolation-testing rule. Add explicit "right role, wrong database" cases (e.g. `{ db: 'phaser_june_dev', role: 'postgres' }` for `phaser_june` and `{ db: 'phaser_june', role: 'critter_dev' }` for `phaser_june_dev`) to `tests/db/target.test.ts` alongside T3.

SHOULD-CONSIDER:
1. **Guard `-v rollback` explicitly in `db/proposals/07-renumber-nine-turtles.sql`** (`plans/2027-01-02-cc-turtle-ids.md:141-146`): `psql`'s `\if :rollback` treats a mistyped non-boolean value (e.g. `-v rollback=tru`) as false without aborting under `ON_ERROR_STOP=1`, silently running the forward branch; add `SELECT 1 / (:'rollback' IN ('true', 'false'))::int AS guard_rollback;` before `LOCK TABLE`.
2. **Reject duplicate `--target` flags and stray positionals in `util.parseArgs`** (`plans/2027-01-02-cc-turtle-ids.md:194-198`): with `multiple: false` (default), Node's `util.parseArgs` lets a second `--target` silently overwrite the first (`--target phaser_june_dev --target phaser_june` targets live); parse `--target` with `multiple: true` and fail unless `length === 1`, and reject unexpected extra positionals.
3. **Use a static regex and `Number.isInteger(profile.iucnId)` guard in `checkProfile`** (`plans/2027-01-02-cc-turtle-ids.md:174-175`, `src/clueGame/profiles.ts:384-386`): line 384 does not return early on a missing or non-integer `iucnId`, so interpolating `${profile.iucnId}` into `new RegExp(...)` can emit a spurious second error or throw on malformed input; match `/^https:\/\/www\.iucnredlist\.org\/species\/(\d+)\/\d+$/` and compare `Number(m[1]) === profile.iucnId` only when `Number.isInteger(profile.iucnId)`.
4. **Run `content -- ranges`'s read-only transaction at `REPEATABLE READ`** (`scripts/content.ts:182`, `plans/2027-01-02-cc-turtle-ids.md:218`): `sql.begin('read only isolation level repeatable read', ...)` gives `assertTracedRangesTrue`, `assertEveryAnimalMapped`, and `RANGES_SQL` one consistent snapshot of `range_traced` and `range_polygons` without affecting any write trigger.
5. **Finish Part 9's doc audit** (`plans/2027-01-02-cc-turtle-ids.md:267-279`): `docs/DEPLOY.md:55` also carries the bare `npm run content -- build` command, and `docs/DATABASE_SCHEMA.md:26`, `docs/DATABASE_SCHEMA.md:41`, `docs/DATABASE_SCHEMA.md:272`, `docs/DATABASE_SCHEMA.md:276` still show the bare build command or omit `build` from `iucn`/`range_polygons` readers.
```

## Revision notes

One revision, 2027-01-02. Each item was checked against the code first.

MUST-FIX:
- **Fable 1, Astra 2 (a way back for the dev builds): accepted.** No branch build commits on dev any more. Each test is made so that Postgres stops it if our guard doesn't (part 8). The first build that commits is the guide's own step 9, from merged `main`, before the live write (part 1). So `SHAPEFILE_BEST_PRACTICES.md:67` isn't touched and needs no exception.
- **Fable 2, Astra 3 (T6 can empty dev's countries): accepted.** The case is gone. The wrong-target case uses a shape Postgres refuses, in case the guard is broken. Tried: Postgres accepts a two-point polygon, so the wrong "broken" file would have gone in.
- **Astra 1 (`NATURAL_EARTH_DATABASE_URL`): accepted, in both places.** The script drops the variable (part 4), and the tests start every command with an empty environment (part 8).
- **Astra 4 (a real polygon): accepted.** The check asks for a non-empty polygon that the views' presence rule keeps (part 6). My line "both loaders refuse one" was wrong for `iucn -- import`. Tried on dev with made-up rows: a zero-area polygon passes.
- **Gemini 1 (right role, wrong database): accepted.** Both pairs go into `tests/db/target.test.ts`, and T2 now says what the script can and can't show (part 8).

MISSED:
- **Fable 1 (the order trap on dev): accepted.** Part 2 covers dev. The release's dev build puts the numbers right whatever happened.

SHOULD-CONSIDER:
- **Fable 1, Astra 3 (fingerprints through the join): accepted,** inside the script and outside it. The check on the unrefreshed views is gone: it proved nothing.
- **Fable 2 (the owner's own files): accepted for `~/AGENTS.md:92`.** `~/.claude/CLAUDE.md` doesn't give the command, only "the production content build".
- **Fable 3 (`05_text_quality.sql:6`): accepted** (part 9).
- **Fable 4 (Node's warning): accepted.** Tried: it appears, and the import works. The header says so, and the tests match words, not whole output.
- **Fable 5 (the test's lock): accepted.** Both test locks are `SHARE ROW EXCLUSIVE`.
- **Astra 1 (coordinate dev builds): accepted as in MISSED.** No lock or notice beyond that: `mission status` shows no other active mission here, and the next dev build heals it.
- **Astra 2 (lock the maps during a build): rejected.** A map deleted a second after the build does the same harm, and both views keep drawing the old shape until a refresh. A lock would only move the moment.
- **Astra 4 (stronger T4 and R5): half accepted.** T4 now shows the order, by holding the first table a build deletes from. R5 stays as it is: a real race needs two builds that commit on shared dev, and the lock before the read is Postgres's own guarantee.
- **Gemini 1 (`-v rollback`): accepted,** one line. Its example is off (`tru` counts as true), and the pre-checks already stop a run in the wrong direction. But a typo should say so. Tried on local psql.
- **Gemini 2 (two `--target`s, stray words): accepted** (part 4). Tried: `parseArgs` does let the last one win.
- **Gemini 3 (a fixed pattern in `checkProfile`): accepted** (part 3). It compares text, not `Number(…)`, so `09017` doesn't pass for 9017.
- **Gemini 4 (`REPEATABLE READ` for `ranges`): rejected.** A map that goes between the check and the long query already stops the run, because an animal with no result throws before any file is written. One safeguard is enough.
- **Gemini 5 (more doc lines): accepted,** all five (part 9).

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

- 2027-01-02 · No branch build commits on dev before the merge. The guard tests can't change a row, so they need no snapshot or restore.
- 2027-01-02 · Release order: merge, deploy, smoke test, build merged `main` into dev, then the live write last. If the dev build fails, the live write doesn't run.
- 2027-01-02 · `import-natural-earth.mjs` reads `DATABASE_URL` only. `NATURAL_EARTH_DATABASE_URL` goes: a second name for the database is a second way to hit the wrong one.
- 2027-01-02 · An animal has a map when the views would keep at least one of its polygons and it isn't empty. A tiny or zero-area polygon counts.
- 2027-01-02 · The right target on the country import isn't tried: it would empty dev's countries, and the brief keeps a count check out.

## Log

- 2027-01-02 12:48 UTC · Baseline: typecheck, lint, 329 unit tests and the build pass; E2E `journal,groups,requests` 986/986. The brief's nine rows hold on live and dev, and their polygons' md5 are kept for the proof. The three tiny ranges show on the journal map and the globe, phone and desktop. No code or data changed.
- 2027-01-02 12:58 UTC · Architecture: seven findings and the design. One SQL file renumbers and rolls back; one shared target guard (`scripts/target.ts`) for four write scripts; build and ranges refuse a lost animal or map; tiny ranges need no change. Only read-only queries ran; the SQL hasn't been run as a whole yet. No code or data changed.
- 2027-01-02 13:08 UTC · Fable review: approved with changes, 2 MUST-FIX (a snapshot and tested restore before the dev builds; the broken-country test could empty dev's countries), both checked against the code and the doc and real. They wait for the Revision stage. No code or data changed.
- 2027-01-02 13:10 UTC · Astra review: approved with changes, 4 MUST-FIX. Two repeat Fable's (the restore before the dev builds; the broken-country test). Two are new and real in the code: `import-natural-earth.mjs` takes `NATURAL_EARTH_DATABASE_URL` before `DATABASE_URL`, so the tests must clear it; the IUCN import doesn't refuse a null or empty polygon, so the map check must look for a real one that the views' presence rule keeps. They wait for the Revision stage. No code or data changed.
- 2027-01-02 13:18 UTC · Gemini review: approved with changes, 1 MUST-FIX, checked and real: the tests never try the right role on the wrong database, so a guard that checked only the role would pass; add both cases to `tests/db/target.test.ts`. Also checked: `parseArgs` lets a second `--target` win without a word, and psql takes an unknown `-v rollback=` value as false (`tru` counts as true, unlike its example). It waits for the Revision stage. No code or data changed.
- 2027-01-02 13:27 UTC · Revision: all five distinct MUST-FIX items accepted and worked into the design. No branch build commits on dev before the merge, each refusal test is stopped by something else if its guard fails, the country import reads `DATABASE_URL` only, a map must be a real polygon the views keep, and the guard is tested with the right role on the wrong database. Three suggestions rejected with reasons (one of them half). Spot-checked on dev, read only: the three tiny ranges are real polygons (15, 4 and 8 km²), and Postgres refuses the tests' bad fact. No code or data changed.
  - **To tell the owner, in the Summary and the one handoff item:** while reading the dev settings file, the `architect` printed `CLERK_SECRET_KEY` (a test key of the sign-in removed in 2026) into this server's private session transcript. It isn't in git or this plan, and no code uses it. Deleting the old Clerk instance, or rotating the key, ends it.

## Summary
