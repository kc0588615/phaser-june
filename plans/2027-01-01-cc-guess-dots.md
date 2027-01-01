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

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

2027-01-01, `agent/cc-guess-dots` `35a74ed9` = `origin/main` `5b75f844` + this plan. `$S` = `/srv/critter-ai/agent-state/missions/cc-guess-dots`.

- Packages were installed at the mission's start; no tracked file changed. No migration: the repo has none, and this mission changes no data. `.env.local` points at live `phaser_june`: read only here.
- `npm run typecheck` 0; `npm run lint` 0; `npm test` 329 pass, 0 fail. Logs `$S/baseline-{typecheck,lint,test}.log`.
- **E2E: the full run wasn't repeated.** From `357189ae`, which cc-group-mode verified today (all eight parts, 4441/4441), to this branch only Markdown differs. Artifact `/srv/critter-ai/agent-state/missions/cc-group-mode/e2e-final/`.
- The part `deals` ran here, to prove this worktree: 68/68, nothing not reached, no console errors (`$S/baseline/e2e-deals/report.json`).
- Not run: `npm run build`, `npm run e2e:site` (both passed in cc-group-mode's final verification).
- **Live before the change:** `version.txt` = `5b75f844` = `origin/main`, so the release ships only this mission. CI on that commit was still running at 21:13 UTC.
- Disk 5.5 GB free (88% used).

**What the dots can count.** The repo's balance bot, 200 rounds a pool, seed 44, with one line added to write out each round (`$S/scripts/seen.mjs`, `seen-report.mjs`; all pools in `$S/baseline/seen.txt`). "Scouted": hidden answers the `careful` player's moves reveal, of 20.

| Pool | Rounds that ask body / habits / habitat / range / life | Scouted a round | By category |
|---|---|---|---|
| Africa | 84 / 73 / 100 / 71 / 35% | 6.4 | 0.9 / 1.4 / 2.3 / 1.3 / 0.5 |
| Asia | 66 / 55 / 99 / 82 / 40% | 6.7 | 0.7 / 0.9 / 2.8 / 1.5 / 0.7 |
| North America | 62 / 81 / 100 / 50 / 75% | 7.5 | 0.8 / 1.4 / 2.5 / 1.1 / 1.7 |
| South America | 53 / 71 / 100 / **0** / 64% | 6.7 | 0.6 / 1.5 / 3.5 / **0** / 1.2 |
| Oceania | 49 / 87 / 100 / 56 / 44% | 7.0 | 0.6 / 1.9 / 2.8 / 1.1 / 0.7 |
| "Surprise me" | 48 / 61 / 97 / 95 / 27% | 6.9 | 0.6 / 1.0 / 2.8 / 2.0 / 0.5 |
| Mammals | 81 / 85 / 100 / 90 / 22% | 6.5 | 1.1 / 1.4 / 2.1 / 1.5 / 0.4 |
| Birds | **12** / 44 / 100 / 100 / 35% | 8.0 | 0.2 / 0.7 / 4.1 / 2.0 / 1.0 |
| Amphibians | 53 / 94 / 100 / 89 / 44% | 6.3 | 0.5 / 1.6 / 1.9 / 1.5 / 0.8 |

- **South America never asks a range question** (`--deals`: 0 in all 692 of its decks, `$S/baseline/deals-sa.txt`). A player who stays there can't fill that dot, so the brief's "every dot can be filled" holds only across places.
- **The turtle chapter never asks habits.** Its three boards ask habitat, body, range, range; then habitat and three range; then habitat, life and two range (`chapters.ts`).

**Rounds to one full set** at three right guesses a dot, median (90th percentile), `careful`'s rounds, 1000 sets. "Scouted only": a guess counts when a move reveals its cell, as the sparkle does. "And at the end": the guesses on cells still hidden count too when the round ends and the grid shows every answer.

| Pool | Every cell, 75% right: scouted only | and at the end | Every cell, coin flip: scouted only | and at the end |
|---|---|---|---|---|
| Africa | 9 (17) | 3 (6) | 13 (24) | 4 (9) |
| Asia | 9 (15) | 3 (6) | 12 (21) | 4 (8) |
| North America | 7 (12) | 3 (5) | 10 (17) | 4 (7) |
| Oceania | 10 (17) | 3 (6) | 14 (24) | 5 (8) |
| "Surprise me" | 13 (22) | 4 (9) | 17 (33) | 6 (11) |
| Mammals | 11 (24) | 4 (12) | 16 (35) | 6 (16) |
| Birds | 21 (46) | 8 (20) | 31 (67) | 11 (28) |
| Amphibians | 9 (17) | 3 (6) | 13 (24) | 4 (8) |
| South America | never | never | never | never |

- These players guess every cell before it is revealed. One who guesses half the cells, 75% right, needs 16 rounds in Africa (scouted only) or 5 (and at the end).
- **Random guessing is barely slower,** because a wrong guess costs nothing: 13 rounds against 9 in Africa. "Always No" is as quick as a coin flip: 39 to 50% of the scouted answers are Yes. So the count a dot needs doesn't by itself reward knowing.
- The model draws rounds apart from each other and lets a right guess beyond a full dot go to waste.

Pointers for the design (facts, no conclusions):

- **When an answer shows:** only a move's own clear next to a card that isn't ruled out scouts (`animalBoard.ts:476`), so a ruled-out animal's cells stay hidden until the round ends. Then the grid shows every answer with its guess right or wrong (`EvidenceGrid.tsx`, `data-guess`), and the card already counts all of them as "pencil guesses right" (`RoundEndSheet.tsx:83-88`, `:161`).
- **The sparkle** comes from the `scouted` log entries in an effect of `AnimalGame.tsx` (from `:344`), which also plays `sfx.calledIt`. After a reload it skips what the log already held, so nothing that must be kept can hang on it alone.
- **A guess stays in `session.pencil`** after its cell is scouted, and can't be changed then. `nameIt` scores guesses on cells still hidden; that stays as it is.
- **Counting once:** a finished round is kept under a key of its own, `critter-connect:round:v1:<board seed>:<mystery>`, and the totals are counted from those keys (`useFinishedRounds.ts`), so a reload, a second tab or a replay counts once. The running game is in the tab's storage, the finished ones on the device. `parseRound` drops keys it doesn't know without failing.
- **A saved game** is checked against the shape of a fresh one (`fitsShape`, `savedGame.ts`): a new required key in the session drops every saved round.
- **Room during a round:** the grid's corner, over "30 moves left", is the one place that is empty in every state: about 150 px wide and 35 to 40 px high at 390x844, about 80 px wide at 320 px. Under 560 px of height the menu button stands there (`Corner`, `AnimalGame.tsx`). The head row's heights are fixed by the E2E (`SIZES`, `panel.mjs:22`).
- **Colours taken:** gems orange, yellow, green, blue, black, purple (`game/constants.ts:9`); the theme's color-1 (green, a find), color-3 (the answer stamps), error (red) and notes (purple). `npm run lint` checks the theme's contrast.
- **The cells' gestures:** `holdCell` on the `td` (a 1 s hold; over 10 px of movement calls it off) and the button's click inside it. The cells have no `touch-action`; the name's button has `touch-pan-y` and captures its pointer. Rows wait while a finger is down and re-order just after it lifts (`useRowOrder.ts`), so a selection must be kept by animal and question, not by place.
- **Keys taken** on a cell: H, and Enter or Space for the tap. Arrows do nothing there now.
- **Ruled-out cells** are disabled buttons, and so can't take the keyboard's focus.
- **The E2E** taps cells with `element.click()` in most places, and with real touches through `scripts/e2e/drag.mjs`.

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

- 2027-01-01 21:13 UTC · Baseline: typecheck, lint and 329 unit tests pass; the code is the one cc-group-mode verified today (4441/4441), and the E2E part `deals` passes here (68/68). Simulated the dots: at three right guesses a dot, a set takes 7 to 13 rounds on most continents when only scouted guesses count, 3 to 4 when those still hidden count at the round's end too. South America never asks range and the turtle chapter never asks habits. Random guessing is barely slower than knowing. No code changed.

## Summary
