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
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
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

- 2027-01-01 13:47 UTC · Baseline: typecheck, lint and 329 unit tests pass; the code is the one cc-units-and-stats verified today (4326/4327, the one failure passed when run again), and the E2E part `deals` passes here (37/37). The brief's counts hold. Mammals play like a continent, amphibians slightly easier, birds harder. Amphibian rounds ask 2.35 region questions of 4. No code changed.

## Summary
