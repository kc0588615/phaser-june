---
mission: cc-guess-dots
project: critter-connect
branch: agent/cc-guess-dots
status: done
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
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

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

Revised once after the three reviews; this section alone is the design. Checked in the code at `048990f3` (only this plan has changed since). Numbers: `$S/baseline/sets.txt` (script `$S/scripts/sets.mjs`), colours `$S/baseline/dot-colours.txt` (script `$S/scripts/dot-colours.mjs`; it takes the palette as JSON, without one it prints the sketch's), touch behaviour `$S/scripts/pointer-probe.mjs` and `short-drag-probe.mjs`. For the revision: `revision-probe.mjs`, `storage-probe.mjs`, `fold-check.mjs`, results in `$S/baseline/revision-probes.txt` (real input events in this server's Chrome).

### Findings

What gets in the way, worst first:

1. **Counting guesses at the round's end would pay for filling the grid without a thought.** With the new drag, two gestures fill all 20 cells. A coin flip on every cell then makes a set in 4 rounds, against 5 to 8 for a player who guesses what they scout and some of the rest (table in 2). On the same cells the better guesser is faster under either rule; what scouting adds is a limit, from the moves, on how many guesses can count. Fix: judge on scouting only.
2. **A touch drag over the cells is taken away by the browser, and a short one ends in a tap.** The cells have no `touch-action` (`EvidenceGrid.tsx:300`): a finger drag ended in `pointercancel` after one cell; with `touch-action: pinch-zoom` it reached every cell. And a drag of 11 to about 30 px still ends in a `click` on a cell, which would change its guess. Fix: that class on the cells that take a guess, and a drag swallows its own click.
3. **The reducer pencils a cell that already shows its answer** (`animalSession.ts:106-112` checks only the animal's mark). No button reaches it today. A selection left open while a move scouts one of its cells would, and the guess would be "right" afterwards. Breaks fail fast. Fix: one rule for "takes a guess", `canGuess` (9), in the reducer, the grid and the selection.
4. **Nothing kept today can carry the dots.** A finished round is kept only at its end, and its first end stands (`AnimalGame.tsx:303-310`, `useFinishedRounds.ts:15-19`). A round left halfway would take back a dot the player saw fill. The sparkle's effect skips what the log held before a reload (`AnimalGame.tsx:350-353`), so it can't keep the count either. Fix: a key for each right guess, written as it is judged.
5. **`EvidenceGrid.tsx` already holds two gesture machines** (the name's slide, `:58-157`; the cells' hold, `:158-181`) in 345 lines. A third inside it breaks SRP and the brief's "own module". Fix: a hook of its own, attached to the `<tbody>`, which stays mounted all round. The cells don't: a scouted one remounts (`:331`).
6. **Escape would do two things at once, or the wrong one.** `useEscapeKey.ts:7` listens on the window, so with the field guide at its lower stop one Escape would drop the selection and close the guide. And the menu, notes, journal and How to play don't take the focus as they open (`Sheet.tsx`, `AnimalSheets.tsx:262`), so a selection left open behind one would eat its Escape. Fix: the selection takes the key first and stops it there, and it never outlives a sheet's opening (9).
7. **`onPencil` takes one cell** and its message names one animal (`AnimalGame.tsx:455-461`). Fix: it takes a list.
8. **The word "dots" is taken**: How to play calls a hidden answer a dot (`AnimalSheets.tsx:273-274`). Fix: in the app's words the new ones are always "category dots".

What helps, and stays as it is: rows wait while a finger is down and keep the keyboard's focus when they move (`useRowOrder.ts:21-60`); `deviceStorage.ts` already keeps and retries what storage refuses; the sparkle's effect already tells a move from a round just loaded; the corner's empty space is real (118 px wide at 360, 148 at 390, 142 at md, 162 at lg; 78 at 320).

### Target design

#### 1. When a guess counts

Only when a move scouts its cell, in the same moment as the sparkle. Guesses on cells never scouted don't count, though the round-end grid shows them. *Arguable; the alternative is to judge those too at the round's end: sets come twice as fast, but filling the grid without a thought pays best.* Lost rounds, chapter rounds and group rounds count the same.

#### 2. How many, and overflow

**Two right guesses fill a dot.** `RIGHT_PER_DOT = 2`, one constant. Rounds to a set, median (90th percentile), bot `careful`, 1000 sets:

| Judged | A dot | Player | Africa | Asia | N. America | Oceania | "Surprise me" | Mammals | Amphibians | Birds |
|---|---|---|---|---|---|---|---|---|---|---|
| scouted | **2** | coin flip | 9 (19) | 9 (16) | 7 (13) | 10 (19) | 13 (25) | 11 (27) | 10 (19) | 21 (49) |
| scouted | **2** | 75% right | 7 (14) | 6 (12) | 5 (10) | 7 (13) | 9 (18) | 7 (20) | 7 (13) | 15 (38) |
| scouted | **2** | 90% right | 6 (12) | 5 (11) | 5 (8) | 6 (11) | 8 (17) | 6 (16) | 6 (11) | 12 (31) |
| scouted | 3 | 75% right | 9 (17) | 9 (15) | 7 (12) | 9 (17) | 12 (24) | 11 (25) | 9 (17) | 20 (45) |
| and at the end | 3 | coin flip, every cell | 4 (9) | 4 (8) | 4 (7) | 4 (8) | 6 (11) | 6 (15) | 4 (8) | 10 (27) |
| and at the end | 3 | 75%, what it scouts + 30% of the rest | 6 (11) | 5 (10) | 5 (8) | 6 (10) | 8 (15) | 7 (17) | 5 (9) | 14 (31) |

- Two meets "a few rounds" best: about one trail. A player who guesses only half of what they scout needs 9 to 13 on the continents; at three it would be 13 to 18. *Arguable: the brief suggested three. The device keeps the guesses, not totals, so changing the constant later recounts everything; a player's sets can then drop (say so in the handoff item).*
- **Overflow is lost.** A right guess on a full dot changes nothing. When the fifth dot fills, that is one set and all five are empty again. Carrying the surplus over would leave Habitat full for good.

#### 3. Random guessing

The rule in 1 respects both sentences: a wrong guess costs nothing, and the number of guesses that can count comes from the moves, not from tapping. How far it goes: while wrong guesses are free, a coin flip over the same cells still gets half the right guesses a perfect player gets, so it can't be made slower than about half as fast. Measured: a coin flip takes 1.3 to 1.6 times as long as 75% right, 1.4 to 1.8 times as long as 90%. "No" everywhere is as slow as a coin flip. More than that needs a penalty or a gate, which the brief rules out.

#### 4. Places that never ask a category

South America never asks Range, the turtle chapter never asks Habits. That dot stays empty there, the others fill and stay full, and no set comes until the player plays elsewhere. The dots are one collection for the whole device, so any other place or group fills it (the turtle chapter asks Range three times). One line in the journal says so, in general words, not per place: content can change.

#### 5. Storage and data flow

- **One key for each right guess:** `critter-connect:guess:v1:<boardSeed>:<mysteryId>:<animal id>:<tag>`; its value is when it counted, in ms. No total, no list. That is the whole guarantee for two tabs: a write holds one guess, so it can't carry another away. (Probe: two tabs writing at once kept 600 of 600 guesses this way, and 300 of 600 in one key a deal that each read, merged and wrote.) The same cell in both tabs is the same key, so it counts once.
  About 5 keys a round. 10,000 of them (some 2,000 rounds) take 0.7 of the 5 million characters a site may keep, and 40 ms to read and sort here.
- **The order they fill the dots in:** by time, then by the whole key as plain text (`<`, not `localeCompare`). Guesses one move judges share one time, so ties are usual. Checked on 200,000 random histories: a later guess never changes what earlier ones did, one guess more never takes progress away, and the order storage hands them over in doesn't matter. (So a clock set back can misplace a step, never lose one.)
- **`src/clueGame/categoryDots.ts`** (new, pure):
  ```ts
  export const RIGHT_PER_DOT = 2;
  /** When each right guess counted (ms), by `${deal}:${animal id}:${tag}`. */
  export type RightGuesses = ReadonlyMap<string, number>;
  export interface Dots { level: Record<ChargeCategory, number>; sets: number }
  /** What some of the guesses did themselves: the steps they filled, and the number of the last set one of them completed. */
  export interface Gain { filled: Record<ChargeCategory, number>; fullSet: number | null }
  rightCells(round, pencil): string[]                     // `${id}:${tag}`: scouted, and the guess was right
  foldDots(guesses, isMine?: (guess: string, at: number) => boolean): { dots: Dots; gain: Gain }
  dotsText(dots, filled?): string                         // the spoken label; on the card with what the round filled
  ```
  One pass: a guess fills a step of its dot, or nothing if that dot is full; the step that fills the fifth dot completes a set and empties all five. `gain` adds up what the `isMine` guesses did in that pass. So a set belongs to the round whose guess completed it, and a guess lost on a full dot is no gain.
- **`src/components/clueGame/useRightGuesses.ts`** (new): `{ guesses, moment, countRight(deal, cells, isLive) }`. `countRight` tries again what storage refused (`retryUnsaved`), writes the cells not kept yet, all with one time, and reads everything again. `moment` is the guesses it has just written when `isLive`, else null. Its first state is read at once (`useState(readGuesses)`): only the client-only game screen uses it, never the globe. A key of another shape, an unknown tag prefix or a bad time is left out.
- **`AnimalGame.tsx`**, in the sparkle's effect (`:345-375`): where it first sees a round, new or loaded, `countRight(deal, rightCells(round, pencil), false)`; where a move's right guess plays `calledIt`, `countRight(deal, <that move's right cells>, true)`. One reading of the log gives the sparkle, the sound and the dots. `deal` is `boardSeed:mysteryId`, now a const also used at `:310`.
- **What a round gained:** its own right cells (`rightCells` of the saved round; F1) kept with `at >= startedAt`, folded with all the others. `startedAt` is when this play of the round was dealt: one optional field of the saved game, beside `firstFind`, which is there for the same reason (`savedGame.ts:26-27`). `useAnimalSession` sets it at each deal and restores it; a save without it reads 0. It keeps an earlier play's guesses out of a replay's card.

| Case | What happens |
|---|---|
| Reload, mid-round or on the end card | all is kept already: nothing is written, played or said, and the card's gain is the same |
| Tab closed mid-move | the game resumes before the move; what it judged stays, and counts nothing when scouted again |
| The same round in two tabs (a copied tab) | the same cell counts once, different cells both stay |
| Different rounds in two tabs | both stay; each tab shows the other's at its own next right guess, round or load, as the averages do, without a moment |
| A replay (`?seed=`, a chapter's too) | what counted before adds nothing and isn't in its card's gain; only cells new to the deal count |
| Round left halfway | what was judged stays |
| Rounds finished before this release | nothing is known of their guesses: the dots start empty |
| Round saved before this release | it resumes (the session has no new field); its right, scouted guesses count on that first load, without a moment |
| Storage refuses | kept for the visit and tried again at every right guess and every round's start. After a reload the running round's guesses are counted again from its save; an earlier round's are lost only if storage still refuses when the page is left or reloaded |

#### 6. The five colours

Tokens in `globals.css`, `:root` and `:root[data-theme="dark"]` (the blocks the lint reads), used only by `CategoryDots.tsx`. The icon on the filled part is `--neutral-1` in both modes, so "icon on dot" and "dot on page" are one ratio. Contrast computed on neutral-1 / -2 / -3; distance is OKLab to the nearest gem or theme colour.

| Token | Light | on page | nearest taken | Dark | on page | nearest taken |
|---|---|---|---|---|---|---|
| `--dot-body` olive | `#4f5a00` | 7.51 / 7.27 / 6.83 | color-1 0.110 | `#b3b85a` | 8.90 / 7.68 / 6.69 | green gem 0.114 |
| `--dot-habits` brown, sand | `#8d5406` | 6.17 / 5.97 / 5.61 | error 0.162 | `#eab59a` | 10.38 / 8.97 / 7.80 | orange gem 0.115 |
| `--dot-habitat` deep cyan | `#0f5a74` | 7.68 / 7.43 / 6.98 | color-1 0.117 | `#5adcf5` | 11.65 / 10.06 / 8.75 | grey gem 0.145 |
| `--dot-range` indigo | `#2c3eb0` | 8.67 / 8.39 / 7.88 | notes-edge 0.156 | `#b4bcff` | 10.39 / 8.97 / 7.80 | grey gem 0.115 |
| `--dot-life` pink | `#96296f` | 7.39 / 7.15 / 6.71 | error 0.151 | `#ff94d8` | 9.40 / 8.12 / 7.06 | purple gem 0.161 |

- No two dots are closer than 0.110. *Arguable: the sketch's raspberry Body was 0.059 from the theme's error red and 0.088 from Life, its teal Habitat 0.029 from color-1. Body became olive, Habitat moved toward blue; brown, indigo and pink keep their hue.*
- **States, by shape:** empty = a ring (`control-edge`, 3.16 or more) with the icon in `neutral-7` (5.19 or more); partway = the lower half filled, a level edge across the icon; full = the whole disc. The dot is two stacked layers, the empty one and the filled one, and the filled one is cut by `clip-path: inset(<empty share> 0 0 0)`. So each half of the icon always stands on its own ground with its own colour.
- **Lint:** one line in `check-theme.mjs` `PAIRS`: each `dot-*` on `SURFACES`, minimum 3 (1.4.11). A missing token fails already. Distance from the gems is settled here, not checked by lint.

#### 7. Where the dots are

One component, `src/components/animalBoard/CategoryDots.tsx`: `CategoryDots({ dots, moment?, filled?, words? })`, a `role="img"` whose label is `dotsText`, e.g. "Category dots: Body 1 of 2, Habits 2 of 2, ...". Only the corner passes `moment` (8), only the card `filled`, only the journal `words`. It has no visible text by itself, so the E2E's "30 moves left and nothing else" stays true (`e2e.mjs:1169`, `chapter.mjs:665`).

- **During a round:** in `Corner` (`AnimalGame.tsx:141`), over the moves left, only when the menu button isn't there. Container classes the corner already uses: hidden under 7.25rem (116 px), 20 px dots from there (5 x 20 + 4 x 4 = 116, so the row has no side padding), 24 px from 8.5rem. Heights: 24 + 4 + 28 = 56 of 64 px; on short screens 24 + 4 + 20 = 48 of 52. So no size in `SIZES` changes.
  - **Shown:** 390x844 (24 px), 360x800, 360x640, 375x667, 375x568 (20 px), 844x390 and every window from md up (24 px).
  - **Left out:** phones about 357 px wide and under (320, 340, 351, 352), 375x548 (the menu button stands there), and a phone's corner once the round is over. There the round-end card and the journal show them.
- **Round-end card:** under "pencil guesses right" in the `beside` slot: the dots as they stand now, and under each the steps this round filled ("+2"; nothing for none).
  - Filled fewer steps than it had right guesses: one line, "A right guess counts once, when you scout it, if its dot isn't full." It is true of every reason there is: never scouted, a full dot, a replay.
  - Completed a set: "Full set number 3!", the number of the set its guess completed, so it is the same after a reload. Every player gets this line, also where the corner has no dots.
- **Journal:** a quiet card above "Your averages", always open: heading "Category dots", the five with their words, "3 full sets" (or "No full set yet"), and "Guess an animal's answer, then scout it. 2 right guesses fill a dot, five full dots make a set. Not every place asks about all five." (the 2 from `RIGHT_PER_DOT`). It tells nothing of the running round: only answers already showing count.

#### 8. The moments

- **Only `moment` plays anything:** the guesses this tab's last move has just earned (5), with their own gain. Whatever else changes the count (another tab, an old save, a reload, the next round) is drawn at once. So another tab's set is never celebrated here. A moment the component was mounted with doesn't play: turning the phone can mount the corner's dots again.
- **A step fills:** the level rises (600 ms) with one small pop. **A dot is full:** a larger pop and one ring that fades (900 ms). **A full set:** all five stand full for 2.4 s with one wave across them, then fall to the new count. These are CSS keyframes over the level already drawn (`0%, 80% { clip-path: inset(0) }`, 3 s), so they need no timer and no state.
- **Said:** the full set has a polite live region of its own in `data-spoken` (`AnimalGame.tsx:577`): "All five category dots are full: full set number 3! They start again." The move's message, the status line and `say` aren't touched.
- It runs beside the sparkle, off the same move, and the sparkle stays as it is. **No new sound:** `calledIt` already plays at that moment.
- **Reduced motion:** no rise, pop, ring or wave (the list at the end of `globals.css`); a full set stands still, full, for its 3 s and then shows the new count at once (`step-end`, as `.ev-scroll`).

#### 9. Dragging guesses

**Module:** `src/components/animalBoard/useCellSelection.tsx` (hook and bar in one file).

```ts
useCellSelection({ canGuess, rows, tags, covered, onGuess }: {
  canGuess: (key: string) => boolean;                 // `${id}:${tag}`, now
  rows: readonly number[]; tags: readonly string[];   // as drawn, for the arrow keys
  covered: boolean;                                   // a sheet is over the page: nothing stays selected
  onGuess?: (keys: readonly string[], value: 'yes' | 'no' | null) => void;
}): { lit: ReadonlySet<string>; handlers; /* for the tbody */ forget(): void; overlay: ReactNode }
```

The grid knows only this. Paint or pen-first would be another hook with the same four results (no overlay, `onGuess` while moving).

- **One rule for "takes a guess":** `canGuess(round, key)`, new in `animalSession.ts` and exported: the round is playing, the key is a cell's (not a question's `*:`), and `live` holds. The `pencil` action, the grid's buttons and this hook all use it.
- **The trail:** the cells in the order they were come onto. `visit(trail, cell)`: the cell it ends on, nothing; the cell before that one, the last step is taken back; any other, added. The lit cells are the trail's cells. So moving back takes cells out, and a loop over a lit cell changes nothing until it is retraced. Finger and keyboard share this one function.
- **Start:** a primary pointer (a mouse's main button) goes down on a cell with `canGuess`, moves more than 10 px *and* leaves that cell. Under that it is still a tap or a hold. Then the `<tbody>` captures the pointer. Between two events the line is sampled every 8 px (`elementFromPoint`), so a fast swipe skips no cell. Scouted cells, ruled-out animals, names and everything off the grid add nothing; lifting off the grid keeps what is lit.
- **The click after a drag is swallowed:** the lift of a short finger drag, or of any mouse drag, ends in a click. One flag, set when a drag begins, cleared at the next press; the `<tbody>`'s `onClickCapture` stops the next click that has it. Only a pointer's (`event.detail > 0`), so a key press after a drag that made no click still works. (Probe: 12 to 40 px, across and down, finger and mouse: both cells lit, no guess changed, no row picked, the next tap works.)
- **The hold** stays in the grid. When its second is up it calls `forget()`, so a later move starts nothing; over 10 px of movement calls the hold off, as today. **The name's slide and hold:** the press isn't on an answer cell, so the hook ignores it. Its `handlers` are `onPointerDown/Move/Up/Cancel`, `onClickCapture` and `onKeyDown`; `onPointerDownCapture` stays `useRowOrder`'s.
- **Touch:** `touch-pinch-zoom` on the cells that take a guess: no scroll, zoom with two fingers still works. A second finger is ignored, or starts a zoom, which cancels the drag.
- **Kept by key, shown if still possible:** `lit` is the trail filtered by `canGuess`, as `liveHighlights` does. A cell scouted or ruled out meanwhile goes dark and can't be set. Rows may re-order after the finger lifts and the light moves with its cell.
- **Look:** `bg-neutral-3`, a 2 px `neutral-10` ring (19:1 light, 14:1 dark) and `data-selected`. Purple stays visible under it.

**What ends a selection**, always without changing a guess, except the last:

| What | How |
|---|---|
| A press anywhere but on the bar | on the window, in the capture phase, primary pointers only. On an answer cell a tap does only that (the same flag swallows its click); elsewhere the press works as usual, so a swipe on the board isn't lost. A new drag starts with such a press |
| Enter or Space on a cell | the same as a tap there: it only ends the selection |
| Escape | on the window, in the capture phase, only while something is lit, and stopped there: an open guide stays (probe) |
| The focus lands elsewhere | `focusin` on the document: on anything but a selected cell, the bar, or the element that had the focus when the selection began. So Tab into the panel under the bar, onto a name, or a guide that takes the focus ends it. Rows that re-order give the focus back to the element that had it, which doesn't. Not `focusout`: Chrome fires it when a row is re-inserted (probe) |
| A sheet opens over the page | `covered`: the menu, the notes, the journal, How to play, a guide over the whole page (one const in `AnimalGame.tsx`, also used in `tickerHeld`). A press or the focus has nearly always ended it by then; but those sheets don't take the focus, and assistive technology can click without either |
| No cell of it can take a guess any more | also when the round stops: `canGuess` |
| The browser takes the pointer (`pointercancel`, also Android's Back swipe) | while dragging only |
| A guess is set | by the bar or by Y, N, Delete |

- **The bar:** Yes, No, Clear (the cc `btn` classes), each 44 px high and at least 56 wide, shown once the finger lifts (for the keyboard at once), also for one cell. It stands right above the questions, right-aligned to the answer columns: `absolute bottom-full right-0 z-20` in a `relative` wrapper round the table. It is outside the table, so it can cover no cell at any size, and it takes no room, so nothing moves. The hand isn't over it, and the field guide's lower stop doesn't hide it. *Arguable; the alternative is under the grid, nearer the thumb: it hides the board's top row and is itself hidden by the guide, and a phone on its side has no room there.*
  - **It covers the foot of the picture panel** while a selection is open: the notes button, Rule out / Bring back, the note chips, part of the status line; at 375x548 the whole 42 px panel. A tap anywhere else gives them back. `docs/CLUE_MATCH.md` says so.
  - At 375x548 it starts 2 px under the top of the page, so it has no padding of its own and its buttons' focus outline is inside them (`-outline-offset-2`).
  - Its buttons aren't in the Tab order (`tabIndex={-1}`, `aria-keyshortcuts`): the keyboard has Y, N and Delete, and Tab onto anything not selected ends the selection. After one is pressed the focus goes to the selection's last cell.
- **Setting:** one reducer action, `{ type: 'pencil'; cells: readonly string[]; value }`, skipping any cell where `canGuess` fails; a tap and the field guide send one cell. For several, the once-a-round message reads "Pencilled 3 guesses. Clear those colors next to their cards to see the real answers."
- **Keyboard**, handled only when the key's target is an answer cell, never on a name, and never with Ctrl, Meta or Alt (those stay the browser's, as for H): Shift+arrow goes to the next cell that takes a guess in that direction, skipping the others, and moves the focus; going back takes out. Y, N, and Delete or Backspace set the selection, or the focused cell when there is none. H stays, and leaves the selection as it is; plain arrows do nothing, as today. Ruled-out cells stay disabled and are skipped.
- **Spoken:** the button's label gains ", selected"; the cell gets no text, and no "yes" or "no" in its names (the E2E's `__cellWords` checks both). A live region in the hook says "3 selected", then "3 set to yes" or "3 cleared"; the bar is a group named "3 answers selected". The table's caption gains the keys.
- **Without dragging (WCAG 2.5.7):** tapping each cell gives exactly the same result, and the field guide has its Yes and No buttons. No extra mode.
- **Chapters** use the same `AnimalGame`, so they get it too. How to play gains one sentence each for the drag (with its keys) and the category dots under "More tips"; its key isn't bumped, so it doesn't open again for everyone.

#### 10. Rules version and docs

`ANIMAL_RULES.version` stays `055-2`: no rule, score or session field changes, and the saved game's new field is optional. Docs: `docs/CLUE_MATCH.md` (the corner, the grid, what the bar covers, round-end card, journal, what the device keeps, code table, the E2E list), `CONTEXT.md` (new: **Category dot**, **Full set**; one clause in **Pencil mark**), `AGENTS.md` (the new files, the new E2E part).

### E2E

A new part, `guesses` (`parts.mjs`, `e2e.mjs`, `scripts/e2e/guesses.mjs`; the drag in `scripts/e2e/selection.mjs`). `drag.mjs` gets a version for a path with corners, and `drag` becomes its one-leg case. The key's prefix, the two a dot and the order of the fold (time, then the whole key, `<`) are written out in the test, as `ROUND_PREFIX` is.

- **Dots, every move of a played round** (in `game` too, which already pencils every cell): the kept guesses are exactly the scouted right ones, and the dots show the test's own fold of them. A wrong guess changes nothing. Cells never scouted add nothing at the end.
- **Once each:** reload mid-round and on the card (the card's words the same, no animation, nothing said), a round left for the globe, junk under the prefix, storage refused and then working again, a saved round with right guesses, no kept ones and no `startedAt`.
- **Two tabs:** a copied tab on the same deal, a different right cell scouted in each: both kept. Guesses planted with one time at a set's boundary, in both storage orders: the same dots as the test's fold.
- **Whose gain:** guesses planted mid-round as another tab would write them, one of which completes a set: at this tab's next right guess nothing is celebrated or said, and the card has no "Full set". A right guess on a full dot: no "+", and the line. A replay: no "+" for what counted before.
- **Moments:** from a planted count one short of a set, one right scout: five full for about 2.4 s, then the new count; the card's "Full set number N!", the journal's count; the live region read by an observer set before the move, and the move's own message said too. Again with reduced motion, sampled each frame: nothing moves in between.
- **Places:** at every size in `SIZES` the heights as today, and the dots inside the corner clear of the moves, or absent where 7 says.
- **Drag, real touches:** across, down, back, an L, a loop and its way back, off the grid, fast, over scouted and ruled-out cells: exactly the expected cells lit, and no guess changed before a button. 12 to 25 px over a border, across and down: both lit, none changed. Yes, No, Clear each set all of them and nothing else. At every size, with all 20 selected: the bar on screen, each button 44 px high and the topmost thing at its middle, over no answer cell, board and rows where they were. Then a hold, a tap and a slide right after a drag; cancel; a second finger; a tap on a cell (its guess unchanged), Escape (an open guide stays open) and a new drag; with a mouse at 1280x800; once on the turtle board.
- **Scouted under a selection:** select, play the move through the dev bridge (`__cc.drag`, which neither presses nor focuses), set: the scouted cell keeps its guess, the others change.
- **Keyboard:** Shift+arrows out and back, past a ruled-out row, Y, N, Delete, the focus after, what is said; Enter ends it with no guess changed; Ctrl+N and Ctrl+Y aren't taken. It ends at Tab into the panel, on a name (Shift+Enter there then opens the guide, and one Escape closes it) and when the menu opens by a bare `click()`. It stays when the rows re-order, with the focus on a selected cell and, after a touch drag, on a name.
- **axe** in both themes with a selection open, on the card and in the journal. **Artifact** `dots.png`: the real component empty, partway and full, in both themes, on one page.

### Rejected alternatives

- **Judge never-scouted guesses at the round's end too:** faster, but filling without a thought pays best (finding 1).
- **Three a dot:** 7 to 12 rounds for a good guesser, 13 to 18 on the continents for one who guesses half of what they scout.
- **Only the first N guesses of a round count, or a column counts only if mostly right:** breaks "each right guess fills" or "takes nothing away", and needs explaining.
- **Carry overflow into the next set, or into another dot:** Habitat would always be full; "its category's dot" would be untrue.
- **One key a deal, merged at each write:** two tabs lose guesses (probe: half).
- **A field in the finished-round key:** loses rounds left halfway, and mixes two jobs in one record.
- **Stored totals:** two tabs overwrite each other, and a changed constant can't recount.
- **The kept guesses in the session:** a new required field drops every saved round.
- **A round's gain as the sets with its guesses less the sets without them:** credits it with a set another round completed.
- **Replays never count:** a shared `?seed=` link is a first play for whoever opens it.
- **The full set in the status line (`say`):** it replaces the move's own message, and short phones have no such line.
- **A ring that fills round the icon:** it is what the question heads use for gems.
- **Dots in the picture panel or at 14 px on a 320 px phone:** no free spot, or an 8 px icon.
- **A rectangle from the first cell to the last:** simpler, but it lights cells the finger never crossed.
- **Crossing a lit cell cuts the trail back to it:** one loop would lose what the finger has just lit.
- **A bar that follows the selection:** it would cover other cells, and a different place each time.
- **The bar in the Tab order:** Tab passes names and the panel first, where the selection must end.
- **A "select" mode for taps:** tapping the cells already does it.

### What the brief asks that can't be met as written

- "Every dot can be filled" is true only across places (4).
- Random guessing can be made slower, not slow, while wrong guesses are free (3).
- On phones under about 358 px wide or under 560 px high, the dots aren't in sight during a round (7). The brief allows this.
- Birds alone take 12 to 15 rounds a set: 12% of those rounds ask about Body.

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **A short finger drag ends in a click on a cell.** Design 9 relies on "after a capture, a mouse's click lands on the `<tbody>`", and the probe tried fingers only over a long drag. Probed here on the same page (`touch-action: pinch-zoom`, the `<tbody>` capturing after 10 px; this server's Chrome, 390x844 at 2x): a finger that moves 11 to 30 px across a cell's border and lifts gets `click` on the button under it (`b00` or `b01`), with or without the capture; from 40 px on there is none. So a two-cell drag that short lights both cells and then cycles one cell's guess: "no guess changed before a button" fails. The slop is the browser's and differs by device. Fix: once a drag has started, the hook swallows the click its lift makes (capture on the `<tbody>`, cleared at the next press), as the hold (`cellClick`) and the name (`skipClick`) already do. E2E: add a finger drag of 12 to 25 px over a border, across and down: both lit, no guess changed. (Probe: `/tmp/fable-probe/short.mjs`, the architect's page with a short path; temporary.)
2. **A keyboard selection ends only by Escape or a press.** Two results. (a) Shift+arrows, then Shift+Enter on a name: the field guide opens full screen over a live selection (`cardStop` starts `full`, no press happened). The first Escape then drops a selection nobody sees and the guide stays open: finding 6's fix turned around. (b) If the bar shows for a keyboard selection (the design doesn't say), Shift+Tab into the panel's strip puts the focus on Rule out / Bring back or a note chip fully under the bar: WCAG 2.4.11 (AA). Fix: the selection drops when the focus moves outside the grid and the bar (one `focusout` check in the hook; a tap on the bar stays inside). Add both to the keyboard E2E.

MISSED:
1. **Ties in the fold.** One move often scouts several cells, and one `countRight` stamps them with the same time. At a set's boundary their order decides what the next set starts with (Habitat then Body: the Habitat guess is lost on a full dot; Body then Habitat: the new set starts with Habitat 1). The design gives no rule, and the E2E folds by itself. State one in `dotsOf` (time, then key) and use it in the test.
2. **What the bar covers.** "The foot of the picture panel" is the notes button, Rule out / Bring back, the note chips and part of the status line; at 375x548 the whole 42 px panel. Acceptable while a selection is open, but the design and the docs should say so, and the bar needs a z-index over the panel's own (`z-10` menu button).
3. **The full set's words don't last.** `say` shows until the next event, and the same move's next one (an answer landing, a note, a release) replaces it; phones under 560 px have no status line at all. The round-end card's "Full set!" line is the one sign every player gets. The E2E should assert that line, and read the live region by observer, not poll the ticker.
4. **Finding 1 says more than the numbers.** At equal coverage a 75% guesser beats the coin flip under both rules (at the end 3 rounds against 4, scouted 7 against 9). What is true: judging at the end pays for filling the grid without a thought, and scouted-only limits everyone to what the moves show.

SHOULD-CONSIDER:
1. The Arguable calls stand, judged on their merits. Scouted-only: it is what the sparkle does (brief, part 1 item 3), and it keeps the dots apart from the pencil bonus, which scores only cells still hidden at a name (`scorePencils`); checked against `sets.txt`. Two a dot: right once scouted-only is chosen (three: 7 to 12 rounds). The colours: re-ran `dot-colours.mjs` on both palettes, all numbers match, the sketch's 0.059 / 0.088 / 0.029 too. The bar above the grid: yes, with MISSED 2. Say in the handoff item that a later change of `RIGHT_PER_DOT` recounts, so a player's set count can drop.
2. One rule for "takes a guess": the grid's `canGuess` and the reducer both use the exported `live`, and the `pencil` action refuses `*:` keys, which `live` accepts for question gems.
3. Y, N, Delete, Backspace and Shift+arrows pass when Ctrl, Meta or Alt is down, as H does (`EvidenceGrid.tsx:306`): Ctrl+N and Ctrl+Y stay the browser's.
4. The selected state adds no text inside a hidden cell's `<td>` and no "yes" or "no" word to its label: `__cellWords` (`e2e.mjs:331-335`) checks both on every move. ", selected" in the button's label is fine.
5. Small things for the steps: the bar's buttons use the cc `btn` classes (`CODING_STANDARDS.md`); the journal's sentence takes its number from `RIGHT_PER_DOT`; the dark tokens go in `:root[data-theme="dark"]`, the block `check-theme.mjs` reads; `useRightGuesses` stays on the client-only game screen (its `useState(readAll)` would mismatch on the prerendered globe).

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Concurrent writes can lose progress (§5).** Two tabs can read the same deal, add different cells and overwrite each other. Use atomic updates or independent cell keys. Cover retries after storage failures too.
2. **Progress needs deterministic ordering (§5).** Simultaneous guesses can produce different balances after a set resets. Define a stable tie-breaker using deal and cell identity.
3. **Round attribution is incorrect (§5–7).** Subtracting totals with and without a deal can credit several rounds for the same completed set. Replays also inherit earlier guesses. Attribute gains and set completions to the events that earned them.
4. **Short drags can change guesses before confirmation (§9).** The existing touch probe demonstrates this. A recognized drag must suppress its resulting click.
5. **Keyboard selection can outlive its interaction (§9).** Clear selection when focus leaves the grid and bar, preserving legitimate focus restoration during row reordering. Otherwise the overlay can obscure controls or intercept Escape behind a guide.

SHOULD-CONSIDER:
1. Define how revisiting a selected cell through a loop behaves. The proposed backtracking rule covers only immediate reversals.
2. Keep one eligibility rule for all guess entry points, excluding question headers and completed rounds.
3. Distinguish newly earned progress from correct guesses discarded because a dot was full.
4. Test concurrent writes with different correct cells in the same deal and equal timestamps at a set boundary.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Conflating storage sync/backfill with live move transitions causes false dot animations and false full-set celebrations** ([AnimalGame.tsx:583-586](../src/components/animalBoard/AnimalGame.tsx#L583-L586), [useAnimalSession.ts:98-145](../src/components/animalBoard/useAnimalSession.ts#L98-L145), [2027-01-01-cc-guess-dots.md:208-219,255-260](2027-01-01-cc-guess-dots.md#L208-L219)). Because `CategoryDots` and `AnimalGame` detect fills and full sets only by diffing `dotsOf(deals)` against the previous render: (a) if another tab completes a set while this tab is open, this tab's next `countRight` merges storage and jumps `dots.sets`, triggering the 2.4 s full-set wave and `"All five dots are full"` message on an unrelated single guess; and (b) on a pre-release saved round, `useAnimalSession` loads asynchronously (`getJson(POOL_URL)`), so `CategoryDots` mounts before the post-load effect backfills the save's already-scouted guesses and animates/announces on reload (violating §8). Separate live newly-counted move transitions from background storage sync and initial backfill, and animate/announce only the transition caused by the current live move's newly added cells.
2. **Selection and its capture-phase `Escape` listener still survive touch drags and modal overlays, and `<tbody>` includes animal name pills** ([AnimalGame.tsx:584,600-615](../src/components/animalBoard/AnimalGame.tsx#L584), [EvidenceGrid.tsx:231,266-279](../src/components/animalBoard/EvidenceGrid.tsx#L231), [useCardCover.ts:35](../src/components/animalBoard/useCardCover.ts#L35), [useEscapeKey.ts:4-10](../src/components/clueGame/useEscapeKey.ts#L4-L10), [2027-01-01-cc-guess-dots.md:145,274-281](2027-01-01-cc-guess-dots.md#L274-L281)). Relying on `focusout` outside `<tbody>` + bar misses two paths: (a) touch drags do not place focus inside `<tbody>`, so `focusout` never fires if focus later enters `RoundPanel` under the bar (WCAG 2.4.11) or opens a modal by keyboard; because `AnimalGame.tsx:584` leaves `onPencil` defined while `GameMenu`, `NotesSheet`, `JournalSheet`, `AnimalHowToPlay`, or full-screen `GuideCard` is open during `'playing'`, the capture-phase `window` `Escape` handler steals `Escape` from those modals; and (b) `<th scope="row"><button data-pill>` lives inside `<tbody>`, so `<tbody>`-level `focusout` and `onKeyDown` keep the selection alive on name pills (including `Shift+Enter` opening `GuideCard` at `half`/`beside`, where `useCardCover.ts:35` does not move focus) and expose name pills to `Y`/`N`/`Delete`/`Shift+Arrow`. Clear/disable selection whenever any modal overlay is open, listen to `document` `focusin` to drop whenever focus lands outside `td[data-hidden]` cells and the bar, and scope selection key handling strictly to answer cells.
3. **Calling `say(...)` on a full set suppresses the move's scout/release event in `status` and its `aria-live` region** ([AnimalGame.tsx:378-380,468-473,595-601](../src/components/animalBoard/AnimalGame.tsx#L468-L473), [StatusTicker.tsx:66](../src/components/animalBoard/StatusTicker.tsx#L66), [2027-01-01-cc-guess-dots.md:255](2027-01-01-cc-guess-dots.md#L255)). `status` renders `hinting ? hint.text : <LogText entry={latest} />` and feeds the sole event `<p aria-live="polite">` (`AnimalGame.tsx:596`). Calling `say` on a move that scouts a cell replaces that move's `scouted`/`released` `<LogText>` for both screen readers and the visual ticker, and `say`'s default `own = true` (`nowKind: 'urgent'`) forcibly unpauses a paused `StatusTicker` and drops its pending event (`StatusTicker.tsx:66`). Give the full-set announcement its own `<p aria-live="polite">` inside `data-spoken` (matching `teaching`, `roundEndAnnouncement`, and `boardStatus`), and if shown in the ticker, emit it as non-urgent (`own = false`) without replacing the move's scouted result.

SHOULD-CONSIDER:
1. **46 px top ceiling at `375x548`:** [RoundPanel](../src/styles/globals.css#L76) (42 px) + `pt-xxs` (4 px) under `<main class="... overflow-hidden">` ([AnimalGame.tsx:579-582](../src/components/animalBoard/AnimalGame.tsx#L579-L582)) leaves only 2 px above 44 px bar buttons; avoid vertical bar padding/margin and use inset focus outlines (`-outline-offset-2`) so the bar and its `:focus-visible` ring ([globals.css:309](../src/styles/globals.css#L309)) are not clipped.
2. **Guard the outside-press listener against non-primary pointers and active drags:** Ensure §9's `window` capture `pointerdown` drop listener ignores `!event.isPrimary` and only activates after a drag lifts (not mid-drag), so a second touch does not drop an in-progress drag.
3. **Preserve `useRowOrder`'s `onPointerDownCapture` on `<tbody>`:** [EvidenceGrid.tsx:231](../src/components/animalBoard/EvidenceGrid.tsx#L231) already binds `useRowOrder`'s `onPointerDownCapture` to freeze sliding rows under a finger; keep `useCellSelection`'s `handlers` off `onPointerDownCapture` (or compose both explicitly) so spreading `{...handlers}` cannot break row freeze.
4. **Omit `pl-xxs` on the corner dots row:** At 360 px the corner is 118 px wide and five 20 px dots with 4 px gaps take 116 px; applying `[data-moves]`'s `pl-xxs` (4 px, [AnimalGame.tsx:145](../src/components/animalBoard/AnimalGame.tsx#L145)) to the dots row would overflow by 2 px.
5. **Define `Enter`/`Space` with an active keyboard selection:** Clarify in §9 whether pressing `Enter`/`Space` on a cell while multiple cells are selected drops the selection or leaves it open after cycling that one cell.

## Revision notes

2027-01-01. Every claim was checked in the code; what a probe could settle was run (`$S/baseline/revision-probes.txt`). None rejected outright; partly taken ones say so.

**Fable, MUST-FIX**
1. Short drag ends in a click: fixed in 9 (one flag, `onClickCapture` on the `<tbody>`), finding 2, E2E. Probed from 12 to 40 px, finger and mouse.
2. Keyboard selection outlives its use: fixed in 9, "What ends a selection", by `focusin`, not the `focusout` proposed: Chrome fires `focusout` when a row is re-inserted, so a re-order would drop it.

**Fable, MISSED**
1. Ties: one order, time then key, in 5 and in the test's own fold.
2. What the bar covers: said in 9 and in the docs list; `z-20`.
3. The set's words don't last: the card's line is the sure sign (7), a live region of its own (8); the E2E reads it by observer.
4. Finding 1 reworded to what the numbers show.

**Fable, SHOULD-CONSIDER:** 1 taken (recount note in 2). 2 taken (`canGuess`, 9). 3 taken (9, Keyboard). 4 taken (9, Spoken). 5 taken (`btn`, `RIGHT_PER_DOT` in the journal's words, the dark block, client only).

**Astra, MUST-FIX**
1. Two tabs lose guesses: right, and reproduced (300 of 600 kept). One key for each guess instead of one a deal (5), which also takes out the merge. Retry after a refusal: the last row of 5's table.
2. Order: as Fable's MISSED 1.
3. Attribution: right. The fold itself says what each guess did, so a set is its completing guess's (5). Replays: `startedAt` in the saved game keeps earlier plays out of the card.
4. Short drags: as Fable's 1.
5. Keyboard selection: as Fable's 2; re-ordered rows keep it.

**Astra, SHOULD-CONSIDER:** 1 taken (the trail keeps repeats; a loop changes nothing until retraced, 9). 2 taken (`canGuess`). 3 taken (only filled steps show as "+", and one line for the rest, 7). 4 taken (E2E, Two tabs).

**Gemini, MUST-FIX**
1. Sync and old saves animate: fixed in 5 and 8. Only `moment`, the guesses this tab's move has just written, plays or speaks.
2. Selection behind sheets, and names inside the `<tbody>`: fixed in 9 (`covered`; `focusin` on the document; keys only on answer cells). Partly taken: the focus may also land on the element that had it before, a name included, or a re-order after a touch drag would drop the selection.
3. `say` hides the move's message: fixed in 8 with a live region of its own. Nothing goes to the status line, not even as a non-urgent event: the corner and the card show it.

**Gemini, SHOULD-CONSIDER:** 1 taken (no padding, inside outline). 2 taken (primary pointers only); a second pointer type pressing mid-drag does end it, which is harmless. 3 taken (`onPointerDownCapture` stays `useRowOrder`'s). 4 taken (no side padding). 5 taken: Enter and Space end the selection, as a tap does.

## Steps

Seven steps of work, then the final verification. One item is one session. "§1" to "§10" are the numbered parts of **Target design**: read the ones a step names, and the **Findings** they answer, before you start it. Line numbers are those of `048990f3`; search by name once code has moved. "Correction:" marks what the design misses against the code.

### How every step runs

`S=/srv/critter-ai/agent-state/missions/cc-guess-dots`. One heavy job at a time (2 CPUs). The database is the live one: read only.

- **Order inside a step:** write its E2E checks first, then the code. No new unit test.
- **No library from memory.** Next: `node_modules/next/dist/docs`. For UI work follow `GUI.md`.
- **(Q) Quick checks:** `npm run typecheck`, `npm run lint`, `npm test` (329 tests today), all exit 0.
- **(E) E2E,** only the parts the step names. Bash timeout 7200000 ms.

  ```sh
  df -h /      # under 1.5 GB free: rm -rf .next-e2e .next .test-dist e2e-artifacts/*
  CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_TIMEOUT_MIN=90 E2E_PARTS=<parts> npm run e2e:fresh > $S/e2e-step.log 2>&1; echo "exit $?"
  grep -E "FAIL|not reached|checks passed|part:" $S/e2e-step.log
  ```

  It must exit 0 with nothing "not reached". Measured here on 2027-01-01, in minutes: `game` 15, `panel` 10, `journal` 10, `card` 7, `chapter` 5, `groups` 5, `requests` 4, `deals` 2.
- **(A) Keep one intermediate artifact,** in place of the last one:

  ```sh
  r=$(ls -d e2e-artifacts/*-seed* | tail -1); [ -f "$r/report.json" ] && rm -rf $S/e2e-step $S/baseline/e2e-deals && mv "$r" $S/e2e-step && rm -rf e2e-artifacts/*
  ```

- **Too big?** Stop at the line marked **Split here** with (Q) and its E2E passing, and make the rest an item of its own.
- **Half-done states are named in the steps.** Nothing is released before the end.
- Anything you do otherwise than written: under **Decisions**, with the reason.

### Checklist

- [x] **S1. Drag over hidden cells, then Yes, No or Clear, by finger and mouse.** §9 but for what S2 takes; findings 2, 3, 5 and 7. First because the browser's own touch handling can break it, and because it is the part the owner hasn't settled.
  - **E2E first:** a new part `guesses`, between `groups` and `requests` in `scripts/e2e/parts.mjs` and `scripts/e2e.mjs` (its header lists the parts), in a new `scripts/e2e/guesses.mjs` with its own browser context and laps, on the model of `groups.mjs`. The drags go in `scripts/e2e/selection.mjs`.
    - `drag.mjs`: a version that takes a list of legs; `drag` becomes its one-leg case and its callers (`e2e.mjs`, `card.mjs`) stay as they are.
    - `panel.mjs:22`: export `SIZES`, to use here and in S4.
    - From the design's E2E list: all of **Drag, real touches** but Escape, and **Scouted under a selection** (`plannedBoard.mjs` gives a board where one known swap scouts chosen cells).
    - Write down each path's expected cells by hand. Read `data-selected` while the finger is still down, and every cell's `data-pencil` before and after.
  - **App:**
    - New `src/components/animalBoard/useCellSelection.tsx`.
    - `animalSession.ts`: `canGuess` exported; the `pencil` action takes `cells`. Its one caller is `useAnimalSession.ts:296`.
    - `AnimalGame.tsx:455`: `onPencil` takes a list of cells, with the message for several. The guide at `:588` sends one.
    - `EvidenceGrid.tsx`: the `relative` wrapper with the overlay, the handlers on `<tbody>` beside `onPointerDownCapture`, `data-selected` with its look, `touch-pinch-zoom`, `canGuess` for the buttons, `forget()` when the hold's second is up.
  - **Split here,** once a finger drag at 390x844 lights the right cells, the three buttons set them, and a tap, a new drag and a cancel drop them. The rest: mouse, every size with all 20 selected, the turtle board.
  - **Half-done until S2:** no keys, no Escape, nothing said, and a selection can stay open behind a sheet that was opened by keyboard.
  - **Check:** (Q); (E) with `guesses,game`, since `game` holds the taps, the hold, the slide and the sorting; (A). Look at a selection at 390x844, 375x548 and 1280x800, light and dark.

- [x] **S2. The selection by keyboard, what is said, and what ends it.** §9: the table "What ends a selection", the bar's focus, Keyboard, Spoken, the caption. Finding 6. Needs S1.
  - **E2E first:** the design's **Keyboard** bullet; Escape from **Drag, real touches** (an open guide stays); each row of the table that S1 left; axe in both themes with a selection open.
    - `scripts/e2e/keys.mjs` has no codes for letters, Delete, Backspace and Space, and no Ctrl: add them. `press` and `tabTo` stay as they are for the others.
    - **Correction:** `card.mjs:689-690` checks that no live line stands in the page, `[4, 0]`. The hook's own line stands in the grid, so in the page. Make it `[4, 1]` and change the check's name. That is safe: under a guide that makes the page inert nothing is selected. Empty the line when `covered`, or it is read again when the guide closes.
  - **App:** `useCellSelection.tsx`; `AnimalGame.tsx`: one const for "a sheet is over the page", given as `covered` and used in `tickerHeld`; the caption in `EvidenceGrid.tsx`.
    - *Note:* Enter and Space both reach a button as a `click` with `detail` 0. Ending the selection there, in the same `onClickCapture`, covers both keys in every browser, and a screen reader's click too.
  - **Check:** (Q); (E) with `guesses,card`, about 12 min; (A).

- [x] **S3. Each right guess is kept once on the device.** §1, and of §5 the key, the order, `rightCells`, `countRight` and the table. Finding 4. Nothing shows yet.
  - **E2E first,** in `guesses`, reading the keys themselves. The prefix is written out in the test.
    - A planned round where one move scouts a right guess, a wrong one and a cell without a guess: one key, with the deal, the animal and the tag. At the round's end the cells never scouted add none.
    - From **Once each:** reload mid-round and on the card, a round left for the globe, storage refused and then working (the model is `refuseRounds` in `averages.mjs`), and a save with right guesses but no keys, as one from before this release has.
    - **Two tabs:** a copied tab on the same deal, another right cell scouted in each: both kept.
  - **App:** new `src/clueGame/categoryDots.ts` (`RightGuesses`, `rightCells`); new `src/components/clueGame/useRightGuesses.ts`, on the model of `useFinishedRounds.ts` and `src/lib/deviceStorage.ts`; the two calls in the sparkle's effect of `AnimalGame.tsx`, and the `deal` const.
    - The globe must not import `useRightGuesses`: it is drawn on the server.
  - **Check:** (Q); (E) with `guesses`; (A).

- [x] **S4. Five category dots in the grid's corner.** §2, §5 (`foldDots`, `dotsText`), §6, §7 (the component, "During a round"), and the two sentences in How to play (§9, last point). Needs S3.
  - **E2E first:**
    - The test's own fold, in a new `scripts/e2e/categoryDots.mjs`: two a dot, by time and then the whole key, `<`. In `guesses` and in `game`'s loop over moves (from about `:2285`): the kept keys are the scouted right guesses, and the dots show the fold of them. `game` clears the storage at `:3140` and `:3200`, so read the keys afresh each time.
    - Junk under the prefix, and ties at a set's boundary planted in both storage orders.
    - **Places,** at every size in `SIZES`.
    - `dots.png`: the real component empty, partway and full, in both themes, on one page. Take `bundleSrc.mjs` and the app's stylesheet, as `drawings.mjs` does. The theme hangs on `:root[data-theme]`, so one page can't hold both: shoot each theme, then put the two pictures on one page.
    - `e2e.mjs:1044`: add "category dots" and the drag to `tipWords`.
  - **App:** `categoryDots.ts`; new `src/components/animalBoard/CategoryDots.tsx`; `Corner` in `AnimalGame.tsx`; the tokens in `globals.css` (both blocks); one line of `PAIRS` in `scripts/check-theme.mjs`; `AnimalSheets.tsx:272`.
    - Words that chapters may not show: heart, trail, score, points, streak (`chapter.mjs`, `TRAIL_WORDS`). It reads labels too.
  - **Check:** before the component, `foldDots` against the fold of `$S/scripts/fold-check.mjs` on its random histories, in a script in `$S`. Then (Q); (E) with `guesses,game,chapter`, about 25 min; (A). Open `dots.png`. Look at the corner at 390x844, 360x640, 844x390 and 320x720, light and dark.

- [x] **S5. The dots on the round-end card and in the journal.** §7 (the card, the journal), §5 (`gain`, `startedAt`). Needs S4.
  - **E2E first:** the design's **Whose gain**; the card's words the same after a reload; "Full set number N!", and the journal's count; a save without `startedAt`; axe on the card and the journal in both themes.
    - *Note:* for a replay open the `?seed=` address. A second `deal()` of `savedRounds.mjs` puts the first save back with its old `startedAt`, so it is a resume.
    - In "Whose gain", nothing is celebrated or said yet: check that half in S6.
  - **App:** `startedAt` in `src/components/animalBoard/savedGame.ts` and `useAnimalSession.ts`, wherever `firstFind` is set, kept and restored; the `beside` slot of `RoundEndSheet.tsx`; the card in `JournalSheet.tsx`, above `JournalAverages`.
  - **Check:** (Q); (E) with `guesses,card,journal,chapter`, about 27 min; (A). Look at a card with "+2" and a full set, and at the journal, at 390 and 320 px, light and dark.

- [x] **S6. The moments: a step, a full dot, a full set.** §8. Needs S5.
  - **E2E first:** the design's **Moments**, with and without reduced motion, and the rest of **Whose gain**: another tab's set isn't celebrated or said. Nothing plays after a reload, on the next round, or when the phone is turned.
  - **App:** `moment` in `useRightGuesses.ts`, through `Corner` to `CategoryDots.tsx`; the keyframes and the list for reduced motion in `globals.css`; the full set's live line in `AnimalGame.tsx`.
    - **Correction:** that line must be neither the first nor the last in `[data-spoken]`. `card.mjs:674` and `unitsRound.mjs` read the board's line as `:last-child` and the status line as `:first-child`. Put it just before the board's line.
    - **Correction:** the count in `card.mjs:690` becomes `[5, 1]`, and its name says five lines.
  - **Check:** (Q); (E) with `guesses,card`, about 12 min; (A). Watch one full set live at 390x844. Write the seconds of `guesses` into the Log. Over 360: look for laps that can share a load.

- [x] **S7. Words, docs and the release's tools.** §10. Needs S6. No code of the game changes.
  - **Docs:** `docs/CLUE_MATCH.md`, `CONTEXT.md` and `AGENTS.md`, as §10 lists; `guesses` goes into both `E2E_PARTS` lists. *Note:* §10 leaves out `.claude/skills/playtest/SKILL.md`, section 3: add the drag, the three buttons and the dots.
  - **Correction:** §10 leaves out the website's privacy page, which lists everything the game keeps on the device. Add "your category dots" to both lists in `src/site/pages/Privacy.tsx` (:15 and :49) and set its date.
  - **Correction:** `.github/workflows/ci.yml:64` stops the E2E job at 45 minutes. It takes about 33 today, up to 40 on a slow run, and this mission adds a part. Make it 60.
  - **For the release,** in `$S`, committed nowhere, on the models in `/srv/critter-ai/agent-state/missions/cc-group-mode/`:
    - `scripts/live-check.mjs <base>`: no dev bridge, a throwaway browser profile, one OK or BAD line a check, exit 1 on any BAD. Checks 1 to 6 under **The release** below.
    - `release-smoke.sh <merge commit>`: `S`, the addresses and the website's words changed.
    - `handoff-item.md`: see **The release**.
    - `scripts/play.mjs`, for the playtest: the old one pencils nothing. This one guesses before it scouts, by real drags and taps, from what the field guides say.
  - **Check:** (Q); `npm run site:build`, and `out/site/privacy/index.html` has the new words; `live-check.mjs https://play.critterconnect.org` gives BAD on 1 to 5 today. No (E).

- [x] **F1. The round-end card claims only what its own play got right** (Astra's code review, 1). `AnimalGame.tsx:169`: `gain` takes every guess of the deal kept since `startedAt`, so a replay in another tab adds to an older card when that one is loaded again.
  - **E2E first,** in `scripts/e2e/dotsOnCard.mjs`, beside **Whose gain**: finish a round in tab A, replay its deal in tab B by `?seed=` until a right guess A didn't make is kept, reload A: its card says the same words as before. It must fail on today's code.
  - **App:** a guess is this play's only if its cell is also among `rightCells(session.round, session.pencil)`; `startedAt` stays, for the plays before. Nothing new is stored.
  - **Check:** (Q); (E) with `guesses`; (A).

- [x] **F2. Tab after going back by keyboard ends the selection** (review, 2). `useCellSelection.tsx`, `extend` and `onFocus`: after Shift+Right and Shift+Left, `origin` is the cell just taken out, so Tab onto it ends nothing and Y sets the cell before it.
  - **E2E first,** in `scripts/e2e/selectionKeys.mjs`: Shift+Right, Shift+Left, Tab: nothing is selected, and Y sets the cell with the focus and no other. It must fail on today's code. The checks for rows that re-order stay as they are.
  - **App:** a selection by keyboard has the focus on one of its own cells, so it needs no exempt element: `extend` clears `origin` instead of setting it. Only a drag sets it.
  - **Check:** (Q); (E) with `guesses`; (A).

- [x] **F3. A second finger that rests on a cell leaves the drag alone** (review, 3). `EvidenceGrid.tsx`, `cellPress`: its hold highlights the cell and calls `forget()`, so the first finger's lift no longer ends the drag, and Yes, No and Clear never show.
  - **E2E first,** in `scripts/e2e/selection.mjs`, real touches: during a drag a second finger rests on another answer, and then on a question, longer than `HIGHLIGHT_MS`; both lift: no highlight, the drag's cells are lit, the bar shows, Yes sets them. It must fail on today's code.
  - **App:** `cellPress` ignores a pointer that isn't primary. In `useCellSelection.tsx`, split `lift` into a question (is this pointer dragging?) and a command (end the press), for the rule that a function asks or does (review, SHOULD-CONSIDER).
  - **Check:** (Q); (E) with `guesses,card` (`card` holds cells and names); (A).
- [x] **F4 · Yes, No and Clear go by the finger's lift.** Found by CI at the release: after a stroke Chrome can keep a tap's click back, and the button did nothing. `useCellSelection.tsx`: `onTouchEnd` sets the cells and cancels the click; a mouse, a key and a screen reader still click. Check first, in `selection.mjs`: with no click at all the three buttons work, a finger that slides off sets nothing, and no click comes after the lift.

- [x] **V. Final verification.** Last, in a session of its own, once `## Code review (Astra)` is filled and the fixes it asked for are done as steps above this one. If that section is still empty, the review is this session's unit of work (mission step 6): do it and leave this item open. Then: everything under **Verification**, the Summary, `status: done`.

## Verification

Once, in this order, one at a time. `S` as in **Steps**. Mend a failure and run its command again before you go on. After a mend, run only the part of the E2E it touches, into `$S/e2e-final/again-<part>/`.

1. **`npm run typecheck`, `npm run lint`, `npm test`:** all exit 0, 329 tests or more.
2. **`npm run build`:** exit 0. Then, with port 3100 free (`ss -ltn`), `node_modules/.bin/next start -p 3100` in the background and `CHROME_PATH=~/.local/bin/chrome-nosandbox node $S/scripts/live-check.mjs http://localhost:3100`: all OK, exit 0. Stop the server, `rm -rf .next`.
3. **The full E2E, once, all nine parts.** A little over an hour. Bash timeout 7200000 ms.

   ```sh
   rm -rf .next-e2e e2e-artifacts/*; df -h /
   CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_TIMEOUT_MIN=110 npm run e2e:fresh > $S/e2e-final.log 2>&1; echo "exit $?"
   rm -rf $S/e2e-final && mv "$(ls -d e2e-artifacts/*-seed* | tail -1)" $S/e2e-final && mv $S/e2e-final.log $S/e2e-final/run.log
   jq '{parts, failed: [.checks[] | select(.ok | not) | .name], notReached, consoleErrors, failedRequests, guesses: .guesses.laps}' $S/e2e-final/report.json
   ls $S/e2e-final/dots.png
   ```

   Expected: exit 0, and `failed`, `notReached`, `consoleErrors` and `failedRequests` empty. A failure that is only a gap in the test, or was on `main` already, doesn't hold the release: record it in Decisions and the Summary. The `panel` part's 20 s hint check is parked (issue #122): it fails on GitHub and passes here.
4. **No check lost by accident.** Explain every line this prints in Decisions. "the four lines read aloud …" is one; another animal, tag or seed in a name is fine.

   ```sh
   kinds() { jq -r '.checks[].name' "$@" | sed -E 's/[0-9]+/N/g' | sort -u; }
   comm -23 <(kinds /srv/critter-ai/agent-state/missions/cc-group-mode/e2e-final/report.json) <(kinds $S/e2e-final/report.json)
   ```

5. **The website,** since its privacy page changes: `npm run site:build`, `npm run site:serve` in the background (port 3101), `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:site`: exit 0. Stop the server. Keep its `report.json` as `$S/e2e-final/site-report.json`.
6. **What shows each item of the brief,** in `$S/e2e-final/`. Open each screenshot named here.

   | Brief | Checks in `guesses`, and others | Look at |
   |---|---|---|
   | 1.1, 1.2 Five dots, own colours, icon inside | `npm run lint` (contrast); axe | `dots.png` |
   | 1.3 Right and scouted only, once | dots every move (`game` too), once each, two tabs | |
   | 1.4 Carries on, full sets | ties, whose gain, the card, the journal | the journal's card |
   | 1.5 Where, and nothing moves | places; `panel` sizes unchanged | the corner at 390 and 360 px, the card with "+" |
   | 1.6 The moments | moments, with reduced motion too | a full set |
   | 1.7 No points | `game`: score, stars, Sharp eye unchanged | |
   | 2.1, 2.2 Select, lock in, back | drag, real touches | a selection with its bar |
   | 2.3 Tap, hold, slide, name as before | right after a drag; `game`, `card` unchanged | |
   | 2.4 Mouse, keyboard, said aloud | mouse, keyboard, axe | |
   | 2.5 The bar covers no cell | every size, all 20 selected | 375x548 |
   | 2.6 Turtles | on the turtle board; `chapter` | |

7. **Two `playtest` rounds,** with the `playtest` skill on a dev server (port 3100) and `$S/scripts/play.mjs`: one on a continent at 390x844, one on the turtle chapter at 360x640. Most guesses by real drags over two or more cells, every view in light and dark. Plant enough right guesses in one of them that a full set comes. Judge: does the drag start when meant and never else, is the bar easy to reach and is what it hides missed, are the dots seen without pulling the eye from the board, is it clear why a right guess didn't count, is a full set a small joy or in the way. Report `docs/playtests/<date>-category-dots.md`, in the skill's form, with the seeds. Mend a fault of this mission's own; the rest goes in the report and the Summary.
8. **Clean up:** `rm -rf $S/e2e-step $S/e2e-step.log .next-e2e .next e2e-artifacts/*`. To repeat the artifact: the second line of 3, on the same commit (seed 7).
9. **The Summary,** then `status: done`, commit and push.

### What the Summary must say

- Only guesses that a move scouts count, two fill a dot, and why: the table in §2. A set takes about 5 to 9 rounds for a good guesser, about 15 with birds alone.
- Random guessing is slower, not slow (§3).
- South America never fills Range and the turtle chapter never fills Habits (§4).
- Where a phone shows no dots during a round (§7).
- If the number a dot needs changes later, everything is counted again, and a player's sets can go down.
- Body's and Habitat's colours aren't the sketch's, and why.
- What the Yes, No, Clear bar hides while it is open, and that another drag style is one file to replace.
- What is new on the device: one key for each right guess, one optional field in the saved game. The rules version stays. If the release is taken back, an older build ignores both, and saved rounds still resume.
- The E2E's new length, that of `guesses`, and CI's new limit.
- Astra's SHOULD-CONSIDER items from the code review, and what the playtests found.
- No content build is needed: the content hasn't changed.

### The release

In its own session after `status: done`, as `~/.claude/CLAUDE.md` step 8 says. CI: `check` must pass; `e2e` is advice. Then `$S/release-smoke.sh <merge commit>`, all OK:

| Address | Expect |
|---|---|
| `https://play.critterconnect.org/version.txt` | the merge commit |
| `/`, `/explore/`, `/explore/?place=continent:africa`, `/explore/?group=birds`, `/explore/?chapter=turtles`, `/review/?chapter=turtles` | 200 |
| `https://critterconnect.org/`, `https://critterconnect.org/privacy/` | 200, and "category dots" on the privacy page |
| `check-live-board.mjs` on `/explore/?place=continent:africa` and on `/explore/?group=birds` | board drawn |

A 200 says little here, because `/explore/` draws everything in the browser. So `live-check.mjs https://play.critterconnect.org` runs last, alone. It plants its guesses in its own browser profile, and the game never writes to the database.

1. `/explore/?place=continent:africa` at 390x844, nothing planted: five dots in the grid's corner, all empty, and "30 moves left" under them. At 320x720 no dots, and the board drawn.
2. With eleven right guesses planted, one full set and one Body over: the corner says "Body 1 of 2", and the journal's "Category dots" says "1 full set".
3. A real-touch drag over two hidden cells: both light up, Yes, No and Clear show, no guess has changed. Yes sets both and the bar goes.
4. A drag, then a tap on a cell: the light goes and no guess changes. The same with Escape.
5. `/explore/?chapter=turtles`, past its primer: the dots, and check 3 once.
6. No console error, no failed request.

**The one handoff item,** once the smoke test passes: `$S/handoff-item.md` into `/srv/critter-ai/handoff/critter-connect.md` as **H58** (today "Last number used: H57"; update that line). Title: "Try the category dots and dragging guesses on the phone". `Blocks: nothing yet`. It asks:

- **The dots:** how do they look, in light and dark, and do they fill too fast or too slowly? Two right guesses fill one. Say in a line that a guess counts only once it is scouted; that a new number recounts everything, so a player's sets can go down; and that Body and Habitat got other colours than in the sketch, because those were too close to the error red and the find green.
- **The drag:** play one round and drag over several dots in the grid. Does it start when you mean it, and are Yes, No and Clear in a good place above the questions?
- **The two other styles,** a line each. Paint: mark one cell, drag, and the others get the same mark. Pen first: choose Yes, No or Clear, then every cell you touch gets it.

Reply lines: the dots' look; the dots' speed (fine, faster, slower); the drag (keep, paint, pen first).

## Failure modes

Only what the design's own list (E2E) doesn't say. Each has a check that must fail if it happens.

| What could go wrong | Caught by |
|---|---|
| The flag that swallows a drag's click also eats the next real tap, when the drag made no click | S1: a tap right after a long drag, after one that ends off the grid, and after a cancel |
| The selection's line is read again when a guide or sheet closes | S2: an observer on the line while the guide closes |
| The full set's line takes the place of the board's or the status line, and the board goes silent | S6: `card`; `panel` and `journal` in the final run |
| The dots' words say "points" or "score" in the turtle chapter | S4, S5: `chapter` |
| A test deals a second time and resumes an old save, so a wrong gain looks right | S5: the replay goes by `?seed=` |
| A save from before this release is dropped because of the new field | S5: a save without `startedAt` resumes |
| The dots grow the corner by a few pixels, and the board shrinks | S4: places, at every size |
| The new part pushes CI over its limit, and the whole E2E job is lost | S7: the limit, and the Log's seconds |

### Risks

- **This server tries touches in desktop Chrome only.** How a real phone tells a drag from a tap differs by device; the design doesn't depend on it, but only the owner's phone shows it. That is in the handoff item.
- **Timed touches can be flaky** on two CPUs. Wait for a state, not for a time. Run `guesses` twice in a row at the end of S1.

## Code review (Astra)

VERDICT: REJECT

MUST-FIX:
1. `src/components/animalBoard/AnimalGame.tsx:169` — A replay can change an earlier round’s saved card. The predicate credits every same-deal guess since `startedAt`, including guesses earned later in another tab. Track the guesses actually earned by each play.
2. `src/components/animalBoard/useCellSelection.tsx:121,204–215` — Shift+Right, Shift+Left, then Tab leaves the original cell selected while focus moves to the adjacent cell. Y edits the wrong cell because the focus exemption remembers the deselected cell.
3. `src/components/animalBoard/EvidenceGrid.tsx:163–167` — Holding a second finger on another cell during a drag triggers its highlight and calls `forget()`. The primary lift then leaves `dragging` true, preventing the action buttons from appearing.

SHOULD-CONSIDER:
- Add E2E regressions for all three cases. Existing tests miss these combinations.
- `src/components/animalBoard/useCellSelection.tsx:165–170` — Separate the drag-state query from the cleanup command to satisfy the owner's CQS rule.
- Review used `agent/cc-guess-dots` at `01b1cfc0` against `origin/main` at `5b75f844`. Remote freshness is unverified because the read-only filesystem blocked fetch. No tests were rerun.

## Release

- **PR:** #126, merged 2027-01-02 as `699cbb72e26c9c8741d6031183698cc9e66df83a`. `main` hadn't moved, so there was no rebase.
- **CI** on `276130f8`, the last commit with code: `check` passes, and so do all four `e2e` jobs, the panel's on its second try (the parked timing check, issue #122). Run: https://github.com/kc0588615/phaser-june/actions/runs/53263424231. The commit after it changed only this plan.
- **Mended before the merge**, both found by CI: the test's output hung the job, and after a stroke Yes, No and Clear could stay dead on a slow machine (F4, Decisions).
- **Deploy**, last line: `deploy critter-connect: live at https://critterconnect.org`. Log: `/srv/critter-ai/agent-state/missions/cc-guess-dots/release-deploy.log`.
- **Smoke:** pass, all 24 lines OK: `version.txt` is the merge, eight pages answer 200, two boards are drawn, the privacy page names the dots, and `live-check.mjs` passes its six points on the live game. Log: `release-smoke.log`, beside the deploy's.
- **Handoff:** H58, the phone check.

Result: done

## Decisions

- Architecture (2027-01-01), before the reviews; the reasons stand in Architecture, marked *Arguable*: only scouted guesses count; two right guesses fill a dot, not the suggested three; overflow is lost; Body and Habitat moved from the sketch's colours; the Yes / No / Clear bar stands above the grid. The owner judges these on the built thing (handoff item at the release).
- Revision (2027-01-01), after the reviews: one storage key for each right guess, so two tabs can't lose one; the saved game gains one optional field, `startedAt`, so a replay's card claims only its own guesses and old saves still resume; only what this tab's move earned animates or is spoken; a selection ends when the focus, a press or a sheet goes elsewhere, and the bar's buttons stay out of the Tab order because Y, N and Delete do the same.
- Steps (2027-01-01): two things the brief doesn't name come along in S7. The website's privacy page lists what the game keeps on the device, so it must name the category dots. CI's E2E limit goes from 45 to 60 minutes: the run on `main` took 33 today, and this adds a part.
- S1 (2027-01-01): the design samples the straight line between two pointer events. Chrome sends one event a frame, so a quick turn cut the corner and missed its cell. The hook also reads the points the browser merged into that event (`getCoalescedEvents`; without it, as in an older Safari, it falls back to the straight line). Each button of the bar has the `control-edge` line of the other controls: on the dark page the bar had no edge to see. So the bar is 186 px wide. Its name ("3 answers selected") and `tabIndex={-1}` came with S1, since they belong to the markup; the rest of S2 is untouched.
- S1 (2027-01-01): **a quick tap on Yes after a flick was lost.** Chrome takes a fast stroke (from about 750 px/s) for a fling and for 300 ms or more swallows the next tap: the press and the lift arrive, no click does. Cancelling the lift or `touch-action: none` doesn't help; cancelling the stroke's touch moves does (`$S/scripts/quick-tap-probe.mjs`). So while a drag is under way the hook cancels them, with a listener of its own on the `<tbody>`, since React's are passive; the hook takes the `<tbody>`'s ref for that. This also means a second finger that joins a drag does nothing (the design left that open), while two fingers that come down together still zoom: the first one's press is dropped.
- S2 (2027-01-01): small points the design leaves open. A selection made with a mouse goes on by keyboard from its end, not from the cell with the focus (its first). Shift and an arrow on an answer that isn't selected starts a new selection there. A selection that loses its last cell is dropped, not only dark: its animal brought back would have lit it again. Y, N or Delete on one answer also says "1 set to yes", and the same words are said again for the next one.
- S2 (2027-01-01): ruled-out animals always stand last, so there is never a row beyond one: the check is that Shift and Down stops above it, and that Shift and Right passes a scouted answer. The checks live in `scripts/e2e/selectionKeys.mjs`; what it shares with `selection.mjs` moved to `selectionGrid.mjs`.
- S3 (2027-01-02): `countRight` takes no `isLive` yet, and the hook gives no `moment`: nothing uses them before S6, which adds both. `guesses` is read but not drawn until S4. The sparkle now asks `rightCells` too, so one rule says what a right guess is for the sound and for the dots. In the E2E, the helpers that make storage refuse and bring a tab to the front moved out of the `journal` part into `scripts/e2e/tabs.mjs`, for both parts to use; `plannedBoard.mjs` can put an animal beside a move's second color.
- S4 (2027-01-02): `foldDots` gives the dots alone; what a round's own guesses filled (`gain`, `isMine`) comes with S5, which is the first to use it. The dots take their larger size from their container (136 px and up), not from a prop. How to play already says the journal keeps the dots, which is true from S5 on. The checks live in `scripts/e2e/dotsInCorner.mjs` and the page of dots in `dotsPage.mjs`; `categoryDots.mjs` holds the test's own fold and reads a dot's level from how much of its disc is drawn. Besides `SIZES`, three widths about the least that holds the dots are checked: none at 352 and 357 px, five at 358.
- S5 (2027-01-02): the dots' spoken words on the card add what the round filled, "Body 2 of 2 (2 this round)", since a picture's label replaces the "+2" printed in it. The card shows the dots after every round, also one without a guess. The journal's card is a component of its own, `JournalDots.tsx`. A replay by `?seed=` can't be given a planned board, so its check plays the first play's moves again and goes on until something new fills a dot. The checks live in `scripts/e2e/dotsOnCard.mjs`; the journal part's "nothing is too wide" moved to `tooWide.mjs` for both to use.
- S5 (2027-01-02): **one check of S1 failed once, and the cause isn't known.** At 375x568 a tap on Clear after the stroke over all 20 answers did nothing. 112 more tries of that stroke and tap lost none (`$S/scripts/lost-tap.sh`): plain, with the page's CPU slowed 4 to 12 times, with 500 ms stalls, with taps held 450 and 600 ms, and in the order that failed. That is one in some 250 taps so far. The check stays as strict; when it fails it now also says whether the click came and whether the selection ended a second later. If it fails again in the final run, start from that. The owner's phone check covers the same tap.
- S6 (2027-01-02): **the moments play with the browser's own `element.animate`, not with CSS keyframes** (§8), in a module of their own, `playDots.ts`. A class plays again each time the dots come back in sight, as when a narrow phone is turned and back; this way each plays once. The grid's rows and the flying gems already do it so. Reduced motion is asked there, so `globals.css` and its list stay as they were. A right guess that fills nothing doesn't cut short what still plays; one that fills something does. The checks live in `scripts/e2e/dotsWatch.mjs`, which notes every frame, and ride on rounds the `guesses` part plays anyway; only reduced motion has a round of its own.
- S6 (2027-01-02): `guesses` takes 462 s, over the 360 S6 names. Looked for laps to share: the one real pair is the two walks through every phone size, the selection's (67 s) and the dots' (25 s), some 20 s in all. Left apart, since it would tie two checks together for 4% of the part. S7 raises CI's limit to 60 minutes, which holds it.
- S7 (2027-01-02): `live-check.mjs` runs its check 2 after 3 and 4, so that one page load serves the first three, and it reads the grid and draws its strokes with the E2E's own helpers. On a small phone it also asks that the dots are in the page, only not shown; otherwise a site without them would pass. `play.mjs` opens the round's address, not the globe, which this mission doesn't change. `PLANT=1` puts the dots one step short of a full set; `SEED` names the round. Its guesses come from a list of words in the field guides, so some are wrong, as a player's are.
- Code review (2027-01-02): Astra says REJECT with three MUST-FIX. All three hold when read against the code, and none is rejected: steps F1, F2 and F3. For 1 Astra asks to track what each play earned. F1 asks the saved round itself instead (its right cells), which needs no new stored field. What is left: the same cell got right in two tabs on one deal at the same time shows on both cards, though it is kept, and fills a dot, once. Both SHOULD-CONSIDER items are taken: a check for each case, and the split of `lift` in F3. The base Astra couldn't fetch was fresh: `origin/main` is still `5b75f844`.
- F1 (2027-01-02): the check gives tab B the same deal with a planned board, not by `?seed=`, so one known move counts the guess tab A didn't make. That guess also completes a full set, so the older card must claim neither the "+1" nor the set. The dots themselves do move on when that card is loaded again: they show what the device holds now. Only what the card claims for its round stays.
- V (2027-01-02): **three checks failed in the full run because of the test, not the app.** They hold a cell or a question with made-up pointer events that don't say `isPrimary`, and since F3 only the first finger can hold. A real finger always says it, and the real-touch holds in `guesses` passed in the same run. The three events in `scripts/e2e.mjs` now say it; the part `game` run again passes 1870/1870. F3 ran only `guesses` and `card`, so it didn't show there.
- V (2027-01-02): two check names of cc-group-mode's run are gone, both on purpose. "the four lines read aloud" is now about the lines this mission added to; the how-to check's name also lists dragging and the category dots (S4).
- V (2027-01-02): the browser runs went one after the other. One playtest alone leaves 3.5% of the CPU idle, and the E2E times its loads, so side by side they would fail falsely.
- Release (2027-01-02): **CI's `e2e` hung, because of the test's output, not the game.** In `dotsPage.mjs` React warns about `useLayoutEffect` on a server, and each warning prints the whole bundle's `data:` address: eight lines of 2.2 MB. In CI the log stops just before the first of them, and the job ran into its 60 minutes without even uploading its artifact. The page is now drawn by React's production build, which doesn't warn; the markup is the same. Here the part `guesses` passed 456/456 before the change. The rerun already under way was cancelled, since it would have hung too.
- Release (2027-01-02): CI plays the E2E's nine parts on four machines at once, no longer one after the other, which came near the 60-minute limit. All checks still run. The fourth machine plays every part the others don't name (`E2E_PARTS` with a "-" before each name), so a new part can't be left out. The limit is 40 minutes a machine.
- Release (2027-01-02): **the lost tap of S5 is found, and it was the app's.** Once CI got through `guesses`, 5 of its checks failed there: after a stroke, Yes, No and Clear got the press and the lift but no click, four times. Cancelling the stroke's moves (S1) keeps Chrome from taking it for a fling only when the page answers in time; CI's machines are slow, and so are some phones. A failing E2E doesn't block a release when the fault is the test's or was there before; this one is neither, so it's mended before the merge (F4).
- Release (2027-01-02): F4 had a side effect, which the E2E caught: a player who had used a key saw the focus ring after a tap on No, because the cancelled click also told the browser that a finger is in use. The focus is now set without the ring for a finger. One more check failed once on CI, `requests`' wait for the card of a lost round; it has no drag and none of the three buttons, and passed in the CI runs before and after and here, so nothing was changed for it.
- Release (2027-01-02): the full verification isn't run again on this server: `main` hasn't moved, and CI now gets through the whole E2E, so its run on the last commit stands for it, with `guesses` whole here too.

## Log

- 2027-01-01 21:13 UTC · Baseline: typecheck, lint and 329 unit tests pass; the code is the one cc-group-mode verified today (4441/4441), and the E2E part `deals` passes here (68/68). Simulated the dots: at three right guesses a dot, a set takes 7 to 13 rounds on most continents when only scouted guesses count, 3 to 4 when those still hidden count at the round's end too. South America never asks range and the turtle chapter never asks habits. Random guessing is barely slower than knowing. No code changed.
- 2027-01-01 21:28 UTC · Architecture: the architect wrote the findings and the design. Dots count right guesses when a move scouts them, two a dot, kept per deal on the device; the drag is a hook of its own. Checked: the code it cites, and its contrast numbers by running the script on its palette; all match. No code changed.
- 2027-01-01 21:39 UTC · Fable review: APPROVE_WITH_CHANGES, two MUST-FIX for the Revision stage: a short finger drag still ends in a click on a cell, and a keyboard selection must drop when the focus leaves the grid. Checked: its probe, run again here, shows the click after a 30 px drag and none from 40 px (kept as `$S/scripts/short-drag-probe.mjs`). No code changed.
- 2027-01-01 21:40 UTC · Astra review: APPROVE_WITH_CHANGES, five MUST-FIX for the Revision stage. Three match Fable's (the short drag's click, the keyboard selection, ties in the fold); two are new: two tabs on the same deal can overwrite each other's cells, and "sets with this deal less without it" can credit a round with a set it didn't finish. No code changed.
- 2027-01-01 21:48 UTC · Gemini review: APPROVE_WITH_CHANGES, three MUST-FIX for the Revision stage: animate and announce only what this move earned, not another tab's or an old save's guesses; drop the selection when a sheet opens or the focus lands on an animal's name; say the full set in a live region of its own, because `say` replaces the move's own message. Checked against the code: the names sit inside the `<tbody>`, `say` replaces the status line, and a restored save arrives after the first render. No code changed.
- 2027-01-01 22:04 UTC · Revision: the architect resolved all ten MUST-FIX items in the design (notes under Revision notes); three were met another way than proposed, none rejected. Checked: the code it cites, that the brief and the reviews are untouched, and its three probes run again with the same results (short drags change no guess; 600 of 600 guesses kept from two tabs; the fold's rules hold on 200,000 histories). The probes use bare pages, not the app. No code changed.
- 2027-01-01 22:14 UTC · Steps: the planner wrote seven steps, the final verification, the release's smoke checks and the handoff item. Four small corrections to the design, marked in S2, S6 and S7: two live-line counts in `card.mjs`, the privacy page, CI's limit. Checked: the files, functions and test parts they name exist, and CI's run times. No code changed.
- 2027-01-01 23:30 UTC · S1: dragging over hidden answers lights them up, and Yes, No or Clear sets them, by finger and mouse, on every size and on the turtle board (`useCellSelection.tsx`, `canGuess`). Found on the way and mended: a fast turn skipped a corner cell, and a quick tap after a flick was lost. Typecheck, lint, 329 unit tests pass; E2E `guesses,game` 1962/1962 on a fresh server, `guesses` passed twice in a row (239/239, 165 s; the first time on a running dev server). An earlier run failed once on a check that looked before the last move was drawn; it now waits for it. Artifact `$S/e2e-step/`. Still without keys, Escape and spoken words: S2.
- 2027-01-01 23:50 UTC · S2: Shift and the arrows select, Y, N and Delete set, and what happens is said aloud. Escape, Enter, the focus going elsewhere and a sheet opening end a selection without changing a guess. Typecheck, lint, 329 unit tests pass; E2E `guesses,card` 471/471 on a fresh server (`guesses` 212 s, `card` 402 s). With the focus rule, the sheet rule or Escape's stop taken out, the new checks fail; the one for Escape didn't at first (a closing guide stays in the page for a moment) and was mended. Looked at a keyboard selection at 390x844 in light and dark. Artifact `$S/e2e-step/`.
- 2027-01-02 00:19 UTC · S3: each right guess is kept once on the device as a move scouts it, under a key of its own (`categoryDots.ts`, `useRightGuesses.ts`). Nothing shows yet. Typecheck, lint, 329 unit tests pass; E2E `guesses,journal` 1084/1084 on a fresh server (`journal` because two of its helpers moved). `guesses` takes 282 s, 68 of them new. Broken on purpose three ways (`$S/scripts/mutants-s3.sh`: hidden cells count and a repeat takes a new time; no second try and nothing at load; wrong guesses count), the new checks fail each time. Artifact `$S/e2e-step/`.
- 2027-01-02 00:55 UTC · S4: five category dots stand in the grid's corner, over the moves left, filled by the kept right guesses, two a dot; How to play tells of them and of the drag. Typecheck, lint (the dots' contrast too), 329 unit tests pass; the app's fold and the test's own both match the design's on 200,000 random histories (`$S/scripts/fold-app.mjs`). E2E `guesses,game,chapter` 3193/3193 on a fresh server, `guesses` 344 s, 61 of them new: S6 will pass 360, so look there for laps that can share a load. With the tie rule and the least width broken on purpose, 9 of the 89 checks of the dots fail. Looked at `dots.png`, and at the corner at 390x844, 360x640, 844x390 and 320x720, light and dark. Artifact `$S/e2e-step/`.
- 2027-01-02 01:55 UTC · S5: the round-end card shows the five dots, "+2" under those the round filled, the set's number when it completed one, and a line when a right guess didn't count; the journal has them with their words and the full sets. A round's gain is its own: not another tab's, not an earlier play's (`startedAt` in the saved game; old saves resume). Typecheck, lint, 329 unit tests pass; the fold matches the design's on 200,000 histories. E2E `guesses,card,journal,chapter` 2333/2334: one check of S1's drag failed (see Decisions); `guesses` run again whole, 427/427. Broken on purpose in three places (`$S/scripts/mutants-s5.sh`), the new checks fail. Looked at the card and the journal at 390 and 320 px, light and dark. `guesses` takes 433 s, 87 of them new and over the 360 of S6: look there for laps that can share a load. Artifact `$S/e2e-step/`.
- 2027-01-02 02:31 UTC · S6: a dot that fills rises with a small pop, a full one pops more and sends out a ring, and a full set stands full for 2.4 s with a wave, then starts again; the set is said aloud on a line of its own. Only this tab's own move plays: not a reload, an old save, the next round, a turned phone or another tab's set. With reduced motion a set stands still for 3 s. Typecheck, lint, 329 unit tests pass; E2E `guesses,card` 638/638 on a fresh server (`guesses` 462 s, `card` 404 s). Broken on purpose in four ways (`$S/scripts/mutants-s6.sh`): three were caught at once; a load that counts as a move wasn't, since a loading page draws no frame of it, so the checks now also note each animation that starts, and catch it. Watched a full dot and a full set frame by frame at 390x844, the set in light and dark (`$S/e2e-step/moments/`); that showed the ring was square, now mended and checked. Artifact `$S/e2e-step/`.
- 2027-01-02 02:41 UTC · S7: `docs/CLUE_MATCH.md`, `CONTEXT.md`, `AGENTS.md` and the playtest skill tell of the drag, the category dots and the E2E part `guesses`; the website's privacy page names the dots in both lists; CI's E2E limit is 60 minutes. For the release, in `$S`: `scripts/live-check.mjs`, `release-smoke.sh`, `handoff-item.md`, `scripts/play.mjs`. Typecheck, lint, 329 unit tests pass; the website builds with the new words. `live-check.mjs` gives BAD on 1 to 5 on today's live site, and all OK on this branch's dev server (23 s). `play.mjs` tried on Africa and on the turtle chapter: no fault, and a planted full set came. No E2E, as planned: no code of the game changed.
- 2027-01-02 02:45 UTC · Code review (Astra): REJECT, three MUST-FIX: a replay can add to an earlier round's card, Tab after going back by keyboard leaves the wrong cell selected, and a second finger resting on a cell breaks the drag. Read against the code, all three are real; added as steps F1 to F3, each with its E2E check first. Not reproduced in a browser yet: each step starts with a check that must fail. No code changed.
- 2027-01-02 02:59 UTC · F1: the round-end card claims only the right cells of its own saved round, so a replay in another tab no longer adds to an older card. The new check failed first on the old code (the older card took the other tab's "+1" and its full set) and passes now. Typecheck, lint, 329 unit tests pass; E2E `guesses` 451/451 on a fresh server (469 s). Artifact `$S/e2e-step/`.
- 2027-01-02 03:10 UTC · F2: a selection made by keyboard no longer exempts any element from the rule that the focus landing elsewhere ends it, so Tab after going back ends it and Y sets the answer with the focus. Only a drag still remembers what had the focus. The new check failed first on the old code (the focus on the second answer, Y set the first) and passes now; the checks for rows that re-order pass unchanged. Typecheck, lint, 329 unit tests pass; E2E `guesses` 452/452 on a fresh server (470 s). Artifact `$S/e2e-step/`.
- 2027-01-02 03:29 UTC · F3: a second finger that rests on an answer or a question during a drag no longer highlights it or breaks the drag: only the first finger can hold. Asking whether a pointer drags and ending its press are now two functions. The four new checks failed first on the old code (a highlight, and no Yes, No and Clear) and pass now. Typecheck, lint, 329 unit tests pass; E2E `guesses,card` 648/648 on a fresh server (478 and 408 s). Artifact `$S/e2e-step/`. Only the final verification is left.
- 2027-01-02 05:10 UTC · Final verification: typecheck, lint, 329 unit tests and the build pass; `live-check.mjs` all OK on the built app; full E2E 5019/5022 in 66 minutes, the three being a gap in the test (Decisions), mended, and `game` run again 1870/1870; website 444/444. Two playtests without a fault (`docs/playtests/2027-01-02-category-dots.md`). Artifact `$S/e2e-final/`. Next: the release.
- 2027-01-02 07:32 UTC · Release: PR #126 merged as `699cbb72` and deployed; the smoke test passes. Before the merge, two faults that CI showed were mended: the test's output hung the job, and Yes, No and Clear could miss a tap after a stroke (F4; the check failed first, 250/254, then 254/254). CI's E2E now runs on four machines, in some 17 minutes. `guesses` and `requests` here 574/574. H58 is added.

## Summary

**Right guesses now fill five category dots, and you can drag over hidden answers to guess several at once.** Live since 2027-01-02 (PR #126, merge `699cbb72`).

**The dots**
- One each for Body, Habits, Habitat, Range and Life cycle, each with its own colour and icon. They stand in the grid's corner during a round, on the round-end card ("+2") and in the journal, which counts the full sets.
- A guess counts only once a move scouts it. Two right guesses fill a dot; five full dots make a set, and they start again. At three a dot, or with every guess counted at the round's end, sets came too slowly or for filling the grid without a thought (the table in §2). By simulation a good guesser needs about 5 to 9 rounds for a set, about 15 with birds alone.
- Random guessing is slower, not slow: about 1.3 to 1.8 times as many rounds. More would need a penalty, which the brief rules out (§3).
- South America never asks about Range, and the turtle chapter never about Habits. Those dots fill elsewhere (§4).
- Phones about 357 px wide and under, and 375x548, show no dots during a round; the card and the journal do (§7).
- Body's and Habitat's colours aren't the sketch's: those were too close to the error red and the find green.
- If the number a dot needs changes later, everything is counted again, and a player's sets can go down.

**The drag**
- Drag over hidden answers, lift, then Yes, No or Clear. By mouse too, and by keyboard: Shift with the arrows, then Y, N or Delete. Also on the turtle board.
- While open, the three buttons hide the notes button, the Rule out button and, on short phones, part of the status line. They cover no answer.
- Another drag style is one file to replace: `useCellSelection.tsx`.

**On the device:** one key for each right guess, and one optional field in the saved game. The rules version stays, and saved rounds resume. An older build ignores both, so the release can be taken back. No database or content change, so no content build is needed.

**Checks**
- Full E2E, 66 minutes (57 before; the new part `guesses` takes 8): 5019 of 5022. The three were a gap in the test, mended; that part run again passes 1870 of 1870. Website 444 of 444. Artifact: `/srv/critter-ai/agent-state/missions/cc-guess-dots/e2e-final/` (`dots.png` shows all states in both themes; `again-game/` is the second run). To repeat: `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_TIMEOUT_MIN=110 npm run e2e:fresh`.
- After two fixes at the release (F4), CI played the whole E2E again on the last commit: every check passes, the panel's parked 20-second timing check (issue #122) on the second try. `guesses` and `requests` also pass here, 574 of 574 (`e2e-final/again-guesses/`).
- CI now plays the E2E on four machines at once, with a limit of 40 minutes each.
- The tap on Clear that did nothing once (S5) came back on CI's slower machines: Chrome can keep a tap's click back after a stroke. The three buttons now act as the finger lifts, so they no longer need it (F4).
- Reviews: Fable, Astra and Gemini approved the design with changes, all made. Astra rejected the code with three faults; all three are mended, each with a check. Both of its smaller points are done too (those checks, and splitting one function in two).
- Two playtests: no fault. Small things left as they are: after a full set the card can show "+2" under a half-full dot, and during a round nothing says that a dot is already full.

**For the owner:** one phone check, H58, is waiting: the dots' look and speed, and the drag, with the two other styles.
