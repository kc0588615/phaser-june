---
name: playtest
description: Play Critter Connect (the globe, the game at /explore, and a chapter: its rounds at /explore, its reviews and final match at /review) in the real browser build and report what breaks. Use to verify a gameplay or UI change by playing it, to reproduce a board bug, or to launch and drive the app.
---

# Playtest

Drive the dev build like a player through the chrome-devtools MCP (set up per machine: the repo's `.mcp.json` starts only `context7` and `playwright`). React UI (globe list and cards, the game's evidence grid, status line and sheets) shows up in `take_snapshot`; the Phaser board is a canvas, so read and act on it through `window.__cc` (dev-only bridge, `src/game/debugBridge.ts`, reference at the end). Judge what a player sees: pair bridge state with screenshots. Mobile first: `emulate` viewport `390x844x3,mobile,touch`, then check `844x390x3,mobile,touch,landscape` and `1280x800x1`.

## 1. Preflight

- `npm run dev` serving :8080. `window.__cc` missing means a production build.
- In a git worktree (a variant fork): `cp -al ~/phaser-june/node_modules node_modules` (hard links; Turbopack rejects a symlinked `node_modules`), copy `.env.local`, serve with `./node_modules/.bin/next dev -p 8090`, and e2e with `E2E_BASE_URL=http://localhost:8090 npm run e2e`.
- Stale CSS: a `globals.css` edit that doesn't show after an `ignoreCache` reload (`getComputedStyle(document.documentElement)` still has the old value) means Turbopack missed it, typically after `git stash`/checkout. Restarting alone doesn't clear it: `pkill -f '[n]ext dev'` (brackets stop it matching its own shell), `rm -rf .next/dev` (not `.next`, which holds the prod build), `npm run dev`. To compare against a baseline commit, use a worktree (above), not a stash.
- `npm run e2e:fresh` (own server, beside :8080): run it in the background instead of under `timeout`. A `WARN load` line at the start means something else is eating CPU (often a stray headless Chrome), so expect false timeouts.

## 2. Globe (`/`)

- The list has two tabs (`[role=tab]`), Continents and Animal groups; it opens on Continents the first time, then on the one used last (`localStorage` `critter-connect:globe-tab:v1`). Continents come from `GET /api/places`; one with fewer than 12 animals says "coming soon". Tap a row (or a dot on the globe): the globe flies there and outlines it, and the card shows the animal count, found animals by name and `?` for the rest.
- Animal groups: Mammals, Birds, Amphibians and Turtles, each with a card (`[data-choice]`) like a continent's. On that tab the globe has no dots, shows the whole world, and with a group picked only that group's finds; it asks for nothing.
- **Play** opens `/explore/?place=continent:<name>`, or `/explore/?group=mammals|birds|amphibians`; Turtles' opens the chapter's home (section 4) and its card shows the best badge. **Surprise me** opens `/explore/`.
- Found animals' ranges light up the globe (green amphibians/reptiles, amber mammals): the animals come from the journal's finds in localStorage (`clue-match:journal:v1`), their ranges from `GET /api/clue-game/ranges`, which always sends every animal's (requests must not tell what was found).

## 3. The game (`/explore`)

Rules: `docs/CLUE_MATCH.md` (Rules) and `CONTEXT.md` (terms); `docs/ANIMAL_BOARD_PAPER.md` §2 is the frozen 044-0 design paper. `?seed=N` replays the same trails and boards; `?place=continent:<name>` plays that continent and `?group=birds` that animal group (old `/clue-match` links redirect here). Returning players skip how-to-play: `initScript` `localStorage.setItem('critter-connect:animal-board-how-to:v6', '1')` (and `critter-connect:slide-hint:v1` to skip the one-time slide hint). A move swaps two neighboring gems: `drag(move, { input: 'touch' })` (a swipe), or `tap(from)` then `tap(to)`. Each suspect's name pill in the evidence grid (`tr[data-suspect] button[data-pill]`): tap picks it (its tile pulses), a long press (450 ms) opens its field guide, dragging its photo right (start the pointer on the photo; half the way across the name) rules it out and again brings it back; a drag that starts on the name does nothing; the right and left arrow keys do the same, Shift+Enter opens the guide. A long press on a board tile (`tap(cell, { holdMs: 700 })`) opens the guide too. On a phone the guide (`[data-guide-card]` = `full`, `half`, or `side` beside the grid) opens over the whole screen; `button[data-guide-stop]`, a drag or a flick puts it under the grid and back, a flick down from there closes it, and a sideways swipe changes the animal. Drag with real touches (`scripts/e2e/drag.mjs`): made-up pointer events don't move it. Hidden answers (`td[data-hidden]`, a small dot) pencil on tap. A drag over several (real touches again) lights them (`td[data-selected]`), and once the finger lifts Yes, No and Clear (`[data-selection-bar]`) set them all; a press anywhere else ends it. By keyboard, on an answer: Shift+arrows, then Y, N or Delete. The five category dots (`[data-category-dots]`) stand over the moves in the grid's corner where it is 116 px or wider: 358 px phones and up, not at 375×548. The camera's answers stand in the columns' heads (`thead th[data-tag]`: `data-have` gems, `data-answer` once earned). The witness notes open from the one notes button (`button[data-flight-target="notes"]`, `data-notes` = the count). The menu is `button[aria-label="Menu"]`; a field guide's `button[data-name-it]` names that animal (asks first: `[data-name-confirm]`, Back / Yes); at 0 moves the `Out of moves` sheet asks for a last name (right is a find). The round-end card waits for its next button.

Invariants to check each move (`npm run e2e` checks these too, except the last one's no page scroll and button sizes):

- A counted swap uses exactly one move (`clue().movesLeft`); a swap with no match slides back and doesn't count; the board settles.
- Unmarked tiles never move; a `marked` one steps one cell its way each move (`clue().headings`; it waits behind another card) and leaves off the edge. A tile shows on each pinned cell (`state().pins`); only `marked` suspects leave (`released`). `mysteryId` leaves only by escaping, which loses the round (`lostBy`).
- During play the grid never names the mystery or points at a mismatch; its heads show only earned answers (`orders[].answer`). At round end the mystery's own row (`tr[data-match]`) rises to the top before the card opens.
- Ruling out the mystery doesn't release it by itself; tapping a gem outlines the marked animals its swap would release.
- Out of moves: the name sheet shows; a right name is a find, a wrong name or Skip loses the round (`nameIt`).
- The picture panel (`[data-round-panel]` = `start`, `question`, `note` or `animal`) stands above the grid, with the status line and the notes button in it. After each move it shows the news: an answer before a note, a note before an animal ruled out, that before a count. A sign without a drawing shows its words on a card (`[data-panel-words]`). A tap on a column's head, a note's small picture (`[data-chip]`) or an animal shows that one; an animal has `[data-panel-rule]` (Rule out / Bring back). Judge whether the picture fits the move, reads at its real size, and never tells an answer before its gems land. At a round's end on a phone it folds away and the grid takes its place; the next round starts it on `start` again, without a Rule out button.
- A selection changes no guess until a button or key sets it; its three buttons cover no answer, and nothing moves. Afterwards a tap, a hold and a photo slide work at once.
- The category dots fill only when a move scouts a right guess (two a dot; all five full is a set, and they start again), never at a tap, a wrong guess, a reload or the round's end. The round-end card shows what the round filled ("+2"), the journal the full sets (`[data-journal-dots]`). Score and stars don't change with them.
- The field guide never says what answers one of the round's four questions, and closes when the round stops. A touch on it never moves the board.
- The round-end card names the mystery, replays the grid (no ✓/✗: answered columns green where a cell matches the camera, red with a ring where not, unanswered ones plain) and shows the animal's page (`[data-animal-page]`; `button[data-show-notes]` opens every note), with "+1" (`[data-gained]`) on a first find only; the trail moves on (a find, or one heart less).
- The journal (menu, Field journal) opens on the family tree; `[data-journal-view]` = `tree` or `regions`, a tile is `[data-tile]`. During a round, the page of an animal on the board keeps back what answers it (`[data-kept-back]`), and an overview whose groups would tell puts those animals in `[data-on-board]`. An animal not found is a "?" and nothing more.
- With `?place=continent:<name>`, every suspect lives on that continent (one with fewer than 12 animals plays everyone) and Range questions name only its regions; a find goes in the journal as it does from Surprise me.
- With `?group=<name>`, every suspect is of that group and the title says it; the field guide may show the class, never the order when covering or birth is asked. A group by another name, `turtles` too, gets a notice.
- No page scroll: `document.documentElement.scrollHeight === innerHeight`; buttons at least 44px, except in the grid and the picture panel (24px and up); on a 375×548 phone the board keeps at least 210 px.

Content problems (a field note that still names its animal, a trait with no record) come from the profiles in `db/content/`: `npm run content -- preview <name>`, then `npm run content -- check` on the live pool.

## 4. A chapter (`/explore/?chapter=turtles`)

- Three rounds, each primer → board → review, then the final match on `/review/?chapter=turtles`. No step reloads the page or adds a history entry. The buttons on: `[data-next]`, on the round-end card its own button.
- The board is the game of section 3, picture panel included, with fixed suspects and questions. No hearts, score, trail or streak anywhere, and the journal's personal bests don't change. `clue()` works as usual; `&seed=N` replays a run.
- The review comes won or lost: the mystery beside its closest look-alike, the clue grid (`[data-clue-grid]`; `[data-view]` switches the board's questions and more traits; a tap on a column's button opens its sheet, `[data-clue-sheet]`), the mystery's card (`[data-profile]`), the others below. Floreana's twin, Pinta, is only ever beside a board, in round 1.
- `/review/?chapter=turtles` opens by itself too: best badge, the three reviews (closed; with the grid, without a mystery or its card), the rounds and the match. Match: tap a trait (`[data-trait]`), then its animal (`[data-animal]`), hand in (`[data-hand-in]`), twice. 7, 9 and 11 right earn bronze, silver and gold; a worse attempt never takes a badge away.
- A reload keeps the step: `sessionStorage` `cc:chapter:run`, `cc:chapter:board`, `cc:chapter:match`. On the device: `localStorage` `critter-connect:badge:v1:turtles:<level>` and `critter-connect:met:v1` (animals met in reviews; the journal marks them as met and counts only finds).
- To judge: can a grade 6 reader take in a primer in about 10 seconds, does each photo fit its line, does the review help in the match, can a reader tell "no" from "no record" in the clue grid at a glance and without colour, is the review too long, is the next tap obvious.
- A notice that the chapter is being updated means the content no longer proves a claim: the console lists which; `npm run content -- check` says the same.

## 5. Report

Write `docs/playtests/YYYY-MM-DD-<topic>.md`: what you played (seed, place or group), then one entry per finding: severity (blocker / bug / UX / copy / balance), observed vs expected, repro (URL with seed and place or group, moves), evidence (console or network excerpt, screenshot). Hunt for failed requests (`/api/places`, `/api/clue-game/*`), console errors, clipped or overlapping text, words outside the grades 6–12 register, and rounds that are too easy or too hard.

## Bridge reference (`window.__cc`)

| Call | Returns |
|---|---|
| `state()` | board: `ready`, `canMove`, `locked`, `isResolvingMove`, `isDragging`, `boardSeed`, `movesUsed`, `hasAnyValidMove`, `grid` (`grid[x][y]` is a color name), `toys` (`toys[x][y]`: `row`, `column`, `bomb`, `color` or null), `view` (the texture each sprite shows; must match `grid` and `toys`), `gemSize`, `boardOffset` |
| `clue()` | session: `seed`, `rulesVersion`, `trailNo`, `roundNo`, `status`, `lostBy`, `mysteryId`, `suspects`, `marked`, `released`, `movesLeft`, `movesUsed`, `moves`, `orders` (`tag`, `gem`, `have`, `answer`), `notes`, `possible`, `score`, `streak`, `trail`, `end`, `logTail` |
| `validMoves()` | `[{ from, to, matches, largest, colors, trigger }]`: every move (`[x, y]` cells); `largest` is the biggest group; `colors` the gem colors it matches; `trigger` true for a swap that only sets toys off (a color gem, or two toys) |
| `touchedBy(move)` | ids of the pinned animals the move's first clear would touch (the release preview) |
| `nearColorsBy(move)` | the same as `[id, colors]`: the gem colors cleared next to each tile (what the move would scout) |
| `drag(move, { input, timeoutMs })` | swipes `from` toward `to`; `{ counted, movesUsed, timedOut, blocked, after }` once the board settles; `input: 'touch'` swipes with a finger |
| `tap([x, y], { input, timeoutMs })` | taps one cell; `{ blocked, timedOut, after }` |
| `waitIdle(ms)` | snapshot once input returns or the board is locked |
| `events(n)` | last n EventBus events |
| `speed(x)` | animation time scale |
| `cellCenter(x, y)` | page coordinates of a board cell |
| `answer(tag)` | plays the board's effect for a Yes to that question (`diet:insects`, `activity:night`, `activity:day`, `birth:eggs`, `system:freshwater`, `system:marine`, `habitat:wetlands`, `diet:plants`; plan 046) |
