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
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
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

- 2026-12-12 07:17 UTC · **Baseline**: all checks exit 0 (340 unit, e2e 1424/1424, bot/deals/sets = Asia mission's final); 47-map re-trace: 41 GeoJSON byte-equal; dev = live (114 species, 36 traced ids). Helpers in `$M/tools`.

## Summary
