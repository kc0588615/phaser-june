---
mission: cc-birds-listed-ranges
project: critter-connect
branch: agent/cc-birds-listed-ranges
status: done
started: 2026-12-12 06:40 UTC
---

# Mission: the three refused birds (Danby's DataZone screenshots first, else BirdLife data, tracer fixes or listed places)

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


### Goal

1. **Three birds playable**, as profiles in `db/content/animals/` with ids from the next free id (115 while `main` ends at 114), in the order they're finished, ids closing up if one is left out:
   - Sage Grouse (*Centrocercus urophasianus*, 22679503), North America, the NA2 alternate;
   - Kori Bustard (*Ardeotis kori*, 22691928), Africa, AF1;
   - Great Slaty Woodpecker (*Mulleripicus pulverulentus*, 22681585), Asia, the AS2 alternate.

   Each profile meets `docs/CONTENT_SOURCES.md`, its `## Birds` section included, as the 36 shipped birds did: sourced traits (a trait no source states is left out), its own clues and facts, a `citations.json` entry for every cited page, `redList` (with `notPresent` by the country rule), a photo checked by eye, and `npm run content -- preview` with no `PROBLEM` and no `cite warn`. Re-run the dealer check on the real profiles and record the decks dealt.

2. **Route 1, Danby's BirdLife DataZone screenshots: use them if at all possible** (Danby, 2026-12-12: make them the first route, loosen the failure rules, use his screenshots if at all possible). One screenshot per bird of its DataZone species page map is in `/srv/critter-ai/agent-state/data/birds/birdlife-ranges/screenshots/` (`datazone-<SIS>-<name>.png`, 2560 × 1440, the whole browser window). They show BirdLife's own range polygons (the same source the Red List maps draw) on a Leaflet OpenStreetMap basemap (Web Mercator), with a legend: Resident green (keep), Extinct and Possibly extinct reds (drop), Possibly extant hatched (drop), as the country rule keeps only extant resident. Danby may add closer screenshots, or what DataZone's map download button gives, before a bird's range step: use the best one there.
   - **Georeference** each as Web Mercator (one scale and offset; Leaflet's zoom may be fractional). Fit it automatically to the basemap's coastlines and country borders against the stored country shapes if that works; **if not, place it by hand**: pick control points on the basemap (labelled cities' dots, distinctive coast corners, border corners) and solve the Mercator fit from them. Hand control points are allowed here (unlike Red List maps); record every point, its pixel and its true coordinates. Mask the browser bar, the legend panel, the zoom and download buttons and the attribution. Close holes left by map labels over the fill.
   - **Loosened acceptance** (Danby's call): a fit is good enough when the control points (or labelled places) land within about **0.5°** of their true positions (**1°** for a world-view screenshot like the woodpecker's), and the traced resident fill looks right by eye on an overlay against the country outlines and the refused Red List map's resident fill (both are BirdLife's polygons; note where they differ). The Red List tracer's thresholds (`inlierFraction`, aspect, rms) don't apply to this route; record them where they're computed, for information only.
   - **Refuse a screenshot only when the range would be clearly wrong in the game:** it lands in the wrong countries or continent, `ranges` gives it a realm the refused Red List map's fill doesn't reach, or the overlay is visibly misplaced by more than the margin above. Try the other screenshots, a hand fit, and closer crops first. A refusal is recorded with its evidence; the bird goes to route 2.
   - **Store and credit:** a `range_traced` row (presence 1, origin 1, seasonal 1, one row per id) with a `legend` marking the kind (e.g. `BirdLife DataZone map (resident)`), the DataZone species page and the screenshot date as citation, credited as a new source `birdlife_range` (tier 1, in `FULL_CITATION_KEYS`; BirdLife's permission is in `CONTENT_LICENSE.md`, H30). Teach `parseTraceFile` (`scripts/trace/traceFile.ts`: `VOCABULARY`, `traced`), `tracedRangeProblems` (`src/clueGame/profiles.ts`) and `tests/clueGame/rangeCredit.test.ts` the kind by its legend. No caption: it's a real outline; record its km per pixel (the woodpecker's world view is about 10 km/px).
   - Build it as a screenshot mode of the tracer (`scripts/trace/`) or a separate script, tests first, with a test on a synthetic Web Mercator image of known geometry. The Red List page layout must not change: the 36 shipped maps re-run byte-equal.

   **Route 2, BirdLife range data files, only for a bird route 1 refused.** If `/srv/critter-ai/agent-state/data/birds/birdlife-ranges/` holds range **data** for that bird (a shapefile, GeoJSON, KML or geodatabase), keep only extant, native, resident polygons, record the file's citation, date and fields used, and store and credit it as route 1 does (legend e.g. `BirdLife range polygons`; GDAL via `sudo apt-get install gdal-bin` if a format needs it). A bird with no such file takes route 3.

   **Route 3: make the tracer place the Red List maps.** All three maps were refused, and the diagnoses say why:
   - **Kori Bustard and Great Slaty Woodpecker:** `georef: not placed`, failing `inlierFraction` only (0.177 and 0.353, floor 0.45). The fit itself was right (the Kori's Cape Town and Maputo fell on their pixels to < 0.1°); these pages draw country borders in a paler mauve than `isBorder` accepts (`scripts/trace/georef.ts`, R−G ≥ 8 and B−G ≥ 8). Teach the tracer to read a page's own border tint, e.g. calibrated from the page.
   - **Sage Grouse:** `georef: not placed`, failing `aspect` only (sxsy 1.231, limit ±0.01); every other metric passed (inlierFraction 0.951, rmsPx 0.343). North America noted inland frames with no coast refuse on aspect. Find out why; fix it only if it's a bug in how the tracer fits such a frame, never by widening the limit.
   - **Rules:** tests first; the accuracy thresholds stay frozen (`inlierFraction` 0.45, the aspect limit, the IoU test); **every earlier map is re-run and must give the same result**: the 6 test maps and all 36 shipped birds' maps give byte-equal GeoJSON (or, if a fix legitimately moves one, the mission stops using that fix and that bird takes route 4). Only for a bird routes 1 and 2 didn't place. A map the fix places goes through `docs/SHAPEFILE_BEST_PRACTICES.md#bird-ranges-traced-from-red-list-maps` steps 2–3 like any other: overlay looked at, report kept, countries checked by the country rule, credited as `sources.iucn_range_traced`. No caption for it.

3. **Route 4, only for a bird routes 1–3 couldn't place: "listed places".** Its range is the union of the places its assessment lists as `Native, Extant (resident)`:
   - **Countries** from the Country Occurrence list. None of the three lists a subnational unit (the records in `cc-birds-*/birds/*.md`). **States or provinces only where the assessment's range text names them** (the Sage Grouse's text names 11 US states and Alberta and Saskatchewan); a regional phrase ("southern China", "south-west Zambia") is not a unit, so that country stays whole. A unit the text names as extinct is cut out (the Kori's KwaZulu-Natal). "Somalia" maps to `SOM` plus `SOL` (`docs/CONTENT_SOURCES.md`).
   - **Shapes:** the game's own country shapes (`COUNTRY_SHAPES_CTE`, `natural_earth.countries`), and Natural Earth admin-1 (public domain, 1:10m, naciscdn.org) for named states, each clipped to its country's stored shape. **Keep admin-1 out of every database:** the builder reads the download, passes the chosen units as a parameter in a read-only query (as `trace -- measure` does), and writes one GeoJSON per bird to `/srv/critter-ai/agent-state/data/birds/listed/`. Don't simplify in the builder. The VPS has no `ogr2ogr` or `shp2pgsql`.
   - **Stored as a `range_traced` row, no schema change:** presence 1, origin 1, seasonal 1, a `legend` that marks the kind (e.g. `Listed places (country occurrence)`), a citation to the assessment, one row per id, loaded with the existing loader. Teach the code the new kind by its legend: `parseTraceFile` (`scripts/trace/traceFile.ts`: `VOCABULARY`, `traced: true`), `tracedRangeProblems` (`src/clueGame/profiles.ts`), whose credit must then be `sources.iucn_range_listed`, and `tests/clueGame/rangeCredit.test.ts`.
   - **Countries:** a neighbour that only touches the union (0 km²) is not an overlap; state that rule for listed ranges in the docs, so `notPresent` isn't filled with neighbours.
   - **Realm check:** if `npm run content -- ranges` gives the bird a realm that the refused map's fill doesn't reach (checked by eye on the PNG), **leave the bird out**: a false realm clue is worse than a missing bird. (The woodpecker's whole China and India would likely fail this; whole countries give the Sage Grouse about 4.2M km² against 1.58M, and the Kori about 10M against 8.71M.)
   - **The journal caption** (Danby, 2026-12-12): under the range map of a listed-places bird only, e.g. "Approximate range: the countries and states it lives in". The game learns the kind from the pool, not from the range API (the live app role can't read `range_traced`, and `clue_match_ranges` has no method column): the range clue's source key `iucn_range_listed` (`src/lib/cluePool.ts` selects `source_key`; `rangeCredit` in `src/clueGame/pool.ts`; the credit line `JournalSheet.tsx` already prints). Add the key to `FULL_CITATION_KEYS` (`citations.ts`). On live the caption appears only after Danby's build; nothing on live may break before it. Not needed if no bird takes this route.

4. **The game with the new birds, played on the dev copy before Danby builds live,** as the earlier bird missions did (`docs/SHAPEFILE_BEST_PRACTICES.md`, step 9 after the deploy): `ranges` over every profile before the PR, every rewritten profile committed and its `notPresent` checked; after the merge, deploy and live smoke, a snapshot of the dev copy, `main` built into it, both refreshes, `content -- check` (the new total playable, 0 errors, 0 warnings), a plain `npm run e2e:fresh` (seed 7), and a round on each shipped bird's continent that deals it (`E2E_PLACE=continent:north-america`, `africa`, `asia`). **Each bird's globe point** (`clue_match_ranges` lon/lat) is compared with the refused map's fill and reported (inside the real range, or where it lands).

5. **The live steps for Danby, ready to copy,** as one handoff item in H42's form (Definition of done).

### Why

Danby wants the three refused birds in the game (2026-12-12). Two of the refusals look like the tracer misreading a page's colours rather than a bad map, so fixing that gives real outlines; where it can't, the Red List's country list is accurate enough if the player is told the map is approximate and the bird doesn't get a false realm. The Indian Peafowl stays out (its page is a world map of introductions; Danby didn't ask for it).

### Scope

In:
- New profiles from the next free id, `db/content/citations.json`, `db/content/sources.json` (the `birdlife_range` credit for routes 1–2, the `iucn_range_listed` credit if route 4 is used; a source only if a fact needs it)
- Other profiles: only what `npm run content -- ranges` rewrites, and the `notPresent` entries those rewrites force
- The tracer (`scripts/trace-range.ts`, `scripts/trace/*`) for routes 1 and 3, the BirdLife-data builder for route 2, and the listed-places builder (a `trace` mode or a new script, `package.json` for its npm script), with tests
- The pipeline's checks: `scripts/content.ts`, `src/clueGame/profiles.ts`, `tests/`
- The caption: `src/clueGame/pool.ts`, `src/lib/cluePool.ts`, `src/clueGame/citations.ts`, `src/components/clueGame/JournalSheet.tsx` (and `RangeMap.tsx` only if the caption must sit there), with a pure-function test and an e2e invariant in `scripts/e2e.mjs` (no DOM test harness exists)
- `src/clueGame/signs.ts`, `glossary.ts`, `speciesInfo.ts` and their tests: only what these birds need, with every field the sign rules require
- Docs: `docs/CONTENT_SOURCES.md`, `docs/SHAPEFILE_BEST_PRACTICES.md` (the tracer fix, and a "Ranges from listed places" section if used), `docs/DATABASE_SCHEMA.md`, `docs/DATABASE_ACCESS.md`, `docs/research/birds-candidates.md` (the three birds' outcome), `CONTENT_LICENSE.md` (Natural Earth admin-1, if used), `AGENTS.md`, `CONTEXT.md`
- The dev copy `phaser_june_dev`: the three range rows, `ranges`, snapshots and restores, the post-merge build of `main`, both refreshes, `content -- check`
- Traces, overlays and built shapes in `/srv/critter-ai/agent-state/data/birds/traces/`, `.../listed/` and `.../birdlife-ranges/built/`; installing `gdal-bin` on the VPS
- Reading live through `critter-connect.env.local.read-only`

Out:
- **Any write to live `phaser_june`.** The live loads and the content build are Danby's (handoff item). No schema change, on dev or live; no admin-1 table in any database.
- The Indian Peafowl, any other bird, and any change to the 36 shipped birds' ranges (the re-runs must show them unchanged)
- The range API (`src/app/api/clue-game/range/route.ts`), `clue_match_ranges`/`clue_match_places` definitions
- Game rules: size bands, questions, the dealer, suspect picking, balance settings, and the open owner calls (class-wide signs in the witness check, flightless swimmers, migrants)
- Committing BirdLife or AVONET rows, BirdLife range files, PNGs, GeoJSON or overlays (the repo is public); a tiny Natural Earth fixture for a test is fine
- Getting past bot walls or logins

### Definition of done

- **Baseline and final:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run e2e:fresh` against the dev copy (`CHROME_PATH=$HOME/.local/bin/chrome-nosandbox`), and the balance bot with `--places africa,asia,north-america,south-america,oceania`, plus the deals and sets checks the earlier bird missions used, each result recorded in the plan. South America and Oceania rows equal the baseline unless a range reaches them (then say why). Every older animal is still in at least one suspect set, and every deck tells its animals apart.
- **Tracer re-runs:** before and after any tracer change, every earlier map's output compared (byte-equal GeoJSON for the 36 shipped and the 6 test maps), the comparison saved as an artifact.
- **Every database command** uses the dev-copy guard: load `critter-connect.env.local.dev-copy`, then check that `current_database()` is `phaser_june_dev`. Never `.env.local`. Never print a connection string or password.
- **Each bird:** which route it took and why; its assessment (the newest, checked at DataCite as before); for route 1 its screenshot, control points or fit, margins and overlay, for route 2 its file and fields, for route 3 its overlay and report, for route 4 its listed places, mapping to shapes, the realm check and a rendered map; its area, its globe point against the refused map's fill, and its countries by the country rule.
- **The caption,** if route 4 ships a bird: shown for that bird, absent for a traced bird and an IUCN-polygon animal, proven by the pure-function test and the e2e invariant.
- **On the final commit before the PR:** typecheck, lint and `npm test` exit 0; `npm run e2e:fresh` passes against the dev copy; `content -- preview` clean for the new birds; `git diff --stat origin/main` touches only files Scope lists.
- **Artifacts** in `/srv/critter-ai/agent-state/missions/cc-birds-listed-ranges/`: per bird its sources and what each gave, its route and range evidence; the tracer re-run comparison; the `ranges` diff; balance, deals and sets before and after; e2e reports; the post-merge dev build's snapshot, build, check and e2e output.
- **Reviews:** the usual Fable, Astra and Gemini reviews; a reviewer checks a sample of each bird's traits (and, for route 4, its listed places; for route 1, the control points and overlays) against their cited pages, and the tracer change against the re-run comparison.
- **Handoff:** one item for after the deploy, in H42's form (`/srv/critter-ai/handoff/critter-connect.md`): a fresh dump; `git checkout main && git pull --ff-only && npm ci` and the empty `git diff --stat <merge> HEAD -- db/content src/clueGame scripts/content.ts` (if it isn't empty, a newer mission has merged: stop and wait for its item); the new birds' range loads from `critter-vps` through `/tmp` only; `npm run content -- build`; both refreshes in one `-1` transaction with `SET LOCAL statement_timeout = 0`; `content -- check` with the exact line the post-merge dev build gave; and a seed per continent (from the dev run) that deals each bird. Stop at the first refusal and paste the output. Under "After your reply (agents)": the inputs check comparing live and dev `range_traced` for every id (36 + the new ones), and the read-only counts on live.
- **The Summary contains:** per bird its route, range, where it overstates or differs from the refused map, globe point, countries, traits and sources, and the deck dealt; any bird left out and what would unblock it; what the tracer fix changed and the proof the 36 didn't move; which older animals' countries changed and why; the balance before and after; that the owner needs the live steps; what a later mission should know (e.g. whether the fix or listed places could serve the Indian Peafowl); the cost (`mission usage`).
- **Release:** critter-connect's release rules (merge, `deploy`, live smoke), then the post-merge dev build (Goal 4). Until Danby's live steps, live keeps 114 animals and nothing breaks.

### Decision rules

- **Unattended:** nobody answers during this mission. **Danby's standing answer (2026-12-08):** a release problem that is a test-script gap or a pre-existing bug, not game content and not live data, is "carry on": skip that seed, record it, keep every other check strict, list it for later, file no blocking item. A check that fails on a new bird is fixed in its profile (drop the sign or trait); if it can't be, leave the bird out and re-run. The one accepted stop is a real failure in the post-merge dev build that the commit before the birds passes: restore the snapshot, file a handoff item, stop.
- **Route order:** route 1 (Danby's DataZone screenshots) first and wherever at all possible, else route 2 (a BirdLife data file, if there), else route 3 (Red List tracer fix), else route 4 (listed places). Route 3 is only for a bird routes 1 and 2 didn't place. A tracer change that moves any earlier map's output, or needs a threshold changed, is dropped (record it). A bird placed by an earlier route never takes a later one.
- **A bird left out:** when route 4 fails the realm check, its assessment can't be read, it has no readable IUCN habitat classification, `notPresent` would remove every country, it loses its anchor country, or too few traits can be sourced for it to deal a round on its continent. Record why and what would unblock it. If all three are left out, ship the tracer fix alone only if it's tested and the re-runs prove nothing moved; otherwise ship nothing and say why.
- **Sourcing:** `docs/CONTENT_SOURCES.md` stays final; IUCN and BirdLife may be read and cited (BirdLife by Danby's email permission, 2026-12-06, under the doc's same-assessment rule). `size` only from a tier 1–2 stated mass, never AVONET.
- **Signs:** add one only with every field the sign rules require, and only if one of these birds needs it to split its set. A witness sentence must not name its holder (`witnessNameProblems`).

### Notes

- **The refused maps** and sidecars: `/srv/critter-ai/agent-state/data/birds/iucn-maps/distribution-map-T22679503A277362011.png`, `…T22691928A246077557.png`, `…T22681585A241500854.png`; refusal reports in `/srv/critter-ai/agent-state/data/birds/traces/*.refused.txt`. The diagnoses: the plans of `cc-birds-north-america`, `cc-birds-africa` and `cc-birds-asia` on their branches (`git show origin/agent/<slug>:plans/…`), and the bird records below.
- **Earlier work on these birds:** source records in `cc-birds-north-america/birds/22679503-sage-grouse*` (IUCN, BirdLife, notes), `cc-birds-africa/birds/22691928-kori-bustard*`, `cc-birds-asia/birds/22681585-great-slaty-woodpecker*`. Starting points, not checked data. `cc-birds-list/` has the dealer-check tool and draft rows; the last bird mission's folder (`cc-birds-asia/`) has the latest release scripts to copy and repoint.
- **How ranges feed the game** (`db/schema.sql`, `db/proposals/06-traced-ranges.sql`): `range_polygons` = `iucn` ∪ `range_traced` (one source per id, by trigger; none of the three has `iucn` rows); `clue_match_ranges` keeps presence 1–2, unions, drops parts under 0.05 sq° except the biggest, simplifies, and gives the journal path, the globe point (`ST_PointOnSurface` of the largest part) and `area_km2`; `content -- ranges` takes realms at ≥ 10 % of the range's area.
- **Live:** 114 animals and 36 traced ranges since 2026-12-11 (H42); live and dev `range_traced` byte-equal.
- **Ids:** clue and fact ids are `species id × 100 + position`.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

## Baseline

From `60d1fd21` (= `origin/main` `67b19c1f` + mission start; live `version.txt` = `67b19c1f`), 2026-12-12 06:44–07:17 UTC. `node_modules` installed by runner; no migrations (schema baseline `db/schema.sql`). `M=/srv/critter-ai/agent-state/missions/cc-birds-listed-ranges/`. Two earlier sessions (06:31, 06:34) were stopped by owner before finishing: their helpers were reviewed and kept, every check re-run from scratch.

Guards: every DB command through `$M/dev.sh` (`critter_dev/phaser_june_dev`), live reads through `$M/live-ro.sh` (`critter_reader/phaser_june`). **The worktree's `.env.local` points at live `phaser_june`: never run a DB script or the e2e without `$M/dev.sh`.** Runner `$M/baseline.sh`, statuses `$M/baseline-status.txt` (all exit 0).

| Check | Command | Result | Output in `$M` |
|---|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 | `baseline-typecheck.txt` |
| Lint | `npm run lint` | exit 0 (eslint + theme) | `baseline-lint.txt` |
| Unit | `npm test` | exit 0, 340 tests: 339 pass + 1 todo (C9, known tracer limit), 79 s | `baseline-test.txt` |
| Balance bot | `node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america,oceania` | exit 0, 8 m. careful found / ★★★: africa (34 animals, 24 sets) 99/83%; asia (24, 22) 100/82%; north-america (20, 12) 99/87%; south-america (26, 18) 99/82%; oceania (15, 11) 99/83%. Identical to Asia mission's final | `balance-before.txt` |
| Balance, world | `… --places world` | world (114, 80) 98/78%; identical to Asia's final | `balance-before-world.txt` |
| Deals | `… --deals --places …` | 87/87 decks tell all 5 apart, fingerprint `d2c30f36`; world `0265ed9b`. = Asia's final (timing line aside) | `deals-before.txt`, `deals-before-world.txt` |
| Sets | `$M/tools/sets.sh sets <places>` | = Asia's final. All-bird sets: AF 4/24, AS 6/22, NA 3/12, SA 7/18, OC 6/11, world 29/80 | `sets-before.txt`, `sets-before-world.txt` |
| Size bands | `$M/tools/sets.sh bands <place> 115` | split AF 0.743, AS 0.713, NA 0.722 | `sizeband-before-*.txt` |
| Tracer re-run | `$M/tools/retrace.sh <tree> <out>`, `$M/tools/compare.sh <out> [refdir]` | 47 maps (6 test, 36 shipped, superseded 2019 Ground Woodpecker, 4 refused): 41 GeoJSON **byte-equal** to kept ones (`traced_on` aside), their overlays and reports too; same 6 refusals (2 test, 4 birds). 128 same, 1 diff, explained below | `retrace-base/`, `retrace-base-compare.txt` |
| E2E | `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $M/dev.sh npm run e2e:fresh` | exit 0, **1424/1424**, seed 7, 15 m 53 s (Hairy Frog, Cuckoo Roller escaped, Giant Pangolin, Okapi); Anywhere load median 1446 ms (×1), 5002 ms (×4) | `baseline-e2e-full.txt`, artifact `$M/e2e-baseline/` |

- **The one re-trace diff:** Kori refusal report (`coarseScore` 5.606 → 5.608, `coarseSupport`, `inFrame` 53300 → 53298; same refusal, same fit). Kept file was written 2026-12-07 06:27, before the last tracer commit (`9ffed958`, 06:56); today's tracer repeats itself exactly. **After a tracer change compare with `$M/retrace-base/`** (`compare.sh <out> $M/retrace-base`): everything must be `same` but the refused birds route 3 is about.
- **No `PROBLEM` in `main`:** nothing broken found.

State (read-only queries, `$M/tools/state.sql`):
- Dev = live: 114 species (max id 114, next free **115**), 78 `iucn` ids, 36 `range_traced` ids / 36 rows, `clue_match_ranges` 114, `clue_match_places` 5; `range_traced` content md5 equal on both (`e1c0529a…`). None of the three birds has a row in `iucn` or `range_traced`.
- Handoff: no open item, nothing to pick up; H42 closed (last number used: **H42**).
- `birdlife-ranges/` holds only the three 2560 × 1440 screenshots: no closer crop, no range data file yet (route 2 empty). Check the folder again before each bird's range step.
- Screenshots, first look (by eye, for the architect): map area ≈ y 182–1440, x 0–2538; legend panel bottom right, `MINIMISE` top right, zoom and download buttons, attribution. None of these covers a range. Fill is translucent, so labels and borders show through it (Kori: Namibia, Botswana, Kenya, South Africa labels; woodpecker: Myanmar, Thailand, Việt Nam, Malaysia, Indonesia labels) and tints vary with what's under (lakes, borders).
  - Sage Grouse: resident green + extinct pink (the dropped class) share edges; labelled dots for control: Los Angeles, Phoenix, Ottawa, Toronto, New York, Washington, Ciudad de México, La Habana. No label on the fill.
  - Kori: resident green, hatched possibly extant (N Namibia/S Angola, NE Somalia, a sliver in W Tanzania), small pink spots (Somalia, Uganda, KwaZulu-Natal). Hatch lines are the same green as resident: a colour test alone would keep them. Many capital dots for control.
  - Woodpecker: resident green only, no city dots (world view labels countries): control points must be coasts. Thin parts (Himalayan foothill strip, Palawan) are a few px wide. The dateline copy of the Americas is right of x ≈ 1830.
- Refused Red List pages' legends: Sage Grouse `Extant (resident)` + `Possibly Extinct`; Kori `Extant (resident)`, `Possibly Extant (resident)`, `Possibly Extinct`; woodpecker `Extant (resident)`.
- `$M/birds/held-not-carried.json`, `universal-except.json`, `$M/paging-thresholds.txt` copied from Asia's final; the three birds add their own. Still Asia-specific, to repoint when used: `tools/final-verify.sh`, `region-cols.ts`.
- No `gdal` installed; disk 9.2 GB free.

## Architecture

**Verdict: route 1 holds for all three birds.** Measured with throwaway prototypes of the design below (kept in `$M/range-evidence/proto-1` to `proto-3`; dev copy read only, nothing written). Routes 2–4 and the journal caption aren't built ([triggers](#routes-not-built)). Final after the three reviews ([notes](#revision-notes)).

### Evidence

Danby's `*-close.*` screenshots, city dots (coordinates from Wikipedia), one scale + offset. The Kori's points are hand reads from 26× tiles (`$M/range-evidence/hand-read/`), settled before any fit or area. The other two birds' 20 dots hold within 0.5 px (tiles plus a symmetry check).

| | Sage Grouse | Kori Bustard | Great Slaty Woodpecker |
|---|---|---|---|
| File | `…22679503-sage-grouse-close.jpg` | `…22691928-kori-bustard-close.png` | `…22681585-great-slaty-woodpecker-close.jpg` |
| Points | 10 | 11 | 10 |
| `km_per_px` (ground, at the map area's centre) | 1.74 | 4.81 | 3.81 |
| Residual rms / max px | 0.67 / 1.21 | 0.76 / 1.20 | 0.67 / 1.22 |
| Residual max ° (limit 0.5) | 0.023 | 0.044 | 0.040 |
| Worst map corner when any one point is left out | 0.63 px | 0.50 px | 0.29 px |
| x/y scale ratio (information) | 1.0005 | 0.9995 | 1.0002 |
| Fill's box past the points' box | none | 14 px E | 59 px N |
| Natural Earth's coasts to the basemap's, median | 1.4 px | 1.0 px | 1.4 px |
| Area km², parts | 773,826, 11 | 3,525,826, 5 | 2,540,061, 17 |
| Refused Red List map's resident fill, km² | 805,823 | 3,587,943 | 2,584,038 |
| IoU with that fill (information) | 0.953 | 0.976 | 0.948 |
| Realm (both sources) | Nearctic 1.0 | Afrotropics 1.0 | IndoMalay 1.0 (Palearctic 0.000) |
| Globe point, distance inside the Red List fill | −117.57, 42.44, 120 km | 21.67, −25.01, 514 km | 103.42, 14.82, 289 km |
| Nearest UI panel to the fill | 482 px | 553 px | 316 px |

Countries, km² (line 5,000):
- **SG** USA 762,322, CAN 11,504.
- **KB** ZAF 760,884, NAM 733,422, BWA 579,029, KEN 413,765, ETH 366,040, ZWE 257,199, TZA 217,303, AGO 98,854, MOZ 46,982, SOL 26,586, SDS 15,161, **ZMB 7,179** (its list anchor); under: UGA 3,004. No overlap at all: SOM, SWZ.
- **GSW** THA 502,847, IDN 479,496, MMR 475,644, MYS 253,041, VNM 180,445, KHM 179,779 (anchor), LAO 179,768, IND 135,991, CHN 55,933, BGD 43,488, NPL 32,970, **BRN 5,204**; under: PHL 4,329, BTN 1,619. No overlap: SGP. The only country the two sources put on different sides of the line is PHL (Red List 7,984); no effect, as no other animal holds it.

Every one is `Native, Extant (resident)` in its assessment (Somalia = SOM + SOL), so no `uncertain` `notPresent` entry is expected; the real trace's any-overlap list decides. All three overlays looked at: outline follows the fill, no basemap green in. Against the Red List fill, edges aside, only slivers differ, none over 562 km² (the Kori's largest are river strips by Kruger, 3–4 px wide: green on the screenshot too, dropped by the opening).

**What the pixels are:** resident fill is `#33A02C` at α 0.5 over the basemap, drawn *above* labels, borders and dots. So unblending (`U = 2P − S`) gives back a legal basemap colour under fill and an illegal one off it: forests, parks, water and Extinct pink (`#FB9A99`, same α) all fail. Only thin pale roads leave gaps; hatching passes the colour test but is 2–3 px stripes, ~10 px apart.

**Corrections to the Brief and Baseline** (none changes scope):
- Closer crops now exist for all three (added 06:46; Baseline says none). Two are `.jpg`.
- 1.58M and 8.71M km² are the assessments' *extent of occurrence*, not mapped range (0.81M and 3.59M).
- Labels leave no holes; no darker outline on the fill. The 1° world-view margin isn't needed.
- The Sage Grouse refusal isn't an inland-frame limit but a ranking bug (finding 7).
- The Kori record expected Zambia under the line; both sources put it over.

### Findings

1. **A range credit is one hard-coded key** (`src/clueGame/profiles.ts:248,278,345,405,442`; `scripts/content.ts:105,183`; `scripts/trace/traceFile.ts:36`). A DataZone row is refused by the loader ("legend not in the vocabulary"); if loaded, the build says the profile "doesn't credit" it. Nothing compares the credited source with what was traced, because `legend` isn't selected. Fix: the key follows from the row's legend ([The kind](#the-kind)).
2. **The Red List reader can't read a screenshot, and shouldn't learn to.** `classify.ts` refuses without an Esri scale bar; `georef.ts`, `template.ts` and the overlay assume the 2048 px frame. Fix: a separate pure module. These files stay untouched, so the 36 + 6 maps can't move.
3. **The CLI's finishing is tied to that frame** (`scripts/trace-range.ts:114,128,158,176`: whole `TraceResult`, `FRAME.size`; `:34` and the mode switch: `.png` only), and `trace()` mixes the job with output clearing and refusal writing. Fix: widen those helpers, don't copy them (DRY). This is the only shared code touched; the byte-equal re-trace covers it.
4. **Citations are keyed by URL alone, first one wins** (`src/clueGame/pool.ts:86-92`). If a profile cites `birdlife` facts and its range on the same factsheet URL, one credit replaces the other. Fix: the range page gets its own fragment, as the Red List's `#geographic-range` does.
5. **`tests/clueGame/rangeCredit.test.ts:24`** takes "no `iucn_range_traced`" to mean shapefile-mapped, so F7a/F7b would fail on the new birds. Fix: exclude both keys.
6. **Mission helpers know one kind and one folder:** `$M/tools/live-files.sh` (inputs check, H43) skips `birdlife_range` profiles; `$M/tools/retrace.sh:9` takes its shipped list from `traces/*.geojson`. Fix: teach the first; never write DataZone output into `traces/`.
7. **Red List tracer ranks placements wrongly (real bug, not fixed here):** `georef.ts:636` sorts refined basins by mean truncated distance, so a slid fit that pushes hard-to-match coasts off the frame wins. Sage Grouse: winner 0.325 on 2,796 points, ~1.8° off, aspect 1.236; the true fit scores 1.804 on 7,759 points and passes aspect (1.0004), inlierFraction (0.694) and rms (0.72). Route 3 material.
8. **`trace -- load` commits before anything compares kinds** (`scripts/trace-range.ts:263-279`, DELETE + INSERT). A file mixing a DataZone row with a `Probably Extant (resident)` one (other codes, so the primary key doesn't catch it) would replace good rows. Fix: `parseTraceFile` refuses mixed kinds, before the transaction.
9. **The general map credit names one source:** `JournalSheet.tsx:102`, "Range maps: IUCN Red List." Fix: add BirdLife. The website's `src/site/pages/Terms.tsx:23-24` says the same but is outside Scope: for Danby, in the Summary.

**Fine as is:** `range_traced`'s DDL (codes 1/1/1, free-text `legend`; `redlist_url` is generated from ids, so it stays the assessment page), `load` itself, `rangeCredit`, `cluePool.ts`, `questionMatchContent.ts` (special-cases only `iucn_range`), `renderCitation`, the range API, both views, order/family names.

### Target design

**Flow:** screenshot + sidecar → `trace -- screenshot` → `<base>.geojson` / overlay / report → eye check and Red List comparison → `trace -- load` → `range_traced` → profile credits `birdlife_range` → `content -- ranges` / `build`. Nothing after `load` knows a screenshot was involved except the credit.

#### The tool

`npm run trace -- screenshot <png|jpg> --out <dir>`: a mode of `scripts/trace-range.ts`, on one new pure module `scripts/trace/datazone.ts`:

```ts
interface ControlPoint { name: string; lon: number; lat: number; x: number; y: number }
interface ScreenshotSidecar { assessmentId: number; citation: string; points: ControlPoint[] }
parseScreenshotName(file): number                 // SIS id from datazone-<SIS>-<name>.(png|jpg)
parseScreenshotSidecar(json): ScreenshotSidecar   // unknown keys refuse, as parseSidecar
fitPoints(points): { fit: Fit; residuals }        // dx, dy px and dlon, dlat ° per point; refuses a bad fit
residentMask(page: Rgb): Mask                     // layout check, unblend, masks, cleanup
cropFit(fit, x, y): Fit                           // the same fit in a crop's pixels (x0 − x, y0 − y)
```

- **Reuses** `raster.ts`, `vectorize.ts`, `mercator.ts`, `refusal.ts`, `color.ts`, and in the CLI `fetchReference`, `finish`, `writeOverlay`, `load`. Sharp already reads JPEG. Not `classify`, `georef`, `template`, `legend`.
- **One pixel frame:** the full image, origin at its corner (a pixel's centre is +0.5), as `mercator.ts` and `vectorize.ts` use. Sidecar points, `fitPoints`, `residentMask`, the rings and the GeoJSON's `fit` are all in it. Only the overlay crops, to the map area, and it draws with `cropFit(fit, 0, 182)`. No other offset exists.
- **Shared CLI changes:** `finish` takes `{ fit, classes: { legend, rings }[] }`; `featureCollection` takes plain values (property order unchanged); `writeOverlay`/`pathData` take width and height from the image; output clearing + refusal writing become one helper both modes call.
- **Control points: by hand, in the sidecar** `<base>.json` beside the screenshot (agent-state, like Red List sidecars). 10–11 labelled city dots that bracket the range, coordinates from Wikipedia. **Read rule:** each dot is read by eye on a tile of at least 16× (`proto-3/tile.cjs`), centred on the ring's *outer* edge (capital ring ~12 px across, town ring ~8 px); tiles kept in `$M/range-evidence/hand-read/`; no automatic dot-finder (it locked onto inner arcs, 3 px off); the sidecar is final before any area is computed. The report prints every point with dx, dy in px and degrees (a one-sided offset shows) and how far the fill's box runs past the points' box; the same table goes in this plan (public: OSM dots and city coordinates, no BirdLife data). The pixels:
  - SG: Calgary 1009.8,363.9; Winnipeg 1783.6,446.6; Vancouver 595.3,490.9; Sacramento 669.9,1172.2; Las Vegas 959.6,1311.3; Albuquerque 1347.9,1372.9; Denver 1424.3,1103.8; Omaha 1839.0,1012.1; Milwaukee 2205.3,902.8; Regina 1441.3,407.1
  - KB (dx, dy px): Conakry 184.3,315.5 (−0.3, −0.7); Accra 491.1,406.5 (0.7, −0.1); Niamey 542.85,223.9 (0.2, 0.2); Kinshasa 841.0,629.6 (−0.6, −0.8); Lusaka 1135.35,886.7 (0.2, 1.0); Pretoria 1133.35,1135.5 (0.4, −0.4); Maputo 1232.65,1141.5 (0.4, 0.0); Durban 1196.95,1240.9 (−0.8, −0.9); Mogadishu 1520.95,486.4 (−0.3, 0.1); Dar es Salaam 1383.8,687.5 (−0.3, 0.4); Cape Town 912.5,1350.5 (0.5, 0.9)
  - GSW: Karachi 164.9,394.7; New Delhi 457.1,273.9; Kathmandu 689.7,302.8; Chennai 545.2,752.0; Hanoi 1278.2,512.9; Bangkok 1124.7,731.8; Manila 1711.7,706.5; Singapore 1220.2,1093.8; Jakarta 1305.8,1307.9; Kupang 1787.3,1422.0
- **Fit:** least squares for one scale and an offset.
- **Layout (constants, x,y,w,h):** image 2560 × 1440; map area 0,182,2538,1258; panels: legend 1989,981,525,358; MINIMISE 2361,206,153,36; zoom 2478,776,36,72; download/share 2264,1352,250,41; attribution 2232,1411,306,29. Resident swatch: the median of 2010,1179,12,10 (inset 2 px, so JPEG edges and a 1 px shift don't matter) within 12 per channel of (43,134,37); all six screenshots are within 2.
- **Fill test** per pixel, S = (51,160,44): `U = 2P − S` within [−8, 263] on every channel, and G−R ≥ 30, and G−B ≥ 30. Thresholds 20–34 and slack 2–16 move areas < 1 %.
- **Cleanup, in this order:**
  1. Zero everything outside the map area and inside the panels.
  2. On a copy with a **3 px zero pad** all round: close 2 → open 2 (removes hatching; **S18: open 2.5**, the disc dx² + dy² ≤ 5, so diagonal stripes go too). (The design also dropped parts and holes < 12 px; S1 found that can never fire, see Decisions.) `raster.ts`'s `erode` counts outside the array as mask, so without a pad of close radius + 1 a 3–4 px stripe or corner bit at the image edge survives (a 2 px pad keeps even 1 px ones); with it the edge behaves as open map does, and real fill still reaches it. `raster.ts` stays untouched.
  3. Crop the pad and zero the panels again: closing can put up to 3 px into a panel's corner.
  4. Then the edge test: any pixel left on the map area's outermost row or column, or side by side with a panel.

  `open` 1 leaves hatch specks, 3 loses Palawan and the Himalayan strip. On the three close-ups the pad and the second zeroing change nothing.
- **Not clipped to land, not dilated:** Red List traces aren't clipped either, and countries and realms intersect land shapes anyway. A 1 px dilation would win back the ~2–4 % edge loss but adds false countries (Somalia, Singapore).
- **Output** to `/srv/critter-ai/agent-state/data/birds/birdlife-ranges/built/`, **one `.geojson` per id**: `<base>.geojson`, `.report.txt`, `.overlay.jpg` or `.refused.txt`. The overlay is **cropped to the map area** (the browser bar shows Danby's tabs): Natural Earth yellow, trace magenta, control points cyan (they must sit on their dots). `fit` in the GeoJSON carries `s, x0, y0, rms_px, km_per_px` and the point count; `km_per_px` keeps the tracer's meaning, ground km at the map's centre (`georef.ts:577`).
- **Held-out check, once, information only:** the mode on the three wide screenshots (never used to choose a threshold; own sidecars, 8+ points), `--out $M/range-evidence/wide`, never `built/`. Expect areas within a few % of the close-ups and the same countries over the line.
- **Better screenshots:** re-check the folder before each bird's step; switch only if the new one has fewer km per pixel and the same window layout.

#### What refuses

**A bird's screenshot is refused only on the Brief's grounds:** it lands in the wrong countries or continent, `ranges` gives it a realm the refused Red List map's fill doesn't reach, or the overlay is visibly off by more than the margin. And only after the other screenshots, re-read points and closer crops. That, recorded with its evidence, is what sends a bird to route 2.

The tool's own refusals say the *input* can't be used, and what to do next; none sends a bird to route 2:

| The tool refuses | Next |
|---|---|
| A bad file name or sidecar; under 8 points; points spanning under half the map area's width or height | Fix the sidecar; add points |
| A point over 0.5° off (named) | Re-read that dot and its coordinates |
| Another image size, or the Resident swatch not there | Another screenshot; else measure that window's layout, tests first |
| Fill touching a panel or the map edge (the range may go on under it) | A screenshot that shows it clear (all three close-ups do) |
| No fill, or fill past ±180° or ±85° (PostGIS would wrap it silently) | Another screenshot |

**Red List comparison: information, never a gate.** A mission check, not a mode (one use): `$M/tools/`, from the prototypes. It records IoU, area ratio, countries over the line on one side only, and the pieces left after edges. IoU under 0.90 means stop, look at the overlay and explain it. The refused map is placed by its report's fit, except the Sage Grouse's (wrong fit): s 0.00077048, x0 10588.43, y0 5309.13.

#### Which assessment

`docs/CONTENT_SOURCES.md:200` accepts a factsheet copy only if it prints the assessment's id, or its Red List history ends in that assessment. A map screenshot shows neither, and Danby decided to use them, so a DataZone *range* gets its own rule there (text facts keep the old one):

> A DataZone range map (`birdlife_range`; the owner decided to use them, 2026-12-12; the tests here are plan `2026-12-12-cc-birds-listed-ranges`'s) prints no assessment id, no history and no polygon version. It counts when: (1) the screenshot was taken on or after the publication of the assessment in `redList.url`; (2) on or after that day, neither Crossref nor DataCite lists a later assessment of the taxon (Research access); (3) its trace was compared with that assessment's own Red List map, and the differences recorded. The three show that DataZone drew this range while that assessment was the current one, not that the page names it: so credit the factsheet with its access date, never "the range of assessment A…". `range_traced.assessment_id` is the assessment the profile cites. The `cite` is built by rule (`BirdLife International (<screenshot year>) Species factsheet: <Scientific name>`), not read off the page.

**All three pass** (checked 2026-12-12; queries and answers in `$M/range-evidence/provenance.md`): the latest assessments are 277362011 and 246077557 (DOIs registered 2025-11-03) and 241500854 (2023-12-20), the profiles' own; DataCite has none of these taxa (its control query answers); the screenshots are from 2026-12-12. Re-run (2) at each bird's step.

#### The kind

| | Red List map | DataZone |
|---|---|---|
| Profile `sources` key | `iucn_range_traced` | `birdlife_range` |
| `range_traced.legend` | a kept `VOCABULARY` label | `BirdLife DataZone map (resident)`, codes 1/1/1 |
| Page | `<redList.url>#geographic-range` | `https://datazone.birdlife.org/species/factsheet/<common-name>-<genus>-<species>#range-map` |
| `cite` (= the row's `citation`) | the map's citation | `BirdLife International (2026) Species factsheet: <Scientific name>` |

Credit line: "Range traced from the BirdLife DataZone map (BirdLife International (2026) Species factsheet: Ardeotis kori). Accessed 12 Dec 2026."

- **`src/clueGame/profiles.ts`** owns the names: `BIRDLIFE_RANGE_KEY`, `BIRDLIFE_RANGE_LEGEND` (the loader and `datazone.ts` import it), and one `rangeCreditKey(profile)` that replaces the five direct `TRACED_RANGE_KEY` lookups.
  - `checkProfile`: at most one range credit; the DataZone page must match the pattern above and end in the profile's own scientific name (catches a pasted wrong bird).
  - `tracedRangeProblems`: `TracedRangeRow` gains `creditKey: string | null`. New rules: null is a problem (unknown legend), and the profile's credited key must be the row's. The one-credit-per-id rule compares the key too. The Red List URL rule stays: `assessment_id` is the profile's assessment, so a superseded one still fails.
- **`scripts/trace/traceFile.ts`**: `rangeKeyOf(legend)`, the one legend → key rule: BirdLife's legend → `birdlife_range`, a `VOCABULARY` label → `iucn_range_traced`, anything else → null. It lives here because only `scripts/` may know `VOCABULARY` (scripts import `src/clueGame`, as `content.ts` does; `src` never imports scripts). All 36 loaded rows say `Extant (resident)`.
  - `parseTraceFile` refuses a null key, BirdLife's legend with codes other than 1/1/1, and **a file whose features have different keys**.
  - BirdLife's legend is **not added to `VOCABULARY`**: `checkLegend` reads that for Red List sidecars, and L9 (`tracer.test.ts:231`) pins its keys.
  - **`load` over rows of the other kind replaces them**, as it is meant to: one file is one whole id, one kind. The build then refuses until the profile credits the new kind.
- **`scripts/content.ts`**: select `legend`, map it with `rangeKeyOf`; the build gate uses `rangeCreditKey`.
- **`db/content/sources.json`**: id 20, `birdlife_range`, tier 1, "BirdLife DataZone map (traced)", `https://datazone.birdlife.org`, citeAs `Range traced from the BirdLife DataZone map ({cite}). Accessed {accessed}.`
- **`src/clueGame/citations.ts:31`**: key joins `FULL_CITATION_KEYS`. **`db/content/citations.json`**: 3 entries, `accessed` 2026-12-12.
- **`JournalSheet.tsx:102`**: "Range maps: IUCN Red List and BirdLife International." (true today too: the 36 traces carry BirdLife's citation).
- **`notPresent`:** the any-overlap rule for traced ranges (H29: a country the trace overlaps at all but the list doesn't name becomes `uncertain`) covers `birdlife_range` too, in both docs that state it. Decided from each bird's real trace.
- **Comments only:** `pool.ts:136-139`, `JournalSheet.tsx:48`, the CLI's header and usage.
- **Docs:** `CONTENT_SOURCES.md` (tier table, Rules, Birds with the rule above, Citations), `SHAPEFILE_BEST_PRACTICES.md` (a short "From a DataZone screenshot" part; the H29 rule; inputs check and live load cover both folders), `DATABASE_SCHEMA.md` (`range_traced`: legend, what `assessment_id` means here), `DATABASE_ACCESS.md:52`, `CONTENT_LICENSE.md` (items row, Map data), `CONTEXT.md:143`, `AGENTS.md:57-58`, `docs/research/birds-candidates.md` (outcome; finding 7 for a later mission).
- **No schema change, no API change; the UI changes by that one static line.**

**Live before Danby's build:** no live row uses the key, so nothing changes. Loaded rows with no species row are invisible. **Deploy before build is mandatory:** an older app has no `birdlife_range` page in its bundle, so `rangeCredit` gives null and the maps show with no credit at all, against BirdLife's clause 6. H43 checks `version.txt` first.

#### The birds

Ids in finishing order from 115. Start from the mission records, re-check each assessment at DataCite/Crossref first.

| | Sage Grouse | Kori Bustard | Great Slaty Woodpecker |
|---|---|---|---|
| Assessment | A277362011, 2025, VU, decreasing | A246077557, 2025, NT, decreasing | A241500854, 2023, VU, decreasing |
| Habitats (every table row, marginal too; `artificial` skipped by rule), elevation | shrubland 3.4; 900–2,900 m | dry savanna, tropical dry shrubland and grassland, hot desert, and marginal `forest`, `forest:tropical_dry` (1.5); 0–2,490 m | forest 1.6–1.9, savanna 2.2; 0–600 m |
| `size` | only if no stated sex mass crosses 2 kg (precedent: Green Peafowl, left out) | medium (ADW: ♂ 10–19 kg, ♀ ~5.5 kg) | left out unless a tier 1–2 source states a mass |
| Signs to source | face_markings, throat_patch, feeds_on_ground | feeds_on_ground, yellow_legs, feather_crest, loud_calls | often_in_trees; insects, groups of 3–6, clutch 2–4 from the assessment |
| BirdLife facts (same-assessment test) | no (copy shows 2016) | no | yes, but `iucn` first |
| Earlier dealer check | pass with 80–83 | pass with 86–89, without the forest tags: re-run | pass |

- **No new sign, order, family or glossary entry expected;** no witness sentence names these birds. `src/clueGame` changes are the kind only.
- **Older decks:** every above-line country already has two holders, so `ranges` should rewrite only the 3 new profiles; any other diff is stopped on and explained. Watch `feeds_on_ground` (the Malleefowl, 96, fits but doesn't carry it: use `$M/birds/held-not-carried.json`; drop the sign if it makes a false "no") and, on Anywhere, the Kori beside the Great Indian Bustard (110).
- **Dealer check** on the real profiles per continent and `world`, with deals, sets and bands against the Baseline. South America and Oceania must be equal.

### Failure list (written before code)

`tests/trace/datazone.test.ts`, on a synthetic 2560 × 1440 Web Mercator page (land, water, forest, scrub, labels, a road, the legend swatch, polygons of known lon/lat blended at α 0.5, fractional zoom, 25–55° N so a degrees-for-Mercator mix-up shows):
- **S1** placement: points with ±1 px noise don't give the known fit within 1 px at the map's corners, or a traced edge is > 1.5 px off the truth (covers y flipped, the half-pixel origin and the 182 px browser bar); or `cropFit` doesn't put a known lon/lat on its own pixel of the cropped overlay.
- **S2** bare forest, park green or water is kept.
- **S3** Extinct pink is kept, or moves a shared edge by > 1 px.
- **S4** hatched Possibly extant is kept, inside the map or where its stripes run along or into the image's left and bottom edges and corner (1–4 px wide).
- **S5** fill over a label, border, road, forest, scrub or water has a hole or notch.
- **S6** ±8 noise per channel (JPEG) changes the area by > 1 %.
- **S7** a real hole or islet of ≥ 12 px is lost, or a smaller speck survives.
- **S8** something fill-coloured in the browser bar or a panel becomes range, or fill round a panel's corner leaves mask inside the panel.
- **S9** doesn't refuse: wrong size; swatch missing or recoloured; < 8 points; clustered points; one point > 0.5° off (message must name it); no fill; fill past ±180°; real fill reaching the map edge (each side) or side by side with a panel. Or does refuse: a JPEG-noised swatch shifted 1 px; a hatch stripe or speck at the edge with the real fill clear of it.
- **S10** a bad sidecar passes: unknown or missing key, non-finite number, lon/lat out of range, duplicate point name, empty citation or one containing "Accessed"; or a file name without a SIS id.

Kind, in the existing files:
- **K1** (`load.test.ts`) the DataZone legend with other codes than 1/1/1 loads, or with them doesn't; a file mixing it with a Red List legend loads (either order, and with codes that differ); an unknown legend gets a key; a Red List sidecar may use that legend.
- **K2** (`rangeCredit.test.ts`) a DataZone profile's range clues aren't `birdlife_range` at its page, or its credit isn't the exact text above.
- **K3** no `citations.json` entry or no `cite` passes `checkCitations`.
- **K4** `checkProfile` passes another bird's slug, a missing fragment, or both range keys at once.
- **K5** `tracedRangeProblems` misses a key that isn't the legend's (both directions), a row with no known key, or an id with rows of both kinds; a staged id is still ignored.
- **K6** a `birdlife` fact citing the same factsheet changes the range credit (finding 4).

**Re-trace proof:** `$M/tools/retrace.sh` then `compare.sh <out> $M/retrace-base`: all `same`.

**E2E:** before the merge, the standard run on dev (no new animal there yet) proves nothing else moved. After the dev build: seed 7, plus one seed per continent (North America, Africa, Asia) that deals the new bird **as the mystery and finds it**, with the round-end card's sources resolving and the journal screenshot showing its map, its credit and the general line. No new invariant: that line is static text.

### Routes not built

| Route | Comes back when | Start from |
|---|---|---|
| 2, BirdLife data | route 1 refuses a bird in its real run on the Brief's grounds **and** the folder holds range data for it | a builder keeping presence 1, origin 1, seasonal 1 → the same GeoJSON; second legend `BirdLife range polygons` under `birdlife_range` |
| 3, Red List tracer | route 1 refuses a bird with no such file | Kori and woodpecker: borders are R−G 3–7, `isBorder` (`georef.ts:156`) wants ≥ 8, so only coasts are features; calibrate the tint per page. Sage Grouse: rank basins by score *and* support (finding 7). Thresholds frozen, all 47 maps re-traced |
| 4, listed places + caption | routes 1–3 all fail for a bird | the Brief's route 4; revise this section first |

### Rejected alternatives

- **Automatic fit to the basemap's coasts, or an automatic dot-finder:** new feature classes for OSM colours; the dot-finder misread 3 Kori dots by 3 px. Hand-read dots land within 1.3 px.
- **Separate script:** would copy decode, finishing, overlay and refusal handling.
- **Reusing `classify.ts`/`georef.ts`:** puts the 36 shipped traces at risk for nothing gained.
- **Nearest-colour match to the fill:** its colour varies with the basemap under it (147,199,138 on land, 112,184,101 on forest); unblending is exact.
- **Cropping the page before the fit:** every sidecar pixel would need shifting; one translation at the overlay is simpler.
- **The wide screenshots, or averaging both, for a range:** coarser, no new information.
- **Asking for a printed assessment id:** no DataZone map has one, so it would refuse what Danby decided to use.
- **A `method` column, the new legend in `VOCABULARY`, or the legend → key rule in `src/clueGame`:** a schema change; looser Red List sidecars; a second copy of the label list.
- **Fixing finding 7 now:** unused by any bird here; needs its own accuracy run.

### Order and release

`n` = the birds shipped (3 if none is left out). Every count and load list comes from the merge commit's profiles that credit `birdlife_range` (`$M/tools/live-files.sh <merge>`, which fails unless `built/` has exactly one file for each), never from a fixed number.

1. Tests, then `datazone.ts` + the mode, then the re-trace proof, then the held-out check. Then the kind with its tests. Then one bird at a time: folder and currency re-check, sidecar, trace, overlay, comparison, dev load, profile, `ranges`, preview, dealer check.
2. Dev writes only with no CI run in progress and not 03:00–04:00 UTC. Before the merge only `load` writes to dev: no view refresh, no `content -- build` (CI plays dev). Each load precedes that bird's `ranges`.
3. Release order: merge → deploy → live smoke → dev snapshot → `main` built into dev → both refreshes → `content -- check` (expect all 114 + n) → e2e.
4. **H43** (H42's form; live already has the 36). First line: before the build, compare each new factsheet's "Recommended citation" and URL with the `citations.json` entry (a one-line fix if they differ; nothing else waits on it). `version.txt` shows the merge or later. Then load **only the n new files**, from `birdlife-ranges/built/`, each printing `replaced 0 row(s) with 1` and the report's km²; then build, both refreshes, check, a seed per continent. Guard `git diff --stat <merge> HEAD -- db/content src/clueGame scripts/content.ts` must be empty. Inputs check afterwards: 36 + n ids. Remind Danby of BirdLife's clause 7 (a free copy of the product), already his call.
5. The Summary also tells Danby that the website's Terms page names only the IUCN Red List for maps (finding 9).

### Open risks

1. **Zambia (Kori's anchor)** is 2,179 km² over the line. Leaving out any one point keeps it at 7,067–7,292; shifting the trace 1 px any way, 6,311–8,217; 2 px south, 5,614. If the real trace still puts it under, the Brief's rule applies (anchor lost: bird left out).
2. **Brunei (woodpecker)** is 204 km² over the line, so it may flip. Either result is true to the assessment; a flip must only not be read as a regression.
3. **The polygon version stays unproven** ([Which assessment](#which-assessment)), and the site answers this server 429, so factsheet slugs and citations come from the December 2026 records and the rule, not the live page (the screenshots show only `datazone.birdlife.org/species/f…`). H43's first line has Danby check both.
4. **Colour thresholds were chosen on the three images they're used on.** The support is the blend model, the flat sensitivity, the Red List comparison and the held-out check.
5. **Areas run 1.7–4 % under the Red List's fill** (edge anti-aliasing, strips under 5 px). Accepted; only Zambia, Brunei and the Philippines sit near the line.
6. **`#range-map` isn't a real anchor** on DataZone's page; it opens the top. It exists to keep the citation separate.
7. **Layout constants fit one browser window** (all six screenshots so far). Another window size refuses and needs new constants.
8. **Thin traits:** the Sage Grouse and woodpecker may both ship without `size`; whether their decks still split is known only from the real profiles' dealer check.

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

Checked myself: all three close screenshots and overlays opened; 21 of 30 control dots read at 16–20× zoom; fits redone; the Kori's country areas recomputed on the dev copy (read-only, `$M/dev.sh`): plan's numbers reproduce exactly (3,532,733 km², ZMB 6,354). Mask crops (hatch, Himalaya strip, Palawan, Zambia knob), fill pixels, legend swatches, the cited code lines and the three bird records read. Findings 1–7 are real. Route 1 holds; SG and GSW dots are right (6 of 10 each by eye, residuals ≤ 1.2 px).

MUST-FIX:
1. **Three of the Kori's ten "starting pixels" are misread by 3–4 px, and the plan's rule won't catch them.** Ring centres read at zoom: Conakry x ≈ 183.5 (plan 187.2), Maputo y ≈ 1141.4 (plan 1138.4), Mogadishu y ≈ 486.2 (plan 483.1). Cause: `proto-1/dots.ts` tries ring radii 2.5–4.5 px, but capital dots are ~6 px rings, so at r 2.5 it locks onto an inner white arc (8 of the 24 KB dots in `dots.json` have r 2.5 and a ~3 px offset; so the "22-dot fit" shares the bias and isn't an independent check). Their residuals (1.6, 2.0, 2.8 px) sit under the "re-read over 3 px" rule. With the three corrected: rms 1.50 → 0.79 px, max 2.77 → 1.24 px (0.055°); the trace moves ~1 px north; ZMB 6,354 → 7,142 km², total 3,526,129, no country crosses the line or appears. Fix: replace the three; drop the 3 px rule for "every point read by hand at ≥ 16× from the ring's outer edge (capital ring ~13 px, town ring ~7 px), its zoom tile kept in `built/`"; redo the KB evidence row from the hand-read points before any area is looked at. The auto dot-finder is not a hand read (Brief: "place it by hand … record every point").
2. **Kori habitats leave out forest.** `docs/CONTENT_SOURCES.md:29`: marginal classes are included. The record's Appendix has `1.5 Forest – Subtropical/Tropical Dry` (non-breeding, marginal); the plan's row and the list draft omit it (the Southern Ground-hornbill, 87, carries its marginal `forest:tropical_dry`). Fix: add `forest`, `forest:tropical_dry`; re-run the dealer check with them (a "habitat forest" question would otherwise give a false "no").
3. **"Accept at IoU ≥ 0.90" is a new refusal threshold; the Brief loosened them.** Brief: refuse only for wrong countries/continent, a realm the Red List fill doesn't reach, or an overlay off by more than 0.5°; "use them if at all possible". Fix: IoU, area ratio and the country diff are recorded for information; under 0.90 means stop and look at the overlay, not refuse. Refusal grounds are the Brief's three, word for word.

MISSED:
1. **The trace-vs-page rule names only `iucn_range_traced`** (`docs/CONTENT_SOURCES.md:26`, H29: a country the trace overlaps at all but the list doesn't name goes to `notPresent` as `uncertain`). The design's doc list doesn't extend it to `birdlife_range`. Decide `notPresent` from the real trace's any-overlap list, not the prototype's: Eswatini (`possibly-extinct`, 6 holders), Singapore (vagrant) and `SOM` are 0 km² today but sit beside the fill.
2. **The swatch check as worded fails both JPEGs.** Rect 2008–2023 × 1177–1190: KB PNG is flat (43,134,37), but SG ranges (32,68,28)–(68,143,69) and GSW (34,115,25)–(70,141,72); SG's legend rows also sit 1 px lower. Means pass (45,128,41; 46,133,42). Specify the mean (or median) of the rect inset 2 px, and put a JPEG-noised, 1 px-shifted swatch in S9.
3. **`km_per_px` gets a second meaning.** The Red List tracer's is ground km at the frame centre (`scripts/trace/georef.ts:577`, × cos lat); the plan's 2.43 / 4.92 / 3.88 are at the equator (SG ≈ 1.7 at 45° N). Use the existing definition at the map area's centre.

SHOULD-CONSIDER:
1. **Risk 3 (citation):** `BirdLife International (2026) Species factsheet: …` is built by rule (the `birdlife` form, `CONTENT_SOURCES.md:152`, with the screenshot's year), not read off the page; say so in the doc, and give H43 a first line asking Danby to compare the three factsheets' "Recommended citation" lines and URLs before `content -- build` (one-line fix if they differ; nothing waits on it).
2. **Risk 4 (thresholds chosen on their own images):** the three wide screenshots have the same window layout: run the mode on them as a held-out check (areas within a few % of the close-ups, same countries over the line). Information only.
3. **Bracket the range, not the map:** KB's fill runs to y 1341, its points to y 1241. Swap a far-west point (Conakry) for Cape Town; report how far the fill's box extends past the points' box.
4. **`fitPoints` report:** print dx, dy per point in px as well as degrees, so a one-axis offset like item 1's shows.
5. **Other open risks:** 1 (Zambia) fine after item 1, margin 2,142 km², direction set by the dots, not the area; 2 (Brunei), 5 (1.5–4 % under), 6 (`#range-map`), 7 (one window size), 8 (thin traits) accepted as written. No darker outline on the fill (edge pixels checked): the folder README is wrong there, the plan right.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. Geographic overlap cannot establish assessment identity. Require the provenance evidence specified in `docs/CONTENT_SOURCES.md:200` before crediting a DataZone range. A manually supplied assessment ID cannot independently verify it.
2. Reject mixed BirdLife and Red List features before `trace -- load` replaces existing rows. The proposed build-time check runs after the database transaction commits.
3. Remove IoU ≥ 0.90 as a refusal gate. It contradicts the owner's explicit screenshot acceptance rules.

SHOULD-CONSIDER:
1. Reject unknown legends instead of defaulting them to Red List provenance.
2. Apply the existing any-overlap `notPresent` rule explicitly to BirdLife traces.
3. Derive release counts and load lists from shipped profiles, accounting for excluded birds.
4. Preserve the existing ground-distance definition of `km_per_px`.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Unspecified coordinate-frame boundary between `fitPoints` (full screenshot) and cropped `writeOverlay` / `residentMask`** ([plans/2026-12-12-cc-birds-listed-ranges.md:215-216,220-221,226,229](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/plans/2026-12-12-cc-birds-listed-ranges.md#L215-L229); [scripts/trace-range.ts:157-183](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/scripts/trace-range.ts#L157-L183)). Sidecar control points use full 2560×1440 image coordinates (`MAP_AREA` starts at `y = 182`), while `writeOverlay`/`pathData` project `fit` onto the passed image at `(0, 0)` with no crop offset and the plan only widens them to read image `width`/`height` while cropping the overlay to `MAP_AREA`. Passing full-page `fit` with a cropped overlay shifts every drawn layer (Natural Earth, trace, control points) 182 px south; conversely, cropping inside `residentMask` without shifting `fit` shifts traced GeoJSON polygons 182 px north (~440–900 km). Synthetic test `S1` ([plans/2026-12-12-cc-birds-listed-ranges.md:277](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges.md#L277)) does not cover the cropped overlay. Fix: pin one coordinate contract—either keep `fit` and `residentMask` in full-image px (matching sidecar + GeoJSON `fit`) and translate `fit` by `(-MAP_AREA.x, -MAP_AREA.y)` when cropping for `writeOverlay`, or crop to `MAP_AREA` up front and shift sidecar points before `fitPoints` (mirroring `cropFrame` in `trace`).
2. **Reusing `raster.ts:erode` directly on unpadded map edges breaks `open 2` + map-edge refusal** ([scripts/trace/raster.ts:138-159](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/scripts/trace/raster.ts#L138-L159); [plans/2026-12-12-cc-birds-listed-ranges.md:219,226-227](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/plans/2026-12-12-cc-birds-listed-ranges.md#L219-L227)). `raster.ts:erode` treats out-of-image pixels as `1` (mask) for Red List clipped frames, and `MAP_AREA`'s left (`x = 0`) and bottom (`y = 1439`) edges are image borders (all four edges if cropped first). Any 1–2 px green hatched Possibly Extant stripe or JPEG speck touching those borders survives `open 2` and falsely triggers the "fill touching the map edge" refusal. Fix: pad the map-area mask with a 2 px zero border during `close 2 → open 2` inside `datazone.ts` (leaving `raster.ts` untouched for Red List byte-equality), and specify whether UI-panel masking runs before morphology (zeroing panels first, then checking 1-px exterior adjacency on the cleaned mask) so neither legend-swatch green bleeds out nor near-panel fill dilates into masked rects.

SHOULD-CONSIDER:
1. **Add an antimeridian / Mercator-bounds guard in `datazone.ts` and clamp `fetchReference`'s envelope:** Unlike [scripts/trace/georef.ts:646-660](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/scripts/trace/georef.ts#L646-L660), `screenshot` mode has no `±180°` / `±85°` check; a wide/dateline-wrapping screenshot ([plans/2026-12-12-cc-birds-listed-ranges.md:146](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/plans/2026-12-12-cc-birds-listed-ranges.md#L146)) can break `ST_MakeEnvelope` ([scripts/trace-range.ts:68-73](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/scripts/trace-range.ts#L68-L73)) or emit wrapped longitudes from `FINISH_SQL` ([scripts/trace-range.ts:86-91](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/scripts/trace-range.ts#L86-L91)).
2. **Keep `birdlife-ranges/built/` strictly one `.geojson` per `id_no`:** DataZone filenames omit `assessment_id` (unlike [docs/SHAPEFILE_BEST_PRACTICES.md:129](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/docs/SHAPEFILE_BEST_PRACTICES.md#L129)), and wide + close screenshots share the same SIS ID ([plans/2026-12-12-cc-birds-listed-ranges.md:142,161](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/plans/2026-12-12-cc-birds-listed-ranges.md#L142-L161)). Send any held-out wide runs to `$M/range-evidence/`, never `built/`, so `$M/tools/live-files.sh` and H43 stay unambiguous.
3. **Update global map-credit copy in [src/components/clueGame/JournalSheet.tsx:102](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/src/components/clueGame/JournalSheet.tsx#L102) (and queue [src/site/pages/Terms.tsx:23-24](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/src/site/pages/Terms.tsx#L23-L24) outside this mission's Scope):** Both currently say range maps come from "IUCN Red List" only, contradicting the per-card BirdLife credit ([src/components/clueGame/JournalSheet.tsx:72](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/src/components/clueGame/JournalSheet.tsx#L72)) and omitting BirdLife for globe-drawn ranges ([src/components/globe/Globe.tsx:180](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/src/components/globe/Globe.tsx#L180); [CONTENT_LICENSE.md:33](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/CONTENT_LICENSE.md#L33)).
4. **Share `BIRDLIFE_RANGE_LEGEND` from [src/clueGame/profiles.ts](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/src/clueGame/profiles.ts) into [scripts/trace/traceFile.ts](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/scripts/trace/traceFile.ts) and `datazone.ts`:** Single source of truth prevents legend-string drift across tracer, loader, and `tracedRangeProblems` (and note [plans/2026-12-12-cc-birds-listed-ranges.md:255](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/plans/2026-12-12-cc-birds-listed-ranges.md#L255) understates the pre-deploy failure: an older app missing `birdlife_range` in bundled `sources.json`/`citations.json` drops `rangeCredit` to `null` in [src/clueGame/pool.ts:88-91,140-144](file:///srv/critter-ai/worktrees/cc-birds-listed-ranges/src/clueGame/pool.ts#L88-L144), rendering no map credit at all, making deploy-before-build strictly mandatory).

## Revision notes

2026-12-12, `architect`. Evidence: `$M/range-evidence/` (`proto-3/`, `hand-read/`, `provenance.md`). No item sent a bird off route 1.

**Fable, MUST-FIX**
1. Kori dots: fixed. All ten re-read by eye at 26×, Cape Town added; Conakry, Maputo and Mogadishu moved 3 px. Max residual 2.72 → 1.20 px, ZMB 6,354 → 7,179 km², coasts 1.4 → 1.0 px. Points were final before any area; read rule replaces "over 3 px re-read". Tiles go in `$M/range-evidence/hand-read/`, not `built/`, which holds only what loads.
2. Kori forest: fixed, `forest` + `forest:tropical_dry` added to the design; the dealer check with them is still to run, on the real profile. The other two records have no marginal row.
3. IoU ≥ 0.90: fixed. Information only; below it, stop and look. Refusal grounds are the Brief's three; the tool's own refusals only mean "unusable input" and name the next step.

**Fable, MISSED**
1. Any-overlap `notPresent`: fixed, extended to `birdlife_range` in both docs, decided from the real trace.
2. Swatch: fixed, median of the rect inset 2 px (all six screenshots within 2 of the target); noised and shifted swatch in S9.
3. `km_per_px`: fixed, existing meaning kept; table now 1.74 / 4.81 / 3.81.

**Fable, SHOULD-CONSIDER**
1. Citation built by rule: taken, in the doc rule and as H43's first line.
2. Held-out run on the wide screenshots: taken, information only, outside `built/`.
3. Bracket the range: taken, Cape Town added. Conakry kept: without it the points span 41 % of the map's width, under the half the fit asks for.
4. dx, dy per point: taken, plus the fill's box past the points' box.
5. Other risks accepted as written: nothing to do. Zambia's margin is now 2,179 km².

**Astra, MUST-FIX**
1. Provenance: fixed with a range-specific rule (screenshot after publication, no later assessment at Crossref or DataCite, compared with the assessment's own map); run for all three, all pass. Kept, against a literal reading of `CONTENT_SOURCES.md:200`: the screenshots themselves, Danby's decision. What stays unproven is written into the rule, and the credit claims only the factsheet and date.
2. Mixed kinds: fixed, `parseTraceFile` refuses before the transaction (finding 8, K1, K5). `load` over the other kind stays a whole-id replacement.
3. IoU gate: fixed, as Fable 3.

**Astra, SHOULD-CONSIDER**
1. Unknown legends: taken, `rangeKeyOf` gives null and both the loader and the build refuse it.
2. Any-overlap `notPresent`: taken, as Fable MISSED 1.
3. Derived counts: taken, 114 + n and 36 + n from the merge commit's profiles.
4. Ground-distance `km_per_px`: taken, as Fable MISSED 3.

**Gemini, MUST-FIX**
1. Pixel frame: fixed. Everything in full-image px; the overlay alone translates, through `cropFit`; S1 covers it. The new Kori overlay was drawn that way and lines up.
2. Edge morphology: fixed, but with a 3 px pad. The 2 px it asked for keeps even 1 px stripes (`proto-3/edge.txt`). Order pinned: panels zeroed, pad, close/open, crop, panels zeroed again, edge test; S4, S8, S9.

**Gemini, SHOULD-CONSIDER**
1. Bounds guard: half taken. Fill past ±180°/±85° refuses (PostGIS does wrap 200° E to 160° W). Clamping `fetchReference`'s envelope rejected: the column is planar geometry, and an envelope to 260° runs fine on dev.
2. One `.geojson` per id in `built/`: taken; `live-files.sh` enforces it.
3. Journal's map credit: taken (`JournalSheet.tsx:102`). `Terms.tsx` is outside Scope: Summary.
4. Shared `BIRDLIFE_RANGE_LEGEND`: taken. Deploy before build is now mandatory, with the reason.

## Steps

**Order:** the Architecture's "Order and release". Tool, kind, mission tools, then one bird at a time (range step, profile step), then whole-set checks, review, docs, release prep, pre-PR run. Ids follow the order profiles land (115, 116, 117 if none is left out).

**Conventions (every step)**
- **Start:** `git fetch origin --prune`; `git status` (finish or revert an interrupted step); the handoff file. `origin/main` is `67b19c1f` at planning: if it moved, read what its diff does to the files the step touches. Read the Architecture part the step names. Run everything from the worktree root.
- **Names:**
  - `WT=/srv/critter-ai/worktrees/cc-birds-listed-ranges`, `M=/srv/critter-ai/agent-state/missions/cc-birds-listed-ranges`, `RE=$M/range-evidence`
  - `DZ=/srv/critter-ai/agent-state/data/birds/birdlife-ranges` (`screenshots/`, `built/`)
  - `CH=$HOME/.local/bin/chrome-nosandbox`
  - `U=toothless,eggs_on_land,stands_on_hind_legs,walks_upright,wings`; `AUDN=$(seq -s, 79 <highest profile id>)`
  - `SKIP=18,19,32,34,47,112` (round 1 only: initials that don't fit or weren't measured at 320 px, and photo-less animals)
  - `n` = birds shipped, counted from the profiles, never assumed 3.
  - The Architecture's S1–S10 and K1–K6 are **failure modes**, not steps. Here they're written "failure S1".
- **Birds:**

  | | Sage Grouse (SG) | Kori Bustard (KB) | Great Slaty Woodpecker (GSW) |
  |---|---|---|---|
  | sis, assessment | 22679503, 277362011 | 22691928, 246077557 | 22681585, 241500854 |
  | Place, anchor | north-america, USA | africa, ZMB | asia, KHM |
  | Screenshot `<base>` in `$DZ/screenshots/` | `datazone-22679503-sage-grouse-close` (.jpg) | `datazone-22691928-kori-bustard-close` (.png) | `datazone-22681585-great-slaty-woodpecker-close` (.jpg) |
  | Factsheet slug | `sage-grouse-centrocercus-urophasianus` | `kori-bustard-ardeotis-kori` | `great-slaty-woodpecker-mulleripicus-pulverulentus` |
  | Record `<rec>` (`.md`, `-iucn.txt`, `-birdlife.txt`) | `cc-birds-north-america/birds/22679503-sage-grouse` | `cc-birds-africa/birds/22691928-kori-bustard` | `cc-birds-asia/birds/22681585-great-slaty-woodpecker` |

  Records are under `/srv/critter-ai/agent-state/missions/`; drafts (leads only) in `cc-birds-list/birds-draft.json`.
- **Database:** every DB command is `$M/dev.sh <cmd>`, e2e and `trace` included (`.env.local` is LIVE). Live reads: `$M/live-ro.sh` only. **No step writes live.** Never print an env file or a URL.
- **Dev writes:** before the merge only `trace -- load` (and a leave-out's DELETE). Not 03:00–04:00 UTC, and the **CI guard** prints nothing first: `gh run list -R kc0588615/phaser-june --json databaseId,status --jq '.[] | select(.status != "completed")'`. No `content -- build`, no view refresh: CI plays dev.
- **Base checks:** `npm run typecheck > $M/sN-typecheck.txt 2>&1`, `npm run lint > $M/sN-lint.txt 2>&1`; if code or content changed, also `npm test > $M/sN-test.txt 2>&1`. All exit 0: **no step leaves a red test** (a profile, its `citations.json` entries and its `ranges` land in one commit). Heavy jobs one at a time; `df -h /` ≥ 1 GB before E2E, build or re-trace.
- **Tests first:** the Architecture's Failure list is the test list. Write the step's tests, see them fail on their own assertions (stubs, not missing imports) → `$M/sN-tests-red.txt`, then the code. A bug found later: its failure goes under `## Failure modes` first, then the test, then the fix. No test for code already written.
- **Any edit under `scripts/trace*` after S2** repeats S2's re-trace proof in the same step.
- **Never commit** a screenshot, PNG, sidecar, GeoJSON, overlay, page extract or BirdLife/AVONET row. Check `git status --short` before each commit; only Scope's files.
- **Leave-out** (Decision rules' reasons only; a tool refusal isn't one): why + what would unblock it, in the bird file and Decisions; its remaining steps checked off as `left out: <why>`; profile, its `citations.json` entries and its `$M/birds/held-not-carried.json` entry deleted; later birds renumbered down (file name, `id`, clue/fact ids are derived); dev row removed under the dev-write rules (`$M/dev.sh ./scripts/db -1 -c "DELETE FROM range_traced WHERE id_no = <sis>"`); its files moved from `$DZ/built/` to `$RE/left-out/`; `ranges`, then every check already run on the set. Route 1 refused on the Brief's grounds: stop the bird, insert steps from the Architecture's "Routes not built".
- **Close:** check off, one Log line (UTC, what, checks), commit code + plan, push.

**Range step (R), per bird**
1. **Folder:** `ls -l --time-style=full-iso $DZ $DZ/screenshots`; `sha256sum` of the screenshot = `$RE/provenance.md`. A newer screenshot: use it only under "Better screenshots". A range data file changes nothing while route 1 holds (note it).
2. **Currency:** re-run `provenance.md`'s Crossref and DataCite queries for the taxon, answers in `$RE/provenance/`, one line added to `provenance.md`. The table's assessment is still the latest. If not: read the newer one (`docs/CONTENT_SOURCES.md`, Research access); readable, and the screenshot is later than it → the sidecar and profile move to it; unreadable → leave-out.
3. **Trace:** `$M/dev.sh npm run trace -- screenshot $DZ/screenshots/<file> --out $DZ/built > $M/trace-<sis>.txt 2>&1`. The sidecar is S2's, unchanged unless a dot was re-read (record old and new pixel). A refusal: the Architecture's "What refuses" table says what to do.
4. **Look** at `<base>.overlay.jpg`, whole and in crops (`NODE_PATH=$WT/node_modules node $M/tools/crop.cjs <overlay> <out.jpg> <x> <y> <w> <h> [scale]`): crosses on their dots, outline on the fill, hatching and pink out, yellow borders on the basemap's.
5. **Compare:** `rl-compare.ts` (S3) → `$M/rl-compare-<sis>.txt`. Expected: the Architecture's Evidence numbers within 1 %; IoU under 0.90 = stop, look, explain. Never a refusal by itself.
6. **Load** (dev-write rules): `$M/dev.sh npm run trace -- load $DZ/built/<base>.geojson --target phaser_june_dev > $M/load-<sis>.txt 2>&1` → `replaced 0 row(s) with 1`, the report's km².
7. **Countries, realm, globe point** (read only): `$M/dev.sh ./scripts/db -v iucn=<sis> -f $M/tools/overlap.sql > $M/overlap-<sis>.txt` (any overlap: the `notPresent` list) and the same with `overlap-game.sql` → `$M/overlap-game-<sis>.txt` (over the line, expected globe keys). Every overlapping country is `Native, Extant (resident)` in `<rec>.md`, else it goes to `notPresent` as `uncertain`. Anchor over the line; realm = the Architecture's.
8. **Record** `$M/birds/<sis>-<slug>.md`: route and why, screenshot + sha, currency, points with dx, dy (px, °), rms/max, fill box past the points' box, `km_per_px`, area, parts, realm, countries both ways, `notPresent`, globe point vs the Red List fill, where it differs from the Red List map. The points' table also goes under this plan's **Decisions** (city names, pixels, residuals: no BirdLife data).
9. Plan-only commit; base checks (typecheck, lint).

**Profile step (P), per bird**
1. **Sources:** copy `<rec>*` facts into the bird file, then read each page cited (routes: `docs/CONTENT_SOURCES.md`, Research access and Birds; ADW ≥ 8 s apart, BirdLife ≥ 5 s and copies first). Extracts stay in `$M/birds/`. Every trait, clue and fact keeps its quote in the bird file. A trait no source states is left out; `size` only as the Birds table says, never AVONET.
2. **Profile** `db/content/animals/<id>-<slug>.json`, shape as `110-great-indian-bustard.json`: `redList` and `habitats` from the Architecture's bird table checked against `<rec>-iucn.txt`; `sources.birdlife_range` = `https://datazone.birdlife.org/species/factsheet/<slug>#range-map`; no `iucn_range_traced`; its own clues and facts; existing signs only, each matching `SIGNS[tag].meaning`; no class-wide sign (Birds rule).
3. **`db/content/citations.json`**, same commit: one entry per cited page, and the range page: `cite` exactly the sidecar's citation, `accessed` 2026-12-12.
4. **Photo:** the Commons file in `docs/research/birds-candidates.md`, opened and looked at; `photo` by hand if `npm run content -- photos` picks another.
5. **Held signs:** a sign it holds but doesn't carry → `$M/birds/held-not-carried.json` under its sis, with the quote.
6. `npm run content -- preview "<name>" > $M/sN-preview.txt`: no `PROBLEM`, no `cite warn`.
7. `$M/dev.sh npm run content -- ranges > $M/sN-ranges.txt 2>&1`; `git status --short db/content` shows the new profile and `citations.json` only. Any older profile rewritten: stop, find the cause, record it (allowed only with its `notPresent` checked). Realms and countries = the range step's; the country list minus `notPresent` keeps the anchor.
8. `npm test` green; base checks.
9. **Deals:** `$M/tools/ts.sh $M/tools/dealer-check.ts north-america,africa,asia 115 --universal $U --audit $AUDN > $M/sN-dealer.txt`; `$M/tools/sets.sh sets <place> world > $M/sN-sets.txt`. The bird: PASS, gate (false "no" on its own mystery) 0, else drop that sign and list it as held. A FAIL first gets a sourced trait; still failing, it's carried to S12, not left out here.

**Tool**

- [x] S1 · **`scripts/trace/datazone.ts`, tests first** (The tool; failures S1–S10).
  - `tests/trace/datazone.test.ts`, with its synthetic 2560 × 1440 page in the same file or `tests/trace/datazonePage.ts` (reuse `tests/trace/synthetic.ts` helpers where they fit). Test names start `S1 ` … `S10 `.
  - Add only `export const BIRDLIFE_RANGE_LEGEND = 'BirdLife DataZone map (resident)'` to `src/clueGame/profiles.ts`; the rest of the kind is S4.
  - Then the module: `parseScreenshotName`, `parseScreenshotSidecar`, `fitPoints`, `residentMask`, `cropFit`. Pinned algorithm to start from: `$RE/proto-3/mask3.ts` and `fit.ts`. `raster.ts`, `classify.ts`, `georef.ts`, `template.ts`, `legend.ts` untouched.
  - **Done:** `$M/s1-tests-red.txt` shows failures S1–S10 red; then `npm test` green (339 pass + 1 todo + the new ones); `git diff --stat origin/main -- scripts` shows `datazone.ts` only; base checks.
- [x] S2 · **`trace -- screenshot` and the re-trace proof** (Shared CLI changes; finding 3).
  - `scripts/trace-range.ts`: the mode, `baseOf` and the file check for `.png|.jpg`; `finish`, `featureCollection`, `pathData`/`writeOverlay` widened; output clearing + refusal writing in one helper both modes call; usage and header comment. `fetchReference`'s window = the map area through the fit. Nothing copied.
  - **Re-trace proof:** `$M/tools/retrace.sh $WT $M/retrace-s2 > $M/retrace-s2.txt`, `$M/tools/compare.sh $M/retrace-s2 $M/retrace-base > $M/retrace-s2-compare.txt`: last line `TOTAL same=129 diff=0`, and `retrace-s2.txt` = `retrace-base.txt`. Then delete `retrace-s2/`. Any diff: fix the widening; never accept it.
  - **The three close-up sidecars** `$DZ/screenshots/<base>.json`: pixels from the Architecture, lon/lat from `$RE/proto-1/cities.json`, `citation` `BirdLife International (2026) Species factsheet: <Scientific name>`. Open the `$RE/hand-read/` tiles once more before writing them; final before any area.
  - **Smoke:** the mode on the three, `--out $RE/smoke` (not `built/`) → `$M/s2-smoke.txt`: areas and parts = the Architecture's table within 1 % (same algorithm, so expect equal; explain any gap), overlays looked at.
  - **Done:** the above, and the mode on a copy of a screenshot cropped 10 px exits 1 with `<base>.refused.txt` and no `.geojson`; `npm test`; base checks.
- [x] S3 · **Comparison tool and held-out check** (Red List comparison; Held-out check). No repo code.
  - `$M/tools/rl-compare.ts <geojson> <sg|kb|wp>` from `$RE/proto-3/{q3,diff,p3}.ts`, against `$RE/proto-3/rl-<key>.geojson`: areas, ratio, IoU, realms, every overlapping country on each side with the 5,000 km² line marked, countries over it on one side only, pieces > 20 km² after growing 3 px, globe point and its distance inside the Red List fill. Run: `NODE_PATH=$WT/node_modules $M/dev.sh $M/tools/ts.sh $M/tools/rl-compare.ts …` (read-only transactions). On `$RE/smoke/` it must give `q3.txt`, `diff.txt`, `p3.txt`'s numbers → `$M/s3-rl-compare.txt`.
  - **Held-out:** the wide `datazone-<sis>-<name>.png` ×3, own sidecars beside them, 8+ points each read at ≥ 16× with `$RE/proto-3/tile.cjs` (tiles `$RE/hand-read/wide-*.png`). SG and KB: city dots. GSW has none: coast corners, coordinates from `natural_earth.countries`. `--out $RE/wide`, then `rl-compare.ts` → `$M/s3-held-out.md`: area vs close-up, countries over the line. Information only: a refusal after one re-read is recorded as "not run: why"; **no constant or threshold changes because of it**.
  - **Done:** both files; `$DZ/built/` still absent; base checks.

**The kind**

- [x] S4 · **`birdlife_range` from loader to journal, tests first** (The kind; failures K1–K6; findings 1, 4, 5, 8, 9).
  - **Red** → `$M/s4-tests-red.txt`: K1 in `tests/trace/load.test.ts`; K2–K6 in `tests/clueGame/rangeCredit.test.ts` (its line-24 filter excludes both keys; F7f's fixtures gain `creditKey`). Fixtures only: no profile credits the key yet.
  - **Code:** `src/clueGame/profiles.ts` (`BIRDLIFE_RANGE_KEY`, `rangeCreditKey`, `checkProfile`, `TracedRangeRow.creditKey`, `tracedRangeProblems`), `scripts/trace/traceFile.ts` (`rangeKeyOf`, `parseTraceFile`), `scripts/content.ts` (`assertTracedRangesTrue` selects `legend`; build gate), `db/content/sources.json` id 20, `src/clueGame/citations.ts` (`FULL_CITATION_KEYS`), `JournalSheet.tsx:102`, comments in `pool.ts`, `JournalSheet.tsx`. **No `citations.json` entry here**: each lands with its bird. A source row with no page is checked by nothing.
  - **Dev, read only:** `$M/dev.sh npm run content -- ranges` leaves `git status --short db/content` at `sources.json` only: the 36 shipped birds still pass the new rules.
  - **E2E** (src changed): `CHROME_PATH=$CH $M/dev.sh npm run e2e:fresh > $M/s4-e2e.txt 2>&1` → `1424/1424`, seed 7, the Baseline's four mysteries; copy the run to `$M/e2e-s4/`, keep `e2e-baseline/report.json` as `$M/e2e-baseline-report.json` and delete `e2e-baseline/`.
  - **Done:** the above; `npm test`; preview with no `PROBLEM`; `trace*` touched, so the re-trace proof again (`$M/retrace-s4-compare.txt`); base checks.
- [x] S5 · **Mission tools repointed, journal helper** (finding 6; `## Failure modes` FV, DC, LF, JS). No repo code.
  - `dealer-check.ts`: the first argument may be a comma list; a bird must be on at least one of them.
  - `live-files.sh`: also `birdlife_range` profiles → exactly one `datazone-<iucnId>-*.geojson` in `$DZ/built/` (`DZB=<dir>` overrides), else fail naming it; `--new` before the commit lists those only.
  - `final-verify.sh`: usage `s16 | final | rel`; `SKIP` above; `dealer` → `north-america,africa,asia 115`; `seed7-pred` → `africa 115 40 7 --amphibia`; `seeds-as` and `bands` → one run per place (`seeds-<place>-$P.txt`, `sizeband-<place>-$P.txt`; `seeds.ts <place> 115 2000 --skip-round1 $SKIP`, `sets.sh bands <place> 115`); new jobs: `ranges` (then `git status --short db/content` into the status file), `retrace` + `compare` against `$M/retrace-base` (`retrace-compare-$P.txt`, outputs in `/tmp/ccblr-retrace`, deleted), `datazone` (every `$DZ/built/*.geojson`'s screenshot re-traced to `/tmp/ccblr-dz`, `compare.sh /tmp/ccblr-dz $DZ/built` → `datazone-compare-$P.txt`).
  - **`$M/tools/journal-shot.mjs [--base <url>] <out dir> <common name>…`**, on `scripts/cdp.mjs` (`startBrowser`, `openPage`). Why: the standard run's `05-journal.png` isn't scrolled and the journal lists by id, so a new bird's card and the general line are never in it. Without `--base` it starts `node_modules/.bin/next dev` on a free port with `NEXT_DIST_DIR=.next-e2e`, as `scripts/e2e-fresh.mjs` does, and stops it. It seeds `localStorage` `clue-match:journal:v1` for the named animals (scientific names from `/api/clue-game/pool/`), opens `/explore/` → Menu → "Field journal" at 390 × 844, and per animal scrolls its card into view, waits for its map, prints its credit line, and shoots; then the list's last line. Exit 1 if a card, map, credit or line is missing.
  - Proof on an existing bird: `CHROME_PATH=$CH $M/dev.sh node $M/tools/journal-shot.mjs $M/journal-s5 "Great Hornbill" > $M/s5-journal.txt` prints its Red List credit and `Range maps: IUCN Red List and BirdLife International.`; both shots looked at.
  - `region-cols.ts` takes its place as an argument: no change. `snapshot.sh`, `restore.sh`, `refresh.sql`, `dev-*.sql`: already on this mission's paths (read in S15).
  - **Done:** every FV/DC/LF/JS check in `$M/s5-tools-checks.txt`; `git status` clean but the plan; base checks.

**Birds**

- [x] S6 · **Sage Grouse: range** (R). Expected 773,826 km², 11 parts; USA 762,322, CAN 11,504; Nearctic; no `notPresent`.
- [x] S7 · **Sage Grouse: profile** (P), next free id (115).
  - Sources that carried facts in the records: assessment, ADW, All About Birds (Wayback), Wikipedia. BirdLife copies show 2016: no `birdlife` fact.
  - `size`: the Architecture's rule (left out if a stated sex mass crosses 2 kg). Signs to source: `face_markings`, `throat_patch`, `feeds_on_ground`, maybe `territorial`.
  - `feeds_on_ground` is held, not carried, by the Malleefowl (96): if it lands on this bird's own mystery, drop it.
  - First `birdlife_range` profile: also run `live-files.sh --new HEAD` after the commit (LF2–LF4) and append to `$M/s5-tools-checks.txt`.
- [x] S8 · **Kori Bustard: range** (R). Expected 3,525,826 km², 5 parts; 12 countries over the line, `ZMB` 7,179; UGA 3,004 under; Afrotropics; nothing on SOM or SWZ.
  - **ZMB under 5,000:** re-read the dots and run the folder check once; still under → the Brief's rule (anchor lost), left out. A stop for the owner isn't allowed here: record and go on.
  - SWZ overlapping at all: `possibly-extinct`, not `uncertain` (its own row).
- [x] S9 · **Kori Bustard: profile** (P).
  - ADW has a full account; the assessment has range and ecology prose. No `birdlife` fact (copies show 2016).
  - Habitats include the marginal `forest`, `forest:tropical_dry`; `artificial` skipped. The earlier dealer pass was without them: this run decides.
  - Signs to source: `feeds_on_ground`, `yellow_legs`, `feather_crest`, `loud_calls`. Anywhere: see what parts it from the Great Indian Bustard (110).
  - Africa is the default e2e and CI place: `$M/tools/sets.sh replay africa 7` and `seeds.ts africa 115 40 7 --amphibia` → `$M/s9-seed7.txt`. If seed 7's deal changes (Baseline `7 90 55 29`), record the new one under Decisions; it's what CI plays once dev is built.
- [x] S10 · **Great Slaty Woodpecker: range** (R). Expected 2,540,061 km², 17 parts; 12 countries over the line, `KHM` 179,779, `BRN` 5,204 (either side is fine: record it); PHL, BTN under; IndoMalay, no Palearctic; nothing on SGP.
- [x] S11 · **Great Slaty Woodpecker: profile** (P).
  - The assessment has the prose (clutch, groups, diet); BirdLife copies pass the same-assessment test, but `iucn` first. ADW has no account; Baker 1927 vol. IV p. 86 is a lead.
  - A `birdlife` fact, if any, cites its own page (`…/text`), not the range's.
  - `size` left out unless a tier 1–2 source states a mass. Too few traits to deal a round on Asia after P9: try one more sourced trait, then carry to S12.

**Whole set**

- [x] S12 · **Final profiles, whole-set checks** (Older decks; Dealer check).
  - One at a time: dealer check with all three places → `$M/dealer-check.txt`; the bot, `--deals`, `sets.sh sets/check`, `bands` per place, seed 7 replay and prediction, `seeds.ts` per place → `$M/{balance,deals,sets,…}-after*.txt` (the command lines are `final-verify.sh`'s); `$M/dev.sh ./scripts/db -v iucn=<sis,…> -f $M/tools/overlap-game.sql > $M/globe-expect.txt`.
  - `git diff origin/main -- db/content > $M/ranges-diff.patch` (the `ranges` artifact).
  - `$M/decks-dealt.md` (form: `cc-birds-asia/decks-dealt.md`; rows from `deck-rows.ts`): per bird its set and deck on its place and on Anywhere, look-alikes (Kori with 110; Sage Grouse with the Galliformes) and what parts them, all-bird sets per place before → after.
  - **Must show:** Verification's Bot, Deals, Sets, Dealer, Seeds rows.
  - **Handling:** a FAIL or an older animal in no set → a sourced profile fix, re-run; else leave out the last finished bird in the failing set, re-run. South America or Oceania changed with no bird there → a bug: find it. A bird mystery in round 1, 3 or 4 must exist among each place's tiers (round 2 is always lost); list 4 candidate seeds per place in `$M/seeds-picked.md`.
  - **Done:** the above; `npm test`; preview; base checks.
- [x] S13 · **Content review** (Definition of done, Reviews).
  - An `architecture-reviewer` subagent, read only, writes `$M/content-review.md`: per bird ≥ 2 traits against the extracts and ≥ 1 on the live or archive page; every sign against its meaning; `citations.json` entries; `notPresent` against the assessment; ≥ 4 control points per bird on the tiles; the three overlays; `rl-compare-*.txt`; the tracer diff against `retrace-s4-compare.txt`; every dealt note and AUDIT pair touching a new bird.
  - Fix every real mismatch here (or split into steps before S14). A content fix re-runs P6–P9 for that bird and S12's runs.
  - **Done:** each item fixed or rejected with a reason; base checks; `npm test`.
- [x] S14 · **Docs** (The kind, Docs). Scope's docs only, short.
  - `docs/CONTENT_SOURCES.md`: tier table (`birdlife_range`), the countries rule (H29 covers it), the DataZone-range rule word for word beside the same-assessment rule, Citations, Birds (what the three taught: routes, sexed mass, held signs).
  - `docs/SHAPEFILE_BEST_PRACTICES.md`: "From a DataZone screenshot" under the bird ranges section (window layout, read rule, refusals and next steps, one file per id in `built/`, km per px of the three, held-out result); H29 rule; the inputs check and live load cover both folders.
  - `docs/DATABASE_SCHEMA.md` (`range_traced`: both legends, `assessment_id`'s meaning, the line refs that moved), `docs/DATABASE_ACCESS.md:52`, `CONTENT_LICENSE.md` (items row, Map data), `CONTEXT.md` "Traced range", `AGENTS.md` (Content line: the new mode; Birds line: ids 115–<114+n> and their places), `docs/research/birds-candidates.md` (outcome per bird; `## Next`: 36 + n of 40, Indian Peafowl left; finding 7 and the paler borders for a later mission).
  - **Done:** `git diff --stat` docs only; every path, line ref and number in them re-checked; base checks.
- [x] S15 · **Release prep** (Order and release, 4).
  - `live-files.sh HEAD > $M/s15-live-files.txt` (36 + n lines), `live-files.sh --new HEAD` (n lines).
  - **`$M/h43-draft.md`** in H42's form (`/srv/critter-ai/handoff/critter-connect.md`, H42; H43 is the next free number, re-check), with placeholders for merge, check line, seeds, globe. In order: **first line** the factsheet check (each "Recommended citation" and URL vs `citations.json`; a one-line fix if they differ); `version.txt` shows the merge or later (**deploy before build**, with the reason); fresh dump; checkout, `npm ci`, the empty `git diff --stat <merge> HEAD -- db/content src/clueGame scripts/content.ts`; load only the n new files from `critter-vps:$DZ/built/` (spelled out) through `/tmp`, each `replaced 0 row(s) with 1` and its km²; `npm run content -- build`; both refreshes in one `-1` with `SET LOCAL statement_timeout = 0`; `content -- check` with the exact line; a seed per place; stop at the first refusal. "After your reply (agents)": inputs check live vs dev for the 36 + n ids, read-only counts, close. Also: BirdLife clause 7 (a free copy), `Terms.tsx` names only the Red List.
  - **`$M/pr-body.md`** (form: `cc-birds-asia/pr-body.md`): what changed, per bird route/range/countries/left-out traits, the proof the 36 didn't move, false-"no" counts, seed 7's deal, what isn't live yet, the PR attribution line.
  - **Read, don't run:** `snapshot.sh`, `restore.sh`, `dev-snapshot.sql`, `dev-restore.sql`, `dev-content-hash.sql`, `refresh.sql`.
  - **Done:** `bash -n` on every `.sh` in `$M` and `$M/tools`; `$M/snapshot` and `$M/release-state.txt` don't exist; dev still holds `main`'s content (`$M/dev.sh ./scripts/db -f $M/tools/state.sql > $M/s15-state.txt`: 114 species, 36 + n traced); base checks.
- [x] S16 · **Pre-PR run:** `$M/tools/final-verify.sh s16`. Every must-show below holds; `e2e-s16/` written, `e2e-s4/` deleted. A failure is fixed in its own inserted step (S16a…), then this one re-runs.

**From Astra's code review** (both MUST-FIX reproduced; evidence under Decisions)

- [x] S17 · **Kori Bustard clue: female mass** (MUST-FIX 2). `db/content/animals/116-kori-bustard.json`, the "heaviest birds that can fly" clue: drop ", and a female about half as much". ADW (tier 2, females 5.5 to 5.7 kg) wins over Smithsonian's "roughly half"; the `size` note already gives ADW's figure. Bird file's "heaviest" row and any copy in `$M` drafts to match.
  - **Done:** preview no `PROBLEM`, no `cite warn`; `npm test`, typecheck, lint exit 0.
- [x] S18 · **Diagonal hatching, tests first** (MUST-FIX 1; failure S4b under `## Failure modes`).
  - Test: stripes 2, 3, 3.5 and 4 px wide **measured across the stripe**, at 0, 15, 30, 45, 60, 90 and 135°, 10 px apart, inside the map and on its left and bottom edges → nothing kept, resident box intact. Red first → `$M/s18-tests-red.txt`.
  - Fix: open with the disc dx² + dy² ≤ 5 (closing stays at 2). `raster.ts`'s `discOffsets` must then take a non-integer radius (loop to its floor; same result for whole ones). No other constant moves. S5–S9 stay green unchanged; if one can't, stop and re-think rather than loosen it.
  - Proof: 47 maps `TOTAL same=129 diff=0`. The three close-ups traced to `$RE/s18/`, not `built/`; overlays looked at; `rl-compare.sh` on each. Prototype's pixel change: SG −0.06 %, KB −0.03 %, GSW −0.23 %, parts the same.
  - **Done:** `npm test`, typecheck, lint exit 0.
- [x] S19 · **The three ranges re-made with S18's tool** (after S18).
  - `$DZ/built/` files to `$RE/pre-s18/`, S18's in their place; load each on dev (dev-write rules): `replaced 1 row(s) with 1`. Then the range step's 7 per bird, and `content -- ranges`.
  - **Watch:** BRN is only 217 km² over the line (GSW), ZMB 2,184 (KB, its anchor). Either side is fine for BRN (the Architecture says so): let `ranges` write it. ZMB under = leave-out rule.
  - Numbers that moved: `docs/SHAPEFILE_BEST_PRACTICES.md` (From a DataZone screenshot), `docs/research/birds-candidates.md` (the outcome table and "Near the line"), the bird files, `$M/h43-draft.md`, `$M/pr-body.md`. The docs' hatching sentence says what width is removed.
  - If a profile's countries changed: S12's runs again (`$M/tools/s12.sh`).
  - **Done:** `datazone` job's check `same=9 diff=0` against the new `built/`; preview clean; `npm test`, typecheck, lint exit 0.

**After S16** (the runner's units, not steps): Astra code review (accepted MUST-FIX are S17–S19; the Final unit's run covers them, see Decisions) → the Final unit (`final-verify.sh final`, Summary, `status: done`) → Release, below. No Gemini code review.

**Planner's calls and risks**
- Range and profile are separate steps: either can fail alone, and only the first writes dev.
- The birds' own E2E can't run before the merge: dev must keep `main`'s content while CI plays it. Offline proof until then: tests, preview, dealer, deals, sets.
- Biggest risks: Zambia's margin (S8), thin traits (S7, S11), seed 7's deal once the Kori is in Africa (S9).

## Verification

**E2E first.** One command, same seed = same run: `cd $WT && CHROME_PATH=$HOME/.local/bin/chrome-nosandbox [E2E_PLACE=continent:<place>] [E2E_SEED=<s>] $M/dev.sh npm run e2e:fresh`; each run leaves `e2e-artifacts/<run>/report.json` and screenshots.

| | When | Scenario | Must show | Kept in `$M` |
|---|---|---|---|---|
| E1 | S4, S16 | seed 7 on dev (`main`'s content, branch code) | exit 0, `1424/1424`, Hairy Frog, Cuckoo Roller (escaped), Giant Pangolin, Okapi | `e2e-s4/`, then `e2e-s16/` |
| E2 | Final unit | as E1; plus `npm run e2e:site` | as E1; site exit 0 | **`e2e-final/`: the named artifact**; `final-e2e-site-report.json` |
| E3 | after the merge | seed 7 on the new dev build | exit 0, every check; mysteries = the prediction | `e2e-postmerge/seed7/` |
| E4 | after the merge | per shipped bird, a seed on its place | the bird is a mystery **and found**, its round-end card's sources resolve | `e2e-postmerge/<place>-seed<s>/` |
| J1 | S5 | `journal-shot.mjs`, Great Hornbill | Red List credit, new general line | `journal-s5/` |
| J2 | after the merge | `journal-shot.mjs`, each shipped bird | its map, its exact DataZone credit, the general line | `journal-postmerge/` |

**The block:** `$M/tools/final-verify.sh <P>`, `P` = `s16`, `final`, `rel`; one job at a time, exit codes in `$M/$P-status.txt`, outputs `$M/$P-*.txt` or `$M/*-$P.txt`. Must show, by Definition of done line:

| Line | Command in the block | Must show |
|---|---|---|
| Typecheck, lint, unit | `npm run typecheck`, `npm run lint`, `npm test` | exit 0; 339 pass + 1 todo + the new tests, 0 fail |
| Game E2E | `npm run e2e:fresh` through `dev.sh` | E1 |
| Website | `npm run site:build`, `npm run e2e:site` | exit 0, 114 + n animals |
| Build | `npm run build` with a dummy `DATABASE_URL` | exit 0 |
| Preview | `npm run content -- preview` | 0 lines of `PROBLEM` or `cite warn`, all 114 + n |
| `ranges` idempotent | `$M/dev.sh npm run content -- ranges` | exit 0 (credits true to dev's rows); `git status --short db/content` empty |
| Older animals | `git diff --stat origin/main -- db/content/animals` | n new files; any older one has its reason in Decisions |
| Bot | `node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america,oceania`, and `--places world` | south-america and oceania rows equal `balance-before.txt`; others 34/24/20 → +1 per shipped bird, world 114 + n; careful found and ★★★ recorded beside the Baseline's |
| Deals | the same with `--deals` | every deck tells all 5 apart (`k of k`), new fingerprints recorded |
| Sets | `sets.sh sets …`, `sets.sh check` ×2 | `RESULT PASS` twice: every older animal still in a set; all-bird sets before → after |
| Dealer | `dealer-check.ts north-america,africa,asia 115 --universal $U --audit $AUDN` | `birds: n PASS of n`, anchors present, gate (mystery ≥ 115) 0; listed and universal entries with shares (ship under H34 = a) |
| Seeds, bands | `replay africa 7`, `seeds.ts …`, `bands …` | the values S12 recorded; ≥ 1 seed per place with the bird in round 1, 3 or 4 |
| Tracer unmoved | `retrace.sh`, `compare.sh … $M/retrace-base` | `TOTAL same=129 diff=0` |
| Loaded = final code | `datazone` job | `same=<3n> diff=0`: today's code gives `built/`'s files |
| Scope | `git diff --stat origin/main` | only Scope's files and this plan; no image, GeoJSON or sidecar: `git diff --name-only origin/main \| grep -Ei '\.(png\|jpe?g\|geojson)$'` prints nothing |

The block doesn't cover: each bird's range proof (`trace-`, `rl-compare-`, `overlap-`, `load-<sis>.txt`, the overlay, `birds/<sis>-*.md`), the held-out check (`s3-held-out.md`), the review (`content-review.md`). The Summary points to them and lists what the Definition of done asks, plus `Terms.tsx` and the website's live counts (114 + n while live plays 114).

**Only after the merge** (the runner's Release unit; may span sessions). `D` = the deployed commit. Each finished sub-step gets a line `<UTC> <sub-step> <detail>` in `$M/release-state.txt`; a resumed session starts at the first one missing. CI guard and the 03:00 rule before every dev write.

0. **Preconditions:** code review recorded, its steps checked; `final-status.txt` all exit 0; handoff read; `$M/live-ro.sh ./scripts/db -f $M/tools/state.sql > $M/rel-live-state.txt`: 114 species, 36 traced.
1. **Merge and deploy:** rebase on `origin/main`; if another mission took id 115 or touched the same files, renumber and re-run S12 first. `final-verify.sh rel`; push; `gh pr create --base main --body-file $M/pr-body.md`; CI as `~/.claude/CLAUDE.md` says (`check` must pass, `e2e` is advice); `gh pr merge <n> --merge`; `deploy critter-connect > $M/postmerge-deploy.txt 2>&1`.
   - **Smoke** → `$M/postmerge-smoke.txt`: `version.txt` = `D`, the merge is its ancestor; `https://critterconnect.org/`, `https://play.critterconnect.org/`, `/explore/`, `/api/places/`, `/api/clue-game/pool/` 200; the site says 114 + n real animals, 36 + n birds; the live pool still has 114; `journal-shot.mjs --base https://play.critterconnect.org $M/journal-live "Great Hornbill"` shows the credit and the new line (live reads only).
   - Failed deploy or smoke: revert as `~/.claude/CLAUDE.md` says.
2. **Dev build from `D`:**
   1. The merge push's CI run has ended, whatever its result.
   2. `$M/tools/snapshot.sh <merge> > $M/postmerge-snapshot.txt 2>&1` → `snapshot ok … (species 114)`. `$M/snapshot/` already there = this release's: go on.
   3. Dry run: `$M/tools/restore.sh > $M/postmerge-restore-dryrun.txt 2>&1` → `restore verified`.
   4. `git diff --quiet $D HEAD -- db src scripts` → build in place. Otherwise `git worktree add --detach /tmp/ccblr-D $D`, link `node_modules`, never an `.env.local` there, `export CC_WT=/tmp/ccblr-D`, every DB command through `$M/dev.sh`; removed at the end.
   5. Load the n files `live-files.sh --new $D` lists: `replaced 1 row(s) with 1` (staged before) → `$M/postmerge-loads.txt`. Then `$M/dev.sh npm run content -- build > $M/postmerge-build.txt 2>&1 && $M/dev.sh ./scripts/db -1 -f $M/tools/refresh.sql > $M/postmerge-refresh.txt 2>&1`.
   6. `$M/dev.sh npm run content -- check > $M/postmerge-check.txt 2>&1` → `Pool: <114 + n> playable of <114 + n> species, …`, `0 errors, 0 warnings.`
   7. Globe: `gk1-view-keys.sql` with the shipped sis = `globe-expect.txt`'s keys → `$M/postmerge-globe.txt`; `clue_match_ranges` lon/lat per bird vs the Red List fill (Architecture's points ± 0.1°) → `$M/postmerge-globe-points.txt`; the dealer check on `D` = `dealer-check-final.txt`.
   8. **E3.** One re-run only for board timing. A paging check missed only because the Kori changed seed 7's deal (S9's prediction said so) is a coverage gap: record, carry on.
   9. **E4**, per shipped bird: seeds from `seeds-<place>-final.txt`, tier b then a, the bird (`*`) in round 3, 4 or 1. The first run where it's found and every other failure is a known coverage miss counts. Skip a seed only on the signatures in `cc-birds-asia`'s plan, Release 2.9 (`git show origin/agent/cc-birds-asia:plans/2026-12-08-cc-birds-asia.md`). At most 4 runs per place; none counts → keep the build, record "not run: seeds tried, why".
   10. **J2**, then the shots looked at.
3. **Rollback.** A real failure in 2.5–2.10 that the commit before the birds passes: CI guard, `$M/tools/restore.sh > $M/postmerge-restore.txt 2>&1` → `restore verified` (114 species; the n staged `range_traced` rows stay: no species, so invisible), a handoff item with the output, no H43, `Result: failed: <what>`, `MISSION_BLOCKED`. A test-script gap or pre-existing bug: record, skip that seed, carry on. Live needs no rollback: nothing there uses the key until Danby builds.
4. **H43:** fill `h43-draft.md` (merge, `D`, check line, seed per place and what it deals, globe, km²), re-check the number, file it. `Blocks: the n birds in the live game (live keeps 114 animals until this runs; nothing is broken meanwhile)`.
5. Record under `## Release` (merge, deploy's last line, smoke, snapshot, check line, globe, seeds), `Result: done`, a line in the PR and the Summary.

**Disk:** screenshots only in the latest intermediate E2E folder and `e2e-final/`; `e2e-postmerge/` is the release's one folder: per run `report.json` and the PNGs of the new bird's rounds, the rest deleted. `rel`: `report.json` only. After copying, delete `e2e-artifacts/<run>/`; `.next/` after each build.

## Failure modes

The repo code's list is the Architecture's (failures S1–S10, K1–K6). This adds only the mission tools of steps S3 and S5, written before they are: what could go wrong → the recorded check.

- **RC1 · `rl-compare` measures something else than the design did** → on `$RE/smoke/` it reproduces `q3.txt`, `diff.txt`, `p3.txt` (within 1 %).
- **RC2 · it compares a bird with another's Red List fill** → the file's `id_no` must match the key, else exit 1; tried once with a wrong key.
- **DC1 · the comma list loosens the dealer check** → `asia 109 --universal $U --audit $(seq -s, 79 114)` gives the same output before and after the edit, and `cc-birds-asia/dealer-check-final.txt`'s bar the two file paths (true today). `africa 109` still FAILs the six Asia birds.
- **LF1 · the 36 change or move** → `live-files.sh HEAD` = `cc-birds-asia/s19-live-files.txt` (true today).
- **LF2–LF4 · a credited bird's file missing, doubled, or superseded passes** → after S7's commit: an empty `DZB` exits 1 naming the sis; a temp folder with two `datazone-22679503-*.geojson` exits 1; `--new` prints exactly one line.
- **FV1 · `final-verify.sh` still judges Asia or an old id** → `grep -nE 'asia 109|africa 109|seeds-as-|bands asia 109' $M/tools/final-verify.sh` prints nothing; `bash -n` passes.
- **FV2 · a new job fails without showing** → every job goes through `r`, so `$P-status.txt` has its exit code; the `compare` lines are read for `diff=0`, since `compare.sh` exits 0 on a diff.
- **JS1 · a missing card or credit still exits 0** → run once with a name that isn't in the pool: exit 1.
- **JS2 · the server or Chrome outlives the run** → after it, `pgrep -f 'next dev'` shows nothing it started.
- **JS3 · it touches live data** → it only GETs; the journal is the throwaway Chrome profile's `localStorage`.

- **S4b (added after the code review, before its fix) · diagonal hatching is kept:** stripes 3–4 px wide, measured across the stripe, at 45° (also 3.5–4 px at 30° and 60°, 4 px at 15°). S4's test measured width along a row, where 4 px at 45° is only 2.8 px across. → S18's test.

## Code review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. `scripts/trace/datazone.ts:260` — Diagonal hatching can become resident range. Reproduced 3,402 false resident pixels in a 100×100 synthetic patch with 3 px diagonal stripes. `tests/trace/datazone.test.ts:199–200` measures stripe width horizontally, missing this case.
2. `db/content/animals/116-kori-bustard.json:104` — Female mass implied as roughly 9.5 kg contradicts the higher-tier ADW estimate of 5.5 kg at line 44. Remove the misleading comparison.

SHOULD-CONSIDER:
1. `scripts/trace/datazone.ts:160` — Reject nonpositive scales. Reversed control points produced a valid-looking negative scale.
2. `scripts/trace/datazone.ts:74–89` — Require eight distinct control locations within the visible map.
3. `tests/trace/datazone.test.ts:254` — Cover 4×4 holes and islets. Both disappear despite the plan’s 12-pixel preservation requirement.
4. `scripts/trace-range.ts:51` — Convert malformed sidecar JSON into `TraceRefusal` so the refusal report survives.

All 39 targeted tests passed. Reviewed `agent/cc-birds-listed-ranges` at `068f3a78` against local `67b19c1f`. Fetch blocked by read-only filesystem. Remote freshness unverified.


## Release

`M=/srv/critter-ai/agent-state/missions/cc-birds-listed-ranges`; every sub-step's line: `$M/release-state.txt`.

- **Before the merge:** no rebase needed (base = `origin/main` 67b19c1f). `final-verify.sh rel`: every job exit 0; bot, sets, dealer, seeds = the final run (deals differ in a timing line). Game E2E 1424/1424, site 444/444.
- **Merge and deploy:** PR #102 (https://github.com/kc0588615/phaser-june/pull/102), CI run 48993855085: `check` pass, `e2e` pass. Merge commit `bb3e4e3532a88a35ff0ceb993d4c7b5f77d61c08`; its push CI 48995351225 success. Deploy's last line: `deploy critter-connect: live at https://critterconnect.org` (`$M/postmerge-deploy.txt`).
- **Live smoke** (`$M/postmerge-smoke.txt`): `version.txt` = the merge; critterconnect.org, play., `/explore/`, `/api/places/`, `/api/clue-game/pool/` all 200; the site says 117 animals, 39 birds; the live pool still has 114; the Great Hornbill's journal card keeps its Red List credit, and the new general line shows (`$M/journal-live/`).
- **Dev build from the merge, in place:** `snapshot ok … (species 114)`; restore dry run `restore verified`; 3/3 loads `replaced 1 row(s) with 1`; both refreshes; `Pool: 117 playable of 117 species, 5398 clues (3988 deductive), 748 facts.` `0 errors, 0 warnings.`
- **Globe** (`$M/postmerge-globe.txt`, `-globe-points.txt`): keys = `globe-expect.txt`; each point inside the Red List fill, 120, 514 and 288 km from its edge. Dealer check = `dealer-check-final.txt`.
- **E3, seed 7:** strict, exit 0, **1502/1502**: Hairy Frog, Pale Chanting-goshawk (escaped), Addax, Okapi, as predicted → `$M/e2e-postmerge/seed7/`.
- **E4, each bird dealt and found, every check of its round passed** (sources resolve, no console error). No run was fully green; every failure is a test-script gap, below.

| Seed | Bird | Checks | Failed |
|---|---|---|---|
| North America 78 | Sage Grouse, round 3 | 1524/1525 | invariant (e) |
| Africa 77 (badge off) | Kori Bustard, round 3 | 1478/1481 | invariant (e), compare hint, sign paging (coverage: this deck never moves a whole group) |
| Asia 72 (badge off) | Great Slaty Woodpecker, round 4 | 1525/1528 | invariant (e), compare hint, scout hint |

- **J2** (`$M/journal-postmerge/`): three maps in the right places, each with its exact DataZone credit; looked at.
- **Handoff:** H43 (three loads and the content build on live).

**Test-script gaps met** (all from PR #101's e2e changes or older; Danby's standing answer: carry on):
- **Next's dev badge covers a board cell.** At 390 × 844 it spans 20–56 × 788–824 px, over cell [0,6]'s centre (36, 790), on every place, seed 7's included (`$M/tools/badge-probe.mjs`). The bot sticks when it picks a swipe from there: first runs of Africa 77 (round 4) and Asia 72 (round 1), reports in `*-try1/`. Re-run with a temporary `devIndicators: false`, reverted, never committed. Production has no badge.
- **`ux2 hints` limits are too tight.** The right hints do show, just late, because queued fact lines go first: compare at 20.1 and 20.5 s (limit 20), scout at 30.2 s (limit 30). It's round 1, with no new bird in the deck. Invariant (e) (16 s) also fails on South America 2, a place this mission doesn't change.
- **South America controls** (`control-*`): `ACOTR` (Andean Cock-of-the-rock) doesn't fit at 320 px; seed 1 ends on a script `TypeError` in round 1.

Result: done

## Decisions

- **S1, speck filters left out.** The design's "drop parts < 12 px, fill holes < 12 px" never does anything: what survives open 2 holds a 13 px disc, and no hole under 13 px turned up in 6,000 random masks or on the six screenshots (`$M/s1-real.txt`: same masks with and without). Dead code, so not built; failure S7's check stays.
- **S1, one function more than the design's five:** `traceResident(mask, fit)` gives the class (`BIRDLIFE_RANGE_LEGEND`, codes 1/1/1, rings in EPSG:3857) in `TracedClass`'s shape, for S2's `finish`, and holds the ±180°/±85° refusal, which needs both mask and fit. `tests/trace/synthetic.ts` exports a few drawing helpers (no behaviour change).
- **S2, shared CLI goes one step past the design:** besides clearing outputs and writing refusals, `writeTrace` writes both modes' GeoJSON, overlay and report; each mode only returns its trace (`Traced`). `decodePng` is `decodeImage`, with an optional box for the overlay's crop. A screenshot's GeoJSON has no `redlist_url` (the page names no assessment; nothing reads it, the table generates its own). `screenshotReport` (pure) is in `datazone.ts`.
- **S2, reference numbers move a hair:** SG 773,826 → 773,884 km², GSW 2,540,061 → 2,539,951 (under 0.01 %; parts same; KB exact). The prototype fitted dots read to 0.05 px, this plan lists them to 0.1 (refit on the unrounded reads gives the prototype's scale exactly). Sidecars keep the plan's pixels. Brunei sits 204 km² over the line, so S3/S10 read its side from the real file.
- **S2, seen on the Sage Grouse overlay:** three or four slivers of real fill by the Tetons, 3–4 px wide, are left out by the opening that removes hatching. Accepted risk 5; for the bird's record.
- **S3, held-out result (information; no constant changed):** Sage Grouse and Kori wide traces agree with the close-ups (−1.8 %, +0.2 %; same countries; ZMB 6,834 over the line from a second screenshot with its own points). Woodpecker −7.9 %, IoU 0.876 with the Red List fill, under the 0.90 "stop and look" line: looked at, placement right, but at 13 km/px the cleaning drops parts under 65 km wide (Himalayan strip, Palawan), so BRN falls under. The close-up is the one to use. Its control points are 10 capes (Natural Earth's extreme points), as that page has no dots.
- **S4, small choices:** the class's codes 1/1/1 live once, as `BIRDLIFE_RANGE_CODES` in `traceFile.ts`; `datazone.ts` uses them (one-line change there, so the three close-ups were re-traced too). A credited id whose `range_traced` legend is unknown gives that one problem and no follow-ups. The factsheet rule checks the slug's end (the scientific name); the common name in front only has to be there, as BirdLife's can differ from ours.
- **S5, tools a little stricter than the step:** `live-files.sh` also refuses a DataZone file whose rows aren't the profile's id and assessment (its name, unlike a Red List file's, carries no assessment), and a profile with both credits. `dealer-check.ts` refuses an unknown continent, so a typo in the comma list can't pass unseen. In `final-verify.sh` the tracer jobs fail by themselves unless `compare.sh`'s last line is exactly the expected total, since it exits 0 on a diff and doesn't see a missing output. `journal-shot.mjs` refuses to start its own server without `DATABASE_URL`: Next would fall back to `.env.local`, which is live.
- **S6, Sage Grouse takes route 1.** Close-up screenshot, sidecar unchanged since S2; `notPresent` empty (trace overlaps USA and CAN only, both listed). Control points (px on the 2560 × 1440 image; dots are OSM's, coordinates Wikipedia's):

  | Point | x, y | dx, dy px | dlon, dlat ° |
  |---|---|---|---|
  | Calgary | 1009.8, 363.9 | 0.40, 0.24 | 0.009, −0.003 |
  | Winnipeg | 1783.6, 446.6 | −0.21, 0.12 | −0.004, −0.002 |
  | Vancouver | 595.3, 490.9 | 0.08, −0.38 | 0.002, 0.005 |
  | Sacramento | 669.9, 1172.2 | 0.55, −0.35 | 0.012, 0.006 |
  | Las Vegas | 959.6, 1311.3 | −0.47, −0.16 | −0.010, 0.003 |
  | Albuquerque | 1347.9, 1372.9 | −0.61, 0.38 | −0.013, −0.007 |
  | Denver | 1424.3, 1103.8 | −0.24, −0.36 | −0.005, 0.006 |
  | Omaha | 1839.0, 1012.1 | 0.23, −0.67 | 0.005, 0.011 |
  | Milwaukee | 2205.3, 902.8 | 1.04, 0.61 | 0.023, −0.010 |
  | Regina | 1441.3, 407.1 | −0.78, 0.57 | −0.017, −0.008 |
- **S7, Sage Grouse is id 115.** `size` left out (males over 2 kg, females under). Carries `throat_patch` and `leaf_eater`. `face_markings`, `camouflage` and `feeds_on_ground` hold but are dropped by the gate and listed. `territorial` not taken: a lek spot "a few yards across" is what the Umbrellabird was refused on. Photo: a US Fish and Wildlife Service male, as the candidates doc's female is half hidden by stems.
- **S7, cost of the gate, for S12 and the Summary:** with the three signs held, 12.4 % of North America's rounds (13/105; 1.7 % Anywhere) deal a note on an older bird's round that the Sage Grouse or another holder truly fits but is shown not fitting, mostly the Turkey's and Quail's `face_markings` and `feeds_on_ground`. The highest share so far (Asia's turtle sets: 6.7 %). Carrying them doesn't fix it (9.5–17.1 %) and puts 5–16 on its own rounds (`$M/s7-dealer-alternatives.txt`). Ships by the standing answer (H34); the cure is tagging the older birds too, out of this mission's Scope.
- **S8, Kori Bustard takes route 1.** Close-up screenshot, sidecar unchanged since S2; `notPresent` empty (13 countries overlapped, all listed; nothing on SOM or SWZ). Anchor ZMB over the line, 7,184 km². Control points (as S6's table):

  | Point | x, y | dx, dy px | dlon, dlat ° |
  |---|---|---|---|
  | Conakry | 184.3, 315.5 | −0.29, −0.70 | −0.013, 0.030 |
  | Accra | 491.1, 406.5 | 0.66, −0.11 | 0.029, 0.005 |
  | Niamey | 542.85, 223.9 | 0.15, 0.22 | 0.007, −0.010 |
  | Kinshasa | 841.0, 629.6 | −0.55, −0.75 | −0.024, 0.033 |
  | Lusaka | 1135.35, 886.7 | 0.20, 1.03 | 0.009, −0.044 |
  | Pretoria | 1133.35, 1135.5 | 0.35, −0.35 | 0.016, 0.014 |
  | Maputo | 1232.65, 1141.5 | 0.39, 0.04 | 0.017, −0.002 |
  | Durban | 1196.95, 1240.9 | −0.83, −0.87 | −0.037, 0.033 |
  | Mogadishu | 1520.95, 486.4 | −0.32, 0.14 | −0.014, −0.006 |
  | Dar es Salaam | 1383.8, 687.5 | −0.27, 0.42 | −0.012, −0.019 |
  | Cape Town | 912.5, 1350.5 | 0.51, 0.92 | 0.023, −0.034 |
- **S9, Kori Bustard is id 116.** `size` medium (ADW: both sexes in the band). `social` left out (ADW: alone, small groups and flocks). Carries `feather_crest`, `face_markings`, `yellow_legs`, `camouflage`, `loud_calls`. `feeds_on_ground` holds but is dropped by the gate (its own Anywhere round) and listed. `breast_band` not taken (Sclater: "more or less complete"; not across on the photo). Two sources beyond the records: Sclater 1906 (`literature`, archive.org) and a San Diego Zoo article (`sdzwa`), the only tier 1–3 page saying its boom carries far.
- **S9, `face_markings` carried, not held:** either way none on its own rounds, but holding it gives 6.3 % of Africa's rounds and 2.8 % Anywhere a false "no"; carrying it, 3.4 % and 1.7 %. The 3.4 % is two tortoise sets' `feeds_on_ground` (6/175), the same rounds that have the universal ones. Ships by the standing answer (H34), for S12 and the Summary.
- **S9, seed 7's Africa deal changes** from `7 90 55 29` to **`7 92 50 29`** (Hairy Frog, Pale Chanting-goshawk, Addax, Okapi), the Kori a suspect in round 2. CI and E3 play it once dev is built; the paging thresholds and the AmphibiaWeb probe (round 1's Hairy Frog) are still met.
- **S9, one test fixed:** K3 took "no entry" from the real `citations.json`, which now has the Kori's page; the test removes that entry itself. Same check.
- **S10, Great Slaty Woodpecker takes route 1.** Close-up screenshot, sidecar unchanged since S2; `notPresent` empty (14 countries overlapped, all listed; nothing on SGP). BRN over the line by 217 km²; PHL under (4,325), as the opening drops Palawan's necks, so the game won't list the Philippines (a missing country, not a false one). Both BirdLife maps fill west Java and Natuna, which the range text doesn't name: no clue says "Java". Control points (as S6's table):

  | Point | x, y | dx, dy px | dlon, dlat ° |
  |---|---|---|---|
  | Karachi | 164.9, 394.7 | -0.04, 0.75 | -0.001, -0.024 |
  | New Delhi | 457.1, 273.9 | -0.14, 0.45 | -0.005, -0.014 |
  | Kathmandu | 689.7, 302.8 | 0.00, -0.04 | 0.000, 0.001 |
  | Chennai | 545.2, 752.0 | 0.09, 0.34 | 0.003, -0.012 |
  | Hanoi | 1278.2, 512.9 | 0.11, -1.20 | 0.004, 0.039 |
  | Bangkok | 1124.7, 731.8 | 0.11, -0.12 | 0.004, 0.004 |
  | Manila | 1711.7, 706.5 | 0.07, -0.49 | 0.002, 0.017 |
  | Singapore | 1220.2, 1093.8 | -0.09, 0.68 | -0.003, -0.024 |
  | Jakarta | 1305.8, 1307.9 | -0.38, 0.54 | -0.013, -0.019 |
  | Kupang | 1787.3, 1422.0 | 0.28, -0.92 | 0.010, 0.032 |
- **S11, Great Slaty Woodpecker is id 117.** `size` and `lifespan` left out (no tier 1–3 source read gives them), `trees` too ("comes down rarely" not stated). Carries `throat_patch`, `often_in_trees`, `climber`, `screecher`. `face_markings` and `shares_food` hold but are dropped by the gate (its own Anywhere round, with the Keel-billed Toucan) and listed. `territorial` not taken ("occupy" isn't "defend", as the Ground Woodpecker).
- **S11, sources beyond the records:** Baker 1927 and Blanford 1895 (already cited volumes, pages widened), Kumar & Shahabuddin 2012 (full), Lammertink 2004 and Kumar et al. 2026 by their abstracts only (full texts not readable here). For S13: check those two abstracts' items.
- **S11, audit of older birds:** the Keel-billed Toucan may hold `shares_food` (Wikipedia, not ADW as first written: "throw fruit into each other's mouths"); listed as held, its profile untouched.
- **S12, no profile changed.** All three birds pass, every older animal is still in a set, South America and Oceania are the Baseline's to the digit. The false-"no" shares are S7's and S9's unchanged (North America 12.4 %, Africa 3.4 %, Asia 0 %, Anywhere 1.7 %; none on a new bird's own round), and ship by the standing answer (H34). North America gets a bit harder (careful ★★★ 87 → 83 %, the hasty reader 61 → 54 %), as 6 of its 15 sets are now all birds (3 of 12 before); the careful bot still finds 99 % on each continent.
- **S13, content review: 8 mismatches, all fixed** (`$M/content-review.md`, rulings at its end). Trait values, ranges, control points, overlays, photos, citations and the tracer proof hold.
  - Wording (M3–M7): words the cited page doesn't use ("lizards, mice", "sweet" gum, "two" pouches, the Himalaya for groups of 12) and a dropped "generally" (Kori quiet); four more small ones from its Note 12.
  - `face_markings` off the Kori Bustard, listed as held (M1): its own note showed the Cuckoo Roller, whose male has a black eye stripe, as not fitting.
  - `throat_patch` off the Sage Grouse, listed as held (Note 2, tipped by All About Birds' "a black face and throat"): 3 of its own notes showed Gambel's Quail as not fitting.
  - `territorial` carried by the Sage Grouse (M2, reverses S7): All About Birds says it twice in the sign's own words. Gate clean; it gets a witness note of its own Anywhere. The Umbrellabird's refusal stands (no defence quote).
  - `loud_calls` listed as held for the woodpecker (Note 3): its tapping carries far, which is what the witness sentence says; not carried, as the meaning says calls.
  - Left as they are: `yellow_legs` on "yellowish"; "sagebrush" (clue texts aren't dealt in play, only witness sentences); elevation from the assessment's limits.
- **S13, false-"no" shares now** (replace S7's, S9's and S12's; all on older birds' rounds, none on a new bird's own): North America 12.4 %, Africa 6.3 % (was 3.4), Asia 8.0 % (was 0; all the woodpecker's `loud_calls`), Anywhere 2.7 % (was 1.7). The rise is mostly signs now listed that were silently wrong before. Ships by the standing answer (H34).
- **S15, the factsheet check in H43 isn't a one-line fix** (as Order and release 4 says): `tracedRangeProblems` refuses a build whose `citations.json` `cite` isn't `range_traced`'s citation, so a different wording needs the sidecar, the traced file, dev's row and `citations.json` changed together. The draft asks Danby to paste the difference and go on; agents change it in one PR and a reload of that bird.
- **S15, H43 loads only the 3 new files;** its guard, inputs check and counts come from the merge commit (36 + n). It also asks whether to name BirdLife on the Terms page (finding 9).

- **Astra's code review: both MUST-FIX accepted** (S17, S18, S19).
  - *Diagonal hatching:* real. My sweep keeps 529 px of a 100 × 100 patch at 45°, 3 px wide, 10 px apart, and up to 4,800 px at 4 px. **The shipped ranges aren't wrong:** of the six screenshots only the Kori's two show hatching (45°), 2–3 px along a row, about 2 px across, and nothing removed there comes near holding the cleaning disc. The margin is about 1 px, too thin for the next screenshot. Fix prototyped: opening with dx² + dy² ≤ 5 removes stripes up to 4 px at every angle tried (`$M/code-review-probes/`).
  - *Kori female mass:* real. "About half as much" as 19 kg reads as 9.5 kg, against ADW's 5.5 to 5.7; the content rule is that the higher tier wins.
- **Astra's SHOULD-CONSIDER, each checked; for the Summary, not built:** (1) points mirrored both ways do fit with a negative scale, no refusal; (2) two places given four times each under different names do pass as eight points (the second half, points outside the visible map, not tested: the sidecar only checks the image's size); (3) a 4 × 4 px hole or islet does go, though 16 px is over failure S7's "≥ 12 px": S1 settled on "holds a 13 px disc" and S7's wording is the stale part; (4) `readSidecar` does throw a plain `SyntaxError` on broken JSON, read from the code, not run. None touches the three birds: their points are distinct, their scales positive, their sidecars parse.
- **S18, one test outside S4b changed, made stricter:** the 85° half of S9's "fill past 180° or 85°" never tested it. Its shape ran off the map's top, so the tool refused it as touching the edge, and the pattern `/180|85/` matched that message's `pixels=180` by luck; with the new disc the count is 182 and it failed. Now the map is centred on 85° with the shape inside it, and the pattern is `fill past`. Passes on the old code and the new; the tool's 85° check was right all along.
- **S18, the radius is 2.5:** over whole pixels the same 21 px disc as dx² + dy² ≤ 5, without a square root's rounding.
- **S19, what the wider disc costs:** real fill 3–4 px wide. Largest: 825 km² of the woodpecker's Himalayan foothill strip in Assam (the strip now has a gap there), Palawan (PHL 4,325 → 3,302 km², under the line before too), strips by Kruger (about 800 km²). No country, realm, anchor or globe key changes, so S12's runs stand. Accepted: a gap is a smaller error than hatched "possibly extant" shown as range. S18's log says the Himalayan strip is in: all but that stretch.
- **S19, margins now:** ZMB 2,052 km² over the line (the Kori's anchor), BRN 203 (either side is fine).
- **No separate re-run of S16 after S19:** the Final unit runs the same block on the same commit, so S16's second run would only repeat it.

## Log

- 2026-12-12 07:17 UTC · **Baseline**: all checks exit 0 (340 unit, e2e 1424/1424, bot/deals/sets = Asia mission's final); 47-map re-trace: 41 GeoJSON byte-equal; dev = live (114 species, 36 traced ids). Helpers in `$M/tools`.
- 2026-12-12 07:38 UTC · **Architecture**: written; route 1 holds for all three birds on Danby's closer screenshots (IoU 0.95–0.97 with the refused Red List fills), routes 2–4 and caption not built. Lead's checks: fit redone from the 10 points per bird (`$M/range-evidence/refit.py`: max 0.019°, 0.130°, 0.042°); overlays looked at (fill followed, hatching and pink out); Arunachal forest beside the woodpecker's Himalayan strip is basemap, not fill (pixels). No code changed.
- 2026-12-12 07:51 UTC · **Fable review**: APPROVE_WITH_CHANGES, 3 MUST-FIX (3 Kori control pixels misread ~3 px; Kori marginal forest missing; IoU ≥ 0.90 must not refuse), for Revision. Lead's checks: the 3 dots at 20× confirm it (ring centres Conakry x ≈ 184.2, Maputo y ≈ 1141.5, Mogadishu y ≈ 486.0; Conakry 0.7 px off Fable's read, so re-read by hand); forest 1.5 marginal is in the record. No code changed.
- 2026-12-12 07:53 UTC · **Astra review**: APPROVE_WITH_CHANGES, 3 MUST-FIX, for Revision. Lead's checks, against code and docs: (1) `CONTENT_SOURCES.md:200` does ask more than a matching map: printed assessment id, or latest history row + capture date + no later assessment at Crossref/DataCite; the design leans on overlap alone. Settle it with that evidence, not by refusing Danby's screenshots. (2) real: `load` commits DELETE + INSERT in its own transaction (`trace-range.ts:263-279`), the one-credit check only runs in `content`; refuse mixed kinds in `parseTraceFile`. (3) = Fable's MUST-FIX 3. No code changed.
- 2026-12-12 08:03 UTC · **Gemini review**: APPROVE_WITH_CHANGES, 2 MUST-FIX, for Revision. Lead's checks, against code: (1) real: `pathData`/`writeOverlay` draw `fit` at the image's own origin, no offset, so a cropped overlay with a full-page fit sits 182 px low; pin one frame, and have S1 cover the overlay. (2) real but overstated, and its fix is too small: run through `raster.ts`, 1–2 px stripes die at the edge as elsewhere; only 3–4 px stripes parallel to it, and corner bits, survive. A 2 px pad still keeps them (outside the pad counts as mask); **pad ≥ 3 px** removes them and real fill still reaches the edge, so the edge refusal holds. SHOULD items: 3 real (`JournalSheet.tsx:102` says "Range maps: IUCN Red List", in Scope; `Terms.tsx` isn't, so for the Summary); 4 real (`rangeCredit` gives null without a citation); 1 not checked. No code changed.
- 2026-12-12 08:14 UTC · **Revision**: all 8 MUST-FIX resolved in the Architecture (Revision notes), no bird off route 1. Kori re-read by hand: max residual 1.20 px, 3,525,826 km², ZMB 7,179. Lead's checks: own refit of the 11 Kori points (rms 0.79, max 1.20 px, 0.053°); Conakry, Maputo, Mogadishu, Cape Town reads sit on their ring centres at 20×; new overlay looked at (crosses on dots, hatching and pink out); raw Crossref/DataCite answers give the three cited assessments as latest; marginal habitats only in the Kori's record; all 36 dev rows `Extant (resident)`; Baseline and reviews untouched. Next: Steps. No code changed.
- 2026-12-12 08:27 UTC · **Steps**: 16 steps, Verification (block, post-merge, rollback), Failure modes for mission tools. Lead's checks: only empty sections filled; cited files, helpers, e2e env vars, `cdp.mjs` exports, journal key, seed/dealer flags and evidence files exist; source id 20 and H43 free; photo-less/wide-initial ids in `SKIP` are the Asia mission's. Birds' own e2e can only run after the merge (dev keeps `main`'s content while CI plays it). Next: S1. No code changed.
- 2026-12-12 09:00 UTC · **S1**: `scripts/trace/datazone.ts` + 18 tests (failures S1–S10; red first, `$M/s1-tests-red.txt`). `npm test` 357 pass + 1 todo, typecheck, lint exit 0; in `scripts` only `datazone.ts` new. Masks on the three close-ups = the prototype's to the pixel (246,556 / 167,825 / 183,625 px; 11 / 5 / 17 parts); the three wide ones read too, no refusal. 24 planted defects (`$M/tools/s1-mutate.py`): 23 caught; the last, skipping the second panel zeroing, can't show, as the edge test refuses those cases. For S2/S3: `$M/tools/ts.sh` can't bundle `sharp` (use `--external:sharp`, as `proto-3/b.sh`).
- 2026-12-12 10:06 UTC · **S2**: `trace -- screenshot` in `scripts/trace-range.ts`, helpers shared. Re-trace proof: 47 maps `TOTAL same=129 diff=0`, same exit codes (`$M/retrace-s2-compare.txt`); `measure`, which the re-trace doesn't cover, byte-equal between old and new code on one map (`$M/s2-measure.txt`). Three close-up sidecars written after re-reading all 31 dots on the tiles, before any area (`$RE/sidecars.sha256`). Smoke (`$M/s2-smoke.txt`, `$RE/smoke/`): SG 773,884 km²/11 parts, KB 3,525,826/5, GSW 2,539,951/17; max residual 1.21/1.20/1.20 px; overlays looked at: outline on fill, hatching and pink out, crosses on dots. Cropped screenshot exits 1 with `.refused.txt` and clears a stale `.geojson`. `npm test` 357 pass + 1 todo, typecheck, lint exit 0.
- 2026-12-12 10:13 UTC · **S3**: `$M/tools/rl-compare.sh <geojson> <sg|kb|wp>` (runs `rl-compare.ts` on dev, read only). On `$RE/smoke/` it gives the prototype's areas, IoU, countries and globe points within 1 % (`$M/s3-rl-compare.txt`; slivers of 20–160 km² move by up to 20 km², and the woodpecker lists 40 pieces where the prototype stopped at 25); wrong key exits 1 (RC1, RC2). Held-out check on the three wide screenshots: `$M/s3-held-out.md`, no refusal, overlays looked at. `$DZ/built/` absent. No repo code; typecheck, lint exit 0.
- 2026-12-12 10:46 UTC · **S4**: `birdlife_range` from loader to journal (source id 20, `rangeKeyOf`, `rangeCreditKey`, mixed-kind refusal, journal's general line). K1–K6: 8 tests, red first (`$M/s4-tests-red.txt`). `npm test` 365 pass + 1 todo, typecheck, lint exit 0; preview no `PROBLEM`; `content -- ranges` on dev changes no profile, so the 36 birds pass the new rules. Re-trace: 47 maps `TOTAL same=129 diff=0`; three close-ups `same=9 diff=0` vs S2. Loader check reads 37 kept Red List traces and the 3 DataZone ones (`$M/s4-parse.txt`). E2E **1424/1424**, seed 7, Baseline's four mysteries (`$M/e2e-s4/`; `e2e-baseline/` deleted, its report kept). Journal's new line isn't in any e2e shot: S5's helper shows it. Nothing written to a database.
- 2026-12-12 10:58 UTC · **S5**: mission tools repointed, `journal-shot.mjs` written (`$M/s5-tools-checks.txt`). DC1: `asia 109` output unchanged by the comma list, `africa 109` still fails the six Asia birds. LF1: the 36 as in Asia's list; LF2–LF4 pass on a throwaway commit with a made-up profile (S7 repeats them on the real one). FV1, FV2: no Asia argument left; the new tracer jobs, run from the script's own text, exit 0 on today's code (`same=129 diff=0`, `same=9 diff=0`) and 1 on nothing built, one changed digit or a missing output. The whole block first runs in S16. J1, JS1, JS2: Great Hornbill's credit and the new general line shown (`$M/journal-s5/`, looked at), three birds scroll into view, a missing animal or credit exits 1, nothing left running after a kill. Typecheck, lint exit 0. No repo code; nothing written to a database.
- 2026-12-12 11:02 UTC · **S6**: Sage Grouse range traced and loaded on dev (`$M/birds/22679503-sage-grouse.md`): 773,884 km², 11 parts, USA 762,375, CAN 11,510, Nearctic, no `notPresent`; max residual 1.21 px / 0.023°; globe point −117.57, 42.44, 120 km inside the Red List fill; IoU 0.953. Assessment still the latest (Crossref, DataCite re-run). Output byte-equal to S2's smoke; overlay looked at. `replaced 0 row(s) with 1`; dev 114 species, 37 traced ids. `content -- ranges` with the extra row changes no profile; typecheck, lint exit 0. No code changed.
- 2026-12-12 11:16 UTC · **S7**: Sage Grouse profile (115), 27 clues, 9 facts, every item quoted in `$M/birds/22679503-sage-grouse.md`. Preview no `PROBLEM`, no `cite warn`; `ranges` gives CAN, USA, Nearctic and rewrites no older profile. Dealer **PASS** on North America (Turkey, Curassow, Quail, Magpie), 0 false "no"s on its own rounds; 12.4 % of the continent's rounds have one on an older bird's (Decisions). `npm test` 365 pass + 1 todo, typecheck, lint exit 0. LF2–LF4 pass on the real profile; load list 36 + 1. For S14: `leaf_eater` joins the bird-checked signs. No database write.
- 2026-12-12 11:20 UTC · **S8**: Kori Bustard range traced and loaded on dev (`$M/birds/22691928-kori-bustard.md`): 3,525,826 km², 5 parts, 12 countries over the line, anchor ZMB 7,184, UGA 3,004 under, nothing on SOM or SWZ, Afrotropics, no `notPresent`; max residual 1.20 px / 0.044°; globe point 21.67, −25.01, 514 km inside the Red List fill; IoU 0.976. Assessment still the latest (Crossref, DataCite re-run). GeoJSON byte-equal to S2's smoke; overlay looked at. `replaced 0 row(s) with 1`; dev 114 species, 38 traced ids. `content -- ranges` with the extra row changes no profile; typecheck, lint exit 0. No code changed.
- 2026-12-12 11:35 UTC · **S9**: Kori Bustard profile (116), 32 clues, 8 facts, every item quoted in `$M/birds/22691928-kori-bustard.md`. Preview no `PROBLEM`, no `cite warn`; `ranges` gives 12 countries, Afrotropics, and rewrites no older profile. Dealer **PASS** on Africa (Crane, Ground-hornbill, Woodpecker, Goshawk) and dealt with the Great Indian Bustard Anywhere, parted by region and forest; 0 false "no"s on its own rounds. Every older Africa animal still in a set. Seed 7's deal changes (Decisions). `npm test` 365 pass + 1 todo, typecheck, lint exit 0. For S14: `yellow_legs`, `camouflage` now carried by another bird; `yellow_legs` first carried by a bird. No database write.
- 2026-12-12 11:41 UTC · **S10**: Great Slaty Woodpecker range traced and loaded on dev (`$M/birds/22681585-great-slaty-woodpecker.md`): 2,539,951 km², 17 parts, 12 countries over the line, anchor KHM 179,789, BRN 5,217 over, PHL and BTN under, nothing on SGP, IndoMalay, no `notPresent`; max residual 1.20 px / 0.039°; globe point 103.43, 14.80, 288 km inside the Red List fill; IoU 0.948. Assessment still the latest (Crossref, DataCite re-run). GeoJSON byte-equal to S2's smoke; overlay looked at. `replaced 0 row(s) with 1`; dev 114 species, 39 traced ids. `content -- ranges` with the extra row changes no profile; typecheck, lint exit 0. No code changed.
- 2026-12-12 12:04 UTC · **S11**: Great Slaty Woodpecker profile (117), 26 clues, 7 facts, every item quoted in `$M/birds/22681585-great-slaty-woodpecker.md`. Preview no `PROBLEM`, no `cite warn`; `ranges` gives 12 countries, IndoMalay, and rewrites no older profile. Dealer **PASS** on Asia (Great Hornbill, Trogon, Malkoha, Green Peafowl), 0 false "no"s on its own rounds; listed shares Asia 0 %, Africa 3.4 %, North America 12.4 %, Anywhere 1.7 %. `npm test` 365 pass + 1 todo, typecheck, lint exit 0. For S14: `climber` and `screecher` are first carried by a bird. All three birds now have profiles. No database write.
- 2026-12-12 12:20 UTC · **S12**: whole-set checks on the final profiles (`$M/s12-status.txt`, all exit 0; run by `$M/tools/s12.sh`). Dealer 3 PASS of 3, anchors present, 0 false "no"s on the birds' own rounds. Sets check PASS twice. Deals 92/92, fingerprint `425f1df3`; Anywhere 83/83, `cf476934`. Bot, careful found / ★★★: africa (35 animals, 26 sets) 99/84 %, asia (25, 22) 99/84 %, north-america (21, 15) 99/83 %, world (117, 83) 98/78 %; south-america and oceania rows = Baseline. All-bird sets AF 4→6, NA 3→6, AS 6, SA 7, OC 6, world 29→32. Size split AF 0.736, AS 0.713, NA 0.722. Seed 7 `7 92 50 29`, as S9. Globe: one continent per bird, as its countries. `$M/decks-dealt.md` (look-alikes parted in every shared deck), `$M/seeds-picked.md` (4 tier-b seeds per place, the bird in round 3 or 4), `$M/ranges-diff.patch` (only the three new profiles, citations, the source). `npm test` 365 pass + 1 todo, preview no `PROBLEM`, typecheck, lint exit 0. No code or content changed; no database write.
- 2026-12-12 13:09 UTC · **S13**: content review by a separate read-only reviewer; each finding re-checked against its source, 8 mismatches fixed and 2 of its notes acted on (Decisions). S12's runs again on the fixed content (`$M/s12-status.txt`, all exit 0; the earlier ones in `$M/s12-before-s13/`): dealer 3 PASS of 3, 0 false "no"s on the birds' own rounds; sets, decks (`425f1df3`, `cf476934`), seed 7 `7 92 50 29` and the picked seeds unchanged; bot within 2 points of S12 (careful found / ★★★: africa 99/82 %, north-america 98/83 %, world 98/78 %); south-america and oceania = Baseline. New audit pairs (`territorial` on the Sage Grouse's rounds) checked: none of those birds is said to defend an area. Preview no `PROBLEM`, no `cite warn`; `ranges` rewrites nothing; `npm test` 365 pass + 1 todo, typecheck, lint exit 0. For S14: `territorial` and `leaf_eater` are the Sage Grouse's only signs; the review rule that held files need the same source re-read as profiles. No database write.
- 2026-12-12 13:13 UTC · **S14**: docs, 8 files, no code. New: "From a DataZone screenshot" (how to, refusals, the three birds' numbers), the DataZone-range rule word for word, the kind's two legends and `assessment_id`'s meaning, the three birds' outcome; 39 of 40 birds, Indian Peafowl left; the Red List tracer's two open faults for a later mission. Checks: every link and anchor in the 8 files resolves; numbers re-read from the reports and `dealer-check.txt`; row counts queried (live 36, dev 39 traced); `DATABASE_SCHEMA.md`'s line refs into the 3 code files this branch changed re-read and moved (several were already stale). Typecheck, lint exit 0. Not touched: the ERD and `db/schema.sql`'s comment, which still name Red List maps only (no schema change here). No database write.
- 2026-12-12 13:17 UTC · **S15**: release prep. `$M/h43-draft.md` (placeholders for merge, check line, seeds, globe) and `$M/pr-body.md` (Verification and code review to fill) written; numbers re-read from the load logs, `rl-compare-*`, `dealer-check.txt`, the bot and the profiles. `live-files.sh HEAD` 39 lines, `--new` the three close-ups, as in the draft's loop. `bash -n` passes on all 14 scripts; snapshot and restore scripts read, not run; `$M/snapshot` and `$M/release-state.txt` don't exist. Dev still holds `main`'s content: 114 species, 39 traced ids (36 + 3). `origin/main` still `67b19c1f`, live too; handoff has no open item, H43 free. Typecheck, lint exit 0. No code or content changed; no database write.
- 2026-12-12 13:57 UTC · **S16**: pre-PR run (`$M/s16-status.txt`, every job exit 0, on `cc7a7dc2`). E2E **1424/1424**, seed 7, Hairy Frog, Cuckoo Roller (escaped), Giant Pangolin, Okapi (`$M/e2e-s16/`, shots looked at; `e2e-s4/` deleted); website e2e 444/444 with 117 animals; build. `npm test` 365 pass + 1 todo (its known-limit assertion prints at the end, as in the Baseline). Preview 0 `PROBLEM` / `cite warn`; `ranges` rewrites nothing. Bot, sets, dealer (3 PASS of 3), seeds, size bands = S13's files byte for byte, deals too but for their timing line; 92 of 92 and 83 of 83 decks tell all 5 apart; south-america and oceania rows = Baseline. Re-trace `same=129 diff=0`, DataZone `same=9 diff=0`. Diff against `origin/main` (`67b19c1f`): Scope's files only, three new profiles, no older one, no image or GeoJSON. Globe counts on dev (Africa 35, Asia 26, North America 21) aren't the bot's Baseline 34/24/20, but live shows the same ones, and the view joins built species only: the three staged range rows don't leak in. No code or content changed; no database write. Next: Astra code review.
- 2026-12-12 14:03 UTC · **Code review (Astra)**: APPROVE_WITH_CHANGES, 2 MUST-FIX, 4 SHOULD-CONSIDER, on `068f3a78` against `67b19c1f` (its fetch was blocked; mine shows `origin/main` still there). Both MUST-FIX reproduced and accepted as S17–S19; SHOULD items checked (Decisions). No code or content changed; no database write. Next: S17.
- 2026-12-12 14:06 UTC · **S17**: Kori Bustard's "heaviest birds" clue ends at "a big male weighs up to 19 kg"; the female comparison is gone (ADW's 5.5 to 5.7 kg wins, and the `size` note gives it). Bird file's row and `$M/ranges-diff.patch` match; no other draft had the wording. Preview 0 `PROBLEM` / `cite warn`; `npm test` 365 pass + 1 todo, typecheck, lint exit 0. Text only, no sign or trait changed, so S12's runs stand. No database write. Next: S18.
- 2026-12-12 14:21 UTC · **S18**: the cleanup opens with a 21 px disc (`OPEN_R` 2.5), so stripes up to 4 px across go at every slant; `discOffsets` takes a non-integer radius. S4b written first and red (`$M/s18-tests-red.txt`), then green; S5–S8 unchanged, S9's 85° case corrected (Decisions). `npm test` 366 pass + 1 todo, typecheck, lint exit 0. 47 maps `same=129 diff=0`. Close-ups in `$RE/s18/`, overlays looked at, hatching out, Palawan and the Himalayan strip in: SG 773,390 km² (was 773,884), KB 3,524,912 (3,525,826), GSW 2,534,038 (2,539,951); pixels −0.06, −0.03, −0.23 %, parts the same. `$RE/s18/rl-compare.txt`: same countries over the line as before; ZMB 7,052 km², BRN 5,203, PHL 3,302 (under, was 4,325); IoU 0.953, 0.976, 0.947. `built/` still holds the old files (S19), so `datazone`'s check differs until then. No database write. Next: S19.
- 2026-12-12 14:32 UTC · **S19**: the three ranges re-made with S18's tool and loaded on dev, each `replaced 1 row(s) with 1` (CI idle; screenshots' sha256 unchanged): SG 773,390 km², KB 3,524,912, GSW 2,534,038. Fresh traces = `built/` (`same=9 diff=0`, `$M/datazone-compare-s19.txt`). Countries over the line, realms, globe keys and points as before; `content -- ranges` rewrites nothing. Old files and outputs in `$RE/pre-s18/`; spots that lost most looked at side by side (`$RE/s19-look/sheet.jpg`). Held-out check again with the new disc: wide vs close-up −2.1, +0.1, −8.7 % (`$M/s3-held-out.md`), same countries as at S3. Numbers moved in the 2 docs, the bird files, `globe-expect.txt`, `h43-draft.md`, `pr-body.md`. Dev 114 species, 39 traced ids. Preview 0 `PROBLEM` / `cite warn`; `npm test` 366 pass + 1 todo, typecheck, lint exit 0. Next: the Final unit (`final-verify.sh final`, Summary).
- 2026-12-12 15:11 UTC · **Final Verification**: `final-verify.sh final` on `ee6af50f`, every job exit 0. Game E2E **1424/1424**, seed 7, the expected four mysteries (`$M/e2e-final/`, two shots looked at); website 444/444; `npm test` 366 pass + 1 todo; re-trace `same=129 diff=0`, DataZone `same=9 diff=0`; bot, sets, dealer, seeds, bands = S16's. `origin/main` still `67b19c1f`. Summary written, `pr-body.md`'s Verification and Code review filled. No code or content changed; no database write. Next: Release.
- 2026-12-12 18:22 UTC · **Release**: PR #102 merged (`bb3e4e35`), deployed, live smoke green. Dev built from it: 117 playable, 0 errors, 0 warnings; seed 7 1502/1502; each new bird dealt and found on its continent (failures there are test-script gaps, see Release). H43 filed.

## Summary

`M=/srv/critter-ai/agent-state/missions/cc-birds-listed-ranges`

**Released 2026-12-12: 3 birds, all by route 1** (Danby's closer DataZone screenshots), ids 115–117; PR #102, merge `bb3e4e35`, deployed, live smoke passed (Release). None left out; routes 2–4 and the caption weren't needed, so not built. No older profile changed; no schema change. **Live keeps 114 animals until Danby runs the live steps** (H43, filed).

**Per bird** (sources and quotes: `$M/birds/<sis>-*.md`; control points: Decisions S6, S8, S10)

| | 115 Sage Grouse | 116 Kori Bustard | 117 Great Slaty Woodpecker |
|---|---|---|---|
| Assessment (latest at Crossref, DataCite) | VU 2025, 277362011 | NT 2025, 246077557 | VU 2023, 241500854 |
| Range | 773,390 km², 11 parts | 3,524,912 km², 5 parts | 2,534,038 km², 17 parts |
| Against the refused Red List map | ratio 0.960, IoU 0.953 | 0.982, 0.976 | 0.981, 0.947 |
| Worst control point | 0.023° | 0.044° | 0.039° |
| Countries | CAN, USA | AGO, BWA, ETH, KEN, MOZ, NAM, SDS, SOL, TZA, ZAF, ZMB, ZWE | BGD, BRN, CHN, IDN, IND, KHM, LAO, MMR, MYS, NPL, THA, VNM |
| Realm, place | Nearctic, North America | Afrotropics, Africa | IndoMalay, Asia |
| Globe point (inside the Red List fill, km from its edge) | −117.57, 42.44 (120) | 21.67, −25.01 (514) | 103.43, 14.80 (288) |
| Traits | diet mixed, groups, trees no, young few, lifespan medium | size medium, diet mixed, day, trees no, young one, lifespan long | diet insects, day, groups, young few |
| Left out (no usable source, or sources conflict) | `size`, `activity` | `social` | `size`, `lifespan`, `trees` |
| Signs | `territorial`, `leaf_eater` | `feather_crest`, `yellow_legs`, `camouflage`, `loud_calls` | `throat_patch`, `often_in_trees`, `climber`, `screecher` |
| Sources besides IUCN | ADW, All About Birds | ADW, Smithsonian, Sclater 1906, San Diego Zoo | Baker 1927, Blanford 1895, Kumar & Shahabuddin 2012; abstracts only: Lammertink 2004, Kumar 2026 |
| Own deck | Turkey, Curassow, Quail, Magpie | Crane, Ground-hornbill, Ground Woodpecker, Goshawk | Great Hornbill, Trogon, Malkoha, Green Peafowl |

- **Where ranges differ from the Red List maps:** slightly smaller, because the step that removes hatching also drops real fill 3–4 px wide: slivers by the Tetons (grouse), strips by Kruger (Kori), 825 km² of Assam foothills and Palawan's necks (woodpecker). No country is added. `notPresent` is empty for all three.
- **Under the 5,000 km² line, so not listed in the game:** Uganda 2,980; Philippines 3,302 (7,984 on the Red List map); Bhutan 1,572. Just over it: Brunei 5,203, Zambia 7,052 (the Kori's anchor).
- All decks: `$M/decks-dealt.md`.

**The tracer:** a new mode, `npm run trace -- screenshot`; the Red List reader's rules and thresholds are unchanged. Proof the 36 didn't move: all 47 earlier maps traced again, `TOTAL same=129 diff=0` (`$M/retrace-compare-final.txt`). Today's code gives the three loaded files again: `same=9 diff=0`.

**Final Verification** (on `ee6af50f`; `$M/final-status.txt`, every job exit 0, git clean before and after)
- typecheck, lint, `npm test` (366 pass, 0 fail, 1 todo), `next build`, website build and e2e (444/444). Preview: 0 `PROBLEM`, 0 `cite warn`. `ranges` rewrites nothing.
- **Game E2E 1424/1424**, seed 7: Hairy Frog, Cuckoo Roller (escaped), Giant Pangolin, Okapi. Artifact **`$M/e2e-final/`**. Reproduce: `git checkout ee6af50f && CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $M/dev.sh npm run e2e:fresh`.
- **The new birds' own rounds** were played after the merge, on dev with the merge's content: each dealt and found. Those three runs weren't fully green; the failures are test-script gaps (Release).
- Bot, sets, dealer, seeds and size bands = S16's files byte for byte; deals too, but for a timing line. Dealer 3 PASS of 3; every older animal still in a set; 92/92 and 83/83 decks tell all 5 apart.
- Diff (`$M/final-diffstat.txt`): 28 files, Scope's and this plan; no image or GeoJSON.

**Balance, before → after** (South America and Oceania = Baseline)

| Place | Animals | Sets | All-bird sets | Careful found | Careful ★★★ | Hasty reader ★★★ |
|---|---|---|---|---|---|---|
| Africa | 34 → 35 | 24 → 26 | 4 → 6 | 99 → 99 % | 83 → 82 % | 60 → 61 % |
| Asia | 24 → 25 | 22 → 22 | 6 → 6 | 100 → 99 % | 82 → 84 % | 63 → 62 % |
| North America | 20 → 21 | 12 → 15 | 3 → 6 | 99 → 98 % | 87 → 83 % | 61 → 54 % |
| Anywhere | 114 → 117 | 80 → 83 | 29 → 32 | 98 → 98 % | 78 → 78 % | 55 → 55 % |

**Reviews:** Fable, Astra and Gemini on the architecture: all APPROVE_WITH_CHANGES, 8 MUST-FIX resolved. Content review: 8 mismatches, all fixed (`$M/content-review.md`). Astra's code review: APPROVE_WITH_CHANGES, both MUST-FIX fixed (S17–S19); its four SHOULD-CONSIDER aren't built (below).

**For the owner**
- **Live steps are needed** (H43). Deploy comes before the build, or the maps would show no BirdLife credit.
- **Factsheet pages unconfirmed:** they answer this server 429, so their address and citation wording need your browser (H43's first step).
- **`Terms.tsx`** names only the Red List and Natural Earth for maps; BirdLife belongs there too. Out of Scope here; H43 asks.
- **BirdLife's clause 7** asks for a free copy of products using its data: your call.
- **The website will say 117 animals from the deploy on,** while live plays 114 until your build.
- **False "no" notes ship under H34 = a:** none on a new bird's own round. Rounds with one on an older animal's: North America 12.4 % (the highest of any bird mission so far), Asia 8.0 %, Africa 6.3 %, Anywhere 2.7 %. The cure is tagging the older birds too.
- **Astra's SHOULD-CONSIDER, for a later tracer change:** refuse a negative scale (mirrored points); refuse the same place given twice, and points outside the map; a 4 × 4 px hole or islet is lost, against the plan's stale 12 px wording; broken sidecar JSON throws without a refusal report. None touches these three birds.
- The woodpecker's initials (GSW) aren't measured at 320 px.

**For a later mission**
- **Fix the e2e script first:** turn Next's dev badge off in `e2e:fresh` (it covers a board cell and can stick the bot), and give the `ux2 hints` waits more room. Until then seeds other than 7 often fail for no game reason.
- At 320 px the Andean Cock-of-the-rock's initials (ACOTR) don't fit (older than this mission).
- 39 of the 40 listed birds are done; the **Indian Peafowl** is left. Likeliest way in: a DataZone screenshot close on its native range, after checking its introduced class doesn't read as Resident.
- Take DataZone screenshots close up: the woodpecker's world view lost 8.7 % of its area and Brunei.
- The Red List tracer's two faults (paler borders, inland frames on aspect) are still open, described in `docs/research/birds-candidates.md`.
- Seed 7's Africa deal is now `7 92 50 29` on dev, so in CI too; on live after H43.

**Cost** (`mission usage`, before this session): 27 sessions, 456 minutes; list price Opus $69.22, Fable $23.72, Haiku $0.04 (≈ $93).
