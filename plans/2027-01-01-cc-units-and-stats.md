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
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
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

Checked at `f686fbf1`. What was run: `inUsUnits` and a trial copy over the 3559 texts of the live pool, the questions and the weight picture (one public GET, no database); MapLibre 6.16.0 with our `globeSpin.ts` on a scratch page in headless Chrome, 5 s per case. Nothing is left running, and no code was changed.

### Findings

By impact. "Keep" and "change" for the WIP are in the design below.

1. **A lost round is counted nowhere, and a round has no identity.** `AnimalGame.tsx:303` returns before anything is recorded on a loss. `seed:roundNo` is not an identity either:
   - A copied tab is a reload, so it deals its later rounds from `rngAfter` (`useAnimalSession.ts:137`), while the first tab goes on with its own rng. Round 4 can be two different rounds in the two tabs.
   - A save that doesn't fit is dropped, but its seed is kept (`:74`). The same seed then starts at round 1 again, maybe in another place or on new content.

   Fix: the deal itself is the identity (Averages, below).
2. **The journal's merge can't carry sums.** `mergeJournals` takes the larger count. Two tabs that each add a different round to 10 both hold 11, and the merge says 11, not 12. `writeDevice` has the same limit: what storage refused is kept as a whole text, and two totals can't be joined. Fix: never merge totals. Add a round to what storage holds now, and keep refused *rounds*, not refused totals.
3. **The switch misses "million km²" on three pages** (111, 112, 113). `MEASURE` (`units.ts:27`) knows neither "km²" nor a word between number and unit.
4. **One sentence is half converted, and the survey can't see it.** Animal 92: "about 1.9 square miles, but can be anywhere from 1 to 100". The 1 to 100 are square kilometers. I read every converted text that keeps a number from before; this is the only one.
5. **The E2E's pattern has the code's own blind spot** (`journal.mjs:494`): it wants a digit right before the unit, as `MEASURE` does, so it could never have caught 3. It is also never run on a round, a chapter or a label a screen reader hears. And `textsOf` (`:495`) reads `page.rows`, which doesn't exist, so the lap ends the part.
6. **The status line keeps the old unit after a flip.** `AnimalGame.tsx:408` and `:417` put a converted text into the `hint` state. Tap the size question, open the menu, flip the switch: the line, and its live region, still say "100 g to 2 kg". Fix: convert as it is drawn.
7. **Small values read oddly**: "0.035 or 0.071 oz", "0.87 to 2 inches", "0.62 miles" on one page and "0.6 miles" on another.
8. **The globe fix is right and enough; measured.** See Globe, below.
9. **Seen, left alone:** a round finished in two copies of a tab raises the journal's "found ×N" twice (`saveSolve` has no id). It is so today, and the brief doesn't ask for it.

**Fine as it is:** converting at display and leaving the records metric (rules, checks and saves compare the metric texts); the other places that show a question, trait or note (all go through `useUnits`; sign phrases, region captions, glossary and chapter copy hold no measurement); `useUnits.ts` as the switch's one store; the switch off at first.

### Target design

#### 1. Units

**Keep** all of the WIP's `useUnits` calls, the menu row and `units.ts`'s shape. **Change:**

- `units.ts`, four rules. The trial copy gave exactly the results quoted.
  - `km²` and `m²` are the square units. `MEASURE` allows " million" between number and unit and puts it back: "about 3.5 million square miles", "3 million", "1.5 million".
  - A unit said once for a later range: `IN_WORDS` first completes "5 square kilometers, but can be anywhere from 1 to 100." with the unit, so it reads "about 1.9 square miles, but can be anywhere from 0.4 to 39 square miles".
  - Under 1, one figure: "0.04 or 0.07 oz", "0.9 to 2 inches", "0.4 miles". **Pounds are the exception** and keep two: 100 g is the size questions' limit, and "0.2–4.4 lb?" would let in an animal of 3.4 oz (0.21 lb) that isn't small. So that label stays "0.22–4.4 lb?".
  - Everything else rounds as the WIP does. "49 feet" for 15 m stays: a whole number, and true.
- **Rates per area stay metric, whole** (74, 98, 106). The converter already leaves them alone. Converting them needs a rule for each, and "15,500 per square mile" is no easier to read.
- `useUnits.ts` gains a small component, `InUnits({ text })`, which returns the text in the player's units. Lines 408 and 417 use it inside `say(...)`, so a flip changes the line already on screen. `inUnits` leaves those two dependency lists.

#### 2. Globe

**Keep** `subpixelPositioning: true` (`Globe.tsx:194`), nothing else. In the source: `marker.ts:773` rounds on every event but `move`; `camera.ts` `jumpTo` fires `move` and then `moveend` on each spin step; `marker.ts:402-406` listens to both. So every step ended on whole pixels. No other rounding exists in `_update`.

| 390 px phone, 15 to 17 fps (this server has no GPU) | From the projected place, median / max | Against the land as painted, change from frame to frame, median / max |
|---|---|---|
| Live: whole pixels | 0.40 / 0.69 px | 0.35 / 1.29 px |
| With `subpixelPositioning` | 0 / 0 px | 0.001 / 0.23 px |

One thing remains, and it isn't a wobble: the icons are painted one spin step ahead of the land, because MapLibre draws in the next frame. It is a steady shift of one frame at about 6.8 px/s: 0.1 px at 60 fps, 0.3 px (median) here. Asking for the next frame before `setCenter` removes the shift, but at a low frame rate it flips between 0 and 0.58 px, which *is* a wobble. So leave it.

#### 3. Averages

**Files**
- `src/clueGame/averages.ts`, pure: the types, `addRound`, `parseAverages`, `tallyOf(averages, wanted)` and `movesPerFind(tally)`.
- `src/components/clueGame/savedAverages.ts`, the device: `readAverages()` and `countRound(round)`. Like `savedMet.ts`.
- `src/components/clueGame/JournalAverages.tsx`, the journal's section.
- `PlaceCard.tsx`, one line.

**What is stored**, under `critter-connect:averages:v1`:

```ts
interface Tally { played: number; found: number; moves: number }          // moves: of the finds only
interface Averages {
  since: string;                                                          // when the first counted round ended
  rows: Array<Tally & { place: ContinentKey | null; group: string }>;     // group: the mystery's tag, 'class:aves'
  ids: string[];                                                          // the last 50 rounds counted
}
interface FinishedRound { id: string; at: string; place: ContinentKey | null; group: string; found: boolean; moves: number }
```

One row for each place and group that was played: at most 28. A continent, a group and "all" are sums over the rows, so they can't disagree, and a round adds to one row. The key's `v1` is the version; another shape takes another key.

**A round's identity** is `` `${session.boardSeed}:${round.mysteryId}` ``. `boardSeed` is already a hash of the seed, the round number and the five animals, and is already in the tab's save. So the same deal has the same id after a reload, in a copied tab and on a replanted save; any other deal has another. It needs no new field in the save.

**Counting.** In the effect of `AnimalGame.tsx:298`, before the early return for a loss:

```ts
// savedAverages.ts
const waiting: FinishedRound[] = [];  // what storage refused; the module's, so it lasts the visit on every screen
export const readAverages = () => waiting.reduce<Averages | null>(addRound, parseAverages(readDevice(KEY)));
export function countRound(round: FinishedRound): void {
  waiting.push(round);
  writeDevice(KEY, readAverages());
  if (readUnsaved(KEY) === null) waiting.length = 0;  // storage took them
}
```

`addRound` returns what it was given when the id is in `ids`; otherwise it adds to the row and keeps the last 50 ids.

**Why each round counts exactly once.** What a tab shows is always *storage now + the rounds this tab still holds*, each added at most once by its id. Totals are never merged, and a tab keeps no copy of them.

| Case | What happens |
|---|---|
| Reload on the end card | `recordedRound` skips it, as for the journal. If it didn't, the id is known. |
| Two different rounds in two tabs, in any order | The second reads storage with the first in it and adds. Both count. |
| A copied tab, the same round finished in both | Same id: the first to finish counts, with its result. |
| A copied tab, later rounds | Different deals have different ids: both count. An identical deal is the same round: once. |
| Storage refuses | The round waits in the tab and shows for the visit. The next round tries again with both, on top of what other tabs wrote meanwhile. Reloaded first, the waiting rounds are gone, as finds are today. |
| The same round waits in one tab and is stored by another | Same id: once. |
| A save with a kept seed starts at round 1 elsewhere | Other animals, another id: counts. |

Two limits, both accepted. Reading and writing are one synchronous step, as in `useJournal`; two tabs would have to finish within the same few milliseconds to collide, and a hidden tab can't be played. And a copied tab left unfinished while 50 other rounds end could count its round again. The alternative is a list that grows forever.

**What counts**
- **Played** is a round that ended, found or lost. One left before its end isn't counted; out of moves isn't an end until the name is given or skipped.
- **A find by name counts, and so do its moves:** `movesUsed` is the moves made up to the name, all of them when it was named out of moves. It is the number the journal's "best moves" already uses. Left out, the average would be over fewer finds than the "12" beside it.
- **"Surprise me"** has `place: null`: its group and all. **A chapter round** too (`round.place` is already null there): its group and all. It has the same rules and moves.
- **A game whose address has `?seed=` isn't counted**, a chapter's too. It is a replay on purpose, its answers can be known, and it is dealt again on each load. `useAnimalSession` returns `isReplay`, from `urlSeed()`. Its finds stay in the journal, as today.

**Parsing.** Not JSON, not an object, or `since` not a date: start from zero, with a new date. A row is dropped unless `place` is a continent or null, `group` looks like `class:word`, all three numbers are whole, `1 ≤ played`, `0 ≤ found ≤ played`, `moves ≥ 0`, and `moves` is 0 when `found` is. An id that isn't `number:number` is dropped. The next round writes the clean text back.

**In the journal.** One closed `<details>` under the overview and above "Words you've learned", with that one's look:

> **Your averages**
>
> | | Moves per find | Found |
> |---|---|---|
> | All rounds | 12.4 | 12 of 15 |
> | *Continents* | | |
> | Africa | 11 | 4 of 5 |
> | *Animal groups* | | |
> | Mammals | 13.2 | 8 of 10 |
>
> Rounds since 1 Jan 2027.

- Only rows with a round. Continents as in `CONTINENT_NAMES`; groups with the names and order of `familyTree(...)` above. So turtles are "Reptiles": one group mustn't have two names on one screen.
- One decimal at most ("12", "12.4"). No find yet: "–", read out as "no finds yet".
- "Rounds since <date>." says that earlier ones aren't in, without explaining. The date is written by `AnimalPage`'s `dayOf`, moved where both can use it.
- Empty: "Your next round is the first one counted." and no table.
- It reads storage once as it opens, like `readMet`.

**While a round runs.** The sums hold finished rounds only, so they never tell the mystery. They can tell about a *suspect*: with one round played, "Birds 1 of 1" says that the animal found in it, now on the board, is a bird. So `spoilers.ts` decides, by kind: groups are left out while it keeps back `class`, continents while it keeps back `region`, each with the words the animal's page already uses: "The rest is back when this round ends." "All rounds" always shows. One new query there, `isKindKept(kept, kind)`.

**On the globe's continent card.** One line under "29 animals live here. You've found 4.": "12 of 15 rounds found, 12.4 moves per find." Without a find: "0 of 3 rounds found." Without a round: no line. No round runs on that screen (it clears the saved game), so nothing is held back.

**Accessibility and width.** A real `<table>` with a caption for screen readers, `scope` on its headers, `neutral-7` or stronger, `tabular-nums`, a summary of at least 24 px. At 320 px the longest name ("South America") and two narrow columns fit; "Moves per find" may take two lines. The card's line may wrap. No motion, no color that carries meaning.

**Requests.** None: nothing here fetches.

**The next mission.** The shape doesn't block group rounds: with `place: null` they count under their group and all, with no change. If it wants an average per chapter, a row needs one more field, and rounds counted before can't be split by chapter.

**Docs:** `CONTEXT.md` (Moves per find, Counted round), `docs/CLUE_MATCH.md` (journal, units, E2E list), `AGENTS.md` (the new files).

#### 4. E2E

One new helper, `scripts/e2e/metricWords.mjs`, for `journal` and `chapter`: the pattern, and a watcher.

**The pattern looks for the unit word alone, without a number, and shares no code with `units.ts`:** `mg g kg t tonnes`, `mm cm m km`, `mm² … km²`, `ml L`, `km/h`, `°C`, `ha`, and the long words, as whole words and not after an apostrophe ("can't"). On today's texts it finds every one of the 365 the switch changes and, after it, exactly the three rates. Three checks keep it honest:
- with the switch **off**, it finds a measurement on every animal's page;
- every text the switch changes is one it finds with the switch off. A pattern narrower than the converter fails here;
- with the switch **on**, what it still finds is a rate ("per" or "each" + area) *and* is word for word the metric text. A half-converted rate fails.

**The watcher** sweeps the page and then follows every change (text, `aria-label`, `alt`, `title`, SVG text), so it also hears live regions. It leaves out citations and photo credits, which are quoted.

| Part | What is checked | How it could fail |
|---|---|---|
| `journal`, lap `units` | `page.open` instead of `page`. Every page in both units, the three checks above, width at 320 px; the animals of finding 4 and of "million km²" by their exact words; off again, all as before. | A note with a new way to write a unit; a row that skips `useUnits`; a longer text that scrolls. |
| `journal`, lap `units in a round` | The watcher on for one round that asks size: the question tapped and **the switch flipped while the status line shows it**, panel and weight picture, menu, field guide, a pencil, arrow keys on the board, the log, the end card. A witness note with a measurement too: a seed whose mystery deals the `fast_runner` note, because a save whose notes the round wouldn't deal is dropped (`roundStillFits`). At least one US text seen at each step. Panel label and menu gems not cut at 320, 375×548 and 390. | A label only a screen reader gets; a text frozen in state; a step that wasn't reached. |
| `chapter` | Turtle round 1 asks `size:small`: its board and its review (grid, column sheet, mystery's card) under the watcher, switch on. | A chapter screen added without `useUnits`. |
| `game`, ux3 labels | As the WIP has it. | A US label of three lines. |
| `game`, globe | Every animal in the journal. During the spin, each frame: each shown marker's center (`getBoundingClientRect`) against `map.project` of its range's point. Largest distance ≤ 0.5 px. Required: as many markers as finds with a range, 20 spin frames, 200 samples, and markers that moved 2 px or more. | The option goes, or MapLibre changes it: the live code measured 0.69 here. A globe that stands still passes nothing, because it must move. |
| `game` | After the `?seed=` rounds the averages key is still absent. | Replays counted. |
| `journal`, lap `averages` | Against the test's own sums, in storage and on screen: a find, a find by name out of moves, a loss, "Surprise me", three groups, two continents; a reload on each end card. Two tabs: the same round in both, then a different one in each with both loaded beforehand, then a copied tab playing on. Storage that refuses (`setItem` throws) for two rounds while another tab writes one, then works again: all four are there. Each malformed text of "Parsing" planted: only the good rows show, and the next round adds to them. Empty state. Both themes with axe, 320 px, by keyboard. | Counted twice, or not at all; a loss in the average; a total that overwrites another tab's; a bad row shown or crashing the journal. |
| `journal`, the running rounds | The four rounds it already has (region, covering, turtles, birth), with averages for all groups and continents: which parts show, by the test's own `keptKinds`, as dealt, after a reload, out of moves and over. | A suspect's class or continent told. |
| `journal`, at its end | The globe: the card's line for a continent played, one only lost, one never played; 320 px; axe. | The wrong continent's numbers; "NaN". |
| `chapter` | A chapter round counts under Reptiles and all, under no continent; the same run with `&seed=` doesn't count. | A chapter in a continent's numbers. |

No unit tests: every case above shows in the browser, and these failures were written down before the code. `requests` stays as it is; the final suite runs it.

### Rejected alternatives

- **Convert the pool or the questions once, as they load:** rules, checks and saves compare those texts, and a flip would leave old ones in the save.
- **Extend the E2E's digit-and-unit pattern with "million" and "km²":** it stays a copy of the converter's, blind to the next case.
- **Convert the three rates:** three rules for three sentences that read no better.
- **`map.setCenter` after asking for the next frame, or `map.redraw()` on each step:** the first wobbles at low frame rates (measured); the second forces a draw to remove a steady 0.1 px.
- **Totals merged by the larger number, as the journal:** loses a round when two tabs play (finding 2).
- **A total per tab, merged by tab:** correct, but it grows with every visit.
- **A list of all rounds:** grows; the brief asks for sums.
- **A random id per deal:** needs a new field in the save, and an identical deal in a copied tab would count twice.
- **`seed:roundNo` as the id:** wrong in two ways (finding 1).
- **Web Locks or a storage listener:** async code against a collision no player can make.
- **Hide the whole section while any round runs:** the journal is mostly opened during a round, so it would hardly be seen.
- **Averages inside each group of the overview:** continents have no place there, and the brief wants one place.

## Architecture review (Fable)

```
VERDICT: APPROVE_WITH_CHANGES
MUST-FIX:
1. Chapter rounds can't be told apart once stored, and the brief's safest choice wasn't taken. The brief says
   "the safest is under their group only". The design counts them under their group and all, in a row with
   `place: null`, the same row a "Surprise me" round uses. So the choice can never be undone, and the plan says
   so itself ("rounds counted before can't be split by chapter"). The next mission in the chain makes group
   chapters the main mode. Fix: mark the row (for example `chapter: string | null` as part of what makes a row).
   Then either keep chapter rounds out of "All rounds", as the brief says, or keep them in and record why under
   Decisions. Add the case to the `chapter` E2E row and to "Parsing".
MISSED:
1. Nothing checks that a weight stays on its side of a size limit once both are rounded. An animal of 98 g would
   read "3.5 oz" beside "<3.5 oz?", and look small when the answer is tiny. Today it holds: I ran all 185 weights
   in `db/content/animals` through `inUsUnits` and none changes band. The next animal may. Add it to the `units`
   lap: each weight on a page falls in the same band in both units, by the limits as shown.
SHOULD-CONSIDER:
1. `isReplay` must read the address itself. The hook's own `replay` is null when a board is given
   (`useAnimalSession.ts:72`), so reusing it would count a chapter's `&seed=` runs. Say so in the Steps.
2. Record the calls the brief asked for under Decisions, not only here: a find by name counts with its moves;
   `?seed=` games aren't counted, so a player who came by a shared link builds no averages; turtles show as
   "Reptiles", where the brief says turtles.
3. CI's `e2e` job stops at 45 minutes (`.github/workflows`), and five parts took 35 here. Reach each round's end
   from a planted save (`savedRounds.mjs`, `resumeWith`; for a chapter, a planted run), not by play, and note the
   added time.
4. "Parsing" leaves three cases open: two rows with the same place and group, `rows` or `ids` that aren't lists,
   and a group no animal has (it would count in "All rounds" and show in no group row). Say what happens to each.
5. `subpixelPositioning` also leaves a still icon on part of a pixel, so its badge may look a little soft at rest.
   Put "icons sharp when the globe stands still" in the phone check.
```

Checked against the code at `987ecf2a`; nothing was run but two read-only scripts over local files. The findings hold: the loss returns early (`AnimalGame.tsx:303`), `mergeJournals` takes the larger count, `MEASURE` misses "million km²", lines 408 and 417 freeze a converted text in state, `marker.ts` rounds on every event but `move`, and `boardSeed` hashes the seed, the round number and the five animals. A chapter's run has a random seed (`savedChapter.ts`), so a chapter played again has new ids. No question asks `class`, `order`, `realm` or `country` directly, so hiding by `class` and `region` covers what `spoilers.ts` keeps back.

## Architecture review (Astra)

```
VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. The averages update is not atomic across tabs. Two concurrent finishes can overwrite each other. Serialize the read, deduplication and write using Web Locks or an IndexedDB transaction.
2. Keeping only 50 round IDs violates the once-per-round requirement. An older copied tab can count the same round again. Retain deduplication records for every round that can still resume.
3. An ended save is treated as proof that averages were recorded. A failed write followed by reload permanently loses that round. Make recording retryable and idempotent on resume.
4. Seeded chapter runs can resume through an unseeded URL. `savedChapter.ts` preserves the run, so checking `urlSeed()` alone can count replay rounds. Persist replay eligibility with the run.

SHOULD-CONSIDER:
1. Preserve chapter identity separately from “Surprise me” to support future reporting.
2. Reject unknown groups, duplicate rows, unsafe integers and malformed collection fields during parsing.
3. Verify that converted weights remain consistent with displayed size thresholds.
4. Test simultaneous finishes and copied rounds older than 50 subsequent finishes.
```

## Architecture review (Gemini)

```
VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **`JournalAverages` reading storage only on mount goes stale when a round finishes while the journal is open.** The plan models averages after `readMet` ([plans/2027-01-01-cc-units-and-stats.md:225](file:///srv/critter-ai/worktrees/cc-units-and-stats/plans/2027-01-01-cc-units-and-stats.md#L225)), but `addMet` only runs on `ReviewCards` ([ReviewCards.tsx:20](file:///srv/critter-ai/worktrees/cc-units-and-stats/src/components/chapter/ReviewCards.tsx#L20)), where `JournalSheet` cannot be open. By contrast, `JournalSheet` can stay mounted while a board move resolves and finishes the round ([AnimalGame.tsx:298-308](file:///srv/critter-ai/worktrees/cc-units-and-stats/src/components/animalBoard/AnimalGame.tsx#L298-L308), [AnimalGame.tsx:606](file:///srv/critter-ai/worktrees/cc-units-and-stats/src/components/animalBoard/AnimalGame.tsx#L606); tested pattern in [journal.mjs:620-628](file:///srv/critter-ai/worktrees/cc-units-and-stats/scripts/e2e/journal.mjs#L620-L628)). When `session.end` lands, `journal` and `kept` update reactively and un-hide `JournalAverages`, leaving stale pre-round totals (or the empty-state line right under `"1 of 117 animals identified"`). Make `savedAverages` observable (e.g., via `useSyncExternalStore`, matching [useUnits.ts:25-26](file:///srv/critter-ai/worktrees/cc-units-and-stats/src/components/clueGame/useUnits.ts#L25-L26)) or drive it via reactive state like `useJournal`.
2. **Parsing a valid `since` with all-invalid (or empty) `rows` leaves a non-null `Averages` with `rows: []`, breaking empty-state and history invariants.** The parsing rules ([plans/2027-01-01-cc-units-and-stats.md:205](file:///srv/critter-ai/worktrees/cc-units-and-stats/plans/2027-01-01-cc-units-and-stats.md#L205)) reset only on bad JSON, non-object, or bad `since`, while dropping bad rows individually. If every row is dropped, a non-null object with an old `since` and zero played rounds remains—either rendering `"0 of 0"` / `"Rounds since <old date>"` instead of the empty state ([plans/2027-01-01-cc-units-and-stats.md:224](file:///srv/critter-ai/worktrees/cc-units-and-stats/plans/2027-01-01-cc-units-and-stats.md#L224)) or preserving that uncounted `since` date on the first real round, violating the brief ("Start from zero... Don't make up history", [plans/2027-01-01-cc-units-and-stats.md:36](file:///srv/critter-ai/worktrees/cc-units-and-stats/plans/2027-01-01-cc-units-and-stats.md#L36)) and the `since` contract ([plans/2027-01-01-cc-units-and-stats.md:159](file:///srv/critter-ai/worktrees/cc-units-and-stats/plans/2027-01-01-cc-units-and-stats.md#L159)). Return `null` from `parseAverages` whenever `rows` is empty after filtering.

SHOULD-CONSIDER:
1. **Dropped-save seed reuse collides with `${boardSeed}:${mysteryId}` on the same continent.** [useAnimalSession.ts:74](file:///srv/critter-ai/worktrees/cc-units-and-stats/src/components/animalBoard/useAnimalSession.ts#L74) retains `saved.seed` even when `saved` is dropped ([useAnimalSession.ts:134-146](file:///srv/critter-ai/worktrees/cc-units-and-stats/src/components/animalBoard/useAnimalSession.ts#L134-L146), e.g., after an `ANIMAL_RULES.version` bump). On the same continent, the restarted round 1 deals the identical `boardSeed:mysteryId` already recorded earlier, silently dropping the new round ([plans/2027-01-01-cc-units-and-stats.md:195](file:///srv/critter-ai/worktrees/cc-units-and-stats/plans/2027-01-01-cc-units-and-stats.md#L195) only considers "elsewhere"). Either pick a fresh seed when dropping a save or use a per-deal id if round identity is revised.
2. **Decouple `JournalAverages` from `familyTree(...)` and `pool`.** `JournalSheet` can be opened from `GameMenu` while `pool`/`animals` are still loading or failed ([AnimalGame.tsx:596](file:///srv/critter-ai/worktrees/cc-units-and-stats/src/components/animalBoard/AnimalGame.tsx#L596), [JournalSheet.tsx:104](file:///srv/critter-ai/worktrees/cc-units-and-stats/src/components/clueGame/JournalSheet.tsx#L104)). Calling `familyTree` ([progress.ts:56-68](file:///srv/critter-ai/worktrees/cc-units-and-stats/src/clueGame/progress.ts#L56-L68)) just for four class labels and their order couples device stats to `Book` and `countsByTag`; share a static class-label table with `CLASS_PLAIN` ([questionMatchContent.ts:15](file:///srv/critter-ai/worktrees/cc-units-and-stats/src/clueGame/questionMatchContent.ts#L15)).
3. **Preserve spoiler-gating and row-sum consistency when splitting chapter rows.** When applying Fable's chapter-row split ([plans/2027-01-01-cc-units-and-stats.md:166](file:///srv/critter-ai/worktrees/cc-units-and-stats/plans/2027-01-01-cc-units-and-stats.md#L166), `:227`), note that excluding chapter rounds from `"All rounds"` while counting them in `"Animal groups"` makes group totals exceed `"All rounds"` unless explicitly scoped, and any per-chapter row shown now or in `cc-group-mode` must also be hidden when `isKindKept(kept, 'class')` is true ([spoilers.ts:10-33](file:///srv/critter-ai/worktrees/cc-units-and-stats/src/clueGame/spoilers.ts#L10-L33)).
4. **Re-measure `StatusTicker` overflow on unit flips.** `<InUnits>` ([plans/2027-01-01-cc-units-and-stats.md:133](file:///srv/critter-ai/worktrees/cc-units-and-stats/plans/2027-01-01-cc-units-and-stats.md#L133)) updates the text in place, but [StatusTicker.tsx:85](file:///srv/critter-ai/worktrees/cc-units-and-stats/src/components/animalBoard/StatusTicker.tsx#L85) only re-measures vertical overflow when `lineKey` changes; if a US-unit question wraps onto an extra line at 320 px, it will clip instead of scrolling unless measurement also depends on units (or a `ResizeObserver`).
5. **Guard `²` in `MEASURE` and curly apostrophes in `metricWords.mjs`.** In [units.ts:27](file:///srv/critter-ai/worktrees/cc-units-and-stats/src/clueGame/units.ts#L27), `²` is not matched by `\w`, so `(?![\w/²])` (with `km²`/`m²` ordered before `km`/`m`) prevents unsupported squared units like `cm²` from half-converting. In `metricWords.mjs` ([plans/2027-01-01-cc-units-and-stats.md:243](file:///srv/critter-ai/worktrees/cc-units-and-stats/plans/2027-01-01-cc-units-and-stats.md#L243)), exclude curly `’` as well as `'`, since [glossary.ts:176](file:///srv/critter-ai/worktrees/cc-units-and-stats/src/clueGame/glossary.ts#L176) uses `can’t` in definitions shown in the journal.
```

## Revision notes

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

- **B1. The code review and the release go against `main`.** The runner names `agent/units-and-icons` as the base, because the branch was cut from it. But `deploy` ships `origin/main`, missions merge into `main`, and the brief says to check that branch's work too. So: `astra-review --code origin/main <plan>`, rebase on `origin/main`, and a PR into `main`. `agent/units-and-icons` holds nothing that isn't here.

## Log

- 2027-01-01 07:43 UTC · Baseline: typecheck, lint and 329 unit tests pass. E2E (`journal,game,chapter,panel,card`) 3461/3462: the one failure is the unfinished `units` lap, cause known. The switch misses three "million km²" notes.
- 2027-01-01 07:54 UTC · Architecture: keep the unfinished work with four unit fixes; the globe option is enough (0.69 px before, 0 after, on a scratch page); averages are sums per place and group, each round counted once by its deal. No code changed.
- 2027-01-01 08:02 UTC · Fable review: APPROVE_WITH_CHANGES, one MUST-FIX (a stored chapter round can't be told from a "Surprise me" round). For the Revision stage, after Astra and Gemini. No code changed.
- 2027-01-01 08:03 UTC · Astra review: APPROVE_WITH_CHANGES, four MUST-FIX, all on counting each round once (two tabs at the same moment, only 50 ids kept, a refused write lost on reload, a seeded chapter resumed without its seed). For the Revision stage, after Gemini. No code changed.
- 2027-01-01 08:12 UTC · Gemini review: APPROVE_WITH_CHANGES, two MUST-FIX (the averages go stale when a round ends while the journal is open; a stored text whose rows are all bad must count as empty). For the Revision stage, with Fable's one and Astra's four. No code changed.

## Summary
