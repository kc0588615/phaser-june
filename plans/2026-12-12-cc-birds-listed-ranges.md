---
mission: cc-birds-listed-ranges
project: critter-connect
branch: agent/cc-birds-listed-ranges
status: active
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
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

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

**Verdict: route 1 holds for all three birds.** Measured with throwaway prototypes of the design below (kept in `$M/range-evidence/proto-1`, `proto-2`; dev copy read only, nothing written). Routes 2–4 and the journal caption aren't built ([triggers](#routes-not-built)).

### Evidence

Danby's `*-close.*` screenshots, 10 hand-checkable city dots per bird (coordinates from Wikipedia), one scale + offset:

| | Sage Grouse | Kori Bustard | Great Slaty Woodpecker |
|---|---|---|---|
| File | `…22679503-sage-grouse-close.jpg` | `…22691928-kori-bustard-close.png` | `…22681585-great-slaty-woodpecker-close.jpg` |
| km per px (equator) | 2.43 | 4.92 | 3.88 |
| Residual rms / max px | 0.67 / 1.21 | 1.49 / 2.72 | 0.67 / 1.22 |
| Residual max ° (limit 0.5) | 0.023 | 0.120 | 0.040 |
| Worst map corner vs a 22–46-dot fit | 0.24 px | 1.08 px | 0.25 px |
| x/y scale ratio (information) | 1.0005 | 0.9993 | 1.0002 |
| Area km², parts | 773,826, 11 | 3,532,733, 5 | 2,540,061, 17 |
| Refused Red List map's resident fill, km² | 805,823 | 3,587,943 | 2,584,038 |
| IoU with that fill | 0.953 | 0.974 | 0.948 |
| Realm (both sources) | Nearctic 1.0 | Afrotropics 1.0 | IndoMalay 1.0 (Palearctic 0.000) |
| Globe point (22–46-dot trace), distance inside the Red List fill | −117.57, 42.44, 120 km | 21.67, −25.06, 512 km | 103.43, 14.82, 290 km |
| Nearest UI panel to the fill | 482 px | 553 px | 316 px |

Countries, km² (line 5,000):
- **SG** USA 762,322, CAN 11,504.
- **KB** ZAF 768,978, NAM 733,562, BWA 579,025, KEN 414,919, ETH 366,478, ZWE 254,229, TZA 218,607, AGO 96,396, MOZ 47,613, SOL 26,758, SDS 14,580, **ZMB 6,354** (its list anchor); under: UGA 3,086. SOM and SWZ 0.
- **GSW** THA 502,847, IDN 479,496, MMR 475,644, MYS 253,041, VNM 180,445, KHM 179,779 (anchor), LAO 179,768, IND 135,991, CHN 55,933, BGD 43,488, NPL 32,970, **BRN 5,204**; under: PHL 4,329, BTN 1,619. SGP 0. The only country the two sources put on different sides of the line is PHL (Red List 7,984); no effect, as no other animal holds it.

Every one is `Native, Extant (resident)` in its assessment (Somalia = SOM + SOL), so no `uncertain` `notPresent` entry is expected. Natural Earth coasts sit a median 1.4 px from the basemap's; all three overlays looked at: outline follows the fill, no basemap green in.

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

**Fine as is:** `range_traced`'s DDL (codes 1/1/1, free-text `legend`; `redlist_url` is generated from ids, so it stays the assessment page), `load`, `rangeCredit`, `cluePool.ts`, `JournalSheet.tsx`, `questionMatchContent.ts` (special-cases only `iucn_range`), `renderCitation`, the range API, both views, order/family names.

### Target design

**Flow:** screenshot + sidecar → `trace -- screenshot` → `<base>.geojson` / overlay / report → eye check and Red List comparison → `trace -- load` → `range_traced` → profile credits `birdlife_range` → `content -- ranges` / `build`. Nothing after `load` knows a screenshot was involved except the credit.

#### The tool

`npm run trace -- screenshot <png|jpg> --out <dir>`: a mode of `scripts/trace-range.ts`, on one new pure module `scripts/trace/datazone.ts`:

```ts
interface ControlPoint { name: string; lon: number; lat: number; x: number; y: number }
interface ScreenshotSidecar { assessmentId: number; citation: string; points: ControlPoint[] }
parseScreenshotName(file): number                 // SIS id from datazone-<SIS>-<name>.(png|jpg)
parseScreenshotSidecar(json): ScreenshotSidecar   // unknown keys refuse, as parseSidecar
fitPoints(points): { fit: Fit; residuals }        // refuses a bad fit
residentMask(page: Rgb): Mask                     // layout check, unblend, masks, cleanup
```

- **Reuses** `raster.ts`, `vectorize.ts`, `mercator.ts`, `refusal.ts`, `color.ts`, and in the CLI `fetchReference`, `finish`, `writeOverlay`, `load`. Sharp already reads JPEG. Not `classify`, `georef`, `template`, `legend`.
- **Shared CLI changes:** `finish` takes `{ fit, classes: { legend, rings }[] }`; `featureCollection` takes plain values (property order unchanged); `writeOverlay`/`pathData` take width and height from the image; output clearing + refusal writing become one helper both modes call.
- **Control points: by hand, in the sidecar** `<base>.json` beside the screenshot (agent-state, like Red List sidecars). 10 labelled city dots around the range, pixel read at zoom, coordinates from Wikipedia. Pixel origin is the image corner (a pixel's centre is +0.5), as `mercator.ts` and `vectorize.ts` use. `report.txt` echoes every point with its residual in px and degrees; the same table goes in this plan (public: OSM dots and city coordinates, no BirdLife data). Starting pixels, each to be re-read by hand:
  - SG: Calgary 1009.8,363.9; Winnipeg 1783.6,446.6; Vancouver 595.3,490.9; Sacramento 669.9,1172.2; Las Vegas 959.6,1311.3; Albuquerque 1347.9,1372.9; Denver 1424.3,1103.8; Omaha 1839.0,1012.1; Milwaukee 2205.3,902.8; Regina 1441.3,407.1
  - KB: Conakry 187.2,315.6; Accra 491.0,406.8; Niamey 542.7,223.8; Kinshasa 841.0,629.9; Lusaka 1135.2,886.8; Pretoria 1133.2,1135.5; Maputo 1232.8,1138.4; Durban 1196.8,1240.7; Mogadishu 1521.1,483.1; Dar es Salaam 1383.7,687.5
  - GSW: Karachi 164.9,394.7; New Delhi 457.1,273.9; Kathmandu 689.7,302.8; Chennai 545.2,752.0; Hanoi 1278.2,512.9; Bangkok 1124.7,731.8; Manila 1711.7,706.5; Singapore 1220.2,1093.8; Jakarta 1305.8,1307.9; Kupang 1787.3,1422.0
- **Fit:** least squares for one scale and an offset. Refuses: under 8 points; points spanning under half the map area's width or height; any residual over 0.5° (names the point). Working rule, not code: a residual over 3 px means re-read that dot, before looking at any area.
- **Layout (constants, x,y,w,h):** image 2560 × 1440; map area 0,182,2538,1258; masks: legend 1989,981,525,358; MINIMISE 2361,206,153,36; zoom 2478,776,36,72; download/share 2264,1352,250,41; attribution 2232,1411,306,29. Refuses another size, or a Resident legend swatch (2008–2023, 1177–1190) not within 12 per channel of (43,134,37).
- **Fill test** per pixel, S = (51,160,44): `U = 2P − S` within [−8, 263] on every channel, and G−R ≥ 30, and G−B ≥ 30. Then close 2 → open 2 (removes hatching) → drop parts < 12 px → fill holes < 12 px. Thresholds 20–34 and slack 2–16 move areas < 1 %; `open` 1 leaves hatch specks, 3 loses Palawan and the Himalayan strip. Refuses no fill, or fill touching a mask or the map edge (the range may continue under it).
- **Not clipped to land, not dilated:** Red List traces aren't clipped either, and countries and realms intersect land shapes anyway. A 1 px dilation would win back the ~2–4 % edge loss but adds false countries (Somalia 54 km², Singapore 16 km²).
- **Output** to `/srv/critter-ai/agent-state/data/birds/birdlife-ranges/built/`: `<base>.geojson`, `.report.txt`, `.overlay.jpg` or `.refused.txt`. The overlay is **cropped to the map area** (the browser bar shows Danby's tabs): Natural Earth yellow, trace magenta, control points cyan. `fit` in the GeoJSON carries `s, x0, y0, rms_px, km_per_px` and the point count.
- **Red List comparison:** a mission check, not a mode (one use): `$M/tools/`, from the prototypes. The refused map is placed by its report's fit, except the Sage Grouse's (wrong fit): s 0.00077048, x0 10588.43, y0 5309.13. Accept at IoU ≥ 0.90, the same realms, every country that only one source puts over the line explained, and the overlay looked at. This also answers the same-assessment rule: the DataZone polygons match the map of the assessment the profile cites.
- **Better screenshots:** re-check the folder before each bird's step; switch only if the new one has fewer km per pixel and the same window layout.

#### The kind

| | Red List map | DataZone |
|---|---|---|
| Profile `sources` key | `iucn_range_traced` | `birdlife_range` |
| `range_traced.legend` | a kept `VOCABULARY` label | `BirdLife DataZone map (resident)`, codes 1/1/1 |
| Page | `<redList.url>#geographic-range` | `https://datazone.birdlife.org/species/factsheet/<common-name>-<genus>-<species>#range-map` |
| `cite` (= the row's `citation`) | the map's citation | `BirdLife International (2026) Species factsheet: <Scientific name>` |

Credit line: "Range traced from the BirdLife DataZone map (BirdLife International (2026) Species factsheet: Ardeotis kori). Accessed 12 Dec 2026."

- **`src/clueGame/profiles.ts`** owns it: `BIRDLIFE_RANGE_KEY`, `BIRDLIFE_RANGE_LEGEND`, the legend → key rule (that legend is BirdLife's, any other a Red List map's), and one `rangeCreditKey(profile)` that replaces the five direct `TRACED_RANGE_KEY` lookups.
  - `checkProfile`: at most one range credit; the DataZone page must match the pattern above and end in the profile's own scientific name (catches a pasted wrong bird).
  - `tracedRangeProblems`: `TracedRangeRow` gains `legend`. New rule: the credited key is the legend's key. The one-credit-per-id rule compares the key too. The Red List URL rule stays: `assessment_id` is the profile's assessment, so a superseded one still fails.
- **`scripts/trace/traceFile.ts`**: accepts `BIRDLIFE_RANGE_LEGEND` with exactly 1/1/1. **Not added to `VOCABULARY`**: `checkLegend` reads that for Red List sidecars, and L9 (`tracer.test.ts:231`) pins its keys.
- **`scripts/content.ts`**: select `legend`; the build gate uses `rangeCreditKey`.
- **`db/content/sources.json`**: id 20, `birdlife_range`, tier 1, "BirdLife DataZone map (traced)", `https://datazone.birdlife.org`, citeAs `Range traced from the BirdLife DataZone map ({cite}). Accessed {accessed}.`
- **`src/clueGame/citations.ts:31`**: key joins `FULL_CITATION_KEYS`. **`db/content/citations.json`**: 3 entries, `accessed` 2026-12-12.
- **Comments only:** `pool.ts:136-139`, `JournalSheet.tsx:48`, the CLI's header and usage.
- **Docs:** `CONTENT_SOURCES.md` (tier table, Birds, Citations), `SHAPEFILE_BEST_PRACTICES.md` (a short "From a DataZone screenshot" part; inputs check and live load cover both folders), `DATABASE_SCHEMA.md` (`range_traced`: legend, what `assessment_id` means here), `DATABASE_ACCESS.md:52`, `CONTENT_LICENSE.md` (items row, Map data), `CONTEXT.md:143`, `AGENTS.md:57-58`, `docs/research/birds-candidates.md` (outcome; finding 7 for a later mission).
- **No schema change, no API change, no UI change.**

**Live before Danby's build:** no live row uses the key, so nothing changes. Loaded rows with no species row are invisible. The deploy must precede the build: an older app would show the source's name and link but no full citation.

#### The birds

Ids in finishing order from 115. Start from the mission records, re-check each assessment at DataCite/Crossref first.

| | Sage Grouse | Kori Bustard | Great Slaty Woodpecker |
|---|---|---|---|
| Assessment | A277362011, 2025, VU, decreasing | A246077557, 2025, NT, decreasing | A241500854, 2023, VU, decreasing |
| Habitats, elevation | shrubland 3.4; 900–2,900 m | dry savanna, shrubland, grassland, hot desert; 0–2,490 m | forest 1.6–1.9, savanna 2.2 (as recorded); 0–600 m |
| `size` | only if no stated sex mass crosses 2 kg (precedent: Green Peafowl, left out) | medium (ADW: ♂ 10–19 kg, ♀ ~5.5 kg) | left out unless a tier 1–2 source states a mass |
| Signs to source | face_markings, throat_patch, feeds_on_ground | feeds_on_ground, yellow_legs, feather_crest, loud_calls | often_in_trees; insects, groups of 3–6, clutch 2–4 from the assessment |
| BirdLife facts (same-assessment test) | no (copy shows 2016) | no | yes, but `iucn` first |
| Earlier dealer check | pass with 80–83 | pass with 86–89 | pass |

- **No new sign, order, family or glossary entry expected;** no witness sentence names these birds. `src/clueGame` changes are the kind only.
- **Older decks:** every above-line country already has two holders, so `ranges` should rewrite only the 3 new profiles; any other diff is stopped on and explained. Watch `feeds_on_ground` (the Malleefowl, 96, fits but doesn't carry it: use `$M/birds/held-not-carried.json`; drop the sign if it makes a false "no") and, on Anywhere, the Kori beside the Great Indian Bustard (110).
- **Dealer check** on the real profiles per continent and `world`, with deals, sets and bands against the Baseline. South America and Oceania must be equal.

### Failure list (written before code)

`tests/trace/datazone.test.ts`, on a synthetic 2560 × 1440 Web Mercator page (land, water, forest, scrub, labels, a road, the legend swatch, polygons of known lon/lat blended at α 0.5, fractional zoom, 25–55° N so a degrees-for-Mercator mix-up shows):
- **S1** placement: points with ±1 px noise don't give the known fit within 1 px at the map's corners, or a traced edge is > 1.5 px off the truth (covers y flipped and the half-pixel origin).
- **S2** bare forest, park green or water is kept.
- **S3** Extinct pink is kept, or moves a shared edge by > 1 px.
- **S4** hatched Possibly extant is kept.
- **S5** fill over a label, border, road, forest, scrub or water has a hole or notch.
- **S6** ±8 noise per channel (JPEG) changes the area by > 1 %.
- **S7** a real hole or islet of ≥ 12 px is lost, or a smaller speck survives.
- **S8** something fill-coloured in the browser bar or a panel becomes range.
- **S9** doesn't refuse: wrong size; swatch missing or recoloured; < 8 points; clustered points; one point > 0.5° off (message must name it); no fill; fill touching a panel or the map edge.
- **S10** a bad sidecar passes: unknown or missing key, non-finite number, lon/lat out of range, duplicate point name, empty citation or one containing "Accessed"; or a file name without a SIS id.

Kind, in the existing files:
- **K1** (`load.test.ts`) the DataZone legend with other codes than 1/1/1 loads, or with them doesn't; a Red List sidecar may use that legend.
- **K2** (`rangeCredit.test.ts`) a DataZone profile's range clues aren't `birdlife_range` at its page, or its credit isn't the exact text above.
- **K3** no `citations.json` entry or no `cite` passes `checkCitations`.
- **K4** `checkProfile` passes another bird's slug, a missing fragment, or both range keys at once.
- **K5** `tracedRangeProblems` misses a key that isn't the legend's (both directions), or an id with rows of both kinds; a staged id is still ignored.
- **K6** a `birdlife` fact citing the same factsheet changes the range credit (finding 4).

**Re-trace proof:** `$M/tools/retrace.sh` then `compare.sh <out> $M/retrace-base`: all `same`.

**E2E:** before the merge, the standard run on dev (no new animal there yet) proves nothing else moved. After the dev build: seed 7, plus one seed per continent (North America, Africa, Asia) that deals the new bird **as the mystery and finds it**, with the round-end card's sources resolving and the journal screenshot showing its map and credit line. No new invariant: no UI code changes.

### Routes not built

| Route | Comes back when | Start from |
|---|---|---|
| 2, BirdLife data | route 1 refuses a bird in its real run **and** the folder holds range data for it | a builder keeping presence 1, origin 1, seasonal 1 → the same GeoJSON; second legend `BirdLife range polygons` under `birdlife_range` |
| 3, Red List tracer | route 1 refuses a bird with no such file | Kori and woodpecker: borders are R−G 3–7, `isBorder` (`georef.ts:156`) wants ≥ 8, so only coasts are features; calibrate the tint per page. Sage Grouse: rank basins by score *and* support (finding 7). Thresholds frozen, all 47 maps re-traced |
| 4, listed places + caption | routes 1–3 all fail for a bird | the Brief's route 4; revise this section first |

### Rejected alternatives

- **Automatic fit to the basemap's coasts:** new feature classes for OSM colours; 10 dots already land within 3 px.
- **Separate script:** would copy decode, finishing, overlay and refusal handling.
- **Reusing `classify.ts`/`georef.ts`:** puts the 36 shipped traces at risk for nothing gained.
- **Nearest-colour match to the fill:** its colour varies with the basemap under it (147,199,138 on land, 112,184,101 on forest); unblending is exact.
- **The wide screenshots, or averaging both:** coarser, no new information.
- **A `method` column, or the new legend in `VOCABULARY`:** the first is a schema change, the second loosens Red List sidecars.
- **Fixing finding 7 now:** unused by any bird here; needs its own accuracy run.

### Order and release

1. Prototypes already copied to `$M/range-evidence/`.
2. Tests, then `datazone.ts` + the mode, then the re-trace proof. Then the kind with its tests. Then one bird at a time: sidecar, trace, overlay, comparison, dev load, profile, `ranges`, preview, dealer check.
3. Dev writes only with no CI run in progress and not 03:00–04:00 UTC. Before the merge only `load` writes to dev: no view refresh, no `content -- build` (CI plays dev). Each load precedes that bird's `ranges`.
4. Release order: merge → deploy → live smoke → dev snapshot → `main` built into dev → both refreshes → `content -- check` (expect 117 of 117) → e2e.
5. **H43** (H42's form; live already has the 36): load **only the 3 new files**, from `birdlife-ranges/built/`, each printing `replaced 0 row(s) with 1` and the report's km²; then build, both refreshes, check, three seeds. Guard `git diff --stat <merge> HEAD -- db/content src/clueGame scripts/content.ts` must be empty. Inputs check afterwards: 39 ids. Remind Danby of BirdLife's clause 7 (a free copy of the product), already his call.

### Open risks for the reviewers

1. **Zambia (Kori's anchor)** is 1,354 km² over the line. Shifting the 22-dot trace ±1 px keeps it at 5,549–7,000; 2 px south drops it (4,995). The fit's standard error is ~0.3 px. Dots are read and residuals settled **before** any area is computed, so the fit can't be tuned to Zambia. If the real trace still puts it under, the Brief's rule applies (anchor lost: bird left out).
2. **Brunei (woodpecker)** is 204 km² over the line, so it may flip. Either result is true to the assessment; a flip must only not be read as a regression.
3. **DataZone's range version isn't shown on the screenshots**, and the site answers this server 429, so it wasn't read. The evidence that it is the cited assessment's range is IoU 0.95–0.97. The factsheet slugs come from the December 2026 records; the screenshots show only `datazone.birdlife.org/species/f…`.
4. **Colour thresholds were chosen on the three images they're used on.** No held-out image exists; the support is the blend model, the flat sensitivity and the Red List comparison.
5. **Areas run 1.5–4 % under the Red List's fill** (edge anti-aliasing, thin parts). Accepted; only Zambia, Brunei and the Philippines sit near the line.
6. **`#range-map` isn't a real anchor** on DataZone's page; it opens the top. It exists to keep the citation separate.
7. **Layout constants fit one browser window.** A screenshot from another window size refuses and needs new constants.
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

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-12-12 07:17 UTC · **Baseline**: all checks exit 0 (340 unit, e2e 1424/1424, bot/deals/sets = Asia mission's final); 47-map re-trace: 41 GeoJSON byte-equal; dev = live (114 species, 36 traced ids). Helpers in `$M/tools`.
- 2026-12-12 07:38 UTC · **Architecture**: written; route 1 holds for all three birds on Danby's closer screenshots (IoU 0.95–0.97 with the refused Red List fills), routes 2–4 and caption not built. Lead's checks: fit redone from the 10 points per bird (`$M/range-evidence/refit.py`: max 0.019°, 0.130°, 0.042°); overlays looked at (fill followed, hatching and pink out); Arunachal forest beside the woodpecker's Himalayan strip is basemap, not fill (pixels). No code changed.
- 2026-12-12 07:51 UTC · **Fable review**: APPROVE_WITH_CHANGES, 3 MUST-FIX (3 Kori control pixels misread ~3 px; Kori marginal forest missing; IoU ≥ 0.90 must not refuse), for Revision. Lead's checks: the 3 dots at 20× confirm it (ring centres Conakry x ≈ 184.2, Maputo y ≈ 1141.5, Mogadishu y ≈ 486.0; Conakry 0.7 px off Fable's read, so re-read by hand); forest 1.5 marginal is in the record. No code changed.
- 2026-12-12 07:53 UTC · **Astra review**: APPROVE_WITH_CHANGES, 3 MUST-FIX, for Revision. Lead's checks, against code and docs: (1) `CONTENT_SOURCES.md:200` does ask more than a matching map: printed assessment id, or latest history row + capture date + no later assessment at Crossref/DataCite; the design leans on overlap alone. Settle it with that evidence, not by refusing Danby's screenshots. (2) real: `load` commits DELETE + INSERT in its own transaction (`trace-range.ts:263-279`), the one-credit check only runs in `content`; refuse mixed kinds in `parseTraceFile`. (3) = Fable's MUST-FIX 3. No code changed.
- 2026-12-12 08:03 UTC · **Gemini review**: APPROVE_WITH_CHANGES, 2 MUST-FIX, for Revision. Lead's checks, against code: (1) real: `pathData`/`writeOverlay` draw `fit` at the image's own origin, no offset, so a cropped overlay with a full-page fit sits 182 px low; pin one frame, and have S1 cover the overlay. (2) real but overstated, and its fix is too small: run through `raster.ts`, 1–2 px stripes die at the edge as elsewhere; only 3–4 px stripes parallel to it, and corner bits, survive. A 2 px pad still keeps them (outside the pad counts as mask); **pad ≥ 3 px** removes them and real fill still reaches the edge, so the edge refusal holds. SHOULD items: 3 real (`JournalSheet.tsx:102` says "Range maps: IUCN Red List", in Scope; `Terms.tsx` isn't, so for the Summary); 4 real (`rangeCredit` gives null without a citation); 1 not checked. No code changed.

## Summary
