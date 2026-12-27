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
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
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

Checked against `7c637946`. Sizes were measured in the running app (dev server, headless Chrome), and the map and the panel were drawn at their real sizes in a throwaway page. "Head" is the table's first line: menu corner and questions. "Quiet" means the move has settled and no gem is flying.

### Findings

Ranked by what they cost this change.

1. **One row does six jobs** (`EvidenceGrid.tsx:257-329`; SRP). `tr[data-mystery]` shows the answers and the progress, is where every gem flies, is the only way to open the notes on a phone, tells a screen reader how many are ruled out, and is where the mystery's row rises to at the end. Without a new home for each job, the failures are silent: a gem with no target just doesn't fly (`useShownOrders.ts:69,76`), and with no row to measure from, the reveal is skipped and the round-end card opens at once (`:207-211`). Fix: the table under Target design, 1.
2. **The status line and the corner live inside `AnimalGame.tsx`** (`:133-250`, `:262-282`, in a 665-line file; SRP, DRY). The chapter needs the same hint logic (teaching stage, witness intro, pause, held while covered) in another place. Fix: move `StatusTicker` to its own file and reuse it. Don't write a second one.
3. **The drawer's top would be wrong in the chapter** (`AnimalGame.tsx:326-337`). If the status line is above the board, drawers start at that line's top. With the line above the table, the field guide and the round-end card would cover the table that they must leave visible. Fix: only pass `boxRef` on continent boards. In the chapter a drawer's top is the board's top.
4. **Row heights are hard-coded for six rows** (`globals.css:94-113`: `/ 6`, `92px`, `148px`, `304px`). Left alone, the removed row's space goes nowhere. Fix: Target design, 2.
5. **The old table's look is described in words in four places**: `roundHint.ts:10-13`, `AnimalSheets.tsx:718-737` ("Reading the grid above"), `:780-806` (the example), `:819-827` (steps and tips), plus `docs/CLUE_MATCH.md:9-16,73`, `CONTEXT.md:22,132` and the playtest skill. Fix: Target design, 7.
6. **The E2E would fail on correct behavior.** `e2e.mjs:1093-1095` wants the board and the field guide at exact heights (390/464 and 299/355), and the continent board now grows. The hint checks (about `:1289`) match hard-coded words that Gemini may change. Fix: "at least" for heights; read the words from `HINT_TEXT` with the existing `importSrc`.
7. **The mockup's region data is not usable as it is.** It lacks the Galápagos. The live `natural_earth.countries` table (1:10m, public domain) has them. Also, `regions.ts:240` puts Greenland in `usa-canada`, while the question says "the USA and Canada", so a drawn map would say something the words don't. Fix: Target design, 4.

Fine as they are: `useShownOrders` (it finds targets by attribute, so moving the attribute is enough), `useRowOrder`, `suspectOrder`, `savedGame`, the rules in `animalBoard.ts`, `check-live-board.mjs`, the review's clue grid, and the photos (the chapter preloads all 11 at 330 px, so the panel asks for nothing new).

### Target design

```
AnimalGame ── EvidenceGrid ── QuestionHead ×4     (all boards)
   │
   ├─ continent: StatusTicker + NotesButton       (between table and board, as today)
   └─ chapter:   RoundPanel (above the table)
                   ├─ CluePicture ── RegionMap / weight scale / ground / sign / category mark
                   ├─ StatusTicker (compact: hints and messages only)
                   └─ NotesButton + note chips
```

| File | New? | Job |
|---|---|---|
| `src/clueGame/roundPanel.ts` | new, pure | What the panel may know, what it shows after a move, which picture a tag or sign has, its few words (`PANEL_TEXT`) |
| `src/clueGame/regionMap.ts` + `regionShapes.json` | new, pure + generated | Region shapes, the Galápagos ring, which regions share a view |
| `src/components/animalBoard/RoundPanel.tsx` | new | Layout of the panel. No game logic |
| `src/components/animalBoard/usePanelFocus.ts` | new | Holds the focus and changes it only when quiet |
| `src/components/animalBoard/CluePicture.tsx`, `RegionMap.tsx` | new | The drawings |
| `src/components/animalBoard/QuestionHead.tsx` | new, out of `EvidenceGrid` | Gem, ring, answer, label |
| `src/components/animalBoard/StatusTicker.tsx`, `NotesButton.tsx` | moved / new | Shared by both boards |
| `scripts/clue-world-map.ts` | extended | Also writes `regionShapes.json` |

No rule, saved-game, API or database change. No new dependency. No new request: `e2e/requests.mjs` holds a board to its gems, fonts and photos, so the map data is a static import and the drawings are inline SVG.

#### 1. Where the On camera row's jobs go (all boards)

| Job | New home |
|---|---|
| Camera's answer | In its question's head: gem, then a stamp "Yes" or "No" beside it (24 + 2 + 26 px in the 54 px column, measured at 12 px bold with 2 px padding). `th[data-tag]` takes over `data-have` and `data-answer` |
| Not answered yet | A ring around the gem fills with each gem (drawn outside the 24 px icon, so the head keeps its height). It shows by length, on a `control-edge` track, not by color. The button's name adds "3 of 20 gems" or "the camera says No". The visible count is one tap away: status line, or panel |
| Gems fly to | `data-flight-target={tag}` on the head's gem |
| Witness notes: open, count, purple gem's target, pulse | `NotesButton` (notebook icon and count, same accessible name as today, `data-flight-target="notes"`, calls the same `openNotes`). Continent: right end of the status line's row, 48 px. Chapter: first item of the panel's notes strip. Exactly one on a page |
| Ruled-out count | First words of the table's sr-only caption: "One of these 5 animals is the one on camera. 2 ruled out." Rows keep ", ruled out". The visible count goes: the rows show it |
| Reveal at round end | The mystery's row rises to the first row's place (offset measured against the first row, 0 if it is there already), gets the yellow outline and `data-match`; the others move down. `onLanded` fires after the same 900 ms. Reduced motion works as it does today |

**Cells.** No boxes: rows are split by a 1 px `neutral-4` line. Unknown: a 6 px dot (`control-edge`) in a button that fills the cell (54×34 px at the smallest; WCAG needs 24), with today's accessible name. Pencil guess: handwritten "yes?" / "no?" in place of the dot, so a guess never looks like an answer. Answer: "Yes" in `color-1` bold, "No" in `neutral-7`. Purple highlight, flash, sparkle and crossed-out guess stay. `td[data-hidden]`, `data-pencil`, `data-highlight`, `data-yes`, `data-miss` and `data-guess` stay, so most E2E readers don't change.

**Column with no answer by the end.** Its head shows "–" in the stamp's place (name: "never answered"); its cells show the records' Yes/No in `neutral-7`. At the review, clashing cells keep their stripes as well as the red. During play nothing marks a clash, as today.

#### 2. Height budget

The board's size wins. Everything else shares what is left. Heights in px:

| Screen | Head + spacing | Panel (chapter) | Each of 5 rows (chapter) | Chapter board starts at | Today | Board, chapter | Board, continent |
|---|---|---|---|---|---|---|---|
| 390×844 | 84 | **150** | 44 | 454 | 436 | 390 (same) | 390 (same) |
| 375×667 | 73 | **98** | 34 | 341 | 341 | 326 (same) | 326 → about 368 |
| 360×640 | 73 | 98 | 34 | 341 | 341 | 299 (same) | 299 → about 341 |
| 320×720 | 94 | 98 | 41 | about 400 | 410 | 310 → 320 | 310 → 320 |
| 375×548 | 73 | **42** | 34 | 285 | 285 | 263 (same) | 263 → about 265 |

At 390×844 the 18 px that are blank under the board today are used.

- Formulas (`globals.css`, replacing `--ev-reserve`): `spare = 100dvh − 100vw − head − safe areas`. Panel = `clamp(98px, spare − 220px, 150px)`, and 42 px under 560 px tall. Row = `clamp(34px, (spare − strip) / 5, 56px)`, where strip is the panel, or the status line's 56 px, or 40 px for the notes button alone under 560 px tall. Photo = `min(row − 4px, 44px)` on phones, so taller rows never squeeze a name. `md` keeps 34 px rows; `lg` divides by 5 with 48 px photos.
- The chapter turns this on with `:root:has(main[data-panel])`, so the E2E still reads `--ev-row` from the root.
- From `md` up the panel is the first area of the side column (`panel / grid / side`), 150 px, or 98 px on windows up to 740 px tall. The notes list beside the board stays at `lg`.

**Inside the panel, 98 px** (drawn at 375 and 360 wide: needs 84 of 90 px): picture 122×90 on the left; on the right a label line (16/24, with the Yes/No stamp or "12 of 20 gems"), two hint lines (12/16), the notes strip (28). At 390×844: picture 176×142. At 42 px: picture 52×34, label, stamp and `NotesButton`; no hint, as today at that height.

**Animal view:** photo, name, then one button (32 px, at least 24 needed) with the status word beside it, then the strip: 78 of 90 px. "Yangtze Giant Softshell Turtle", the longest name, fits on one line at 360 and 375 and wraps to two at 320, where there is room. A second button ("Field guide") was clipped at 320, so there isn't one: holding the photo opens the guide, as today.

**Hints and live regions.** The chapter's `StatusTicker` gets `facts=[]`: the answers and notes it would rotate are now pictures. It still shows the teaching stage, the witness intro, messages and the pause. The three live regions in `AnimalGame` don't move or change, on either board. The panel is not a live region, so nothing is read twice.

#### 3. What the panel shows

```ts
type Answer = 'yes' | 'no' | null;               // null until the last gem has landed
interface PanelKnown {
  questions: { tag: string; have: number; answer: Answer }[];   // `have` = the shown count
  notes: { sign: string; also: string[]; fits: number }[];
  out: number[];                                 // ruled out or released
}
type PanelFocus = { kind: 'start' } | { kind: 'question'; tag: string }
  | { kind: 'note'; sign: string } | { kind: 'animal'; id: number };
function focusAfter(before: PanelKnown, now: PanelKnown, focus: PanelFocus): PanelFocus;
```

`PanelKnown` has no mystery, no unseen answer and no pending answer, so the panel can't leak one: the compiler stops it.

`focusAfter` compares the state before the move with the state now. First match wins:
1. A new camera answer. Two at once: the one that got more gems, then the left one.
2. A new witness note (the last one, if two).
3. An animal newly out (lowest card number, if several; the table shows them all).
4. The question that got the most gems, then the left one.
5. Nothing new: stay.

| When | Panel |
|---|---|
| Round start | Camera icon, "Who is on camera?", the match hint |
| A question filling | Its picture, open (dashed), "12 of 20 gems" |
| Camera's answer | Its picture filled ✓ or hatched ✗, with the stamp |
| Witness note | The sign's picture, its word, any "or" word, "3 of 5 animals" |
| Tapped animal | Photo, name, Rule out or Bring back |
| Ruled out (auto or player) | Photo with ✗, "Ruled out", Bring back. Released: photo with ✗, "Released", no button |
| Round end and review | Stays on the last view; the risen row names the animal, not the panel |
| Reload | `focusAfter(empty, now, start)`: no extra saved state |

- **Timing.** The focus changes only when quiet, the condition the rows already wait for (`busy || flying`, `EvidenceGrid.tsx:197-198`). `AnimalGame` computes it once and passes it to both. "Before" is the state when the move began. Auto rule-out marks a moment after the board settles, so comparing with the move's start keeps a new answer first whichever arrives first. Answers come from `answerShown` (`AnimalGame.tsx:402`), so no picture fills before its gem lands.
- **Taps** show at once: a question's head, a note chip, an animal. The existing `selected` wins over the focus and already clears when a move starts; a tapped question or note clears then too. In the chapter only, `rule()` keeps the animal selected, so the ✗ and Bring back show after a slide.
- Bring back with Auto rule-out on and a real mismatch keeps today's answer: the animal stays out and the message says why.

#### 4. The map

- **Source:** `natural_earth.countries`, grouped by the game's own `regionOfCountry`, in `scripts/clue-world-map.ts`. One read-only query, about 7 s; the output is committed. Public domain. Add a line to the Natural Earth item in `CONTENT_LICENSE.md`. Nothing comes from `field-hud.html`.
- **Format:** `{ region: { box: [x1,y1,x2,y2], at: [x,y], d } }`, in degrees with y = −latitude, one decimal. `at` is the middle of the largest circle inside the shape, so ✓ and ✗ sit on land.
- **Size, measured:** 38 KB, **13.3 KB gzipped**, at 0.5° simplification. 0.3° is 20.9 KB with no visible gain; 0.8° is 9.1 KB and rougher at 176 px.
- **All regions, not the chapter's 8:** the others are the land behind them, so they cost nothing extra. 20 of 22 have a shape. Micronesia and Polynesia are too small at this scale and get the category mark. Greenland is its own plain land.
- **Galápagos:** the real islands are in South America's shape, but only about 2 px wide, so a ring (12 px, drawn in screen size) marks them. No text on the map.
- **French Guiana** is part of France in the table: the script must draw it as South America. The script fails loudly if a region in `REGIONS`, other than those two, gets no shape.
- **Zoom rule** (`regionsInView`): start with the shown region, add each answered region in question order while the view stays within **125° wide and 105° high**. The rest become one line each under the map, inside the picture: mark and name ("✗ USA & Canada").

| Round | Regions | Span | At 122×90 |
|---|---|---|---|
| 1 | West Africa + South America | 108×83° | One view, 0.95 px per degree: clear |
| 2 | East Asia + Australia/NZ | 105×100° | One view, 0.8 px per degree: clear |
| 2 | with USA & Canada | 351° | Unreadable (0.35): the mark covers East Asia. USA & Canada becomes a line, or the other two do |
| 3 | Southeast Asia + USA & Canada | 303° | Unreadable (0.4): the earlier one becomes a line |

So the brief's fallback is needed in rounds 2 and 3, on tall phones too (0.47 at 170 px wide). The view changes with a short fade, no flight. At 42 px the map shows only the current region.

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
- Port only the two grounds the chapter asks about. The other three patches would be dead code.
- **Secrecy:** both functions take a tag or a sign and nothing else. No animal, class or mystery reaches them.
- **State without color:** open = dashed edge; yes = filled with ✓; no = hatched with ✗; and always the word. Drawings sit on their own light paper in both themes, so one set of contrasts holds. Their paints are literal colors in `CluePicture.tsx` and `RegionMap.tsx`, added to `HEX_ALLOWED` in `check-theme.mjs` like `RangeMap.tsx`.
- **Words:** `traitLabel(tag)` and `signPhrase(sign)`, which exist. The young question reads "1–2 young" in the game, not "one young at a time" as in the brief; keep the game's words.

#### 6. Collected notes

A strip: `NotesButton`, then one chip per note, newest first, each with a small picture **and its word** (28 px high). It scrolls sideways when full. The word is needed: 28 of the 38 signs that can come up share five category marks and would look alike. A tap shows the note big. The button opens the drawer with every full sentence, as today. A mystery can hold up to 18 notes, so one row can't be assumed.

#### 7. Words

One set for all boards. The implementer writes plain placeholders; Gemini rewrites them at the end. `turtles.copy.json` isn't touched.
- `roundHint.ts` (five hints; **at most 70 characters each**, and today's are 72 to 85, because the notes button takes 52 px of the status line and the panel holds two lines of about 36), `PANEL_TEXT`, and in `AnimalSheets.tsx` the steps, tips, example and round-end key.
- They say: answers are at the top of each question's column; an unknown answer is a dot.
- The words "Yes", "No", "Rule out" and "Bring back" are fixed by the brief. The field guide's "Undo: not ruled out" (`AnimalSheets.tsx:170`) becomes "Bring back", to match the panel.
- Docs: the places in finding 5, the comments in `globals.css`, and `AGENTS.md` "Where Things Live".

#### 8. Scripts and E2E

| Script | Change |
|---|---|
| `scripts/e2e.mjs` | `tr[data-mystery] td[data-tag]` → `thead th[data-tag]`; `tr[data-mystery][data-match]` → `tr[data-suspect][data-match]`; notes button → `[data-flight-target="notes"]`; YES/NO → Yes/No; ruled-out count → caption; progress digits → the head's accessible name; exact heights → at least; hint words from `HINT_TEXT`; how-to key |
| `scripts/shots/take.mjs:169` | Drop `tr[data-mystery]` from the selector. The website's pictures then show the old table until retaken |
| `scripts/check-live-board.mjs`, `e2e/chapter.mjs`, `e2e/requests.mjs` | None expected |

**Trying it without the 26-minute game part:** add a part `panel` in `scripts/e2e/panel.mjs` and to `ALL_PARTS`. It is needed anyway, since nothing tests the panel today. It opens the chapter's board and one continent board, plays a few moves with `__cc.validMoves()` and `drag`, and checks: gem floors at the sizes above; one notes button; no clipped button or name; no picture filled before the count is full; rule order for two changes at once; the map's lines in rounds 2 and 3; 24 px targets; axe in both themes; reduced motion; and the brief's screenshots. The old checks stay in the game part, with their selectors updated; moving them would be churn.

### Rejected alternatives

- **Keep the row, restyled:** the brief removes it, and it costs the 42 to 56 px the panel needs.
- **A separate top bar for menu and moves** (as in the mockup): costs about 40 px, so the board would shrink on short phones.
- **Panel between table and board:** the brief says above, and drawers would cover it.
- **A smaller board or rows under 34 px at 375×667:** breaks the gem floor, or the photo as a handle.
- **MapLibre or a world image in the panel:** new requests, heavy, and no per-region states.
- **Zooming out to the world in rounds 2 and 3:** drawn, and unreadable.
- **A map that flies between regions:** more code and motion, no more information.
- **A second hint component for the chapter:** duplicates 120 lines of timing logic.
- **Saving the panel's focus:** changes the saved game for a view that can be worked out.
- **Splitting `e2e.mjs`:** worth doing, not in this mission.

### Arguable calls, and the option taken

1. **Three of the ten drawings contain a plain turtle outline** (camouflage, giant tortoise, underwater breathing), while a rule says "no animal outline". The brief names these ten, all suspects are turtles, and the outline is the same for all, so it gives nothing away. Taken: use them. The owner should look at these three.
2. A new note, and an animal newly ruled out, come before "most gems". The brief only orders questions.
3. In the chapter the field guide and the round-end card are shorter: 390 px instead of about 464 at 390×844, and 326 instead of 382 at 375×667. Both scroll. The alternative is covering the table.
4. Chapter photos at 390×844 are 40 px instead of 44, to give the picture 150 px.
5. The gem count is no longer always visible on continent boards: the ring shows it roughly, a tap exactly.
6. The how-to opens once more for returning players (`ANIMAL_HOW_TO_KEY` v5 → v6), since the screen it explains has changed.
7. Continent rows grow to 56 px on tall phones. About 34 px stay blank under the board at 390×844 (18 today).

### Open risks

- **Stamp width:** "Yes" beside the gem has 2 px to spare in a 54 px column. Check it at 320 px; if it clips, draw the gem at 20 px once its question is answered. Don't add a line: the head's height is the board's.
- **Hints at 70 characters** just fit two lines at 360 px. Longer messages (a full question) scroll, as they do today.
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

## Summary
