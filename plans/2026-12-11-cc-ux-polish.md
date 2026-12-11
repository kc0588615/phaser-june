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
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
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

- 2026-12-11 04:35 UTC · Baseline: typecheck, lint, unit (339/340, 1 todo) pass; e2e 1358/1358 on dev copy; before/ shots (32) + board height 390 px at 390x844.

## Summary
