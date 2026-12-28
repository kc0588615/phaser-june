---
mission: cc-picture-grid
project: critter-connect
branch: agent/cc-picture-grid
status: done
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
- [x] Steps: `planner` writes Steps and Verification

## Baseline

2026-12-27, branch `agent/cc-picture-grid` `7c637946` = `origin/main` `eb8c249d` + this plan. `$S` = `/srv/critter-ai/agent-state/missions/cc-picture-grid`.

- `npm install` ran, no file changed. No migration: the repo has none, and the mission does no DB writes. `.env.local` points at live `phaser_june` (read only here; the file's "dev copy" comment is out of date).
- `npm run typecheck` 0; `npm run lint` 0; `npm test` 311 pass, 0 fail. Logs `$S/baseline-{typecheck,lint,test}.log`. Not run: `npm run build` and `npm run e2e:site` (CI runs both).
- `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh`, seed 7: **2483/2484, exit 1**, 23.5 min. The one failure is in the `requests` part: "requests never stopped after the end of board 2 reloaded (1 on their way)". No failed request and no console error in the report. Run again alone (`E2E_PARTS=requests`), the part passed 106/106 on the same code, so every check has passed once, but not in one run. Artifacts `$S/baseline-e2e/full/` and `$S/baseline-e2e/requests-rerun/` (`report.json`, screenshots, `run.log`).
  - Likely cause, not proven: the harness clears its list of open requests just before a reload (`scripts/e2e/requests.mjs:155-158`), so one the old page sends in between is never seen to end. It is a flake that was there before this mission.
- **E2E time:** chapter 271 s, requests 146 to 199 s, the rest (about 16.5 min) is the game part. For a step, use `E2E_PARTS`; the parts never run side by side (2 CPUs, timed loads, and both would write `.next-e2e`). Typecheck and lint can run together. The game part is the slow one and most of this mission's changes land there, so consider a way to try the grid's checks alone. Every full run still covers everything.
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

**A new part, `panel`** (`scripts/e2e/panel.mjs`, `ALL_PARTS`): nothing tests the panel today, and it runs without the 16-minute game part. It opens the chapter's board and one continent board, plays moves with `__cc.validMoves()` and `drag`, and checks:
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

For each session: read the Brief, the design sections the step names, and its own text. "Design 1" is section 1 under Target design. Letters in brackets, like (Q), are commands under Verification. A step ends with its checks green, its box ticked, a Log line, and one commit of code and plan, pushed. Line numbers are those of `7c637946`; from S3 on, search by name.

**Order.** S1 stands alone. S2 moves code without changing the screen, so S3 and S4 stay small enough to review. The table is done on every board (S4) before the panel starts. S5 and S6 make the panel's parts, S7 puts them on screen, S8 proves them. Words, playtest and docs come last, when the screens stand still.

**Checks that changed must still be able to fail.** Two habits, from S3 on:
- **(K)** lists the kinds of checks that are gone since the baseline. Each one needs a successor, named in the Log. A check that is only deleted is a fault.
- **Faults.** Commit first. Then put the faults the step names into `src`, run the part, and see each one reported by a check of its own. Take them out with `git checkout -- <files>` (never `git stash`), and name fault and check in the Log. Keep the faults as a script in `$S/scripts/`, which refuses to run when `src` isn't clean.

- [x] **S1 · The map's data.** Design 4. Nothing on screen yet.
  - Files: `scripts/clue-world-map.ts`; new `src/clueGame/regionShapes.json` (generated); new `src/clueGame/regionMap.ts` (typed shapes, the Galápagos point, `regionsInView`, the view's 4:3 box); one line in `CONTENT_LICENSE.md`, at Natural Earth.
  - `npm run clue:world-map` reads the **live** database: two reads as today and one new one, all light. A few runs at most. Keep the four checks as a function over the rows, before anything is written, so a bad result writes no file.
  - Trap: the script also rewrites `world-land.svg` and `world-land.geojson`. If git shows a change in them, the live GEOS differs, not our code: `git checkout -- public/assets/clue-match/`, commit only `regionShapes.json`, and record it under Decisions.
  - Trap: nothing comes from `field-hud.html` or from the mockups' `regions.json`.
  - Checks: (Q). 20 regions and Greenland; about 38 KB, and about 13 KB by `gzip -c src/clueGame/regionShapes.json | wc -c`; each box within 1° of Design 4's table. The throws, each seen once and taken out again: no area limit (a region is too wide), no `ECU` rule (South America stops short), one country left out of `named` (a part without a region), one region's countries left out (a region without a shape). A scratch script in `$S/scripts/` prints `regionsInView` for the three rounds, at both sizes: regions, box and captions equal Design 4's second table.

- [x] **S2 · Shared parts get files of their own.** Findings 2 and 5, Design 1 and 3 (`quiet`, `known`). The screen stays exactly as it is.
  - Files: new `StatusTicker.tsx` (out of `AnimalGame.tsx:133-256`, not reworded) and `QuestionHead.tsx` (out of `EvidenceGrid.tsx`'s head); `AnimalGame.tsx`, `EvidenceGrid.tsx`, `useShownOrders.ts`, all in `src/components/animalBoard/`.
  - `flying` moves from `EvidenceGrid.tsx:197` to `AnimalGame`; the grid gets `busy={!quiet}`. `useShownOrders` returns the same array while the numbers are the same.
  - Trap: the reveal starts on `!boardBusy`, not on `quiet` (`landOn`), also while gems still fly. Leave that.
  - Trap: the E2E reads the head's structure: `th[data-tag] > button` as a direct child, and in it `span.line-clamp-2` with the category mark followed directly by the text.
  - Before the first (A) deletes the baseline's run, save its kinds: (K), first line.
  - Checks: (Q); (E) `game`, all pass; (K) prints nothing for the game part. Compare three screenshots with the baseline's by eye: start, mid-round, round end.

- [x] **S3 · The On camera row goes.** Design 1 (all but Cells and At the review), Design 2 (continent rules), Design 8. For now the chapter's board uses the continent's layout, so both boards keep playing.
  - Files, app: `QuestionHead.tsx` (ring, stamp, name, flight target), new `NotesButton.tsx`, `EvidenceGrid.tsx`, `useRowOrder.ts`, `AnimalGame.tsx` (status row, `boxRef`, `WIDE`), `globals.css:94-114` (without the `main[data-panel]` rules, which come in S7).
  - Files, tests: `scripts/e2e.mjs`; new `scripts/e2e/panel.mjs` and its name in `scripts/e2e/parts.mjs`, before `requests`; `scripts/shots/take.mjs:169`. Model for the new part: `scripts/e2e/chapter.mjs` (contexts of its own).
  - Start `panel.mjs` with the continent's table, as the quick loop for this step and the next: board and row sizes of Design 2, exactly, at all six phones and seven windows; one `[data-flight-target="notes"]`, in view; ring, count and stamp as a question fills; the reveal, with and without movement.
  - Traps in the app:
    - The gem's landing sparkle (`landed`) sat in the row's cells. It moves to the head's gem.
    - The caption goes with `onMark` today. Keep it mounted all round, with the drag words only while playing: then the ruled-out count is always there and the table's height no longer jumps by 2 px.
    - The rising row is moved, never mounted again, or its photo is asked for at the end and `requests` fails.
    - `font-data` has no y, Y or N. And a font file first needed at round end fails `requests`: use a face and weight the board already draws.
    - `landOn` replaces `ended`, but a finger that is down, and a paused slide, are still waited for as today (`useRowOrder.ts`, last effect).
  - E2E lines that Design 8's table doesn't list but that break here too:
    - `:1069-1088` "rows one height and On camera unclipped" reads `tr[data-mystery] button` and would throw: now the notes button is unclipped.
    - `:1200-1237` ux4 and ux3 use the Camera cell and its pill: now the notes button, and `[data-count]`.
    - `:2683` `reveals` expects the mystery to leave the list. Now it is first and the other four keep their order.
    - `:2689-2690` the 2 px exception for the caption goes, since the caption stays.
    - `:3093-3117` the saved round-end order now has the mystery first and equals what is shown. In the reversed save, compare all five.
    - `:2791`, `:2822` the notes button is no longer in a row; `:2637-2668` the sparkle.
  - Checks: (Q); (E) `panel` until green, then `game`, then `requests`; `chapter` once; (K).
  - Faults on `panel`, one run: a row 6 px taller; `data-count` frozen at its first value; the stamp says the opposite; the notes button without its flight target; the mystery's row raised to second place. Faults on `game`, one run with `E2E_ROUNDS=1`: the grid gets `busy={boardBusy}` (rows move while gems fly), and the ring's filled part in `neutral-5`. None of these two throws, so one run shows both.

- [x] **S4 · Quiet cells, the review's look, and the new words.** Design 1 (Cells, At the review), Design 7. The words are plain placeholders by Claude; Gemini rewrites them in S9.
  - Files: `EvidenceGrid.tsx`, `AnimalSheets.tsx` (steps, tips, example, round-end key, "Bring back", the key v6), `roundHint.ts`, `AnimalGame.tsx:522-527` (the refusal), `globals.css` (`.ev-stripes` out, comments), `scripts/e2e.mjs`, `scripts/e2e/panel.mjs`.
  - The refusal ("Auto rule-out is on: …") becomes an exported constant beside `HINT_TEXT`: reason first, no animal's name, at most 70 characters. So the E2E can read it, and Gemini can reword it without breaking a check.
  - The E2E takes `HINT_TEXT`, the refusal and `ANIMAL_HOW_TO_KEY` through `importSrc`. All three load in Node today (tried). But `importSrc` returns null when a module doesn't build: throw then, or the how-to covers every screen and the failure looks like something else.
  - Traps:
    - A hint holds no digit and names no animal (`roundHint.ts:2`).
    - `:2757-2762` proves that a hidden cell tells nothing. "Yes" and "No" are visible words now, so it must read the whole cell, words and names, and fail if either shows there.
    - `:1026-1035` holds the how-to to a word list. Keep the game's terms (scout, pencil, highlight, field guide, Auto rule-out, wander, line gem, It's this one, Sharp eye, witness, and the numbers). Add: neither "On camera" nor a "?" to tap is left.
    - `:2742` reads "Auto rule-out is on" from the page: use the constant. Search the rest for "Undo", "striped", "YES" and "NO".
    - A dot is 6 px, its button fills the cell. Touch still scrolls, slides and holds as before.
  - Checks: (Q); (E) `panel`, then `game`, then `chapter`; (K). A length check in `panel.mjs`: no hint, nor the refusal, over 70 characters. axe in both themes on the table mid-round and at the review; this is new, since the game part has no axe, so a fault that `main` has too is recorded, not hidden. Look at both at 390×844 and 375×667, in light and dark.
  - Faults on `panel`, one run: the dot's button has no name; a hidden cell holds "No" as hidden text; a review cell on red without its ring; a hint of 80 characters.

- [x] **S5 · What the panel says next.** Design 3 (types, `focusAfter`), Design 5 (`pictureOfQuestion`, `pictureOfSign`, `DrawnSign`), Design 7 (`PANEL_TEXT`). Nothing on screen yet.
  - Files: new `src/clueGame/roundPanel.ts`, new `tests/clueGame/roundPanel.test.ts`.
  - **Only `focusAfter` gets an isolated test.** Its cases are combinations of events in one move, which a played board can't bring about one by one. The rest is proven on screen (S7, S8).
  - Tests first. The new file starts with this list of ways to fail; then the tests, against a stub that throws. See them red (`npm test > $S/s5-red.log`), then write the code.
    1. A new answer loses to a note, a rule-out or a count in the same move.
    2. Two new answers: the right one shows, or the one that got more gems, not the left one.
    3. An answer that was already there counts as new.
    4. Two new notes show the first, not the last; or a note loses to a rule-out or a count.
    5. An animal that was ruled out before and leaves now is told again.
    6. An animal that is ruled out and gone in one move isn't told, or is told as two.
    7. Two animals newly out: not the lowest card number, counted over both lists.
    8. Bring back counts as news.
    9. Counts: not the one that grew most, or a tie that isn't the left one.
    10. Nothing new gives a new object, so React draws again for nothing. It must be the same focus.
    11. From `NOTHING` with a whole round (a reload): throws, or doesn't follow the same order.
    12. Questions are matched by place in the list, not by tag.
    13. A full count whose answer is still null (gems in the air) is shown as an answer.
  - Trap: no mystery, animal or class may reach any function here (Design 5, Secrecy). The types already say so; keep them that narrow.
  - Checks: (Q), with more than 311 tests passed. `$S/s5-red.log` shows the new ones failing first.

- [x] **S6 · The drawings.** Design 4 (the view, ✓ and ✗, Galápagos ring), Design 5 (Paint, State without color). Not on a screen yet.
  - Files: new `CluePicture.tsx` and `RegionMap.tsx` in `src/components/animalBoard/`; `HEX_ALLOWED` in `scripts/check-theme.mjs`.
  - Port from: `/srv/critter-ai/agent-state/missions/cc-field-hud/mockups/src/pictures.mjs` (ten signs, two grounds, the map's three states) and `/srv/critter-ai/agent-state/reviews/2026-12-27-hud-ideas/opus/src/pictures.tsx` (weight scale). What they should look like: `/srv/critter-ai/vault/research/critter-connect/field-hud/in-round-pictures.jpg`. **Draw nothing new, and don't redraw a sign that is weak when small:** its word carries it, and the owner judges the style.
  - Traps:
    - Hatches are SVG `<pattern>`s with an id. Several pictures are on one page, so make each id unique (`useId`).
    - A chip's picture sits in a button with its own name, so there it is `aria-hidden`. The big one is `role="img"`, with its state in its name.
    - These two files hold SVG only. No label, stamp or button, or the theme check no longer sees it.
    - Draw the Galápagos ring only when South America is one of the view's regions. The USA & Canada view would otherwise show half a ring at its lower edge (seen in S1).
  - Checks: (Q). Take one sign out of the record: typecheck fails; put it back. A contact sheet, made by a script in `$S/scripts/` into `$S/shots/`: all ten signs, both grounds, the scale with each of its five weights, a mark, and the four map views, each open, yes and no where it has states; at 176, 120, 53, 28 and 24 px wide; light and dark. **Look at it.** Open, yes and no are told apart without color at every size; ✓ and ✗ sit on land; no island group has turned black.

- [x] **S7 · The panel on the chapter's board.** Design 2 (the panel, `main[data-panel]`), Design 3 (the hook, the table of views, Messages, Gates), Design 6.
  - Files: new `RoundPanel.tsx` and `usePanelFocus.ts` in `src/components/animalBoard/`; `AnimalGame.tsx`; `globals.css` (the `main[data-panel]` rules of Design 2); `scripts/e2e/panel.mjs`.
  - Traps:
    - `usePanelFocus`: `NOTHING` must be the one constant that `known` itself is while there is no round. After a reload `shown` is empty for one commit. With another empty object there, a reload on an ended round shows nothing.
    - `known` is memoized on the round and the shown counts, and takes `answerShown`, not the rules' `answer`.
    - Exactly one notes button on the page: the chapter draws it in the panel, and has no status row.
    - The ticker is one element in every view and never mounts again, or it forgets what it has shown.
    - The panel's photo is `SuspectPhoto` with `loaded` at `CARD_PHOTO_PX`, or `requests` fails.
    - A chapter's drawer starts at the board's top.
  - Checks added to `panel.mjs`, on the chapter's board:
    - Panel, row and board heights equal Design 2 exactly, at the six phones and seven windows; also 768×1024, 900×600 and 1024×540. At each: nothing clipped, with "Yangtze Giant Softshell Turtle" shown; every control at least 24 px; one notes button.
    - Every gate of Design 3's table: playing, out of moves (by keyboard too), round over, review; on a phone and at `lg`.
    - A refused Bring back shows its message while the animal is up. The witness intro still comes once.
    - The round-end card's button is in view at 375×667 without scrolling. Landscape 844×390: the board isn't smaller than on the continent.
  - Checks: (Q); (E) `panel`, then `chapter`, then `requests`. `game` isn't needed: no continent code changed beyond the hook. If you did change some, run it.
  - Faults on `panel`, one run: the strip 6 px taller; the chips not disabled when out of moves; Rule out still there at the review; the ticker left out of the animal view; a second notes button.

- [x] **S8 · The panel tells the round, proven.** Design 8 (the `panel` part), Design 3 (Before and after), Design 4 (what is in view). No change to the app but fixes.
  - Files: `scripts/e2e/panel.mjs`; in `$S`: `live-check.mjs`, `scripts/`.
  - Cheap set-up: write the case into the tab's saved board (`cc:chapter:board`, or `cc:explore:game` for a continent) and reload. `roundStillFits` checks the animals, rows, notes and log, but not `have` or `seen`. So `have: 19` on a question makes the next gem its answer. Notes must stay whole: move one from `notesLeft` to `notes` and add its line to `log`. Pick moves with `__cc.validMoves()` (`colors`), and fix the seed.
  - What it proves:
    - No picture is filled, and no ✓ or ✗ shows, before the count is full and its last gem has landed.
    - Two answers in one move: the left one shows. An answer comes before a note, a rule-out and a count.
    - **Auto rule-out on, one move that lands an answer and so rules an animal out: the panel shows the answer,** also 2 s later. Set-up: `have: 19`, and `seen` true for an animal whose answer will differ.
    - A note, and a release, in a move's first clear are told. A tap after the move keeps the panel, also when Auto rule-out marks late. A tap during a move shows at once.
    - A slide shows the animal with ✗ and doesn't select it. A tap on a chip shows its note big; the notes button opens the drawer.
    - Captions of rounds 2 and 3 as in Design 4. At 375×548: chips and earlier answers are there.
    - A reload mid-round, and one on the round-end card, tell the round so far.
    - A win by release: the row is outlined and flashes, its name starts "On camera", and no photo is asked for.
    - Reduced motion: no slide, no fade, same end state. axe (WCAG 2.2 AA tags) in both themes on the panel's five views.
    - The brief's screenshots, under the names in Verification.
  - Keep the whole part short: at most about 4 min here. CI's `e2e` job stops at 30 min and took about 18 on 2026-12-26. One page load can serve several cases.
  - `$S/live-check.mjs <base>`: reads only, for the production build and the live site. Chapter: primer, then the board: `main[data-panel]`, four `th[data-tag]` with a ring, five `tr[data-suspect]`, one notes button, no `tr[data-mystery]`, a map or picture with a name, no console error, no failed request. One continent board: the same without `data-panel`, and with the status row. One OK or BAD line each, exit 1 on any BAD, a screenshot of both.
  - Checks: (Q); (E) `panel`.
  - Faults on `panel`, two or three runs: `before` taken when `busy` turns true; `before` refreshed at quiet; the right answer in place of the left; the full count shown before the gem lands; a caption dropped; the chips oldest first; the round-end photo mounted anew.

- [x] **S9 · Gemini writes the words.** Brief ("Gemini writes any new player-facing words at the end"), Design 7.
  - Files: `roundHint.ts`, `roundPanel.ts` (`PANEL_TEXT`), `AnimalSheets.tsx`, and the spoken names in `QuestionHead.tsx`, `NotesButton.tsx` and the caption. Not `turtles.copy.json`.
  - Only what this mission added or changed: `git diff origin/main...HEAD -- src` lists it.
  - Folder `$S/words/`, with `in/` holding copies of screenshots: the round start, an answer, an animal, the review, the how-to. `grep -rlEi 'DATABASE_URL|postgres(ql)?://|api[_-]?key' $S/words` must print nothing.
  - `$S/words/prompt-1.txt`, under 120 KB. Model: `/srv/critter-ai/agent-state/missions/cc-turtle-badge/copy/prompt-1.txt`. It says: who plays; how the new screen looks; each line's id, words now, place, and limit (hints and refusal: 70 characters, no digit, no animal's name); which lines are spoken; the slots such as `{name}`, kept as they are; `**…**` for bold. **Fixed words:** Yes, No, Rule out, Bring back, On camera (spoken only), and the terms listed in S4. A hint points and never concludes. Files by full path only. The answer is one JSON object, id to text.
    ```
    cd "$S/words/in" && agy -p "$(cat ../prompt-1.txt)" --output-format json --model gemini-4-neon-high --mode plan --add-dir "$S/words/in" </dev/null > ../reply-1.json 2> ../reply-1.err; echo "exit $?"; jq -r .status ../reply-1.json; jq -r .response ../reply-1.json | head -c 300
    ```
  - Good only if exit 0, `.status` is `SUCCESS` **and** `.response` holds text: `agy` says `SUCCESS` with an empty reply when it was refused a file. Then: exactly the ids asked, slots whole, lengths kept, and each line true where it stands.
  - Put the lines in as written. A line that is wrong or too long goes back in `prompt-2.txt`, with the reason. At most two rounds; a line that still fails keeps its placeholder.
  - **If Gemini is unavailable** (any other result): keep the placeholders, tick this step, and record it under Decisions and in the Summary with the reason. Don't wait, don't retry later, don't block. If its login has expired, add a handoff item that blocks nothing.
  - Checks: (Q); (E) `panel`. By eye: the how-to at 360×640, the hints at 98 px and 150 px, the round-end key. A small script reads the lines from the running page and compares them with the reply, so nothing was reworded on the way. The `game` part's word checks run in the final Verification.

- [x] **S10 · Playtest, docs and the last look.** Brief (playtest of one chapter round and one continent round), Design 7 (Docs).
  - Playtest with the `playtest` skill: `/explore/?chapter=turtles&seed=7`, one whole round to its review; `/explore/?place=continent:africa&seed=7`, one whole round to its card. At 390×844 with touch, then a look at 375×667. Server: `NEXT_DIST_DIR=.next-e2e npx next dev -p 3100`. Without the chrome-devtools MCP, drive it with `scripts/cdp.mjs` and `window.__cc`, as `docs/playtests/2026-12-11-first-play.md` did. Play by what the screen says, not by `mysteryId`.
  - Judge: is the table calm; does the panel show what just happened, or does it change too fast; is every picture told apart at its real size; do ring and stamp say enough without the count; does a player find the notes.
  - Report: `docs/playtests/YYYY-MM-DD-picture-panel.md`, as the skill says. Fix small faults here. A bigger one becomes a step before this one is ticked.
  - Docs: `docs/CLUE_MATCH.md:9-16,73,107,113`; `CONTEXT.md:22,132`; `docs/CONTENT_SOURCES.md#writing-a-chapter` (a question or sign without a drawing shows its category mark; where a new drawing goes); `AGENTS.md` (Where Things Live: the panel's files, the map data and its script; Testing: `panel` in `E2E_PARTS`); comments in `globals.css`; `.claude/skills/playtest/SKILL.md` (key v6, no Camera row, stripes or "?", the panel, and that the strip's buttons are 24 px and up, not 44).
  - Checks: (Q) and (E) `panel` if any code changed. Every path, id and function the docs name exists. This prints only lines that are still true: `grep -rnE "On camera|data-mystery|how-to:v5|ev-stripes|striped" src docs/CLUE_MATCH.md CONTEXT.md AGENTS.md .claude/skills scripts`.

- [x] **S11 · A gem that lands shows only what has landed.** Code review, MUST-FIX 1. All boards.
  - Fault: in `useShownOrders.ts`, `catchUp(i)` reads the order's latest total when any gem lands. A cascade's next clear comes 300 to 490 ms after the last (150 ms explode, 150 to 340 ms fall), and a flight takes 600 ms. So the first gem's landing also shows the next clear's gems, and can stamp an answer while its gem still flies.
  - Fix: each flight carries the total as it stood once its own clear was counted, and its landing shows no more than that. Take that total from the rules' own count, not from the event's group sizes: the count also has the double bonus and the cap. Mind that `roundRef` still holds the old round while `gems-matched` is being handled. The settle catch-up, reduced motion, a missing flight target and the round's reset stay as they are.
  - Check, in `panel`, written before the fix and seen to fail on today's code: one swap whose cascade clears the same question color twice within 600 ms, the second clear filling the order. `plannedBoard.mjs` lays out no cascade yet, so it needs one. Read the counts from the head at each landing, against the gems still in the air (`.ev-fly`) and the totals after each clear, **not** the panel against the head: they share the count, which is why S8's check can't see this. No stamp before the last gem lands; full count and stamp after it.
  - Checks: (Q); (E) `panel`. `game` runs in the final Verification.
- [x] **S12 · The status line never tells an old gem count.** Code review, MUST-FIX 2.
  - Fault: `onQuestion` in `AnimalGame.tsx` builds "6 of 20 gems." at the tap, and `StatusTicker` keeps an event as it came in. A move that only brings gems adds nothing to the log, so the line can say 6 of 20 beside a panel (or, on a continent, a ring) at 9.
  - Fix: take the tapped question's line away as soon as that question's shown count changes, as `look` already does at the next tap. The panel and the ring show the new count. Not a new event for each gem: the live region would read every one.
  - Check, in `panel`, seen to fail first: tap an open question, then make a move that brings only gems of its color. Once they land, neither the status line nor its live region has the old count, on a chapter's board and on a continent's. A move that brings that question nothing leaves the line.
  - Checks: (Q); (E) `panel`.

After S10 come the mission's own units: Astra's code review, its fixes as new steps, then the final Verification below. The Verification is **not** a step here, or it would run before the review as well as after it.

## Verification

E2E first. No unit test is written after its code. One heavy job at a time (2 CPUs); the E2E's parts never run side by side. From the repo root, with:

```
S=/srv/critter-ai/agent-state/missions/cc-picture-grid; export CHROME_PATH=$HOME/.local/bin/chrome-nosandbox
```

**Commands**

- **(Q)** `npm run typecheck && npm run lint && npm test`: exit 0, 0 failed. Baseline 311 passed; from S5 on, more.
- **(E)** Bash timeout 2 700 000 ms. Seed 7 is the default, so the same command repeats the run.
  ```
  E2E_PARTS=panel npm run e2e:fresh > /tmp/ccpg-e2e.log 2>&1; echo "exit $?"; tail -25 /tmp/ccpg-e2e.log
  ```
  **Before a run after a change in `globals.css`: `rm -rf .next-e2e`.** The dev server's cache served old CSS once (S4).
  Good: exit 0 and "n/n checks passed". Without that line the server failed: `tail .next-e2e/server.log`. Measured in the baseline's `report.json`: the whole run 23.5 min, of which `game` about 16.5, `chapter` 4.5, `requests` 2.5 to 3.5. The game part has no useful filter: `E2E_ROUNDS=1` saves about 3 min and turns off "case not reached is a failure". So `panel` is the quick loop, and `game` runs whole, once in each of S2, S3 and S4.
- **(A) Save the run,** as `step-e2e`, the final one as `final-e2e`. Never more than these two folders.
  ```
  name=step-e2e; run=$(ls -1d e2e-artifacts/*/ | tail -1)
  rm -rf "${S:?}/${name:?}" "${S:?}/baseline-e2e" && mkdir -p "$S/$name" && cp -r "$run". "$S/$name/" && cp /tmp/ccpg-e2e.log "$S/$name/run.log"
  ls -1d e2e-artifacts/*/ | xargs -r rm -rf
  ```
  `df -h /` first (3.3 GB free on 2026-12-27). Under 1.5 GB: delete `.next-e2e`, `.next`, `.test-dist` and `e2e-artifacts/*`.
- **(K) Which kinds of checks are gone.** The first line once, in S2, before (A). The rest after a run of the `game` part; lines of the parts that didn't run (`chapter`, `requests`) don't count.
  ```
  kinds() { jq -r '.checks[].name, .notReached[]' "$1" | sed -E 's/[0-9]+/N/g' | sort -u; }
  kinds "$S/baseline-e2e/full/report.json" > "$S/baseline-kinds.txt"
  comm -23 "$S/baseline-kinds.txt" <(kinds "$S/step-e2e/report.json")
  ```
- **(B) Production build,** on port 3100.
  ```
  ss -ltn | grep -q ':3100 ' && echo 'port 3100 busy'
  npm run build > "$S/final-build.log" 2>&1; echo "build exit $?"
  (setsid npx next start -p 3100 > /tmp/ccpg-serve.log 2>&1 &)
  timeout 60 bash -c 'until curl -sfo /dev/null http://localhost:3100/api/places/; do sleep 1; done'
  node "$S/live-check.mjs" http://localhost:3100; echo "exit $?"
  fuser -sk 3100/tcp
  ```
  Build exit 0; every line `OK`.
- **(W) The website,** because it imports `globals.css`. Port 3101.
  ```
  npm run site:build && (setsid npm run site:serve > /tmp/ccpg-site.log 2>&1 &)
  timeout 30 bash -c 'until curl -fs -o /dev/null http://127.0.0.1:3101/; do sleep 1; done'
  npm run e2e:site; echo "exit $?"; fuser -sk 3101/tcp
  ```

**The final run, in this order,** on the commit that will be merged:

1. (Q).
2. (E) with **no** `E2E_PARTS`: exit 0, all four parts, "n/n checks passed", and an empty `notReached` in `report.json`. Then (A) with `name=final-e2e`.
3. (K) with `final-e2e`: every line has its successor in the Log.
4. (B), then (W).
5. Copy the screenshots below to `$S/shots/` and look at each one. Delete `$S/step-e2e`. Push.

**The known flake.** The baseline failed once with `requests: the checks ran to the end: requests never stopped after the end of board 2 reloaded (1 on their way)`. If the final run's **only** failure is that line: run `E2E_PARTS=requests` again. If it passes, save that run too, as `$S/final-e2e/requests-rerun/`, write both results in the Summary, and carry on. The same line twice, or any other failure, is real until shown otherwise. A harness gap, or a bug that is also on `main`, doesn't block the release: record it under Decisions and in the Summary.

**Artifact:** `$S/final-e2e/` (`report.json`, screenshots, `run.log`). To repeat: `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh`.

**Screenshots,** taken by the `panel` part, in `$S/final-e2e/` and copied to `$S/shots/`; `<size>` is `390x844` and `375x667`:

| File | Shows |
|---|---|
| `30-panel-start-<size>.png` | Chapter, round start |
| `30-panel-filling-<size>.png` | A question filling |
| `30-panel-answer-<size>.png` | A camera answer |
| `30-panel-note-<size>.png` | A witness note |
| `30-panel-animal-<size>.png` | A tapped animal, with the longest name |
| `30-panel-two-clues-<size>.png` | Two clues collected |
| `31-table-mid-<size>.png` | Continent board, mid-round |
| `31-table-end-<size>.png` | Continent board, at round end |

**What must be shown**

| Definition of done, scope and rules | Shown by |
|---|---|
| `e2e:fresh`, typecheck and lint pass, with the artifact | Final run, 1 and 2 |
| Quiet table on all boards; the row's jobs moved, not lost | `panel` (table) and `game`: notes button, flights, caption, reveal; (K) |
| Panel, its pictures, old marks, collected notes, two at once, ruled out | `panel` (S7, S8) |
| No button clipped with the longest name; readable on the short phone | `panel` at 15 sizes; the 375x667 screenshots, looked at |
| The board's size, slide, hold, gems lighting up | `panel` (exact heights); `game` (sort, slide, hold, highlight) |
| No leak: nothing shown early, no request that names the mystery | `panel` (counts, answers); `game` (hidden cells); `requests` |
| WCAG 2.2 AA, both themes, reduced motion | axe in `panel` (S4, S8); the ring watch in `game`; `npm run lint` |
| One set of words that fits the new screen | S9; hint lengths in `panel` |
| Sixteen screenshots, named in the Summary | The table above |
| Playtest of one chapter round and one continent round | `docs/playtests/…-picture-panel.md` |

**The Summary has:** results and the artifact's path; the 16 screenshots; the three reviews' verdicts and Astra's code review; that the website's pictures still show the old table; Design's arguable calls 1 (three drawings with a turtle outline), 5, 6, 8 and 10 in plain words; whether the words are Gemini's or placeholders; that the deploy also ships PRs #111 to #115.

**Release smoke,** after `deploy critter-connect`, recorded under `## Release`:

```
P=https://play.critterconnect.org
curl -s $P/version.txt
for u in "/" "/explore/?chapter=turtles" "/explore/?place=continent:africa" "/review/?chapter=turtles"; do curl -s -o /dev/null -w "%{http_code} $u\n" "$P$u"; done
curl -s -o /dev/null -w "%{http_code} website\n" https://critterconnect.org/
node scripts/check-live-board.mjs "$P/explore/?place=continent:africa"
node "$S/live-check.mjs" $P; echo "exit $?"
```

- `version.txt` is the merge commit (before: `66ac77f6`). Five times 200, which proves little alone: the pages are empty shells. Both scripts all `OK`: `live-check` is the proof for the chapter, because `/explore/?chapter=turtles` opens on a primer, where `check-live-board.mjs` finds no board. `deploy/check.sh`, run by the deploy, printed no `BAD`.
- No content build and no database change are needed.
- Once all of it passes, add the owner's item to `/srv/critter-ai/handoff/critter-connect.md`, in `~/AGENTS.md`'s form: "Judge the picture panel on your phone", `Blocks: nothing yet`. Steps: play round 1 of `https://play.critterconnect.org/explore/?chapter=turtles`, then a round from the globe. Ask: is the table calm enough; do the pictures help; are the camouflage, giant tortoise and underwater breathing drawings fine, though they contain a turtle's outline.

**Risks**

- S3 and S4 change the most E2E lines, and a check weakened there passes silently. (K) and the faults are the guard. Don't skip them when time is short.
- A throw in the `game` part ends that part: "run completed" fails and everything after it is missing. Read the first failure, not the last.
- CI's `e2e` job has 30 min. If `panel` takes it over that, the job fails by time. It is advice, not a gate, but say so in the PR.
- Merging `main` during the mission can move `globals.css` or the E2E. The rebase at release then needs the full Verification again.

## Code review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. `src/components/animalBoard/useShownOrders.ts:62–84` — An earlier gem landing reads the latest total, including same-color cascade gems still flying. This can reveal an answer prematurely. The E2E check at `scripts/e2e/panel.mjs:729–735` misses it because both displays share that count. Track each flight’s earned total and test overlapping cascades.
2. `src/components/animalBoard/AnimalGame.tsx:362–369,415` — A tapped question’s count stays cached until the log grows. A gems-only move can leave the ticker saying 6/20 while the panel shows 9/20. Invalidate the cached message when its count changes.

SHOULD-CONSIDER:
1. `src/components/animalBoard/RoundPanel.tsx:50–57` — Include earlier on-map answers in the map’s accessible name.
2. `src/components/animalBoard/StatusTicker.tsx:117` — Remeasure overflow on resize so rotating a phone cannot leave hints clipped.

Reviewed `agent/cc-picture-grid` at `9e7fe5f8` against local `origin/main` at `eb8c249d`. Fetch was blocked by the read-only filesystem. All 13 new unit tests passed in memory. E2E was not rerun.

## Release

- 2026-12-28 05:03 UTC. PR #116 merged as `ae66e666`. `main` had not moved since the final Verification, so that one stands. CI: `check` and `e2e` both passed.
- `deploy critter-connect`: exit 0, no `BAD`. Last line: `deploy critter-connect: live at https://critterconnect.org`.
- Smoke: `version.txt` is `ae66e666`; the four game pages and the website answer 200; `check-live-board.mjs` OK; `live-check.mjs` 14 of 14 OK. Both live screenshots looked at: `$S/shots/live-{chapter,continent}-play-critterconnect-org.png`.
- Logs: `/srv/critter-ai/agent-state/missions/cc-picture-grid/release-deploy.log` and `release-smoke.log`.
- Handoff item H52 asks the owner to judge it on the phone.

Result: done

## Decisions

- **S1, the two world files stay as they are.** The live database draws `world-land.svg` and `world-land.geojson` slightly differently: 4 of the geojson's 5435 points are gone and none is new. Their queries are unchanged, so it is the server (GEOS), not our code. Not committed.
- **S1, `COUNTRY_REGIONS` in `regions.ts` is now exported.** The script needs every country code with its region, and a second list would be a copy. `regions.ts` was not in the step's file list.
- **S3, the "rows wait for flying gems" fault moved to `panel`.** With `E2E_ROUNDS=1` the game part passed it: round 1 never has a row to move while a gem flies. `panel` now makes that case on purpose (an animal ruled out just after the board settles, the flights slowed), and sees the fault every time.
- **S3, a lost scripted swipe is tried again** (at most 3 times, the count is in `report.json`). On a page just loaded, a scripted 100 ms swipe can fall within one long frame, and the board sees none. The input code is untouched; the same swipe counts once the page is settled.
- **S3, the notes button also shows a 0**, so it looks the same before the first note, and the bold font is loaded from the start of the round.
- **S4, a ruled-out row is grey, not faded.** Its cells were at 50% opacity. That was fine for ✓ and ✗, but the words Yes and No fell under 4.5:1. Name and words are now `neutral-7`, and only the dots fade. An animal that left the board gets the same, with a faded photo and its name struck through (its whole row was at 30%).
- **S4, the round-end key has no "Crossed out" line any more.** The review never shows a crossed-out guess, so the line explained nothing. The card still counts the right guesses.
- **S4, `TrapCard` is gone.** Only the how-to's old example drew it.
- **S4, the field guide keeps its own YES / NO stamps.** The step is about the table; the guide's look isn't in the brief.
- **S5, for S7: `NOTHING` is in `roundPanel.ts`**, the one constant `known` must be while there is no round. `known` itself is built outside that file (from the round and the shown counts), so no function there ever takes a round, which holds the mystery.
- **S5, `PANEL_TEXT` holds only words Gemini may change.** "Rule out" and "Bring back" are fixed by the brief, and "12/20" in compact is a format, so S7 writes those in `RoundPanel.tsx`.
- **S6, white discs with a dark ✓ or ✗, and one green for "yes",** as in the design the owner chose, not the research's green and red discs. Since S4, red on this table means "a different answer"; a red ✗ on a plain "no" would say the same.
- **S6, an open ground shows its waves or tufts on white paper.** The research put the gem's face there. A dashed box with nothing in it wouldn't say what is asked.
- **S6, the Galápagos ring is filled like its region** (white, green or hatched), and covers the islands. Their own outline turned them into a black dot. Hawaii stays a dot of about 3 px, as it is on a real map.
- **S6, the weight scale names only the weights at the asked bar's edges** ("100 g", "2 kg"), larger than in the mockup: its four labels ran into each other. In compact there are none; the word stands beside the picture.
- **S7, a tap takes the last tap's line away** (chapter only). After a tap on "South America?" and then on a note, the status line still said "Does it live in South America? No." beside the note's picture. Lines the player's own tap brought up now go with the next tap. The board's "Stuck?" tip stays.
- **S7, "Bring back" is outlined, not red** (the mock-up had it red). Red stays for Rule out, as in the field guide.
- **S7, a board loads the field guide's number font as it starts.** S4 took away the "?" cells, the last thing on a fresh chapter board drawn in it, so opening a guide was what first asked for it. S4 didn't run `requests`, so that shows only now. From here on, a step that changes what a board draws runs `requests` too.
- **S7, two gaps in the `requests` check closed.** It left the globe without waiting for the continent's card, which has a font of its own. And it sometimes waited forever for a request of the page before (the Baseline's flake, with the likely cause named there); it now forgets those once the next page is there.
- **S7, the row of notes can take the keyboard's focus even when its pictures are disabled.** Chrome lets the keys scroll any scrolling row. No control in it can be reached or used.
- **S8, a question's gem count is small text, and goes under a long label.** "15 of 20 gems" ran up to 33 px off the panel beside "South America" or "USA & Canada" (390x844, 360x800, 320x720, 768x1024). S7 had checked the sizes with an animal's name only. All 216 views now fit, and `panel` keeps every question at 19 of 20 gems on the narrow phones.
- **S8, a release alone changes no view.** The animal was ruled out before, so its leaving isn't news (way to fail 5 in S5). If its picture is up, that says "Left the board" at once and loses its button; the check reads that.
- **S8, the checks write a whole board into the saved round** (`scripts/e2e/plannedBoard.mjs`), so one swap brings exactly two answers, a note, a release and a late Auto rule-out. A dealt board would have to be searched for such a move.
- **S9, every new word is Gemini's; no placeholder is left.** 30 lines asked, all answered within the limits. Three went back once for being unclear ("in the table to the right" read as a table on the right side; a hint that didn't say what fails to match), and came back good.
- **S9, "One of these 5 animals is on camera."** Two checks spelled out the old caption (`game` and `panel`); they now read the new one. No other check changed.
- **S9, on a 320 px wide phone three hints need a third line** (which gems to match, Auto rule-out on, why an animal stays out). The status line scrolls to it, as it does for any longer message. They fit at every other size.
- **S10, a "no" on a ground keeps its waves or tufts,** in a round window on the hatching. Without them "Fresh water: No" and "Grassland: No" were one picture. This changes S6's plain hatched box.
- **S10, the one-time "Slide to rule out" hint stays on the first animal.** It moved on to the next as animals were ruled out, and ended on the mystery. `main` does that too; fixed here, because the new how-to makes this round a first look for everyone. No e2e check covers it: the suite turns the hint off.
- **S10, a line about one question beside a picture of another thing stays** (playtest, finding 3). It is true, it comes once per question, and the owner can judge it on the phone. For the Summary.
- **Code review, both MUST-FIX items accepted** (S11 and S12). The lead read the code: a cascade's clears are closer together than a flight is long, and the status line keeps the text it was given. There is no second review.
- **S11, the catch-up after a move has the same rule as a landing.** The step said to leave it as it is, but it had the same fault: 600 ms after the board settles it read the latest count, so a next swap made at once showed its gems, and stamped an answer, while they still flew. It now shows the count as it stood when the board settled. What it is for (gems that didn't fly) is unchanged.
- **S11, the check plays the board at 4 times its speed,** flights at their own. At its own speed a cascade's two clears came 545 ms apart, too near the flight's 600 for a busy machine.
- **S12, a paused status line may keep an old count.** The player's tap holds a line still, with a pause sign beside it. If a move then brings a note or an answer as well as gems, the held line stays until the next tap, as every held line does. The ring, the panel and the live regions show the new count. Not changed: holding the line is what the pause is for.
- **S12, a gap in the `panel` part closed.** "Held sideways, a chapter's board is as large as a continent's" compared the chapter's board with itself: going back to the continent only reloaded the chapter's page. It now opens the continent's page, and still passes (both 390 px).
- **Code review, the two SHOULD-CONSIDER items go to the Summary,** not into the code: earlier answers on the map in its spoken name (a screen reader still gets them from the questions' heads), and measuring the status line again when the phone is turned.
- **Final Verification, two e2e checks corrected; the app is unchanged.** (1) "The intro gets a full turn" wanted 5.5 s, right for the old 15-word line. Gemini's line (S9) has 12 words, so its turn is 5.1 s, and the app gave it that. The check now works the turn out from the words, with the same 0.5 s margin. (2) "Our server gets the same requests with 117 found" missed one font, once. A trace on a slowed machine showed why, with **nothing** found: the check's quiet second ended 18 s before the continent card first drew its name and asked for its font. If the check goes to the next page in that gap, the font is never asked for. So it says nothing about finds. The check now waits until that font has loaded, in every case alike; under the same slowdown it held in 3 of 3 tabs.
- **Final Verification, only `game` and `requests` ran again.** The app's code is the same in both runs, and the scripts of `chapter` and `panel` didn't change.

## Log

- 2026-12-27 21:05 UTC: Baseline. Typecheck, lint and 311 unit tests pass; E2E 2483/2484, the one failure (a wait in the `requests` part) passed when that part ran again, 106/106.
- 2026-12-27 21:22 UTC: Architecture. Findings and target design written; sizes and the map measured in the running app by the architect. The lead spot-checked the code references the design rests on (camera row, flight targets, drawer top, Greenland, exact E2E heights, how-to key): they hold. No code changed, so no tests run.
- 2026-12-27 21:37 UTC: Fable review: APPROVE_WITH_CHANGES, 5 MUST-FIX, so the Revision stage is needed. The lead checked the code each MUST-FIX cites (the map script's area filter, the striped cells, the ungated `rule()`, the sr-only "On camera: ", the E2E's YES/NO readers): it reads as the review says. The live map boxes in item 1 are the reviewer's own query, not repeated. No code changed, so no tests run.
- 2026-12-27 21:38 UTC: Astra review: APPROVE_WITH_CHANGES, 6 MUST-FIX. New beyond Fable's: gem counts are capped, so two questions finishing together can't be ranked by them (item 3), and the 42 px panel drops the note pictures and earlier map answers (item 6; Fable accepted that as an arguable call, so the Revision has to settle it). Items 1, 2, 4 and 5 overlap Fable's. The lead checked items 1 to 3 in `animalBoard.ts:389,481,494-512,538-549` and `useAnimalSession.ts:166-174,286-303`: they hold. No code changed, so no tests run.
- 2026-12-27 21:46 UTC: Gemini review: APPROVE_WITH_CHANGES, 4 MUST-FIX, all new beyond Fable's and Astra's: messages and the witness intro are lost while an animal shows in the panel (1); the map must take Indonesia's split and France's parts from `scripts/countryShapes.ts` (2); the `lg` height reserve and `WIDE` don't count the taller panel (3); the notes button and chips need the review gate (4). The lead checked each against the code: they hold. For item 3, the plan's formula gives 52 px rows at 1280×600, which needs about 614 px. For item 2, the Revision still needs its own rule for remote islands and Greenland: `country_parts` splits neither off. No code changed, so no tests run.
- 2026-12-27 22:09 UTC: Revision. All MUST-FIX items are settled: every one accepted except Astra 3's per-move gem totals, met by a simpler rule (two answers at once: the left one). The panel now has one layout for every view, keeps notes and earlier answers at 42 px, and has one focus state; the map script has exact rules and stops on bad shapes; the `lg` heights are redone. The lead checked the height sums by hand, the cited code (busy and first clear in one event, Auto rule-out's later commit, the capped counts, France's and Indonesia's split, one `AnimalGame` per round) and the mock pictures: they hold. Added one gap found in a mock: the refusal message is too long. The architect made two light reads of the live database, none of them writes. No code changed, so no tests run.
- 2026-12-27 22:23 UTC: Steps. The planner wrote ten steps (S1 to S10) and the Verification. The lead checked them against the code: the extra E2E lines S3 and S4 name, the website's import of `globals.css`, the saved-board key, the files to port from, the Gemini call, and the CI limit (30 min, runs take 18 to 20): they hold. Corrected the Baseline's E2E time from `report.json`: 23.5 min in all, about 16.5 of it the game part, not 34 and 26. No code changed, so no tests run.
- 2026-12-27 22:28 UTC: S1, the map's data. `clue:world-map` now also writes `regionShapes.json`: 20 regions and Greenland, 38 KB, 13.5 KB gzipped, every box within 1° of Design 4. `regionsInView` gives Design 4's regions, boxes and captions for all three rounds at both sizes (`$S/scripts/s1-map-views.mjs`, picture `$S/shots/s1-map-views.png`, looked at). The script's four checks were each seen to throw, with no file written (`$S/scripts/s1-map-faults.sh`). Typecheck 0, lint 0, unit tests 311/311. Live database: five light reads of the new query and one run of the two old ones, no writes. No E2E: nothing on screen uses it yet.
- 2026-12-27 22:47 UTC: S2, shared parts. `StatusTicker.tsx` (moved word for word) and `QuestionHead.tsx` are files of their own; `AnimalGame` now works out `flying` and `quiet` and gives the grid `busy={!quiet}`; `useShownOrders` returns the same array while the numbers are the same. The screen is unchanged: board start, mid-round and round end are byte-identical to the baseline's screenshots, 35 of 49 in all. The other 14 are the turning globe (5) and frames of a running animation (9, looked at side by side). Typecheck 0, lint 0, unit tests 311/311; E2E `game` 1548/1548 (`$S/step-e2e/`). (K): no kind of check of the game part is gone; the list has only `chapter` and `requests`, which didn't run. Baseline kinds saved in `$S/baseline-kinds.txt`, and the baseline's run deleted as (A) says.
- 2026-12-27 23:57 UTC: S3, the On camera row is gone on every board. The answers and the gem rings stand in the heads, `NotesButton.tsx` opens the notes from the status row, the caption counts the ruled out, and `useRowOrder` alone raises the mystery's row. Until S4 the cells keep their boxes and stripes, and a question never answered has empty grey cells at the review. New e2e part `panel` (63 checks, 64 s): all 13 sizes of Design 2 exact. Typecheck 0, lint 0, unit tests 311/311; E2E, all four parts in one run, 2608/2608 (`$S/step-e2e/`, before the two `panel` checks added last; `src` is the same); `panel` alone then 63/63, three times. Rings: 240 samples, worst contrast 3.48. (K), old kind → successor: gem floors with "On camera" unclipped → with the notes button unclipped; Mystery row matches the rules → the questions' heads match; Mystery cell opens, counts, pulses → notes button does; rises into the Camera row → to the top, alone outlined, name "On camera"; round-end order kept, and saved → the same with the mystery first; ends at the Camera row (3) → at the top of the table (3); match hint "into the On camera row" → the same check, shorter name; field guide from the status line's top → from the status row's; digits' contrast in the pill → the ring's, both themes; pill count and words → ring count and spoken name; Camera cell opens the drawer → notes button does. Faults (`$S/scripts/s3-faults.sh`, logs `$S/s3-faults-*.log`), each seen by a check of its own: row 6 px taller → the sizes; `data-count` frozen → "a ring shows its question's gems"; opposite stamp → "is stamped Yes/No"; no flight target → "one notes button"; second place → "first in the table"; ring in `neutral-5` → "ux3 ring" (1.63); rows move while gems fly → "a row moves only once every gem has landed" (3 of 3 runs).
- 2026-12-28 00:35 UTC: S4, quiet cells. An unknown answer is a 6 px dot, a known one "Yes" or "No", a guess the handwritten "yes?" or "no?"; thin lines split the rows. At the review a different answer stands on red with a 2 px ring, and the stripes are gone. New placeholder words in the hints (63 to 70 characters), the refusal (`STAYS_OUT`), the how-to (key v6) and the round-end key. The e2e reads hints, refusal and key from the app, and stops if they don't load. Typecheck 0, lint 0, unit tests 311/311; E2E `panel` 79/79 (87 s), `game` 1549/1549, nothing not reached (`$S/step-e2e/`), `chapter` 926/926. axe finds nothing in either theme, mid-round or at the review. Looked at in light and dark at 390x844 and 375x667, and the how-to at 390x844. (K): the same 14 kinds as after S3, whose successors S3 names; S4 lost none. Changed in place: "a ruled-out animal's row dims" now reads that its name and words are one grey, unlike another animal's name; the hidden-cell check reads the cell's whole text and names. Faults (`$S/scripts/s4-faults.sh`, log `$S/s4-faults.log`): no name on the dot's button → "a 6 px dot in a named button" (and axe); hidden "No" → "says neither yes nor no"; no ring → "stands on a ground of its own with a 2 px red ring"; 80-character hint → "over 70 characters". For S10: `.claude/skills/playtest` and the docs still describe the old table.
- 2026-12-28 00:39 UTC: S5, what the panel says next. New `roundPanel.ts`: `focusAfter`, `pictureOfQuestion`, `pictureOfSign`, the panel's words, and types with no place for the mystery. The 13 ways to fail were written first, one test each: all 13 red against a stub (`$S/s5-red.log`), then green. Typecheck 0, lint 0, unit tests 324/324 (311 before). Every question and every sign gets a picture (`$S/scripts/s5-pictures.mjs`, run from a copy in the repo root): the chapter's are Design 5's, with "1–2 young" the only category mark among its questions. No E2E: nothing on screen uses it yet.
- 2026-12-28 00:44 UTC: S6, the drawings. New `CluePicture.tsx` (ten signs, two grounds, the weight scale, the category mark) and `RegionMap.tsx` (the map, plus the hatch and the ✓ and ✗ all questions share); both are in `HEX_ALLOWED`. `pictureOfQuestion` and `pictureOfSign` now return narrower types, so a note can't be given a state. Contact sheets `$S/shots/s6-{notes,grounds,weights,maps}-{light,dark}.png` (`$S/scripts/s6-sheet.mjs`, a few seconds), looked at: open, yes and no are told apart by edge, hatch and sign at every width, 24 px included. The script also checks 500 pictures: unique ids, a name with the state (or hidden in a chip), a sign on every answer and none on an open one, every map sign on its region's land, the ring only with South America. One sign taken out of the record: typecheck fails (TS2741). Typecheck 0, lint 0, unit tests 324/324. No E2E: not on a screen yet. For S7: the box around a question's picture is 4:3, around a note square; the map also fills a lower box; pass `name` with the state in it.
- 2026-12-28 02:05 UTC: S7, the panel on the chapter's board. New `RoundPanel.tsx` and `usePanelFocus.ts`; the status line and the notes button stand in the panel, and the continent keeps its status row. Sizes are Design 2's exactly, at all 16. Typecheck 0, lint 0, unit tests 324/324. E2E, all four parts in one run: 2701/2704; `game` (run because the code behind a tap is shared), `chapter` and `panel` had no failure, and the three were in `requests`, all about fonts: one real (S4's, fixed) and one gap in the check (closed). After the fixes `requests` 106/106 and `panel` 156/156 (199 s), not the other two parts: only the font's early load changed in `src`. Saved: `$S/step-e2e/`, with `requests-rerun/` and `panel-rerun/`. (K): the same 14 kinds as after S3, whose successors S3 names. Looked at: all views in rounds 1 and 2 at five sizes, round 1 in dark at 390x844 (`$S/shots/s7-panel-*.png`, `$S/scripts/s7-look.mjs`). Faults (`$S/scripts/s7-faults.sh`, log `$S/s7-faults.log`), each seen by a check of its own: strip 6 px taller → the sizes; pictures not disabled → "the notes are disabled"; Rule out at the review → "an animal has no Rule out or Bring back"; no status line in the animal view → "the status line is one element"; second notes button → "starts with … an empty notes button". For S8: `panel` takes 199 s, so about 40 s are left of its 4 min; `dealChapter`, `resumeWith(change, BOARD_KEY, dealt)` and `panelNow` in `panel.mjs` are there to build on.
- 2026-12-28 02:35 UTC: S8, the panel tells the round, proven. `panel` now has 58 checks more: one move that brings two answers, a note, a release and a late Auto rule-out shows the left answer, and still does 2 s later; every frame of it is read, and no count, answer, ✓ or ✗ comes before its gems have landed; notes, gems only, taps during and after a move, slide, notes and drawer, maps and captions of rounds 2 and 3, reloads, a win by release, reduced motion, axe on the five views in both themes. One fault in the app found and fixed: the gem count ran off the panel (see Decisions). Typecheck 0, lint 0, unit tests 324/324; E2E `panel` 214/214 (254 s: the keyboard check now starts at the panel, which saves 30 s), `requests` 106/106; not `game` or `chapter`, since only that count's size changed in `src`. Saved: `$S/step-e2e/`, with `requests-run/`. The chapter's twelve screenshots looked at, both sizes. Faults (`$S/scripts/s8-faults.sh`, three sets, log `$S/s8-faults.log`), each seen: `before` taken as the board turns busy → "a note from a move's first clear is told"; full count before the gems land → "no count, answer, ✓ or ✗ … before"; caption dropped → the maps' captions; photo mounted anew → "the row's photo is the one that was there"; `before` refreshed at quiet → "still shows it 2 s later"; the right answer → "the panel shows the left answer"; oldest first → "the notes stand newest first". `$S/live-check.mjs` is ready: all OK here on the dev server, BAD on today's live site, which still has the old table. For S9: `panel` takes the panel's words from the app (`PANEL_TEXT`, `traitLabel`, `signPhrase`), but S7's older checks still spell out "Ruled out".
- 2026-12-28 02:52 UTC: S9, Gemini's words. 30 lines asked with seven screenshots, two rounds (`$S/words/`: `lines.mjs` makes the prompt and checks a reply, `prompt-*.txt`, `reply-*.json`); all are in as written, 16 of them reworded. `$S/scripts/s9-words.mjs <base>` (44 s) finds the page and the source equal to the reply, letter for letter, plays to an answer and a note, and measures: the how-to needs no scrolling at 390x844 with Auto rule-out on or off, "Let's play" is in view at 360x640, and every hint fits at five phone sizes but 320x720, where the line scrolls. Looked at: how-to at 360x640, hints at 98 px and 150 px, round-end key (`$S/words/shots/`). Typecheck 0, lint 0, unit tests 324/324; E2E `panel` 214/214 (261 s, `$S/step-e2e/`); not `game`, whose word checks run in the final Verification.
- 2026-12-28 03:05 UTC: S10, playtest and docs. Seed 7, touch: the chapter's round 1 found in 19 of 30 moves with Auto rule-out, up to its review, and one Africa round found in 18, ruled out by hand; no console errors, no page scroll. Report `docs/playtests/2026-12-28-picture-panel.md`, contact sheets `$S/playtest/`, script `$S/scripts/s10-play.mjs`. Two faults fixed: a "no" on fresh water and on grassland were the same picture, and the one-time slide hint ended up on the mystery (also on `main`). Captions are now centred. After the fixes the chapter's round was played again at 375x667 up to move 18, not to its end: the hint stayed off the mystery. Docs, `CONTEXT.md`, `AGENTS.md` and the playtest skill describe the new screen; the grep prints only true lines; `globals.css` comments needed no change. Typecheck 0, lint 0, unit tests 324/324; E2E `panel` 214/214 (254 s, `$S/step-e2e/`); `s6-sheet.mjs` all OK. Next: Astra's code review.
- 2026-12-28 03:10 UTC: Astra's code review of `9e7fe5f8`: APPROVE_WITH_CHANGES, 2 MUST-FIX, 2 SHOULD-CONSIDER. Both MUST-FIX items hold in the code (read, not yet reproduced in the browser) and are now S11 and S12. No code changed, so no tests run.
- 2026-12-28 03:23 UTC: S11, a landing shows only what has landed. In `useShownOrders.ts` each gem in the air carries its question's count with its own clear in it, set in the commit that counts that clear; the catch-up after a move shows the count as the board settled (see Decisions). New check in `panel`, six results: the same color clears twice within a flight, in a cascade and in a next move made at once, judged by the rules' count after each clear and the gems in the air. Seen to fail on the old code in both cases: "no" was stamped with a gem still flying (`$S/s11-red.log`). `plannedBoard.mjs` can now lay out a cascade (`again`). Typecheck 0, lint 0, unit tests 324/324; E2E `panel` 220/220 (274 s, `$S/step-e2e/`). Not `game`: it runs in the final Verification.
- 2026-12-28 03:37 UTC: S12, no old gem count on the status line. In `AnimalGame.tsx` a tapped question's line holds only while its shown count stands, in the same commit as the ring, so neither the line nor a live region has the old count once gems land. New check in `panel`, six results, on a continent's and a chapter's board: a move that brings the question nothing leaves the line, one that brings it gems takes it away. Seen to fail on the old code on both boards: the ring at 9, the line and the live region at 6 (`$S/s12-red.log`). One gap in an older check closed (see Decisions). Typecheck 0, lint 0, unit tests 324/324; E2E `panel` 226/226 (288 s, `$S/step-e2e/`). Not `game`: it runs in the final Verification, which is next.
- 2026-12-28 04:40 UTC: Final Verification. Typecheck 0, lint 0, unit tests 324/324. E2E, all four parts, seed 7: 2772/2774, nothing not reached; `chapter` and `panel` had no failure. The two failures were gaps in the checks (see Decisions), fixed in `scripts/e2e.mjs` and `scripts/e2e/requests.mjs`; `game` and `requests` whole again: 1644/1644, no console error. (K): the 14 kinds S3 names, each with its successor there. Production build 0, `live-check.mjs` 14 OK; website 444/444. The 16 screenshots and the 4 dark ones looked at. Next: the release.
- 2026-12-28 05:05 UTC: Release. PR #116 merged (`ae66e666`) after CI's `check` and `e2e` passed, deployed, and the live smoke passed in full (see Release). Handoff item H52 added.

## Summary

**The table is quiet on every board, and the turtle chapter has a picture panel above it.** Live since 2026-12-28 05:03 UTC (PR #116, `ae66e666`); all live checks passed.

**What changed for the player**

- All boards: an unknown answer is a small dot, a known one says Yes or No. The camera's answer stands at the top of its column, and the "On camera" row is gone. A notes button opens the witness notes.
- Turtle chapter: the panel shows what just happened as a picture: a map, a ground, a weight scale, a witness note or an animal's photo. Notes stay as small pictures; a tap shows one big. A tapped animal has Rule out or Bring back.
- All new words are Gemini's. No placeholder is left.

**Checks** (`$S` = `/srv/critter-ai/agent-state/missions/cc-picture-grid`)

- Typecheck and lint pass; unit tests 324/324; production build passes; website 444/444.
- E2E: the full run gave 2772 of 2774. Both failures were faults in the checks, not in the game (see Decisions). After fixing them, the two parts they were in passed whole, 1644/1644. So every check has passed on this app code, but not all in one run.
- Artifact: `$S/final-e2e/`, and the second run in `$S/final-e2e/game-requests-rerun/`. To repeat: `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh`.
- Playtest: `docs/playtests/2026-12-28-picture-panel.md`. One chapter round and one Africa round, both won. It found two faults, both fixed.

**Screenshots,** in `$S/shots/`, each at `390x844` and `375x667`: `30-panel-start`, `30-panel-filling`, `30-panel-answer`, `30-panel-note`, `30-panel-animal`, `30-panel-two-clues` (chapter); `31-table-mid`, `31-table-end` (continent, also `-dark`).

**Reviews:** Fable, Astra and Gemini each said APPROVE_WITH_CHANGES on the design, and every must-fix was settled. Astra's code review said the same: two must-fix items, both fixed (S11, S12). Its two suggestions are not done:

1. The map's spoken name doesn't list earlier answers. A screen reader still gets them from the questions.
2. The status line isn't measured again when the phone is turned, so a long hint may be cut off until the next line.

**For the owner to judge on the phone**

- Three drawings contain a plain turtle outline: camouflage, giant tortoise, underwater breathing. All five animals share that shape, so it gives nothing away.
- The exact gem count shows only after a tap. The ring shows it roughly.
- On very low screens, a refused Bring back shows no message. A screen reader does say why.
- In the chapter, the field guide and the round-end card are a little shorter, so they don't cover the table. Both scroll.
- The how-to opens once more for returning players, because the screen it explains has changed.
- The line beside a picture can be about something else: a note's picture beside a question's line.
- The notes "grazer" and "feeds on ground" show the same paw, since they have no drawing yet.

**Good to know**

- The website's pictures still show the old table.
- The deploy also ships PRs #111 to #115 (tests, docs, settings, and hiding Next's dev badge).
- No database change and no content build are needed.
