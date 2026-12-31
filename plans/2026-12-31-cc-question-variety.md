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
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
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

- 2026-12-31 19:29 UTC · Baseline: typecheck, lint and 326 unit tests pass. E2E 3964/3965: the one failure is the repeated photo request of item 4; the `requests` part alone passes 120/120. Balance bot and question counts saved for the before and after.

## Summary
