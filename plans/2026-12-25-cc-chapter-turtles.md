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
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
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

Checked against `8ebf2989` and the committed content (`tests/clueGame/contentPool.ts`); the live rows get the same check from `npm run content -- check`. Paths are repo-relative; `AGS` = `src/components/animalBoard/useAnimalSession.ts`, `Sheets` = `src/components/animalBoard/AnimalSheets.tsx`.

### Findings (by impact)

1. **The globe sends the player's finds to our server.** `src/components/globe/Globe.tsx:172-180`: no request at 0 finds, else `/api/clue-game/ranges/?species=<found ids>`. Contradicts "The rounds you play aren't sent to us" (`src/site/pages/Privacy.tsx`). Fix: one request, no parameter, whatever was found (Target 6).
2. **The journal does too, in four ways; the report names two.** `RangeMap.tsx:15` asks per found animal. `SpeciesPortrait.tsx:17` loads found animals' photos only, `lazy`, so it also shows scrolling. Missed by the report: `RangeMap.tsx:34` loads `world-land.svg` only once something is found, and loading all photos but the found ones *first* still leaks by order. Fix: Target 6.
3. **Q1 as drafted fails the brief's photo rule.** I looked at every quiz photo, full size and at phone size. Blanding's Turtle's shows claws, no webbing. African Spurred (thick post-like legs, blunt unwebbed feet), Pig-nosed (flippers) and Spiny Softshell (webbed feet, seen from above; needs about 200 px) do show it. Fix: Q1 has three options; Blanding's goes.
4. **The review's statements about whole groups aren't ready to cite.** The report has no source for the Eastern Box Turtle not being a tortoise, and the four pages these statements need (two of them the report's) have no entry in `db/content/citations.json`, so they would show without a citation. Fix: Target 7.
5. **The dealer has room for one set per animal.** `AGS:42,73-82,99-103`: `sets: Map<seed id, set>`. Fix: `number[][]`. `[...map.keys()][k]` then `.get()` is the same pick as `[...map.values()][k]`, so continent deals and `?seed=` links don't change.
6. **A saved round doesn't say which mode dealt it.** `savedGame.ts:16-24`, guard at `AGS:119`: a turtle round (`place: null`) would resume in "Surprise me". Fix: Target 3.
7. **The menu's replay text is wrong once the address has `?place=`.** `Sheets:545` says "add ?seed=N". Fix: show the whole address, built in one place.
8. **`critterconnect.org/review/` would be a 404.** `deploy/Caddyfile:18` lists the game's paths. Add `/review /review/*`, and check it in `deploy/check.sh:90,99`.
9. **`useWordsLearned.ts:20-27` overwrites another tab's words** (saves its cached list without re-reading). Out of scope; don't copy it for "done".

**Fine as is:** the rules (`animalBoard.ts`; no version bump), the trail and hearts, `getJson`, the journal's merge, `heldSigns`/`tagOutcome`, `renderCitation`, the pages router with `ssr: false`. No service worker. The round-end card opens after the journal has the find (`AnimalGame.tsx:394-403` writes on `end`; `:560` waits for the board).

**Corrections to the report:** all 115 journal photos are 1.58 MB on first open (measured in Chrome, no 429s), not 0.8. Dealing a chapter takes 50-70 ms on this server, against about 255 ms for today's "Surprise me", so phone time is not a risk of its own.

### Target design

**Files.** New: `src/clueGame/chapters.ts` (types and data only), `src/clueGame/chapterRules.ts` (pure functions), `src/pages/review.tsx` (like `explore.tsx`, `ssr: false`), `src/components/chapter/{ReviewScreen,QuizQuestion,ChapterNotice}.tsx`, `src/components/chapter/{savedReview,useChaptersDone}.ts`, `src/components/clueGame/{SourceList,PreloadImages}.tsx`, `tests/clueGame/chapters.test.ts`. Deleted: `src/app/api/clue-game/range/`.

#### 1. Chapter file and check

```ts
// chapters.ts. Animals are scientific names; tags are the records' own.
export interface ChapterSource { source: string /* registry key */; url: string; says: string /* the words relied on */ }
/** Stated once; points, chart and quiz refer to it by tag. */
export interface ChapterFact { tag: string; yes: string[]; no: string[]; noBecause?: { group: string; url: string } }
export interface QuizQuestion {
  ask: string; options: string[]; /* right one first */ answer: { tag: string; is: 'yes' | 'no' };
  photosOnly?: Record<string, { file: string; alt: string }>;
  reasons?: { right: { text: string; tag: string; is: 'yes' | 'no' }; wrong: Array<{ text: string; tag: string }> };
  why: string; sources: string[] /* urls */;
}
export interface Chapter {
  key: string; name: string; shortName: string; animals: string[]; lesson: string; facts: ChapterFact[];
  points: Array<{ text: string; tags: string[]; sources: string[] }>;
  chart: { columns: Array<{ label: string; tag: string }>; rows: Array<{ label: string; animals: string[] }> };
  quiz: QuizQuestion[]; sources: ChapterSource[];
}
export const CHAPTERS: readonly Chapter[];
export const chapterByKey = (key: string | null): Chapter | null; // .find, so `constructor` isn't a chapter
```

A second chapter is one more object, plus citations for its pages. Build 4's "checked continents" is a field to add then, not now.

```ts
// chapterRules.ts
chapterProblems(chapter, pool, book): string[]        // claims only: cheap, no dealing
chapterSets(chapter, book): number[][] | null          // null: goal not reached
checkChapters(pool): Array<{ key; problems; sets; fewest }>  // both, for tests and `content -- check`
factSources(pool, tags, animals): Source[]             // the clue rows behind a "yes"
roundLine(chapter, animal, found: boolean, journal): string
```

`chapterProblems` fails when:
- an animal isn't in the pool; a tag used in a point, chart, answer or reason isn't in `facts`; or a question's option is stated neither yes nor no for a tag it is asked about (in the chart, such an animal just isn't named);
- **yes**: no *sourced* clue of that animal holds the tag (directly or through `heldSigns`);
- **no**: the record holds the tag, or nothing proves the no. Proof is a conflict from `tagOutcome` (family, system: kinds with a full record), a held sign whose `denies` lists it, or `noBecause`: a family or order all those animals belong to, and a listed source about that group. **A missing sign alone is a problem, never a no.**
- a question: not exactly one option on the answer's side; the right reason isn't true of the right option alone; a wrong reason isn't true of every option; an option has no photo; a `photosOnly` photo's file is no longer the one described;
- a source has empty `says` or no rendered citation.

What it can't check: that a page says `says`, and what a photo shows. Those are read and looked at by whoever writes the chapter (add to `docs/CONTENT_SOURCES.md`).

**Where it runs:** `npm test` (committed profiles), `npm run content -- check` (live rows; exit 1), and in the browser: `/explore/` runs both functions, `/review/` only the cheap one. Not inside `validatePool`: tests run that on tiny pools. **When it fails live:** `console.error` with the problems and `ChapterNotice`: "Turtles and tortoises is being updated. Try again soon." Unknown or empty key: "There's no chapter by that name." Both `role="alert"`, with a link to the globe, and unknown keys fetch nothing.

**Tried on the committed content:** every yes below already has a cited clue; family and system noes are `exclusive-` and `complete-conflict`; `webbed_feet` is `unknown` for the tortoises, so it needs `noBecause`.

#### 2. Dealing

`chapterSets` is the report's tested rule, unchanged: members by id; for each, `mulberry32(hash32(`${key}:${id}:${turn}`))` draws `max(6, ceil(60%))` of them with it, `pickSuspectSet(…, null)` picks; keep the set if it is new, `dealClues` asks the lesson, and at most one question is a `region:`. Stop after the pass with 8 sets and every animal in 3; null after 20 passes. Numbers in one `CHAPTER_DEAL` constant. Reproduced: 14 sets, all ask `system:freshwater`, each animal in 4 to 9.

`AGS` builds `sets = chapter ? chapterSets(chapter, book) : <today's loop, as an array>`; `deal` indexes the array. Place is null, so region questions work as in "Surprise me". `ANIMAL_RULES.version` stays: no rule changes, and a bump would drop every open save. The deal never reads the journal: no memory across runs (the report's reason: it would give answers away).

**Time:** no worker, no new loading state; "Loading animals…" covers it. E2E reuses the Anywhere timing block (`scripts/e2e.mjs`, 3 loads at x1, 3 at x4) for the chapter and records both. **Continent unchanged:** the final run's rounds (mystery, suspects; seed 7) must equal `$S/baseline-e2e/report.json`'s.

#### 3. Address, saved round, menu

- `?chapter=` wins over `?place=` (then `requested` is null). It works with `?seed=`; seeded games are still never saved. All read once in `useState` initializers, as now. The hook returns `chapter` and `blocked: 'unknown' | 'updating' | null`; `AnimalGame` returns `ChapterNotice` when blocked.
- `SavedGame` gains `chapter?: string | null`; `v` stays 1. Resume needs, besides today's conditions, `(saved.chapter ?? null) === (chapter?.key ?? null)` and, in a chapter, that the suspects are one of today's sets. Saves from before the deploy have no field and still resume in continent mode.
- `placeName` becomes `chapter?.name ?? continent name`; the grid's corner uses `shortName` ("Turtles"; that slot truncates).
- Menu: "Back to the globe" stays `/` until build 3. Replay text: `Seed N · replay these animals at /explore/?chapter=turtles&seed=N` (also right for `?place=`).

#### 4. The round's line and the run's end

In `RoundEndSheet`'s footer, above the button, so it shows without scrolling; also appended to `roundEndAnnouncement`. Report's words:
- New: "New in Turtles and tortoises: Pancake Tortoise. 4 of 11 found."
- Again: "Pancake Tortoise again. 4 of 11 found."
- Lost, any way: "The Pancake Tortoise got away. Still 3 of 11 found."

Count = chapter animals in the journal, plus this find. "Again" = `timesSolved > 1`. Both come from the journal, which already has the find when the card opens, so a reload of a finished round gives the same line and nothing new is stored. Continent finds count.

`trail.over` in a chapter, won or lost: the button is a `Link`, "Read the review", to `/review/?chapter=<key>`, and clears the saved review step, so a new run starts at *Read*. The finished round stays saved, so Back returns to its card. A new run starts from the review ("Play a new run": `clearSavedGame()`, then `/explore/?chapter=<key>`, as the globe does). Continent mode keeps "New trail".

#### 5. `/review/`

`ReviewScreen` owns the state; `QuizQuestion` is drawn from props. Normal scrolling page, safe-area padding, one column.

- **State (tab):** `cc:review` in `sessionStorage` = `{ v: 1, chapter, seed, step, picks: Array<{ option: string; reason?: number }> }`; step 0 = *Read*, 1..n = question, n+1 = end. Read once; dropped if it is another chapter's or names an option that no longer exists. `seed` is new per attempt; order = `shuffled(options, mulberry32(hash32(`${seed}:${i}`)))`, so a reload keeps it.
- **Done (device):** `critter-connect:chapters-done:v1` = list of keys. `useChaptersDone(): { done, markDone }`. `markDone` re-reads storage, unions, writes; unknown keys kept; never removed. Parser: rename `parseWords` to `parseStringList` and use it for both. Set when the last question is answered, right or wrong.
- **Flow:** *Read* (points, chart, "Start the quiz") → question → "Next question" → end ("Play a new run", "Read it again", which starts a new attempt). When done, *Read* says "Done" beside the title.
- **Question:** options are buttons in a `role="group"` named by the question. One tap answers; no undo. Then: names on all, "Right answer" / "Your answer" in words plus ✓/✗ (never color alone), `aria-disabled` (not `disabled`, which drops focus), the result, then `why`. Q1: picking the animal shows names and result, then the reasons; `why` comes after the reason. Wrong animal: "That's the Pig-nosed Turtle. The tortoise is the African Spurred Tortoise."
- **Q1 before the answer:** image `alt` describes, never names. Tortoise: "Sandy domed shell; thick legs like posts, short blunt feet." Pig-nosed: "Smooth dark shell, pale belly; swimming with wide flat paddles." Softshell: "Flat olive shell with dark spots, seen from above; broad fanned feet with skin between the toes." Photos whole (`object-contain`; the tortoise's back leg is at the edge), at least 200 px wide at 390.
- **Credits** under each photo from the start (`PhotoCredit`), outside the button: a link in a button is invalid. The file address contains the species; accepted, the licence needs the link.
- **Focus:** to the step's heading on a step change, to the result (`tabIndex=-1`) after an answer; not on first load or reload. No live region as well, or it reads twice.
- Targets 44 px or more; chart is a real `<table>` with `scope`; it must not scroll sideways at 390.

#### 6. Same requests, whatever was found

| Request that varies today | After |
|---|---|
| Globe: `ranges/?species=<found>`, none at 0 | `GET /api/clue-game/ranges/`, no parameter: all 117 maps (about 72 KB compressed), once the globe is ready; client keeps the found ones |
| Journal: `range/?species=<id>` per find | Same `ranges/` address, asked when the journal opens, found or not. It gains `areaKm2`; `rangePath(geometry)` in `worldMap.ts` draws the path. **Old endpoint deleted** |
| Journal: `world-land.svg`, only with a find | In the preload block |
| Journal: found animals' photos, by scroll, found first | Preload block: all 115 at 120 px, eager, in pool order, before the list in the DOM |
| Review: a photo set per saved step (new) | Preload block: every quiz photo on open, whatever the step. Step and "done" are never in an address |

`PreloadImages({ urls })` is a `hidden` div of eager `<img alt="">`, used by both. The visible portraits reuse those addresses, so they come from cache.

**Not a leak, unchanged:** the round's five photos and the end card's large one (loaded won or lost), a picked place's outline, links the player taps. The place card marks finds with emoji badges, no photos. The deal doesn't depend on finds. These are all the readers of the journal (`GlobeScreen`, `PlaceCard`, `AnimalGame`, `JournalSheet`).

**Proof in E2E:** a fresh browser context (`Target.createBrowserContext`; `openPage` takes an optional id) per case: journal with 0, 1 (a turtle) and all 117; review also with "done" and a saved step. Same path each time: globe with a place picked, game with a fixed seed, journal open and scrolled to the end, review. Record every request to every host (dev-server hot-reload traffic aside), cache hits left out. Sorted lists must be equal, Wikimedia's also in order, with 115 portraits in each. This catches found-only fonts too.

Endpoint references to update: `AGENTS.md:55`, `README.md:25`, `docs/CLUE_MATCH.md:29,33,50`, `docs/DATABASE_SCHEMA.md:29,168-175`, `docs/DRIZZLE_ORM_GUIDE.md:18-19`, `src/clueGame/worldMap.ts:12`, `.claude/skills/playtest/SKILL.md:21`. The view's `svg_path` column then has no reader: say so in `DATABASE_SCHEMA.md`, leave the view (no DB change).

#### 7. Words and sources

Changed from the report: Q1's options and its sentence.

| On screen | Listed sources |
|---|---|
| **P1** All eleven are one order: each has a shell, no teeth, and lays its eggs on land. | SDZ |
| **P2** Tortoises are one family of land animals with unwebbed feet. The other six here live in or beside fresh water, and their feet are webbed. | ADW-T, SDZ |
| **P3** A flat shell doesn't make a water turtle: the Pancake Tortoise has one. Living on land doesn't make a tortoise: the Eastern Box Turtle, which isn't in the game, does too. | Smithsonian, IN-DNR, ADW-B |
| **Chart** Tortoises (5): no, no, Pancake Tortoise. The other six: yes, yes, Big-headed Turtle, Spiny Softshell Turtle, Yangtze Giant Softshell Turtle. | from the records |
| **Q1** Which of these is a tortoise, and how can you tell? African Spurred Tortoise · Pig-nosed Turtle · Spiny Softshell Turtle. *Thick back legs, and no webbing between its toes.* Wrong: *It has a shell. It lays its eggs on land.* → A shell and eggs on land are true of all three. The feet show who walks and who swims. | ADW-T, SDZ |
| **Q2** Which of these also lives in fresh water? Spiny Hill Turtle · Radiated Tortoise · African Spurred Tortoise. → The other two are tortoises, and all tortoises live on land. | ADW-T |
| **Q3** All three have flat shells. Which one lives only on land? Pancake Tortoise · Big-headed Turtle · Spiny Softshell Turtle. → It's a tortoise, and all tortoises live on land. | ADW-T, Smithsonian |

Chart cells are computed from `facts`: all yes, all no, or the names of the yes animals. So "flat shell" never prints a "no" that nothing proves.

- **ADW-T** `animaldiversity.org/accounts/Testudinidae/` (new): "All are terrestrial…"; "thick, elephantine rear legs, short, web-less feet". Also `webbed_feet`'s `noBecause`.
- **SDZ** `animals.sandiegozoo.org/animals/turtle-and-tortoise` (new, key `sdzwa`): turtles "are the only ones that also have a shell"; "don't have teeth"; "All turtles and tortoises lay eggs, which they bury in soil, sand, or vegetation"; "Tortoises do not have webbed feet"; "Turtles tend to have webbed feet for swimming"; "Other turtles live in fresh water".
- **IN-DNR** `www.in.gov/dnr/…/animals/eastern-box-turtle` (new, key `government`): "terrestrial, spending most its life on land".
- **ADW-B** `animaldiversity.org/accounts/Terrapene_carolina/` (new): Family Emydidae, so not a tortoise (Testudinidae).
- **Smithsonian** `nationalzoo.si.edu/animals/african-pancake-tortoise` (has an entry): "a thin, flat shell".

All read on 2026-12-25. New entries go in `citations.json` (`accessed`, `cite`; ADW's as its "To cite this page" says).

**How they show:** one closed "Sources (n)" per step: the listed ones, then `factSources` for what that step says about each animal (chart columns; a question's answer and reasons). SDZ only says turtles "tend to" have webbed feet; the six animals' own pages carry that claim. All of those are already cited in the pool. Extract `SourceList` from `FactsWithSources` (same DOM, so today's checks hold). `poolFromRows` also renders the chapters' pages into `pool.citations`, because the registry never reaches the client. No content build needed.

#### 8. Tests and docs

`tests/clueGame/chapters.test.ts`: write the ways it can fail first (each bullet of the check, plus: a missing sign accepted as a no; sets that miss an animal, the lesson, or have two map questions), then the code. It runs `checkChapters` on the committed pool, and broken copies of the chapter must each be reported. `content -- check` prints sets and fewest per animal: that is the brief's script.

`scripts/e2e.mjs`, new blocks: a won run, then a lost run by three wrong names (`__nameIt`), both to the review; every mystery one of the 11 and every round asks the lesson; the line when new, again, lost, and after a reload; the quiz once by keyboard, once by touch at 390×844, with right and wrong answers; reload in a round, at *Read* and mid-question (same order); "done" after a new visit, and with two tabs; unknown key; `?chapter=` with `?place=`; a chapter save not resumed in "Surprise me" and the reverse; the Target 6 proof; both timings; screenshots light and dark. `scripts/e2e-fresh.mjs:61` warms `/review/` and `ranges/`. CI's `e2e` job stops at 20 minutes (`.github/workflows/ci.yml:64`) and its last run took 14 min 43 s: raise the limit to 30.

Docs: `CONTEXT.md` gains *Chapter* (a set of related animals with one lesson, played as a trail) and *Chapter review* (*Read*, then the quiz), and *Trail* says "from one place or chapter"; `docs/CLUE_MATCH.md`, `docs/CONTENT_SOURCES.md` (writing a chapter), `AGENTS.md` "Where Things Live". `Privacy.tsx`: add "which chapters you've finished" to what stays on the device.

Release smoke: `check-live-board.mjs "https://play.critterconnect.org/explore/?chapter=turtles"`, and `/review/` opened in a browser: 200 alone proves nothing, both pages are empty shells.

### Failure modes that matter

| What | Result |
|---|---|
| A content build changes a claimed record or Q1's photo | `npm test` fails first; live, "being updated" on both pages, continent mode unaffected |
| A photo fails or Wikimedia answers 429 | Q1: the description shows as text, still answerable; journal: badge, as now |
| Storage blocked | Plays and reviews; nothing kept after a reload |
| Second run in the same tab | "Read the review" clears the old step, or it would open on the end screen |
| Finished run, address opened again | Shows the finished card (as now); a new run is one tap further, on the review |
| Tab open across the deploy | Old globe gets all maps and may draw unfound ones too until a reload; old journal has no maps (404). Both harmless |

### Rejected alternatives

- Precomputed sets in a file, or a web worker: 50-70 ms doesn't need one, and a file would go stale after a content build.
- Keep `range/?species=` and ask for all 117: 117 requests for data one address returns.
- Proxy photos through our server: moves the leak to us (report agrees).
- `loading="lazy"` for all portraits: order and scrolling would still tell.
- The review as a sheet in `/explore/`: it must open by its own address without loading the board.
- The step in the address: puts progress in server logs.
- Citations written into `chapters.ts`: a second home for them; the pool already carries them.
- The chapter check inside `validatePool`: breaks its small-pool tests.
- Numbered marks on each point: `FactsWithSources` holds one source per line, and P3 needs three. `says` keeps line-to-source in the data.
- Our own photos per chapter to keep Blanding's: a second photo and credit per animal for one option.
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

## Log

- 2026-12-25 07:03 UTC: Baseline. Typecheck, lint, unit (371 pass), build, e2e 1547/1547 all green; report's turtle deal reproduced (14 sets).
- 2026-12-25 07:21 UTC: Architecture written; lead spot-checked dealer, globe request, save guard, Caddy paths, CI limit and citation gaps against the code: all as stated. Differs from the report: Q1 loses Blanding's Turtle (photo shows no webbing), 4 pages need citations, two more leaks found (land map, photo order). Plan only, no code; no checks run.
- 2026-12-25 07:31 UTC: Fable review stage, by Opus 5.6 (Fable out of usage): APPROVE_WITH_CHANGES, 3 MUST-FIX (Q1's photos don't show webbing or toes; "Flat shell" column says no by omission; P1's present tense is false for the two extinct tortoises). Plan only; no checks run.
- 2026-12-25 07:33 UTC: Astra design review: APPROVE_WITH_CHANGES, 3 MUST-FIX (same full check on both pages; quiz premises and first answer tied to facts; one owner for journal image loads). Plan only; no checks run.
- 2026-12-25 07:42 UTC: Gemini design review: APPROVE_WITH_CHANGES, 4 MUST-FIX (global CSS stops `/review/` scrolling; a "yes" must have a rendered citation; lesson as a list of tags; order and storage of Q1's reasons). Lead checked all four: real. Plan only; no checks run.

## Summary
