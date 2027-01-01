---
mission: cc-question-variety
project: critter-connect
branch: agent/cc-question-variety
status: done
started: 2026-12-31 18:33 UTC
---

# Mission: cc-question-variety: every round can ask different questions

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


Approved by the owner on 2026-12-31 ("yes to both": start the mission, and look into the repeated photo requests).

### Owner's words (2026-12-31)
"oh, i did not know some facts were not incorporated in the continent play. why is that? i had assumed all the trivia and facts were used?"

### Goal
Replaying a group of five animals can bring new questions, so nearly every recorded fact gets used on the continents.

### Must do
1. **Vary the deck.** Today `dealClues` gives a set the same four questions every time, and `questionGroups` keeps only the first tag of a category per split (list order), so late tags lose. Instead, draw one of the decks that rank as well as today's best (same rank rule, tells all five apart, no two gems alike), with rarely usable questions likelier. Draw it from the seeded rng and from the set alone, never from the mystery: the deck must give no hint. Same seed, same round. No two rounds in a row on one trail with the same deck when the group has another.
2. **Eight drawings** in the current style: `activity:night`, `social:groups`, `covering:scales`, `covering:spines`, `habitat:marine`, `system:marine` (only "Surprise me" asks it), `birth:live`, `lifespan:medium`. Rules and reader tests: `docs/CONTENT_SOURCES.md#adding-a-drawing`.
3. **Two animals with no continent.** Livingstone's Flying Fox (45, Comoros) and the Hispaniolan Solenodon (49, Dominican Republic and Haiti) have `range.countries: []`, because `RANGES_SQL` in `scripts/content.ts` keeps a country only when 2+ animals share it. So the game deals them on no continent, though the globe lists 45 in Africa and 49 in North America. Fix the rule: an animal that would be left with no country keeps its own. Regenerate the profiles with the script, on the dev copy; only these two may change. Check that nothing shown in a round gives them away by their country.
4. **Repeated photo requests.** CI's `e2e` failed twice on PR #120 in the `requests` part (3962/3965, https://github.com/kc0588615/phaser-june/actions/runs/52964141340): some page loads ask for the same photo address once more. Find the cause first, then fix it: in the app if the app asks twice, in the test if the browser does it by itself (then compare addresses, not counts, and keep every check that a request tells nothing). Start from the PR's Release notes in `plans/2026-12-31-cc-continent-panel.md` and `/srv/critter-ai/agent-state/missions/cc-continent-panel/scripts/repeat-photos.mjs`. If the cause can't be found in one step's work, say so and make the test compare addresses. Also look at the part's known flake ("requests never stopped after ...", then a hung process).

### Rules
- Chapters keep their hand-chosen questions. The turtle rounds don't change.
- A saved round resumes with the questions it had.
- Difficulty stays: run the balance bot before and after, on every continent and the world. If careful, novice or random play moves by more than a few points, tune the draw, not the rules' numbers.
- No live database write. The new countries go live with the owner's content build.
- Requests never tell what a player found. WCAG 2.2 AA, light and dark. No new library, no saved history of questions.

### Facts (counted at 2f3d5872)
- 92 different groups on the continents, 122 deals. Each has 2 to 308 equally good decks, median 20. Listing them all took at most 16 ms a group on the VPS.
- Never asked on continents today (animals with it): birth:live 50, social:groups 28, activity:night 27, lifespan:medium 26, size:tiny 10, covering:scales 4, habitat:marine 3, covering:spines 2, system:marine 1.
- With equally good decks, all but size:tiny and system:marine can come up. Per 100 rounds, favouring rare ones strongly: lifespan:medium 7, covering:scales 4, social:groups 3, habitat:marine 3, activity:night 2, covering:spines 2, birth:live 2. `young:one` goes from 3 to 14, `young:few` from 25 to 14.
- With the two animals placed: Africa 36 animals, North America 22; every one can still be dealt. `region:caribbean` can then be asked; it has a map shape.
- Scripts and output: `/srv/critter-ai/agent-state/reviews/2026-12-31-unused-facts/` (copy a script into `scripts/` to run it with `node scripts/run-typescript.mjs`).

### Process
- Usual reviews: Fable, Astra and Gemini on the architecture; Astra on the code at the end.
- E2E: a group dealt many times brings different decks, each valid; full suite once at the end. Then one `playtest` round per continent.
- Artifact: `/srv/critter-ai/agent-state/missions/cc-question-variety/e2e-final/`, with the new drawings on one page and the before and after question counts.
- Release as usual. Handoff item for the owner: run the content build from WSL (exact commands), and judge the eight drawings.

### Out of scope
New facts, new question kinds, the witness notes, the turtle chapter, the website.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

## Baseline

2026-12-31, branch `agent/cc-question-variety` `48609b55` = `origin/main` `2f3d5872` + this plan. `$S` = `/srv/critter-ai/agent-state/missions/cc-question-variety`.

- `npm install` ran, no tracked file changed. No migration: the repo has none. `.env.local` points at live `phaser_june` (its comment says "dev copy", which is wrong), so it is read only here. Item 3 needs the dev copy: its settings are in `/srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy`.
- `npm run typecheck` 0; `npm run lint` 0; `npm test` 326 pass, 0 fail. Logs `$S/baseline-{typecheck,lint,test}.log`. Not run: `npm run build`, `npm run e2e:site` (CI runs both).
- `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_TIMEOUT_MIN=75 npm run e2e:fresh`, seed 7: **3964/3965, exit 1**. The one failure is item 4's: "Africa's board, two gone: a reload asks for the same as with all five there". Nothing in `notReached`, no console errors. `E2E_PARTS=requests` alone, same code and seed: 120/120, exit 0. So every check has passed once, but not in one run. Artifacts `$S/baseline-e2e/full/` and `$S/baseline-e2e/requests-rerun/` (`report.json`, screenshots, `run.log`).
- **E2E time** (about 40 min in all): chapter 272 s, panel 580 s, journal 302 s, card 410 s, requests 233 s, the rest is the game part. For a step, use `E2E_PARTS`. The parts never run side by side: 2 CPUs, timed loads, one `.next-e2e`.
- **Live before the change:** `version.txt` = `2f3d5872`, the same as `origin/main`, so the release ships only this mission.
- Disk 3.9 GB free (92% used).

**Balance bot, before** (`$S/scripts/balance.sh $S/balance-before`, from the repo root: 400 rounds a place, seed 44, players careful, novice and random; about 3 min, two places at a time, which changes no number because each place is seeded). Full tables in `$S/balance-before/`. Compare only with a run of the same script.

| Place | Careful: found, ★★★, moves left | Novice: found, ★★★, moves left | Random: found |
|---|---|---|---|
| World | 98%, 78%, 18.3 | 97%, 79%, 18.6 | 20% |
| Africa | 99%, 82%, 19.4 | 99%, 84%, 19.5 | 20% |
| Asia | 99%, 84%, 19.4 | 99%, 82%, 19.2 | 20% |
| North America | 98%, 83%, 18.9 | 98%, 82%, 18.8 | 20% |
| South America | 99%, 82%, 18.9 | 99%, 81%, 19.0 | 20% |
| Oceania | 99%, 83%, 18.8 | 99%, 83%, 19.0 | 20% |

**Question counts, before:** `$S/questions-before.txt` (times each question is asked, continents and world). Deck listing of every group, with region spread and timing: `$S/baseline-deals.txt` (fingerprint `f70223bb`; `dealClues` 139 ms for 175 groups, worst 9.9 ms). The counting scripts are copied to `$S/scripts/`.

Pointers for the design (facts, no conclusions):

- **The dealer:** `dealClues` `src/clueGame/animalBoard.ts:172` (rank `compareRanks` :159, tie on a hash of the set :209, cut-off :200), `questionGroups` :101 (one question a category per split :118), `fullTable` :126, `newAnimalRound` :415.
- **Who calls `dealClues`:** `pickSuspectSet` :231 (only to ask whether a deck exists, once per animal at load), `newAnimalRound` :418, the bot `scripts/balance-044.ts:256`, and tests in `tests/clueGame/animalBoard.test.ts` (:276 deck the same for any order of ids; :332 the same as brute force; :753 a round's orders equal `dealClues`).
- **The rng:** `useAnimalSession.ts:100-118`. `draw` takes the set, then the mystery, from `rng.current`, with up to 30 retries that depend on the recent mysteries; the board's seed comes from seed, round number and set. A chapter passes `given.questions` and skips the dealer.
- **Saves:** a save resumes only if its rules version is today's (`useAnimalSession.ts:147`, now `055-2`), so a version bump drops rounds in progress at the release. The save holds the round's questions. After a restore the rng is reseeded from seed and round number (:151). A key added to the session drops older saves too (`fitsShape`, `savedGame.ts`).
- **The trail:** `history` holds past mysteries only; nothing records past decks. `nextRound` :311.
- **Countries:** `RANGES_SQL` `scripts/content.ts:52`; the rule is `HAVING count(*) >= 2` (:78). Only profiles 45 and 49 have `"countries": []`. What a running round keeps back: `src/clueGame/spoilers.ts` (`country` is kept only when a region is asked). Shown or used in `regions.ts`, `animalPage.ts`, `places.ts`, `questionMatchContent.ts`, `GlobeScreen.tsx`.
- **Drawings:** lists in `src/clueGame/roundPanel.ts`, pictures in `src/components/animalBoard/tagDrawings.tsx`, frames in `CluePicture.tsx`. How the last mission tested with readers: `plans/2026-12-31-cc-continent-panel.md`, step 5. The owner's H54 still asks whether to draw five of these eight; the brief of this mission is a yes.
- **Repeated photo requests, what the reports say.** Each pin's 120 px photo is normally asked for twice a load: by the grid's `<img>` (`AnimalCard.tsx:20`, `loading="lazy"`) and by the board (`BoardView.loadPhoto` :743, a CORS load). Its 330 px one is asked for once, by `loadPictures`. The Madagascar Tomato Frog's photo has one address at every size, so it is asked for three times.
  - In the failed run here it was asked for 4 times in "none has left" (so the *reference* load had the extra), and 3 times in "two gone". CI's run failed the same check on the same photo.
  - CI's run also had all five photos once more in "the end reloaded", named wrong (5 more, none less). That run and this one share seed 7.
  - It comes and goes on one commit and one seed. The checks compare lists with counts (`difference`, `scripts/e2e/requests.mjs:398-475`).
- **"requests never stopped":** `requests.mjs:174-182`: `settled` throws after 60 s while `pending` still holds a request. `pending` is cleared at a `go` or `reload` (:161, :167). It did not happen in either run.

## Architecture

Final, revised once after the three reviews (**Revision notes** says what changed). Everything marked "measured" was run on this branch, or on a copy of it in `$S` = `/srv/critter-ai/agent-state/missions/cc-question-variety/` (`$S/proto/` holds a working prototype of the dealer, the countries query and `cdp.mjs`; scripts in `$S/scripts/` and `$S/proto/scripts/`). No app code is changed yet.

### Findings, by impact

**F1. A group always gets the same four questions.** `dealClues` (`src/clueGame/animalBoard.ts:172`) finds every best deck and keeps one by a hash of the group (:209). `questionGroups` (:118) also drops every later question of a category that splits the group the same way, so `birth:live` always loses to `birth:eggs`, `lifespan:medium` to `lifespan:long` and so on. This is why eight tags are never asked. Fix: keep every question, list all best decks, draw one.

**F2. Two animals live on no continent.** `HAVING count(*) >= 2` (`scripts/content.ts:78`) drops a country that only one animal lives in, even when the animal has no other. Fix below.

**F3. The app makes Chrome ask for a photo twice.** `AnimalCard.tsx:20` sets `loading="lazy"` on the grid's five photos, which are always wanted at the deal. After a reload Chrome sometimes loads such a photo at once and then again when it comes into view. Fix: remove the attribute.

**F4. A failed lane leaves the E2E hanging, and hides why.** Two causes, both against fail fast:

- `connect().close()` (`scripts/cdp.mjs:41`) stops the timers of waiting commands but never settles them, and `send` still accepts commands on the closed socket, each with a new 600 s limit (:12). Measured with `$S/scripts/hang.mjs` and an 8 s limit: the process ended 41 s after it was closed. With the real 600 s it is 20 minutes or more. This is the "hung process".
- When one lane of `requests.mjs` throws, `Promise.all` (:41, :284) gives up at once, but the other lanes go on and start more tasks. `checkRequests` then closes the stub and forgets the tabs (:291) under them. Their photos fail, and the run gets false failures on top of the first one.

**F5. `settled` can wait for a request that never ends, and doesn't say which.** `requests.mjs:174-182` throws with only a count. The fix of 2026-12-28 (`0bdbed23`) forgets the requests of the page before, but the same error came again on 2026-12-31 (the last mission's baseline).

**F6. The deal is written three times.** The hook (`useAnimalSession.ts:100-118`), `seedFinder` (`scripts/e2e/savedRounds.mjs:15-31`) and the bot (`scripts/balance-044.ts:359-369`) each build the groups, and two repeat the board seed's text. Once the questions are drawn too, `seedFinder` would find wrong seeds as soon as one copy differs. This breaks DRY. Fix: one module.

**F7. `habitat:marine` could be read off the field guide.** `spoilers.ts:10` keeps back only the asked kind. A round that asks "Coasts & sea?" would still show the Pig-nosed Turtle's "sea" chip (kind `system`), which is the answer. No continent asked this until now. The other way round, "coasts & sea" beside "In the sea?" points the wrong way for the Tiger. Fix: each keeps the other back. The E2E has two copies of the rule that know only kinds, never whole tags: `card.mjs:20, :104-123` and `journal.mjs:28, :210`. Both must learn it too, or they fail on the first such round.

**F8. The order of questions follows the browser's language.** `questionGroups` sorts tags with `localeCompare` (:107). Today that only decides which of two questions a split keeps. With a draw, the place in the list decides the deck, so "same seed, same round" would break. Measured: in Uzbek 1,752 of 18,000 deals come out different. Fix: compare by code units.

**Fine as they are:** `roundStillFits`, the save's shape, the trail, `COLUMN_LABEL` and the question texts (every tag has them), the region map (Caribbean has a shape), the places view (it reads continents, not countries), `spoilers.ts` for countries (`region` already keeps `realm` and `country` back). The other parts of the E2E don't copy the spoiler rule: `panel.mjs` and `chapter.mjs` never compute it, and `e2e.mjs:1911` only checks that asked kinds are hidden, which stays true when more is hidden. `poolFromRows` (`pool.ts:83`) also uses `localeCompare`, but it runs on the server, once for everyone.

### 1. The deck draw

**In `animalBoard.ts`:**

- `questionGroups` keeps every question, and orders tags by prefix and then by code units (`a < b ? -1 : a > b ? 1 : 0`). `fullTable` doesn't change, since each split's first question stays first. Measured: the new order gives the same deck as English in 18,000 of 18,000 deals, so no number below moves.
- `dealClues` becomes `rankedDecks`, a private generator with the same loop, the same cut-off and the same `compareRanks`. It yields each deck that ranks as well as the best so far, or better.
- `bestDecks(book, set, place, count): Clue[][]` reads it to the end: all best decks, in a fixed order, the same for any order of ids. Empty when there is none.
- `pickSuspectSet` asks only whether `rankedDecks` yields anything, so it stops at the first deck.
- `newAnimalRound` always takes `questions`. The dealer's branch and `dealClues` go. A chapter and a continent then make a round the same way.

**New `src/clueGame/dealer.ts`** (pure; imports `animalBoard`, never the reverse):

```ts
/** What a place deals: its groups as today (one per animal, so some twice), and how many of them can ask each question. */
interface Dealer { place: ContinentKey | null; sets: number[][]; askable: ReadonlyMap<string, number> }
dealerFor(book, ids, place, rules): Dealer
boardSeedOf(seed, roundNo, suspects): number                             // today's text, `044:…`, the suspects in the order given
rngAfter(seed, roundNo): () => number                                    // the hook's reseed after a restore (:151)
drawQuestions(book, rules, dealer, suspects, boardSeed, last): string[]  // no mystery among its inputs
dealRound(book, rules, dealer, { seed, roundNo, recent, last }, rng): { round, boardSeed }
```

`dealRound` is the hook's `draw` and `deal` moved as they are: group and mystery from `rng` (up to 30 tries), then the board seed, then `drawQuestions`, then `newAnimalRound`.

`boardSeedOf` never sorts: a chapter gives its suspects in an order of its own, and sorting them would change the turtle boards.

**The weight.** A deck's weight is the sum over its four questions of `1 / (n * n)`, where n is how many of the place's groups can ask that question. Write it as a division, not `n ** -2`: division gives the same bits in every browser. n comes from `questionGroups` over `dealer.sets`, counted once at load. So it depends on the place's animals only.

**The draw.** `drawQuestions` lists `bestDecks`, leaves out the deck with the same four tags as `last` unless it is the only one, and makes one weighted pick with a stream of its own: `mulberry32(hash32('deck:' + boardSeed))`. It throws when the group has no deck, and when a question is missing from `askable`: both mean the dealer was built for other animals.

**No hint.**

- The board seed is made of the seed, the round number and the group. The mystery and the retry loop's state are not inputs, so for one group and seed the deck is the same whichever animal is the mystery.
- The retry loop still decides which group comes up, as today. That says nothing more than the group itself does.
- Measured over 36,000 rounds a place, dealt with the real retry loop and `last` (`$S/proto/scripts/leak.ts`): deck against mystery within each group gives chi-square 1238 on about 1356 degrees of freedom (Oceania), 933 on 1044 (South America), 920 on 1040 (world). The degrees of freedom are counted slightly high, so a value just below them is what no link looks like.
- The main rng is read exactly as before. So a seed keeps its groups, mysteries and boards; only its questions change.

**Not twice in a row.** `nextRound` passes the tags of `current.round.orders` as `last`; the first round passes none. The round in the session is there after a restore and at a new trail, so both are covered and nothing new is saved. Measured: 0 repeats in 99,000 pairs. Every group has at least 2 best decks today.

**`?seed=`.** Same seed, same rounds, in every browser and language: every input comes from the seed and the round before. After a restore, later rounds may differ from an unbroken run, as today.

**Saves.** The rules version stays `055-2`. The save holds the round with its questions and `roundStillFits` checks those rows against the records, not against the dealer. So a round in progress at the release resumes with the questions it had. A new version would drop it.

**Chapters.** They pass their own `questions` to `newAnimalRound` and never build a dealer. In the hook: `given ? <the given round> : dealRound(…)`.

**Callers.**

- **Hook:** `Content.sets` becomes `Content.dealer` (null for a chapter).
- **`seedFinder`:** `dealRound(…, { seed: tried, roundNo: 1, recent: [], last: [] }, mulberry32(tried))`. It keeps one dealer per continent, since a part asks for seeds on the same continent many times.
- **Bot:** `dealerFor`, `boardSeedOf` and `drawQuestions` with `last`. It keeps its own pick of group and mystery, so its deals still pair with the baseline. Say so in a comment there and in `dealer.ts`, or it reads as a forgotten copy. Its `--deals` report lists every best deck and prints each question's expected count per 100 rounds (exact: weights over groups), which gives the artifact's before and after table.

**Cost at load, on the VPS, first run in a fresh process (measured):**

| | today | keeping every question | and stopping at the first deck |
|---|---|---|---|
| "Surprise me" (117 animals) | 299 ms | 331 ms | about 247 ms |
| Africa | 71 ms | 85 ms | 39 ms |
| counting n | – | 8–16 ms | 8–10 ms |
| one draw | – | about 1 ms | about 1 ms |

So a load gets faster than today. Listing one group's decks takes 7.8 ms at worst. The generator lists the same 14,877 decks as the prototype without it. An earlier check found the same decks as a search without the cut-off, for every group of every place. A phone was not measured; it runs the same code, so it should gain too.

**Why n isn't counted over best decks** (Astra's idea: in Asia nine groups can ask `diet:meat`, only one has it in a best deck). It needs every group's best decks at load. Measured (`$S/proto/scripts/load-inbest.ts`, first run):

| | all best decks at load | load with them, against today | different questions gained after 25 / 100 rounds |
|---|---|---|---|
| "Surprise me" | 76–82 ms | about 325 against 299 ms | 0.4 / 0.6 |
| Africa | 39 ms | about 78 against 71 ms | 0.4 / 0.4 |
| Asia | 16–18 ms | not compared | 0.7 / 0.9 |
| North America | 29–30 ms | not compared | 0.2 / 0.2 |
| South America, Oceania | 6–11 ms | not compared | 0.1–0.3 / 0.1–0.2 |

The gain is less than one question in 100 rounds, and it uses up all the load time won, on a phone several times as much. So n stays as it is.

**Difficulty (bot, 400 rounds, seed 44, prototype against `$S/balance-before/`).** Nothing needs tuning.

| | before | after | after, with 45 and 49 placed |
|---|---|---|---|
| careful, found | 98–99% | 98–100% | 98–100% |
| careful, ★★★ | 78–84% | 80–84% | 80–84% |
| novice, found | 97–99% | 97–99% | 97–99% |
| novice, ★★★ | 79–84% | 80–83% | 80–85% |
| random, found | 20% | 20% | 20% |
| moves left at the find | 18.3–19.5 | 18.5–19.4 | 18.5–19.4 |

The largest move in one place is 2 points.

**Questions per 100 continent rounds, today → after (expected, 45 and 49 placed):**

| never asked today | | others that move | |
|---|---|---|---|
| lifespan:medium | 0 → 6.9 | young:one | 3.2 → 13.9 |
| social:groups | 0 → 3.1 | young:few | 25.0 → 12.7 |
| covering:scales | 0 → 2.5 | lifespan:long | 13.7 → 6.9 |
| activity:night | 0 → 2.3 | birth:eggs | 5.6 → 1.9 |
| birth:live | 0 → 1.9 | system:freshwater | 22.6 → 13.2 |
| habitat:marine | 0 → 1.0 | habitat:shrubland | 17.7 → 23.5 |
| covering:spines | 0 → 0.6 | diet:mixed | 21.0 → 16.4 |
| region:caribbean | 0 → 0.6 | habitat:savanna | 27.4 → 29.6 |

Still 0 on continents: `size:tiny` and `system:marine`, as the brief says; no best deck holds them. "Surprise me" asks `system:marine` 4.3 → 3.8.

**Different questions met after 25 / 100 rounds of one place (45 and 49 placed):**

| | today | after | possible |
|---|---|---|---|
| Africa | 26 / 30 | 34 / 41 | 42 |
| Asia | 21 / 23 | 26 / 34 | 38 |
| North America | 25 / 27 | 29 / 33 | 35 |
| South America | 18 / 20 | 25 / 30 | 31 |
| Oceania | 17 / 18 | 23 / 27 | 27 |
| "Surprise me" | 33 / 44 | 38 / 51 | 54 |

The brief's higher numbers for scales, spines and the coast came from counting n over all continents at once. Counting within the place asks more different questions in the place a player replays, which is the goal.

### 2. The eight drawings

All eight are keys in `DRAWN_TAGS` (`roundPanel.ts:67`) with a drawing in `TAG_DRAWINGS` (`tagDrawings.tsx`), so they use the card's window. None is a new `Ground`: a sea ground would be water with waves, which is `freshwater`'s card. Reuse `Marker`, `PATCH`, `SKIN`, `PAINT` and the calendar of `lifespan:long`.

| Tag (animals) | Idea | Told apart from |
|---|---|---|
| `activity:night` (27) | `activity:day`'s scene with a dark sky, a crescent and stars over the same ground | `any` is half sun, half night, with no ground; `twilight` has a half sun |
| `social:groups` (28) | `PATCH` with six equal dots, spread out | `alone` has 1 dot, `pairs` 2; the `young:` ones have one big dot and no patch |
| `covering:scales` (4, all pangolins) | rows of overlapping scales with pointed tips and two growth lines each, in grey | `feathers`: round tips and a quill; `armor`: separate square plates |
| `covering:spines` (2, echidnas) | long, straight, sharp spines fanning out of a short coat | `fur`: short curved hairs and a ragged edge. Keep some coat: both notes say the spines poke through fur |
| `habitat:marine` (3: Pig-nosed Turtle, Radiated Tortoise, Tiger; all by the shore) | a shore: sand, a line of surf, sea beyond. No marker, palm or shell | `terrestrial`: a marker on a bank; `wetlands`: reeds; `one_island`: land with water all round |
| `system:marine` (1) | open sea to the horizon with large waves and the `Marker` standing in it, no land | `terrestrial`: the marker is on land; `freshwater`: a whole card, no marker or horizon |
| `birth:live` (50, all mammals) | a young one inside the outline of a larger, plain body | `eggs`: one plain egg outline; `young:one`: parent and young side by side. No bottle or teat: that says "mammal", more than the question |
| `lifespan:medium` (26) | `lifespan:long`'s calendar with "5–20" and one sheet under it instead of two | `long`: "20+" and two sheets |

- **Special case.** Only "Surprise me" asks `system:marine`, and it has one holder. Test it in the places group with `habitat:marine`. The readers' word list gives both labels as the game shows them ("In the sea?", "Coasts & sea?").
- **Hardest:** `birth:live`. If a drawing fails the reader test twice, it keeps its category's mark, as the docs allow; record that. Don't hold the release for it.
- **`lifespan:short` stays undrawn.** No animal has it, so no round asks it. It also stays the "question without a drawing" on the drawings page.
- **Lists to change:** in `scripts/e2e/drawings.mjs`, `NO_PICTURE` has the decoy "gives birth", which is now a real label: use another word. In `docs/CONTENT_SOURCES.md:205`, the sentence that names the questions without a drawing. The `panel` part reads `DRAWN_TAGS`, and none of its checks needs an undrawn question.
- **H54** asks whether to draw five of these. The new handoff item replaces that question.

### 3. Countries for 45 and 49

In `RANGES_SQL` (`scripts/content.ts:72-85`) two steps replace `country_animals`. The area line doesn't change.

```sql
country_overlaps AS MATERIALIZED (
  SELECT c.adm0_a3, c.name, k.species_id, count(*) OVER (PARTITION BY c.adm0_a3) AS animals
  FROM country_shapes c JOIN kept k ON ST_Intersects(c.geom, k.geom)
  WHERE ST_Area(ST_Intersection(c.geom, k.geom)::geography) >= LEAST(0.05 * ST_Area(k.geom::geography), 5e9)
), country_animals AS (  -- shared by two animals or more, or the only kind this animal has
  SELECT o.adm0_a3, o.name, o.species_id FROM country_overlaps o
  WHERE o.animals >= 2 OR NOT EXISTS (SELECT 1 FROM country_overlaps x WHERE x.species_id = o.species_id AND x.animals >= 2)
)
-- and in the final SELECT: FROM country_animals c WHERE c.species_id = a.species_id
```

**Proof.** The rule only adds rows, and only for an animal that had none. Measured on the dev copy, read only, 2 min 10 s (`$S/scripts/ranges-dev.sh`): of 117 profiles only two change. 45 gets Comoros, 49 gets the Dominican Republic.

**Haiti is not added.** It has 110 km², 0.8% of the Solenodon's range, under the 5% line that every animal follows. The region is the Caribbean either way, and the animal's note names both countries. The handoff item tells the owner, so he can overrule it.

**The Dominican Republic's name.** The map data calls it "Dominican Rep.", so the stored sentence would end in two full stops: "It lives in Dominican Rep..". Fix the name, not the sentence, in two small places:

- `regions.ts:57`: `'Dominican Rep.'` becomes `'Dominican Republic'`.
- `content.ts`, `ranges` mode (:188): each country's name is `countryName(code) ?? name`, so the names come from the game's own table.

Measured: the table agrees with all 643 country names in today's profiles, so no other profile changes. `countryClue`, `countryNamesIn` and `journal.mjs:232` stay as they are and agree: the sentence is "It lives in Dominican Republic." and the page's row says "Dominican Republic". The check for giveaway sentences (`giveawaysOf`) then also knows the full name.

**Effects, measured on the regenerated profiles** (before the name fix, which changes no tag):

- 45 gets `region:east-africa` and Africa; 49 gets `region:caribbean` and North America. No other animal's record changes, and no field note.
- Africa goes from 35 to 36 animals and 26 to 27 groups, North America from 21 to 22 and 15 to 16. Every animal still leads a group.
- `content -- preview` shows no problem: no witness sentence names their countries or regions. Their two sentences that do ("It lives only on …") are notes without a tag, which no round deals.
- One content test fails, `chapterCompare.test.ts` "V2: no countries on record". It uses 45 and 49 as its animals without countries. Change it to take the countries out of the pool itself.
- Places and the globe don't change: they already list both. The build needs no view refresh, since no range and no animal is new.
- The turtle chapter doesn't change. No chapter names the Dominican Republic.

**No giveaway.** When a round asks a region, `spoilers.ts` keeps `region`, `realm` and `country` back for every animal of the board, in the guide and in the journal. When it doesn't, a country answers none of its questions. On the board an animal's page has no notes, map or links.

**What goes live when:**

- **At the deploy:** everything else. The live pool still has no country for 45 and 49, so they come up only in "Surprise me", as today. `region:caribbean` isn't asked on a continent.
- **At the owner's content build:** both are dealt on their continents. No code waits for it. Rounds in progress still resume, because records are only added.
- **On the dev copy:** the release unit builds it after the deploy, once `main`'s CI run has ended (`docs/SHAPEFILE_BEST_PRACTICES.md`, step 9), never before the merge.

Comments to change: `profiles.ts:390`, `trace-range.ts:389`, `SHAPEFILE_BEST_PRACTICES.md:159`, and `countryName`'s own (`regions.ts:312`: a short name, except the Dominican Republic's, and why).

### 4. Requests and the E2E's browser

**Proven:**

- The second request is Chrome's own, for the grid's `<img>`. No script starts it, it comes 200–450 ms after the first, and each `<img>` enters the page once. The browser's log and the stub agree, so it is not a network retry.
- It needs the lazy attribute:

| | loads | with a request too many |
|---|---|---|
| as it is | 134 | 4 (one of them asked for four photos again) |
| the same page with the attribute blocked | 270 | 0 |

- All four came in loads where Chrome asked for the photos as soon as their address was set. In the busy run that was 27 of 70 loads, 3 of them bad. With the attribute blocked it was 113 of 270 loads, none bad. At the old rate that would happen about twice in a million.
- It doesn't depend on what the player found: it also hits the load the others are compared with.

**Hypotheses:**

- Why Chrome does it: React sets `src` before `loading`. A photo still in memory from the page before then loads at once, and the lazy load asks again. A bare page without the app didn't show it in 60 loads, so something in the app's page is needed too.
- Players rarely see it: the stub answers `no-store`, and Wikimedia doesn't, so a real browser should reuse the photo.

**Fix in the app:** remove `loading="lazy"` from `AnimalCard.tsx:20`. It is the game's only `<img>` that asks for a photo itself; the others draw what `loadPictures` fetched.

**The test keeps comparing counts,** since the app asked twice. If the proof run after the change (section 5) still shows a repeated request, fall back to the brief: compare Wikimedia's addresses, not counts, and record that the cause isn't fully known.

Two places start counting before the page before has settled: `seedSave`, and the first reload in `checkReleases` (`requests.mjs:457`). Both get a `settled`.

**A request that never ends fails the run, by name.** In `settled`:

- `pending` keeps each request's address with its page load.
- The step is over when nothing is on its way and nothing has started or ended for 1 s, as today.
- When something is still on its way but nothing has started or ended for 30 s, stop waiting: put each address in `report.requests.unended` with the step's name, forget it, and go on. So the run never hangs, and the other checks still run.
- At the end the part always makes one check, `requests: every request ended`. It fails when the list isn't empty, and its detail names the addresses and the steps. A comparison after such a step can't be trusted, so the run must not pass.
- 60 s of requests that keep coming still throws, now with the addresses.

The cause of the request that never ended is not known; it didn't come up here. The next report will name it. As a gap in the test it wouldn't hold the release, but it can't pass unseen either.

**`cdp.mjs`** (working copy: `$S/proto/scripts/cdp.mjs`, about 25 lines changed):

- A new exported error, `Gone`: the browser, or the tab a command was for, is gone, so trying again can't help.
- `close()` rejects every waiting command with it. So does an unexpected end of the connection (`ws.onclose`), such as Chrome crashing. `send` after either rejects at once.
- When a tab closes (`Target.detachedFromTarget`), its waiting commands are rejected too. Chrome doesn't answer them: without this, a lane inside `evaluate` waited for the whole command limit (measured).
- `waitFor` throws a `Gone` instead of trying again. Chrome's own "Session with given id not found" counts as one. Any other error still means "not yet".
- **A rejection nobody waits for doesn't end the run:** just before it rejects a command for one of these reasons, it gives that command's promise an empty handler. Whoever awaits it still gets the error. All other failures stay loud: no handler on ordinary errors, and no process-wide `unhandledRejection` handler.

**`requests.mjs`: a failed lane stops the others** (tried in `$S/proto/scripts/lanes.mjs`). One `AbortController` for the part, `stop`:

- `allOrStop(running)` replaces both `Promise.all` calls. A lane that throws calls `stop.abort(error)`, and only the first error counts. It waits until all have settled, then throws that first error.
- `inLanes` starts no new task once `stop` is aborted.
- `inContext` starts nothing once aborted. On abort it disposes its browser context, so the lane's next command, or the one it waits in, fails with `Gone`. Disposing happens once, on abort or at the end.
- `settled` sends no command, so it checks `stop` itself on every turn.

So no lane makes another check after the stop, and the `finally` of `checkRequests` closes the stub and forgets the tabs only when nothing uses them. A later part starts on a quiet browser.

**Measured on the prototype:**

| Case | Result |
|---|---|
| `hang.mjs`: the browser closed while a lane waits | the process ends at once, was 41 s with an 8 s limit |
| one lane fails, others wait in `waitFor`, `evaluate` and `settled` | all settled 0.1 s later, the first error reported, no queued task started, a later tab works |
| a command nobody waits for when the browser closes, and one sent after | exit 0, no unhandled rejection |
| Chrome killed during a `waitFor` | "Chrome is gone" after 0.02 s |
| `check-live-board.mjs` (the deploy's check) on a local page with a board, and on an address that doesn't answer | OK with exit 0; BAD with exit 1 after its three attempts |

`chapter.mjs` also runs tabs side by side with `Promise.all` (:1193, :1290, :1390). It closes nothing they share, so it stays as it is.

### 5. Verification design

**How each part can fail, and what shows it:**

| Failure | Check |
|---|---|
| a best deck is missing, or a listed one isn't valid | unit: `bestDecks` equals the brute-force list for every group of every place |
| the deck depends on the mystery or on the order of ids | unit: today's test (:273), now on `drawQuestions` |
| the deck depends on the browser's language | unit: the questions of a group come in code-unit order. The same test with `localeCompare` made to answer the other way round gives the same decks |
| the same deck twice in a row; or none when there is only one; or `last` from another group | unit on made-up groups, and E2E |
| rare questions aren't likelier; an uncounted question or a group without a deck passes | unit: shares over fixed seeds against the weights; a throw for each |
| the app, the E2E and the bot deal differently | E2E: the page's round equals `dealRound`'s |
| a save is dropped or gets new questions | E2E, and one real save from `main` |
| the app fails with the new countries, or without them | E2E with both pools |
| a drawing is wrong, unclear or faint | reader tests, `panel` part, drawings page |
| an answer shows on the board | E2E: guide and journal page in rounds that ask a region, `habitat:marine` or `system:marine` |
| the deploy's or the website's check breaks on the new `cdp.mjs` | both are run (below) |

Write the unit tests' failure list into the test file before the code. The brute-force test exists (:304) and only needs to collect all winners.

**The spoiler rule in the tests: one copy, still by hand.** New `scripts/e2e/keptKinds.mjs` exports `keptKinds(tags)`: from a round's whole tags, the kinds it keeps back. Its table is written out there and not read from `spoilers.ts`, so a change in the game's own table still fails (the reason `journal.mjs:27` gives; that comment moves with it). It replaces both copies and serves the new part, so there is one table in the game and one in the tests.

```js
const ALSO_KEPT = { covering: ['class', 'order'], birth: ['class', 'order'], region: ['realm', 'country'], 'habitat:marine': ['system'], 'system:marine': ['habitat'] };
export const keptKinds = tags => new Set(['family', ...tags.flatMap(tag => { const kind = tag.slice(0, tag.indexOf(':')); return [kind, ...(ALSO_KEPT[kind] ?? []), ...(ALSO_KEPT[tag] ?? [])]; })]);
```

- **`spoilers.ts`:** the same two entries in `ALSO_ANSWERS`. `keptBack` (:20-24) looks up each order's kind and its whole tag.
- **`journal.mjs`:** `ALSO_KEPT` (:28) and the local `keptKinds` (:210) go. `keptFindings` (:258) takes the round's `orders` in place of `asked`, and so do its call (:624) and the two calls of `keptKinds` (:264, :614). `asked` (:610) stays for the check at :612.
- **`card.mjs`:** `TELLS_GROUPS` (:20) goes. `findings` (:101) makes `kept = keptKinds(orders)`. The traits wanted (:110) and the chips that would answer (:121) go by `kept.has(kind)`, and "class and order are kept back" (:123) by `kept.has('class')`. The region round's search (:130) passes the round's tags to `keptKinds` and wants one without `class`.

**New E2E part `deals`** (`scripts/e2e/deals.mjs`; in `parts.mjs` after `card` and before `requests`), built on `savedRounds` and `seedFinder`. The pool with the new countries is `contentPool` of `tests/clueGame/contentPool.ts`, loaded with `importSrc('../tests/clueGame/contentPool.ts')` (measured: it bundles, 117 animals), not a second builder.

1. One Oceania group from six seeds. In the page: the same five animals, and four questions that everyone has a record for, that tell all five apart and have four different faces. At least three different decks. Each equals `dealRound`'s.
2. One seed twice: the same animals, mystery and questions.
3. A seed whose second round has the same group and would repeat the deck without the rule. Name the animal, go on, compare. Then the same with a reload on the end card (another seed, found with `rngAfter`).
4. A save that holds another best deck of its group: after a reload its questions are still there.
5. The new pool answered in place of `/api/clue-game/pool/`: Africa deals 45, North America deals 49. This tests the state after the content build without a database.
6. No answer shows. Three rounds: one that asks `region:caribbean` (the new pool), one that asks `habitat:marine` but not `system` (Africa), one that asks `system:marine` but not `habitat` ("Surprise me"). For each animal of the board, the guide has no label of a kind in `keptKinds`, and the journal page no such row or label. The check also counts how many labels were held back, so an empty page can't pass.
7. In Node, 500 seeds a place: every deck is valid, and every tag of the table in section 1 comes up. The counts go into the report. `region:caribbean` is looked for in the new pool.

All of these cases exist within 500 seeds (measured in Node, `$S/proto/scripts/seeds.ts` and `deals-cases.ts`), for example: 45 in Africa at seed 18, 49 in North America at 15, the Caribbean at 58, the coast in Africa at 8, the sea in "Surprise me" at 353, a repeat avoided in Oceania at 188, and after a reload at 256. The part searches for them itself.

**Once, by hand:** save a round played on `main`'s code before the change, load it on the branch, and keep both in the artifact.

**Existing tests to change:**

- `animalBoard.test.ts`: everything that calls `dealClues`, or `newAnimalRound` without questions (:50, :73, :235-335, :340, :422, :577, :601, :626, :753). A small helper gives them the first best deck. "One question per category" (:288) becomes "every question of the split". "Q3" (:753) goes.
- `savedGame.test.ts:26` (the helper) and `chapterCompare.test.ts` V2 (above).
- `card.mjs` and `journal.mjs`, for F7 (above).

**The default seed, under both pools.** The live pool has no country for 45 and 49. The dev copy, and so CI, gets them at the release. The default run (`DEFAULT_RUN`, `e2e.mjs:49`) must reach every case under both. It plays Africa, not "Surprise me".

- **Seed 7, checked in Node** (`$S/proto/scripts/seeds.ts`): Africa's rounds 1 and 2 are the same under both pools, rounds 3 and 4 differ. Round 1 is what `panel`, `requests` and the resume test deal: its answers are No, No, No and Yes, so `panel` has the Yes and the No it needs.
- **The searches of `card` and `journal`** find their rounds under both pools. The first ones they find also meet `journal`'s extra conditions (an animal alone in its order, an animal met in a chapter).
- **Not checked:** the `game` part's cases that depend on how the rounds are played (the idle hint, a tie in the sort, and so on, `e2e.mjs:2703-2715`). Only a run can tell.
- **How to check them:** `$S/scripts/run-placed.sh <parts>` runs E2E parts on the new pool: a dev server on the dev copy, and in front of it a small proxy that answers the pool from this repo's profiles. Measured with today's code: the `card` part passes through it, 203 of 203, no console errors. Use it for the intermediate run of `game`, `panel`, `card` and `journal`, once the code is in. The final full run plays the live pool. So each pool gets one run, and none is extra.
- If seed 7 misses a case under either pool, take another default seed that reaches them all under both, change it in `e2e.mjs` (:30, :31, :47, :49) and `docs/CLUE_MATCH.md`, and record it. Don't soften a check. Seeds 1 to 30 all give `panel` its Yes and No under both pools, except 3, 9, 14 and 26.

**Requests, after the change:**

- **The proof again:** `$S/scripts/repeat-photos.mjs` on the changed app, as in the proof: three tabs, one busy process, a dev server on port 3100, about 800 s. At least 270 loads, every one with 15 requests asked and 15 received. At the old rate, 270 clean loads would happen about three times in ten thousand.
- `E2E_PARTS=requests` once, green, `report.requests.unended` empty. Five runs, as first planned, would say little next to 270 loads.
- **The stop, once by hand:** make one lane throw (a line that isn't committed). The report has that one failure and no others from the part, and the process ends by itself.

**`cdp.mjs`'s other users, after the change:** `node scripts/check-live-board.mjs` (its default address: one page load of the live game, read only) and `npm run e2e:site`. `drawings.mjs` runs anyway for the drawings page. `scripts/shots/` uses the same two functions and nothing else of it. The deploy runs the first one after the merge, so a fault there would mean a revert.

**Then:** the bot on all places against `$S/balance-before/`, the full suite once, and the playtest per continent. `$S/e2e-final/` gets the drawings page and the counts.

### Rejected alternatives

- **Draw any valid deck, not only the best:** more variety, but it changes the difficulty the rank protects.
- **Count n over all continents, or over animals:** fewer different questions in the place being replayed.
- **Count n over best decks:** at most 0.9 more different questions in 100 rounds, for all the load time won (table in section 1).
- **Pick a question first, then a deck with it:** about 0.4 more different questions, for two draws and a harder rule. **Weights multiplied:** one or two decks win almost always. **No weight:** leaves rare questions rare.
- **Draw from the session's own rng:** changes every seed's later animals, and ties the deck to the retry loop.
- **Remember past decks, or put them in the save:** the brief says no history, and a new key drops older saves.
- **A new rules version:** drops rounds in progress for nothing.
- **A list of exceptions for 45 and 49, or editing the profiles by hand:** the next such animal fails the same way.
- **Drop the two-animal rule:** changes the countries of many animals.
- **End the country sentence without a second full stop:** `countryNamesIn` couldn't tell "Rep." from "Kenya.", so it and `journal.mjs` would need a list of short names. One full name is less.
- **Compare addresses instead of counts in the requests part:** hides a real double request. It stays the fallback.
- **List a request that never ends, but pass:** a comparison made while one is on its way can be wrong.
- **A process-wide `unhandledRejection` handler:** hides every other failure.
- **Let the tests read the spoiler table from `spoilers.ts`:** then they could never catch a wrong one.
- **`loading="eager"`:** the default; removing the attribute is less code.
- **Keep back `system` whenever any habitat is asked:** hides true, useful chips in most rounds.
- **Build the dev copy, or a database of our own, to test the new pool:** the first breaks other branches' CI, the second needs the range tables. A pool answered from the profiles needs neither.

### Decisions

- The design's decisions are A1 to A16.

- **A1.** The weight is 1/n² summed over the deck, n counted over the place's own groups that can ask the question. Chosen on the counts above; the bot shows no change in difficulty. Kept after the reviews: counting over best decks gains too little.
- **A2.** The deck has a stream of its own, made from the board seed. No mystery or retry state can reach it.
- **A3.** `last` is the round before, also across a new trail. Only the tags count, not their order.
- **A4.** The rules version stays `055-2`, so saves resume.
- **A5.** One new module, `dealer.ts`, holds the deal for the game and the E2E. The bot shares its dealer, board seed and questions, and keeps its own pick of group and mystery. `newAnimalRound` always gets its questions.
- **A6.** Both sea drawings go in the card's window. No new ground.
- **A7.** A drawing that fails twice keeps its category's mark and doesn't hold the release.
- **A8.** The area line stays, so the Solenodon has the Dominican Republic but not Haiti. The brief expected both. The handoff item says so.
- **A9.** The repeated request is fixed in the app; the test keeps its counts. Fallback: compare addresses.
- **A10.** A request that never ends is a failed check that names its address and step, 30 s after anything last started or ended. The run goes on.
- **A11.** `habitat:marine` and `system:marine` keep each other back, in `spoilers.ts` and in the tests' own `keptKinds.mjs`. A small addition to the brief, needed because the draw now asks the first one.
- **A12.** No profile build on the dev copy before the merge. The E2E answers the new pool itself.
- **A13.** Questions are ordered by code units and weighted by `1 / (n * n)`, so a seed deals the same in every browser and language.
- **A14.** Country names in the profiles come from the game's own table, where the Dominican Republic has its full name.
- **A15.** `cdp.mjs` fails waiting commands when the browser or their tab is gone, however it went. Only those rejections get an empty handler.
- **A16.** The first failed lane of the `requests` part stops the others, and all settle before the part cleans up.

### Open risks

- **The default seed:** seed 7 gives every case that depends only on the deal. The `game` part's cases that depend on play are not tested. Finding another seed costs a few runs of that part.
- **The photo fix** was tested by blocking the attribute in the browser, not by changing the code. Repeat the run after the change.
- **The request that never ends** has no known cause. If it comes again, the run now fails and names it.
- **Phone load time** is not measured.
- **`birth:live`** may be hard to draw without saying "mammal".
- **Facts never asked before** now decide rounds. A wrong record would show for the first time; the playtest should look at the eight tags.

**Docs to update with the code:** the header of `animalBoard.ts`, `docs/CLUE_MATCH.md` (a group's questions vary; `deals` in the `E2E_PARTS` list, :126), `CONTEXT.md` "Question", `AGENTS.md` (`dealer` in the rules line, `deals` in the `E2E_PARTS` list), the header of `e2e.mjs` (:14), `docs/CONTENT_SOURCES.md:205` and the comments named in section 3.

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **A10 lets an unknown fault pass.** A request that never ends would only be listed in `report.requests.unended`. Its cause is unknown, so it may be the app's. And "none gets weaker" doesn't hold: `settled` also waits for what a request brings next (the pool brings the photos), so a step read while one is still on its way can compare two short lists and pass. Keep the 15 s rule and the addresses, so the run goes on and nothing hangs, but record it as a failed check that names the addresses. A harness fault doesn't block the release, so nothing is lost, and the owner's rule (fail loud) is kept.
2. **`cdp.mjs` is on the deploy's path, and the plan doesn't test it there.** `deploy/deploy.sh:87` runs `deploy/check.sh`, which runs `scripts/check-live-board.mjs` on this file; `e2e-site.mjs`, `shots/` and `drawings.mjs` use it too. A `close()` that rejects waiting commands can end any of them with an unhandled rejection, and a failed check after the merge means a revert. Add to the Verification, after the change: `node scripts/check-live-board.mjs https://play.critterconnect.org/explore/` (one page load, read only) and `npm run e2e:site`. Say how "a rejection nobody waits for" is kept from ending a run: in `close()`, give each waiting command's promise a handler before rejecting it. No process-wide `unhandledRejection` handler: that would hide every other failure.
3. **The draw would follow the browser's language, so "same seed, same round" breaks.** `questionGroups` orders tags with `localeCompare` (`animalBoard.ts:107`). Measured on the 58 askable tags: in Lithuanian and Latvian `trees:yes` comes before `trees:no`; 12 other languages tried give today's order. Today that only changes which of the two a split keeps. With the weighted pick, the place in the list of best decks decides the deck, so such a player gets other questions from the same seed, and the E2E (en-US) can't see it. Fix: compare tags by code units in `questionGroups`. Measured: that gives exactly today's order in en-US, so nothing else moves. For the same reason write the weight as `1 / (n * n)`, not `n ** -2`: division is exact in every engine, `**` is not promised to be.

MISSED:
1. The regenerated profile 49 makes the game's first clue sentence with two full stops: "It lives in Dominican Rep.." (`$S/preview-fixed.txt:3493`; none in `preview-now.txt`). The animal's page strips one (`countryNamesIn`), the stored row keeps both. Fix `countryClue` for a name that ends in a full stop, or record that it is accepted.
2. `DEFAULT_RUN` names seed 7 in the code (`scripts/e2e.mjs:49`). The mission's E2E plays the live pool and CI plays the dev copy, which gets 45 and 49 at the release. "Surprise me" then has other counts (best decks 7,092 → 7,180, measured), so a seed can reach every case under one pool and miss one under the other. Whatever seed is kept must reach them all under both pools, checked in Node before the full run.

SHOULD-CONSIDER:
1. Requests: say how many loads `repeat-photos.mjs` must show clean (270 or more with the two busy processes, as in the proof; five runs of the part say little at 3 bad loads in 100). Name the fallback if a double request still shows: the brief's, compare addresses.
2. E2E item 5: build the pool with the builder `tests/clueGame/contentPool.ts` already has, not a second copy.
3. The bot keeps its own draw of group and mystery, so F6 is closed for two callers of three. Say so in `dealer.ts`, or it reads as a copy someone forgot.
4. Docs and handoff: `AGENTS.md`'s `E2E_PARTS` list gets `deals`; the handoff item says the Solenodon's page will show the Dominican Republic only (A8), so the owner can overrule it.
5. E2E for A11: also one "Surprise me" round that asks `system:marine`, since the rule has two directions and the plan tests one.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Seeded deals depend on locale.** I reproduced different decks for Asia seed 7 under English and Uzbek. Define a locale-independent ordering for deck enumeration.
2. **A10 permits false privacy-test passes.** An unfinished request can trigger later requests after comparison. Keep the timeout bounded, but fail the affected check and report outstanding addresses.

SHOULD-CONSIDER:
1. Count rarity across groups whose best decks actually contain the question. In Asia, `diet:meat` qualifies for nine groups but appears in only one group's best decks.
2. Cover unexpected browser disconnection alongside explicit CDP shutdown. Verify the shared client's deployment and website consumers.
3. Test both directions of the marine spoiler rule.
4. Verify the default E2E seed against both content pools.
5. Review used `agent/cc-question-variety` at `9eabc013`. Remote freshness remains unverified because the read-only filesystem blocked fetching.

**Checked by the lead, for the Revision** (`$S/scripts/astra-count.ts`, run from `$S/proto/`; prototype, today's profiles):

- MUST-FIX 1 is real, and the same as Fable's 3. Uzbek also moves `covering:shell` and `habitat:shrubland`. Code-unit order equals en-US order inside every prefix, so Fable's fix covers it.
- MUST-FIX 2 is the same as Fable's 1.
- SHOULD-CONSIDER 1 is real: in Asia 9 groups can ask `diet:meat`, 1 has it in a best deck. Counting n over best decks asks slightly more different questions everywhere. It needs every group's best decks at load, which the design avoids, so the Revision weighs the load time against the gain:

| Different questions after 25 / 100 rounds | n = groups that can ask it (A1) | n = groups with it in a best deck |
|---|---|---|
| Africa | 34.0 / 40.7 | 34.4 / 41.1 |
| Asia | 26.3 / 34.2 | 27.0 / 35.1 |
| North America | 28.7 / 33.3 | 28.9 / 33.5 |
| South America | 25.1 / 30.3 | 25.2 / 30.4 |
| Oceania | 23.0 / 26.7 | 23.3 / 26.9 |
| "Surprise me" | 37.8 / 50.6 | 38.2 / 51.2 |

- SHOULD-CONSIDER 5: `git fetch` ran afterwards. `origin/main` is still `2f3d5872`, this branch's base.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **A11 changes the `spoilers.ts` contract to tag-keyed trait-chip hiding, breaking `card.mjs` and leaving `journal.mjs` incomplete.** Today `spoilers.ts:10-23` only maps prefixes (`covering`, `birth`, `region`) to non-chip metadata (`class`, `order`, `realm`, `country`). Adding `'habitat:marine': ['system']` and `'system:marine': ['habitat']` hides sibling trait chips in `guideSections.ts:22` and `animalPage.ts:115`, but:
   - `card.mjs:103-118` computes expected field-guide chips strictly from asked prefixes (`!asked.includes(kind)` at `:109`) with no cross-kind hiding for `KINDS`, and the plan does not update `card.mjs`. Any round dealt by `card.mjs` that asks `habitat:marine` without `system` (e.g. Africa at `:123`, where Radiated Tortoise holds `habitat:marine`) will fail `:115`.
   - The plan only updates `ALSO_KEPT` at `journal.mjs:28`, but `keptKinds` (`journal.mjs:196`) is called with `asked` (prefixes only, `:606`, `:609`, `:249`), never full tags (`orders`), so tag keys in `ALSO_KEPT` are never matched. Update both `card.mjs` and `journal.mjs` to derive kept kinds from full `orders` tags.
2. **F4's `cdp.mjs` fix does not close the multi-lane teardown race inside `requests.mjs`.** When one lane throws inside `inLanes` (`requests.mjs:33-42`) or `Promise.all` (`requests.mjs:240`), `Promise.all` rejects immediately while sibling lanes stay active — and `inLanes`'s `while (next < tasks.length)` loop (`:36-39`) keeps starting queued tasks. `checkRequests`'s `finally` (`:247-248`) then closes the stub (`server.closeAllConnections()`, `:61`) and clears `asked` (`:248`) while the browser is still open (`e2e.mjs:3461`). Orphaned sibling tabs stop getting `Fetch.requestPaused` replies (`:98`, `:115`), fail against the closed stub on `watch`ed sessions (`:153`) right before `no console errors` / `no failed requests` (`e2e.mjs:3417-3418`), and will overlap with any E2E part placed after `requests` in `parts.mjs:3` (such as `deals`). Make `inLanes` and `checkRequests` stop dispatching new tasks on error and settle/dispose in-flight lanes before `finally` tears down `stub` and `asked`.

SHOULD-CONSIDER:
1. **Keep `boardSeedOf` preserving the given `suspects` order.** `ChapterPlay.tsx:24` passes unsorted suspect IDs (e.g. `[15, 20, 21, 18, 19]` in round 1) to `useAnimalSession.ts:113`; sorting inside `boardSeedOf` would alter turtle chapter boards and violate the brief's "turtle rounds don't change" rule.
2. **Specify fail-fast behavior in `drawQuestions` when `bestDecks` returns `[]`.** The plan notes throwing on a tag missing from `askable`, but should also explicitly throw if no valid deck exists for `suspects`.
3. **Keep `countryNamesIn` and `journal.mjs:215` in sync if fixing profile 49's double period.** No existing profile's last listed country ends in `.`, so changing `countryClue` (`profiles.ts:267`) to emit `It lives in Dominican Rep.` causes `countryNamesIn` (`profiles.ts:269`) to strip the period from `Rep.` and affects `journal.mjs:215`.
4. **Cache `dealerFor` per place inside `seedFinder` (`savedRounds.mjs:15-20`).** Multiple E2E parts call `seedFor` repeatedly on the same continent/world; caching avoids rebuilding `dealer.sets` and `askable` on every search.
5. **Check `panel.mjs`'s Africa Yes/No invariant (`panel.mjs:170, 222`) when verifying the default seed.** A valid 4-question deck can give the mystery all-Yes or all-No answers, which `checkFilling` and `checkCells` reject (branch `agent/cc-question-variety` at `555c5869`; remote freshness unverified per no-network constraint).

**Checked by the lead, for the Revision** (against the code; links in the review turned into plain paths, words unchanged):

- MUST-FIX 1 is real. `card.mjs:109` leaves out only the asked kinds, so in a round that asks `habitat:marine` it would still want the "system" chips that A11 hides. `keptKinds` in `journal.mjs:210` gets kinds, never tags, so the plan's change to `ALSO_KEPT` alone would do nothing. It fails only if one of these parts is dealt such a round.
- MUST-FIX 2 is real. `checkRequests` catches the error (`requests.mjs:288`), closes the stub and forgets the tabs, and the run goes on to the closing checks, or to a later part, with the other lanes still at work. F4's fix acts only when the browser closes, which is later. It matters only in a run that has failed already: it adds false failures and hides the first.
- SHOULD-CONSIDER 1: the design already keeps today's text and order. SHOULD-CONSIDER 3 is right: `countryNamesIn` would turn "It lives in Dominican Rep." into "Dominican Rep", and no profile today ends its list in a full stop. This belongs with Fable's MISSED 1.
- SHOULD-CONSIDER 5 is right: `panel.mjs` needs a Yes and a No among the camera's answers in its Africa deal, so the default seed must give both.

## Revision notes

One revision, 2026-12-31. Every MUST-FIX is taken. Checked on the prototype; no app code changed.

**Fable**

- **MUST-FIX 1** (same as Astra 2): taken. A request that never ends is now a failed check that names its address and step (section 4, A10). The run waits 30 s, not 15, since a slow answer would now fail it.
- **MUST-FIX 2:** taken. A command failed by a close gets an empty handler just before it is rejected; nothing process-wide (section 4, A15). The deploy's check and `e2e:site` are in section 5. The deploy's check already passes and fails as it should on the prototype, on local pages.
- **MUST-FIX 3** (same as Astra 1): taken. Code-unit order and `1 / (n * n)` (F8, A13). Measured: 0 of 18,000 deals change in English, 1,752 in Uzbek. Lithuanian changes none, since `trees:no` is never asked.
- **MISSED 1** (with Gemini 3): fixed by the name, not the sentence: "Dominican Republic" (section 3, A14). `countryClue`, `countryNamesIn` and the test stay as they are, and only profile 49's text changes.
- **MISSED 2** (with Astra 4 and Gemini 5): taken and mostly checked in Node (section 5). One correction: the default run plays Africa, not "Surprise me".
- **SHOULD 1:** taken. At least 270 clean loads, and the brief's fallback is named (A9).
- **SHOULD 2:** taken. The E2E loads the tests' own pool builder; measured that it bundles.
- **SHOULD 3:** taken. The bot's own pick is said in A5 and in a comment in the code.
- **SHOULD 4:** taken. `AGENTS.md` lists `deals`; the handoff item says that Haiti is left out.
- **SHOULD 5** (same as Astra 3): taken. `deals` case 6 has a round for each direction.

**Astra**

- **MUST-FIX 1:** taken, as Fable's 3.
- **MUST-FIX 2:** taken, as Fable's 1.
- **SHOULD 1:** rejected. It gains at most 0.9 different questions in 100 rounds, and listing every group's best decks takes back all the load time won: 76–82 ms for "Surprise me", 39 ms for Africa, more on a phone (section 1). So no number of section 1 had to be measured again.
- **SHOULD 2:** taken. An unexpected end of the connection fails the waiting commands too: "Chrome is gone" 0.02 s after Chrome was killed (section 4).
- **SHOULD 3:** taken, as Fable's SHOULD 5.
- **SHOULD 4:** taken, as Fable's MISSED 2.
- **SHOULD 5:** nothing to change. The lead fetched afterwards: `origin/main` is still this branch's base.

**Gemini**

- **MUST-FIX 1:** taken. The tests get one hand-written copy of the rule, by whole tag, in `keptKinds.mjs`, in place of the two in `card.mjs` and `journal.mjs` (section 5, A11). `panel.mjs`, `chapter.mjs` and `e2e.mjs` need no change.
- **MUST-FIX 2:** taken. The first failed lane stops the others, and all settle before the stub closes (section 4, A16). Tried on the prototype: 0.1 s. It needed one more rule in `cdp.mjs`: Chrome doesn't answer the commands of a tab that has closed.
- **SHOULD 1:** taken as a written rule: `boardSeedOf` keeps the order it is given (section 1).
- **SHOULD 2:** taken. `drawQuestions` throws when the group has no deck.
- **SHOULD 3:** taken, with Fable's MISSED 1.
- **SHOULD 4:** taken. `seedFinder` keeps one dealer per continent.
- **SHOULD 5:** taken and checked: seed 7's Africa deal has a Yes and a No under both pools.

## Steps

"§" is a numbered section of Architecture. One item is one session. Read "How every step runs" first.

### How every step runs

`S=/srv/critter-ai/agent-state/missions/cc-question-variety`. One heavy job at a time (2 CPUs). Line numbers here and in Architecture are those of `2f3d5872`. Earlier steps move them, so search by name.

- **(Q) Quick checks:** `npm run typecheck`, `npm run lint` and `npm test`, all exit 0. `npm test` has 326 tests today.
- **(E) E2E on the live pool,** only the parts the step names. It only reads the database. It starts its own dev server.

  ```sh
  df -h /      # under 1.5 GB free: rm -rf .next-e2e .next .test-dist e2e-artifacts/*
  CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_PARTS=deals npm run e2e:fresh > $S/step-e2e.log 2>&1; echo "exit $?"
  grep -E "FAIL|not reached|checks passed" $S/step-e2e.log
  ```

- **(P) E2E on the pool with the new countries** (§5, "How to check them"): `$S/scripts/run-placed.sh journal,card > $S/step-e2e.log 2>&1; echo "exit $?"`, from the repo root, then the same `grep`. Bash timeout 5700000 ms. It uses the dev copy, ports 3100 and 3102 and `.next-e2e`, so never beside (E). It works only once step 2 is in.
- **Both must exit 0 with nothing "not reached".**
- **(A) Keep one intermediate artifact.** After (E) or (P), move the run over the last one:

  ```sh
  r=$(ls -d e2e-artifacts/*-seed* | tail -1); [ -f "$r/report.json" ] && rm -rf $S/step-e2e && mv "$r" $S/step-e2e && rm -rf e2e-artifacts/*
  ```

  With step 1's deletion of `$S/baseline-e2e`, the mission never holds more than `step-e2e` and `e2e-final`.
- **Database.** `.env.local` is the **live** database: read only. A command that needs the dev copy runs like this, and never without the check:

  ```sh
  ( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy || exit 1; set +a
    [ "$(./scripts/db -tA -F/ -c 'select current_user, current_database()')" = critter_dev/phaser_june_dev ] || { echo 'not the dev copy'; exit 1; }
    <the command> )
  ```

- **If a step is too big,** split it here at a point where (Q) and its E2E pass, and do the first half.

### Checklist

- [x] **1. Each photo is asked for once, and a failed E2E lane stops the run cleanly.** §4, all of it. F3, F4, F5; A9, A10, A15, A16.
  - **First, before any app change: one real save from `main`'s code** (§5 "Once, by hand"). `git diff --quiet origin/main -- src` must hold. On `$S/scripts/dev-server.sh` (port 3100), a small script in `$S/scripts/` plays a seeded Oceania round (started from a save, as `savedRounds.mjs` does: a `?seed=` game is never saved) until at least one question is answered and one animal is ruled out. It saves `sessionStorage['cc:explore:game']`, a screenshot and the commit in `$S/main-save/`. Then it ends the round and saves the same on the round-end card.
  - Then `cp $S/baseline-e2e/full/report.json $S/baseline-report.json`, and `rm -rf $S/baseline-e2e` (90 MB, not needed again).
  - Files: `scripts/cdp.mjs` (from `$S/proto/scripts/cdp.mjs`), `scripts/e2e/requests.mjs`, `src/components/animalBoard/AnimalCard.tsx`.
  - Checks:
    - `node $S/scripts/hang.mjs` with `E2E_COMMAND_TIMEOUT_MS=8000`: the process ends right after "closed", not 40 s later.
    - `$S/proto/scripts/lanes.mjs` and `killed.mjs`, copied to `$S/scripts/` with their import pointed at the repo's `scripts/cdp.mjs`: as in §4's table.
    - **The photo proof** (§5 "The proof again"). Copy `$S/scripts/run-eager-long.sh` to `run-fixed-long.sh`, with `900` seconds, `lazy` in place of `eager` (then the script leaves the page as the app makes it), limits to match, and `repeat-fixed.txt` as its output. 900, because the proof's rate gives only about 269 loads in 800 s. Keep it a script: its `pkill -f` would also hit a shell command with the same text. Expected: at least 270 loads, all "asked 15 received 15". If not, A9's fallback.
    - **The stop:** a line that makes one lane throw, not committed, then (E) `requests`. The report has that one failure and no other from the part, and the process ends by itself. Remove the line.
    - `cdp.mjs`'s other users: `node scripts/check-live-board.mjs` (one page load of the live game) prints OK, exit 0. `npm run site:build`, `npm run site:serve` in the background (port 3101), `npm run e2e:site`: exit 0. All with `CHROME_PATH`.
    - (Q); (E) `requests`, green, `report.requests.unended` empty; (A).

- [x] **2. What the draw needs first: countries for 45 and 49, and the two sea questions keep each other back.** §3 all of it, and §5 "The spoiler rule in the tests". F2, F7; A8, A11, A14. Only "Surprise me" asks a sea question today, so on the continents nothing changes yet.
  - Files, countries: `scripts/content.ts`, `src/clueGame/regions.ts`, `src/clueGame/profiles.ts` and `scripts/trace-range.ts` (comments), `db/content/animals/45-*.json` and `49-*.json` (by the script only), `tests/clueGame/chapterCompare.test.ts` (V2).
  - Files, spoilers: `src/clueGame/spoilers.ts`, new `scripts/e2e/keptKinds.mjs`, `scripts/e2e/card.mjs`, `scripts/e2e/journal.mjs`.
  - Docs: `docs/SHAPEFILE_BEST_PRACTICES.md:159` and step 4 of its list (:56, "a country needs two animals"), and `docs/CONTENT_SOURCES.md:26`, which states the old rule too and isn't in §3's list.
  - Run `npm run content -- ranges` on the dev copy, as above. It only reads the database.
  - Checks:
    - `git status --short db/content` lists the two profiles and nothing else. `diff -r db/content/animals $S/proto/db/content/animals` differs only in "Dominican Republic".
    - `npm run content -- preview > $S/preview-after.txt`: no `PROBLEM`, and `It lives in Dominican Republic.` with one full stop.
    - `docs/SHAPEFILE_BEST_PRACTICES.md` asks for one more thing when a profile gains a country: the animal's Red List assessment must list it as extant (step 4 there; routes in `docs/CONTENT_SOURCES.md#research-access`). Look up Comoros for 45 and the Dominican Republic for 49. If the page can't be reached, the profile's own cited note is enough. Record it.
    - (Q); (P) `journal,card`; (A). The journal visits every animal's page, 45 and 49 with their countries.

- [x] **3. A group's questions are drawn, not fixed.** §1 all of it, and §5's table, "Existing tests to change" and "The default seed". F1, F6, F8; A1 to A5, A13. This is the riskiest step, and its code lands in one commit: `newAnimalRound` always takes its questions, so every caller changes with it.
  - **Order:** the list of failures (§5's table) at the top of the dealer's block in `tests/clueGame/animalBoard.test.ts`, then the tests, then the code. That file already has the made-up groups they need.
  - Files: `src/clueGame/animalBoard.ts`, new `src/clueGame/dealer.ts`, `src/components/animalBoard/useAnimalSession.ts`, `scripts/e2e/savedRounds.mjs`, `scripts/balance-044.ts`, `tests/clueGame/animalBoard.test.ts`, `tests/animalBoard/savedGame.test.ts`.
  - Docs: the header of `animalBoard.ts`, `docs/CLUE_MATCH.md` (a group's questions vary; the "Rules (pure)" row gets `dealer.ts`), `CONTEXT.md` "Question", `AGENTS.md` (`dealer` in the rules line).
  - Trap: `boardSeedOf` never sorts, or the turtle boards change.
  - Trap: the hook still says "Not enough animals …" when `dealer.sets` is empty, before it deals.
  - Trap: the prototype is a source for the search and the draw, not for the shape of the code. `$S/proto/src/clueGame/animalBoard.ts` holds three ways to draw; only the sum of §1 goes in.
  - Checks:
    - (Q).
    - **Difficulty:** `$S/scripts/balance.sh $S/balance-after`. It should give `$S/balance-proto-fixed/` again, the prototype with the same rule and the same profiles; explain any difference. Against `$S/balance-before/`, no place moves careful, novice or random by more than 3 points (found, ★★★). If one does, tune the draw, not the rules' numbers, before going on.
    - **Counts:** `node scripts/run-typescript.mjs scripts/balance-044.ts --deals --places africa,asia,north-america,south-america,oceania > $S/deals-after.txt`, and `--places world` to `$S/deals-after-world.txt`. The expected counts agree with §1's table.
    - **The save from `main`:** a script in `$S/scripts/` puts each file of `$S/main-save/` in the tab on `dev-server.sh` and reloads. The round has the same animals, the same four questions in their order, the same answers and marks. The new draw would give that group another deck for that seed, or the check shows nothing: say which. After "Next animal" on the ended one, a round starts. Screenshots go in the same folder.
    - (P) `game,chapter,panel,journal,card`; (A). `chapter` is there because the hook's chapter branch changes.
    - **The default seed:** if seed 7 misses a case, choose another as §5 says. `E2E_SEED=<n> $S/scripts/run-placed.sh game` lists what it misses under `notReached` instead of failing. Then `E2E_SEED=<n>` with (E) `game` too, since the live pool must reach every case as well.

- [x] **4. A new E2E part, `deals`.** §5 "New E2E part `deals`", its seven cases.
  - Files: new `scripts/e2e/deals.mjs`; `scripts/e2e/parts.mjs`; `scripts/e2e.mjs` (the import, the call after `card`, the header at :14).
  - Docs: `docs/CLUE_MATCH.md` (the `E2E_PARTS` list at :126, and a bullet for the part beside the others), `AGENTS.md` (the `E2E_PARTS` list).
  - Trap: `importSrc` (`e2e.mjs`) gives null for a module that doesn't build. Check the pool from `contentPool.ts` before using it, or case 5 fails without saying why.
  - Trap: CI stops its `e2e` job after 45 minutes, and `main`'s last run took 33. Deal by saves, as the other parts do, and never play a round out.
  - Checks:
    - **It can fail:** one run with the `habitat:marine` entry taken out of `spoilers.ts` and `last` ignored in `drawQuestions`, neither committed. Cases 6 and 3 fail, and no others. Put both back.
    - (Q); (E) `deals`, exit 0; (A). The report has the seeds it found and the question counts. Later steps use both.

- [x] **5. The eight drawings.** §2 all of it; A6, A7. The rules and the test with readers: `docs/CONTENT_SOURCES.md#adding-a-drawing`. How it went last time, and why some drawings look as they do: `plans/2026-12-31-cc-continent-panel.md`, "How a drawing is tested (R)" and "Drawing tests".
  - Files: `src/clueGame/roundPanel.ts` (`DRAWN_TAGS`), `src/components/animalBoard/tagDrawings.tsx`, `scripts/e2e/drawings.mjs` (`NO_PICTURE`), `docs/CONTENT_SOURCES.md:205`.
  - `NO_PICTURE`: "gives birth" goes, as §2 says. "coral reef" goes too: beside "Sea" and "Coasts & sea" it breaks the list's own rule, that no word says nearly the same as one with a picture. "pouch" stays: a reader who picks it for `birth:live` has found a real fault.
  - The word lists show "sea" and "coasts & sea", the labels the panel shows, not the columns' "In the sea?".
  - Two drawings in each group: body (scales, spines), habits (night, groups), places (both sea ones), life (`birth:live`, `lifespan:medium`). Every sheet shows its group's old drawings too.
  - Order: draw all eight, look at the pages yourself, then test the four groups with one set of pages. Each try gets a folder, `$S/drawings/<try>/`. Readers get copies of only their group's two blind sheets and its word list.
  - The truth reader needs every holder: write `$S/drawings/held.txt` from the profiles, for each of the eight the question and its animals.
  - A drawing that fails twice keeps its category's mark (A7). Record it, and tell the owner.
  - For the owner, a page with only the eight, each open, yes and no, with its words: a small script in `$S/scripts/` that draws with the app's own `CluePicture`, as `drawings.mjs` does. Save it as `$S/drawings/new-eight.png`.
  - Put the results in a table, `### Drawing tests`, under this checklist: one row for each drawing and try.
  - Checks: (Q); (E) `panel`; (A). `drawings.png` in the artifact shows the eight.

- [x] **6. Play a round on each continent, write up the counts, and draft the owner's item.** §5 "Then", "Open risks" (facts never asked before).
  - **Playtest,** one round on each continent, with the `playtest` skill. Copy `play.mjs`, `play-all.sh` and `sheet.mjs` from `/srv/critter-ai/agent-state/missions/cc-continent-panel/scripts/` to `$S/scripts/` and change their paths. Play on the pool with the new countries: `dev-server.sh`, `placed-pool-proxy.mjs` in front of it, base `http://localhost:3102`.
    - Seeds from `deals`' report or `seedFinder`: Africa deals 45, North America deals 49, Oceania asks about spines if it can. Together the five rounds ask as many of the eight tags as they can.
    - For each question that was never asked before, compare every animal's answer with its page. A wrong record would show here for the first time.
    - Look at every screenshot, light and dark. Report: `docs/playtests/<date>-question-variety.md`. Commit `$S/drawings/new-eight.png` beside it as `<date>-question-variety-drawings.png`, under 1 MB, so the owner can open it on his phone.
  - **Difficulty and counts,** one table each, in `$S/question-counts.md` and in Decisions:
    - The bot: `$S/balance-before/summary.txt` against `$S/balance-after/summary.txt`. Run the bot again only if `src/clueGame`, `db/content` or `scripts/balance-044.ts` changed after step 3 in a way that moves a number.
    - Questions per 100 rounds. Before: the `today` column of `$S/freq.txt`, blocks `fixed continents` and `fixed world` (today's dealer, 45 and 49 placed, so only the draw differs). After: `$S/deals-after*.txt`.
  - **For the release:** `$S/scripts/live-questions.mjs <base>` and `$S/release-smoke.sh`, as Verification describes them.
  - **The owner's item,** as a draft in `$S/handoff-item.md`, in `~/AGENTS.md`'s format. It goes into `/srv/critter-ai/handoff/critter-connect.md` only at the release, after the smoke test and the dev copy's build: adding it pushes it to his phone, and before the merge his commands would build the old content. It has:
    - The content build from WSL, on the model of H43 in the archive, stopping at the first step that refuses:
      1. `curl https://play.critterconnect.org/version.txt` shows `<merge commit>` or a later one.
      2. A fresh dump, `ssh root@play.critterconnect.org /opt/critter-connect/deploy/backup/pg-backup.sh`, until it prints `backup ok: <file>`.
      3. `git checkout main && git pull --ff-only && npm ci`, then `git diff --stat <merge commit> HEAD -- db/content src/clueGame scripts/content.ts`, which must print nothing.
      4. `npm run content -- build`. No view refresh: no range and no animal is new.
      5. `npm run content -- check`: exactly the two lines the dev copy printed.
      6. Two links with `&seed=`, from `deals`' report: Africa with Livingstone's Flying Fox, North America with the Hispaniolan Solenodon.
    - The link to the page of the eight drawings on GitHub, with each one's remarks from the truth reader, and any that kept its mark.
    - The Solenodon's page will name the Dominican Republic and not Haiti (0.8% of its range, under the 5% line). He can overrule it.
    - What he may notice: a group asks other questions when it comes back.
    - Reply lines: the build's last two lines; drawings to redo, and why; Haiti yes or no.
  - Checks: `npm run lint`; `live-questions.mjs` passes on the dev server; `bash -n $S/release-smoke.sh`. A fault the playtest finds is fixed here, then (Q) and the E2E part that covers it.

- [x] **7. The short lifespan question says what its record means (code review 1).** `SHORT_TEXT['lifespan:medium']` in `src/clueGame/questionMatch.ts`: "Lives 5 to 20 years?" becomes "Oldest known lived 5 to 20 years?". The field guide and the screen-reader labels show it.
  - The column label "5–20 years?" stays: a column takes two short lines, and a tap on it gives the full question.
  - Checks: (Q); (E) `deals,card`. Look at the field guide of an animal in a round that asks it (South America, seed 6: the Jaguar), light and dark: the row wraps cleanly beside its answer.

- [x] **8. An answer of "no such tab" can't end the run (code review 2).** In `scripts/cdp.mjs`, `ws.onmessage` rejects a command answered with `-32001` by itself, without the empty handler. Send that case through `giveUp`, as §4 says. Every other error stays loud.
  - Checks: `node $S/scripts/no-session.mjs` from the repo root: today exit 1 with an uncaught `Gone`; then exit 0 with "still running; an awaited command fails with Gone". `hang.mjs`, `lanes.mjs` and `killed.mjs` as in §4's table. `node scripts/check-live-board.mjs` OK. `npm run site:build`, `npm run site:serve` in the background, `npm run e2e:site`: exit 0. (Q).

- [x] **9. A request still on its way when a wait times out is named (code review 3).** In `inContext` (`scripts/e2e/requests.mjs`), when `run` throws and the part isn't already stopping, put each address in `pending` in `unended`, with the error's message as its step, before the context is disposed.
  - Checks: with a pool request held back and the round's wait cut short (not committed), (E) `requests` fails both "the checks ran to the end" and "every request ended", and the second names the pool's address. Take that out again, then (Q), and (E) `requests` green with `unended` empty; (A).
  - `requests.mjs` has changed, so the photo proof runs again, as Verification says: `$S/scripts/run-fixed-long.sh`, all loads "asked 15 received 15".

### Drawing tests

How they were tested: `docs/CONTENT_SOURCES.md#adding-a-drawing`. The answers in full: `$S/drawings/<try>/answers.md`. Both readers also named every old drawing at full size.

| Picture | Try | Reader 1 | Reader 2 | Small and grey | True of every holder | Verdict |
|---|---|---|---|---|---|---|
| activity:night | 1 | right | right | both right | yes, nothing wrong | pass |
| social:groups | 1 | right, fairly sure (a cookie) | right, fairly sure (a cookie) | both right, fairly sure | yes, nothing wrong | pass |
| covering:scales | 1 | right, fairly sure | right, fairly sure | both right, fairly sure | yes, nothing wrong | pass |
| covering:spines | 1 | right | right | both right | yes; a remark | redrawn: dark and long, but one echidna's are white |
| habitat:marine | 1 | right, fairly sure | right | both right, one unsure (soil layers) | yes; a remark | redrawn: looked like layers |
| system:marine | 1 | right, unsure (fresh water) | right, fairly sure (fresh water) | both right, one unsure | yes; a remark | redrawn: could be fresh water |
| birth:live | 1 | right, fairly sure (a pouch) | right | both right, one fairly sure | yes; a remark | redrawn: hoof-like legs, a large young |
| lifespan:medium | 1 | right | right | both right | yes, nothing wrong | pass |
| covering:scales | 2 | right | right | both right | yes, nothing wrong | pass |
| covering:spines | 2 | right | right | both right | yes; one small remark (S11) | pass, by decision |
| habitat:marine | 2 | right, fairly sure | right, fairly sure | both right, unsure (soil layers) | yes, nothing wrong | pass |
| system:marine | 2 | right | right | both right | yes; one small remark (S11) | pass, by decision |
| birth:live | 2 | right | right, fairly sure | both right, one fairly sure | yes; one small remark (S11) | pass, by decision |
| lifespan:medium | 2 | right | right | both right | yes, nothing wrong | pass |

## Verification

After every step: the final code review (Astra), in its own session, then its fixes as steps above. Then this, once, in this order, one at a time. A failure is fixed and its command run again before going on. No unit test is written after the code.

1. **`npm run typecheck`, `npm run lint`, `npm test`:** all exit 0.
2. **`npm run build`:** exit 0. Then `node_modules/.bin/next start -p 3100` in the background, and `CHROME_PATH=~/.local/bin/chrome-nosandbox node $S/scripts/live-questions.mjs http://localhost:3100`: all OK, exit 0. Stop the server and `rm -rf .next`.
   - `live-questions.mjs` needs no dev bridge. It opens `/explore/?place=continent:oceania&seed=<n>` for two seeds that deal one group with different decks, from `deals`' report, and reads the animals (`tr[data-suspect]`) and the questions (`table[aria-label="Evidence"] thead th[data-tag]`). Same five animals, other questions; the first seed again gives its first questions; no photo in the grid has a `loading` attribute; no console error, no failed request. One OK or BAD line each, exit 1 on any BAD.
3. **The full E2E, once, on the live pool.** Bash timeout 5400000 ms.

   ```sh
   rm -rf .next-e2e e2e-artifacts/*; df -h /
   CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_TIMEOUT_MIN=75 npm run e2e:fresh > $S/e2e-final.log 2>&1; echo "exit $?"
   rm -rf $S/e2e-final && mv "$(ls -d e2e-artifacts/*-seed* | tail -1)" $S/e2e-final && mv $S/e2e-final.log $S/e2e-final/run.log
   jq '{failed: [.checks[] | select(.ok | not) | .name], notReached, consoleErrors, failedRequests, unended: .requests.unended}' $S/e2e-final/report.json
   ```

   - Expected: exit 0, all five lists empty. The parts are game, chapter, panel, journal, card, deals and requests. The photo check of item 4 passes.
   - Named scenarios: a group dealt from six seeds asks different, valid questions; the same seed gives the same round; no deck twice in a row, a reload included; a save keeps its questions; 45 and 49 are dealt on their continents; a round that asks the Caribbean, the coast or the sea shows no answer; every photo is asked for once.
   - Seed 7 (or step 3's choice) must reach every case here, on the live pool, as it did on the new one. If it misses one, choose a seed as §5 says, on both pools, and run this again.
   - A failure that is only a gap in the test doesn't hold the release: record it with what `report.requests.unended` names.
4. **No check lost by accident.** Every line this prints is explained in Decisions (a name with another animal, tag or seed in it is fine):

   ```sh
   kinds() { jq -r '.checks[].name' "$1" | sed -E 's/[0-9]+/N/g' | sort -u; }
   comm -23 <(kinds $S/baseline-report.json) <(kinds $S/e2e-final/report.json)
   ```

5. **The artifact,** `$S/e2e-final/`: from the run, `report.json`, `run.log`, the screenshots and `drawings.png` (every drawing, the eight among them). Copy in `$S/drawings/new-eight.png`, `$S/question-counts.md`, `$S/balance-before/` and `balance-after/`, `$S/main-save/` and `$S/repeat-fixed.txt`. Then `rm -rf $S/step-e2e .next-e2e e2e-artifacts/*`. To repeat it: the second line of 3, on the same commit.
6. **The Summary names:** the questions per 100 rounds before and after; the bot's largest move; the default seed; the cause of the repeated photos and the number of clean loads; what became of the request that never ends; each drawing's result; that `size:tiny` and `system:marine` still never come up on a continent; Haiti left out; that 45 and 49 wait for the owner's content build.

`npm run e2e:site`, `check-live-board.mjs` and the photo proof ran in step 1. They run again only if `cdp.mjs`, `AnimalCard.tsx` or `requests.mjs` changed after it. CI runs `e2e:site` on the PR.

**The release,** in its own session, after `status: done`, as `~/.claude/CLAUDE.md` step 8 says: rebase, PR, CI (`check` must pass, `e2e` is advice), merge, `deploy critter-connect`. Then, in this order:

1. **Smoke test:** `$S/release-smoke.sh <merge commit>`, all OK. It is the last mission's (`/srv/critter-ai/agent-state/missions/cc-continent-panel/release-smoke.sh`) with `live-questions.mjs https://play.critterconnect.org` in place of `live-check.mjs`:
   - `version.txt` is the merge commit;
   - 200 for `/`, `/explore/`, `/explore/?chapter=turtles`, `/review/?chapter=turtles`, `/explore/?place=continent:` with each of the five continents, and `https://critterconnect.org/`;
   - `check-live-board.mjs` on Africa: board drawn;
   - `live-questions.mjs`, alone, after the others.
2. **The dev copy's content build** (§3 "What goes live when"; `docs/SHAPEFILE_BEST_PRACTICES.md`, step 9), only once `main`'s CI run on the merge has ended, because its `e2e` plays the dev copy: `gh run list -R kc0588615/phaser-june --branch main --commit <merge commit>`, then `gh run watch <id>`. From a checkout whose `db`, `src` and `scripts` are the merge commit's, in the dev-copy block of "How every step runs":
   - `npm run content -- build && npm run content -- check`. No view refresh. Expected: 117 of 117 playable, `0 errors, 0 warnings.`
   - Keep the two lines of `check` for the owner's item. Never run this without the block: `.env.local` is live.
   - If it fails, the live game isn't touched and the release stands. Record it, and say so in the owner's item.
3. **The owner's item:** `$S/handoff-item.md`, with the merge commit and the two lines filled in, goes into `/srv/critter-ai/handoff/critter-connect.md` under the next number (today "Last number used: H54", so H55; update that line). If H54 is still open, take out of it the sentence about the five questions without a drawing and the reply line that asks for them, with a note that the new item answers it. The rest of H54 stays open.

If a check, the deploy or the smoke test fails, the mission rules say what to do. The live content isn't changed by this release, so a revert is code only.

## Code review (Astra)

Of `280fb25c`, against `origin/main` at `2f3d5872`.

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. `src/clueGame/questionMatch.ts:95` — The short lifespan question still asks “Lives 5 to 20 years?” South America seed 6 gives the Jaguar a misleading No in the field guide and screen-reader labels. Specify the oldest known age, as the full question now does.
2. `scripts/cdp.mjs:45` — Chrome’s `-32001` response bypasses `giveUp`. An unawaited command can terminate Node before the test report is written. Reproduced with a simulated WebSocket response. Handle it through `giveUp`.
3. `scripts/e2e/requests.mjs:358–362` — A stalled pool request can time out during `waitFor` before `settled` records its URL. The report then incorrectly passes “every request ended.” Record pending requests on readiness timeouts before disposing the context.

SHOULD-CONSIDER:
1. `scripts/e2e/deals.mjs:97` — Report unexpected interception failures instead of swallowing every rejection.
2. `scripts/balance-044.ts:291–325` — Include the individual best decks in `--deals`, as promised by the plan.
3. Remote freshness is unverified. The read-only filesystem blocked fetching. Reviewed `280fb25c` against cached `origin/main` at `2f3d5872`.


## Release

- **PR:** https://github.com/kc0588615/phaser-june/pull/121. No rebase was needed: `origin/main` was still `2f3d5872`, so the final Verification stands. CI on the PR: `check` and `e2e` both pass.
- **Merge commit:** `cb73a47bb7920b9fddf7a06d5bb9b46c3fb43779`.
- **Deploy:** `deploy critter-connect: live at https://critterconnect.org`, exit 0. Log: `$S/deploy.log`.
- **Smoke test:** pass. `version.txt` is the merge commit, the 10 pages answer 200, the Africa board is drawn, and on the live game Oceania's seeds 208 and 192 deal the same five animals with different questions; seed 208 again asks its own; no console error, no failed request. Log: `$S/release-smoke.log`.
- **Dev copy's content build:** done after `main`'s first CI run had ended. 117 of 117 playable, `0 errors, 0 warnings.` Log: `$S/dev-build.log`. On it, the two links in the owner's item deal Livingstone's Flying Fox and the Hispaniolan Solenodon (`$S/scripts/owner-links.mjs`).
- **`main`'s CI after the merge:** https://github.com/kc0588615/phaser-june/actions/runs/53072542110. `check` passes. `e2e` fails one check, twice (3989/3990, and 4183/4184 when run again on the new content): "panel: with an animal up, the witness intro comes once, after the first hint, and the hint returns". The hint hadn't returned when the test's fixed 20 s ended. **Not from this release:** the same check failed on `main` at `2f3d5872` (run 52972867881), and it passed here and on the PR. Likely cause, not proven: the two hints take about 11 s to read, a board tip between them at least 6 s more, and CI is slow. The test should wait for the hint, not for 20 s.
- **Owner's item:** H55 is posted, and H54 no longer asks about the five "Surprise me" drawings.

Result: done

## Decisions

- **S1.** The spoiler rule for the two sea questions lands with the countries (step 2), before the draw can ask them.
- **S2.** The bot runs in step 3, since tuning the draw later would change every step after it. "A few points" is read as 3.
- **S3.** The owner's item is drafted in step 6 and posted at the release. Posted earlier, its commands would build the old content.
- **S4.** The photo proof runs 900 s, not 800: at the proof's rate 800 s gives only about 269 loads.
- **S5.** The countries of 45 and 49 rest on their own notes, cited to their Red List assessments ("in the Comoros", "shared by Haiti and the Dominican Republic"). The assessments' country lists couldn't be read: the Red List answers 403 and the Wayback Machine 429. No `notPresent` is added.
- **S6.** One check of the `card` part has a new name, because it now goes by everything kept back: "all but those the round asks" became "all but those that answer a question". It replaces the old one, for Verification 4.
- **S7.** Three small things the design doesn't name. `rankedDecks` also says whether a deck is better than those before it, so `bestDecks` needn't rank again. `deckWeight` is exported, because the bot's `--deals` needs each deck's share. In `--deals`, section 4 is now every question in 100 rounds (the birth and life-cycle counts are in it), and the fingerprint covers all best decks, so it can't be compared with an older one.
- **S8.** The default seed stays 7: on the new pool the parts game, chapter, panel, journal and card reach every case. The live pool gets its check in the final run.
- **S9.** `deals` gets three small shared modules: `roundDealer` in `savedRounds.mjs` (the search `seedFinder` had, plus a game's later rounds), `guideCard.mjs` (open the field guide) and `fetchAnswers.mjs` (answer the pool and the photos). `journal` and `card` use them in place of their own copies. `deal()` no longer loads a page twice when the tab is already on it.
- **S10.** The seeds §5 gives as examples (188, 256, 8, 58) aren't the shipped code's: the prototype read the animals by file name, the game by id, and a seed picks its group by place in that list. The draw is the same. The server's pool and the one built from the profiles have the same order and differ only in 45 and 49, so S8 stands. Use the seeds in `deals.seeds` of the report.
- **S11.** Three small remarks of the truth reader stay as they are. Spines: a little longer and denser than either echidna's, but shorter ones don't show when small. Sea: a breaking wave says rough sea; low waves were taken for fresh water. Gives birth: a stout body with one young inside. A body with less says nothing, and more young would say a litter. The word always stands beside the picture.
- **S12.** The sea drawing isn't §2's (open sea to the horizon): both readers took that for fresh water, and the one holder keeps to the coast.
- **S13.** In the life group's word list "gives birth" became "cub mane"; in places "coral reef" became "hollow logs".
- **S14.** "Does it live 5 to 20 years?" is now "Did the oldest one known live 5 to 20 years?". The record is the longest known age, so the old words were false for the Jaguar, the Tiger and Grévy's Zebra. No round on `main` asks it, so only its text changes. The short forms stay.
- **S15.** Three arguable answers stay as they are, and are in the playtest report: the Pygmy Three-toed Sloth isn't "in the Caribbean islands" (its island is Panama's; the owner's item asks him); the Jaguar and the Spiny Softshell aren't "along coasts or in the sea" (the Red List's habitats; only "Surprise me" asks it of them, as on `main`).
- **S16.** The playtest has two more rounds than planned, both "Surprise me": the five continents can't ask all eight tags and deal 45 and 49 in one round each.
- **S17.** All three MUST-FIX items of the code review are accepted, as steps 7 to 9. The first ends S14's "the short forms stay". The second was reproduced (`$S/scripts/no-session.mjs`: Node exits 1). The third is narrower than written: such a run fails anyway, by "the checks ran to the end", but "every request ended" passes and the address isn't named.
- **S18.** The review's note on freshness is settled: `git fetch` worked in this session, and `origin/main` is still `2f3d5872`.
- **S19.** The E2E of a small step may run on one dev server kept up by `$S/scripts/live-server.sh` (same pool, same output folder as `e2e:fresh`), so the looks and the E2E share one cold start. Parts still run one after another: two browsers at once on 2 CPUs would upset the checks on time. The final Verification uses `e2e:fresh`.
- **Counts and difficulty,** in full in `$S/question-counts.md` (made by `$S/scripts/counts.py`):

  | In 100 rounds on the continents | Before | After |
  |---|---|---|
  | different questions that come up | 46 | 54 |
  | lifespan:medium | 0 | 6.9 |
  | social:groups | 0 | 3.1 |
  | covering:scales | 0 | 2.5 |
  | activity:night | 0 | 2.3 |
  | birth:live | 0 | 1.9 |
  | habitat:marine | 0 | 1.0 |
  | covering:spines | 0 | 0.6 |
  | region:caribbean | 0 | 0.6 |

  No question is gone. `size:tiny` and `system:marine` still never come up on a continent. The bot finds the mystery as often as before, within 1 point; three stars move by at most 2 points (Oceania and "Surprise me", careful).
- **S20.** Verification 4, the 21 check names the baseline had and the final run hasn't: 3 are S6's new name. The other 18 are the looks at three drawn questions (by twilight, fur, forest), which the draw replaced with three others (by day, bare skin, desert), 18 looks again. No check is lost.

## Log

- 2026-12-31 19:29 UTC · Baseline: typecheck, lint and 326 unit tests pass. E2E 3964/3965: the one failure is the repeated photo request of item 4; the `requests` part alone passes 120/120. Balance bot and question counts saved for the before and after.
- 2026-12-31 20:18 UTC · Architecture: findings and design written, with a working prototype in `$S/proto/`. Checked against the saved output: the bot moves by at most 2 points, only profiles 45 and 49 change, and the repeated photo request comes with `loading="lazy"` (4 bad loads in 134, none in 270 without it). No app code changed.
- 2026-12-31 20:29 UTC · Fable review: APPROVE_WITH_CHANGES, 3 MUST-FIX (an unended request must fail a check; test `cdp.mjs` on the deploy's path; the draw must not follow the browser's language). Checked by hand against the code: the sort in Lithuanian and Latvian, the deploy path, the double full stop in profile 49's clue, and seed 7 in `DEFAULT_RUN` are as the review says. The Revision stage takes them. No app code changed.
- 2026-12-31 20:31 UTC · Astra review: APPROVE_WITH_CHANGES, 2 MUST-FIX, both also in Fable's (the draw must not follow the browser's language; an unended request must fail a check). Checked on the prototype: both the Uzbek order and the `diet:meat` count are as it says. The Revision stage takes them. No app code changed.
- 2026-12-31 20:38 UTC · Gemini review: APPROVE_WITH_CHANGES, 2 MUST-FIX, both new (the `card` and `journal` parts must know the marine rule by tag; a failed lane in the `requests` part must stop the others before the stub closes). Both checked against the code and real. The Revision stage takes them. No app code changed.
- 2026-12-31 20:57 UTC · Revision: all 7 MUST-FIX items (5 different ones) are in the design; one suggestion is rejected (count rarity over best decks: under one question in 100 rounds gained, for all the load time won). New in the design: the order of questions no longer follows the browser's language, a request that never ends fails a named check, a failed lane stops the others, the tests share one spoiler table, and "Dominican Republic" gets its full name. Checked by hand: all 643 country names in the profiles match the game's table, and the design's `cdp.mjs` and lane changes fit every caller. No app code changed.
- 2026-12-31 21:06 UTC · Steps: six steps, and the Verification with the release's smoke test and the dev copy's build. Checked: the scripts, saved outputs and arguments they name exist, and the dev-copy guard answers `critter_dev/phaser_june_dev`. No app code changed.
- 2026-12-31 21:35 UTC · Step 1: the grid's photos are no longer lazy, and 306 of 306 reloads asked for each photo once (`$S/repeat-fixed.txt`; before: 4 bad in 134), so A9's fallback isn't needed. `requests` part 121/121, `unended` empty; its one new check is "every request ended". A lane made to fail gives that one failure and the process ends by itself. `hang`, `lanes` and `killed` as in §4's table; the live board check OK; `e2e:site` 444/444; typecheck, lint and 326 unit tests pass. A real save from `main`'s app code, playing and ended, is in `$S/main-save/`, for step 3. One addition to §4: `inContext` checks the stop again once its context is made, since a stop during that wait would be missed.
- 2026-12-31 21:52 UTC · Step 2: `content -- ranges` on the dev copy (2 min 4 s, read only) changed two profiles: 45 has Comoros, 49 the Dominican Republic. In Node, Africa has 36 animals in 27 groups and North America 22 in 16, with both dealt. The two sea questions keep each other back; the game's table and the tests' own agree on all 3,364 pairs of question tags. No `PROBLEM` in the preview, one full stop in "It lives in Dominican Republic.". Typecheck, lint and 326 unit tests pass; `journal,card` on the new pool 867/867, nothing not reached. No round in this run asks a sea question: step 4's `deals` does.
- 2026-12-31 22:43 UTC · Step 3: each round draws its four questions from the group's best decks (`dealer.ts`), the same code in the game and the E2E. The failure list and tests came first. Typecheck, lint and 329 unit tests pass; the best decks equal a search of every deck for every group. Bot: all six places give the prototype's output exactly, at most 2 points from before (`$S/balance-after/`). Question counts as in §1's table (`$S/deals-after.txt`, `deals-after-world.txt`). A round saved by `main`'s code, playing and ended, resumes with its animals, questions, answers and marks, though the new draw would ask "Has a shell?" in place of "Has feathers?" there; "Next animal" then deals a round (`$S/main-save/check.txt`). E2E on the new pool, `game,chapter,panel,journal,card`: 4048/4048, nothing not reached, seed 7.
- 2026-12-31 23:10 UTC · Step 4: the `deals` part, 37 checks in 95 s, covers the seven cases. It can fail: with the coast's entry out of `spoilers.ts` and `last` ignored in the draw, exactly the three checks for those failed (`$S/deals-can-fail.log`); both put back. Typecheck, lint and 329 unit tests pass. E2E on the live pool, `journal,card,deals` (the first two because they now share helpers with it): 893/893, nothing not reached. Seeds and question counts are in `$S/step-e2e/report.json` under `deals`. `deal()` changed for `panel` too: step 5 runs that part. `$S/scripts/live-server.sh` keeps a dev server up for repeated runs.
- 2026-12-31 23:28 UTC · Step 5: the eight questions have their drawings; none keeps its category's mark. Two tries, six new agents: the readers named all eight, large and small, and none is false (table under Steps). The 22 old drawings are unchanged, compared as markup. Typecheck, lint and 329 unit tests pass; E2E `panel` 550/550, nothing not reached. The eight on one page: `$S/drawings/new-eight.png`, made by `$S/scripts/new-eight.mjs`.
- 2026-12-31 23:55 UTC · Step 6: seven rounds played on the new pool, one a continent and two "Surprise me", asking all eight new questions and the Caribbean, with 45 and 49 dealt; all found, no fault, every screenshot looked at, light and dark (`docs/playtests/2026-12-31-question-variety.md`). Every answer to a newly asked question was compared with the animal's page, in every group that can ask it (`$S/new-answers.txt`): no wrong record, one wrong wording, fixed (S14). Typecheck, lint and 329 unit tests pass; E2E `panel` 550/550. For the release: `$S/scripts/live-questions.mjs` passes on the dev server (seeds 208 and 192), `$S/release-smoke.sh` parses, and the owner's item is drafted in `$S/handoff-item.md`.
- 2026-12-31 23:59 UTC · Code review (Astra): APPROVE_WITH_CHANGES, 3 MUST-FIX, all checked against the code and accepted: the short lifespan question, an uncaught "no such tab" answer in `cdp.mjs` (reproduced), and a stalled request that isn't named. They are steps 7 to 9. No app code changed.
- 2027-01-01 00:11 UTC · Step 7: the field guide and the screen-reader labels now ask "Oldest known lived 5 to 20 years?". Looked at on the Jaguar's card (South America, seed 6) at 320, 390 and 1280 px, light and dark, open and answered: two lines on phones, one on desktop, nothing cut (`$S/lifespan-look/`, made by `$S/scripts/look-lifespan.mjs`). Typecheck, lint and 329 unit tests pass; E2E `deals,card` on the live pool 229/229, nothing not reached.
- 2027-01-01 00:14 UTC · Step 8: `cdp.mjs` sends Chrome's "no such tab" answer through `giveUp`, so a command nobody waits for can't end the run. `no-session.mjs`: exit 1 before, exit 0 now, and an awaited command still fails with `Gone`; any other error that nobody waits for still ends Node. `hang`, `lanes` and `killed` as in §4's table; the live board check OK; `e2e:site` 444/444; typecheck, lint and 329 unit tests pass.
- 2027-01-01 00:37 UTC · Step 9: when a part's wait times out, every request still on its way is named as unended, with the wait's message. Shown to fail: with the pool held back, `requests` fails both "the checks ran to the end" and "every request ended", and the second names `/api/clue-game/pool/` (`$S/pool-held.log`); before, the second passed. The fault is out again: `requests` 121/121, `unended` empty; typecheck, lint and 329 unit tests pass. Photo proof again: 302 of 302 reloads asked for each photo once (`$S/repeat-fixed.txt`; step 1's in `repeat-fixed-step1.txt`).
- 2027-01-01 01:26 UTC · Verification, on `7d2438b9`: typecheck, lint, 329 unit tests and the build pass; `live-questions.mjs` on the built app all OK. Full E2E, seed 7, live pool: **3990/3990**, exit 0, nothing not reached, no console error, no failed or unended request. No check lost (S20). Artifact `$S/e2e-final/`. `origin/main` is still `2f3d5872`.
- 2027-01-01 03:07 UTC · Release: PR #121 merged as `cb73a47b` and deployed; the smoke test passes. The dev copy has the new content; H55 is posted. `main`'s `e2e` fails one timing check that already failed before this release (see Release).

## Summary

**A group of five animals now asks different questions when it comes back.** Each round draws its four questions from all the decks that are as good as the best one, with rarely usable questions likelier. The draw uses the seed and the group only, never the mystery. The same seed gives the same round, and a group doesn't repeat its questions twice in a row. The turtle chapter is unchanged.

- **Questions.** On the continents 54 different questions come up, 46 before. New, in 100 rounds: 5 to 20 years 6.9, groups 3.1, scales 2.5, at night 2.3, gives birth 1.9, coasts and sea 1.0, spines 0.6, Caribbean 0.6. None is gone. `size:tiny` and `system:marine` still never come up on a continent. "Surprise me" asks both. All counts: `$S/question-counts.md`.
- **Difficulty.** The bot finds the mystery as often as before, within 1 point. Three stars move by at most 2 points.
- **Eight drawings,** all named by the test readers, none false. Night, groups, scales and 5–20 years passed at the first try. Spines, coasts and sea, sea and gives birth were redrawn once and then passed. Three small remarks stay (S11).
- **Two animals with no continent.** Livingstone's Flying Fox now has the Comoros (Africa) and the Hispaniolan Solenodon the Dominican Republic (North America). Haiti is left out: only 0.8% of the mapped range is there, and a country needs 5%. Both wait for the owner's content build on the live database. Until then only "Surprise me" deals them.
- **Repeated photo requests.** Chrome itself asked again for photos marked `loading="lazy"`: 4 of 134 loads. Why Chrome does it isn't fully known. Without the attribute, 608 of 608 loads asked for each photo once.
- **The request that never ended** didn't come back, so its cause is still unknown. If it does, the run no longer hangs: it fails one check that names the address.
- **Wording.** The lifespan question now asks for the oldest known age, because that is what the record holds.

**Verification:** 3990 of 3990 E2E checks, seed 7; typecheck, lint, 329 unit tests and the build pass. Artifact: `$S/e2e-final/` (`report.json`, `run.log`, screenshots, `drawings.png`, `new-eight.png`, the counts, the bot's tables). To repeat it, on the same commit: `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_TIMEOUT_MIN=75 npm run e2e:fresh`.

**Reviews:** Fable, Astra and Gemini on the design, and Astra on the code: all APPROVE_WITH_CHANGES. Every MUST-FIX is done.

**For the owner,** in the handoff item that is posted at the release: run the content build from WSL, judge the eight drawings, and two small calls (Haiti, and the sloth in the Caribbean).

**Released** on 2027-01-01: PR #121, merge `cb73a47b`, live and smoke-tested. The live game still needs the owner's content build (H55) for the two animals.

**To fix next:** CI's `e2e` on `main` is red because of one old timing check in the `panel` part (the witness intro's 20 s window, `scripts/e2e/panel.mjs`). It isn't a fault this release brought. Run: https://github.com/kc0588615/phaser-june/actions/runs/53072542110.

**Suggestions from the code review, not done:**

- `scripts/e2e/deals.mjs`: report an interception that fails for another reason than a closed page; today every failure there is let go.
- `scripts/balance-044.ts --deals`: list each best deck, as the design says; today it prints their number, the counts per question and a fingerprint of all of them.
