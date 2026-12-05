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
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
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

## Architecture review (Fable)

## Architecture review (Astra)

## Architecture review (Gemini)

## Revision notes

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-12-05 23:10 UTC · Baseline: typecheck, lint, 186/186 unit, balance bot, E2E 1566/1566 all exit 0; dev copy and live both 78 species / 207 iucn rows.

## Summary
