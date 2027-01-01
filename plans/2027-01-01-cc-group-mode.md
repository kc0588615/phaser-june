---
mission: cc-group-mode
project: critter-connect
branch: agent/cc-group-mode
status: done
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
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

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

Revised after the three reviews (see **Revision notes**). `$S` = `/srv/critter-ai/agent-state/missions/cc-group-mode`. I checked the Baseline's pointers and every review item in the code. My experiments are in `$S/experiments/`; they changed nothing in the repo. `final-patch.mjs` there is the draw below, laid over the repo's own sources in memory, and every number for it comes from that.

### In short

- One new idea, `Origin`: a continent, an animal group, or everywhere (null). It goes from the address to the finished round.
- The game keeps two of them apart: the one **asked** for and the one **dealt** from. They differ only for a continent with too few animals (Europe today).
- The address is `/explore/?group=birds`. An unknown group gets a notice, never another game.
- A group's rounds are marked when they end, so its card counts only those. No number shown today changes its meaning.
- Amphibians: pick the five so that regions aren't needed to tell them apart. Region questions fall from 2.35 to 0.89 a round, at the same difficulty.
- Birds: the draw can't fix them. They have too few witness notes, which is content. Record it for the owner.
- Two real tabs over the list. On the groups tab the globe has no dots, doesn't fly to a place and asks for nothing. It shows the whole world with the picked group's finds.
- Turtles has a card like the others. Its Play opens the chapter's home, and the card shows the badge.

### Findings

Ranked by what goes wrong if they stay.

1. **Nothing holds "what was dealt from" except a continent or null.** It breaks fail fast, and it causes these bugs when groups arrive:
   - `regions.ts:319`: an address the game doesn't know becomes null, so it plays "Surprise me" and says nothing.
   - `savedGame.ts:20`, `useAnimalSession.ts:136`: a bird round has `requested` null and `place` null. It would resume as "Surprise me", and the other way round.
   - `animalBoard.ts:289`: a saved round is checked against its continent only. A group's `place` is null, so a round with an animal from outside the group would resume, and the guide would show its class.
   - `averages.ts:9`, `AnimalGame.tsx:309`: a finished bird round would be stored exactly like a "Surprise me" round.
   - `dealer.ts:29`, `useFinishedRounds.ts:8`: a finished round is kept under its board's seed and its mystery, and neither says what was dealt from. The same seed in Mammals and in "Surprise me" can give one key for two rounds with other questions (seed 132). The second is then not counted.
   - Fix: `Origin`, below.
2. **Amphibian rounds ask "where" because the five are picked that way** (`animalBoard.ts:233`). A look-alike joins the five when any question tells it apart, and with the whole world some region nearly always does. Then no set of four questions does without two to four regions. The draw of the questions can't help: all of a five's best decks have the same number of regions. Fix: under "The draw".
3. **The kept-back rules can't know that the class is known** (`spoilers.ts:23`). They see only the round. In a mammal round that asks covering, the class row would be hidden although the player picked Mammals. Fix: give `keptBack` the origin. The journal's count of a class must then follow (`progress.ts:26`): under 4.
4. **The globe's list and card are written for continents** (`PlaceList.tsx`, `PlaceCard.tsx`, `GlobeScreen.tsx:75-97`): "Pick a continent", "live here", the filter by `continent:`. A second pair for groups would break DRY. Fix: both take one `Choice`.
5. **Rows say they are toggle buttons that are never on** (`PlaceList.tsx:31`). The list is only drawn while nothing is picked, so `aria-pressed` is always false and `selectedKey` does nothing. Fix: remove both.
6. **Picking a row loses the keyboard's place** (`GlobeScreen.tsx:74-97`): the focused row goes away and focus falls back to the page (WCAG 2.4.3). Every group passes through here. Fix: focus goes to the card's title, and Back returns it to the row.
7. **Reading a badge needs the whole chapter** (`savedBadges.ts:14`). With the chapter's words that adds about 20 KB gzipped to the landing page; by the chapter's key it adds under 0.1 KB (`badge-size.mjs`, minified by esbuild, not by Next). Fix: read it by the key.

Fine as they are, no change: the draw of the questions (`deckWeight`, `drawQuestions`), the session's rules, the board, `globeSpin.ts`, the picture panel (it already handles the whole world), the chapter's screens, and the requests. `/api/places` has every animal of each group today. It lists only animals that are on some continent, so the E2E compares it with the pool, by id.

### Target design

#### 1. Origin: what a round is dealt from

New `src/clueGame/origin.ts`, pure. It imports `regions.ts` and nothing else, so `questionMatch.ts` can import it without a cycle.

```ts
export type RoundGroup = 'mammals' | 'birds' | 'amphibians';
/** What a trail's animals come from; null: everywhere. No key is in both kinds. */
export type Origin = ContinentKey | RoundGroup | null;
/** The globe's second tab. `latin`: in lower case. `chapter`: its animals are played as that chapter, not as rounds. */
export interface GlobeGroup { key: RoundGroup | 'turtles'; name: string; emoji: string; rank: 'class' | 'order'; latin: string; chapter: string | null }
export const GROUPS: readonly GlobeGroup[];
/** `names`: the animal's Latin class and order, in any case. */
export const isInGroup = (key: GlobeGroup['key'], names: Record<'class' | 'order', string | null>): boolean;
```

- `GROUPS`: Mammals 🐘 `mammalia`, Birds 🦜 `aves`, Amphibians 🐸 `amphibia`, Turtles 🐢 order `testudines`, chapter `turtles`. Turtles go by order, so a lizard added one day isn't counted as one.
- **Two shapes of animal, one test.** The globe's `PlaceAnimal` has `className` and `taxonOrder` in the database's spelling (`MAMMALIA`); the game's `Animal` has `familyTree.class.latin` and `.order.latin` (`Mammalia`). Each caller hands over its two names, and `isInGroup` lower-cases them.
- Small helpers: `isContinent` (moved from `averages.ts`), `isRoundGroup`, `continentIn` and `groupIn` (that kind of origin, else null), `originName`.
- In `questionMatch.ts`, `isFrom(animal, origin)` says whether an origin may deal an animal. `poolFor(animals, origin)` and the check of a saved round both use it, so dealing and resuming can't disagree.
- **The rules don't change.** `AnimalRound.place` stays a continent or null and only limits region questions. A group's is null. So there is no new rules version, and games saved before the release still load.

**The dealer** (`dealer.ts`) is one function for the game, the bot and the E2E, so the three can't differ:

```ts
export interface Dealer { origin: Origin; sets: number[][]; askable: ReadonlyMap<string, number> } // `origin`: the one dealt from; replaces `place`
export function dealerFor(book: Book, asked: Origin, rules: AnimalRules): Dealer
```

- A continent with under 12 animals deals from everywhere, as today; that rule moves here from the hook. A group never falls back: with no five to deal, the existing error shows.
- `boardSeedOf(seed, roundNo, suspects, group = null)` puts a group's name in the text it hashes: `044:birds:7:2:…`. Without a group the text is today's, so continents, "Surprise me" and the chapter deal the same bytes. The key of a finished round stays two numbers, so an older build still reads it.

**Asked and dealt.** For a group, a big continent and "Surprise me" they are the same. For Europe, asked is `europe` and dealt is null.

| Used for | Which |
|---|---|
| `SavedGame.requested`, and its comparison on load | asked, as today |
| Page title, `h1`, the menu's title | dealt: `originName`, else "Critter Connect" |
| Replay link | dealt: Europe's has no `?place=`, as today |
| `keptBack` | dealt |
| `round.place`, the board's seed, the check of a saved round | dealt |
| The stored round: `place` and `pickedGroup` | dealt |

The hook returns `origin`, the dealt one, in the place of `continent`. It is null until the animals are there, and in a chapter.

How it flows:

| Where | What happens |
|---|---|
| Address | `ExploreScreen` reads it once. `?chapter=` wins over `?group=`, which wins over `?place=`. It hands `asked` to `AnimalGame`, which hands it to `useAnimalSession`; the hook no longer reads `?place=`. |
| Unknown, empty or wrongly written group | The notice that an unknown chapter gets (`ChapterNotice`), with "There's no animal group by that name." and the way to the globe. `?group=turtles` too: there is no second turtle mode. An unknown `?place=` still plays "Surprise me", as today. |
| Save and resume | `SavedGame.requested` becomes `Origin`. Old saves hold `'africa'` or null, which are valid as they are. The existing comparison then keeps birds, "Surprise me" and continents apart. `round.place` is still compared with the dealt continent. |
| A saved round's animals | `roundStillFits(book, round, origin = round.place)`: the mystery and every suspect must be `isFrom` that origin. The hook passes the dealt one. A save that fails starts a fresh round 1, as today. |
| Replay link | `explorePath({ chapter, origin, seed })` writes `?group=birds&seed=7` or `?place=continent:africa&seed=7`. |
| Finished round | One new optional field, `pickedGroup: 'birds'`, written only for a group's round. |

#### 2. Averages

- `parseRound`: a round without `pickedGroup` is as valid as before. One with an unknown group, a class that isn't that group's, or a place or chapter beside it is dropped, as other bad rounds are.
- **A group's card counts the rounds with its `pickedGroup`.** A bird found in "Surprise me" or in Africa isn't in it. This is the same rule as a continent's card: the rounds played from here.
- **Turtles' card counts the chapter's rounds** (`chapter: 'turtles'`).
- The journal's averages don't change. Group rounds are in "All rounds" and, by their mystery, in "Animal groups". They are in no continent.
- So the journal's "Birds" can be higher than the Birds card's. That is right, and `CONTEXT.md` will say so.
- If the release is taken back, the older build reads a group's round as a "Surprise me" round. Nothing is lost.

#### 3. The draw

**Amphibians: tune it.** For a group, and for each of its animals:

1. Pick the usual five.
2. If its best decks ask at most one region, keep it.
3. Otherwise pick again with `pickSuspectSet(…, withoutRegions = true)`.
4. Use the new five only if its best decks ask fewer regions than the usual one's. Otherwise keep the usual one.

- **The pick's test, exactly.** A look-alike joins when the set is told apart by `questionGroups(book, [...set, id], place).flat()` without the `region:` questions. Not by `fullTable` without them: it keeps one question for each way of splitting the set, often the region, so dropping regions would drop the whole split, "lays eggs" too. Without the flag the test stays `fullTable`.
- **One flag, `withoutRegions`,** the last parameter of `pickSuspectSet`. `dealerFor` sets it for a group only. Regions can still be asked; the five just don't depend on them.
- Continents and "Surprise me" never set it. The turtle chapter isn't dealt at all. Checked: 500 seeds of three rounds each, "Surprise me" and five continents, give the same bytes.
- **At most one region is a target, not a promise.** What the code guarantees: no animal's five needs more regions than its usual one. With today's animals every group five needs at most one. An animal added later may not make such a five; it then plays its usual one rather than drop out.
- It is one rule for all groups. It changes 12 of the amphibians' 15 fives, 3 of the mammals' 52 and 1 of the birds' 39.
- It adds about 0.1 s to the mammals' deal (Node, this server). "Surprise me" takes 0.2 s and more as it is.

Measured on the revised design, the group's name in the seed included (`final-draw.txt`, 9000 rounds; `final-balance.txt`, 400 rounds, seed 44):

| Amphibians | Today's draw | New draw |
|---|---|---|
| Region questions a round | 2.35, up to 4 | **0.89**, up to 1 |
| Size, trees and activity questions a round | 0.32 | 1.44 |
| Asks fresh water | 68% of rounds | 59% |
| Different fives; best decks a five, median | 12; 4 | 12; 10 |
| Same five and questions again, median round | 10 | 13 |
| Careful: found, 3 stars, moves left | 99%, 87%, 20.1 | 99%, 90%, 20.3 |
| Reader: found, moves left | 97%, 16.6 | 98%, 16.3 |

| New draw | careful: found, 3 stars, moves left | reader: found, moves left |
|---|---|---|
| Mammals | 99%, 85%, 19.7 | 98%, 15.2 |
| Birds | 98%, 74%, 17.5 | 93%, 12.1 |

All within the bot's error of the Baseline. So nothing more needs measuring: the repo's bot, run once on the built code with the same seed, should print these numbers.

Amphibians stay slightly easier than a continent, and their questions still come back soonest. Both go in the Summary.

**Birds: leave the draw, tell the owner.** What makes them harder is witness notes, and the draw can hardly make more:

- A bird has 2.2 possible notes as the mystery, against 6.5 to 8.4 on continents and 12.6 for mammals. 13% have none, against 0 to 6%.
- With no note, the careless player runs out of moves in 42% of rounds. With four or more, in almost none.
- Drawing decks with stronger questions changed nothing (careful 97%, reader 90%).
- Picking look-alikes that share signs gives 2.6 notes at best, and 3% with none. By Fable's count that is worth about one point of finds. Not worth a second way of picking. These numbers go in the Summary, so the owner can judge.
- The gap is small for a player who aims: 97 to 98% found, as in "Surprise me". The cure is more signs on birds, which is content, so it's out of scope.

#### 4. What a round gives away

- `keptBack(round, origin)`. When a group was dealt, `class` is never kept back. Everything else is as today: order, family, covering, birth, region, realm, countries.
- This is safe because all five animals are of that class, so it tells none from another. The check of a saved round makes sure of it.
- A chapter and "Surprise me" pass null and keep back what they do today.
- **One reader changes: `countsByTag` (`progress.ts`).** Until now class and order were always kept back together. In a mammal round that asks covering or birth, only the order is. The journal still puts the board's finds under "On this board", outside the groups, so they must not count in their class either.
  - New rule: a find isn't counted in its class while its class **or its order** is kept back.
  - The journal's Mammals header, its orders and the `Class` row of every animal's page then say the same number: 47 of 52, not 52 on one and 47 on the other. They don't differ during such a round. After it, all say 52 again, and the journal already says "Back in their groups when this round ends."
  - Checked on 333 cases (`final-draw.txt`): header, orders and `Class` row agree in all. No other round changes, because elsewhere the two are kept back together.
- The other readers (field guide, animal's page, journal, averages) ask `spoilers.ts` and need no change. In a group's round the journal shows the averages per animal group: the class is known.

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
- Remembered under `critter-connect:globe-tab:v1` by a small store, `globeTab.ts`, on `deviceStorage.ts`. It writes with `writeDevice` and reads `readUnsaved(key) ?? readDevice(key)`: if storage refuses a switch, the older stored tab must not win during the visit. Anything but `groups` means Continents, a first visit too.
- Hydration: the server and the first paint say Continents, and an effect reads the device. Tabs and list only show once `/api/places` has answered, so nobody sees them jump.

**The card.** The same card with other words:

| | Continent (unchanged) | Mammals, Birds, Amphibians | Turtles |
|---|---|---|---|
| Under the name | Continent | Animal group | Animal group, and the badge |
| First line | **36 animals** live here. | **39 animals** in this group. | **11 animals** in this group. |
| Finds | You've found 5. / Find them all! | the same | You've found 3, in any game. / None found yet. |
| Rounds line | rounds played on it | rounds with its `pickedGroup` | the chapter's rounds |
| List's label | Animals that live here | Animals in this group | Animals in this group |
| Back | Back to all places | Back to all groups | Back to all groups |
| Play | the continent's rounds | the group's rounds | `/review/?chapter=turtles` |

- **What "found" counts.** On every row and card it is the journal's finds, wherever they were made, as on a continent's today. Turtles says so in words, because its Play can't find them all: the chapter never hides the Pinta tortoise, and a run has three rounds. So it doesn't say "Find them all!" either.
- **Turtles opens its card first, not the chapter straight away.** Four rows that look the same should do the same. The card is also where its animals, its averages and its badge show.
- The badge: an award icon and "Gold badge" under the name. Nothing when there is none.
- `readBestBadge` and `addBadge` take only the chapter's key; their callers are `ChapterHome.tsx:28` and `ReviewScreen.tsx:40`. The order bronze, silver, gold becomes a constant in `chapterMatch.ts`, which `chapterRules.ts:255` uses too. `bestBadge(earned)` needs no chapter then, and the globe loads no chapter data.
- **A chapter the records no longer prove:** the globe doesn't check. That needs the whole pool and the proof rules. Play opens the chapter's home, which says it is being updated and links back, as today.
- Focus: on opening, to the card's title (as `StepHeading.tsx` does). On Back, to the row it came from. Never on page load.

#### 6. The globe on the groups tab

| | Continents (unchanged) | Groups, none picked | Groups, one picked |
|---|---|---|---|
| Dots | one a continent | none: they aren't choices here | none |
| Finds shown | all | all | only that group's |
| Camera | flies to the place | goes back to the whole world, if it was closer | stays |
| Spin | held while picked | as usual | as usual: a group has no one place to hold |
| Outline request | yes | none | none |

- **Whole world.** After a continent was picked, the camera stays close to it, up to zoom 5, and the spin is slow there. A group's finds would then be out of view. So opening the tab zooms out to `fitZoom`, over the same spot: `if (map.isMoving() || map.getZoom() > fit) map.easeTo({ zoom: fit, duration: 1600 })`. MapLibre does it at once for a player who wants less motion, and the spin comes back after its usual pause. A player can zoom in again; picking a group doesn't undo it.
- `Globe.tsx` gets one new prop, `isWorldView` (the groups tab). It drives that zoom and the label: "Globe. It shows where the animals you found live." It isn't taken from an empty `places`: that is also so while the page loads, and a zoom then would delay the first spin.
- On the groups tab `places` is empty, `selected` is null and `found` is filtered.
- Its effects run when an object changes. So the empty list is one constant, `selected` is the API's own `Place` object, and `found` is memoised. Otherwise a render would fly or redraw.
- A tab or a group sends nothing to our server or any other, so no request tells what was found. The ranges are still asked for once, for every animal.

#### 7. Layout and accessibility

- The 390 and 320 px layouts keep their grid. The tabs are 48 px high, in the place of a 28 px heading. At 320×568 the four groups fit almost without scrolling; the list scrolls as before.
- At 320 px each tab has about 145 px; "Animal groups" needs about 95. "Amphibians 🐸 15 found 15 animals" fits one row.
- Only tokens already in use: `neutral-3` bar, `neutral-1` for the active tab with a `control-edge` ring and heavier text, so it isn't told by shade alone. Focus ring as everywhere. Targets are 40 px or more.
- No new library, no new color. The one new motion is the zoom out.

#### 8. Tests, website, docs

**No number of today's content in a check.** CI plays on `phaser_june_dev`, and the owner's content build lands after a deploy. What a check expects (animals a group, seeds, a continent that is too small) it works out from the pool the server answers.

**E2E and unit tests that must change**

- `e2e.mjs:593` looks for the heading "Pick a continent": it looks at the tabs instead. `ul button` still finds only the rows, and a new profile still starts on Continents.
- `averagesShown.mjs:106` and `chapter.mjs:804`, `:809`, `:968` find rows by `main li button[aria-pressed]`: use `main li button`. A card's animals are no buttons, so it finds rows only.
- `savedRounds.mjs` deals by `origin`, through `dealerFor`, and opens `?group=`.
- `keptKinds.mjs` gets "a group was dealt". It stays written by hand, so a change in `spoilers.ts` fails it.
- `animalBoard.test.ts:357` and `:401` follow `dealerFor`'s arguments and `Dealer.origin`; `chapters.test.ts:501` follows `bestBadge`. Test D6 stays as it is: it pins the board's seed without a group. No new unit tests.

**A new part, `groups`** (`scripts/e2e/groups.mjs`; aim for under 4 minutes, because CI stops at 45 and a good run takes 30):

- Tabs: roles, arrows, Home and End, one Tab stop, kept after a reload, junk stored. With `groups` stored and storage refusing, a switch to Continents lasts for the visit.
- The four groups: the ids in `/api/places` are the same as in the pool, and each row says that many.
- Each of the three groups, from the globe by keyboard: row, card, Play, board. Address, title and all five animals of the group.
- A reload in the middle of a round keeps it. Then "Surprise me" and another group start afresh, and the other way round. A save with one suspect from outside the group starts afresh. A save and a finished round in the old shape still load.
- A continent with under 12 animals (Europe today; a note if there is none): no place in the title, `h1`, menu or replay link, the stored round has none, and a reload keeps the round.
- A round ends: `pickedGroup` is kept, the group's card counts it, and a "Surprise me" bird isn't counted.
- Turtles: its card, without and with each badge, its two sentences about finds, then the chapter's home.
- Notices for `?group=dragons`, `?group=` and `?group=turtles`.
- A mammal round that asks covering, every animal found: the guide shows the class and hides the order. In the journal the Mammals header, the sum of its orders and the `Class` row of a page are one number, without the board's five; after the round it is the full one.
- The globe: pick a continent, go back, open the groups: the zoom is back at its start. No dots, no outline request, still turning with a group picked, and only that group's icons.
- 320, 390 and 1280 px, both themes, axe, screenshots.

**Added to existing parts**

- `deals`: 500 games a group. Every set is good and all five are of the group. Rounds with more than one region are counted in the report, and under 10% of the games may have one (today none; on today's draw most amphibian rounds do). None has the key of the same seed's "Surprise me" round. In the page, one group round is the one the dealer gives.
- `requests`: the groups tab and a picked group ask for nothing, with none, one and all found.
- `averages`: malformed `pickedGroup` rounds.

**Proof that the rest deals as before:** run the bot's `--deals` for the world and the five continents, and `dealRound` for 500 seeds each, on `1b26a141` and on the branch. Compare everything but the timing line.

**The bot:** `balance-044.ts --places` takes an `Origin` (`world`, `africa`, `birds`) and gives `boardSeedOf` the same group as the game, so `group-bot.cjs` isn't needed again.

**Website**

- Words: step 1 in `Home.tsx:48` becomes "Pick a continent or an animal group", with "You get five look-alike animals from it." The last heading stays; it is still true.
- **No new screenshots.** It isn't one step. The script retakes all nine, and its seeded round now deals other animals (39, 41, 50, 64, 66, not 23, 29, 50, 56, 61), so every alt text and photo credit would need rewriting by hand. Say so in the Summary.

**Docs:** `CONTEXT.md` (new term **Animal group**; Place, Trail, Counted round, Moves per find), `docs/CLUE_MATCH.md` (globe, address, averages, draw, kept back, what "found" counts, tests; the chapter is now linked from the globe), `AGENTS.md` (the app's addresses, globe, rules, E2E parts), `README.md` line 3.

### Rejected alternatives

- `?place=group:birds`: a place is a continent everywhere else, and an unknown place must go on playing "Surprise me". A group needs the notice.
- A group in `AnimalRound.place`: the rules would have to learn what it means for regions, and old saves would need a new version.
- A separate `group` field in the save: two fields to keep in step where one does it.
- The group in a finished round's key: today's code and an older build skip a key that isn't two numbers.
- Telling group rounds from "Surprise me" by the mystery's class: impossible, since both have one.
- Counting every bird round on the Birds card: it would say something else than a continent's card does.
- Adding up the journal's class header from its orders and leaving `countsByTag`: a page opened from the journal would say 52 of 52 where its header says 47.
- Weighting the amphibians' decks: all of a five's best decks have the same number of regions.
- Leaving out the amphibian fives with many regions: only 3 of the 15 animals' fives would be left.
- Promising at most one region: an animal that can't make such a five would never be dealt.
- The new pick for everybody: continents and "Surprise me" must deal as before.
- Tabs that stay above an open card: switching would need a rule for the picked row, and a small phone loses 48 px.
- The Turtles row as a straight link: one row of four would behave differently, and its animals and averages would have no place.
- Loading the chapter's words for the badge: about 20 KB, or a part loaded later that can fail.
- Flying to where a group lives, or dots for its animals: a group has no one place, and dots would show where unfound animals live.
- Base UI or another tabs library: not installed, and two buttons don't need it.

### Files

- New: `src/clueGame/origin.ts`, `src/components/globe/{GlobeTabs.tsx,globeTab.ts,choices.ts}`, `src/components/clueGame/tabLook.ts`, `scripts/e2e/groups.mjs`.
- Game: `ExploreScreen.tsx`, `AnimalGame.tsx`, `useAnimalSession.ts`, `savedGame.ts`, `explorePath.ts`, `questionMatch.ts` (`isFrom`, `poolFor`), `dealer.ts`, `animalBoard.ts` (one parameter each on `pickSuspectSet` and `roundStillFits`), `averages.ts`, `spoilers.ts`, `progress.ts`.
- Badge: `chapterMatch.ts`, `chapterRules.ts` (the constant), `savedBadges.ts`, `ChapterHome.tsx`, `ReviewScreen.tsx`.
- Globe: `GlobeScreen.tsx`, `PlaceList.tsx`, `PlaceCard.tsx`, `Globe.tsx` (`isWorldView`), `JournalOverview.tsx` (shared look only).
- Scripts, tests, site, docs: as under 8. Scripts: `balance-044.ts`, `e2e.mjs`, `e2e/{parts,savedRounds,keptKinds,averages,averagesShown,chapter,deals,requests}.mjs`. Tests: `animalBoard.test.ts`, `chapters.test.ts`.

### Risks

- **A deal changes for a continent by accident.** The comparison with `1b26a141` covers it.
- **A hidden identity change makes the globe fly again or redraw.** The spin and outline checks cover it.
- **The zoom out and the spin stop each other.** The spin never moves a map that is moving (`globeSpin.ts`, `step`). The check of the zoom, then of the turning, covers it.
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

SC: SHOULD-CONSIDER. An item two reviewers share is answered once.

**MUST-FIX**

- Fable 1, Astra 3 (asked and dealt origin): done. `Dealer.origin` is the dealt one; a table under 1 says which is used where. `SavedGame.requested` keeps the asked one. The `groups` part checks a continent that is too small.
- Fable 2 (`chapter.mjs:804`, `:809`, `:968`): done, with `averagesShown.mjs:106`. I searched all scripts: these four are the only ones.
- Astra 1 (two rounds, one storage key): done as Gemini proposes, with the group's name in `boardSeedOf`. Measured: 0 shared keys in 2000 seeds a group (39, 18 and 22 before), and continents, "Surprise me" and chapter seeds stay the same.
- Astra 2 (a resumed round from outside the group): done. `roundStillFits` takes the dealt origin and checks the mystery and every suspect with `isFrom`, which the deal uses too.
- Gemini 1 (class header and its orders): the fault is real, the fix is another. `countsByTag` leaves a find out of its class while its class or order is kept back. Gemini's own fix would make the header right and the `Class` row of a page one tap away say another number. All three agree in 333 cases.

**Fable: MISSED and SHOULD-CONSIDER**

- MISSED 1 (the pick's test): written out under 3, as the experiment has it.
- MISSED 2, Astra SC 1 (the globe's animals and the pool's): the `groups` part compares them by id.
- MISSED 3 (two shapes of animal): `isInGroup` takes the two Latin names in any case; each caller hands over its own.
- SC 1, Astra SC 3 (zoom): opening the tab zooms out to the whole world. The claim that all finds come round is gone.
- SC 2 (birds' notes): the 3% and the one point are in the text, and go in the Summary.
- SC 3: the tuning is under Decisions with its reason. One flag name, `withoutRegions`.
- SC 4 (figures): measured again on the revised design. Size, trees and activity are 0.32 and 1.44, as Fable counted. The badge's cost is about 20 KB, not 24, and the text says how it was measured.
- SC 5 (no fixed numbers in checks): done, as a rule at the top of 8.

**Astra: SHOULD-CONSIDER**

- SC 2, Gemini SC 2 (one region at most): a target, not a promise. Guaranteed: never more than the usual five needs. The E2E counts the rounds over one and allows under 10%.
- SC 4 (Turtles' card): "You've found 3, in any game." and "None found yet."
- SC 5 (remote not fetched): nothing to design. The release rebases on `origin/main`.

**Gemini: SHOULD-CONSIDER**

- SC 1 (keep the key's form): taken, see Astra 1. Single group deals change, not their odds; measured again anyway, all within the error.
- SC 2 (swap only for fewer regions): taken, step 4 of the draw. It changes no five today.
- SC 3 (module cycle): `origin.ts` imports `regions.ts` only.
- SC 4: `readUnsaved` first in `globeTab.ts`, and `ChapterHome.tsx:28` is in the files: taken. `/explore/?`: not taken. It is today's address of "Surprise me" and works, and nothing here writes it anew.

## Steps

Six steps of work, then the final verification. One item is one session. "§1" to "§8" are the numbered parts of **Target design**: read the ones a step names, and the **Findings** they answer, before you start it. Line numbers are those of `e06c3f4b`; search by name once code has moved.

### How every step runs

`S=/srv/critter-ai/agent-state/missions/cc-group-mode`. One heavy job at a time (2 CPUs). The database is the live one: read only.

- **Order inside a step:** write its E2E checks first, then the code. No new unit test. Only the unit tests a step names change.
- **No library from memory.** Next: `node_modules/next/dist/docs`. MapLibre: `node_modules/maplibre-gl/dist/maplibre-gl.d.ts`.
- **(Q) Quick checks:** `npm run typecheck`, `npm run lint`, `npm test` (329 tests today), all exit 0.
- **(E) E2E,** only the parts the step names. Bash timeout 7200000 ms.

  ```sh
  df -h /      # under 1.5 GB free: rm -rf .next-e2e .next .test-dist e2e-artifacts/*
  CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_TIMEOUT_MIN=90 E2E_PARTS=<parts> npm run e2e:fresh > $S/e2e-step.log 2>&1; echo "exit $?"
  grep -E "FAIL|not reached|checks passed|part:" $S/e2e-step.log
  ```

  It must exit 0 with nothing "not reached". Measured here on 2027-01-01, in minutes: `game` 15, `panel` 10, `journal` 10, `card` 7, `chapter` 5, `requests` 4, `deals` 2.
- **(A) Keep one intermediate artifact,** in place of the last one:

  ```sh
  r=$(ls -d e2e-artifacts/*-seed* | tail -1); [ -f "$r/report.json" ] && rm -rf $S/e2e-step $S/baseline/e2e-deals && mv "$r" $S/e2e-step && rm -rf e2e-artifacts/*
  ```

- **Too big?** Stop at a line marked **Split here** with (Q) and its E2E passing, and make the rest an item of its own.
- **Half-done states are named in the steps.** Nothing is released before the end, and no screen leads to a group before S4.
- Anything you do otherwise than written: under **Decisions**, with the reason.

### Checklist

- [x] **S1. What a round is dealt from, and the groups' draw.** §1 (Origin, the dealer), §3, and of §8 the proof, the bot and `deals`. First because all the rest stands on it, and because it alone can change what continents deal. Nothing new shows yet.
  - **Before any change,** write down what today's code deals. `git diff --stat 1b26a141 -- src scripts db` must print nothing; then this is `1b26a141`.
    - New `$S/scripts/same-deals.mjs <file>`, on the model of the `same` mode of `$S/experiments/final-draw.mjs`: three rounds of 500 seeds for "Surprise me" and the five continents, and the chapter's three boards for 50 seeds (`boardSeedOf` and `newAnimalRound` for each round in `CHAPTERS`). It must run on the code before and after: `dealerFor` takes `(book, ids, place, rules)` today and `(book, asked, rules)` afterwards, so choose by `dealerFor.length` (4, then 3). Write `$S/deals-before.txt`.
    - `node scripts/run-typescript.mjs scripts/balance-044.ts --deals --places world,africa,asia,north-america,south-america,oceania > $S/bot-deals-before.txt`
  - **App:**
    - New `src/clueGame/origin.ts`, as §1 writes it, with its helpers. It imports `regions.ts` only. `isContinent` moves there from `averages.ts:25`.
    - `questionMatch.ts`: `isFrom(animal, origin)`, and `poolFor(animals, origin)` built on it.
    - `animalBoard.ts`: `pickSuspectSet(…, withoutRegions = false)` (:225) with the test exactly as §3 words it, and `roundStillFits(book, round, origin = round.place)` (:285) with `isFrom` for the mystery and every suspect.
    - `dealer.ts`: `Dealer.origin` for `Dealer.place`, `dealerFor(book, asked, rules)` with the rule of 12 animals (`MIN_PLACE_ANIMALS`), the four steps of §3 for a group only, and `boardSeedOf(…, group = null)`.
    - `useAnimalSession.ts`: only what the new signatures need. `continent` becomes the dealer's origin when that is a continent. The game plays as before.
  - **Bot:** `scripts/balance-044.ts`, both loops over `--places` (:248, :365): a name is an `Origin` or `world`, and `boardSeedOf` gets the dealer's group. The line "Falls back to Anywhere" now comes from `dealer.origin` being another than asked.
  - **Tests and E2E:**
    - `tests/clueGame/animalBoard.test.ts:357` and `:401` follow the signatures. D6 stays as it is.
    - `scripts/e2e/savedRounds.mjs`: `roundDealer`, `seedFinder` and `savedRounds` deal by `origin`, and `savedRounds` opens `?group=`. Rename the option in every caller (`rg -n 'savedRounds\(' scripts/e2e`: `averages`, `averagesShown`, `card`, `deals`, `journal`, `panel`). `savedRounds` throws when `origin` is undefined: a caller you missed would quietly play "Surprise me".
    - `scripts/e2e/deals.mjs`, in Node, a lap `groups`: what §8 lists for `deals`, but the round in the page, which needs S2. The test says itself which animals belong to a group, from the pool's class, not through `isInGroup`. Also: every animal of a group is in one of its fives (true today for all three).
    - `press` and `tabTo` stand in `journal.mjs:596-606`, and `press` again in `card.mjs:81-84`. S4 needs them a third time: move them to one `scripts/e2e/keys.mjs`.
  - **Check:** (Q), then:
    - `same-deals.mjs` again, into `$S/deals-after.txt`: `cmp` says the two files are the same.
    - The bot's `--deals` again: `diff <(grep -v '^7. Timing' $S/bot-deals-before.txt) <(grep -v '^7. Timing' $S/bot-deals-after.txt)` prints nothing.
    - **The one bot run,** about 2.5 minutes: `node scripts/run-typescript.mjs scripts/balance-044.ts --places amphibians,birds,mammals --rounds 400 --seed 44 --players careful,reader,autoguess > $S/balance-after.txt`. Its table must equal the one in `$S/experiments/final-balance.txt`. If a number differs, the draw isn't the one measured: find out why before you go on.
    - (E) with `deals,card`, and (A). `panel` and `journal` use the renamed option too; `journal` runs in S3, `panel` in the final run.
  - **Log:** region questions a round per group, and how many of the 500 games have more than one.

- [x] **S2. A group's game at its own address.** §1 ("Asked and dealt", "How it flows"). Must do 5. Needs S1.
  - **E2E first:** a new part `groups`, between `deals` and `requests` in `scripts/e2e/parts.mjs` and `scripts/e2e.mjs`, in a new `scripts/e2e/groups.mjs` with its own browser context and laps. No number of today's content in it (§8). Laps:
    1. **Each of the three groups by address:** `Birds · Critter Connect` as title, `h1` and menu title, all five animals of the group, and the menu's replay line with `?group=` and the seed. That address deals the same round again.
    2. **Other addresses:** `?chapter=turtles&group=birds` is the chapter, `?group=birds&place=continent:africa` is birds. `?group=dragons`, `?group=`, `?group=Birds` and `?group=turtles` give the notice and its way to the globe.
    3. **Resume:** a mark, then a reload, keeps a bird round. "Surprise me" after it starts afresh, and so does another group; the same the other way round. Go by address: the globe clears the save. Saves with `requested` `'africa'` and null, written out as they are today, still load.
    4. **A round from outside the group.** *Note:* swapping one suspect in a save proves nothing, because its answers no longer match and the round is dropped anyway. And today no dealt five mixes classes, in "Surprise me" either. So build a good round of four birds and a mammal: `decksOf(null, five)` and `withQuestions` (all 39 such fives I tried have a deck and load today). Saved as "Surprise me" it resumes. Saved as birds it starts afresh.
    5. **A continent with under 12 animals** (the pool says which; a note in the report if there is none): no place in title, `h1`, menu and replay line, and a reload keeps the round.
    - `scripts/e2e/deals.mjs`: in the page, one group round is the one the dealer gives.
  - **App:**
    - `ExploreScreen.tsx` reads the address once (`?place=` through `continentOf`, so old country links still work) and hands `asked` to `AnimalGame.tsx`. The notice is `ChapterNotice` with its `text`.
    - `AnimalGame.tsx`: `originName(origin)` at `:489`, the replay address at `:598`.
    - `useAnimalSession.ts`: takes `asked`, no longer reads the address for it, gives back `origin` (the dealt one) in the place of `continent`, and hands it to `roundStillFits`.
    - `savedGame.ts:20`: the type of `requested`.
    - `explorePath.ts`: `origin` for `place`. Its caller `GlobeScreen.tsx:83` passes `continentOf(selected.key)`.
  - **Half-done until S3:** a finished group round is stored like a "Surprise me" one, and a mammal round that asks covering hides the class. Neither gives anything away.
  - **Check:** (Q); (E) with `groups,deals,game,chapter`, about 30 min, since `game` covers a continent's resume and the chapter shares the hook; (A). Look at a bird round and a notice at 390 px, light and dark.

- [x] **S3. What a group's round gives away, and what is kept of it.** §4, and §2 but for the cards. Must do 6. Needs S2.
  - **E2E first:**
    - `scripts/e2e/keptKinds.mjs`: a second argument, "a group was dealt", which takes `class` out. Written by hand: never read from `spoilers.ts`.
    - `groups.mjs`, **a mammal round that asks covering** (`seedFor('mammals', …)`), every animal found: each guide shows the class, hides the order and leaks nothing else that `keptKinds` names. In the journal the Mammals header, the sum of its orders and the `Class` row of a page are one number, without the board's five. The averages show the animal groups. After the round the number is the full one.
    - `groups.mjs`, **a round ends:** the device keeps it once, with `place` and `chapter` null, the mystery's class and `pickedGroup`, and a reload adds nothing. A "Surprise me" round and one on the small continent have no `pickedGroup`, and no place. The journal counts the bird round under "All rounds" and Birds, and under no continent.
    - `averages.mjs`, "Texts that are no finished round": `pickedGroup` as `'dragons'`, `'turtles'`, `''`, `5`, `null` and `['birds']`; one whose class isn't that group's; one beside a place; one beside a chapter. Start each from a round without a place, or the place is the fault that is tested. One good group round counts, and the two old-shape rounds there still do.
  - **App:** `averages.ts` (`pickedGroup`, `parseRound`), `AnimalGame.tsx:309` (writes it, from `origin`), `spoilers.ts` (`keptBack(round, origin)`) with its caller `AnimalGame.tsx:294`, `progress.ts:26` (the new rule, and the comment above it).
  - **Check:** (Q); (E) with `groups,journal`, about 12 min; (A). Look at the guide and at the journal's Mammals in that round, light and dark.

- [x] **S4. Two tabs, four groups, four cards.** §5 and the layout of §7. Must do 1 to 4, and 7. Needs S3. Follow `GUI.md`.
  - **First half: one list and one card for both kinds.** Continents look and read as today.
    - Badge by the chapter's key: a constant with the order of the levels and `bestBadge(earned)` in `chapterMatch.ts`, the constant in `chapterRules.ts:255`, `savedBadges.ts`, its callers `ChapterHome.tsx:28` and `ReviewScreen.tsx:40`, and `tests/clueGame/chapters.test.ts:501`.
    - New `src/components/globe/choices.ts`; `PlaceList.tsx` and `PlaceCard.tsx` draw a `Choice`. `aria-pressed` and `selectedKey` go (finding 5). Focus goes to the card's title, and back to the row (finding 6).
    - E2E: `averagesShown.mjs:106` and `chapter.mjs:804`, `:809`, `:968` look for `main li button`.
    - **Split here,** with (E) `game,chapter,journal`.
  - **Second half: the tabs and the groups.**
    - New `GlobeTabs.tsx`, `globeTab.ts` and `src/components/clueGame/tabLook.ts` (the switch in `JournalOverview.tsx:47-51` takes its look from it, and nothing else changes there). *Note:* `writeDevice` stores JSON, so what is kept is `"groups"` with its quotes.
    - `GlobeScreen.tsx`: the tab, the groups' choices, and what the globe gets on that tab: one constant empty list of places, `selected` null, `found` filtered and memoised. It belongs here, not in S5: with the continents' dots left in, a tap on the globe would pick a continent under the groups' list.
    - Play stays a button with `router.push`. A `Link` would fetch ahead, and a pick must ask for nothing.
  - **E2E:**
    - `e2e.mjs:593`: the two tabs, Continents on, in the place of the heading.
    - `groups.mjs`, **tabs:** everything §8 lists, by real keys (`keys.mjs`).
    - `groups.mjs`, **rows:** the ids of each group in `/api/places` are those in the pool, and the row says that many.
    - `groups.mjs`, **from the globe by keyboard:** each of the three groups: row, card, Play, board. Focus is on the card's title, and after Back on the row; once on a continent too. Never moved by a page load.
    - `groups.mjs`, **the card counts:** rounds planted with `plantRounds`: the Birds card counts its `pickedGroup` only, not a bird found in "Surprise me" or Africa; Turtles counts the chapter's.
    - `groups.mjs`, **Turtles:** both sentences about finds, no badge and each of the three (`badgeKey`), then Play to the chapter's home.
  - **Check:** (Q); (E) with `groups,game,chapter,journal`, about 35 min; (A). Look at both tabs, a group's card and Turtles' with its badge, at 390 and 320 px, light and dark.

- [x] **S5. The globe on the groups tab, the requests, and every size.** §6, §7. Must do 8. Needs S4.
  - **E2E first:**
    - `groups.mjs`, **the globe:** every animal found. Pick a continent, go Back, open the groups: the zoom is back at its start. Run this once before the code is there: it must fail. Then no dots, no outline request, the globe turns with a group picked, and only that group's icons show; Back shows them all.
    - `groups.mjs`, **looks:** both tabs, a group's card and Turtles' at 320, 390 and 1280 px: nothing wider than the screen, axe in both themes, screenshots.
    - `requests.mjs`, `visit` (:242): after the continent's card go Back, open the groups, pick Birds, go Back, pick Turtles, letting it settle each time. None of it asks for anything, with none, one and all found.
  - **App:** `Globe.tsx`: the prop `isWorldView`, its one effect and the label. `GlobeScreen.tsx` passes it.
  - **Check:** (Q); (E) with `groups,requests,game`, about 24 min, since `game` holds the spin's checks; (A). Write the seconds of `groups` into the Log: over 240, drop its 1280 px pass first. *Note from S4:* it takes 287 s already. `shoot` in `groupsOnGlobe.mjs` takes about 20 s of it, for the same views as **looks**: make the two one. While you work, `$S/scripts/globe-laps.mjs` runs only the globe's laps, on a dev server that is up. Look at the globe with Birds picked.

- [x] **S6. Words, docs and the release's tools.** §8 (Website, Docs). Needs S5. No code of the game changes.
  - **Website:** `src/site/pages/Home.tsx:48-49`, the two lines §8 gives. Line 94 and the pictures stay.
  - **Docs:** `CONTEXT.md`, `docs/CLUE_MATCH.md`, `AGENTS.md` and `README.md` line 3, as §8 lists. `AGENTS.md:50` and `docs/CLUE_MATCH.md:29` say that nothing on the globe leads to a chapter: no longer true. *Note:* §8's list leaves out `.claude/skills/playtest/SKILL.md`, whose sections 2 and 3 describe the globe's list and the game's addresses: add the groups there too.
  - **For the release,** in `$S`, committed nowhere:
    - `scripts/live-check.mjs <base>`, on the model of `/srv/critter-ai/agent-state/missions/cc-units-and-stats/scripts/live-check.mjs`: no dev bridge, its own throwaway browser profile with every animal in the journal, one OK or BAD line a check, exit 1 on any BAD. Checks 1 to 6 under **The release** below.
    - `release-smoke.sh <merge commit>`, a copy of the one in `cc-units-and-stats` with `S`, the addresses and the website's words changed.
    - `handoff-item.md`: see **The release**.
  - **Check:** (Q); `npm run site:build`, and `out/site/index.html` has both new lines; `live-check.mjs https://play.critterconnect.org` gives BAD on 1 to 5 today. No (E).

- [x] **R1. The globe turns again after the groups tab zooms it out.** Code review, MUST-FIX 1. Above zoom 5 the spin's idle timer runs out and `begin` gives up (`globeSpin.ts`); the `easeTo` of `Globe.tsx` is no player input, so nothing starts the timer again.
  - **E2E first,** in the globe's lap of `scripts/e2e/groupsOnGlobe.mjs`: on Continents with nothing picked, zoom past 5 by real input (wheel), wait until the idle pause is over (more than 3 s), open Animal groups: the zoom is back at its start and the globe turns. Run it once on the old code: it must fail.
  - **App:** `GlobeSpin` gets a command that counts the idle pause from now (its `resumeLater`), and the effect in `Globe.tsx` calls it after its `easeTo`. A picked group still holds the globe.
  - **Check:** (Q); `$S/scripts/globe-laps.mjs` while you work; (E) with `groups,game`, since `game` holds the spin's checks; (A).

- [x] **R2. An address like `?place=continent:constructor` plays "Surprise me" again.** Code review, MUST-FIX 2. `continentOf` (`regions.ts`) asks `value in CONTINENT_NAMES`, which is true for inherited names, while `isContinent` is not, so the dealer finds no animals.
  - **E2E first,** in the lap "other addresses" of `groups.mjs`: `?place=continent:constructor` and `?place=continent:__proto__` deal a "Surprise me" round. It must fail on the old code.
  - **App:** `Object.hasOwn(CONTINENT_NAMES, value)` in `continentOf`. `origin.ts` imports `regions.ts`, so `isContinent` can't be used there.
  - **Check:** (Q); (E) with `groups`; (A).

- [x] **V. Final verification.** Last, in a session of its own, once `## Code review (Astra)` is filled and the fixes it asked for are done as steps above this one. If that section is still empty, the review is this session's unit of work (mission step 6): do it and leave this item open. Then: everything under **Verification**, the Summary, `status: done`.

## Verification

Once, in this order, one at a time. `S` as in **Steps**. Mend a failure and run its command again before you go on. After a mend, run only the part of the E2E it touches, into `$S/e2e-final/again-<part>/`.

1. **`npm run typecheck`, `npm run lint`, `npm test`:** all exit 0, 329 tests or more.
2. **`npm run build`:** exit 0. Then, with port 3100 free (`ss -ltn`), `node_modules/.bin/next start -p 3100` in the background, and:
   - `CHROME_PATH=~/.local/bin/chrome-nosandbox node $S/scripts/live-check.mjs http://localhost:3100`: all OK, exit 0.
   - The landing page loads no chapter. This prints nothing:

     ```sh
     curl -s localhost:3100/ | grep -oE '/_next/static/[^"]+\.js' | sort -u | while read f; do curl -s "localhost:3100$f" | grep -q 'home.noBadge' && echo "BAD $f"; done
     ```

   Stop the server, `rm -rf .next`.
3. **The full E2E, once, all eight parts.** About an hour. Bash timeout 7200000 ms.

   ```sh
   rm -rf .next-e2e e2e-artifacts/*; df -h /
   CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_TIMEOUT_MIN=110 npm run e2e:fresh > $S/e2e-final.log 2>&1; echo "exit $?"
   rm -rf $S/e2e-final && mv "$(ls -d e2e-artifacts/*-seed* | tail -1)" $S/e2e-final && mv $S/e2e-final.log $S/e2e-final/run.log
   jq '{parts, failed: [.checks[] | select(.ok | not) | .name], notReached, consoleErrors, failedRequests, groups: .groups.laps}' $S/e2e-final/report.json
   ```

   Expected: exit 0, and `failed`, `notReached`, `consoleErrors` and `failedRequests` empty. A failure that is only a gap in the test, or was on `main` already, doesn't hold the release: record it in Decisions and the Summary. The `panel` part's 20 s hint check is parked (issue #122): it fails on GitHub and passes here.
4. **No check lost by accident.** Explain every line this prints in Decisions. The heading "Pick a continent" is one; another animal, tag or seed in a name is fine.

   ```sh
   kinds() { jq -r '.checks[].name' "$@" | sed -E 's/[0-9]+/N/g' | sort -u; }
   U=/srv/critter-ai/agent-state/missions/cc-units-and-stats/e2e-final
   comm -23 <(kinds $U/part-a/report.json $U/part-b/report.json) <(kinds $S/e2e-final/report.json)
   ```

5. **The website,** since its words change: `npm run site:build`, `npm run site:serve` in the background (port 3101), `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:site`: exit 0. Stop the server. Keep its `report.json` as `$S/e2e-final/site-report.json`.
6. **What shows each Must do,** in `$S/e2e-final/`. Open each screenshot named here.

   | Must do | Checks | Look at |
   |---|---|---|
   | 1. Two tabs | `groups`: tabs, looks; `game`: the tabs at a first visit | both tabs, 320, 390, 1280 px |
   | 2. Four rows | `groups`: rows | the groups' list |
   | 3. A group's card | `groups`: from the globe by keyboard | Birds, light and dark |
   | 4. Turtles and its badge | `groups`: Turtles | its card with gold |
   | 5. Rounds, address, seed, resume, whole world | `groups`: by address, other addresses, resume, from outside; `deals`: groups | a bird round |
   | 6. What a round gives away | `groups`: covering; `journal`, `card` unchanged | the guide, the journal's Mammals |
   | 7. Averages on the card | `groups`: a round ends, the card counts; `journal`: averages | the card's line |
   | 8. The globe | `groups`: the globe | Birds picked |
   | Rules: others as before, requests | S1's two comparisons (in the Log); `requests` | |

7. **One `playtest` round per new group:** mammals, birds, amphibians, each from the globe's tab through its card to the round-end card, with the `playtest` skill on a dev server (port 3100). One of them at 320 px, the others at 390×844; every view in light and dark. The driver of the last one is a model: `/srv/critter-ai/agent-state/missions/cc-question-variety/scripts/play.mjs`. It picks swipes by what the screen shows and names nobody; it only needs the group's address. Judge: does any text still speak of a place, do the questions make sense inside one group, do amphibians still feel like "where, where, where", do birds feel unfair, is it clear how to get back to the groups. Report `docs/playtests/<date>-animal-groups.md`, in the skill's form, with the seeds. Mend a fault of this mission's own; the rest goes in the report and the Summary.
8. **Clean up:** `rm -rf $S/e2e-step $S/e2e-step.log .next-e2e .next e2e-artifacts/*`. To repeat the artifact: the second line of 3, on the same commit (seed 7).
9. **The Summary,** then `status: done`, commit and push.

### What the Summary must say

From the brief:

- How each group plays against the continents, in one small table: careful and reader, found and moves left.
- How often amphibian questions come back, before and after: the same five and questions again at round 13 of a sitting (10 before), and about one question of four shared with the round before. They still come back soonest.
- Smaller groups, and what each would take. Frogs 12 animals (9 fives), carnivores 11 (9), game birds 8 (6), even-toed hoofed animals 6 (2). One row in `GROUPS`, by order; `spoilers.ts` must then keep back neither class nor order. *And, which **Risks** leaves out:* a group opens at 12 animals (§5), so of the four only frogs would. The other three need more animals or a lower limit for groups, which is the owner's choice.
- The website's pictures still show the old landing screen: why no new ones (§8), and what it would take.

From the architecture:

- Amphibian fives are picked so that regions aren't needed: 2.35 region questions a round before, 0.89 now, at the same difficulty. Why (see Decisions).
- **For the owner: birds are a little harder,** because they have few witness notes. The numbers of §3: 2.2 possible notes against 6.5 to 8.4 on continents; 13% of rounds without one; 42% of those run out of moves for a careless player. Picking by shared signs gives 2.6 notes at best, 3% without one, and about one point of finds. The cure is more signs on birds, which is content.
- What is counted where: a group's card counts rounds played from it, so the journal's "Birds" can be higher. Turtles' card counts finds from any game, and the chapter's rounds.
- While a mammal round keeps the order back, the board's five count in no class either, and come back when it ends.
- What the globe shows on the groups tab.
- The groups' addresses, and that a wrong one gives a notice.
- If the release is taken back: an older build reads a group's round as a "Surprise me" round, and nothing is lost.
- That continents, "Surprise me" and the chapter deal as before, and how it was shown.
- The E2E's new length, and that of `groups`.
- Astra's SHOULD-CONSIDER items from the code review, and what the playtest found.
- No content build is needed: the content hasn't changed.

### The release

In its own session after `status: done`, as `~/.claude/CLAUDE.md` step 8 says. CI: `check` must pass; `e2e` is advice. Then `$S/release-smoke.sh <merge commit>`, all OK:

| Address | Expect |
|---|---|
| `https://play.critterconnect.org/version.txt` | the merge commit |
| `/`, `/explore/`, `/explore/?group=mammals`, `?group=birds`, `?group=amphibians`, `/explore/?chapter=turtles`, `/review/?chapter=turtles`, and `/explore/?place=continent:` with each of the five continents | 200 |
| `https://critterconnect.org/` | 200, with "Pick a continent or an animal group" and "You get five look-alike animals from it." |
| `check-live-board.mjs` on `/explore/?group=birds` and on `/explore/?place=continent:africa` | board drawn |

A 200 says little here, because `/explore/` draws everything in the browser. So `live-check.mjs https://play.critterconnect.org` runs last, alone:

1. `/`: two tabs, Continents on. An arrow key opens "Animal groups": four rows, each with the number of its animals in `/api/places`.
2. Birds picked: fewer icons than on the tab itself, and as many as its found birds with a range. Its card says "in this group".
3. Play, for each of the three groups: the address `/explore/?group=…`, the title `… · Critter Connect`, five animals and a board, no alert.
4. Birds: one animal named from its guide, then a reload. The globe's Birds card says 1 round.
5. `/explore/?group=dragons`: "There's no animal group by that name." Turtles' Play: the chapter's home.
6. No console error, no failed request.

**The one handoff item,** once the smoke test passes: `$S/handoff-item.md` into `/srv/critter-ai/handoff/critter-connect.md` under the next number (today "Last number used: H56"; update that line). Title: "Play one round of each animal group on the phone". `Blocks: nothing yet`. Its steps: open the globe, tap "Animal groups", play one round each of Mammals, Birds and Amphibians, then open Turtles and tap Play. Reply lines: the two tabs; each of the three groups (fine, too hard or too easy); Turtles' card.

## Failure modes

Written before the code. Each has a check that must fail if it happens.

| What could go wrong | Caught by |
|---|---|
| A continent, "Surprise me" or the chapter deals other rounds | S1: the two comparisons with `1b26a141` |
| The groups' draw isn't the one measured | S1: the bot's table equals `final-balance.txt` |
| A group round and a "Surprise me" round of one seed share a storage key, so one isn't counted | `deals`: groups |
| Amphibian rounds still ask mostly "where", or an animal of a group is in none of its fives | `deals`: groups |
| A wrong group in the address quietly plays another game | `groups`: other addresses |
| A bird round resumes as "Surprise me", or in another group | `groups`: resume |
| A saved round with an animal from outside the group resumes | `groups`: from outside, and its twin that must resume |
| A small continent's name stands over a game dealt from everywhere | `groups`: a continent with under 12 |
| A group's round shows more than its class, or hides the class | `groups`: covering; `keptKinds.mjs`, by hand |
| The journal's header, orders and `Class` row say different numbers | `groups`: covering |
| A card counts rounds that weren't played from it | `groups`: the card counts |
| The globe and the pool disagree on who is in a group | `groups`: rows, by id |
| The stored tab wins over a newer one, or junk breaks the page | `groups`: tabs |
| The keyboard loses its place | `groups`: from the globe by keyboard |
| A group's finds are out of view after a continent, or the globe stops turning | `groups`: the globe |
| A pick tells the server something | `requests` |
| The landing page loads the chapter | Verification 2 |

## Code review (Astra)

`astra-review --code origin/main`, on `496dd6dc` against `1b26a141`.

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. `src/components/globe/Globe.tsx:235` — Zoom past 5 on Continents, wait three seconds, then open Animal groups. The globe zooms out but never resumes spinning. The idle timer has expired, and the programmatic zoom does not restart it. Re-arm the timer and cover this path in E2E.
2. `src/clueGame/dealer.ts:29` — `?place=continent:constructor` and `continent:__proto__` now produce zero playable sets instead of falling back to “Surprise me.” Reproduced with the repository’s profiles. Use `Object.hasOwn` in `regions.ts:322` to reject inherited keys.

SHOULD-CONSIDER:
1. `src/components/globe/GlobeTabs.tsx:12` — Ignore modified arrow keys to preserve browser Back and Forward shortcuts.
2. `src/clueGame/dealer.ts:36–38` — Cache `regionsAsked(usual)` to avoid enumerating the same decks twice during loading.
3. Verify remote freshness before opening the PR. The read-only filesystem blocked fetching. Reviewed `agent/cc-group-mode` at `496dd6dc` against local `origin/main` at `1b26a141`.


## Release

- PR #125, merged as `5b75f8441b872c12a47da579ba9502c852140457`. `origin/main` was still `1b26a141`, so there was no rebase and the final Verification stands.
- **CI:** `check` passed. `e2e` failed twice (https://github.com/kc0588615/phaser-june/actions/runs/53189233224), so it was merged on the owner's rule that this job is advice:
  - First try, 4363 of 4365: the `panel` part's 20 s hint check (issue #122, parked), and "requests: the checks ran to the end: Timed out waiting for the card of a lost round".
  - Rerun, 4440 of 4441: only the hint check. `requests` passed there, and also here on the same commit (124 of 124). Why it timed out the first time isn't known.
- **Deploy:** `deploy critter-connect`, exit 0. Last line: "deploy critter-connect: live at https://critterconnect.org". Log: `/srv/critter-ai/agent-state/missions/cc-group-mode/deploy.log`.
- **Smoke:** `release-smoke.sh`, all OK: `version.txt` is the merge commit, every address answers 200, the website has its new words, both boards are drawn, and `live-check.mjs` passes 1 to 6. Log: `/srv/critter-ai/agent-state/missions/cc-group-mode/release-smoke.log`.
- No content build is needed. Handoff item: H57.

Result: done

## Decisions

- 2027-01-01, Revision. **Amphibian rounds are tuned, though they aren't too hard or too easy.** The reason is what they ask: 2.35 of 4 questions were "where". Only the pick of the five changes, for groups only; no rule's number does. Region questions fall to 0.89 a round at the same difficulty.
- **At most one region question is a target.** An animal that can't make such a five plays its usual one rather than never come up.
- **Birds stay a little harder.** The cause is few witness notes, which is content. For the owner, in the Summary.
- **While a group's round keeps the order back, its board's finds count in no class either.** So the journal and an animal's page say one number.
- **Turtles opens a card like the other groups, and its Play opens the chapter's home.** Its card says that finds from any game count.
- **On the groups tab the globe shows the whole world, without dots, with all finds or the picked group's.** (Must do 8.)
- **No new website screenshots.** It isn't one step.
- 2027-01-01, S1. `GlobeGroup` ties each key to its chapter in its type (the three round groups have none, Turtles has one), so no code can treat Turtles as rounds. The `groups` lap of `deals` runs on both pools, the server's and this repo's profiles, as the lap before it does.
- The bot's `--places europe` now deals from everywhere, as the game does, and a name the game has no rounds for stops it.
- 2027-01-01, S2. `AnimalGame` must be told what is asked (`asked`, null for everywhere and for a chapter's board), so a caller can't forget it and quietly play "Surprise me".
- The E2E's resume lap plays six games in a row, not every pair: each kind of change to or from a group is in it once. Ten took 62 s and repeated the same five kinds.
- 2027-01-01, S3. The checks of a group's round stand in `scripts/e2e/groupRounds.mjs`, called by `groups.mjs`, which would have become too long. The reading of guide and journal labels moved from `deals.mjs` to `scripts/e2e/keptLabels.mjs`, which both parts use; it now also asks that class and order show in the journal where they aren't kept back.
- Only the bird round is loaded again on its end card: each reload costs about 4 s, and `journal` already reloads "Surprise me" and continent rounds.
- For Verification 4: "the two good rounds show" (`averages.mjs`) is now "the 3 good rounds show".
- 2027-01-01, S4. The checks of the globe's groups stand in `scripts/e2e/groupsOnGlobe.mjs`, called by `groups.mjs`, for the reason `groupRounds.mjs` does.
- The list is drawn anew on each tab, from its top. Changing the tab forgets the row that Back would give the focus to, or that row would take it from the tab.
- For Verification 4: "the continent list's heading reads "Pick a continent"" is now "the globe has two tabs over its list, and a first visit starts on Continents".
- 2027-01-01, S5. **The way back to the whole world aims at the size the globe starts with, not at `fitZoom` of the latitude it is over** (§6). `fitZoom` never goes under 1.1, and nearer a pole the same disc has a lower zoom: after Europe the globe would have stayed about half as big again as at the start. It flies only when more than 0.05 too close, so that a tab pressed while the whole world is there doesn't interrupt its turning.
- While the E2E checks the tabs, rows and cards, the globe stands still (reduced motion): drawing it in software took most of that time (185 s, now 72 s for the same checks). What it shows, its turning and its camera have a lap of their own, with motion on. `groups` takes 269 s, still over the aim of 240; the 1280 px pass stays all the same, because dropping it would save about 10 s and its card has a Play button of its own. Running the groups' rounds and the globe's checks side by side was tried, and is twice as slow (774 s).
- 2027-01-01, S6. The glossary's **Animal group** names both uses: the four picked on the globe, and the averages' four, which are the classes (Reptiles for Turtles). In the docs a set of five animals is now "a five", as in the code, so that "group" means an animal group.
- For the Summary: the website's pictures are older than the landing screen this mission changes. They still show "Sign in" and "Anywhere" and 76 animals.
- 2027-01-01, code review. Both MUST-FIX items are real, by reading the code: steps R1 and R2. The SHOULD-CONSIDER items go into the Summary. The third is answered: `origin/main` was fetched just before the review and is still `1b26a141`.
- 2027-01-01, Verification. **Two kinds of check are gone by name, none by content** (Verification 4): the two renamed in S3 and S4, as noted above. 124 kinds are new.
- The full E2E ran its parts one after the other, not side by side: this server has 2 processors, and S5 measured side by side as twice as slow.
- The playtest's bird round ended without a name, because the script skips the last question. It was played again with the same seed for the pictures of its end; both runs are the same, move for move. What the playtest found is older than this mission, so nothing was changed.
- For the release: on GitHub the E2E took 33 minutes on `1b26a141`, and the part `groups` adds about 5. The job's limit is 45.

## Log

- 2027-01-01 13:47 UTC · Baseline: typecheck, lint and 329 unit tests pass; the code is the one cc-units-and-stats verified today (4326/4327, the one failure passed when run again), and the E2E part `deals` passes here (37/37). The brief's counts hold. Mammals play like a continent, amphibians slightly easier, birds harder. Amphibian rounds ask 2.35 region questions of 4. No code changed.
- 2027-01-01 14:01 UTC · Architecture: one `Origin` (continent, group or everywhere) from the address to the finished round; real tabs; a card for every group, Turtles' leading to its chapter. Measured with the bot: picking amphibian fives that don't need regions cuts region questions from 2.4 to 0.9 a round; birds' gap is content, for the owner. Its figures checked against the experiments' output. No code changed.
- 2027-01-01 14:11 UTC · Fable review: APPROVE_WITH_CHANGES, 2 MUST-FIX (what a round is called when a small continent falls back to everywhere; three lines of the `chapter` E2E part that look for `aria-pressed`). Both checked in the code and real; the architect resolves them at Revision, after the other reviews. No code changed.
- 2027-01-01 14:14 UTC · Astra review: APPROVE_WITH_CHANGES, 3 MUST-FIX (a group's round and a "Surprise me" round can share a storage key, so the second isn't counted; a resumed round isn't checked against its group; the asked and the dealt origin, as Fable found). All three checked in the code and real; the first reproduced with seed 132. For the Revision. No code changed.
- 2027-01-01 14:23 UTC · Gemini review: APPROVE_WITH_CHANGES, 1 MUST-FIX (with class known and order kept back, the journal's Mammals header would count finds its orders don't). Reproduced with the real records: 108 of 500 mammal rounds. Its first suggestion is the better fix for Astra's storage key. For the Revision. No code changed.
- 2027-01-01 14:37 UTC · Revision: all five MUST-FIX items resolved in the design (asked and dealt origin; the `aria-pressed` rows; the group's name in the board's seed; a resumed round checked against its group; one count for a class). Measured again on the revised draw: amphibians 0.89 region questions a round, no shared storage key in 2000 seeds a group, continents and "Surprise me" deal the same bytes, balance within the bot's error. Checked against the code and the experiments' output. No code changed.
- 2027-01-01 14:46 UTC · Steps: six steps of work (S1 draw and origin, S2 address, S3 what is kept back and stored, S4 tabs and cards, S5 globe, S6 words and docs), then the final verification; the release's smoke test and the Summary's contents are listed. Two findings while planning: a save with one swapped suspect is dropped today anyway, so the E2E builds a good mixed five instead; smaller groups also need a lower limit than 12 animals, except frogs. Checked that the commands, parts and scripts the Steps name exist. No code changed.
- 2027-01-01 15:03 UTC · S1: one `Origin` from the dealer down, the groups' draw, the bot and the E2E by origin. Continents, "Surprise me" and the chapter deal the same bytes as `1b26a141` (9,156 lines, sets and questions' counts included; the bot's `--deals` too), and the bot's 400 rounds a group equal `final-balance.txt` line for line. Typecheck, lint, 329 tests; E2E `deals,card` 259/259. In 500 games a group, region questions a round: mammals 0.85, birds 1.00, amphibians 0.87; games with more than one: none. `journal` and `panel` only had an option renamed; they run in S3 and at the end.
- 2027-01-01 15:35 UTC · S2: `/explore/?group=mammals|birds|amphibians` plays that group's rounds under its name; an unknown, empty or wrongly written group, and `turtles`, gets a notice with the way to the globe. A saved round comes back only to the game it was dealt for, and only if all its animals are of the group. Typecheck, lint, 329 tests; E2E `groups,deals` 117/117, then `game,chapter,groups` 2719/2719, nothing not reached. The new part `groups` takes 110 s. Looked at a bird round, its menu and the notice at 390 px, light and dark. Artifact `$S/e2e-step/`. Half-done until S3, as planned: a finished group round is stored like a "Surprise me" one.
- 2027-01-01 15:58 UTC · S3: in a group's round the class shows and the order stays hidden when covering or birth is asked; until such a round ends its five count in neither, so the journal's Mammals, its orders and the `Class` row say one number (47 of 52, then 52 of 52). A finished group round keeps `pickedGroup`; no other round does, and a round with a wrong one is dropped. The new checks were run first on the old code: 8 failed, as they should. Then typecheck, lint, 329 tests; E2E `groups,deals,journal` 892/892, nothing not reached. `groups` takes 172 s (aim: under 4 minutes, and S4 and S5 still add to it). Looked at the guide, an animal's page and the journal's Mammals in that round; guide and Mammals in light and dark. Artifact `$S/e2e-step/`.
- 2027-01-01 16:43 UTC · S4: the globe's list has two tabs, Continents and Animal groups, kept on the device. Mammals, Birds, Amphibians and Turtles have a row and a card like a continent's; the card counts the rounds played from it, and Turtles' shows the best badge and leads to the chapter's home. Opening a card puts the focus on its title, Back on its row, continents too. The globe gets no dots on the groups tab and only the picked group's finds. Typecheck, lint, 329 tests; E2E `groups,game,chapter,journal` 3527/3527, nothing not reached, no console errors. `groups` takes 287 s, over the aim of 240: noted in S5. Looked at the groups' tab, Birds' card and Turtles' with gold at 390 and 320 px, and Africa's card, light and dark; Continents' tab at 390 px in light. Artifact `$S/e2e-step/`.
- 2027-01-01 17:31 UTC · S5: opening the groups brings the globe back to the whole world, also in the middle of a flight to a continent, and its label says what it shows there. It was proven first without the code: the two zoom checks and the label's failed. New checks: no dots, no outline, only the picked group's icons, still turning; both tabs and the cards of Birds and Turtles at 320, 390 and 1280 px with axe, light and dark; the groups ask our server and Wikimedia for nothing, with none, one and all found. Typecheck, lint, 329 tests; E2E `groups,requests,game` 1935/1935, nothing not reached, no console errors. `groups` takes 269 s (287 before, with fewer checks). Looked at the globe with Birds picked, the groups' tab at 320 px in light and 1280 px in dark, and Turtles' card at 1280 px. Artifact `$S/e2e-step/`.
- 2027-01-01 17:39 UTC · S6: the website's first step, `README.md`, `CONTEXT.md`, `docs/CLUE_MATCH.md`, `AGENTS.md` and the `playtest` skill name the animal groups, their address and the way to the turtle chapter. For the release, in `$S`: `scripts/live-check.mjs`, `release-smoke.sh`, `handoff-item.md`. `live-check.mjs` says BAD on 1 to 5 on today's live site, and all OK in 40 s on a production build of this branch, whose landing page loads no chapter. Typecheck, lint, 329 tests; `site:build` has both new lines, looked at on 320 and 1280 px. No code of the game changed, so no E2E.
- 2027-01-01 17:43 UTC · Code review (Astra): APPROVE_WITH_CHANGES, 2 MUST-FIX (the globe stays still when the groups tab zooms it out from above zoom 5; `?place=continent:constructor` deals nothing). Both checked in the code and real; added as steps R1 and R2. No code changed.
- 2027-01-01 18:08 UTC · R1: when the groups tab zooms the globe out, the spin's idle pause is counted again, so the globe turns after it. The new check (wheel past zoom 5, wait 4 s, open Animal groups) failed on the old code and passes now. Typecheck, lint, 329 tests; E2E `groups,game` 1823/1823, nothing not reached. `groups` takes 301 s with the new check. Artifact `$S/e2e-step/`.
- 2027-01-01 18:23 UTC · R2: a continent in the address is looked up by its own name only, so `?place=continent:constructor` and `continent:__proto__` deal a "Surprise me" round again, the one the dealer gives for the seed. Both new checks failed on the old code (no board came) and pass now. Typecheck, lint, 329 tests; E2E `groups` 102/102, nothing not reached. Artifact `$S/e2e-step/`.
- 2027-01-01 19:39 UTC · V: everything under Verification passes. Typecheck, lint, 329 tests, build; `live-check.mjs` all OK on the production build, whose landing page loads no chapter; the full E2E, all eight parts, 4441/4441, nothing not reached, no console errors, no failed requests; the website 444/444. One round of each group played from the globe, looked at in light and dark: no fault of this mission. Artifact `$S/e2e-final/`, report `docs/playtests/2027-01-01-animal-groups.md`.
- 2027-01-01 21:03 UTC · Release: PR #125 merged as `5b75f844` and deployed; the smoke test is all OK. CI `check` passed; `e2e` failed on the parked hint check, and once on a timeout in `requests` that passed on the rerun and here. Handoff item H57.

## Summary

**Done: the globe has two tabs, Continents and Animal groups.** You can play Mammals, Birds and Amphibians; Turtles opens its chapter and shows your best badge. Each group has a card like a continent's. Live since 2027-01-01 21:01 UTC (PR #125, merge `5b75f844`), smoke test passed.

**Checked:** E2E 4441 of 4441, the website 444 of 444, and one round of each group played and looked at.
- Artifact: `/srv/critter-ai/agent-state/missions/cc-group-mode/e2e-final/` (`report.json`, screenshots, `run.log`, `site-report.json`). To repeat: `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_TIMEOUT_MIN=110 npm run e2e:fresh` (seed 7).
- The full E2E takes 57 minutes, of which the new part `groups` takes 5.
- Playtest: `docs/playtests/2027-01-01-animal-groups.md`.
- Continents, "Surprise me" and the turtle chapter deal as before: 9,156 lines of deals are the same, byte for byte, as on `1b26a141`.

**How each group plays** (the balance bot, 400 rounds each; "reader" is a player who swipes at random):

| | Careful: found, moves left | Reader: found, moves left |
|---|---|---|
| Mammals | 99%, 19.7 | 98%, 15.2 |
| Birds | 98%, 17.5 | 93%, 12.1 |
| Amphibians | 99%, 20.3 | 98%, 16.3 |
| Five continents | 99 to 100%, 18.6 to 19.4 | 95 to 97%, 13.8 to 15.6 |

**For you to know or decide:**
1. **Birds are a little harder,** because they have few witness notes: 2.2 possible notes a bird, against 6.5 to 8.4 on continents. 13% of bird rounds have none, and a careless player runs out of moves in 42% of those. Choosing the five birds by shared signs would give 2.6 notes at best, leave 3% without one, and win about one point of finds. The cure is more signs on birds, which is content.
2. **Amphibian questions come back soonest:** there are only 15 amphibians. The same five with the same questions come back at about round 13 of a sitting (round 10 before the tuning). About one question of four is shared with the round before.
3. **Amphibian rounds were tuned to ask less "where":** 0.89 region questions a round instead of 2.35, at the same difficulty. Only which five animals meet has changed, and only in groups.
4. **Smaller groups:** a group needs 12 animals, so only frogs (12 animals, 9 different fives) could come now. Carnivores (11; 9), game birds (8; 6) and even-toed hoofed animals (6; 2) need more animals or a lower limit, which is your choice. Each is one more row in `GROUPS`, by order; `spoilers.ts` must then hide neither class nor order.
5. **The website's pictures still show the old landing screen:** "Sign in", "Anywhere" and 76 animals. `npm run site:shots` takes all of them in one command, but each then needs a look, so it isn't one step. The website's words are new.

**How it works:**
- **Addresses:** `/explore/?group=mammals`, `birds` or `amphibians`, with `&seed=` if you like. A wrong name gives a notice with the way to the globe.
- **The globe on the groups tab:** the whole world, no continent dots, all your finds; with a group picked, only that group's.
- **What is counted where:** a group's card counts the rounds started from it, so the journal's "Birds" can be higher. Turtles' card counts finds from any game, and the chapter's rounds.
- **During some mammal rounds** the order is hidden. The five on the board then count in no class either, and come back when the round ends.
- **If the release is taken back,** the older build reads a group's round as a "Surprise me" round. Nothing is lost.
- No content build is needed.

**Left open:**
- From Astra's code review, not done: the tabs also react to an arrow key pressed with Alt or Ctrl, which can get in the way of the browser's Back and Forward; and the dealer works out a group's question decks twice while loading. Its third point, a fresh `origin/main`, was checked.
- From the playtest, older than this mission: Darwin's Frog says No to "fresh water" and Yes to "wetlands (rivers, lakes, marshes)". Both follow the Red List, but the words clash. At 320 px "North America" is cut short in the list.
- **On GitHub the `e2e` job failed twice, and it was merged anyway** (https://github.com/kc0588615/phaser-june/actions/runs/53189233224). Both times the `panel` part's hint check (issue #122, parked). The first time also `requests`: it waited in vain for the card of a lost round. It passed on the rerun and here, so it comes and goes; the cause isn't known. Look at it if it comes back.
- The `e2e` job now takes 40 minutes on GitHub, and its limit is 45. The next mission that adds checks should split the job or raise the limit.
