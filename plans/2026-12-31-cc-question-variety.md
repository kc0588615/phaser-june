---
mission: cc-question-variety
project: critter-connect
branch: agent/cc-question-variety
status: active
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
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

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

Everything marked "measured" was run on this branch, or on a copy of it in `$S` = `/srv/critter-ai/agent-state/missions/cc-question-variety/` (`$S/proto/` holds a working prototype of the dealer and of the countries query; scripts in `$S/scripts/`). No app code is changed yet.

### Findings, by impact

**F1. A group always gets the same four questions.** `dealClues` (`src/clueGame/animalBoard.ts:172`) finds every best deck and keeps one by a hash of the group (:209). `questionGroups` (:118) also drops every later question of a category that splits the group the same way, so `birth:live` always loses to `birth:eggs`, `lifespan:medium` to `lifespan:long` and so on. This is why eight tags are never asked. Fix: keep every question, list all best decks, draw one.

**F2. Two animals live on no continent.** `HAVING count(*) >= 2` (`scripts/content.ts:78`) drops a country that only one animal lives in, even when the animal has no other. Fix below.

**F3. The app makes Chrome ask for a photo twice.** `AnimalCard.tsx:20` sets `loading="lazy"` on the grid's five photos, which are always wanted at the deal. After a reload Chrome sometimes loads such a photo at once and then again when it comes into view. Fix: remove the attribute.

**F4. A failed lane leaves the E2E hanging.** `connect().close()` (`scripts/cdp.mjs:41`) stops the timers of waiting commands but never settles them, and `send` still accepts commands on the closed socket, each with a new 600 s limit (:12). When one lane of `requests.mjs` throws, the other lanes run on into that. Measured with `$S/scripts/hang.mjs` and an 8 s limit: the process ended 41 s after it was closed. With the real 600 s it is 20 minutes or more. This is the "hung process". It breaks fail fast.

**F5. `settled` can wait for a request that never ends, and doesn't say which.** `requests.mjs:174-182` throws with only a count. The fix of 2026-12-28 (`0bdbed23`) forgets the requests of the page before, but the same error came again on 2026-12-31 (the last mission's baseline).

**F6. The deal is written three times.** The hook (`useAnimalSession.ts:100-118`), `seedFinder` (`scripts/e2e/savedRounds.mjs:15-31`) and the bot (`scripts/balance-044.ts:359-369`) each build the groups, and two repeat the board seed's text. Once the questions are drawn too, `seedFinder` would find wrong seeds as soon as one copy differs. This breaks DRY. Fix: one module.

**F7. `habitat:marine` could be read off the field guide.** `spoilers.ts:10` keeps back only the asked kind. A round that asks "Coasts & sea?" would still show the Pig-nosed Turtle's "sea" chip (kind `system`), which is the answer. No continent asked this until now. The other way round, "coasts & sea" beside "In the sea?" points the wrong way for the Tiger. Fix: each keeps the other back.

**Fine as they are:** `roundStillFits`, the save's shape, the trail, `COLUMN_LABEL` and the question texts (every tag has them), the region map (Caribbean has a shape), the places view (it reads continents, not countries), `spoilers.ts` for countries (`region` already keeps `realm` and `country` back).

### 1. The deck draw

**In `animalBoard.ts`:**

- `questionGroups` keeps every question. `fullTable` doesn't change, since each split's first question stays first.
- `dealClues` becomes `rankedDecks`, a private generator with the same loop, the same cut-off and the same `compareRanks`. It yields each deck that ranks as well as the best so far, or better.
- `bestDecks(book, set, place, count): Clue[][]` reads it to the end: all best decks, in a fixed order, the same for any order of ids. Empty when there is none.
- `pickSuspectSet` asks only whether `rankedDecks` yields anything, so it stops at the first deck.
- `newAnimalRound` always takes `questions`. The dealer's branch and `dealClues` go. A chapter and a continent then make a round the same way.

**New `src/clueGame/dealer.ts`** (pure; imports `animalBoard`, never the reverse):

```ts
/** What a place deals: its groups as today (one per animal, so some twice), and how many of them can ask each question. */
interface Dealer { place: ContinentKey | null; sets: number[][]; askable: ReadonlyMap<string, number> }
dealerFor(book, ids, place, rules): Dealer
boardSeedOf(seed, roundNo, suspects): number                             // today's text, `044:…`
rngAfter(seed, roundNo): () => number                                    // the hook's reseed after a restore (:151)
drawQuestions(book, rules, dealer, suspects, boardSeed, last): string[]  // no mystery among its inputs
dealRound(book, rules, dealer, { seed, roundNo, recent, last }, rng): { round, boardSeed }
```

`dealRound` is the hook's `draw` and `deal` moved as they are: group and mystery from `rng` (up to 30 tries), then the board seed, then `drawQuestions`, then `newAnimalRound`.

**The weight.** A deck's weight is the sum over its four questions of **1/n²**, where n is how many of the place's groups can ask that question. n comes from `questionGroups` over `dealer.sets`, counted once at load. So it depends on the place's animals only. A question missing from `askable` throws.

**The draw.** `drawQuestions` lists `bestDecks`, leaves out the deck with the same four tags as `last` unless it is the only one, and makes one weighted pick with a stream of its own: `mulberry32(hash32('deck:' + boardSeed))`.

**No hint.**

- The board seed is made of the seed, the round number and the group. The mystery and the retry loop's state are not inputs, so for one group and seed the deck is the same whichever animal is the mystery.
- The retry loop still decides which group comes up, as today. That says nothing more than the group itself does.
- Measured over 36,000 rounds a place, dealt with the real retry loop and `last` (`$S/proto/scripts/leak.ts`): deck against mystery within each group gives chi-square 1238 on about 1356 degrees of freedom (Oceania), 933 on 1044 (South America), 920 on 1040 (world). The degrees of freedom are counted slightly high, so a value just below them is what no link looks like.
- The main rng is read exactly as before. So a seed keeps its groups, mysteries and boards; only its questions change.

**Not twice in a row.** `nextRound` passes the tags of `current.round.orders` as `last`; the first round passes none. The round in the session is there after a restore and at a new trail, so both are covered and nothing new is saved. Measured: 0 repeats in 99,000 pairs. Every group has at least 2 best decks today.

**`?seed=`.** Same seed, same rounds: every input comes from the seed and the round before. After a restore, later rounds may differ from an unbroken run, as today.

**Saves.** The rules version stays `055-2`. The save holds the round with its questions and `roundStillFits` checks those rows against the records, not against the dealer. So a round in progress at the release resumes with the questions it had. A new version would drop it.

**Chapters.** They pass their own `questions` to `newAnimalRound` and never build a dealer. In the hook: `given ? <the given round> : dealRound(…)`.

**Callers.** Hook: `Content.sets` becomes `Content.dealer` (null for a chapter). `seedFinder`: `dealerFor` and `dealRound(…, { seed: tried, roundNo: 1, recent: [], last: [] }, mulberry32(tried))`. Bot: `dealerFor`, its own draw of group and mystery as now (so its deals still pair with the baseline), then `boardSeedOf` and `drawQuestions` with `last`. Its `--deals` report lists every best deck and prints each question's expected count per 100 rounds (exact: weights over groups), which gives the artifact's before and after table.

**Cost at load, on the VPS, first run in a fresh process (measured):**

| | today | keeping every question | and stopping at the first deck |
|---|---|---|---|
| "Surprise me" (117 animals) | 299 ms | 331 ms | about 247 ms |
| Africa | 71 ms | 85 ms | 39 ms |
| counting n | – | 8–16 ms | 8–10 ms |
| one draw | – | about 1 ms | about 1 ms |

So a load gets faster than today. Listing one group's decks takes 7.5 ms at worst. The generator lists the same 14,877 decks as the prototype without it. An earlier check found the same decks as a search without the cut-off, for every group of every place. A phone was not measured; it runs the same code, so it should gain too.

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

**Different questions met after 25 / 100 rounds of one place:**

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

**Haiti is not added.** It has 110 km², 0.8% of the Solenodon's range, under the 5% line that every animal follows. The region is the Caribbean either way, and the animal's note names both countries.

**Effects, measured on the regenerated profiles:**

- 45 gets `region:east-africa` and Africa; 49 gets `region:caribbean` and North America. No other animal's record changes, and no field note.
- Africa goes from 35 to 36 animals and 26 to 27 groups, North America from 21 to 22 and 15 to 16. Every animal still leads a group.
- `content -- preview` shows no problem: no witness sentence names their countries or regions.
- One content test fails, `chapterCompare.test.ts` "V2: no countries on record". It uses 45 and 49 as its animals without countries. Change it to take the countries out of the pool itself.
- Places and the globe don't change: they already list both. The build needs no view refresh, since no range and no animal is new.
- The turtle chapter doesn't change.

**No giveaway.** When a round asks a region, `spoilers.ts` keeps `region`, `realm` and `country` back for every animal of the board, in the guide and in the journal. When it doesn't, a country answers none of its questions. On the board an animal's page has no notes, map or links.

**What goes live when:**

- **At the deploy:** everything else. The live pool still has no country for 45 and 49, so they come up only in "Surprise me", as today. `region:caribbean` isn't asked on a continent.
- **At the owner's content build:** both are dealt on their continents. No code waits for it. Rounds in progress still resume, because records are only added.
- **On the dev copy:** the release unit builds it after the deploy, once `main`'s CI run has ended (`docs/SHAPEFILE_BEST_PRACTICES.md`, step 9), never before the merge.

Comments to change: `profiles.ts:390`, `trace-range.ts:389`, `SHAPEFILE_BEST_PRACTICES.md:159`.

### 4. Requests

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

**The test keeps comparing counts,** since the app asked twice. Two places start counting before the page before has settled: `seedSave`, and the first reload in `checkReleases` (`requests.mjs:457`). Both get a `settled`.

**`settled`:** each waiting request keeps its address, its page load and its start. One that has been on its way for 15 s while nothing new is asked no longer holds the step up. It is listed in `report.requests.unended` with its address. The checks are about what is asked, and asking is recorded when it happens, so none gets weaker. If `settled` still times out, its error names the addresses. The cause of the request that never ends is not known; it didn't come up here. The next report will name it.

**`cdp.mjs`:** `close()` rejects every waiting command, `send` after `close()` rejects at once, and `waitFor` stops when the browser is closed instead of trying again. A rejection nobody waits for must not end the run before `report.json` is written. Then `hang.mjs` should end within a second or two of the close.

### 5. Verification design

**How each part can fail, and what shows it:**

| Failure | Check |
|---|---|
| a best deck is missing, or a listed one isn't valid | unit: `bestDecks` equals the brute-force list for every group of every place |
| the deck depends on the mystery or on the order of ids | unit: today's test (:273), now on `drawQuestions` |
| the same deck twice in a row; or none when there is only one; or `last` from another group | unit on made-up groups, and E2E |
| rare questions aren't likelier; an uncounted question gets a wrong weight | unit: shares over fixed seeds against the weights; a throw |
| the app, the E2E and the bot deal differently | E2E: the page's round equals `dealRound`'s |
| a save is dropped or gets new questions | E2E, and one real save from `main` |
| the app fails with the new countries, or without them | E2E with both pools |
| a drawing is wrong, unclear or faint | reader tests, `panel` part, drawings page |
| an answer shows on the board | E2E: guide and journal page in rounds that ask a region or `habitat:marine` |

Write the unit tests' failure list into the test file before the code. The brute-force test exists (:304) and only needs to collect all winners.

**New E2E part `deals`** (`scripts/e2e/deals.mjs`, added to `parts.mjs`), built on `savedRounds` and `seedFinder`:

1. One Oceania group from six seeds. In the page: the same five animals, and four questions that everyone has a record for, that tell all five apart and have four different faces. At least three different decks. Each equals `dealRound`'s.
2. One seed twice: the same animals, mystery and questions.
3. A seed whose second round has the same group and would repeat the deck without the rule. Name the animal, go on, compare. Then the same with a reload on the end card (another seed, found with `rngAfter`).
4. A save that holds another best deck of its group: after a reload its questions are still there.
5. The pool built from this repo's profiles (`poolFromRows(contentRowsFromProfiles(…))`), answered in place of `/api/clue-game/pool/`. Africa deals 45, North America deals 49, and one round asks `region:caribbean`. The guide and the journal page show no country, realm or region while it runs. This tests the state after the content build without a database.
6. In Node, 500 seeds a place: every deck is valid, and every tag of the table above comes up. The counts go into the report.

**Once, by hand:** save a round played on `main`'s code before the change, load it on the branch, and keep both in the artifact.

**Existing tests to change:**

- `animalBoard.test.ts`: everything that calls `dealClues`, or `newAnimalRound` without questions (:50, :73, :235-335, :340, :422, :577, :601, :626, :753). A small helper gives them the first best deck. "One question per category" (:288) becomes "every question of the split". "Q3" (:753) goes.
- `savedGame.test.ts:26` (the helper) and `chapterCompare.test.ts` V2 (above).
- `journal.mjs:28` (`ALSO_KEPT`), for F7.

**Seed 7.** The default run fails when a case isn't dealt (`checkWhen`, `e2e.mjs:50`). New questions can leave one out. If so, take another default seed that reaches them all, and record it; don't soften a check. The 45 and 49 build can change "Surprise me" too: compare seed 7's four deals under both pools in Node first, and run `E2E_PARTS=game` on the dev copy after its build.

**Requests:** `E2E_PARTS=requests` five times (4 min each), all green, and `$S/scripts/repeat-photos.mjs` on the changed app: only loads with 15 requests.

**Then:** the bot on all places against `$S/balance-before/`, the full suite once, and the playtest per continent. `$S/e2e-final/` gets the drawings page and the counts.

### Rejected alternatives

- **Draw any valid deck, not only the best:** more variety, but it changes the difficulty the rank protects.
- **Count n over all continents, or over animals:** fewer different questions in the place being replayed.
- **Pick a question first, then a deck with it:** about 0.4 more different questions, for two draws and a harder rule. **Weights multiplied:** one or two decks win almost always. **No weight:** leaves rare questions rare.
- **Draw from the session's own rng:** changes every seed's later animals, and ties the deck to the retry loop.
- **Remember past decks, or put them in the save:** the brief says no history, and a new key drops older saves.
- **A new rules version:** drops rounds in progress for nothing.
- **A list of exceptions for 45 and 49, or editing the profiles by hand:** the next such animal fails the same way.
- **Drop the two-animal rule:** changes the countries of many animals.
- **Compare addresses instead of counts in the requests part:** hides a real double request.
- **`loading="eager"`:** the default; removing the attribute is less code.
- **Keep back `system` whenever any habitat is asked:** hides true, useful chips in most rounds.

### Decisions

- The design's decisions are A1 to A12, at the end of the Architecture section.

- **A1.** The weight is 1/n² summed over the deck, n counted in the place's own groups. Chosen on the counts above; the bot shows no change in difficulty.
- **A2.** The deck has a stream of its own, made from the board seed. No mystery or retry state can reach it.
- **A3.** `last` is the round before, also across a new trail. Only the tags count, not their order.
- **A4.** The rules version stays `055-2`, so saves resume.
- **A5.** One new module, `dealer.ts`, holds the deal for the game, the E2E and the bot. `newAnimalRound` always gets its questions.
- **A6.** Both sea drawings go in the card's window. No new ground.
- **A7.** A drawing that fails twice keeps its category's mark and doesn't hold the release.
- **A8.** The area line stays, so the Solenodon has the Dominican Republic but not Haiti. The brief expected both.
- **A9.** The repeated request is fixed in the app; the test keeps its counts.
- **A10.** A request that never ends is reported, not failed, after 15 s.
- **A11.** `habitat:marine` and `system:marine` keep each other back: `keptBack` (`spoilers.ts:23`) also looks the asked tag up in `ALSO_ANSWERS`, which gets `'habitat:marine': ['system']` and `'system:marine': ['habitat']`. A small addition to the brief, needed because the draw now asks the first one.
- **A12.** No profile build on the dev copy before the merge. The E2E serves the new pool itself.

### Open risks

- **Seed 7** may not reach every case with the new questions. Not tested. Finding another seed costs a few runs of the `game` part.
- **The photo fix** was tested by blocking the attribute in the browser, not by changing the code. Repeat the run after the change.
- **The request that never ends** has no known cause.
- **Phone load time** is not measured.
- **`birth:live`** may be hard to draw without saying "mammal".
- **Facts never asked before** now decide rounds. A wrong record would show for the first time; the playtest should look at the eight tags.

**Docs to update with the code:** the header of `animalBoard.ts`, `docs/CLUE_MATCH.md` (a group's questions vary), `CONTEXT.md` "Question", the rules line of `AGENTS.md` (`dealer`), `docs/CONTENT_SOURCES.md:205`.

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

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-12-31 19:29 UTC · Baseline: typecheck, lint and 326 unit tests pass. E2E 3964/3965: the one failure is the repeated photo request of item 4; the `requests` part alone passes 120/120. Balance bot and question counts saved for the before and after.
- 2026-12-31 20:18 UTC · Architecture: findings and design written, with a working prototype in `$S/proto/`. Checked against the saved output: the bot moves by at most 2 points, only profiles 45 and 49 change, and the repeated photo request comes with `loading="lazy"` (4 bad loads in 134, none in 270 without it). No app code changed.
- 2026-12-31 20:29 UTC · Fable review: APPROVE_WITH_CHANGES, 3 MUST-FIX (an unended request must fail a check; test `cdp.mjs` on the deploy's path; the draw must not follow the browser's language). Checked by hand against the code: the sort in Lithuanian and Latvian, the deploy path, the double full stop in profile 49's clue, and seed 7 in `DEFAULT_RUN` are as the review says. The Revision stage takes them. No app code changed.
- 2026-12-31 20:31 UTC · Astra review: APPROVE_WITH_CHANGES, 2 MUST-FIX, both also in Fable's (the draw must not follow the browser's language; an unended request must fail a check). Checked on the prototype: both the Uzbek order and the `diet:meat` count are as it says. The Revision stage takes them. No app code changed.
- 2026-12-31 20:38 UTC · Gemini review: APPROVE_WITH_CHANGES, 2 MUST-FIX, both new (the `card` and `journal` parts must know the marine rule by tag; a failed lane in the `requests` part must stop the others before the stub closes). Both checked against the code and real. The Revision stage takes them. No app code changed.

## Summary
