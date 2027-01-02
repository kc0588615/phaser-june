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
