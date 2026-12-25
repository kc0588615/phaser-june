---
mission: cc-chapter-turtles
project: critter-connect
branch: agent/cc-chapter-turtles
status: active
started: 2026-12-25 06:41 UTC
---

# Mission: Critter Connect's first chapter, turtles and tortoises, with its quiz

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


<!-- Started by the lead for the owner ("start 1 and 2", 2026-12-25):
     mission start critter-connect /srv/critter-ai/agent-state/missions/briefs/2026-12-25-cc-chapter-turtles.md -->

### Goal

Builds 1 and 2 of the animal-group report, live. The report is `/srv/critter-ai/vault/research/critter-connect/animal-groups.md` (vault `main`, `11cd59e`): section 7 for the design, and the turtle parts of sections 1 and 3 to 5.

1. **`/explore/?chapter=turtles`** plays a run of five rounds and three hearts with the 11 turtles and tortoises only. All 11 can come up. Sets are dealt by section 4's rule, and every set asks "Does it live in fresh water?".
2. **After each round**, one line: what was found or got away, and how many of the 11 are found (section 7's words).
3. **The run ends on the chapter review**, won or lost: the *Read* page (three points and the small chart).
4. **Then the quiz:** section 5's three questions, with photo credits and sources. "Done" is saved on the device. The review and quiz open again any time at `/review/?chapter=turtles`.
5. **One chapter file and its check** (`src/clueGame/chapters.ts`, section 7), so a second chapter is data, not new code. The check fails when a claim no longer matches the records or the chapter can't deal; live, such a chapter says it is being updated.
6. **No leak of what a player has found** (M29 in `research/critter-connect/metagame.md`, and the journal's photos, section 7): the game's server and Wikimedia get the same requests with 0, 1 and all animals found.

### Why

The owner wants animal-group chapters to become the game's main mode: learning with a visible path of progress, each chapter ending "read, then quiz". This is the first one he can play. He chose to see it with its quiz.

### Scope

In:
- The chapter dealing, the chapter file and check, the round's line, the review and quiz page, saved progress on the device, the M29 map change and the journal's photo loading.
- E2E for all of it, `CONTEXT.md` terms (*Chapter*, *Chapter review*) and the docs the change makes wrong.

Out:
- The path as the home page, `/globe/`, other chapters, the place question, new species (builds 3 to 5).
- Content: no profile, trait, range or diet edits (the Cheetah, Wild Dog and Jaguar questions are still open, H10 in `handoff/vault.md`). No content build, no database writes.
- The board, the 30 moves, hearts, clues and notes, scoring, and continent mode's behaviour, apart from item 6.

### Definition of done

- Typecheck, lint, `npm test`, build and `npm run e2e:fresh` pass on the final commit; the artifact is in this mission's state folder.
- E2E shows: a won and a lost run both reach the review; the quiz by keyboard and at 390×844; a reload keeps the round, the review step and the quiz step; "done" survives a new visit; old `?place=` and `?seed=` links work as before; an unknown chapter shows an error.
- A script shows that all 11 animals are in the dealt sets and every set asks the lesson's question.
- The time to work out the sets is measured in headless Chrome with CPU throttling and recorded. A real phone is the owner's check.
- After the deploy, both new addresses answer 200 and a run can be played on the live site.
- A handoff item in `handoff/critter-connect.md` asks the owner to play it: the two addresses, what to try, what to judge (is the review clear, are the quiz questions fair, how long does it take to start on their phone), one reply line each.
- The plan's Summary says where the build differs from the report, and what build 3 should know.

### Decision rules

- The report is an AI draft. Check its claims about the code against the code, and keep its meaning if the code has moved.
- **Facts players read must be sourced.** Every line in *Read* and the quiz needs a source that says it. A missing sign never means "no". Look at each photo a question depends on and confirm it shows the feature (for Q1, the legs and toes); if it doesn't, change the question, and say so.
- WCAG 2.2 AA and `GUI.md` apply to the new screens. Board size comes first.
- Nothing about a player leaves the device. No money, ads or accounts.
- Release even though the chapter has no link from the home page: the owner tries it by its address.

### Outside reviews (owner asked for both on this work)

Astra and Gemini both review, at design (the standard Astra and Gemini review stages) and on the finished code: after `## Code review (Astra)`, run `gemini-review --code origin/main <plan>` and record it under `## Code review (Gemini)`. Ask reviewers for better ideas as well as faults. **Don't release without both:** Astra out of usage (exit 3): end with `MISSION_WAIT_ASTRA`. Any other failure of either: log it, retry in a later session, and if only that is left, add a handoff item and end with `MISSION_BLOCKED`.

### Notes

- The research mission's working files are in `/srv/critter-ai/agent-state/missions/cc-animal-groups/` (read them, don't change them): `scripts/report/chapters.json` (chapter definitions), `code/scripts/chapter-deals.ts` and `report-boards.ts` (the dealing rule as tested; section 4 has the commands).
- Section 4's rule gave the turtles 14 sets, each animal in at least 4, in under 0.2 s on this server.
- Sets are listed by number, because today's list has room for one set per animal (section 7).
- About 30 won rounds are needed to meet all 11; that is expected.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer` (run on Opus 5.6: see Decisions)
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

2026-12-25, branch `agent/cc-chapter-turtles` `8ebf2989` = `origin/main` `77ba1f2b` + this plan. `$S` = `/srv/critter-ai/agent-state/missions/cc-chapter-turtles`, `$R` = `/srv/critter-ai/agent-state/missions/cc-animal-groups`.

- `npm install` clean. No migration: the repo has none, and the mission does no DB writes. `.env.local` points at live `phaser_june` (read only here; its "dev copy" comment is stale).
- `npm run typecheck` 0; `npm run lint` 0; `npm test` 371 pass, 0 fail, 1 todo (tracer, known limit); `npm run build` 0 (41 s). Logs `$S/baseline-{typecheck,lint,test,build}.log`.
- `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh`: 1547/1547 checks, 16 min 42 s, seed 7. Anywhere load median 1494 ms, 5239 ms at cpu x4. Artifact `$S/baseline-e2e/`, log `$S/baseline-e2e.log`.
- **Code since the report: none.** It was written against `77ba1f2b`, still `origin/main`. `$R/code` `src/` and `db/content/` equal this branch's (`diff -rq`), so its line links hold.
- **Dealing rule re-run** (`cd $R/code && node scripts/run-typescript.mjs scripts/report-boards.ts ../scripts/report/chapters.json '^Turt'`, 1.8 s with 24 other names): 14 sets, 4 turns, every animal in at least 4, `system:freshwater` in 100%, 1.00 map question a set, split 6 yes / 5 no / 0 no record. Same as section 4. With other names: goal reached 24 of 24. Log `$S/baseline-deals.log`.
- **Live before the change:** `version.txt` = `77ba1f2b`; `/review/?chapter=turtles` 404; `/explore/?chapter=turtles` 200, because the page exists (it has no chapter code yet), so the release smoke must check content, not only status.
- Disk 5.6 GB free.

## Architecture

Checked against `8ebf2989` and the committed content (`tests/clueGame/contentPool.ts`); the live rows get the same check from `npm run content -- check`. Revised once after the three reviews. Paths are repo-relative; `AGS` = `src/components/animalBoard/useAnimalSession.ts`, `Sheets` = `src/components/animalBoard/AnimalSheets.tsx`.

### Findings (by impact)

1. **The globe sends the player's finds to our server.** `src/components/globe/Globe.tsx:172-180`: no request at 0 finds, else `/api/clue-game/ranges/?species=<found ids>`. Contradicts "The rounds you play aren't sent to us" (`src/site/pages/Privacy.tsx`). Fix: one request, no parameter, whatever was found (Target 6).
2. **The journal does too, in five ways; the report names two.** `RangeMap.tsx:15` asks per found animal. `SpeciesPortrait.tsx:17` loads found animals' photos only, `lazy`, so it also shows scrolling. Missed by the report: `RangeMap.tsx:34` loads `world-land.svg` only once something is found; loading all photos but the found ones *first* still leaks by order; and **a visible `<img>` can jump the queue or repeat a failed request even when every photo was asked for first.** Measured in Chrome over HTTP/1.1: with the 81st photo found, the server got it 8th. Fix: rows never ask for anything (Target 6).
3. **Q1 as drafted asks about toes the photos don't show.** I opened each of these at 250 px (a phone) and at about 1000 px or more, and enlarged the feet of the first three.
   - African Spurred Tortoise: a thick, column-like back leg and thick, scaly front legs show, also at 250 px. **The toes don't:** they are in the grass or turned away.
   - Pig-nosed Turtle: front and back legs are wide, flat paddles.
   - Spiny Softshell Turtle, from above: a long neck and small, striped feet, folded. **No webbing and no toes can be made out,** also not in crops of the 1280 px file.
   - Blanding's Turtle: scaly legs with claws, no webbing to be seen.

   So "no webbing between its toes" can't be the reason. Fix: Q1 has three options (Blanding's goes) and asks about the back legs, which do show (Targets 5 and 7). Q2 and Q3 show names, so they rest on no photo.
4. **The review's statements about whole groups aren't ready to cite.** Four pages they need have no entry in `db/content/citations.json`, so they would show without a citation; the report's points name no source for the Eastern Box Turtle not being a tortoise. Fix: Target 7.
5. **A clue can look sourced and not be.** `src/lib/cluePool.ts:18` puts the source's home page where a clue has no page, and 185 of 5398 clues render no citation. In this chapter it hits `birth:eggs` of the two extinct tortoises. Fix: only cited rows prove a claim (Target 1).
6. **The dealer has room for one set per animal.** `AGS:42,73-82,99-103`: `sets: Map<seed id, set>`. Fix: `number[][]`. `[...map.keys()][k]` then `.get()` is the same pick as `[...map.values()][k]`, so continent deals and `?seed=` links don't change.
7. **A saved round doesn't say which mode dealt it.** `savedGame.ts:16-24`, guard at `AGS:119`: a turtle round (`place: null`) would resume in "Surprise me". Fix: Target 3.
8. **No page can scroll by itself.** `src/styles/globals.css:417-422` sets `overflow: hidden` on `html`, `body` and `#__next`. Fix: `/review/`'s `<main>` is its own scroller, as the other two screens own theirs; the global rule stays (Target 5).
9. **The menu's replay text is wrong once the address has `?place=`.** `Sheets:545` says "add ?seed=N". Fix: show the whole address, built in one place.
10. **`critterconnect.org/review/` would be a 404.** `deploy/Caddyfile:18` lists the game's paths. Add `/review /review/*`, and check it in `deploy/check.sh:90,99`.
11. **`useWordsLearned.ts:20-27` overwrites another tab's words** (saves its cached list without re-reading). Out of scope; don't copy it for "done".

**Fine as is:** the rules (`animalBoard.ts`; no version bump), the trail and hearts, `getJson`, the journal's merge, `heldSigns`/`tagOutcome`/`signProblems`, `renderCitation`, the pages router with `ssr: false`. No service worker, and no CSP in `deploy/Caddyfile`. The round-end card opens after the journal has the find (`AnimalGame.tsx:394-403` writes on `end`; `:560` waits for the board).

**Corrections to the report:** all 115 journal photos are 1.58 MB on first open (measured in Chrome, no 429s), not 0.8. Dealing a chapter takes 50-70 ms on this server, against about 255 ms for today's "Surprise me", so phone time is not a risk of its own.

### Target design

**Files.** New: `src/clueGame/chapters.ts` (types and data only), `src/clueGame/chapterRules.ts` (pure functions), `src/lib/pictures.ts`, `src/pages/review.tsx` (like `explore.tsx`, `ssr: false`), `src/components/chapter/{ReviewScreen,QuizQuestion,ChapterNotice}.tsx`, `src/components/chapter/{savedReview,useChaptersDone}.ts`, `src/components/clueGame/SourceList.tsx`, `tests/clueGame/chapters.test.ts`. Deleted: `src/app/api/clue-game/range/`.

#### 1. Chapter file and check

```ts
// chapters.ts. Animals are scientific names; tags are the records' own; pages are urls in `sources`.
/** What cited records must prove: every animal in `of` holds the `yes` tags and provably lacks the `no` tags. */
export interface Claim { of: readonly string[]; yes?: readonly string[]; no?: readonly string[] }
/** Words on screen with all they rest on: claims, and pages for what no tag says. */
export interface Line { text: string; claims: readonly Claim[]; pages: readonly string[] }
/** Proved of the right option, and its opposite proved of every other one. */
export interface Decider { tag: string; is: 'yes' | 'no' }
export interface QuizQuestion {
  ask: string; right: string; wrong: readonly string[]; answer: Decider;
  /** Proved yes of every option: what `ask` says of them all. */
  premise: readonly string[];
  /** Q1's second step. A wrong reason is true of every option (proved). */
  reasons?: { right: Decider & { text: string; pages: readonly string[] }; wrong: ReadonlyArray<{ tag: string; text: string }> };
  /** No names before the answer. `page`: the Commons page of the photo that `alt` describes. */
  photosOnly?: Readonly<Record<string, { page: string; alt: string }>>;
  why: Line;
}
export interface Chapter {
  key: string; name: string; shortName: string; animals: readonly string[];
  /** Every set asks at least one of these. */
  lesson: readonly string[];
  points: readonly Line[];
  chart: { columns: ReadonlyArray<{ label: string; tag: string }>; rows: ReadonlyArray<{ label: string; animals: readonly string[] }> };
  quiz: readonly QuizQuestion[];
  /** A page's word that a whole group lacks a sign. */
  groupNoes: ReadonlyArray<{ group: string; tag: string; page: string }>;
  sources: ReadonlyArray<{ source: string /* registry key */; url: string; says: string /* the words relied on */ }>;
}
export const CHAPTERS: readonly Chapter[];
export const chapterByKey = (key: string | null): Chapter | null; // .find, so `constructor` isn't a chapter
```

The right option is a field, not a position. Nothing in the file repeats what a record says; it states what the words need, and the records prove it. A second chapter is one more object, plus citations for its pages: `lesson` as "any one of" fits all 11 definitions in the research's `chapters.json` (one tag in seven, two in four), and dealt with it they give the report's result (nine reach the goal, two don't, as there). Build 4's "checked continents" is a field to add then, not now.

```ts
// chapterRules.ts
proofOf(chapter, pool, animal, tag): { is: 'yes' | 'no'; sources: Source[] } | null   // null: nothing cited proves either
checkChapter(chapter, pool, book): { problems: string[]; sets: number[][] }            // everything a chapter needs to open
chapterSets(chapter, book): number[][] | null                                          // null: goal not reached
chartCell(chapter, pool, animals, tag): 'yes' | 'no' | string[] | null
lineSources(chapter, pool, claims, pages): Source[]
foundIn(chapter, journal): number
roundLine(chapter, animal, found: boolean, journal): string
```

**`proofOf` is the one answer to "is this true of that animal, and who says so".** The check, the chart and the Sources lists all read it. It counts only clue rows whose page is in `pool.citations`:
- **yes**: a cited row holds the tag, directly or through `heldSigns`.
- **no**, never when any row, cited or not, holds the tag:
  - a trait (`family:`, `system:`…): `tagOutcome` gives a conflict; sources = the cited rows with that prefix;
  - a sign: adding it to one the animal holds makes `signProblems` report a contradiction (no turtle needs this; two of the other ready chapters do), or a `groupNoes` entry covers a group on the animal's record; sources = that row, and the entry's page.
- **A missing sign alone gives null, never a no.**

`checkChapter` reports:
- an animal that isn't in the pool; a claim, answer, premise, reason or wrong reason that `proofOf` doesn't prove for each animal it is about;
- options that repeat or aren't in the chapter; two reasons with one tag; an option with no photo; a `photosOnly` photo that is no longer the one described;
- a chart cell with nothing to show;
- a page used but not in `sources`, with empty `says`, or without a rendered citation;
- no sets from `chapterSets`.

What it can't check: that a page says `says`, that the claims listed are all that the words claim, and what a photo shows. Those are read and looked at by whoever writes the chapter (add to `docs/CONTENT_SOURCES.md`).

**Where it runs:** `npm test` (committed profiles), `npm run content -- check` (live rows; exit 1), and on **both** `/explore/` and `/review/`: the same call, so a chapter that can't be played can't be finished either. About 100 ms on this server (claims 30, sets 70). Not inside `validatePool`: tests run that on tiny pools. **Any problem live:** `console.error` with the list and `ChapterNotice`: "Turtles and tortoises is being updated. Try again soon." Unknown or empty key: "There's no chapter by that name." Both `role="alert"`, with a link to the globe, and unknown keys fetch nothing.

**Tried:** this data shape and check, as a scratch script on the committed content: 0 problems, every chart cell as in section 7. Each of these was reported: a premise false of one option, a premise's record gone, the wrong option given as right, two right options, a wrong reason not shared, a missing sign used as a no, `webbed_feet: no` without its group page, an uncited `birth:eggs`, an uncited row that contradicts a no, a page without a citation, a replaced photo, an animal gone.

#### 2. Dealing

`chapterSets` is the report's tested rule: members by id; for each, `mulberry32(hash32(`${key}:${id}:${turn}`))` draws `max(6, ceil(60%))` of them with it, `pickSuspectSet(…, null)` picks; keep the set if it is new, `dealClues` asks one of the lesson's tags, and at most one question is a `region:`. Stop after the pass with 8 sets and every animal in 3; null after 20 passes. Numbers in one `CHAPTER_DEAL` constant. Reproduced: 14 sets, all ask `system:freshwater`, each animal in 4 to 9.

`AGS` builds `sets = chapter ? checkChapter(…).sets : <today's loop, as an array>`; `deal` indexes the array. Place is null, so region questions work as in "Surprise me". `ANIMAL_RULES.version` stays: no rule changes, and a bump would drop every open save. The deal never reads the journal: no memory across runs (the report's reason: it would give answers away).

**Time:** no worker, no new loading state; "Loading animals…" covers it. E2E reuses the Anywhere timing block (`scripts/e2e.mjs`, 3 loads at x1, 3 at x4) for the chapter and records both. **Continent unchanged:** the final run's rounds (mystery, suspects; seed 7) must equal `$S/baseline-e2e/report.json`'s.

#### 3. Address, saved round, menu

- `?chapter=` wins over `?place=` (then `requested` is null). It works with `?seed=`; seeded games are still never saved. All read once in `useState` initializers, as now. The hook returns `chapter` and `blocked: 'unknown' | 'updating' | null`; `AnimalGame` returns `ChapterNotice` when blocked.
- `SavedGame` gains `chapter?: string | null`; `v` stays 1. Resume needs, besides today's conditions, `(saved.chapter ?? null) === (chapter?.key ?? null)` and, in a chapter, that the suspects are one of today's sets. Saves from before the deploy have no field and still resume in continent mode.
- `placeName` becomes `chapter?.name ?? continent name`; the grid's corner uses `shortName` ("Turtles"; that slot truncates).
- Menu: "Back to the globe" stays `/` until build 3. Replay text: `Seed N · replay these animals at /explore/?chapter=turtles&seed=N` (also right for `?place=`).

#### 4. The round's line and the run's end

In `RoundEndSheet`'s footer, so it shows without scrolling; also appended to `roundEndAnnouncement`. Mid-run it stands above the button; at the run's end it takes the place of "Trail N total" inside the trail box, so the footer grows by a line or two, not by a block. Report's words:
- New: "New in Turtles and tortoises: Pancake Tortoise. 4 of 11 found."
- Again: "Pancake Tortoise again. 4 of 11 found."
- Lost, any way: "The Pancake Tortoise got away. Still 3 of 11 found."

Count = chapter animals in the journal, plus this find. "Again" = `timesSolved > 1`. Both come from the journal, which already has the find when the card opens, so a reload of a finished round gives the same line and nothing new is stored. Continent finds count.

`trail.over` in a chapter, won or lost: the button is a `Link`, "Read the review", to `/review/?chapter=<key>`, and clears the saved review step, so a new run starts at *Read*. The finished round stays saved, so Back returns to its card. Continent mode keeps "New trail" and "Trail N total".

The links between the two pages have `prefetch={false}`: a production `Link` otherwise fetches the other page's script when it scrolls into view, which would tell the server that a run or the quiz ended. It still fetches on hover or touch (`next/dist/client/link.js`): accepted, the player is about to tap and the tap asks the same. The dev server never fetches on view, so E2E can't see a missing `prefetch={false}`.

#### 5. `/review/`

`ReviewScreen` owns the state; `QuizQuestion` is drawn from props. `<main>` is `h-dvh overflow-y-auto` with safe-area padding, one column.

- **Loading:** "Loading animals…"; if the pool fails, the game's "Could not load the animals. Check the connection and reload." (`role="alert"`). Neither is "being updated", which means the content is wrong.
- **State (tab):** `cc:review` in `sessionStorage` = `{ v: 1, chapter, seed, step, picks: Array<{ option: string; reason?: string }> }`; step 0 = *Read*, 1..n = question, n+1 = end. An option is stored as its scientific name and a reason as its tag, never as a place on screen.
- **Order:** `seed` is new per attempt. Options = `shuffled([right, ...wrong], mulberry32(hash32(`${seed}:${i}:options`)))`; reasons the same with `:reasons`. So the right one has no fixed place, and a reload keeps both orders.
- **Restore:** read once, and used only when it fits today's chapter: same key; a whole step in range; picks = the answered questions before this step, plus maybe this one; each option among that question's; each reason among its reasons, and no earlier question without one it needs. Anything else starts at *Read*.
- **Done (device):** `critter-connect:chapters-done:v1` = list of keys. `useChaptersDone(): { done, markDone }`. `markDone` re-reads storage, unions, writes; unknown keys kept; never removed. Parser: rename `parseWords` to `parseStringList` and use it for both. Set when the last question is answered, right or wrong.
- **Flow:** *Read* (points, chart, "Start the quiz") → question → "Next question" → end ("Play a new run", "Read it again", which starts a new attempt). *Read* shows "4 of 11 found" (`foundIn`), and "Done" when done.
- **An unfinished run** of this chapter in the tab (`readSavedGame()`, trail not over): the button is "Back to your run" and clears nothing. Otherwise "Play a new run": `clearSavedGame()`, then `/explore/?chapter=<key>`, as the globe does.
- **Question:** options are buttons in a `role="group"` named by the question. One tap answers; no undo. Then: names on all, "Right answer" / "Your answer" in words plus ✓/✗ (never color alone), `aria-disabled` (not `disabled`, which drops focus), the result, then `why`. Result, right: "Right: that's the African Spurred Tortoise." Wrong: "That's the Pig-nosed Turtle. The right answer is the African Spurred Tortoise."
- **Q1's second step** comes after either answer: "How can you tell?" and the reasons as buttons, marked the same way. A wrong reason gets "True, but of every animal here.", then the right one is marked and `why` shows.
- **Q1 before the answer:** `alt` says what the photo shows, never the name:
  - Tortoise: "On grass, seen from the side: a high, sandy brown shell and thick, scaly legs."
  - Pig-nosed: "Swimming: a smooth, dark shell, a pale underside, and wide, flat paddles for legs."
  - Softshell: "Seen from above: a smooth, olive shell with dark spots, a long neck, and small, striped feet."

  Photos whole (`object-contain`; the tortoise's back leg, which the reason is about, is at the left edge), at least 200 px wide at 390.
- **Credits** under each photo from the start (`PhotoCredit`), outside the button: a link in a button is invalid. The file address contains the species; accepted, the licence needs the link.
- **Focus:** to the step's heading whenever a step shows, first load included, and `<main>` back to its top; to the result (`tabIndex=-1`) after an answer. Tested: with focus on `body`, PageDown doesn't move an inner scroller; with focus on the heading it does. No live region as well, or it reads twice.
- Targets 44 px or more; chart is a real `<table>` with `scope`; it must not scroll sideways at 390.

#### 6. Same requests, whatever was found

**Rule: a sheet or page asks, its rows only draw.** No component that shows a found animal, an answer or a step can make a request.

| Request that varies today | After |
|---|---|
| Globe: `ranges/?species=<found>`, none at 0 | `GET /api/clue-game/ranges/`, no parameter: all 117 maps (about 72 KB compressed). One effect asks once the globe is ready; another draws the found ones |
| Journal: `range/?species=<id>` per find | `JournalSheet` asks for the same `ranges/` address when it opens, found or not, and hands each `RangeMap` its own feature. It gains `areaKm2`; `rangePath(geometry)` in `worldMap.ts` draws `Polygon` and `MultiPolygon`. **Old endpoint deleted** |
| Journal: `world-land.svg`, only with a find; found animals' photos, by scroll, found first | `JournalSheet` calls `loadPictures([world-land.svg, all 115 photos at 120 px in pool order])` when it opens |
| Review: a photo set per saved step (new) | `ReviewScreen` calls `loadPictures` with all 7 quiz photos at 500 px (about 430 KB), in chapter order, whatever the step. Step and "done" are never in an address |

```ts
// src/lib/pictures.ts: the only code that asks for these pictures.
/** Fetches each address not asked for yet, in the order given, once per page load. */
export function loadPictures(urls: readonly string[]): void
/** The picture's `blob:` address; undefined on its way, null if it failed. Never asks. */
export function usePicture(url: string): string | null | undefined
```

- `fetch` to blob, addresses kept for the page's life (1.6 MB), `useSyncExternalStore` for the readers. `SpeciesPortrait` and the quiz photos show a `blob:` address, so showing one can't cause, reorder or repeat a request. Plain `fetch` calls share one priority, so the browser sends them in order.
- **A failed photo stays failed until the page is reloaded:** the emoji badge in the journal, the `alt` text in the quiz, one `console.warn`. Nothing retries, found or not.
- **Checked:** both photo hosts (`thumb.` and `upload.wikimedia.org`) send `Access-Control-Allow-Origin: *` with and without `Origin`, and Chrome fetched one from each to a blob, also when an `<img>` had put it in the cache. No CSP to change. `fetch` also stops sending Wikimedia's own cookies with these photos.
- **Measured** in Chrome against an HTTP/1.1 server (the case that reorders), 115 photos with 0, 1, 5 and 115 found: they arrived in pool order every time, also with 429 and 503 answers. The first design (hidden `<img>`s first) gave the find's place away.

**Not a leak, unchanged:** the round's five photos and the end card's large one (loaded won or lost), a picked place's outline, links the player taps. The place card marks finds with emoji badges, no photos. The deal doesn't depend on finds. These are all the readers of the journal (`GlobeScreen`, `PlaceCard`, `AnimalGame`, `JournalSheet`), plus `ReviewScreen`'s count.

**Proof in E2E:** a fresh browser context (`Target.createBrowserContext`; `openPage` takes an optional id) per case: journal with 0, 1 (a turtle) and all 117; review also with "done" and a saved step. Same path each time: globe with a place picked, game with a fixed seed, journal opened, scrolled to the end, closed and opened again, review.
- **Our server:** every request by CDP (dev-server hot-reload traffic aside); sorted lists equal. This catches found-only fonts too.
- **Wikimedia:** CDP `Fetch.continueRequest({ url })` sends each `*.wikimedia.org` request on to a stub in `e2e.mjs`, so Wikimedia gets none of these. The stub is HTTP/1.1, answers `no-store` with `Access-Control-Allow-Origin: *`, and logs **what it receives**. CDP's own order can't prove this: it showed pool order while the server got the 81st photo 8th.
- Per case: the same requests, sorted; from the journal's opening on, all 115 photos, each once and within 6 places (Chrome's connections per host) of pool order; every portrait's `src` is `blob:`. The stub answers 429 for three photos, one of them the single find: still asked once, and its badge shows. Use status codes, not dropped connections: Chrome itself repeats those a few times, whatever was found.

Endpoint references to update: `AGENTS.md:55`, `README.md:25`, `docs/CLUE_MATCH.md:29,33,50`, `docs/DATABASE_SCHEMA.md:29,168-175`, `docs/DRIZZLE_ORM_GUIDE.md:18-19`, `src/clueGame/worldMap.ts:12`, `.claude/skills/playtest/SKILL.md:21`. The view's `svg_path` column then has no reader: say so in `DATABASE_SCHEMA.md`, leave the view (no DB change).

#### 7. Words and sources

Changed from the report: P1's words, the chart's third heading, Q1's options, reason and explanation.

| On screen | Claims (yes; no) | Listed pages |
|---|---|---|
| **P1** All eleven belong to one order: a shell, no teeth, and eggs laid on land. | all 11: `order:testudines`, `covering:shell`, `toothless`, `eggs_on_land` | SDZ |
| **P2** Tortoises are one family of land animals with unwebbed feet. The other six here live in or beside fresh water, and their feet are webbed. | the 5: `family:testudinidae`, `system:terrestrial`; no `system:freshwater`, `webbed_feet`. The 6: `system:freshwater`, `webbed_feet`; no `family:testudinidae` | ADW-T, SDZ |
| **P3** A flat shell doesn't make a water turtle: the Pancake Tortoise has one. Living on land doesn't make a tortoise: the Eastern Box Turtle, which isn't in the game, does too. | Pancake: `flat_shell`, `family:testudinidae`; no `system:freshwater` | Smithsonian, IN-DNR, ADW-E |
| **Chart** Lives in fresh water? · Webbed feet? · Flat shell: for example. Tortoises (5): no · no · Pancake Tortoise. The other six: yes · yes · Spiny Softshell Turtle, Big-headed Turtle, Yangtze Giant Softshell Turtle. | computed | none |
| **Q1** Which of these is a tortoise, and how can you tell? African Spurred Tortoise · Pig-nosed Turtle · Spiny Softshell Turtle. *Its back legs are thick, like an elephant's.* Wrong: *It has a shell. It lays its eggs on land.* → A shell and eggs on land are true of all three. Thick back legs suit life on land. The other two have webbed feet, for swimming. | answer and right reason `family:testudinidae`; wrong reasons `covering:shell`, `eggs_on_land`; why: the other two `webbed_feet` | ADW-T, SDZ |
| **Q2** Which of these also lives in fresh water? Spiny Hill Turtle · Radiated Tortoise · African Spurred Tortoise. → The other two are tortoises, and all tortoises live on land. | premise `system:terrestrial`; answer `system:freshwater`; why: the other two `family:testudinidae` | ADW-T |
| **Q3** All three have flat shells. Which one lives only on land? Pancake Tortoise · Big-headed Turtle · Spiny Softshell Turtle. → It's a tortoise, and all tortoises live on land. | premise `flat_shell`, `system:terrestrial`; answer no `system:freshwater`; why: Pancake `family:testudinidae` | ADW-T |

- **P1** has no tense, because the Floreana and Pinta Island tortoises are extinct, and says "eleven", not "all turtles". It uses `eggs_on_land`, not `birth:eggs`: that one has no citation for those two.
- **Q1's reason** is what the photo shows and ADW-T says of the family, so its tag is the family's. Webbing is stated only where a record or page carries it (P2, the chart, `why`), never as something to see.
- **Chart cells** come from `chartCell`: all yes, all no, or the names proved yes; with neither, a problem. A column with any names in it gets ": for example" after its label, so silence about an animal doesn't read as "no".

Sources, each page read again on 2026-12-25:
- **ADW-T** `animaldiversity.org/accounts/Testudinidae/` (new): "All are terrestrial and inhabit warm areas"; "Adaptations for terrestrial life include thick, elephantine rear legs, short, web-less feet". Also the `groupNoes` page for `webbed_feet`.
- **SDZ** `animals.sandiegozoo.org/animals/turtle-and-tortoise` (new, key `sdzwa`): "they are in the taxonomic order called Chelonia" (our records say Testudines, and prove the name); "turtles are the only ones that also have a shell"; "Turtles and tortoises don’t have teeth"; "All turtles and tortoises lay eggs, which they bury in soil, sand, or vegetation"; "Tortoises do not have webbed feet"; "Turtles tend to have webbed feet for swimming".
- **ADW-E** `animaldiversity.org/accounts/Emydidae/` (new): "are terrestrial (Terrapene, except T. coahuila)"; "The Emydidae are most closely related to the tortoises (Testudinidae)", so another family. It replaces the *Terrapene carolina* page, which is titled "Florida Box Turtle".
- **IN-DNR** `www.in.gov/dnr/fish-and-wildlife/wildlife-resources/animals/eastern-box-turtle` (new, key `government`): "The Eastern box turtle (Terrapene carolina)"; "is terrestrial, spending most its life on land".
- **Smithsonian** `nationalzoo.si.edu/animals/african-pancake-tortoise` (has an entry): "has a thin, flat shell".

New entries go in `citations.json` (`accessed`, `cite`; ADW's as its "To cite this page" says, the others in the form of that source's entries there).

**How they show:** one closed "Sources (n)" per step (32 on *Read*, 4 to 10 on a question): the listed pages, then the cited pages behind every claim of that step (`lineSources`). SDZ only says turtles "tend to" have webbed feet; the six animals' own pages carry that claim. Extract `SourceList` from `FactsWithSources` (same DOM, so today's checks hold).

**How the pages reach the client:** `CitationData` gains `extra?: ReadonlyArray<{ source: string; url: string }>`, which `poolFromRows` renders into `pool.citations` like any cited page. `contentCitations.ts` exports one `citationData` (registry, pages, the chapters' sources), used by `cluePool.ts` and `tests/clueGame/contentPool.ts`, so `pool.ts` knows nothing of chapters. No content build needed.

#### 8. Tests and docs

`tests/clueGame/chapters.test.ts`: write the ways it can fail first (each case under "Tried" in section 1, plus: sets that miss an animal or the lesson, or have two map questions; a two-tag lesson where only the first tag counts; a saved review that doesn't fit), then the code. It runs `checkChapter` on the committed pool, and broken copies of the chapter must each be reported. `content -- check` prints sets and fewest per animal: that is the brief's script.

`scripts/e2e.mjs`, new blocks: a won run, then a lost run by three wrong names (`__nameIt`), both to the review; every mystery one of the 11 and every round asks the lesson; the line when new, again, lost, and after a reload; the round-end card at 375×548, mid-run and at the run's end (name in view as it opens, line and button whole); the quiz once by keyboard, once by touch at 390×844, with right and wrong answers; the review scrolled to its last control by touch and by PageDown; reload in a round, at *Read*, mid-question and before Q1's reason (same orders, same picks); a saved step that doesn't fit starts at *Read*; "Back to your run" resumes the round; in a context of its own, with the pool changed by CDP `Fetch`: a failed pool shows the load error, and a pool with one claimed record removed shows "being updated", on both pages; "done" after a new visit, and with two tabs; unknown key on both pages; `?chapter=` with `?place=`; a chapter save not resumed in "Surprise me" and the reverse; the Target 6 proof; both timings; screenshots light and dark. `scripts/e2e-fresh.mjs:61` warms `/review/` and `ranges/`. CI's `e2e` job stops at 20 minutes (`.github/workflows/ci.yml:64`) and its last run took 14 min 43 s: raise the limit to 30.

Docs: `CONTEXT.md` gains *Chapter* (a set of related animals with one lesson, played as a trail) and *Chapter review* (*Read*, then the quiz), *Trail* says "from one place or chapter", and *Source* (`:148`) no longer says "No screen shows a trait's source": the chapter review does; `docs/CLUE_MATCH.md`, `docs/CONTENT_SOURCES.md` (writing a chapter), `AGENTS.md` "Where Things Live". `Privacy.tsx`: add "which chapters you've finished" to what stays on the device, and move its `updated` date (`:6`).

Release smoke: `check-live-board.mjs "https://play.critterconnect.org/explore/?chapter=turtles"`, and `/review/` opened in a browser: 200 alone proves nothing, both pages are empty shells.

### Failure modes that matter

| What | Result |
|---|---|
| A content build changes a claimed record, its citation or Q1's photo | `npm test` fails first; live, "being updated" on both pages, continent mode unaffected |
| The pool doesn't load | Both pages say so and how to retry; not "being updated" |
| The browser still has the pool from before the deploy (cached up to 11 minutes) | It lacks the chapter's citations, so "being updated" until a later reload. Only for someone who just played |
| A photo fails or Wikimedia answers 429 | Q1: the description shows as text, still answerable; journal: badge. Not asked again until a reload, for any player |
| Storage blocked | Plays and reviews; nothing kept after a reload |
| A saved quiz no longer fits the chapter | Starts at *Read* |
| Second run in the same tab | "Read the review" clears the old step, or it would open on the end screen |
| Finished run, address opened again | Shows the finished card (as now); a new run is one tap further, on the review |
| Tab open across the deploy | Old globe gets all maps and may draw unfound ones too until a reload; old journal has no maps (404). Both harmless |

### Rejected alternatives

- Precomputed sets in a file, or a web worker: 50-70 ms doesn't need one, and a file would go stale after a content build.
- Keep `range/?species=` and ask for all 117: 117 requests for data one address returns.
- Hidden `<img>`s first, the visible ones from the cache: a visible one can jump the queue or ask again. `fetchPriority="low"` on both kept the order in the first review's test, but only by one browser's rules, and still trusts the cache.
- Proxy photos through our server: moves the leak to us (report agrees). One sheet of all portraits served by us: no leak, but a build step and 115 licences to carry for it.
- `loading="lazy"` for all portraits: order and scrolling would still tell.
- Removing `overflow: hidden` from `globals.css`: changes how the globe and the board behave on phones, for one page that can own its scrolling.
- The review as a sheet in `/explore/`: it must open by its own address without loading the board.
- The step in the address: puts progress in server logs.
- Yes and no lists per tag in the chapter file: a copy of the records; `proofOf` reads them.
- Citations written into `chapters.ts`: a second home for them; the pool already carries them.
- The chapter check inside `validatePool`: breaks its small-pool tests.
- Numbered marks on each point: `FactsWithSources` holds one source per line, and P3 needs three. `says` keeps line-to-source in the data.
- Our own photos per chapter, to keep Blanding's or show the tortoise's toes: a second photo and credit per animal for one question.
- "Done" with dates or scores: nothing reads them.

## Architecture review (Fable)

Reviewer: Opus 5.6 in the architecture-reviewer role; Fable 5.2 was out of usage (resets 11:00 UTC).

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Q1 still fails the brief's photo rule, for the reason Blanding's was dropped.** The right reason says "no webbing between its toes". In the African Spurred photo the toes are in the grass or turned away. In the Spiny Softshell photo one front foot is folded and the others are foreshortened; I couldn't make out skin between the toes at 500 px or in crops of the 1280 px file. Its planned `alt` ("skin between the toes") and the tortoise's "unwebbed" in finding 3 state what the photos don't show. Fix: a reason that is both visible and sourced, such as "Thick back legs and short, round feet" (ADW-T: "thick, elephantine rear legs, short, web-less feet"; SDZ: "their feet are round and suited for walking on land"), and `alt` texts that describe only what shows (softshell: feet held out flat, no thick legs). `webbed_feet: no` then no longer states the reason's text, so `reasons.right` needs a check that fits, such as `family:testudinidae` plus the listed source. Webbing stays in P2 and the chart, where the records carry it.
2. **The chart's "Flat shell" column says "no" by omission.** Beside two columns that read yes/no, a cell with only "Pancake Tortoise" tells the reader the other four aren't flat, and the water row does the same to Blanding's, Spiny Hill and Pig-nosed. Those records are only silent, and the brief says a missing sign never means "no". Not printing the word doesn't fix that. Fix: make the column say it is examples ("Flat shell: for example"), whenever a cell lists names.
3. **P1 is wrong for two of the eleven, and its order claim has no quote.** The Floreana and Pinta Island tortoises are extinct (Red List EX; their own clues say "had no teeth", "laid its eggs"), so "each … lays its eggs" is false. Don't widen it to "all turtles": keep it to these eleven, without a tense, such as "All eleven belong to one order: a shell, no teeth, and eggs laid on land." Also add `order:testudines` to P1's tags (all 11 have a cited clue) and SDZ's order sentence to `says`; SDZ calls the order Chelonia, so the records must carry the name.

MISSED:
1. **`/review/` has no loading or load-failure state.** It needs the pool for photos, names and citations, but neither section 5 nor the failure table says what shows when that request fails. Give it the game's "Could not load…" alert, distinct from "being updated", and an E2E check.
2. **The new line squeezes the round-end card on short phones.** Measured on the live site at 375×548 with a two-line message added to the footer: the scrolling part (photo, name, notes) goes from 221 to 169 px, and from 153 to 101 px at the run's end, where the trail box is there too. Add this size to the E2E and screenshots.
3. **Photo order can still leak, and the planned proof can't see it.** I loaded 115 hidden eager images plus four visible ones with the same addresses in headless Chrome. Over HTTP/1.1 the four visible ones reached the server 7th to 10th instead of 101st to 115th, while CDP's `requestWillBeSent` still listed them in page order. Over HTTP/2 with 100 streams, which is what Wikimedia offers, order held. So the design is sound for a direct connection, but not behind an HTTP/1.1 proxy, and "Wikimedia's also in order" in E2E proves only the page's order.

SHOULD-CONSIDER:
1. (Fault, cheap fix) `fetchPriority="low"` on both the preload images and the journal's portraits kept the order in the same HTTP/1.1 test.
2. (Fault, cheap fix) At the run's end, put the round's line inside the trail box in place of "Trail N total", so the footer grows less.
3. (Better source) For the box turtle, cite ADW's Emydidae page instead of ADW-B. It says in one place that the family is separate and that *Terrapene* is terrestrial (quoted in the research mission's `evidence/s2.md`). ADW-B is titled "Florida Box Turtle", which would puzzle a reader who opens it. Keep IN-DNR for the common name.
4. (Better idea) Show "4 of 11 found" on *Read*, beside "Done". It uses the same journal count, makes no request, and gives the visible progress the owner asked for on the page every run ends on.
5. (Better idea) If the tab holds an unfinished run of this chapter, the review should offer "Back to your run". As designed, someone who opens `/review/` mid-run has only "Play a new run", which clears it. This matters more once build 3 links to the review.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Inconsistent chapter availability (§1).** `/review/` skips dealing validation, allowing completion of an unplayable chapter. Share the full readiness check across both routes.
2. **Incomplete claim validation (§§1, 7).** The schema cannot verify Q3’s flat-shell premise against every option or guarantee the declared first answer is correct. Bind premises, explanations and answers to explicit facts and their citations.
3. **Privacy guarantee depends on browser caching (§6).** Visible portraits can reprioritize requests or retry failed preloads, revealing finds. Give one loader ownership of image requests and failures. Verify receiver-observed ordering and failed loads.

SHOULD-CONSIDER:
1. Snapshot first-find status and count with finished rounds. Another tab can otherwise change restored results.
2. Validate saved quiz steps, answer sequences and reason indices against the current chapter definition.
3. Distinguish review loading failures from invalid chapter content.
4. Explicitly represent unknown chart values to avoid implying unsupported negatives.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **`globals.css` blocks `/review/` scrolling.** [src/styles/globals.css:277-282](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/styles/globals.css#L277-L282) sets `height: 100%; overflow: hidden` on `html, body, #__next`, contradicting §5's "Normal scrolling page" ([plans/2026-12-25-cc-chapter-turtles.md:195](file:///srv/critter-ai/worktrees/cc-chapter-turtles/plans/2026-12-25-cc-chapter-turtles.md#L195)) and clipping `/review/` at 100% viewport height on phones. Both existing screens already lock their own `<main>` ([src/components/globe/GlobeScreen.tsx:48](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/components/globe/GlobeScreen.tsx#L48), [src/components/animalBoard/AnimalGame.tsx:588](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/components/animalBoard/AnimalGame.tsx#L588)); decide explicitly whether to remove global `overflow: hidden` from `html, body, #__next` (verifying mobile overscroll on `/` and `/explore/`) or make `ReviewScreen`'s `<main>` an explicit `h-dvh overflow-y-auto` scroll container.
2. **`chapterProblems` misses uncited template-trait sources.** §1 checks only that a `yes` claim has a *sourced* clue ([plans/2026-12-25-cc-chapter-turtles.md:156](file:///srv/critter-ai/worktrees/cc-chapter-turtles/plans/2026-12-25-cc-chapter-turtles.md#L156)) and checks rendered citations only for `chapter.sources`. Existing checks exempt non-full template traits ([src/clueGame/validatePool.ts:48-57](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/clueGame/validatePool.ts#L48-L57), [tests/clueGame/citations.test.ts:105-108](file:///srv/critter-ai/worktrees/cc-chapter-turtles/tests/clueGame/citations.test.ts#L105-L108); 13 traits across `db/content/animals/*.json` currently have no `citations.json` entry), and live DB reads coalesce null `source_url` to the registry root URL ([src/lib/cluePool.ts:18](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/lib/cluePool.ts#L18)), making uncited clues look "sourced". Require every `yes` claim in `chapterProblems` to match a clue whose `source.url` resolves in `pool.citations`, and have `factSources` pull only from those cited clues (enforces Brief Decision rule 2 and Goal 5).
3. **`Chapter.lesson: string` cannot express multi-tag lessons for later chapters.** [plans/2026-12-25-cc-chapter-turtles.md:134](file:///srv/critter-ai/worktrees/cc-chapter-turtles/plans/2026-12-25-cc-chapter-turtles.md#L134) models `lesson` as one tag, violating Brief Goal 5 ("so a second chapter is data, not new code", [plans/2026-12-25-cc-chapter-turtles.md:27](file:///srv/critter-ai/worktrees/cc-chapter-turtles/plans/2026-12-25-cc-chapter-turtles.md#L27)): 3 of Build 3's 6 other ready chapters (Hoofed mammals, Ant-eaters, Frogs and salamanders) and Build 5's Elephants require *any one* of two lesson tags ([chapters.json:29-33](file:///srv/critter-ai/agent-state/missions/cc-animal-groups/scripts/report/chapters.json#L29-L33), [43-47](file:///srv/critter-ai/agent-state/missions/cc-animal-groups/scripts/report/chapters.json#L43-L47), [93-97](file:///srv/critter-ai/agent-state/missions/cc-animal-groups/scripts/report/chapters.json#L93-L97); [report-boards.ts:69](file:///srv/critter-ai/agent-state/missions/cc-animal-groups/code/scripts/report-boards.ts#L69)). Type `lesson: readonly string[]` now and check `deck.some(c => chapter.lesson.includes(c.tag))`.
4. **Q1's `reasons` shuffle and storage contract is missing.** §5 shuffles `options` from `seed` ([plans/2026-12-25-cc-chapter-turtles.md:197](file:///srv/critter-ai/worktrees/cc-chapter-turtles/plans/2026-12-25-cc-chapter-turtles.md#L197)) but leaves `reasons` ({ `right`, `wrong` }, [plans/2026-12-25-cc-chapter-turtles.md:130](file:///srv/critter-ai/worktrees/cc-chapter-turtles/plans/2026-12-25-cc-chapter-turtles.md#L130)) unshuffled—putting the right reason first every attempt—and leaves `picks[].reason?: number` ambiguous between canonical vs shuffled order. Deterministically shuffle `reasons` from `seed` too, and store the picked reason stably (by canonical index or tag/text, not display slot).

SHOULD-CONSIDER:
1. **SVG hole fill rule in `RangeMap`:** PostGIS `ST_AsGeoJSON` ([db/schema.sql:167](file:///srv/critter-ai/worktrees/cc-chapter-turtles/db/schema.sql#L167)) doesn't guarantee opposite winding for interior rings; when replacing `svg_path` with client `rangePath(geometry)`, handle both `Polygon`/`MultiPolygon` and set `fillRule="evenodd"` on `<path>` ([src/components/clueGame/RangeMap.tsx:36](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/components/clueGame/RangeMap.tsx#L36)) so holes don't fill solid.
2. **Avoid 345+ cold Wikimedia hits in CI E2E:** Target 6's privacy proof opens 3+ fresh browser contexts × 115 uncached Wikimedia thumbnails, while [scripts/e2e.mjs:195-197](file:///srv/critter-ai/worktrees/cc-chapter-turtles/scripts/e2e.mjs#L195-L197) fails the whole run on any third-party `Network.loadingFailed`. Stub/intercept Wikimedia in the privacy-proof contexts via CDP `Fetch` (also letting it test 429/failed-load privacy deterministically without CI rate-limit flakiness).
3. **Keep `pool.ts` decoupled from `chapters.ts`:** Pass chapter sources into `poolFromRows` via an optional `extraSources` field on `CitationData` (supplied by [src/lib/cluePool.ts:24](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/lib/cluePool.ts#L24) and [tests/clueGame/contentPool.ts:13](file:///srv/critter-ai/worktrees/cc-chapter-turtles/tests/clueGame/contentPool.ts#L13)) rather than having `src/clueGame/pool.ts` import `CHAPTERS` directly.
4. **Verify lesson on chapter save resume:** `roundStillFits` ([src/clueGame/animalBoard.ts:276](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/clueGame/animalBoard.ts#L276)) checks saved `orders` rows against `book.traits` but not `chapter.lesson`; check `round.orders.some(o => chapter.lesson.includes(o.tag))` in the chapter restore guard ([src/components/animalBoard/useAnimalSession.ts:119](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/components/animalBoard/useAnimalSession.ts#L119)).
5. **Doc/policy updates missed in §8:** [CONTEXT.md:148](file:///srv/critter-ai/worktrees/cc-chapter-turtles/CONTEXT.md#L148) ("No screen shows a trait's source") becomes false once `/review/` renders `factSources`, and editing [src/site/pages/Privacy.tsx](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/site/pages/Privacy.tsx) requires bumping its `updated` date ([Privacy.tsx:6,55](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/site/pages/Privacy.tsx#L6)).

## Revision notes

MUST-FIX, all taken:
- First review 1 (Q1's photos): reason is now "Its back legs are thick, like an elephant's.", which shows and which ADW-T says; new alt texts and explanation; finding 3 corrected (finding 3, Targets 5 and 7).
- First review 2 (chart's "no" by omission): a column that lists names is headed "Flat shell: for example", set by code, and an empty cell is a problem (Targets 1 and 7).
- First review 3 (P1): no tense, "eleven" kept, `order:testudines` claimed, SDZ's order sentence quoted (Target 7).
- Astra 1 (readiness): one `checkChapter` on both pages, in the tests and in `content -- check` (Target 1).
- Astra 2 (premises, right answer): `right` is a field; `premise`, `answer`, reasons and `why` are all proved through `proofOf`; tried on real content and broken copies (Target 1).
- Astra 3 (image requests): `loadPictures` owns them, portraits show `blob:` addresses, failures stay failed; E2E reads the order at a stub server (Target 6).
- Gemini 1 (scrolling): `<main>` is the scroller, `globals.css` untouched; focus goes to the heading on first load too, or the keyboard can't scroll it (finding 8, Target 5).
- Gemini 2 (uncited clues): only rows with a rendered citation prove or source a claim; P1 uses `eggs_on_land` (finding 5, Targets 1 and 7).
- Gemini 3 (lesson): `lesson: readonly string[]`, any one of; run on all 11 of the research's chapters (Targets 1 and 2).
- Gemini 4 (reasons): shuffled from the attempt's seed, stored by tag (Target 5).

First review, MISSED and SHOULD:
- MISSED 1 (no loading or failure state): taken, with an E2E check (Targets 5 and 8).
- MISSED 2 and SHOULD 2 (short phones): taken; the line replaces "Trail N total" at the run's end, 375×548 is in E2E (Targets 4 and 8).
- MISSED 3 (order over HTTP/1.1): taken; confirmed, and the design and its proof changed (Target 6).
- SHOULD 1 (`fetchPriority="low"`): declined; nothing visible asks any more, so there is no priority to set.
- SHOULD 3 (Emydidae page): taken (Target 7).
- SHOULD 4 ("4 of 11 found" on *Read*): taken (Target 5).
- SHOULD 5 ("Back to your run"): taken; without it the page throws away a run in progress (Target 5).

Astra, SHOULD:
- 1 (snapshot the round's line): declined; a stored count would be out of date the moment another tab finds one, and the journal's is true when read. Only "again" for a first find can differ, and only if two tabs find the same animal.
- 2 (validate the saved quiz): taken (Target 5).
- 3 (load failure apart from bad content): taken (Target 5).
- 4 (unknown chart values): taken, by the heading and the empty-cell problem (Target 7).

Gemini, SHOULD:
- 1 (hole fill): `rangePath` handles both geometry types, taken; `evenodd` declined. Measured on the live maps: 13 of 2741 holes would change, the largest 0.2 square pixels, and today's maps draw the same way.
- 2 (stub Wikimedia): taken, as a stub that receives the requests, because CDP alone reports the wrong order (Target 6).
- 3 (`pool.ts` apart from chapters): taken, as `extra` (Target 7).
- 4 (lesson on resume): declined; a round resumes only on one of today's sets, and its questions were dealt from a set that asks the lesson.
- 5 (`CONTEXT.md:148`, Privacy date): taken (Target 8).

Also new in this revision: `prefetch={false}` on the links between the two pages (Target 4), and the pool cached across the deploy (failure modes).

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

- 2026-12-25, Fable review stage: **Opus 5.6 did this review, not Fable 5.2.** `architecture-reviewer` failed at once on Fable's usage limit (resets 11:00 UTC). Same role run in a fresh Opus 5.6 subagent, as cc-animal-groups did on 2026-12-24, rather than skip or wait. Weaker check: the architect is Opus 5.6 too. The brief requires only Astra and Gemini, both still to come. Not repeated after the reset; the Summary must not call it a Fable review.
- 2026-12-25, for the Revision: lead checked MUST-FIX 1 and 3, both real. Photos opened at 500 px: the softshell's shows no clear webbing, the tortoise's toes are in grass; its thick legs do show. Finding 3's photo claims are wrong there. Floreana (19) is `EX` in its profile, with past-tense clues.
- 2026-12-25, for the Revision: lead read Astra's MUST-FIX items against the design text; all three hold. (1) Target 1 runs `chapterSets` on `/explore/` only; at 50-70 ms the full check is affordable on `/review/` too. (2) Nothing in `QuizQuestion` carries Q3's "all three have flat shells", and the check asks for one option on the answer's side, not that it is the first, which the type says is the right one. (3) Matches the first review's MISSED 3 (HTTP/1.1 reordering, measured) and adds the retry of a failed preload.
- 2026-12-25, for the Revision: lead checked Gemini's four MUST-FIX items against the code; all hold.
  (1) The rule is real but at `globals.css:417-422`, not `:277`. Both existing screens lock their own `<main>`; `ReviewScreen` as its own `h-dvh overflow-y-auto` container touches neither of them.
  (2) Measured on the committed pool: 185 of 5398 clues have no rendered citation, most of them range rows with no page. In this chapter it bites one tag: `birth:eggs` for 19 and 22 (Floreana, Pinta) cites a Britannica page with no entry. Their `eggs_on_land` clues are cited (SDZ), so P1 should use that tag. The other chapter tags tried (order, shell, freshwater, terrestrial, family, webbed feet, flat shell) have a cited row for every holder. So section 1's "every yes below already has a cited clue" holds only if P1 doesn't use `birth:eggs`; the check must require the citation.
  (3) `chapters.json` has four chapters whose lesson is any one of two tags (lines 33, 49, 95, 115).
  (4) `reasons` has no order or storage rule in section 5.
  Of its suggestions: `CONTEXT.md:148` and the Privacy date (`Privacy.tsx:6`) are as stated. `evenodd` is harmless but fixes nothing seen: today's `svg_path` comes from the same geometry and is drawn without it.
- 2026-12-25, Revision: lead re-ran the architect's checks; they reproduce. Check prototype: 0 problems on committed content, all 12 broken cases reported. Lesson list: 9 of 11 researched chapters deal, as in the report. Photo order at a stub HTTP/1.1 server: hidden `<img>`s give a find away (81st photo arrives 7th), `fetch` to blob keeps pool order. Quotes spot-checked in the saved copies of all five pages: there. The three Q1 photos match the new alt texts. Scripts kept in `$S/revision-scripts/` (`node run.mjs check.ts`; `run.mjs` writes to `/tmp/cct-rev/`, create it first).
- 2026-12-25, Revision: accepted for the owner to judge, in the Summary: 32 entries in *Read*'s closed Sources; for up to 11 minutes after a content or chapter change goes live, someone who just played may see "being updated" (old cached pool).

## Log

- 2026-12-25 07:03 UTC: Baseline. Typecheck, lint, unit (371 pass), build, e2e 1547/1547 all green; report's turtle deal reproduced (14 sets).
- 2026-12-25 07:21 UTC: Architecture written; lead spot-checked dealer, globe request, save guard, Caddy paths, CI limit and citation gaps against the code: all as stated. Differs from the report: Q1 loses Blanding's Turtle (photo shows no webbing), 4 pages need citations, two more leaks found (land map, photo order). Plan only, no code; no checks run.
- 2026-12-25 07:31 UTC: Fable review stage, by Opus 5.6 (Fable out of usage): APPROVE_WITH_CHANGES, 3 MUST-FIX (Q1's photos don't show webbing or toes; "Flat shell" column says no by omission; P1's present tense is false for the two extinct tortoises). Plan only; no checks run.
- 2026-12-25 07:33 UTC: Astra design review: APPROVE_WITH_CHANGES, 3 MUST-FIX (same full check on both pages; quiz premises and first answer tied to facts; one owner for journal image loads). Plan only; no checks run.
- 2026-12-25 07:42 UTC: Gemini design review: APPROVE_WITH_CHANGES, 4 MUST-FIX (global CSS stops `/review/` scrolling; a "yes" must have a rendered citation; lesson as a list of tags; order and storage of Q1's reasons). Lead checked all four: real. Plan only; no checks run.
- 2026-12-25 07:59 UTC: Revision: all 10 MUST-FIX items designed in, most suggestions taken, 4 declined with reasons (Revision notes). Lead re-ran the check prototype, the lesson deals and the photo-order test, and looked at Q1's photos: all as stated; corrected one line (`Link` still fetches on hover). Plan only, no app code; no typecheck, lint or E2E run.

## Summary
