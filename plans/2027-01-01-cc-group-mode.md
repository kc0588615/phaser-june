---
mission: cc-group-mode
project: critter-connect
branch: agent/cc-group-mode
status: active
started: 2027-01-01 13:35 UTC
---

# Mission: cc-group-mode: pick an animal group, next to "Pick a continent"

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


Approved by the owner on 2027-01-01 ("i want you to design missions. and then run them"). Second of four in a chain; starts from `main` after cc-units-and-stats.

### Owner's words (2027-01-01)
"add animal categories selection in the main landing screen, next to the 'pick a continent' so that players select either game modes"
Earlier (2026-12-24): animal groups become the main mode, and continents stay as the alternate.

### Goal
From the landing screen a player can choose a continent or an animal group, and play either.

### Must do
1. **Two tabs over the list** on the globe screen: "Continents" and "Animal groups". Same rows, same look, on the phone and on desktop. Continents is the first tab at a first visit; after that the last one used. Real tabs for the keyboard and screen readers.
2. **Four groups:** Mammals, Birds, Amphibians, Turtles. Each row has its emoji, its number of animals and how many are found, as a continent's row has.
3. **A group's card**, like a continent's: who is in it, found or still to find, and Play.
4. **Turtles opens the turtle chapter** (its home, `/review/?chapter=turtles`), which nothing on the globe links to today. The badge earned shows on its row or card. No second turtle mode.
5. **Group rounds** for mammals, birds and amphibians: the same round screen and rules as a continent, dealt from the group's animals, with an address of their own beside `?place=` (and `?seed=`). A saved round resumes only for the group it was dealt for. Region questions use the whole world, as "Surprise me" does.
6. What a round gives away: the group is known, so the class is no secret there, but nothing else gets looser (`spoilers.ts` stays the only place that decides).
7. The averages of cc-units-and-stats show on a group's card as on a continent's.
8. What the globe shows on the groups tab: the simplest thing that isn't confusing. For example, a picked group's found animals only. Decide and record.

### Facts (counted on 2027-01-01 at 26043388; count again)
| Group | Animals | Different groups of five | Questions that can come up | Equally good decks, median |
|---|---|---|---|---|
| Mammals | 52 | 34 | 52 | 72 |
| Birds | 39 | 32 | 29 | 32 |
| Amphibians | 15 | 12 | 26 | 4 |
| Turtles | 11 (every reptile in the game is a turtle) | 5 | 26 | 16 |

Smaller groups with more than one group of five: frogs 12 animals (9), carnivores 11 (9), game birds 8 (6), even-toed hoofed animals 6 (2). Not in this mission; name what it would take in the Summary.

### Rules
- Run the balance bot for each group against the continents. If a group is clearly harder or easier, tune the draw, not the rules' numbers; if that isn't enough, record it for the owner.
- Amphibians have few decks, so questions repeat soonest. Say how often in the Summary.
- Continents, "Surprise me" and the turtle chapter play as before.
- Keep the live design. Few words. WCAG 2.2 AA, light and dark, from 320 px wide. No new library.
- No live database write and no content change. Requests never tell what a player found.
- The website's screenshots show the old landing screen: take new ones only if the site's own script does it in one step.

### Process
- Usual reviews: Fable, Astra and Gemini on the architecture; Astra on the code at the end.
- E2E: pick each group from the globe and play it; reload in the middle; both tabs by keyboard; the chapter from its row. Full suite once at the end, then one `playtest` round per new group.
- The `panel` part's 20 s hint check fails on GitHub (issue #122): parked, leave it alone.
- Artifact: `/srv/critter-ai/agent-state/missions/cc-group-mode/e2e-final/`.
- Release as usual. One handoff item: play one round of each group on the phone.

### Out of scope
New chapters, smaller groups, new content, the category dots, dragging, pictures, and the "corner match" idea, which the owner dropped.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

2027-01-01, `agent/cc-group-mode` `eb6556b7` = `origin/main` `1b26a141` + this plan. `$S` = `/srv/critter-ai/agent-state/missions/cc-group-mode`.

- Packages were installed at the mission's start; no tracked file changed. No migration: the repo has none, and this mission changes no data. `.env.local` points at live `phaser_june`: read only here.
- `npm run typecheck` 0; `npm run lint` 0; `npm test` 329 pass, 0 fail. Logs `$S/baseline-{typecheck,lint,test}.log`.
- **E2E: the full run wasn't repeated.** From `36616496`, the commit cc-units-and-stats verified today at 11:11 to 12:13 UTC, to this branch only two plan files differ. That run, all seven parts: 4326 of 4327, and the `panel` part with the one failure (a hitch in its setup) passed 550/550 when run again. Artifact `/srv/critter-ai/agent-state/missions/cc-units-and-stats/e2e-final/`.
- The part `deals` ran here, to prove this worktree: 37/37, nothing not reached, no console errors (`$S/baseline/e2e-deals/report.json`).
- Not run: `npm run build`, `npm run e2e:site` (both passed on `36616496`).
- **Live before the change:** `version.txt` = `1b26a141` = `origin/main`, so the release ships only this mission.
- Disk 5.1 GB free (89% used).

**The groups, counted again.** Same as the brief: 117 animals. "Can ask" is the brief's count; a question some five can ask but that is in none of its best decks never comes up.

| Group | Animals | Different fives | Questions: can ask / come up | Best decks a five, median (range) |
|---|---|---|---|---|
| Mammals | 52 | 34 | 52 / 51 | 72 (10 to 1168) |
| Birds | 39 | 32 | 29 / 29 | 32 (3 to 106) |
| Amphibians | 15 | 12 | 26 / 25 | 4 (3 to 28) |
| Turtles | 11 | 5 | 26 / 25 | 16 (4 to 80) |

**Balance on today's rules and draw**, 400 rounds each, seed 44. `$S/scripts/group-bot.cjs` is the repo's bot with classes added to `--places` and nothing else (`make-group-bot.mjs` builds it; on Africa, 40 rounds, both print the same bytes). Output `$S/baseline/balance-*.txt`, `deals-*.txt`.

| Pool | careful: found, 3 stars, moves left | reader: found, moves left | autoguess: found |
|---|---|---|---|
| Mammals | 99%, 85%, 19.2 | 98%, 15.2 | 33% |
| Birds | 97%, 74%, 17.4 | 91%, 12.5 | 29% |
| Amphibians | 99%, 87%, 20.1 | 97%, 16.6 | 34% |
| Five continents, lowest to highest | 99 to 100%, 81 to 84%, 18.6 to 19.4 | 95 to 97%, 13.8 to 15.6 | 30 to 36% |
| "Surprise me" | 98%, 80%, 18.5 | 94%, 14.4 | 32% |

- Mammals play like a continent. Amphibians are slightly easier. Birds are harder than every continent: a careless player (`reader`) finds 91% (±3) and runs out of moves in 20% of rounds, against 7 to 10% on continents.
- Birds have fewer witness notes: 1.8 a round, against 2.6 to 3.1 on continents.

**How soon things repeat**, by the game's own `dealRound`, 300 sessions of 30 rounds (`node $S/scripts/repeats.mjs <names>` from the repo root, under a minute; `$S/baseline/repeats-{a,b}.txt`):

| Pool | Same five again, median round | Same five and same questions again, median round (sessions with one in 30) | Questions shared with the round before, of 4 | Region questions a round | Most asked |
|---|---|---|---|---|---|
| Mammals | 7 | 20 (38%) | 0.49 | 0.92 | shrubland, 24% of rounds |
| Birds | 7 | 18 (81%) | 0.86 | 1.02 | savanna, 47% |
| Amphibians | 5 | 10 (100%) | 1.23 | **2.35** | fresh water, **68%** |
| Continents, lowest to highest | 5 to 6 | 15 to 21 (52 to 95%) | 0.52 to 0.93 | 0 to 0.87 | 25 to 46% |
| "Surprise me" | 11 | 21 (45%) | 0.49 | 1.16 | savanna, 27% |

- Every animal of each group is the mystery in some round.
- **Amphibian rounds ask mostly "where":** more than half of the questions are regions. In 7 of their 12 fives, the first best deck has three or four of them (`deals-amphibia.txt`, section 3). On a continent, regions outside it are left out; with the whole world they aren't.

Pointers for the design (facts, no conclusions):

- **The address:** `continentOf` (`regions.ts:319`) gives null for a key it doesn't know, so `/explore/?place=group:birds` plays "Surprise me" today and says nothing. `ExploreScreen.tsx` shows a notice for an unknown `?chapter=`.
- **A saved round:** `SavedGame.requested` is a continent or null (`savedGame.ts`), and the load compares it and `round.place` (`useAnimalSession.ts`). A group round has `place` null too, so as things stand it would pass for "Surprise me", and the other way round.
- **Dealing:** `dealerFor(book, ids, place, rules)` takes any list of animals, so a group needs no change to `dealer.ts`. `poolFor` and `Deal.place` know continents only. Each animal has a tag `class:mammalia`, `class:aves`, `class:amphibia` or `class:reptilia`.
- **What a round says of its place:** `placeName` (`AnimalGame.tsx:489`) is the page's title, the `h1` and the menu's title; the replay address is at `:598`.
- **Averages:** a finished round keeps `place`, `chapter` and `group` (the mystery's class) (`averages.ts`). A group round would be stored exactly like a "Surprise me" round with that mystery. The card's line filters by `place` (`GlobeScreen.tsx`), while the journal's "per animal group" counts every round by its mystery's class, a continent's and a chapter's too. `parseRound` ignores keys it doesn't know, and drops a round with a bad one.
- **Kept back:** `keptBack` (`spoilers.ts`) keeps `class` back only when covering or birth is asked. In a group all five have the same class.
- **The globe's screen:** `/api/places` already gives every animal's class, so a group needs no new request. `Globe.tsx` takes `places`, `selected` and `found`; picking one flies to its `bbox` and asks for an outline by key, and a group has neither. `PlaceCard` says "Continent", "live here" and "Animals that live here". `PLACE_EMOJI` is by place key, with no entry that isn't a continent's.
- **Chapter and badge:** `reviewPath('turtles')` (`explorePath.ts`), `readBestBadge` (`savedBadges.ts`), whose words are `badge:<level>` in `turtles.copy.json`. No file of the globe imports `chapters.ts` (23 KB) or that copy (8 KB) yet.
- **Tabs:** nothing in `src/` has `role="tab"` yet. Choices kept on the device have small stores to copy: `useUnits.ts`, `autoRuleOut.ts`.
- **Asia's row says 27 animals, its rounds deal 25:** the map counts the Cheetah and the African Spurred Tortoise there, the game's records don't. Already so on `main`.
- **The E2E reads the globe's list** as `ul button`, its heading as the first `h2` with "Pick a continent" (`scripts/e2e.mjs:584-597`), and deals by continent or null (`scripts/e2e/savedRounds.mjs`). It imports `PLACE_EMOJI` and mirrors the spin's times.
- **The website** says "Pick a continent" (`src/site/pages/Home.tsx:48, 94`) and shows the globe's list in `globe.webp` and `globe-found.webp`. `npm run site:shots` takes every shot in one command; each then needs a look.
- CI on `main` `1b26a141` was still running at 13:47 UTC.

## Architecture

`$S` = `/srv/critter-ai/agent-state/missions/cc-group-mode`. I checked the Baseline's pointers in the code; they hold. My experiments are in `$S/experiments/`. They changed nothing in the repo.

### In short

- One new idea, `Origin`: a continent, an animal group, or everywhere (null). It goes from the address to the finished round.
- The address is `/explore/?group=birds`. An unknown group gets a notice, never another game.
- A group's rounds are marked when they end, so its card counts only those. No number shown today changes its meaning.
- Amphibians: pick the five animals so that regions aren't needed to tell them apart. Region questions fall from 2.4 to 0.9 a round, at the same difficulty.
- Birds: the draw can't fix them. They have too few witness notes, which is content. Record it for the owner.
- Two real tabs over the list. On the groups tab the globe has no dots, doesn't fly and asks for nothing. It shows the picked group's finds.
- Turtles has a card like the others. Its Play opens the chapter's home, and the card shows the badge.

### Findings

Ranked by what goes wrong if they stay.

1. **Nothing holds "what was dealt from" except a continent or null.** It breaks fail fast, and it causes three bugs at once when groups arrive:
   - `regions.ts:319`: an address the game doesn't know becomes null, so it plays "Surprise me" and says nothing.
   - `savedGame.ts:20`, `useAnimalSession.ts:136`: a bird round has `requested` null and `place` null. It would resume as "Surprise me", and the other way round.
   - `averages.ts:9`, `AnimalGame.tsx:309`: a finished bird round would be stored exactly like a "Surprise me" round.
   - Fix: `Origin`, below.
2. **Amphibian rounds ask "where" because the five are picked that way** (`animalBoard.ts:233`). A look-alike joins the five when any question tells it apart, and with the whole world some region nearly always does. Then no set of four questions does without two to four regions. The draw of the questions can't help: all of a five's best decks have the same number of regions. Fix: under "The draw".
3. **The kept-back rules can't know that the class is known** (`spoilers.ts:26`). They see only the round. In a mammal round that asks covering, the class row would be hidden although the player picked Mammals. Fix: give `keptBack` the origin.
4. **The globe's list and card are written for continents** (`PlaceList.tsx`, `PlaceCard.tsx`, `GlobeScreen.tsx:75-97`): "Pick a continent", "live here", the filter by `continent:`. A second pair for groups would break DRY. Fix: both take one `Choice`.
5. **Rows say they are toggle buttons that are never on** (`PlaceList.tsx:31`). The list is only drawn while nothing is picked, so `aria-pressed` is always false and `selectedKey` does nothing. Fix: remove both.
6. **Picking a row loses the keyboard's place** (`GlobeScreen.tsx:74-97`): the focused row goes away and focus falls back to the page (WCAG 2.4.3). Every group passes through here. Fix: focus goes to the card's title, and Back returns it to the row.
7. **Reading a badge needs the whole chapter** (`savedBadges.ts:14`). With the chapter's words it would add 24 KB gzipped to the landing page, mostly `signs.ts`, which `chapterCopy.ts:5` pulls in. Fix: read it by the chapter's key.

Fine as they are, no change: the draw of the questions (`deckWeight`, `drawQuestions`), the session's rules, the board, `globeSpin.ts`, the picture panel (it already handles the whole world), the chapter's screens, and the requests. `/api/places` has every animal of each group: 52, 39, 15 and 11, the same as the game's records.

### Target design

#### 1. Origin: what a round is dealt from

New `src/clueGame/origin.ts`, pure:

```ts
export type RoundGroup = 'mammals' | 'birds' | 'amphibians';
/** What a trail's animals come from; null: everywhere. No key is in both kinds. */
export type Origin = ContinentKey | RoundGroup | null;
/** The globe's second tab. `chapter`: its animals are played as that chapter, not as rounds. */
export interface GlobeGroup { key: RoundGroup | 'turtles'; name: string; emoji: string; rank: 'class' | 'order'; latin: string; chapter: string | null }
export const GROUPS: readonly GlobeGroup[];
```

- `GROUPS`: Mammals 🐘 `mammalia`, Birds 🦜 `aves`, Amphibians 🐸 `amphibia`, Turtles 🐢 order `testudines`, chapter `turtles`. Turtles go by order, so a lizard added one day isn't counted as one.
- Small helpers: `isContinent` (moved from `averages.ts`), `isRoundGroup`, `isInGroup`, `originName`, and `continentIn` (the continent, else null).
- **The rules don't change.** `AnimalRound.place` stays a continent or null and only limits region questions. A group's is null. So there is no new rules version, and games saved before the release still load.

How it flows:

| Where | What happens |
|---|---|
| Address | `ExploreScreen` reads it once. `?chapter=` wins over `?group=`, which wins over `?place=`. It hands `origin` to `AnimalGame`, which hands it to `useAnimalSession`; the hook no longer reads `?place=`. |
| Unknown, empty or wrongly written group | The notice that an unknown chapter gets (`ChapterNotice`), with "There's no animal group by that name." and the way to the globe. `?group=turtles` too: there is no second turtle mode. An unknown `?place=` still plays "Surprise me", as today. |
| Animals | `poolFor(animals, origin)` takes groups too. Continents and null give what they gave. |
| Deal | `dealerFrom(book, origin, rules)` in `dealer.ts`, used by the game, the bot and the E2E, so the three can't differ. A continent with under 12 animals still falls back to everywhere. A group never does: with no five to deal, the existing error shows. |
| Save and resume | `SavedGame.requested` becomes `Origin`. Old saves hold `'africa'` or null, which are valid as they are. The existing comparison then keeps birds, "Surprise me" and continents apart. |
| Title, `h1`, menu | `originName(origin)`: "Birds". |
| Replay link | `explorePath({ chapter, origin, seed })` writes `?group=birds&seed=7` or `?place=continent:africa&seed=7`. |
| Finished round | One new optional field, `pickedGroup: 'birds'`, written only for a group's round. |

#### 2. Averages

- `parseRound`: a round without `pickedGroup` is as valid as before. One with an unknown group, a class that isn't that group's, or a place or chapter beside it is dropped, as other bad rounds are.
- **A group's card counts the rounds with its `pickedGroup`.** A bird found in "Surprise me" or in Africa isn't in it. This is the same rule as a continent's card: the rounds played from here.
- **Turtles' card counts the chapter's rounds** (`chapter: 'turtles'`).
- The journal doesn't change. Group rounds are in "All rounds" and, by their mystery, in "Animal groups". They are in no continent.
- So the journal's "Birds" can be higher than the Birds card's. That is right, and `CONTEXT.md` will say so.
- If the release is taken back, the older build reads a group's round as a "Surprise me" round. Nothing is lost.

#### 3. The draw

**Amphibians: tune it.** When a group's usual five needs more than one region question, pick its look-alikes again, counting only the other questions as telling them apart. If that gives no five, keep the usual one.

- Code: one optional last parameter on `pickSuspectSet` (`withoutRegions`) and on `dealerFor` (`sparesRegions`). `dealerFrom` sets it for groups only. Regions can still be asked; the five just don't depend on them.
- Continents and "Surprise me" never set it, so they deal the same bytes. The turtle chapter isn't dealt at all.
- It is one rule for all groups. It also changes 1 of the birds' 39 fives and 3 of the mammals' 52. It always found another five.
- It costs at most 60 ms more at the mammals' deal (Node, this server).

| Amphibians | Today's draw | Tuned |
|---|---|---|
| Region questions a round | 2.4 | **0.9**, never more than 1 |
| Size, trees and activity questions a round | 0.27 | 1.48 |
| Asks fresh water | 68% of rounds | 59% |
| Different fives; best decks a five, median | 12; 4 | 12; 10 |
| Same five and questions again, median round | 10 | 12 |
| Careful: found, 3 stars, moves left | 99%, 87%, 20.1 | 99%, 88%, 20.1 |
| Reader: found, moves left | 97%, 16.6 | 99%, 17.1 |

Mammals, tuned: careful 99%, 85%, 19.3; reader 99%, 15.4. As before.

Amphibians stay slightly easier than a continent, and their questions still come back soonest. Both go in the Summary.

**Birds: leave the draw, tell the owner.** What makes them harder is witness notes, and the draw can't make more:

- A bird has 2.2 possible notes as the mystery, against 6.5 to 8.4 on continents and 12.6 for mammals. 13% have none, against 0 to 6%.
- With no note, the careless player runs out of moves in 42% of rounds. With four or more, in almost none.
- Drawing decks with stronger questions changed nothing (careful 97%, reader 90%).
- Picking look-alikes that share signs gives 2.6 notes at best. Not worth a second way of picking.
- The gap is small for a player who aims: 97% found, against 98% in "Surprise me". The cure is more signs on birds, which is content, so it's out of scope.

#### 4. What a round gives away

- `keptBack(round, origin)`. When a group was picked, `class` is never kept back. Everything else is as today: order, family, covering, birth, region, realm, countries.
- This is safe because all five animals are of that class, so it tells none from another.
- Every reader (field guide, journal, counts, averages) already asks `spoilers.ts`, so none of them changes.
- A chapter and "Surprise me" pass null and keep back what they do today.

#### 5. The landing screen

**Data.** New `src/components/globe/choices.ts`, pure, builds the rows of a tab. `PlaceList` and `PlaceCard` draw them and keep their file names:

```ts
/** A row of the list, and its card once picked. */
interface Choice {
  key: string; kind: 'Continent' | 'Animal group'; name: string; emoji: string;
  animals: PlaceAnimal[]; rounds: FinishedRound[]; isOpen: boolean; path: string;
  place: Place | null;    // what the globe flies to and outlines
  chapter: string | null; // whose badge the card shows
}
```

- Same row, same sort (most animals first): Mammals, Birds, Amphibians, Turtles. One emoji each.
- A group opens at 12 animals, as a continent does. Turtles has 11 and is open because it has a chapter.

**Tabs.** New `GlobeTabs.tsx`.

- `role="tablist"`, named "Pick a continent or an animal group". Two `role="tab"` buttons with `aria-selected`, and one `role="tabpanel"` around the list, named by the active tab.
- One Tab stop. Left and Right move and wrap, Home and End go to the ends, and the list changes at once (it is in memory).
- The tabs replace the heading "Pick a continent": they say the same, and a small phone has no room for both.
- Look: the journal's two-view switch, which is the theme's Tabs look (`JournalOverview.tsx:47`). Its classes move to one small shared file, `src/components/clueGame/tabLook.ts`.
- **While a card is open the tabs are away with the list, as the heading is today.** So no tab can change under a picked row, and Back returns to the same tab.
- Remembered under `critter-connect:globe-tab:v1` by a small store on `deviceStorage.ts`. Anything but `groups` means Continents, a first visit too. If storage refuses, it lasts for the visit.
- Hydration: the server and the first paint say Continents, and an effect reads the device. The list only shows once `/api/places` has answered, so nobody sees it jump.

**The card.** The same card with other words:

| | Continent (unchanged) | Group |
|---|---|---|
| Under the name | Continent | Animal group |
| First line | **36 animals** live here. | **39 animals** in this group. |
| List's label | Animals that live here | Animals in this group |
| Back | Back to all places | Back to all groups |
| Play | the continent's rounds | the group's rounds; Turtles: `/review/?chapter=turtles` |

- **Turtles opens its card first, not the chapter straight away.** Four rows that look the same should do the same. The card is also where its animals, its averages and its badge show.
- The badge: an award icon and "Gold badge" under the name. Nothing when there is none.
- `readBestBadge` takes only the chapter's key. The order bronze, silver, gold becomes a constant in `chapterMatch.ts`. The globe then loads no chapter data: the badge costs under 1 KB, not 24.
- **A chapter the records no longer prove:** the globe doesn't check. That needs the whole pool and the proof rules. Play opens the chapter's home, which says it is being updated and links back, as today.
- Focus: on opening, to the card's title (as `StepHeading.tsx` does). On Back, to the row it came from. Never on page load.

#### 6. The globe on the groups tab

| | Continents (unchanged) | Groups, none picked | Groups, one picked |
|---|---|---|---|
| Dots | one a continent | none: they aren't choices here | none |
| Finds shown | all | all | only that group's |
| Camera | flies to the place | stays | stays |
| Spin | held while picked | as usual | **goes on**, so its finds all come round |
| Outline request | yes | none | none |

- `Globe.tsx` keeps its props. It gets an empty `places`, `selected` null and the filtered `found`. Only its label changes when there are no dots: "Globe. It shows where the animals you found live."
- Its effects run when an object changes. So the empty list is one constant, `selected` is the API's own `Place` object, and `found` is memoised. Otherwise a render would fly or redraw.
- A tab or a group sends nothing to our server or any other, so no request tells what was found. The ranges are still asked for once, for every animal.

#### 7. Layout and accessibility

- The 390 and 320 px layouts keep their grid. The tabs are 48 px high, in the place of a 28 px heading. At 320×568 the four groups fit almost without scrolling; the list scrolls as before.
- At 320 px each tab has about 145 px; "Animal groups" needs about 95. "Amphibians 🐸 15 found 15 animals" fits one row.
- Only tokens already in use: `neutral-3` bar, `neutral-1` for the active tab with a `control-edge` ring and heavier text, so it isn't told by shade alone. Focus ring as everywhere. Targets are 40 px or more.
- No new library, no new color, no motion.

#### 8. Tests, website, docs

**E2E that must change**

- `e2e.mjs:593` looks for the heading "Pick a continent": it looks at the tabs instead. `ul button` still finds only the rows, and a new profile still starts on Continents.
- `averagesShown.mjs` finds rows by `aria-pressed`: use `main li button`.
- `savedRounds.mjs` deals by `origin`, through `dealerFrom`, and opens `?group=`.
- `keptKinds.mjs` gets "a group was picked". It stays written by hand, so a change in `spoilers.ts` fails it.
- `chapters.test.ts:501` calls `bestBadge`, whose chapter parameter goes.

**A new part, `groups`** (`scripts/e2e/groups.mjs`; aim for under 4 minutes, because CI stops at 45 and a good run takes 30):

- Tabs: roles, arrows, Home and End, one Tab stop, kept after a reload, storage refused, junk stored.
- Each of the three groups, from the globe by keyboard: row, card, Play, board. Address, title and all five animals of the group.
- A reload in the middle of a round keeps it. Then "Surprise me" and another group start afresh, and the other way round. A save and a finished round in the old shape still load.
- A round ends: `pickedGroup` is kept, the group's card counts it, and a "Surprise me" bird isn't counted.
- Turtles: its card, without and with each badge, then the chapter's home.
- Notices for `?group=dragons`, `?group=` and `?group=turtles`.
- A mammal round that asks covering shows the class and still hides the order.
- The globe: no dots, no outline request, still turning with a group picked, and only that group's icons.
- 320, 390 and 1280 px, both themes, axe, screenshots.

**Added to existing parts**

- `deals`: 500 games a group. Every set is good, all five are of the group, at most one region question. In the page, one group round is the one the dealer gives.
- `requests`: the groups tab and a picked group ask for nothing, with none, one and all found.
- `averages`: malformed `pickedGroup` rounds.

**Proof that the rest deals as before:** run the bot's `--deals` for the world and the five continents, and `dealRound` for 500 seeds each, on `1b26a141` and on the branch. Compare everything but the timing line.

**The bot:** `balance-044.ts --places` takes an `Origin` (`world`, `africa`, `birds`), so `group-bot.cjs` isn't needed again.

**Website**

- Words: step 1 in `Home.tsx:48` becomes "Pick a continent or an animal group", with "You get five look-alike animals from it." The last heading stays; it is still true.
- **No new screenshots.** It isn't one step. The script retakes all nine, and its seeded round now deals other animals (39, 41, 50, 64, 66, not 23, 29, 50, 56, 61), so every alt text and photo credit would need rewriting by hand. Say so in the Summary.

**Docs:** `CONTEXT.md` (new term **Animal group**; Place, Trail, Counted round, Moves per find), `docs/CLUE_MATCH.md` (globe, address, averages, draw, kept back, tests), `AGENTS.md` (the app's addresses, globe, rules, E2E parts), `README.md` line 3.

### Rejected alternatives

- `?place=group:birds`: a place is a continent everywhere else, and an unknown place must go on playing "Surprise me". A group needs the notice.
- A group in `AnimalRound.place`: the rules would have to learn what it means for regions, and old saves would need a new version.
- A separate `group` field in the save: two fields to keep in step where one does it.
- Telling group rounds from "Surprise me" by the mystery's class: impossible, since both have one.
- Counting every bird round on the Birds card: it would say something else than a continent's card does.
- Weighting the amphibians' decks: all of a five's best decks have the same number of regions.
- Leaving out the amphibian fives with many regions: 3 of 12 would be left.
- The new pick for everybody: continents and "Surprise me" must deal as before.
- Tabs that stay above an open card: switching would need a rule for the picked row, and a small phone loses 48 px.
- The Turtles row as a straight link: one row of four would behave differently, and its animals and averages would have no place.
- Loading the chapter's words for the badge: 24 KB, or a part loaded later that can fail.
- Flying to where a group lives, or dots for its animals: a group has no one place, and dots would show where unfound animals live.
- Base UI or another tabs library: not installed, and two buttons don't need it.

### Files

- New: `src/clueGame/origin.ts`, `src/components/globe/{GlobeTabs.tsx,globeTab.ts,choices.ts}`, `src/components/clueGame/tabLook.ts`, `scripts/e2e/groups.mjs`.
- Game: `ExploreScreen.tsx`, `AnimalGame.tsx`, `useAnimalSession.ts`, `savedGame.ts`, `explorePath.ts`, `questionMatch.ts` (`poolFor`), `dealer.ts`, `animalBoard.ts` (one parameter), `averages.ts`, `spoilers.ts`, `chapterMatch.ts`, `savedBadges.ts`.
- Globe: `GlobeScreen.tsx`, `PlaceList.tsx`, `PlaceCard.tsx`, `Globe.tsx` (the label), `JournalOverview.tsx` (shared look only).
- Scripts, tests, site, docs: as under 8.

### Risks

- **A deal changes for a continent by accident.** The comparison with `1b26a141` covers it.
- **A hidden identity change makes the globe fly again or redraw.** The spin and outline checks cover it.
- **Moving focus to the card changes what a pointer user sees.** The title shows no ring, and nothing scrolls.
- **CI time.** If `groups` takes over 4 minutes, drop its 1280 px pass first.
- **Smaller groups later.** One more row in `GROUPS` by order, and `spoilers.ts` must then keep back neither class nor order. Nothing else. For the Summary.

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **The design doesn't say which origin the title and the replay link use after the small-continent fallback.** Today the hook returns the continent it really dealt from: null when the asked one has under 12 animals (`useAnimalSession.ts:115-117`, `:313`). The title and the replay link use that one (`AnimalGame.tsx:489`, `:598`). The design's table names them by `originName(origin)` and `explorePath({ origin })`, where `origin` is what `ExploreScreen` read from the address. Europe is a valid key (`regions.ts:11`) with 0 animals today. Failure: `/explore/?place=continent:europe` shows "Europe" as title, `h1` and menu title over a game dealt from everywhere, and its replay link says `?place=continent:europe`. Today it has no title and replays as "Surprise me". That breaks "continents and Surprise me play as before", and no E2E plays a small continent (`rg -i europe scripts/e2e*` finds only the averages' rows). Fix: `dealerFrom` (or the hook) gives back the origin it dealt from. Title, `h1`, menu, replay link and `keptBack` use that one. `SavedGame.requested` keeps the asked one, as today (`:136`, `:193`). Add one E2E check of the Europe address.
2. **"E2E that must change" leaves out the `chapter` part.** `scripts/e2e/chapter.mjs:804`, `:809` and `:968` find the globe's rows by `main li button[aria-pressed]`, as `averagesShown.mjs:106` does. Finding 5 removes `aria-pressed`. Failure: the `chapter` part waits 30 s for "the continents" and for "the globe" after `history.back()`, then fails, and it shows only in the final full run. Add the three lines to the list (`main li button`).

MISSED:
1. **The tuned pick's test isn't pinned, and the obvious way to write it differs from what was measured.** Both experiments test `questionGroups(...).flat()` without the region questions (`experiments/tuned-repeats.mjs:43`, `make-tune-bot.mjs:29-33`). `pickSuspectSet` tests `fullTable` (`animalBoard.ts:233`), which keeps only the first question of each split (`:124-126`). Region sorts before birth, young and lifespan (`questionMatch.ts:18-24`, `animalBoard.ts:76`). So a split that both a region and "lays eggs" make is stood for by the region, and dropping regions from `fullTable` drops that split. Failure: other fives than the measured ones, more often none, then the usual five with two to four regions, and the "at most one region" check fails. State the test as the experiment has it.
2. **A group's row and card count animals from `/api/places`, its rounds deal from the pool.** `/api/places` returns only animals that are on some continent (`src/lib/places.ts:20-23`). The two already differ for Asia (27 against 25, Baseline). Today the groups match (52, 39, 15, 11; I counted the pool's again). An animal on no continent would be dealt in Birds and missing from the Birds card. The `groups` part should compare each row's number with the pool's, so it fails loudly.
3. **One `isInGroup` has to read two shapes.** The globe has `PlaceAnimal.className` and `taxonOrder` in the database's spelling (`places.ts:39-46` upper-cases to compare). The game has tags in lower case (`class:aves`) and `familyTree.class.latin` that `AnimalGame.tsx:307` lower-cases. `GROUPS.latin` is lower case. Failure if compared as written: every group has 0 animals on the globe and shows "coming soon". Say which shape the helper takes, or name one for each.

SHOULD-CONSIDER:
1. The globe on the groups tab: "the spin goes on, so its finds all come round" doesn't hold after a continent was picked. The camera stays zoomed in after Back (`Globe.tsx:210`, up to zoom 5) and the spin slows with zoom (`globeSpin.ts:25`: a quarter speed at zoom 3, none above 5), at a fixed latitude. Zoom back out to `fitZoom` when the groups tab opens, or drop the claim.
2. Birds: the plan says picking by shared signs gives "2.6 notes at best", but not that rounds with no note fall from 13% to 3% (my rerun of `notes.mjs`, "signs x3, no ranks"), and no bot run tried it. From a per-round dump of the reader (no note: 42% out of moves; one to three: 20 to 22%; four or more: 0 to 7%) that is worth about one point of found. The conclusion stands; put these numbers in the Summary so the owner can judge.
3. Record the amphibian tuning under Decisions with its reason. The brief's trigger for tuning is difficulty, and amphibians weren't clearly easier. The reason here is 2.35 region questions of 4. Use one name for the flag (`withoutRegions` and `sparesRegions` are two).
4. Figures. My reruns match the tables: 0.89 regions a round, never more than 1, fresh water 59%, 12 fives with a median of 10 decks, 12 of 15 fives redrawn, 57 ms more for mammals, birds 2.16 notes and 13% none, continents 6.45 to 8.38. One differs: "size, trees and activity 0.27 to 1.48" is 0.32 to 1.44 by `dealRound`. "24 KB gzipped" comes from no build; measure it when the build runs.
5. The new E2E checks shouldn't hold 52, 39, 15, 11 or the tuned counts as numbers. CI plays on `phaser_june_dev`, and the owner's content build lands after the deploy. Derive them from the pool.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Finished rounds can collide across modes.** Seed `132` produces different Mammals and “Surprise me” questions with the same storage key `184956137:44`. The second result is silently discarded. Include the group in the deal identity while preserving existing keys and replay deduplication.
2. **Resume validation ignores group membership.** `roundStillFits` treats a null place as unrestricted. Validate every saved suspect against the current group before restoring. Otherwise a stale or malformed save can bypass group restrictions and expose protected clues.
3. **Requested and effective origins must be distinct.** Europe currently falls back to worldwide play. Use the effective origin for titles, replay links, spoilers and statistics. Preserve the requested origin for save matching.

SHOULD-CONSIDER:
1. Verify that globe group membership matches the playable pool by animal ID.
2. Define the one-region limit as a tuning target or a guaranteed invariant. The proposed fallback permits exceptions.
3. Restore the globe’s world view when entering Groups after selecting a continent.
4. Clarify that the Turtles card counts global finds. The chapter cannot produce every turtle as a mystery.
5. Remote freshness was unverified because the read-only checkout blocked fetching. Reviewed `agent/cc-group-mode` at `f69ee754`.

**Checked by the mission session, for the Revision:**

- **MUST-FIX 1 is real, and rare.** `useFinishedRounds.ts` keeps a round under `<board seed>:<mystery>`, and the board's seed comes from the seed, the round number and the five animals, not from what was picked. Seed 132 gives `184956137:44` in Mammals and in "Surprise me", with other questions. In the first rounds of seeds 1 to 2000, the keys are the same for 39 mammal, 18 bird and 22 amphibian rounds, and for none of Africa's or Asia's (`node $S/scripts/collide.mjs`, 17 s; `$S/astra-collide.txt`). It takes the same seed in both modes, so a changed link. `DEAL` in that file skips every key that isn't two numbers, so it must learn a group's key. Measured on today's draw; the tuned one changes the fives, not the cause.
- **MUST-FIX 2 is real.** `roundStillFits` (`animalBoard.ts:285`) checks where the animals live only when `place` isn't null, and a group's is null. `requested` keeps the modes apart, but nothing checks that the five are of the group.
- **MUST-FIX 3 is Fable's MUST-FIX 1.** One fix for both. The stored round already has the place it was dealt from (`done.place`).
- SHOULD-CONSIDER 1 and 3 are Fable's MISSED 2 and SHOULD-CONSIDER 1.
- On 5: the remote's freshness is the release's concern; the release rebases on `origin/main`.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Keeping `order` back without `class` breaks `JournalOverview`'s Family Tree counts.** The plan states no reader of `spoilers.ts` needs to change (`plans/2027-01-01-cc-group-mode.md:278`). Today `class` and `order` are always kept back together (`src/clueGame/spoilers.ts:12-13`). In a Mammals round asking `covering` or `birth`, `order` stays in `kept.kinds` while `class` is removed: `JournalOverview` still moves all 5 board mammals to "On this board" and renders them as `?` inside Mammals (`src/components/clueGame/JournalOverview.tsx:18`, `src/components/clueGame/JournalOverview.tsx:41-43`), but `countsByTag` still counts them under `class:mammalia` (`src/clueGame/progress.ts:27`) and `familyTree` displays that count on the Mammals header (`src/clueGame/progress.ts:62`). A player whose only found mammal is on the board sees `1 of 52` / `0 of 16 orders` expanding to 52 `?` marks and "16 orders to discover"; a player with all 52 sees `52 of 52` (full bar) containing `?` marks and hidden orders, violating `docs/CLUE_MATCH.md:40` ("the board's animals stand above the groups in a row, 'On this board', and count nowhere"). Fix: keep `countsByTag` as-is for `AnimalPage`'s `Class` row, and derive each class's displayed `count.found` in `familyTree` (`src/clueGame/progress.ts:62`) from its orders' counts so the header, bar, orders, and `?` marks agree.

SHOULD-CONSIDER:
1. **Keep rollback compatibility when fixing Astra's finished-round key collision.** Changing the `localStorage` key format for group rounds breaks rollback on the old `DEAL = /^\d+:\d+$/` check (`src/components/clueGame/useFinishedRounds.ts:8`), contradicting Section 2 (`plans/2027-01-01-cc-group-mode.md:241`). Hashing `origin` into `boardSeedOf` for group rounds only (`src/clueGame/dealer.ts:28`) prevents collisions with "Surprise me", preserves bit-identical continent/world/chapter deals, and keeps `<digits>:<digits>` keys so rollback still reads them.
2. **Verify the redrawn group set actually reduces regions before replacing `usual`.** In `pickSuspectSet` (`src/clueGame/animalBoard.ts:233-235`), separating 5 animals with all non-region clues does not guarantee a 4-clue deck with at most one region, and `rankedDecks(...).next().done` accepts any 4-clue deck regardless of region count. Only swap in the redrawn set in `dealerFor` if its best deck needs fewer region questions than `usual`.
3. **Avoid a module cycle between `origin.ts` and `questionMatch.ts`.** Since `poolFor` (`src/clueGame/questionMatch.ts:182`) will import `origin.ts`, keep `origin.ts` depending only on `src/clueGame/regions.ts` rather than importing `Animal` or `CLASS_NAMES` back from `questionMatch.ts`.
4. **Prefer `readUnsaved` over `readDevice` in `globeTab.ts`, and note two minor interface edges.** Unlike write-once finished rounds (`src/components/clueGame/useFinishedRounds.ts:11`), a mutable tab preference needs `readUnsaved(key) ?? readDevice(key)` (`src/lib/deviceStorage.ts:7-18`) so a stale stored tab cannot override an in-visit switch if storage becomes unavailable. Also guard `src/lib/explorePath.ts:8` against emitting `/explore/?` when no params are set, and add `src/components/chapter/ChapterHome.tsx:28` (a caller of `readBestBadge`) to the plan's file list.

**Checked by the mission session, for the Revision** (Gemini's file links are written here as paths):

- **MUST-FIX 1 is real.** In 108 of 500 mammal rounds a question keeps order back. With every animal found, the journal's Mammals header would say 52 of 52 over orders that add up to 47; with one find, on the board, 1 of 52 over 0 of 19 orders. Today both agree (47 and 47, 0 and 0). It gives no answer away: the class is known. `node $S/scripts/keptcount.mjs`, 2 s; `$S/gemini-keptcount.txt`. Gemini's "16 orders" is 19. Its fix leaves the header and the `Class` row of an animal's page apart by the board's finds during such a round; the architect decides whether that matters. It also corrects section 4's "none of them changes".
- **SHOULD-CONSIDER 1 is the better fix for Astra's MUST-FIX 1.** A group's name in `boardSeedOf` makes the keys differ and keeps them two numbers, so `DEAL` and an older build still read them. The seed also draws the questions (`dealer.ts:70`), so a group's single deals change, not their odds. The bot and the E2E call `boardSeedOf` too (`balance-044.ts:376`): they must give it the same group. A chapter, a continent and "Surprise me" must hash the same text as today.
- SHOULD-CONSIDER 2 is cheap and makes the rule safe for animals added later. In the measured groups the new five never needed more than one region.
- SHOULD-CONSIDER 3: only a real import would make a cycle; a type import doesn't.
- SHOULD-CONSIDER 4: right on the tab (a stored tab would win over a newer one that storage refused) and on `ChapterHome.tsx:28`, which the file list lacks. `/explore/?` is today's address of "Surprise me" and works; changing it isn't this mission's.

## Revision notes

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2027-01-01 13:47 UTC · Baseline: typecheck, lint and 329 unit tests pass; the code is the one cc-units-and-stats verified today (4326/4327, the one failure passed when run again), and the E2E part `deals` passes here (37/37). The brief's counts hold. Mammals play like a continent, amphibians slightly easier, birds harder. Amphibian rounds ask 2.35 region questions of 4. No code changed.
- 2027-01-01 14:01 UTC · Architecture: one `Origin` (continent, group or everywhere) from the address to the finished round; real tabs; a card for every group, Turtles' leading to its chapter. Measured with the bot: picking amphibian fives that don't need regions cuts region questions from 2.4 to 0.9 a round; birds' gap is content, for the owner. Its figures checked against the experiments' output. No code changed.
- 2027-01-01 14:11 UTC · Fable review: APPROVE_WITH_CHANGES, 2 MUST-FIX (what a round is called when a small continent falls back to everywhere; three lines of the `chapter` E2E part that look for `aria-pressed`). Both checked in the code and real; the architect resolves them at Revision, after the other reviews. No code changed.
- 2027-01-01 14:14 UTC · Astra review: APPROVE_WITH_CHANGES, 3 MUST-FIX (a group's round and a "Surprise me" round can share a storage key, so the second isn't counted; a resumed round isn't checked against its group; the asked and the dealt origin, as Fable found). All three checked in the code and real; the first reproduced with seed 132. For the Revision. No code changed.
- 2027-01-01 14:23 UTC · Gemini review: APPROVE_WITH_CHANGES, 1 MUST-FIX (with class known and order kept back, the journal's Mammals header would count finds its orders don't). Reproduced with the real records: 108 of 500 mammal rounds. Its first suggestion is the better fix for Astra's storage key. For the Revision. No code changed.

## Summary
