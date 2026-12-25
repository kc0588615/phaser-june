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
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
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

`$S` = `/srv/critter-ai/agent-state/missions/cc-turtle-badge`. Paths are from the repo root. Source sentences were read in the saved copies from the clue audits (`cc-clue-verify/sources`, `sign-audit/sources`, `cc-clue-design/sources`), not reopened live. Revised once, after the three reviews (Revision notes).

### Fairness: the mission can continue

**Bar.** (1) All five suspects have a record for the question. (2) Every yes and every no rests on a page that says it; a no only from a complete or exclusive trait, never from a missing sign. (3) No page the game itself cites contradicts a shown answer. (4) The four answers leave one animal, whichever of the five is the mystery.

| Board | Verdict | Deck (authored) | Clean decks |
|---|---|---|---|
| 1 Pancake, Spurred, Radiated, Floreana, **Yangtze** | **Yangtze replaces Spiny Hill** | `system:freshwater`, `size:small`, `region:west-africa`, `region:south-america` | brief's board 0 of 518; this one 21 of 1423 |
| 2 Blanding's, Big-headed, Pig-nosed, Softshell, Spiny Hill | Fair, as briefed | `habitat:grassland`, `region:usa-canada`, `region:australia-nz`, `region:east-asia` | 11 of 87 |
| 3 Yangtze, **Radiated**, Softshell, Spiny Hill, Pancake | **Radiated replaces Pig-nosed** | `system:freshwater`, `young:one`, `region:southeast-asia`, `region:usa-canada` | brief's board 0 of 176; this one 74 of 941 |

Y = yes, – = no, in deck order:

| Round 1 | water, small, W Africa, S America | Round 2 | grass, USA/Canada, Australia, E Asia | Round 3 | water, 1–2 eggs, SE Asia, USA/Canada |
|---|---|---|---|---|---|
| Pancake | – Y – – | Blanding's | Y Y – – | Yangtze | Y – Y – |
| Spurred | – – Y – | Softshell | – Y – – | Radiated | – – – – |
| Radiated | – – – – | Pig-nosed | – – Y – | Softshell | Y – – Y |
| Floreana | – – – Y | Big-headed | – – – Y | Spiny Hill | Y Y Y – |
| Yangtze | Y – – – | Spiny Hill | – – – – | Pancake | – Y – – |

- **Proof** (`node $S/scripts/run.mjs $S/scripts/<name>.ts`, no database; logs `$S/<name>.log`):
  - `fair-revised`: every clean deck, the 30 disputed answers with their sentences, the row and page behind each yes and no, and who is left for each of the 15 mysteries (always one).
  - `maps-quotes`: map answers against the Red List country lists; 62 quotes found word for word in saved pages.
  - `signatures-revised`: signatures, look-alikes and the other answers, by `proofOf`.
- **Why round 1 changes.** Only `habitat:marine` parted Radiated from Pancake, and a page Floreana's own profile cites disputes its no: Galápagos females walk "to reach nesting areas of dry, sandy coast" (Wikipedia). Size parts them too, but Spiny Hill has none on record. Yangtze is the only swap that keeps all four tortoises: a flat-shelled giant that isn't one. It is the easy round: each question picks out one turtle.
- **Why round 3 changes.**
  - Only forest parts Spiny Hill from Yangtze, and two noes are disputed (Pancake, CRM 5.107 "Brachystegia forested hillsides"; Pig-nosed, CRM 5.009 "the delta and its flooded forests"). Clutch size parts them, but Pig-nosed has none on record.
  - With Radiated the round keeps flat shells, spines and star lines, and draws on both earlier rounds. It loses the pig-nose pair; round 2 has the snorkel noses.
  - The first draft's swap, Blanding's for Spiny Hill (59 clean decks), keeps the noses but loses spines and star lines. Blanding's for Yangtze keeps every theme, but repeats four of board 2's five.
- **All 11 are met** by the end of round 2 (Pinta as Floreana's twin).
- **Also out:** diet for Blanding's (ADW "omnivores, but half of their diet consists of crustaceans") and Softshell (Red List "omnivorous, but tends towards carnivory"), and Yangtze as "large" (93 kg on one cited page, "an average weight of 25 kg" on another). "Small? no" holds on all of them.
- **Map answers.** `country:` rows aren't complete (finding 2), so they prove no no. Each turtle's whole list, copied by hand from its Red List page into the chapter, does:

  | Turtle (Red List id) | Countries the page lists |
  |---|---|
  | Pancake (12696) | Kenya, Tanzania, Zambia |
  | Spurred (163423) | Burkina Faso, Central African Republic, Chad, Eritrea, Ethiopia, Mali, Mauritania, Niger, Nigeria, Senegal, Sudan; possibly Benin, Cameroon; possibly extinct Togo; uncertain Algeria, Djibouti, Saudi Arabia, Somalia, Yemen |
  | Radiated (9014) | Madagascar |
  | Floreana (9023), Pinta (9017) | Ecuador (Galápagos), extinct |
  | Blanding's (7709) | Canada, United States |
  | Softshell (163451) | Canada, Mexico, United States |
  | Spiny Hill (9942) | Brunei, Indonesia (Kalimantan, Sumatera), Malaysia, Myanmar, Philippines, Singapore, Thailand |
  | Big-headed (17585) | Cambodia, China, Laos, Myanmar, Thailand, Viet Nam |
  | Pig-nosed (3898) | Australia, Indonesia (Papua), Papua New Guinea |
  | Yangtze (39621) | Viet Nam; possibly extinct China |

  Code proves that list, record and authored answer agree; that the list is copied right rests on reading. The decks avoid the answers that would jar (Yangtze and East Asia, Pig-nosed and Southeast Asia). Review 1 explains the one that needs a word: the Galápagos are part of Ecuador, so Floreana is in South America.
- **Two answers need a named page.** "Small? no" for Floreana: its record cites a Britannica page whose saved copy gives no weight (clue audit N6-024), so the chapter names the San Diego Zoo page: "females average about 250 pounds (113 kilograms)", said of Galápagos tortoises as a group. For Yangtze: its record's page has no citation, so the chapter names Wikipedia: "weights ranging from 70–100 kg". The game already cites both.
- **Noes a strict reader might test:** Pig-nosed and grassland (Red List "grassy lagoons": water); Softshell and grassland ("flat marshy grassland" lies between its ponds and nests); Radiated and "just 1 or 2" ("1–5 eggs per clutch", on average "four eggs each").
- **Not checked:** papers with no saved copy (Butler and Graham 1995, Nambinina 2022, COSEWIC on Softshell).
- **The brief's own boards need two records:** a size for Spiny Hill (Wikipedia "1.5 kg to 2.0 kg"; our content rules want a second source that close to the 2 kg edge) and a clutch size for Pig-nosed (Red List average from 10 to 21 eggs). Then they have 103 and 112 clean decks. That takes profile edits and the owner's content build, so it is a handoff item that blocks nothing. Boards are data: swapping them later touches `chapters.ts` and its copy.
- **Shell, nose, neck and legs** stay out of the decks: a missing sign never means no. The looks come from the primer, witness notes and field guides.

### Findings

1. **Today's dealer deals contradicted answers** (`animalBoard.ts:165`, called at `:402`). It ranks decks by variety and can't know the sentences above. Fix: authored decks, checked.
2. **A region no can't be proved from the records.** `scripts/content.ts:79` keeps a country only when two or more animals share it, above an area floor, and `profiles.ts:233` drops `redList.notPresent`. Fix: the country lists above. `proofOf` isn't extended to regions.
3. **Trail, score and hearts are welded into a chapter's round** (`useAnimalSession.ts:50-57,105-111,185`; `AnimalGame.tsx:406,552-562,588-589,648-651`; `AnimalSheets.tsx:562,602,714,758-773,837`). `?seed=` turns saving off, and a win writes continent personal bests. Fix: the game takes an optional ready-made board and knows nothing else about chapters (SRP).
4. **One board slot serves everything, and the globe clears it** (`savedGame.ts`, `GlobeScreen.tsx:27`). The resume guard compares rows, never which questions were dealt (`useAnimalSession.ts:130-131`). Fix: a slot and a guard of its own.
5. **`sessionStorage` failures are swallowed with no fallback** (`savedGame.ts`), unlike `deviceStorage.ts`. Fix: `tabStorage`.
6. **Every journal entry counts as found** (`GlobeScreen.tsx:41,47`, `PlaceCard.tsx:37`, `PlaceList.tsx:36`), and `journal.ts:90` drops one with no finds. Fix: met turtles get their own list.
7. **The round-end card asks Wikimedia for the mystery's 330 px photo, and a field guide for its animal's** (`AnimalSheets.tsx:687,211`). Fix: in a chapter both draw photos already asked for.
8. **Six owner signatures** aren't exclusive or argue with the photo: see Signatures.
9. **Floreana has no photo.** Its cards say so.
10. **Copy is spread over data and four components,** so Gemini couldn't swap it whole.

Fine as they are: `pictures.ts`, `getJson`, `deviceStorage`, `StepHeading`, `SourceList`, `PhotoCredit`, `lineSources`, `Journal` and its merges, the session reducer, the board, `ANIMAL_RULES` (no version bump, so continent saves survive). No new citation is needed: every page used has one.

### Signatures

One signature per animal, used in the primer, the review and the match, so a player meets the same trait three times. Each names one **own** sign, proved by a cited row, that no other animal on any of its boards or on its match screen holds.

| Animal | Verdict | Trait (facts, not final words) | Own sign; page | Photo shows it? |
|---|---|---|---|---|
| Pancake | keep | flat, bendy shell; squeezes into rock cracks | `crevice_hider`; Red List "a flat and pliable shell"; "utilize rock crevice microhabitats" | low, broad shells beside rocks; not the bend |
| Spurred | **adjust**: drop mud | spurs on its back legs | `leg_spurs`; ADW "On the rear legs, there are spurs" | no |
| Radiated | **replace** the head | wild only in Madagascar | `spiny_forest`; ADW "only occur naturally in the extreme southern and southwestern part of the island of Madagascar" | a place, so no. The head looks mostly black here, so "yellow head" would seem wrong |
| Floreana | keep | first Galápagos tortoise driven extinct; Floreana Island | `floreana_island`; galapagos.org "the first Galápagos tortoise species driven to extinction" | no photo. Don't say no tortoise lives there now: descendants were released in February 2026 |
| Pinta | keep | the last one was Lonesome George; Pinta Island | `pinta_island`; Red List "the last known Pinta Tortoise, Lonesome George" | yes: it is him |
| Blanding's | **adjust** | bright yellow throat; bottom shell shuts tight | `hinged_shell`; ADW "bright yellow color on the ventral portion of their throats"; "plastrons can close completely" | throat yes; hinge no |
| Softshell | **adjust**: drop stripes | small spines on the front of a soft shell | `shell_spines`; MDC, on small bumps or spines, "on the front of the carapace (top shell)"; ADW "soft, flat, rounded carapaces" | no: soft shell, spots and tube nose show |
| Spiny Hill | **adjust**: drop the tail | spikes all round the shell's edge, clearest when young | `spiky_shell`; Wikipedia "its spiky-edged carapace"; NParks "become worn and obscured" | no: an adult |
| Big-headed | keep | head too big to pull in; very long tail | `huge_head`; ADW "cannot be withdrawn into its shell" | both |
| Pig-nosed | keep | front flippers like a sea turtle's | `flippers`; ADW "similar appearance to those of sea turtles" | yes |
| Yangtze | **adjust** | one of the **world's** largest freshwater turtles | `giant_turtle`; Turtle Conservancy "one of the largest species of freshwater turtle in the world" | size can't be judged |

**Cross pairs** (tags by probe, words by reading):

- Dropped because another animal has it too: mud (Galápagos tortoises, San Diego Zoo "mud wallows"), short tail (Pig-nosed, ADW "short tails"), stripes (young Spiny Hill, "black striped" underside).
- Flat shell: Yangtze and Softshell have it too, so Pancake's line must keep the bend or the cracks.
- Hinge: Wikipedia on Spiny Hill, "a hinge forms in the female turtle's plastron". "Shuts tight" and the yellow throat fit one animal.
- Spines: Softshell and Spiny Hill both have them. Both lines keep the difference (soft and front; all round and hard). ADW says only some Softshell subspecies have the front spines, so the line mustn't say all.
- Size: Wikipedia calls Softshell one of the largest "in North America", so Yangtze's line says the world.
- **Unverified:** no page says that no other animal here has leg spurs or shell spines; the records just hold none. That is enough, since the match never states a no.

**Look-alikes** (review): each card names one animal and the sign they share, proved yes of both, then its own signature.

- Round 1: Pancake–Radiated and back (`star_pattern`), Spurred–Radiated (`yellow_legs`), Yangtze–Pancake (`flat_shell`), Floreana–Pinta (`giant_tortoise`, `saddleback_shell`).
- Round 2: Blanding's–Softshell (`spots`), Big-headed–Spiny Hill and back (`forest_streams`), Pig-nosed–Softshell and back (`snorkel_nose`).
- Round 3: Yangtze–Softshell and back, Pancake–Softshell (`flat_shell`), Radiated–Spiny Hill and back (`star_pattern`).

### Target design

#### Flow and state

```
/explore/?chapter=turtles   primer 1 → board 1 → review 1 → primer 2 → … → review 3 ──tap──┐
/review/?chapter=turtles    home (best badge, the three reviews) ⇄ final match (2 screens) ←┘ → result, on the home
```

A whole run stays on `/explore/`: nothing redirects and no step is a navigation. `/review/` is the chapter's home: the reviews to study again, the match and the badge.

| Record | Kept in | Holds | Ends |
|---|---|---|---|
| Run | tab, `cc:chapter:run` | `{ v: 1, chapter, seed, at }`; `at` 0–8 = 3 × round + primer, board or review | review 3's button |
| Board | tab, `cc:chapter:board` | today's `SavedGame` | when its review opens; a new run |
| Match | tab, `cc:chapter:match` | `{ v: 1, chapter, seed, placed, handedIn }` | "Stop"; a new match |
| Badge | device, `critter-connect:badge:v1:turtles:<level>` | that it was earned | never |
| Met | device, `critter-connect:met:v1` | scientific names | never |

- **Everything else is worked out.** The three mysteries come from the run's seed and are always different animals. The score comes from the match.
- **Tab storage:** `src/lib/tabStorage.ts` (read, write, clear) keeps a value in a module map when `sessionStorage` throws, as `deviceStorage` does. No step reloads the page and the tap to `/review/` is a client navigation, so run and match survive for the visit.
- **Moving on:** `advance(run)` (pure) adds one to `at`. Leaving the board writes the run, then clears the board. Review 3's button opens the match, clears the run and goes to `/review/` (`replace`).
- **Reload** returns to the same step; mid-board to the same board; on the round-end card to the card (`recordedRound` already stops a second journal entry).
- **Back** leaves the chapter; Forward or the link returns to the saved step. Steps make no history entries. A second tab has its own run and match, and shares badges and met turtles.
- **Interrupted round:** neither the globe nor a continent game touches the board slot, so the round resumes where it was. The home says "Back to round n" during a run, else "Play the rounds", which starts a new one.
- **One rule opens a match,** from review 3 or the home: an open one continues, otherwise a new one starts. "Stop" drops it, unscored. It needs no run, and a run doesn't change it. `/review/` shows an open match directly, else the home, with the last result if there is one.
- **Addresses:** `?chapter=`, even empty, wins over `?place=`. `?chapter=turtles&seed=N` names a run: a saved run with that seed continues, otherwise a new one starts from it. Without a chapter, `?place=` and `?seed=` work as today.
- **Old saves:** `cc:review` and `critter-connect:chapters-done:v1` are never read again. A save in `cc:explore:game` that names a chapter is dropped quietly. A run or match that doesn't fit its shape starts afresh.

#### Board

`AnimalGame` and `useAnimalSession` take an optional `ChapterBoard`; without it they are today's continent game:

```ts
interface ChapterBoard {
  saveKey: string; seed: number; suspects: number[]; mysteryId: number; questions: string[];
  title: string; progress: string /* "Round 1 of 3" */; replayPath: string;
  text: { lost: string; outOfMoves: string; next: string }; onDone: () => void;
}
```

- With it the hook never reads `?seed=` or `?place=`, always saves, and resumes only the same seed, suspects, mystery and questions.
- Nothing shows hearts, trail, score or points: not the corner, menu, out-of-moves sheet, round-end card, announcement or how to play. The corner and menu show `progress`; the menu's replay line is `/explore/?chapter=turtles&seed=N`.
- `record(species, moves, trail | null, sharp)`: null leaves the continent personal bests alone. A find goes into the journal as today.
- `newAnimalRound` takes optional `questions`, builds the deck by tag (`clueFor`, shared with `questionGroups`) and throws if a suspect has no record. `dealClues` stays for continents.
- `ChapterPlay` gives each round its own `key`, so a new board never inherits state. The board's size doesn't change.

#### Primer, review, credits

- **Primer:** the five photos with name and signature, then one button. In round 1 Floreana and Pinta sit side by side as one framed pair, Pinta marked "not on this board"; nothing hints at the mystery.
- **Review:** on top, the mystery's card beside its look-alike's; below, the round's other cards. Each animal shows once. When Floreana is the mystery the pair on top is the twins, so there is no second twins row.
- **Home:** each round's review as a closed `<details>`, without a mystery, drawn when opened.
- **Credits:** primer, review, match and result each end in one closed "Photos and sources" line (`ChapterCredits`: a `PhotoCredit` per photo, then the pages). It costs one line, so the match can fit 390×844. Field guide and round-end card keep theirs.

#### Match and badge (`chapterMatch.ts`, pure)

```ts
interface Match { v: 1; chapter: string; seed: number; placed: Record<string, string>[]; handedIn: number }  // per screen: animal → whose trait
newMatch, matchOrder(chapter, match, screen), place(match, screen, trait | null, animal), isFull, handIn, score, misses, badgeFor
```

- **Placing:** tap a trait, then its turtle. Tapping a filled turtle with nothing picked takes its trait back; a trait placed again moves. All are real buttons in reading order. A live line says what was placed and how many are left. The picked trait shows by more than colour and isn't saved.
- **390×844:** photos three across above the traits; each filled turtle shows its trait's number. The E2E measures the fit. Smaller screens scroll, with the submit button in a fixed footer.
- **Submit** works when the screen is full and can't be undone. Misses show after screen 2: photo, name, its own trait, and what the player chose.
- **Scores that can happen:** each trait is used once, so one slip costs two and 10 is impossible. Silver is 9 exactly; the copy says "2 more for Gold", never "1 more".
- **Badge:** thresholds are chapter data (7, 9, 11). The last hand-in sets the earned level's own key, then writes the match. No key is read, changed and written back, so two tabs can't lose a gold. The best badge is the highest key present (`readDevice` or `readUnsaved`).
- **Retake:** "Try again" makes a new seed, so both orders reshuffle.

#### Journal

- When a round's review shows, in a run or opened on the home, its five turtles, plus Pinta in round 1, join the met list (`useMet`, a union on write like today's `useChaptersDone`).
- `JournalSheet` lists turtles met but not found among the finds, as "Met in a chapter". Its count, the globe and the place cards still count finds only. Older code ignores the key, so a revert loses nothing.

#### What the servers see

**The rule (M29):** no request tells what a player found: won or lost, which animal, score, badge, met list or journal. **A step isn't a find:** opening a board is the player's own tap, and its photos have to be asked for, as in the continent game. So requests may show that a board of round n is open, and nothing else. `requests.mjs` holds this contract, for our server and the Wikimedia stub:

| Moment | Asked for | The same for |
|---|---|---|
| `/review/` loads | page, pool, the 10 photos at 330 px in chapter order | nothing saved; open match; last result; gold; full journal and met list; open run |
| `/explore/` loads, no board | the same list for that page | primer or review of any round, and all of the above |
| `/explore/` loads with a board, or Play is tapped | also the gem SVGs and the five suspects' 120 px photos | any mystery; still playing, won or lost (after a reload); empty or full journal; any badge |
| from the board to its review and the next primer | no new address | won or lost; field guides opened or not |
| match, submit, result, retry, journal | nothing that depends on them | all |

- Both pages ask for the photos through `loadPictures` once the pool is in. Cards, field guide and round-end card only draw them (`SuspectPhoto` gets a `loaded` prop that never asks).
- A reload mid-board may ask for its five photos in another order, as in the continent game.
- `ExploreScreen` imports the game with the primer, so no step loads its own script. Every chapter `Link` has `prefetch={false}`. Next prefetches only in production builds, so the release smoke checks that.

#### Copy

- **`src/clueGame/turtles.copy.json`**: flat `id → text`, every player-facing line of the chapter (about 80), the `ChapterBoard` texts included. Outside it stay the notice for an unknown chapter (it has no copy) and `POOL_LOAD_ERROR` (shared with the continent game).
- **`chapterCopy.ts`**: for each id its place, character limit and slots (`{name}`, `{n}`); for a factual line also its facts, from the chapter. `copyLines(chapter)` lists them; `copyProblems` checks them in `npm test`, not on every load, since the file is static. Limits: signature 60, look-alike 110, button 24, title 40, photo description 120.
- **Gemini step** (scripts in `$S/scripts/`): `copy-prompt.ts` prints id, current text, place, limit, slots and the quoted sentences. Gemini can't see the photos, so a description's source is the chapter's plain list of what the photo shows (`photo.shows`, written by looking at it), and each description that comes back is read against the photo. `copy-apply.ts` takes the reply, runs `copyProblems`, writes the file and prints the before/after table. A failing id goes back with its reason; nobody edits the text.
- **What the check still proves afterwards:** every id once, within its limit, slots intact, plain text, and one of its key words in each factual line, which catches swapped lines. Whether a line says more than its quote needs a reader: the step does that, and both code reviews get the table.

#### Chapter data and check

```ts
interface Facts { claims: Claim[]; pages: string[]; words: string[] }
interface ChapterAnimal { species: string; own: string; signature: Facts; lands: string[] /* country codes, from its Red List page */;
                          photo: { page: string; shows: string[] } | null }
interface Question { tag: string; yes: string[]; pages?: Record<string, string> /* animal → the page that says it */ }
interface Round { animals: string[]; questions: Question[]; twins?: [string, string]; lookAlikes: Record<string, { like: string; shared: string[] }>; note?: Facts }
interface Chapter { key; animals: Record<string, ChapterAnimal>; rounds: Round[]; match: string[][];
                    badges: { level: 'bronze' | 'silver' | 'gold'; least: number }[]; apart: [string, string][]; sources; copy }
```

`checkChapter(chapter, pool, book)` returns problems; any problem shows "being updated" on both pages, as today. It deals nothing. It fails when:

- a round hasn't the rules' number of suspects and questions, repeats one, two questions share a face, or a question can't be shown (`PREFIX_CATEGORY`, `COLUMN_LABEL`, `neverAsked`);
- a record's answer differs from the authored `yes`, or `yes` names an animal off the board. This pin closes the chapter if a content change flips an answer nobody has checked;
- an answer has no proof: for a region, `lands` gives the same answer; for anything else `proofOf`, or the named page;
- the four questions don't tell the five apart;
- an `apart` pair (Floreana, Pinta) shares a board, or `twins` isn't one on the board and one off it;
- a signature, note or shared sign isn't proved, another animal on one of its boards or its match screen holds its `own` sign, or a board animal has no look-alike on the board or as its twin;
- the rounds with twins, or the match screens, don't cover every animal exactly as listed; badge thresholds don't rise or gold isn't the total;
- a page lacks a citation or quote; a photo isn't the one described, lacks credit, licence or page, or exists on only one side (chapter or pool).

#### Files

| | File | Job |
|---|---|---|
| Add | `src/lib/tabStorage.ts`; `src/components/ExploreScreen.tsx` | tab storage that survives a refusal; `?chapter=` → `ChapterPlay`, else `AnimalGame` |
| Add | `src/clueGame/`: `turtles.copy.json`, `chapterCopy.ts`, `chapterRun.ts`, `chapterMatch.ts` | the words; their rules; steps and mysteries; match, score, badge (pure) |
| Add | `src/components/chapter/`: `ChapterPlay`, `Primer`, `RoundReview`, `ChapterHome`, `FinalMatch`, `ChapterCard`, `ChapterCredits` | one screen or part each |
| Add | `src/components/chapter/`: `useChapter.ts`, `savedChapter.ts`, `useBadges.ts`; `src/components/clueGame/useMet.ts` | load, check and photos; run and match; badges; met list |
| Change | `chapters.ts`, `chapterRules.ts`, `animalBoard.ts` | data; check; `questions` |
| Change | `useAnimalSession.ts`, `AnimalGame.tsx`, `AnimalSheets.tsx`, `AnimalCard.tsx`, `savedGame.ts` | `ChapterBoard` in, chapter code out; `loaded`; a key per slot, on `tabStorage` |
| Change | `useJournal.ts`, `JournalSheet.tsx`, `ReviewScreen.tsx`, `ChapterNotice.tsx`, `pages/explore.tsx` | `record` without a trail; met rows; home or match; copy; screen |
| Change | `scripts/content.ts`, `Privacy.tsx`, `CONTEXT.md`, `AGENTS.md`, `docs/CLUE_MATCH.md`, `docs/CONTENT_SOURCES.md`, playtest skill | same facts, new flow; terms Primer, Signature, Final match, Badge, Met |
| Delete | `QuizQuestion.tsx`, `savedReview.ts`, `useChaptersDone.ts`, `openChapter.ts` | |
| Delete in place | `chapterSets`, `CHAPTER_DEAL`, `chartCell`, `readSources`, `questionSources`, `quizAnimals`, `questionOrder`, `optionsOf`, `foundIn`, `roundLine`, `Decider`, `QuizQuestion`, `lesson`, `points`, `chart`, `quiz`, `groupNoes`, `hasOpenRun`; the citation entries nothing cites any more (ADW Testudinidae and Emydidae, San Diego Zoo turtle-and-tortoise, Indiana DNR) | |

`GlobeScreen`, `journal.ts` and `pictures.ts` don't change.

#### Tests

- **Unit** (`chapters.test.ts` rewritten). Failure list first, then the tests, then code: the check's list above, `copyProblems`, run and match shapes on corrupt input, `advance` never skipping, three different mysteries for any seed, `place` moving a trait, badge at 6, 7, 8, 9 and 11, the best badge from any mix of keys.
- **E2E**, `scripts/e2e/chapter.mjs` rewritten, within today's 213 s for the block. Boards end by naming the mystery (right for a win, wrong for a loss); the continent game covers gem play. Texts are read from `turtles.copy.json` by id, so Gemini's rewrite breaks no test.

  | Definition of done | How |
  |---|---|
  | Primer first; reload neither repeats nor skips | one full run at 390×844, reloading at every step kind and on the round-end card; axe on each new screen |
  | Won and lost both reach review | round 1 lost, rounds 2 and 3 won; met 6, then 11, while the globe counts 2 finds |
  | Leaving and coming back | mid-board to the globe and a continent game, then back to the same board; Play again after review 3; a match with no run and one mid-run, each kept |
  | Match by keyboard and at 390×844 | first match by Tab and Enter only; later ones by touch; no scroll; credits open on every new screen |
  | Each badge and none; better replaces, worse doesn't | attempts scoring 6, 7, 9, 8, 11, 9, checking the shown best; the order changes; a second tab's silver leaves gold |
  | Old links | `?place=`, `?seed=`, `?place=` with `?chapter=turtles`, `?chapter=`; `?chapter=turtles&seed=` reloaded mid-board |
  | Nothing of the trail in a chapter | no hearts, score or trail words in corner, menu, out-of-moves, end card; continent bests unchanged |
  | Storage refused | `sessionStorage` and `localStorage` throw: primer to badge in one visit |
  | Old and corrupt saves | an old five-round save, `cc:review`, done list, broken run, match and badge keys: no console error |
  | No leak | the contract above, in `requests.mjs` |
  | Unfair deck can't open | a pool with one answer flipped shows the notice on both pages |

- **CI plays on `phaser_june_dev`:** before the PR, confirm that copy gives the same answers for the 11 turtles, or the chapter shows "being updated" there.
- **Parts switch:** `E2E_PARTS=game,chapter,requests` (default all; unknown part throws; `report.json` records it). Always one at a time, since loads are timed. Final Verification and CI run all.
- **Release smoke:** copy the old `live-run.mjs` to `$S/live-run.mjs` and rewrite it: both addresses 200, the primer names the five, then the whole flow to a badge in a fresh profile, on a production build, with no request for the other page before its link is tapped.

### Rejected alternatives

- Constrain the dealer to a proven list: a content change could quietly pick another deck.
- Reviews on `/review/` during the run: two pages sharing one run need redirects, history rules and a leak exception per step.
- `size:large` in round 1: a stronger split, but a cited page puts Yangtze's average at 25 kg.
- Let `proofOf` read `country:` rows: they leave countries out.
- `localStorage` for the run: outlives the sitting and lets two tabs fight over a step.
- Native selects for the match: hides the traits a player must compare.

### Decisions the owner may revisit

1. Board 1 has Yangtze instead of Spiny Hill; board 3 has Radiated instead of Pig-nosed. Two new records would allow his own boards (handoff item).
2. Signatures changed for Spurred, Radiated, Blanding's, Softshell, Spiny Hill and Yangtze.
3. Round 2 has three map questions: every deck with fewer shows a disputed answer.
4. The match is open without playing the rounds first.
5. Met turtles show in the journal as "Met in a chapter" and never count as found.
6. A chapter round shows no score.
7. Floreana's cards say there is no photo, beside Pinta's.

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

2026-12-25. Each claim was checked in code or in the saved pages. Nothing was reopened live.

**Fable, MUST-FIX**
1. Done, and it reaches further. ADW does dispute Blanding's diet; the Red List disputes Softshell's the same way, so diet is out for both. A search for the same kind of objection also ended round 1's old deck (Floreana and the coast) and Yangtze as "large". Boards 1 and 3 have new decks and one swap each.
2. Done as proposed: met turtles have their own device list. `Journal`, the globe and the merges stay untouched.
3. Done: review 3's button clears the run, so "Play the rounds" starts a new one. Run and match are separate records, and one rule opens a match. In the E2E table.

**Fable, MISSED**
1. Done, stricter: `proofOf` isn't extended at all. Each turtle's whole Red List country list is in the chapter, and list, record and authored answer must agree. One correction: only the PDF copy of Softshell's page has an empty list; the saved details page names Canada, Mexico and the United States.
2. Done: one closed "Photos and sources" line on every new screen, checked in the E2E.
3. Done: each signature names an `own` sign that nobody on its boards or match screen holds.
4. Done: `photo.shows` is Gemini's source, and each description is read against the photo.
5. Done: right on both counts (only forest separates the two). Round 3 now keeps Spiny Hill, spines and star lines; the trade-off is recorded.

**Fable, SHOULD-CONSIDER**
1. Taken: the decks no longer ask about Madagascar or Papua. Review 1 explains the Galápagos and South America.
2. Taken: `copyProblems` runs in `npm test`; `maps-quotes.ts` finds the quotes in the saved pages; the MDC quote is corrected.
3. Taken: the chapter's board has its own key.
4. Taken: three different mysteries.
5. Taken: a check before the PR, under Tests. Not done here (no database access).

**Astra, MUST-FIX**
1. Done: see Fable MISSED 1. Each map no rests on the Red List page's own country list, not on our filtered rows.
2. Done: see Fable MUST-FIX 2.
3. Done: restart, standalone match and interrupted round are each defined under Flow and state.
4. Done: `tabStorage` keeps run, match and board in memory when storage throws, and the run no longer changes page.
5. Done: one key per badge level, only ever set.
6. Done: `cc:chapter:board`, which the globe doesn't clear.

**Astra, SHOULD-CONSIDER**
1. Taken: field guide and round-end card draw photos already asked for. The board's five 120 px photos are in the contract.
2. Taken: see Fable MISSED 2.
3. Taken: see Fable MISSED 3.
4. Taken: see Fable SHOULD 4.
5. Taken: see Fable SHOULD 5.

**Gemini, MUST-FIX**
1. Done: `ChapterBoard` now covers seed, place, saving, menu, out-of-moves line and personal bests, each in the E2E table.
2. Done by removing the cause: no redirect, because the run stays on `/explore/`. The per-page contract is written out. A mounted board does load more than a primer; that can't be hidden and tells nothing about a find, so the contract says so instead of promising "every step alike".

**Gemini, SHOULD-CONSIDER**
1. Half taken: `?chapter=` is tested against null, as today, so an empty one shows the notice. Rejected: a key on `router.asPath`. No link in the app goes from a page to the same page with another query, and Next's own guide warns that `asPath` can differ until the router is ready on static pages (`node_modules/next/dist/docs/02-pages/04-api-reference/03-functions/use-router.md:51`), so the key could remount a game that has just started.
2. Taken: the home has the three reviews.
3. Taken: all of it is in the check.
4. Taken: both lines are named under Copy.
5. Taken: primer 1 and review 1 are laid out, and each animal shows once.

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

- 2026-12-25, Architecture: the "Prove first" test passes, no blocking handoff item. Round 3 swaps Spiny Hill for Blanding's (the brief allows a swap for fairness): with Spiny Hill, all 176 decks show an answer our own sources contradict. Subject to the reviews.
- 2026-12-25, Architecture: six signatures changed from the brief's list, because another animal could claim them or the photo argues against them (table under Signatures). Which trait it is stays the chapter's; the words are Gemini's.
- 2026-12-25, Revision: replaces the first entry. Round 1 has Yangtze instead of Spiny Hill, round 3 has Radiated instead of Pig-nosed (Spiny Hill stays, Blanding's isn't in it). The first round 1 and round 3 decks both showed an answer one of our own cited pages disputes. All three new decks are clean and leave one animal for each of the 15 mysteries. Still no blocking handoff item; one that blocks nothing (H49): a size for Spiny Hill, a clutch size for Pig-nosed and a better page for the Galápagos tortoises' weight would make the brief's own boards fair.
- 2026-12-25, Revision: a run stays on `/explore/` (primer, board and review); `/review/` has the reviews to study, the match and the badge. One page needs no redirect, no shared state and no leak exception. Steps may show in requests, finds never.

## Log

- 2026-12-25 19:58 UTC, Baseline: typecheck, lint, 402 tests, build, content check pass; E2E 1827/1827 (22.2 min). The three boards all deal today. Next: Architecture.
- 2026-12-25 20:20 UTC, Architecture: design written; three fair boards proved (round 3 with one swap), signatures checked pair by pair. Lead re-read the probe log and found 18 of the key quotes in the saved pages (the other quotes not re-checked); no code changed, so no checks run. Next: Fable review.
- 2026-12-25 20:34 UTC, Fable review: APPROVE_WITH_CHANGES, 3 MUST-FIX for the Revision (round 3 deck shows an answer ADW disputes; met turtles count as found on the home page; a finished run has no "Play again"). Boards 1 and 2 and the round 3 swap held up. Lead confirmed the home-page lines count every journal entry; no code changed, so no checks run. Next: Astra review.
- 2026-12-25 20:36 UTC, Astra review: APPROVE_WITH_CHANGES, 6 MUST-FIX for the Revision. Three repeat Fable's (map proof, met counted as found, no restart). New: run kept in memory when `sessionStorage` fails; two tabs can lose a gold; the board needs its own slot (Fable's SHOULD 3). Lead confirmed the slot (`GlobeScreen.tsx:27` clears it) and the country filter (`content.ts:79`) in code; the two-tab race not tested. Astra couldn't reach GitHub, but this session's fetch did: `origin/main` has nothing new. No code changed, so no checks run. Next: Gemini review.
- 2026-12-25 20:43 UTC, Gemini review: APPROVE_WITH_CHANGES, 2 MUST-FIX for the Revision, both new: `ChapterBoard` must also cover `?seed=` saving, `?place=`, the menu, the out-of-moves line and the continent records; and `/explore/`'s own redirect to `/review/` plus board-only loads show the server which step a player is at, so the leak rule and its E2E need an exact per-page contract. Lead read the main cited lines in code (seed/save, hearts line, menu stats and replay link, records write, gem SVGs, 120 px pins) and they are as described; the SHOULD-CONSIDER lines not checked. No code changed, so no checks run. Next: Revision, with all three reviews (11 MUST-FIX, some repeated).
- 2026-12-25 21:12 UTC, Revision: all 11 MUST-FIX resolved, every other review item decided (one half rejected, `router.asPath`). Boards 1 and 3 now swap one turtle each; a run stays on `/explore/`; badge, met list and board have their own storage. Lead re-ran the three proof scripts (same output as their logs, 15 of 15 mysteries leave one animal, 62 of 62 quotes found) and read all 11 Red List country lists in the saved pages: they match. Handoff H49 added, blocks nothing. No code changed, so no checks run. Next: Steps.

## Summary
