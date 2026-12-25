---
mission: cc-chapter-turtles
project: critter-connect
branch: agent/cc-chapter-turtles
status: done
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
- [x] Steps: `planner` writes Steps and Verification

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
  - a sign: another sign the animal holds clashes with it by `signProblems`' rules (only the two signs, no traits; never for an unknown or retired sign, see Decisions) (no turtle needs this; two of the other ready chapters do), or a `groupNoes` entry covers a group on the animal's record; sources = that row, and the entry's page.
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

`$S` = `/srv/critter-ai/agent-state/missions/cc-chapter-turtles`, `$R` as in Baseline. "Target n" = Architecture, Target design, section n: it holds the design, the steps don't repeat it. (Q), (C), (D), (B), (E), (A), (S), (K), (L), (R), (W), (CI), (Live) are under Verification. Every step ends with (Q) exit 0, its item checked, a Log line, and one commit of code and plan, pushed.

**How the E2E work is organised.** `scripts/e2e.mjs` has no way to run some blocks only: its env vars are listed at `:14`, and its blocks share one page. So the new checks are functions in files of their own, `scripts/e2e/requests.mjs` and `scripts/e2e/chapter.mjs`, called once each from `main()` after the `app:` block, before `no console errors`. They get what they need as arguments (`browser`, base address, `setUpPage`, `check`, `report`, a screenshot function that takes the tab) and use only browser contexts of their own, so they need nothing from the blocks before. (D) runs one of them alone. Each has a `try/catch/finally` like the `app:` block (`:3535-3621`): a `ran to the end` check, contexts disposed, seconds in the report. Check names start with `requests:`, `chapter:` or `review:`.

- [x] **S1: Prove the leaks first.** The E2E proof of Target 6 for globe, game and journal, red on today's code. No app code.
  - Files: `scripts/cdp.mjs` (`openPage(browser, browserContextId)`; every caller today passes one argument and stays as it is), `scripts/e2e/requests.mjs` (new), `scripts/e2e.mjs` (`screenshot` takes a tab; the call).
  - Cases: nothing found, one turtle found, all 117 found. Path, stub and checks as in Target 6's "Proof in E2E"; the review joins in S6. Start from `$S/revision-scripts/order.mjs` (stub, `Fetch.continueRequest`, contexts).
  - Seed each case's journal with `Page.addScriptToEvaluateOnNewDocument`, so it's there before the first request. Set `Fetch.enable` before the first page too: the game's own five photos also go to the stub.
  - The number of portraits must equal the number of finds, or the `blob:` check passes on nothing. Pick a found turtle that isn't in the seeded round, and let the stub answer 429 for its photo.
  - Add the new tabs to `watched` (`:183`), so their console errors count.
  - Compare font files too. If one is asked for only when something was found, that's a leak Target 6 doesn't name: write it in the Log for S2.
  - Verify: (D). **Must fail:** the same requests at our server (the finds show in `ranges/?species=`, `range/?species=` and `world-land.svg`), the same photos at the stub, all 115 photos in pool order, `blob:` portraits. **Must pass:** `ran to the end`. Log each result; the 429 check may go either way today. If another one differs, find out why before S2. The full suite stays red until S2; no PR is open.

- [x] **S2: Same requests, whatever was found** (Target 6).
  - Files: `src/lib/pictures.ts` (new), `src/app/api/clue-game/ranges/route.ts`, `src/app/api/clue-game/range/` (deleted), `src/clueGame/worldMap.ts`, `src/components/clueGame/{JournalSheet,RangeMap,SpeciesPortrait}.tsx`, `src/components/globe/Globe.tsx`, `scripts/e2e-fresh.mjs:61` (warm `/api/clue-game/ranges/`: only now, today it answers 400 without a parameter), and the endpoint references listed at the end of Target 6.
  - Before deleting the old endpoint, with a dev server up: for all 117 animals the numbers in `rangePath(geometry)` equal those in `range/?species=<id>`'s `path`. Both come from one shape at one decimal (`db/schema.sql:186-187`); GeoJSON's y isn't flipped, the path's is. Log the count.
  - Keep `RangeMap.tsx`'s name: `check-theme.mjs:12` allows literal colours in that file only. `area_km2` is a bigint, so it arrives as text: `Number()`.
  - `SpeciesPortrait` has one user, `JournalSheet`. The round's photos are `SuspectPhoto` (`AnimalCard.tsx:13`) and stay as they are.
  - The journal can open before the pool is there: ask for the pictures when it arrives, found or not. Globe and journal must use the same address string, or `getJson` asks twice.
  - A font found in S1: `JournalSheet` asks for it with `document.fonts.load` when it opens, found or not.
  - Verify: (D), every `requests:` check passes. Then (E): 0 failed; (K) `[]`, (L) same, (R) same; (A) as `e2e-latest`. `git grep -nE "clue-game/range([^s]|$)" -- src scripts docs README.md AGENTS.md .claude` finds nothing. `npm run build` lists `ƒ /api/clue-game/ranges` and no `range`.

- [x] **S3: The chapter file, its rules and its check** (Targets 1, 2 and 7). The one part tested in isolation: failure modes first, then tests, then code.
  - Files: `tests/clueGame/chapters.test.ts`, `src/clueGame/{chapters,chapterRules}.ts` (new), `src/clueGame/pool.ts` (`extra`), `src/lib/contentCitations.ts` (`citationData`), `src/lib/cluePool.ts:24`, `tests/clueGame/contentPool.ts` (keep its exports), `db/content/citations.json`, `scripts/content.ts` (`check` mode, `:145-154`), `docs/CONTENT_SOURCES.md` ("Writing a chapter": what the check can't check).
  - Order: (1) the list under Failure modes, as the test file's header comment, like `citations.test.ts:1-12`; (2) the tests, with `chapterRules.ts` as stubs that throw. `run-tests.mjs` bundles all tests in one call, so a missing module would break every test; (3) see each new test fail; (4) the code.
  - Start from `$S/revision-scripts/check.ts` (data, `proofOf`, the check, the broken cases) and `sets.ts` (`chapterSets`). Run them with `mkdir -p /tmp/cct-rev && node $S/revision-scripts/run.mjs $S/revision-scripts/check.ts`. They use older names (`Pick`, `photos`, `file`) and `x` for texts: take types and names from Target 1, words, sources and `says` from Target 7, `alt` texts from Target 5.
  - Citations: the entry has no "Accessed …" of its own (`renderCitation` throws on one). ADW's lines are `Pecor, K. 2003. "Testudinidae" (On-line), Animal Diversity Web.` and the same for `Emydidae`; the other two follow `sdzwa`'s and `government`'s entries in the file. Check each `says` against its page again.
  - `content -- check` prints one line per chapter: animals, sets, fewest sets per animal, whether every set asks the lesson, problems. Any problem: exit 1.
  - Verify: (Q), 371 old tests and the new ones pass. (C) as listed. `npm run build` 0. No screen changes, so no E2E.

- [x] **S4: Play a chapter** (Targets 2 and 3; `ChapterNotice` from Target 1).
  - Files: `src/components/animalBoard/{useAnimalSession.ts,savedGame.ts,AnimalGame.tsx,AnimalSheets.tsx}`, `src/components/chapter/ChapterNotice.tsx` (new), `scripts/e2e/chapter.mjs` (new), `scripts/e2e.mjs` (the call; the Anywhere timing helper, `:3464`, takes an address).
  - The run's end keeps "New trail" until S7: nothing links to `/review/` before it exists.
  - In `AnimalGame`, `ChapterNotice` returns after every hook. For an unknown key the load effect stops before `getJson`. An empty `?chapter=` is `''`, not null: unknown, not continent mode.
  - A repeatable run that is saved: `?seed=` games never are, so put a save with `seed: 7` and no `chapter` in `sessionStorage['cc:explore:game']`, then open `?chapter=turtles`. The save is dropped and its seed kept (`useAnimalSession.ts:49-50`; `e2e.mjs:2939-2950` does this for continents).
  - The changed pool: CDP `Fetch` at the response stage, `Fetch.getResponseBody`, `Fetch.fulfillRequest`. Use a new context each time (the pool is cached for 60 s and more), and don't add those tabs to `watched`: their `console.error` is expected.
  - E2E: `?chapter=turtles&seed=7`: "Turtles" in the corner; five rounds named right with `__nameIt`, each mystery and suspect one of the 11, each round asks `system:freshwater`; `?chapter=` wins over `?place=`; the menu's address, opened, deals the same round, for the chapter and for `?place=`; unknown and empty key: the alert with a link to the globe, and no `/api/` request; a reload keeps the round; a chapter save isn't resumed in "Surprise me", nor the reverse; a failed pool shows the load error; a pool with one claimed record removed shows "being updated".
  - Timing, two numbers, at x1 and x4, three runs each, in the report: page load to board, as Anywhere has it, and **`checkChapter` itself**, which the brief asks for and the load time hides. Bundle `chapterRules`, `makeBook` and `animalsFromPool` with esbuild, as `importSrc` does (`:99`), import that `data:` address in the page and time the call on the fetched pool. No app code for it.
  - Verify: (D). Then (E): 0 failed; (K) `[]`, (L) same, **(R) same**; (A). Log the timings beside Baseline's 1494 and 5239 ms.

- [x] **S5: `/review/`, the *Read* page** (Target 5 without the quiz; Target 7's points, chart and "How they show").
  - Files: `src/pages/review.tsx`, `src/components/chapter/ReviewScreen.tsx`, `src/components/clueGame/SourceList.tsx` (new), `FactsWithSources.tsx`, `scripts/e2e-fresh.mjs:61` (warm `/review/`), `scripts/e2e/chapter.mjs`.
  - Before writing: `node_modules/next/dist/docs/02-pages/02-guides/lazy-loading.md` and `01-app/03-api-reference/02-components/link.md` (the `02-pages` one is a stub), `GUI.md`, the `graphical-ui` skill.
  - In this step: loading, load error, both notices, points, chart, Sources, "n of 11 found", "Play a new run" / "Back to your run". No quiz button and no "Done" yet, and nothing links here until S7.
  - No new words in `font-data`: its two files hold only some letters (`globals.css:54-56`; "found" has a `d`, which they lack).
  - `SourceList` keeps `details[data-sources]` and `data-source-entry`: `checkSources` (`e2e.mjs:483`) reads them on the round-end card and in the journal.
  - E2E at 390×844 and 375×548: the three points; each chart cell as in Target 7 and "Flat shell: for example"; the count with 0 and 4 found; Sources closed, 32 entries, each with a citation; no sideways scroll; the last control reached by touch and by PageDown; focus on the heading; targets of 44 px or more; "Back to your run" resumes the round, "Play a new run" deals a new one; failed pool, "being updated" and unknown key as in S4. Run axe-core (a dev dependency; `e2e-site.mjs:29-30,180-185` shows how) with `wcag22aa` added to its tags on *Read* and the notice, light and dark: no violations.
  - Verify: (D). Then (E): 0 failed; (K) `[]`; (A). Look at the light and dark screenshots against `GUI.md`.

- [x] **S6: The quiz, "done" and the review's requests** (Target 5's quiz, Target 6's review row, Target 7's questions).
  - Files: `src/components/chapter/{QuizQuestion.tsx,savedReview.ts,useChaptersDone.ts}` (new), `ReviewScreen.tsx`, `src/clueGame/journal.ts:117` (`parseWords` becomes `parseStringList`), `useWordsLearned.ts`, `tests/clueGame/journal.test.ts` (the name), `tests/clueGame/chapters.test.ts`, `scripts/e2e/{chapter,requests}.mjs`.
  - Test first, as in S3: `savedReview.ts`'s restore (F18 to F20). Then its code, then the screen.
  - `useChaptersDone` re-reads storage on every save; don't copy `useWordsLearned.ts:20-27` (finding 11).
  - Only `ReviewScreen` calls `loadPictures`, with all 7 quiz photos through `photoAt(url, 500)`, before the first question shows. `QuizQuestion` only reads.
  - CDP: Enter needs `text: '\r'` (see `jumpToSource`), PageDown is key code 34.
  - E2E: the quiz once by keyboard alone and once by touch at 390×844, with right and wrong answers; Q1 shows no name before the answer, in text or `alt`, and photos at least 200 px wide; result and reasons in words and marks; focus as in Target 5; a reload at *Read*, mid-question and before Q1's reason keeps orders and picks; a save that doesn't fit starts at *Read*; "Read it again" has a new order seed; "Done" after a new visit, and kept when a second tab saves another key; axe on a question before and after the answer and on the end.
  - `requests.mjs`: the path now ends on `/review/`, with two more cases: all found and "done", and nothing found with a saved step. Lists equal to the first case's.
  - Verify: (Q), (D) for both files: every check passes. No full run: no game screen changes. Look at Q1's photos in the screenshots: the tortoise's back leg shows.

- [x] **S7: The round's line, and the run ends on the review** (Target 4). From here the chapter is whole.
  - Files: `AnimalSheets.tsx` (`RoundEndSheet` `:599`, `roundEndAnnouncement` `:588`), `AnimalGame.tsx`, `scripts/e2e/chapter.mjs`.
  - Continent mode keeps its footer, its announcement and "New trail": `e2e.mjs:2889` and `shots/take.mjs:201` look for that button.
  - `AnimalGame` works out the line with `roundLine` and passes text down; the sheet knows nothing of the journal.
  - Links in both directions get `prefetch={false}`. The dev server can't show a missing one; S9 checks it on a production build.
  - E2E: a run won with five right names and a run lost with three wrong ones, both by the button to *Read*; the line when new, again (journal seeded with all 11), lost, and after a reload on the card; the same words in the announcement; a second run in the tab opens *Read*, not the last step; Back from the review shows the finished card. The card at 375×548, mid-run and at the run's end: name in view as it opens, line and button whole. Screenshots light and dark.
  - Verify: (D). Then (E): 0 failed; (K) `[]`, (L) same, (R) same; (A). Log both blocks' seconds and the run's minutes: keep `requests` under 3 minutes, `chapter` under 6, the run under 26. If over, cut waits.

- [x] **S8: The edges: Caddy, live checks, CI, privacy page, docs** (findings 9 and 10, Target 8's docs).
  - Files: `deploy/Caddyfile:18`; `deploy/check.sh:90` (`/review/`) and `:99` (`expect_redirect` for `/review/?chapter=turtles`); `.github/workflows/ci.yml:64` (20 becomes 30); `src/site/pages/Privacy.tsx` (`:6` date, and the finished chapters); `CONTEXT.md` (*Trail* `:9`, *Source* `:147`, the two new terms); `docs/CLUE_MATCH.md`; `AGENTS.md` ("two screens", "Where Things Live"); `README.md:21-25`; `.claude/skills/playtest/SKILL.md` (the chapter and its review).
  - Verify: (Q). `APP_DOMAIN=play.critterconnect.org caddy adapt --config deploy/Caddyfile --adapter caddyfile` exits 0 and its game paths include `/review` and `/review/*`. `bash -n deploy/check.sh` (its new lines can only pass after the deploy). (W): 0 failed, and `/privacy/` shows the new line and date.

- [x] **S9: Production build, PR and CI.**
  - Write `$S/live-run.mjs <base>` on `scripts/cdp.mjs` (outside the repo, as `cc-android-app` did with its probe). Fresh profile, phone size, one `OK` or `BAD` line per check, exit 1 on any BAD, screenshots in `$S`. The release runs the same script on the live site. It checks:
    - `/review/?chapter=turtles` shows the three points and the chart; `/review/?chapter=nope` and `/explore/?chapter=nope` show the notice.
    - A run of five rounds from `/explore/?chapter=turtles`, each named right, ends on *Read* through the button; the quiz answered to the end; "Done" after a reload. Production has no `window.__cc`: read the mystery from `sessionStorage['cc:explore:game']`, `session.round.mysteryId`, and hold and name as `e2e.mjs:241-262` does.
    - Between the run's last card opening and the tap, no request reaches `<base>`; the same between the quiz's end showing and "Play a new run".
    - With those finds, the globe and the journal ask for `ranges/` without a parameter; no address holds `species=`.
  - Run (B), then push and open the PR: `gh pr create --base main --head agent/cc-chapter-turtles`. The body says what changed, gives the plan path, says the mission merges and deploys it at its end, and ends with the attribution line. Don't rebase here; the release does.
  - Run (CI). Its Chrome isn't ours and its database is `phaser_june_dev`, whose content equals live's (compared 2026-12-25: 5398 clues, same hash). A new check that fails there is ours: add a fix step after this one. An old timing check: `gh run rerun <id> --failed` once, then record it.

*Steps S10 to S13 are the four MUST-FIX items of Astra's code review, all checked and real (Decisions). Each ends with (Q); none needs a full (E), the final Verification has it.*

- [x] **S10: Q3 proves "only on land"** (code review 1).
  - Files: `tests/clueGame/chapters.test.ts` (F28, first, seen red), `src/clueGame/chapters.ts:149-160`.
  - Fix: Q3's `why` claim on the Pancake Tortoise also gets `no: ['system:marine']`. No new rule. Its proof is already there: the IUCN row that lists its systems.
  - Verify: (Q); (C) 0 problems, 14 sets.

- [x] **S11: A photo still loading shows its description** (code review 2).
  - Files: `scripts/e2e/chapter.mjs` first, `src/components/chapter/QuizQuestion.tsx` (`OptionPhoto`).
  - Fix: the description is visible until the picture is there, not only after it failed. Q2 and Q3 show names, so theirs stay empty.
  - E2E: hold one of Q1's photos back (CDP `Fetch`, a context of its own): its description is visible, inside its box, at 390×844 and 375×548, with no name in it; let it go: the picture replaces the text.
  - Verify: red before the fix, then (D) for `chapter.mjs` with 0 failed. Look at the held-back screenshot.

- [x] **S12: Finds and "Done" last the visit when the device can't be written** (code review 3).
  - Files: `scripts/e2e/chapter.mjs` first, `src/lib/deviceStorage.ts`, `useJournal.ts`, `useChaptersDone.ts`.
  - Fix (changed while building, see Decisions): `writeDevice` keeps the text in a module `Map` when `setItem` throws, and drops it when a later write works; `readUnsaved` returns it. Journal, records and finished chapters merge it with what storage holds, by max and min or as a set, so nothing counts twice.
  - E2E: a context where `localStorage.setItem` throws (`sessionStorage` works): find an animal, end the run, "Read the review": "1 of 11 found", not 0; quiz to its end, "Play a new run" and back to the review in the app: still "Done", count kept.
  - Verify: red before the fix, then (D) for `chapter.mjs` and `requests.mjs`, 0 failed.

- [x] **S13: A quiz photo without credit, licence or page closes the chapter** (code review 4).
  - Files: `tests/clueGame/chapters.test.ts` (F29, first, seen red), `src/clueGame/chapterRules.ts:95-99`.
  - Fix: in `questionProblems`, an option's photo with a blank `credit`, `license` or `page` is a problem that names the animal. `poolFromRows` turns a missing one into `''`, or the page into the file's address (`src/clueGame/pool.ts:102`), so a page equal to `url` counts as missing.
  - Verify: (Q); (C) 0 problems. Then push and (CI) green; next unit: Gemini's code review.

- [x] **Verification:** the whole list below on the final commit, the artifact in `$S/final-e2e/`, the Summary, `status: done`. **Not before both code reviews are in this file:** if `## Code review (Astra)` or `## Code review (Gemini)` is empty or missing, that review is this session's unit instead (rule 6, and the brief's "Outside reviews" for what to do when one is unavailable), and this item stays open. Fix steps from a review go above this item.

## Verification

E2E first. No unit tests are written after code: S3 and S6 write theirs from the list under Failure modes, before the code. One heavy job at a time: (B), (D), (E), (W). From the repo root, with `S=/srv/critter-ai/agent-state/missions/cc-chapter-turtles`.

- **(Q)** `npm run typecheck` and `npm run lint` side by side, then `npm test -- --test-concurrency=2` (74 s, not 110): exit 0. After a route is deleted, run `npx next typegen` first, or typecheck reads its old types. Baseline's tests: 371 pass, 1 todo; after S3 and S6 also `chapters.test.ts`'s, 0 fail.
- **(C) The brief's script:** `npm run content -- check`. Exit 0, 0 errors, and for the chapter: 11 animals, 14 sets, every animal in at least 4, every set asks `system:freshwater`, 0 problems. It reads the live database only: `check` does three SELECTs (`src/lib/cluePool.ts:14-23`) and the rest in memory. Never run `build`.
- **(D) New checks alone,** 2 to 9 minutes: right after `const screenshot`'s closing line in `main()` (`scripts/e2e.mjs:430`), add the call you're working on and `return;`, for the run only, then (E)'s command. The `finally` still closes Chrome and the report is written as usual. Take both lines out before the full run and the commit.
- **(B) Production build and `live-run`.** Port 3100 is kept for this; check it's free first.
  ```
  ss -ltn | grep -q ':3100 ' && echo 'port 3100 busy'
  npm run build > /tmp/cct-build.log 2>&1; echo "build exit $?"; tail -22 /tmp/cct-build.log
  (setsid npx next start -p 3100 > /tmp/cct-serve.log 2>&1 &)
  timeout 60 bash -c 'until curl -sfo /dev/null http://localhost:3100/api/places/; do sleep 1; done'
  CHROME_PATH=$HOME/.local/bin/chrome-nosandbox node "$S/live-run.mjs" http://localhost:3100; echo "exit $?"
  fuser -sk 3100/tcp
  ```
  Build exit 0; routes `○ /review`, `ƒ /api/clue-game/ranges`, no `/api/clue-game/range`. Every `live-run` line `OK`.
- **(E) Full E2E,** about 17 minutes at Baseline, up to 26 with the new blocks: Bash timeout 2 700 000 ms. Database from `.env.local`, read only.
  ```
  CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:fresh > /tmp/cct-e2e.log 2>&1; echo "exit $?"; tail -20 /tmp/cct-e2e.log
  ```
  Exit 0 and "n/n checks passed". Exit 1 without that line means the server failed: `tail .next-e2e/server.log`. Seed 7 is the default; the same command repeats the run.
- **(A) Save the artifact.** Steps use `e2e-latest`, the final run `final-e2e`, after which `e2e-latest` goes. At most two folders in `$S`: `baseline-e2e` and one more. `baseline-e2e` is what (K), (L) and (R) compare with, also when the release runs them again after its rebase, so it goes only once `## Release` says `Result: done`. `final-e2e` stays.
  ```
  name=e2e-latest; run=$(ls -1d e2e-artifacts/*/ | tail -1)
  rm -rf "${S:?}/${name:?}" && mkdir -p "$S/$name" && cp -r "$run". "$S/$name/" && cp /tmp/cct-e2e.log "$S/$name/run.log"
  ls -1d e2e-artifacts/*/ | xargs -r rm -rf
  ```
- **(S) Counts, failures and time:**
  ```
  node -e 'const r=require(process.argv[1]);const f=r.checks.filter(c=>!c.ok);const by=p=>{const a=r.checks.filter(c=>c.name.startsWith(p+":"));return `${p}: ${a.length} (${a.filter(c=>!c.ok).length} failed)`};console.log(`${r.checks.length} checks, ${f.length} failed; ${["requests","chapter","review"].map(by).join("; ")}; run ${((new Date(r.finishedAt)-new Date(r.startedAt))/60000).toFixed(1)} min`);for(const c of f)console.log("  FAIL "+c.name.slice(0,140))' "$S/$name/report.json"
  ```
- **(K) Baseline check kinds a run lacks:** must print `[]`.
  ```
  node -e 'const k=n=>n.replace(/\d+/g,"N");const [a,b]=process.argv.slice(1).map(f=>new Set(require(f).checks.map(c=>k(c.name))));console.log([...a].filter(x=>!b.has(x)))' "$S/baseline-e2e/report.json" "$S/$name/report.json"
  ```
- **(L) The continent game's layout:** must print "same".
  ```
  node -e 'const p=f=>{const l=require(f).layout;return JSON.stringify({phone:l.phone,small:l.small,sizes:l.sizes,order:l.order,rows:l.narrow.rows,board:l.narrow.board})};const [a,b]=process.argv.slice(1).map(p);console.log(a===b?"layout sizes: same":`layout sizes DIFFER\nbase ${a}\nrun  ${b}`);process.exit(a===b?0:1)' "$S/baseline-e2e/report.json" "$S/$name/report.json"
  ```
- **(R) Continent rounds as before,** mystery and suspects, seed 7: must print "same". If a content build went live since Baseline, both can differ: then compare with a run of `origin/main`.
  ```
  node -e 'const p=f=>JSON.stringify(require(f).rounds.map(r=>[r.mystery,r.suspects]));const [a,b]=process.argv.slice(1).map(p);console.log(a===b?"rounds: same":`rounds DIFFER\nbase ${a}\nrun  ${b}`);process.exit(a===b?0:1)' "$S/baseline-e2e/report.json" "$S/$name/report.json"
  ```
- **(W) The website:** `npm run site:build`, `npm run site:serve` in the background (port 3101), `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:site`: exit 0, 0 failed. Then `fuser -sk 3101/tcp`, and take its `*-site` folder out of `e2e-artifacts/` before the next (A).
- **(CI) The PR's jobs:**
  ```
  n=$(gh pr view agent/cc-chapter-turtles --json number -q .number)
  gh pr checks "$n" --watch   # "no checks reported": wait 30 s and run it again, up to 5 times
  id=$(gh run list --branch agent/cc-chapter-turtles --workflow CI -L 1 --json databaseId -q '.[0].databaseId')
  gh run view "$id" --json jobs -q '.jobs[] | "\(.name) \(.conclusion) \(.startedAt) \(.completedAt)"'
  rm -rf /tmp/cct-ci && gh run download "$id" -n e2e -D /tmp/cct-ci   # then (S)'s script on /tmp/cct-ci/e2e-artifacts/*/report.json
  ```
  `check` passes (it also validates the Caddyfile in Docker); `e2e` passes in under 30 minutes, 0 failed `requests:`, `chapter:` and `review:` checks.

**Final run must show,** against the brief's Definition of done:

| Definition of done | Shown by |
|---|---|
| Typecheck, lint, tests, build and E2E pass on the final commit; artifact in the state folder | (Q), (B), (E) with (S) 0 failed, `$S/final-e2e/` (`report.json`, screenshots, `run.log`); (CI) green on the pushed commit |
| Won and lost runs reach the review; quiz by keyboard and at 390×844; reload keeps round, review step and quiz step; "done" on a new visit; old links work; unknown chapter shows an error | `chapter:` and `review:` checks (S4 to S7); old links: (K) `[]`, (L) and (R) same |
| All 11 dealt, every set asks the lesson | (C); on screen, the `chapter:` round checks |
| Time to work out the sets, in throttled Chrome | `report.json`: `checkChapter` and load to board at x1 and x4 (S4). Copy both to the Summary, with "a real phone is the owner's check" |
| Same requests with 0, 1 and all found (Goal 6) | `requests:` checks; (B)'s `live-run` for prefetch |
| Both addresses 200 and a run played live | (Live), at the release |
| Handoff item | (Live), last point: written by the release session |
| Summary: differences from the report, what build 3 should know | This session. Differences: Revision notes and Decisions. Build 3: the menu's "Back to the globe", "checked continents" (Target 1), sets dealt with no memory across runs, 32 entries in *Read*'s Sources, "being updated" for up to 11 minutes after a content change. Say that the first design review was by Opus 5.6, not Fable |

- **(Live) Release smoke** for the Release unit, after `deploy critter-connect`; record it under `## Release`.
  ```
  P=https://play.critterconnect.org; export CHROME_PATH=$HOME/.local/bin/chrome-nosandbox
  curl -s $P/version.txt
  for u in "/explore/?chapter=turtles" "/review/?chapter=turtles" /api/clue-game/ranges/ "/api/clue-game/range/?species=1"; do curl -s -o /dev/null -w "%{http_code} $u\n" "$P$u"; done
  curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" "https://critterconnect.org/review/?chapter=turtles"
  curl -s https://critterconnect.org/privacy/ | grep -o 'Last updated[^<]*\|chapters you[^<]*'
  node scripts/check-live-board.mjs "$P/explore/?chapter=turtles"
  node "$S/live-run.mjs" $P
  ```
  - `version.txt` is the merge commit; `deploy/check.sh`, which the deploy runs, printed no `BAD`, and `OK` for `/review/` on play. and its redirect on the apex.
  - 200, 200, 200, 404; then `308 https://play.critterconnect.org/review/?chapter=turtles`; the privacy page's new date and line.
  - Both scripts all `OK`: the board drawn in a browser, a run played to the review, the quiz to "Done", no `species=` in any address. The 200s alone prove nothing: both pages are empty shells.
  - "Being updated" right after the deploy in a browser that had the old pool is expected for up to 11 minutes; `live-run` uses a fresh profile, so there it's a failure.
  - A failure: rule 8's revert path.
  - **Then, only when all of it passed, the release session writes the owner's item** in `/srv/critter-ai/handoff/critter-connect.md`, under Open, in `~/AGENTS.md`'s format. The runner pushes it to his phone at once, so not earlier. H47 is the highest on 2026-12-25; take the next free number. Title: `Play the first chapter: turtles and tortoises`. `Blocks: nothing yet`. Steps: (1) on the phone, open `https://play.critterconnect.org/explore/?chapter=turtles` and count the seconds until the board shows; (2) play a run of five, or lose three hearts, and tap "Read the review"; (3) read the page, take the quiz, get one answer wrong on purpose; (4) open `https://play.critterconnect.org/review/?chapter=turtles` again and see "Done". Your reply, one line each: `Phone and seconds to start:`, `Is the line after each round useful:`, `Is the review clear:`, `Are the three quiz questions fair (which one isn't, and why):`, `Anything broken or confusing:`. Check it with `grep -n 'Status: waiting on you'`, and add its number to `## Release` and the Summary.

### Failure modes (S3 and S6, written before the code)

Each must be reported, or refused, by a test in `chapters.test.ts`. The committed content must give 0 problems.

- F1 a premise false of one option. F2 a premise's record gone. F3 the wrong option given as right. F4 two right options. F5 a wrong reason that isn't true of every option.
- F6 a missing sign taken as a no. F7 `webbed_feet: no` without its group page. F8 a claim proved only by an uncited row (`birth:eggs`, ids 19 and 22). F9 an uncited row that contradicts a proved no.
- F10 a chapter page without a rendered citation, not in `sources`, or with empty `says`. F11 a photo that isn't the one described, or none. F12 an animal gone from the pool.
- F13 options that repeat or aren't in the chapter; two reasons with one tag. F14 a chart cell with nothing to show.
- F15 sets that miss an animal, or have it in fewer than 3. F16 a set that doesn't ask the lesson, or has two map questions. F17 a two-tag lesson where only the first tag counts; a chapter that can't reach the goal gives null, not a short list.
- F18 a saved review of another chapter, version or shape. F19 a step out of range, or not a whole number. F20 picks that don't match the step: one missing, one too many, an option of another question, an unknown reason, an earlier question without its reason. Each starts at *Read*.
- F21 `chapterByKey('constructor')` or `('')` finds a chapter. F22 the round's line has the wrong count or word when new, again or lost, or counts animals outside the chapter.
- Added in S3, before its code: F23 a misspelt or retired sign "proved" missing. F24 a proof that credits a page that doesn't show it, twice, or without a citation. F25 a chapter page with an entry but no citation in the pool, or an unknown source key that breaks the pool.
- From the code review, tests before the fix: F28 (S10) "lives only on land" said of an animal whose records add the sea. F29 (S13) a quiz photo with no credit, licence or page.

### Risks

- **Real Wikimedia limits in the main run.** Every journal the old blocks open now asks for all 115 photos. `<img>` hid a 429, but `fetch` turns one without CORS headers into a failed load, which `no failed requests` counts. If that shows up here or on CI, let that check pass over failed loads from `*.wikimedia.org` only, as it did in effect before, and record it under Decisions. `requests:` proves our part on the stub.
- **A found-only font.** Target 6 has no row for one; S1's comparison shows it and S2 fixes it.
- **CI time.** 14 min 43 s before, plus up to 9: under the new 30. If it goes over, cut waits, don't raise it again.
- **Content changes on `main` meanwhile** can make the chapter "being updated". (Q) fails first; the release re-runs everything after its rebase.
- **The photo hosts change a file.** The check knows a photo by its Commons page, not its pixels: someone can upload a new version under the same page. Only a look tells; accepted.

## Code review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. `src/clueGame/chapters.ts:149–157` — Q3 proves terrestrial and excludes freshwater, but ignores marine habitat. Adding `system:marine` to the Pancake Tortoise still passes validation with eight sets. Explicitly exclude marine.
2. `src/components/chapter/QuizQuestion.tsx:57–60,100–107` — Pending photos leave blank, selectable Q1 answers. A stalled request makes an irreversible answer a blind guess. Show descriptions while loading.
3. `src/components/chapter/ReviewScreen.tsx:98–104` — With localStorage writes blocked, navigating to review loses the run’s in-memory finds. Preserve progress across client-side navigation.
4. `src/clueGame/chapterRules.ts:95–99` — Missing photo credits and licenses pass validation. Reject incomplete attribution.

SHOULD-CONSIDER:
1. `src/components/animalBoard/savedGame.ts:36–38` — Share resume validation with gameplay so stale saves never offer an unusable “Back to your run.”
2. `src/components/animalBoard/useAnimalSession.ts:135` — Reloading changes subsequent deals, contradicting the replay promise. Seed 7 produces round-two mystery 1 after reload versus 21 uninterrupted.
3. Add regression coverage for the four defects above.
4. Reviewed `agent/cc-chapter-turtles` at `a3d92988` against cached `77ba1f2b`. Fetch blocked, freshness unverified. All 29 chapter tests passed in memory. Existing E2E artifact reports 1801/1801 passed.

## Code review (Gemini)

VERDICT: APPROVE

MUST-FIX: none

SHOULD-CONSIDER:
1. [chapterRules.ts](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/clueGame/chapterRules.ts#L99) & [QuizQuestion.tsx](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/components/chapter/QuizQuestion.tsx#L55-L61): check that `photosOnly[option]?.alt.trim()` is non-empty in `chapterProblems` (and gate pre-answer name visibility on `!photosOnly` rather than `!described`), so a future chapter with a blank `alt` cannot silently spoil the animal's name before answering.
2. [ReviewScreen.tsx](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/components/chapter/ReviewScreen.tsx#L42): guard `writeReview(review)` on `pool` being loaded (not `blocked`/`failed`), so opening a broken or offline chapter in Build 3+ won't overwrite another chapter's in-progress `cc:review` save.
3. [ReviewScreen.tsx](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/components/chapter/ReviewScreen.tsx#L31-L34): once Build 3 adds multiple chapters, key `ChapterReview` by the router query (rather than reading `urlParam('chapter')` once in `useState`) so client-side navigation between `/review/?chapter=a` and `/review/?chapter=b` resets state cleanly.
4. [AnimalSheets.tsx](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/components/animalBoard/AnimalSheets.tsx#L629): default `parseFloat(getComputedStyle(scroller).scrollPaddingBottom) || 0` so a future CSS change to `auto` cannot turn `bottom` into `NaN` and disable scroll-into-view.
5. [explorePath.ts](file:///srv/critter-ai/worktrees/cc-chapter-turtles/src/lib/explorePath.ts#L8): omit the trailing `?` when `params.toString()` is empty so `explorePath({})` returns `/explore/` instead of `/explore/?`.

## Release

- **Before the merge:** `origin/main` still `77ba1f2b`, so the rebase had nothing to do. Full Verification again on `75e1f623`: (Q) typecheck, lint 0, 402 pass, 1 todo; (C) 14 sets, 0 problems; (B) build 0, `live-run` 24 of 24; (E) 1827/1827, (K) `[]`, (L) and (R) same; (W) 444/444. CI run 51799755023: `check` and `e2e` pass.
- **Merge commit:** `f67de2cdc51242202a5afc09a94d7fbf67ae0349` (PR #108).
- **Deploy:** exit 0, every `check.sh` line `OK`. Last line: `deploy critter-connect: live at https://critterconnect.org`. `version.txt` is the merge commit.
- **Smoke:** `/explore/?chapter=turtles`, `/review/?chapter=turtles` and `/api/clue-game/ranges/` 200; the old `/api/clue-game/range/` 404; `critterconnect.org/review/?chapter=turtles` 308 to the game with its query; privacy page has the new date and line. In a browser: board drawn, and `live-run` 24 of 24 OK: a run of five to the review, the quiz to "Done", no `species=` in any address. Shots of the run's last card and question 1 looked at.
- **Logs**, in `/srv/critter-ai/agent-state/missions/cc-chapter-turtles/`: `deploy.log`, `live-run-live.log`, shots `live-run/play.critterconnect.org/`, E2E `release-e2e/`.
- **Owner's item:** H48 in `handoff/critter-connect.md`. No production content build needed: no profile changed, and the four new citations ship in the app (all four are in the live pool).

Result: done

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
- 2026-12-25, S2: **7 of 117 journal maps change by up to 0.3 degrees** (about a third of a pixel on a phone), so S2's "equal for all 117" can't hold. Not `rangePath`: 110 are number for number the same, the 7 have the same count of rings, and `lon`, `lat` and area match for all 117. The view simplifies each shape twice, once per column, and PostGIS doesn't repeat itself exactly (`db/proposals/06-traced-ranges.sql:230-232` measured the same: 7 of 78, up to 0.23). Globe and journal now draw the same shape.
- 2026-12-25, S2: **two changes to the E2E, neither loosens a check.** The first full run failed one: with 1 found, photos 3 and 4 of 115 reached the stub 57th and 58th (asked once each; neither was the find). Cause: Node closes a connection after 6 idle seconds, and when the journal opens just then Chrome sends those photos again, behind the rest. Tried side by side, 15 waits around 6 s each: moved in 2 with Node's default, in 0 with connections kept. So the stub keeps them. And the finished game page goes blank before the blocks with files of their own: left running, it made `requests` take 210 s, now 69 s.
- 2026-12-25, S3: **a hole in the check's prototype closed.** It took any extra `signProblems` message as a clash, so a misspelt sign (`web_feet`) or a retired one was "proved" missing, and a sign ruled out by a trait would have credited unrelated rows. Now only an active sign that clashes with a sign the animal holds counts as a no; a clash with a trait proves nothing (stricter; the turtles need neither, other chapters not tried).
- 2026-12-25, S4: three small choices. (1) `blocked` is a yes/no, not `'unknown' | 'updating' | null`: `ChapterNotice` takes the chapter, and none means unknown. (2) `src/lib/explorePath.ts` builds the game's address for the menu **and** the globe's Explore button, so `?place=` now shows `continent:africa`, not `continent%3Aafrica`; same game. S5's "Play a new run" uses it too. (3) `checkChapter`'s timing runs on an empty page of ours with the pool fetched there, so each run is cold and nothing else is running.
- 2026-12-25, S5: five small choices. (1) "Back to the globe" stands at the top of the review: Target 5 names no way out, and the installed app has no browser bar. (2) The chart's cells count as claims for Sources: its "flat shell" names rest on a page no point cites (31 pages without, 32 with, as Target 7 says). (3) "Play a new run" comes before Sources, so opening 32 entries doesn't push it away; S6's quiz button goes above it. (4) Sources' heading is 8 px taller everywhere it shows (round-end card, journal, review), 44 px to tap. (5) `openChapter`, `urlParam`, `POOL_URL` and its error text are shared by both pages, and `scripts/axe.mjs` by the game's and the website's E2E.
- 2026-12-25, S6: **one more leak found and closed, in the browser's cache.** With all 117 found, our server got three more font requests on the review than with none: a journal full of pictures pushes the stylesheet out of Chrome's memory, and fonts went out with `max-age=0`, so the next page asked again. Same header on the live site. Fix: `next.config.mjs` lets browsers keep `/fonts/` for a week; a font cut anew needs a new name. Build 3 and later: other files in `public/` still have `max-age=0`; those the app fetches itself are asked for on every page load whatever was found.
- 2026-12-25, S6: **the request proof no longer counts what never left the browser.** DevTools reports every font of a stylesheet that is still in memory, also ones the page doesn't draw; a relay in front of the server showed that none of them arrive. The checks drop requests Chrome marks as served from its cache. Not looser: the leak above showed only after that.
- 2026-12-25, S6: smaller choices. (1) Sources show after the answer only: their titles name the family and the animals. (2) Photo credits are 24 px high, not 44: they open another site and sit right under a 44 px+ answer, so a bigger target would catch missed taps (WCAG 2.2 AA asks for 24). (3) The end says "You found the right animal in 1 of 3 questions."; Q1's reason isn't counted. (4) A right reason gets "Right."; the last question's button is "Finish the quiz". (5) On *Read*, "Start the quiz" is the main button and the run's comes second. (6) `src/lib/deviceStorage.ts` holds the safe localStorage read and write that `useJournal` had to itself.
- 2026-12-25, S7: four small choices. (1) **The round-end card now scrolls the animal's name clear of the footer's fade, in both modes.** On short phones the name opened half dimmed: the card scrolled it to the edge only. It was so before; the chapter's line made it plain. (2) The lost run is the won one's second run in the same tab, so "opens *Read*, not the last step" is tested as a player meets it. (3) Both end on the longest name (seed 3 of its own), the fullest the last card gets. (4) Back to the finished card and "Read the review" again also starts at *Read*: an unfinished quiz left that way is dropped, "Done" isn't.
- 2026-12-25, S8: two small additions to the step. (1) The privacy page's "Deleting your data" names the finished chapters too. (2) `docs/DEPLOY.md`'s host table lists `/review*`, which the step didn't name.
- 2026-12-25, S9: `live-run.mjs` has one check more than the step names. With `prefetch={false}` taken out on purpose, the card's link was caught, but the quiz's end was not: that tab had the game's code already, so a prefetch had nothing left to ask for. It now also loads the quiz's end afresh and looks for Next's `<link rel="prefetch">`; with the props out both go BAD.
- 2026-12-25, Astra's code review: **all four MUST-FIX items hold; S10 to S13 fix them.** (1) Run on the committed pool with `system:marine` added to the Pancake Tortoise: 0 problems, 8 sets. Its records don't say so today, so no player reads anything false now. (2) `OptionPhoto` hides the description (`sr-only`) while `usePicture` is undefined and shows it only on null. (3) `useJournal` keeps an unwritten find in the component, and the review mounts its own; `useChaptersDone` has the same gap. (4) Run with every credit and licence blank: 0 problems. No photo in the pool lacks one today.
- 2026-12-25, Astra's code review, suggestions: (3), tests for the four, is part of S10 to S13. **For the Summary, not built:** (1) after a content change that drops a saved run, the review can still say "Back to your run" and a new run starts; (2) after a reload, a resumed run's later rounds differ from the ones its seed deals without the reload. That is how the game was before chapters, in continent mode too (`useAnimalSession.ts`'s comment says so), and `?seed=` games are never resumed. (4) is a note: it reviewed `a3d92988`, and `origin/main` was still `77ba1f2b` when fetched just before.
- 2026-12-25, S12: **the tab's unwritten copy is merged with storage, not returned instead of it** as the step said. With `readDevice` returning the tab's copy first, the first write that worked would have saved over whatever another tab had put there meanwhile, which audit A17's merge rule forbids. So `readUnsaved` is a read of its own and the two hooks merge both. The check covers it: another tab saves a find and a chapter, then this tab's writes work, and all are kept. Data deleted after such a write stays deleted.
- 2026-12-25, Gemini's code review: **APPROVE, no MUST-FIX, so no new steps.** Its five suggestions read against the code; none can reach a player with one chapter. **For the Summary, not built; build 3 should do 1 to 3:** (1) `chapterProblems` doesn't refuse a blank `alt` in `photosOnly`, and `QuizQuestion` would then show the name before the answer; all three turtle photos have one. (2) `cc:review` holds one chapter's review for the tab, and opening another chapter overwrites it, even one that is being updated. Its guard covers only that last case; a key per chapter covers both. (3) `ReviewScreen` reads `?chapter=` once, so an in-app link from one review to another would keep the first. **Not needed:** (4) `scroll-pb-xl` is set on the scroller itself, so its padding is always a length; (5) `/explore/?` opens the same game as `/explore/`.

## Log

- 2026-12-25 07:03 UTC: Baseline. Typecheck, lint, unit (371 pass), build, e2e 1547/1547 all green; report's turtle deal reproduced (14 sets).
- 2026-12-25 07:21 UTC: Architecture written; lead spot-checked dealer, globe request, save guard, Caddy paths, CI limit and citation gaps against the code: all as stated. Differs from the report: Q1 loses Blanding's Turtle (photo shows no webbing), 4 pages need citations, two more leaks found (land map, photo order). Plan only, no code; no checks run.
- 2026-12-25 07:31 UTC: Fable review stage, by Opus 5.6 (Fable out of usage): APPROVE_WITH_CHANGES, 3 MUST-FIX (Q1's photos don't show webbing or toes; "Flat shell" column says no by omission; P1's present tense is false for the two extinct tortoises). Plan only; no checks run.
- 2026-12-25 07:33 UTC: Astra design review: APPROVE_WITH_CHANGES, 3 MUST-FIX (same full check on both pages; quiz premises and first answer tied to facts; one owner for journal image loads). Plan only; no checks run.
- 2026-12-25 07:42 UTC: Gemini design review: APPROVE_WITH_CHANGES, 4 MUST-FIX (global CSS stops `/review/` scrolling; a "yes" must have a rendered citation; lesson as a list of tags; order and storage of Q1's reasons). Lead checked all four: real. Plan only; no checks run.
- 2026-12-25 07:59 UTC: Revision: all 10 MUST-FIX items designed in, most suggestions taken, 4 declined with reasons (Revision notes). Lead re-ran the check prototype, the lesson deals and the photo-order test, and looked at Q1's photos: all as stated; corrected one line (`Link` still fetches on hover). Plan only, no app code; no typecheck, lint or E2E run.
- 2026-12-25 08:09 UTC: Steps: S1 to S9 and Verification written; design needs no change. Lead spot-checked line references, the check prototype and the baseline report's fields against code and files: as stated. S1 commits a red E2E on purpose, S2 turns it green. Plan only; no typecheck, lint or E2E run.
- 2026-12-25 08:18 UTC: S1. `scripts/e2e/requests.mjs`, red on today's code as meant: (D) 6/14, same result twice, 73 s; `ran to the end` passes. **Red:** our server (1 found: `range/?species=22`, `ranges/?species=22`, `world-land.svg`; 117 found: 119 more), Wikimedia's photos (1 and 115 more), all 115 photos in pool order with 0 and 1 found, `blob:` portraits. **Order passes with 117 found**, not a gap in the proof: the list shows finds in pool order, so all found = pool order. 429 check: red with 1 found (only the find's photo is asked for), green with 117. **No found-only font:** the same 10 font requests in each case, so S2 has no font to add. Workers' requests are read too (the globe's land file loads in one). Typecheck, lint 0, 371 tests pass; full E2E not run (red until S2).
- 2026-12-25 08:55 UTC: S2. Leaks closed: one `ranges/` address without a parameter for globe and journal, `range/` deleted, the journal's pictures only through `src/lib/pictures.ts`. (D) red 6/14 to green 14/14. Old and new map numbers: 110 of 117 equal, 7 within 0.3 degrees (Decisions). (E) first run 1560/1561, a fault in the stub (Decisions); after the fix 1561/1561, 17.5 min; (K) `[]`, (L) and (R) same; artifact `$S/e2e-latest/`. No Wikimedia 429s or failed loads with all 115 photos asked for. Build lists `ranges`, no `range`. Typecheck, lint 0, 371 tests pass. Globe and journal looked at: ranges, photos and badge show.
- 2026-12-25 09:14 UTC: S3. Chapter file, rules, check, four citations, `content -- check` line, "Writing a chapter". Tests first: 23 new, all red on stubs, then green. (Q) typecheck, lint 0; 394 pass, 1 todo (371 old + 23). (C) live rows: 11 animals, 14 sets, each in at least 4, 14 of 14 ask `system:freshwater`, 0 problems; exit 1 with a chapter broken on purpose. Build 0. All 13 quotes found again on their five pages. No screen changes, no E2E.
- 2026-12-25 09:50 UTC: S4. `/explore/?chapter=turtles` plays: chapter sets, name in corner, title and menu, saved round knows its mode, notice for unknown/empty key and for "being updated". (D) red 14/39 on S3's app code, then 39/39; it caught the menu's continent address without `continent:`. (Q) typecheck, lint 0; 394 pass, 1 todo. (E) 1599/1599, 18.9 min; (K) `[]`, (L) and (R) same; artifact `$S/e2e-latest/`. **Times (median of 3, x1 / x4 CPU):** page load to board 1910 / 3932 ms, Anywhere same run 1405 / 4928 (Baseline 1494 / 5239); **`checkChapter` alone 89 / 314 ms**. x1 loads vary (1216 to 1927). `chapter` block 83 s, `requests` 69 s. Round, and unknown-key notice in light and dark, looked at.
- 2026-12-25 10:22 UTC: S5. `/review/?chapter=turtles` shows *Read*: three points, chart, "n of 11 found", 32 cited sources, the way to a run; nothing links to it before S7. Checks caught one real fault: `max-w-xl` is the theme's 32 px spacing step, so the column collapsed; now a literal width. The checks weren't run red before the page existed. (Q) typecheck, lint 0; 394 pass, 1 todo. (D) 81/81. (E) 1642/1642, 19.3 min; (K) `[]`, (L) and (R) same; artifact `$S/e2e-latest/`. axe WCAG 2.2 AA: no violations on *Read* (Sources closed and open) and the notice, light and dark. Build lists `/review`. (W) 444/444, its axe code moved. `chapter` block 109 s, `requests` 68 s. Screenshots looked at, light and dark, 390x844 and 375x548.
- 2026-12-25 11:13 UTC: S6. The quiz plays: three questions, Q1 with its reason, credits, sources, "Done" on the device, place kept in the tab. Tests first (F18 to F20, new F26 orders, F27 sources): 6 red on stubs, then green. (Q) typecheck, lint 0; 400 pass, 1 todo. New browser checks seen to fail with the app broken on purpose (names early, no focus, "done" overwritten, nothing saved, photos by step). `requests` found one more leak, fonts asked for again with many finds; closed (Decisions). Full (E) though not asked for, because the fonts' header and `useJournal` changed: 1747/1747, 20.5 min; (K) `[]`, (L) and (R) same; artifact `$S/e2e-latest/`. After it the light/dark shots were made to wait for the colors to settle, a test-only change: `chapter` block again, 166/166, its shots copied in. All five cases send our server the same 124 requests and Wikimedia the same 132. axe WCAG 2.2 AA: no violations on Q1 before and after the answer and on the end, light and dark. Build 0, font header there too. Q1's photos looked at: the tortoise's back leg shows. `chapter` 118 s, `requests` 127 s.
- 2026-12-25 11:48 UTC: S7. A round in a chapter says what it added (new, again, got away) with the count, on the card and read out; a run, won or lost, ends on "Read the review". Browser checks written first and seen red on S6's app code (21 of 190), then green; the stricter "name clear of the footer's fade" check was red in all 8 rounds at 375x548 before its fix. (Q) typecheck, lint 0; 400 pass, 1 todo. (E) 1801/1801, 21.9 min; (K) `[]`, (L) and (R) same; artifact `$S/e2e-latest/` (`17-card-*.png`). axe WCAG 2.2 AA: no violations on the cards, light and dark. Cards looked at, 375x548 and 1280x800. `chapter` 200 s (new part 79), `requests` 124 s, all under their limits. A missing `prefetch={false}` still only shows on S9's production build.
- 2026-12-25 11:53 UTC: S8. The website sends `/review` on to the game, `check.sh` checks both, CI's `e2e` limit is 30 min, privacy page and docs say what chapters are and keep. (Q) typecheck, lint 0; 400 pass, 1 todo. `caddy adapt` 0, game paths include `/review` and `/review/*`; `bash -n` 0. `check.sh`'s new lines run before the deploy after all: our Caddyfile in a local Caddy, `CHECK_CONNECT`, a stub for the game: no `BAD`, `/review/?chapter=turtles` 308 with its query, `/reviews/` still 404. (W) 444/444; `/privacy/` shows the new line and date, looked at on a phone's width. No game code changed, full E2E not run.
- 2026-12-25 12:16 UTC: S9. (B) build 0, routes as listed; `$S/live-run.mjs` on the production build: 24 of 24 OK, 64 s (log `$S/live-run-local.log`, shots `$S/live-run/localhost-3100/`, looked at); no prefetch from the run's last card or the quiz's end, no `species=` in any address. Seen to fail with prefetch put back. PR #108 opened. (CI) run 51781435803 on `19eabcf1`: `check` pass (4.6 min), `e2e` pass, 1801/1801, 17.6 min of the 30; `requests` 35, `chapter` 94, `review` 125, 0 failed. `checkChapter` on CI's runner 39 / 141 ms (x1 / x4). No app code changed, so no local (Q) or (E). Next unit: Astra's code review.
- 2026-12-25 12:21 UTC: Code review by Astra, on `a3d92988` against `origin/main` `77ba1f2b`: APPROVE_WITH_CHANGES, 4 MUST-FIX. Each checked against the code, two by a throwaway script: all real, now S10 to S13. Plan only, no code; no typecheck, lint or E2E run. Next unit: S10.
- 2026-12-25 12:24 UTC: S10. Question 3's "lives only on land" now also needs a cited no to the sea. F28 first: red (0 problems with `system:marine` added to the Pancake Tortoise), green after. (Q) typecheck, lint 0; 401 pass, 1 todo. (C) 11 animals, 14 sets, 14 of 14 ask the lesson, 0 problems. Nothing on screen changes: the new proof cites the same rows as the fresh-water one. No E2E run. Next unit: S11.
- 2026-12-25 12:35 UTC: S11. Question 1's descriptions show until each photo is there, not only after it failed: an answer is for good. Browser check first, stricter than the step (all three photos held back, not one, so every description is measured): red at 390x844 and 375x548 on the old code (222 of 224, the two meant), then (D) 224/224, shots copied into `$S/e2e-latest/` (`16-quiz-loading-*.png`). Each description is whole, inside its photo's place, names no animal, and the photo replaces it. (Q) typecheck, lint 0; 401 pass, 1 todo. Held-back screenshots looked at. For this run only, the review and quiz parts ran beside the runs' part, to save time. Next unit: S12.
- 2026-12-25 13:33 UTC: S12. With storage refusing writes, finds, bests and "Done" now last the visit on every screen, and are saved beside another tab's once it works. Browser check first: red on the old code (3 of 21: "0 of 11 found", no "Done", the first find lost for good), then green; (D) `chapter.mjs` and `requests.mjs` 280/280 (`chapter` 210 s, new part 34 alone; `requests` 127 s). (Q) typecheck, lint 0; 401 pass, 1 todo. The first red run hung in the check itself, not the app: a tab behind another never answers a touch, so the second tab is now closed first. Full (E) not run: the final Verification has it, with the old two-tab checks on `useJournal`. Next unit: S13.
- 2026-12-25 13:54 UTC: S13. An option's photo with a blank credit, licence or page, or with the image's own address as its page, is now a problem that names the animal, so the chapter doesn't open. F29 first, through `poolFromRows` (missing, empty and blank, each of the three): red on the old code (nothing reported), then green. (Q) typecheck, lint 0; 402 pass, 1 todo. (C) 0 errors, 14 sets, 0 problems. `docs/CONTENT_SOURCES.md` says so too. (CI) on `a763c719`: `check` 3 min 50 s and `e2e` 16 min 10 s, both pass (run 51793572331). Next unit: Gemini's code review.
- 2026-12-25 14:00 UTC: Code review by Gemini, on `52221917` against `origin/main` `77ba1f2b` (just fetched, no newer commits): APPROVE, 0 MUST-FIX, 5 suggestions, each checked against the code (Decisions). Plan only, no code; no typecheck, lint or E2E run. Both outside reviews are in. Next unit: the final Verification.
- 2026-12-25 14:28 UTC: Final Verification on `baa54d8c` (code of `a763c719`; only this plan since). (Q) typecheck, lint 0; 402 pass, 1 todo. (C) 0 errors, 11 animals, 14 sets, each in at least 4, 14 of 14 ask the lesson, 0 problems. (B) build 0, routes as listed, `live-run` 24 of 24 OK. (E) 1827/1827, 22.0 min; `requests` 35, `chapter` 115, `review` 130, 0 failed; (K) `[]`, (L) and (R) same. (W) 444/444. (CI) run 51796379261: `check` 3 min 51 s, `e2e` 17 min 1 s, both pass. Run's last card, *Read* and an answered question 1 looked at. Artifact `$S/final-e2e/`; `e2e-latest` removed. Next unit: the release.
- 2026-12-25 14:59 UTC: Release. Full Verification again, all green; PR #108 merged as `f67de2cd`, deployed, live smoke all OK (`live-run` 24 of 24). H48 asks the owner to play it. Mission done.

## Summary

**Live since 2026-12-25**, merge `f67de2cd`, played through on the live site (see Release).

The first chapter: `/explore/?chapter=turtles` plays a run of five with the 11 turtles and tortoises, every round's card says what it added, and the run ends, won or lost, on `/review/?chapter=turtles`: three points, a chart, then three questions. "Done" stays on the device. PR #108.

**Tests, final commit:** typecheck, lint, 402 tests, build; E2E 1827 of 1827, website 444 of 444, CI green. Artifact: `/srv/critter-ai/agent-state/missions/cc-chapter-turtles/final-e2e/` (`report.json`, screenshots, `run.log`). Again: `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh` (seed 7).

**Dealing:** 14 sets, all 11 animals in at least 4 each, every set asks "Does it live in fresh water?" (`npm run content -- check`).

**Time to start** (headless Chrome on this server, median of 3; a real phone is the owner's check):

| | normal CPU | CPU slowed 4 times |
|---|---|---|
| Working out and checking the sets | 85 ms | 305 ms |
| Page load to board, chapter | 1.9 s | 4.0 s |
| Page load to board, Anywhere, same run | 2.3 s | 5.0 s |

**Same requests whatever was found:** shown with 0, 1 and all animals found, for our server and Wikimedia. Besides the leaks the report named, three more were found and closed: the journal's land map, the order its photos were asked for, and the fonts. `/api/clue-game/range/` is gone; `/api/clue-game/ranges/` takes no parameter.

**Reviews:** design: the first review was by Opus 5.6, not Fable (out of usage), then Astra and Gemini, 10 must-fix items, all taken. Code: Astra APPROVE_WITH_CHANGES, 4 must-fix, all fixed (S10 to S13); Gemini APPROVE, none.

**Different from the report:**
- Question 1 has three photos, not four, and asks about the thick back legs: the photos don't show toes or webbing.
- The chart's third column is "Flat shell: for example", because a missing record isn't a "no". Point 1 has no tense: two of the tortoises are extinct.
- Four source pages got citations; a claim counts only if its record shows one.
- The check also covers the quiz's premises, right answers, reasons, photos and photo credits.
- Added: "Back to your run", "Back to the globe", and finds and "Done" that last the visit when the browser refuses to store them.

**For the owner to judge:** *Read*'s closed Sources list has 32 entries. For up to 11 minutes after a content or chapter change goes live, someone who just played may see "being updated".

**Build 3 should know:**
- Nothing on the globe links to a chapter, and the menu's "Back to the globe" goes to `/`: change both with the new home page.
- Before a second chapter: refuse a blank photo description in the check (the name would show before the answer); keep `cc:review` per chapter; make `/review/` follow a changed `?chapter=` inside the app.
- Sets are dealt with no memory across runs, on purpose (it would give answers away); about 30 won rounds to meet all 11.
- Two of the report's 11 chapters can't be dealt under the rule yet.
- Files in `public/` other than fonts still have `max-age=0`: check any new one with `scripts/e2e/requests.mjs`.

**Known, not built:** after a content change that drops a saved run, the review can still offer "Back to your run", and a new run starts. After a reload, a resumed run's later rounds differ from what its seed deals without the reload; continent mode did this before too.

**Open for the owner:** H47 in `handoff/critter-connect.md` (the database password in a session transcript). H48: play the chapter on a phone and judge it.
