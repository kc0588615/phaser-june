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
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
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

- 2026-12-12 21:23 UTC · Baseline: every check exit 0; E2E 1502/1502 (seed 7); pool 117/5398/748; dev = live; `.env.local` points at live, so guards set up in `$M`.

## Summary
