---
mission: cc-ux-polish
project: critter-connect
branch: agent/cc-ux-polish
status: done
started: 2026-12-11 04:00 UTC
---

# Mission: Clearer first play: a shorter how-to, hints that teach scouting, question-style columns, a roomier desktop grid, a globe with a next step (Critter Connect)

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


### Goal

A designer's review of the game screens (Fable 5.2, 2026-12-10, from screenshots and code, not play) ranked seven fixes. The owner wants all seven, with the answers under Notes. Line numbers here are from `origin/main` at `7a32f035` (PR #100, "UI quick wins", merged today). Find each site by the quoted text. When it's done:

1. **The how-to is three short steps.** `AnimalHowToPlay` in `src/components/animalBoard/AnimalSheets.tsx` (`const steps`, 8 entries today) shows three numbered steps: the goal (the camera caught one of the animals on the board; find which), match gems to fill a question in the On camera row, and drag an animal's photo to the right to rule it out. Keep `CompareExample` if it fits the first step without pushing "Let's play" below the fold. The other five (scouting, highlights and the field guide, wandering and release, naming and pencil scoring, witness gems, moves/hearts/rounds) go into a **"More tips"** section of the same sheet, collapsed by default. No rule is lost, and the numbers still come from `rules` and `PENCIL_POINTS`. With "More tips" collapsed, "Let's play" shows without scrolling at 390×844 and 1280×800.
2. **The status line teaches scouting as the round goes.** Today the idle line is always "Which of these N was caught on camera? Match gems to find out." (`AnimalGame.tsx`, the `status` text near line 425 and `StatusTicker`'s `idle` near line 514). It becomes a hint that changes with the round's progress, with at least these stages:
   - no question answered yet: point to matching gems to fill a question;
   - a question answered but none of the animals' answers to it shown: point to matching **next to an animal's photo** to see its answer;
   - answers shown: point to **comparing the column** with the On camera row, and ruling out by dragging a photo.
   A hint **points, never concludes**: it never names or counts which animals match or don't. PR #100's board hint caption (`clue-board-hint`) and every event message keep priority over these hints, as the idle text does today. Where the status line is hidden (short screens, below the `roomy` height), nothing is added.
3. **The grid's column headers read as questions.** `COLUMN_LABEL` in `src/clueGame/questionMatch.ts` becomes question form with **the same meaning**: "Sea" becomes "Lives in sea?", "Mostly bugs" becomes "Mostly bugs?", never "Eats bugs?". Each label still fits in two lines of the 54px column with its category mark (the E2E's existing check holds). `QUESTION_TEXT` and `SHORT_TEXT` don't change. The progress count in the On camera row (the `${have}/${size}`-style count, "0/20" on screen) gets its unit or a fill: a pill tinted with its question's gem color that fills like a bar, with an accessible label such as "3 of 20 gems".
4. **On wide screens the grid uses the sidebar.** At `lg` (the 460px column, `lg:grid-cols-[minmax(0,1fr)_460px]`), the animals' photos in the grid are about 48px (about 28px today) and the names and labels step up one text size. Also at `md` (400px) if it fits without wrapping names past two lines. The board's column, and every phone layout, keep today's sizes: the owner's rule "board size beats reflow" (AGENTS.md, PR #44) and the E2E's gem size floors stand.
5. **The globe screen says what to do next.** `src/components/globe/` (`GlobeScreen.tsx`, `Globe.tsx`, `PlaceList.tsx`, `PlaceCard.tsx`): a "Pick a continent" heading; a larger globe on a tinted background from the theme; each continent row in the list shows a few animal emoji that match animals in that continent's pool; "Anywhere" (`GlobeScreen.tsx` line 59) becomes **"Surprise me"**, with less emphasis than a continent (a secondary or ghost button, not the primary look). The slow spin (`globeSpin.ts`) and the `window.__globe` hook for E2E work as today.
6. **The top bar says what its numbers are.** Today it shows hearts, "1/5" (`inTrail`/`rules.trailRounds`, line 471, which means "animal 1 of 5") and a moves count. It becomes "Animal 1 of 5 · Africa" (the continent from `placeName`, or no place part when there's none) and "30 moves left" ("1 move left"). Hearts stay. It fits on one line at 360px wide; below the `narrow` width (351px) it may shorten.
7. **On phones the status line sits between the grid and the board, and the witness gem is explained.** Where the status line shows on a phone (`roomy`), it moves from under the board to between the grid and the board. It's the same 56px, moved, so the board's height doesn't change (check: the board's height at 390×844 is the same before and after). The first time a witness gem (the glowing purple one) is on the board in a session, the status line says what it is: matching it gives a note about the camera's animal.

### Why

Critter Connect is for kids. The review's main point is that the game teaches by rulebook, then leaves them alone: they tap "Let's play" without reading, and then nothing on screen says how scouting works or what the numbers mean. This mission moves the teaching into the screens and keeps the rules themselves unchanged.

### Scope

In:
- `src/components/animalBoard/AnimalSheets.tsx` (the how-to), `AnimalGame.tsx` (status hints, top bar, phone order), `EvidenceGrid.tsx` (header pill, wide-screen sizes)
- `src/clueGame/questionMatch.ts`: `COLUMN_LABEL` only
- `src/components/globe/*`
- `src/styles/globals.css` for local layout rules only (see GUI.md: no new colors, text steps or spacing steps)
- `scripts/e2e.mjs` (updated selectors and the new checks), `docs/CLUE_MATCH.md` where it describes these screens

Out:
- The rules: `src/clueGame/animalBoard.ts`, `animalSession.ts`, `ANIMAL_RULES` (its version doesn't change), and the board scene (`src/game/`) apart from reading events it already emits.
- The questions' meanings, `QUESTION_TEXT` and `SHORT_TEXT`, and the content: no database change, live or dev copy, and no content build.
- The phone board's size and the gem size floors.
- `gui/`, `GUI.md` and `.agents/skills/` (vendored), the website (`src/site/`, `scripts/site.mjs`), and the website's screenshots (the owner has set retaking them aside).
- First-time tips stored in local storage: the owner chose "More tips" plus live hints instead.

### Definition of done

- **Baseline, before any change:** the E2E in the dev-copy block below, artifact copied to `/srv/critter-ai/agent-state/missions/cc-ux-polish/baseline-e2e/`, with its check count recorded. Also screenshots of the globe, the how-to, a board mid-round and the top bar at 390×844, 360×640, 1280×800 and 1440×900, in light and dark mode, in `…/cc-ux-polish/before/`. Record the board's height at 390×844.
- **New E2E checks**, written first and seen failing on today's code (artifact `…/cc-ux-polish/checks-fail-first/`):
  - the how-to has 3 steps, "Let's play" is in view at 390×844 with "More tips" collapsed, and "More tips" holds the other rules;
  - the status line shows each of the hint stages in the seed-7 run, in order, and no hint names an animal;
  - every column label ends with "?" and the two-line check still passes;
  - the top bar reads "Animal N of M" with the continent's name, and "… moves left";
  - at 390×844 the status line is above the board, and the board's height equals the baseline's;
  - at 1280×800 the grid's photos are at least 44px;
  - the globe shows "Pick a continent" and a "Surprise me" button, and a continent can still be picked and played.
- **On the final commit:** `npm run typecheck`, `npm run lint` (with the theme's contrast check) and `npm test` exit 0.
- **`npm run e2e:fresh` passes** with the baseline's count plus the new checks, **against the dev copy, never `.env.local`, with no content build:**
  ```
  ( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy; set +a
    [ "$(psql "$DATABASE_URL" -tAc 'select current_database()')" = phaser_june_dev ] || exit 1
    CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:fresh )
  ```
  Never print a connection string or `cat` that file. If the guard fails, stop and add a handoff item. Save the final artifact as `…/cc-ux-polish/final-e2e/`, and the same screenshots as the baseline, from the final code, in `…/cc-ux-polish/after/`.
- **A playtest** with the `playtest` skill on the final code, as a first-time player who skips the how-to: can they get from the globe to a first rule-out from what the screen tells them? Report in `docs/playtests/`. Fix what it finds that's in scope; note the rest.
- **Release** under critter-connect's usual rules (the `check` CI job passes, merge, `deploy`, `bash deploy/check.sh`, `version.txt` shows the merge commit, `/` and `/explore/` answer 200, pool and places lengths unchanged from just before the merge).
- **The Summary** lists the seven changes with before/after screenshot pairs, the new hint texts and column labels, the test and E2E counts, the playtest's findings, and says that no production content build is needed.

### Decision rules

- **Kids read this.** Use short, plain words for every new text, and test them at phone width.
- **Use the theme's vocabulary** (GUI.md). If a fix needs a color, step or size the theme lacks, use the nearest one and note the gap. Don't add one.
- **Board size beats everything on phones.** If a change would shrink the board or a gem below its floor, drop that part and note it.
- **Meaning beats the reviewer's wording.** If a question-form label can't keep its meaning in two lines, keep the meaning and shorten the words (e.g. "Shrub­land?"). The clue audit (`docs/research/2026-11-06-clue-audit.md`) explains why the diet labels are worded as they are.
- **Hints point, never conclude.** A hint that would give away an answer or a rule-out is wrong even if it's helpful.
- The architect picks the hint stages' exact words, the emoji per continent, and how "More tips" is drawn, within the above. Record each choice in the plan.

### Notes

- **The owner's answers (2026-12-10):** a normal mission that releases itself; the rest of the how-to goes into "More tips" plus the live status hints (no first-time tips in storage); all seven items in this one mission.
- PR #100 just added the board's idle-hint caption (`clue-board-hint` in `src/game/EventBus.ts`, emitted by `ClueBoardScene.ts`, read near `AnimalGame.tsx` line 359). Build item 2 alongside it, not over it.
- The status line is `hidden … roomy:flex md:flex` (`AnimalGame.tsx` line 178); `roomy` is `min-height: 560px`, and `short` is `max-height: 740px` (`globals.css` lines 85–94, which also explain the grid's row height math, which includes the status line's 56px).
- The witness notes list fills the `lg` sidebar's `side` area under the grid (`📓 Witness notes`), so item 4's bigger rows share that column with it.
- The continent's name is already computed as `placeName` (`AnimalGame.tsx` line 433) but only used in the page title, a hidden `h1` and the menu.
- **The data font is cut to a few characters.** Open Runde (`font-data`) holds only the characters it drew at the screens-cleanup mission, with a matching `unicode-range` (the comment on its `@font-face` rules in `globals.css`). The grid's count (`EvidenceGrid.tsx` line 317, `${have}/${size}`) and the top bar's moves number use it. Draw new words ("Animal", "moves left", "of 20 gems") in the body font, or cut both files again from the full ones as that comment says. Don't let a word fall back letter by letter.
- The E2E's column-label fit checks are at `scripts/e2e.mjs` lines 95 and 927–930. "Anywhere" appears there only as a no-place load-time measurement (line 2736), not as button text. Update any selector the new texts break, and don't weaken any check.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

## Baseline

From `f73ad865` (= `origin/main` `7a32f035` + mission start), 2026-12-11 04:00–04:35 UTC.

- Install: `node_modules` present and matches the lock (`npm ls --depth=0` clean), Node 24.21.0. Migrate: nothing to run (no migration history; this mission changes no schema).
- `npm run typecheck`: exit 0. `npm run lint` (eslint + theme contrast): exit 0.
- `npm test`: exit 0; 340 tests, 339 pass, 0 fail, 1 todo (tracer C9, known limit).
- `npm run e2e:fresh` against the dev copy (guard: `current_database() = phaser_june_dev`), seed 7, Africa: **1358/1358 checks passed**. Rounds: Hairy Frog found (9 moves), Cuckoo Roller escaped (1), Giant Pangolin found (30), Okapi found (16). Anywhere load median 2404 ms (x1), 4942 ms (x4). Artifact: `/srv/critter-ai/agent-state/missions/cc-ux-polish/baseline-e2e/` (`report.json`, screenshots, `run.log`).
- Screenshots: `…/cc-ux-polish/before/` — `globe-`, `howto-`, `board-` (3 moves into round 1, Africa seed 7, how-to dismissed) and `topbar-` (clip), each at 390x844, 360x640, 1280x800, 1440x900, light and dark (32 PNGs) + `facts.json`. Script `…/cc-ux-polish/shots.mjs <repo> <base> <out>` (CDP via `scripts/cdp.mjs`; serve with `NEXT_DIST_DIR=.next-e2e next dev -p 3102` on the dev copy); rerun it for `after/`.
- **Board height at 390x844: 390 px** (`section[aria-label="Game board"]`, top 380). Status line at 390x844: top 774, under the board (48 px button in its 56 px row). 360x640: board 299 px, status shows (roomy). Desktop: status at top 308 in the sidebar.
- "Let's play" is **not** in view without scrolling at any of the four sizes today (how-to, first visit).

## Architecture

From `5a7aad79` (baseline); revised after the three reviews below. Line numbers are this branch's. **Measurements (revision):** in the real page (`next dev` on the dev copy, seed 7 Africa, headless Chrome, repo fonts), using `headerMisfits`' method (swap the first header's label text and check it), the grid's −0.04em tracking, and the ticker's own text box. Globe sizes come from MapLibre 6.16's globe math, which matches the before-shots to within 1px.

### Findings (ranked by impact)

1. **The status line stops teaching after the first move, and it reads lines nobody sees.** In `AnimalGame.tsx:120-161`:
   - `StatusTicker` shows `idle` only through `between`, which holds the latest *event* unless the newest entry is a fact. With no facts, `next()` returns `current` (:130), so the line freezes on the last event. "Which of these N…" shows only before the first log entry. `between` stores a node copy, so live content goes stale.
   - The dwell timer (:156-161) stops only for `paused` and `keys`. It runs behind every overlay (the how-to that opens on a first visit, field guide, menu, journal, out-of-moves) and while the line is `display:none` below `roomy`. A new answer can use up its "full turn" unseen.
   - A cleared yellow-box caption (:360) changes `nowKey` back to `l{n}`, and the ticker (:142-150) shows that old log entry again as new for 6 s.
   - Fix: item 2's ticker rewrite.
2. **The idle prompt is duplicated** at `:425` (`status`) and `:514` (`idle`) (DRY). It also counts animals ("these 5"), which the brief forbids for hints. It moves to one `HINT_TEXT` table.
3. **The how-to's primary action is inside its scroll body.** `AnimalSheets.tsx:817` puts `overflow-y-auto` on the whole dialog, so "Let's play" is below the fold at every baseline size. Fix: the title and button sit outside a scrolling body.
4. **The top bar's numbers have no words** (`AnimalGame.tsx:460-477`). "1/5" uses `role="img"` to fake a label, and "moves" doesn't say "left".
5. **Accessible name doesn't contain the visible label (WCAG 2.5.3).** `GlobeScreen.tsx:58` "Anywhere" has `aria-label="Play with animals from everywhere"`. Fixed as part of item 5.
6. **`columnLabel`'s fallback is dead and contradicts the new rule** (`questionMatch.ts:145-147`). All 66 asked tags have a label, and the fallback strips the "?". The `SHORT_TEXT` comment at `:81` ("columnLabel's fallback") goes stale with it. Fix: the fallback throws, as `categoryOf` does.
7. **The E2E checks only a hand-kept copy of the labels.** `CHANGED_LABELS` (`scripts/e2e.mjs:94`) lists 11 labels (DRY, and it drifts). The rendered-header check sees only seed 7's columns. **"Austra­lia & NZ" takes three lines of the 54px column today** (measured), so this is a live misfit nobody checks. Fix: check every label in the real table.
8. **The camera-row count's 4px bar** (`EvidenceGrid.tsx:315`) is always `bg-color-3` and unlabeled. It becomes the gem-tinted progress pill (item 3).
9. Minor, left alone:
   - `EvidenceGrid.tsx:194` `answered` and `AnimalGame.tsx:303` `answerShown` compute the same rule twice. EvidenceGrid's version has a `review` twist; new code reuses `answerShown`.
   - The theme's Collapsible `<summary>` classes are copied in `JournalSheet.tsx:90` and `FactsWithSources.tsx:55`. "More tips" makes a third copy. Extracting it is outside this scope; noted for later.
10. **Unit tests pin old labels.** `tests/clueGame/birds.test.ts:34,41` asserts `columnLabel` returns "Feathers" and "Bare skin". These two assertions change with the table so `npm test` stays green. This edits existing assertions and adds no tests.

Fine as is: the rules, `useShownOrders`, `globeSpin.ts`, the `window.__globe` hook, and the grid's row math in `globals.css:97-106`. Moving the status line doesn't change that math, because the 56px is already counted in `--ev-reserve` when `roomy`.

### Constraints every item respects

- **Phone height budget.** At 390×844 the board is 390 (top 380); at 360×640 it is 299 (top 285).
  - The board is `shrink basis-[100vw]` (`AnimalGame.tsx:507`), so any extra height above it shrinks the board.
  - Header `th`s are 64px tall, or 52px when `short`.
  - The gem floors (`e2e.mjs:842`) allow `thead` up to 84 at 390×844, 66 at 352×720, 68 at 340×720, 72 at 351×720, 57 at 375×667 and 375×548, and 90 at 320×720.
  - So the corner (top bar) stays at or under the `th`'s height everywhere from 330px wide up, and at or under today's ~80px at 320.
- **`font-data` glyphs.** Its unicode-range (`globals.css:64,72`) covers digits, space, `+ . / ?`, C, `a b e f i l m n o s t u v`, ×, and minus. Words ("Animal", "moves left", "gems") use the body font; `font-data` keeps only numbers ("3/20", "30"). No re-cut.
- **The E2E reads visible text in places.**
  - `__gridFlying` (`e2e.mjs:232`) needs each camera cell's `textContent` to start with `have/`.
  - Place picking (`:662`) matches `ul button` text containing the name.
  - The ticker is found as `button[aria-label="Pause the clue line"]` (`:416`).
  - `data-pill` already names the grid's name buttons (`EvidenceGrid.tsx:371`, `e2e.mjs:179`), so new attributes avoid it.

### Target design

**1. How-to (`AnimalSheets.tsx` `AnimalHowToPlay`, new prop `autoRuleOut`)**
- The dialog becomes `flex-col` with three parts:
  - the title (`shrink-0`);
  - a body `data-how-body` with `min-h-0 overflow-y-auto`, holding the `<ol data-how-steps>` and `<details data-more-tips>`;
  - a footer with "Let's play" (`shrink-0`, outside the body).

  The button is in view at every size. At 390×844 and 1280×800 the body must not scroll at all with More tips closed (estimate: about 630 of the 812px available at 390×844, CompareExample included). **Decision: CompareExample stays in step 1.** If the E2E shows the body scrolling, move it to the top of More tips. Don't shrink type.
- Three steps, with numbers from `rules`:
  1. "Your trail camera caught one of the **{rules.suspects} animals** on the board. Which one? The top row of the grid, **On camera**, shows what the camera found out. Try it:" followed by `<CompareExample/>`.
  2. "Swap gems to make a line of 3. Each picture gem fills its **question** in the On camera row. Fill it to get the camera's answer: **yes** or **no**."
  3. "Match next to an animal on the board to see its own answer." Then, by `autoRuleOut` (on by default, `autoRuleOut.ts`):
     - on: "If it doesn't match the camera's, it's not the one, and it's ruled out for you. Think one isn't it? **Drag its photo** right to rule it out yourself."
     - off: "If it doesn't match the camera's, it's not the one: **drag its photo** in the grid to the right to rule it out."
- **More tips (decision): native `<details>`/`<summary>`**, drawn like the theme's Collapsible in `JournalSheet.tsx:90`, with the summary "More tips". It is closed by default with no state, and keyboard and screen-reader support come with the element.
- More tips holds a `<ul>` of six items. They reuse today's sentences from steps 3-8, minus what moved into steps 2-3, so no rule is lost:
  - scouting and the pencil;
  - highlights and the field guide;
  - Auto rule-out, wandering, release and the line gem, plus "Rule out the one caught on camera and it escapes!";
  - naming it, the pencil score, `PENCIL_POINTS.sharpAt`/`sharpPencils`, and Sharp eye;
  - witness gems (with `rules.suspects`);
  - `rules.moves`, `trailRounds` and `hearts`.
- **The key stays `…how-to:v5` (decision).** The rules are unchanged, so returning players needn't see it again.

**2. Staged hints and the status line (`AnimalGame.tsx`, new pure `src/components/animalBoard/roundHint.ts`)**
- **Queries in `roundHint.ts`:**
  - `hintStage(orders, answered)` returns `'match' | 'scout' | 'compare'`:
    - `compare` if some answered order has any `seen[i]`;
    - else `scout` if any order is answered;
    - else `match`.

    `answered` comes from the existing `answerShown`. The stage reads only what the screen shows and only moves forward within a round. A player who scouts before the first answer lands goes straight from `match` to `compare`.
  - `witnessOnBoard(board, roundNo, startWitness)`:
    - a board settled or restored this round (`board.roundNo === roundNo`): any **unpinned** cell holds `WITNESS_GEM`;
    - otherwise the fresh board's setup contract, `startWitness > 0` (`newBoard` puts `atLeast` witness gems on free cells; e2e `:910` checks it).

    `useAnimalSession` returns its existing `board` state (read-only) for this.
- **`HINT_TEXT` is the one source for the teaching words** (decision). Measured in the ticker's text box (312px wide at 360, 272px at 320), each text is two lines at 360 and wider. None names or counts an animal, and none has digits.
  - match: "📷 Which animal did the camera see? Match gems to fill the On camera row."
  - scout: "🔍 Now match that question's gems next to an animal's photo to see its answer." It names the gems because pebbles and other questions' gems next to a photo don't move the stage on.
  - compare, Auto rule-out off: "👀 Compare each column with On camera. No match? Drag its photo right to rule it out."
  - compare, Auto rule-out on: "👀 Compare each column with On camera. Animals that don't match are ruled out for you." This one is three lines at 320 and scrolls there.
  - witness: "See the glowing purple gem? Match next to it for a note about the camera's animal." It follows the `Gem` icon in `text-notes`. It is three lines at 320 and scrolls.
- **`StatusTicker` rewrite.**
  - **Props:** `now`, `nowKey`, `nowKind`, `facts` and `keys`, as today, plus:
    - `rest: { key: string; node: ReactNode }`: the line shown when idle, rendered live;
    - `onRestRead?: (key) => void`;
    - `held: boolean`;
    - `boxRef`: a ref to the button, for the drawers.

    `idle` goes.
  - **State:** `at` is `{ kind: 'rest' } | { kind: 'event'; key; node; fresh } | { kind: 'fact'; key; fresh }`. It starts at rest. `lineKey` (`rest:<rest.key>`, `event:<key>`, `fact:<key>` or `keys`) does three jobs: it keys the text span (fade), it is the span's `data-line`, and it drives the two-line overflow measure. The button also carries `data-now={nowKey}`; both attributes are for the E2E. **A rest line whose key changes therefore re-mounts, re-measures and gets its own dwell** (Fable 2).
  - **Refs:**
    - `shown`, the event keys already shown, seeded with the `nowKey` at mount;
    - `pending`, one event held for later (latest wins);
    - `seen` and `last` for facts, as today.
  - **A new `nowKey`:**
    - It's already in `shown`: an event was withdrawn (only the caption is). Drop `pending`. If the line is showing an event, move on. Nothing old shows again (Fable 1, finding 1).
    - It's `urgent`: unpause and show it at once (as today), and drop `pending`.
    - Paused, or a fresh fact is being read: `pending` = this event (a fact simply stays unseen and queues). Today the event is dropped and only comes back through `between`.
    - An `event`: show it, fresh. A `fact`: `next()`.
  - **`next()` order:**
    1. the oldest unseen fact;
    2. `pending`, if its key is still `nowKey`;
    3. no facts: rest (returns `current` when already at rest, so no new state and no timer churn);
    4. otherwise round-robin through the facts, with rest after the last one.
  - **The dwell timer runs only when `!paused && !keys && !held`.** Its length is `dwellMs` (rest is never "fresh") or the scroll time. When it fires at rest it calls `onRestRead(rest.key)`, with the key captured when the timer was armed, then `finish()`. The effect re-arms when `rest.key` changes, so **a read is reported only after that key had a full, visible, unpaused dwell**. A tap to resume moves on without reporting.
  - `held` (Gemini 2) is set when the ticker is hidden (`!useMedia('(min-height: 560px), (min-width: 48rem)')`) or covered (`helpOpen || journalOpen || sheet !== null || round?.status === 'out-of-moves' || reviewing`). `useWide` becomes `useMedia(query)` (DRY), used for both queries. While held, lines still change (the newest shows when it uncovers), but nothing counts as read, and unholding restarts the full dwell, as `keys` does today.
  - Unchanged: urgent events, pause, `keys`, "Clue n of m", the facts' purple style, and the per-round and review re-keying.
- **The caption is an event only** (Fable 1, Astra 1).
  - PR #100's yellow-box caption keeps `say(…, false)`: it cuts in at once, or right after a fresh fact, and gets its dwell. That is its priority.
  - It is wrapped in `<span data-caption>`.
  - When the box hides (`why: null`, `:360`) it is withdrawn as above: the line goes to rest or the facts, never back to the last log entry.
  - It is not part of `rest`. So after a move the line shows the move's events, then rest, then the caption at 8 s idle, then rest for as long as the player waits. The stage hints are no longer starved.
- **`rest` (composed in `AnimalGame`, first match wins):**
  - no session: key `loading`, "Loading animals…";
  - round not playing: key `end`, `status` (the end message, as today);
  - witness intro shown (item 7): key `witness`, `<span data-witness-intro>`;
  - otherwise: key `stage-<stage>` (plus `-auto` for compare with Auto rule-out on), `<span data-hint-stage={stage}>{text}</span>`.
- **Screen readers (Astra 3).** A new sr-only `aria-live="polite"` `<p data-teach-live>` holds the plain `HINT_TEXT` string of the current teaching rest (a stage or the witness intro), and '' otherwise. It changes only when that text changes, so each transition is announced once. It doesn't depend on the ticker's visibility, because it is not visual.
  - The existing live region keeps reading `status`, the events, unchanged.
  - `status`'s fallback for a playing round with no visible log becomes `''` (the teaching region says the match hint, so it isn't read twice).
  - Nothing visual is added where the ticker is hidden: `rest` lives only inside the hidden button.

**3. Column labels and progress pill**
- `COLUMN_LABEL` (`questionMatch.ts:122`) is exported and rewritten. The meaning is the same, every label ends in "?", and the soft hyphens stay. **Every label below was measured in the page at 390×844 (12px), 375×548 and 320×720 (10px), and lg (14px in a 64px column); all fit two lines.**

  | Group | New labels |
  |---|---|
  | Size | `<100 g?`, `0.1–2 kg?`, `>2–30 kg?`, `>30–300 kg?`, `>300 kg?` |
  | Covering | Has fur?, Has spines?, Has scales?, Bony armor?, Has a shell?, Bare skin?, Has feathers? |
  | Diet (clue-audit wording kept) | Only plants?, Only meat?, Mostly bugs?, Plants & animals? |
  | Activity | Mainly by day?, Mainly at night?, **Dawn & dusk?**, Day & night? |
  | Social, trees | Lives alone?, Lives in pairs?, Lives in groups?, Lives in trees? |
  | Birth, young | Lays eggs?, **Gives birth?**, 1–2 young?, 3–10 young?, Over 10 young? |
  | Lifespan | Under 5 years?, 5–20 years?, Over 20 years? |
  | Systems | On land?, In fresh water?, In the sea? |
  | Habitats | In forests?, In savanna?, **Shrub­land?**, In grass­land?, In wetlands?, Rocky places?, In caves?, In desert?, Coasts & sea? |
  | Regions | Today's 22 labels plus "?", except **Carib­bean?** and **Aus­tralia/NZ?** |

  - **Measured misfits replaced (decision, by the brief's rule "keep the meaning, shorten the words"):**
    - "Mainly dawn/dusk?" (59px) becomes "Dawn & dusk?", parallel to "Day & night?";
    - "Has live young?" (3 lines) becomes "Gives birth?", the kid's pair to "Lays eggs?";
    - "In shrub­land?" (3 lines) becomes "Shrub­land?", the brief's own example;
    - "Caribbean?" (55px, no break) becomes "Carib­bean?";
    - "Austra­lia & NZ?" (3 lines, as today's label) becomes "Aus­tralia/NZ?".
  - **Decision: "In the sea?"** rather than the brief's "Lives in sea?": it is natural English with the same meaning, and both fit. The system labels are now parallel: On land?, In fresh water?, In the sea?
  - Tightest fits: South­ern Africa? (54.0 of 54 at 10px), Plants & animals? (53.8 at 12px), In grass­land? (53.7), and Dawn & dusk? (63.7 of 64 at lg).
- `columnLabel(tag)` returns `COLUMN_LABEL[tag]` and throws on a missing tag (fail fast, like `categoryOf`). Fix the `SHORT_TEXT` comment.
- **Progress pill** (`EvidenceGrid.tsx:313-318`, unanswered and not in review). Inside the td:
  - an outer `<span data-progress role="img" aria-label="{have} of {size} gems">`, `rounded-full h-6 bg-neutral-2`, with a 1px `control-edge` inset edge;
  - a `motion.span` fill with width `have/size` and background `color-mix(in srgb, ${GEM_COLOR[order.gem]} var(--progress-mix), var(--neutral-2))`;
  - the visible `font-data` `{have}/{size}` text with `ev-flash`, unchanged, so `__gridFlying` holds.

  The old 4px bar goes, and review keeps its "?".
  - **`--progress-mix` per mode** (Gemini SC1) is set in `globals.css`: 100% in light, 40% in dark.
    - Text contrast: neutral-10 on the fill is at least 8.1:1 in light (blue) and 5.4:1 in dark (yellow).
    - Fill against the pill: 1.34–2.5:1 in light and 2.1–3.0:1 in dark. The visible number carries the count, so color is not the only cue.
    - **Theme gap noted:** the theme has no gem tints, so the game's own `GEM_COLOR` is reused (as `ev-flash` does), plus one mix amount. No new color.

**4. Wide grid (`globals.css`, `EvidenceGrid.tsx`)**
- At `lg` only (64rem, where the grid is always in the 460px sidebar), with the existing `lg:` variant. `globals.css` adds `@media (min-width: 64rem) { :root { --ev-row: 52px } }`, so `--ev-photo` is 48. In EvidenceGrid:
  - columns `lg:w-[64px]`;
  - header labels `lg:text-s lg:min-h-[calc(2*var(--line-s))]`;
  - names (`data-name`), the camera row's counts ("One of 5 ↓", notes) and the revealed mystery's name (`:261`, no `data-name`, so the E2E's name counts don't change) get `lg:text-s`;
  - "On camera", already `text-s`, gets `lg:text-m` (Gemini SC4).
- **lg wins over `short`** (Fable SC3: a 1366×768 laptop's ~650px viewport is both). The header's `short:` text, min-height, gap and padding classes become `short:max-lg:`, so both rules never match at once. That leaves about 170px for the witness notes at 650px tall, which is enough to read and scrollable as today.
- The name column is about 162px. After the 48px photo and gap, about 106px is left for text at 14px. All 114 pool names fit two lines there (Fable, measured), and all 66 labels fit at 14px in 64px columns (table above).
- **`md` is excluded:** in the 400px column the name text gets about 80px, so names wrap to three lines. `md` also covers landscape phones, which can't afford 52px rows.
- The board column and all phones are unchanged.

**5. Globe (`src/components/globe/`)**
- `PlaceList.tsx:17`: the h2 becomes "Pick a continent" (`text-m font-medium text-neutral-10`, not the uppercase label). It is about 8px taller, which fits the roughly 16px spare at 360×640.
- Each row gets `<span data-emoji aria-hidden="true">` after the name. Accessible names and `textContent.includes(name)` still work.
- New pure `placeEmoji.ts` maps each continent key to `[scientificName, emoji]` pairs, filtered to the place's `speciesIds` via `PlaceAnimal.scientificName`. A pool change drops an emoji and never shows a wrong one. A continent without an entry (Europe, when it opens) shows none. **Decision (dev copy, 2026-12-11):**

  | Continent | Emoji | Species |
  |---|---|---|
  | Africa | 🦓🐘🦏 | *Equus grevyi*, *Loxodonta africana*, *Diceros bicornis* |
  | Asia | 🐼🐅🦧 | *Ailuropoda melanoleuca*, *Panthera tigris*, *Pongo abelii* |
  | North America | 🦃🐸🐢 | *Meleagris ocellata*, *Agalychnis callidryas*, *Emydoidea blandingii* |
  | South America | 🦜🦥🦦 | *Anodorhynchus hyacinthinus*, *Bradypus variegatus*, *Pteronura brasiliensis* |
  | Oceania | 🦘🦜🐢 | *Dendrolagus goodfellowi*, *Probosciger aterrimus*, *Carettochelys insculpta* |

- **Bigger globe, never smaller** (Fable 4, Gemini SC5):
  - The globe `section` gets `bg-color-4-transparent`. The MapLibre canvas is transparent off the disc.
  - The phone row stays `42dvh`, so the list still fits at 360×640.
  - The initial zoom is `fitZoom(width, height, lat)`, a pure function in `Globe.tsx`:
    - it returns 1.1 when either side is ≤ 0 (a 0×0 mount);
    - otherwise f = 1.5·h (fov 36.87°), r = 0.45·min(w, h), R = (r² + r·√(r²+f²))/f, fit = log2(R·2π·cos(lat)/512);
    - the result is clamped to `[1.1, 4]`.
  - The floor 1.1 is today's zoom: it keeps today's ~261px disc where the 42dvh box is short (360×640: the 90% fit would be 242px). The ceiling stays under `SPIN_MAX_ZOOM` 5.
  - Results: about 1.36 at 390×844 and about 2.5 at 1280×800 (a 720px disc, up from 312).
  - It is computed once at `new Map`. The spin is unchanged: `spinRate` scales by 2^(1−zoom).
- **"Surprise me"** replaces "Anywhere": `btn btn-ghost px-m`, keeping the Shuffle icon. Its aria-label becomes "Surprise me: animals from everywhere" (fixes finding 5).

**6. Top bar (`AnimalGame.tsx` `corner` → a `TopBar` component in the same file)**
- **One-line rule (decision, kept).** Measured in the grid's fonts:
  - "Animal 1 of 5 · South America" is 147px at 12px and 123px at 10px.
  - The corner is W − 242px (118 at 360).
  - A full-width row would cost the board about 20px at 360×640 and 375×667, which the board-size rule forbids.

  So each phrase gets **its own unbroken line** in the corner, and the check is "no phrase wraps or truncates at 360".
- **Layout** (Gemini 1: size by width, keep within the height budget). The corner keeps its `@container`, and its content is `flex flex-wrap items-start gap-xxs pb-xxs short:pb-zero`:
  - **Left group:** `flex flex-col`, or `@max-[5.5rem]:flex-row items-center`.
    - The menu is `btn btn-ghost btn-icon`, 44px. It becomes `p-xs` (36px) with `@max-[9rem]:p-xs short:p-xs`, so it stays 44px at 390+ and on desktop unless short.
    - The hearts sit under it (`role="img"`, as today).
  - **Text column:** `whitespace-nowrap text-xs short:text-xxs @max-[7.25rem]:text-xxs`, with three lines:
    1. `data-trail`: "Animal {inTrail} of {trailRounds}", with "Animal " `narrow:sr-only`;
    2. `data-place`: `placeName`, `truncate narrow:sr-only`, left out when null;
    3. `data-moves`: the number in `font-data font-heavy text-m short:text-s @max-[7.25rem]:text-s`, then "moves left" or "move left" in the body font, with " left" `narrow:sr-only`.
  - **Text size is the smaller of the width rule and the height rule.** Both rules set the same step, so class order can't conflict.

  | Viewport | Corner | Menu | Text (room / longest line) | Corner / th |
  |---|---|---|---|---|
  | 390×844 | 148 | 44 | 12px (100 / 74.5) | 60 / 64 |
  | 360×800 | 118 | 36 | 12px (78 / 74.5) | 60 / 64 |
  | 352×800 | 110 | 36 | 10px (70 / 63) | 52 / 64 |
  | 360×640, 360×740, 375×667, 352×720 (short) | 110–133 | 36 | 10px | 48 / 52 |
  | 340–351×720 (narrow) | 98–109 | 36 | "1 of 5", "30 moves" (58–69 / 48) | 48 / 52 |
  | 320×720 | 78 | 36, hearts beside it | text wraps under the row | 74 (today ~80) |
  | md / lg | 142 / 162 | 36 / 44 | 12px | 60 / 60 (lg th 72) |

  At 320×720, a `thead` of 74 leaves the board 312px and 42px gems (floor 40). Every other row is within its `th`, so the board and the gem floors don't move.

**7. Phone order, drawers and the witness intro**
- In `main`, the DOM order becomes grid div → `StatusTicker` → board `section`. On phones the flex column puts the same 56px above the board, which stays 390 tall (its top moves to 436). On `md`/`lg`, the grid areas place it as today.
- **Drawers keep their height** (Fable MISSED 1, Astra SC2). The board-box measure (`:223-235`) takes its `top` from the ticker (`boxRef`) when the ticker is visible (`getClientRects().length > 0`) and ends at or above the board's top, as on phones. Otherwise it uses the board's top, as on desktop and below `roomy`.
  - The field guide and the round-end card stay 464px tall at 390×844 and 355px at 360×640: today's board tops (380 and 285, measured) become the ticker's tops.
  - They cover the status line, as they do today, and the ticker is `held` while they're open.
- **Witness intro (decision)** (Astra 2, Gemini 2, Gemini SC3). The state `intro` is `'wait' | 'due' | 'done'`, per page load, with no storage:
  - `onRestRead(key)`: a `stage-*` key moves `wait` to `due`, so the match hint is always read once first. `witness` sets `done`.
  - A `note` entry in the existing `heard` log loop (`:320`) also sets `done`: once a note has landed, the intro is moot.
  - The intro is the rest while `intro === 'due' && playing && round.notes.length === 0 && witnessOnBoard(board, roundNo, rules.startWitness)`. All of these are rechecked at every render, so it never claims a gem that isn't there, and a resumed round with notes doesn't get it.
  - Events and facts always come first. A fast next move can't lose it, because only a full visible dwell counts, and it is never read behind an overlay or while hidden.

### Rejected alternatives
- Witness intro via `say()` on settled: the same move's question-start event (also from `say`) arrives about 600ms apart, and one cuts the other off.
- Witness intro at round start: it would push the match hint aside before the kid has read it. It now waits for the match hint's first full read.
- Witness detection from settled grids only (the first design): it missed the starting board and counted gems under cards.
- The caption as part of `rest` until its box hides: it starved the stage hints and the intro (Fable 1).
- Full-width top bar row, or one line spanning the header (Astra SC1): it shrinks the phone board by about 20px at 360×640. The corner can't hold the 123–147px line.
- Re-cutting Open Runde for the new words: not needed, since only numbers use it.
- Emoji from `speciesBadge`: group-level picks repeat (🐦 for every bird, 🐸 for every frog), and it has no 🦜, 🦃 or 🦦.
- Taller phone globe row: it pushes the continent list off-screen at 360×640.
- Re-fitting the globe on resize or rotation (Astra SC3): setting the zoom fights the spin's camera writes. MapLibre keeps the zoom on resize today too, and the player can pinch.
- A `spacious` variant with a height condition: `lg:` is enough (KISS).
- Making the td itself the pill: `rounded-full` on a td across 34-52px rows is fragile, and the td's YES/NO states would need reworking.
- Bumping the how-to key to v6: the rules are unchanged.
- Leaving the ticker as it is and only changing `idle`: the compare hint would almost never show, because a scouted event always becomes `between`.
- Gemini SC2 as a separate change: the `next()` rule "already at rest, return `current`" already stops the timer with no facts.

### Risks
- **The ticker rewrite** could regress fact turns, "Clue n of m" or `reviewHidesFacts` (`e2e.mjs:411`). The new hint block checks each failure case (below), and `pending` keeps "an event after the fact".
- **Corner height:** if it ever exceeds the `th`, the board shrinks. The corner check at eight viewports, the board-height check and the gem floors guard this.
- **Label fit across engines:** the tightest labels are within 0.3px of the column in Chrome, and Safari may differ by a hair. The fallback, per the decision rules, is a shorter word with the same meaning.
- **The 'scout' stage only shows if no answered column was scouted first.** The E2E steers for it; natural play may skip it.
- **Globe zoom:** the spin checks (`e2e.mjs:479-660`) use speed ratios, which cancel out. A pinch of +2 from about 1.36 stays under `SPIN_MAX_ZOOM`. The release point `[40, globeTop − 20]` (`:677`) is still over the header.
- **Headless emoji:** the VPS Chrome may draw them as boxes, so checks count `[data-emoji]` characters, not pixels.
- **Nothing dropped** under "board size beats everything". The only deviation is item 6's stacked lines, explained above.

### New E2E checks (write first, see them fail)

| Where in `scripts/e2e.mjs` | Check | Selectors |
|---|---|---|
| §1 after the list loads (`:473`) | The h2 reads "Pick a continent". A link whose name starts with "Surprise me", `href` ending `/explore/`, is inside the viewport at 360×640. Every row of a continent that has a `placeEmoji` entry has ≥ 2 emoji. `__globe.getZoom()` is ≥ 1.1 at 360×640 and > 1.2 at 390×844 and 1280×800. | `h2`, `a[href$="/explore/"]`, `ul button [data-emoji]`, `window.__globe` |
| End of §1 (after `:745`) | From `/`: click the continent row, then Play. The board is ready, the URL has `place=`, and `[data-place]` equals the place's name. | PlaceCard Play button, `[data-place]` |
| §2 after the menu checks (`:806`) | Open the menu's How to play at 390×844, then 1280×800 (`mobile: false`). Check: 3 `li`; the "Let's play" rect is inside the viewport; `[data-how-body]` scrollHeight ≤ clientHeight; `details[data-more-tips]` is not `open`; step 3 has "Drag its photo", plus "ruled out for you" with Auto rule-out on; its text holds scout, pencil, highlight, field guide, Auto rule-out, wander, line gem, It's this one, Sharp eye, witness, `${moves} moves`, `${trailRounds} rounds`, `${hearts} hearts`. | `ol[data-how-steps] > li`, `[data-how-body]`, `details[data-more-tips]` |
| Layout block (`:811-866`) | At 390×844 the ticker's bottom is at or above the board's top, and the board is 390 tall. At 360×640 the board is 299. Open a field guide at 390×844 and at 360×640: its top equals the ticker's top, and its height is 464 / 355 (±1). | `button[aria-label="Pause the clue line"]`, `section[aria-label="Game board"]`, the guide's dialog |
| Layout block | Top bar at 390×844, 360×800, 360×640, 352×720 and 352×800: `[data-trail]` = `Animal 1 of 5`, `[data-place]` = the place's name, and `[data-moves]` matches `/^\d+ moves? left$/`. Each of those is one line high with scrollWidth ≤ clientWidth, and the corner's height ≤ `thead th`'s height. At 340×720 and 351×720, the same with "1 of 5" and "N moves" visible. At 320×720 those two are visible and the corner is ≤ 80px. The existing gem floors stay. | `[data-trail]`, `[data-place]`, `[data-moves]` |
| Layout block | At 1280×800 (not mobile): every `[data-handle]` is ≥ 44px wide; the first row's `[data-name]`, set to each pool name in turn (as `headerMisfits` does), stays within 2 lines; `headerMisfits(null)` is empty. | `[data-handle]`, `[data-name]` |
| Layout block | Each unanswered camera cell's `[data-progress]` `aria-label` = `${n} of 20 gems`, matching its visible `n/20`. | `[data-progress]` |
| Header checks (`:919-930`) | Replace `CHANGED_LABELS` with every value of `COLUMN_LABEL`, read by bundling `src/clueGame/questionMatch.ts` with esbuild (as `run-tests.mjs` does, `write: false`). All fit at `HEADER_VIEWPORTS` and at 1280×800, and all end in "?". Every `FIXED_QUESTION_TAGS` and region tag has a label. Rendered headers end in "?". | as today |
| Round loop's idle-hint check (`:1833`) | When the board's hint shows, the ticker shows `[data-caption]` within 1.5 s. Within 600 ms of the tap that hides it, no `[data-caption]` shows and the line isn't an `event:` line shown before (`data-line`). | `[data-caption]`, `[data-line]` |
| **New hint block** before the round loop (about `:866`) | Steps below. Throughout, poll the ticker every 200 ms and record `data-line` and `data-now`, with the board's `state().hint`. | `[data-line]`, `[data-hint-stage]`, `[data-witness-intro]`, `[data-teach-live]` |
| Round loop (`:1929`) | When `movesLeft === 1`, `[data-moves]` reads "1 move left". | `[data-moves]` |

**The hint block** (about 100 s), on a fresh profile (how-to unseen, Auto rule-out on, the default):
1. **Held while covered.** Load at 390×844. The how-to opens; keep it open 8 s. Then "Let's play".
2. **Held while hidden.** Switch to 375×548 for 7 s: no `[data-hint-stage]` is visible.
3. **Match, then the witness intro.** Switch to 390×844:
   - `[data-hint-stage="match"]` shows and `[data-witness-intro]` doesn't yet;
   - `[data-teach-live]` holds the match text;
   - within 20 s (the match read, plus the caption's turn) `[data-witness-intro]` shows, then the line returns to a stage hint, and the intro never shows again on this page. Had steps 1-2 counted anything as read, the intro would already be done and this wait would fail.
4. **Scout.** Steer moves (`validMoves`, `nearColorsBy`) that fill one order X without matching X next to a card, until X's answer stamps. With no more moves, `scout` shows within 20 s.
5. **Compare.** Scout X next to a card; the auto-on `compare` text shows within 20 s. The stages seen never go back and cover all three, and no hint text or `[data-teach-live]` text contains a suspect name or a digit.
6. **Pause.** Tap the ticker. For 9 s (the idle caption arrives meanwhile), `data-line` doesn't change. Tap again: the line moves on, and no `[data-caption]` shows.
7. **Auto off.** Turn Auto rule-out off in the menu, which is the setting the round loop expects; the compare text changes to "Drag its photo right". Then `loadBoard()` again, so round 1 starts fresh (Fable MISSED 4).
8. **Timeline invariants** over the recorded polls (Fable MISSED 3):
   - (a) every `fact:` line's first showing lasts ≥ 5.5 s, since no urgent event happens here;
   - (b) an event that came in during a fresh fact (`data-now` on the ticker) and was still current when the fact ended is the next line shown;
   - (c) no `event:` key shows twice;
   - (d) no `[data-caption]` line shows more than 300 ms after `state().hint` went null;
   - (e) `rest:` shows within 16 s of each idle stretch's start.

Docs: update `docs/CLUE_MATCH.md:7` (Anywhere → Surprise me, the heading, the emoji) and `:8` (how-to steps and More tips, staged hints, the top bar, the phone status position, the witness intro).

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

Checked against the code at `54ae4aee`. Findings 1–10 match the code. Also confirmed: the `font-data` unicode-range list, all 66 asked tags have a `COLUMN_LABEL` (the fallback is dead), the `fitZoom` math (about 1.36 at 390×844), the three hint texts and the caption fit two lines at 360 and 390, the 15 emoji species are in their continents' pools on the dev copy, and the corner's 78px at 360 holds "South America" (73px at 12px).

MUST-FIX:

1. **The board's idle caption starves the stage hints and the witness intro.**
   - `HINT_MS` is 8 s (`BoardController.ts:58`). It restarts at every move's end (`:330`) and on any tap or key on the page (`ClueBoardScene.ts:60,136`). A new event or fact holds the line at least 6 s (`dwellMs`, `AnimalGame.tsx:89-92`).
   - So after a move the rest line gets about 2 s at most, and none after a long question. Then the caption cuts in as an event, and the design also makes it the `rest` until the box hides.
   - When the player touches anything, the cleared caption makes `now` the last log entry again, shown as new for 6 s (`:360`, `:142-150`), and the 8 s restarts.
   - Result: `scout` and `compare` show for 2 s or less per idle stretch. The witness intro needs 6.3 s by `dwellMs`, never finishes, so `onRestRead` never fires; it stays `due` and outranks the stage hint for the whole page load. The E2E's wait for `scout` and `compare` can't pass on an idle page.
   - Fix: the caption stays an event only (it cuts in at once and gets its dwell; that is its priority). `rest` is the intro, else the stage hint. A cleared caption sends the line to rest and doesn't show the last log entry again. Then recompute the E2E waits.

2. **The rest line has no identity in the ticker.** `rest` renders live under one `at` state, and going from an event to rest keeps `at.key` null and `nowKey` the same. The dwell timer (`:156-161`), the two-line overflow measure (`:153`, deps `at.key, nowKey, keys`) and the fade key (`:180`) therefore don't see it.
   - At 320px wide (272px of text) the `compare` hint and the witness intro take three lines (measured). The third is clipped and never scrolls.
   - A rest that changes mid-dwell (match → intro at the first settle) can count as read when the old timer fires, a moment after it appeared.
   - Add a `restKey`: it re-keys the span, re-measures, restarts the dwell, and `onRestRead` fires only after that key had a full dwell.
   - Drop `pending` when `nowKey` moves on. Otherwise a held "Stuck? … yellow box" caption shows after its box has gone, the bug `32e55176` fixed.

3. **Five proposed labels don't fit; the plan's widths are about 10% low.** Measured in headless Chrome with the repo's Nunito 400 at 12px and −0.04em in a copy of the header markup. Calibration: "Feathers" measures 42.7px and is 42.5px in `before/board-390x844-light.png`.
   - "dawn/dusk?" is 58.8px (plan: 52.5). Today's "dawn/dusk" is 54.1px, the real limit. At `lg` (14px, 64px column) it is 68.5px.
   - "Caribbean?" is 55.3px.
   - "Has live young?", "In shrub­land?" and "Austra­lia & NZ?" take three lines in the 54px column.
   - The existing header check and the new all-labels check would fail. These fit at both sizes in the same copy: "Dawn & dusk?", "Carib­bean?", "Live young?", "Shrub­land?" (the brief's own example), "Aus­tralia, NZ?".
   - Measure every label again with the real font before fixing the table. Today's "Austra­lia & NZ" also took three lines in my copy, so the all-labels check may fail first for an old reason.

4. **The "larger" globe gets smaller on short phones.** Today's disc is about 261px at zoom 1.1 whatever the box. The globe row is `42dvh`, so at 360×640 the box is 269px and the disc already fills 97% of it (`before/globe-360x640-light.png`). `fitZoom` at 90% gives 242px there, and 252px against 263px at 375×667. It only grows the globe above about 700px of viewport height. Use `Math.max(1.1, fitZoom(…))`, or fit to about 97%, and add the zoom or disc size to the 360×640 check.

MISSED:

1. **Both drawers lose 56px on phones.** They hang from the board's top (`boardBox.top`, `AnimalGame.tsx:223-235`; `SuspectSheet` `top`, `RoundEndSheet` `box`), which item 7 lowers by 56px. The field guide and the round-end card go from 464 to 408px at 390×844, and from 355 to 299px at 360×640. Either anchor them to the status line's top on phones (today's height; they cover the line as they do now), or accept it and check the guide's paging and the card at 360×640.
2. **Auto rule-out is on by default** (`autoRuleOut.ts`). With it on, every shown mismatch is already ruled out after the move. `compare`'s "No match? Drag that photo right" and how-to step 3 then tell a new player to do what the game just did, and the explanation moves into the closed More tips. Give `compare` a second text for Auto on, for example "…Animals that don't match are ruled out for you."
3. **The ticker has almost no E2E coverage.** "The existing checks cover these" is wrong: the only check is that review shows no "Clue n of m" (`e2e.mjs:411-419`). List the rewrite's failure cases (a fact's turn, an event during a new fact, pause, the caption clearing) and check them in the new hint block.
4. **The hint block plays moves on round 1.** Call `loadBoard()` again after it (`?seed=` never resumes, `useAnimalSession.ts:49`). Otherwise round 1's "starts with the rules' moves" checks and the baseline's outcomes change.

SHOULD-CONSIDER:

1. Name the pill `data-progress`. `data-pill` is already the name buttons' attribute (`EvidenceGrid.tsx:371`, `e2e.mjs:179`, the playtest skill).
2. The `scout` text should say which gems. Pebbles and other questions' gems next to a photo don't move the stage on: "…match that question's gems next to an animal's photo…".
3. `lg` and `short` both match on a 1366×768 laptop (about 650px of viewport). Say which header size wins there, and check the witness notes' room (about 170px under 52px rows).
4. For the wide-grid check, use the pool's longest names, not seed 7's five. All 114 fit two lines at 106px, but "Southern Yellow-billed Hornbill" clamps at 100px.
5. A continent with no `placeEmoji` entry (Europe, when it opens) would fail "every row has ≥ 2 emoji". Check only rows that have an entry, or say the failure is intended.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. The yellow-box caption can starve the teaching hints. It appears after eight idle seconds and can remain until input, while an event already occupies at least six seconds. Give the caption one priority turn, discard it when the box clears, and give each hint its own reading timer. Count the witness intro as read only after a full visible turn.
2. Witness detection misses the starting board and counts gems hidden beneath animal cards. A player can collect the first witness before the first `clue-board-settled` event. Use the existing setup contract for fresh boards and the unpinned cells of restored or settled boards. Recheck presence before displaying “See the glowing purple gem?”
3. The staged hints and witness intro sit inside `aria-hidden` content. The separate live region reads the latest event, so screen-reader players miss the new guidance. Expose each teaching transition once while preserving event announcements.
4. The compare hint tells first-time players to drag a mismatch that Auto rule-out, enabled by default, has already marked. Use the active setting to choose the instruction in both the how-to and the ticker.

SHOULD-CONSIDER:

1. Preserve the 360px one-line top-bar requirement in acceptance checks. The proposed check passes three stacked lines. Try sharing the existing header width before accepting that deviation.
2. Check field-guide and round-end drawer usability at 360×640. Both anchor to the board top, so moving the ticker takes 56px from each drawer.
3. Check globe size at 360×640 and after rotation. The proposed 90% fit shrinks the globe at that baseline, and a fit calculated only at mount cannot adapt to rotation.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Top bar mixes horizontal sizing with vertical `short` and miscomputes `narrow` wrapped height, breaking tall narrow phones (`352–360×800`) and E2E gem floors (`320/340/351×720`).**
   - Evidence: [plans/2026-12-11-cc-ux-polish.md:249-257,297](file:///srv/critter-ai/worktrees/cc-ux-polish/plans/2026-12-11-cc-ux-polish.md#L249-L257), [globals.css:85,91,97-102,445-446](file:///srv/critter-ai/worktrees/cc-ux-polish/src/styles/globals.css#L85-L102), [EvidenceGrid.tsx:223,227](file:///srv/critter-ai/worktrees/cc-ux-polish/src/components/animalBoard/EvidenceGrid.tsx#L223-L227), [AnimalGame.tsx:460-477,484](file:///srv/critter-ai/worktrees/cc-ux-polish/src/components/animalBoard/AnimalGame.tsx#L460-L477), [squareLayout.ts:12,19](file:///srv/critter-ai/worktrees/cc-ux-polish/src/game/squareLayout.ts#L12-L19), [scripts/e2e.mjs:842](file:///srv/critter-ai/worktrees/cc-ux-polish/scripts/e2e.mjs#L842).
   - Dropping `@container` and gating compact top-bar text (`short:text-xxs`, `short:text-s`) on `short` (`max-height: 740px`) couples horizontal fit to viewport height. E2E only checks `352×720` and `360×640` (both `short`), masking tall narrow phones like `360×800` / `352×800`, where the corner right column is 78px / 70px (`W - 242 - 36 - 4`) while non-`short` `"30 moves left"` (~82px) and `"Animal 1 of 5"` / `"South America"` (~71–73px) overflow under `table-fixed` + `whitespace-nowrap`.
   - Moving hearts under the menu button makes the left column 48px tall (`36 + 12`), so wrapping the right column below it yields `48 + 4 + 14 + 20 = 86px` (plan claims ~74px, omitting the 12px hearts). Under `globals.css:98,102` and `squareLayout.ts:12,19`, wrapping across `narrow` (`≤ 351px`) violates `[351, 720, 47]` (requires `thead ≤ 72px`) and `[340, 720, 46]` (`≤ 68px`), and `86px` at `320×720` consumes the 6px margin above the `40px` floor. Unconditional `p-xs` also shrinks the menu target from cc's 44px (`globals.css:445-446`) to 36px at 390px+ and desktop.
   - Fix: Keep width-based compaction (`@container`) for top-bar type and menu padding instead of `short:`, keep wrapped height ≤ 80px at `320×720` without wrapping at `340–351px`, and add a tall narrow viewport (`360×800`) to the E2E check.

2. **`StatusTicker` ticks and calls `onRestRead` while covered by modals or hidden (`< 560px`), silently consuming the once-per-session witness intro.**
   - Evidence: [plans/2026-12-11-cc-ux-polish.md:261-265](file:///srv/critter-ai/worktrees/cc-ux-polish/plans/2026-12-11-cc-ux-polish.md#L261-L265), [AnimalGame.tsx:156-161,178,261-263,514,526-550](file:///srv/critter-ai/worktrees/cc-ux-polish/src/components/animalBoard/AnimalGame.tsx#L156-L161), [globals.css:88](file:///srv/critter-ai/worktrees/cc-ux-polish/src/styles/globals.css#L88).
   - `StatusTicker` stays mounted unconditionally and its dwell timer only stops on `paused || keys`. It runs behind `AnimalHowToPlay` (auto-opened on first visit), `SuspectSheet`, `GameMenu`, `JournalSheet`, and `OutOfMovesSheet`, and while `display: none` below `roomy` (`< 560px`). Once witness detection covers the starting board, `onRestRead` will mark `witnessIntro = 'done'` while a first-time player is still reading How to play (or starts in landscape before rotating).
   - Fix: Pause `StatusTicker` dwell/read advancement whenever any overlay/dialog is open or the ticker is hidden (`!(roomy || md)`).

SHOULD-CONSIDER:
1. **Per-mode fill mix for the progress pill ([plans/2026-12-11-cc-ux-polish.md:210](file:///srv/critter-ai/worktrees/cc-ux-polish/plans/2026-12-11-cc-ux-polish.md#L210), [constants.ts:9-11](file:///srv/critter-ai/worktrees/cc-ux-polish/src/game/constants.ts#L9-L11)):** A single `40%` `color-mix` protects dark-mode white text (`5.4:1`), but leaves yellow at `1.13:1` (all four clue colors `1.13–1.52:1`) against `--neutral-2` in light mode; a per-mode CSS mix variable in `globals.css` (stronger in light mode, where black text stays `> 10:1`) makes the bar legible in both modes.
2. **Stop `StatusTicker` idle rest timer when `facts` is empty ([AnimalGame.tsx:126-134,156-161](file:///srv/critter-ai/worktrees/cc-ux-polish/src/components/animalBoard/AnimalGame.tsx#L126-L134), [plans/2026-12-11-cc-ux-polish.md:177-179](file:///srv/critter-ai/worktrees/cc-ux-polish/plans/2026-12-11-cc-ux-polish.md#L177-L179)):** Once at rest with `facts.length === 0`, no pending event, and no `onRestRead`, keep `current` (or skip arming the dwell timer) instead of emitting a fresh state object every 4 s.
3. **Suppress witness intro once a witness note exists ([plans/2026-12-11-cc-ux-polish.md:261-265](file:///srv/critter-ai/worktrees/cc-ux-polish/plans/2026-12-11-cc-ux-polish.md#L261-L265)):** Gate `witnessIntro` on `round.notes.length === 0` so a player who already collected a witness gem on move 1 (or resumed a saved game with notes) isn't told how to collect one afterward.
4. **Fix `lg` text step-ups on the Camera row ([EvidenceGrid.tsx:261,266,283](file:///srv/critter-ai/worktrees/cc-ux-polish/src/components/animalBoard/EvidenceGrid.tsx#L261-L283), [plans/2026-12-11-cc-ux-polish.md:221](file:///srv/critter-ai/worktrees/cc-ux-polish/plans/2026-12-11-cc-ux-polish.md#L221)):** `"On camera"` is already `text-s` (making `lg:text-s` a no-op; use `lg:text-m` if stepping up), and the revealed mystery's name (`:261`) lacks `data-name` and stays `text-xs` during round-end replay unless given `lg:text-s`.
5. **Guard `fitZoom` for `0×0` mount and huge viewports ([Globe.tsx:96-111](file:///srv/critter-ai/worktrees/cc-ux-polish/src/components/globe/Globe.tsx#L96-L111), [globeSpin.ts:20](file:///srv/critter-ai/worktrees/cc-ux-polish/src/components/globe/globeSpin.ts#L20), [plans/2026-12-11-cc-ux-polish.md:242](file:///srv/critter-ai/worktrees/cc-ux-polish/plans/2026-12-11-cc-ux-polish.md#L242)):** If the container is `0×0` when async `import('maplibre-gl')` resolves, `f = 1.5·h = 0` yields `NaN` (not fixed by `Math.max(1.1, zoom)`); return `1.1` on non-positive dimensions and cap below `SPIN_MAX_ZOOM` (`5`).

## Revision notes

Revised 2026-12-11 by the architect. Fable 1, Fable 2, Astra 1 and Gemini 2 all concern the same ticker design, so it was reworked once (item 2). The new widths were measured in the real page (`next dev` on the dev copy, headless Chrome, the repo's fonts).

**MUST-FIX**
- **Fable 1, the caption starves the hints:** resolved. The caption is now an event only. When its box hides it is withdrawn (the `shown` keys), and the line goes to rest or the facts, never back to the last log entry. `rest` is the intro or the stage hint. The E2E waits were recomputed (≤ 20 s each).
- **Fable 2, the rest line has no identity:** resolved. `lineKey` (`rest:<key>`) keys the span, the overflow measure and the dwell. `onRestRead` uses the key captured when the timer was armed, so it fires only after that key's full dwell. `pending` is dropped on a withdrawal and shown only if its key is still `nowKey`.
- **Fable 3, five labels don't fit:** resolved. All 66 labels were re-measured in the page at 12px and 10px in 54px columns, and at 14px in 64px columns. The five misfits are replaced: Dawn & dusk?, Gives birth?, Shrub­land?, Carib­bean?, Aus­tralia/NZ?. Today's "Austra­lia & NZ" was already a misfit (finding 7). The all-labels check covers `HEADER_VIEWPORTS` and 1280×800.
- **Fable 4, the globe shrinks on short phones:** resolved. The zoom is clamped to `[1.1, 4]`, so it never falls below today's disc. The E2E checks the zoom at 360×640.
- **Astra 1, the caption starves the hints:** resolved, as Fable 1 and 2. The caption gets one turn and is discarded when its box clears. Each rest key has its own dwell. The intro counts as read only after a full dwell that is visible and not held.
- **Astra 2, witness detection:** resolved. `witnessOnBoard` uses the setup contract (`startWitness`) for a fresh board and the unpinned cells of a settled or restored board. It is rechecked at every render, and a note suppresses the intro.
- **Astra 3, aria-hidden teaching:** resolved. A polite `[data-teach-live]` region announces each teaching text once. The event region is unchanged, apart from an empty fallback so the match hint isn't read twice.
- **Astra 4, compare vs Auto rule-out:** resolved. The compare hint and how-to step 3 each have an Auto-on and an Auto-off text, chosen by the live setting. The E2E checks both.
- **Gemini 1, top-bar sizing:** resolved.
  - Text size and the menu's padding follow the corner's `@container` width. The height-based `short` rule can only shrink them further, to the same step.
  - The menu stays 44px unless the corner is under 9rem or the screen is short.
  - Under 5.5rem, the menu and hearts sit in a row and the text wraps under them: 74px at 320, against today's 80.
  - At 340–351px it doesn't wrap (48px, within the 68/72 limits).
  - The checks add 360×800, 352×800, 340×720, 351×720 and 320×720.
  - Measured with the grid's tracking, "30 moves left" is 74.5px, not ~82. It still doesn't fit the 70px of room at 352, hence 10px text there.
- **Gemini 2, the ticker runs behind overlays and while hidden:** resolved. The new `held` prop (any overlay, or the ticker hidden by media query) stops the dwell, so nothing counts as read unseen.

**MISSED (Fable)**
1. Drawers adopted: on phones they anchor to the ticker's top, so they stay 464 / 355px tall. The E2E checks this at 390×844 and 360×640.
2. Auto rule-out adopted, as Astra 4.
3. Ticker E2E adopted: the failure cases are listed and checked. They are a fact's full turn, an event during a fresh fact, no repeats, pause, the caption clearing, rest returning, and the held states. The hint block checks them with timeline invariants, and the round loop's existing idle-hint check gains the caption checks.
4. Round 1 adopted: the hint block ends by restoring Auto rule-out to 'off' and calling `loadBoard()`.

**SHOULD-CONSIDER**
- Fable 1, `data-progress`: adopted.
- Fable 2, the scout text names the gems: adopted ("that question's gems").
- Fable 3, lg vs short: adopted. The header's `short:` classes become `short:max-lg:`. About 170px is left for the notes at 650px tall.
- Fable 4, the pool's longest names: adopted (each name swapped into a row at 1280×800).
- Fable 5, continents without emoji: adopted. Only rows with a `placeEmoji` entry are checked.
- Astra 1, a one-line top bar: rejected. The line is 123–147px against a 118px corner at 360, and a full-width row costs about 20px of board.
- Astra 2, drawers at 360×640: adopted, via MISSED 1.
- Astra 3, the globe at 360×640: adopted. Rotation: rejected (see Rejected alternatives).
- Gemini 1, a per-mode pill mix: adopted (`--progress-mix` 100% light, 40% dark; text ≥ 8.1:1 and 5.4:1).
- Gemini 2, the rest timer with no facts: no separate change. `next()` already returns `current` at rest, so the timer stops.
- Gemini 3, the intro after a note: adopted (`round.notes.length === 0`, and a heard note sets `done`).
- Gemini 4, lg step-ups: adopted ("On camera" `lg:text-m`, the revealed name `lg:text-s` without `data-name`).
- Gemini 5, the `fitZoom` guard and cap: adopted (≤ 0 gives 1.1; the cap is 4).
- A 360×800 viewport in the checks: adopted.

## Steps

From the final architecture: `## Architecture` as amended by `## Revision notes`. Where they disagree, the Revision notes win.

Rules for every step:
- E2E runs use (E) and are saved with (A) (both under Verification). Keep one intermediate folder (`e2e-s<N>`) at a time.
- New check names start with their brief item: `ux1 how-to:`, `ux2 hints:`, `ux3 labels:`, `ux4 wide:`, `ux5 globe:`, `ux6 top bar:`, `ux7 order:`, `ux7 witness:`. (S) lists a run's failures, and each step's Log line says which `ux` groups still fail. Only groups for later steps may fail.
- New checks fail soft:
  - They never throw (`waitFor(…).catch(() => null)`, null-safe reads).
  - They record the same number of results whether they pass or fail.
  - They hand the page back as the next block expects: 390×844 mobile, no dialog open, Auto rule-out off, and round 1 fresh via `loadBoard()`.
- Each step ends with `npm run typecheck`, `npm run lint` and `npm test` exiting 0, plus the E2E run it names.

- [x] S1 · E2E first, part 1: globe, how-to and column-label checks (`scripts/e2e.mjs` only)
  - **`importSrc(file)` helper.** It bundles a `src/` module with esbuild (`bundle`, `write: false`, ESM, node, alias `@` → `src`, as in `scripts/run-tests.mjs`) and imports it from a data: URL. It returns null on a build error or a missing file. Use it for:
    - `COLUMN_LABEL` and `FIXED_QUESTION_TAGS` (`questionMatch.ts`);
    - `REGIONS` (`regions.ts`);
    - `ANIMAL_RULES` (`animalBoard.ts`);
    - `PLACE_EMOJI` (`src/components/globe/placeEmoji.ts`, keyed by place key; S11 creates it).

    A null result or a missing export counts as a failed check.
  - **`setViewport`.** Move it (`:885`) above the layout block (`:811`) and give it a `mobile = true` parameter. Keep one copy.
  - **ux5 globe, after the list loads (`:473`), DOM only:**
    - the h2 reads "Pick a continent";
    - each row whose place has a `PLACE_EMOJI` entry shows at least 2 `[data-emoji]` graphemes (count them with `Intl.Segmenter`).
  - **ux5 globe, end of §1 (after `:745`):**
    - Load `/` fresh at 360×640, 390×844 and 1280×800 (not mobile). `__globe.getZoom()` must be ≥ 1.1 at 360×640 and > 1.2 at the other two.
    - At 360×640, an `a[href$="/explore/"]` whose name starts with "Surprise me" is inside the viewport.
    - Then at 390×844, tap the place's row, then PlaceCard's Play. The board is ready, the URL has `place=`, and `[data-place]` equals `place.name`.
    - Afterwards, remove `cc:explore:game` from sessionStorage.
  - **ux1 how-to, §2 after the Auto rule-out checks (`:808`; Auto rule-out is off here).** Open the menu's How to play at 390×844 and check:
    - there are 3 `ol[data-how-steps] > li`;
    - "Let's play" is inside the viewport;
    - `[data-how-body]` scrollHeight ≤ clientHeight;
    - `details[data-more-tips]` is not open;
    - step 3 matches `/drag its photo/i` and has no "ruled out for you";
    - the sheet's text holds scout, pencil, highlight, field guide, Auto rule-out, wander, line gem, It's this one, Sharp eye, witness, `${moves} moves`, `${trailRounds} rounds` and `${hearts} hearts` (numbers from `ANIMAL_RULES`).

    Close it with "Let's play". Then run `autoSwitch(true)` and repeat the layout checks at 1280×800 (not mobile); step 3 must now have "ruled out for you". Finally run `autoSwitch(false)`, return to 390×844 and call `loadBoard()`.
  - **ux3 labels (`:919-930`).**
    - Delete `CHANGED_LABELS` and its check. This is the one baseline check the mission replaces.
    - New checks, run once: every `COLUMN_LABEL` value ends in "?" and fits two lines at the `HEADER_VIEWPORTS` sizes and at 1280×800. Give `headerMisfitsAcross` a list of viewports rather than copying it. Every `FIXED_QUESTION_TAGS` tag and every `region:<REGIONS key>` has a label.
    - Per round, next to the existing fit check: every rendered header label ends in "?".
  - **Verify:** run (E) and save it with (A) as `e2e-s1`. The 1357 kept baseline checks must pass, and only `ux1`, `ux3` and `ux5` checks may fail. The 360×640 zoom check may pass on today's code; it is a guard.

- [x] S2 · E2E first, part 2: layout checks (`scripts/e2e.mjs` only)
  - **ux7 order (layout block, `:811-866`):**
    - At 390×844, the ticker's (`button[aria-label="Pause the clue line"]`) bottom is at or above the board's top, and the board is 390 ±0.5 tall.
    - At 360×640, the board is 299 ±0.5.
    - Open a field guide (`__holdPill` on the first row, closed afterwards) at 390×844 and at 360×640. Its dialog's top equals the ticker's top ±1, and its height is 464 / 355 ±1.
  - **ux6 top bar, after the gem-floor loop (`:842-858`):**
    - At 390×844, 360×800, 360×640, 352×720 and 352×800:
      - `[data-trail]` = "Animal 1 of 5" (`trailRounds`);
      - `[data-place]` = `place.name`;
      - `[data-moves]` matches `/^\d+ moves? left$/`;
      - each of the three is one line high, with scrollWidth ≤ clientWidth;
      - the corner `td` is no taller than `thead th[data-tag]`.
    - At 340×720 and 351×720, the visible text (outside `.sr-only`) reads "1 of 5" and "N moves", each on one line, and the corner is no taller than the `th`.
    - At 320×720, that same text is visible and the corner is at most 80px tall.
    - The gem floors stay unchanged.
  - **ux6 in the round loop (`:1929`).** Keep `[data-moves]`'s text the first time a move leaves `movesLeft === 1`. After the loop, one check: it was seen, and it reads "1 move left".
  - **ux4 wide, at 1280×800 (not mobile):**
    - every `[data-handle]` is at least 44px wide;
    - set the first row's `[data-name]` to each pool name in turn (as `headerMisfits` swaps labels, then restore it); each stays within 2 lines;
    - `headerMisfits(null)` is empty.

    Then return to 390×844.
  - **ux3 pill, at 390×844.** Each unanswered camera cell's `[data-progress]` has the `aria-label` `${have} of ${orderSize} gems`, and its visible text starts with `${have}/${orderSize}`.
  - **Verify:** run (E) and save it as `e2e-s2`. The kept baseline checks must pass, and only `ux` checks may fail. The board-height parts already hold on today's code (guards).

- [x] S3 · E2E first, part 3: hint and caption checks, then the fail-first run (`scripts/e2e.mjs` only)
  - **Caption checks** go in the round loop's idle-hint check (`:1833`), in the same evaluate, as part of the same single check:
    - when the board's hint shows, the ticker shows `[data-caption]` within 1.5 s;
    - within 600 ms of the tap that hides it, no `[data-caption]` shows, and `data-line` isn't an `event:` line seen earlier in that wait.
  - **New hint block.** It goes after the layout block, below where `setViewport` is defined and before the round loop. It runs the 8 steps under "The hint block" in the Architecture.
    - **Fresh profile.** Add an init script after `setUpPage`'s that removes `…how-to:v5` and `…auto-rule-out:v1`. Remove it with `Page.removeScriptToEvaluateOnNewDocument` once that page has loaded.
    - **Recorder.** A page-side recorder fills `window.__tickerLog` every 200 ms with: time, `data-line`, `data-now`, `[data-caption]`, `[data-hint-stage]`, whether `[data-witness-intro]` is shown, the `[data-teach-live]` text, and `__cc.state().hint`. Invariants (a)-(e) are checked against this log.
    - **Steering (step 4).** Prefer moves whose `colors` include X's gem and whose `nearColorsBy` has no X gem next to any tile. Otherwise use moves near no tile. Stop after 25 moves. The check's detail records the moves played and whether X's answer stamped without being scouted.
    - **Exit state:** Auto rule-out off, `loadBoard()` called, 390×844.
  - **Checks:**
    - `ux2 hints:` held while covered or hidden, the match, scout and compare stages, compare with Auto rule-out on and off, stages never go back, no animal name or digit in a hint, pause, invariants (a)-(e), and the caption;
    - `ux7 witness:` the intro doesn't show before the match hint is read, then shows within 20 s, and only once; and the `[data-teach-live]` texts.
  - **Fail-first run.** Run (E) on today's app code; only `scripts/e2e.mjs` has changed since the baseline. It must show:
    - the 1357 kept baseline checks pass;
    - the steering detail shows X stamped without being scouted, so any later failure is the app's, not the harness's;
    - the new checks fail, apart from guards that already hold today.

    Save it with (A) as `checks-fail-first`, and delete `e2e-s*`. In the Log, record the total `T_ff`, the failure count, and `N_new = T_ff − 1357`. Under Decisions, list each new check that passes today and why.

- [x] S4 · Ticker rewrite and staged hints (item 2): `AnimalGame.tsx` and a new `src/components/animalBoard/roundHint.ts`
  - **`roundHint.ts`:** `HINT_TEXT` (the Architecture's exact words for match, scout, compare off, compare on and witness) and `hintStage(orders, answered)`.
  - **`StatusTicker`, per Target design 2:**
    - props `rest`, `onRestRead` and `held` (`idle` goes);
    - the `at` union state;
    - `lineKey` keys the text span and sets `data-line`, and the button gets `data-now`;
    - refs `shown` (seeded with `nowKey` at mount) and `pending`;
    - the new-`nowKey` rules and the `next()` order;
    - the dwell runs only when `!paused && !keys && !held`, and reports `onRestRead` with the key captured when the timer was armed.

    Keep the aria-label, urgent events, pause, `keys`, "Clue n of m", the facts' purple style, and the re-keying.
  - **`useMedia`.** `useWide` becomes `useMedia(query)`, used for `WIDE` and for the ticker's visibility query. `held` is set as in the design.
  - **Caption.** It keeps `say(…, false)` and is wrapped in `<span data-caption>`. On `why: null` it is withdrawn and never shown again.
  - **`rest`, composed in `AnimalGame`:** `loading`, `end`, or `stage-<stage>` (plus `-auto` for compare with Auto rule-out on), each stage hint in `<span data-hint-stage>`.
    - `status`'s idle fallback becomes `HINT_TEXT.match` (no count); S5 makes it `''`.
    - The duplicate `idle` text goes.
  - **Verify:** run (E), save as `e2e-s4`. `ux2` passes, and `ux7 witness` still fails (S5). `reviewHidesFacts`, "Clue n of m" and the idle-hint check pass. If the step runs long, split it: first the ticker with rest fixed to the match hint, then the stages.

- [x] S5 · Witness intro and the teaching live region (items 2 and 7): `AnimalGame.tsx`, `roundHint.ts`, `useAnimalSession.ts`
  - **Witness detection.** Add `witnessOnBoard(board, roundNo, startWitness)` to `roundHint.ts`. `useAnimalSession` returns its `board` state, read-only.
  - **`intro` state.** It is `'wait' | 'due' | 'done'`, per page load:
    - `onRestRead` with a `stage-*` key moves it to `due`;
    - `onRestRead` with `witness` moves it to `done`;
    - a `note` in the `heard` loop (`:320`) also sets `done`.
  - **The intro as rest.** Key `witness`: `<span data-witness-intro>` holding the `Gem` icon in `text-notes` and `HINT_TEXT.witness`. It shows while `intro === 'due' && playing && round.notes.length === 0 && witnessOnBoard(…)`.
  - **Live region.** A new sr-only `aria-live="polite"` `<p data-teach-live>` holds the plain text of the current teaching rest (a stage hint or the intro), and `''` otherwise. `status`'s idle fallback becomes `''`.
  - **Verify:** run (E), save as `e2e-s5`. All `ux2` and `ux7 witness` checks pass.

- [x] S6 · The status line moves between grid and board on phones, and the drawers keep their height (item 7): `AnimalGame.tsx`
  - **DOM order** in `main`: grid div, then `StatusTicker`, then the board `section`. The grid areas on md and lg don't change. Update the file's header comment.
  - **Drawers.** `StatusTicker` gets `boxRef` (its button). The board-box measure (`:223-235`) takes its `top` from the ticker when the ticker is visible (`getClientRects().length > 0`) and sits above the board. Otherwise it uses the board's top. Left and width still come from the board.
  - **Verify:** run (E), save as `e2e-s6`.
    - `ux7 order` passes.
    - The board is 390 at 390×844 and 299 at 360×640.
    - The gem floors and every board-size check are unchanged.

- [x] S7 · A top bar with words (item 6): `AnimalGame.tsx` (`corner` becomes a `TopBar` component in the same file)
  - Layout per Target design 6 and its table:
    - the `@container` corner;
    - **left group:** the menu (`@max-[9rem]:p-xs short:p-xs`) and the hearts (`role="img"`), side by side under 5.5rem;
    - **text column:** `whitespace-nowrap text-xs short:text-xxs @max-[7.25rem]:text-xxs`, with three lines:
      - `[data-trail]`, with "Animal " `narrow:sr-only`;
      - `[data-place]`, `truncate narrow:sr-only`, left out when `placeName` is null;
      - `[data-moves]`: the number in `font-data`, the words in the body font, and " left" `narrow:sr-only`.
  - The fake `role="img"` on "1/5" goes.
  - **Verify:** run (E), save as `e2e-s7`. `ux6` and the `ux5` play-through check pass, and the gem floors and board-size checks still pass.

- [x] S8 · Question-form column labels and the progress pill (item 3): `questionMatch.ts`, `EvidenceGrid.tsx`, `globals.css`, `tests/clueGame/birds.test.ts`
  - **Labels.**
    - Export `COLUMN_LABEL`, filled from the Architecture's table: every label ends in "?", the soft hyphens stay, and the five replacements apply.
    - `columnLabel` throws on a missing tag.
    - Fix the stale comments (`:81`, `:121`).
    - `QUESTION_TEXT` and `SHORT_TEXT` don't change.
  - **Unit tests.** In `birds.test.ts:34,41`, the expected values become "Has feathers?" and "Bare skin?". These are existing assertions; no new tests.
  - **Pill (`EvidenceGrid.tsx:313-318`):**
    - an outer `<span data-progress role="img" aria-label="{have} of {size} gems">`, `rounded-full h-6 bg-neutral-2` with a 1px `control-edge` inset edge;
    - a `motion.span` fill whose width is `have/size` and whose background is `color-mix(in srgb, GEM_COLOR[gem] var(--progress-mix), var(--neutral-2))`;
    - the visible `font-data` `{have}/{size}` text and its `ev-flash`, unchanged.

    The 4px bar goes, and review keeps its "?". `globals.css` sets `--progress-mix` to 100% in light mode and 40% in dark. Under Decisions, note the theme gap: the theme has no gem tints.
  - If a label misfits in the E2E, use shorter words with the same meaning (decision rule) and record it.
  - **Verify:** run (E), save as `e2e-s8`. `ux3` passes, and the header-fit and `__gridFlying` checks still pass.

- [x] S9 · A roomier grid on wide screens (item 4): `globals.css`, `EvidenceGrid.tsx`
  - Add `@media (min-width: 64rem) { :root { --ev-row: 52px } }` after the 48rem rule.
  - In `EvidenceGrid`:
    - columns `lg:w-[64px]`;
    - header labels `lg:text-s lg:min-h-[calc(2*var(--line-s))]`;
    - `lg:text-s` on the names, the camera row's counts and the revealed mystery's name (`:261`);
    - `lg:text-m` on "On camera".
  - The header's `short:` classes become `short:max-lg:`. `md` and phones stay as they are.
  - **Verify:** run (E), save as `e2e-s9`. `ux4` and the 1280×800 label-fit check pass, and the phone sizes, gem floors and side-notes checks are unchanged.

- [x] S10 · A three-step how-to with More tips (item 1): `AnimalSheets.tsx` (`AnimalHowToPlay` gets a new `autoRuleOut` prop), `AnimalGame.tsx` (passes it)
  - The dialog becomes `flex-col` with three parts:
    - the title, `shrink-0`;
    - the body `data-how-body` (`min-h-0 overflow-y-auto`), holding:
      - `ol[data-how-steps]`: the three steps, with numbers from `rules`, and step 3's text chosen by `autoRuleOut`;
      - `details[data-more-tips]`: summary "More tips", drawn like `JournalSheet.tsx:90` and closed by default. It holds the six items, reusing today's sentences, with numbers from `rules` and `PENCIL_POINTS`;
    - the footer with "Let's play", `shrink-0`.
  - The storage key stays `…how-to:v5`.
  - CompareExample stays in step 1, unless the body scrolls at 390×844 or 1280×800. Then move it to the top of More tips and record that. Don't shrink type.
  - **Verify:** run (E), save as `e2e-s10`. `ux1` passes, and the hint block's how-to steps still pass.

- [x] S11 · A globe that says what to do next (item 5): `PlaceList.tsx`, `GlobeScreen.tsx`, `Globe.tsx`, new `src/components/globe/placeEmoji.ts`
  - **Heading.** The h2 becomes "Pick a continent" (`text-m font-medium text-neutral-10`).
  - **Emoji.** `placeEmoji.ts` exports `PLACE_EMOJI`: place key → `[scientificName, emoji]` pairs, from the Architecture's table. Each row shows `<span data-emoji aria-hidden="true">` after its name, holding only the emoji whose species are in that place's pool (matched by `PlaceAnimal.scientificName`).
  - **Globe.**
    - The globe `section` gets `bg-color-4-transparent`.
    - A pure `fitZoom(width, height, lat)` in `Globe.tsx` (any side ≤ 0 gives 1.1; the result is clamped to [1.1, 4]) replaces `zoom: 1.1` at `new Map`.
  - **Surprise me.** "Anywhere" becomes "Surprise me": `btn btn-ghost px-m`, keeping the Shuffle icon, with the aria-label "Surprise me: animals from everywhere".
  - **Verify:** run (E), save as `e2e-s11`. `ux5` passes, along with every spin check (`:479-745`) and the globe's found-ranges checks. After this step the whole E2E passes.

- [x] S12 · Docs: `docs/CLUE_MATCH.md`, `.claude/skills/playtest/SKILL.md`
  - `CLUE_MATCH.md:7`: Surprise me, the heading, the emoji and the bigger globe.
  - `CLUE_MATCH.md:8`: the three-step how-to and More tips, the staged hints (with their texts), the top bar, the status line between grid and board on phones, and the witness intro.
  - The playtest skill's §2 line "**Anywhere** opens `/explore/`" becomes Surprise me. This is the repo's own doc; record the edit under Decisions.
  - Markdown only, so no E2E run.

- [x] S13 · Playtest as a first-time player (brief's Definition of done): `docs/playtests/<date>-first-play.md`
  - **Setup.** Start the server with (P), without the shots line, and use the `playtest` skill. If the chrome-devtools MCP isn't available, drive Chrome with a scratch script built on `scripts/cdp.mjs`, kept in the mission state folder (like `shots.mjs`), never in the repo.
  - **Run.** With a fresh profile at 390×844: globe → pick a continent → Play → "Let's play" without reading. Then play only by what the screen says, until the first rule-out (by drag, or by Auto rule-out).
    - Record each status line, and save a screenshot per stage to `…/cc-ux-polish/playtest/`.
    - Spot-check 360×640 and 1280×800.
  - **Report**, in the skill's format: can a first-time player get from the globe to a first rule-out from the screen alone?
  - **Fixes.** Fix the in-scope findings; each fix gets the checks plus (E). A big fix becomes a new step before Verification. The rest go in the report and the Summary.

- [x] S14 · Code-review fixes (Astra MUST-FIX 1–3): `globals.css`, `AnimalGame.tsx`, `scripts/e2e.mjs`
  - **1 · short lg.** The 52px lg rows must not squeeze out the witness-notes sidebar on short wide windows (Astra: 1024×400 leaves it 0 px, and the notes drawer is off at lg). Make the lg `--ev-row` shrink with height, like the phone rule (`clamp(34px, calc((100dvh - <fixed parts>) / 6), 52px)`), with the fixed parts measured in the page so 1280×800 keeps 52px (ux4 photos ≥ 44). E2E: at 1024×400 and 1280×600 the notes sidebar is ≥ 1 notes row tall (measure one) and every header still fits (reuse the ux4 fit check).
  - **2 · notes sheet past lg.** `sheet` can stay `notes` after a resize to lg, where the drawer isn't drawn, so `tickerHeld` stalls the line. Derive `notesOpen = !wide && sheet?.kind === 'notes'` and use it for both the drawer's render and `tickerHeld`. E2E: open notes at 900 px, resize to 1280, the line advances (its `data-line` changes within the dwell).
  - **3 · hidden tab.** A background tab's timer still counts lines as read (the once-per-load witness intro can be used up unseen). Add `document.hidden` (visibilitychange) to `tickerHeld`. E2E: override `document.visibilityState`/`hidden` and dispatch `visibilitychange` while the witness intro shows; past its dwell it's still showing; back to visible, it gets a full turn.
  - Checks + (E); new checks recorded in the Log (T grows).
- [x] S15 · Progress pill flash keeps its digits legible (Astra MUST-FIX 5): `EvidenceGrid.tsx`, `globals.css`, `scripts/e2e.mjs`
  - In light mode the fill is the full gem color, and `ev-flash` paints the digits in that same color (≈1 s, unreadable near full). The digits keep their own color; the flash moves to the pill's edge (a keyed overlay ring in the gem color that fades, `prefers-reduced-motion` off like `ev-flash`). `ev-flash` stays for its other users. E2E: right after a gem lands in a pill, its digits' computed `color` is not transparent and has ≥ 4.5:1 on the fill under them.
  - Checks + (E).
- [x] S16 · Invariant (b) must see a queued event (Astra MUST-FIX 6): `scripts/e2e.mjs` only
  - The saved run passed (b) with `queued: []`. In the hint block, steer one event (an `h` key, the board's idle hint) to arrive while a fresh fact shows (a fresh fact lasts ≥ 6 s; the idle hint comes `HINT_MS` 8 s after the last input; e.g. slow the cascade with the bridge's animation speed so the answer lands later), then require `queued.length >= 1` and that event next. If no reliable trigger exists in the real game, record why under Decisions and keep (b) as a guard; don't change game timing for the test.
  - (E); record the queued entry in the Log.

## Verification

The final run happens on the final commit, after the code review (mission rule 7). There is no Failure modes section: the E2E reaches every new behaviour, and no isolated tests are written. The only unit-test change is the two existing assertions in `birds.test.ts`.

**Commands** (repo root `/srv/critter-ai/worktrees/cc-ux-polish`; `M=/srv/critter-ai/agent-state/missions/cc-ux-polish`):

- **(E) E2E**, the brief's dev-copy block, exactly. Use a Bash timeout of 1 800 000 ms and run one heavy job at a time. Never use `.env.local`, never print `DATABASE_URL` or `cat` the env file, and run no content build.
  ```
  ( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy; set +a
    [ "$(psql "$DATABASE_URL" -tAc 'select current_database()')" = phaser_june_dev ] || exit 1
    CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:fresh ) > /tmp/cc-ux-e2e.log 2>&1; echo "exit $?"; tail -12 /tmp/cc-ux-e2e.log
  ```
  Exit 1 with no "checks passed" line means the guard or the server failed (`tail .next-e2e/server.log`). If it was the guard, stop and add a handoff item.
- **(A) Save the artifact** as `name` (`e2e-s<N>`, `checks-fail-first` or `final-e2e`). This keeps one intermediate folder, and never touches `baseline-e2e`, `checks-fail-first`, `final-e2e`, `before` or `after`.
  ```
  name=e2e-sN; run=$(ls -1d e2e-artifacts/*/ | tail -1)
  rm -rf "$M"/e2e-s*; mkdir -p "$M/$name" && cp -r "$run". "$M/$name/" && cp /tmp/cc-ux-e2e.log "$M/$name/run.log"
  ls -1d e2e-artifacts/*/ | head -n -1 | xargs -r rm -rf
  ```
- **(S) Count and failures:**
  ```
  node -e 'const r=require(process.argv[1]);const f=r.checks.filter(c=>!c.ok);console.log(`${r.checks.length} checks, ${f.length} failed`);for(const c of f)console.log("  "+c.name.slice(0,120))' "$M/$name/report.json"
  ```
- **(K) Baseline check kinds a run lacks.** It must list only the `CHANGED_LABELS` check that S1 replaced.
  ```
  node -e 'const k=n=>n.replace(/\d+/g,"N");const [a,b]=process.argv.slice(1).map(f=>new Set(require(f).checks.map(c=>k(c.name))));console.log([...a].filter(x=>!b.has(x)))' "$M/baseline-e2e/report.json" "$M/$name/report.json"
  ```
- **(P) Server for the shots and the playtest** (port 3102 and `.next-e2e`, so never alongside (E)):
  ```
  ss -ltn | grep -q ':3102 ' && echo 'port 3102 busy'
  ( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy; set +a
    [ "$(psql "$DATABASE_URL" -tAc 'select current_database()')" = phaser_june_dev ] || exit 1
    NEXT_DIST_DIR=.next-e2e setsid node_modules/.bin/next dev -p 3102 > /tmp/cc-ux-3102.log 2>&1 & echo $! > /tmp/cc-ux-3102.pid )
  for i in $(seq 90); do curl -sf -o /dev/null http://localhost:3102/api/places/ && break; sleep 2; done
  CHROME_PATH=$HOME/.local/bin/chrome-nosandbox node "$M/shots.mjs" "$PWD" http://localhost:3102 "$M/after"   # shots line
  kill -- -"$(cat /tmp/cc-ux-3102.pid)"
  ```

**Final run, in order:**
1. `npm run typecheck`, `npm run lint` (with the theme's contrast check) and `npm test` exit 0. The tests stay at 340: 339 pass and 1 todo, as in the baseline.
2. Run (E), then (A) as `final-e2e`. It must print `T/T checks passed`, where T is `T_ff` from S3 plus any checks added later (each recorded in the Log). That works out to 1358 − 1 + `N_new`, plus later additions. (K) must list only the replaced check. Every `ux1`–`ux7` check passes. Among them:
   - the how-to has 3 steps, "Let's play" is in view and More tips is closed;
   - the hints run match → scout → compare, never name an animal, and show no digits;
   - the witness intro shows once;
   - all labels end in "?" and fit;
   - the top bar's texts are right at all 8 viewports;
   - the status line is above the board;
   - **the board is 390 px at 390×844 (the baseline's height)**, and the drawers are 464 / 355;
   - the photos are at least 44px at 1280×800;
   - the globe shows the heading, Surprise me and the emoji, its zoom is right, and a continent can be picked and played.
3. **`after/` screenshots.** In `$M/shots.mjs`, clip the top bar from `button[aria-label="Menu"]`'s `closest('td')` instead of its `parentElement`, because the menu now sits in its own group. Then run (P) with the shots line. Expect 32 PNGs plus `facts.json`, with:
   - at 390x844: `board.height` 390 and `status.top` < `board.top`;
   - `letsPlayInView` true at all four sizes.
4. The playtest report from S13 is in `docs/playtests/`.
5. The Summary pairs the `before/` and `after/` shots for each item and gives these counts.

## Code review (Astra)

Run 2026-12-11 on `c3733003` vs `origin/main` (`astra-review --code origin/main`, exit 0).

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. [globals.css:109](/srv/critter-ai/worktrees/cc-ux-polish/src/styles/globals.css:109) — At 1024×400, six 52px evidence rows plus the header and ticker leave the witness-notes sidebar zero height. The notes drawer is disabled at this width, so collected notes are inaccessible.
2. [AnimalGame.tsx:548](/srv/critter-ai/worktrees/cc-ux-polish/src/components/animalBoard/AnimalGame.tsx:548) — Open Witness notes at tablet width, then resize past `lg`. The drawer disappears, but `sheet` still holds `notes`, so the visible ticker stops advancing.
3. [AnimalGame.tsx:202](/srv/critter-ai/worktrees/cc-ux-polish/src/components/animalBoard/AnimalGame.tsx:202) — Switching tabs leaves the reading timer running. It can mark the once-per-load witness introduction as read before the player sees it. Restart its dwell when the document becomes visible.
4. [AnimalGame.tsx:193](/srv/critter-ai/worktrees/cc-ux-polish/src/components/animalBoard/AnimalGame.tsx:193) — Pause the initial hint, then play until a question is answered. The paused line renders the new stage immediately, replacing the instruction the player paused to read.
5. [EvidenceGrid.tsx:318](/srv/critter-ai/worktrees/cc-ux-polish/src/components/animalBoard/EvidenceGrid.tsx:318) — In light mode, landing a blue, green, or orange gem flashes the digits in the same color as the fill. At 18/20 the count loses contrast for about a second. Flash the pill edge and keep the digits legible.
6. [e2e.mjs:1336](/srv/critter-ai/worktrees/cc-ux-polish/scripts/e2e.mjs:1336) — The event-queue assertion passed with `queued: []` in the saved run. Trigger an event during a fresh fact and require that specific event to appear after the fact finishes. [S13 report](/srv/critter-ai/agent-state/missions/cc-ux-polish/e2e-s13/report.json)

SHOULD-CONSIDER:

- [AnimalGame.tsx:197](/srv/critter-ai/worktrees/cc-ux-polish/src/components/animalBoard/AnimalGame.tsx:197) — Remeasure ticker overflow on resize. Narrowing to 320px while a hint is displayed can clip its final line until the message changes.
- The saved E2E run passed 1,419 checks. The plan’s `final-e2e/`, `after/` screenshots, and before/after summary are still pending. [Verification plan](/srv/critter-ai/worktrees/cc-ux-polish/plans/2026-12-11-cc-ux-polish.md:777)
- Reviewed `agent/cc-ux-polish` at `c3733003` against cached `origin/main` at `7a32f035`. The read-only checkout blocked fetching, so remote freshness is unverified.

**Handling:** MUST-FIX 1, 2, 3 → S14; 5 → S15; 6 → S16; 4 rejected (Decisions). SHOULD-CONSIDER 1 (remeasure overflow on resize) → Summary for the owner; 2 is the pending final Verification; 3 freshness: this session fetched `origin/main`.

## Release

- Rebase: no-op (branch already on `origin/main` `7a32f035`). Re-run Verification on `e0d1687f`: typecheck, lint 0; test 339 pass + 1 todo; e2e 1424/1424 (`$M/e2e-srelease/`).
- PR #101 (https://github.com/kc0588615/phaser-june/pull/101): CI `check` pass (4m26s), `e2e` pass (13m37s).
- Merge commit: `67b19c1f` (`gh pr merge 101 --merge`).
- Deploy: `deploy critter-connect: live at https://critterconnect.org` (log `$M/release-deploy.log`; its check drew the /explore board, 5 animals).
- Smoke: `version.txt` = `67b19c1f…`; `/`, `/explore/`, `/api/places/` 200; live bundles hold "Pick a continent", "Surprise me", "More tips", "Has feathers?", "Dawn & dusk?", the match and witness hint texts, and the top bar's "Animal " / " left" spans.

Result: done

## Decisions

- S12 also edits `.claude/skills/playtest/SKILL.md` (its "Anywhere" line → "Surprise me", plus the §3 "as it does from Anywhere"): project skill, not the vendored `.agents/skills/`, so in scope as docs.
- S1: `PLACE_EMOJI` is keyed by the place key (`continent:africa`, as `/api/places` gives it); S11 must export it that way. The ux5 row check maps a row to its place by the row's first span (the name).
- S1: `ux1 how-to: the sheet (with More tips) keeps every rule…` passes on today's code (the 8-step sheet holds every word). It is a guard that nothing is lost when steps move into More tips.
- S2: 26 checks (ux7 order 5, ux6 top bar 17, ux4 wide 3, ux3 pill 1). 11 pass on today's code, as guards: both board heights (390 / 299), the corner ≤ th at the 7 non-320 viewports (today's corner is 44–48 px), every pool name fits two lines at 1280×800, every header fits at 1280×800. The "corner ≤ th" check measures the corner's content (`td > div`) against the tallest header button, since the td itself always matches its row. Today's 320×720 corner is 84 px, so the ≤ 80 check fails now (target 74).
- S3: none of the 18 new checks (17 in the hint block, 1 caption check in the round loop) passes on today's code; the 12 guards that pass are S1's and S2's (above).
- S3 steering deviates from Target design step 4: on seed 7's 7x7 board the five cards touch nearly every cell, so "X's gem away from every card" ran out after 2 moves. Only a move's own clear scouts, and only next to an animal still in (`animalBoard` `scouted`), so the block first rules out 3 of the 4 look-alikes (all 4 ends the round as found once released), then plays only moves whose own clear puts no question's gem next to a card still in; X is whichever question stamps first. Seed 7: 6 moves, stamped, unscouted. Step 5 scouts X next to a card still in whose X answer matches the camera's (so Auto rule-out never marks the kept one); seed 7: 3 moves.
- S3 pause step: a gem is tapped twice before the pause (restarts the 8 s board hint, so its caption comes during the pause), and the board's hint is tapped away before the resume tap. Per the design a caption still current when the line resumes would show (`pending`); hiding the hint first withdraws it, which is the path "no [data-caption] shows" tests.
- S3 round-loop caption check is its own check (`ux2 hints: round N: the idle hint's caption…`), computed in the same evaluate. Folding it into the baseline hint check would make that baseline check fail on today's code, against "the 1357 kept baseline checks pass".
- S3 hint texts are matched by phrase, not by importing `HINT_TEXT`: match /match gems/, scout /next to an animal's photo/, compare /compare each column/ plus /ruled out for you/ (Auto on) or /drag its photo right/ (off), witness /glowing purple gem/. S4/S5 keep these phrases. `[data-teach-live]` must equal the shown span's text (400 ms grace after a line change).
- S3 invariants: (b) covers said lines (`h` keys) only, since `data-now` can't tell an `l` event from a fact; each of (a), (c), (d), (e) needs its subject seen at least once, so none passes empty. "and the caption" in the hint list became: each board hint that shows on a visible, unpaused line not on a fact is captioned within 1.5 s. The block's samples are saved as `hint-block-log.json` in the artifact.
- S4 `next()` deviates from Target design 2: after an event the line goes to rest (then the facts' round-robin), not on through every fact. The first e2e-s4 run failed invariant (e): event 6 s + two round-robin facts put rest at 18 s after a move. The teaching now comes back right after each move's line.
- S4 `known` (the design's `shown`) holds every `nowKey` that came in, shown or not: a withdrawn caption that replaced a waiting event never brings that event back ("nothing old shows again"); the live region already read it. `hintText(stage, autoRuleOut)` picks compare's words. `boxRef` waits for S6.
- S5 `[data-teach-live]` holds the teaching text whenever the round plays (the intro while it's due and a witness gem is there, else the stage hint), whatever the ticker is showing, and `''` otherwise. `witnessOnBoard` reads the pins from the settled board's own `pins` list.
- S6 drawers hang from the status line's slot top (button top minus its 4px top margin), not the button's top: the slot is where the board's top was (380 / 285), so the drawers keep 464 / 355 and cover the whole 56px row. The `ux7 order` guide check now compares with that slot top (`ticker.slotTop`); the button's own top is 4px lower, which the S2 check had missed.
- S6 hint block's caption check skips board hints that a scripted move hid within 400 ms (the first e2e-s6 run: one lasted 182 ms, steering's next move). By design such a caption is withdrawn with its hint, so it can't show; S5 passed only because the race didn't happen then.
- S7 caption check: a hint that starts while a fact holds the line is now judged from the fact's end (caption within 1.5 s of it, hint still up 400 ms past it), not dropped. The first e2e-s7 run sampled the one eligible hint on the tick the line was still `fact:0` (captioned 160 ms later), so the check saw 0 hints and failed. Stricter, not weaker: such hints used to be skipped.
- S7 `TopBar` takes `hearts` as `[have, of] | null`; trail line is all body font ("Animal 1 of 5"), only the moves number uses `font-data`.
- S8 theme gap: the theme has no gem tints, so the progress pill's fill reuses the game's `GEM_COLOR` (as `ev-flash` reuses `GEM_TEXT_COLOR`) mixed into neutral-2 by one local variable, `--progress-mix` (100% light, 40% dark, `globals.css`). No new color token. The pill's `role="img"`/aria-label are set only outside review (review never reaches the pill, since `revealed` is the mystery there; guard only).
- S10: CompareExample stays in step 1: at 390x844 and 1280x800 the body doesn't scroll with More tips closed (e2e). Step 1 keeps "the rows under it are the animals" from today's text (the example's "Animal 2" row needs it). Step 3's text follows the live Auto rule-out setting. More tips: `<details>` in a `bg-neutral-2` box, summary classes as `JournalSheet.tsx:90` (third copy, noted in Findings).
- S11: `placeEmoji(place, animals)` (in `placeEmoji.ts` beside `PLACE_EMOJI`) does the pool filter; `PlaceList` takes an `emojiOf` prop like `foundIn`. The emoji span sits right after the name (`mr-auto`), so the count stays at the row's end. `fitZoom` uses the start centre's latitude (12°, now `START`).
- S13: the playtest found the how-to sheet taller than the screen at 360x640 (Let's play off-screen; S10 moved `overflow-y-auto` to the body, so the grid item's auto min-height won over `max-h-full`). Fixed in place with `min-h-0` on the sheet, plus one new e2e check (`ux1 how-to: at 360x640 the sheet fits the screen…`, seen failing first: 1418/1419). T for the final run is now 1419. Scout hint skipped and witness intro skipped in random rounds are by design (forward-only stages; a note marks the intro done); noted in the report, not changed.
- Code review (Astra) MUST-FIX 4 rejected: pausing holds events (news), not the rest line, which is the current instruction for the board. After a move moves the stage on (match → scout), freezing it would show a hint that no longer applies; the player who just moved isn't reading the paused line.
- S14 deviates on 1024×400: even 34px rows leave the notes sidebar 32px there (304px fixed parts + 6×34 > 400), so no row height fixes it. `WIDE` became `(min-width: 64rem) and (min-height: 508px)` (where the lg `--ev-row` clamp hits its 34px floor): below it the notes are the drawer again, opened from the Camera cell. The 1024×400 check tests that drawer, not a sidebar. Fixed parts 304 = grid minus rows 108 + status slot 56 + notes heading/padding/one note 140, measured at 1280×800 (scratch `$M/measure-lg.mjs`); 1280×800 keeps 52px rows, 1280×600 gets 49px and a 140px sidebar.
- S15: the ring is `.ev-ring` (keyed by `landed[j]`, `--ring` = `GEM_TEXT_COLOR`, so yellow reads on light), a 2px inset gem edge plus a 1px `--neutral-2` hairline inside it, so the ring shows even where a same-color fill (light mode) runs under it; fades like `ev-flash` (55% of 1.8 s), none under reduced motion. The digits are no longer keyed. The e2e watcher triggers on a pill's count text changing (not on a re-keyed node), so it holds whatever the markup; one aggregate check over every move of the round loop. Its 750 ms wait comes after the rows' watch and the grid read, so the row-sort checks read at the landing as before (the first fail-first run waited before them and tripped 'round 1 move 9: no row moves…').
- S16 trigger: the board's idle hint (8 s after a move resolves) mostly comes after a fact's 6 s turn, so step 4b hides the status line (375x548, which is no input: the hint timer runs on) right after steering's stamp, until 2.5 s after the move; the held fresh fact then gets its full turn again and the hint's caption lands inside it. No game timing changed; the bridge's animation speed was not needed (facts land during the cascade, so slowing it widens the gap). The steering burst leaves more than one unseen fact, so the caption waits for all of them (design: unseen facts first, then the waiting event): the idle-hint caption check now measures from the facts leaving the line (not the first fact's end), (e) takes 4b's hide as a stop with no new start (the held burst + queued caption run past 16 s by design), and the scout wait is 30 s (was 20).

## Log

- 2026-12-11 04:35 UTC · Baseline: typecheck, lint, unit (339/340, 1 todo) pass; e2e 1358/1358 on dev copy; before/ shots (32) + board height 390 px at 390x844.
- 2026-12-11 04:54 UTC · Architecture: architect wrote findings + target design (hintStage table, StatusTicker rest line, How-to footer + <details> More tips, all labels end '?', top bar stacked lines in corner (board-size rule), lg-only grid sizes, globe zoom fit). No code; nothing dropped.
- 2026-12-11 05:08 UTC · Fable review: APPROVE_WITH_CHANGES, 4 MUST-FIX (idle caption starves stage hints, ticker rest line needs restKey, 5 labels overflow 2 lines, globe shrinks on short phones) → Revision stage.
- 2026-12-11 05:10 UTC · Astra review: APPROVE_WITH_CHANGES, 4 MUST-FIX (caption starves hints, witness detection misses start board/pinned cells, teaching text aria-hidden, compare hint ignores Auto rule-out) → Revision stage.
- 2026-12-11 05:19 UTC · Gemini review: APPROVE_WITH_CHANGES, 2 MUST-FIX (top bar sizing on short: breaks tall narrow phones + wrapped height 86px > gem floors; StatusTicker consumes witness intro behind modals/hidden) → Revision stage.
- 2026-12-11 05:38 UTC · Revision: architect resolved all 10 MUST-FIX (ticker redesign: caption as event, lineKey dwell, `held` behind overlays, teach live region; 5 labels re-measured+replaced; top bar back to @container; witness via startWitness/unpinned; compare hint per Auto rule-out; globe zoom [1.1,4]) + Fable MISSED 1–4; 11 SHOULD-CONSIDER adopted, 2 rejected. Plan-only.
- 2026-12-11 05:49 UTC · Steps: planner wrote S1–S13 (S1–S3 E2E-first + fail-first run, S4–S11 one brief item each, S12 docs, S13 playtest) and Verification (T = 1357 + N_new checks; board 390 px at 390x844). Plan-only.
- 2026-12-11 06:09 UTC · S1: e2e.mjs gains `importSrc` (esbuild bundle of src/ modules), `setViewport(w,h,mobile)` moved up, ux5 globe (heading, emoji, zoom, Surprise me, pick+play), ux1 how-to (390x844 off / 1280x800 on, rules kept), ux3 labels (CHANGED_LABELS replaced; all-labels end '?', fit incl. 1280x800, tags covered; per-round '?'). typecheck/lint/test (339+1 todo) 0. e2e-s1: 1358/1374, 16 fail, all ux1/ux3/ux5; (K) lists only the replaced check. Still failing: ux1, ux3, ux5.
- 2026-12-11 06:26 UTC · S2: e2e.mjs gains ux7 order (board 390/299, ticker above board, guide top = ticker top, 464/355), ux6 top bar (8 viewports: texts, one line, in corner, corner ≤ th / ≤ 80 at 320; "1 move left" in the round loop), ux4 wide (photos ≥ 44, pool names + headers fit at 1280×800), ux3 pill (`N of 20 gems`). typecheck/lint/test (339+1 todo) 0. e2e-s2: 1369/1400, 31 fail, all ux; (K) lists only the replaced check. Still failing: ux1, ux3, ux4, ux5, ux6, ux7.
- 2026-12-11 07:11 UTC · S3: e2e.mjs gains the hint block (fresh profile, how-to held 8 s, 375x548 held, match → witness intro → scout → compare (Auto on/off), pause, invariants (a)-(e), teach-live) and the round loop's caption check. typecheck/lint/test (339+1 todo) 0. checks-fail-first: T_ff 1418, 49 fail (all ux; 1357 kept pass; (K) only the replaced check); N_new = 61. Steering: X = system:freshwater stamped unscouted in 6 moves. e2e-s* deleted. Still failing: ux1–ux7.
- 2026-12-11 07:58 UTC · S4: `roundHint.ts` (`HINT_TEXT`, `hintStage`, `hintText`); `StatusTicker` rewritten (rest/event/fact lines, `data-line`/`data-now`, `known`+`pending`, dwell held while paused/keys/held, `onRestRead`), `useMedia`, caption in `[data-caption]`, rest = loading/end/stage-*, idle fallback `HINT_TEXT.match`. typecheck/lint/test (339+1 todo) 0. e2e-s4: 1384/1418, 34 fail, all later-step ux (ux1, ux3–ux6, ux7 order, ux7 witness ×3); every ux2 passes; (K) only the replaced check. Still failing: ux1, ux3, ux4, ux5, ux6, ux7.
- 2026-12-11 08:25 UTC · S5: `witnessOnBoard` (roundHint.ts), `useAnimalSession` returns `board`; `intro` wait/due/done (stage read → due, witness read or a note → done), witness rest `[data-witness-intro]` (Gem icon + `HINT_TEXT.witness`), sr-only `[data-teach-live]`, `status` idle fallback ''. typecheck/lint/test (339+1 todo) 0. e2e-s5: 1387/1418, 31 fail, all later-step ux (ux1, ux3–ux6, ux7 order); every ux2 and ux7 witness passes. Still failing: ux1, ux3, ux4, ux5, ux6, ux7 order.
- 2026-12-11 08:53 UTC · S6: status line between grid and board (DOM order; md/lg areas unchanged), `boxRef` on the ticker, drawers anchor to its slot top on phones; e2e: guide check uses slot top, caption check skips hints hidden < 400 ms. typecheck/lint/test (339+1 todo) 0. e2e-s6: 1390/1418, 28 fail, all later-step ux (ux1, ux3–ux6); every ux2 and ux7 passes; board 390 @390x844 (top 436), 299 @360x640; guide 464 / 355; (K) only the replaced check. Still failing: ux1, ux3, ux4, ux5, ux6.
- 2026-12-11 09:20 UTC · S7: `TopBar` in AnimalGame.tsx (menu + hearts group; `[data-trail]` "Animal N of M", `[data-place]`, `[data-moves]` "N moves left"; @container sizes, narrow hides "Animal "/place/" left"); fake role=img on 1/5 gone; e2e caption check judges fact-start hints from the fact's end. typecheck/lint/test (339+1 todo) 0. e2e-s7: 1401/1418, 17 fail, all later-step ux (ux1, ux3, ux4, ux5 minus play-through); every ux2, ux6, ux7 passes; corner 60/64 at 390x844, 48/53 short, 74 at 320; gem floors unchanged; (K) only the replaced check. Still failing: ux1, ux3, ux4, ux5.
- 2026-12-11 10:05 UTC · S8: `COLUMN_LABEL` exported, all 66 labels question form (Architecture table: 5 replacements, "In the sea?"), `columnLabel` throws on a missing tag, stale comments fixed; birds.test expects "Has feathers?"/"Bare skin?"; progress pill `[data-progress]` (role=img, "N of 20 gems", gem-tinted fill via `--progress-mix` 100% light / 40% dark), 4px bar gone. typecheck/lint/test (339+1 todo) 0. e2e-s8: 1409/1418, 9 fail, all later-step ux (ux1, ux4 photos, ux5 minus play-through); every ux3 (labels, per-round '?', pill), header-fit and `__gridFlying` check passes; (K) only the replaced check. Still failing: ux1, ux4, ux5.
- 2026-12-11 10:30 UTC · S9: lg (64rem) `--ev-row` 52px (photos 48), columns 64px, header labels/names/camera counts/revealed name `lg:text-s`, "On camera" `lg:text-m`; header `short:` → `short:max-lg:`; md and phones unchanged. typecheck/lint/test (339+1 todo) 0. e2e-s9: 1410/1418, 8 fail, all later-step ux (ux1, ux5 minus play-through); every ux4 (photos ≥ 44, names + headers fit at 1280×800), gem floor and header-fit check passes; (K) only the replaced check. Still failing: ux1, ux5.
- 2026-12-11 10:50 UTC · S10: `AnimalHowToPlay` (new `autoRuleOut` prop): title, scrolling `[data-how-body]` (`ol[data-how-steps]` 3 steps + closed `details[data-more-tips]` with 6 tips, numbers from `rules`/`PENCIL_POINTS`), "Let's play" footer outside it; key stays v5. typecheck/lint/test (339+1 todo) 0. e2e-s10: 1414/1418, 4 fail, all ux5 (S11); every ux1 passes (no body scroll at 390x844 or 1280x800, CompareExample kept), hint block's how-to steps pass; (K) only the replaced check. Still failing: ux5.
- 2026-12-11 11:25 UTC · S11: h2 "Pick a continent"; `placeEmoji.ts` (`PLACE_EMOJI` by place key + pool filter), `[data-emoji]` after each row's name; globe section `bg-color-4-transparent`; `fitZoom` (≤0 → 1.1, clamp [1.1, 4]) at `new Map`; "Surprise me" ghost link, aria-label "Surprise me: animals from everywhere". typecheck/lint/test (339+1 todo) 0. e2e-s11: 1418/1418, 0 fail; zoom 1.1 / 1.36 / 2.54 at 360x640 / 390x844 / 1280x800; every spin and found-ranges check passes; (K) only the replaced check. No ux group fails.
- 2026-12-11 11:40 UTC · S12: CLUE_MATCH.md globe line (Pick a continent, emoji, tinted fitted globe, Surprise me ghost) + game sub-list (3-step how-to + More tips, top bar, staged hint texts, phone status order, witness intro, question labels + pill, lg grid); playtest SKILL.md Anywhere → Surprise me (2 lines). Markdown only, no E2E.
- 2026-12-11 11:55 UTC · S13: playtest (fresh profile, globe → Africa → Play → Let's play unread → play by the line) reaches a first rule-out at 390x844 (auto, 14 moves), 360x640 (auto, 11), 1280x800 Auto off (drag, 10); 0 console errors, 0 failed requests. Bug fixed: how-to overflowed at 360x640 (`min-h-0` on the sheet) + new ux1 360x640 check (fail first 1418/1419). typecheck/lint/test (339+1 todo) 0. e2e-s13: 1419/1419; (K) only the replaced check. Report `docs/playtests/2026-12-11-first-play.md`, shots `$M/playtest/`.
- 2026-12-11 11:51 UTC · Code review (Astra): APPROVE_WITH_CHANGES, 6 MUST-FIX; 1–3, 5, 6 accepted → S14–S16 (before Verification); 4 rejected (Decisions); SHOULD-CONSIDER resize remeasure → Summary. Plan-only.
- 2026-12-11 12:30 UTC · S14: lg `--ev-row` clamp(34px, (100dvh − 304px)/6, 52px); `WIDE` needs min-height 508px (else notes drawer); `notesOpen = !wide && notes` drives the drawer and `tickerHeld`; `usePageHidden` (visibilitychange) holds the line. 4 new e2e checks (ux4 short 1280x600 + 1024x400, ux7 witness hidden tab, ux2 notes past lg), seen failing first (1419/1423). typecheck/lint/test (339+1 todo) 0. e2e-s14: 1423/1423; (K) only the replaced check; photos 48 at 1280x800; intro held 9 s hidden then 6.4 s turn; line moved on 6.7 s after widening. T for the final run is now 1423.
- 2026-12-11 12:58 UTC · S15: pill digits keep their color (no `ev-flash`); `.ev-ring` keyed overlay flashes the pill's edge in the gem color (reduced motion: none). New e2e check `ux3 pill: as each gem lands…` (150/700 ms after each count change: digits opaque, ≥ 4.5:1 on fill and pill under them), seen failing first (digits `[0,0,0,0]`, 1421/1424). typecheck/lint/test (339+1 todo) 0. e2e-s15: 1424/1424; 120 samples, worst 8.14:1; (K) only the replaced check. T for the final run is now 1424.
- 2026-12-11 13:50 UTC · S16: hint block step 4b: after steering stamps, the line is hidden (375x548, no input) until 2.5 s after the move, then shown; the held fresh fact gets its full turn, the idle hint (8 s after the move) comes in during it and queues. (b) now needs `queued.length >= 1`. First run: (b) passed (`fact:0` → `fact:3` → `event:h9`) but the caption check, (e) and the scout wait failed on the burst (two unseen facts, then the caption, by design); fixed in the checks (Decisions). typecheck/lint/test (339+1 todo) 0. e2e-s16: 1424/1424, queued `[{fact:0, event:h9, next:event:h9}]`, hidden 2.7 s; (K) only the replaced check. T stays 1424.
- 2026-12-11 14:20 UTC · Final Verification on `aad905cf`: typecheck/lint (theme contrast) 0, test 339 pass + 1 todo (340). e2e final-e2e: 1424/1424 (all 67 ux checks pass); (K) only the replaced `CHANGED_LABELS` check. after/: 32 PNGs + facts.json (shots.mjs clips the top bar from the menu's `td`); 390x844 board 390 px, status top 384 < board top 436; Let's play in view at all 4 sizes (before: none). Summary written, status done.

- 2026-12-11 14:55 UTC · Release: rebase no-op; re-verify on e0d1687f (tc/lint/test 0, e2e 1424/1424 e2e-srelease); PR #101 CI check+e2e pass; merged 67b19c1f; deploy critter-connect OK; smoke: version.txt 67b19c1f, /, /explore/, /api/places/ 200, new strings in live bundles.

## Summary

All seven of the review's fixes are in, on `agent/cc-ux-polish`. There are no rule changes (`ANIMAL_RULES` is unchanged) and no database change. **The production content build isn't needed:** the change is UI-only, and `COLUMN_LABEL` is a code constant, not a content row.

Screenshots: `M=/srv/critter-ai/agent-state/missions/cc-ux-polish`. Each pair is `$M/before/<shot>-<size>-<mode>.png` and `$M/after/…`, with sizes 390x844, 360x640, 1280x800 and 1440x900, each in light and dark.

1. **The how-to has 3 steps plus More tips** (`howto-*`). It has three numbered steps (what the camera caught, matching to fill On camera, ruling out) and keeps the worked example. The other six tips sit in a closed "More tips" section, with their numbers still taken from `rules`/`PENCIL_POINTS`. "Let's play" is in view at all four sizes, against none before (`facts.json` `letsPlayInView`). The 360x640 overflow the playtest found is fixed with `min-h-0`.
2. **The status line teaches as the round goes** (`board-*`). The new hint texts (`roundHint.ts` `HINT_TEXT`):
   - match: "📷 Which animal did the camera see? Match gems to fill the On camera row."
   - scout: "🔍 Now match that question's gems next to an animal's photo to see its answer."
   - compare, Auto on: "👀 Compare each column with On camera. Animals that don't match are ruled out for you."
   - compare, Auto off: "👀 Compare each column with On camera. No match? Drag its photo right to rule it out."
   - witness intro (once per load): "See the glowing purple gem? Match next to it for a note about the camera's animal."
   - The board's idle hint caption queues behind fresh facts. The line pauses behind sheets and in a hidden tab, and an sr-only `[data-teach-live]` region reads the hints aloud.
3. **The columns ask questions, and a progress pill shows each one's gems** (`board-*`). All 66 labels end in "?". Five are reworded to fit two lines: "Dawn & dusk?", "Gives birth?", "Shrub­land?", "Carib­bean?" and "Aus­tralia/NZ?". The system labels now read "On land?", "In fresh water?" and "In the sea?". Each question has an "N/20" pill that fills in its gem's color, where a 4px bar used to be. The digits stay readable as gems land (worst contrast 8.14:1), and the edge ring flashes the gem's color instead.
4. **The grid is roomier on wide screens** (`board-1280x800-*`, `board-1440x900-*`). At lg widths rows are 52px, photos 48px and columns 64px, with the text one step larger. Rows shrink with window height down to 34px. Below 508px of height the witness notes go back to a drawer.
5. **The globe says what to do next** (`globe-*`). It has a "Pick a continent" heading, three emoji per continent and a "Surprise me" ghost button where "Anywhere" was. The globe is tinted and its zoom fits the screen (1.1 / 1.36 / 2.54 at 360x640 / 390x844 / 1280x800).
6. **The top bar uses words** (`topbar-*`). It reads "Animal 1 of 5", then the continent's name, then "27 moves left". Narrow widths drop to the short forms. The gem floors are unchanged.
7. **On phones the status line sits between the grid and the board** (`board-390x844-*`, `board-360x640-*`). The board keeps its height: 390 px at 390x844 and 299 px at 360x640, as in the baseline. The line moved from below the board (top 774) to above it (top 384, board top 436). The field-guide and notes drawers keep 464 / 355 px.

**Tests:** typecheck, lint (with the theme's contrast check) and unit tests all exit 0: 339 pass and 1 todo, of 340, as in the baseline. The E2E went from 1358 checks in the baseline to **1424/1424** in `$M/final-e2e/`. That is 1357 kept checks plus 67 new `ux` checks; the one replaced check is `CHANGED_LABELS`. The new checks were seen failing first in `$M/checks-fail-first/` (49 of 1418 failed). To repeat the run, use the brief's dev-copy block with `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:fresh` (seed 7).

**Reviews:** All three architecture reviews were APPROVE_WITH_CHANGES: Fable with 4 MUST-FIX, Astra with 4 and Gemini with 2, all resolved in the Revision stage. The Astra code review was also APPROVE_WITH_CHANGES. Its MUST-FIX items 1–3, 5 and 6 were fixed in S14–S16. Item 4, freezing the paused line's stage, was rejected; Decisions gives the reason.

**Playtest** (`docs/playtests/2026-12-11-first-play.md`): a first-time player who skips the how-to reaches a first rule-out by following the line at 390x844, 360x640 and 1280x800. One bug turned up (the 360x640 how-to overflow) and is fixed. Left open:
- The scout hint is often skipped in real play, because ordinary matching already scouts animals. This is by design: stages only move forward.
- The witness intro is skipped when a note arrives first. Also by design.
- Long witness notes scroll through the two-line line. This was already so before the mission.
- "Southern Africa?" hyphenates as "South-/ern" but fits.

**For the owner:**
- Astra's SHOULD-CONSIDER, not done: the ticker doesn't remeasure overflow on a resize. If the window narrows to 320 px while a hint is showing, its last line can clip until the message changes.
- Theme gap: the theme has no gem tints, so the pill uses one local `--progress-mix` variable, with no new token.

**Released:** PR #101 merged as `67b19c1f` and deployed 2026-12-11; live `version.txt` shows it, smoke passed. No production content build needed.
