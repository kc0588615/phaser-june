---
mission: cc-guess-dots
project: critter-connect
branch: agent/cc-guess-dots
status: active
started: 2027-01-01 21:05 UTC
---

# Mission: cc-guess-dots: right guesses fill five category dots, and guesses can be dragged

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


Approved by the owner on 2027-01-01 ("i want you to design missions. and then run them"). Third of four in a chain; starts from `main` after cc-group-mode.

### Owner's words (2027-01-01)
- "getting pencil in guesses correct should be tracked on color pendent"
- "by color pendant, i meant something organic looking, that would arrange the gems in a manner [image] see image for inspiration."
- "dragging in the deduction grid should work, to select multiple guess at a time, touch and drag somehow with highlighting functionality to lock in."
- On the drag style: "i think we will need to discuss more... i am thinking your idea is good."

- Then: "do you think a crown would be better? i want something to show progress and inspire. maybe just color of the trivia categories so it could be dots?" Shown a crown, a pendant and dots side by side, the owner picked: **"dots only"**. So no crown, no pendant, no jewelry.

Sketch the owner saw (its "Dots" row is the one picked): `/home/critter-ai/.orca/chat-scratch/29bb7a03c10f76ff64fcf00dc22b62ea/progress-pieces-1.html`.

### Part 1: five dots
1. **One dot for each question category:** body, habits, habitat, range, life cycle. Not the gem colours: a gem's colour is its column's place, so a category's colour changes from round to round, and about half the rounds ask two questions of one category.
2. **Each category gets a colour of its own,** unlike the board's gem colours, with its icon (`CategoryMark.tsx`) always inside, so colour is never the only sign. Today categories have an icon and no colour. Use the colours for the dots only, not elsewhere.
3. **What fills them:** each pencil guess that turns out right fills part of its category's dot. A guess is judged only once its cell's real answer shows, as the sparkle is today, so the dots never tell more than the grid does. A wrong guess fills nothing and takes nothing away. Each cell counts once, also after a reload or with two tabs open.
4. **Progress:** the dots carry on from round to round on the device. Suggested: three right guesses fill a dot; when all five are full, that is one full set, counted in the field journal, and the dots start again. Simulate how long a set takes and set the number so that it takes a few rounds, not one and not twenty. Guessing at random must not be the fastest way.
   Continent rounds that ask each category (2,000 dealt): habitat 99%, habits 72%, body 63%, range 52%, life cycle 52%. So every dot can be filled. Check the group rounds and the turtle chapter too.
5. **Where:** small, in sight during a round where there is already room; on the round-end card, with what this round added; and in the journal, with the full sets. During a round they must not shrink the board or move anything, at any phone size the E2E checks. If there is no calm spot on a small phone, leave them out there.
6. **It should feel good:** a dot filling up is seen when it happens, and a full one and a full set a little more. Short and calm; still with reduced motion.
7. **No points.** Score, stars, Sharp eye and the rules stay as they are.

### Part 2: dragging guesses
1. **Select, then lock in** (the chat session's proposal, which the owner leans to): press a hidden answer cell and drag; every hidden cell the finger crosses lights up, across and down. Lift, and **Yes**, **No** and **Clear** appear next to the selection; a tap sets all of them at once. A tap elsewhere, Escape or a new drag drops the selection without a change.
2. Moving back over a cell takes it out again. Cells that show their answer and a ruled-out animal's cells are never selected.
3. What works today stays: a single tap cycles yes, no, blank; a one-second hold highlights purple; the photo slides to rule out; an animal's name opens its card. A drag starts only after a small movement, so none of them fires by mistake. Nothing scrolls or reorders under the finger.
4. Mouse and keyboard too: Shift with the arrow keys selects, Y, N and Delete set. The selection is announced. Every drag has a way to do the same by taps (WCAG 2.5.7), and the three buttons are large enough for a thumb.
5. The buttons cover no selected cell and don't move the board.
6. In the turtle chapter as well.
7. This part isn't final for the owner: keep it in its own module, so that another style (paint: the first cell's mark is copied; or a pen chosen first) can replace it. Don't build those.

### Rules
- Keep the live design; make only these changes. Few words.
- Saved rounds resume. The rules version changes only if a saved round would break.
- WCAG 2.2 AA, light and dark, reduced motion. No new library. No content or database change.

### Process
- Usual reviews: Fable, Astra and Gemini on the architecture; Astra on the code at the end.
- E2E under real touches (`scripts/e2e/drag.mjs`): drag across, down, back, off the grid; then a hold, a tap and a slide right after one. Full suite once at the end, then two `playtest` rounds.
- The `panel` part's 20 s hint check fails on GitHub (issue #122): parked, leave it alone.
- Artifact: `/srv/critter-ai/agent-state/missions/cc-guess-dots/e2e-final/`, with the dots on one page: empty, partway and full, in both themes.
- Release as usual: the owner prefers to judge the built thing. One handoff item: how the dots look and how fast they fill, and how the drag feels on a real phone, with the two other styles in a line each.

### Out of scope
Points for guesses, new modes, pictures, and the "corner match" idea, which the owner dropped.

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
