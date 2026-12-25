# Critter Connect: the globe and the game

> `/explore` plays the plan 044 animal board (five suspects pinned on the board, clue orders, Rule out and release; rules under Rules below and in `CONTEXT.md`; design `plans/044-animal-board.md` and the frozen 044-0 paper `docs/ANIMAL_BOARD_PAPER.md`). `npm run e2e` checks that game.

The app has three screens. (The game was called Clue Match until plan 041; code and tables still say `clue`, players never see the word.)

- **Globe (`/`).** A globe, on a tinted panel and zoomed to fill it (`fitZoom` in `Globe.tsx`, 1.1 to 4), beside the list under **Pick a continent**. Each row shows a few emoji of animals in that continent's pool (`placeEmoji.ts`). Pick one, or tap its dot: the globe flies there and outlines it, and a card shows how many animals live there (named once you've found them). **Explore** (by the name on phones) opens the game with that continent's animals. A continent opens once it has 12 animals; smaller ones show "coming soon". **Surprise me** (a quieter ghost button) plays animals from the whole world. Each animal you've found lights up its range on the globe, with an emoji marker, tinted by group: green for amphibians and reptiles, amber for mammals, blue for birds.
- **The game (`/explore`, optional `?place=continent:africa` or `?chapter=turtles`, and `?seed=N`).** Five look-alike suspects sit pinned on a 7×7 board, and one is the mystery. Matching gems fills clue orders that answer yes/no questions; the player rules suspects out in the evidence grid and releases them from the board. Old `/clue-match` links redirect here with their query.
  - **How to play** opens on the first visit: three steps (the camera caught one of the 5; match gems to fill a question in the On camera row; match next to an animal to see its answer, and drag its photo right to rule it out, or Auto rule-out does it), then a closed **More tips** with the rest (scouting and pencils, highlights and the field guide, Auto rule-out, wandering and release, naming and pencil scoring, witness gems, moves/rounds/hearts). "Let's play" sits below the scrolling body, in view at 390×844 and 1280×800.
  - **The top bar** reads "Animal 1 of 5 · Africa" (no place part on Surprise me) and "30 moves left" ("1 move left"), with the hearts; below 351px wide it drops "Animal", the place and "left".
  - **The status line** (where it shows: `roomy` phones, md and up; on phones it sits between the grid and the board) teaches by stage when nothing else is said (`roundHint.ts`; event messages and the board's idle-hint caption come first). The hints point, never conclude: no animal is named or counted.
    - no question answered: "📷 Which animal did the camera see? Match gems to fill the On camera row."
    - a question answered, no animal's answer to it shown: "🔍 Now match that question's gems next to an animal's photo to see its answer."
    - an answer shown: "👀 Compare each column with On camera. No match? Drag its photo right to rule it out." (Auto rule-out on: "…Animals that don't match are ruled out for you.")
    - the first time a witness gem is on the board in a session: "See the glowing purple gem? Match next to it for a note about the camera's animal."
  - **The grid's columns** ask their question ("In the sea?", "Mostly bugs?"; `COLUMN_LABEL` in `questionMatch.ts`), and each On camera cell is a pill that fills in its gem's color ("3 of 20 gems"). At `lg` the grid uses the wider sidebar: 48px photos, 64px columns, one text step up; on a short window the rows shrink so the witness notes under them keep a whole note, and under 508px tall the notes are a drawer again.
- **A chapter (`/explore/?chapter=turtles`, then `/review/?chapter=turtles`).** A set of related animals with one lesson, played as a trail; the first is the 11 turtles and tortoises. Nothing links to it from the globe yet.
  - **The rounds** are dealt from the chapter's animals only, and every one asks the lesson's question ("Does it live in fresh water?"). `?chapter=` wins over `?place=`. The round-end card adds one line: what was found or got away, and how many of the chapter's animals are found (`roundLine`).
  - **The trail ends on the review,** won or lost ("Read the review"): *Read* (points, a chart, the sources behind every claim), then the quiz, one question at a time, each answer explained. The last answer marks the chapter done, right or wrong.
  - **A chapter opens only when its records prove every claim** and its sets can be dealt (`checkChapter`, on both pages); else the page says it is being updated. An unknown key says there's no such chapter.
- **On an Android phone** Chrome's menu installs the game as an app with its own icon that opens in full screen (`public/manifest.webmanifest`, icons in `public/icons/`); the owner's phone check is pending. Each screen pads its `<main>` by the safe-area insets, and a fixed layer that reaches the top edge pads `env(safe-area-inset-top)` itself. Research: [`docs/research/2026-12-13-android-app.md`](research/2026-12-13-android-app.md).

There are no accounts and no round is saved: the game only reads from the server. The Field Journal and the chapters done live on the device. `?seed=N` replays a session exactly (same mysteries, same boards).

## Where the code lives

| Part | Path |
|---|---|
| Globe | `src/pages/index.tsx` → `src/components/globe/` (GlobeScreen, Globe, PlaceList, PlaceCard); helpers `src/clueGame/places.ts`; data `GET /api/places`, `/api/places/outline` (`src/lib/places.ts`) |
| Game page | `src/pages/explore.tsx` → `src/components/animalBoard/AnimalGame.tsx` |
| Chapters | `src/clueGame/chapters.ts` (data), `chapterRules.ts` (proofs, dealing, what the screens show); `src/pages/review.tsx` → `src/components/chapter/` (ReviewScreen, QuizQuestion, ChapterNotice; `savedReview.ts` keeps the step and answers for the tab, `useChaptersDone.ts` the chapters done on the device). Writing one: docs/CONTENT_SOURCES.md#writing-a-chapter |
| Page state + board wiring | `src/components/animalBoard/useAnimalSession.ts` |
| Game in progress (resume after reload or a discarded tab) | `src/components/animalBoard/savedGame.ts`: one sessionStorage slot (session + last settled board, and the place or chapter that dealt it: another one's address starts afresh); the globe clears it; `?seed=` skips it; a save that no longer fits today's code (a field missing, or its check throws) is dropped for a fresh round 1 |
| UI pieces | `src/components/animalBoard/` (EvidenceGrid, AnimalSheets, FaceIcon, useShownOrders); shared in `src/components/clueGame/` (Sheet, JournalSheet, GlossaryText, FactsWithSources, RangeMap, SpeciesPortrait, PhaserGame, useJournal) |
| Rules (pure) | `src/clueGame/animalBoard.ts` (suspects, clue orders, marks, release), `animalSession.ts` (the trail: rounds, hearts, score, streak), `questionMatch.ts` (questions, book, columns), `signs.ts` (sign vocabulary: each open tag's category and standard witness sentence, and the sign checks) |
| Content → rules data | `src/clueGame/questionMatchContent.ts` (traits, regions, family tree names, field notes (whole), sources), `regions.ts` (every country → UN region with kid names → continent) |
| Board | `src/game/`: `ClueBoardScene.ts` (seeded 7×7 board), `BoardModel.ts` (swaps, matches, toys, the rare note gem), `BoardView.ts` (sprites, toy effects), `toyTextures.ts` (toy looks), `sfx.ts` (sounds), `BoardController.ts` (swipe, tap, keyboard, cascade loop) |
| Data | `GET /api/clue-game/pool` (`src/lib/cluePool.ts`; its `citations` map page URL → citation, joined from `db/content/citations.json` at read time), `GET /api/clue-game/ranges` (every animal's range, for the globe and the journal). What a player has found never shows in a request: the globe and the journal ask for everything, found or not, and draw the found ones (the journal's pictures through `src/lib/pictures.ts`) |
| Content | `db/content/` (profiles, source registry, `citations.json` page citations; docs/CONTENT_SOURCES.md), `scripts/content.ts` (`npm run content`), `src/clueGame/profiles.ts` (profile → rows) |
| Balance | `scripts/balance-044.ts` (seeded bot on the real rules and board) |
| Tests | `tests/clueGame/*`, `tests/game/*`; `npm run e2e` |

## How it fits together

```mermaid
flowchart LR
  J[db/content profiles] -->|content build| C & F & S
  subgraph Postgres
    C[species_deduction_clues] --> P
    F[species_facts] --> P
    S[species] --> P
    I[iucn ranges] --> R[clue_match_ranges<br/>materialized view]
  end
  P[/api/clue-game/pool/] --> A[animalsFromPool<br/>rules data] --> H[useAnimalSession<br/>session state]
  R --> M[/api/clue-game/ranges/] --> RM[RangeMap, globe]
  B[ClueBoardScene] -- gems-matched --> H
  H -- clue-board-setup / clue-board-lock --> B
  H --> UI[evidence grid, sheets, round end]
```

The board reports each explode phase's matches (`gems-matched`, with each group's color and size, and `blast` for gems a toy cleared), each settled move (`clue-board-settled`), taps and holds on an animal's tile, nudges, animals that walk off and what to announce, all typed in `src/game/EventBus.ts`; React owns the rules and the state. Keyboard: the board is focusable; React forwards arrows, Shift+arrows and Esc (`clue-board-key`). Arrows move a cursor, Shift+arrows swap its gem with the neighbor that way, Esc drops a tapped gem. The board describes each step (`clue-board-announce`) in a screen-reader live region. Outside a playing round the board is locked (`clue-board-lock`).

## Rules

The rules version is `ANIMAL_RULES.version` (bumping it drops a game saved in the tab); the numbers are in `ANIMAL_RULES`, `src/clueGame/animalBoard.ts`. The current rules are summarised below; terms: `CONTEXT.md`. A worked example and why random play fails: `docs/ANIMAL_BOARD_PAPER.md` §2–3, the 044-0 design paper (frozen at 044-0, with notes up to 055-2). Design and decisions: `plans/044-animal-board.md`, `plans/045-scout-the-suspects.md`.

In short: five look-alike suspects are pinned on a 7×7 board, one of them the mystery. Matching gems fills four clue orders (20 gems each); a full order answers one yes/no question about the mystery. Each suspect's own answers start hidden: a move's clear of a clue's color next to an unmarked tile **scouts** that animal's answer (cascades don't scout; a line or blast gem in that clear also scouts its own color on every tile it reaches), and the player may pencil their own guesses in hidden cells, or hold a hidden cell of an animal not ruled out to highlight it purple (that color's gems glow next to its card; holding the question's own gem lights all of that color; the rules never read it). While playing, the field guide hides its lines about the round's four questions (plan 045). Its **signs** (short phrases from its notes, such as "digging claws") are never hidden: they sit beside the guide's photo, grouped by the category each bears on (Body, Habits, Habitat, Range, Life cycle), each group led by its category's mark; a list too long for the box turns pages every 5 s, and a tap pauses it (plan 058). One mark per category (`CategoryMark.tsx`) shows on the guide's headings, its "Its answers" rows, each sign group, each question tile and witness notes, so a tile points at the signs and lines that help answer it (plan 055). Habits asks "Does it live in trees?" (only its yes is asked). Every starting board holds at least one witness gem on a free (unpinned) cell; collecting one, by a match next to it, shows the standard sentence for one of the mystery's signs, with its sign chip (plus any narrower chips a suspect's guide shows instead, joined by "or"), its category mark, and how many of the 5 field guides fit (2 to 4). The mystery's own hand-written notes show whole on the round-end card. The player compares the answers with each suspect's field guide in the evidence grid, marks suspects **Rule out**, and clears gems next to a marked tile to release it (a release by the player's own match leaves a line gem). A ruled-out animal also **wanders**: after each move it steps one cell toward the edge the way it travels (fliers up, diggers and swimmers down, walkers to the nearer side) and is released when it steps off; taking the mark back stops it. Releasing every look-alike finds the mystery; releasing the mystery, or letting it walk off, lets it escape and loses the round. The round is decided once each move and its steps settle. Once a round, any time (out of moves too), the player may name the mystery from its field guide ("It's this one!"): right is a find worth one star, wrong loses the round (plan 053). Once an animal is ruled out, a right name also scores the player's pencil marks (plan 054): each pencil on a look-alike's still-hidden cell, right + its category's weight, wrong −; times the categories pencilled and the fewest animals still in this round; ±50. A bonus of 20 or more from 4 or more pencils, none wrong, is a **Sharp eye**: a second star and a 🎯 badge on that animal's Field Journal page (kept on the device). Rounds make a trail (5 rounds, 3 hearts). **The grid sorts itself** while playing, likeliest first, from what the player can already see (an answer showing in the Camera row, a scouted cell; never hidden cells or pencil guesses): ruled-out or released animals below the rest, then any animal with a contradiction, then more matches higher, ties by the card's number (`src/clueGame/suspectOrder.ts`). A card's number never changes with its row. Rows slide once a move settles and its gems land, and wait for a finger on the grid to lift, a press mid-slide holding them where they show (`useRowOrder.ts`); the order freezes when the round ends, and the round-end card keeps it, reloads too (saved with the game). **Auto rule-out** (menu switch, on by default, kept on the device; a stored "off" wins): after each move the game rules out every suspect whose shown answer differs from a shown camera answer (never hidden cells or notes); scoring is unchanged.

The earlier games (041 charges, 043 gems ask questions) are deleted from the code; their rules are in `plans/041-gameplay-tactics.md` and `plans/043-literal-gems.md`.

## Content: the human in the loop

Content lives in git as one JSON profile per animal (`db/content/animals/`), each fact sourced from a ranked registry (`db/content/sources.json`). docs/CONTENT_SOURCES.md has the source tiers and the tag vocabulary. Adding or changing an animal, step by step and who runs each: docs/SHAPEFILE_BEST_PRACTICES.md#adding-or-changing-an-animal.

A profile's `traits` and habitats become the questions; its `clues` and `facts` become field notes (`isHandWrittenClue` in `profiles.ts` tells them apart in the database), and the notes' open tags become signs (`SIGNS` in `signs.ts`; the sign rule is in docs/CONTENT_SOURCES.md#signs). Notes show whole, in profile order, on the round-end card (no word hidden; rules 055-2 moved the 16 facts once shown last into profile order). During a round a witness note uses its sign's standard `witness` sentence in `SIGNS` (`src/clueGame/signs.ts`), which `witnessNameProblems` checks names no holder. Countries are the confirmed extant range: the IUCN range maps' countries (wherever IUCN has assessed the species) minus the profile's `redList.notPresent` (extinct, possibly extinct or presence uncertain there; docs/CONTENT_SOURCES.md).

**Plain words.** Players are in grades 6–12. Science words stay (they are part of the lesson), and `src/clueGame/glossary.ts` gives each one a tap-to-read definition in the field guide and the Field Journal. Add a glossary entry when new content brings a new term.

## Database

`db/schema.sql` is the schema the app uses: the content tables (`content_sources`, `species` with Red List link and photo credit, `species_deduction_clues` and `species_facts` with their sources) and two materialized views. `clue_match_ranges` holds simplified ranges as SVG paths for the journal's range map and GeoJSON for the globe (~10 s to refresh). `clue_match_places` holds the globe's continents and who lives there (≥5% or 5,000 km² of a range; the game draws a continent's animals from their countries instead, so counts can differ by one or two). Both views keep IUCN presence 1–2. It splits Russia at the Urals, splits Indonesia along Lydekker's Line (> 133.2°E, or > 130°E north of 3.5°S: the east is `IDP`, Indonesian New Guinea, in Oceania; `content -- ranges` uses the same split for countries) and moves France's overseas parts to their continent, and takes about 45 s to refresh. The file is a baseline, not a history: the old migrations 001–044 are in git history. Change the database with SQL, then update the file and the map `docs/DATABASE_SCHEMA.md` to match; `db/analysis/schema-check.sql` prints live to compare.

The world basemaps (`public/assets/clue-match/world-land.svg` under range maps, `world-land.geojson` on the globe) are drawn from `natural_earth.countries` by `npm run clue:world-map`.

## Practice SQL on this data

`db/analysis/clue-match/` holds read-only queries, each with the SQL ideas it practices and a question to answer:

| File | Practice |
|---|---|
| `01_pool_overview.sql` | JOIN, GROUP BY, `count(*) FILTER (...)`: clue counts per color |
| `02_tag_vocabulary.sql` | `unnest` arrays, HAVING: every tag and who has it |
| `03_realm_clue_power.sql` | CTEs, array operators `&&` `@>`, correlated subqueries: how many species each Range clue rules out |
| `04_realm_shares.sql` | PostGIS `ST_Intersects`, `ST_Intersection`, `ST_Area(geography)`, window functions |
| `05_text_quality.sql` | UNION ALL, regex operators: the validator's text checks in SQL |
| `06_ranges_for_qgis.sql` | `ST_Union`, a geometry layer to load in QGIS over the realm map |

## Checking it as an agent

- `npm run e2e:fresh` (or `npm run e2e` with `npm run dev` running): headless Chrome picks the continent with the most animals and plays four rounds at 390×844, through real swipes and buttons.
  - **Each move:** uses exactly one move and settles; unmarked cards never move, and a ruled-out one steps one cell its way (or waits behind a card); a tile shows on each pinned cell; only ruled-out animals leave, and the mystery leaves only by escaping (which loses the round); the grid's On camera row (the mystery's) matches the rules and never points at a mismatch during play.
  - **Every round:** 5 suspects pinned at least 3 apart and never in a corner, the mystery among them, and a witness gem on a free (unpinned) cell; the grid has a row per suspect and a column per clue, counts the player's marks and doesn't name the mystery; Rule out marks a suspect, and ruling out the mystery doesn't release it by itself; the mystery's row rises into the Camera row, the grid turns into the replay and the round-end card (over the board only) names the mystery and shows the family tree; the trail moves on (a find, or one heart less). Each collected witness note shows `signWitness()[sign]`, its sign chip (plus an "or" chip per `also` sign), one category mark, how many of the 5 field guides agree, and no blank; when notes were collected, `#end-notes` at round end holds a whole hand-written note behind each collected sign, with no blank. Some rounds cover losing: nobody ruled out runs the moves out (the name sheet shows; a right name still finds it, with one star), and releasing the ruled-out mystery lets it escape. Each round sets Auto rule-out through the menu: on in round 4, which marks nobody itself and checks each move that exactly the animals a shown answer rules out are marked (never the mystery); off in the others.
  - **Resume:** an unseeded game from the globe, a mark, a release, a toy and a pencil survive a reload exactly, and a card that walked stays where it walked to; a reload on the round-end card doesn't write the journal twice; a save missing a field today's code writes, or whose check throws, is dropped for a fresh round 1, with no console error.
  - **Once a run:** sound starts off and the menu's button turns it on; a new profile starts with Auto rule-out on (02-menu-fresh-profile.png), its switch turns it off and on, and a stored "off" or "on" survives a reload; tapping a gem outlines the marked animals its swap would release; at least one witness note is collected and checked; the grid leaves the board most of the screen, and on a 375×548 phone the board keeps at least 210 px; the journal counts the animals found; two tabs keep each other's finds and bests; no console errors or failed requests.
  - **Chapters** (`scripts/e2e/chapter.mjs`): only the chapter's animals, each round asks the lesson; a won and a lost run to the review; the quiz by touch and by keyboard; reloads at each step; "Done" kept; the notices; axe on the review.
  - **Requests** (`scripts/e2e/requests.mjs`): our server and Wikimedia (a local stand-in) get the same requests with nothing, one and every animal found, and whatever the review's step.
  - **Artifact:** `e2e-artifacts/<run>/report.json` and screenshots. `E2E_BASE_URL`, `E2E_SEED`, `E2E_RESUME_SEED`, `E2E_ROUNDS`, `E2E_PLACE`, `E2E_CPU_THROTTLE` and `CHROME_PATH` change it.
- `node scripts/run-typescript.mjs scripts/balance-044.ts`: the seeded balance table (careful, novice, expert, reader, guesser, random and oracle players; `--explain N` prints one round).
- `npm test`: only what a playtest can't see: content checks, localStorage parsing, board invariants. Test by playing first (AGENTS.md, Testing).
- In a dev browser, `window.__cc.clue()` returns the session (rules version, trail and round, status and how it was lost, mystery, suspects, marked, released, moves left, clue orders, notes, who is still possible, score, streak, round end, log tail), `window.__cc.drag(move, { input: 'touch' })` swipes a real move and `window.__cc.tap(cell)` taps. The `playtest` skill (`.claude/skills/playtest/SKILL.md`) lists the invariants to check.
