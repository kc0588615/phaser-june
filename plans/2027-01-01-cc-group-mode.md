---
mission: cc-group-mode
project: critter-connect
branch: agent/cc-group-mode
status: active
started: 2027-01-01 13:35 UTC
---

# Mission: cc-group-mode: pick an animal group, next to "Pick a continent"

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


Approved by the owner on 2027-01-01 ("i want you to design missions. and then run them"). Second of four in a chain; starts from `main` after cc-units-and-stats.

### Owner's words (2027-01-01)
"add animal categories selection in the main landing screen, next to the 'pick a continent' so that players select either game modes"
Earlier (2026-12-24): animal groups become the main mode, and continents stay as the alternate.

### Goal
From the landing screen a player can choose a continent or an animal group, and play either.

### Must do
1. **Two tabs over the list** on the globe screen: "Continents" and "Animal groups". Same rows, same look, on the phone and on desktop. Continents is the first tab at a first visit; after that the last one used. Real tabs for the keyboard and screen readers.
2. **Four groups:** Mammals, Birds, Amphibians, Turtles. Each row has its emoji, its number of animals and how many are found, as a continent's row has.
3. **A group's card**, like a continent's: who is in it, found or still to find, and Play.
4. **Turtles opens the turtle chapter** (its home, `/review/?chapter=turtles`), which nothing on the globe links to today. The badge earned shows on its row or card. No second turtle mode.
5. **Group rounds** for mammals, birds and amphibians: the same round screen and rules as a continent, dealt from the group's animals, with an address of their own beside `?place=` (and `?seed=`). A saved round resumes only for the group it was dealt for. Region questions use the whole world, as "Surprise me" does.
6. What a round gives away: the group is known, so the class is no secret there, but nothing else gets looser (`spoilers.ts` stays the only place that decides).
7. The averages of cc-units-and-stats show on a group's card as on a continent's.
8. What the globe shows on the groups tab: the simplest thing that isn't confusing. For example, a picked group's found animals only. Decide and record.

### Facts (counted on 2027-01-01 at 26043388; count again)
| Group | Animals | Different groups of five | Questions that can come up | Equally good decks, median |
|---|---|---|---|---|
| Mammals | 52 | 34 | 52 | 72 |
| Birds | 39 | 32 | 29 | 32 |
| Amphibians | 15 | 12 | 26 | 4 |
| Turtles | 11 (every reptile in the game is a turtle) | 5 | 26 | 16 |

Smaller groups with more than one group of five: frogs 12 animals (9), carnivores 11 (9), game birds 8 (6), even-toed hoofed animals 6 (2). Not in this mission; name what it would take in the Summary.

### Rules
- Run the balance bot for each group against the continents. If a group is clearly harder or easier, tune the draw, not the rules' numbers; if that isn't enough, record it for the owner.
- Amphibians have few decks, so questions repeat soonest. Say how often in the Summary.
- Continents, "Surprise me" and the turtle chapter play as before.
- Keep the live design. Few words. WCAG 2.2 AA, light and dark, from 320 px wide. No new library.
- No live database write and no content change. Requests never tell what a player found.
- The website's screenshots show the old landing screen: take new ones only if the site's own script does it in one step.

### Process
- Usual reviews: Fable, Astra and Gemini on the architecture; Astra on the code at the end.
- E2E: pick each group from the globe and play it; reload in the middle; both tabs by keyboard; the chapter from its row. Full suite once at the end, then one `playtest` round per new group.
- The `panel` part's 20 s hint check fails on GitHub (issue #122): parked, leave it alone.
- Artifact: `/srv/critter-ai/agent-state/missions/cc-group-mode/e2e-final/`.
- Release as usual. One handoff item: play one round of each group on the phone.

### Out of scope
New chapters, smaller groups, new content, the category dots, dragging, pictures, and the "corner match" idea, which the owner dropped.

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
