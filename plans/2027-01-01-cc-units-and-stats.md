---
mission: cc-units-and-stats
project: critter-connect
branch: agent/cc-units-and-stats
status: active
started: 2027-01-01 07:02 UTC
---

# Mission: cc-units-and-stats: pounds and feet, still globe icons, and the player's averages

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


Approved by the owner on 2027-01-01 ("i want you to design missions. and then run them"). First of four, run in a chain: cc-units-and-stats, cc-group-mode, cc-pencil-pendant, cc-picture-pairs.

### Owner's words (2027-01-01)
- "animal icons on globe should not shift"
- "kg / lb metric to imperial" and, asked how: "switch in the menu"
- "running average, derived statistic of number of moves per continent, animal group, etc."

### Start from
This branch is cut from `agent/units-and-icons`, the chat session's unfinished work. Read its diff against `origin/main` first. Keep what is right, change what isn't. It has:
- `src/clueGame/units.ts` (`inUsUnits`: metric in a text to US, as the text is shown; the records stay metric), `src/components/clueGame/useUnits.ts` (the switch, kept on the device, off at first), a "Pounds and feet" row in the game menu, and every place found so far that shows a measurement going through `useUnits`.
- `subpixelPositioning: true` on the globe's markers.
- E2E checks in `scripts/e2e/journal.mjs` (lap `units`) and `scripts/e2e.mjs` (ux3 labels, both units). The commit message says how they ran.

### Must do
1. **Units.** Finish and check the above. With the switch on, no metric measurement shows anywhere a player reads (rounds, panel, card, journal, witness notes, log, a chapter's review, what a screen reader hears), and every label still fits at every size the E2E checks. Off, every text is as today. Chapter copy in `turtles.copy.json` isn't reworded. Three sentences give a count per square kilometer or hectare; they may stay metric, or be converted whole, but never half.
2. **Globe icons.** They don't wobble against the land while the globe turns. Cause, measured on the live site: each step of the spin is a `setCenter`, which ends a move, and MapLibre puts a marker on whole pixels at a move's end. Check it in the E2E: during the spin a marker stays within 0.5 px of where the map projects its place.
3. **Averages.** Keep a record of finished rounds on the device and show, per continent and per animal group (mammals, birds, amphibians, turtles), and for all rounds:
   - average moves per find, and rounds found of rounds played ("12 of 15").
   - A lost round counts as played, never in the average moves. A find by name is a find; decide whether its moves count, and say so in the plan.
   - The animal group is the mystery's. "Surprise me" rounds count under their group and under all, and under no continent. Decide how chapter rounds count; the safest is under their group only.
   - Past rounds can't be counted: the journal kept only best moves and finds. Start from zero and say so in few words. Don't make up history.
   - Each round counts once, also after a reload or with two tabs open (see `saveSolve`, `mergeJournals`). Anything malformed in storage is dropped.
   - Store sums, not a growing list, unless the design needs the list.
   - Where: one calm place in the field journal, and one short line on the globe's continent card. Nothing new during a round. Nothing while a running round's group would be given away (`spoilers.ts`).

### Rules
- Keep the live design; make only these changes. Few words, calm screens.
- No rule, balance or content change. No live database write.
- WCAG 2.2 AA, light and dark. No new library. A request never tells what a player found.
- Never write unit tests after code. Prefer the E2E.

### Process
- Usual reviews: Fable, Astra and Gemini on the architecture; Astra on the code at the end.
- While working, run the E2E parts you touched; the full suite once at the end. The `panel` part's 20 s hint check fails on GitHub (issue #122): parked by the owner, leave it alone.
- Artifact: `/srv/critter-ai/agent-state/missions/cc-units-and-stats/e2e-final/`.
- Release as usual. One handoff item at most: what to look at on the phone.

### Out of scope
Group rounds (next mission), the pendant, dragging, pictures, and the "corner match" idea, which the owner dropped.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

2027-01-01, `agent/cc-units-and-stats` `a4357c1d` = `origin/main` `26043388` + the chat session's commit `f686c9a6` + this plan. `$S` = `/srv/critter-ai/agent-state/missions/cc-units-and-stats`.

- `npm install` ran, no tracked file changed. No migration: the repo has none, and this mission changes no data. `.env.local` points at live `phaser_june`: read only here.
- `npm run typecheck` 0; `npm run lint` 0; `npm test` 329 pass, 0 fail. Logs `$S/baseline-{typecheck,lint,test}.log`.
- **E2E**, the five parts whose screens the WIP touches, seed 7: **3461/3462, exit 1**. `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_TIMEOUT_MIN=75 E2E_PARTS=journal,game,chapter,panel,card npm run e2e:fresh`. Nothing in `notReached`, no console errors. Artifact `$S/baseline-e2e/`. It took about 35 min.
  - The failure is the WIP's `units` lap in `scripts/e2e/journal.mjs`: `textsOf` reads `page.rows`, but `visit()` gives `page: { seen, open }`. So use `page.open`.
  - That error ends the journal part, so its later laps (world regions, an animal only met, and on) **did not run** here. They passed on `main`.
  - `ux3 labels` passes with every label in both units at 390, 375, 320 and 1280 px. The WIP's commit said it hadn't been run.
- Not run: `deals` and `requests` (the WIP touches neither; CI on `main` `26043388` passed them), `npm run build`, `npm run e2e:site` (CI runs both).
- **Live before the change:** `version.txt` = `26043388` = `origin/main`, so the release ships only this mission.
- Disk 5.6 GB free (88% used).

**Units, before** (`node $S/scripts/units-survey.mjs` from the repo root, 1 s; output `$S/units-survey.txt`): of 4295 texts in the animal files, `turtles.copy.json`, `questionMatch.ts` and the witness sentences of `signs.ts`, 295 change with the switch on and 6 still hold a metric word.

- Three are the brief's rates per area (74, 98, 106), whole in metric.
- **Three are missed:** "about 9 million km²" (111), "7.9 million km²" (112), "3.8 million km²" (113). `MEASURE` knows neither "km²" nor "million" between the number and the unit. The E2E's `METRIC_LEFT` wants a digit right before the unit, so it would miss them too.
- Some read oddly and need a look: "0.035 or 0.071 oz", "0.87 to 2 inches", "up to 0.62 miles away" beside "0.6 miles away".

Pointers for the design (facts, no conclusions):

- **Shown without `useUnits`:** the names the board gets (`useAnimalSession.ts:222`, `labels[gem] = order.short`; `boardStatus` is converted where it's read out, `AnimalGame.tsx:575`), the panel's region captions, and sign phrases (`signPhrase`: `RoundPanel.tsx`, `AnimalSheets.tsx:33`). The last two are place names and a sign's tag in words, with no measurements.
- **Globe:** MapLibre rounds a marker's place on every event but `move`, unless `subpixelPositioning` is on (`node_modules/maplibre-gl/src/ui/marker.ts:773`). The spin is `src/components/globe/globeSpin.ts`. The E2E already samples it each frame through `window.__globe` (`scripts/e2e.mjs:411-431`). No check of the markers yet, and the fix itself is not measured yet.
- **Where a round ends:** one effect, `AnimalGame.tsx:296-308`. It runs once per round number, skips a round resumed after its end (`recordedRound`), and returns early on a loss, so a loss is recorded nowhere today. `end.outcome` is `found` or `lost`; `done.movesUsed` is the moves; `done.named` is set by a name given. "Out of moves" isn't an end: the name is still to be given.
- **The same round twice:** a round in progress is in the tab's storage (`savedGame.ts`), and a duplicated tab copies it, so both tabs can finish the same round. `?seed=N` replays the same rounds on purpose, is never saved, and its finds count in the journal today. A round has no id of its own: seed, round number and place are in the save.
- **Merging sums:** `mergeJournals` takes the larger count, so it is safe to repeat. `useJournal` keeps a copy per tab and merges it with storage at each save; `deviceStorage.ts` keeps what storage refused.
- **Place and group:** `round.place` is the continent, null for "Surprise me" (and for a chapter). A chapter passes `chapterBoard` (`inChapter`). The mystery's group is its `class:` tag; `progress.ts` already lists the classes. The records hold 52 Mammalia, 39 Aves, 15 Amphibia and 11 Reptilia, and every Reptilia is of the order Testudines, so the class alone gives the brief's four groups.
- **Screens:** the journal opens only inside the game (`AnimalGame.tsx:606`); its parts are `JournalSheet.tsx` (header with best score, then the overview) and `JournalOverview.tsx`. The continent card is `PlaceCard.tsx`, in `GlobeScreen.tsx:73`, which already calls `useJournal`.
- **Running round:** `keptBack` in `spoilers.ts` is null once a round is found or lost.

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

- **B1. The code review and the release go against `main`.** The runner names `agent/units-and-icons` as the base, because the branch was cut from it. But `deploy` ships `origin/main`, missions merge into `main`, and the brief says to check that branch's work too. So: `astra-review --code origin/main <plan>`, rebase on `origin/main`, and a PR into `main`. `agent/units-and-icons` holds nothing that isn't here.

## Log

- 2027-01-01 07:43 UTC · Baseline: typecheck, lint and 329 unit tests pass. E2E (`journal,game,chapter,panel,card`) 3461/3462: the one failure is the unfinished `units` lap, cause known. The switch misses three "million km²" notes.

## Summary
