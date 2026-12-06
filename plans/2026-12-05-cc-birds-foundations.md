---
mission: cc-birds-foundations
project: critter-connect
branch: agent/cc-birds-foundations
status: active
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
- [ ] Steps: `planner` writes Steps and Verification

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
- **D12.** Staged ids (traced, but no profile yet) are allowed. The Cassowary is staged for the proof, then deleted from dev; the Summary says it didn't stay. `content -- build` checks the traces only when some profile credits one.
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

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-12-05 23:10 UTC · Baseline: typecheck, lint, 186/186 unit, balance bot, E2E 1566/1566 all exit 0; dev copy and live both 78 species / 207 iucn rows.
- 2026-12-05 23:48 UTC · Architecture: architect wrote findings + target design (credit via `iucn_range_traced` source key; `flightless` sign; tracer in `scripts/trace/` w/ sharp, NE edge fit + ICP, refuse <70% pts within 2 px; `range_traced` + `range_polygons` view + id_no trigger; build-then-swap live SQL `db/proposals/06-traced-ranges.sql`). Proposed decisions D1–D10 await reviews (D1 extends Scope to `db/content/sources.json`). Doc-only; no checks needed.
- 2026-12-06 00:02 UTC · Fable review: APPROVE_WITH_CHANGES; 1 MUST-FIX (unknown-colour refusal absorbed by basemap palette Π; refuse saturated compact bins first, state bin size), 4 MISSED, 5 SHOULD-CONSIDER. Doc-only; no checks needed.
- 2026-12-06 00:03 UTC · Astra review: APPROVE_WITH_CHANGES; 5 MUST-FIX (cross-table trigger race on id_no; credit check vs staged Cassowary rehearsal; basemap palette learned from candidate fills; accuracy vs RANGES_SQL country shapes not raw NE; flightless must walk), 2 SHOULD-CONSIDER. Doc-only; no checks needed.
- 2026-12-06 00:12 UTC · Gemini review: APPROVE_WITH_CHANGES; 4 MUST-FIX (sharp vs esbuild bundling in run-typescript.mjs + package-lock in Scope; 4 px fill-edge exclusion erases coastlines + coarse score needs support floor; hatched class needs hatch flag/pitch; validatePool must check traced-range citations), 5 SHOULD-CONSIDER. Doc-only; no checks needed.
- 2026-12-06 00:31 UTC · Revision: architect resolved all 10 MUST-FIX (Gemini 1 half-rejected: sharp loads fine via runner, measured; Gemini 3 partly: kept hatched class refuses; Gemini 4 rejected: checkCitations already fails in ranges/build/npm test), Fable MISSED 1-4, all 12 SHOULD; D11-D16 added; Scope + package-lock.json. Doc-only; no checks needed.

## Summary
