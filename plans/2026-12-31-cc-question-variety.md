---
mission: cc-question-variety
project: critter-connect
branch: agent/cc-question-variety
status: active
started: 2026-12-31 18:33 UTC
---

# Mission: cc-question-variety: every round can ask different questions

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


Approved by the owner on 2026-12-31 ("yes to both": start the mission, and look into the repeated photo requests).

### Owner's words (2026-12-31)
"oh, i did not know some facts were not incorporated in the continent play. why is that? i had assumed all the trivia and facts were used?"

### Goal
Replaying a group of five animals can bring new questions, so nearly every recorded fact gets used on the continents.

### Must do
1. **Vary the deck.** Today `dealClues` gives a set the same four questions every time, and `questionGroups` keeps only the first tag of a category per split (list order), so late tags lose. Instead, draw one of the decks that rank as well as today's best (same rank rule, tells all five apart, no two gems alike), with rarely usable questions likelier. Draw it from the seeded rng and from the set alone, never from the mystery: the deck must give no hint. Same seed, same round. No two rounds in a row on one trail with the same deck when the group has another.
2. **Eight drawings** in the current style: `activity:night`, `social:groups`, `covering:scales`, `covering:spines`, `habitat:marine`, `system:marine` (only "Surprise me" asks it), `birth:live`, `lifespan:medium`. Rules and reader tests: `docs/CONTENT_SOURCES.md#adding-a-drawing`.
3. **Two animals with no continent.** Livingstone's Flying Fox (45, Comoros) and the Hispaniolan Solenodon (49, Dominican Republic and Haiti) have `range.countries: []`, because `RANGES_SQL` in `scripts/content.ts` keeps a country only when 2+ animals share it. So the game deals them on no continent, though the globe lists 45 in Africa and 49 in North America. Fix the rule: an animal that would be left with no country keeps its own. Regenerate the profiles with the script, on the dev copy; only these two may change. Check that nothing shown in a round gives them away by their country.
4. **Repeated photo requests.** CI's `e2e` failed twice on PR #120 in the `requests` part (3962/3965, https://github.com/kc0588615/phaser-june/actions/runs/52964141340): some page loads ask for the same photo address once more. Find the cause first, then fix it: in the app if the app asks twice, in the test if the browser does it by itself (then compare addresses, not counts, and keep every check that a request tells nothing). Start from the PR's Release notes in `plans/2026-12-31-cc-continent-panel.md` and `/srv/critter-ai/agent-state/missions/cc-continent-panel/scripts/repeat-photos.mjs`. If the cause can't be found in one step's work, say so and make the test compare addresses. Also look at the part's known flake ("requests never stopped after ...", then a hung process).

### Rules
- Chapters keep their hand-chosen questions. The turtle rounds don't change.
- A saved round resumes with the questions it had.
- Difficulty stays: run the balance bot before and after, on every continent and the world. If careful, novice or random play moves by more than a few points, tune the draw, not the rules' numbers.
- No live database write. The new countries go live with the owner's content build.
- Requests never tell what a player found. WCAG 2.2 AA, light and dark. No new library, no saved history of questions.

### Facts (counted at 2f3d5872)
- 92 different groups on the continents, 122 deals. Each has 2 to 308 equally good decks, median 20. Listing them all took at most 16 ms a group on the VPS.
- Never asked on continents today (animals with it): birth:live 50, social:groups 28, activity:night 27, lifespan:medium 26, size:tiny 10, covering:scales 4, habitat:marine 3, covering:spines 2, system:marine 1.
- With equally good decks, all but size:tiny and system:marine can come up. Per 100 rounds, favouring rare ones strongly: lifespan:medium 7, covering:scales 4, social:groups 3, habitat:marine 3, activity:night 2, covering:spines 2, birth:live 2. `young:one` goes from 3 to 14, `young:few` from 25 to 14.
- With the two animals placed: Africa 36 animals, North America 22; every one can still be dealt. `region:caribbean` can then be asked; it has a map shape.
- Scripts and output: `/srv/critter-ai/agent-state/reviews/2026-12-31-unused-facts/` (copy a script into `scripts/` to run it with `node scripts/run-typescript.mjs`).

### Process
- Usual reviews: Fable, Astra and Gemini on the architecture; Astra on the code at the end.
- E2E: a group dealt many times brings different decks, each valid; full suite once at the end. Then one `playtest` round per continent.
- Artifact: `/srv/critter-ai/agent-state/missions/cc-question-variety/e2e-final/`, with the new drawings on one page and the before and after question counts.
- Release as usual. Handoff item for the owner: run the content build from WSL (exact commands), and judge the eight drawings.

### Out of scope
New facts, new question kinds, the witness notes, the turtle chapter, the website.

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
