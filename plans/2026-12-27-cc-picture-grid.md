---
mission: cc-picture-grid
project: critter-connect
branch: agent/cc-picture-grid
status: active
started: 2026-12-27 20:23 UTC
---

# Mission: Critter Connect, a quieter table on every board and a picture panel for the turtle chapter

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


<!-- Written by the lead for the owner (2026-12-27). The owner approved it in chat on 2026-12-27:
     mission start critter-connect <this file> -->

### Goal

The evidence grid becomes calm and easy to read on every board (turtle chapter and continent game). In the turtle chapter's rounds, what the player unlocks also shows as pictures in one panel above it, with very few words.

### Why

The owner finds the grid visually busy and not fun. They chose design 1 of the Opus round, and asked that unlocked clues show as pictures rather than text.

### Start from

In `/srv/critter-ai/agent-state/reviews/2026-12-27-hud-ideas/opus/`: `report.md` (design 1, part 1), `mockup.html`, `src/`.

For the drawings: `/srv/critter-ai/vault/research/critter-connect/field-hud.md`, `field-hud/in-round-pictures.jpg`, and the mockup `/srv/critter-ai/agent-state/missions/cc-field-hud/mockups/field-hud.html`.

### Scope

In:

1. **Quiet table.** No boxes or question marks: an unknown answer is a small dot, still tappable for a pencil guess. Answers are Yes and No. The camera's answer sits at the top of its column; the "On camera" row goes. **All boards.** What that row does today must move, not vanish: opening the witness notes, where a collected witness gem flies, the count of ruled-out animals a screen reader hears, and the reveal at round end.
2. **Picture panel** (turtle chapter only; the continent game keeps its status line), above the table, in place of the status line. The picture is the main thing. It has a short label (a few words, no sentences). The hints the status line shows today (`roundHint.ts`) still appear, and screen readers still hear changes.
3. **Pictures.** Region questions: a map (dashed = open, filled ✓ = yes, hatched ✗ = no). Habitat and water questions: the research's ground patches. Weight: the mockup's scale. Witness notes: the research's ten turtle clue drawings. Anything without a true picture (such as "one young at a time"): its category mark and its word.
4. **Old marks stay on the map.** Every answered region keeps its ✓ or ✗, and the view zooms out as far as it needs. Rounds 2 and 3 ask about regions on different continents: if those can't be read at phone size, show the newest region big and the earlier answers as small marks beside it.
5. **Collected clues stay.** Each witness note remains as a small picture in the panel, and a tap shows it big. It still works when a round has more notes than fit in one row.
6. **Two at once.** When one move changes two questions: show a new camera answer first; otherwise the question that got the most gems.
7. **Ruled out** shows as that animal's photo with ✗. Only for animals that really are ruled out (by Auto rule-out or by the player).
8. Tapping an animal shows it in the panel with Rule out / Bring back. No button is clipped with the longest name.
9. **Words that point at the old grid.** The how-to and the hints mention the "On camera" row and tapping a "?". They describe the new screen, in one set of words for all boards where the screens are the same.

Out: the family table and TanStack Table (later; the owner hasn't decided on showing families mid-round); the picture panel on continent boards; any theme change; new database content.

### Rules

- A clue's drawing is the same for every animal that has that sign, and never chosen by the hidden animal's class.
- No animal outline or true drawing during a round.
- Keep what the grid does today: sliding a photo, holding a row for the guide, a question lighting up its gems, gems flying to their question, the board's size.
- Every picture has a word on screen and an accessible name. Nothing is told by color alone. WCAG 2.2 AA, reduced motion, light and dark.
- `turtles.copy.json` is Gemini's: don't reword by hand. Gemini writes any new player-facing words at the end.

### Definition of done

- `npm run e2e:fresh` passes (both the game and chapter parts), with its artifact. Typecheck and lint pass.
- Screenshots at 390×844 and 375×667 of: round start, a question filling, a camera answer, a witness note, a tapped animal, two clues collected. They are in the mission state folder and named in the Summary. On the short phone the panel is still readable.
- The same screenshots of a continent board's quiet table, mid-round and at round end.
- A playtest of one turtle chapter round and one continent round.
- Released as usual, so the owner can judge it on their phone.

### Decision rules

- The owner asked: Fable reviews the plan before anything is built (the pipeline's Fable review). If it can't run, don't implement: add a handoff item and stop.
- Build with the drawings that already exist. Draw no new clue pictures; the owner wants to judge the style first (2026-12-27).
- When a choice is arguable, take the safest option, record it and carry on.
- Simple beats rich. Cut any picture that doesn't help the player work out or remember the animal.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

2026-12-27, branch `agent/cc-picture-grid` `7c637946` = `origin/main` `eb8c249d` + this plan. `$S` = `/srv/critter-ai/agent-state/missions/cc-picture-grid`.

- `npm install` ran, no file changed. No migration: the repo has none, and the mission does no DB writes. `.env.local` points at live `phaser_june` (read only here; the file's "dev copy" comment is out of date).
- `npm run typecheck` 0; `npm run lint` 0; `npm test` 311 pass, 0 fail. Logs `$S/baseline-{typecheck,lint,test}.log`. Not run: `npm run build` and `npm run e2e:site` (CI runs both).
- `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh`, seed 7: **2483/2484, exit 1**, 34 min. The one failure is in the `requests` part: "requests never stopped after the end of board 2 reloaded (1 on their way)". No failed request and no console error in the report. Run again alone (`E2E_PARTS=requests`), the part passed 106/106 on the same code, so every check has passed once, but not in one run. Artifacts `$S/baseline-e2e/full/` and `$S/baseline-e2e/requests-rerun/` (`report.json`, screenshots, `run.log`).
  - Likely cause, not proven: the harness clears its list of open requests just before a reload (`scripts/e2e/requests.mjs:155-158`), so one the old page sends in between is never seen to end. It is a flake that was there before this mission.
- **E2E time:** chapter 271 s, requests 146 to 199 s, the rest (about 26 min) is the game part. For a step, use `E2E_PARTS`; the parts never run side by side (2 CPUs, timed loads, and both would write `.next-e2e`). Typecheck and lint can run together. The game part is the slow one and most of this mission's changes land there, so consider a way to try the grid's checks alone. Every full run still covers everything.
- **Live before the change:** `version.txt` = `66ac77f6`; `/explore/?chapter=turtles` 200. A deploy also ships PRs #111 to #115 (tests, docs, settings and hiding Next's dev badge).
- Disk 3.3 GB free (93% used).

Pointers for the design (facts, no conclusions):

- **What reads today's grid.** `scripts/e2e.mjs` has 79 lines that read the table, its rows or its head, and 30 on the status line or hints. Also `scripts/e2e/chapter.mjs`, `scripts/shots/take.mjs` (the website's pictures), `scripts/check-live-board.mjs`, `useRowOrder.ts` and `globals.css:116,517,554,587`. The `tr[data-mystery]` row is `EvidenceGrid.tsx:257-285`.
- **Words on the old grid:** `roundHint.ts:10-13`, `AnimalSheets.tsx:792,819-820`, `docs/CLUE_MATCH.md:9-16`, `CONTEXT.md:22,132`.
- **The chapter's questions** (`chapters.ts:267-316`):

  | Round | Questions |
  |---|---|
  | 1 | fresh water, small size, West Africa, South America |
  | 2 | grassland, USA and Canada, Australia and New Zealand, East Asia |
  | 3 | fresh water, one young, Southeast Asia, USA and Canada |

- **Drawings:** `/srv/critter-ai/agent-state/missions/cc-field-hud/mockups/src/pictures.mjs` has the ten signs, the ground patches and the map with its three states; `regions.json` has 20 of 22 regions (66 KB, made from Natural Earth, public domain). The research calls them "the model, not code to paste". The weight scale is in the Opus mockup, `opus/src/pictures.tsx`.
- **Two gaps the research names** (`field-hud.md:788`): South America's shape lacks the Galápagos, where round 1's Floreana tortoise lives, and those islands need a ring or an inset (the Opus mockup draws them by hand, `opus/src/pictures.tsx:21`). A note can carry a second, narrower word ("or"), which the mockup dropped.
- `field-hud.html` holds range maps that may not be passed on: don't copy data from that file into this public repo.

## Architecture

Checked against `7c637946`; revised after the three reviews. Marked **(m)**: measured in the running app, with the new layout put in as a mock (headless Chrome, real fonts, the generated map). The rest is read from the code or calculated. Reference pictures: `$S/architecture-mocks/`.

Words used here. "Head": the table's first line, with the menu corner and the questions. "Quiet": the move has settled and no question gem is flying. "Compact": under 560 px tall and under 768 px wide, where the status line isn't shown today either.

### Findings

Ranked by what they cost this change.

1. **One row does six jobs** (`EvidenceGrid.tsx:257-329`; SRP). `tr[data-mystery]` shows the answers and the progress, is where every gem flies, is the only way to open the notes on a phone, tells a screen reader how many are ruled out, and is where the mystery's row rises to at the end. Without a new home for each job the failures are silent: a gem with no target doesn't fly (`useShownOrders.ts:69,76`), and with no row to measure from, the reveal is skipped (`:207-211`). Fix: Target design, 1.
2. **The status line lives inside `AnimalGame.tsx`** (`:133-250`, in a 665-line file; SRP, DRY). The chapter needs the same line in another place. Fix: move `StatusTicker` to its own file and use that one in both places.
3. **The drawer's top would be wrong in the chapter** (`AnimalGame.tsx:326-337`). If the status line is above the board, drawers start at that line's top. In the chapter the field guide and the round-end card would then cover the table they must leave visible. Fix: measure the continent's status row; in the chapter a drawer's top is the board's top.
4. **Row heights are hard-coded for six rows and one status line** (`globals.css:94-113`, `AnimalGame.tsx:73`). Fix: Target design, 2.
5. **Rows slide by two mechanisms** (`useRowOrder` by the browser's animation; `EvidenceGrid.tsx:200-223,350-362` by motion's `y` and `layout`). The second exists only for the Camera row, and it would make the row jump once that row is gone. Fix: one mechanism, in Target design, 1.
6. **The old table's look is described in words** in `roundHint.ts:10-13`, `AnimalSheets.tsx:718-737` ("Reading the grid above"), `:780-812` (the example), `:819-827` (steps and tips), `docs/CLUE_MATCH.md:9-16,73`, `CONTEXT.md:22,132` and the playtest skill. Fix: Target design, 7.
7. **The E2E would fail on correct behavior, or pass on wrong behavior.** Exact heights (`e2e.mjs:1095`) change on continents. `/YES|NO/` tests a cell's whole text (`:315,320`); on a head it would match "North Africa?". Hint checks match hard-coded words (about `:1289`). Fix: Target design, 8.
8. **Natural Earth can't be drawn as it is.** In the live table the USA's box is 359° wide (Aleutians past 180°), New Zealand's 357° (Chathams), Fiji and Russia cross 180° too, all of Indonesia is one country, and `regions.ts:240` puts Greenland in "the USA and Canada". Fix: Target design, 4.
9. **At `lg`, rows under 40 px are stretched by two-line names (m).** At 1024×520 today's table is 12 px taller than `--ev-row` says, and the first witness note is cut. Fix: a 40 px floor at `lg`.

Fine as they are: `useShownOrders`' flights (they find targets by attribute), `suspectOrder`, `savedGame`, the rules in `animalBoard.ts`, `check-live-board.mjs`, the review's clue grid, and the photos (the chapter preloads all 11 at 330 px).

### Target design

```
AnimalGame ── EvidenceGrid ── QuestionHead ×4            (all boards)
   │  makes one StatusTicker and one NotesButton, and places them:
   ├─ continent: status row [StatusTicker][NotesButton]  (between table and board, as today)
   └─ chapter:   RoundPanel                              (above the table)
                   picture: CluePicture ── RegionMap | weight | ground | sign | category mark
                   label line
                   StatusTicker                          (always there, whatever the picture shows)
                   strip: NotesButton, Rule out / Bring back, note chips →
```

| File | New? | Job |
|---|---|---|
| `src/clueGame/roundPanel.ts` | new, pure | What the panel may know, `focusAfter`, which picture a tag or sign has, its few words (`PANEL_TEXT`) |
| `src/clueGame/regionMap.ts`, `regionShapes.json` | new; generated | Region shapes, the Galápagos point, `regionsInView` |
| `src/components/animalBoard/RoundPanel.tsx` | new | Layout, labels, captions, buttons. No game logic |
| `src/components/animalBoard/usePanelFocus.ts` | new | The one state that says what the panel shows |
| `src/components/animalBoard/CluePicture.tsx`, `RegionMap.tsx` | new | The drawings, SVG only |
| `src/components/animalBoard/QuestionHead.tsx` | new, out of `EvidenceGrid` | Gem, ring, stamp, label |
| `src/components/animalBoard/StatusTicker.tsx`, `NotesButton.tsx` | moved / new | Shared by both boards |
| `src/components/animalBoard/useRowOrder.ts` | extended | Also raises the mystery's row at the end |
| `scripts/clue-world-map.ts` | extended | Also writes `regionShapes.json` |

No rule, saved-game, API or database change. No new dependency. No new request: the map data is a static import, the drawings are inline SVG, and the panel's photos are `SuspectPhoto` with `loaded` at `CARD_PHOTO_PX`, which never asks (`requests.mjs` holds a board to its gems, fonts and photos).

#### 1. Where the On camera row's jobs go (all boards)

| Job | New home |
|---|---|
| Camera's answer | A stamp "Yes" or "No" beside the gem in its question's head: 48.6 of 54 px **(m)**, 12 px UI font. `th[data-tag]` takes over `data-have` and `data-answer` (the rules' own). What is **shown** has its own marks: `data-stamp="yes\|no\|none"` on the stamp, `data-count` on the ring |
| Not answered yet | A 28 px ring round the gem, the gem at 80% inside it. Track: 1.5 px `control-edge` (3.5:1 on the light page, 4.3:1 on the dark). Filled part: 3 px `neutral-10` (6.0:1 and 4.4:1 on the track). The gem colors are too pale to carry it. When the answer lands the ring goes, the gem is full size and the stamp appears. The head keeps its height: 64, 53 and 74 px **(m)** |
| The head button's name | "Range: Does it live in West Africa? 3 of 20 gems", or "The camera says No", or "Never answered" |
| Gems fly to | `data-flight-target={tag}` on the head's gem |
| Witness notes: open, count, purple gem's target, pulse | `NotesButton`: notebook icon and count, `data-flight-target="notes"`, same `openNotes`, same three pulses when a note comes in. Its name is only "2 witness notes: open them" or "No witness notes yet". Continent: right end of the status row. Chapter: first in the panel's strip, outside the part that scrolls. Exactly one on a page |
| Ruled-out count | First words of the table's sr-only caption: "One of these 5 animals is the one on camera. 2 ruled out." Rows keep ", ruled out" |
| Reveal at round end | Below |

**Cells.** No boxes: rows are split by a 1 px `neutral-4` line. Unknown: a 6 px dot (`control-edge`) in a button that fills the cell, with today's accessible name. Pencil guess: handwritten "yes?" / "no?" in place of the dot. Answer: "Yes" in `color-1` bold, "No" in `neutral-7`. Purple highlight, flash, sparkle and crossed-out guess stay. So do `td[data-hidden]`, `data-pencil`, `data-highlight`, `data-yes`, `data-miss` and `data-guess`.

**The reveal.** One mechanism moves rows: `useRowOrder`.
- It takes the animal to raise (`landOn`) in place of today's `ended`. Once any slide has finished, as today, it puts that row first, slides all rows with the same code over 800 ms, and then reports `risen`. If the row is already first (every win by release: the other four are out) or motion is reduced, it reports `risen` at once.
- `landing`, `matched`, motion's `y` and `layout`, and `cameraRow` go; the rows become plain `<tr>`. The row is moved, never mounted again, so the mystery's photo is never asked for at the end.
- While rising, the row keeps the class `z-30`, and its cells get an opaque `neutral-1` ground: the quiet table has no cell fills to hide the rows it passes over.
- On `risen` the row gets `data-match`, the yellow outline and `ev-lit` on its name cell. That flash is the beat a reveal without movement needs. Its button's name now starts with "On camera: ". After 900 ms `onLanded` fires, as today. `review` keeps all of it. The saved row order has the mystery first from then on, so a reload doesn't raise it twice.

**At the review.** An answered column's cells hold their word on green (same as the camera) or on red with a 2 px inset `error` ring (different). No stripes: a 2 px red line through a word can't be read. The word against the head's stamp says it without color. `.ev-stripes` and its key entry go. A column never answered shows "–" in the stamp's place, and the records' Yes/No in `neutral-7`. During play nothing marks a clash, as today.

#### 2. Height budget

The board's size wins; everything else shares what is left. All numbers **(m)** except the continent row at 375×548.

| Phone | Head + spacing | Panel | Each of 5 rows | Board today | Board, chapter | Board, continent |
|---|---|---|---|---|---|---|
| 390×844 | 84 | **150** | 44 | 390 | 390 | 390 (rows 56) |
| 360×800 | 84 | 136 | 44 | 360 | 360 | 360 (rows 56) |
| 375×667 | 73 | **98** | 34 | 326 | 326 | 368 |
| 360×640 | 73 | 98 | 34 | 299 | 299 | 341 |
| 320×720 | 94 | 98 | 43.6 | 310 | 310 | 310 (rows 52) |
| 375×548 | 73 | **42** | 34 | 263 | 263 | 265 |

| Window (`lg`) | Chapter: panel, row / photo, room left under the first note | Continent: row / photo, room left |
|---|---|---|
| 1024×400 | 98, 40 / 36, notes in the drawer (table ends at 398) | 40 / 36, drawer |
| 1024×520 | 98, 40 / 36, drawer | 45 / 41, drawer |
| 1024×538 | 98, 40 / 36, 0 px | 48 / 44, 0 px |
| 1280×600 | 98, 52 / 48, 2 px | 52 / 48, 44 px |
| 1280×720 | 98, 52 / 48, 122 px | 52 / 48, 164 px |
| 1280×800 | 150, 52 / 48, 150 px | 52 / 48, 244 px |
| 1280×1080 | 150, 52 / 48, 430 px | 52 / 48, 524 px |

These rules gave those numbers. They replace `globals.css:94-114`:

```css
:root {
  --ev-spare: calc(100dvh - 100vw - 84px - env(safe-area-inset-top) - env(safe-area-inset-bottom));
  --ev-beside: 40px;  /* what shares the height with the table: the notes button's row (compact) */
  --ev-row: clamp(34px, calc((var(--ev-spare) - var(--ev-beside)) / 5), 56px);
  --ev-photo: min(calc(var(--ev-row) - 4px), 44px);
}
:root:has(main[data-panel]) { --ev-beside: 42px; }
@media (min-height: 560px) {
  :root { --ev-beside: 56px; }  /* the status row */
  :root:has(main[data-panel]) { --ev-beside: clamp(98px, calc(var(--ev-spare) - 220px), 150px); }
}
@media (min-width: 48rem) {
  :root { --ev-row: 34px; --ev-beside: 56px; }
  :root:has(main[data-panel]) { --ev-beside: 150px; }
}
@media (min-width: 48rem) and (max-height: 740px) { :root:has(main[data-panel]) { --ev-beside: 98px; } }
@media (min-width: 64rem) {  /* 240 = head, spacing (100) + the notes' heading and one note (140) */
  :root { --ev-row: clamp(40px, calc((100dvh - 240px - var(--ev-beside)) / 5), 52px); --ev-photo: min(calc(var(--ev-row) - 4px), 48px); }
}
```

- `WIDE` becomes `(min-width: 64rem) and (min-height: 538px)` for both boards: 240 + 98 + 5 × 40. One number is enough; continents lose the list beside the board only between 508 and 537 px.
- `main[data-panel]` marks the chapter. The panel's height is `--ev-beside`, its 4 px padding included.
- From `md` up the panel is the first area of the side column: `'board panel' 'board grid' 'board .'`, and `'board side'` last at `lg`.

**Inside the panel** there is one layout for every view, so nothing moves or unmounts when the picture changes:

| Part | Panel 136 px and up | 98 px | Compact, 42 px |
|---|---|---|---|
| Picture, 4:3, at most 176 px wide | 176×142 at 150 px | 120×90 | 53×40 |
| Captions (12/16) | under the picture, inside its box | same | at the end of the label line |
| Label line: words, then stamp or count | 16/24 | 16/24 | 14/16, one line |
| `StatusTicker` | 14/20, three lines | 12/16, two lines | not shown, as today |
| Strip | 28 | 28 | 24 |

- **Captions** are short facts about the picture: region answers that don't fit the map ("✗ USA & Canada"), "3 of 5 animals", "Ruled out". One slot for all three.
- An animal's name as the label is 14/20, and 12/16 at `narrow`; other labels are 14/20 at `narrow`. Then "Yangtze Giant Softshell Turtle", the longest name (192 px at 14 px), fits one line at 375, 360, 352 and 320, and two lines at 360×800, where there is room.
- Tallest sum at 98 px: 84 of 90. At 136 px: 108 of 128. In compact: 40 of 40. No button is clipped at any size above, nor at 768×1024, 900×600 and 1024×540 **(m)**.
- The type size follows the panel's height with a container query (128 px inside), not the window's, because the panel's height depends on the window's width too.
- In compact the count reads "12/20" (its name stays "12 of 20 gems"). Two earlier answers fit beside the longest label at 375; at 320 the last one is shortened with "…", its ✓ or ✗ first.
- `font-data` has no g, y, Y or N: the stamp, "gems" and the captions use the UI font.

**Continent status row.** A flex row in `[grid-area:status]` holds the ticker and `NotesButton` (48 px; 32 px in a 40 px row in compact, where the ticker is hidden). `boxRef` moves from the ticker to this row, so a drawer covers all of it at every height. In the chapter there is no `boxRef`.

#### 3. What the panel shows

```ts
type Answer = 'yes' | 'no' | null;               // null until the last gem has landed (answerShown)
interface PanelKnown {
  questions: { tag: string; have: number; answer: Answer }[];   // `have` = the shown count
  notes: { sign: string; also: string[]; fits: number }[];
  ruledOut: number[];                            // marked, still on the board; in card order
  gone: number[];                                // off the board
}
type PanelFocus = { kind: 'start' } | { kind: 'question'; tag: string }
  | { kind: 'note'; sign: string } | { kind: 'animal'; id: number };
function focusAfter(before: PanelKnown, now: PanelKnown, focus: PanelFocus): PanelFocus;
```

`PanelKnown` has no mystery, no unseen answer and no pending answer, so the panel can't leak one.

**One state: the last thing that happened wins.** `usePanelFocus(known, quiet, ended)` holds one `PanelFocus`. A tap or a finished move replaces it; nothing else does. `selected` stays what it is today, the grid's and the board's pick. The panel never reads it, so there is no order of precedence between the two.

`focusAfter`, first match wins:
1. A new camera answer. Two at once: the left column.
2. A new witness note (the last, if two).
3. An animal newly ruled out or gone, that was neither before (lowest card number).
4. The question whose shown count grew most, then the left one.
5. Nothing new: stay.

Gem totals per move are not needed. The brief ranks by gems only when no answer landed, and then no count has reached its cap, so the difference in `have` is exact.

**Before and after.** Both `gems-matched` handlers run in one event, so React puts the first clear's results and `busy` in one commit (`useAnimalSession.ts:173`, `AnimalGame.tsx:351`). Auto rule-out marks in a later commit, sometimes after quiet has begun (`useAnimalSession.ts:298-301`). So "before" is the last quiet state **seen before the move**, and it is kept until the next move or the player's tap:

```ts
// refs: last = before = NOTHING (all empty) at mount; quietNow = the latest `quiet`, written in an effect
useEffect(() => {
  if (!quiet) { before.current = last.current; return; }          // a move is on
  last.current = known;
  const from = before.current;                                     // null: a tap has the panel
  if (from && !(ended && from !== NOTHING)) setFocus(focus => focusAfter(from, known, focus));
}, [quiet, known, ended]);
const look = (focus: PanelFocus) => { if (quietNow.current) before.current = null; setFocus(focus); };
```

- An animal ruled out one commit after quiet is compared with the same "before", so a new answer still comes first.
- After a tap, later marks don't take the panel back. A tap during a move shows at once, and the move's news replaces it at quiet.
- Two moves with no quiet moment between them are told as one.
- A reload starts from `NOTHING`, so it tells the round so far. No saved state. So does each new round: `ChapterPlay.tsx:59` gives every round its own `AnimalGame` (`key={run.at}`).
- Once the round has ended (`session.end`), the focus is frozen. Out of moves isn't the end: the last move's answer still shows.
- `quiet = !boardBusy && !flying`. `flying` moves from `EvidenceGrid.tsx:197` to `AnimalGame`, which passes `busy={!quiet}` to the grid, so rows and panel wait for the same thing.
- `known` must be memoized. `useShownOrders` returns a new array on every render today: make it return the same one while the numbers are the same, or the effect runs on every render.

`look` is called by a row tap, a tile tap, the field guide's arrows, a question tap, a chip tap and `rule()`. It does nothing unless the round is playing. A slide therefore shows the animal with its ✗ without selecting it, and picking a row off again leaves the panel as it is. The hook also runs on continents, which don't draw it.

| Focus | Picture | Label line | Captions |
|---|---|---|---|
| Round start | camera icon | "Who is on camera?" | |
| Question, open | its picture, dashed | name, "12 of 20 gems" | earlier regions not on the map |
| Question, answered | filled ✓ or hatched ✗ | name, stamp | same |
| Note | its picture | word, then "or …" in small type | "3 of 5 animals" |
| Animal | photo; with ✗ when ruled out or gone | name | "Ruled out", or "Left the board" (true of an escape too) |

**Messages.** The chapter gets the same `StatusTicker` with `facts=[]`: the answers and notes it would rotate are now pictures. It is mounted in every view and never covered by one, so it keeps its state and `tickerHeld` stays as it is.

| | Panel 98 px and up | Compact |
|---|---|---|
| Hints, the witness intro (once), "The … is back in.", why Auto rule-out keeps an animal out | in the ticker, whichever picture is up | not on screen, as today at this height; `tickerHeld` keeps the intro unread |
| `BOARD_KEYS_HINT` | in the ticker (`keys`) | the line under the table, as today |
| Screen readers | the three live regions in `AnimalGame`, unchanged on both boards. The panel isn't live, so nothing is read twice | same |

**Gates** (all sizes; both boards for the notes button):

| Control | Playing | Out of moves | Round over, until the card | Review |
|---|---|---|---|---|
| Rule out / Bring back | on; no button for an animal that is gone | gone | gone | gone |
| `NotesButton`, note chips | on | disabled | disabled | disabled |
| Question heads, rows, cells | as today | as today | as today | as today |

One rule covers the first two lines: `round.status === 'playing'`. "Disabled" keeps the look and the count. Rule out and Bring back are one button element whose words flip, so keyboard focus stays on it. Bring back on an animal Auto rule-out holds keeps today's answer: it stays out and the message says why.

#### 4. The map

- **Source:** live `natural_earth.countries` through `COUNTRY_SHAPES_CTE` (`scripts/countryShapes.ts`), in `scripts/clue-world-map.ts`. That splits Indonesia at Lydekker's Line (`IDP` is New Guinea) and marks France's overseas parts. One read-only query, 2.4 s on a local copy; the output is committed. Add a line to the Natural Earth item in `CONTENT_LICENSE.md`. Nothing comes from `field-hud.html`.
- **Which parts are drawn**, one rule per problem:

  | Problem | Rule |
  |---|---|
  | Remote islands and the 180° line (Aleutians, Chathams, Macquarie, Easter Island, small Fiji) | Keep a part only if `ST_Area > 0.5` square degrees, the script's own limit. Every part of the USA, New Zealand and Fiji that lies across 180° is smaller |
  | Russia (Chukotka is large) | `ST_ShiftLongitude` on `RUS` only: it runs on to 190° |
  | Galápagos | Also keep every part of `ECU` west of 89° W |
  | French Guiana | `FRA` with `country_parts.continent = 'South America'` is `south-america` |
  | Greenland | `GRL` is plain land, in no region: the question says "the USA and Canada" |
  | `UMI`, `IOA` (no region in `regions.ts`) | All their parts are under the limit |

  ```sql
  parts AS (  -- `named`: code -> region from regionOfCountry (GRL -> 'greenland'), passed in as two arrays
    SELECT p.adm0_a3 AS code,
           CASE WHEN p.adm0_a3 = 'FRA' AND p.continent = 'South America' THEN 'south-america' ELSE n.region END AS region,
           CASE WHEN p.adm0_a3 = 'RUS' THEN ST_ShiftLongitude(d.geom) ELSE d.geom END AS geom
    FROM country_parts p LEFT JOIN named n ON n.code = p.adm0_a3 CROSS JOIN LATERAL ST_Dump(p.geom) d
  ), kept AS (SELECT * FROM parts WHERE ST_Area(geom) > 0.5 OR (code = 'ECU' AND ST_XMax(geom) < -89))
  -- then per region: ST_SimplifyPreserveTopology(ST_Union(geom), 0.5)
  ```
- **The script throws when:** a kept part has no region; a region in `REGIONS` other than `micronesia` and `polynesia` has no shape; a region other than `eastern-europe` (Russia) is wider than 130°; or `south-america` doesn't reach 91° W. The two world files it already writes must come out unchanged.
- **Format:** `{ regions: { [key]: { box: [x1,y1,x2,y2], at: [x,y], d } }, greenland: d }`, in degrees with y = −latitude, one decimal. `at` is the centre of `ST_MaximumInscribedCircle`, so ✓ and ✗ sit on land.
- **Measured with this rule (m):** 20 regions and Greenland, 38 KB, **13.2 KB gzipped** (0.3° is 20.8, 0.8° is 8.9). Boxes, in degrees wide × high:

  | usa-canada | east-asia | southeast-asia | australia-nz | south-america | west-africa | widest other |
  |---|---|---|---|---|---|---|
  | 119×64 | 72×35 | 39×39 | 65×36 | 57×68 | 34×23 | eastern-europe 178, then melanesia 48 to north-africa 56 |

- **Micronesia and Polynesia** have no shape and get the category mark. All 20 others are the land behind the asked ones.
- **Galápagos:** the islands are in the shape but about 2 px wide, so a ring at a fixed point (90.6° W, 0.4° S) marks them. No text on the map.
- **What is in view** (`regionsInView(shown, answered, compact)`): start with the shown region's box. Take the answered regions in question order: add one if the box stays within **125° × 105°**, else **skip it and go on**. Skipped ones become captions. In compact all the others are captions.
- **The view:** that box plus 10%, at least 40° wide, widened to 4:3. ✓ and ✗ are 7% of its width (16% in compact). The outline is painted under the fill (`paint-order: stroke`), so Canada's small islands don't turn black.

| Round | On screen | Box | At 120×90 |
|---|---|---|---|
| 1 | South America + West Africa | 108×83 | One view, clear |
| 2 | East Asia + Australia/NZ, "✗ USA & Canada" | 105×100 | Clear, map 74 px high |
| 2 | USA & Canada, the other two as captions | 119×64 | Clear, map 58 px high |
| 3 | Southeast Asia, "✗ USA & Canada" | 39×39 | Clear |

The other pairs are 351° and 303° wide, which can't be read on any phone. All four views were drawn and looked at, at 390×844, 375×667 and 375×548 **(m)**. The view changes with a short fade, no flight.

#### 5. Which picture

```ts
type Picture = { kind: 'map'; region: string } | { kind: 'weight'; band: SizeBand }
  | { kind: 'ground'; ground: 'freshwater' | 'grassland' } | { kind: 'sign'; sign: DrawnSign }
  | { kind: 'mark'; category: ChargeCategory };
function pictureOfQuestion(tag: string): Picture;
function pictureOfSign(sign: string): Picture;
```

- `DrawnSign` is the ten: camouflage, flat_body, star_pattern, flat_shell, giant_tortoise, yellow_legs, spots, strong_bite, underwater_breathing, webbed_feet. All ten can come up in the chapter (checked against `witnessNotes` for all 15 round and animal pairs).
- The drawings are a `Record<DrawnSign, …>` and `CluePicture` switches over `kind` with a `never` default, so a missing drawing fails typecheck. Anything else is `mark`: category mark and word, never an empty box.
- Port only the two grounds the chapter asks about.
- **Secrecy:** both functions take a tag or a sign and nothing else. No animal, class or mystery reaches them.
- **State without color:** open = dashed edge; yes = filled with ✓; no = hatched with ✗; and always the word. Each picture is `role="img"` with its state in its name: "West Africa: no", "Fresh water: not answered yet".
- **Paint:** drawings sit on their own light paper in both themes. Their literal colors live in `CluePicture.tsx` and `RegionMap.tsx`, the only two files added to `HEX_ALLOWED`. Those files hold nothing but SVG; labels, stamps, captions and buttons stay in `RoundPanel.tsx`, on theme tokens.
- **Words:** `traitLabel(tag)` and `signPhrase(sign)`, which exist. The young question reads "1–2 young" in the game, not "one young at a time" as in the brief; keep the game's words.

#### 6. Collected notes

`NotesButton` and the Rule out button stand still at the start of the strip. After them, one chip per note scrolls sideways, newest first, at **every** panel height: a small picture **and its word**, 28 px high (24 in compact). The word is needed: 28 of the 38 signs that can come up share five category marks. A tap shows the note big. A chip's name is its word and "3 of 5 animals", so a screen reader needs no tap. The notes button opens the drawer with every full sentence, as today. A mystery can hold up to 18 notes, so one row can't be assumed.

#### 7. Words

One set for all boards. The implementer writes plain placeholders; Gemini rewrites them at the end. `turtles.copy.json` isn't touched.
- `roundHint.ts` (five hints, **at most 70 characters each**; today's are 72 to 85), `PANEL_TEXT`, and in `AnimalSheets.tsx` the steps, tips, example and round-end key.
- They say: answers are at the top of each question's column; an unknown answer is a dot; the ring shows how many gems are in; at the end a red ring is a different answer.
- "Yes", "No", "Rule out" and "Bring back" are fixed by the brief. The field guide's "Undo: not ruled out" (`AnimalSheets.tsx:170`) becomes "Bring back".
- Docs: the places in finding 6, the comments in `globals.css`, `AGENTS.md` ("Where Things Live", and the list of E2E parts).

#### 8. Scripts and E2E

| `scripts/e2e.mjs` today | Then |
|---|---|
| `tr[data-mystery] td[data-tag]` | `thead th[data-tag]` (`data-have`, `data-answer` as before) |
| `/YES\|NO/` and "3/20" in a cell's text (`:315,320,1233`) | `[data-stamp]` and `[data-count]` in that head, never its text |
| `__watchPills` (`:397-422`) | A ring watch: filled part on track and track on page at least 3:1 in both themes, and the count changes as a gem lands |
| `tr[data-mystery][data-match]`, "its own row gone" (`:2859-2868`) | `tr[data-suspect][data-match]` is the mystery's row, the first one, and its name starts "On camera" |
| Row freeze: `trackLiveRows`, `replay.rows` (`:352-372,2892-2901`) | The rise starts at `tr[data-suspect].z-30` or `[data-match]`. Compare the other four's order; the mystery is first |
| The sort test's rise (`:3208-3246`) | It ends at the first row's top. Keep its set-up, which sinks the mystery's row first |
| Ruled-out counter (`:2514`) | The caption |
| "The grid doesn't name the mystery" (`:1644`) | The caption says one of these 5, and no row has `data-match` |
| Exact heights (`:1095`) | Still exact: board 390 and 341, field guide 480 and 397, at 390×844 and 360×640 |
| Hint words, `how-to:v5` (`:259,1285,1289`) | `HINT_TEXT` and `ANIMAL_HOW_TO_KEY`, through `importSrc` |

`scripts/shots/take.mjs:169`: drop `tr[data-mystery]` from the selector. The website's pictures then show the old table until retaken; say so in the Summary. `check-live-board.mjs`, `e2e/chapter.mjs`, `e2e/requests.mjs`: no change expected.

**A new part, `panel`** (`scripts/e2e/panel.mjs`, `ALL_PARTS`): nothing tests the panel today, and it runs without the 26-minute game part. It opens the chapter's board and one continent board, plays moves with `__cc.validMoves()` and `drag`, and checks:
- the heights in both tables of section 2, exactly; one notes button, its flight target in view; no clipped button or name, with the longest name; 24 px targets;
- no picture filled before its count is full; two answers in one move show the left one; **with Auto rule-out on, a move that lands an answer and rules an animal out shows the answer**; a note or a release in a move's first clear is told; a tap after that move keeps the panel;
- a message shows while an animal is up, and the witness intro still comes once;
- the captions of rounds 2 and 3; chips and captions at 375×548;
- every gate in the table of section 3, on a phone and at `lg`, out of moves by keyboard too;
- a win by release: the row flashes, no photo is asked for;
- axe in both themes, reduced motion, and the brief's screenshots.

Old checks stay in the game part with new selectors.

### Rejected alternatives

- **Keep the row, restyled:** the brief removes it, and it costs the 42 to 56 px the panel needs.
- **A separate top bar for menu and moves** (as in the mockup): costs about 40 px, so the board would shrink on short phones.
- **Panel between table and board:** the brief says above, and drawers would cover it.
- **A smaller board, or rows under 34 px at 375×667:** breaks the gem floor, or the photo as a handle.
- **A layout of its own for each view:** the animal view had no room for messages. One layout has.
- **`selected` as a second source for the panel:** needs a precedence rule, and a slide would have to select.
- **Counting each move's gems from board events:** only breaks a tie the brief doesn't ask about.
- **MapLibre or a world image in the panel:** new requests, heavy, and no per-region states.
- **Zooming out to the world in rounds 2 and 3:** drawn, and unreadable.
- **A second hint component for the chapter:** duplicates 120 lines of timing logic.
- **Saving the panel's focus:** changes the saved game for a view that can be worked out.
- **Splitting `e2e.mjs`:** worth doing, not in this mission.

### Arguable calls, and the option taken

1. **Three of the ten drawings contain a plain turtle outline** (camouflage, giant tortoise, underwater breathing). The brief names these ten, and all five animals share that shape, so it tells nothing. The rule's "outline" is the range on the map. The owner should still look at these three.
2. A new note, and an animal newly ruled out, come before "most gems". Every move collects gems, so otherwise they would never show.
3. Two answers in one move: the left one shows. The other has its stamp, and its mark on the map if it is a region in view.
4. The panel stays on what the player tapped until a move brings news.
5. In compact the hints and messages aren't on screen, as today. So a tap on Bring back that Auto rule-out refuses changes nothing visible there; a screen reader says why.
6. In the chapter the field guide and the round-end card are as tall as the board: 390 px instead of 464 at 390×844, 326 instead of 382 at 375×667. Both scroll. The alternative covers the table.
7. Chapter photos at 390×844 are 40 px instead of 44, to give the picture 150 px.
8. The gem count is no longer always visible: the ring shows it roughly, a tap exactly.
9. On phones the continent's field guide now covers the notes button: close the guide to open the notes.
10. The how-to opens once more for returning players (`ANIMAL_HOW_TO_KEY` v5 → v6), since the screen it explains has changed.
11. Continent rows grow to 56 px on tall phones. 34 px stay blank under the board at 390×844 (18 today).

### Open risks

- **The note beside the board at 1280×600** has 2 px to spare in the chapter, measured with the "no notes yet" text. A longer first note scrolls, as today.
- **The live database's GEOS is older (3.9) than the one measured with (3.12).** Shapes may differ by a tenth of a degree. The script's checks and the panel part's captions catch anything that matters.
- **Chip drawings at 20 to 24 px** haven't been looked at. The word beside each carries the meaning.
- **The Auto rule-out refusal** ("… has an answer that doesn't match …") is longer than the panel's two lines at 98 px and three at 150 px, so its reason is cut until it scrolls (seen in the mock). Its placeholder should put the reason first, and Gemini gets the same length limit as the hints, without the animal's name: the panel already shows it.
- **The black squares round the rings** in `head-ring-stamp.png` come from the mock, not the design.
- **Round-end card at 326 px:** its button must be in view at 375×667 without scrolling. Add that check.
- **Landscape phones** have the least room. The sums say the board doesn't shrink; not measured.
- `regionShapes.json` adds 13 KB gzipped to `/explore` for continent players too, because both games share one script.
- The E2E changes are the largest part of the work and the easiest place to weaken a check by accident. Every changed check should still fail when its feature is broken.

## Architecture review (Fable)

Checked against `9064a919` (code as `7c637946`). The seven findings are real: every cited line holds. The height sums hold at all five sizes, and the board is never smaller than today, because the 98 px panel equals today's status line plus the Camera row and its divider (56 + 34 + 8), and the 42 px one equals the row and divider. `PanelKnown` and the two picture functions can't reach the mystery. Not run: the E2E.

```
VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. The map script's rule for small parts is missing, and the map breaks without it. Section 4 says only
   "grouped by regionOfCountry, 0.5° simplification". In live natural_earth.countries the USA's box is
   -179.1..179.8 (Aleutians past 180°), New Zealand's -178.0..178.8, and Australia reaches -54.8. Grouped as
   written, usa-canada and australia-nz are about 358° wide, so the zoom rule (125°) shows the whole world for
   three of the six regions the chapter asks about. The script's own filter (ST_Area(part) > 0.5,
   scripts/clue-world-map.ts:23) drops the Galápagos instead: Isabela is about 0.38 square degrees, Floreana
   about 0.01. The plan's spans (108x83, 105x100) show the architect's test page dropped the right parts, but
   not how. Fix: write the rule (which parts go; the ring sits on a fixed point, since Floreana is in no
   shape), and make the script fail when a region the chapter asks about has a box wider than about 130°, or
   South America's doesn't reach -91°.
2. At the review, a word on the red stripes can't be read. The design shows Yes/No in cells and says
   "clashing cells keep their stripes". Today those cells hold no visible text at the review
   (EvidenceGrid.tsx:437, `!done`), and .ev-stripes is 2 px lines of full --error (globals.css:505).
   neutral-7 and color-1 on --error are about 1.0:1, so every stripe cuts the letters. axe can't measure text
   over a background image, so no check would catch it. Fix: say what an answered column's cell shows at the
   review. Simplest: the word, the red fill and the mockup's ring, no stripes. The cell's word against the
   head's stamp already tells it without color.
3. Rule out / Bring back stay live after the round ends. "Round end and review: stays on the last view", and
   that view can be a ruled-out animal with Bring back. mark() ignores it once the round isn't playing
   (animalBoard.ts:540), but markSuspect still returns true (useAnimalSession.ts:290), so rule() says "The ...
   is back in." (AnimalGame.tsx:522-527). Today both ways in are gated (AnimalGame.tsx:595 `onMark`,
   AnimalSheets.tsx:93 `canMark`). The out-of-moves sheet covers only the board, so the panel can be tapped
   then too. Fix: the panel's buttons use the same gate (status 'playing', not released).
4. Screen readers lose which row is the camera's animal. Today the risen row's name starts with the sr-only
   words "On camera: " (EvidenceGrid.tsx:263). The new reveal gives the row an outline and data-match only.
   Fix: keep those words on the mystery's row from the reveal on.
5. E2E: "YES/NO -> Yes/No" on the head's text reads labels as answers. e2e.mjs:315 and :320 test the cell's
   whole text. A head's text also holds its label, and "North Africa?" and "North Europe?"
   (questionMatch.ts:136,139) match /No/. __gridFlying would stop waiting for those columns, and __watchRows'
   "no re-order while gems fly" check would pass without testing anything. Fix: the stamp gets its own
   element or attribute for what is shown (not data-answer, which is the rules' own), and the tests read that.

MISSED:
1. The ring becomes the only visible progress, so it needs its own contrast (WCAG 1.4.11, 3:1). The gem
   colors are about 1.3 to 2.5:1 on the light page (constants.ts:10). Draw the filled part in a color that
   passes against the track and the page in both themes (neutral-10, or a thicker line). The pill's contrast
   watch (e2e.mjs:397-422) has no successor in section 8: give the ring a check, or it is dropped silently.
2. "Before is the state when the move began" hides a race. The first clear's results are in the round state
   in the same commit that sets `busy` (useAnimalSession.ts:173, AnimalGame.tsx:351; notes and releases
   change at once, animalBoard.ts:491,495), and Auto rule-out marks one commit after quiet begins
   (useAnimalSession.ts:300). So "before" must be the last quiet state seen before the move, kept until the
   next move starts. Taken when `busy` turns true, it misses a note or release from the first clear.
   Refreshed at quiet, the auto-ruled-out animal replaces the new answer, against scope item 6. Add a check to
   the panel part: Auto rule-out on, one move lands an answer and rules an animal out, the panel shows the
   answer.
3. The reveal has no motion on every win by release. The other four are out by then, so the mystery's row is
   already first (suspectOrder.ts:14), dy is 0, and the reveal is an outline appearing. Today it always moves,
   and the camera card turns into the photo. Give that case a visible beat (the row's existing pulse is
   enough). The sort test's `rose` check (e2e.mjs:3240) must set up a mystery that isn't first. And re-order
   the row, don't mount it again: a new <img> for the mystery at round end is a request that names it, which
   is why EvidenceGrid.tsx:109,262 uses `loaded` today. The requests part would fail.
4. Under 560 px tall (375x548 is the iPhone SE in Safari, e2e.mjs:1053) the 42 px panel has no note chips and
   no earlier marks on the map, so scope items 4 and 5 don't hold there. That is acceptable, but it isn't
   under "Arguable calls". Add it, so the owner sees it.

SHOULD-CONSIDER:
1. Zoom rule: say "skip a region that doesn't fit", not "while". Round 2's order is USA, Australia, East
   Asia: stopping at USA would drop Australia from East Asia's view, against the plan's own table.
2. Heights: keep the exact checks with the new numbers (e2e.mjs:1124-1126), measured once. "At least" lets a
   board or field guide that is too tall pass.
3. Animal view at 320x720: by the plan's own numbers, 78 px plus a second name line is over the 90 px there.
   Check it before building the rest. At `narrow`, use initials as the grid does, or leave the strip out of
   this view.
4. Give each picture role img and a name with its state ("West Africa: no"), and each note chip a name. Keep
   one button element whose label flips between Rule out and Bring back, so keyboard focus survives.
5. Small traps. `font-data` (Open Runde) is cut to a few letters with no g, y, Y or N (globals.css:54-58), so
   "12 of 20 gems" and the stamp need the UI font. AGENTS.md's Testing section lists the E2E parts: add
   `panel`. Name the stale website pictures in the Summary. The arguable calls are otherwise the safest
   options. For call 1, the rule's "outline" is the animal's real range outline (field-hud.md:65,173), not a
   turtle shape all five share.
```

## Architecture review (Astra)

```
VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. `PanelKnown.out` conflates ruled-out and released animals. Preserve both states and expose whether marking is allowed. Otherwise the panel can offer invalid actions after release or round end.
2. Define the move boundary for `focusAfter`. Capture the last quiet state before the first clear and retain it through automatic rule-outs. Otherwise a delayed rule-out can replace a newly earned camera answer.
3. Capped progress cannot determine which question received more gems when both finish together. Preserve per-move gem totals for that comparison.
4. Define how map generation handles remote islands and the antimeridian. Otherwise individual regions can span nearly the entire world, defeating the zoom rule.
5. Preserve the mystery row’s accessible identification after the reveal. An outline and `data-match` alone do not identify it to screen readers.
6. The 42 px panel drops collected note pictures and earlier map answers. Provide an accessible compact way to revisit both, as required by the brief.

SHOULD-CONSIDER:
1. Keep the notes button outside the scrolling chip strip so its flight target stays visible.
2. Require chapter panel photos to use the existing preloaded picture cache.
3. Give question and note taps precedence over a previously selected animal.
4. Keep review text clear of the existing opaque clash stripes.
5. Retain upper bounds in layout checks to catch oversized boards and drawers.

Reviewed `agent/cc-picture-grid` at `b16d480e`. Remote freshness is unverified because the read-only workspace blocked fetch.
```

## Architecture review (Gemini)

The review as given; only its local file links were turned into plain text.

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Animal view drops `StatusTicker`, hiding user-facing messages and breaking ticker/witness-intro state.** The 98 px Animal view allocates 78 of 90 px to photo, name, action button, and notes strip with no `StatusTicker` slot (2026-12-27-cc-picture-grid.md:187-189), yet the plan requires that tapping Bring back on a mismatched animal with Auto rule-out on keeps Animal view up and "the message says why" (2026-12-27-cc-picture-grid.md:226-227). That explanation (`say(...)`, AnimalGame.tsx:522-527), other action/idle messages, and `BOARD_KEYS_HINT` when the board has keyboard focus (AnimalGame.tsx:598-603) render only in `StatusTicker` at `roomy` heights. In addition, unmounting `StatusTicker` during Animal view resets its `known`/`seen`/`paused` refs (AnimalGame.tsx:134-150), while hiding it without adding Animal view to `tickerHeld` (AnimalGame.tsx:574) lets `onRestRead` fire unseen and silently consume the one-time witness intro (AnimalGame.tsx:218-225, AnimalGame.tsx:297-302). Define where urgent/status messages and `BOARD_KEYS_HINT` display in Animal view, and preserve `StatusTicker` state and `tickerHeld` across panel views.
2. **Map generation omits Indonesia's Lydekker's Line split (`IDN` vs `IDP`) and bypasses `scripts/countryShapes.ts`.** Section 4 groups `natural_earth.countries` by `regionOfCountry` and special-cases only French Guiana and Greenland (2026-12-27-cc-picture-grid.md:231-237). In Natural Earth, all of Indonesia is `adm0_a3 = 'IDN'`, which `regionOfCountry` maps to `southeast-asia` (regions.ts:207), whereas the game's own shared `COUNTRY_SHAPES_CTE` splits Indonesia along Lydekker's Line into `IDN` (`southeast-asia`) and `IDP` (`melanesia`, countryShapes.ts:8-40, regions.ts:132-135, chapters.ts:229). Round 3 asks `region:southeast-asia` (chapters.ts:313), so grouping raw `natural_earth.countries` draws Indonesian New Guinea inside Southeast Asia (wrong boundary and inflated east span) and duplicates France's overseas split. Reuse `country_parts` from `scripts/countryShapes.ts` in `scripts/clue-world-map.ts`.
3. **Desktop `lg` height budget (`--ev-row`, `--ev-photo`, and `WIDE`) does not account for the chapter's taller panel.** At `lg`, `--ev-row` currently reserves `304px` for header/spacing (108), status line (56), and notes heading + one note (140), and `WIDE` requires `min-height: 508px` (`304 + 6×34`, globals.css:108-113, AnimalGame.tsx:72). In the chapter, `RoundPanel` is 98 px (`<= 740px` tall) or 150 px (`> 740px` tall) plus spacing (2026-12-27-cc-picture-grid.md:181-183) — 42 to 94+ px taller than the 56 px status line. Simply dividing by 5 without increasing the chapter's `lg` reserve and `WIDE` min-height clips `side-notes` on short desktop windows (e.g., `1280×600`, e2e.mjs:1203-1222, and `1024×520`) while `WIDE` disables the notes drawer. Also, setting `--ev-photo: min(row - 4px, 44px)` on `:root` (2026-12-27-cc-picture-grid.md:181, globals.css:95) caps `lg` photos at 44 px unless explicitly overridden at `lg` to reach 48 px.
4. **Moving `NotesButton` and adding note chips outside `EvidenceGrid` drops the `review` interaction gate.** Today `EvidenceGrid` disables `onNotes` during `reviewing` (AnimalGame.tsx:595, EvidenceGrid.tsx:265), and `sideNotes` unmounts during `reviewing` (AnimalGame.tsx:621). With `NotesButton` moved to the continent status row and `RoundPanel`, and tappable note chips in `RoundPanel` (2026-12-27-cc-picture-grid.md:160,260), the plan specifies no `reviewing` disable gate on either. During review, `RoundPanel` stays uncovered above `RoundEndSheet` on phones and beside it on desktop: tapping note chips breaks "Stays on the last view" (2026-12-27-cc-picture-grid.md:220), tapping `NotesButton` opens modal `z-[8200]` `NotesSheet` (AnimalSheets.tsx:480, Sheet.tsx:21) over `z-[8000]` `RoundEndSheet` (AnimalSheets.tsx:666) on phones, and `NotesButton` becomes a dead no-op button at `lg` because `sideNotes.current` is null (AnimalGame.tsx:579-586). Gate both `NotesButton` and note chips off during `reviewing` (and while `out-of-moves` covers the screen).

SHOULD-CONSIDER:
1. **Decouple chapter panel focus from `selected` in `rule()`.** Sliding an unselected row skips click and never sets `selected` (EvidenceGrid.tsx:166-171), whereas forcing `selected` in `rule()` emits `clue-board-select` so a ruled-out tile pulses on Phaser (AnimalGame.tsx:383) and makes deselecting the row snap the panel away. Drive the panel from a single focus state that taps and `rule()` update directly, leaving `selected` to clear on `rule()` as today.
2. **Put `boxRef` on the continent status/notes row container, not `StatusTicker`.** Keeping `boxRef` on `StatusTicker`'s `<button>` misses the 40 px `NotesButton`-only strip under 560 px height (where `StatusTicker` is hidden) and misreads the row's top margin (AnimalGame.tsx:333).
3. **Give `NotesButton` a dedicated accessible name instead of keeping today's.** Today's `aria-label` starts with `"On camera: one of these 5 animals, N ruled out."` (EvidenceGrid.tsx:277), which still names the removed row (Scope 9) and duplicates the ruled-out count moved to the table caption (2026-12-27-cc-picture-grid.md:160-161).
4. **Specify the mystery row's `rising` → `matched` handoff and its E2E row-freeze checks.** Moving the keyed mystery `<motion.tr>` to index 0 while `landing` stays active for 900 ms must clear `y: -landing.dy` and disable `layout` on that row so it does not jump above the table (EvidenceGrid.tsx:344-360); also update `trackLiveRows` and `replay.rows` in e2e.mjs:354-370 and e2e.mjs:2898-2901, which currently assume the mystery leaves `tr[data-suspect]`.
5. **Keep all themed UI chrome out of `HEX_ALLOWED` files.** Adding `CluePicture.tsx` and `RegionMap.tsx` to `HEX_ALLOWED` (check-theme.mjs:11) disables literal-color checks across those entire files; keep every label, stamp, and button in `RoundPanel.tsx` so only pure SVG drawing paints bypass the check.

## Revision notes

Sections are those of Target design. All MUST-FIX items are accepted except Astra 3, which is met by a simpler rule.

**Fable, MUST-FIX**
1. Map parts (with Astra 4): accepted. Rules, the script's four checks and the measured boxes are in section 4.
2. Words on stripes (with Astra should 4): accepted. Word on red with a 2 px ring, no stripes: section 1, "At the review".
3. Rule out live after the end (with part of Astra 1): accepted. One gate, `playing`: section 3, Gates. One detail differs: the out-of-moves sheet does cover the whole screen for a finger (`AnimalSheets.tsx:560-561`); the keyboard can still reach behind it, so the gate is needed.
4. "On camera" for screen readers (with Astra 5): accepted. Section 1, The reveal.
5. "No" in "North Africa?": accepted. `data-stamp` and `data-count`: sections 1 and 8.

**Fable, MISSED**
1. Ring contrast: accepted. Colors and ratios in section 1; the ring watch in section 8.
2. The before/after race (with Astra 2): accepted. Section 3, "Before and after", and its check in section 8.
3. No motion on a win by release: accepted. `ev-lit` flash, row moved and never remounted: section 1. The sort test already sinks the mystery's row; keep that.
4. The 42 px panel loses notes and old marks (with Astra 6): no longer true. A label line and the same strip fit in 42 px, so chips and earlier answers stay and the board doesn't shrink (measured): section 2.

**Fable, SHOULD-CONSIDER**
1. "Skip", not "while": accepted, section 4.
2. Exact heights (with Astra should 5): accepted, section 8. Finding 7 no longer says "at least".
3. Animal view at 320: settled by the single layout. 76 of 90 px, no initials needed: section 2.
4. Picture and chip names, one flipping button: accepted, sections 3, 5 and 6.
5. `font-data`, the parts list, the website's pictures, the meaning of "outline": accepted, sections 2, 7, 8 and arguable call 1.

**Astra, MUST-FIX**
1. Ruled out and gone are separate in `PanelKnown`; marking is gated: accepted, section 3.
2. See Fable missed 2.
3. Per-move gem totals: the fact is right, the totals are rejected. The brief ranks by gems only when no answer landed, and then no count is capped. Two answers at once: the left one. Section 3.
4. See Fable 1.
5. See Fable 4.
6. Accepted; see Fable missed 4.

**Astra, SHOULD-CONSIDER**
1. Notes button outside the scrolling part: accepted, section 6.
2. Preloaded photos only: accepted, Target design (no new request).
3. Taps before a selected animal: met by the single focus state, section 3.
4. See Fable 2.
5. See Fable should 2.

**Gemini, MUST-FIX**
1. Messages lost in the animal view: accepted. The ticker is in every view and never unmounts, so `tickerHeld` needs no change: section 3, Messages.
2. `countryShapes.ts`: accepted, section 4.
3. `lg` heights: accepted. New formula, `WIDE` 538, 48 px photos set at `lg`, all measured: section 2. The 52 px rows at 1280×600 do fit (598 px needed); the real fault was at 1024×520, where rows must be 40 px and the notes a drawer.
4. Review gate for the notes button and chips: accepted, section 3, Gates.

**Gemini, SHOULD-CONSIDER**
1. One focus state, `selected` left alone: accepted, section 3.
2. `boxRef` on the status row: accepted, section 2.
3. A name of its own for the notes button: accepted, section 1.
4. The rise's handoff and its E2E: accepted, by dropping the second mechanism, so there is no handoff: sections 1 and 8.
5. UI out of the `HEX_ALLOWED` files: accepted, section 5.

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-12-27 21:05 UTC: Baseline. Typecheck, lint and 311 unit tests pass; E2E 2483/2484, the one failure (a wait in the `requests` part) passed when that part ran again, 106/106.
- 2026-12-27 21:22 UTC: Architecture. Findings and target design written; sizes and the map measured in the running app by the architect. The lead spot-checked the code references the design rests on (camera row, flight targets, drawer top, Greenland, exact E2E heights, how-to key): they hold. No code changed, so no tests run.
- 2026-12-27 21:37 UTC: Fable review: APPROVE_WITH_CHANGES, 5 MUST-FIX, so the Revision stage is needed. The lead checked the code each MUST-FIX cites (the map script's area filter, the striped cells, the ungated `rule()`, the sr-only "On camera: ", the E2E's YES/NO readers): it reads as the review says. The live map boxes in item 1 are the reviewer's own query, not repeated. No code changed, so no tests run.
- 2026-12-27 21:38 UTC: Astra review: APPROVE_WITH_CHANGES, 6 MUST-FIX. New beyond Fable's: gem counts are capped, so two questions finishing together can't be ranked by them (item 3), and the 42 px panel drops the note pictures and earlier map answers (item 6; Fable accepted that as an arguable call, so the Revision has to settle it). Items 1, 2, 4 and 5 overlap Fable's. The lead checked items 1 to 3 in `animalBoard.ts:389,481,494-512,538-549` and `useAnimalSession.ts:166-174,286-303`: they hold. No code changed, so no tests run.
- 2026-12-27 21:46 UTC: Gemini review: APPROVE_WITH_CHANGES, 4 MUST-FIX, all new beyond Fable's and Astra's: messages and the witness intro are lost while an animal shows in the panel (1); the map must take Indonesia's split and France's parts from `scripts/countryShapes.ts` (2); the `lg` height reserve and `WIDE` don't count the taller panel (3); the notes button and chips need the review gate (4). The lead checked each against the code: they hold. For item 3, the plan's formula gives 52 px rows at 1280×600, which needs about 614 px. For item 2, the Revision still needs its own rule for remote islands and Greenland: `country_parts` splits neither off. No code changed, so no tests run.
- 2026-12-27 22:09 UTC: Revision. All MUST-FIX items are settled: every one accepted except Astra 3's per-move gem totals, met by a simpler rule (two answers at once: the left one). The panel now has one layout for every view, keeps notes and earlier answers at 42 px, and has one focus state; the map script has exact rules and stops on bad shapes; the `lg` heights are redone. The lead checked the height sums by hand, the cited code (busy and first clear in one event, Auto rule-out's later commit, the capped counts, France's and Indonesia's split, one `AnimalGame` per round) and the mock pictures: they hold. Added one gap found in a mock: the refusal message is too long. The architect made two light reads of the live database, none of them writes. No code changed, so no tests run.

## Summary
