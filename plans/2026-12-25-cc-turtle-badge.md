---
mission: cc-turtle-badge
project: critter-connect
branch: agent/cc-turtle-badge
status: active
started: 2026-12-25 19:32 UTC
---

# Mission: Critter Connect turtle chapter, three rounds, match game, badges

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


<!-- Started by the lead for the owner ("yes ... claude can start and implement", 2026-12-25):
     mission start critter-connect /srv/critter-ai/agent-state/missions/briefs/2026-12-25-cc-turtle-badge.md -->

### Goal

Rework the live turtle chapter (`/explore/?chapter=turtles`, mission cc-chapter-turtles, `f67de2cd`) into: guess, learn, use it, prove it. One sitting shows all 11 turtles.

1. **Round 1, tortoises:** board of Pancake, African Spurred, Radiated, Floreana, Spiny Hill (the one non-tortoise; star lines like Pancake and Radiated).
2. **Round 2, water turtles:** Blanding's, Big-headed, Pig-nosed, Spiny Softshell, Spiny Hill.
3. **Round 3, look-alikes:** Yangtze Giant Softshell, Pig-nosed, Spiny Softshell, Spiny Hill, Pancake (pig noses, flat shells, spines, star lines). Builds on rounds 1 and 2.
- **Never Floreana and Pinta on one board.** Show them side by side as twins (primer and review of round 1); Pinta is met there and is in the final match. Design may swap other board members for fairness, with the reason recorded.
- **Before each board, a primer:** the board's five photos, each with its one difference. Readable in about 10 seconds, one tap to start. It gives the player context; it doesn't say which is the mystery.
4. **After each round, win or lose, a review of all five:** the primer's cards again, plus what each is easy to confuse with, and the mystery beside its closest look-alike.
5. **Final match:** all 11 to their traits, two screens (tortoises, water turtles). Player places all on a screen, then submits. Misses are shown after.
6. **Badge "Turtle Expert"**, by number right out of 11 on that attempt: **Bronze 7+, Silver 9+, Gold 11.** Below 7, no badge. Retake any time, shuffled, without replaying rounds; the best badge is kept.

### Starting signatures (owner saw these)

- Pancake: flat, bendy shell; squeezes into rock cracks
- African Spurred: spurs on back legs; bathes in mud
- Radiated: yellow head; Madagascar
- Floreana: Floreana Island; first Galápagos tortoise driven extinct
- Pinta: Pinta Island; Lonesome George
- Blanding's: hinged bottom shell that closes up; spotted belly
- Spiny Softshell: small spines on front of soft shell; stripes
- Spiny Hill: sunburst spikes around shell; stubby tail
- Big-headed: huge head it can't pull in; very long tail
- Pig-nosed: flippers like a sea turtle's
- Yangtze: giant freshwater turtle

### Owner's decisions (2026-12-25)

- Names stay visible everywhere. A name that hints at the answer is fine: that is deduction.
- Three badge levels, so there is a reward and something to improve. Thresholds as in Goal 6.
- **Gemini writes the text** (below).

Critique the owner asked for: `/srv/critter-ai/agent-state/reviews/2026-12-25-turtle-idea/response.md` (ideas only; this brief decides).

### Scope

In:
- The above, replacing the five-round run, its hearts and the three-question quiz.
- `/review/?chapter=turtles`: the reviews, the match and the best badge.
- A turtle goes into the journal once its review is shown. Badge saved on the device only.
- Chapter file and check (`src/clueGame/chapters.ts`) carry the rounds and signatures. E2E, `CONTEXT.md`, docs.

Out:
- Home page, other chapters, place question, new species, look-alike duels (later idea).
- Content: no profile edits, content build or database writes.
- Board, 30 moves, gem rules, continent mode.

### Text copy by Gemini (owner, 2026-12-25)

"Claude can start and implement, but Gemini should replace the text using its judgement at the end."

- Build with working draft text, all of the chapter's player-facing copy in one place (the chapter file or one beside it), so it can be swapped whole.
- **A step near the end**, after the screens work and before the code reviews: Gemini 4 Neon rewrites every player-facing line of the turtle chapter (primers, review cards, signatures, round lines, match, badges, buttons, empty and error states, image descriptions). Not profile content, not continent mode.
- From the mission's state folder, with the whole prompt inline (current text with ids, where each shows, its space limit, and the quoted source each factual line rests on):
  `agy -p "$(cat <prompt-file>)" --output-format json --model gemini-4-neon-high --mode plan </dev/null`
  Save prompt and reply there.
- Apply Gemini's text **as written**. Its judgement decides wording and tone; Claude doesn't polish it.
- A line that says more than its source, fails the chapter check, breaks a test of meaning or doesn't fit goes back to Gemini with the reason. Claude never writes the replacement.
- A signature Gemini words must still be true and sourced; which trait it is may change only if the new one is sourced and the check passes.
- Gemini unavailable: retry in a later session; if only that is left, handoff item and `MISSION_BLOCKED`. Don't release with Claude's text.
- Summary: a before/after table of the lines, in the plan.

### Prove first (design stage)

Each of the three sets must have questions that tell all five apart and are fair under "a missing sign never means no". Tortoises are the hard case (Floreana and Pinta share nearly everything). The current "every set asks fresh water" rule goes. If a set can't be done fairly, add a handoff item and end `MISSION_BLOCKED`; don't invent facts.

### Definition of done

- Typecheck, lint, `npm test`, build, `npm run e2e:fresh` pass; artifact in this mission's state folder.
- E2E: each primer shows before its board and a reload doesn't repeat or skip a step; won and lost rounds both reach their review; match by keyboard and at 390×844; each badge level and no badge; a better retake replaces the badge, a worse one doesn't; reload keeps the step; old `?place=` and `?seed=` links work; a player with saved progress from the old chapter gets no error.
- Still no leak of what a player has found (M29 fix holds).
- After deploy, both addresses answer 200 and the flow can be played live.
- Handoff item asking the owner to play it on their phone.

### Rules

- Every line a player reads needs a source that says it. Look at each photo a question depends on. A signature that can't be sourced: replace it, and say so.
- WCAG 2.2 AA and `GUI.md`. Board size first. Nothing about a player leaves the device.
- Release with no home-page link, as before.

### Outside reviews

As cc-chapter-turtles: Astra and Gemini review the design and the finished code (after `## Code review (Astra)`, `gemini-review --code origin/main <plan>` under `## Code review (Gemini)`). Don't release without both: Astra out of usage: `MISSION_WAIT_ASTRA`; other failure: retry later, and if only that is left, handoff item and `MISSION_BLOCKED`.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

2026-12-25, branch `agent/cc-turtle-badge` `a688c9c4` = `origin/main` `f67de2cd` + this plan. `$S` = `/srv/critter-ai/agent-state/missions/cc-turtle-badge`.

- `npm install` clean. No migration: the repo has none, and the mission does no DB writes. `.env.local` points at live `phaser_june` (read only here).
- `npm run typecheck` 0; `npm run lint` 0; `npm test` 402 pass, 0 fail, 1 todo (tracer, known limit); `npm run build` 0. `npm run content -- check` 0: 117 species, 0 errors; turtles 11 of 11, 14 sets, 0 problems. Logs `$S/baseline-{typecheck,lint,test,build,content-check}.log`.
- `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh`: 1827/1827 checks, seed 7. Artifact `$S/baseline-e2e/` (`report.json`, screenshots, `run.log`).
- **E2E time:** 22.2 min here, and CI stops the job at 30. Chapter block 213 s, requests block 128 s; the rest is the continent game. New checks replace the old chapter's, so keep them near that. It runs alone: 2 CPUs, and it times loads.
- **For the design, E2E speed:** it runs as one piece. Consider a switch that runs one part (game, chapter, requests), so a new check can be tried in minutes. Run parts side by side only if 2 CPUs carry it and the timed loads stay alone. Every full run still covers every part.
- **Load, median of 3** (x1 / x4 CPU): Anywhere 2259 / 5250 ms, chapter 1226 / 3841 ms, `checkChapter` 85 / 308 ms.
- **The brief's three boards with today's dealer** (`node $S/scripts/run.mjs $S/scripts/sets-probe.ts`, 0.3 s, from `db/content/`, no database; log `$S/baseline-sets.log`). All three deal a deck of four that tells the five apart. Whether each question is *fair* is the design stage's to prove, photo and record.

  | Round | Splits | Deck dealt today |
  |---|---|---|
  | 1 | 8 | `diet:mixed`, `system:freshwater`, `habitat:marine`, `region:north-africa` |
  | 2 | 6 | `diet:insects`, `habitat:forest`, `habitat:grassland`, `region:east-asia` |
  | 3 | 5 | `diet:insects`, `system:marine`, `habitat:forest`, `region:southeast-asia` |

  To check: no deck asks about a shell, nose, neck or leg, because `questionGroups` asks traits only (signs come as witness notes), so the primers' differences aren't what the board asks. `habitat:marine` is yes for Radiated alone; round 3 has 5 splits for 4 clues, and `system:freshwater`/`region:east-africa` there only sets Pancake apart.
- **Live before the change:** `version.txt` = `f67de2cd`; `/explore/?chapter=turtles` and `/review/?chapter=turtles` 200, so the release smoke must check content, not only status.
- **To reuse:** `/srv/critter-ai/agent-state/missions/cc-chapter-turtles/live-run.mjs` plays the old flow on a production build; it imports `cdp.mjs` from the `cc-chapter-turtles` worktree, so copy it to `$S`, point it here and rewrite its steps.
- Disk 4.2 GB free.

## Architecture

`$S` = `/srv/critter-ai/agent-state/missions/cc-turtle-badge`. Paths are from the repo root. Source sentences below were read in the saved copies from the clue audits (`cc-clue-verify/sources`, `sign-audit/sources`, `cc-clue-design/sources`), not reopened live today.

### Fairness: the mission can continue

**Bar.** (1) All five suspects have a record for the question. (2) Every yes and every no comes from a cited page; a no only from a complete or exclusive trait, never from a missing sign. (3) No page the game itself cites contradicts a shown answer. (4) The four answers leave one animal, whichever of the five is the mystery.

| Board | Verdict | Deck (authored) | Clean decks found |
|---|---|---|---|
| 1 Pancake, Spurred, Radiated, Floreana, Spiny Hill | Fair, as briefed | `system:freshwater`, `habitat:marine`, `region:east-africa`, `region:west-africa` | 21 of 518 |
| 2 Blanding's, Big-headed, Pig-nosed, Softshell, Spiny Hill | Fair, as briefed | `habitat:grassland`, `region:usa-canada`, `region:southeast-asia`, `region:east-asia` | 11 of 87 |
| 3 Yangtze, Pig-nosed, Softshell, Spiny Hill, Pancake | **Not fair as briefed: swap Spiny Hill for Blanding's** | `system:freshwater`, `diet:insects`, `habitat:grassland`, `region:melanesia` | 0 of 176; after the swap 142 of 451 |

Y = yes, – = no, in deck order:

| Round 1 | water, coast, E Africa, W Africa | Round 2 | grass, USA/Canada, SE Asia, E Asia | Round 3 | water, bugs, grass, New Guinea |
|---|---|---|---|---|---|
| Pancake | – – Y – | Blanding's | Y Y – – | Yangtze | Y – – – |
| Spurred | – – Y Y | Softshell | – Y – – | Pig-nosed | Y – – Y |
| Radiated | – Y Y – | Big-headed | – – Y Y | Softshell | Y Y – – |
| Floreana | – – – – | Spiny Hill | – – Y – | Blanding's | Y Y Y – |
| Spiny Hill | Y – – – | Pig-nosed | – – – – | Pancake | – – Y – |

- **Proof:** `node $S/scripts/run.mjs $S/scripts/fair-final.ts` (no database) → `$S/fair-final.log`: every deck, the 18 contradicted or doubtful answers with their sentences, each animal's row and page behind each yes and no, and who is left for each of the 15 mysteries (always one). `$S/fair-probe.log` has the same for every question that splits a board.
- **Why round 3 needs the swap.** Two questions separate Spiny Hill from Yangtze, and our own sources contradict both:
  - Forests: Pancake's recorded no, against CRM 5.107 "on gently sloping Brachystegia forested hillsides"; Pig-nosed's no, against CRM 5.009 "the delta and its flooded forests".
  - East Asia: Yangtze's no, against the Red List "Native, Possibly Extinct: China" (and its name).
  - Blanding's keeps the round's point (a domed, closing shell among flat, soft ones) and shares North America and spots with Softshell. All 11 are still met: Yangtze in round 3, Pinta as Floreana's twin.
- **Radiated and the coast** (yes) is odd but true: Red List, habitat 13.3 Coastal Sand Dunes (marginal), "also on the sandy dunes close to the coast". It is the only clean way to part Radiated from Pancake: rocks fail on CRM 6 (*Pyxis* "do not tend to utilize rocky areas like A. radiata does"), diet on "known to ingest animal matter". Review 1 explains it in one line.
- **Map answers** agree with the countries on each animal's Red List page. Madagascar counts as East Africa and Indonesian New Guinea as Oceania, as everywhere in the game (`regions.ts`).
- **Not checked:** bar 3 covers the pages saved by the audits (all 11 Red List pages, the ADW, monograph, zoo and Wikipedia pages quoted here). Some papers the profiles cite have no saved copy, such as Butler and Graham 1995, Nambinina 2022 and COSEWIC on Softshell, so an objection there would be missed.
- **Shell, nose, neck and legs:** accepted as is. A deck asks where and how the five live; the looks come from the primer, and the witness notes and field guides use the same signs (star lines, flat shell, yellow legs, pig nose). A sign question can't be fair, because a missing sign never means no.

### Findings

1. **Today's dealer deals contradicted answers** (`animalBoard.ts:165`, called at `:402`). It ranks decks by variety and can't know about the sentences above. For the three boards it deals `diet:mixed`, `habitat:marine`, `region:north-africa`; `habitat:forest`; `system:marine`. Fix: authored decks, checked.
2. **`proofOf` can't prove a map question** (`chapterRules.ts:27-47`). `region:` is derived from `country:` rows, whose source has no url, so it returns null and the check would close the chapter. Fix: in `proofOf` only, a `region:` or `country:` tag is proved from the animal's `country:` rows (a complete list), credited to its Red List page, which has a citation for all 11.
3. **Rounds, trail and hearts are welded together for a chapter** (`useAnimalSession.ts:105-111,290-296`; `AnimalSheets.tsx:602,711-716,758-773,837`; `AnimalGame.tsx:556-562,588-589`). A chapter round needs a given board, no hearts and no next round. Fix: the game takes an optional ready-made board and knows nothing else about chapters (SRP).
4. **The resume guard would take a wrong board** (`useAnimalSession.ts:130-131`, `animalBoard.ts:275`). It compares rows, never which questions were dealt. Fix: a chapter save resumes only with the same seed, suspects, mystery and question tags.
5. **The journal can't hold an animal that was met but not found** (`journal.ts:87-91` drops `timesSolved <= 0`; `JournalSheet.tsx:87` prints `×n / best n moves`). Fix below.
6. **Two owner signatures aren't exclusive** and three aren't visible: see Signatures.
7. **Floreana has no photo** (`19-floreana-giant-tortoise.json`). Its cards need a no-photo state.
8. **Copy is spread over data and four components** (`chapters.ts`, `ReviewScreen.tsx`, `QuizQuestion.tsx`, `chapterRules.ts:207-211`, `ChapterNotice.tsx`), so Gemini couldn't swap it whole.
9. **Correction to the brief's premise:** a new row in `db/content/citations.json` needs no content build; the server bundles the file (`docs/CONTENT_SOURCES.md:7,180`). None is needed here anyway: every page used below has its citation (`$S/signatures-probe.log`).

Fine as they are: `pictures.ts` and the M29 rule, `getJson`, `deviceStorage`, `StepHeading`, `SourceList`, `PhotoCredit`, `lineSources`, the session reducer, the board, `ANIMAL_RULES` (no version bump, so continent saves survive).

### Signatures

One signature per animal, used in the primer, the review and the match, so a player meets the same trait three times. All 11 are provable by a record tag plus a page.

| Animal | Verdict | Trait (facts, not final words) | Rests on | Photo shows it? |
|---|---|---|---|---|
| Pancake | keep | flat, bendy shell; squeezes into rock cracks | `flat_shell`, `crevice_hider`; Red List "a flat and pliable shell"; "utilize rock crevice microhabitats" | low, broad shells beside rocks; not the bend |
| Spurred | **adjust**: drop mud | spurs on its back legs | `leg_spurs`; ADW *Geochelone sulcata* "On the rear legs, there are spurs" | no: spurs can't be made out |
| Radiated | **replace** the head | wild only in Madagascar | `country:mdg`, `spiny_forest`; ADW "only occur naturally in the extreme southern and southwestern part of the island of Madagascar" | place, so no. The head looks mostly black here (ADW: yellow with "a variably sized black patch"), so "yellow head" would seem wrong |
| Floreana | keep | first Galápagos tortoise driven extinct; Floreana Island | `floreana_island`; galapagos.org "the first Galápagos tortoise species driven to extinction" | no photo. Don't say no tortoise lives there now: descendants were released in February 2026 |
| Pinta | keep | the last one was Lonesome George; Pinta Island | `pinta_island`; Red List "the last known Pinta Tortoise, Lonesome George … on 24 June 2012" | yes: it is him |
| Blanding's | **adjust** | bright yellow throat; bottom shell shuts tight | `throat_patch`, `hinged_shell`; ADW "bright yellow color on the ventral portion of their throats"; "plastrons can close completely" | throat yes; belly and hinge no |
| Softshell | **adjust**: drop stripes | small spines on the front of a soft shell | `shell_spines`; MDC "small bumps or spines on the front of the upper shell"; ADW "soft, flat, rounded carapaces" | no: soft shell, spots and tube nose show |
| Spiny Hill | **adjust**: drop the tail | spikes all round the shell's edge, clearest when young | `spiky_shell`; Wikipedia "its spiky-edged carapace", juveniles' serrations "decrease in size"; NParks "become worn and obscured" | no: an adult |
| Big-headed | keep | head too big to pull in; very long tail | `huge_head`, `long_tail`; ADW "cannot be withdrawn into its shell" | both |
| Pig-nosed | keep | front flippers like a sea turtle's | `flippers`; ADW "similar appearance to those of sea turtles" | yes |
| Yangtze | **adjust** | one of the **world's** largest freshwater turtles | `giant_turtle`; Turtle Conservancy "one of the largest species of freshwater turtle in the world" | size can't be judged |

**Cross pairs** on each match screen (tags checked by probe; words by reading):

- Mud: the San Diego Zoo page cited for both Galápagos tortoises has "mud wallows" too. Dropped.
- Hinge: Wikipedia on Spiny Hill, "a hinge forms in the female turtle's plastron". So a hinge alone fits two; "shuts tight" and the yellow throat fit one.
- Spines: Softshell and Spiny Hill both have them. Both lines must keep the difference (soft and front; all round and hard).
- Short tail: ADW gives Pig-nosed "short tails". Dropped. Stripes: young Spiny Hill has a "black striped" underside. Dropped.
- Size: Wikipedia calls Softshell one of the largest "in North America", so Yangtze's line must say the world.
- Star lines fit Pancake, Radiated and Spiny Hill; yellow legs fit Spurred and Radiated. Never signatures, only look-alike lines.
- **Unverified:** no page says that no other animal here has leg spurs or shell spines; the records just hold none. Acceptable, since the match asks which animal the trait belongs to and never states a no.

**Look-alikes** (review): each card names one animal and the sign they share, proved yes of both, then its own signature.

- Round 1: Pancake–Radiated and Radiated–Pancake (`star_pattern`), Spurred–Radiated (`yellow_legs`), Spiny Hill–Radiated (`star_pattern`), Floreana–Pinta (`giant_tortoise`, `one_island`).
- Round 2: Blanding's–Softshell (`spots`), Big-headed–Spiny Hill and back (`forest_streams`), Pig-nosed–Softshell and back (`snorkel_nose`).
- Round 3: Yangtze–Pig-nosed and back (`pig_nose`), Softshell–Yangtze (`flat_shell`), Blanding's–Softshell (`spots`), Pancake–Softshell (`flat_shell`).

### Target design

#### Flow and state

```
/explore/?chapter=turtles          /review/?chapter=turtles
 primer 1 → board 1 ─(won or lost)→ review 1 ─┐
 primer 2 ←───────────────────────────────────┘ … review 3 → match 1 → match 2 → badge (home)
                                                                ↑__________retake_______|
```

- **Who hosts what.** `/explore/` hosts primer and board: the primer introduces the board and shares its address. `/review/` hosts reviews, match and badge, as the brief says.
- **One record**, `sessionStorage['cc:chapter']`, written by `savedRun.ts`:
  ```ts
  interface ChapterRun { v: 1; chapter: string; seed: number; at: number; match: Match | null }
  ```
  `at` counts finished steps: `3 * round + 0 | 1 | 2` is primer, board, review; `3 * rounds` means the rounds are over. Everything else is worked out: the mystery from `seed` and round, the score from `match`.
- **Where truth lives:** step and match in the run; the board mid-round in the existing `cc:explore:game` slot; best score in `localStorage`; journal as today.
- **Moving on.** One pure `advance(run)` moves `at` by one. A button that changes page writes the run, then `router.replace`s. So nothing is requested before the tap, Back leaves the chapter instead of replaying a step, and the link or Forward returns to the saved step.
- **Wrong page for the step:** `/explore/`, when the run is at a review or past the rounds, replaces itself with `/review/`. `/review/` never redirects: at a primer or board step, or with no run, it shows the badge home with "Back to round n" or "Play". One-way, so no loop.
- **Reload** reads the same step. A reload mid-board restores the board; on the round-end card it restores the card (`recordedRound` already stops a second journal entry).
- **Continent game in the same tab** overwrites the board slot: the chapter deals the same round again from its seed, with no primer. No error.
- **Second tab:** its own run; journal and best score merge on write.
- **`?seed=N` with a chapter** names a run: the tab's run continues if it has that seed, else a new one starts with it. It must be saved now, because a run spans two pages. `?place=` and `?seed=` without a chapter don't change.
- **Old saves:** the old review and done-list keys (`cc:review`, `critter-connect:chapters-done:v1`) are never read again. An old five-round board fails the guard in finding 4 and is dropped quietly. A run that doesn't fit (`fitRun`: version, chapter, whole numbers, range, match shape) starts at primer 1.

#### Board

- `newAnimalRound` takes optional `questions`; with them it builds the deck by tag (`clueFor`, shared with `questionGroups`) and throws if a suspect has no record. `dealClues` stays for continents.
- `AnimalGame` and `useAnimalSession` take an optional `ChapterBoard`: save key, seed, `{ suspects, mysteryId, questions }`, round n of m, its few texts and `onReview`. With it: no hearts, no trail box, no "You lost a heart", "Round 1 of 3" where the trail count is, and one button to the review, won or lost. How to play leaves out the hearts line.

#### Match and badge (`chapterMatch.ts`, pure)

```ts
interface Match { seed: number; placed: Record<string, string>[]; handedIn: number }  // per screen: animal → whose trait
newMatch, matchOrder(chapter, match, screen), place(match, screen, trait | null, animal), isFull, handIn, score, misses, badgeFor
```

- **Placing:** tap a trait, then tap its turtle. Tapping a filled turtle with nothing picked takes its trait back; a trait placed again moves. All are real buttons in reading order, so Tab and Enter do everything and nothing needs dragging. A live line says what was placed and how many are left. The picked trait shows by more than colour and isn't saved.
- **390×844:** photos three across above the trait list; each filled turtle shows its trait's number. It should fit without scrolling; the E2E measures it. Smaller screens scroll, with the submit button in a fixed footer.
- **Submit** is enabled when the screen is full and can't be undone. Misses show once, after screen 2: photo, name, its own trait, and what the player chose.
- **Scores that can happen:** each trait is used once, so one slip costs two, and 10 is impossible. Silver is 9 exactly; the copy says "2 more for Gold", never "1 more".
- **Badge:** thresholds are chapter data (7, 9, 11). On the last hand-in the page first writes `max(stored, unsaved, this score)` to `localStorage['critter-connect:chapter-best:v1']` (`{ turtles: 9 }`), then the run. It stores the score, not the level, so it can only rise. A crash between the two writes leaves the last screen ready to submit again.
- **Retake** makes a new match seed, so both orders reshuffle. It is offered at the badge home at any time, even without playing the rounds.

#### Journal and leaks

- When a review shows, `useJournal.meet(species[])` adds its five, plus Pinta in round 1, if absent: `{ timesSolved: 0, bestMoves: null }`. Zero finds goes only with a null best; `toEntry` drops any other mix, so the existing test holds. Merging treats null as "no best", and a later find fills it in. A find still records at the board's end, as today.
- The sheet's row reads "Met in a chapter", and its header "n of m animals in your journal". The globe counts them too, since they are in the journal.
- **Leaks:** both pages ask for all the chapter's photos at one size (330 px), in chapter order, on load, whatever the step. Cards only draw them. Moving from board to review looks the same to the server won or lost. The match, badge and journal ask for nothing.

#### Copy

- **`src/clueGame/turtles.copy.json`**: flat `id → text`, every player-facing line of the chapter (about 75): signatures, look-alikes, photo descriptions, titles, buttons, badge and notice lines. No text elsewhere in chapter code.
- **`chapterCopy.ts`**: for each id its place, character limit and slots (`{name}`, `{n}`); for a factual line also its facts, from the chapter. `copyLines(chapter)` lists them all; `copyProblems` checks them. Limits: signature 60, look-alike 110, button 24, title 40, photo description 120.
- **Gemini step** (mission scripts in `$S/scripts/`, not the repo): `copy-prompt.ts` prints id, current text, place, limit, slots and the quoted sentences from `copyLines`. `copy-apply.ts` takes the JSON reply, runs `copyProblems`, writes the file and prints the before/after table. A failing id goes back with its reason; nobody edits the text.
- **What the check still proves afterwards:** every id present and none extra, within its limit, slots intact, plain text, and each factual line contains one of its key words (`head`, `flipper`…), which catches swapped lines. The facts live in `chapters.ts` and are proved as before. Whether the wording says more than its quote needs a reader: the step reads each factual line against its quote, and both code reviews get the table.

#### Chapter data and check

```ts
interface Facts { claims: Claim[]; pages: string[]; words: string[] }
interface ChapterAnimal { species: string; signature: Facts; photo: { page: string; shows: string } | null }
interface Round { animals: string[]; questions: { tag: string; yes: string[] }[]; twins?: [string, string];
                  lookAlikes: Record<string, { like: string; shared: string[] }>; note?: Facts }
interface Chapter { key; animals: Record<string, ChapterAnimal>; rounds: Round[]; match: string[][];
                    badges: { level: 'bronze' | 'silver' | 'gold'; least: number }[]; apart: [string, string][]; sources; copy }
```

`checkChapter(chapter, pool, book)` returns problems; any problem shows "being updated" on both pages, as today. It fails when:

- a round hasn't the rules' number of suspects and questions, repeats one, or two questions share a face;
- `proofOf` doesn't prove every answer, or an answer differs from the authored `yes` list. This pin closes the chapter if a content change flips an answer nobody has checked against the sources;
- the four questions don't tell the five apart;
- an `apart` pair (Floreana, Pinta) shares a board, or `twins` isn't one on the board and one off it;
- a signature or shared sign isn't proved, or another animal on the same match screen holds a signature's sign;
- the rounds with twins, or the match screens, don't cover every animal exactly as listed; badge thresholds don't rise or gold isn't the total;
- a page lacks a citation or quote; a photo isn't the one described or lacks credit, licence or page; `copyProblems` isn't empty.

#### Files

| | File | Job |
|---|---|---|
| Add | `src/clueGame/turtles.copy.json`, `chapterCopy.ts` | the words; their rules |
| Add | `src/clueGame/chapterRun.ts`, `chapterMatch.ts` | steps and mystery; match, score, badge (pure) |
| Add | `src/components/ExploreScreen.tsx` | `?chapter=` → `ChapterPlay`, else `AnimalGame` |
| Add | `src/components/chapter/`: `ChapterPlay`, `Primer`, `RoundReview`, `FinalMatch`, `BadgeHome`, `ChapterCard` | one screen or card each |
| Add | `src/components/chapter/`: `useChapter.ts`, `savedRun.ts`, `useBestScore.ts` | load, check and photos; the run; the best score |
| Change | `chapters.ts`, `chapterRules.ts`, `animalBoard.ts`, `journal.ts` | data; proof and check; `questions`; `met` |
| Change | `useAnimalSession.ts`, `AnimalGame.tsx`, `AnimalSheets.tsx`, `savedGame.ts` | `ChapterBoard` in, chapter code out |
| Change | `useJournal.ts`, `JournalSheet.tsx`, `ReviewScreen.tsx`, `ChapterNotice.tsx`, `pages/explore.tsx` | `meet`; met row; picks the step's screen; copy; screen |
| Change | `scripts/content.ts`, `Privacy.tsx`, `CONTEXT.md`, `AGENTS.md`, `docs/CLUE_MATCH.md`, `docs/CONTENT_SOURCES.md`, playtest skill | same facts, new flow; terms Primer, Signature, Final match, Badge |
| Delete | `QuizQuestion.tsx`, `savedReview.ts`, `useChaptersDone.ts`, `openChapter.ts` | |
| Delete in place | `chapterSets`, `CHAPTER_DEAL`, `chartCell`, `readSources`, `questionSources`, `quizAnimals`, `questionOrder`, `optionsOf`, `foundIn`, `roundLine`, `Decider`, `QuizQuestion`, `lesson`, `points`, `chart`, `quiz`, `groupNoes`, `hasOpenRun`; four citation entries nothing cites any more (ADW Testudinidae and Emydidae, San Diego Zoo turtle-and-tortoise, Indiana DNR) | |

#### Tests

- **Unit** (`chapters.test.ts` rewritten, `journal.test.ts` extended). Failure list first, then the tests, then code: the check's list above, `fitRun` on corrupt input, `advance` never skipping, `place` moving a trait, badge at 6, 7, 8, 9 and 11, best score never falling, journal merges with `met`.
- **E2E**, `scripts/e2e/chapter.mjs` rewritten, within today's 213 s for the block. Boards end fast by naming the mystery (right for a win, wrong for a loss); real gem play stays covered by the continent game.

  | Definition of done | How |
  |---|---|
  | Primer first; reload neither repeats nor skips | one full run at 390×844, reloading at every step kind; axe on each new screen |
  | Won and lost both reach review | round 1 lost, rounds 2 and 3 won; journal holds 6, 10, then 11 |
  | Match by keyboard and at 390×844 | first match by Tab and Enter only; later ones by touch, with a no-scroll check |
  | Each badge and none; better replaces, worse doesn't | attempts scoring 6, 7, 9, 8, 11, 9, checking stored and shown best; the order changes |
  | Old links | `?place=`, `?seed=`, and `?chapter=turtles&seed=` |
  | Old and corrupt saves | an old five-round save, `cc:review`, done list, broken `cc:chapter` and best score: no console error |
  | No leak | `requests.mjs`: same request list and order for won and lost, no badge and gold, each step |
  | Unfair deck can't open | a pool with one answer flipped shows the notice on both pages |

- **Parts switch:** `E2E_PARTS=game,chapter,requests` (default all; unknown part throws; `report.json` records it). Always one at a time, since loads are timed. Final Verification and CI run all.
- **Release smoke:** copy the old `live-run.mjs` to `$S/live-run.mjs` and rewrite it: both addresses 200, primer names the five, then the whole flow to a badge in a fresh profile.

### Rejected alternatives

- Constrain the dealer to a proven list: a content change could quietly pick another deck; fixed decks are simpler to read, check and test.
- Ask about shells or noses: open signs can't give a no.
- Keep Spiny Hill in round 3 with the forest question: shows two answers our sources contradict.
- `habitat:rocky` in round 1: fits Pancake nicely, but Radiated's no is contradicted.
- A "Madagascar?" question: clean, but needs a new question type in shared game code.
- Everything on one page: simpler state, but the brief gives reviews, match and badge to `/review/`.
- `localStorage` for the run: outlives the sitting and lets two tabs fight over a step.
- Native selects for the match: least code, but hides the traits a player must compare.
- Misses after each screen: another state for little gain.
- Storing the badge level: a score merges with `max` and survives a threshold change.

### Decisions the owner may revisit

1. Blanding's instead of Spiny Hill in round 3.
2. Signatures changed for Spurred, Radiated, Blanding's, Softshell, Spiny Hill and Yangtze.
3. Round 2 has three map questions: every deck with fewer shows a contradicted answer.
4. The match is open without playing the rounds first.
5. Met turtles count in the journal and on the globe, marked "Met in a chapter".
6. Floreana's cards say there is no photo, beside Pinta's.

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Round 3's deck shows an answer its own cited page disputes.** `diet:insects` is yes for Blanding's, and that row cites ADW, whose Food Habits opens "Blanding's turtles are omnivores, but half of their diet consists of crustaceans" (saved copy, `cc-clue-verify/sources/adw/`). That is the kind of objection that ruled out Big-headed's diet answers, and it is missing from the 18 in `fair-final.ts`. With Blanding's `diet:insects` and `diet:mixed` added there, 59 of 451 decks stay clean on the swapped board (rerun, no database), all with two or more map questions, for example `system:freshwater, habitat:grassland, region:australia-nz, region:usa-canada`. `region:melanesia` can't sit beside `region:usa-canada`: both show ⬆️. Take one of the 59, or record why this yes stands when Big-headed's no didn't. Update the table, the log, the count (142) and decision 3.
2. **Met turtles would read as found on the home page.** `GlobeScreen.tsx:41,47` counts every journal entry, so after three reviews a player who found nothing reads "11 of 117 animals found", "You've found n." (`PlaceCard.tsx:37`) and "n found" (`PlaceList.tsx:36`), and the globe draws those ranges as finds. The home page is out of scope, and decision 5's "marked" holds only in the journal sheet. Also, old code still open in a tab, or a reverted deploy, drops zero-find entries on its next save (`journal.ts:90`). Simplest fix: leave `Journal` as it is and keep met animals in their own device list (`parseStringList`, as the words and the done chapters do), shown by `JournalSheet` as "Met in a chapter". The globe, `toEntry`, `mergeJournals` and `bestMoves` then stay untouched, and the brief's "goes into the journal" still holds on screen. Otherwise keep the design and give the globe one shared rule for a find (`timesSolved > 0`), and say that home-page code changes.
3. **A finished run has no way out.** `at = 3 * rounds` is never reset: in that tab `/explore/?chapter=turtles` then always replaces itself with `/review/`, and the badge home offers "Play" or "Back to round n" only before the rounds are over. A tab's storage lasts as long as the tab, on a phone for weeks. Add "Play again" (new run: new seed, `at` 0). State also that `match` doesn't depend on `at`: where a match started with no run, or in the middle of one, is kept, and what review 3's button opens when `match` is already handed in. Add both to the E2E table.

MISSED:
- **`country:` rows aren't a complete list**, so finding 2's premise is wrong. `scripts/content.ts:79` keeps a country only when two or more animals share it, above an area floor, and `profiles.ts:233` drops `redList.notPresent`. The Red List pages list Zambia for Pancake, the Philippines and Singapore for Spiny Hill and Cambodia for Big-headed; the records don't. No answer in the three decks changes (all map answers re-read against the saved pages; Zambia is East Africa in `regions.ts`), but `proofOf` would prove a region no from the records alone. Let it prove a `region:` answer and a `country:` yes, never a `country:` no, and say in the code that the map answers were read by hand and are held by the `yes` pin. Softshell's saved Red List page has an empty country list; its answers rest on the range text.
- **Photo credits and source lists have no place on the new screens** (primer, review, match, misses). Today every large photo carries `PhotoCredit` (field guide, end card, journal, quiz), and most of these photos are CC BY or BY-SA. Six credits compete with "fits 390×844 without scrolling" on the match. Say where both go, and check it in the E2E.
- **The check proves a signature unique on its match screen, not on its board**, though the primer calls it the animal's "one difference". On board 3, Softshell and Yangtze hold Pancake's `flat_shell`; only `crevice_hider` is its own there. Require one sign of each signature that no other member of the same board holds.
- **Gemini can't see the photos** (`agy -p` takes text), yet it rewrites the image descriptions. Their "source" in the prompt must be a plain list of what each photo shows, kept in the chapter data, and each returned line is read against the photo.
- **The swap's reason is misstated and its cost isn't recorded.** Only `habitat:forest` separates Spiny Hill from Yangtze. `region:east-asia` doesn't split board 3 at all: Yangtze's China is dropped by `redList.notPresent`, so all five say no. The result (0 of 176) stands. The swap loses two of the brief's four themes (spines, star lines). The same log shows another way: Radiated or Spurred for Pig-nosed (210 and 282 clean decks) keeps Spiny Hill, spines, star lines and flat shells, loses the pig-nose pair and repeats three of round 1's animals. Blanding's is defensible; put the trade-off in decision 1.

SHOULD-CONSIDER:
1. The primer says Radiated lives only in Madagascar, then board 1 answers "East Africa? yes" for it; board 2 answers "Southeast Asia? no" for Pig-nosed, whose Red List page says "Indonesia (Papua)". Both are the game's conventions. Name them in the review notes, or for round 2 take the clean deck that avoids it (`habitat:grassland, region:australia-nz, region:central-america, region:east-asia`, weaker splits).
2. `turtles.copy.json` is static: run `copyProblems` in `npm test`, not in `checkChapter` on every load. Check each `says` against its saved page by script: of 24 quotes re-checked in the saved pages, only MDC's isn't verbatim (the page has "on the front of the carapace (top shell)").
3. The design names both a "save key" in `ChapterBoard` and the shared `cc:explore:game` slot. A key of its own removes the overwrite and re-deal case, and a second journal count for a replayed round.
4. Draw the three mysteries from the seed so none repeats: Spiny Hill, Pancake, Pig-nosed, Softshell and Blanding's each sit on two boards.
5. The pin was checked against `db/content` and, in this review, the live database (same tags for all 11). CI's E2E reads `phaser_june_dev`: confirm that copy gives the same answers before release, or the chapter shows "being updated" there.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Geographic proof is unsound.** `scripts/content.ts:79` filters countries by area and species count. Missing countries cannot prove absence. Require independently sourced negative answers for map questions.
2. **Journal entries inflate finds.** `GlobeScreen.tsx:41–47` treats every entry as found. Store chapter encounters separately or consistently distinguish encounters from solves across consumers.
3. **Run transitions are incomplete.** Define restarting a completed chapter, resuming standalone matches, and returning to interrupted rounds without losing progress.
4. **Storage failure breaks progression.** Cross-page navigation depends on successful `sessionStorage` writes. Preserve the active run in memory when storage fails, consistent with existing device-storage behavior.
5. **Best-score writes can lose gold.** Concurrent tabs can read the same previous score and overwrite a higher result. Serialize updates or use independently persisted achievement thresholds.
6. **Shared board storage loses progress.** Visiting the globe clears the board while retaining the chapter step. Give chapter boards independent storage to prevent replay and duplicate journal credit.

SHOULD-CONSIDER:
1. Extend the photo-loading privacy guarantee to Phaser pins, field guides and round-end cards.
2. Specify where every new screen exposes photo credits and factual sources.
3. Validate signature distinctiveness against both match groups and primer boards.
4. Require distinct mysteries across the three rounds.
5. Confirm pinned answers against CI’s development database. Review used `agent/cc-turtle-badge` at `b075cd1b`. Remote freshness unverified because GitHub DNS failed.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **`ChapterBoard` boundary leaves URL, menu, out-of-moves, and records coupling broken in `animalBoard`.**
   - `src/components/animalBoard/useAnimalSession.ts:50-52,185`: `urlSeed()` treats `?seed=N` as non-saving `replay`. On `/explore/?chapter=turtles&seed=N`, `?seed=N` stays in the URL while playing a board, disabling both save read and write and breaking mid-board/round-end reload (violates Brief DoD: "reload keeps the step" and "`?seed=` links work").
   - `src/components/animalBoard/useAnimalSession.ts:54-56`: once `chapterKey` leaves `useAnimalSession`, `/explore/?place=continent:africa&chapter=turtles` reads `requested = 'africa'` and passes a continent filter into `newAnimalRound`/`roundStillFits`, breaking non-African turtles. `ChapterBoard` must explicitly bypass both `urlSeed()` and `urlParam('place')`.
   - `src/components/animalBoard/AnimalSheets.tsx:562`: `OutOfMovesSheet` hardcodes `"Wrong, or skip, and you lose a heart."` (omitted from Finding 3 and `Board`).
   - `src/components/animalBoard/AnimalGame.tsx:552,648-651`: stripping chapter knowledge from `AnimalGame` without passing `title`, `shortName`, `replayPath`, and chapter-mode `stats` on `ChapterBoard` breaks `GameMenu` (shows `Trail`/`Score` and emits `/explore/?seed=N` continent replay instead of `/explore/?chapter=turtles&seed=N`) and leaves chapter UI strings outside `turtles.copy.json`.
   - `src/components/animalBoard/AnimalGame.tsx:406` & `src/components/clueGame/useJournal.ts:43-45`: `record()` writes single-round chapter `score`/`bestStreak` into continent `RECORDS_STORAGE_KEY`, polluting continent personal bests even though chapters have no trail/score/streak.
2. **`/explore/` auto-redirect and step-gated board loading violate M29 and make the planned `requests.mjs` check impossible.**
   - Plan `Flow and state` ("`/explore/`, when the run is at a review or past the rounds, replaces itself with `/review/`") triggers a Next.js navigation request for `/review/`'s bundle only when `at` is a review or finished step, leaking chapter progress directly to our server vs `at = 0` (unlike `prefetch={false}` in `src/components/chapter/ReviewScreen.tsx:76` and `src/components/animalBoard/AnimalSheets.tsx:771`).
   - On `/explore/?chapter=turtles`, `at = 0` (primer) loads only the 10 chapter 330 px photos, whereas `at = 1, 4, 7` (boards 1–3) mount `AnimalGame`/`PhaserGame` and fetch `/assets/evidence/*.svg` (`src/game/ClueBoardScene.ts:68`) plus round-specific 120 px Wikimedia thumbnails (`src/components/animalBoard/AnimalCard.tsx:16`, `src/components/animalBoard/useAnimalSession.ts:207`). This contradicts `Leaks` ("both pages ask for all the chapter's photos at one size (330 px), in chapter order, on load, whatever the step") and breaks the planned `requests.mjs` assertion ("same request list and order for ... each step").
   - Fix: do not auto-`router.replace('/review/')` from `/explore/` on load (render an in-page link/notice until tapped, or keep steps that share an invariant on `/review/`), and state the exact per-page request-invariance contract `requests.mjs` enforces (all `/review/` steps and badge/journal states identical; `/explore/` invariant across journal/badge state and won vs lost).

SHOULD-CONSIDER:
1. Key `ExploreScreen`/`ReviewScreen` on `router.asPath` (or read `router.query` with `chapter !== undefined`, not truthiness, so `?chapter=` still shows the notice): freezing `urlParam()` in `useState` (`src/components/animalBoard/useAnimalSession.ts:54`, `src/components/chapter/ReviewScreen.tsx:32`) leaves stale mode/seed mounted across Next.js Pages Router query changes on the same path.
2. Expose the three round reviews (the 11 turtles' cards and look-alikes) from `BadgeHome` so players visiting `/review/?chapter=turtles` after finishing or in a fresh tab can study before retaking the match (Brief Scope In: "`/review/?chapter=turtles`: the reviews, the match and the best badge").
3. Have `checkChapter` validate authored `questions` against `PREFIX_CATEGORY`, `COLUMN_LABEL`, and `!neverAsked(tag)` (`src/clueGame/questionMatch.ts:105,146` throw at render time in `EvidenceGrid`), plus `yes` ⊆ `round.animals`, symmetric `photo === null` parity with `pool.species`, and every board animal having a `lookAlikes` target on its board or twin.
4. State which error lines stay outside `turtles.copy.json`: `src/components/chapter/ChapterNotice.tsx:14` has `chapter === null` for unknown keys (no `chapter.copy` available), and `POOL_LOAD_ERROR` (`src/clueGame/pool.ts:50`) is shared with continent mode.
5. Specify Primer 1 and Review 1 layout for the Floreana–Pinta twins: Primer 1 displays 6 turtles (5 on-board + Pinta off-board) before a 5-animal board, and Review 1's "mystery beside its closest look-alike" duplicates the twins block when Floreana is the mystery unless deduplicated.

## Revision notes

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

- 2026-12-25, Architecture: the "Prove first" test passes, no blocking handoff item. Round 3 swaps Spiny Hill for Blanding's (the brief allows a swap for fairness): with Spiny Hill, all 176 decks show an answer our own sources contradict. Subject to the reviews.
- 2026-12-25, Architecture: six signatures changed from the brief's list, because another animal could claim them or the photo argues against them (table under Signatures). Which trait it is stays the chapter's; the words are Gemini's.

## Log

- 2026-12-25 19:58 UTC, Baseline: typecheck, lint, 402 tests, build, content check pass; E2E 1827/1827 (22.2 min). The three boards all deal today. Next: Architecture.
- 2026-12-25 20:20 UTC, Architecture: design written; three fair boards proved (round 3 with one swap), signatures checked pair by pair. Lead re-read the probe log and found 18 of the key quotes in the saved pages (the other quotes not re-checked); no code changed, so no checks run. Next: Fable review.
- 2026-12-25 20:34 UTC, Fable review: APPROVE_WITH_CHANGES, 3 MUST-FIX for the Revision (round 3 deck shows an answer ADW disputes; met turtles count as found on the home page; a finished run has no "Play again"). Boards 1 and 2 and the round 3 swap held up. Lead confirmed the home-page lines count every journal entry; no code changed, so no checks run. Next: Astra review.
- 2026-12-25 20:36 UTC, Astra review: APPROVE_WITH_CHANGES, 6 MUST-FIX for the Revision. Three repeat Fable's (map proof, met counted as found, no restart). New: run kept in memory when `sessionStorage` fails; two tabs can lose a gold; the board needs its own slot (Fable's SHOULD 3). Lead confirmed the slot (`GlobeScreen.tsx:27` clears it) and the country filter (`content.ts:79`) in code; the two-tab race not tested. Astra couldn't reach GitHub, but this session's fetch did: `origin/main` has nothing new. No code changed, so no checks run. Next: Gemini review.
- 2026-12-25 20:43 UTC, Gemini review: APPROVE_WITH_CHANGES, 2 MUST-FIX for the Revision, both new: `ChapterBoard` must also cover `?seed=` saving, `?place=`, the menu, the out-of-moves line and the continent records; and `/explore/`'s own redirect to `/review/` plus board-only loads show the server which step a player is at, so the leak rule and its E2E need an exact per-page contract. Lead read the main cited lines in code (seed/save, hearts line, menu stats and replay link, records write, gem SVGs, 120 px pins) and they are as described; the SHOULD-CONSIDER lines not checked. No code changed, so no checks run. Next: Revision, with all three reviews (11 MUST-FIX, some repeated).

## Summary
