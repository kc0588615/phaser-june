---
mission: cc-units-and-stats
project: critter-connect
branch: agent/cc-units-and-stats
status: done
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
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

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

The final design, revised once at `92855bba` after the three reviews (see **Revision notes**). What was run, first pass: `inUsUnits` and a trial copy over the 3559 texts of the live pool, the questions and the weight picture (one public GET, no database); MapLibre 6.16.0 with our `globeSpin.ts` on a scratch page in headless Chrome, 5 s per case. For the revision: two tabs racing over one `localStorage` in headless Chrome 145, four times; and the repo's own dealer and chapter code over 300 games and 2,000 chapter runs. Nothing is left running, and no code was changed.

### Findings

By impact. "Keep" and "change" for the WIP are in the design below.

1. **A lost round is counted nowhere, and a round has no identity.** `AnimalGame.tsx:303` returns before anything is recorded on a loss. `seed:roundNo` is not an identity: a copied tab is a reload, so it deals its later rounds from `rngAfter` (`useAnimalSession.ts:137`), while the first tab goes on with its own rng. Round 4 is then two different rounds. Fix: the deal itself is the identity (Averages, below).
2. **Two tabs can't keep one total right.** `mergeJournals` takes the larger count: two tabs that each add a round to 10 both hold 11, and the merge says 11, not 12. Reading the total again just before each write doesn't save it either. Two tabs ended 300 rounds each, at the same moments: 60 to 153 of the 600 were lost. With Web Locks around it, still 2 to 11, in every one of four runs: the lock and the stored text reach the other tab separately. Fix: no total is stored. Each round has a key of its own, which lost none.
3. **A save with an ended round is no proof that the round was counted.** `AnimalGame.tsx:300` skips a round resumed on its end card. If storage refused the write, or the tab was closed just before it, the round would be gone. Fix: count again on each load; it is safe to repeat.
4. **The switch misses "million km²" on three pages** (111, 112, 113). `MEASURE` (`units.ts:27`) knows neither "km²" nor a word between number and unit. It also half converts a square unit it doesn't know: "5 cm²" gives "2 inches²" (no record has one today).
5. **One sentence is half converted, and the survey can't see it.** Animal 92: "about 1.9 square miles, but can be anywhere from 1 to 100". The 1 to 100 are square kilometers. I read every converted text that keeps a number from before; this is the only one.
6. **The E2E's pattern has the code's own blind spot** (`journal.mjs:494`): it wants a digit right before the unit, as `MEASURE` does, so it could never have caught 4. It is also never run on a round, a chapter or a label a screen reader hears. And `textsOf` (`:495`) reads `page.rows`, which doesn't exist, so the lap ends the part.
7. **The status line keeps the old unit after a flip.** `AnimalGame.tsx:408` and `:417` put a converted text into the `hint` state. Tap the size question, open the menu, flip the switch: the line, and its live region, still say "100 g to 2 kg". Once it does change in place, a second fault shows: `StatusTicker.tsx:85` measures its text only when the line changes, so one that got longer would be cut off, not scrolled.
8. **Small values read oddly**: "0.035 or 0.071 oz", "0.87 to 2 inches", "0.62 miles" on one page and "0.6 miles" on another.
9. **The globe fix is right and enough; measured.** See Globe, below.
10. **Seen, left alone:** a round finished in two copies of a tab raises the journal's "found ×N" twice (`saveSolve` has no id). It is so today, and the brief doesn't ask for it.

**Fine as it is:** converting at display and leaving the records metric (rules, checks and saves compare the metric texts); the other places that show a question, trait or note (all go through `useUnits`; sign phrases, region captions, glossary and chapter copy hold no measurement); `useUnits.ts` as the switch's one store; the switch off at first.

### Target design

#### 1. Units

**Keep** all of the WIP's `useUnits` calls, the menu row and `units.ts`'s shape. **Change:**

- `units.ts`, five rules. The trial copy gave exactly the results quoted for the first four.
  - `km²` and `m²` are the square units. `MEASURE` allows " million" between number and unit and puts it back: "about 3.5 million square miles", "3 million", "1.5 million".
  - A unit said once for a later range: `IN_WORDS` first completes "5 square kilometers, but can be anywhere from 1 to 100." with the unit, so it reads "about 1.9 square miles, but can be anywhere from 0.4 to 39 square miles".
  - Under 1, one figure: "0.04 or 0.07 oz", "0.9 to 2 inches", "0.4 miles". **Pounds are the exception** and keep two: 100 g is the size questions' limit, and "0.2–4.4 lb?" would let in an animal of 3.4 oz (0.21 lb) that isn't small. So that label stays "0.22–4.4 lb?".
  - Everything else rounds as the WIP does. "49 feet" for 15 m stays: a whole number, and true.
  - The pattern ends with `(?![\w/²³])`, so a square or cubic unit it doesn't know stays metric, whole.
- **Rates per area stay metric, whole** (74, 98, 106). The converter already leaves them alone. Converting them needs a rule for each, and "15,500 per square mile" is no easier to read.
- `useUnits.ts` gains a small component, `InUnits({ text })`, which returns the text in the player's units. Lines 408 and 417 use it inside `say(...)`, so a flip changes the line already on screen. `inUnits` leaves those two dependency lists.
- `StatusTicker.tsx:85` measures again when the units change too: `useUsUnits()` joins `lineKey` in that effect's list.

#### 2. Globe

**Keep** `subpixelPositioning: true` (`Globe.tsx:194`), nothing else. In the source: `marker.ts:773` rounds on every event but `move`; `camera.ts` `jumpTo` fires `move` and then `moveend` on each spin step; `marker.ts:402-406` listens to both. So every step ended on whole pixels. No other rounding exists in `_update`.

| 390 px phone, 15 to 17 fps (this server has no GPU) | From the projected place, median / max | Against the land as painted, change from frame to frame, median / max |
|---|---|---|
| Live: whole pixels | 0.40 / 0.69 px | 0.35 / 1.29 px |
| With `subpixelPositioning` | 0 / 0 px | 0.001 / 0.23 px |

One thing remains, and it isn't a wobble: the icons are painted one spin step ahead of the land, because MapLibre draws in the next frame. It is a steady shift of one frame at about 6.8 px/s: 0.1 px at 60 fps, 0.3 px (median) here. Asking for the next frame before `setCenter` removes the shift, but at a low frame rate it flips between 0 and 0.58 px, which *is* a wobble. So leave it.

A still icon can now rest on part of a pixel and look a little soft. That goes on the phone check.

#### 3. Averages

**The mechanism, in one line:** each finished round is kept on the device once, under a key that is its deal; every number shown is counted from those rounds.

**Files**
- `src/clueGame/averages.ts`, pure: `FinishedRound`, `Tally`, `parseRound(text)`, `tallyOf(rounds)`, `movesPerFind(tally)`.
- `src/components/clueGame/useFinishedRounds.ts`, the device and the hook, like `useJournal.ts`.
- `src/lib/deviceStorage.ts` gains `deviceKeys(prefix)` (every key that starts so, stored or waiting) and `retryUnsaved(prefix)` (tries again what storage refused this visit).
- `src/components/clueGame/JournalAverages.tsx`, the journal's section; `JournalSheet.tsx` passes it the rounds.
- `GlobeScreen.tsx` and `PlaceCard.tsx`, one line.
- `AnimalGame.tsx` counts; `ChapterBoard` gains `chapter` (the key), which `ChapterPlay.tsx` fills in.
- `CLASS_PLAIN` moves from `questionMatchContent.ts` to `questionMatch.ts`, beside `rankLabel`, exported as `CLASS_NAMES`, in the order mammals, birds, amphibians, reptiles. One table of names for the animals, the parser and the section.

**What is stored**, one key per round:

```ts
// critter-connect:round:v1:<boardSeed>:<mysteryId>
interface FinishedRound {
  at: string;                   // when it was counted
  place: ContinentKey | null;
  chapter: string | null;       // the chapter's key; null outside a chapter
  group: AnimalClass;           // the mystery's: 'mammalia' | 'aves' | 'amphibia' | 'reptilia'
  found: boolean;
  moves: number;                // as played; a loss's are never averaged
}
interface Tally { played: number; found: number; moves: number }   // computed, never stored; moves: of the finds
```

The app already keeps badges this way: "a key of its own that is only ever set, so two tabs can't take a badge from each other" (`savedBadges.ts`).

**Why a list and not sums.** The brief prefers sums unless the design needs the list. It does:
- A sum can't tell whether a round is already in it. So it needs a memory of round ids for as long as any tab can bring a round back, and a tab can be left open for months. That memory is as long as the list itself.
- One shared total must be read and then written, which two tabs can't do safely (finding 2).

The cost is small: about 155 characters a round. Reading 1,000 rounds took 9 ms on this server, 10,000 took 40 ms. Chrome's storage was full at 33,800.

**A round's identity is its deal:** `` `${session.boardSeed}:${round.mysteryId}` ``. `boardSeed` is already a hash of the seed, the round number and the five animals, and is already in the tab's save. Over 300 games of 8 rounds, all 2,400 ids differed, and the same seed played again gave the same ids every time. The 6,000 rounds of 2,000 chapter runs all had different ids too. **A deal counts once, the first time it ends.** That one rule also settles replays: `?seed=`, a shared link and a chapter's `&seed=` need no flag of their own.

**Counting.** In the effect of `AnimalGame.tsx:299`, before its early returns:

```ts
if (!session || !end || recorded.current === session.roundNo) return;
recorded.current = session.roundNo;
const { round: done } = session;
// Safe to repeat, so also for a round resumed on its end card: storage may have refused it then.
count(`${session.boardSeed}:${done.mysteryId}`, { at, place: done.place, chapter, group, found: end.outcome === 'found', moves: done.movesUsed });
if (recordedRound === session.roundNo || end.outcome !== 'found') return; // the journal has this find, or there is none
```

```ts
// useFinishedRounds.ts
/** What storage holds stands: the first end of a round counts. */
const readRound = (key: string) => parseRound(readDevice(key)) ?? parseRound(readUnsaved(key));
const readRounds = () => deviceKeys(PREFIX).flatMap(key => readRound(key) ?? []);
function saveRound(deal: string, round: FinishedRound): void {
  const key = PREFIX + deal;
  if (!readRound(key)) writeDevice(key, round);
  retryUnsaved(PREFIX); // earlier rounds of this visit that storage refused
}
export function useFinishedRounds(): { rounds: readonly FinishedRound[]; count: (deal: string, round: FinishedRound) => void };
```

The hook holds `rounds` in state: read as the screen opens, and again after each `count`. `AnimalGame` passes them to the journal, as it does `journal`. So a journal that is open while the round ends shows the new numbers at once. Another tab's rounds show when a screen next opens or a round ends here, as with finds.

**Why each round counts exactly once**

| Case | What happens |
|---|---|
| Reload on the end card | The round is counted again under the same key: nothing changes. |
| Two different rounds end in two tabs, even at the same moment | Two keys: nothing is read and written back, so nothing is lost. 600 of 600 in each of four runs. |
| The same round ends in two copies of a tab | One key: once. The first result stays; at the very same moment, or after a refused write, it is one of the two. |
| A copy left unfinished for months, or for 5,000 rounds | The key is still there: not counted again. |
| A copied tab's later rounds | Other deals, other keys: each counts. A later deal came out the same in 12 of 1,500 cases; that is one deal, so once. |
| Storage refuses, then the page is reloaded on the end card | The save still holds the ended round, so the load counts it. |
| Storage refuses, and the player goes on | The round shows for the visit, and each later round's end tries it again. |
| `?seed=N`, or a chapter with `&seed=`, played again, also resumed without the seed in the address | The same deals, the same keys: once. |
| A dropped save whose seed is kept (`useAnimalSession.ts:74`) | Round 1 is dealt again. Other animals: counts. The very same deal: counts if it never ended before; if it did, it is a replay whose answer the player has seen. |

Two limits, both accepted. A round that storage refused is lost if the player goes on to the next one *and* reloads before any write works, as a find is today. And the list grows; at two minutes a round it fills Chrome's storage after about 1,100 hours of play.

**Saves players already hold.** Neither the saved game nor the chapter's run changes shape, so none is dropped. A round in progress counts when it ends. One that stands on its end card when this goes live counts once, when it is next loaded: its real result is in the save, so that is no made-up history.

**What counts**
- **Played** is a round that ended, found or lost. One left before its end isn't counted; out of moves isn't an end until the name is given or skipped.
- **A find by name counts, and so do its moves:** `movesUsed` is the moves made up to the name, all of them when it was named out of moves. It is the number the journal's "best moves" already uses. Left out, the average would be over fewer finds than the "12" beside it.
- **Each number's rounds:** a continent: its rounds. A group: every round whose mystery was in it, chapters too. "All rounds": every round outside a chapter.
- **"Surprise me"** has `place: null` and `chapter: null`: its group and all, no continent.
- **A chapter round counts under its group only**, the brief's safest choice. A chapter plays differently: its primer first shows the five animals and what sets each apart, and every one is a turtle. Its moves would bend the average of all. The round keeps the chapter's key, so a later mission can choose otherwise, for old rounds too.
- **A game whose address has `?seed=` counts, once.** The first time it is a real round. The journal counts its finds already. The same deal again adds nothing.

**Parsing.** Each key stands alone, so a bad one never touches another. A text is left out unless it is a JSON object whose `at` is a date, `place` a continent or null, `chapter` null or a text with something in it, not both of those set, `group` one of the four, `found` true or false, and `moves` a safe whole number from 0. Unknown fields are ignored. Nothing else can be malformed: there are no rows to appear twice, no lists and no stored date or total to disagree with the rounds. No good round left means the empty state. A bad text under a round's own key doesn't stop that round: it is written over.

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
> | Reptiles | 9 | 6 of 6 |
>
> Chapter rounds count in their animal group only.
>
> Rounds since 1 Jan 2027.

- Only rows with a round. Continents as in `CONTINENT_NAMES`; groups by `rankLabel` of `CLASS_NAMES`, the words the overview above uses. So turtles are "Reptiles": one group mustn't have two names on one screen.
- The line about chapters stands with the groups, and only when a chapter round was played. Without it, the groups would seem not to add up to "All rounds".
- One decimal at most ("12", "12.4"). No find yet: "–", read out as "no finds yet".
- "Rounds since <date>." says that earlier ones aren't in, without explaining. It is the earliest `at`. `AnimalPage`'s `dayOf` writes it; it moves to `src/lib/dayOf.ts` so both can use it.
- Empty: "Your next round is the first one counted." and no table.
- **It shows once the game has loaded, like the overview** (`animals` is there). Before that the app doesn't know yet whether a saved round is running: `kept` is null, and the section would show what that round holds back.

**While a round runs.** The rounds kept are finished ones, so they never tell the mystery. They can tell about a *suspect*: with one round played, "Birds 1 of 1" says that the animal found in it, now on the board, is a bird. So `spoilers.ts` decides, by kind: groups, with the line about chapters, are left out while it keeps back `class`; continents while it keeps back `region`. In their place stand the words the animal's page already uses: "The rest is back when this round ends." "All rounds" always shows. One new query there, `isKindKept(kept, kind)`.

**On the globe's continent card.** One line under "29 animals live here. You've found 4.": "12 of 15 rounds found, 12.4 moves per find." Without a find: "0 of 3 rounds found." Without a round: no line. Nothing is held back there: the globe ends the tab's continent game, and the card already names the animals found.

**Accessibility and width.** A real `<table>` with a caption for screen readers, `scope` on its headers, `neutral-7` or stronger, `tabular-nums`, a summary of at least 24 px. At 320 px the longest name ("South America") and two narrow columns fit; "Moves per find" may take two lines. The card's line may wrap. No motion, no color that carries meaning.

**Requests.** None: nothing here fetches.

**The next mission.** Nothing blocks it: each round keeps its place, its chapter and its group, so group rounds can be counted any way, old ones too.

**Docs:** `CONTEXT.md` (Moves per find, Counted round), `docs/CLUE_MATCH.md` (journal, units, what is kept on the device, E2E list), `AGENTS.md` (the new files).

#### 4. E2E

One new helper, `scripts/e2e/metricWords.mjs`, for `journal` and `chapter`: the pattern, and a watcher.

**The pattern looks for the unit word alone, without a number, and shares no code with `units.ts`:** `mg g kg t tonnes`, `mm cm m km`, `mm² … km²`, `ml L`, `km/h`, `°C`, `ha`, and the long words, as whole words and not after an apostrophe, straight or curly ("can't", and the glossary's "can’t"). On today's texts it finds every one of the 365 the switch changes and, after it, exactly the three rates. Three checks keep it honest:
- with the switch **off**, it finds a measurement on every animal's page;
- every text the switch changes is one it finds with the switch off. A pattern narrower than the converter fails here;
- with the switch **on**, what it still finds is a rate ("per" or "each" + area) *and* is word for word the metric text. A half-converted rate fails.

**The watcher** sweeps the page and then follows every change (text, `aria-label`, `alt`, `title`, SVG text), so it also hears live regions. It leaves out citations and photo credits, which are quoted.

**Time.** CI's `e2e` job took 31 of its 45 minutes last time. So the averages are checked from planted saves, each round ended by a name or "Skip", with no swipe but one. About 25 page loads: I expect two to three minutes, and one or two more for the units. The Steps note the real time of each lap.

| Part | What is checked | How it could fail |
|---|---|---|
| `journal`, lap `units` | `page.open` instead of `page`. Every page in both units, the three checks above, width at 320 px; the animals of finding 5 and of "million km²" by their exact words; **every weight on a page on the same side of the size questions' limits in both units, by the limits as shown**; off again, all as before. | A note with a new way to write a unit; a row that skips `useUnits`; a longer text that scrolls; an animal of 98 g that reads "3.5 oz" beside "<3.5 oz?". |
| `journal`, lap `units in a round` | The watcher on for one round that asks size: the question tapped and **the switch flipped while the status line shows it** (the new text, and at 320 px it fits or scrolls to its end), panel and weight picture, menu, field guide, a pencil, arrow keys on the board, the log, the end card. A witness note with a measurement too: a seed whose mystery deals the `fast_runner` note, because a save whose notes the round wouldn't deal is dropped (`roundStillFits`). At least one US text seen at each step. Panel label and menu gems not cut at 320, 375×548 and 390. | A label only a screen reader gets; a text frozen in state; a longer line cut off; a step that wasn't reached. |
| `chapter` | Turtle round 1 asks `size:small`: its board and its review (grid, column sheet, mystery's card) under the watcher, switch on. | A chapter screen added without `useUnits`. |
| `game`, ux3 labels | As the WIP has it. | A US label of three lines. |
| `game`, globe | Every animal in the journal. During the spin, each frame: each shown marker's center (`getBoundingClientRect`) against `map.project` of its range's point. Largest distance ≤ 0.5 px. Required: as many markers as finds with a range, 20 spin frames, 200 samples, and markers that moved 2 px or more. | The option goes, or MapLibre changes it: the live code measured 0.69 here. A globe that stands still passes nothing, because it must move. |
| `game`, the played rounds | Before anything clears the device: one key for each deal the run finished, with the result and moves it saw. No extra play. | A real end that isn't counted, or counted with other moves. |
| `journal`, lap `averages`: results | Against the test's own count, on the device and on screen: a find by name, one out of moves, a loss, "Surprise me", three groups, two continents; a reload on each end card. | Counted twice, or not at all; a loss in the average; a "Surprise me" round in a continent. |
| `journal`, lap `averages`: tabs and replays | The same saved round in two tabs, both named at the same moment: one. Two different rounds named at the same moment: two. Then 60 more rounds planted, and a third copy of the first round ends, lost: still one, still found. A `?seed=` round ended, loaded again and ended otherwise: one, the first result. | A round that overwrites another's; a memory that forgets; a replay counted. |
| `journal`, lap `averages`: storage that refuses | `setItem` throws for round keys. A round ends: it shows in the journal. Reloaded on its end card with storage working: counted, once; the same is the case of a save from before this release. Refused again, then the next round ends with storage working: both are there. | An ended save taken as proof; a waiting round dropped. |
| `journal`, lap `averages`: malformed | One load with a key for each fault in "Parsing" beside two good ones: only the two show. One with only the bad ones: the empty state, no date. | A bad text shown, or crashing the journal; "0 of 0". |
| `journal`, lap `averages`: looks | Both themes with axe, 320 px, by keyboard, the empty state; a chapter's round with its line. Every class in the pool has a name in `CLASS_NAMES`. | A cut number; a group nobody named. |
| `journal`, the running rounds | The four rounds it already has (region, covering, turtles, birth), with rounds planted for all groups and continents: which parts show, by the test's own `keptKinds`, as dealt, after a reload, out of moves and over. Opened before the animals have loaded: no averages. | A suspect's class or continent told. |
| `journal`, one round that ends with the journal open | A planted save one move from its find; the journal opens while the move plays. The numbers go up in place, and the groups come back. | Numbers from before the round. |
| `journal`, at its end | The globe: the card's line for a continent played, one only lost, one never played; 320 px; axe. | The wrong continent's numbers; "NaN". |
| `chapter` | From a planted run and board: a chapter round counts under Reptiles, not under all or a continent. A run opened with `&seed=` and ended, then the same run from its board again without the seed: one. | A chapter in "All rounds"; a seeded run counted twice. |

No unit tests: every case above shows in the browser, and these failures were written down before the code. `requests` stays as it is; the final suite runs it.

### Rejected alternatives

- **Convert the pool or the questions once, as they load:** rules, checks and saves compare those texts, and a flip would leave old ones in the save.
- **Extend the E2E's digit-and-unit pattern with "million" and "km²":** it stays a copy of the converter's, blind to the next case.
- **Convert the three rates:** three rules for three sentences that read no better.
- **`map.setCenter` after asking for the next frame, or `map.redraw()` on each step:** the first wobbles at low frame rates (measured); the second forces a draw to remove a steady 0.1 px.
- **Sums with the last 50 ids:** the first design. It forgets, so a round left in a copied tab, or on an old end card, could count again.
- **Sums with ids kept for a month:** never counts twice, but leaves out a round a player comes back to later, needs a start time in the save, and still has the shared total.
- **Web Locks around a shared total:** still lost 2 to 11 of 600 rounds in every run.
- **IndexedDB:** its transactions would hold, but it is a second kind of storage, async, for what one `setItem` does.
- **One list under one key, merged by id:** read and written back, so two tabs can lose a round again.
- **Totals merged by the larger number, as the journal:** loses a round when two tabs play (finding 2).
- **A random id per round:** replays would count, and it needs a new field in the save. In the session, `fitsShape` would drop every game in progress for it.
- **Leave `?seed=` games out, with a mark in the chapter's run:** a flag in two places and a new field in the run, for what the deal's key does by itself. And a player who came by a shared link would have no averages.
- **A new seed when a save is dropped:** changes what is dealt, for a round whose answer the player has seen.
- **Chapter rounds in "All rounds":** the brief's safest is to leave them out, and it can be changed later.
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

All seven MUST-FIX items name real faults, and all are fixed. Astra 1 and 4 are fixed by other means than it proposed. Six of the items are one change: each round is kept under its own key, which is its deal.

**Fable**
- MUST-FIX 1 (chapter rounds can't be told apart): accepted. Each round keeps its chapter's key. Chapter rounds count under their group only, as the brief's safest says; recorded as R2.
- MISSED 1 (a weight on its side of a limit): accepted. In the E2E, lap `units`.
- SHOULD-CONSIDER 1 (`isReplay` must read the address): no longer needed. There is no such flag: a deal counts once.
- SHOULD-CONSIDER 2 (record the calls): accepted, R1 to R7. Its worry about shared links is gone: their rounds count (R4).
- SHOULD-CONSIDER 3 (CI's 45 minutes): accepted. The averages are checked from planted saves; expected time in the E2E section.
- SHOULD-CONSIDER 4 (open cases in "Parsing"): accepted. Two of them can't happen any more (no rows, no lists); a group no animal has is left out.
- SHOULD-CONSIDER 5 (soft icons at rest): accepted, for the phone check.

**Astra**
- MUST-FIX 1 (not atomic across tabs): accepted, but not with Web Locks: around `localStorage` they still lost 2 to 11 of 600 rounds in each of four runs. A key per round lost none. IndexedDB would hold, but is a second, async storage for the same result.
- MUST-FIX 2 (only 50 ids): accepted. Nothing is forgotten; each round's key is its record. This is why the design needs the list.
- MUST-FIX 3 (an ended save taken as proof): accepted. A round resumed on its end card is counted again, which is safe to repeat. Left as a limit: refused, gone on to the next round, and reloaded before any write works.
- MUST-FIX 4 (a seeded chapter run resumed without its seed): the fault is real, the flag isn't needed. The run's deals have the same keys with or without the seed in the address, so each counts once.
- SHOULD-CONSIDER 1 (the chapter kept apart): accepted, as Fable 1.
- SHOULD-CONSIDER 2 (strict parsing): accepted, in "Parsing".
- SHOULD-CONSIDER 3 (weights and limits): accepted, as Fable's MISSED 1.
- SHOULD-CONSIDER 4 (tests of simultaneous ends and old copies): accepted, lap `averages`: tabs and replays.

**Gemini**
- MUST-FIX 1 (stale while the journal is open): accepted. `useFinishedRounds` keeps the rounds in state, as `useJournal` does; a check for it in the E2E.
- MUST-FIX 2 (a valid `since` with no good rows): accepted. `since` isn't stored any more; it is the earliest round's date, so no round means the empty state.
- SHOULD-CONSIDER 1 (a dropped save deals the same round 1 again): rejected. It is so, but not a lost round: the same seed, round number, five animals and mystery are the same deal. If it ended before, the player has seen its answer, as with `?seed=`. If it didn't, it counts.
- SHOULD-CONSIDER 2 (not from the pool): half accepted. The names come from one static table, `CLASS_NAMES`. But the section still waits for the game to load: until then `kept` is null even with a saved round about to go on, so it would show what that round holds back.
- SHOULD-CONSIDER 3 (chapter rounds, sums and spoilers): accepted. A line says chapter rounds count in their group only, and it goes away with the groups.
- SHOULD-CONSIDER 4 (`StatusTicker` doesn't measure again): accepted; seen in the code (finding 7).
- SHOULD-CONSIDER 5 (`²` and the curly apostrophe): accepted. "5 cm²" does give "2 inches²" today.

## Steps

Three steps of work, then the final verification. One item is one session. "§1" to "§4" are the numbered parts of **Target design**. The ways each part can fail are in §4's table ("How it could fail"), written before the code, so there is no separate **Failure modes** section and no unit test.

### How every step runs

`S=/srv/critter-ai/agent-state/missions/cc-units-and-stats`. One heavy job at a time (2 CPUs). Line numbers are those of `3f380339`; search by name once code has moved.

- **(Q) Quick checks:** `npm run typecheck`, `npm run lint` and `npm test` (329 tests today), all exit 0.
- **(E) E2E,** only the parts the step names. It starts its own dev server and only reads the live database. Bash timeout 5400000 ms.

  ```sh
  df -h /      # under 1.5 GB free: rm -rf .next-e2e .next .test-dist e2e-artifacts/*
  CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_TIMEOUT_MIN=75 E2E_PARTS=<parts> npm run e2e:fresh > $S/step-e2e.log 2>&1; echo "exit $?"
  grep -E "FAIL|not reached|checks passed|part:" $S/step-e2e.log
  ```

  It must exit 0 with nothing "not reached". Write the seconds of each new lap into the Log: CI stops its `e2e` job at 45 min, and it took 31 last time.
- **(A) Keep one intermediate artifact:**

  ```sh
  r=$(ls -d e2e-artifacts/*-seed* | tail -1); [ -f "$r/report.json" ] && rm -rf $S/step-e2e && mv "$r" $S/step-e2e && rm -rf e2e-artifacts/*
  ```

- **If a step is too big,** split it at the line marked "Split here", with (Q) and its E2E passing, and do the first half.

### Checklist

- [x] **S1. Pounds and feet finished; the globe's icons checked.** §1, §2; Must do 1 and 2. This finishes the chat session's work.
  - **First:** `cp $S/baseline-e2e/report.json $S/baseline-report.json`, and `cp /srv/critter-ai/agent-state/missions/cc-question-variety/e2e-final/report.json $S/reference-report.json` (the last full run, 3990 checks: the baseline here ran five parts and stopped early in `journal`). Then `rm -rf $S/baseline-e2e` (87 MB).
  - **App:**
    - `src/clueGame/units.ts`: the five rules of §1.
    - `src/components/clueGame/useUnits.ts`: `InUnits`, with return type `ReactNode`. It returns a string, so the file stays `.ts`.
    - `src/components/animalBoard/AnimalGame.tsx:408` and `:417`: `<InUnits text={order.question} />` inside `say(...)`, and `inUnits` out of both dependency lists.
    - `src/components/animalBoard/StatusTicker.tsx:85`: `useUsUnits()` joins `lineKey`.
    - `src/components/globe/Globe.tsx` stays as it is.
  - **E2E:** new `scripts/e2e/metricWords.mjs` (the pattern and the watcher; no code shared with `units.ts`).
    - `scripts/e2e/journal.mjs`: lap `units` mended (`page.open`) and completed, then the new lap `units in a round`. Africa deals a round that asks size and whose mystery has the `fast_runner` note (seeds 5, 16 and 17 today), so one round covers both: find it with `seedFor`, on `round.notes` and `round.notesLeft`. Move the note from `notesLeft` to `notes` in the save, with its `log` entry, and no swipe is needed (`roundStillFits` wants the two to agree).
    - `scripts/e2e/chapter.mjs`: round 1 (it asks `size:small`) with the switch on from the device, under the watcher: board, review, the size column's sheet, the mystery's card, and `checkFit` on the review, because its labels must fit in both units.
    - `scripts/e2e.mjs`, in the globe block after the "tap just before the globe loads" check: the icon check of §4. The markers carry no id, but they stand in the DOM in the order of the ranges' features. Put every animal in the journal, load the globe, sample while it spins, then take the journal key out again: the rounds after it start without one.
  - **Check:** (Q). `node $S/scripts/units-survey.mjs > $S/units-survey-after.txt`: the only texts that still hold a metric word are the three rates (74, 98, 106), and the animal 92 sentence and the three "million" ones read as in §1. Read its diff with `units-survey.txt`. Then (E) with `game,chapter,journal`, about 30 min, and (A).
  - **Show once that the icon check can fail:** with `subpixelPositioning` taken out, run (E) with `game` and stop it after the globe's checks (2 to 3 min). It must print FAIL. Put the line back. Note both distances in the Log.
  - **Look at** the screenshots, both themes: a round and a review in pounds at 390 and 320 px, an animal's page in pounds at 320 px, and the globe full of icons.

- [x] **S2. Each finished round is kept once, and the journal shows the averages.** §3, all but the globe's card; Must do 3.
  - **App, new:** `src/clueGame/averages.ts`, `src/components/clueGame/useFinishedRounds.ts`, `src/components/clueGame/JournalAverages.tsx`, `src/lib/dayOf.ts` (moved from `AnimalPage.tsx:109`).
  - **App, changed:** `src/lib/deviceStorage.ts` (`deviceKeys`, `retryUnsaved`); `src/clueGame/questionMatch.ts` and `questionMatchContent.ts` (`CLASS_NAMES`); `src/clueGame/spoilers.ts` (`isKindKept`); `AnimalPage.tsx`; `JournalSheet.tsx`, between the overview and "Words you've learned", only once `animals` is there; `AnimalGame.tsx:299` (the effect as §3 writes it) and `:606`; `useAnimalSession.ts:31` and `ChapterPlay.tsx:24` (`chapter`).
  - If a round keeps back both groups and continents, "The rest is back when this round ends." stands once.
  - **E2E:** new `scripts/e2e/finishedRounds.mjs`, for the three parts that look at the rounds: the key's prefix written out by hand (as in `chapterKeys.mjs`: a renamed key would lose what players have), planting rounds (it first removes those already there), reading them, the test's own sums, and the section as it reads.
    - `journal`, the lap `averages`, after `first finds`: results, tabs and replays, malformed.
      - Plant the moves in the save (`movesUsed`, `movesLeft`) and end the round by a name or "Skip". Out of moves: as `chapter.mjs:698` does it.
      - Two tabs at the same moment: bring both to the name's last question, then click both in one `Promise.all`. A click started earlier would be slowed in the tab behind.
      - Check what is on the device and what is on screen.
    - **Split here.**
    - `journal`, the lap `averages`: storage that refuses.
    - `journal`, the four running rounds: a check of the section beside each `checkOverview`, by the test's own `keptKinds`. Over, the round just played is in the sums. And the journal opened before the animals have loaded (the pool's answer held back): no section.
    - `scripts/e2e.mjs`, "the played rounds": a recorder in `setUpPage` notes the first end of each deal, `__cc.state().boardSeed` with `__cc.clue().mysteryId`, in the tab's storage. Compare just before the AmphibiaWeb probe, where the device is first cleared (`:3094`).
  - **Check:** (Q), then (E) with `game,journal`, about 30 min, and (A).
  - **Look at** the section in both themes at 390 and 320 px: full, and with groups or continents kept back.

- [x] **S3. The globe's card, a chapter's rounds, and the docs.** The rest of §3 and §4; Must do 3.
  - **App:** `src/components/globe/GlobeScreen.tsx` (`useFinishedRounds`; `continentOf(place.key)` gives the continent) and `PlaceCard.tsx` (the one line).
  - **E2E,** with `finishedRounds.mjs`:
    - `journal`: lap `averages`, looks (empty, axe in both themes, by keyboard, 320 px, a chapter's line, a name in `CLASS_NAMES` for every class of the pool); the round that ends with the journal open (the one swipe, `playAnd`); at its end, the globe's card. The sections must be open for axe and for the width: it checks nothing in a closed `<details>`.
    - `chapter`: a chapter's round counts under Reptiles and nowhere else; the same run with `&seed=` and then without it counts once.
  - **Docs:**
    - `CONTEXT.md`: **Moves per find** and **Counted round**.
    - `docs/CLUE_MATCH.md`: the journal's section and what it keeps back; the switch; the globe's line; the code table; the E2E list. "No round is saved" in the line under the chapters is no longer true: nothing is saved on the server, and finished rounds stay on the device.
    - `AGENTS.md`, "Where Things Live": `units`, `averages`, `useUnits`, `useFinishedRounds`, `JournalAverages`.
    - `src/site/pages/Privacy.tsx` (P1): the finished rounds among what stays on the device and among what clearing the browser deletes, and the date at the top.
  - **For the release,** in `$S`, committed nowhere:
    - `scripts/live-check.mjs <base>`, on the model of `/srv/critter-ai/agent-state/missions/cc-question-variety/scripts/live-questions.mjs`. One OK or BAD line a check, exit 1 on any BAD. It needs no dev bridge, and everything it plants is in its own throwaway browser profile.
      1. Globe, with every animal in the journal: over 3 s of spin, icons stand on parts of a pixel (`.maplibregl-marker`, its `transform`).
      2. `/explore/?place=continent:africa`: the menu's switch on; one animal's page has pounds or ounces and no metric word.
      3. One animal named from its field guide. The journal then shows 1 round under "All rounds", Africa and its group, and still 1 after a reload. The globe's card for Africa says it too.
      4. No console error, no failed request.
    - `release-smoke.sh`: a copy of `cc-question-variety/release-smoke.sh`, with `S` and the last script changed, and the privacy page's check added.
    - `handoff-item.md`: see **Verification**, the release.
  - **Check:** (Q), `npm run site:build`, (E) with `chapter,journal`, about 20 min, and (A). Run `live-check.mjs https://play.critterconnect.org` once: today's live site must give BAD on 1, 2 and 3.
  - **Look at** the globe's card at 390 and 320 px in both themes, and the privacy page.

- [x] **F1. Only a real deal's key counts, and only a real date and chapter** (Astra's code review, MUST-FIX 1).
  - How it could fail: a good round under `12:1:copy`, `12`, `:1`, `a:1` or an empty deal counts; a date that isn't one ("2026-02-31T12:00:00.000Z", which JavaScript turns into 3 March) or is no ISO time ("5") is taken; a chapter named " " counts; a round kept today stops counting.
  - `useFinishedRounds.ts`: `readRounds` takes only keys whose rest is `<digits>:<digits>` (`boardSeed` is a whole number from `hash32`, never negative; the mystery is an id). `averages.ts`, `parseRound`: `at` must be exactly what `toISOString()` gives for it, checked after the date is known to parse (`toISOString` throws on a bad one); a chapter must hold more than blanks.
  - E2E first, in `averages.mjs`, "Texts that are no finished round": good rounds under those bad keys, and the dates and the blank chapter in `FAULTS`. `plantRounds` and `keptRounds` take any key already.
  - (Q); (E) with `E2E_PARTS=journal`; (A).
- [x] **F2. A saved round whose end doesn't match its state is dropped** (MUST-FIX 2).
  - How it could fail: a save still playing with `end: {}` is kept as a loss and draws an end card; one that says found with a lost end, or ended with no end, is taken; a good save, on its end card, out of moves or in a chapter, is dropped.
  - Where the save is loaded, not where the round is counted: such a save also shows a false end card. In `savedGame.ts` a small check of its own beside `fitsShape` (whose unit test uses an end on a playing round on purpose: leave both alone): no `end` while the round's status is neither `found` nor `lost`, else `end.outcome` equals the status. `useAnimalSession.ts` asks it with `fitsShape`, so a misfit goes the way of every save that doesn't fit: dropped, and a new game starts.
  - E2E first, in `averages.mjs`: with `resumeWith`-style edits of the save, each misfit above loads a round in play, with nothing kept and no end card. The good saves are in the laps already.
  - (Q); (E) with `E2E_PARTS=journal,chapter`; (A).
- [x] **F3. A switch that is off can be seen** (MUST-FIX 3).
  - How it could fail: the thumb on its track, or the track on the menu, is under 3:1, on or off, in light or dark.
  - `AnimalSheets.tsx`, `SwitchRow`: the track when off is `bg-control-edge` in place of `bg-neutral-5`. One class, for all the menu's switches. Worked out from the tokens: the thumb on it 3.48:1 light and 4.29:1 dark (today 1.60 and 2.62); the track on the menu 3.16 and 3.22 (today 1.45 and 1.97). `check-theme.mjs` already holds `control-edge` to 3:1 on both.
  - E2E first, in `journal.mjs` where the lap `units` opens the menu: the colors as drawn, on and off, in both themes, by `scripts/contrast.mjs`. Let the color change finish before reading.
  - (Q); (E) with `E2E_PARTS=journal`; (A). Look at the menu in both themes.
- [x] **S4. Final verification,** once `## Code review (Astra)` is filled and the fixes it asks for are done: everything under **Verification**, then the Summary.

## Verification

Once, in this order, one at a time. `S` as in Steps. Mend a failure and run its command again before going on.

1. **`npm run typecheck`, `npm run lint`, `npm test`:** all exit 0, 329 tests or more.
2. **`npm run build`:** exit 0. Then, with port 3100 free (`ss -ltn`), `node_modules/.bin/next start -p 3100` in the background and `CHROME_PATH=~/.local/bin/chrome-nosandbox node $S/scripts/live-check.mjs http://localhost:3100`: all OK, exit 0. Stop the server, `rm -rf .next`.
3. **The full E2E, once, all seven parts.** About 55 min; Bash timeout 6000000 ms.

   ```sh
   rm -rf .next-e2e e2e-artifacts/*; df -h /
   CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_TIMEOUT_MIN=90 npm run e2e:fresh > $S/e2e-final.log 2>&1; echo "exit $?"
   rm -rf $S/e2e-final && mv "$(ls -d e2e-artifacts/*-seed* | tail -1)" $S/e2e-final && mv $S/e2e-final.log $S/e2e-final/run.log
   jq '{failed: [.checks[] | select(.ok | not) | .name], notReached, consoleErrors, failedRequests, laps: .journal.laps}' $S/e2e-final/report.json
   ```

   Expected: exit 0, and the first four lists empty. A failure that is only a gap in the test, or was on `main` already, doesn't hold the release: record it in Decisions and the Summary.
4. **No check lost by accident.** Explain every line this prints in Decisions (another animal, tag or seed in a name is fine):

   ```sh
   kinds() { jq -r '.checks[].name' "$1" | sed -E 's/[0-9]+/N/g' | sort -u; }
   comm -23 <(kinds $S/reference-report.json) <(kinds $S/e2e-final/report.json)
   ```

5. **The website,** since its privacy page changed: `npm run site:build`, `npm run site:serve` in the background (port 3101), `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:site`: exit 0. Stop the server. Keep its `report.json` as `$S/e2e-final/site-report.json`.
6. **What shows each Must do,** in `$S/e2e-final/` (`report.json`, `run.log`, the screenshots). Open each screenshot named here.

   | Must do | Checks in `report.json` | Look at |
   |---|---|---|
   | 1. Units on: nothing metric anywhere a player reads or hears | `journal`, laps `units` and `units in a round`; `chapter`, round 1 in pounds | a round, a review and an animal's page in pounds |
   | 1. Every label fits at every size | `ux3 labels` in both units; the width checks of `units`; the panel label and menu gems at 320, 375×548 and 390; `checkFit` on the review | the same at 320 px |
   | 1. Off: every text as today | `units`, off again; the `panel`, `card` and `chapter` parts, which run with it off | |
   | 1. Rates per area never half converted | the third check of §4's pattern | |
   | 2. Icons within 0.5 px while the globe spins | the icon check in `game`: markers, frames, samples, largest distance | the globe full of icons |
   | 3. Averages and "12 of 15", per continent, per group, for all | `averages`: results and looks; `game`, the played rounds | the section, full and empty |
   | 3. Lost, named, "Surprise me", chapter rounds | `averages`: results; `chapter`, its two checks | the section with the chapter's line |
   | 3. Once each: reload, two tabs, replays, refused storage; bad data dropped | `averages`: tabs and replays, storage that refuses, malformed | |
   | 3. Nothing that gives a group away | `journal`, the running rounds; the journal opened while loading | the section with groups kept back |
   | 3. One line on the globe's card | `journal`, at its end | the card, both themes |
   | Rules: WCAG, requests | axe in both themes; the `requests` part, unchanged | |

7. **Clean up:** `rm -rf $S/step-e2e .next-e2e .next e2e-artifacts/*`. To repeat the artifact: the second line of 3, on the same commit (seed 7).
8. **The Summary names:** where the averages stand; what counts (R2 to R5, one line each); rounds start from zero; the largest icon distance before and after; the three rates still in metric; the privacy page's line; the E2E's new length.

**The release,** in its own session after `status: done`, against `main` (B1), as `~/.claude/CLAUDE.md` step 8 says: rebase, PR, CI (`check` must pass; `e2e` is advice, and its `panel` 20 s hint check is the parked issue #122), merge, `deploy critter-connect`. Then:

1. **Smoke test:** `$S/release-smoke.sh <merge commit>`, all OK:
   - `version.txt` is the merge commit;
   - 200 for `/`, `/explore/`, `/explore/?chapter=turtles`, `/review/?chapter=turtles`, `/explore/?place=continent:` with each of the five continents, and `https://critterconnect.org/`;
   - `https://critterconnect.org/privacy/` answers 200 and names the finished rounds;
   - `check-live-board.mjs` on Africa: board drawn;
   - `live-check.mjs https://play.critterconnect.org`, alone, after the others.
   - No content build: the content hasn't changed.
2. **The one handoff item,** once the smoke test passes: `$S/handoff-item.md` into `/srv/critter-ai/handoff/critter-connect.md` under the next number (today "Last number used: H55"; update that line). Title: "Look at pounds, the globe's icons and your averages on the phone". `Blocks: nothing yet`. What to look at:
   - the globe with found animals: the icons stand still while it turns, and are they sharp enough when it stops;
   - menu, "Pounds and feet": a round and an animal's page;
   - the journal, "Your averages", after two or three rounds, and the line on a continent's card. Older rounds aren't in.
   - Reply lines: the icons (fine, or too soft); the averages (fine, or what to change).

### Risks

- **The E2E's length.** About 25 more page loads. If CI would pass 40 of its 45 min, join cases on one load before dropping any.
- **The pattern looks for unit words alone** ("m", "g", "L"), so an unrelated word in the game's screens could match. Leave that element out by its place, with the reason beside it. Don't narrow the pattern: it must stay wider than the converter.
- **Two tabs in headless Chrome:** the tab behind runs its timers slowly. Judge by the keys on the device, not by time.

## Code review (Astra)

Of `git diff origin/main...HEAD` at `dd06ff98` (B1).

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. `src/components/clueGame/useFinishedRounds.ts:10` — Any key with the round prefix counts. A valid record copied under `12:1:copy` doubles the tally. Validate the deal key and reject malformed timestamps and blank chapter names in `src/clueGame/averages.ts:38–40`.
2. `src/components/animalBoard/AnimalGame.tsx:304–309` — A restored playing round with `end: {}` passes the save validation and permanently records a loss. Require a terminal status matching the outcome before counting.
3. `src/components/animalBoard/AnimalSheets.tsx:189` — The new switch inherits insufficient off-state contrast. Thumb-to-track contrast is 1.60:1 in light mode and 2.62:1 in dark mode. Both fall below WCAG AA’s 3:1 requirement.

SHOULD-CONSIDER:
1. `src/lib/deviceStorage.ts:45` — A refused write can later overwrite another tab’s saved result. Preserve valid stored rounds when retrying.
2. `src/clueGame/units.ts:27` — Signed temperatures and hyphenated ranges convert incorrectly. Add exact-output coverage before introducing such content.
3. `scripts/e2e/averages.mjs:170` — Extend malformed-storage coverage to invalid keys, normalized dates and inconsistent saved outcomes.

## Release

- **PR:** https://github.com/kc0588615/phaser-june/pull/124, into `main` (B1). `main` had not moved since the final verification, so there was no rebase and that verification stands.
- **CI:** `check` passes. `e2e` failed in both runs on one and the same check, 4315/4316 each time: "panel: with an animal up, the witness intro comes once, after the first hint, and the hint returns". That is the parked issue #122; it fails on `main` too and passes here. Advice only, so merged. Run, both attempts: https://github.com/kc0588615/phaser-june/actions/runs/53136988688
- **Merge commit:** `1b26a1417723fb666610f099b41b971252c25db8`
- **Deploy:** `deploy critter-connect: live at https://critterconnect.org` (log `$S/deploy.log`).
- **Smoke test:** pass, all OK (`$S/release-smoke.log`): the version stamp, 11 pages at 200, the privacy page's new words, a board drawn on Africa, and on the live site the icons, the switch, an animal's page in pounds, the averages after a round and after a reload, and the globe's card. No console error, no failed request.
- **Content build:** not needed. The content hasn't changed.

Result: done

## Decisions

- **B1. The code review and the release go against `main`.** The runner names `agent/units-and-icons` as the base, because the branch was cut from it. But `deploy` ships `origin/main`, missions merge into `main`, and the brief says to check that branch's work too. So: `astra-review --code origin/main <plan>`, rebase on `origin/main`, and a PR into `main`. `agent/units-and-icons` holds nothing that isn't here.
- **R1. Finished rounds are kept one by one, not as sums.** The brief allows the list if the design needs it. It does: only a round's own key can say, for good and in any tab, that it was counted. About 155 characters a round.
- **R2. A chapter round counts under its animal group only:** not under a continent, and not under "All rounds". The brief's safest. Each round keeps its chapter, so this can be changed later, for old rounds too.
- **R3. A find by name is a find, and its moves count.** They are the moves made up to the name, the number "best moves" already uses.
- **R4. A game with `?seed=` counts, once per deal.** The first time it is a real round, and the journal counts its finds already. Played again, also by a shared or a replay link, it adds nothing and the first result stays. The same holds for a chapter's seed.
- **R5. Turtles show as "Reptiles".** The brief says turtles. The journal's family tree, right above, says "Reptiles" for the same group, and one group mustn't have two names on one screen. Every reptile in the game is a turtle today.
- **R6. Saves players hold keep working.** No save changes shape. A round standing on its end card at the release counts once, with its real result.
- **R7. The three rates per area stay metric** (74, 98, 106), whole, as the brief allows.
- **P1. The website's privacy page names the finished rounds.** The design's list of docs leaves it out, but that page lists what stays on the device, and would no longer be complete. A few words and its date; nothing else on the website changes.
- **U1. The size questions' "L" isn't liters.** The large band's face is the letter L, in a text of its own beside the question. The E2E's pattern leaves out that one text, by what it is ("L" alone), and stays as wide as designed.
- **U2. The round in pounds has a file of its own,** `scripts/e2e/unitsRound.mjs`. The plan put the whole lap in `journal.mjs`, which is over 800 lines already. It is still a lap of `journal`.
- **U3. Four animals' pages have no measurement at all** (Spiny Softshell Turtle, Big-headed Turtle, Pig-nosed Turtle, De Winton's Golden Mole): their records have none. So "a measurement on every page" is asked of each animal with a size on record.
- **P2. The averages' checks get one helper file,** `scripts/e2e/finishedRounds.mjs`. The design names one new helper, for the units; but three parts of the E2E (`game`, `journal`, `chapter`) look at the kept rounds, and one copy is better than three.
- **A1. The lap `averages` has a file of its own,** `scripts/e2e/averages.mjs`, as U2 did for the round in pounds. It is still part of `journal`.
- **A2. "The rest is back when this round ends." stands only when something is kept back.** With no continent's round yet, a round that asks a region hides nothing, and the line would be untrue.
- **A3. A round whose mystery is of a class without a name isn't counted.** There is none today, and the kept round has to name one of the four. The E2E looks at every class of the pool (S3).
- **P3. The looks, the round that ends with the journal open, and the globe's card have a file of their own,** `scripts/e2e/averagesShown.mjs`, still laps of `journal`. `averages.mjs` is about counting once; this one is about what shows.
- **A4. The card takes the rounds whose `continent:<place>` is the picked place's key,** not by `continentOf` as the step says: that gives null for a key it doesn't know, and a "Surprise me" round has a null place too, so the two would match.
- **A5. The card's line says "1 of 1 round found" and "1 move per find"** where there is one. The design gave only the plural.
- **C1. Astra's three MUST-FIX items are all accepted** (F1 to F3). The first two need storage that someone or something has damaged; the brief says anything malformed is dropped.
- **C2. The switch's fix reaches the menu's older switches too.** Their off state was this faint on `main` already. They are one component, and a new switch that looks different from its neighbors would be worse. Only the off track gets darker. While a mouse is over a row the track is 2.77:1 (light) and 2.45:1 (dark) on the row, but the thumb on the track, which says on or off, stays above 3:1.
- **C3. Astra's SHOULD-CONSIDER items go to the Summary,** not into the work, but for what F1 and F2 cover of the third. The first: a result storage refused can, on a later try, replace the one another tab kept for the same deal; it still counts once.
- **C4. The switches' check has a file of its own,** `scripts/e2e/menuSwitches.mjs`, as U2 and A1 did. It is still in the lap `units`, and it looks at every switch of the menu, not only the new one. A file alone can also be run alone, in seconds: `$S/scripts/menu-switches.mjs`.
- **V1. The final E2E ran in two halves, one right after the other,** on one dev server: `game,card,requests`, then `chapter,panel,journal,deals`. All seven parts ran. Side by side was not safe: one half alone peaks at 94–99% of both CPUs, and the E2E times its loads.
- **V2. One setup check of the `panel` part failed in that run and passed when the part ran again** (550/550): "a cascade: the same color clears twice within a gem's flight". The check needs its two clears under 600 ms apart. They were 770 ms apart that time, and 357 to 372 ms in the other three reports (the last mission's, the baseline, the second run). The two checks of what the player sees in that cascade passed both times. This branch changes neither the board's code nor the check. It is a hitch in the test, so it doesn't hold the release. Both reports are kept.
- **V3. No check is lost:** all 1905 kinds of check in the last full run are in this one, and 114 are new.

## Log

- 2027-01-01 07:43 UTC · Baseline: typecheck, lint and 329 unit tests pass. E2E (`journal,game,chapter,panel,card`) 3461/3462: the one failure is the unfinished `units` lap, cause known. The switch misses three "million km²" notes.
- 2027-01-01 07:54 UTC · Architecture: keep the unfinished work with four unit fixes; the globe option is enough (0.69 px before, 0 after, on a scratch page); averages are sums per place and group, each round counted once by its deal. No code changed.
- 2027-01-01 08:02 UTC · Fable review: APPROVE_WITH_CHANGES, one MUST-FIX (a stored chapter round can't be told from a "Surprise me" round). For the Revision stage, after Astra and Gemini. No code changed.
- 2027-01-01 08:03 UTC · Astra review: APPROVE_WITH_CHANGES, four MUST-FIX, all on counting each round once (two tabs at the same moment, only 50 ids kept, a refused write lost on reload, a seeded chapter resumed without its seed). For the Revision stage, after Gemini. No code changed.
- 2027-01-01 08:12 UTC · Gemini review: APPROVE_WITH_CHANGES, two MUST-FIX (the averages go stale when a round ends while the journal is open; a stored text whose rows are all bad must count as empty). For the Revision stage, with Fable's one and Astra's four. No code changed.
- 2027-01-01 08:24 UTC · Revision: all seven MUST-FIX items accepted. Each finished round gets its own key on the device, its deal, and the averages are counted from those: a shared total lost rounds with two tabs, even under Web Locks; a key per round lost none of 600. Chapter rounds count under their animal group only (R1 to R7). Checked the design against the code. No code changed.
- 2027-01-01 08:30 UTC · Steps: three steps of work (units and the globe check; finished rounds and the journal; the globe's card, chapters and docs), then the final verification. The website's privacy page joins the work (P1). Checked that the files, lines and scripts the steps name are there. No code changed.
- 2027-01-01 09:13 UTC · S1: the unit switch's five rules, a status line that changes with the switch, and the E2E of both. 298 texts convert, only the three rates stay metric, and all 186 weights keep their side of the size limits. Globe icons: 0 px from their place while it turns; 0.702 px without the fix, where the check fails as it should. typecheck, lint, 329 unit tests pass; E2E `game,chapter,journal` 3356/3356, nothing not reached (`$S/step-e2e/`). New laps: units 24 s, a round in pounds 22 s, a chapter's round 12 s.
- 2027-01-01 09:48 UTC · S2: each finished round is kept once on the device, under its deal, and the journal has "Your averages" (all rounds, continents, animal groups), without what a running round keeps back. typecheck, lint, 329 unit tests pass. E2E, one part at a time: `game` 1734/1734, `journal` 752/752, nothing not reached, no console errors (`$S/step-e2e/game`, `$S/step-e2e/journal`). New laps: averages 99 s, storage that refuses and malformed texts 41 s.
- 2027-01-01 10:08 UTC · S3: the globe's card has its one line, a chapter's rounds are checked to count under Reptiles only and once, and the docs, glossary and privacy page say what is kept. typecheck, lint, 329 unit tests and `site:build` pass. E2E `chapter,journal` 1716/1716, nothing not reached, no console errors (`$S/step-e2e/`): chapter 288 s, journal 550 s. New laps: averages as shown 47 s, the globe's cards 15 s. For the release: `$S/scripts/live-check.mjs` (31 s; on today's live site BAD on icons, units and averages, as it should), `release-smoke.sh`, `handoff-item.md`.
- 2027-01-01 10:12 UTC · Code review (Astra), against `main`: APPROVE_WITH_CHANGES, three MUST-FIX, each checked in the code and accepted: a round under a made-up key counts, a damaged save counts as a loss, and a switch that is off is too faint. Steps F1 to F3 added. No code changed.
- 2027-01-01 10:24 UTC · F1: only a key of the form `<board seed>:<mystery id>` counts as a finished round, its time must be exactly as the app writes it, and a blank chapter name is refused. Before the fix, `parseRound` took "5", "2026-12-20", February 31 and a chapter named " "; now it drops them. The E2E's old blank-chapter case proved nothing (its record had a place too, a fault of its own), so it now stands alone. typecheck, lint, 329 unit tests pass; E2E `journal` 772/772, nothing not reached, no console errors, 556 s (`$S/step-e2e/`).
- 2027-01-01 10:52 UTC · F2: a saved round whose end doesn't match its state is dropped at the load, and a new round starts (`endFits` in `savedGame.ts`). Nine misfits in the E2E; each failed before the fix, most with a false loss counted. typecheck, lint, 329 unit tests pass; E2E `journal,chapter` 1725/1725, nothing not reached, no console errors, journal 578 s (`$S/step-e2e/`).
- 2027-01-01 11:07 UTC · F3: the menu's switches can be seen when off, in both themes: thumb on track 3.48:1 light and 4.29:1 dark (before 1.60 and 2.62), track on menu 3.16 and 3.22 (before 1.45 and 1.97). The new check reads the colors as drawn, on and off; it failed before the fix and passes after. Looked at the menu in both themes. typecheck, lint, 329 unit tests pass; E2E `journal` 782/782, nothing not reached, no console errors, 584 s (`$S/step-e2e/`).
- 2027-01-01 12:16 UTC · S4, final verification, on `36616496`: typecheck, lint, 329 unit tests, build and `site:build` pass; `live-check.mjs` on the build all OK; website 444/444. E2E, all seven parts in two halves: 2036/2036 and 2290/2291, nothing not reached, no console errors, no failed requests. The one failure is a hitch in the `panel` part's setup (V2); that part again: 550/550. Looked at the globe, the round, review and page in pounds, the averages (full, empty, kept back) and the globe's card. Artifact `$S/e2e-final/`.
- 2027-01-01 13:32 UTC · Release: PR #124 merged into `main` (`1b26a141`) and deployed; the smoke test on the live site passes. CI `check` passes; `e2e` failed twice on the parked #122 check only. Handoff item H56 added.

## Summary

All three parts are live since 2027-01-01 (PR #124, merge `1b26a141`), and the smoke test passes. No content build is needed. To look at on the phone: handoff item H56.

CI's `e2e` job was red at the merge: one check, the parked issue #122, failed in both runs ([run](https://github.com/kc0588615/phaser-june/actions/runs/53136988688)). Everything else in it passed.

**What changed**
- **Pounds and feet.** A switch in the game's menu, off at first. On, nothing metric shows or is read out in rounds, the panel, cards, the journal, notes, the log or a chapter's review. Three notes that count animals per square kilometer or hectare stay metric, whole (animals 74, 98 and 106). Off, every text is as before.
- **Globe icons.** They stay on their place while the globe turns: 0 px off, 0.702 px before.
- **Your averages.** In the field journal, under the family tree, closed at first: moves per find and rounds found, for all rounds, per continent and per animal group. A continent's card on the globe has one line of it.
- The menu's switches are easier to see when off.
- The website's privacy page says that finished rounds are kept on the device.

**What counts**
- Rounds start from zero. Older ones can't be counted, and the journal says so.
- A chapter's rounds count under their animal group only (R2).
- A find by name is a find, and its moves count (R3). A lost round counts as played, never in the moves.
- A game from a link with a seed counts once per deal (R4).
- Turtles stand under "Reptiles", as in the family tree (R5).

**Verification**
- Artifact: `/srv/critter-ai/agent-state/missions/cc-units-and-stats/e2e-final/` (`part-a`, `part-b`, `panel-again`, `site-report.json`, logs).
- 4326 of 4327 E2E checks passed. The one failure was a hitch in a test's setup, and passed when run again (V2).
- To repeat: `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_TIMEOUT_MIN=90 npm run e2e:fresh`, seed 7.
- The full E2E now takes 52 min here, 46 before. CI took 36 and 38 min for this one (31 to 34 before); it stops at 45. The next mission shouldn't add much without joining cases.

**Reviews**
- Architecture: Fable, Astra and Gemini each APPROVE_WITH_CHANGES; all seven MUST-FIX items done.
- Code: Astra, APPROVE_WITH_CHANGES; all three MUST-FIX items done (F1 to F3).

**Left for later** (Astra's SHOULD-CONSIDER)
- If the device refuses to save a round and another tab saved the same deal, a later try can replace that tab's result. It still counts once.
- Temperatures below zero and ranges with a hyphen would convert wrongly. No record has one today; check before adding one.
- More damaged-storage cases: F1 and F2 cover those Astra named.
