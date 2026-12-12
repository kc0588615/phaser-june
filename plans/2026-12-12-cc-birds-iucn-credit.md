---
mission: cc-birds-iucn-credit
project: critter-connect
branch: agent/cc-birds-iucn-credit
status: active
started: 2026-12-12 21:00 UTC
---

# Mission: credit the 3 DataZone-traced birds to their Red List maps

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


### Goal

Sage Grouse (115, id_no 22679503), Kori Bustard (116, 22691928) and Great Slaty Woodpecker (117, 22681585) credit their ranges exactly as the other 36 traced birds do. Under the Field Journal's range map each shows "Range traced from the IUCN Red List map (<its Red List map's citation>). Accessed <date>.", and nothing in the game shows their BirdLife DataZone factsheet citation any more. Their range shapes don't change at all.

### Why

The owner decided on 2026-12-12 (H43): "remove the birdlife citations. put iucn there instead", so all 39 birds are credited the same way. The shapes were traced from his BirdLife DataZone screenshots, but DataZone and the Red List show the same BirdLife range data (IoU 0.95–0.98 against the Red List maps, PR #102). The Red List map credits still begin "BirdLife International …", so BirdLife is still acknowledged.

### Scope

In:
- `db/content/animals/115-sage-grouse.json`, `116-kori-bustard.json`, `117-great-slaty-woodpecker.json`: replace `sources.birdlife_range` with `sources.iucn_range_traced` = `<redList.url>#geographic-range`, as every other traced bird has.
- `db/content/citations.json`: remove the three `datazone.birdlife.org/…#range-map` entries, and add the three `<redList.url>#geographic-range` entries in the same form as the other 36 (`accessed` = the date that bird's Red List map was downloaded; `cite` = its Red List map's citation, verbatim from its sidecar).
- The three ranges' `range_traced` credit (`legend`, `citation`; `redlist_url` is already right). `tracedRangeProblems` derives the credit key from the legend (`scripts/trace/traceFile.ts` `rangeKeyOf`) and compares the citation with `citations.json`, so the rows must read as a Red List trace with the Red List sidecar's citation. Produce the relabelled range files with the tracer, not by hand. For example, a screenshot-mode option that takes the credit from the bird's Red List map sidecar. The architect decides how. Put the new files in `/srv/critter-ai/agent-state/data/birds/birdlife-ranges/built/` under new names, and keep the current ones.
- Load the relabelled ranges on the dev copy and rebuild there.
- Docs that describe these three birds' credit or the live/dev counts: `CONTENT_LICENSE.md`, `docs/CONTENT_SOURCES.md`, `CONTEXT.md`, `docs/SHAPEFILE_BEST_PRACTICES.md`, `docs/DATABASE_SCHEMA.md`, `AGENTS.md`, as they apply. Record that no profile now credits `birdlife_range`, and that these three are traced from DataZone screenshots but credited to their Red List maps by the owner's decision (2026-12-12).
- A handoff item for the owner's live steps (below).

Out:
- The range geometry: same polygons, byte for byte, apart from the credit properties. Same km² (773390, 3524912, 2534038) and the same countries, realms and globe points.
- The website's Terms page (`src/site/pages/Terms.tsx`): the owner said no.
- Removing the screenshot tracer mode, the `birdlife_range` key or its checks. They stay supported but unused.
- Any `birdlife`-sourced facts or clues: only the range credit changes. If one of these three birds' profiles cites a DataZone factsheet for something other than its range, leave it, and list it in the plan's Summary.
- Every other animal.

### Definition of done

- `npm test`, typecheck, lint and `npm run content -- check` pass on the final commit. On dev, `content -- ranges` and `build` report no traced-range problem.
- On dev, `content -- check` still prints `Pool: 117 playable of 117 species, 5398 clues (3988 deductive), 748 facts.` and 0 errors, 0 warnings. If a count changes, explain why in the Summary.
- On dev, `range_traced` geometry for the three ids is identical before and after the reload (compare an md5 of `ST_AsBinary(geom)` per id). Only `legend` and `citation` changed.
- e2e: one seed per new bird (seeds 78 North America, 77 Africa and 72 Asia, as in H43). Each bird's Field Journal shows the Red List caption with its Red List map citation, and no DataZone text.
- **Handoff item for the owner** in `/srv/critter-ai/handoff/critter-connect.md`, in H43's form (WSL steps, in order):
  1. Check `version.txt` shows the merge commit or later.
  2. Take a fresh dump.
  3. `git checkout main && git pull --ff-only && npm ci`, then a `git diff --stat <merge> HEAD -- db/content src/clueGame scripts/content.ts` that must print nothing.
  4. Load the three relabelled files from `/tmp`, one at a time. Expect `replaced 1 row(s) with 1` and the same km².
  5. `content -- build`.
  6. Refresh both views, then `content -- check` with the exact expected line.
  7. Open each bird's Field Journal and check its caption.

  The loads replace rows already on live, so the order matters: say that loads come before the build, and that a build run between them fails `tracedRangeProblems`, which is harmless.
- The plan's Summary: the three old and new captions, the geometry check, and the counts.

### Decision rules

- The owner has decided the credit: don't reopen it. Don't add a caption or note saying the shape came from DataZone.
- Prefer the smallest change that makes the existing checks pass. Don't loosen `tracedRangeProblems` or `checkProfile`; the rows and profiles must satisfy them as they stand.
- The owner's standing rule for bird releases applies: test-script gaps and pre-existing failures don't block a release (ops `docs/decisions.md`, 2026-12-08).

### Notes

- Red List map sidecars, with the citations to use verbatim, are in `/srv/critter-ai/agent-state/data/birds/iucn-maps/`:

  | File | Citation |
  |---|---|
  | `distribution-map-T22679503A277362011.json` | "BirdLife International and Handbook of the Birds of the World 2025" |
  | `distribution-map-T22691928A246077557.json` | "BirdLife International and Handbook of the Birds of the World 2023" |
  | `distribution-map-T22681585A241500854.json` | "BirdLife International and Handbook of the Birds of the World 2007" |

  The profiles' `redList.url` values already match these assessments. The tracer refused these maps (`traces/*.refused.txt`), so don't trace from them; take only their credit.
- The current range files are `birdlife-ranges/built/datazone-<id>-<name>-close.geojson`. Their properties now read `legend: "BirdLife DataZone map (resident)"` and the factsheet citation. The 36 Red List traces' legends read like `Extant (resident)`.
- Live has these three rows loaded with the DataZone credit (H43, 2026-12-12). Live and dev `range_traced` are byte-equal for all 39 ids. Agents never write to live.
- `src/clueGame/profiles.ts`: `TRACED_RANGE_KEY`, `BIRDLIFE_RANGE_KEY`, `rangeCreditKey`, `tracedRangeProblems`. Also `src/clueGame/citations.ts` `FULL_CITATION_KEYS`.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

From `ce0a5d35` (= `origin/main` `bb3e4e35` + mission start; live `version.txt` = `bb3e4e35`), 2026-12-12 21:02–21:23 UTC. `node_modules` installed by runner; no migrations here (schema baseline `db/schema.sql`). `M=/srv/critter-ai/agent-state/missions/cc-birds-iucn-credit/`.

**Guards: worktree's `.env.local` points at live `phaser_june` as `postgres` (its header comment says dev copy; it isn't). Never run a DB script or the e2e without `$M/dev.sh`** (asserts `critter_dev/phaser_june_dev`). Live reads only through `$M/live-ro.sh` (`critter_reader`). Runner `$M/baseline.sh`, exit codes `$M/baseline-status.txt`: all 0.

| Check | Command | Result | Output in `$M` |
|---|---|---|---|
| Typecheck, lint | `npm run typecheck`, `npm run lint` | exit 0 | `baseline-typecheck.txt`, `baseline-lint.txt` |
| Unit | `npm test` | exit 0: 367 tests, 366 pass, 0 fail, 1 todo (the todo prints a failure trace: known tracer limit C9) | `baseline-test.txt` |
| Preview | `npm run content -- preview` | 0 `PROBLEM`, 0 `cite warn` | `baseline-preview.txt` |
| Ranges | `$M/dev.sh npm run content -- ranges` | exit 0, rewrote nothing | `baseline-ranges.txt` |
| Check | `$M/dev.sh npm run content -- check` | `Pool: 117 playable of 117 species, 5398 clues (3988 deductive), 748 facts.` `0 errors, 0 warnings.` | `baseline-check.txt` |
| Screenshot tracer | each `built/datazone-*-close` screenshot traced again | `TOTAL same=9 diff=0` (GeoJSON, `traced_on` aside; overlay; report): today's code still gives the loaded files | `baseline-datazone-compare.txt` |
| Website build | `npm run site:build` | exit 0 | `baseline-site-build.txt` |
| E2E | `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $M/dev.sh npm run e2e:fresh` | exit 0, **1502/1502**, seed 7 (Hairy Frog, Pale Chanting-goshawk escaped, Addax, Okapi), 15 m 49 s | `baseline-e2e.txt`, `e2e-baseline/report.json` |
| Captions | `$M/dev.sh node $M/tools/journal-shot.mjs <out> <name>…` | below | `baseline-journal.txt`, `journal-baseline/*.png` |

Not run: `npm run e2e:site` (website out of scope; build only), and seeds 78, 77, 72: the last mission played them on this same code and content (`../cc-birds-listed-ranges/`, its plan's Release 2.9). All three birds found; only test-script failures: the hints invariant (e), paging coverage, hint timeouts, and the Next dev badge covering a board cell on 77 and 72 until it was turned off.

**Captions now:**
- Sage Grouse: "Range traced from the BirdLife DataZone map (BirdLife International (2026) Species factsheet: Centrocercus urophasianus). Accessed 12 Dec 2026. datazone.birdlife.org."
- Kori Bustard: same, "… Ardeotis kori). …". Great Slaty Woodpecker: same, "… Mulleripicus pulverulentus). …"
- The target form, Great Hornbill: "Range traced from the IUCN Red List map (BirdLife International and Handbook of the Birds of the World (2016) 2006). Accessed 7 Dec 2026. iucnredlist.org."

**Database before** (`$M/tools/credit-state.sql`, `baseline-state-dev.txt`; `$M/tools/content-hash.sql`, `baseline-content-hash.txt`). Dev = live on both, byte for byte; dev unchanged after the run.

| id_no | md5 of `ST_AsBinary(wkb_geometry)` | km² | legend, `traced_on` |
|---|---|---|---|
| 22679503 | `1349f686b769335f4e33698f3edb2e8e` | 773390 | BirdLife DataZone map (resident), 2026-12-12 |
| 22691928 | `4240457268b7d8eccb9148d2e368700f` | 3524912 | same |
| 22681585 | `c313fb8f7dadf34d9b0a582b1518111f` | 2534038 | same |

The other 36 rows: md5 `7d2628b808da66cca6b45928b653f121`. One row per bird, codes 1/1/1.

**Found, for the architect:**
- The geometry column is `wkb_geometry`; the brief's `geom` is shorthand.
- DataZone is cited only for the range: 6 clues (2 `geography` per bird), 0 facts, no `birdlife` key in the three profiles. So the build changes those 6 clues' `source_url` (and source), nothing else.
- **`accessed`: the server's PNG times aren't always the download day.** Sage Grouse PNG 2026-12-06, its batch records 2026-12-06. Kori 2026-12-07, its batch 2026-12-07. Woodpecker PNG 2026-12-08 03:31 UTC, but every sibling in that batch records **2026-12-07**, the owner's download day (Decisions of the Asia, Oceania and South America plans).
- The journal's general line reads "Range maps: IUCN Red List and BirdLife International.": a general acknowledgement, not a factsheet citation. Architect to say whether it stays.
- `tests/clueGame/rangeCredit.test.ts` builds its DataZone profile from a fixture, so `birdlife_range` stays tested with no profile using it; its line 148 comment ("the Kori's (116) real entry") goes stale.
- No `PROBLEM` in `main`; handoff has nothing open or to pick up (last number used: **H43**).

## Architecture

Read on `5f643ac8` (code = `origin/main` `bb3e4e35`). `B=/srv/critter-ai/agent-state/data/birds`, `$M` as in Baseline. The relabel below was prototyped with the repo's own parsers in `/tmp` (removed): geometry text byte-identical for all three, refusals as listed.

### Findings

1. **High · Deleting the three DataZone entries in this PR takes the caption off live until the owner's build.** The deploy bundles `citations.json` (`src/lib/contentCitations.ts:4`); live's rows keep citing `…#range-map` until the build, and with no entry `renderCitation` gives null (`citations.ts:74`), so `rangeCredit` is null (`pool.ts:140-143`) and the journal draws no caption (`JournalSheet.tsx:72`). Breaks the repo's Release order 3 (`docs/CONTENT_SOURCES.md:261`: "Never delete an entry while a live row may still cite its page"); the South America plan's review caught the same thing (its Fable M1, the Ground Woodpecker). **Fix:** this PR adds the three Red List entries and **keeps** the three DataZone ones; the pickup of the owner's live item deletes them (Follow-up). Differs from the Brief in timing only: an uncited entry never reaches a player (`pool.ts:87-92` renders cited pages only), nothing warns about one (F15, `citations.test.ts:118`), and `…/118945926#geographic-range` is one today. Lead: record under Decisions.
2. **Medium · Re-tracing can't meet "only `legend` and `citation` changed".** `featureCollection` stamps `traced_on` with today's UTC date (`trace-range.ts:165`), so any run after 2026-12-12 moves it. It would also need Natural Earth, and `writeTrace` first deletes `<base>.*` in `--out` (`:238-239`), i.e. the files the Brief says to keep. **Fix:** relabel the built file; don't trace again.
3. **Medium · No check sees a wrong or missing range caption.** `content -- check` covers facts and hand-written clues only (`validatePool.ts:47-56`), and these 6 clues are generated; `scripts/e2e.mjs` never reads the range caption. So the e2e seeds prove the birds play; the caption's proof is `journal-shot.mjs` plus a search of the served pool (Proof).
4. **Low · Two docs rules break for these birds:** "`built/` holds exactly one `.geojson` per id" (`SHAPEFILE_BEST_PRACTICES.md:128`) and "the live load list names each Red List trace `distribution-map-T…A….geojson`" (`:170`, `:208`). The next bird mission builds its load list from that rule and would look in `traces/` for three files that don't exist. Fixed in Docs.
5. **Low · `DATABASE_SCHEMA.md:9` is already stale:** live has held 39 traced birds since H43, not 36.

Fine as they are, no change: `checkProfile` (`profiles.ts:360-364`), `tracedRangeProblems` (`:456-478`), `checkCitations`, `FULL_CITATION_KEYS` (`citations.ts:31`, holds both keys), the loader, the table. They accept the target state as they stand.

### 1 · The relabel: a `credit` mode

```
npm run trace -- credit <geojson> --png <Red List map png>     → <geojson base>-redlist.geojson, beside the input
```

Same shape as `measure <geojson> --png <png>`. No database, no image read: only the PNG's name and the sidecar beside it.

- **`creditRedList(json, map: MapId, sidecar: Sidecar)`**, new, pure, in `scripts/trace/traceFile.ts`. Query: returns the same FeatureCollection with three properties set on each feature. `parseTraceFile(json)` runs first, so the input must be a loadable trace.

  | Property | From |
  |---|---|
  | `citation` | the sidecar's, verbatim (`parseSidecar`) |
  | `legend` | the sidecar's legend label whose `VOCABULARY` codes are the trace's (`BIRDLIFE_RANGE_CODES`, 1/1/1): `Extant (resident)` on all three |
  | `redlist_url` | `parseMapFileName`'s. The 36 carry it, DataZone files don't. The loader ignores it; the table generates its own (`db/schema.sql:109`) |

  Everything else, geometry included, is carried over.
- **`credit(file, png)`**, the command in `scripts/trace-range.ts`: reads both, calls the above, writes, prints id, legend, citation and path. Reuses `readSidecar`, `parseMapFileName`, `parseSidecar`, `option`. Plus the mode in `main`, `USAGE` and the header comment.
- **`rangeKeyOf`'s comment** (`traceFile.ts:22`): the map a row is *credited* to, not always the one traced. Logic unchanged.
- **Refuses** (exit 1, writes nothing): a file `parseTraceFile` refuses; one that isn't a DataZone trace (a Red List trace, or a file already relabelled); a PNG whose SIS id or assessment isn't the trace's; a sidecar that's missing, malformed or has no citation; a legend with no extant, native, resident class.
- **Profile agreement** isn't checked here: `tracedRangeProblems` already refuses another assessment, kind or citation at `ranges` and `build`.

New files in `$B/birdlife-ranges/built/`; the current three stay (they're the rollback):

| Input | `--png` (`$B/iucn-maps/`) | Output |
|---|---|---|
| `datazone-22679503-sage-grouse-close.geojson` | `distribution-map-T22679503A277362011.png` | `datazone-22679503-sage-grouse-close-redlist.geojson` |
| `datazone-22691928-kori-bustard-close.geojson` | `distribution-map-T22691928A246077557.png` | `datazone-22691928-kori-bustard-close-redlist.geojson` |
| `datazone-22681585-great-slaty-woodpecker-close.geojson` | `distribution-map-T22681585A241500854.png` | `datazone-22681585-great-slaty-woodpecker-close-redlist.geojson` |

**Who reads the changed fields:** `legend` → `rangeKeyOf` (`content.ts:107`), the codes check (`traceFile.ts:46-53`), the loader's printout, `measure`'s `classes=` line. `citation`, `redlist_url` → `tracedRangeProblems` only. The overlay and report are written by a trace, not by `credit`. Codes stay 1/1/1, so the key `(id_no, presence, origin, seasonal)` and the one-row rule hold. The app reads none of it: both views take `range_polygons` (id, presence, geometry; `db/schema.sql:142-145`), and no query under `src/` names `range_traced`.

**Provenance stays on record outside the game:** the relabelled file's name, `map_file` (`datazone-….jpg|png`), `fit` and `traced_on`; the original GeoJSON, report and overlay; the screenshot and its sidecar (DataZone citation); the docs below. The database row alone no longer says it: accepted, the docs name the three ids.

**Proof the geometry didn't move:**
- File, per bird: `cmp <(sed 's/.*"geometry"://' old) <(sed 's/.*"geometry"://' new)` is silent (one line, one feature each), and `diff` of `jq -S '.features[].properties'` shows `citation` and `legend` changed, `redlist_url` added, nothing else.
- Dev after the load: `$M/tools/credit-state.sql` against `baseline-state-dev.txt`: same `geom_md5`, km², codes, `traced_on`; same md5 for the other 36.
- Dev after build and refresh: `$M/tools/content-hash.sql` against the baseline: only the `species_deduction_clues` and `range_traced` lines differ, counts equal. `ranges` rewrites no profile.

### 2 · Dates and entries

Rule: the day the bird's batch records, as its siblings' entries do; not the PNG's mtime, which is the copy onto the VPS.

| Bird | `accessed` | Evidence |
|---|---|---|
| Sage Grouse | **2026-12-06** | H28's reply: North America done 2026-12-06. All 7 siblings: 2026-12-06. PNG copied 12-06 17:15 UTC |
| Kori Bustard | **2026-12-07** | H28's reply: Africa, 2026-12-07. All 7 siblings (first maps): 2026-12-07. PNG copied 12-07 04:15 UTC |
| Great Slaty Woodpecker | **2026-12-07** | All 6 Asia siblings, and that plan's S1 decision: 2026-12-07. The set was downloaded twice (H28 reopened 12-07, first set deleted); the second was copied 12-08 03:31 UTC = 12-07 21:31 at the owner's UTC−6, so 12-07 either way |

Each new entry goes straight after its assessment's entry (37 of 37 do), keys `accessed`, `cite`, as the other 36:

```json
"https://www.iucnredlist.org/species/22679503/277362011#geographic-range": { "accessed": "2026-12-06", "cite": "BirdLife International and Handbook of the Birds of the World 2025" }
"https://www.iucnredlist.org/species/22691928/246077557#geographic-range": { "accessed": "2026-12-07", "cite": "BirdLife International and Handbook of the Birds of the World 2023" }
"https://www.iucnredlist.org/species/22681585/241500854#geographic-range": { "accessed": "2026-12-07", "cite": "BirdLife International and Handbook of the Birds of the World 2007" }
```

In each profile, `sources.iucn_range_traced` = that same URL, in `birdlife_range`'s place (second key, as in all 36). Captions become "Range traced from the IUCN Red List map (BirdLife International and Handbook of the Birds of the World 2025 | 2023 | 2007). Accessed 6 | 7 | 7 Dec 2026."

### 3 · What changes, what stays

| Changes | What |
|---|---|
| `db/content/animals/115-sage-grouse.json:268`, `116-kori-bustard.json:301`, `117-great-slaty-woodpecker.json:270` | the source key and page |
| `db/content/citations.json` | +3 entries, after the assessment entries at `:2579`, `:2603`, `:2620` (none removed yet) |
| `scripts/trace/traceFile.ts`, `scripts/trace-range.ts` | `credit` (above) |
| `tests/trace/load.test.ts` | RC tests (§6), before the code |
| Built rows | 6 clues (one realm, one country clue per bird): `source_key`, `source_url`. Nothing else |
| Docs | §4 |

| Stays, on purpose | Why |
|---|---|
| `JournalSheet.tsx:102`, "Range maps: IUCN Red List and BirdLife International." | A general acknowledgement, not a factsheet citation; true of all 39 birds |
| `citations.json:2560, 2592, 2625` (DataZone entries) | Finding 1; deleted in the Follow-up |
| `sources.json` ids 17, 20 | Both tier 1; `birdlife_range` stays supported. Notes aren't shown to players, and unchanged rows keep `content_sources`' hash |
| Everything under `src/` | Nothing needs it, and an empty `src` diff is the docs' condition for building a branch into dev (`SHAPEFILE_BEST_PRACTICES.md:67`) |
| `rangeCredit.test.ts` | Its DataZone profile is a fixture; `:148`'s comment stays true until the Follow-up |
| `db/schema.sql`, `db/analysis/`, `scripts/e2e.mjs`, `Terms.tsx`, older plans | Don't name these credits, or are history |

No unused-citation check exists. Cache: the pool is `max-age=60, stale-while-revalidate=600` (`app/api/clue-game/pool/route.ts:13`), so a browser can show the old caption for up to 11 minutes after the build. The owner's last step says: if it's the old one, wait and reload.

### 4 · Docs

| File:line | Says | Must say |
|---|---|---|
| `AGENTS.md:57` | refused map → `trace -- screenshot` | add: then `trace -- credit`, which credits it to the bird's Red List map |
| `CONTEXT.md:144` | credited to the map it was traced from, either kind | every traced bird is credited to its Red List map; three (Sage Grouse, Kori Bustard, Great Slaty Woodpecker) were traced from DataZone's |
| `CONTENT_LICENSE.md:20, 43` | `birdlife_range` items and ranges | add: no profile credits it today |
| `CONTENT_LICENSE.md:33` | "every range traced from a DataZone map, shows its factsheet's full citation" | false now: every `birdlife` or `birdlife_range` item does; the three ranges (115–117), traced from DataZone screenshots, show their Red List map's citation, which names BirdLife International (owner, 2026-12-12). BirdLife's terms still apply to them |
| `CONTENT_LICENSE.md:42` | `iucn_range_traced` = traced from the Red List map | add the three exceptions, pointing to `:43` |
| `docs/CONTENT_SOURCES.md:15, 248` | `birdlife_range` described as in use | add: no profile credits it today |
| `docs/CONTENT_SOURCES.md:166` | the three are `birdlife_range` | traced from DataZone screenshots, credited `iucn_range_traced` (owner, 2026-12-12) |
| `docs/CONTENT_SOURCES.md:203` | "credit the factsheet with its access date" | that holds for a `birdlife_range` credit; the owner chose the Red List map's credit for these three. Conditions (1)–(3) for using a screenshot stay |
| `docs/CONTENT_SOURCES.md:214` | a DataZone trace sets `birdlife_range` | or, relabelled by `trace -- credit`, `iucn_range_traced`, as all three do |
| `docs/SHAPEFILE_BEST_PRACTICES.md:84-90` | five commands | add `credit` |
| same, `:118`, `:130` | credit is `birdlife_range` | step 5: `trace -- credit`, load the `-redlist` file, `sources.iucn_range_traced`, `accessed` = the Red List PNG's download date; without a Red List map to credit, `birdlife_range` |
| same, `:128` | one `.geojson` per id in `built/` | one trace per id, plus its `-redlist` copy, the one to load |
| same, `:170`, `:208` | load list by credit: `traces/` or `built/` | 115–117 credit `iucn_range_traced` but load from `built/…-redlist.geojson` |
| `docs/DATABASE_SCHEMA.md:9` | 36 on live, 39 on dev | 39 on both, all credited to Red List maps, 3 of them traced from DataZone screenshots |
| same, `:210-217` | `legend` says which map the row was traced from; `citation` is the traced map's | which map it's *credited to*; name the three ids; no row has the DataZone legend once live is loaded |
| same, `:225` and the "lines are as … left them" note | `trace-range.ts:348`, `:325` | the new line numbers and mission |
| `docs/research/birds-candidates.md:359` | credited `birdlife_range` | add: since 2026-12-12 credited to their Red List maps |

True as they stand: `SHAPEFILE…:3, 74, 163, 166`, `DATABASE_SCHEMA:164, 193`, `CONTENT_SOURCES:26, 170`, `AGENTS.md:58`.

### 5 · Order, failures, rollback

Dev: 3 loads → `ranges` → `build` → both refreshes → `check`. Live: deploy → dump → 3 loads → `build` → refresh → `check`.

| State on live | Players see | Refuses |
|---|---|---|
| Deployed, nothing loaded | the DataZone caption, as today (Finding 1; without the kept entries: no caption) | `build`, `ranges`: the rows are still `birdlife_range` |
| 1 or 2 loaded | same (the app never reads `range_traced`'s credit) | same, naming the birds left; `build` asserts before its first DELETE (`content.ts:185-186`), so nothing changes |
| 3 loaded, not built | same | only a checkout older than the merge |
| Built | the Red List caption | nothing |
| Built before the deploy | no caption: the old app lacks the new entries | nothing. Only the item's step 1 (`version.txt`) prevents it |

- A load is one transaction per bird; a refused one leaves the old row. Expect `replaced 1 row(s) with 1`, then `Extant (resident): 773390 km², 4772 points` (Kori 3524912, 2264; woodpecker 2534038, 4273).
- The refresh changes nothing: the views read geometry and presence only. The Brief lists it, so it stays in the item; skipping it breaks nothing. On dev it proves the maps didn't move.
- Dev runs ahead of `main` until the merge: CI on another branch plays these rows without the new entries, so the three captions are missing there. No check reads them.
- **Rollback, dev or live:** load the three kept `…-close.geojson`, then `build` from `bb3e4e35`. No refresh. The deployed app still renders the DataZone caption, because its entries are kept. On dev, `content-hash.sql` must then equal `baseline-content-hash.txt`: the build rewrites `species` and `content_sources` with the same rows.

**Follow-up, in the live item's "After your reply (agents)":** check live read-only (dev = live on `credit-state.sql` and `content-hash.sql`; no `datazone` in the live pool), then one small PR deletes the three `…#range-map` entries and makes `rangeCredit.test.ts:148` use `citedPages` directly. No deploy needed: the entries are unused by then.

### 6 · Tests

Refusals and an untouched geometry aren't visible in the game, so `creditRedList` gets isolated checks in `tests/trace/load.test.ts` (it covers `traceFile.ts`), written and seen red before the code:
- **RC1** the geometry, or a property other than `citation`, `legend`, `redlist_url` (`traced_on`, `map_file`, `fit`, codes), changes; or the input object is mutated.
- **RC2** the output doesn't load, or its key isn't `iucn_range_traced`.
- **RC3** another bird's map, or another assessment of the same bird, is accepted.
- **RC4** a Red List trace, or a file already credited, is accepted.
- **RC5** a sidecar whose legend has no extant, native, resident class (only `Possibly Extinct`, or an unknown label) is accepted.

`parseSidecar` already covers a blank citation. The CLI isn't unit-tested: its three runs and two refusals (another bird's PNG; the `-redlist` file as input) go into `$M`.

**Main proof, on dev:**
- E2E seeds 78 (North America), 77 (Africa), 72 (Asia): each bird dealt and found.
- `$M/dev.sh node $M/tools/journal-shot.mjs <out> "Sage Grouse" "Kori Bustard" "Great Slaty Woodpecker" "Great Hornbill"`: the three captions of §2, the hornbill's and the general line as in Baseline, with screenshots.
- The served `/api/clue-game/pool/` holds no `datazone` (any case). No profile cites a `birdlife` page for a clue or fact, so 0 is the right count; this covers every screen at once.

### Rejected alternatives

- **`screenshot --credit`** (re-trace with the Red List credit): Finding 2; more code for the same polygons.
- **A `load --credit` option:** no relabelled file to keep or compare, and the owner would pass the credit by hand on live.
- **Change the screenshot sidecars or their format:** destroys the record of the true source.
- **`rangeKeyOf` maps the DataZone legend to `iucn_range_traced`:** loosens the check for every later trace.
- **Name the files `distribution-map-T…A….geojson`:** fits the old load-list rule, but claims the PNG was traced.
- **A provenance property in the new files:** `map_file` already is one.
- **Delete the DataZone entries now:** Finding 1.

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **§5 builds the branch into dev before the merge on one of the three conditions `docs/SHAPEFILE_BEST_PRACTICES.md:67` sets.** §3 keeps the empty `src` diff, but there is no snapshot, no tested restore and no line in the PR. The only way back is §5's "load the kept files, then `build` from `bb3e4e35`": a second checkout, never run. If the mission stops before the merge (a review or CI failure), dev holds `iucn_range_traced` rows that `main` credits `birdlife_range`, so every other branch's `ranges` and `build` on dev refuses (`scripts/content.ts:105-109`) until someone runs that untested restore. Fix: before the first dev load, with no CI e2e in flight, snapshot the four build tables + `range_traced` + the content hash and dry-run the restore (the last mission's `tools/snapshot.sh`, `restore.sh`, `dev-*.sql`, repointed to `$M`); say so in the PR.

MISSED:
1. Counts the Brief scopes, stale like Finding 5's `:9`: `docs/DATABASE_SCHEMA.md:27`, `:337`, `:410` ("36 on live, 39 on dev").
2. `docs/DATABASE_ACCESS.md:52` lists each trace mode's database use; `credit` (none) is absent. `docs/DATABASE_SCHEMA.md:276`, `:296` cite `trace-range.ts:373`, `:80`, which move with `:225`'s.
3. `CONTENT_LICENSE.md:19-20`: the table puts a profile's `range` under BirdLife's terms only when it credits `birdlife_range`. After the swap, 115–117's `range` falls to the IUCN row alone, against §4's own `:33` text ("BirdLife's terms still apply to them"). `:20` must name those three ranges, not only say no profile credits the key.

SHOULD-CONSIDER:
1. Drop `redlist_url` from `creditRedList`: nothing reads the file's (the loader ignores it, the table generates it, `db/schema.sql:109`). The file diff is then exactly `legend` + `citation`, the Brief's words, and RC1 gets simpler.
2. RC2: assert `citation` is the sidecar's and `legend` is `Extant (resident)`. As listed, no RC fails a relabel that writes the wrong citation; only dev's `build` would, later.
3. `src/clueGame/profiles.ts:247`, `:448-449` ("the map it was traced from") go stale as `traceFile.ts:22` does. `src` must stay untouched here, so put them in the Follow-up PR.
4. §2: drop the UTC−6 line. By it Africa's batch (04:15 UTC = 12-06 local) would be 12-06, not 12-07. "As the batch's siblings record" is enough, and the three dates hold on it.
5. Follow-up: a pickup session can close the item and skip the PR; file an issue for the deletion when the live item is written. Path in §3: `src/app/api/clue-game/pool/route.ts:13`.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. §5 lacks a tested rollback before modifying shared dev. A failed or stalled mission would leave `main` unable to run `ranges` or `build`. Before the first load, snapshot `range_traced` and all four content tables, verify restoration including both materialized views, and document the rehearsal in the PR (`docs/SHAPEFILE_BEST_PRACTICES.md:67`).

SHOULD-CONSIDER:
1. Make live rollback explicitly restore database credits before reverting to an app version lacking the new citations.
2. Verify live geometry hashes against the baseline before declaring the migration complete.
3. Track deferred citation deletion in a dedicated follow-up issue.
4. Limit the documented credit exception to these three birds unless the owner authorizes it for future traces.

## Architecture review (Gemini)

VERDICT: APPROVE

MUST-FIX: none (no additional blocking issues beyond the pre-merge dev snapshot/restore item already raised by Fable and Astra)

SHOULD-CONSIDER:
1. Clear `<base>-redlist.geojson` in `writeTrace`'s pre-run cleanup ([trace-range.ts:237-239](file:///srv/critter-ai/worktrees/cc-birds-iucn-credit/scripts/trace-range.ts#L237-L239)). Because `credit` writes `<base>-redlist.geojson` alongside `<base>.geojson` in `built/`, a future re-run or refused retry of `trace -- screenshot` would remove `<base>.geojson` while silently leaving a stale, loadable `-redlist.geojson` behind.
2. In `creditRedList`, refuse a matched 1/1/1 sidecar legend row with `hatched: true` and a `citation` containing `Accessed` (plus safe `Object.hasOwn(VOCABULARY, ...)` lookup). `credit` bypasses `checkLegend` ([legend.ts:192-193](file:///srv/critter-ai/worktrees/cc-birds-iucn-credit/scripts/trace/legend.ts#L192-L193)), and `parseSidecar` ([legend.ts:65](file:///srv/critter-ai/worktrees/cc-birds-iucn-credit/scripts/trace/legend.ts#L65)) omits the `Accessed` guard that `parseScreenshotSidecar` ([datazone.ts:85](file:///srv/critter-ai/worktrees/cc-birds-iucn-credit/scripts/trace/datazone.ts#L85)) and `renderCitation` ([citations.ts:76](file:///srv/critter-ai/worktrees/cc-birds-iucn-credit/src/clueGame/citations.ts#L76)) enforce.
3. Update the `range_polygons` row count in [DATABASE_SCHEMA.md:28](file:///srv/critter-ai/worktrees/cc-birds-iucn-credit/docs/DATABASE_SCHEMA.md#L28) (`243 on live, 246 on dev, 2026-12-12`) alongside the other stale live/dev counts.
4. In the Follow-up PR (keeping `src/` untouched here), extend `validatePool` ([validatePool.ts:47-56](file:///srv/critter-ai/worktrees/cc-birds-iucn-credit/src/clueGame/validatePool.ts#L47-L56)) to require a rendered `pool.citations[url]` entry for traced-range clues so `content -- check` automatically catches Finding 3 (missing range captions after a mis-ordered deploy/build).

## Revision notes

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

- **The three DataZone `citations.json` entries are removed after the owner's live build, not in this PR** (2026-12-12; timing differs from the Brief's Scope, outcome doesn't). The deploy ships `citations.json` before his build; with the entries gone, live would show those three maps with no credit until he builds (`pool.ts:92`, `JournalSheet.tsx:72`; `docs/CONTENT_SOURCES.md` Release order 3 forbids it). Unused entries never reach a player. The live item's pickup deletes them; tell the owner in the Summary and that item.
- **Relabel the built files (`trace -- credit`), don't trace again**: a new trace moves `traced_on`, and the Brief allows only `legend` and `citation` to change.

## Log

- 2026-12-12 21:23 UTC · Baseline: every check exit 0; E2E 1502/1502 (seed 7); pool 117/5398/748; dev = live; `.env.local` points at live, so guards set up in `$M`.
- 2026-12-12 21:31 UTC · Architecture: `creditRedList` relabel mode, dates 12-06/12-07/12-07, doc inventory, order and rollback. Lead checked the caption path, `traced_on`, sidecar citations and Red List URLs against code and data; plan file only, no code run on a DB.
- 2026-12-12 21:41 UTC · Fable review: APPROVE_WITH_CHANGES, 1 MUST-FIX (snapshot + tested restore before the pre-merge dev build, `SHAPEFILE_BEST_PRACTICES.md:67`), 3 missed doc spots, 5 SHOULD-CONSIDER; keeping the DataZone entries until the live build confirmed right. Lead checked the MUST-FIX and the doc lines against the repo: real. Left for the Revision stage. Plan file only, no DB.
- 2026-12-12 21:41 UTC · Astra review: APPROVE_WITH_CHANGES, 1 MUST-FIX (same as Fable's: snapshot + tested restore before the first dev load; adds that the restore must cover both materialized views), 4 SHOULD-CONSIDER. Left for the Revision stage. Plan file only, no DB.
- 2026-12-12 21:47 UTC · Gemini review: APPROVE, no MUST-FIX beyond the shared snapshot + restore item; 4 SHOULD-CONSIDER (a refused re-trace leaves a stale `-redlist` file; `credit` skips the hatched and `Accessed` guards; `DATABASE_SCHEMA.md:28` counts; a caption check in the Follow-up). Lead checked all four against the repo: real. Left for the Revision stage. Plan file only, no DB.

## Summary
