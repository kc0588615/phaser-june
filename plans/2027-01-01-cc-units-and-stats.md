---
mission: cc-units-and-stats
project: critter-connect
branch: agent/cc-units-and-stats
status: active
started: 2027-01-01 07:02 UTC
---

# Mission: cc-units-and-stats: pounds and feet, still globe icons, and the player's averages

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


Approved by the owner on 2027-01-01 ("i want you to design missions. and then run them"). First of four, run in a chain: cc-units-and-stats, cc-group-mode, cc-pencil-pendant, cc-picture-pairs.

### Owner's words (2027-01-01)
- "animal icons on globe should not shift"
- "kg / lb metric to imperial" and, asked how: "switch in the menu"
- "running average, derived statistic of number of moves per continent, animal group, etc."

### Start from
This branch is cut from `agent/units-and-icons`, the chat session's unfinished work. Read its diff against `origin/main` first. Keep what is right, change what isn't. It has:
- `src/clueGame/units.ts` (`inUsUnits`: metric in a text to US, as the text is shown; the records stay metric), `src/components/clueGame/useUnits.ts` (the switch, kept on the device, off at first), a "Pounds and feet" row in the game menu, and every place found so far that shows a measurement going through `useUnits`.
- `subpixelPositioning: true` on the globe's markers.
- E2E checks in `scripts/e2e/journal.mjs` (lap `units`) and `scripts/e2e.mjs` (ux3 labels, both units). The commit message says how they ran.

### Must do
1. **Units.** Finish and check the above. With the switch on, no metric measurement shows anywhere a player reads (rounds, panel, card, journal, witness notes, log, a chapter's review, what a screen reader hears), and every label still fits at every size the E2E checks. Off, every text is as today. Chapter copy in `turtles.copy.json` isn't reworded. Three sentences give a count per square kilometer or hectare; they may stay metric, or be converted whole, but never half.
2. **Globe icons.** They don't wobble against the land while the globe turns. Cause, measured on the live site: each step of the spin is a `setCenter`, which ends a move, and MapLibre puts a marker on whole pixels at a move's end. Check it in the E2E: during the spin a marker stays within 0.5 px of where the map projects its place.
3. **Averages.** Keep a record of finished rounds on the device and show, per continent and per animal group (mammals, birds, amphibians, turtles), and for all rounds:
   - average moves per find, and rounds found of rounds played ("12 of 15").
   - A lost round counts as played, never in the average moves. A find by name is a find; decide whether its moves count, and say so in the plan.
   - The animal group is the mystery's. "Surprise me" rounds count under their group and under all, and under no continent. Decide how chapter rounds count; the safest is under their group only.
   - Past rounds can't be counted: the journal kept only best moves and finds. Start from zero and say so in few words. Don't make up history.
   - Each round counts once, also after a reload or with two tabs open (see `saveSolve`, `mergeJournals`). Anything malformed in storage is dropped.
   - Store sums, not a growing list, unless the design needs the list.
   - Where: one calm place in the field journal, and one short line on the globe's continent card. Nothing new during a round. Nothing while a running round's group would be given away (`spoilers.ts`).

### Rules
- Keep the live design; make only these changes. Few words, calm screens.
- No rule, balance or content change. No live database write.
- WCAG 2.2 AA, light and dark. No new library. A request never tells what a player found.
- Never write unit tests after code. Prefer the E2E.

### Process
- Usual reviews: Fable, Astra and Gemini on the architecture; Astra on the code at the end.
- While working, run the E2E parts you touched; the full suite once at the end. The `panel` part's 20 s hint check fails on GitHub (issue #122): parked by the owner, leave it alone.
- Artifact: `/srv/critter-ai/agent-state/missions/cc-units-and-stats/e2e-final/`.
- Release as usual. One handoff item at most: what to look at on the phone.

### Out of scope
Group rounds (next mission), the pendant, dragging, pictures, and the "corner match" idea, which the owner dropped.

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
