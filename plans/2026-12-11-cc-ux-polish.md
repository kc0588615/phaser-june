---
mission: cc-ux-polish
project: critter-connect
branch: agent/cc-ux-polish
status: active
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
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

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

From `5a7aad79` (baseline). Line numbers are this branch's. Widths were measured in headless Chrome with the repo's fonts (12px, the grid's -0.04em tracking). Globe sizes come from MapLibre 6.16's globe math, which matches the before-shots to within 1px.

### Findings (ranked by impact)

1. **The status line stops teaching after the first move.** In `AnimalGame.tsx:120-131`, `StatusTicker` shows `idle` only through `between`, and `between` holds the latest *event* unless the newest entry is a fact. With no facts, `next()` returns `current` (:130), so the line freezes on the last event. The prompt "Which of these N…" therefore shows only before the first log entry. `between` also stores a node copy (`node: between.current`), so live content goes stale. Fix: an explicit `rest` that is rendered live (item 2).
2. **The idle prompt is duplicated** at `:425` (`status`) and `:514` (`idle`) (DRY). It also counts animals ("these 5"), which the brief forbids for hints. It moves to one `HINT_TEXT` table.
3. **The how-to's primary action is inside its scroll body.** `AnimalSheets.tsx:817` puts `overflow-y-auto` on the whole dialog, so "Let's play" is below the fold at every baseline size. Fix: the title and button sit outside a scrolling body.
4. **The top bar's numbers have no words** (`AnimalGame.tsx:460-477`). "1/5" uses `role="img"` to fake a label, and "moves" doesn't say "left".
5. **Accessible name doesn't contain the visible label (WCAG 2.5.3).** `GlobeScreen.tsx:58` "Anywhere" has `aria-label="Play with animals from everywhere"`. Fixed as part of item 5.
6. **`columnLabel`'s fallback is dead and contradicts the new rule** (`questionMatch.ts:145-147`). Every asked tag has a label, and the fallback strips the "?". The `SHORT_TEXT` comment at `:81` ("columnLabel's fallback") goes stale with it. Fix: the fallback throws, as `categoryOf` does.
7. **The E2E keeps its own copy of the labels.** `CHANGED_LABELS` (`scripts/e2e.mjs:94`) is a hand-kept list of 11 (DRY, and it drifts). Fix: read the real table.
8. **The camera-row count's 4px bar** (`EvidenceGrid.tsx:315`) is always `bg-color-3` and unlabeled. It becomes the gem-tinted pill (item 3).
9. Minor, left alone:
   - `EvidenceGrid.tsx:194` `answered` and `AnimalGame.tsx:303` `answerShown` compute the same rule twice. EvidenceGrid's version has a `review` twist, and new code reuses `answerShown`.
   - The theme's Collapsible `<summary>` classes are copied in `JournalSheet.tsx:90` and `FactsWithSources.tsx:55`. "More tips" makes a third copy. Extracting it is outside this scope; noted for later.
10. **Unit tests pin old labels.** `tests/clueGame/birds.test.ts:34,41` asserts `columnLabel` returns "Feathers" and "Bare skin". These two assertions change with the table so `npm test` stays green. This edits existing assertions and adds no tests.

Fine as is: rules, `useShownOrders`, `globeSpin.ts`, the `window.__globe` hook, and the grid's row math in `globals.css:97-106`. Moving the status line doesn't change that math, because the 56px is already counted in `--ev-reserve` when `roomy`.

### Constraints every item respects

- **Phone height budget.** At 390×844 the board is 390 (top 380); at 360×640 it is 299. The board is `shrink basis-[100vw]` (`AnimalGame.tsx:507`), so any extra height above it shrinks the board. Header `th` heights are 64px normally and 52px when `short`: icon 24 + gap + two label lines (`EvidenceGrid.tsx:246-248`). The corner (top bar) must never be taller than that, except under `narrow`, which already wraps today (about 80px at 320) and stays within the gem floors (`e2e.mjs:842`).
- **`font-data` glyphs.** Its unicode-range (`globals.css:64,72`) covers digits, space, `+ . / ?`, C, `a b e f i l m n o s t u v`, ×, and minus. Words ("Animal", "moves left", "gems") use the body font. `font-data` keeps only numbers ("3/20", "30"). No re-cut.
- **The E2E reads visible text in places.** `__gridFlying` (`e2e.mjs:232`) needs each camera cell's `textContent` to start with `have/`. Place picking (`:662`) matches `ul button` text containing the name. The ticker is found as `button[aria-label="Pause the clue line"]` (`:416`).

### Target design

**1. How-to (`AnimalSheets.tsx` `AnimalHowToPlay`)**
- Dialog becomes `flex-col` with three parts:
  - title (`shrink-0`);
  - body `data-how-body` with `min-h-0 overflow-y-auto`, holding the `<ol data-how-steps>` and `<details data-more-tips>`;
  - footer "Let's play" (`shrink-0`, outside the body).
  The button is in view at every size. At 390×844 and 1280×800 the body must not scroll at all with More tips closed. Estimate: about 630px of the 812 available at 390×844, CompareExample included. **Decision: CompareExample stays in step 1.** If the E2E shows the body scrolling there, move it to the top of More tips. Don't shrink type.
- Three steps (numbers from `rules`):
  1. "Your trail camera caught one of the **{rules.suspects} animals** on the board. Which one? The top row of the grid, **On camera**, shows what the camera found out. Try it:" followed by `<CompareExample/>`.
  2. "Swap gems to make a line of 3. Each picture gem fills its **question** in the On camera row. Fill it to get the camera's answer: **yes** or **no**."
  3. "Make a match next to an animal on the board to see its own answer. If it doesn't match the camera's, that's not the one: **drag its photo** in the grid to the right to rule it out."
- **More tips (decision): native `<details>`/`<summary>`**, drawn like the theme's Collapsible as already used in `JournalSheet.tsx:90`. Summary text is "More tips". Closed by default with no state, and keyboard and screen-reader support come for free.
- More tips holds a `<ul>` of six items. They reuse today's sentences from steps 3-8, minus what moved into steps 2-3. No rule is lost:
  - scouting and pencil
  - highlights and the field guide
  - Auto rule-out, wandering, release and the line gem, plus "Rule out the one caught on camera and it escapes!"
  - naming it, pencil score, `PENCIL_POINTS.sharpAt` / `sharpPencils`, and Sharp eye
  - witness gems (with `rules.suspects`)
  - `rules.moves` / `trailRounds` / `hearts`
- **Key stays `…how-to:v5` (decision).** The rules are unchanged, so returning players needn't see it again. `e2e.mjs:176` and `shots.mjs` are unaffected.

**2. Progress-staged hints (`AnimalGame.tsx`, new pure `src/components/animalBoard/roundHint.ts`)**
- `hintStage(orders: readonly { seen: boolean[] }[], answered: readonly boolean[]): 'match' | 'scout' | 'compare'` is a query:
  - `compare` if some answered order has any `seen[i]`;
  - else `scout` if any order is answered;
  - else `match`.
  `answered` comes from the existing `answerShown`, so a stage changes when the stamp lands. It reads only what the screen shows and is monotonic within a round. A player who scouts before the first answer lands goes straight from `match` to `compare`, which is correct.
- `HINT_TEXT` is the one source for these texts. **Decision on the words**: each is 92 characters or fewer, so two lines at 360px. None names or counts an animal, and none has digits.
  - match: "📷 Which animal did the camera see? Match gems to fill the On camera row."
  - scout: "🔍 Now match gems next to an animal's photo on the board to see its answer."
  - compare: "👀 Compare each column with On camera. No match? Drag that photo right to rule it out."
- **StatusTicker API change.** `idle` and `between` are replaced by `rest: ReactNode` and an optional `onRestRead?: () => void`.
  - `at.node === undefined` means "at rest", and the ticker renders the **live** `rest` prop.
  - `next()` order: unseen fact → pending event → (no facts) rest → otherwise round-robin facts with rest after the last.
  - An event that arrives while a fresh fact is being read is held in a `pending` ref (latest wins) and shown after it. Today it is dropped and resurfaces only through `between`, which no longer exists.
  - `finish()` calls `onRestRead` when the line it is leaving was the rest.
  - Urgent, paused, `keys` and the "Clue n of m" behavior are unchanged.
- `AnimalGame` composes `rest`, first match wins:
  - no session → "Loading animals…";
  - round not playing → `status` (the end message stays, as today);
  - the yellow-box caption while it is the current hint (`hinting && hint.id === hintCaption.current`), so PR #100's caption keeps priority;
  - the witness intro while due (item 7);
  - otherwise `<span data-hint-stage={stage}>{HINT_TEXT[stage]}</span>`.
- `status`'s fallback for a round with no visible log becomes `HINT_TEXT[stage]`. The sr-only live region keeps reading `status`, so it says nothing new beyond round start. Nothing is added where the ticker is hidden: `rest` lives only inside the hidden button.

**3. Column labels and progress pill**
- `COLUMN_LABEL` (`questionMatch.ts:122`) is exported and rewritten. The meaning is the same, every label ends in "?", and the soft hyphens stay.

  | Group | New labels |
  |---|---|
  | Size | `<100 g?`, `0.1–2 kg?`, `>2–30 kg?`, `>30–300 kg?`, `>300 kg?` |
  | Covering | Has fur?, Has spines?, Has scales?, Bony armor?, Has a shell?, Bare skin?, Has feathers? |
  | Diet (clue-audit wording kept) | Only plants?, Only meat?, Mostly bugs?, Plants & animals? |
  | Activity | Mainly by day?, Mainly at night?, Mainly dawn/dusk?, Day & night? |
  | Social, trees | Lives alone?, Lives in pairs?, Lives in groups?, Lives in trees? |
  | Birth, young | Lays eggs?, Has live young?, 1–2 young?, 3–10 young?, Over 10 young? |
  | Lifespan | Under 5 years?, 5–20 years?, Over 20 years? |
  | Systems | On land?, Fresh water?, In the sea? |
  | Habitats | In forests?, In savanna?, In shrub­land?, In grass­land?, In wetlands?, Rocky places?, In caves?, In desert?, Coasts & sea? |
  | Regions | Today's 22 labels plus "?" |

  - **Decision: "In the sea?"** instead of the brief's example "Lives in sea?". It is natural English and the meaning is the same; "Lives in sea?" fits too, if the owner prefers it.
  - Tightest fits at 12px: "dawn/dusk?" 52.5 of 54px on line 2. Line 1 has about 38px after the mark (12px icon + 4px margin).
- `columnLabel(tag)` returns `COLUMN_LABEL[tag]` and throws on a missing tag (fail fast, like `categoryOf`). Fix the `SHORT_TEXT` comment.
- **Pill** (`EvidenceGrid.tsx:313-318`, unanswered and not review). Inside the td:
  - an outer `<span data-pill role="img" aria-label="{have} of {size} gems">`, `rounded-full`, `h-6`, `bg-neutral-2`, with a `control-edge` 1px inset edge;
  - a `motion.span` fill with width `have/size`, background `color-mix(in srgb, ${GEM_COLOR[order.gem]} 40%, var(--neutral-2))`;
  - the visible `font-data` `{have}/{size}` text with `ev-flash` (unchanged, so `__gridFlying` holds).
  - Contrast of neutral-10 text on the fill is at least 13.8:1 in light mode and 5.4:1 in dark mode (worst case: yellow in dark), so above 4.5 in both.
  - The old 4px bar goes. Review keeps its "?".
  - **Theme gap noted:** the theme has no gem tints, so the game's own `GEM_COLOR` palette is reused, as `ev-flash` already does.

**4. Wide grid (`globals.css`, `EvidenceGrid.tsx`)**
- At `lg` only (64rem, where the grid is always in the 460px sidebar), using the existing `lg:` variant. No new custom variant.
- `globals.css` adds `@media (min-width: 64rem) { :root { --ev-row: 52px } }`, so `--ev-photo` is 48. In EvidenceGrid:
  - cols `lg:w-[64px]`;
  - header labels `lg:text-s` with `lg:min-h-[calc(2*var(--line-s))]`;
  - names (`data-name`), "On camera" and counts `lg:text-s`.
- The name column is about 162px. After the 48px photo and gap, about 106px is left for text at 14px, so seed-7's names stay at 2 lines or fewer. At 14px in 64px columns every label still fits: "dawn/dusk?" is about 61px.
- **`md` excluded:** in the 400px column the name text gets about 80px, so names wrap to 3 lines. `md` also covers landscape phones, which can't afford 52px rows.
- The board column and all phones are unchanged.

**5. Globe (`src/components/globe/`)**
- `PlaceList.tsx:17`: the h2 becomes "Pick a continent" (`text-m font-medium text-neutral-10`, not the uppercase label). It is about 8px taller, which fits the roughly 16px spare at 360×640.
- Each row gets `<span data-emoji aria-hidden="true">` after the name. Accessible names and `textContent.includes(name)` still work.
- New pure `placeEmoji.ts`: per continent key, `[scientificName, emoji]` pairs, filtered to the place's `speciesIds` via `PlaceAnimal.scientificName`. A pool change drops an emoji and never shows a wrong one. **Decision (dev copy, 2026-12-11):**

  | Continent | Emoji | Species |
  |---|---|---|
  | Africa | 🦓🐘🦏 | *Equus grevyi*, *Loxodonta africana*, *Diceros bicornis* |
  | Asia | 🐼🐅🦧 | *Ailuropoda melanoleuca*, *Panthera tigris*, *Pongo abelii* |
  | North America | 🦃🐸🐢 | *Meleagris ocellata*, *Agalychnis callidryas*, *Emydoidea blandingii* |
  | South America | 🦜🦥🦦 | *Anodorhynchus hyacinthinus*, *Bradypus variegatus*, *Pteronura brasiliensis* |
  | Oceania | 🦘🦜🐢 | *Dendrolagus goodfellowi*, *Probosciger aterrimus*, *Carettochelys insculpta* |

- **Bigger globe:**
  - The globe `section` gets `bg-color-4-transparent`. The MapLibre canvas is transparent off the disc, as the before-shots show.
  - The phone row stays `42dvh`, so the list still fits at 360×640. Instead, the initial zoom makes the disc about 90% of the box's shorter side.
  - A pure `fitZoom(width, height, lat)` in `Globe.tsx` computes it: f = 1.5·h (fov 36.87°), r = 0.45·min(w, h), R = (r² + r·√(r²+f²))/f, zoom = log2(R·2π·cos(lat)/512).
  - This gives about 1.36 at 390×844 (today 1.1, a 276px disc) and about 2.5 at 1280×800 (a 720px disc, up from 312).
  - It is computed once at `new Map` from the container size. The spin is unchanged: `spinRate` already scales by 2^(1−zoom), so on-screen speed stays the same.
- **"Surprise me"** replaces "Anywhere": `btn btn-ghost px-m`, keeping the Shuffle icon for affordance. `px-m` keeps it about as wide as today's button (about 134px at 360). Its aria-label becomes "Surprise me: animals from everywhere" (fixes finding 5).

**6. Top bar (`AnimalGame.tsx` `corner` → a `TopBar` component in the same file)**
- **One-line rule (decision).** "Animal 1 of 5 · South America" needs about 136px at 12px. The corner has about 78px beside the menu at 360 (about 70 at 352). A full-width bar would cost about 24px of board height at 360×640 and 375×667, and the board-size rule forbids that. So each phrase gets **its own unbroken line** in the corner. This is the closest the brief's "one line at 360px" can get.
- Layout at 352px and up:
  - left column: menu `btn-icon p-xs` (36px) with the hearts (`role="img"`, as today) under it;
  - right column, three `whitespace-nowrap` lines in `text-xs short:text-xxs`:
    1. `data-trail` "Animal {inTrail} of {trailRounds}" in body font;
    2. `data-place` `placeName`, `truncate`, left out when null;
    3. `data-moves` `font-data font-heavy` number (`text-m short:text-s`) plus "moves left" / "move left" in body font.
- Height: 16+16+24 = 56 against 64 normally; 14+14+20 = 48 against 52 when short (`short:pb-zero`, and `short:gap-zero` on the left column).
- **`narrow` (351px and under):** the right column wraps under the menu row as today, showing "1 of 5" and "30 moves". "Animal", the place and "left" become `narrow:sr-only`, so screen readers still get the full text. Height is about 74, within today's about 80.
- The old `@container` / `@max-[9rem]` rule goes.

**7. Phone order and the witness intro**
- In `main`, the DOM order becomes grid div → `StatusTicker` → board `section`. On phones the flex column puts the same 56px above the board, which stays 390 tall (top 436). On `md`/`lg`, grid areas place it as today.
- **Witness intro (decision).** A `clue-board-settled` listener, alongside the existing one at `:240-260`, sets `witnessIntro` from `'no'` to `'due'`. It does this on the first settled grid of the page load that contains `WITNESS_GEM` (`grid.some(col => col.includes(WITNESS_GEM))`) while playing.
  - While due, `rest` is `<span data-witness-intro><Gem className="inline h-4 w-4 text-notes"/> See the glowing purple gem? Match next to it for a note about the camera's animal.</span>`.
  - `onRestRead` (passed only while due) sets it to `'done'`.
  - It never cuts off an event or a fact, it can't be lost to a fast next move, and it comes after the first move, so the 'match' hint is read first.
  - Scope is per page load, with no storage (the owner ruled storage out).
- `startWitness: 1` means round 1's board almost always has one. The board emits no grid at setup, so the first move is the earliest point the page can know.

### Rejected alternatives
- Witness intro via `say()` on settled: the same move's question-start event (also from `say`) arrives about 600ms apart and one cuts the other off.
- Witness intro at round start: it pushes the 'match' hint aside before the kid has moved.
- Full-width top bar row: it shrinks the phone board.
- Re-cutting Open Runde for the new words: not needed, since only numbers use it.
- Emoji from `speciesBadge`: group-level picks repeat (🐦 for every bird, 🐸 for every frog), and it has no 🦜, 🦃 or 🦦.
- Taller phone globe row: it pushes the continent list off-screen at 360×640.
- A `spacious` variant with a height condition: `lg:` is enough (KISS).
- Making the td itself the pill: `rounded-full` on a td across 34-52px rows is fragile, and the td's YES/NO states would need reworking.
- Bumping the how-to key to v6: the rules are unchanged.
- Leaving the ticker as it is and only changing `idle`: the compare hint would almost never show, because a scouted event always becomes `between`.

### Risks
- **Rewriting the ticker's rotation** could regress fact turns, "Clue n of m", or `reviewHidesFacts` (`e2e.mjs:411`). The existing checks cover these, and `pending` keeps today's "event after the fact" behavior.
- **Corner height:** if it ever exceeds the `th` height, the board shrinks. This is guarded by the new corner check plus the board-height and gem-floor checks.
- **Label fit across engines:** "dawn/dusk?" uses 52.5 of 54px in Chrome, and Safari may differ slightly. Fallback per the decision rules is a shorter word with the same meaning.
- **The 'scout' stage only appears if no answered column was scouted first.** The E2E has to steer for it (below). Natural play may legitimately skip it.
- **Globe zoom:** the spin checks (`e2e.mjs:479-660`) use speed ratios, which cancel out. A pinch of +2 from about 1.36 stays under `SPIN_MAX_ZOOM` 5. The release point `[40, globeTop − 20]` (`:677`) is still over the header.
- **Headless emoji:** the VPS Chrome may draw them as boxes, so checks count `[data-emoji]` characters rather than pixels.
- **Nothing dropped** under "board size beats everything". The only deviation is item 6's stacked lines, explained above.

### New E2E checks (write first, see them fail)

| Where in `scripts/e2e.mjs` | Check | Selectors |
|---|---|---|
| §1 after the list loads (`:473`) | h2 text "Pick a continent". A link whose name starts with "Surprise me", `href` ending `/explore/`, inside the viewport at 360×640. Every continent row has ≥ 2 emoji in `[data-emoji]`. | `h2`, `a[href$="/explore/"]`, `ul button [data-emoji]` |
| End of §1 (after `:745`) | From `/`: click the continent row, then Play. The board is ready, the URL has `place=`, and `[data-place]` equals the place's name. | PlaceCard Play button, `[data-place]` |
| §2 after the menu checks (`:806`) | Open the menu's How to play at 390×844, then 1280×800 (`mobile: false`): 3 `li`; "Let's play" rect inside the viewport; `[data-how-body]` scrollHeight ≤ clientHeight; `details[data-more-tips]` not `open`; its text holds scout, pencil, highlight, field guide, Auto rule-out, wander, line gem, It's this one, Sharp eye, witness, `${moves} moves`, `${trailRounds} rounds`, `${hearts} hearts`. | `ol[data-how-steps] > li`, `[data-how-body]`, `details[data-more-tips]` |
| Layout block (`:811-866`) | 390×844: ticker bottom ≤ board top, board height = 390. 360×640: board = 299. | `button[aria-label="Pause the clue line"]`, `section[aria-label="Game board"]` |
| Layout block | Top bar at 390×844, 360×640, 352×720: `[data-trail]` = `Animal 1 of 5`, `[data-place]` = place name, `[data-moves]` matches `/^\d+ moves? left$/`, each line's scrollWidth ≤ clientWidth, corner height ≤ `thead th` height. At 320×720: visible text "1 of 5" and "N moves". | `[data-trail]`, `[data-place]`, `[data-moves]` |
| Layout block | 1280×800 (`sideNotesAt`-style, not mobile): every `[data-handle]` ≥ 44px wide, every `[data-name]` ≤ 2 lines, `headerMisfits(null)` empty. | `[data-handle]`, `[data-name]` |
| Layout block | Each unanswered camera cell's `[data-pill]` `aria-label` = `${n} of 20 gems`, matching its visible `n/20`. | `[data-pill]` |
| Header checks (`:919-930`) | Replace `CHANGED_LABELS` with every value of `COLUMN_LABEL`, read by bundling `src/clueGame/questionMatch.ts` with esbuild (as `run-tests.mjs` does, `write: false`). All fit at `HEADER_VIEWPORTS` plus 1280×800 and all end in "?". Every `FIXED_QUESTION_TAGS` and region tag has a label. Rendered headers end in "?". | as today |
| New block before the round loop (about `:866`) | Fresh `loadBoard()` at 390×844. Before any move, wait for `[data-hint-stage="match"]`. Steer moves (`validMoves`, `nearColorsBy`) that fill one order X without matching X next to a card, until X's answer stamps; wait for `scout`. Then scout X; wait for `compare` (each wait ≤ 2 dwells, about 15s). Stages seen are non-decreasing and cover all three. No hint text contains a suspect name or a digit. `[data-witness-intro]` shows once after the first move and never again on that page. At 375×548 no `[data-hint-stage]` is visible. | `[data-hint-stage]`, `[data-witness-intro]` |
| Round loop (`:1929`) | When `movesLeft === 1`, `[data-moves]` reads "1 move left". | `[data-moves]` |

Docs: update `docs/CLUE_MATCH.md:7` (Anywhere → Surprise me, heading, emoji) and `:8` (how-to steps plus More tips, staged hints, top bar, phone status position, witness intro).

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

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-12-11 04:35 UTC · Baseline: typecheck, lint, unit (339/340, 1 todo) pass; e2e 1358/1358 on dev copy; before/ shots (32) + board height 390 px at 390x844.
- 2026-12-11 04:54 UTC · Architecture: architect wrote findings + target design (hintStage table, StatusTicker rest line, How-to footer + <details> More tips, all labels end '?', top bar stacked lines in corner (board-size rule), lg-only grid sizes, globe zoom fit). No code; nothing dropped.
- 2026-12-11 05:08 UTC · Fable review: APPROVE_WITH_CHANGES, 4 MUST-FIX (idle caption starves stage hints, ticker rest line needs restKey, 5 labels overflow 2 lines, globe shrinks on short phones) → Revision stage.
- 2026-12-11 05:10 UTC · Astra review: APPROVE_WITH_CHANGES, 4 MUST-FIX (caption starves hints, witness detection misses start board/pinned cells, teaching text aria-hidden, compare hint ignores Auto rule-out) → Revision stage.
- 2026-12-11 05:19 UTC · Gemini review: APPROVE_WITH_CHANGES, 2 MUST-FIX (top bar sizing on short: breaks tall narrow phones + wrapped height 86px > gem floors; StatusTicker consumes witness intro behind modals/hidden) → Revision stage.

## Summary
