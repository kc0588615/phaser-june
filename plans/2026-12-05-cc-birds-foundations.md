---
mission: cc-birds-foundations
project: critter-connect
branch: agent/cc-birds-foundations
status: done
started: 2026-12-05 22:58 UTC
---

# Mission: get Critter Connect ready for birds (game code, a range tracer, traced-range storage)

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


### Goal

1. **The game can hold birds,** with no bird profile yet:
   - `covering: 'feathers'`, with its question, short question, label and face (`src/clueGame/profiles.ts`, `questionMatch.ts`, `clueFaces.ts`), and every check that lists coverings.
   - Birds fly off the board: `travelOf` (`animalBoard.ts`) returns `fly` for class Aves, and walks a flightless bird. `travelOf` reads raw tags only, and a `wings` sign already exists (`signs.ts`, "Has wings it flies with"). The architect decides how flight and flightlessness are marked, and how that relates to `wings`. Nothing changes for the 78 animals.
   - Range credits that are true for a traced bird. Generated range clues use the source key `iucn_range` (profiles.ts:271–276), credits come from the profile and `sources.json` at build time (`questionMatchContent.ts`), and `JournalSheet.tsx` has hard-coded text. A traced range must be credited as "traced from the IUCN Red List map", with the map's own citation (for birds, BirdLife International). That goes through the profile, with no new field required of the 78.
2. **A tracer that turns an IUCN Red List distribution-map PNG into range polygons** (Danby, 2026-12-05: bird ranges are traced from the IUCN maps). The input is the PNG from the Red List page's "Download distribution map" button (`distribution-map-T<SIS ID>A<assessment id>.png`; examples in Notes). The PNG carries no coordinates. The tracer:
   - **places the map on the globe from the picture itself.** It's an Esri basemap in Web Mercator, north-up. Fit scale and offset to the coastlines and borders, matched against the Natural Earth data the repo already imports. The scale bar and the world inset's red box are only a rough first guess, because Mercator scale varies with latitude. Below a stated fit threshold, the tracer refuses; it never guesses.
   - **classifies pixels by legend class,** modelling each pixel as the class's fill blended over any basemap colour. Some fills are see-through, and labels and borders show through them. It keeps only resident classes (`Extant (resident)`, and any native resident class). An unknown legend colour means refuse.
   - **reads each PNG's legend and citation from a small sidecar file** the agent writes by looking at the PNG. That text is near-white and the VPS has no OCR. The tracer checks every swatch colour in the frame against the sidecar.
   - writes valid `MultiPolygon` 4326 GeoJSON, with the source (Red List URL, assessment id, the map's citation) and a traced flag.
   - is TypeScript (`AGENTS.md`), using Node image tooling plus PostGIS. CI runs only `npm ci` and `npm test`, so its tests must run there. Add a dependency only if it's needed, in `package.json`.
3. **The tracer's accuracy is measured on mammals with real polygons** (Notes: Klipspringer, Southern Tamandua, Sunda Pangolin, Western Long-beaked Echidna, plus a landlocked one, also in Notes). Their traces go only into a temporary table, never the traced-range table, because they share `id_no` with real `iucn` rows. The table in the plan gives, for each map:
   - the area overlap with the real polygons;
   - the countries each gives under the repo's overlap rule (`SHAPEFILE_BEST_PRACTICES.md`, the overlap query with its 5% / 5,000 km² rule), listing false and missed countries;
   - an overlay image.
   The Summary says whether tracing is good enough for `country:` clues, and where it fails (small islands, borders on continent-wide maps, maps that cross the antimeridian).
4. **Storage for traced ranges, as the trial recommended (Option B):**
   - a sibling table for traced ranges;
   - one plain view (`iucn` UNION ALL the traced table) that `RANGES_SQL` (`scripts/content.ts`), `clue_match_ranges` and `clue_match_places` (`db/schema.sql`) read;
   - a check that no `id_no` is in both tables;
   - the unique indexes the concurrent refreshes need, and the full grant block (`critter_app`, `critter_reader`, the dev owner).
   **Proof the 78 animals don't move,** on the dev copy:
   - `content -- ranges` rewrites no profile;
   - both views give the same rows before and after: identical geometry, or `ST_Equals` with the same `species_ids` and countries if only vertex order changed.
5. **The live change, as one handoff item for Danby:** a single SQL file in the repo that changes the live schema in one transaction. It creates the traced table and the view, drops and recreates both views with their unique indexes, re-runs the grants, and uses `SET LOCAL statement_timeout = 0`. Before that comes the fresh dump, and after it the two refreshes and `content -- check`. The mission runs that exact file on the dev copy first, and records how long readers were blocked, so the item can warn Danby.
6. **Docs:** `docs/SHAPEFILE_BEST_PRACTICES.md` gets the bird range steps. Danby downloads the PNG; the agent writes the sidecar, traces, checks the overlay and the countries, and loads the trace on the dev copy. Then comes Danby's live load: a file path in the handoff, loaded with the repo's loader, because traced GeoJSON isn't committed (Decision rules). Also update every doc the repo's rules tie to these changes: `docs/DATABASE_SCHEMA.md`, `docs/schema/`, `docs/DATABASE_ACCESS.md`, and `db/analysis/` (the trial's plan lists which).

### Why

Danby wants birds in the game. Birds need new code, a new range route and new sources as well as profiles, too much for one mission. This mission builds the game side and the ranges. `cc-birds-list`, chained after it, builds the sources, the reference data and the bird list. Later missions then only research, trace and add birds, continent by continent.

### Scope

In:
- `src/clueGame/` (profiles, questionMatch, questionMatchContent, clueFaces, animalBoard `travelOf`, signs only for flight marking), `src/components/` only for range credit text (`JournalSheet.tsx`)
- A new tracer and loader under `scripts/`, `scripts/content.ts` (`RANGES_SQL` reading the view, source labels), `db/schema.sql`, a new live-migration SQL file, `deploy/db/dev-role.sql` if grants need it, `package.json`, `tests/`
- `docs/SHAPEFILE_BEST_PRACTICES.md`, `docs/DATABASE_SCHEMA.md`, `docs/schema/`, `docs/DATABASE_ACCESS.md`, `db/analysis/`, `docs/CONTENT_SOURCES.md` (traced-range credit only), `CONTENT_LICENSE.md` (traced-range note only), `AGENTS.md`, `CONTEXT.md`
- The dev copy `phaser_june_dev`: the traced table and view, a temporary table for accuracy traces (dropped afterwards), and the Dwarf Cassowary trace in the traced table (no profile uses it; say in the Summary whether it stays)
- Reading live through `critter-connect.env.local.read-only`

Out:
- Any bird profile, bird list, bird signs, or order and family names (all `cc-birds-list` or later)
- Any write to live `phaser_june`; Danby runs the live SQL (Goal 5)
- Changing the 78 animals' content, ranges, countries, clues, travel or balance, and the two-animal country rule
- Game rules for existing animals: size bands, questions other than the new covering, the dealer, suspect picking, balance settings
- Getting past bot checks or logins (iucnredlist.org answers 403; Danby downloads the PNGs)
- Committing any map PNG, overlay image, traced GeoJSON or BirdLife data: the repo is public, and IUCN's terms forbid redistributing Red List data (`CONTENT_LICENSE.md`). They live in `/srv/critter-ai/agent-state/`. Synthetic test images made by the mission may be committed.

### Definition of done

- Baseline first, recorded in the plan: `npm run typecheck`, `npm run lint`, `npm test`, the balance bot (`node scripts/run-typescript.mjs scripts/balance-044.ts`) and `npm run e2e:fresh` against the dev copy (`CHROME_PATH=$HOME/.local/bin/chrome-nosandbox`).
- Every database command uses the dev-copy guard from the 2026-12-01 trial brief: load `critter-connect.env.local.dev-copy`, then check that `current_database()` is `phaser_june_dev`. Never `.env.local`. Never print a connection string or password. `critter_dev` statements stop at 60 s, so long ones use `SET LOCAL statement_timeout = 0`.
- Tests written before the code (`AGENTS.md`):
  - `feathers` through checks and questions;
  - `travelOf` for a flying bird, a flightless bird, a bat and a walker;
  - the tracer on synthetic maps: known extent and shape, a see-through fill, a label over the range, a non-resident class, an unknown colour (refused), and a map that can't be placed (refused);
  - the no-duplicate `id_no` check;
  - credit text for an IUCN-mapped and a traced animal.
- On the final commit:
  - typecheck, lint and `npm test` exit 0, and `npm run e2e:fresh` passes on the dev copy;
  - the balance bot's output for the 78 animals is identical to the baseline;
  - `content -- check` on the dev copy reports 78 playable and 0/0;
  - `git diff --stat origin/main` touches only files Scope lists.
- Artifacts in `/srv/critter-ai/agent-state/missions/cc-birds-foundations/`: baseline and final checks, every trace (sidecar, GeoJSON, overlay), the accuracy table, the before/after view comparisons, and the dev run of the live SQL with its timing.
- Reviews: the usual Fable, Astra and Gemini architecture reviews.
- The Summary contains:
  - what each piece now does for birds, and what a bird profile still can't express;
  - the accuracy table and the verdict on `country:` clues;
  - the handoff item for the live schema change;
  - what `cc-birds-list` and the bird missions need to know;
  - the mission's cost (`mission usage`).
- Release: critter-connect's release rules (merge, `deploy`, live smoke). The app reads only the two materialized views, never `iucn`, so the deploy doesn't depend on Danby's live change. The release doesn't wait for it, and no content build is needed.

### Decision rules

- **Existing animals must not move.** Every change is additive. If a change would alter any of the 78 animals' clues, questions, travel, ranges or balance, don't make it; record it instead.
- **The tracer refuses rather than guesses:** if a map can't be placed, a colour isn't in the legend, or the country check fails. A failed trace is redone or recorded as a limit, never hand-edited to pass.
- **No gates:** nothing in this mission waits for Danby. The live SQL is his, as a handoff item; the release goes ahead without it.

### Notes

- **Range maps (Danby, 2026-12-05): traced from IUCN Red List distribution-map PNGs.**
  - IUCN's spatial downloads have no birds (Danby's `D:\ArcGIS\data\iucn` holds mammals, reptiles, amphibians, fish and plants).
  - iucnredlist.org answers 403 from the VPS, so Danby downloads each PNG in his browser into `/srv/critter-ai/agent-state/data/birds/iucn-maps/`.
  - IUCN use is allowed for this game (Danby, 2026-11-06), but not redistribution (Scope, Out).
- **The PNGs** (all 2,208 × 3,360 px; map frame about 2,040 px square, north-up, Esri basemap):
  - `distribution-map-T22678111A264122517.png`: Dwarf Cassowary (*Casuarius bennetti*, SIS 22678111, LC, resident, flightless). New Guinea, 200 km scale bar, one class `Extant (resident)`, solid ochre. Labels ("PAPUA NEW GUINEA", "Port Moresby") sit on the range. Citation "BirdLife International and Handbook of the Birds of the World 2013".
  - `…T15485A50191264.png`: Klipspringer. Africa, 500 km bar. The fill is see-through, with borders and labels showing through. Also `Possibly Extant (resident)` in purple: the 2,642 km² patch in the Central African Republic, the presence-3 polygon the trial found, which must stay out. The basemap's mauve border lines are close to that purple. Citation "IUCN (International Union for Conservation of Nature) 2016".
  - `…T12763A123584856.png`: Sunda Pangolin. Southeast Asia and many islands, 200 km bar, solid ochre. Citation "IUCN SSC Pangolin Specialist Group 2019".
  - `…T21350A210445394.png`: Southern Tamandua (South America).
  - `…T23179A21964204.png`: Western Long-beaked Echidna (the same New Guinea map as the cassowary).
  - None tests a map without a coast. If no landlocked PNG is in the folder when the tracer is ready (Ili Pika, Golden Snub-nosed Monkey or Ethiopian Wolf; all have real polygons), add a handoff item asking Danby for one. Don't wait for it.
- **At continent scale,** about 3.4 km per pixel on the Africa map. A 1.5 px error along a 1,000 km border can cross the 5,000 km² overlap threshold, so expect false border countries there.
- The VPS's `python3` has no pip or numpy. Use TypeScript (Goal 2).
- The trial's plan (branch `agent/cc-add-animal-trial`, `plans/2026-12-02-cc-add-animal-trial.md`): its Architecture section has the storage options, and its Summary has "Readiness for birds". Start from both.
- Size bands: `profiles.ts:160–164`. `classColor` (`places.ts`) and `speciesInfo.ts` already know `AVES`.
- `cc-birds-list` is queued to start after this mission finishes.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

## Baseline

From `a43945fc` (branch cut from `origin/main` `38c67a63`), 2026-12-05 ~23:00 UTC, Node v24.21.0. `node_modules` installed by the runner; no migrations (schema baseline `db/schema.sql`). Worktree `.env.local` is NOT the dev copy (its `DATABASE_URL` differs), so every DB command uses the brief's guard (dev-copy env file + `current_database() = phaser_june_dev`). Outputs in `/srv/critter-ai/agent-state/missions/cc-birds-foundations/`.

| Check | Command | Result | Output |
|---|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 | `baseline-typecheck.txt` |
| Lint | `npm run lint` | exit 0 (eslint + theme check) | `baseline-lint.txt` |
| Unit | `npm test` | exit 0, 186/186 pass | `baseline-test.txt` |
| Balance bot | `node scripts/run-typescript.mjs scripts/balance-044.ts` | exit 0; africa (27, 21 sets) careful 99% found / 91% ★★★, asia (17, 15 sets) careful 99% / 82% | `balance-before.txt` (final must match byte for byte) |
| E2E | guard + `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:fresh` | exit 0, 1566/1566 checks, seed 7 | `baseline-e2e.txt`, artifact `e2e-baseline/` |

Database state (read-only queries):
- Dev copy `phaser_june_dev`: 78 species, 207 `iucn` rows, `clue_match_ranges` 78 rows, `clue_match_places` 5 rows.
- Live `phaser_june` (read-only file): 78 species, 207 `iucn` rows.
- Maps in `/srv/critter-ai/agent-state/data/birds/iucn-maps/`: the 5 PNGs from Notes (cassowary, Klipspringer, Sunda Pangolin, Southern Tamandua, Western Long-beaked Echidna); no landlocked map yet (handoff item due when the tracer is ready).
- Disk: 3.0 GB free of 45 GB (94%); keep artifacts small.

## Architecture

Read on `agent/cc-birds-foundations` @ `80ec5d7b` (= `origin/main` `38c67a63` + Baseline), 2026-12-05. Database facts are from read-only queries on the dev copy, run inside the guard (`critter_dev/phaser_june_dev`). PNG facts come from a throwaway `sharp` probe kept in `/tmp`, outside the repo. Context7 wasn't available to the architect, so the implementer checks the `sharp` 0.35 calls named below (`raw()`, `composite` with SVG input, `jpeg()`) against its docs.

Revised 2026-12-06 after the three reviews (see Revision notes). The revision re-measured the five PNGs with `sharp`, run through a copy of `scripts/run-typescript.mjs` in `/tmp/archprobe`, outside the repo.

### Findings (ranked by impact)

1. **Three readers each define "a range polygon", and all three hard-wire `iucn`.** They are `RANGES_SQL` (`scripts/content.ts:55`), `clue_match_ranges` (`db/schema.sql:110`) and `clue_match_places` (`:170`). The same join appears in the practice SQL (`db/analysis/clue-match/04_realm_shares.sql:16`, `06_ranges_for_qgis.sql:16`) and in the doc's overlap and after-step-8 checks (`docs/SHAPEFILE_BEST_PRACTICES.md:123,134-135`). A second range source would mean editing every one of them, which breaks DRY. **Fix:** a plain view, `range_polygons`, that all of them read (Goal 4).
2. **The only route that gets a per-map citation to a player is the citation registry, and that route sits outside the listed Scope files.**
   - Generated range clues are always sourced `iucn_range` (`profiles.ts:271,276`). Players never see a generated clue's source: guide lines carry no source (`questionMatchContent.ts:126-127`), and notes are hand-written clues and facts only (`:152-153`).
   - So the only range credit a player sees is the hard-coded footer (`JournalSheet.tsx:99`, "Range maps: IUCN Red List.").
   - Per-animal text reaches the client in exactly three ways: species, clue and fact rows (fixed columns); the bundled `sources.json` and `citations.json`, rendered into `pool.citations` (`cluePool.ts:24`, `pool.ts:86-91`); or a new view column. A new view column would make the deploy depend on Danby's live SQL, which the brief rules out.
   - `iucn_range`'s template is `"{name}. Accessed {accessed}."` (`sources.json:3`), which can't print a map's citation.
   - `checkCitations` checks only hand-written clues and facts, and skips `iucn_range` (`profiles.ts:389,393`), so a traced map page would go unchecked.
   - **Fix:** a traced-range source key, set in the profile's existing `sources` map. Its credit renders through `citations.json`. That takes one new `sources.json` row (Decision D1).
3. **Nothing can mark a bird's travel.** `travelOf` (`animalBoard.ts:321-328`) flies only Chiroptera and `glider`, and never reads `class`. `wings` (`signs.ts:260`) means "Has wings it flies with". Only the flying fox holds it (`45-livingstones-flying-fox.json:74`), and a flightless bird can't truthfully hold it. No sign marks flightlessness. **Fix:** class Aves flies; a new `flightless` sign walks a bird (Goal 1).
4. **The coverings are a closed list in five places.**
   - The type and its texts: `Covering` (`profiles.ts:23`) and `COVERING_TEXT` (`:150-157`), from which `TRAIT_VALUES` (`:313`) derives the values `checkProfile` accepts.
   - The question texts: `QUESTION_TEXT`, `SHORT_TEXT` and `COLUMN_LABEL` (`questionMatch.ts:58-59,84-85,122`).
   - `FACES` (`clueFaces.ts:6`), and the vocabulary table in `docs/CONTENT_SOURCES.md:64`.
   - None of this can move the 78. The dealer builds questions from the set's own traits (`questionGroups`, `animalBoard.ts:94`). `FIXED_QUESTION_TAGS` (`questionMatch.ts:78`) has one reader, the bot's `--deals` section 6 (`balance-044.ts:308`), which will then list `covering:feathers` as never dealt. The baseline uses the default output, which has no section 6.
   - **Record only:** the bare-skin question reads "(no fur or scales)" (`questionMatch.ts:59`). Adding "feathers" there would change text shown for existing animals.
5. **Recreating a materialized view in place blocks every reader for the whole rebuild.** A materialized view can't be altered, so it has to be dropped and created again. Building `clue_match_places` took 45 s on dev (`deploy/db/dev-role.sql:38`), and `DROP` holds ACCESS EXCLUSIVE until `COMMIT`. **Fix:** build both new views under temporary names, compare, then drop and rename at the very end, so readers wait only milliseconds (Goal 5).
6. **Nothing stops one `id_no` from having rows in two range tables.** `iucn -- import` skips an id only if `iucn` already has it (`SHAPEFILE_BEST_PRACTICES.md:21`), and `scripts/iucn.ts` isn't a Scope file. A duplicate would silently join a traced and a real range in all three readers. The accuracy mammals are exactly this case (brief, Goal 3). **Fix:** a trigger on both tables (Goal 4).
7. **`sharp` is installed but not declared.** It's in the tree only as Next's optional dependency (`package-lock.json` `"optional": true`, 0.35.5, with linux-arm64 and linux-x64 binaries). It's the only image library present: there is no `pngjs`, and no `d3-contour` anywhere on disk. Relying on an undeclared package is fragile. **Fix:** declare it in `devDependencies` at the locked version. That rewrites `package-lock.json` (D9).
   - A static `import sharp from 'sharp'` runs through `run-typescript.mjs` unchanged. This was checked by decoding a real PNG through a copy of the runner. It works because sharp 0.35.5 loads its binary through `createRequire(import.meta.url)`, and the runner's `define` points `import.meta.url` at the entry under `scripts/`. The only constraint is the runner's CJS output: no top-level `await`.
8. **The PNGs, measured; corrections to the brief's Notes.**
   - All five share one fixed template: 2208×3360 RGBA, with every pixel opaque. The map frame is x 80–2127 and y 208–2255, 2048×2048. The legend swatches sit at x 84–126: the first row is y 2447–2477, and each further row is 56 px lower. Every inset holds a red box (`R>200, G<100, B<100`).
   - The fills are see-through. Each class has its own opacity, and the opacity changes from map to map:
     - Ochre `#D48D00` blends at α ≈ 0.70 on the Klipspringer and ≈ 0.72 on the Cassowary, so the Cassowary's "solid" fill is see-through too. On the Sunda Pangolin it's ≈ 0.92, nearly opaque.
     - Klipspringer purple `#8A4566` blends at α ≈ 0.68.
     - The Echidna's red "Possibly Extinct" `#A61919` is **hatched**. Its body blends at α ≈ 0.5. On the map, the stripes are grey-pink (≈ (158,139,137)), about 9 px wide and 49 px apart along a row. In the swatch they're light, about 3 px wide and 17 px apart, so the swatch can't tell the map's pitch.
   - So α has to be estimated per class, per map.
   - **The basemap isn't flat.** It has relief shading, a vegetation tint (≈ (224,240,208)), and sea depth bands from ≈ (160,208,240) to ≈ (224,240,248).
     - Off the water hues it's unsaturated: HSV S < 0.2, and no map has more than 31 pixels at S ≥ 0.30.
     - The lightest sea band has B − R ≈ 17–30, and land has B − R ≤ 7. The first design's water rule (B − R ≥ 30) read that band as land, and drew false coasts along it.
   - **The Echidna map isn't the Cassowary's.** It shows the Vogelkop at a 50 km bar, with a hatched presence-4 patch over Salawati.
   - Each mammal map's citation line equals `iucn.citation || ' ' || yrcompiled`, for example "IUCN (International Union for Conservation of Nature) 2016". That gives a free check of the sidecars on those four maps.
   - All four mammals have polygons on dev. 15485 has presence 1, 1, 3; 23179 has presence 1 and 4. Each PNG's assessment id equals its profile's `redList.url`.
9. **The docs will go stale.**
   - `DATABASE_SCHEMA.md:312` says the project has no functions of its own, and `:305` gives critter_reader's 11 relations.
   - The ERD renders (`DATABASE_SCHEMA.md:402-405`) need diagram-design's `export_svg.py`, which isn't on the VPS. Each HTML file holds the same inline SVG as its `.svg`, so both get hand-edited.
   - **Out of Scope, record only:** `docs/CLUE_MATCH.md:38`'s diagram still says "iucn ranges".
10. **After this change, live is behind the repo until Danby runs the SQL.**
    - `content -- ranges` fails with "relation does not exist", because `RANGES_SQL` will read `range_polygons`.
    - So does every doc check that moves to `range_polygons` or `range_traced`, including the step-2b inputs check that runs as `critter_reader` (`SHAPEFILE_BEST_PRACTICES.md:110-118`).
    - `db/schema.sql` and `DATABASE_SCHEMA.md` describe objects live doesn't have yet.
    - That's fail-loud and acceptable, because the doc already runs `ranges` on dev (step 4). The handoff lists all three, and the docs mark the new objects "live: pending H<n>" (Goals 5 and 6).

**Checked and fine:**
- The app reads only `clue_match_ranges` (`src/app/api/clue-game/range/route.ts:20`, `ranges/route.ts:21`), `clue_match_places` (`src/lib/places.ts:15,36`) and the content tables (`cluePool.ts:17-22`). Same columns before and after, so the release doesn't depend on the live SQL.
- After dev gets the migration, `main`'s CI e2e still plays dev: the materialized views keep their columns, and `iucn` is still there for `main`'s `RANGES_SQL`.
- `schema-check.sql` already prints functions and triggers (`:133-138`), so it needs no change.
- `dev-role.sql`'s ownership loops cover new tables, views, materialized views and functions (`:44-66`), so it needs no change.
- Dev's extensions are only `postgis` 3.5.2 (GEOS 3.9), `pg_stat_statements` and `plpgsql`; there is no `postgis_raster`. `natural_earth.countries` is the 10m set: 258 rows, 548k points, SRID 4326.
- `CLASS_TEXT`, `CLASS_PLAIN` (`aves`) and `classColor` already know birds.

### Target design

#### Goal 1: game code (additive; every change is a no-op for the 78)

- **Feathers:**
  - `Covering` gains `'feathers'`, and `COVERING_TEXT.feathers` reads "Its body is covered in feathers.". `TRAIT_VALUES` follows automatically.
  - `questionMatch.ts` gains `'covering:feathers'` in all three maps: "Is it covered in feathers?", "Covered in feathers?" and "Feathers".
  - `clueFaces.ts` gains `'covering:feathers': '🪶'`.
  - `CONTENT_SOURCES.md:64` gains `feathers` (D3).
- **Flight:**
  - New active sign `flightless`: `at('habits', "Can't fly: its wings are too small or weak to lift it (a flightless bird).", 'Its wings are too small or weak to lift it off the ground.', { implies: ['class:aves'], denies: ['wings'] })`. The witness sentence avoids "bird", which is in a bird holder's giveaway words (`CLASS_PLAIN.aves`).
  - `travelOf` becomes:
    1. Chiroptera or `glider`: fly (unchanged).
    2. Class Aves (`familyTree.class.latin === 'Aves'`): `flightless` walks, any other bird flies, whatever its other tags. The brief says a flightless bird walks.
    3. Otherwise the existing swim, dig and walk chain.
  - So a penguin walks too. A swimming flightless bird would be a later rule and the owner's call; it's recorded for `cc-birds-list`.
  - `wings` doesn't change. A flying bird may hold it through a note; `travelOf` never reads it. `flightless` denies it, and `implies: class:aves` makes `signProblems` reject `flightless` on a non-bird.
  - `signs.test.ts:101` changes 201 → 202.
- **Range credit** (D1):
  - `sources.json` gains `{"id": 17, "key": "iucn_range_traced", "tier": 1, "name": "IUCN Red List map (traced)", "url": "https://www.iucnredlist.org", "notes": "The species' Red List distribution map (PNG), traced into polygons by this project (scripts/trace-range.ts) where IUCN offers no spatial data; realms and countries computed as for iucn_range.", "citeAs": "Range traced from the IUCN Red List map ({cite}). Accessed {accessed}."}`. `FULL_CITATION_KEYS` (`citations.ts:28`) gains the key, so a missing `cite` is an error.
  - **Profile marking:** no new field. A traced bird sets the existing `sources.iucn_range_traced` to `<redList.url>#geographic-range`. The fragment keeps the `citations.json` key distinct from the assessment page that `iucn` items cite. Its `citations.json` entry is `{ accessed: <PNG download date>, cite: <sidecar citation, verbatim> }`.
  - `profiles.ts`:
    - Export `TRACED_RANGE_KEY`.
    - `profileClues` sources both range clues from `profile.sources?.[TRACED_RANGE_KEY] ? TRACED_RANGE_KEY : 'iucn_range'`. The 78 have no such key, so their rows stay byte-identical (`source_url` stays null).
    - `checkProfile`: when `sources.iucn_range_traced` is set, it must equal `redList.url + '#geographic-range'`. That needs no database, so `npm test` catches a wrong page.
    - `checkCitations` adds the traced page as an item when it's set.
    - New pure query `tracedRangeProblems(profiles, traced: Array<{ idNo; redlistUrl; citation }>, pages)`.
      - Its rules apply only to ids that have a profile. A traced id with no profile is *staged* (the Cassowary during the proof, or a bird between its trace and its profile) and is ignored.
      - One problem for each of: a traced id whose profile doesn't credit the trace; a profile crediting a trace the table lacks; a `redlist_url` other than the profile's `redList.url`; a `cite` other than the table's `citation`; an id with more than one `(redlist_url, citation)` pair.
  - **Where it runs:** each run reads `SELECT DISTINCT id_no::bigint, redlist_url, citation FROM range_traced` and refuses before writing anything if there's a problem. That keeps the credit true to the polygons used.
    - `content -- ranges` always runs it, in its read-only transaction.
    - `content -- build` runs it inside its transaction, before the deletes, only when some profile credits a trace. Builds of the 78 then don't need the migration.
  - `pool.ts` gains `rangeCredit(pool, speciesId): Citation | null`, beside `keyFacts`: the citation of the page the species' generated range clues (`realm:`/`country:` tags) cite, or null. It's null for the 78, because the `iucn_range` URL has no `citations.json` entry.
  - `JournalSheet.tsx` renders it as a `text-xxs text-neutral-7` line under `RangeMap`, and only when it isn't null. The footer stays as it is: the traced maps are IUCN Red List maps too.
  - `questionMatchContent.ts` needs no change: `sourceOf` already takes the registry name and `profile.sources[key]`.
- **Tests first:**
  - `feathers` through `checkProfile` and the three question texts and face.
  - `travelOf` for a flying bird, a flightless bird, a flightless bird tagged `swimmer` and `system:marine` (walks), a bat and a walker.
  - `flightless` together with `wings`, and on a mammal: each a problem.
  - Credits: an IUCN-mapped profile gives `rangeCredit` null and rows `iucn_range`/null. A traced fixture profile gives `"Range traced from the IUCN Red List map (BirdLife International and Handbook of the Birds of the World 2013). Accessed …"`. A traced profile without a `citations.json` entry is a `checkCitations` error. A traced page other than `redList.url#geographic-range` is a `checkProfile` problem.
  - `tracedRangeProblems`, one case per rule, plus a staged id with no profile (no problem).

#### Goal 2: the tracer

**Layout.**
- A pure core under `scripts/trace/`, with no I/O, no `sharp` and no database, so CI's `npm test` can bundle it.
- A CLI, `scripts/trace-range.ts`, run as `npm run trace -- <mode>` (`package.json`: `"trace": "node scripts/run-typescript.mjs scripts/trace-range.ts"`).
- `sharp` declared in `devDependencies` (`^0.35.5`, the locked version). That rewrites `package-lock.json`; the diff must be only the root's new devDependency and sharp's flag (it becomes `devOptional`, so the Dockerfile's `npm ci --omit=dev` still installs it for Next; the implementer confirms with `npm ls sharp --omit=dev`).
- The CLI imports `sharp` statically. `run-typescript.mjs` doesn't change (finding 7). The CLI runs inside `run(async () => …)` (`scripts/connect.ts`), as `content.ts` does.
- Core modules:
  - `template.ts`: the measured layout (finding 8), plus a check that the page is 2208×3360 and the frame's edges are where expected. Anything else: refuse "unknown layout".
  - `mercator.ts`: EPSG:3857 with R = 6378137. `Fit = { s, x0, y0 }`, with `x = x0 + s·X` and `y = y0 − s·Y`, and its inverse.
  - `legend.ts`: the sidecar parser, swatch reading, and the IUCN label vocabulary.
  - `classify.ts`, `georef.ts`, `vectorize.ts`, `raster.ts` (morphology and the exact distance transform).
  - `index.ts`: `traceMap(raster, sidecar, reference) → TraceResult`, which throws `TraceRefusal`.

**Sidecar** (`<png base>.json` beside the PNG; the agent writes it by looking at the PNG):
```json
{ "legend": [ { "label": "Extant (resident)", "color": "#D48D00" } ],
  "citation": "BirdLife International and Handbook of the Birds of the World 2013",
  "scaleBarKm": 200 }
```
- `id_no` and the assessment id come from the file name `distribution-map-T<id>A<assessment>.png`, and `redlist_url` is derived from them, so the sidecar doesn't repeat them.
- A hatched class adds `"hatched": true`. Its `color` is the body colour.
- `npm run trace -- legend <png>` prints each swatch's body colour and whether it's hatched, for the agent to copy after checking the rows by eye.
- The vocabulary maps a label exactly as printed to IUCN codes:

  | Label | Presence | Origin | Seasonal | Kept |
  |---|---|---|---|---|
  | `Extant (resident)` | 1 | 1 | 1 | yes |
  | `Probably Extant (resident)` | 2 | 1 | 1 | yes |
  | `Extant & Reintroduced (resident)` | 1 | 2 | 1 | yes |
  | `Possibly Extant (resident)` | 3 | | | no |
  | `Possibly Extinct` | 4 | | | no |
  | `Extinct` | 5 | | | no |
  | `Presence Uncertain` | 6 | | | no |
  | `Extant (breeding)` | | | 2 | no |
  | `Extant (non-breeding)` | | | 3 | no |
  | `Extant (passage)` | | | 4 | no |
  | `Extant & Introduced (resident)` | | 3 | | no |

  The kept rule is presence ∈ {1,2}, seasonal = 1, origin ∈ {1,2}. That's the brief's "resident, native" and the views' presence 1–2. A label not in the table means refuse: add it with its codes first.

**Pipeline, all in the frame.** Each step refuses with a named reason and its metrics.

1. **Legend check.** The tracer reads the swatch column.
   - The swatch count must equal the sidecar's entries.
   - Each swatch's body colour must be within ΔE ≤ 12 of its row's `color`, and the swatch must be hatched exactly when its row says so.
   - At least one class must be kept, and no kept class may be hatched. No map has a kept hatched class, and its edge would carry the stripes' error; this is a v1 limit.
   - Otherwise refuse.
2. **Basemap palette and class model** (per class k, swatch colour S_k). A pixel is P = a·S_k + (1−a)·B, with the basemap colour B unknown. The gamut bound a_max,k(P) is the largest a for which (P − a·S_k)/(1 − a) stays inside [0,255]³.
   - **Fill-like** pixels are saturated (HSV S ≥ 0.30) and outside the water hues (185–215°). The basemap has almost none (finding 8), so no saturated fill, listed or not, can enter a palette. Unsaturated listed blends (the purple) are kept out of Π by the gamut bound below.
   - **Π₀:** the colour bins of every pixel that isn't fill-like. Bins are 8 levels wide (32 per channel), kept at a count ≥ 20, then dilated by one bin, so the tolerance is 8–16 levels. Π₀ holds this map's relief, tint and depth bands as they appear.
   - **α_k:** the α in [0.30, 0.95] (step 0.01) that maximises the count of pixels with a_max,k ≥ 0.30 whose unblend (P − α·S_k)/(1 − α) falls in Π₀. A kept class whose peak has under 100 px is refused.
   - **Π**, the basemap palette: the same binning, over the pixels that aren't fill-like and can't be ≥ 50 % of any class (a_max,k < α_k/2 for every k). This also keeps faint, unsaturated blends out, such as the Klipspringer's purple.
   - **Hatched classes** use their body colour only. Their stripes are unsaturated, so they land in Π, or stay unexplained without refusing (step 4).
3. **Membership** (the 50 % coverage rule):
   - A pixel belongs to class k when some a ∈ [α_k/2, α_k] unblends it into Π.
   - Labels and borders *under* a fill unblend into Π, so they stay in the class.
   - A pixel claimed by two classes goes to the smaller unblend residual.
   - **Unobserved pixels** are on-top ink (L* < 35 and chroma < 15) dilated by 4 px (text plus halo), the scale-bar box and a 3 px frame margin. Each takes the class of its nearest observed pixel (multi-source BFS). A label sitting over the range or its edge is filled from its surroundings, not cut out.
   - **Cleanup:** closing at r = 2 (bridges on-top border lines), then remove components and holes under 12 px.
4. **Unknown colours** (D7):
   - Look for pixels that are unexplained (in no class and not in Π), saturated (HSV S ≥ 0.30) and outside the water-hue band (185–215°). Π never holds such a colour (step 2), so an unlisted fill can't be explained away.
   - After an opening at r = 2, which drops roads and other thin lines, any component of 400 px or more means refuse, naming its mean colour and position.
   - An unsaturated unlisted colour passes this check; only the legend check catches it (D7).
5. **Georeference** (finding 8: Web Mercator, north-up; so 3 parameters, no rotation):
   - **Image features:** water pixels within 2 px of land.
     - Water is `B ≥ 200, B − R ≥ 12, B ≥ G`. The 12 sits in the measured gap between land (≤ 7) and the lightest sea band (≥ 17).
     - Land is any other light (V ≥ 0.6) and unsaturated (S < 0.30) pixel, **or any class pixel**, so a range that runs to the sea keeps its coast. Sea labels are neither, so they make no edges.
     - Add the mauve border pixels (`R − G ≥ 8, B − G ≥ 8, |R − B| ≤ 20, 150 ≤ G ≤ 225`).
     - No feature is dropped near a fill.
   - **Masking the reference:** projected reference points inside a class mask are skipped, in scoring and in ICP, because coasts and borders don't show under a fill. A fill over the sea draws a false coast, but the score runs from reference to image only, so an extra image edge can't penalise the right fit.
   - **Reference** (CLI, read-only): `SELECT ST_AsGeoJSON(ST_Boundary(geom), 6) FROM natural_earth.countries WHERE geom && ST_MakeEnvelope(<first-guess window ×2, clamped to ±180°, ±85°>, 4326)`. That's coasts and borders as one channel, densified in TS to 1 px at the guessed scale. Natural Earth here is admin-0 only, so an inland map with no national border in its frame has no features and is refused as unplaceable.
   - **First guess:**
     - Scale: the scale bar's black run, found in the lower-left window, with `scaleBarKm` at the red box's latitude.
     - Centre: the inset's red box, through the inset's fixed Web Mercator constants (a, b, c). The implementer derives these once from fits seeded with `--center lon,lat`, kept as an override and documented; the guess never decides acceptance.
   - **Coarse search:** at ¼ resolution (min-pooled distance transform), scale ±25 % in 1 % steps, offsets ± (the guess's uncertainty + 50 px) in 2-coarse-px steps.
     - Score: the mean truncated chamfer distance min(D(p), 8 px) over at most 2,000 reference points, spaced evenly along the lines, that project inside the frame and outside every class mask.
     - **Support floor:** a candidate is scored only if its unmasked in-frame points would number ≥ 400 at full density and span ≥ 40 % of the frame both ways, as in acceptance. Basins are ranked among supported candidates only, so a shift that pushes the coasts off-frame can't win on a few stray points.
   - **Refinement:** ICP on the 5 best basins. Pair each projected point with the nearest image edge (distance-transform argmin), keep pairs within τ = 8 → 4 → τ_acc px, and solve the linear least squares for (s, x0, y0) with 3×3 normal equations. A 4-parameter run with sx and sy free is a diagnostic only.
   - **Acceptance (stated threshold), all required.** Here τ_acc = max(2 px, 2 km in px), because Natural Earth 10m and Esri's coast differ by km at zoomed-in maps.
     - Inlier fraction ≥ 0.70 at τ_acc.
     - Inlier RMS ≤ max(1.2 px, 1 km).
     - At least 400 inliers, spanning ≥ 40 % of the frame in both x and y.
     - The next-best basin (≥ 20 px or 2 % scale away) scores ≥ 1.25× worse.
     - |sx/sy − 1| ≤ 0.01.
     - The fitted scale is within ±25 % of the scale bar's. The ratio and the frame centre's latitude are reported for every map. All five maps lie within about 10° of the equator, so they can't show whether the bar is true at the centre or at the equator; at 60° the two differ by 2×. Until a high-latitude map settles it (Goal 3), a mismatch refuses.
     - The frame stays within ±180° and ±85°: an antimeridian crossing is refused (D8).
   - The thresholds are set on the synthetic tests and the Cassowary, then **frozen before the accuracy run** (Goal 3). Any later change is recorded with its reason and the accuracy re-run.
6. **Vectorise:**
   - Trace the pixel-edge (crack) boundaries of each kept class's mask: closed rings on pixel corners, so the boundary is the 50 % coverage line, within ±0.5 px.
   - Map them exactly to EPSG:3857 metres with the fit.
   - The core returns, per kept class, `{ legend, codes, rings }`, plus the fit and report. Tests read these without a database.
7. **PostGIS finishing** (CLI, `BEGIN TRANSACTION READ ONLY`, writes nothing):
   ```sql
   WITH a AS (SELECT ST_MakeValid(ST_BuildArea(ST_SetSRID(ST_GeomFromGeoJSON($1), 3857))) g),  -- rings as MultiLineString; even-odd nesting
   s AS (SELECT ST_MakeValid(ST_SimplifyPreserveTopology(g, $2)) g FROM a),                     -- $2 = 0.5 px in metres
   o AS (SELECT ST_Multi(ST_CollectionExtract(ST_MakeValid(ST_Transform(g, 4326)), 3)) g FROM s)
   SELECT ST_AsGeoJSON(g, 6), ST_IsValid(g), GeometryType(g), ST_NumGeometries(g), ST_NPoints(g),
          round(ST_Area(g::geography) / 1e6) FROM o;
   ```
   Refuse unless the result is valid, a `MULTIPOLYGON` and not empty. Worst-case boundary error is 0.5 px from the pixels plus 0.5 px from simplification.
8. **Outputs** in `--out <dir>`, never in the repo:
   - `<base>.geojson`: a FeatureCollection, one Feature per kept class, with properties `{ traced: true, id_no, assessment_id, redlist_url, citation, legend, presence, origin, seasonal, map_file, traced_on, fit: { s, x0, y0, inliers, rms_px, km_per_px } }`.
   - `<base>.overlay.jpg`: the frame at q85, with Natural Earth boundaries (1 px yellow, the fit check) and the trace outline (2 px magenta), composited by `sharp` from an SVG.
   - `<base>.report.txt`: fit metrics, the scale's ratio to the bar, the centre latitude, α per class, pixel counts.
   - On a refusal, `<base>.refused.txt` holds the reason and metrics, and the CLI exits 1.

**CLI modes.**

| Mode | What it does | Database |
|---|---|---|
| `legend <png>` | prints the swatches | none |
| `trace <png> --out <dir> [--center lon,lat]` | traces the map | read-only; dev guard |
| `load <geojson> --target phaser_june_dev\|phaser_june` | loads a trace into `range_traced` (Goal 6) | writes; dev guard, or Danby on live. Inside its transaction, before any write, it asserts `current_database()` = target and the role (`critter_dev` on dev, `postgres` on live). `scripts/connect.ts` falls back to `.env.local`, which is live in WSL and in the VPS checkout |
| `measure <geojson>` | accuracy (Goal 3) | read-only |

The core functions are queries; the CLI does the commands (CQS). Nothing is copied: the PNG is read where it lies.

Budget: under 30 s and under 1 GB per map on the 2-CPU VPS. The tracer's tests add at most 60 s to `npm test`, which takes 21 s today; the time is measured and logged.

**Failure modes, written first** (`tests/trace/tracer.test.ts`). The synthetic maps come from `tests/trace/synthetic.ts`, generated in code at the real template size:
- Esri-like land with relief shading and a vegetation tint, and water in four depth bands, all in the measured colours (finding 8). Mauve borders, and dark labels with white halos.
- An ochre class at α 0.72 and a purple class at α 0.68.
- Swatches, a scale bar and the inset box.
- A synthetic lon/lat reference: an island with a bay, and two countries sharing a border.

| Test | Map | Expected |
|---|---|---|
| T1 known extent and shape | ellipse with a hole, at known lon/lat | fit within 0.5 px and 0.2 % scale; net ring area within 1 %; bbox within 1 px |
| T2 see-through fill | over textured, tinted land, a border and a label under the fill | no holes; area within 1 % |
| T3 label over the range | on-top ink with halo, inside the range and across its edge | no hole; edge within 2 px |
| T4 non-resident class | purple patch beside the range, mauve borders near it, and a hatched non-kept class | only `Extant (resident)` is output; purple and hatch never leak; no refusal |
| T5 unknown colour | green blob on the map only; every swatch matches its row; a colour no listed class can explain (the case the first design's Π absorbed) | refuse, naming its colour |
| T6a unplaceable | all land, no features | refuse with metrics |
| T6b unplaceable | coasts of a different island | refuse with metrics |
| T7 legend mismatch | swatch count ≠ sidecar; wrong colour; hatched flag wrong; unknown label; no kept class; a kept hatched class | refuse |
| T8 fill at the coast | a range covering a whole island; a range spilling over the sea | placed within T1's fit tolerances |

Also: a Mercator round trip, and ring tracing on tiny masks (a square, a square with a hole, two diagonal pixels).

Defects the tests must catch: a half-pixel offset, a flipped y, equirectangular in place of Mercator, label holes, border cuts, purple↔mauve confusion, hatch leaking into a kept class, a depth band read as land, a range's own coast dropped, and a wrong α shrinking or growing the edges.

#### Goal 3: accuracy on the mammals

- `measure <geojson>` takes `id_no` from the file, and passes the trace as a **query parameter** in a `READ ONLY` transaction. No table is written, temporary or not (D6), so a trace can never reach `range_traced`.
- Truth is the doc's kept rule (`SHAPEFILE_BEST_PRACTICES.md:123-125`: presence 1–2, else everything). Per map:
  - Real km², trace km², IoU, precision (∩/trace) and recall (∩/real), all on geography.
  - Countries on each side use the game's own country shapes, not raw Natural Earth (D16).
    - The source is `RANGES_SQL`'s `country_parts`/`country_shapes`: Indonesia split into IDN and IDP, France's overseas parts, Russia.
    - That SQL moves into `scripts/countryShapes.ts`, which `content.ts` and the tracer both import (DRY).
    - A country is kept where km² ≥ LEAST(5 % of that side's range, 5,000 km²), without the two-animal `HAVING`.
    - Listed as false (trace only) and missed (real only), with km² on both sides so borderline cases show.
  - A `measure` overlay: the trace in magenta and the truth in cyan. The truth is simplified to 0.5 px in 3857 and projected with the fit.
- **Maps:** Klipspringer, Sunda Pangolin, Southern Tamandua and Western Long-beaked Echidna, run with the frozen thresholds. The Echidna's hatched presence-4 patch must stay out.
- **Landlocked map:** if no landlocked PNG is in the folder when the tracer is ready, add a handoff item asking Danby for the Ili Pika (`species/15050/45179204`). Don't wait for it.
  - At 43°N it also settles the scale bar's latitude (Goal 2, step 5).
  - An inland map with no national border in its frame refuses (step 5). That's a stated limit, and the Golden Snub-nosed Monkey's map is likely one. The Ethiopian Wolf map may show the Red Sea coast.
- **Artifacts:** `accuracy.md` holds the table: map, km/px, the scale's ratio to the bar and the centre latitude, fit inliers and RMS, km², IoU, precision, recall, countries real/trace/false/missed, overlay path.
- **Verdict rule for the Summary:** "good enough for `country:` clues" when every map has IoU ≥ 0.90 and every false or missed country is borderline (the larger side's overlap under 2× the line). Otherwise the Summary names the failures: small islands under the 12 px floor, borders at continent scale, refused antimeridian maps. Bird missions then must check each traced country against Country Occurrence.

#### Goal 4: storage

```sql
CREATE TABLE range_traced (                      -- ranges traced from Red List map PNGs (scripts/trace-range.ts); never also in iucn
  id_no          bigint   NOT NULL,              -- IUCN taxon id = species.iucn_id, from the PNG name T<id_no>A<assessment_id>
  presence       smallint NOT NULL CHECK (presence IN (1, 2)),   -- IUCN codes of the traced legend class: kept classes only
  origin         smallint NOT NULL CHECK (origin IN (1, 2)),     -- native, reintroduced
  seasonal       smallint NOT NULL CHECK (seasonal = 1),         -- resident
  legend         text     NOT NULL,              -- the class as the map's legend names it
  assessment_id  bigint   NOT NULL,
  redlist_url    text     GENERATED ALWAYS AS ('https://www.iucnredlist.org/species/' || id_no::text || '/' || assessment_id::text) STORED,
  citation       text     NOT NULL CHECK (citation <> ''),       -- the map's own citation line
  traced_on      date     NOT NULL,
  wkb_geometry   geometry(MultiPolygon, 4326) NOT NULL CHECK (ST_IsValid(wkb_geometry) AND NOT ST_IsEmpty(wkb_geometry)),
  PRIMARY KEY (id_no, presence, origin, seasonal)
);
CREATE VIEW range_polygons AS                     -- every range polygon, read by RANGES_SQL and both materialized views
  SELECT id_no, presence, wkb_geometry, false AS traced FROM iucn
  UNION ALL
  SELECT id_no::numeric, presence::numeric, wkb_geometry::geometry(Geometry, 4326), true FROM range_traced;
```
- The view keeps `iucn`'s column names and types (`numeric` and `geometry(Geometry,4326)`), so the three readers change only their relation name, to `JOIN range_polygons i`. The cast keeps the view's geometry column typed. With mixed typmods it would be plain `geometry`, SRID 0 in `geometry_columns`.
- There's one row per kept class. The loader replaces all of a species' rows at once, so every row of an id shares one map.
- **No duplicate `id_no`: a trigger** (D4). It's the only enforcement that holds for every writer: the loader; Danby's `iucn -- import`, which this mission can't change; and the step-2b SQL copy.
  ```sql
  CREATE FUNCTION range_id_in_one_table() RETURNS trigger LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
  BEGIN
    PERFORM pg_advisory_xact_lock(NEW.id_no::bigint);  -- one writer per id, across both tables, until COMMIT
    IF (TG_TABLE_NAME = 'range_traced' AND EXISTS (SELECT 1 FROM iucn WHERE id_no = NEW.id_no))
       OR (TG_TABLE_NAME = 'iucn' AND EXISTS (SELECT 1 FROM range_traced WHERE id_no = NEW.id_no)) THEN
      RAISE EXCEPTION 'id_no % would have range rows in both iucn and range_traced; delete the other first (docs/SHAPEFILE_BEST_PRACTICES.md)', NEW.id_no;
    END IF;
    RETURN NEW;
  END $$;
  CREATE TRIGGER range_traced_one_source BEFORE INSERT OR UPDATE OF id_no ON range_traced FOR EACH ROW EXECUTE FUNCTION range_id_in_one_table();
  CREATE TRIGGER iucn_one_source BEFORE INSERT OR UPDATE OF id_no ON iucn FOR EACH ROW EXECUTE FUNCTION range_id_in_one_table();
  REVOKE EXECUTE ON FUNCTION range_id_in_one_table() FROM PUBLIC;  -- triggers still fire; nobody calls it directly
  ```
  - **The race (D11).** Without the lock, two transactions writing one id to different tables could each pass the check and both commit.
    - The advisory lock makes the second writer wait until the first commits. Its check then takes a fresh snapshot and sees the first writer's row, because the loader and `iucn -- import` both use postgres.js's default READ COMMITTED.
    - The lock is per id, so different ids never wait. Nothing else in the repo takes advisory locks.
  - The doc's Checks keep an audit query: `SELECT id_no FROM iucn INTERSECT SELECT id_no FROM range_traced` returns 0 rows.
  - **The tests are written before the trigger.** Both run under the dev guard and write nothing, and both fail until the migration runs.
    - `tests/db/range-traced.sql` runs with `-1` and ends `ROLLBACK`. It asserts that each of these raises: a traced row with an `iucn` id; an `iucn` row with a traced id; presence 3; an invalid geometry. A clean row inserts.
    - `tests/db/range-traced-race.sh` uses two sessions. Session A inserts a clean traced row, holds its transaction for 5 s, then rolls back. Session B starts 1 s later with `lock_timeout = '2s'` and inserts an `iucn` row with the same id; it must fail with SQLSTATE 55P03 (lock not available), then rolls back.
- **Unique indexes** for `REFRESH … CONCURRENTLY`: `clue_match_ranges_species_id (species_id)` and `clue_match_places_key (key)`, recreated with the same names (Goal 5).
- **Grant block**, replacing `schema.sql:244-252`, same pattern:
  - `critter_app` gets `SELECT` on the two materialized views only; the app never reads the new objects.
  - `critter_reader` (if the role exists) gets `SELECT` on both materialized views, `range_traced` and `range_polygons`. It has no default privileges, so it's 11 → 13 relations.
  - **The dev owner by construction:** the file asserts `current_user = 'critter_dev'` on `phaser_june_dev` and `postgres` on `phaser_june`, so the owners are right without any `ALTER … OWNER`. Future dev copies get them from `dev-role.sql`'s loops, so it needs no change.
- **Proof the 78 don't move,** on dev, as artifacts:
  1. **Before:** `content -- ranges` with the current code; then `git diff --quiet -- db/content/animals`. Snapshot both materialized views in full (CSV, geometry as hex EWKB, about 2 MB).
  2. **The migration,** timed, with the reader probe (Goal 5).
  3. **After:**
     - `content -- ranges` with the branch code; no profile is rewritten.
     - `views-compare.sql` loads the snapshot into `ON COMMIT DROP` temp tables. Every row must be text-identical, or else have `ST_Equals` geometry with the same `species_ids`/`area_km2` (places: the same `species_ids` and bbox).
  4. **The Cassowary:** load it into `range_traced` (a staged id, D12), refresh both views, then repeat step 3. Still identical: no species row has its id.
  5. **Delete the Cassowary's rows from dev** (D12). Dev then matches live once Danby's SQL runs, and the step-2b dev-against-live inputs diff stays clean. Its GeoJSON stays in the artifacts for the bird mission that writes its profile.
  6. **The rest:** the bot byte-identical; `e2e:fresh` and `content -- check` (78, 0/0) on dev.

  The migration's own comparison (below) repeats step 3 on whatever database it runs on.

#### Goal 5: the live SQL

`db/proposals/06-traced-ranges.sql` follows `db/proposals/02`'s established form: a header with rationale, run lines and risk, `-v target`, `1/(cond)::int` assertions, before and after checks, and a commented rollback. Run it as `./scripts/db -v target=phaser_june_dev -f …` (dev, as `critter_dev`), then as `-v target=phaser_june` (live, as `postgres`, after a dump). One transaction:
1. `\set ON_ERROR_STOP on`, `BEGIN`, `SET LOCAL statement_timeout = 0`, `SET LOCAL lock_timeout = '5s'`. If a lock can't be had within 5 s, it fails rather than queue players behind it, and nothing changes.
2. Guards:
   - The target and role assertions.
   - `range_traced` and `range_polygons` don't exist yet.
   - Both materialized views and their unique indexes exist, matched by `pg_get_indexdef`.
3. `CREATE TABLE range_traced`, the function (with its `REVOKE`) and both triggers, then `CREATE VIEW range_polygons`.
4. `REFRESH MATERIALIZED VIEW CONCURRENTLY` on both old views, so the comparison compares like with like. Readers aren't blocked.
5. Create the new views as `clue_match_ranges_next` and `clue_match_places_next` (the `schema.sql` text with `JOIN range_polygons i`), each with its unique index under a `_next` name.
6. **Comparison, in a `DO` block that raises and names the first differing row:**
   - Every scalar a player sees is equal. For `clue_match_ranges`: `species_id`, `lon`, `lat`, `area_km2`. For `clue_match_places`: `kind`, `key`, `name`, `grp`, `species_ids`, `west`, `south`, `east`, `north`, `lon`, `lat`.
   - Shapes are compared as text first: ranges' `geojson` and `svg_path`, places' `outline`.
     - Only a row whose text differs goes to `ST_Equals`, on `ST_MakeValid` of both sides; `geojson` goes through `ST_GeomFromGeoJSON`. That matters because `geojson` is rounded to 0.1° and `ST_Equals` throws on invalid input.
     - `svg_path` has no parser, so it must be text-identical wherever `geojson` is. Where `geojson` is only `ST_Equals`, the row is listed in the NOTICE.
   - A `NOTICE` gives the counts of identical and `ST_Equals` rows.
7. `DROP MATERIALIZED VIEW clue_match_ranges, clue_match_places`, then rename the views and indexes to the old names. This is the only reader block, from here to `COMMIT`.
8. The grant block.
9. Fast after-checks: the objects, owners and grants (`has_table_privilege`), both triggers, no `PUBLIC` EXECUTE on the function, and the `range_polygons` count = `iucn` + `range_traced`.
10. `COMMIT`.

The rollback, as comments, refuses unless `range_traced` is empty. It drops the new objects and the triggers, then recreates the two views from `git show 38c67a63:db/schema.sql` (`:103-141`, `:163-252`).

`db/schema.sql` gets the same objects, and the two view definitions reading `range_polygons`. `tests/clueGame/content.test.ts:27`'s drift test adds the proposal file to `sqlFiles`, and asserts that no reader still has `JOIN iucn i`.

**Dev run:**
- Timed.
- A **reader probe** runs beside it: `psql` `\timing` with `\watch 0.2` on `SELECT count(*) FROM clue_match_places` and `… clue_match_ranges` through the same PgBouncer route. The blocked time is the maximum latency minus the baseline.
- Afterwards, the brief's two refreshes and `content -- check`.
- Expected: about 2–3 minutes in total, with readers blocked well under 1 s. The output and timing are saved as `migration-dev.txt`.

**The handoff item:**
1. The fresh dump.
2. `git pull --ff-only` on `main`.
3. The run line.
4. Both refreshes, then `content -- check`, expecting the line recorded on dev.
5. The measured reader block.
6. What fails on live until this runs (finding 10):
   - `content -- ranges`;
   - the doc's checks on `range_polygons` and `range_traced`, including step 2b's inputs check as `critter_reader`;
   - and `db/schema.sql` and `DATABASE_SCHEMA.md` describe objects live lacks (marked "live: pending H<n>").
7. If the run stops anywhere, including on the comparison, nothing has changed, because it's one transaction. Dev and live can plan the union differently, so if that happens, send the output back.

It doesn't gate the release.

#### Goal 6: the loader and the docs

- **Loader:** `npm run trace -- load <geojson> --target phaser_june_dev|phaser_june` (D15).
  - First it checks the file in TS: a FeatureCollection, every feature `traced: true`, one `id_no`, assessment and citation, kept codes only.
  - Then one transaction. It first asserts `current_database()` = `--target` and the role (`critter_dev` on dev, `postgres` on live), then runs `DELETE FROM range_traced WHERE id_no = $1`, then `INSERT … ST_Multi(ST_SetSRID(ST_GeomFromGeoJSON(f->'geometry'), 4326))` per feature.
  - It ends with a report: legend, km² and points per row.
  - The DB's CHECKs and the trigger are the final guard. Danby's live load: the handoff gives the VPS path, he copies the file to WSL with `scp`, then runs the same command with `--target phaser_june`.
- **Docs** (each change lands with its code). Wherever they describe `range_traced`, `range_polygons` or the trigger (`DATABASE_SCHEMA.md`, the new `SHAPEFILE_BEST_PRACTICES.md` section and its checks, `schema.sql`'s header comment), they mark it "live: pending H<n>", with the handoff item's number. The session that picks up Danby's "done" removes the marks.
  - **`SHAPEFILE_BEST_PRACTICES.md`:** a new section, "Bird ranges, traced from Red List maps":
    1. Danby downloads the PNG to `/srv/critter-ai/agent-state/data/birds/iucn-maps/`.
    2. The agent runs `legend`, writes the sidecar, runs `trace` (a refusal is recorded, never edited), reads the overlay and runs the overlap query.
    3. The agent loads the trace on dev, then writes the profile's `sources.iucn_range_traced` and its `citations.json` entry, then follows the new-animal steps 3–9.
    4. Danby's live load comes before step 7's build.

    Also in that file:
    - Replacing a traced range with real IUCN polygons: delete the traced rows first (the trigger).
    - The `iucn` table section: the trigger is a guard, not an app column.
    - Every check query reads `range_polygons`; the inputs check adds `range_traced` rows.
    - The audit query.
    - Bird-specific notes: migrants (no resident class) are refused; map-vs-page countries on a traced range are an owner decision for `cc-birds-list`.
  - **`DATABASE_SCHEMA.md`:** sections for `range_traced`, `range_polygons`, the function and triggers, the materialized views' "Reads" lines, Relationships, Roles and grants (`:301-312`), and the dev-copy notes.
  - **`docs/schema/`:** `.mmd` first, then both HTML files and both SVGs, hand-edited (finding 9).
  - **`DATABASE_ACCESS.md`:** a connection-map row for `npm run trace`, and the reader's new relations.
  - **`db/analysis/clue-match/04` and `06`:** read `range_polygons`.
  - **`CONTENT_SOURCES.md`:** the tier-table row and the `#citations` traced-range rule (`:15,:145`), plus `:64` feathers (D3).
  - **`CONTENT_LICENSE.md:19,37`:** `iucn_range_traced` is IUCN-derived. Traces are never committed.
  - **`AGENTS.md:57,64`:** the trace commands.
  - **`CONTEXT.md`:** the term "Traced range".

### Risks and limits

| Risk | Containment |
|---|---|
| A change moves the 78 | Every change is keyed on things the 78 lack: class Aves, `feathers`, `flightless`, the traced source key, `range_traced` rows. Bot byte-identical; the dev proof (Goal 4); the in-migration comparison |
| The tracer accepts a wrong placement | Several independent acceptance metrics, plus uniqueness; thresholds frozen before the accuracy run; the overlay is read by a person every time |
| Small islands, thin coastal strips | The 12 px cleanup floor drops them; reported in the accuracy table and the Summary |
| Borders at continent scale (about 3.4 km/px) | Measured as false or missed countries; the two-animal rule filters some |
| Migratory birds (no resident class) | Refused. Recorded for `cc-birds-list` |
| Antimeridian maps | Refused (D8) |
| Maps where the fill hides every coast | Refused as unplaceable |
| An unknown colour that is blue and over the sea, or unsaturated | Missed by the frame check, but caught by the legend check (IUCN legends list every class drawn) |
| A future basemap with saturated land colours | Refused as an unknown colour: the safe direction. Measured on five maps only |
| An inland map with no national border in frame | Refused as unplaceable (admin-0 reference only); a stated limit |
| The scale bar's latitude convention | Ratio and latitude reported per map; Ili Pika asked for; a mismatch refuses |
| Two writers of one id in both tables at once | Per-id advisory lock in the trigger (D11); race test |
| `trace -- load` writing to the wrong database | `--target` asserted against `current_database()` and the role, inside the transaction (D15) |
| Live is behind the repo before Danby's SQL | `ranges` and the doc's checks fail loudly; docs marked "live: pending H<n>"; all in the handoff |
| Readers blocked during the swap | Milliseconds, with `lock_timeout` 5 s; measured on dev |
| The shared Hetzner database server | Natural Earth fetch, finishing and `measure` are light read-only queries; the migration runs once |
| Disk | No PNG copies; JPEG overlays; about 2 MB of snapshot CSVs, deleted after the compare |
| Declaring `sharp` needs a registry fetch | Try `npm install --save-dev sharp@0.35.5 --prefer-offline` first; same version and binaries. The `package-lock.json` diff must stay limited to sharp (D9) |

### Decisions (for the lead to record)

- **D1. Scope extension: one row in `db/content/sources.json`** (`iucn_range_traced`).
  - Why: Goal 1 names `sources.json` as part of the credit path, and finding 2 shows no in-Scope route can print the map's citation.
  - It's inert for the 78; the next content build adds one `content_sources` row.
  - Inside `src/clueGame/`, two files beyond the Scope's parenthetical list: `citations.ts` (one key) and `pool.ts` (`rangeCredit`, beside `keyFacts`).
  - No fallback. Without the row, the first failure would be the `source_key` foreign key inside Danby's live `content -- build`, which isn't fail-fast. `checkProfile` also checks the traced page's form.
- **D2. Flight:** class Aves flies; a new active sign `flightless` (implies `class:aves`, denies `wings`) walks a bird, whatever its other tags, as the brief says. `wings` doesn't change. A swimming penguin is a later call for the owner.
- **D3.** `CONTENT_SOURCES.md:64` gains `feathers`, beyond "traced-range credit only". Goal 6 says to update every doc these changes tie to.
- **D4.** No-duplicate `id_no` is enforced by a trigger on both tables, with one function. Plus the Checks audit query.
- **D5. Migration by build-then-swap,** not drop-then-create. It's still "drops and recreates both views". It refreshes the old views first, and compares them with the new ones inside the transaction.
- **D6. The accuracy traces never touch a table:** a query parameter in a `READ ONLY` transaction. That's stricter than the brief's temporary table.
- **D7.** Unknown colours: the legend check is primary; the frame check is secondary (saturated, non-water-hue, area ≥ 400 px). No palette can hold a saturated non-water colour, so an unlisted fill can't be absorbed. An unsaturated unlisted colour is caught only by the legend check.
- **D8.** Antimeridian maps are refused in v1. The later fix: fetch the reference with `ST_ShiftLongitude`, and `ST_WrapX` the output.
- **D9.** `sharp` is declared in `devDependencies`; no other dependency. **Scope extension:** `package-lock.json`, which the declaration rewrites. `scripts/run-typescript.mjs` doesn't change.
- **D10.** Each traced map's page is `<redList.url>#geographic-range`, a distinct `citations.json` key.
- **D11.** The trigger takes a per-id advisory lock, so concurrent writers of one id serialise across both tables, with a two-session race test. The function revokes `PUBLIC` EXECUTE and sets `search_path = pg_catalog, public`.
- **D12.** Staged ids (traced, but no profile yet) are allowed. The Cassowary is staged for the proof, then deleted from dev; the Summary says it didn't stay. `content -- build` checks the traces only when some profile credits one. *Superseded by S19 (Astra code-review MUST-FIX 4): `build` checks whenever `range_traced` exists or a profile credits one; staged ids stay allowed.*
- **D13.** Hatched classes: the body colour only, and a `hatched` sidecar flag checked against the swatch. A kept hatched class refuses in v1.
- **D14.** Georeference features: class pixels count as land, nothing is dropped near a fill, and reference points inside a class mask are skipped. The water rule is B − R ≥ 12 (measured), and the coarse search has a support floor.
- **D15.** `trace -- load` requires `--target` and asserts the database and role inside its transaction.
- **D16.** `measure` uses `RANGES_SQL`'s country shapes, shared through a new `scripts/countryShapes.ts`, which is under `scripts/` with the tracer.

### Rejected alternatives

- **Credits:**
  - Reuse `iucn_range` with a `{cite}` template: it also edits `sources.json`, and it mixes provenance with the 78's key.
  - A credit column in `clue_match_ranges`: the deploy would then depend on Danby's SQL, and the credit wouldn't go through the profile.
  - A code constant with no citation: it fails "with the map's own citation".
  - `ranges` writing `range.traced` into profiles: the citation still needs `citations.json` to reach the client, so it would be a second copy.
  - A traced-citation rule in `validatePool` (Gemini 4): `checkCitations` already fails a missing or incomplete traced page in `ranges` and `build` (`assertProfilesReady`, `content.ts:129-131`) and in `npm test` (`content.test.ts:16`). `validatePool` reads the checkout's `citations.json`, not the deployed one, so it couldn't catch a deploy lag either.
- **Flight:**
  - `travelOf` reads `wings`: every flying bird would need a `wings` note, and forgetting one walks it.
  - A `flies` trait or question: it's a new question, which is out of Scope.
  - A list of flightless families in code: data in code, and families like rails mix flying and flightless birds.
- **Storage:**
  - Birds in `iucn` (Option A): breaks source ownership; the trial rejected it.
  - A materialized `range_polygons`: a third refresh step and 61 MB duplicated.
  - Only a loader or `ranges` check for duplicates: leaves `iucn` writes unguarded, or catches the problem after a refresh.
  - A table lock or SERIALIZABLE against the race: the first blocks every writer of every id, and the second needs every writer, Danby's import included, to change isolation level and retry.
  - A serial id in `range_traced`: the natural key exists.
- **Migration:** drop and recreate in place blocks readers for about 60 s; skipping the in-transaction comparison loses the live-side proof.
- **Vectorisation:**
  - PostGIS raster: `postgis_raster` isn't installed, and CI has no database.
  - `d3-contour`: a new dependency and a network install, for about 80 lines.
  - Interpolated marching squares: the binary 50 % rule's ±0.5 px is enough.
  - Assembling rings in TS: `ST_BuildArea` already does even-odd nesting.
- **Georeference:**
  - The scale bar and inset alone: Mercator scale varies by latitude, and their error is ±15 % or more.
  - Labels or city dots as control points: there's no OCR.
  - A full affine fit: the uniform Mercator model is checked by the sx/sy diagnostic instead.
  - FFT correlation: more complex than a coarse grid plus ICP.
  - Coasts read from the unblended basemap under a fill: noisy. On the Klipspringer at α 0.72, 148k of 499k fill pixels unblended to "water" over arid land. Masking the reference is simpler and exact.
  - Dropping image features within 4 px of a fill (the first design): it erases a range's own coast (Gemini 2).
- **Classifier:**
  - Admitting colours to Π by component size (Fable's wording): the saturation rule alone keeps every saturated fill out, with no size threshold.
  - Closing a hatched mask by the swatch's stripe pitch (Gemini 3): the swatch's pitch (≈ 17 px) isn't the map's (≈ 49 px), and once a kept hatched class refuses, no output needs the closing.
- **Tooling:**
  - Python/numpy isn't on the VPS (Notes).
  - A PNG decoder of our own: `sharp` is already installed and locked.
  - Changing `run-typescript.mjs` for `sharp` (`external`, `createRequire`, a `.mjs` CLI; Gemini 1): not needed, since the static import runs as is (finding 7).

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

Checked 2026-12-06 against the code at `eb0ba406`, the trial plan (`origin/agent/cc-add-animal-trial`) and two of the PNGs (Klipspringer, Echidna). No database was touched, so database facts are the plan's and the docs'.

MUST-FIX:
1. **The unknown-colour refusal can't fire as specified** (this plan `:271` against `:277`; test T5 `:338`).
   - Π is built from every pixel that can't be ≥ 50 % of a known class, kept per bin at count ≥ 20. An unknown fill is exactly such pixels, so its bins enter Π.
   - Step 4 then looks only at pixels "in no class and not in Π", so the fill counts as explained. T5 (green blob, refuse) can't pass.
   - The brief's rule "an unknown legend colour means refuse" would rest on the legend check alone. That misses colours the legend doesn't list, such as two see-through classes overlapping.
   - Fix: Π must not be able to absorb a fill. Decide a bin's admission with step 4's own test, before Π is used: a saturated bin outside the water hue whose pixels form an opened component of 400 px or more is a fill, so refuse. Build Π from what is left.
   - Also state the bin size. "8³" read as 8 bins a channel gives 32-level bins, ±32 to 64 levels after dilation, which loosens membership as well.

MISSED:
1. **Finding 4 misreads one thing:** `FIXED_QUESTION_TAGS` has a reader, `scripts/balance-044.ts:308-309` (`--deals`, section 6, "Fixed questions never dealt"). It doesn't affect the Definition of done: the baseline is the default mode, which has no section 6. But `--deals` will now list `covering:feathers`; the plan should say that instead of "no reader".
2. **D1's fallback isn't fail-loud, as it claims.**
   - `checkProfile` cites only traits, clues and facts (`profiles.ts:329-331`, calls at `:360`, `:367`, `:371`). It never checks generated clues or the keys of `sources`. `checkCitations` skips a key the registry lacks (`:392-393`).
   - Without the registry row, the first failure is the `source_key` foreign key (`db/schema.sql:64`) inside the owner's live `content -- build`.
   - So take D1 and drop the fallback. Under D1, add the profile-only rule to `checkProfile`: `sources.iucn_range_traced` equals `redList.url + '#geographic-range'`. `npm test` then catches a wrong page with no database, and `tracedRangeProblems` only compares with the table.
3. **The basemap isn't a flat canvas.** Both PNGs I opened show relief shading, a green vegetation tint (Congo Basin, New Guinea) and depth bands in the sea. Step 5's "land is light and low-chroma" and step 2's "median land colour" assume flat colours.
   - `tests/trace/synthetic.ts` must draw the tint, the shading and the depth bands, or the tests pass on a basemap the real maps don't have.
   - A simpler edge rule: water against any pixel that isn't water, ink or a class.
4. **The window before Danby's SQL is wider than finding 10.**
   - Every doc check moved to `range_polygons` or `range_traced` fails on live too, including the step-2b inputs check that runs as `critter_reader` (`SHAPEFILE_BEST_PRACTICES.md:110-118`).
   - `db/schema.sql` and `DATABASE_SCHEMA.md` will describe objects live doesn't have yet.
   - The dev-against-live inputs diff differs for as long as the Cassowary is only on dev.
   - Fix: say all three in the handoff item, mark the docs "live: pending H<n>", and decide the Cassowary (delete it from dev after the proof, or put its file in the handoff).

SHOULD-CONSIDER:
1. **`load` should name its target.** It's a write through `scripts/connect.ts:7-9`, which falls back to `.env.local` (live in WSL and in the VPS checkout). Take `--target phaser_june_dev|phaser_june`, as the proposals do, and assert it against `current_database()` inside the transaction.
2. **Make the migration's comparison robust.**
   - Compare text first. Call `ST_Equals` only on rows whose text differs, on `ST_MakeValid` of both sides, in a block that names the row. `geojson` is rounded to 0.1° (`db/schema.sql:133`), and `ST_Equals` throws on invalid input (the trial's Gemini review, SHOULD 1).
   - Dev and live can plan the union differently. The handoff should say that a comparison failure changed nothing, and ask for the output back.
3. **Bound the search and the test time.** One inset pixel is about 95 km, which is about 300 frame pixels on the Echidna map (0.3 km/px). That window × 51 scales × a reference at 1 px spacing is billions of lookups. Subsample the reference to a few thousand points for the grid. Set a budget for the tracer's tests in `npm test`: it takes 21 s today, and nine full-size maps at "under 30 s" each would add minutes to CI.
4. **The scale bar's latitude is untested.** All five maps centre within about 10° of the equator, so they can't show whether the bar is true at the map's centre or at the equator. At 60° those differ by 2×, outside the ±25 % window and the acceptance rule. Record the fitted-to-bar ratio and the latitude for every map. Ask for the Ili Pika (43°N) as the landlocked map, because it settles this too.
5. **`measure` compares raw Natural Earth countries;** the game's come from `RANGES_SQL`'s `country_shapes` (Indonesia split into IDN and IDP, France's overseas parts, Russia). Apply the same split, or say in the accuracy table that the Echidna and Pangolin rows are judged on IDN, not IDP.

Sound:
- **Game code:** additive, and the 78 can't move. None is class Aves, `feathers`, `flightless` or traced; the bot's default output never reads the new tags; `implies: ['class:aves']` works because `class` is an exclusive prefix (`traits.ts:17,23`).
- **Credit:** D1 is the right route, and D10's separate page key is needed, because one URL holds one `cite`. `rangeCredit` is null for the 78 through both doors: the database door gives the registry URL (`cluePool.ts:18`), which has no `citations.json` entry.
- **Storage:** the view keeps `iucn`'s types, so the three readers change one word. The trigger is justified, because `iucn -- import` skips only on `iucn` (`scripts/iucn.ts:137`). Build-then-swap (D5) is better than the brief's wording; `REFRESH … CONCURRENTLY` and the later `DROP` are fine in one transaction; the grants and owners are right.
- **Tracer:** a pure core with `sharp` only in the CLI keeps CI's `npm test` working. One-way truncated chamfer against Natural Earth, three parameters and refusal on every doubt are realistic in TypeScript. D6 (no table for accuracy traces) is stricter than the brief, and correct.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. The cross-table triggers race. A concurrent import and trace load can each see no committed row for the same `id_no`, then both commit. Serialize writes for each ID across both tables and verify the invariant with two concurrent sessions. (D4)
2. The credit check rejects the planned Cassowary rehearsal. `content -- ranges` would reject its staged trace because the mission deliberately creates no profile. Validate provenance for IDs with profiles, allow staged IDs, and run the same check before `content -- build` publishes traced credits. (Goals 1 and 4)
3. The classifier can learn an unknown fill as basemap colour, then accept it as explained. Establish the basemap palette independently of candidate fills and verify that an unlisted patch causes refusal even when every legend swatch matches. (Goal 2, T5)
4. The accuracy verdict uses different country boundaries from the game. A trace can move coverage between western Indonesia and Indonesian New Guinea while raw Natural Earth still reports `IDN` on both sides. Measure against the same country shapes and overlap threshold as `RANGES_SQL` before endorsing `country:` clues. (Goal 3)
5. The brief says flightless birds walk, but the proposed fallback lets them swim or dig. Resolve `Aves` travel explicitly so a `flightless` bird walks regardless of its other movement tags. (Goal 1)

SHOULD-CONSIDER:

1. Require `trace load` to name its target and verify the database and role inside the write transaction. The existing connection helper defaults to live.
2. Compare every player-visible scalar during the view swap, including marker coordinates and place bounds. Equal polygons alone do not guarantee identical map placement.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **`sharp` cannot run through `scripts/run-typescript.mjs` as designed, and `package-lock.json` is missing from Scope.**
   - Evidence: [plans/2026-12-05-cc-birds-foundations.md](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L52), [L79](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L79), [L228-L229](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L228-L229); [scripts/run-typescript.mjs](file:///srv/critter-ai/worktrees/cc-birds-foundations/scripts/run-typescript.mjs#L23-L35); [node_modules/sharp/dist/sharp.cjs](file:///srv/critter-ai/worktrees/cc-birds-foundations/node_modules/sharp/dist/sharp.cjs#L40-L84); [.github/workflows/ci.yml](file:///srv/critter-ai/worktrees/cc-birds-foundations/.github/workflows/ci.yml#L19), [L71](file:///srv/critter-ai/worktrees/cc-birds-foundations/.github/workflows/ci.yml#L71); [Dockerfile](file:///srv/critter-ai/worktrees/cc-birds-foundations/Dockerfile#L9), [L29](file:///srv/critter-ai/worktrees/cc-birds-foundations/Dockerfile#L29).
   - `run-typescript.mjs` bundles with `esbuild` (`bundle: true`, no `external`/`packages: 'external'`) into `os.tmpdir()/script.cjs`. `sharp.cjs` has 16 static `require("@img/sharp-*/sharp.node")` calls, so bundling fails immediately on `.node` addons and uninstalled optional platform packages; even if externalized, `/tmp/.../script.cjs` cannot resolve `<repo>/node_modules/sharp` without `NODE_PATH` or `createRequire(import.meta.url)('sharp')` (using `run-typescript.mjs:34`).
   - Adding `sharp` to `package.json` also requires updating `package-lock.json` or CI/Docker `npm ci` fails; add `package-lock.json` (and `scripts/run-typescript.mjs` if modified) to Scope/Decisions so the DoD diff check (`L79`) does not fail.

2. **Georeference Step 5's 4 px fill-edge exclusion breaks terrestrial coastal maps, and its unfloored coarse mean can be gamed by low-support shifts.**
   - Evidence: [plans/2026-12-05-cc-birds-foundations.md](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L280), [L285-L291](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L285-L291).
   - Dropping every image edge within 4 px of *any* class pixel (`L280`) erases real coastlines on terrestrial ranges that meet the sea (Sunda Pangolin, Southern Tamandua, Dwarf Cassowary, island birds). If reference masking (`L285`) uses the undilated fill while edges are erased within 4 px, true coastal reference points 1–3 px outside the fill see `D(p) ≥ 4 px`, biasing ICP away from the coast and failing `τ_acc = max(2 px, 2 km)` / 0.70 inliers; if reference points within 4 px are also dropped, island/coastal species lose their own landmass's coastline and fail the 400-inlier / 40%-span gates (`L290`). Only suppress marine-fill edges (fill over water), keeping terrestrial fill-to-water coastlines.
   - Coarse search (`L285`) minimizes mean `min(D(p), 8)` over whichever reference points fall inside the frame and outside the fill mask, with no support floor. Shifts/scales that push most coastlines off-frame or into the fill mask can score lower on a few stray points, crowding the true basin out of the top-5 ICP seeds (`L286`) and distorting the 1.25× basin-uniqueness check (`L291`). Enforce a minimum unmasked in-frame point count and x/y span floor during coarse scoring and basin ranking.

3. **Hatched-class classification is underspecified and breaks if the light stripe is modelled as a class blend colour.**
   - Evidence: [plans/2026-12-05-cc-birds-foundations.md](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L172), [L239](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L239), [L244](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L244), [L265](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L265), [L269](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L269), [L275](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L275).
   - Echidna's `Possibly Extinct` `#A61919` is hatched with light stripes (`L172`), yet the sidecar schema (`L239`) has only one `"color"` and Step 1 (`L265`) checks one dominant colour.
   - Using "both their colours" (`L269`) in `P = a·S + (1−a)·B` is ill-conditioned for near-white stripes against light basemap land `(242,243,236)`, absorbing plain land into the hatched class; conversely, classifying only the dark stripe leaves gaps that `r = 2` closing (`L275`) cannot bridge when stripe spacing > 4 px. Record a hatch flag/pitch from the swatch, classify hatched pixels by chromatic stripe only, and close hatched masks using the measured stripe pitch.

4. **`validatePool` (`npm run content -- check`) does not verify traced-range citations, allowing silent attribution loss on live.**
   - Evidence: [src/clueGame/validatePool.ts](file:///srv/critter-ai/worktrees/cc-birds-foundations/src/clueGame/validatePool.ts#L48-L56); [src/clueGame/profiles.ts](file:///srv/critter-ai/worktrees/cc-birds-foundations/src/clueGame/profiles.ts#L304-L309); [src/clueGame/pool.ts](file:///srv/critter-ai/worktrees/cc-birds-foundations/src/clueGame/pool.ts#L24-L34), [L86-L92](file:///srv/critter-ai/worktrees/cc-birds-foundations/src/clueGame/pool.ts#L86-L92); [src/components/clueGame/JournalSheet.tsx](file:///srv/critter-ai/worktrees/cc-birds-foundations/src/components/clueGame/JournalSheet.tsx#L99); [docs/CONTENT_SOURCES.md](file:///srv/critter-ai/worktrees/cc-birds-foundations/docs/CONTENT_SOURCES.md#L183), [L186-L192](file:///srv/critter-ai/worktrees/cc-birds-foundations/docs/CONTENT_SOURCES.md#L186-L192); [plans/2026-12-05-cc-birds-foundations.md](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L21), [L214-L215](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L214-L215).
   - `validatePool` checks citations only for `isHandWrittenClue` clues and `facts`, skipping generated `realm:`/`country:` clues (`COMPLETE_PREFIXES`). If a traced bird is built into live without a deployed/complete `citations.json` entry, `JournalSheet` silently omits the traced-range credit (showing only the generic IUCN footer) while `content -- check` exits 0 with 0 errors.
   - Expose the source key (or identify `iucn_range_traced` range clues) on `PoolClue` and fail `validatePool` when a traced range clue lacks a URL or a rendered `pool.citations` entry (add `src/clueGame/validatePool.ts` to D1).

SHOULD-CONSIDER:
1. **Revoke `PUBLIC` `EXECUTE` on `range_id_in_one_table()`** ([db/analysis/schema-check.sql](file:///srv/critter-ai/worktrees/cc-birds-foundations/db/analysis/schema-check.sql#L47-L48), [docs/DATABASE_SCHEMA.md](file:///srv/critter-ai/worktrees/cc-birds-foundations/docs/DATABASE_SCHEMA.md#L312), plan [L384-L391](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L384-L391)): default function ACL grants `EXECUTE` to `PUBLIC` (`critter_app`/`critter_reader`); `REVOKE EXECUTE ... FROM PUBLIC` and `SET search_path = pg_catalog, public` match P01/P05 hardening.
2. **Relax the per-kept-class 500 px peak floor in Step 2** (plan [L267-L268](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L267-L268)): a valid species with a small secondary kept class (`Extant & Reintroduced` or `Probably Extant` < 5,800 km² at continent scale) or mountain-shaded endemic range can fall under 500 px within ±8 RGB of the global median; estimate `α` against the basemap palette or share layer `α` across small kept classes.
3. **Detect conflicting `assessment_id`/`citation` across multi-class rows of one `id_no` in `range_traced`** (plan [L212-L213](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L212-L213), [L362-L374](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L362-L374)): have `tracedRangeProblems` fail if `SELECT DISTINCT` returns >1 `(redlist_url, citation)` pair for an `id_no` instead of silently overwriting in a `Map`.
4. **Keep explicit geometry typmod in `range_polygons` and SRID 4326 in the reference envelope** (plan [L281](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L281), [L375-L378](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L375-L378)): cast `range_traced.wkb_geometry::geometry(Geometry, 4326)` in the view so `geometry_columns` stays typed rather than SRID 0, and pass SRID `4326` (clamped to `[-180, 180] × [-85, 85]`) to `ST_MakeEnvelope` or PostGIS raises a mixed-SRID error.
5. **Document single-country inland maps as an explicit georeference limit and request Ili Pika over Golden Snub-nosed Monkey** (plan [L108](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L108), [L281](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L281), [L355](file:///srv/critter-ai/worktrees/cc-birds-foundations/plans/2026-12-05-cc-birds-foundations.md#L355)): `natural_earth.countries` holds only `adm0` boundaries, so an inland map with no national border (like central China's Golden Snub-nosed Monkey) has zero reference features and must refuse.

## Revision notes

2026-12-06, one revision after the three reviews. The new PNG measurements come from `/tmp/archprobe`, run through a copy of the repo's runner; nothing was written to the repo or any database.

- Fable MUST-FIX 1: adopted, in a variant. No palette can hold a saturated non-water colour, so an unlisted fill always stays unexplained; there's no component-size rule. Bins are stated: 8 levels, 32 per channel, dilated by one. Where: Goal 2 steps 2 and 4, T5, D7.
- Fable MISSED 1: adopted. `FIXED_QUESTION_TAGS`'s `--deals` reader is now in finding 4.
- Fable MISSED 2: adopted. D1's fallback is dropped, and `checkProfile` checks the traced page's form. Where: Goal 1 credit, D1.
- Fable MISSED 3: adopted, and measured. Finding 8 has relief, tint, depth bands and the B − R gap. α is estimated against the Π₀ palette, not a median colour; the water rule is B − R ≥ 12; the synthetic basemap draws all three. Where: Goal 2 steps 2 and 5, the synthetic maps.
- Fable MISSED 4: adopted. Finding 10 is widened; the handoff lists the window; the docs are marked "live: pending H<n>"; the Cassowary is deleted from dev after the proof. Where: Goals 4, 5 and 6, D12.
- Fable SHOULD 1: adopted. `load --target`, asserted inside the transaction. Where: CLI modes, Goal 6, D15.
- Fable SHOULD 2: adopted. Text is compared first; `ST_Equals` runs on `ST_MakeValid` and names the row; the handoff says a failure changed nothing and asks for the output. Where: Goal 5, step 6 and handoff item 7.
- Fable SHOULD 3: adopted. The coarse search uses at most 2,000 reference points, and the tracer's tests have a 60 s budget. Where: Goal 2 step 5, Budget.
- Fable SHOULD 4: adopted. The scale-to-bar ratio and centre latitude are reported per map, and the Ili Pika is asked for. Where: Goal 2 step 5, Goal 3.
- Fable SHOULD 5: adopted, as Astra MUST-FIX 4.
- Astra MUST-FIX 1: adopted. A per-id `pg_advisory_xact_lock` in the trigger, plus a two-session race test (SQLSTATE 55P03). Where: Goal 4, D11.
- Astra MUST-FIX 2: adopted. Staged ids (no profile) are ignored, and `build` runs the same check when some profile credits a trace. Where: Goal 1 credit, D12.
- Astra MUST-FIX 3: adopted, as Fable MUST-FIX 1. T5 now has every swatch matching and a colour the old Π would have absorbed.
- Astra MUST-FIX 4: adopted. `measure` uses `RANGES_SQL`'s country shapes, shared through `scripts/countryShapes.ts`. Where: Goal 3, D16.
- Astra MUST-FIX 5: adopted. A flightless bird walks, whatever its other tags; a swimming penguin is recorded for the owner. Where: Goal 1 flight, D2.
- Astra SHOULD 1: adopted, as Fable SHOULD 1.
- Astra SHOULD 2: adopted. Every player-visible scalar is compared: ranges' lon, lat and area; places' bbox, centre and species_ids. Where: Goal 5, step 6.
- Gemini MUST-FIX 1: half adopted. The bundling claim is wrong: `import sharp from 'sharp'` decoded a real 2208×3360 PNG through an exact copy of `run-typescript.mjs`, because sharp 0.35.5 loads its binary via `createRequire(import.meta.url)`, which the runner's `define` points at `scripts/`. So the runner doesn't change. `package-lock.json` is adopted as a Scope extension. Where: finding 7, Goal 2 layout, D9.
- Gemini MUST-FIX 2: adopted, in a variant. Class pixels count as land, nothing is dropped near a fill, reference points inside a class mask are skipped, and the coarse search has a support floor. Unblending the basemap under a fill was measured too noisy. Where: Goal 2 step 5, T8, D14.
- Gemini MUST-FIX 3: adopted in part. A `hatched` flag is checked against the swatch; a hatched class uses its body colour only; a kept hatched class refuses. Rejected: closing by the swatch's pitch, because the swatch's ≈ 17 px isn't the map's ≈ 49 px, and nothing kept needs it. Where: Goal 2 steps 1 and 2, T4, T7, D13.
- Gemini MUST-FIX 4: rejected. `checkCitations` already errors on a missing or incomplete traced page in `ranges` and `build` (`content.ts:129-131`) and in `npm test` (`content.test.ts:16`), once `FULL_CITATION_KEYS` has the key. `validatePool` reads the checkout's `citations.json`, not the deployed one, so it couldn't catch a deploy lag either. Where: Rejected alternatives, Credits.
- Gemini SHOULD 1: adopted. `REVOKE EXECUTE … FROM PUBLIC` and `search_path = pg_catalog, public`. Where: Goal 4 trigger, D11.
- Gemini SHOULD 2: adopted. α is estimated against Π₀, and the floor drops from 500 to 100 px. Where: Goal 2 step 2.
- Gemini SHOULD 3: adopted. More than one `(redlist_url, citation)` per id is a problem. Where: Goal 1, `tracedRangeProblems`.
- Gemini SHOULD 4: adopted. The view casts to `geometry(Geometry,4326)`, and the envelope takes SRID 4326, clamped. Where: Goal 4 view, Goal 2 step 5.
- Gemini SHOULD 5: adopted. An inland map with no border in its frame refuses, as a stated limit, and the Ili Pika is asked for rather than the Golden Snub-nosed Monkey. Where: Goal 2 step 5, Goal 3, Risks.

## Steps

**Conventions (every step).**
- Start as `~/.claude/CLAUDE.md` "In a mission session" says (`git fetch origin --prune`, `git status`, handoff pick-ups). Do exactly one step, and leave typecheck, lint and `npm test` green.
- `A` = `/srv/critter-ai/agent-state/missions/cc-birds-foundations`; `MAPS` = `/srv/critter-ai/agent-state/data/birds/iucn-maps`.
- **`G <cmd>`** = the brief's dev-copy guard. Every database command runs in it, including `content`, `trace` and `e2e:fresh`:
  ```
  ( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy || exit 1; set +a
    [ "$(psql "$DATABASE_URL" -tAc 'select current_database()')" = phaser_june_dev ] || exit 1
    <cmd> )
  ```
  - Never `.env.local`. Never `cat` an env file, `set -x`, `env`, or echo a URL.
  - Long statements use `SET LOCAL statement_timeout = 0`, because `critter_dev` stops at 60 s.
  - Nothing ever writes to live `phaser_june`.
- **Tests first:** write the step's tests (the Failure modes IDs it names), run them and see each fail for the stated reason, then write the code. Commit only when green.
- **Base checks:** `npm run typecheck`, `npm run lint` and `npm test` each exit 0.
  - Log `npm test`'s wall time. The baseline is 21 s, and the tracer's tests may add at most 60 s in total.
  - Over budget: share synthetic maps between tests. Never loosen a tolerance.
- **Bot check** (any change under `src/clueGame/` or `db/content/`): `node scripts/run-typescript.mjs scripts/balance-044.ts > /tmp/balance.txt && cmp $A/balance-before.txt /tmp/balance.txt`.
- **E2E check** (when game behaviour or dev's views could change):
  1. Check that `df -h /` shows at least 1 GB free.
  2. Run `G CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:fresh > $A/sN-e2e.txt 2>&1`. It must exit 0 with `<n>/<n> checks passed`.
  3. Delete the repo's `e2e-artifacts/<run>/` and any older `$A/s*-e2e.txt`. Only `$A/e2e-baseline/` and `$A/e2e-final/` are kept as folders.
- **Refresh** = `G ./scripts/db -c "SET statement_timeout = 0" -c "REFRESH MATERIALIZED VIEW CONCURRENTLY clue_match_ranges" -c "REFRESH MATERIALIZED VIEW CONCURRENTLY clue_match_places"`.
- **Close:** check the item off, add one **Log** line (UTC, what was done, the check results), commit code and plan together, and push.

- [x] S1 · **Tracer base: declare `sharp`; template, Mercator, raster, ring tracing.** Implements Goal 2 Layout and core modules, finding 7 and D9.
  - Files: `package.json` (`devDependencies.sharp`), `package-lock.json`, `scripts/trace/{template,mercator,raster,vectorize}.ts`, and `tests/trace/primitives.test.ts`.
  - Tests first: F1.
  - Run `npm install --save-dev sharp@0.35.5 --prefer-offline`, which saves `^0.35.5`. Then check:
    - `git diff package-lock.json` touches only the root's new devDependency and sharp's `devOptional` flag.
    - `npm ls sharp` and `npm ls sharp --omit=dev` both show 0.35.5.
    - `npm ls --all > /dev/null` exits 0.
  - `raster.ts` holds morphology, the exact distance transform, components, holes and the multi-source BFS. `vectorize.ts` holds crack-boundary ring tracing.
  - No database and no `sharp` import in the core.
  - Checks: base.

- [x] S2 · **Synthetic maps and the legend stage.** Implements Goal 2 Sidecar, pipeline step 1 and D13 (T7).
  - Files: `tests/trace/synthetic.ts`, `scripts/trace/legend.ts`, `scripts/trace/index.ts` (the types `TraceResult` and `TraceRefusal`), and `tests/trace/tracer.test.ts`.
  - `synthetic.ts`, generated in code at the real template size, has everything in Goal 2's "Failure modes, written first" list:
    - relief, the vegetation tint and four depth bands, in the measured colours;
    - mauve borders, and dark labels with white halos;
    - ochre at α 0.72, purple at α 0.68, and a hatched class;
    - swatches, a scale bar and the inset box;
    - the synthetic lon/lat reference (an island with a bay, and two countries sharing a border), drawn through a known fit.
  - It returns the raster, the sidecar, the reference lines and a truth mask per class. No image file is written or committed.
  - Tests first: F2, called through the legend stage's exported function (`checkLegend`). Also check that a generated map passes the template check.
  - `legend.ts` holds:
    - the sidecar parser;
    - the file-name parser (`distribution-map-T<id>A<assessment>.png` → `id_no`, `assessment_id`, `redlist_url`);
    - the swatch reader (body colour and the hatched flag);
    - the IUCN label vocabulary and the kept rule (the table in Goal 2).
  - Checks: base, with the test time logged.

- [x] S3 · **The classifier.** Implements Goal 2 pipeline steps 2–4, D7 and D13 (T2–T5).
  - Files: `scripts/trace/classify.ts` and `tests/trace/tracer.test.ts`.
  - Tests first: F3. Each test asserts on the classifier's exported function, comparing its masks with the generator's truth masks:
    - T2: no holes, and area within 1 %.
    - T3: no hole, and the edge within 2 px.
    - T4: only `Extant (resident)` is kept, and nothing leaks into it.
    - T5: refuses and names the colour, while every swatch matches. A 2 px saturated line doesn't refuse.
    - α is recovered within ±0.02.
  - The code: Π₀, α_k, Π (8-level bins, 32 per channel, count ≥ 20, dilated by one bin), membership by the 50 % rule, unobserved pixels by the BFS, cleanup, and the unknown-colour check.
  - Checks: base, with the test time logged.

- [x] S4 · **Georeference and `traceMap`.** Implements Goal 2 steps 5–6, D8 and D14 (T1, T6, T8).
  - Files: `scripts/trace/georef.ts`, `scripts/trace/index.ts` and `tests/trace/tracer.test.ts`.
  - `index.ts` holds the full `traceMap(raster, sidecar, reference, { center? })`: legend → classify → unknown colours → georeference → vectorise. It returns, per kept class, `{ legend, codes, rings }`, plus the fit and the report.
  - The first guess in this step:
    - scale from the scale bar (the lower-left window, `scaleBarKm` at the guess's latitude);
    - centre from the `center` option (the CLI's `--center`). S6 adds the inset.
  - Coarse search (≤ 2,000 points, with the support floor), ICP on the 5 best basins, and the acceptance list as stated.
  - Tests first: F4.
    - T1 starts from a centre about 40 px off.
    - T6a, T6b, T6c and T8 as listed.
    - One T5 case and one T7 case run through `traceMap`.
  - Prove that T1 catches a half-pixel offset, a flipped y and equirectangular: plant each in `mercator.ts`, see T1 fail, then revert. Never commit a planted defect.
  - Checks: base. The tracer's tests must fit the 60 s budget.

- [x] S5 · **Trace CLI: `legend` and `trace`, the five sidecars, and the Cassowary trace.** Implements Goal 2 Layout, steps 7–8 and CLI modes.
  - Files: `scripts/trace-range.ts` and `package.json` (`"trace": "node scripts/run-typescript.mjs scripts/trace-range.ts"`).
  - First check the `sharp` calls used (`raw()`, `composite` with SVG input, `jpeg()`) with Context7, or with `node_modules/sharp/lib/index.d.ts` if Context7 isn't available. Log which.
  - The CLI runs inside `run(async () => …)` (`scripts/connect.ts`) and imports `sharp` statically.
  - `legend <png>`: no database.
  - `trace <png> --out <dir> [--center lon,lat]`:
    1. Decode the PNG and read its sidecar.
    2. Fetch the Natural Earth boundaries read-only (the envelope in SRID 4326, clamped).
    3. Run `traceMap`.
    4. Finish in PostGIS, in `BEGIN TRANSACTION READ ONLY`.
    5. Write `<base>.geojson`, `<base>.overlay.jpg` and `<base>.report.txt`. The report adds the elapsed time and `process.resourceUsage().maxRSS`. On a refusal, write `<base>.refused.txt` and exit 1.
  - **Sidecars** for all five PNGs in `MAPS`:
    - Run `npm run trace -- legend <png>`.
    - Read the legend rows and the citation by eye: crop with `sharp` into `/tmp`, view the crop, then delete it.
    - Write `MAPS/<base>.json`.
    - Check the four mammal citations against `G ./scripts/db -c "SELECT id_no, citation || ' ' || yrcompiled::int FROM iucn WHERE id_no IN (15485, 12763, 21350, 23179) GROUP BY 1, 2"`.
  - **Cassowary:** `G npm run trace -- trace $MAPS/distribution-map-T22678111A264122517.png --out $A/traces --center <lon,lat>`.
    - It must exit 0, with a valid `MULTIPOLYGON`, in under 30 s and under 1 GB.
    - Read the overlay: the yellow Natural Earth lines sit on the coasts and borders, and the magenta outline sits on the fill edge.
    - Copy its sidecar into `$A/traces/`.
  - Checks: base, plus the run above.

- [x] S6 · **Inset first guess, frozen thresholds, landlocked-map handoff.** Implements Goal 2 step 5 (first guess; "frozen before the accuracy run") and Goal 3's landlocked map.
  - Files: `scripts/trace/{template,georef}.ts`, `tests/trace/synthetic.ts` (it draws the inset box through the constants) and `tests/trace/tracer.test.ts`.
  - **Inset constants (a, b, c):**
    - Derive them from `--center`-seeded fits of the five maps. Only the fitted centres are used; the mammal outputs go to `/tmp/inset/` and are deleted unread.
    - Use only accepted fits: at least 3 maps, from at least 2 regions. Save the constants and their residuals to `$A/inset-constants.txt`.
    - If that isn't possible, `--center` stays required. Record it under Decisions as a limit.
  - Tests first: F5.
  - **Freeze the thresholds:**
    - Tune them only on the synthetic tests and the Cassowary.
    - Re-trace the Cassowary without `--center`. It must exit 0, with the fit within 0.5 px of S5's.
    - Record every threshold value under **Decisions** as "frozen <date>": the acceptance list, ΔE 12, S 0.30, the water-hue band, the α range, the bins, 12 px, 400 px and 100 px.
  - **Landlocked map:** if `MAPS` has no Ili Pika, Golden Snub-nosed Monkey or Ethiopian Wolf PNG, add a handoff item in `~/AGENTS.md`'s format.
    - What it asks for: the Ili Pika's map, from `https://www.iucnredlist.org/species/15050/45179204`, "Download distribution map", copied into `MAPS`.
    - Blocks: "nothing yet (the accuracy table's landlocked row; the scale bar's latitude)".
    - Log its H number. Don't wait for it.
  - Checks: base, plus the Cassowary re-trace.

- [x] S7 · **Feathers and flight.** Implements Goal 1 Feathers and Flight, D2 and D3.
  - Files:
    - `src/clueGame/profiles.ts` (`Covering`, `COVERING_TEXT`);
    - `src/clueGame/questionMatch.ts` (its three maps);
    - `src/clueGame/clueFaces.ts`;
    - `src/clueGame/signs.ts` (`flightless`);
    - `src/clueGame/animalBoard.ts` (`travelOf`);
    - `tests/clueGame/birds.test.ts` (new) and `tests/clueGame/signs.test.ts` (`:101`, 201 → 202);
    - `docs/CONTENT_SOURCES.md:64` (D3).
  - Tests first: F6.
  - Checks: base, bot (identical) and E2E.

- [x] S8 · **Traced-range credit.** Implements Goal 1 Range credit, D1, D10 and D12.
  - Files:
    - `db/content/sources.json` (row 17, `iucn_range_traced`, verbatim from Goal 1);
    - `src/clueGame/citations.ts` (`FULL_CITATION_KEYS`);
    - `src/clueGame/profiles.ts` (`TRACED_RANGE_KEY`, `profileClues`, `checkProfile`, `checkCitations`, `tracedRangeProblems`);
    - `src/clueGame/pool.ts` (`rangeCredit`);
    - `src/components/clueGame/JournalSheet.tsx` (the line under `RangeMap`);
    - `tests/clueGame/rangeCredit.test.ts` (new);
    - `docs/CONTENT_SOURCES.md` (`:15` the tier row, `:145` the traced-range rule) and `CONTENT_LICENSE.md` (`:19`, `:37`).
  - Tests first: F7.
  - Not wired into `scripts/content.ts` yet: it needs `range_traced`, which comes in S10.
  - Checks: base, bot (identical) and E2E (the journal is unchanged for the 78).

- [x] S9 · **Storage, written: the before-snapshot on dev first, then the tests and the SQL.** Implements Goal 4, Goal 5's file, D4, D5 and D11.
  1. **Before-snapshot. No schema change on dev comes before this.**
     - Run `G npm run content -- ranges > $A/ranges-before.txt`, then `git diff --quiet -- db/content/animals`. If that fails, stop and record it: dev and the profiles already disagree.
     - Snapshot both views: `G ./scripts/db -c "\copy (SELECT * FROM clue_match_ranges ORDER BY species_id) TO '$A/before-ranges.csv' CSV HEADER"`, and the same for `clue_match_places ORDER BY key` into `$A/before-places.csv`. The geometry comes out as hex EWKB.
  2. **`$A/views-compare.sql`:**
     - It loads both CSVs into `ON COMMIT DROP` temp tables.
     - It checks every row per Goal 4 proof step 3: text-identical, or `ST_Equals` on `ST_MakeValid` with the same `species_ids`/`area_km2` (places: the same `species_ids` and bbox).
     - It raises naming the first differing row, and NOTICEs the counts.
     - Run it now as a self-check. It must report 78 ranges and 5 places, all identical. Save the output to `$A/views-compare-before.txt`.
  3. **DB tests first (F9):** `tests/db/range-traced.sql` (run with `-1`, ends in `ROLLBACK`) and `tests/db/range-traced-race.sh` (two sessions, `lock_timeout = '2s'`, expects SQLSTATE 55P03). Both are as specified in Goal 4.
     - Run both under `G`. Each must fail with "relation range_traced does not exist". Save the output to `$A/db-tests-before.txt`.
  4. **`db/proposals/06-traced-ranges.sql`:** Goal 5 steps 1–10, in proposal 02's form.
     - The header holds the rationale, both run lines, the risk, and the rollback as comments.
     - The comparison `DO` block covers every player-visible scalar and shape (F10).
     - **Not run in this step.**
  5. **`db/schema.sql`:** the same objects, both views with `JOIN range_polygons i`, and the new grant block (Goal 4). The "live: pending" mark waits for S10.
  6. **Drift test, first:** in `tests/clueGame/content.test.ts`, `sqlFiles` adds the proposal. Assert that `db/schema.sql` and the proposal contain no `JOIN iucn i` and do contain `JOIN range_polygons i` (F8).
  - Checks: base. No E2E: nothing on dev or in the game changed.

- [x] S10 · **Storage, run on dev: the timed migration, proof the 78 don't move, and the live-SQL handoff.** Implements Goal 4 proof steps 2–3, Goal 5's dev run and handoff item, and D16.
  1. **Code, tests first (F8):**
     - Tests: the drift test's IDP checks read `scripts/countryShapes.ts`, and `scripts/content.ts` has `JOIN range_polygons i` and no `JOIN iucn i`.
     - Move `country_parts` and `country_shapes` into `scripts/countryShapes.ts`, which `RANGES_SQL` imports (D16).
     - `RANGES_SQL` reads `range_polygons`.
     - `ranges` runs `tracedRangeProblems` in its read-only transaction.
     - `build` runs it inside its transaction, before the deletes, only when some profile credits a trace. It isn't run on dev: no profile credits a trace, and the content build isn't in this mission's scope.
  2. **Reader probe:**
     - The probe file `$A/reader-probe.sql` holds `\timing on`, then `SELECT (SELECT count(*) FROM clue_match_places), (SELECT count(*) FROM clue_match_ranges) \watch i=0.2 c=<enough>`.
     - Start it in the background inside the same `G` subshell, about 20 s before the migration, with its output in `$A/migration-dev-probe.txt`. Stop it after the migration.
  3. **Migration:** `G bash -c 'time ./scripts/db -v target=phaser_june_dev -f db/proposals/06-traced-ranges.sql' > $A/migration-dev.txt 2>&1`.
     - It must exit 0, with the comparison NOTICE counts. Append the blocked time (the probe's maximum latency minus its baseline) to the file.
     - On a failure nothing changed, because it's one transaction. Fix the file, re-run, and keep every attempt in the file.
  4. **Refresh,** then `G npm run content -- check`. Expect `Pool: 78 playable …` and `0 errors, 0 warnings.`
  5. **DB tests:** `G ./scripts/db -1 -f tests/db/range-traced.sql` and `G bash tests/db/range-traced-race.sh` must pass. Save the output to `$A/db-tests-after.txt`.
  6. **After-proof:**
     - `G npm run content -- ranges`, then `git diff --quiet -- db/content/animals`.
     - `G ./scripts/db -f $A/views-compare.sql > $A/views-compare-after-migration.txt`: all identical or `ST_Equals`.
  7. **Handoff item for the live schema change** (Goal 5, "The handoff item", points 1–7), in `~/AGENTS.md`'s format.
     - It's to be done after the mission's PR merges.
     - It quotes the dev timings, the reader block and the expected `content -- check` line.
     - Record its number as H<n> under **Decisions**.
     - Add "live: pending H<n>" to the headers of `db/schema.sql` and the proposal, plus proposal 02's `-- Applied: phaser_june_dev <UTC> as critter_dev …` line.
  - Checks: base and E2E (dev's views were recreated).

- [x] S11 · **Loader and the Cassowary proof on dev.** Implements Goal 6 Loader and Goal 4 proof steps 4–5 (D12, D15).
  - Files: `scripts/trace-range.ts` (the `load` mode).
  - **Refusals first (F11):**
    - `G npm run trace -- load $A/traces/distribution-map-T22678111A264122517.geojson --target phaser_june` must refuse on the database check, with `SELECT count(*) FROM range_traced` still 0.
    - A doctored `/tmp` copy (presence 3; then a second id) must be refused in TS. Delete the copy afterwards.
  - **Load:** `G npm run trace -- load <same file> --target phaser_june_dev > $A/cassowary-load.txt`, which reports the legend, km² and points per row.
  - Then:
    - **Refresh.**
    - `G npm run content -- ranges`: no profile rewritten. The staged id is ignored (D12).
    - `G ./scripts/db -f $A/views-compare.sql > $A/views-compare-cassowary.txt`: identical.
    - `content -- check`: 78, 0/0.
    - The audit `SELECT id_no FROM iucn INTERSECT SELECT id_no FROM range_traced` returns 0 rows.
  - **Delete (D12):**
    - `G ./scripts/db -c "DELETE FROM range_traced WHERE id_no = 22678111"`, then **Refresh**.
    - Run the compare again into `$A/views-compare-after-delete.txt`: identical.
    - `range_traced` has 0 rows. The GeoJSON stays in `$A/traces/`.
  - Checks: base.

- [x] S12 · **Accuracy on the mammals.** Implements Goal 3, D6 and D16.
  - Files: `scripts/trace-range.ts` (the `measure` mode, importing `scripts/countryShapes.ts`).
  - `measure <geojson>`, per Goal 3:
    - the trace goes in as a query parameter, in `BEGIN TRANSACTION READ ONLY`;
    - truth follows the doc's kept rule;
    - km², IoU, precision and recall, all on geography;
    - countries on both sides through the game's shapes, at `LEAST(5 %, 5,000 km²)` with no `HAVING`;
    - false and missed countries, with km² on both sides;
    - a `<base>.measure.jpg` overlay (trace in magenta, truth in cyan).
  - Run `G trace` (no `--center`, frozen thresholds) and then `G measure` into `$A/accuracy/` for the Klipspringer (15485), Sunda Pangolin (12763), Southern Tamandua (21350) and Western Long-beaked Echidna (23179). Add the landlocked map if it has arrived (H26 closed: the Ili Pika, 15050, is in `MAPS`; write its sidecar from `legend` and crops first, as S5 did). Copy each sidecar alongside.
    - A refusal is a result: keep its `refused.txt`. Never hand-edit.
    - Read every overlay. The Klipspringer's presence-3 patch in the Central African Republic and the Echidna's hatched presence-4 patch must stay out.
  - Write `$A/accuracy.md`, with the table's columns from Goal 3's Artifacts and the verdict by Goal 3's rule.
  - Check that `range_traced` still has 0 rows afterwards (F12).
  - A threshold change after S6 is recorded under Decisions with its reason, and every map is re-run.
  - Checks: base.

- [x] S12a · **Scale bar true at the equator** (found by S12, Decisions S12). Implements Goal 2 step 5's first guess, as the Ili Pika settled it.
  - Files: `scripts/trace/georef.ts` (`firstGuess`'s `scaleAt`, the bar check's ratio), `tests/trace/synthetic.ts` (draws its bar the Esri way: `scaleBarKm` true at the equator), `tests/trace/tracer.test.ts`.
  - Tests first: a synthetic map at 45° N (as I1's) with the bar drawn at the equator must place; see it refuse on today's code (scale outside the ±25 % search), then fix. T1, I1 and the rest stay green.
  - The fix: the bar is EPSG:3857 scale, `scaleAt` = barPx / (scaleBarKm · 1000) with no `cos(lat)`. Report `barRatio` against that. No threshold changes. The ~2 % systematic (fit/bar 0.967–0.991) stays inside the search and the ±25 % check.
  - Re-run (the plan's rule for a tracer change after S6): the Cassowary into `$A/traces/` (same fit within 0.5 px, same km²), then `trace` + `measure` for all five maps into `$A/accuracy/`, replacing S12's files. Update `accuracy.md`'s table, its Ili Pika paragraph (placed, or refused as the inland/no-border limit, with the new metrics) and its verdict. `range_traced` 0 rows afterwards.
  - Checks: base, with the test time logged (budget: tracer tests ≤ 60 s over the 21 s baseline).

- [x] S13 · **Database docs and the ERD.** Implements Goal 6 Docs and finding 9.
  - Files:
    - `docs/DATABASE_SCHEMA.md`: `range_traced`, `range_polygons`, the function and triggers, the views' "Reads" lines, Relationships, Roles and grants (`:301-312`: critter_reader 11 → 13; the "no functions of its own" line), and the dev-copy notes, each marked "live: pending H<n>".
    - `docs/schema/`: the `.mmd` first, then both `.html` files and both `.svg`s, hand-edited.
    - `docs/DATABASE_ACCESS.md`: a row for `npm run trace`, and the reader's new relations.
    - `db/analysis/clue-match/04_realm_shares.sql` and `06_ranges_for_qgis.sql`: read `range_polygons`.
  - Verify:
    - `G` run 04 and 06, and `origin/main`'s versions of them (`git show`), each in `BEGIN READ ONLY`. Their outputs must be identical. Save them to `$A/analysis-check.txt`.
    - `G ./scripts/db -f db/analysis/schema-check.sql` lists the objects the doc now describes.
    - Each `.svg` parses (`python3 -I -c` with `xml.dom.minidom`), and each HTML file's inline SVG equals its `.svg`.
  - Checks: base.

- [x] S14 · **Bird-range how-to and project docs.** Implements Goal 6 Docs.
  - Files:
    - `docs/SHAPEFILE_BEST_PRACTICES.md`: the section "Bird ranges, traced from Red List maps" (Goal 6 steps 1–4), plus everything in Goal 6's "Also in that file" list, marked "live: pending H<n>". It also says what S12's verdict means for traced `country:` clues.
    - `AGENTS.md` (`:57`, `:64`: the trace commands).
    - `CONTEXT.md` (the term "Traced range").
  - Verify:
    - `G` run every SQL snippet the section adds or changes, read-only: the overlap query on one real id, the audit query (0 rows) and the inputs check. Save the output to `$A/doc-queries.txt`.
    - Every `npm run trace -- …` line matches the CLI's usage text.
  - Checks: base.

- [x] S16 · **Code review fix 1: the one-source trigger refuses snapshot isolation.** Under `REPEATABLE READ`/`SERIALIZABLE`, a writer that waited on the advisory lock still reads its old snapshot, so both tables can commit one `id_no` (Astra MUST-FIX 1).
  - Files: `range_id_in_one_table()` in `db/proposals/06-traced-ranges.sql` and `db/schema.sql` (same text): after the lock, `RAISE EXCEPTION` unless `current_setting('transaction_isolation') = 'read committed'`, naming the reason. `tests/db/range-traced.sql` or `range-traced-race.sh`: a writer in `REPEATABLE READ` is refused (written first; fails on the current function). Apply the new function on dev with `CREATE OR REPLACE FUNCTION` under `G` (owner `critter_dev`, `REVOKE … FROM PUBLIC` kept). `docs/DATABASE_SCHEMA.md` and `SHAPEFILE_BEST_PRACTICES.md`: one line each where the trigger is described.
  - Verify: both DB tests exit 0 on dev; the proposal's function text equals `db/schema.sql`'s (`diff` of the two blocks); `has_function_privilege('public', …)` still false on dev.
  - Checks: base.

- [x] S17 · **Code review fix 2: the loader locks the id before its DELETE.** Two loads of a new id both delete 0 rows before the trigger's lock, then both insert (Astra MUST-FIX 2).
  - Files: `scripts/trace-range.ts` `load`: `SELECT pg_advisory_xact_lock($1::bigint)` with `idNo` right after the db/role check, before `DELETE` (the trigger's key, so reentrant). Comment why.
  - Verify: under `G`, two `npm run trace -- load <cassowary geojson> --target phaser_june_dev` at once (background `&`, `wait`): both exit 0, then `range_traced` holds exactly the file's rows for that id (count and `legend`s); then delete the Cassowary rows again (D12) and check `range_traced` is 0 rows. Save to `$A/s17-load-race.txt`.
  - Checks: base.

- [x] S18 · **Code review fix 3: the rollback locks `range_traced` before its empty check** (Astra MUST-FIX 3).
  - Files: `db/proposals/06-traced-ranges.sql` rollback comment: `LOCK TABLE range_traced IN ACCESS EXCLUSIVE MODE;` before `traced_empty`.
  - Verify: run the rollback's first four lines (to the check) on dev under `G` in a transaction ending `ROLLBACK`; it exits 0. Save to `$A/s18-rollback-lock.txt`.
  - Checks: base.

- [x] S19 · **Code review fix 4: `content -- build` checks traced ranges whenever `range_traced` exists,** not only when a profile credits one, so a bird that forgot its credit can't publish as `iucn_range` (Astra MUST-FIX 4).
  - Files: `scripts/content.ts:181`: run `assertTracedRangesTrue` when `to_regclass('public.range_traced')` is not null or a profile credits a trace (a credit with no table still fails loud). Update the comment.
  - Verify: under `G`, `npm run content -- build` on dev exits 0 (nothing traced loaded). Then load the Cassowary on dev, set one profile's `iucnId` to 22678111 in the working tree only, and run `build`: it refuses with "doesn't credit them" and writes nothing (`species` count unchanged); `git checkout` the profile, delete the Cassowary rows, `range_traced` 0 rows. Save to `$A/s19-build-check.txt`.
  - Checks: base, bot check.

- [x] S20 · **Code review fix 5: the coarse search refuses before it allocates too much.** A tiny-range map (e.g. 100 px = 1 km bar, inset guess) makes `uncertaintyPx` thousands of px and the score arrays ~1.8 GB (Astra MUST-FIX 5).
  - Files: `scripts/trace/georef.ts` `coarseSearch`: if `total` exceeds a named cap (set it well above the five real maps' totals, logged in Decisions), `throw new TraceRefusal('search', …)` with the total in its metrics. Test first in `tests/trace/tracer.test.ts`: a guess with a huge `uncertaintyPx` refuses with reason `search` (fails on current code by allocation or by placing).
  - Verify: the five MAPS trace or refuse exactly as `$A/accuracy.md` says (same reasons, km² within 1), under `G`, outputs to a scratch folder; record each map's `total` and the cap.
  - Checks: base, with the test time logged.

- [x] S21 · **Code review fix 6: `trace` clears the map's old outputs first,** so a refused retry can't leave a loadable `.geojson` (Astra MUST-FIX 6).
  - Files: `scripts/trace-range.ts` `trace`: before tracing, `rm(..., { force: true })` `${base}.geojson`, `.overlay.jpg`, `.report.txt`, `.refused.txt` in `out`.
  - Verify: under `G`, trace the Cassowary into a scratch folder (`.geojson` written), then again into the same folder with `--center 0,0` so it refuses: the folder then holds `.refused.txt` and no `.geojson`. Save the listings to `$A/s21-refusal-clears.txt`.
  - Checks: base.

- [x] S22 · **Code review fix 7: `measure`'s verdict reads every country,** not only those ≥ 1 km² (the cutoff is for the printed table only) (Astra MUST-FIX 7).
  - Files: `scripts/trace-range.ts` `measure`: compute `wrong` and `allBorderline` over all `m.countries`; keep the ≥ 1 km² filter for `table` lines.
  - Verify: re-run `measure` on the three passing accuracy traces (`$A/accuracy/`) under `G`: verdicts, IoU and `wrong` unchanged from `$A/accuracy.md` (or the table updated with the reason).
  - Checks: base.

- [x] S23 · **Code review fix 8: the 78's credit tests skip traced profiles,** so the first credited bird doesn't fail CI (Astra MUST-FIX 8).
  - Files: `tests/clueGame/rangeCredit.test.ts` F7a/F7b: filter `profiles` to those without `sources[TRACED_RANGE_KEY]` (and keep asserting there are 78 of them today).
  - Verify: `npm test` passes; a scratch run with one profile switched to `traced()` in memory still passes F7a/F7b (not committed).
  - Checks: base.

- [x] S15 · **Final verification.** Run `## Verification` in full and save its artifacts. Fix steps from the Astra code review go above this item. If any are added after S15 has run, uncheck S15 so it runs last again; its artifacts replace the earlier ones.

**Sequencing notes.**
- **Order:**
  - The tracer comes first. It's the riskiest part: S5 and S6 show early whether real maps place.
  - S8's `tracedRangeProblems` feeds S10.
  - The snapshot (S9) strictly precedes the dev migration (S10).
  - S11 needs S5 and S10.
  - S12 needs S6's frozen thresholds and S10's `countryShapes.ts`.
  - The docs need S10's H number.
- **If real maps won't place within the frozen thresholds:** keep the refusals, record the limit, and carry on with S7–S14. The Summary's verdict says so.
- **If the landlocked PNG arrives later:** the session that picks up the reply adds a step before S15 to trace and measure it, then updates `accuracy.md`.
- **Release:** the release unit adds the PR number and the merge commit to the live-SQL handoff item.

## Verification

Run these in order from the worktree root, after `git fetch origin --prune` and with a clean `git status`. `A`, `MAPS` and `G` are as in Steps. Every database command runs inside `G`.

1. **E2E first:**
   - Check that `df -h /` shows at least 1 GB free.
   - Run `G CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:fresh > $A/final-e2e.txt 2>&1`.
   - It must exit 0 and end with `<n>/<n> checks passed. Artifact: e2e-artifacts/<run>-seed7/`. The baseline was 1566/1566; any other count gets a reason in the Log.
   - Then `cp -r e2e-artifacts/<run> $A/e2e-final && rm -rf e2e-artifacts/<run>`.
   - To reproduce: the same command, since the same seed gives the same run.
2. **Bot:** `node scripts/run-typescript.mjs scripts/balance-044.ts > $A/balance-after.txt`, then `cmp $A/balance-before.txt $A/balance-after.txt` must exit 0 (byte-identical).
3. **Static and unit checks:**
   - `npm run typecheck > $A/final-typecheck.txt 2>&1`, `npm run lint > $A/final-lint.txt 2>&1` and `npm test > $A/final-test.txt 2>&1` each exit 0.
   - The tests are the baseline's 186 plus the new ones, all passing, in at most 81 s of wall time.
4. **`content -- check`:** `G npm run content -- check > $A/final-content-check.txt` gives `Pool: 78 playable of 78 species, …` and `0 errors, 0 warnings.`
5. **`content -- ranges`:** `G npm run content -- ranges > $A/final-ranges.txt`, then `git status --porcelain db/content/animals` prints nothing.
6. **Views:** `G ./scripts/db -f $A/views-compare.sql > $A/views-compare-final.txt` exits 0, with all 78 range rows and 5 place rows' scalars equal, and each shape identical, `ST_Equals` or redrawn (see Decisions S10). Then delete `$A/before-*.csv`.
7. **DB tests:** `G ./scripts/db -1 -f tests/db/range-traced.sql` and `G bash tests/db/range-traced-race.sh` each exit 0. Save the output to `$A/final-db-tests.txt`.
8. **Dev state:** `G ./scripts/db -c "SELECT count(*) FROM range_traced" -c "SELECT id_no FROM iucn INTERSECT SELECT id_no FROM range_traced" -c "SELECT has_table_privilege('critter_app','clue_match_ranges','SELECT'), has_table_privilege('critter_app','clue_match_places','SELECT')"` gives `0`, no rows, and `t | t`.
9. **Tracer smoke:**
   - `G npm run trace -- trace $MAPS/distribution-map-T22678111A264122517.png --out /tmp/trace-final` exits 0.
   - The fit (s, x0, y0) and km² must equal those in `$A/traces/distribution-map-T22678111A264122517.report.txt`.
   - Then `rm -rf /tmp/trace-final`.
10. **Scope:** `git diff --stat origin/main` may list only:
    - `src/clueGame/{profiles,questionMatch,clueFaces,animalBoard,signs,citations,pool}.ts` (D1) and `src/components/clueGame/JournalSheet.tsx`;
    - `scripts/trace-range.ts`, `scripts/trace/*.ts`, `scripts/countryShapes.ts` (D16) and `scripts/content.ts`;
    - `db/schema.sql`, `db/proposals/06-traced-ranges.sql`, `db/content/sources.json` (D1), and `db/analysis/clue-match/{04_realm_shares,06_ranges_for_qgis}.sql`;
    - `package.json` and `package-lock.json` (D9), and `tests/**`;
    - `docs/SHAPEFILE_BEST_PRACTICES.md`, `docs/DATABASE_SCHEMA.md`, `docs/schema/*`, `docs/DATABASE_ACCESS.md`, `docs/CONTENT_SOURCES.md`, `CONTENT_LICENSE.md`, `AGENTS.md` and `CONTEXT.md`;
    - this plan.

    Also, `git diff --name-only origin/main | grep -Ei '\.(png|jpe?g|geojson)$'` must print nothing.
11. **Artifacts in `$A`:**
    - `baseline-*.txt`, `balance-{before,after}.txt`, `e2e-baseline/`, `e2e-final/` and `final-*.txt`;
    - `traces/` (the Cassowary's sidecar copy, GeoJSON, overlay and report), `accuracy/` (per map: sidecar copy, GeoJSON, overlay, measure overlay, and report or refusal) and `accuracy.md`;
    - `inset-constants.txt` and `ranges-before.txt`;
    - `views-compare.sql` and `views-compare-{before,after-migration,cassowary,after-delete,final}.txt`;
    - `migration-dev.txt` and `migration-dev-probe.txt`;
    - `db-tests-{before,after}.txt`, `cassowary-load.txt`, `analysis-check.txt` and `doc-queries.txt`.

    Log `du -sh $A`.
12. **Cost:** `mission usage`, for the Summary.

## Failure modes

The tests are written before their code, in the step named. These are the ways each part can fail, and each one must make a test fail, or a check refuse.

**Tracer core** (`tests/trace/`; no database; runs in CI's `npm test`):
- **F1 (S1), primitives:**
  - Mercator forward∘inverse is off by more than 1e-6 m.
  - Pixel ↔ 3857 is off by half a pixel (pixel centre vs corner), or y isn't flipped.
  - Ring tracing on a square, a square with a hole, or two diagonal pixels gives the wrong ring count, the wrong orientation, an area other than the pixel count, or a self-touching ring.
  - The EDT differs from brute force on small random masks.
  - Disc morphology is off by one radius.
  - Components or holes under N px survive, or ones of N px are removed.
  - The template accepts a page that isn't 2208×3360, or a frame shifted by 2 px or more.
- **F2 (S2), legend and sidecar (T7):** each of these must refuse with its named reason:
  - the swatch count differs from the sidecar's;
  - a colour is beyond ΔE 12;
  - the hatched flag is wrong, either way;
  - a label isn't in the vocabulary;
  - there's no kept class;
  - a kept class is hatched;
  - the sidecar is malformed (no citation, an empty legend, a bad hex, `scaleBarKm` ≤ 0);
  - the file name isn't `distribution-map-T<id>A<assessment>.png`.

  Also, any vocabulary row whose codes or kept flag differ from Goal 2's table is a failure.
- **F3 (S3), classifier (T2–T5):**
  - A border or label showing through a see-through fill leaves a hole (T2).
  - α is off by more than 0.02, or the area by more than 1 % (T2).
  - A label over the range or across its edge leaves a hole or a notch of more than 2 px (T3).
  - Purple or hatching leaks into the kept class, or mauve borders are read as purple (T4).
  - A valid map refuses (T4).
  - An unlisted saturated fill is absorbed into Π and doesn't refuse (T5).
  - A refusal doesn't name the colour (T5).
  - A 2 px saturated line refuses as an unknown colour (added by this plan: roads).
  - A depth band or the vegetation tint is classed as a fill.
  - A kept class with a peak under 100 px doesn't refuse.
- **F4 (S4), georeference and `traceMap` (T1, T6, T8):**
  - T1: the fit is off by more than 0.5 px or 0.2 % in scale, the ring area by more than 1 %, or the bbox by more than 1 px. T1 must also fail under each planted defect: a half-pixel offset, a flipped y, equirectangular.
  - Acceptance on a featureless map (T6a), or on another island's coasts (T6b).
  - Acceptance of a frame that crosses 180° (T6c, added by this plan: D8's refusal is otherwise untested).
  - A range's own coast lost under its fill, or a fill over the sea pulling the fit (T8).
  - A low-support shift winning the coarse search (T6b).
  - A refusal that doesn't give its metrics.
- **F5 (S6), inset guess:**
  - On a synthetic map, the inset guess lands outside its stated uncertainty.
  - T1 fails without `center`.

**Game rules** (`tests/clueGame/`):
- **F6 (S7):**
  - `checkProfile` rejects `covering: feathers`.
  - Its question, short question, label or face is missing.
  - The bare-skin text changes.
  - `travelOf`:
    - a flying bird doesn't fly;
    - a flightless bird doesn't walk;
    - a flightless bird tagged `swimmer` and `system:marine` swims;
    - a bat or a glider stops flying;
    - a walker changes.
  - `flightless` is accepted together with `wings`, or on a mammal.
  - The active sign count isn't 202.
- **F7 (S8):**
  - Any of the 78's generated range clues changes its source key from `iucn_range`, or gains a `source_url`.
  - `rangeCredit` isn't null for an IUCN-mapped animal.
  - A traced fixture's credit isn't exactly `Range traced from the IUCN Red List map (BirdLife International and Handbook of the Birds of the World 2013). Accessed <date>.`
  - A traced profile without a `citations.json` entry passes `checkCitations`.
  - A traced page other than `redList.url#geographic-range` passes `checkProfile`.
  - `tracedRangeProblems` misses any of its five rules, or flags a staged id.
- **F8 (S9, S10), drift:**
  - A reader (`RANGES_SQL`, `db/schema.sql`'s two views, or the proposal) still joins `iucn i`.
  - The IDP split text is missing from `scripts/countryShapes.ts`, `db/schema.sql` or the proposal.

**Database** (dev only, under `G`; nothing is kept):
- **F9 (tests written in S9, green in S10):** each of these inserts, when it must raise:
  - a traced row with an `iucn` id;
  - an `iucn` row with a traced id;
  - presence 3;
  - an invalid geometry.

  Also a failure: a clean row is refused, or two sessions writing one id to the two tables both commit (session B must fail with 55P03 within its 2 s `lock_timeout`).
- **F10 (S10), the migration:** the file's assertions and the probe must catch each of these:
  - the wrong target or role runs;
  - a new object already exists;
  - any player-visible scalar or shape differs between the old and new views (the `DO` block raises, naming the row);
  - grants or owners are lost;
  - `PUBLIC` can execute the function;
  - the `range_polygons` count isn't `iucn` + `range_traced`;
  - readers are blocked for 1 s or more.
- **F11 (S11), the loader:**
  - A `--target` other than `current_database()`, or the wrong role, writes anything.
  - A file reaches the database with a non-kept code, mixed ids, `traced` not true, or no citation.
- **F12 (S12), `measure`:** it writes any table (`range_traced` must still be 0 rows; D6).

## Code review (Astra)

VERDICT: REJECT

MUST-FIX:

1. `db/proposals/06-traced-ranges.sql:86` — Under `REPEATABLE READ`, a waiting writer retains its earlier snapshot after acquiring the advisory lock. Both tables can commit the same `id_no`. The race test rolls both writers back and misses this case.
2. `scripts/trace-range.ts:265` — Concurrent loads for a new ID can both delete zero rows before either takes the insert trigger’s lock. If their legend classes differ, both assessments commit as one range. Lock the ID before `DELETE`.
3. `db/proposals/06-traced-ranges.sql:360` — The rollback checks that `range_traced` is empty before locking it. A loader can commit a trace between that check and `DROP TABLE`, losing the trace.
4. `scripts/content.ts:181` — If the first traced bird omits its credit marker, `build` skips the database check and publishes its range as `iucn_range`. Once the traced table exists, validate every build against it.
5. `scripts/trace/georef.ts:437` — A 100-pixel, 1-km scale bar allocates roughly 1.8 GB for two search arrays before checking reference support. A small-range map can exhaust memory instead of producing a refusal.
6. `scripts/trace-range.ts:232` — A refused retry leaves the previous loadable GeoJSON at the documented output path. Publish results per run so a rejected map cannot be mistaken for an accepted trace.
7. `scripts/trace-range.ts:374` — The 1 km² display cutoff also filters the accuracy verdict. For a 5 km² range, a missed 0.6 km² overlap exceeds twice the country threshold, yet `wrong` can report `none`.
8. `tests/clueGame/rangeCredit.test.ts:34` — The tests require every profile on disk to have shapefile attribution and null journal credit. The first correctly credited traced bird will fail CI. Scope the legacy assertions to shapefile-backed profiles.
9. `plans/2026-12-05-cc-birds-foundations.md:1206` — The required Summary is empty. Include the accuracy table, country-clue verdict, handoff and the geometry exception. The final comparison found eight species ranges and all five place outlines failed `ST_Equals`, despite Goal 4 requiring equality.

SHOULD-CONSIDER:

- `scripts/trace-range.ts:90` — Validate the serialized GeoJSON. Six-decimal rounding happens after `ST_IsValid` and can collapse narrow rings.
- Review scope was local `origin/main` (`38c67a63`) through `agent/cc-birds-foundations` (`c72f3759`). Remote freshness was unverified.


## Release

- **Rebase:** no-op; branch already on `origin/main` `38c67a63` (= live before release). Since the S15 re-run only the plan changed.
- **Verification re-run on the release head** (`$A` = `/srv/critter-ai/agent-state/missions/cc-birds-foundations`): typecheck, lint exit 0; `npm test` 248/248 in 66 s; bot `cmp` = baseline; `content -- check` on dev 78 playable, 0/0; E2E 1566/1566 (`release-e2e.txt`, `release-e2e-report.json`; artifact folder deleted for disk, `e2e-final/` stays the named one). DB tests, tracer smoke, views not re-run: nothing they read changed since S15.
- **PR:** #93 https://github.com/kc0588615/phaser-june/pull/93. CI run 47620600986: `check` pass (4m17s), `e2e` pass (11m49s).
- **Merge commit:** `5ae77d43` (`gh pr merge 93 --merge`).
- **Deploy:** `deploy critter-connect` exit 0, last line `deploy critter-connect: live at https://critterconnect.org`; check 39 OK, 0 FAIL. Log `$A/release-deploy.txt`.
- **Smoke** (`$A/release-smoke.txt`): `version.txt` = `5ae77d43…`; `/`, `/explore/`, `/api/places/`, `/api/clue-game/pool/` all 200; pool 78 species, 3751 clues, 506 facts (= dev `content -- check`); places 5, 78 animals.
- H27 updated with PR #93 and the merge commit.

Result: done

## Decisions

- **S1 (2026-12-06):** `TraceRefusal` lives in its own `scripts/trace/refusal.ts` (not `index.ts`), so `template.ts` and later stages can throw it without importing `index.ts`; S2's `index.ts` re-exports it. Mask connectivity is fixed tracer-wide: mask 4-connected, background 8-connected (diagonal pixels are separate parts; a pocket open at a corner isn't a hole); ring tracing turns toward its own pixel at saddles and splits any ring that meets itself, so every ring is simple. Erosion treats outside the image as mask, so closing doesn't eat a range at the frame edge. The template check: the column/row just outside each frame edge ≥ 99 % pure white, the frame's own edge ≤ 50 % pure white (all five PNGs pass). The `package-lock.json` diff also flips `@img/colour` (sharp's own dependency) from `optional` to `devOptional`; nothing else.
- **S2 (2026-12-06):** Colour maths (hex, sRGB→Lab D65, ΔE CIE76) in its own `scripts/trace/color.ts`, so S3's classifier (L*, chroma) reuses it. `template.ts` gains two measured layout constants for the synthetic maps and S4/S6: `SCALE_BAR` (bar at page x 202, y 2130–2133; ticks y 2115–2150) and `INSET` (grey interior x 1528–2119, y 2678–3269, 4 px border). Swatch reading: interior 3 px inside the edge; body = modal colour averaged within ΔE 6; hatched when ≥ 8 % of the interior is > ΔE 15 from the body (real PNGs: solid 0.000, Echidna 0.208); a row ≥ 90 % non-white is a swatch, ≤ 1 % ends the column, between refuses `unknown layout: swatch row`. The sidecar refuses unknown keys (a typo like `hatch` can't silently drop a flag). Sidecar-only rules (unknown label, no kept class, kept hatched) run before the swatches are read. The synthetic inset uses its own constants (360° across, equator mid-inset); S6 replaces them with the derived ones.
- **S3 (2026-12-06):** Five deviations from Goal 2 steps 2–3, each forced by a test or a real PNG (smoke run, not committed: `$A/s3-classify-smoke.txt`). (1) **Π's exclusion** is "unblends into Π₀ for some a ∈ [α_k/2, α_k]", not the gamut bound a_max,k ≥ α_k/2: the gamut bound throws dark label ink out of Π whenever a dark class (purple) is on the map, so labels under the ochre left holes. (2) **Area rule:** an unsaturated (not fill-like) pixel counts as a class blend, in the α vote, in Π's exclusion and in membership, only inside an opening at r = 2 (`AREA_R`); saturated pixels stay colour-only. Without it the Klipspringer's mauve borders and grey labels ("faint purple over land") won the purple vote at α 0.30, Π lost 1,532 of 2,128 bins, ochre over borders went unexplained and the map refused (`unknown colour #D4A13F`); the Echidna's red did the same. (3) **α estimator:** V(α) on a 0.005 grid; the edge is the highest α with V ≥ ½ of its maximum over the 0.1 below; α is the top of the ≥ 99 % plateau under it. The argmax gave 0.30 for small classes, and the 50 % edge alone overshot 0.03–0.06. Checked against α taken from pixel pairs across the ochre's edge (1 − P_B/B_B): Klipspringer 0.702 → 0.700, Tamandua 0.697 → 0.715, Cassowary 0.697 → 0.705, Echidna 0.721 → 0.705, Pangolin 0.915 (≈ 0.92); synthetic 0.72/0.68/0.50 within 0.02 (C2). Overshoot is safe, undershoot would cut holes. (4) **Hidden pixels:** `nearestLabel` is now exact Euclidean (the distance transform's argmin, P7 adds a diagonal case) instead of 4-neighbour BFS, and each hidden patch (ink dilated 4 px, the scale-bar box) is first filled where exactly one class's closing at r = 24 covers it; the rest (two claims or none, the 3 px margin) take the nearest. A label across the range's edge moved it 7.6 px with BFS, 5.4 px with Euclidean nearest, 1.41 px now (T3: ≤ 2). (5) The membership search steps a so the unblend moves ≤ 3 levels per step (α 0.92 moves it ~28 levels per 0.01). Also: `template.ts` gains `scaleBarBox` (the bar's dark run along its middle row, plus its label, measured y 2056–2085 and x ≤ 340 on all five maps, 6 px margin; S4 reuses the run for the scale), and `dilate`/`erode` use the disc's offsets for r ≤ 3 (same result as the distance transform; P5 brute-force test). **Known limits for S4–S5:** two non-kept classes can trade pixels (purple over land is red over deep sea in the blend model; harmless, only kept classes are output and georeferencing masks them all); Esri's mid-grey labels (L* ≈ 40–50) aren't on-top ink by the L* < 35 rule, so some bold glyph blobs read as the Klipspringer's purple (its mask 9.2k px vs a ≈ 230 px patch), which S4's reference masking will skip. Kept masks on all five real maps have holes only at lakes and inlets the fill leaves uncovered.
- **S4 (2026-12-06):** Deviations from Goal 2 step 5, each forced by a test. (1) **Features are sub-pixel cracks,** not "water pixels within 2 px of land": that band's mean sits ~1 px seaward, worth ~0.17 % of scale on T1's island. A coast feature is a land pixel 4-adjacent to water, placed at the mean of its land–water crack midpoints; a border feature is the centroid of the mauve pixels in its 3×3. Land, water and border parts under 12 px are dropped as speckle. (2) **ICP is point-to-plane along the reference line's normal,** as Gauss–Newton updates around `mercatorToPixel`, so georef shares `mercator.ts`'s convention rather than restating it. (3) **Reference points are skipped only ≥ 3 px inside a class mask** (mask eroded by 3), so a range whose fill ends at its coast keeps that coast (T8's whole island). (4) **Coarse search:** the skip mask is read at ¼ resolution too; candidates are ranked by score and the support floor is checked in that order; a scale whose points can't span 40 % is skipped (all exact except the ¼-res skip). (5) `--center`'s uncertainty is 100 px (search ±150 px); S6's inset sets its own. (6) A refusal is `georef: not placed` with `failed=<every failed check>` and every metric; the antimeridian (D8) and ±85° are checks in that list. Tests: `synthetic.ts` now projects with its own Mercator, so a defect planted in `mercator.ts` can't hide in both the generator and the tracer. T1 gained a centroid check (≤ 0.25 px), because a 0.5 px output shift passes the 1 px bbox check. Planted defects, all failing T1 and all reverted: half-pixel in both directions, fit off 0.725 px; in `pixelToMercator` only, centroid off 0.695 px; in `mercatorToPixel` only, fit off 0.690 px; flipped y, refused (no support); equirectangular, refused (inliers 0.255). `template.ts` exports `scaleBarLength`; `index.ts` exports `firstGuess` and `referenceWindow` for S5's CLI. **For S5/S6 (real Cassowary smoke, not committed; NE boundaries read from dev in a READ ONLY transaction):** from starts at 140° and 142° E it converges to one fit (centre 141.89° E 5.53° S, 1.25 km/px, bar ratio 0.9965, sx/sy 0.9997, RMS 1.02 px, no rival basin), and an overlay shows coasts and the PNG–Indonesia border aligned. It still refuses on the inlier fraction alone: 0.572 at τ_acc = 2 px. Reference-to-feature distances run < 1 px 14 %, < 2 px 46 %, < 3 px 68 %, < 4 px 77 %, < 5 px 83 %, ≥ 9 px 10 %. The outliers are map data, not misfit: NE 10m coasts up estuaries that Esri draws as land, small islands, and Esri's generalised, soft coast. S6 must set τ_acc / the inlier fraction on this evidence before freezing. Georef takes ~3 s on the real map (53k reference points).
- **S5 (2026-12-06):** **Inlier fraction 0.70 → 0.45** (τ_acc stays max(2 px, 2 km), RMS stays), set on the Cassowary as S6 allows; S6 freezes it. Evidence (probe, not committed): the right fit scores 0.572 at 2 px (0.719 at 3 px, 0.792 at 4 px); the same fit moved 1/2/3/5/8/15/30 px scores ≤ 0.565/0.530/0.490/0.400/0.299/0.181/0.122, and scaled +0.5/1/2 % scores 0.443/0.327/0.215. ICP settles small offsets, so the fraction's job is rejecting a wrong basin (≥ 20 px or 2 % away, ≤ 0.2); 0.45 is 0.12 under the right fit. T6b still refuses with fraction 0.047 and four other checks failed. The unmatched 43 % is map data (NE 10m estuaries Esri draws as land, small islands, Esri's soft coast), not misfit. Raising τ_acc instead would fail the RMS check (1.29 px at 3 px). A map where NE and Esri disagree more refuses, which is the safe side. **CLI:** `postgres.js` `TransactionSql` has no call signature in TS, so queries use `tx.unsafe(sql, params)` as `content.ts` does; the reference query, `traceMap` and the PostGIS finishing share one `BEGIN READ ONLY` transaction; a refusal anywhere after start (file name, sidecar, template, georef, PostGIS) writes `<base>.refused.txt`. The overlay's magenta outline is drawn from the finished 4326 geometry, so it checks the whole chain, not just the rings. sharp calls (`removeAlpha().raw().toBuffer({ resolveWithObject })`, raw input + `composite` SVG + `jpeg({ quality: 85 })`) checked with Context7 (`/lovell/sharp`, v0.35.5). **Sidecars:** all five written in `MAPS` from crops read by eye (crops deleted); swatch colours from `legend`. Echidna's map is its own (50 km bar, Possibly Extinct hatched #A61919), not the Cassowary's. Citations match dev's `iucn` for Klipspringer 2016, Pangolin 2019, Echidna 2010; **the Tamandua's map says 2024 but dev's `iucn` rows say 2014**: a newer assessment (A210445394) than the polygons, so S12 compares a 2024 map with 2014 polygons and must say so in its row. The sidecar keeps the map's 2024.
- **S6 (2026-12-06), inset guess:** The inset's red box outlines the **range's extent**, not the frame (Cassowary 40×20 inset px, Echidna 14×14), and each frame is centred on it, so only the box's centre is used (bbox of `R>200, G<100, B<100` in the inset interior, centre on pixel corners). Constants `INSET_MERCATOR` in `georef.ts`: u = 296.731 + 1.482469e-5·X, v = 297.008 − 1.482469e-5·Y (inset px from the interior's corner; ~594 px per 360°), least squares from the accepted `--center` fits of the Cassowary, Klipspringer and Sunda Pangolin (3 regions); residuals ≤ 0.15 inset px, ≤ 8 frame px (`$A/inset-constants.txt`). The Southern Tamandua's and Echidna's `--center` runs refused and weren't used; only each run's `failed=` line and centre were read, and the mammal outputs in `/tmp/inset/` were deleted. Uncertainty = 1 inset px (≈ 67 km; ~7× the largest residual, 2× the box centre's ½ px step) = s/b frame px (Cassowary 54 px; 225 px at 0.3 km/px). `--center` still overrides (100 px); no box refuses `georef: no inset box (pass --center lon,lat)`. `firstGuess` now takes `(page, frame, scaleBarKm, center?)`; the report adds `guess`, `guessLon`, `guessLat`, `uncertaintyPx`. Synthetic maps draw a 3 px box round the frame's middle half through the same constants, clipped to the interior. I1 misses: 1.4/4.9 px (default), 1.1/3.4 px (30° S), 48/38 px (45° N 60° W, 0.3 km/px; uncertainty 225 px); a planted unflipped v fails I1. **Cassowary without `--center`:** exit 0, guess 141.957° E 5.441° S, same fit (frame-centre shift 0.0004 px; s, x0, y0 in `$A/traces`), same 395,024 km²; `$A/traces` now holds this run, so S15's smoke (no `--center`) compares like with like (vertex count 4341 → 4249 from the tiny fit change).
- **S6, thresholds frozen 2026-12-06** (set on the synthetic tests and the Cassowary only; any later change is recorded with its reason and the accuracy re-run):
  - **Acceptance:** inlier fraction ≥ 0.45 at τ_acc = max(2 px, 2 km); inlier RMS ≤ max(1.2 px, 1 km); ≥ 400 inliers spanning ≥ 40 % of the frame both ways; rival basin (≥ 20 px or 2 % scale away) ≥ 1.25× worse; |sx/sy − 1| ≤ 0.01; fitted scale within ±25 % of the bar's; frame within ±180° and ±85°.
  - **Search:** scale ±25 % in 1 % steps; ¼-res pooling, offsets in 8 px steps, ± (uncertainty + 50 px); chamfer truncated at 8 px over ≤ 2,000 points; support floor as acceptance (400 points, 40 % span); 5 basins; ICP τ 8 → 4 → τ_acc, ≤ 20 iterations, converged at 0.005 px; centre uncertainty 100 px (`--center`) or 1 inset px (inset).
  - **Features:** water B ≥ 200, B − R ≥ 12, B ≥ G; land V ≥ 0.6 and S < 0.30, or any class pixel; mauve border R − G ≥ 8, B − G ≥ 8, |R − B| ≤ 20, 150 ≤ G ≤ 225; parts < 12 px dropped; reference skipped ≥ 3 px inside a class mask.
  - **Legend:** swatch ΔE 12; body = modal colour within ΔE 6; hatched when ≥ 8 % of the interior is > ΔE 15 from the body; swatch row ≥ 90 % non-white, column ends at ≤ 1 %.
  - **Classifier:** fill-like S ≥ 0.30 outside the water-hue band 185–215°; palette bins 8 levels (32 per channel), kept at ≥ 20 px, dilated 1 bin; α in 0.30–0.95 on a 0.005 grid, edge window 0.1, plateau 99 %, voters ≥ 0.30 fill; membership step ≤ 0.01 and ≤ 3 levels; unblend slack 1.5 levels; kept-class peak ≥ 100 px; area rule opening r 2; on-top ink L* < 35 and chroma < 15, dilated 4 px; frame margin 3 px; hidden-patch closing r 24; cleanup closing r 2, components and holes < 12 px removed; unknown colours: opening r 2, parts ≥ 400 px refuse.
  - **Template:** outside each frame edge ≥ 99 % pure white, the edge itself ≤ 50 %; scale bar dark = max channel < 60.
- **S6, landlocked map:** `MAPS` has none of the three; handoff **H26** asks for the Ili Pika's map. Nothing waits on it.
- **S8 (2026-12-06):** One deviation: `FactsWithSources.tsx` exports its `CitationText` so the journal's range credit renders a citation (text, link, archive, licence) the same way as the Sources list, instead of a copy. `tracedRangeProblems` reports rule 5 (more than one pair) alone for that id, since rules 3–4 have no single row to compare. `FULL_CITATION_KEYS` gains `iucn_range_traced`, so a traced page with no `cite` is a `checkCitations` error (F7d). Docs: `CONTENT_SOURCES.md` says `tracedRangeProblems` checks the table, not that `content` runs it; S10/S11 wire it in.
- **H26 picked up (2026-12-06):** the Ili Pika map (`distribution-map-T15050A45179204.png`) arrived before S12, so S12 traces and measures it with the four mammals (no extra step); its sidecar is S12's to write.
- **S9 (2026-12-06):** Deviations, all small. (1) The proposal's grants are unconditional, behind a before-guard that `critter_app` and `critter_reader` both exist (they do on dev and live), so the after-check can use `has_table_privilege` on both and assert the app gets nothing new; `db/schema.sql` keeps its `IF EXISTS` block for fresh databases. The proposal also guards that the `_next` names are free and the old indexes are on materialized views, and its after-checks add `geometry_columns` (range_polygons SRID 4326). (2) The proposal's objects and both view bodies are copied from `db/schema.sql` by script and checked text-equal, so the two can't drift. (3) The trigger's message casts `NEW.id_no::bigint` (iucn's `numeric(65,30)` printed 30 decimals). (4) `tests/db/range-traced.sql` adds a sixth case, `UPDATE OF id_no` onto an iucn id (the trigger covers it); refusals are matched by SQLSTATE plus message or constraint name, so each fails for its stated reason. (5) Before writing the step off, the proposal's table/trigger/view section and the SQL test ran on dev inside one transaction that rolled back (`to_regclass('range_traced')` NULL afterwards): all six cases passed. The full migration and the race test run first in S10, as planned. (6) The drift test's presence count now covers the proposal too.
- **S10 (2026-12-06):** **The views redraw their shapes by themselves** (pre-existing on `origin/main`, found by the migration's comparison). Parts reach `ST_Collect(part) FILTER (…)` in no set order, because the window sort isn't stable, and `ST_SimplifyPreserveTopology`'s output depends on that order. So two builds of the same SQL on `iucn` differ in 7 of 78 ranges' `geojson`/`svg_path` (up to 0.235°) and in all 5 place outlines, with every scalar equal (`$A/views-redraw-evidence.txt`, `views-redraw-check.sql`). The brief's "same rows: identical geometry, or ST_Equals" therefore can't hold for any refresh, so attempts 1 and 2 stopped at the comparison and rolled back (`migration-dev.txt`). **The proof is now in the inputs:** proposal 06's DO block requires (1) each new view's `pg_get_viewdef` to equal the old one's with its one `JOIN iucn i` read as `JOIN range_polygons i`, (2) `range_polygons` to hold exactly `iucn`'s rows (`EXCEPT ALL` both ways on id_no, presence and EWKB), and (3) every player-visible scalar to be equal row for row. Shapes are then counted as identical, `ST_Equals` (svg not compared) or redrawn, with the largest Hausdorff distance. `$A/views-compare.sql` (snapshot vs now) does the same: every scalar exact, and shapes counted identical, `ST_Equals` or redrawn. S11's and S15's compares read the same way. Making the views deterministic (`ST_Collect(part ORDER BY …)`) would redraw the 78's shapes once and is outside this mission's "existing animals must not move", so it's left for the owner (Summary). Attempt 3 ran: 1 m 59.8 s, readers blocked ~0.31 s once, at the swap (probe max 331 ms against a 22.6 ms median); ranges 71 identical, 3 `ST_Equals`, 4 redrawn (≤ 0.222°); places 1 identical, 4 redrawn (≤ 0.089°). `country_parts`/`country_shapes` moved verbatim into `scripts/countryShapes.ts` (`COUNTRY_SHAPES_CTE`; whitespace-normalised `RANGES_SQL` equals the old one apart from the relation). `ranges` checks `tracedRangeProblems` in its read-only transaction; `build` checks it first in its transaction, only when a profile credits a trace (ids cast `::integer`, since postgres.js returns bigint as a string). The drift test's needle is `JOIN iucn i ON`: the DO block's own `'JOIN iucn i '` literal isn't a join. The probe's `psql` outlived a plain `kill` of the `scripts/db` wrapper; the runner uses `pkill -f reader-probe.sql`. **Live schema change: handoff H27** (dump, pull, run line, refreshes, `content -- check`, reader block, what fails on live until it runs). `db/schema.sql` and the proposal say "live: pending H27"; the proposal has its `-- Applied: phaser_june_dev …` line.
- **S11 (2026-12-06):** The loader's file check is its own pure module, `scripts/trace/traceFile.ts` (`parseTraceFile`), so F11's TS half is a unit test (`tests/trace/load.test.ts`, written first, failed on the missing module): input parsing, which AGENTS.md keeps in `npm test`. Beyond Goal 6's list it also refuses a label whose vocabulary codes differ from the feature's (a relabelled class), a non-polygon geometry and a `traced_on` that isn't a date; label lookup uses `Object.hasOwn` (`'constructor' in VOCABULARY` is true). `--target` takes only the two names in Goal 6; anything else stops before connecting. The role is `current_user`, as proposal 06's guard. The views compares read as S10 decided: every scalar equal, shapes counted identical/`ST_Equals`/redrawn; with the Cassowary loaded 70/1/7 (≤ 0.235°, S10's evidence maximum), after delete 68/2/8 (≤ 0.224°); places 5 redrawn (≤ 0.087°).
- **S12 (2026-12-06):** `measure <geojson> --png <png>` (the PNG only for the overlay; it must be the file's `map_file`): the trace's geometries go in as one JSON text parameter in `BEGIN READ ONLY` (`SET LOCAL statement_timeout = 0`), truth is `iucn` by the doc's kept rule, countries are `COUNTRY_SHAPES_CTE` at RANGES_SQL's line without HAVING, and it also reports the truth's km² outside the frame (0 on all three). Borderline, as I read Goal 3's rule: the larger side's overlap < 2× the line of the side that keeps it. `writeOverlay` now takes layers (trace and measure share it; the Cassowary re-trace gives the same geometry and fit). Results (`$A/accuracy.md`): Klipspringer IoU 0.985, Pangolin 0.982, Echidna 0.978, every one a pass (only wrong country: Djibouti, missed by 25 km² under the line, borderline); presence-3 CAR patch and the Echidna's hatched patch stay out. Limits seen: 5 false specks on bold label glyphs (Klipspringer, 1,022 km², under every line) and an 8 km² islet under the 12 px floor (Pangolin). **Refused:** the Southern Tamandua on the inlier fraction alone (0.399 < 0.45, RMS 0.98, no rival; fit/bar × cos(lat) 0.984 like every accepted map, so very likely the right fit failing on NE-vs-Esri coasts at 2.8 km/px; thresholds stay frozen), and the Ili Pika. **H26's question is settled: the scale bar is true at the equator (EPSG:3857 scale), not at the centre.** The Ili Pika's fill extent against its real polygon gives 0.982× the bar read at the equator and 1.36× the bar read at 43.7° N, and all four accepted maps give fit/bar × cos(lat) 0.967–0.991. `firstGuess` reads the bar at the centre, so beyond ~37° latitude the right scale falls outside the ±25 % search and every such map refuses, which would block most Palearctic and Nearctic birds. That's a tracer change after the freeze, so it gets its own step (S12a: tests first, then re-run every map), not this unit. Ili Pika sidecar written from `legend` and crops (2019 citation matches dev's `iucn`; 20 km bar; Possibly Extinct hatched #A61919).
- **S7 (2026-12-06):** No deviations from Goal 1. F6 lives in `tests/clueGame/birds.test.ts`; its covering check filters to `traits.covering` problems, because a real profile switched to feathers keeps signs that imply its old covering (expected; a bird profile won't hold them). `travelOf` order: Chiroptera/`glider` first, then class Aves (`flightless` walks, else fly), then the old swim/dig/walk chain; `flightless` on a mammal changes nothing in `travelOf` (and `signProblems` rejects it via `implies: class:aves`).
- **S12a (2026-12-06):** `firstGuess` takes s = barPx / (scaleBarKm · 1000) (EPSG:3857, true at the equator), for `--center` and inset guesses alike; `barRatio` is against it with no other change (no threshold moved). The synthetic generator draws its bar the same way. New test I4 (T1's scene moved to 45° N, inset guess): on the old code it refused on `bar` alone (barRatio 1.41; ICP had still found the right scale, so the plan's "outside the ±25 % search" showed as the bar check), now places. Re-run: Cassowary fit moved 0.05 px, 395,021 km² (was 395,024); Klipspringer/Pangolin/Echidna metrics within a few km², same countries and verdicts; Tamandua still refused (inlier fraction 0.399). **Ili Pika stays refused, as the inland limit:** the guess is now right (s 0.0045, barRatio 1), but its frame (82.4–86.4° E, 42.1–45.0° N) holds 0 km of Natural Earth boundary, so no basin has 400 points. Recorded in `accuracy.md`; no `--center` or reference change can place a frame with nothing to fit.
- **S13 (2026-12-06):** ERD layout: zone 2 gains a third column (canvas 960 → 1236 wide); `range_polygons` sits beside `iucn`, the two materialized views move under it, `range_traced` takes their old slot under `iucn`. Links: the `.mmd` adds 3 (species..range_traced, iucn..range_polygons, range_traced..range_polygons, each `|o..||` / `|o..o{`), so 11 in all (4 FK, 7 logical); species..range_polygons isn't drawn (it follows from the two), nor is the iucn/range_traced disjointness (a trigger, noted in boxes and comments). Plain views get a dotted border and a legend entry. The four renders were edited by one script (`$A/erd_edit.py`, clones each file's own elements so dark keeps its colours). The HTML-equals-SVG check normalises what `export_svg.py` adds or rewrites (root id, `<defs><style>`, `rgba()` → hex + opacity); with that rule HEAD's files were already equal, so the rule is the export's, not a fudge. Practice SQL 04: same 109 rows as `origin/main`'s, but not byte-identical: a pct tie (Aardvark 0.8/0.8) has no ORDER BY tiebreak, so it's compared sorted; 06 byte-identical. 04 takes ~340 s on dev (its comment said ~20 s; fixed). Doc facts for the new objects come from dev's schema check (`$A/schema-check-dev-s13.txt`); dev now has 4 `critter_reader` grant lines (proposal 06's), recorded under Dev copy.
- **S14 (2026-12-06):** Two small deviations from Goal 6's steps. (1) The overlap query moved from step 2 to step 3, after the dev load: it now reads `range_polygons`, so it sees a trace only once loaded. (2) The traces' home is fixed as `/srv/critter-ai/agent-state/data/birds/traces/` (beside `iucn-maps/`), so the live-load handoff always names one folder; the owner copies files with `critter-ai@170.9.239.99`, as in H26. The inputs check gains a `range_traced` line (`md5(t::text)`), run again after the owner's live load: dev and live load one file, so their rows are byte-equal. The after-step-8 queries read `range_polygons` (leftover ranges show `traced` instead of `sci_name`, which the view lacks). New docs only mention `iucn`'s direct readers that remain: `iucn -- import`, the trigger, `measure`, step 2b. Overlap on 15485 gives the same 26 rows as `origin/main`'s `iucn` version (dev `range_traced` empty).
- **Astra code review (2026-12-06):** REJECT, 9 MUST-FIX. Accepted 1–8 as S16–S23 (each checked in the code: RR snapshot is real for plpgsql under `REPEATABLE READ`; the loader's DELETE precedes the trigger's lock; the rollback checks before locking; `build` skips the traced check without a credit; inset guess makes `uncertaintyPx` = s/b, so a 1 km bar gives ~6,700 px reach and ~145 M cells; refusal leaves the old `.geojson`; the 1 km² filter also feeds `wrong`; F7a/F7b assert over every profile on disk). **Rejected 9** (Summary empty): the Summary is the last unit, after the review and its fixes, by the mission rules; it will carry the accuracy table, the `country:` verdict, H27 and the views' redraw exception (Decisions S10: 8 ranges + 5 outlines not `ST_Equals`, pre-existing on `origin/main`, every scalar equal). SHOULD-CONSIDER (GeoJSON 6-decimal rounding after `ST_IsValid`) goes to the Summary for the owner: 6 decimals ≈ 0.1 m, far below the half-pixel simplify (≥ ~1 km), so no step. Review scope: `origin/main` 38c67a63 (fresh: `git fetch` this session showed the same) to c72f3759.
- **S19 (2026-12-06):** `build` asks `to_regclass('public.range_traced')` inside its transaction; table present or a credit → `assertTracedRangesTrue`. Live has no table until H27, so live builds still skip it; a credit there still fails loud (no table). D12's last sentence superseded.
- **S20 (2026-12-06):** Coarse-search cap `MAX_CELLS` = 2,000,000 cells (51 scales × offsets²; ~24 MB of score/count arrays), ~5× the largest real map's 422,331 (Ili Pika, 303.5 px uncertain; Echidna 242,811; Pangolin 26,979; Tamandua 22,491; Klipspringer 18,411). Inset guesses past it (frames finer than ~0.09 km/px) refuse; `--center` (100 px uncertain) still traces them. Reason text is `georef: search too large (pass --center lon,lat)` (not the bare `search` the step named), matching the other `georef:` reasons; metrics `uncertaintyPx`, `cells`, `maxCells`.
- **S23 (2026-12-06):** F7a/F7b run over `shapefile` (profiles without `sources[TRACED_RANGE_KEY]`); `traced()` and F7f's `plain` start from it too. The step's "keep asserting 78" became a non-vacuous guard instead (set non-empty, and every kept animal has range clues, by `species_id`): an exact 78 failed the step's own scratch (one of the 78 switched to traced leaves 77) and would fail CI at the next shapefile animal.
- **S15 re-run (2026-12-06):** Verification 6 (views) not re-run: the first S15 (c72f3759) passed it and then deleted `before-*.csv` as the step says, so no snapshot is left. S16–S23 change no view definition or input (`git diff c72f3759` touches only the one-source trigger's isolation check in `db/schema.sql`/proposal 06), and `range_traced` is 0 rows, so the first run's `views-compare-final.txt` (78/5 equal) still holds.

## Log

- 2026-12-05 23:10 UTC · Baseline: typecheck, lint, 186/186 unit, balance bot, E2E 1566/1566 all exit 0; dev copy and live both 78 species / 207 iucn rows.
- 2026-12-05 23:48 UTC · Architecture: architect wrote findings + target design (credit via `iucn_range_traced` source key; `flightless` sign; tracer in `scripts/trace/` w/ sharp, NE edge fit + ICP, refuse <70% pts within 2 px; `range_traced` + `range_polygons` view + id_no trigger; build-then-swap live SQL `db/proposals/06-traced-ranges.sql`). Proposed decisions D1–D10 await reviews (D1 extends Scope to `db/content/sources.json`). Doc-only; no checks needed.
- 2026-12-06 00:02 UTC · Fable review: APPROVE_WITH_CHANGES; 1 MUST-FIX (unknown-colour refusal absorbed by basemap palette Π; refuse saturated compact bins first, state bin size), 4 MISSED, 5 SHOULD-CONSIDER. Doc-only; no checks needed.
- 2026-12-06 00:03 UTC · Astra review: APPROVE_WITH_CHANGES; 5 MUST-FIX (cross-table trigger race on id_no; credit check vs staged Cassowary rehearsal; basemap palette learned from candidate fills; accuracy vs RANGES_SQL country shapes not raw NE; flightless must walk), 2 SHOULD-CONSIDER. Doc-only; no checks needed.
- 2026-12-06 00:12 UTC · Gemini review: APPROVE_WITH_CHANGES; 4 MUST-FIX (sharp vs esbuild bundling in run-typescript.mjs + package-lock in Scope; 4 px fill-edge exclusion erases coastlines + coarse score needs support floor; hatched class needs hatch flag/pitch; validatePool must check traced-range citations), 5 SHOULD-CONSIDER. Doc-only; no checks needed.
- 2026-12-06 00:31 UTC · Revision: architect resolved all 10 MUST-FIX (Gemini 1 half-rejected: sharp loads fine via runner, measured; Gemini 3 partly: kept hatched class refuses; Gemini 4 rejected: checkCitations already fails in ranges/build/npm test), Fable MISSED 1-4, all 12 SHOULD; D11-D16 added; Scope + package-lock.json. Doc-only; no checks needed.
- 2026-12-06 00:43 UTC · Steps: planner wrote S1–S15 (tracer first: S1–S6; feathers/flight S7; credit S8; storage S9–S10 w/ dev snapshot before migration; Cassowary load S11; accuracy S12; docs S13–S14; final verification S15), Verification (12 checks) and Failure modes F1+. Doc-only; no checks needed.
- 2026-12-06 00:50 UTC · S1: declared `sharp@^0.35.5` (devDependency; lock diff = root entry + `devOptional` on sharp and `@img/colour`; `npm ls sharp` and `--omit=dev` show 0.35.5; `npm ls --all` exit 0). Added `scripts/trace/{refusal,mercator,template,raster,vectorize}.ts` and `tests/trace/primitives.test.ts` (F1, 15 tests, written first, failed on missing modules). Typecheck, lint exit 0; `npm test` 201/201 in 22.3 s wall (baseline 21 s; +~1 s). Real PNGs: all 5 pass the template; full-frame EDT 0.3 s, close r=2 0.6 s, rings ≤ 0.2 s, RSS ≤ 261 MB.
- 2026-12-06 00:59 UTC · S2: `tests/trace/synthetic.ts` (full 2208×3360 page in code: relief, tint, 4 depth bands, mauve border, under/over labels w/ halos, ochre α.72, purple α.68, hatched red, swatches, scale bar, inset box; returns page, sidecar, fit, NE-style reference lines, truth masks; ~1.2 s/map) + `scripts/trace/{legend,color,index}.ts`; F2 tests L0–L9 in `tests/trace/tracer.test.ts` written first (failed on missing modules). Real PNGs: all 5 swatch columns read as the plan measured (#D48D00, #8A4566, #A61919 hatched). Typecheck, lint exit 0; `npm test` 211/211 in 23.6 s wall (baseline 21 s; tracer +2.6 s so far).
- 2026-12-06 01:26 UTC · S3: `scripts/trace/classify.ts` (`classify`, `checkUnknownColours`: Π₀, α by the vote's top edge, Π, 50 % membership with an area rule for unsaturated pixels, closing-guided hidden-patch fill, cleanup, unknown colours), `template.ts` `scaleBarBox`, raster fast path r ≤ 3 + Euclidean `nearestLabel`; F3 tests C1–C6 written first (failed on the missing module), plus P5 brute-force and P7 diagonal cases. Real PNGs (smoke, `$A/s3-classify-smoke.txt`): all five classify with no refusal, α within 0.02 of edge-pair measurements, 1.9–3.0 s, RSS ≤ 547 MB. Typecheck, lint exit 0; `npm test` 218/218 in 33.5 s wall (baseline 21 s; tracer +12.5 s of 60).
- 2026-12-06 01:50 UTC · S4: `scripts/trace/georef.ts` (first guess from the bar + `--center`, reference window, sub-pixel crack/border features, coarse search with support floor, point-to-plane ICP on 5 basins, acceptance list incl. antimeridian), `traceMap` in `index.ts`, `scaleBarLength` in `template.ts`; F4 tests G1–G6 written first (failed on the missing `traceMap`); generator now projects independently. Planted half-pixel ×3, flipped y, equirectangular each fail T1 (reverted). T1 fit 0.017 px / 0.005 %, T8 0.025 px. Typecheck, lint exit 0; `npm test` 224/224 in 57.7 s wall (baseline 21 s; tracer +36.7 s of 60). Real Cassowary smoke: right fit, refused on inlier fraction 0.57 (see Decisions S4).
- 2026-12-06 01:57 UTC · S5: `scripts/trace-range.ts` (`legend`, `trace`: decode, sidecar, NE reference + traceMap + PostGIS finish in one READ ONLY tx, geojson/overlay/report or refused.txt) + `npm run trace`; five sidecars in MAPS (Tamandua map 2024 vs iucn 2014, see Decisions); inlier fraction 0.70 → 0.45 on Cassowary evidence (Decisions S5). Cassowary `--center 142,-5.5`: exit 0, valid MULTIPOLYGON 6 parts 395,024 km², 6.6 s, 376 MB; overlay checked (coasts, border, fill edge, labels inside). Typecheck, lint exit 0; `npm test` 224/224 in 57.9 s wall (tracer +36.9 s of 60).
- 2026-12-06 02:06 UTC · S6: inset first guess (`template.ts` `insetBox`; `georef.ts` `INSET_MERCATOR` a 296.731, b 1.482469e-5, c 297.008 from 3 accepted fits, residuals ≤ 0.15 inset px; uncertainty 1 inset px; `--center` overrides), synthetic box through the constants; F5 tests I1, I2 and T1 without `center` written first (failed on the missing guess). Cassowary without `--center`: exit 0, same fit (0.0004 px), same km²; `$A/traces` replaced, `$A/inset-constants.txt` written. Thresholds frozen (Decisions S6). Landlocked map: H26. Typecheck, lint exit 0; `npm test` 226/226 in 58.6 s wall (tracer +37.6 s of 60).
- 2026-12-06 02:36 UTC · S7: `covering:feathers` (type, text, 3 question maps, face 🪶, CONTENT_SOURCES vocab), sign `flightless` (implies class:aves, denies wings; active signs 202), `travelOf` class Aves flies unless flightless (walks). F6 tests in `tests/clueGame/birds.test.ts` written first (failed on missing text/sign/travel; bare-skin guard passed). Typecheck, lint exit 0; `npm test` 231/231 in 58.4 s wall; bot identical to baseline; E2E 1566/1566 (`$A/s7-e2e.txt`).
- 2026-12-06 03:12 UTC · S8: `iucn_range_traced` source (sources.json row 17, full-citation key), `TRACED_RANGE_KEY` + traced range clue sourcing, `checkProfile` page rule, `checkCitations` traced page, `tracedRangeProblems` (5 rules, staged ids ignored), `pool.rangeCredit`, journal credit line under the range map; CONTENT_SOURCES + CONTENT_LICENSE. F7 tests in `tests/clueGame/rangeCredit.test.ts` written first (failed on missing exports). Typecheck, lint exit 0; `npm test` 237/237 in 58.3 s wall; bot identical; E2E run 1 1565/1566 (timing check 'no row moves until settled', round 1 move 8), re-run 1566/1566 (`$A/s8-e2e.txt`). H26 closed (Ili Pika map in MAPS; S12 measures it).
- 2026-12-06 03:22 UTC · S9: before-snapshot on dev (`content -- ranges` rewrote no profile; `before-ranges.csv` 78, `before-places.csv` 5); `$A/views-compare.sql` self-check 78/5 identical (a planted area change raises); `tests/db/range-traced.sql` + `range-traced-race.sh` written first, both fail on missing `range_traced` (`$A/db-tests-before.txt`); `db/proposals/06-traced-ranges.sql` (not run), `db/schema.sql` objects + views on `range_polygons` + grants; drift test (no `JOIN iucn i`, 2× `JOIN range_polygons i`) failed on the missing proposal first. DDL + SQL test rehearsed in a rolled-back transaction on dev: 6/6. Typecheck, lint exit 0; `npm test` 239/239 in 59.3 s wall. No E2E (nothing on dev or in the game changed).
- 2026-12-06 03:50 UTC · S10: `scripts/countryShapes.ts` (`COUNTRY_SHAPES_CTE`), `RANGES_SQL` reads `range_polygons`, `tracedRangeProblems` in `ranges` (always) and `build` (when a profile credits a trace); drift test written first (failed on the missing file). Dev migration (proposal 06): attempts 1–2 stopped at the comparison and rolled back (the views redraw shapes by themselves, Decisions S10), and the comparison now proves the inputs; attempt 3 exit 0 in 1 m 59.8 s, readers blocked ~0.31 s (`$A/migration-dev.txt`, `migration-dev-probe.txt`). Refresh 53 s; `content -- check` 78 playable, 0/0; DB tests 6/6 + race pass (`db-tests-after.txt`); `content -- ranges` rewrote no profile, same output; snapshot compare: every scalar equal, ranges 70 identical / 1 ST_Equals / 7 redrawn ≤ 0.224°, places 5 redrawn ≤ 0.073° (`views-compare-after-migration.txt`). Handoff H27 (live run). Typecheck, lint exit 0; `npm test` 239/239 in 59.4 s wall; E2E 1566/1566 (`$A/s10-e2e.txt`).
- 2026-12-06 04:08 UTC · S11: `trace -- load` (`scripts/trace/traceFile.ts` file check + one tx asserting db/role, DELETE id, INSERT per class, report); F11 unit tests written first (failed on missing module). Refusals (`$A/load-refusals.txt`): `--target phaser_june` on dev refused on the db check, presence-3 and second-id copies refused in TS (copies deleted), unknown target refused; `range_traced` 0 throughout. Cassowary loaded on dev (`cassowary-load.txt`: 395,024 km², 4249 points; re-load replaced 1 with 1); refresh; `content -- ranges` no profile rewritten, output same as S10; compare scalars all equal (`views-compare-cassowary.txt`); `content -- check` 78, 0/0; audit 0 rows; `range_polygons` 208 = 207 + 1, no species row has the id (`cassowary-checks.txt`). Deleted, refreshed, compare scalars all equal (`views-compare-after-delete.txt`), `range_traced` 0; GeoJSON kept in `$A/traces/`. Typecheck, lint exit 0; `npm test` 246/246 in 58.8 s wall.
- 2026-12-06 04:17 UTC · S12: `trace -- measure` (read-only, trace as a query parameter, game's country shapes, measure overlay); Ili Pika sidecar. Traced + measured 5 maps, frozen thresholds, no `--center` (`$A/accuracy.md`, `$A/accuracy/`): Klipspringer IoU 0.985 (DJI missed, borderline), Pangolin 0.982, Echidna 0.978, all pass; CAR presence-3 and Echidna hatched patch stay out; Tamandua refused (inlier fraction 0.399), Ili Pika refused. Found: scale bar is true at the equator, not the centre, so maps beyond ~37° refuse: new step S12a. `range_traced` 0 before/after (F12). Cassowary re-trace same geometry/fit after the overlay refactor. Typecheck, lint exit 0; `npm test` 246/246 in 59 s wall.
- 2026-12-06 04:23 UTC · S12a: scale bar read at the equator (`firstGuess`), generator bar likewise; test I4 (45° N, inset guess) refused on old code (bar 1.41), passes now. Re-traced Cassowary (same fit ±0.05 px, 395,021 km²) and all five accuracy maps + measure: Klipspringer 0.985 (DJI borderline), Pangolin 0.982, Echidna 0.978 pass; Tamandua refused (fraction 0.399); Ili Pika refused as inland limit (right scale, 0 km of border/coast in frame). `accuracy.md` updated; `range_traced` 0 rows. Typecheck, lint exit 0; `npm test` 247/247 in 64 s wall (budget 81).
- 2026-12-06 04:50 UTC · S13: `DATABASE_SCHEMA.md` (proposal 06 objects: `range_traced`, `range_polygons`, the one-source trigger; views' Reads, Relationships, functions, Roles and grants 11 → 13, Dev copy, Diagrams; each live: pending H27), `DATABASE_ACCESS.md` (trace route row, reader's new relations), ERD `.mmd` + 2 HTML + 2 SVG hand-edited, practice SQL 04/06 on `range_polygons`. Checks (`$A/analysis-check.txt`): 04 same 109 rows as origin/main's (sorted; tie order only), 06 byte-identical 78 rows, all in READ ONLY on dev; schema check lists every new object; both SVGs parse, HTML inline SVG = SVG (export rules), Mermaid 12.2.0 parses 13 entities / 129 columns / 11 relationships. Typecheck, lint exit 0; `npm test` 247/247 in 65 s wall.
- 2026-12-06 04:51 UTC · S14: `SHAPEFILE_BEST_PRACTICES.md` section "Bird ranges, traced from Red List maps" (owner download + scp, legend, sidecar, trace, overlay, dev load, profile, owner's live load before build; S12 verdict for `country:` clues; migrants refused; map-vs-page countries for cc-birds-list), trigger in import/`iucn` notes, traced→IUCN replacement, checks on `range_polygons`, inputs check + `range_traced`, audit query, each live: pending H27; `AGENTS.md` trace commands; `CONTEXT.md` "Traced range". Doc SQL run read-only on dev (`$A/doc-queries.txt`): overlap 15485 26 rows (= origin/main's), audit 0, inputs 207 iucn + 0 traced, after-step-8 0/0; usage lines match CLI. Typecheck, lint exit 0; `npm test` 247/247 in 62 s wall.
- 2026-12-06 05:20 UTC · S15: Verification 1–12 all pass. E2E 1566/1566 (`$A/e2e-final/`, `final-e2e.txt`); bot `cmp` = baseline; typecheck, lint exit 0; `npm test` 247/247 in 64 s; `content -- check` 78 playable, 0/0; `content -- ranges` rewrote no profile; views 78/5 equal (68 identical, 2 ST_Equals, 8 + 5 redrawn, as Decisions S10), `before-*.csv` deleted; DB tests both exit 0; dev `range_traced` 0, no shared id_no, grants t|t; Cassowary smoke same fit and 395,021 km²; scope: 53 files, all listed except `FactsWithSources.tsx` (`CitationText` export, Decisions S8), no png/jpg/geojson; artifacts complete, `du -sh $A` 34M; cost 22 sessions, 321 min, list $70.47 (opus $64.74, fable $5.73).
- 2026-12-06 05:17 UTC · Astra code review: REJECT, 9 MUST-FIX; 1–8 accepted as fix steps S16–S23 (S15 unchecked, moved last), 9 rejected (Summary is the last unit); see Decisions. Plan-only; no checks needed.
- 2026-12-06 05:21 UTC · S16: `range_id_in_one_table()` raises unless `transaction_isolation` is read committed (after the lock), same text in proposal 06 and `db/schema.sql` (`diff` equal); race test adds RR (range_traced) + SERIALIZABLE (iucn) writers, failed first on old function (`$A/s16-db-tests-before.txt`); `CREATE OR REPLACE` on dev, owner `critter_dev`, PUBLIC EXECUTE still false; both DB tests exit 0 (`$A/s16-db-tests-after.txt`); dev default isolation read committed, no writer sets another; doc line each in `DATABASE_SCHEMA.md`, `SHAPEFILE_BEST_PRACTICES.md`. typecheck, lint 0; `npm test` 0 in 64 s.
- 2026-12-06 05:40 UTC · S17: `load` takes `pg_advisory_xact_lock(id_no)` (the trigger's key, reentrant) before its DELETE. Race (`$A/s17-load-race.txt`, script `$A/s17-load-race.sh`): two concurrent loads of the Cassowary on dev failed first on the old loader (one exit 1, duplicate pkey: both deleted 0 rows); after the fix 3/3 runs both exit 0, second replaces 1 row, 1 row `Extant (resident)`; Cassowary rows deleted after each run, `range_traced` 0 rows. Typecheck, lint exit 0; `npm test` 247/247 in 63 s.
- 2026-12-06 05:45 UTC · S18: proposal 06 rollback comment takes `LOCK TABLE range_traced IN ACCESS EXCLUSIVE MODE` before `traced_empty`. Dev (`G`): rollback's BEGIN/SET LOCAL/LOCK/check + ROLLBACK exit 0, `traced_empty` 1, AccessExclusiveLock held at the check (`$A/s18-rollback-lock.txt`). Typecheck, lint 0; `npm test` 247/247 in 64 s. Comment-only SQL change, so no E2E.
- 2026-12-06 05:32 UTC · S19: `content.ts` `build` runs `assertTracedRangesTrue` when `range_traced` exists (`to_regclass`) or a profile credits a trace; `DATABASE_SCHEMA.md:216` updated. Dev (`G`, `$A/s19-build-check.txt`): build with 0 traced rows exit 0; Cassowary loaded + Blanding's `iucnId` → 22678111 (working tree only): build exit 1 "doesn't credit them", species 78 / id 1 iucn 7709 unchanged; profile restored, Cassowary deleted, `range_traced` 0. Typecheck, lint exit 0; `npm test` exit 0 in 64 s; bot identical.
- 2026-12-06 06:05 UTC · S20: `coarseSearch` refuses `georef: search too large` when cells > `MAX_CELLS` (2 M), before allocating. Test G7 written first: failed on old code with `RangeError: Array buffer allocation failed` (ulimit 3 GB); passes. Five MAPS re-traced under `G` (scratch, deleted): reports identical to `$A/accuracy` bar timing lines, cells 18,411–422,331 (`$A/s20-search-cap.txt`). Typecheck, lint exit 0; `npm test` 248/248 in 65 s (83 s in a first run while another project's E2E loaded the CPUs). No E2E: tracer-only change.
- 2026-12-06 06:10 UTC · S21: `trace` removes `<base>.geojson/.overlay.jpg/.report.txt/.refused.txt` in `--out` before tracing. Under `G` (`$A/s21-refusal-clears.txt`): before fix, Cassowary trace then `--center 0,0` refusal left the stale `.geojson`; after, the folder holds only `.refused.txt`. Typecheck, lint exit 0; `npm test` exit 0 in 66 s. No E2E: tracer-only change.
- 2026-12-06 06:13 UTC · S22: `measure` computes `wrong`/verdict over every country; ≥ 1 km² filter kept for the printed table only. Re-measured Klipspringer, Pangolin, Echidna under `G`: `.measure.txt` byte-identical to before (verdicts pass, IoU 0.985/0.982/0.978, wrong DJI borderline/none/none; `$A/s22-measure-all.txt`); `range_traced` 0. Typecheck, lint exit 0; `npm test` exit 0 in 67 s. No E2E: tracer-only change.
- 2026-12-06 06:16 UTC · S23: F7a/F7b scoped to shapefile-mapped profiles (no traced credit); exact-78 count replaced by a non-vacuous guard (Decisions S23). Scratch (profile 5 switched to traced in `contentPool.ts`, reverted): before fix F7a/F7b fail, after all F7 pass (`$A/s23-scratch-before.txt`, `s23-scratch-after.txt`). Typecheck, lint exit 0; `npm test` 248/248 in 66 s. No E2E: test-only change.
- 2026-12-06 06:38 UTC · S15 (re-run after S16–S23): E2E 1566/1566 (`$A/e2e-final/` replaced, `final-e2e.txt`); bot `cmp` = baseline; typecheck, lint exit 0; `npm test` 248/248 in 66 s; `content -- check` 78 playable, 0/0; `content -- ranges` rewrote no profile; DB tests both exit 0 (`final-db-tests.txt`); dev `range_traced` 0, no shared id_no, grants t|t (`final-dev-state.txt`); Cassowary smoke same fit, 395,021 km² (`final-trace-smoke.txt`); views: first run's result stands (Decisions S15 re-run); scope 53 files, all listed except `FactsWithSources.tsx` (Decisions S8), no png/jpg/geojson; artifacts complete, `du -sh $A` 34M; cost 32 sessions, 368 min, list $78.41 (opus $72.68, fable $5.73).
- 2026-12-06 06:39 UTC · Summary written (pieces for birds, accuracy table + `country:` verdict, H27, views-redraw exception, Astra SHOULD, notes for cc-birds-list, cost); `status: done`. Plan-only; no checks needed.
- 2026-12-06 07:14 UTC · Release: rebase no-op; release-head checks pass (E2E 1566/1566, 248/248, bot identical, content 78 0/0); PR #93 CI check+e2e pass; merged `5ae77d43`; `deploy critter-connect` exit 0; smoke 200s, version.txt = merge, pool 78/3751.

## Summary

Branch `agent/cc-birds-foundations`, 53 files vs `origin/main` (all in Scope, plus `FactsWithSources.tsx`, Decisions S8). Final Verification (S15 re-run, after the code-review fixes S16–S23): E2E 1566/1566 (`$A/e2e-final/`, `final-e2e.txt`; `$A` = `/srv/critter-ai/agent-state/missions/cc-birds-foundations`), balance bot identical to baseline, typecheck + lint exit 0, `npm test` 248/248, `content -- check` on dev 78 playable 0/0, DB tests exit 0. Reviews: architecture Fable / Astra / Gemini all APPROVE_WITH_CHANGES (all MUST-FIX resolved in Revision); code review Astra REJECT, 8 MUST-FIX fixed as S16–S23, #9 (empty Summary) answered by this section.

**What each piece does for birds now**
- **Feathers:** `covering: 'feathers'` with text, question / short question / label ("Is it covered in feathers?" / "Feathers"), face 🪶, and the content vocabulary.
- **Flight:** `travelOf` flies class Aves off the board; a new active sign `flightless` (implies `class:aves`, denies `wings`) walks it. Bats and `glider` still fly first; `wings` is unchanged. The 78 don't move (bot identical).
- **Range credit:** a traced bird sets `sources.iucn_range_traced = <redList.url>#geographic-range` and a `citations.json` entry with the map's own citation (e.g. BirdLife International). Its range clues then cite source 17 "IUCN Red List map (traced)", and the journal shows "Range traced from the IUCN Red List map (<cite>)" under the range map. `content -- ranges` always, and `build` whenever `range_traced` exists, refuse if a trace and its profile disagree. No new field for the 78.
- **Tracer:** `npm run trace -- legend | trace | measure | load` (`scripts/trace-range.ts`, core `scripts/trace/`). Reads the legend, classifies fills (see-through, labels on top, hatched), places the map by fitting coasts and borders to Natural Earth (first guess from the inset box and the scale bar, read at the equator), and refuses rather than guesses. Output: GeoJSON, overlay JPG, report; `load` writes one assessment to `range_traced` behind a `--target` database check. Dwarf Cassowary: 395,021 km², 6 parts, ~6 s.
- **Storage:** `range_traced` (one assessment per `id_no`), view `range_polygons` (`iucn` ∪ `range_traced`) feeding `content -- ranges` and both materialized views, and a trigger keeping each `id_no` in one table (advisory lock, read committed only). Applied on dev; live waits on **H27**.

**What a bird profile still can't express**
- A swimming flightless bird: a penguin walks (owner's call, D2).
- Migrants: a map with no resident class is refused.
- Bird signs, order and family names, the bird list: `cc-birds-list`.
- Ranges the tracer can't place (below): such a bird needs another range route or is left out.

**Accuracy on the mammals** (`$A/accuracy.md`, overlays in `$A/accuracy/`; thresholds frozen at S6, no `--center`)

| Map | km/px | IoU | precision | recall | countries real / trace | false | missed |
|---|---|---|---|---|---|---|---|
| Klipspringer (Africa) | 3.40 | 0.985 | 0.994 | 0.991 | 21 / 20 | none | DJI, borderline (4,975 vs 5,000 km² line) |
| Sunda Pangolin (SE Asia) | 1.90 | 0.982 | 0.989 | 0.993 | 9 / 9 | none | none |
| W. Long-beaked Echidna (New Guinea) | 0.31 | 0.978 | 0.990 | 0.988 | 1 / 1 | none | none |
| Southern Tamandua (S America) | 2.77 | refused: inlier fraction 0.399 < 0.45 (fit likely right; NE vs Esri coasts differ > 2 px at continent scale) | | | | | |
| Ili Pika (Tian Shan, landlocked) | 0.16 | refused: no coast or border in the frame (stated inland limit) | | | | | |

Presence-3 (Klipspringer, CAR) and hatched presence-4 (Echidna) patches stay out. Known faults: islets under the 12 px floor (Pangolin, 8 km²), false specks on bold labels (Klipspringer, 5 specks, 1,022 km², under every country line).

**Verdict on `country:` clues:** good enough on every map the tracer places (IoU 0.978–0.985; the only wrong country is a borderline miss). It placed 3 of 5 (4 of 6 with the Cassowary), so expect some birds to be refused. Bird missions check each traced country against the Red List page's Country Occurrence and read the overlay for specks.

**Handoff for the owner**
- **H27 (live schema change):** run `db/proposals/06-traced-ranges.sql` on live after a fresh dump (~2 min, readers blocked ~0.3 s once; dev run in `$A/migration-dev.txt`). Not needed for this release (the app reads only the two materialized views). Needed before `content -- ranges` on live and before any traced bird is loaded there.
- **Views redraw their own shapes** (pre-existing on `origin/main`, Decisions S10): two refreshes of the same SQL differ in a few ranges' and all 5 place outlines' simplified shapes (≤ ~0.24°), every scalar equal, because `ST_Collect` gets parts in no set order. So the brief's "identical geometry or `ST_Equals`" couldn't hold; the migration proves equality on inputs and scalars instead (dev: 71 identical, 3 `ST_Equals`, 4 redrawn). Making it deterministic (`ST_Collect(part ORDER BY …)`) redraws the 78 once: owner's call, not done.
- Astra SHOULD-CONSIDER, not done: validate GeoJSON after its 6-decimal rounding. 6 decimals ≈ 0.1 m, far below the tracer's ~1 km simplify, so no ring can collapse from it.
- No production content build needed.

**For `cc-birds-list` and the bird missions**
- How-to: `docs/SHAPEFILE_BEST_PRACTICES.md`, "Bird ranges, traced from Red List maps": owner downloads the PNG into `/srv/critter-ai/agent-state/data/birds/iucn-maps/`, then `legend` → sidecar → `trace` → read the overlay → `load --target phaser_june_dev` → profile (traced credit) → owner loads the same file on live before the build. Traces live in `/srv/critter-ai/agent-state/data/birds/traces/`; never commit PNGs, overlays or GeoJSON.
- Live needs H27 first.
- Owner decisions to ask for: map vs page countries on a traced range; swimming flightless birds; migrants (refused today).
- Placing fails on inland frames and some continent-scale maps (South America). Antimeridian maps are refused by design.

**Cost** (`mission usage`): 33 sessions, 389 minutes; list-price weight Opus 5.5 $73.53 + Fable 5.2 $5.73.
- **Released (2026-12-06):** PR #93 merged as `5ae77d43` and deployed; live smoke passes (`## Release`).
