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

- [ ] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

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

## Summary
