---
mission: cc-turtle-badge
project: critter-connect
branch: agent/cc-turtle-badge
status: done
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
- [x] Steps: `planner` writes Steps and Verification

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
| `/explore/` loads with a board, or Play is tapped | also the gem SVGs, the board's fonts and the five suspects' 120 px photos | any mystery; still playing, won or lost (after a reload); empty or full journal; any badge |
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

Before a step, read the brief, its Architecture headings and its own text. Letters in brackets, like (Q) and (E), are commands listed under Verification. Every step ends with (Q) green, its box ticked, a Log line, and one commit of code and plan, pushed. An E2E run is saved with (A), which replaces the run before it.

**How the order keeps the app working.** The old chapter moves into files named `old…` and stays playable and tested at `?chapter=turtles`. The new one is built beside it under its final file names, at a preview address, `?chapter=turtles-new`. S11 is the switch: it takes the real key and deletes the old files. Nothing links to the preview address, and nothing is released before S11.

- [x] **S1 · Run the E2E in parts, and move the old chapter aside.** No change a player can see.
  - `scripts/e2e.mjs`: `E2E_PARTS`, a comma list of `game`, `old-chapter`, `requests` (S7 adds `chapter`); empty means all; an unknown name stops with an error before Chrome starts; `report.json` gets `parts`. Put the game's part, from the `// Sources (plan 2026-11-07` comment (`:465`) to just before `// Blocks in files of their own` (`:3631`), in one function; what stands above it is shared. The checks after the blocks (console errors, `/login/`, `idn`) always run. `git diff -w` on this file must show little more than the wrapper.
  - `git mv`: `src/clueGame/chapters.ts` and `chapterRules.ts` to `oldChapters.ts` and `oldChapterRules.ts`; `src/components/chapter/ReviewScreen.tsx` to `OldReviewScreen.tsx`; `tests/clueGame/chapters.test.ts` to `oldChapters.test.ts`; `scripts/e2e/chapter.mjs` to `old-chapter.mjs`. Fix the imports in `useAnimalSession.ts`, `AnimalGame.tsx`, `openChapter.ts`, `savedReview.ts`, `QuizQuestion.tsx`, `ChapterNotice.tsx`, `pages/review.tsx`, `contentCitations.ts`, `scripts/content.ts` and both E2E blocks.
  - Done with one addition: the part names live in `scripts/e2e/parts.mjs`, which `e2e-fresh.mjs` reads too, so a wrong name stops before the dev server starts. S7 and S11 change the list there.
  - The old block's results go in `report.oldChapter`, and its check names start with `old `. It and `requests.mjs` keep running unchanged until S11, as proof that the old chapter still works.
  - Keep the baseline: `cp $S/baseline-e2e/report.json $S/baseline-report.json`. (A) then deletes `baseline-e2e/`.
  - Check: `E2E_PARTS=nope` exits 1 at once. Then **the full (E)**: 1827/1827 as in Baseline, (K) `[]`, (L) and (R) same. Log each part's minutes.

- [x] **S2 · The new chapter's data, and a look at each photo.** Architecture: Fairness, Signatures, Chapter data and check.
  - `src/clueGame/chapters.ts` (new): the types and the turtle chapter, key `turtles-new` until S11. Rounds, questions with their `yes`, `lands`, signatures, look-alikes, twins, `apart`, match screens, badge thresholds, the note on the Galápagos, sources. The facts and pages are in the Architecture's tables and in `$S/fair-revised.log`, `signatures-revised.log` and `maps-quotes.log`.
  - Photos: fetch the ten in `$S/photos/list.tsv` with `curl -A 'critter-connect-check/1.0'`, open each picture, and write `photo.shows`: short plain facts, only what can be seen. Compare with the column "Photo shows it?". Delete the pictures afterwards. Floreana has `photo: null`.
  - `says` holds the page's own words. Copy `maps-quotes.ts` to `$S/scripts/says-check.ts` and make it look up every quote in `sources` in the saved pages. Read each quote against the line it supports.
  - `src/lib/contentCitations.ts`: `extra` takes the pages of both chapter files until S11.
  - Check: (Q); `node $S/scripts/run.mjs $S/scripts/says-check.ts` finds every quote.
  - Done, with three differences: `says` is a list of quotes, so each can be looked up and shown to Gemini by itself; `copy` joins the `Chapter` type in S5, with the file it points to; the photos were fetched with a neutral name (`photo-check/1.0`), so no request names the project. `says-check.ts` also checks countries, proofs, look-alikes, own signs and photo pages, until S3's check does.

- [x] **S3 · The check that closes an unproved chapter.** Tests first. Architecture: Chapter data and check.
  - `tests/clueGame/chapters.test.ts` (new), `src/clueGame/chapterRules.ts` (new: `proofOf`, `lineSources`, `checkChapter`), `scripts/content.ts` (one more line for the new chapter: animals, rounds, problems; exit 1 on any problem).
  - Order: list C under Failure modes goes in as the test file's opening comment; then the tests, with functions that only throw (`run-tests.mjs` bundles all tests together, so a missing file breaks them all); see each new test fail; then the code. `proofOf` and `lineSources` start as copies of the old ones, without `groupNoes`.
  - Check: (Q); (C) shows 0 problems for both chapters. Then **(D)**, the same check on CI's database copy `phaser_june_dev`: also 0 problems for the new chapter. If the copy differs, log which answers, add a handoff item asking for a refresh of the copy (`docs/DATABASE_ACCESS.md`, Runbook; `Blocks: nothing yet`), and go on.
  - Done as written. `proofOf` takes no chapter any more (nothing in it depended on one), and names each page once. A retired sign an old row still holds is now proved neither way; the old check took it as a yes. The list as built also wants a signature to be about its own animal, and `tellsApart` takes any rows, so both dealers share it.

- [x] **S4 · Steps, match and badge as plain functions.** Tests first. Architecture: Flow and state, Match and badge.
  - `src/clueGame/chapterRun.ts` (new, start, `advance`, the three mysteries, does a saved run fit), `chapterMatch.ts` (the functions the design names, does a saved match fit, best badge from the keys present). Lists R and M go into `chapters.test.ts` first, then tests that fail, then the code.
  - No storage and no React here. Check: (Q).
  - Done, with small differences. `place` and `handIn` take the chapter and always act on the open screen (`handedIn`), so a handed-in one can't be changed; what the rules don't allow returns the same match. `advance` returns null after review 3, where the run ends. `matchOrder` turns the traits by one place if a shuffle gives them the photos' order. Added: `isOver`, `fitRun`, `fitMatch`, `bestBadge`, `stepOf`, `mysteriesOf`. The chapter's key isn't in the seeds, so S11's change of key keeps the mysteries. `isSeed` moved from `useAnimalSession.ts` to `seededRng.ts`, unchanged, for all three to share.

- [x] **S5 · Every word in one file.** Tests first. Architecture: Copy.
  - `src/clueGame/turtles.copy.json` (working draft of all lines, about 80), `src/clueGame/chapterCopy.ts` (place, limit, slots and facts per id; `copyLines`, `copyProblems`, and the one function screens use to read a line). List W goes into `chapters.test.ts` first.
  - Write down every line the screens will need: primers, cards, signatures, look-alikes, the Galápagos note, the `ChapterBoard` texts, home, match with its spoken messages, results, badges and no badge, photo descriptions, Floreana's "no photo", loading, "being updated", page titles, and the journal's "Met in a chapter". S7 to S10 may add or drop ids, always in both files.
  - Signatures follow the "Trait" column and Cross pairs: Yangtze's says the world, Softshell's doesn't say all, Floreana's doesn't say that no tortoise lives there now.
  - Check: (Q), `copyProblems` empty.
  - Done, 106 lines, with these additions. The look-alike lines, round titles and photo descriptions are factual too, but the data had no quote or key word for them, so W5 and W6 couldn't hold: the chapter now has `shared` (sign → page per animal, words), each round a `theme` (`Facts`), each photo `words`; 3 more cited pages and 23 more quotes, all found in the saved copies. `checkChapter` checks the themes and those pages. A line's `basis.says` is what S16 shows Gemini. Each badge level has whole lines of its own (`badge:`, `earned:`, `next:`, `kept:`), not a slot. `copyLines` and `copyProblems` also take the pool, for the names; screens read with `textOf(chapter, id, fill)`, which throws on an unknown id or an open slot (W7, added to the list).
  - Two facts for the words, in S16's prompt as well: the Spiny Hill Turtle's star lines are on the plates **under** its shell (NParks "Plastral scutes with blackish radiating lines"), and its adults live mostly on land beside streams, so round 2's title can't say that all five live in water.

- [x] **S6 · The game takes a ready-made board.** Architecture: Board.
  - `src/lib/tabStorage.ts` (new); `savedGame.ts` (a key per slot, on `tabStorage`; the globe's `clearSavedGame()` still clears only the continent's); `animalBoard.ts` (`questions`; list A first, in `tests/clueGame/animalBoard.test.ts`); `useAnimalSession.ts` and `AnimalGame.tsx` (optional `ChapterBoard`); `useJournal.ts` (`record` with null); `AnimalCard.tsx` (`loaded`, which draws with `usePicture` and never asks).
  - `AnimalSheets.tsx`: with a `ChapterBoard`, no heart, trail, score or points anywhere. Today's places: `:155` (the field guide's "One try only" line: drop its bonus part), `:562`, `:601-602`, `:661-675`, `:699`, `:713-714`, `:757-773`, `:835-837`. Only cut words from these lines; any new word goes in the copy file. Stars and Sharp eye stay.
  - The old chapter's code stays in the hook and the sheets, beside this, until S11.
  - Check: (E) with `E2E_PARTS=game,old-chapter` (about 20 min): 0 failed, (K) `[]`, (L) and (R) same. S7 plays the new path.
  - Done, with these choices. `ChapterBoard` lives in `useAnimalSession.ts`; the hook reads it once, so S7 must give each board its own `key`, and memoize or not as it likes (`text` and `onDone` are read live). `suspects` go in sorted by id or not; `newAnimalRound` sorts. The two broken-heart pictures (out of moves, lost round) are a camera and a book in a chapter. The corner shows only `progress`, no name, so it is a line shorter; "Round 1 of 3" fits at 320 px (60 of 85 px).
  - For S7: the page must ask for the photos at **330 px** (`photoAt(url, 330)`), since guide, its peeking neighbours and end card draw only those. The no-trail-words check must leave out "trail camera" and the field notes ("scent trails"). `$S/scripts/s6-smoke.mjs` has working moves for out of moves (edited save), holding a row to open the guide, and a win with pencil marks; the page it drove was throwaway.

- [x] **S7 · Primer, board and review on `/explore/`: a run from start to end.** Architecture: Flow and state, Primer, review, credits, What the servers see.
  - New: `src/components/ExploreScreen.tsx`; in `src/components/chapter/`: `ChapterPlay`, `Primer`, `RoundReview`, `ChapterCard`, `useChapter.ts`, `savedChapter.ts`; `scripts/e2e/chapter.mjs`, part `chapter`. Changed: `pages/explore.tsx`, `ChapterNotice.tsx` (it gets a name and its words, so old and new chapter both use it), `scripts/e2e.mjs`.
  - Before writing: `GUI.md`, the `graphical-ui` skill, and Next's pages on `Link` and `useRouter` under `node_modules/next/dist/docs/`. `ExploreScreen` knows only the new chapter; any other address goes to `AnimalGame` as today. Each screen's heading takes focus (`StepHeading`).
  - Review 3's button starts the match record and goes to `/review/`, which says "no chapter by that name" for the preview key until S9.
  - E2E, on a run named by its seed at 390×844: each primer comes before its board; round 1 lost, 2 and 3 won, by naming; a reload at a primer, mid-board, on the round-end card and at a review keeps the step; a second Play after review 3 is a new run; three different mysteries; Floreana and Pinta side by side in primer 1; each animal once in a review, and the twins on top when Floreana is the mystery (pick a seed for it); no trail words in corner, menu, out-of-moves, card and how to play, and the continent bests unchanged (for out-of-moves, change the saved board in the tab and reload).
  - Check: (E) with `E2E_PARTS=chapter,old-chapter`: 0 failed. Look at the new screenshots.
  - Done, with these choices. `ChapterPage.tsx` is new: the frame of every chapter screen (globe link, scroller, one button that stays in view), for S9 and S10 too. `ChapterCards` draws a primer's and a review's list, with the twins' frame. One rule for the board slot: it is cleared at every step that isn't a board. Three helpers others need moved to one place each: `randomSeed`, `urlSeed`, `readTabJson`; also `animalNamed`, `metIn` (whom a round shows, for S8's met list) and `CARD_PHOTO_PX` (330).
  - The game's title in a chapter is the chapter's name alone, since menu and corner already say the round; `round.name` is now only for S9's list of reviews.
  - For S9: `useChapter` gives loading, failed, closed or open for both pages. For S10: `openMatch` in `savedChapter.ts` already keeps an open match and starts one otherwise. For S14: primer 1 is 129 px longer than 390×844 (the twins' frame), so its last card is under the fold while the button shows; small photos crop the Softshell's nose and tail.

- [x] **S8 · Credits, met turtles, and leaving in the middle.** Architecture: Primer, review, credits; Journal; Flow and state.
  - New: `src/components/chapter/ChapterCredits.tsx` (on primer and review), `src/components/clueGame/useMet.ts`. Changed: `Primer.tsx`, `RoundReview.tsx`, `JournalSheet.tsx` (met but not found listed as "Met in a chapter"; its count stays finds only).
  - E2E, screens: credits open on primer and review, a credit for each photo; nothing past the side at 320 and 390 px, targets of 44 px; axe, the accessibility checker, in light and dark.
  - E2E, met: 6 met after round 1 with Pinta among them, 11 after round 2, lost round included; the journal lists them; the globe and place cards count 2 finds after two wins; another tab's met turtles are kept; mid-board to the globe, one continent round, and back to the same board; the browser's Back leaves the chapter in one go and Forward returns to the step; a second tab has a run of its own.
  - Check: (E) with `E2E_PARTS=chapter`: 0 failed.
  - Done, with these choices. The met list is `src/components/clueGame/savedMet.ts`, two functions (`readMet`, `addMet`), not a hook `useMet`: each reader reads it as it opens, so a second copy in React could only go stale. The journal takes its mark from the chapter that holds the animal (`chapterOf`). With turtles met but nothing found it lists them instead of "Find the animal…".
  - `ChapterCredits` always lists the photos and signature pages of its `animals`; `facts` adds what else the screen says (title, look-alikes, note). S9 and S10 use it the same way. `SourceEntries` is the numbered list taken out of `SourceList`. A long web address in a citation ran past the side at 320 px; it now breaks, in every Sources list.

- [x] **S9 · The chapter's home on `/review/`.** Architecture: Primer, review, credits (Home); Flow and state.
  - New: `ChapterHome.tsx`, `ReviewScreen.tsx` (the new chapter here, any other key to `OldReviewScreen`), `useBadges.ts`. Changed: `pages/review.tsx`, `savedChapter.ts`. A badge is told by its word, never by colour alone, and uses the theme's colours (`npm run lint` refuses others).
  - E2E: no badge and each best badge, from the device's keys; the three reviews closed, and opening one makes its turtles met; credits open; "Play the rounds" starts a new run, "Back to round n" resumes the open one; axe and both themes. On both pages: an unknown and an empty key, a pool that fails to load, and a pool with one answer flipped, which shows "being updated".
  - The button to the match comes in S10. Check: (E) with `E2E_PARTS=chapter,old-chapter`: 0 failed.
  - Done, with these choices. The badges are `savedBadges.ts` (`readBestBadge`), a function like `savedMet.ts`, not a hook `useBadges`; a level counts only when its key holds `true`. New: `ChapterGate.tsx` (loading, failed, being updated: one for both pages) and `ReviewCards.tsx` (a review's cards, with or without a mystery; it makes the animals met), so the run and the home can't drift apart. `reviewFacts` gives the credits of both.
  - A closed review draws no card, so it makes nobody met. The home has one credits line for all 11, whatever is open.
  - For S10: `savedBadges.ts` gets the function that sets a level's key. The home's fixed button is "Play the rounds"; the match button joins it there or takes its place. The last result's photos are already in the home's credits.

- [x] **S10 · The final match and the badge.** Architecture: Match and badge, Flow and state (one rule opens a match).
  - New: `FinalMatch.tsx`, with the credits line on both screens and the result. Changed: `ReviewScreen.tsx`, `ChapterHome.tsx` (match button, last result with the misses), `savedChapter.ts`, `useBadges.ts`.
  - E2E: the first match by Tab and Enter only, later ones by touch; at 390×844 each screen fits without scrolling, and on a smaller phone the submit button stays in view; submit works only when full; a reload mid-match, between the screens and at the result keeps it; attempts of 6, 7, 9, 8, 11 and 9 right show no badge, bronze, silver, silver, gold, gold; the order changes on a retake; a second tab's silver leaves gold; Stop saves no score; credits open; axe in light and dark; a match with no run, and one mid-run, leave the other as it was.
  - Storage refused: with `sessionStorage` and `localStorage` both throwing, primer to badge in one visit. How to play opens by itself on each board then, so the test closes it.
  - Check: (E) with `E2E_PARTS=chapter`: 0 failed. Log its seconds: at most 213.
  - Done, with these choices. `MatchResult.tsx` is new: after a match the home's heading is the score ("Your last match", "9 of 11 right"), then what it earned, the best badge, the misses, the reviews. `addBadge` is in `savedBadges.ts` (S9 made that instead of `useBadges.ts`). `ChapterCard.tsx` gives its photo (`ChapterPhoto`) and frame (`CardFrame`) to the match and the misses.
  - The line under the title says how to play until the first tap, then what each tap did; "Stop the match" stands across from the globe link. The home's fixed footer has both ways on, side by side: the rounds are the main button until a match is handed in, then "Try again". After a worse attempt only "Your best badge is still …" shows, not how far the next badge is.
  - One line added to the copy file, `match.goesTo`: a screen reader hears whose a placed trait is (107 lines now).
  - For S14: the narrow photos of the misses crop the Softshell's head and tail, as on the primers. For S17: a match screen has about 38 px to spare at 390×844, so a title of two lines still fits, just.

- [x] **S11 · The switch: the new chapter takes `turtles`, the old one goes.** Bigger than the others, because these parts only work together; it is mostly deleting.
  - Key `turtles` in `chapters.ts` and `chapter.mjs`. `ExploreScreen` and `ReviewScreen` show the notice for any other key, empty included.
  - Delete `oldChapters.ts`, `oldChapterRules.ts`, `OldReviewScreen.tsx`, `QuizQuestion.tsx`, `savedReview.ts`, `useChaptersDone.ts`, `openChapter.ts`, `oldChapters.test.ts`, `old-chapter.mjs` and its part.
  - Take the old chapter out of `useAnimalSession.ts`, `AnimalGame.tsx`, `AnimalSheets.tsx` (`ChapterEnd`), `savedGame.ts` (`hasOpenRun`; a save that names a chapter is dropped quietly), `contentCitations.ts`, `content.ts`, and the comments at `journal.ts:117` and `explorePath.ts:11`. Out of `db/content/citations.json`: ADW Testudinidae and Emydidae, San Diego Zoo turtle-and-tortoise, Indiana DNR. A file only: no profile edit, no build.
  - `requests.mjs`: take out its review part (its last page and the last two cases). S12 writes the new one.
  - E2E: `?place=`, `?seed=`, `?place=` with `?chapter=turtles`, `?chapter=`, and `?chapter=turtles&seed=` reloaded mid-board; an old five-round save, `cc:review`, the done list, and broken run, match, met and badge values give no console error and start afresh. Times, in the shape (T) reads: load to board with a run saved at board 1 (the baseline's measure, since a chapter now opens on a primer), load to primer, and `checkChapter` alone. Clear the chapter's board slot before each load.
  - Check: `git grep -nE "turtles-new|[oO]ldChapter|OldReview|old-chapter|chapterSets|hasOpenRun|quizAnimals|groupNoes" -- src scripts tests` finds nothing; (C) 0 problems; `npm run build` 0. Then **the full (E)**: 0 failed, (K) `[]`, (L) and (R) same, (T) within its limits.
  - Done, with these choices. `readSavedGame` drops a save that names a `chapter`; without that it would play on as a game of no continent. The new parts of the block are "old links", "old saves" (five-round save, `cc:review`, done list, and three kinds of broken run, match, met, badge and board) and "times". Refused storage, old links and old saves run side by side, which keeps the block under 213 s; the times run alone, last.
  - `loadTimes` takes the board slot to clear and what to wait for; `report.chapter` has `load` (board), `primerLoad` and `checkChapter`.
  - **Reading (T):** at normal speed a board load takes about 1.1 or 2.0 s, nothing between. One frame of about 850 ms follows the canvas on this server, in the continent game too, and "ready" lands just before or after it (`$S/scripts/s11-load-probe.mjs`). A median of 3 can fall on either side, as in Baseline and S1; the x4 number is the steady one.

- [x] **S12 · No request tells what a player found.** Architecture: What the servers see.
  - `scripts/e2e/requests.mjs`: each row of the table is a set of cases, compared with the first one, for our server and the Wikimedia stub, fonts included. The globe and journal cases stay as they are.
  - See it fail once: take `loaded` out of the field guide for one run, watch the check go red, and put it back. If a real difference shows up, fix the app, not the check. Only a difference that tells which step is open, and nothing about a find, may be allowed, with a line in the check and one under Decisions.
  - Check: (E) with `E2E_PARTS=requests`, 0 failed, at most about 130 s; `E2E_PARTS=chapter` too if app code changed.
  - Done, with these choices. **A real difference, fixed in the app:** when a round ended, the "On camera" row drew the mystery's 120 px photo in a new `<img>`, which asks again when the browser no longer has it or it failed before, and so names the mystery. In a chapter that card now draws from the photos already loaded (`AnimalCard` `loaded`, `EvidenceGrid` `inChapter`). The continent game's card is as it was.
  - The loads of the table are cases against the same page with nothing saved. "Board to review", "won or lost" and "after a reload" are two runs of rounds 1 and 2, one won then lost with all field guides opened, one lost then won with none, compared step by step. Three tabs at a time, each with its own part of the stub.
  - The storage keys both blocks use are in `scripts/e2e/chapterKeys.mjs`.
  - Not `Network.clearBrowserCache` in these checks: with it in one tab, other tabs asked for their fonts again.

- [x] **S13 · The production build, and the pull request.** Architecture: Tests (Release smoke).
  - Copy `/srv/critter-ai/agent-state/missions/cc-chapter-turtles/live-run.mjs` to `$S/live-run.mjs`, import `cdp.mjs` from this worktree, and rewrite its steps: fresh profile at phone size; both addresses 200; primer 1 names the five and Pinta; three rounds to their reviews, one lost; the match to Gold; the badge still there after a reload; old links; the notice for an unknown key; no `chapter=` link on the globe; no request for the other page, and no prefetch, before its link is tapped; no failed request or script error. A production build has no `window.__cc`: the mystery is in the tab's `cc:chapter:board`. Texts come from `turtles.copy.json` by id, so S16 breaks nothing.
  - Check: (B), every line `OK`. Then open the pull request as a **draft** (`gh pr create --draft --base main`), so nobody merges it with Claude's text still in it (CI runs on drafts too). The body names this plan, says the mission merges it at its end, and ends with the attribution line). From here CI plays every push: (CI). Its `e2e` job runs on the copy checked in S3.
  - Done: https://github.com/kc0588615/phaser-june/pull/109, a draft. Choices in `live-run.mjs`: all by touch; a badge is also read in a second tab that never played. "Prefetches nothing" has two controls: the notice, whose way back does prefetch, must show one, and the tap that opens the other page must ask for its scripts. It waits 1.5 s for a prefetch: a real one shows within 250 ms, also at 4x CPU (`$S/scripts/s13-prefetch-probe.mjs`). Photos that Wikimedia doesn't send are a `NOTE`, none at all on a screen is `BAD`.
  - **CI's first run found a bug, fixed here** (also in the live game, though rare): `AudioContext is closed`. Phaser's sound manager, which plays nothing here (`sfx.ts` does), suspends and resumes its audio 100 ms after a tab comes back, even when the board has closed by then. It is off now (`noAudio`, `src/game/main.ts`). Round 3 of the E2E closes its board in that moment.

- [x] **S14 · Play it and look at it.** `GUI.md`, WCAG 2.2 AA, the `playtest` skill.
  - `$S/scripts/shots.mjs` (on `scripts/cdp.mjs`, against (B)'s server or a dev server on 3100): every screen at 390×844 and 1280×800, light and dark, into `$S/shots/`: three primers; a board with menu, how to play, out of moves and both round ends; three reviews, round 1 with and without Floreana as the mystery; the home with no badge and with each; both match screens empty and full; results with misses and with none; the notice; the journal. **Open and look at every picture.**
  - Judge: cut or crowded text, does each photo fit its line, is a primer read in about 10 seconds, is the next tap obvious. For WCAG: contrast, focus always visible and not under the fixed footer, targets, nothing told by colour alone, 320 px width and 200% text, reduced motion.
  - Play the three rounds once with real swipes (`window.__cc.validMoves()`, `drag`), not by naming: each can be won and each answer shows as in the design's table.
  - Done: `docs/playtests/2026-12-26-turtle-chapter.md`. Fixed: the twins' frame comes last in round 1, card photos keep their shape, match photos are higher on wide screens. Two copy findings went to S16.
  - Report in `docs/playtests/` (the skill's form). Fix what it finds here; a big one becomes a new step above S16. Check: (E) with `E2E_PARTS=chapter`, and `game` too if a file of the game changed: 0 failed.

- [x] **S15 · Docs and the privacy page.**
  - `CONTEXT.md` (Trail no longer mentions chapters; Chapter and Chapter review rewritten; new: Primer, Signature, Final match, Badge, Met), `AGENTS.md` (the three screens, Chapters, E2E and `E2E_PARTS`), `README.md:23`, `docs/CLUE_MATCH.md`, `docs/CONTENT_SOURCES.md#writing-a-chapter` (authored questions, `lands`, `own`, `photo.shows`, the copy file and who words it), `.claude/skills/playtest/SKILL.md` section 4, the comments in `scripts/check-live-board.mjs:2,14` and `deploy/check.sh:105`. Don't quote lines that Gemini is about to change.
  - `src/site/pages/Privacy.tsx`: badges and the turtles met instead of "the chapters you've finished", twice, and the date.
  - Check: (Q), (W). `git grep -niE "quiz|five rounds|chapters you" -- '*.md' src/site ':!plans' ':!docs/research' ':!docs/playtests'` shows nothing that describes the old chapter.

- [x] **S16 · Gemini writes the words.** Brief: Text copy by Gemini. Architecture: Copy (Gemini step). Only once S1 to S15 are ticked.
  - `mkdir -p $S/copy; cp src/clueGame/turtles.copy.json $S/copy/before.json`. `$S/scripts/copy-prompt.ts` prints the whole prompt to `$S/copy/prompt-1.txt`, under 120 KB (one argument can't be longer than 128 KB): what the game is and who reads it (grades 6 to 12), then per line its id, current text, place, limit, slots and quoted sentences, `photo.shows` for a photo description, and what a line mustn't say (Signatures, Cross pairs, "2 more for Gold"). Reply wanted: one JSON object, id to text, nothing else.
  - From S14, for the prompt: a primer should read in about 10 seconds, but its trait lines alone take about 13 (39 to 44 words), so ask for shorter traits, about 6 words each where the fact allows, and a shorter `primer.intro`; and `home.intro` and `home.reviews` both say "Study the turtles".
  - From the state folder, exactly:
    ```
    cd $S && agy -p "$(cat copy/prompt-1.txt)" --output-format json --model gemini-4-neon-high --mode plan </dev/null > copy/reply-1.json; echo "exit $?"; jq -r .status copy/reply-1.json
    ```
  - `$S/scripts/copy-apply.ts` takes `.response`, refuses a reply that names an id twice (`JSON.parse` hides it), runs `copyProblems`, and writes the lines **as Gemini wrote them**, plus the before/after table to `$S/copy/table.md`. Then read every factual line against its quotes, and every photo description against the photo itself.
  - A line that says more than its source, fails the check, breaks a test of meaning or is too long goes back to Gemini with its id and the reason, asking for three choices; take the first that passes. Save each round as `prompt-2.txt`, `reply-2.json` and so on. **Claude never writes or edits a line.** Another trait than the design's only if a page says it: then `signature` and `own` change in `chapters.ts`, and (Q) and (C) must pass; otherwise it goes back.
  - Gemini unavailable (exit not 0, or status not `SUCCESS`): change nothing, leave this box open, log the reason, end with `MISSION_CONTINUE`. If the Log's last line already says so, add a handoff item instead and end with `MISSION_BLOCKED`. Never go on with Claude's text.
  - Check: (Q), (C). Log how many lines changed, and how many rounds it took.

- [x] **S17 · Does the new text fit and still say what it should?**
  - (E) with `E2E_PARTS=chapter`: 0 failed, above all the match at 390×844 without scrolling. Run `shots.mjs` again (dev server on 3100 with `NEXT_DIST_DIR=.next-e2e`; name prefixes run part of it, two halves at once) and look at every picture in both sizes and themes: cut words, lines that wrap badly, buttons that grow, a photo line that no longer fits its photo.
  - Read all lines once in the order a player meets them: is each primer still about 10 seconds, do thresholds and "of 11" still say the right numbers, is a spoken message clear without the picture?
  - What fails goes back to Gemini as in S16, with the reason, and is checked again. Then copy `$S/copy/table.md` into this plan's Summary.
  - Check: (Q), (E) as above on the final text, (B) all `OK`. Then `gh pr ready <n>`: a draft can't be merged at the release.

- [x] **S18 · A reloaded board asks for all five photos, whoever has left it.** Astra's code review, MUST-FIX 1. Architecture: What the servers see.
  - Cause: `useAnimalSession.ts` drops released animals from `pins`, and only pins ask for a 120 px photo (`BoardView.createTiles`). A reload mid-round asks for those still there; after a win by elimination, for the mystery's alone. The browser's cache often hides it, not always. The line is on `origin/main` too, so the live continent game has the same leak; the code is shared, so one fix covers both.
  - Fix: the board setup names every suspect's photo, in suspect order, and the board asks for all of them; `pins` stays the animals still on the board. Released ones must not reappear.
  - Checks first, seen red: in `requests.mjs`, a reload with two released, after a win by elimination, and after an escape, each against the same board with none released, for a chapter board; one such case for a continent board. `board()` there waits for five pins, so it needs the number expected.
  - Check: (Q); (E) with `E2E_PARTS=game,requests` (a file of the game changes), 0 failed, (K) `[]`, (L) and (R) same.

- [x] **S19 · A double tap goes one step, never two.** Astra's code review, MUST-FIX 2.
  - Cause: a step's button is replaced at once by the next step's, in the same footer place, so a double tap's second tap lands on it. Review to primer: the primer is skipped (brief: a primer before each board). Same cause, found while checking: the last "Hand in" to the result, where the second tap can hit "Retry the match" and drop the result unseen, or the link to the rounds. Look at the round-end card to the review too.
  - Fix in one place, the footer `ChapterPage` draws for every screen, not per button. A deliberate tap, Enter and Space must work as now.
  - Checks first, seen red: in `chapter.mjs`, two real touches at the same coordinates about 100 ms apart (CDP input, not `.click()` twice on one element) at review 1, at the round-end card and at the last hand-in, at 390×844; each goes one step. The match by Tab and Enter still passes.
  - Check: (Q); (E) with `E2E_PARTS=chapter`, 0 failed; (B) all `OK`.

After S17 come the two code reviews, by the mission's own rules: Astra's, then Gemini's (Brief, Outside reviews). A fix they ask for becomes a new step here. One that touches a player's words goes through Gemini as in S16.

## Failure modes

Written before the code (S3 to S6). Each is a test in `tests/clueGame/chapters.test.ts`, list A in `animalBoard.test.ts`; a test breaks the committed chapter or a saved value in one way and expects it reported or refused. The committed chapter itself must give no problem. What needs a browser (storage, requests, screens) is in the E2E instead.

**C. The chapter's check** (S3)

1. A round has four or six animals, three or five questions, or one of them twice.
2. Two questions of a round show the same picture on their gems.
3. A question the grid can't show: no category, no column label, or one the game never asks.
4. A record's answer differs from the authored one, in either direction.
5. `yes` names an animal that isn't on the board.
6. An animal has no record for a question, and the blank passes as a no.
7. A map answer the turtle's own country list contradicts; an empty list; a country code the game's map doesn't know.
8. An answer with no proof: no cited row and no named page, or a missing sign taken as a no.
9. The four questions leave two animals alike.
10. Floreana and Pinta share a board; or the twins are both on it, or both off it.
11. A signature, a note or a shared look-alike sign that isn't proved, or only by a row without a citation.
12. An animal's `own` sign is also held by another one on one of its boards or on its match screen, directly or because another sign implies it.
13. A board animal without a look-alike; or one that is itself, or neither on the board nor its twin.
14. The rounds with twins leave an animal out or add one; the match screens miss or repeat one.
15. Badge thresholds that don't rise, or gold that isn't all 11.
16. A page that isn't in `sources`, has no quote, or has no citation in the pool.
17. A photo that isn't the one described; without credit, licence or page (the file's own address counts as no page); or there on one side only, as if Floreana's got one.
18. An animal is gone from the pool. It must be reported, not throw: a crash would show nothing instead of "being updated".
19. A misspelt or retired sign counts as proved, or as proved missing.
20. A proof names a page that doesn't show it, names one twice, or names one without a citation.
21. `chapterByKey('constructor')` or `('')` finds a chapter.
22. A chapter page has no citation in the pool although its entry exists, or an unknown source breaks the pool.

**A. The authored board** (S6)

1. A question for which a suspect has no record is dealt as a no; it must throw.
2. The questions come in another order, or an answer lands on the wrong animal once the suspects are sorted.
3. Without `questions`, a continent's set gets another deck than before.

**R. Steps and mysteries** (S4)

1. A saved run of another version, chapter or shape is taken; or a step below 0, above 8 or not whole; or a seed that is no whole number.
2. `advance` skips a step, repeats one, or goes past review 3.
3. Two rounds have the same mystery, or one that isn't on its board, for any of many seeds; or an animal that can never come up.
4. The same seed gives other mysteries after a reload.

**M. Match and badge** (S4)

1. A saved match of another version, chapter or shape is taken: an unknown animal, a trait twice, screen 2 begun before screen 1 is handed in, `handedIn` not 0 to 2, or a screen handed in with gaps.
2. A trait placed again stays in both places; a trait pushed off a turtle is lost; taking one back does nothing.
3. A screen that isn't full can be handed in, or one that was can still be changed.
4. An order changes on reload, stays the same on a retake, or puts traits and photos in the same order, which gives the answers away.
5. The score counts a screen that isn't handed in, or the misses name the wrong pair.
6. The badge is wrong at 6, 7, 8, 9 or 11, or its thresholds sit in the code instead of the chapter.
7. The best badge is wrong for some mix of keys: bronze earned after gold, gold alone, or an unknown value.

**W. The words** (S5)

1. An id is missing, unknown, or written twice in the file (JSON quietly keeps the last one).
2. A line is empty or over its limit, also with its longest name filled in.
3. A slot is missing, added or misspelt.
4. A line holds markup, a line break or a link.
5. A factual line has none of its key words, as when two signatures are swapped.
6. A factual line has no quoted source; a photo description has no `photo.shows`, or belongs to an animal without a photo.
7. A screen asks for a line that isn't there, or leaves a slot open: the player would read "{name}".

## Verification

Run after S17, both code reviews and any fix steps, on the final commit. E2E first. No unit test is written after its code. One heavy job at a time. All commands run from the repo root with:

```
S=/srv/critter-ai/agent-state/missions/cc-turtle-badge; export CHROME_PATH=$HOME/.local/bin/chrome-nosandbox
```

- **(E) E2E.** Bash timeout 2 700 000 ms. All parts take 22 to 26 min: `game` about 17, `chapter` at most 4, `requests` about 2. The final run has no `E2E_PARTS`. Seed 7 is the default, so the same command repeats the run. Needs 1 GB free (`df -h /`).
  ```
  E2E_PARTS=chapter npm run e2e:fresh > /tmp/ctb-e2e.log 2>&1; echo "exit $?"; tail -20 /tmp/ctb-e2e.log
  ```
  Good is exit 0 and "n/n checks passed". Without that line the server failed: `tail .next-e2e/server.log`.
- **(A) Save the run.** `scripts/e2e.mjs` always writes to `e2e-artifacts/<run>/`, so copy it. Steps use `e2e-step`, the final run `e2e-final`; never more than these two folders.
  ```
  name=e2e-step; run=$(ls -1d e2e-artifacts/*/ | tail -1)
  rm -rf "${S:?}/${name:?}" "${S:?}/baseline-e2e" && mkdir -p "$S/$name" && cp -r "$run". "$S/$name/" && cp /tmp/ctb-e2e.log "$S/$name/run.log"
  ls -1d e2e-artifacts/*/ | xargs -r rm -rf
  ```
  After the final run, also `rm -rf "$S/e2e-step" "$S/shots"`.
- **(K) Checks the continent game lost since Baseline:** must print `[]`.
  ```
  node -e 'const k=n=>n.replace(/\d+/g,"N"),own=/^(old )?(chapter|review|requests)\b/;const [a,b]=process.argv.slice(1).map(f=>new Set(require(f).checks.map(c=>k(c.name)).filter(n=>!own.test(n))));console.log([...a].filter(x=>!b.has(x)))' "$S/baseline-report.json" "$S/$name/report.json"
  ```
- **(L) The continent board's sizes** and **(R) its rounds:** must print `same` twice. If a content build went live since Baseline, compare with a run of `origin/main` instead.
  ```
  node -e 'const l=r=>{const x=r.layout;return {phone:x.phone,small:x.small,sizes:x.sizes,order:x.order,rows:x.narrow.rows,board:x.narrow.board}},d=r=>r.rounds.map(x=>[x.mystery,x.suspects]);const [a,b]=process.argv.slice(1).map(f=>require(f));for(const [n,f] of [["sizes",l],["rounds",d]])console.log(n,JSON.stringify(f(a))===JSON.stringify(f(b))?"same":"DIFFER")' "$S/baseline-report.json" "$S/$name/report.json"
  ```
- **(T) Load times, medians of 3,** at normal speed and with the CPU slowed 4 times. Baseline: load 1226 / 3841 ms, `checkChapter` 85 / 308 ms.
  ```
  node -e 'const m=f=>{const c=require(f).chapter;return {load:[c.load.median,c.load.throttled.median],checkChapter:[c.checkChapter.x1.median,c.checkChapter.x4.median]}};const [a,b]=process.argv.slice(1).map(m);console.log({baseline:a,now:b})' "$S/baseline-report.json" "$S/$name/report.json"
  ```
  Limits: load 1600 / 4800 ms, `checkChapter` no slower than Baseline. Over it: run `E2E_PARTS=chapter` again alone; if it stays over, find the cause before going on. Both go in the Summary, with "a real phone is the owner's check".
- **(Q)** `npm run typecheck && npm run lint && npm test -- --test-concurrency=2`: exit 0, 0 failed (1 known `todo`).
- **(C)** `npm run content -- check`: exit 0, 0 errors, the chapter with 11 animals, 3 rounds, 0 problems. It only reads, but from the live database: never run `build`.
- **(D) The same on CI's database copy.** Never print the settings file or an address, never call `psql` with an address, never use `set -x`. The guard stops unless it really is the copy:
  ```
  ( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy >/dev/null 2>&1 || exit 1; set +a
    [ "$(./scripts/db -tA -F/ -c 'select current_user, current_database()' 2>/dev/null)" = critter_dev/phaser_june_dev ] || { echo 'not the copy: stopped'; exit 1; }
    npm run content -- check 2>&1 | sed -E 's#[a-z]+://[^[:space:]]+#(address hidden)#g' | grep -E '^Chapter|^  ERROR|errors,' )
  ```
- **(B) Production build, played.** Port 3100.
  ```
  ss -ltn | grep -q ':3100 ' && echo 'port 3100 busy'
  npm run build > /tmp/ctb-build.log 2>&1; echo "build exit $?"
  (setsid npx next start -p 3100 > /tmp/ctb-serve.log 2>&1 &)
  timeout 60 bash -c 'until curl -sfo /dev/null http://localhost:3100/api/places/; do sleep 1; done'
  node "$S/live-run.mjs" http://localhost:3100; echo "exit $?"
  fuser -sk 3100/tcp
  ```
  Build exit 0, every `live-run` line `OK`, exit 0.
- **(W) The website,** because its privacy page changed: `npm run site:build`; `npm run site:serve` in the background (port 3101); `npm run e2e:site` exit 0; `fuser -sk 3101/tcp`; delete its `*-site` folder from `e2e-artifacts/`.
- **(CI) The pull request's jobs:** `gh pr checks <n> --watch` ("no checks reported": wait 30 s, try again, up to 5 times). `check` must pass; `e2e` is advice, as the mission's rules say, but a failed chapter check there is ours.

**Order of the final run:** (E) in full, (A) with `name=e2e-final`, (K), (L), (R), (T); then (Q), (C), (D), (B), (W); push, (CI).

**It must show:**

| Definition of done | Shown by |
|---|---|
| Typecheck, lint, tests, build, E2E; artifact in the state folder | (Q), (B), (E) 0 failed; `$S/e2e-final/` with `report.json` (all parts listed), screenshots and `run.log` |
| Primer first, reload keeps the step, won and lost reach the review, match by keyboard and at 390×844, each badge and none, better and worse retakes, old links, old saves | `chapter:` checks (S7 to S11); (R) for `?place=` and `?seed=` |
| No leak of what a player found | `requests:` checks (S12); `live-run` for prefetch |
| Every line sourced and Gemini's own | (C); `$S/copy/`; the table in the Summary |

**The Summary has:** results and artifact path; both load medians; what differs from the brief (Decisions the owner may revisit, with H49; the signatures changed and why); both code review verdicts and what was left as advice; the before/after table.

**Release smoke,** after `deploy critter-connect`, for `## Release`:

```
P=https://play.critterconnect.org
curl -s $P/version.txt
for u in "/explore/?chapter=turtles" "/review/?chapter=turtles" "/explore/?place=continent:africa" "/explore/?seed=7"; do curl -s -o /dev/null -w "%{http_code} $u\n" "$P$u"; done
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" "https://critterconnect.org/review/?chapter=turtles"
curl -s https://critterconnect.org/privacy/ | grep -oE 'badges[^<]*|December [0-9]+, 2026' | head
node scripts/check-live-board.mjs "$P/explore/?place=continent:africa"
node "$S/live-run.mjs" $P
```

- `version.txt` is the merge commit; four times 200; then `308` to play.; the privacy page's new words and date; both scripts all `OK`. The 200s prove little by themselves, since both pages are empty shells: `live-run` is the proof, from primer to Gold.
- `deploy/check.sh`, which the deploy runs, printed no `BAD`. A browser that already had the old data may read "being updated" for up to 11 minutes after the deploy; `live-run` starts fresh, so there it is a failure.
- A failure: the revert path in the mission's rules.
- **Only once all of it passes,** add the owner's item to `/srv/critter-ai/handoff/critter-connect.md`, under Open, in `~/AGENTS.md`'s form. It goes to his phone at once, so not earlier. Its number is the highest `### H` in the whole file, Closed included, plus one (`grep -oE '^### H[0-9]+' … | sort -V | tail -1`; H49 on 2026-12-25). Title: `Play the new turtle chapter on your phone`. `Blocks: nothing yet`. Steps: open `https://play.critterconnect.org/explore/?chapter=turtles`; play the three rounds, losing one on purpose; do the final match, hand it in, try again once; open `https://play.critterconnect.org/review/?chapter=turtles` later and see the badge still there. Your reply, a line each: `Phone, and seconds until the first screen:`, `Could you read a primer in about 10 seconds:`, `Did the review help in the match:`, `Is the match easy to use on the phone:`, `Do Gemini's words sound right:`.

## Code review (Astra)

2026-12-26, on `f7fdece7`:

VERDICT: REJECT

MUST-FIX:
1. `src/components/animalBoard/useAnimalSession.ts:218–221` — Reloading after winning by elimination leaves only the mystery’s Phaser photo request, violating M29. `scripts/e2e/requests.mjs:263,394` tests only five-pin boards. Load photos independently of releases and test elimination wins and escapes.
2. `src/components/chapter/ChapterPlay.tsx:44–48` — Double-tapping review’s Next can immediately activate the replacement primer’s Play button at the same coordinates, skipping the primer. `scripts/e2e/chapter.mjs:517` clicks the same DOM element twice, missing this transition.
3. `src/components/clueGame/savedMet.ts:11` — Concurrent reviews in separate tabs can overwrite each other’s met turtles. The read-modify-write is non-atomic. The existing E2E tests sequential writes only.

SHOULD-CONSIDER:
1. `src/components/animalBoard/useAnimalSession.ts:147,212` — Validate saved board structure before restoring. Malformed `pins` can crash outside the restore guard.
2. `src/components/chapter/MatchResult.tsx:13` — A failed Gold storage write followed by reload can display retained Bronze for an 11/11 result.
3. `src/components/chapter/ChapterHome.tsx:36` — Pages Router still prefetches on hover with `prefetch={false}`. Verify against the plan’s request contract.
4. `plans/2026-12-25-cc-turtle-badge.md:862` — Latest board-load median was 1,975 ms against the 1,600 ms limit. Recheck before release.
5. Static review of `agent/cc-turtle-badge` at `f7fdece7` against local `origin/main` at `f67de2cd`. Read-only fetch failed. Remote freshness unverified. Tests not rerun.

What was done with it: 1 is S18, 2 is S19, 3 is rejected (Decisions). The suggestions are in the Summary.

## Code review (Gemini)

2026-12-26, on `7666f0ba`:

VERDICT: APPROVE

MUST-FIX: none

SHOULD-CONSIDER:
1. `src/styles/globals.css:658-661` — Discrete `pointer-events` in `@keyframes` requires Safari 17.4+; older iOS Safari ignores it (degrades to no 400 ms double-tap guard, never stuck). Worth checking on the owner's phone if iOS < 17.4 matters, or guarding in JS if needed.
2. `src/clueGame/chapterRules.ts:183` — `roundProblems` checks `round.animals` against `round.lookAlikes` but does not reject stray keys in `round.lookAlikes` (e.g., an off-board twin). Checking `Object.keys(round.lookAlikes)` keeps future chapters from bypassing `lookAlikeProblems`.
3. `scripts/e2e/requests.mjs:405` — `unique(...)` on non-card Wikimedia requests lets a duplicate 120 px board photo pass if every compared case duplicates it the same way; dropping `unique` tightens the count check.
4. `src/components/animalBoard/AnimalCard.tsx:16` — `SuspectPhoto` holds `failed` in local state without resetting when `url` changes; `GuidePeek` (`AnimalSheets.tsx:383`) has no `key={species?.id}`, so a failed peek thumbnail stays hidden after swiping to another animal (pre-existing, continent mode only).
5. Static review of `agent/cc-turtle-badge` at `7666f0ba` against `origin/main` at `f67de2cd`; tests and full final verification (`E2E_PARTS` all, including the 1600 ms normal-speed board-load median check) remain for the post-review release run.

What was done with it: no MUST-FIX, so no new step. The suggestions are in the Summary.

## Release

2026-12-26, PR #109, merge commit `ec7aa135630d51ecb50c4a017e5dfa70c71e97c5`. Logs in `/srv/critter-ai/agent-state/missions/cc-turtle-badge/e2e-final/`.

- **Rebase:** nothing to do, `origin/main` was still `f67de2cd`.
- **Verification again, in full, on `0a858483`:** E2E 2105/2105, (K) `[]`, (L) and (R) same; (Q) 0, 416 pass, 1 known `todo`; (C) and (D) 0 problems; build 0, `live-run` 57 `OK`; website 444/444. Board load 1982 ms at normal speed, over the 1600 limit as before (Decisions), 3778 slowed. This run replaced the earlier one in `e2e-final/`; the report of its chapter rerun (2011 ms) went with it, `load-compare.log` is kept.
- **CI:** `check` and `e2e` passed.
- **Deploy** (`deploy.log`): no `BAD`; last line `deploy critter-connect: live at https://critterconnect.org`.
- **Smoke** (`live-smoke.log`, `live-run-production.log`): `version.txt` is the merge commit; the four game addresses 200; the website's chapter address 308 to play.; privacy page has the new words and December 26, 2026; Africa's board drawn; `live-run` on the live site 57 `OK`, primer 1 to Gold and a later visit.
- **Production content build:** not needed, no profile or content row changed.
- Handoff H50 asks the owner to play it on a phone.

Result: done

## Decisions

- 2026-12-25, Architecture: the "Prove first" test passes, no blocking handoff item. Round 3 swaps Spiny Hill for Blanding's (the brief allows a swap for fairness): with Spiny Hill, all 176 decks show an answer our own sources contradict. Subject to the reviews.
- 2026-12-25, Architecture: six signatures changed from the brief's list, because another animal could claim them or the photo argues against them (table under Signatures). Which trait it is stays the chapter's; the words are Gemini's.
- 2026-12-25, Revision: replaces the first entry. Round 1 has Yangtze instead of Spiny Hill, round 3 has Radiated instead of Pig-nosed (Spiny Hill stays, Blanding's isn't in it). The first round 1 and round 3 decks both showed an answer one of our own cited pages disputes. All three new decks are clean and leave one animal for each of the 15 mysteries. Still no blocking handoff item; one that blocks nothing (H49): a size for Spiny Hill, a clutch size for Pig-nosed and a better page for the Galápagos tortoises' weight would make the brief's own boards fair.
- 2026-12-25, Revision: a run stays on `/explore/` (primer, board and review); `/review/` has the reviews to study, the match and the badge. One page needs no redirect, no shared state and no leak exception. Steps may show in requests, finds never.
- 2026-12-26, S12: two things a request may show, neither about a find. A board asks for its fonts too (the same for any round, animal and outcome). A reload more than a minute after the pool was fetched asks for it twice (`stale-while-revalidate`), which tells the time only; the check counts the pool once per step.
- 2026-12-26, S13: Phaser's sound manager is off for every board, continent game included. A small change to the game's start-up outside the chapter, because a chapter closes a board every round and so meets the bug most. No sound changes: none came from it.
- 2026-12-26, Astra's code review, MUST-FIX 3 rejected (two tabs can overwrite each other's met turtles). The union is read and written in one go, so it takes two reviews opened in two tabs within the same few milliseconds, which one player's taps don't do. Little is lost: the "Met in a chapter" mark, which opening that review once more brings back. A badge can't be regained so easily, which is why badges have a key per level. A key per animal here would be more code for no player.
- 2026-12-26, S18 also changes what the continent game asks for on a reload. The brief keeps continent mode out, but the leak is in shared code and the M29 rule covers both; nothing a player sees changes.
- 2026-12-26, final Verification: released with the board load over its 1600 ms limit. The limit came from Baseline's median of three (1226), which was a lucky one: in 7 loads each, in turn, on two dev servers, this branch takes 1918 ms and `origin/main` 2086 (continent game 2291 and 2499). On both, one frame of 850 to 1000 ms follows the canvas and "ready" waits for it. Slowed 4 times it is 3984 ms, under 4800; `checkChapter` is faster than before. What fills that frame wasn't looked into: it is older than this mission and in the continent game too. `$S/scripts/final-load-compare.mjs`, `$S/e2e-final/load-compare.log`.

## Log

- 2026-12-25 19:58 UTC, Baseline: typecheck, lint, 402 tests, build, content check pass; E2E 1827/1827 (22.2 min). The three boards all deal today. Next: Architecture.
- 2026-12-25 20:20 UTC, Architecture: design written; three fair boards proved (round 3 with one swap), signatures checked pair by pair. Lead re-read the probe log and found 18 of the key quotes in the saved pages (the other quotes not re-checked); no code changed, so no checks run. Next: Fable review.
- 2026-12-25 20:34 UTC, Fable review: APPROVE_WITH_CHANGES, 3 MUST-FIX for the Revision (round 3 deck shows an answer ADW disputes; met turtles count as found on the home page; a finished run has no "Play again"). Boards 1 and 2 and the round 3 swap held up. Lead confirmed the home-page lines count every journal entry; no code changed, so no checks run. Next: Astra review.
- 2026-12-25 20:36 UTC, Astra review: APPROVE_WITH_CHANGES, 6 MUST-FIX for the Revision. Three repeat Fable's (map proof, met counted as found, no restart). New: run kept in memory when `sessionStorage` fails; two tabs can lose a gold; the board needs its own slot (Fable's SHOULD 3). Lead confirmed the slot (`GlobeScreen.tsx:27` clears it) and the country filter (`content.ts:79`) in code; the two-tab race not tested. Astra couldn't reach GitHub, but this session's fetch did: `origin/main` has nothing new. No code changed, so no checks run. Next: Gemini review.
- 2026-12-25 20:43 UTC, Gemini review: APPROVE_WITH_CHANGES, 2 MUST-FIX for the Revision, both new: `ChapterBoard` must also cover `?seed=` saving, `?place=`, the menu, the out-of-moves line and the continent records; and `/explore/`'s own redirect to `/review/` plus board-only loads show the server which step a player is at, so the leak rule and its E2E need an exact per-page contract. Lead read the main cited lines in code (seed/save, hearts line, menu stats and replay link, records write, gem SVGs, 120 px pins) and they are as described; the SHOULD-CONSIDER lines not checked. No code changed, so no checks run. Next: Revision, with all three reviews (11 MUST-FIX, some repeated).
- 2026-12-25 21:12 UTC, Revision: all 11 MUST-FIX resolved, every other review item decided (one half rejected, `router.asPath`). Boards 1 and 3 now swap one turtle each; a run stays on `/explore/`; badge, met list and board have their own storage. Lead re-ran the three proof scripts (same output as their logs, 15 of 15 mysteries leave one animal, 62 of 62 quotes found) and read all 11 Red List country lists in the saved pages: they match. Handoff H49 added, blocks nothing. No code changed, so no checks run. Next: Steps.
- 2026-12-25 21:25 UTC, Steps: 17 steps, 42 failure cases, Verification and release smoke written. The new chapter is built beside the old one at a preview address; S11 switches. Lead ran (D)'s guard and check on `phaser_june_dev` with today's chapter (it is the copy, 0 problems) and checked the cited code lines and `agy`'s reply shape; the other commands not run. Lead's change: the PR stays a draft until Gemini's text is in. No code changed, so no checks run. Next: S1.
- 2026-12-25 21:55 UTC, S1: E2E runs by part (`E2E_PARTS`), old chapter moved to `old…` files, nothing a player sees changed. `E2E_PARTS=nope` exits 1 at once. (Q) 0, 402 tests pass. Full (E) 1827/1827 in 22.1 min (game with the checks after the blocks about 16.4, old-chapter 3.6, requests 2.1); (K) `[]`, (L) and (R) same; the old block has the same 245 checks, now named `old …`. Chapter load 1903 / 3909 ms against 1226 / 3841, on code that only moved: three loads vary that much at normal speed (1107 to 2458), so judge S11's (T) on a rerun if it is over. Artifact `$S/e2e-step/`. Next: S2.
- 2026-12-25 21:58 UTC, S2: `chapters.ts` holds the new chapter's data at key `turtles-new`; no screen reads it yet. All ten photos looked at: each agrees with the "Photo shows it?" column (no spurs, hinge, spines or spikes visible; Spurred's bottom shell juts out under the neck and could pass for a spur, so `shows` says it isn't one). `says-check.ts`: 190 checks, 0 problems (quotes, 11 country lists, proofs, answers, look-alikes, own signs, pages); it reports each of 5 planted mistakes. (Q) 0, 402 tests pass; (C) old chapter 0 problems. No E2E: nothing a player sees changed. Log `$S/says-check.log`. Next: S3.
- 2026-12-25 22:06 UTC, S3: `checkChapter`, `proofOf` and `lineSources` written after list C and its tests; 21 tests failed on the stubs (C21 and C22 already held through S2's data), all pass now. (Q) 0, 425 pass, 1 known `todo`. (C) and (D): 11 animals, 3 rounds, 0 problems, on live and on CI's copy, so no refresh is needed; old chapter 0 problems on both. The check takes about 20 ms here, the old one 70. No E2E: no screen reads it yet. Next: S4.
- 2026-12-25 22:12 UTC, S4: `chapterRun.ts` and `chapterMatch.ts` written after lists R and M and their 11 tests, which all failed on the stubs and pass now. (Q) 0, 436 pass, 1 known `todo`. No E2E: no screen uses them yet; the game's only change is where `isSeed` lives. Next: S5.
- 2026-12-25 22:21 UTC, S5: `turtles.copy.json` (106 draft lines) and `chapterCopy.ts` written after list W and its 8 tests, which failed on the stubs with the two extended C tests, and pass now. (Q) 0, 444 pass, 1 known `todo`; `copyProblems` empty; (C) and (D) 0 problems for both chapters; `says-check.ts` 232 checks, 0 problems. No E2E: no screen reads the words yet. Next: S6.
- 2026-12-25 22:52 UTC, S6: the game takes a `ChapterBoard`: given deal, own save key (`tabStorage.ts`), no hearts, trail, score or points, photos drawn without asking. List A's Q1 and Q2 failed first and pass now (Q3 guards the dealer); all 239 continent decks byte for byte as before. (Q) 0, 447 pass, 1 known `todo`. (E) `game,old-chapter` 1792/1792, (K) `[]`, (L) and (R) same; artifact `$S/e2e-step/`. Beyond the step, the new path was played once on a throwaway page (not committed): corner, menu, how to play, out of moves, lost and won cards, reload mid-board and on the card, bests unchanged, no 330 px request from guide or card: all good. Next: S7.
- 2026-12-25 23:09 UTC, S7: a run plays from primer 1 to the last review at `?chapter=turtles-new`, then opens the match record and goes to `/review/` (which has no new chapter until S9). (Q) 0, 447 pass, 1 known `todo`. (E) `chapter,old-chapter` 363/363: the new part 42 s, the old one 214 s; artifact `$S/e2e-step/`. Looked at all primers and reviews and at the board, out-of-moves and round-end pictures at 390×844, light: nothing cut, twins side by side. Not done here: `game` and `requests` parts (S11 and S12 run them), axe, dark and other sizes (S8, S14). Next: S8.
- 2026-12-25 23:21 UTC, S8: each primer and review ends in one closed line with its photo credits and pages; a review's turtles are met (6, then 11, a lost round included), shown in the journal as "Met in a chapter" and counted nowhere. (Q) 0, 447 pass, 1 known `todo`. (E) `chapter` 188/188, the block 91 s; artifact `$S/e2e-step/`. New checks: six screens at 390 and 320 px in light and dark with axe; Back, Forward, a continent round in between, a second tab. Looked at the credits and journal pictures. Not run: `game` (it covers the journal's finds and the Sources lists, both touched here; S11 runs it) and `old-chapter`. Next: S9.
- 2026-12-25 23:32 UTC, S9: `/review/?chapter=turtles-new` is the chapter's home: best badge, the three reviews (closed; opening one makes its turtles met), "Play the rounds" or "Back to round n". (Q) 0, 447 pass, 1 known `todo`. (E) run as two parts on the same app code: `chapter` 255/255 (block 112 s), `old-chapter` 256/256 (211 s); artifact `$S/e2e-step/`, the old part's report and log beside it. New checks: each best badge and a broken one, all three reviews, credits, 390 and 320 px, axe in light and dark, new and resumed run, and on both pages an unknown and an empty key, a failed pool and one flipped answer. Looked at five home pictures at 390×844 (no badge, Bronze light, Gold dark, reviews 1 and 3): nothing cut. Not run: `game` and `requests` (S11, S12). Next: S10.
- 2026-12-25 23:51 UTC, S10: the final match (two screens, tap a trait, then its turtle), its result with the misses, and the badge, kept on the device under a key per level. (Q) 0, 447 pass, 1 known `todo`. (E) `chapter` 429/429, the block 150 s (limit 213; a first run took 312 s, because one tab played while hidden, where Chrome draws about a frame a second; it is brought to the front now); artifact `$S/e2e-step/`. New checks: a match by Tab and Enter only; attempts of 6, 7, 9, 8, 11 and 9; a second tab's 9 after the gold; reloads; Stop; a match beside a run; fit at 390×844 and the button in view at 390×664 and 320×568; axe in light and dark; both storages refused, from primer to Gold. Looked at both match screens (390, 320, 1280 px, light and dark) and results of 6, 8, 9 and 11. Not run: `game`, `old-chapter` and `requests` (S11, S12). Next: S11.
- 2026-12-26 00:30 UTC, S11: `?chapter=turtles` is the new chapter on both pages; the five-round chapter, its quiz, their tests and four citations only it used are gone. (Q) 0, 416 pass, 1 known `todo` (the old chapter's tests went with it); (C) 11 animals, 3 rounds, 0 problems; build 0; the grep finds nothing. Full (E) 2033/2033 in 21.1 min (chapter 210 s, requests 69 s), (K) `[]`, (L) and (R) same; (T) load 1222 / 3784 ms (limits 1600 / 4800), `checkChapter` 30 / 128 ms, load to primer 609 / 1525 ms. Two `chapter` runs before it had the load at 1940 and 2001 ms at normal speed: cause above, not the chapter. Artifact `$S/e2e-step/`. Docs still describe the old chapter until S15; `requests` doesn't cover the chapter until S12. Next: S12.
- 2026-12-26 00:58 UTC, S12: `requests.mjs` holds the whole contract for the chapter: 18 loads, two runs compared step by step, and two match attempts that ask for nothing. It found one leak, the mystery's photo asked for again at a round's end; fixed. (Q) 0, 416 pass, 1 known `todo`. (E) `chapter,requests` 558/558, chapter 209 s, requests 142 s (a little over the 130 s aimed at; one tab after another took 226 s). Seen red first: with `loaded` out of the field guide the guide checks fail (`$S/e2e-step/guide-asks-again.log`; its fonts failure was the check's own, from clearing the cache, since removed). Looked at the round-end card. Not run: `game`, though its grid got a new prop it doesn't pass on (final Verification runs it). Artifact `$S/e2e-step/`. Next: S13.
- 2026-12-26 01:44 UTC, S13: draft PR #109 open; `$S/live-run.mjs` plays the production build by touch from primer 1 to Gold, a later visit, old links and the globe: build 0, 57 checks OK, 68 s, log and pictures in `$S/live-run/localhost-3100/`. CI's first run: `check` passed, `e2e` 2093/2094, one console error, `AudioContext is closed`: Phaser's unused sound manager, now off. Reproduced first (`$S/scripts/s13-audio-probe.mjs`): same error type from the same code, though Chrome here words it "Cannot suspend a closed AudioContext"; CI's exact wording wasn't reproduced. The new E2E step fails without the fix (482/483) and passes with it: (E) `chapter` 483/483, block 208 s, load 1192 / 3924 ms; artifact `$S/e2e-step/`. (Q) 0, 416 pass, 1 known `todo`. CI on the fix (`437034c8`): `check` passed, `e2e` 2094/2094, all parts. Next: S14.
- 2026-12-26 02:26 UTC, S14: 29 screens looked at in both sizes and themes, three rounds and a second board won by swipes alone (18 to 21 of 30 moves, every answer as in the design's table), focus tabbed through at 320 px, 200% zoom and a phone on its side: all in view. Fixed: round 1's fifth animal lay unseen under the fold (the twins' frame comes last now); card photos lost heads in tall cards; match photos were strips on wide screens. For S16: shorter traits, a primer takes over 20 s to read in full. Report `docs/playtests/2026-12-26-turtle-chapter.md`, pictures `$S/shots/`. (Q) 0, 416 pass, 1 known `todo`; (C) 0 problems; `says-check.ts` (repaired: it still imported S11's deleted files) 0 problems. (E) `chapter` 483/483, block 213 s; artifact `$S/e2e-step/`. Board load 1969 ms at normal speed (runs 1191, 1969, 1969), over the final 1600 limit, 3831 slowed, under 4800: the same spread as before S11 (Log, S1 and S11), to be judged by (T) in the final run. Not run: `game` (no file of the game changed) and `requests` (CI runs both). Next: S15.
- 2026-12-26 02:31 UTC, S15: docs and privacy page describe the new chapter; `CONTEXT.md` also has Twins, a term the step didn't list. `deploy/check.sh:105` needed no change (its comment still holds). (Q) 0, 416 pass, 1 known `todo`; (W) `e2e:site` 444/444, its folder deleted; looked at the privacy page at 390 px, light. The step's grep leaves only `CONTEXT.md`'s "avoid: quiz" and the frozen 044 paper. No game E2E: no file the game runs changed. The privacy date is December 26, 2026: set it again if the release falls on a later day. Next: S16.
- 2026-12-26 02:42 UTC, S16: the chapter's words are Gemini's. One round: all 107 lines came back in one reply, 50 changed, 57 kept as they were; none sent back, none edited (the file equals the reply). Every factual line read against its quotes, all ten photo descriptions against the photos. Trait lines per primer 42, 44, 39 words -> 35, 34, 34; `primer.intro` 17 -> 15; the home no longer says "Study the turtles" twice. No trait changed in `chapters.ts`. (Q) 0, 416 pass, 1 known `todo`; (C) 11 animals, 3 rounds, 0 problems. No E2E and no look at the screens: S17 does both. To watch there: `result.retry` "Try final match again" in a half-width button, `match.stop` "Leave final match" in the header at 320 px, and "Lonesome George was the last known" standing alone in the match. Prompt, reply and table in `$S/copy/`. Next: S17.
- 2026-12-26 03:01 UTC, S17: Gemini's text looked at on 29 screens, both sizes and themes. Two lines went back with the reason, and Gemini's first choice of three is in, unedited: `result.retry` ("Try final match again" broke onto two lines at 390 px and made both buttons 72 px high; "Retry the match" is 48) and Pinta's trait ("Lonesome George was the last known" read as cut off in the match; now "Lonesome George, last known of his species"). Nothing cut on any screen; the match fits 390×844; numbers right (7 of 11, 2 more for Gold). Trait words per primer: 36, 34, 34, about 10 s; with names and the intro it takes longer. At 320 px "Start final match" and "Retry the match" still take two lines, in view; left. On the final text: (E) `chapter` 483/483, block 211 s; (Q) 0, 416 pass, 1 known `todo`; (C) 11 animals, 3 rounds, 0 problems; build 0, `live-run` 58 `OK`. Board load 1975 ms at normal speed, over the final 1600 limit, 3698 slowed, under 4800: the final (T) judges it. Artifact `$S/e2e-step/`, pictures `$S/shots/`, prompt and reply 2 in `$S/copy/`. Not run: `game` and `requests` (only words changed; CI and the final run do both). PR #109 ready for review. Next: Astra's code review.
- 2026-12-26 03:06 UTC, Astra's code review: REJECT, 3 MUST-FIX. Each checked by reading the code, none reproduced yet: 1 (a reload's photo requests name the mystery after an elimination win) and 2 (a double tap skips a primer) are real, now S18 and S19, whose checks must go red first; 3 rejected (Decisions). 2 also reaches the last hand-in. No code changed, so no checks run. Its fetch failed, but this session's worked: `origin/main` is still `f67de2cd`. Next: S18.
- 2026-12-26 03:36 UTC, S18: the board asks for every suspect's photo (`photos` in `clue-board-setup`), whoever has left; `pins` stays who is still there. New checks in `requests.mjs`, in real moves: two gone, won by elimination, the mystery escaped on board 1, two gone on Africa's board, each reload against the same board with all five. Red first on all four (`$S/red-first/s18-red-before-fix.log`): after the win only the mystery's photo was asked for by the board. (Q) 0, 416 pass, 1 known `todo`. (E) `game,requests` 1630/1630 in 20 min, requests block 219 s (was 142: the new boards, about 55 s, are played after the rest); (K) `[]`, (L) and (R) same; looked at the reloaded continent board: the one that left stays gone, photos and cross in place. The continent game's round-end card still asks for the mystery's own photo, as on `origin/main`; left, it isn't this step's. Not run: `chapter` (S19 runs it). Artifact `$S/e2e-step/`. Next: S19.
- 2026-12-26 03:51 UTC, S19: a chapter screen's button takes no pointer for its first 0.4 s (`.step-action` in `globals.css`, on `ChapterPage`'s footer), so a double tap goes one step; keys work at once, reduced motion keeps it. Red first (`$S/red-first/s19-red-before-fix.log`): the round-end card and review 1 each skipped a primer, the last hand-in dropped the result for a new match. (Q) 0, 416 pass, 1 known `todo`. (E) `chapter` 486/486, block 226 s (was 211; the double taps take 17). (B) build 0, `live-run` 57 `OK`; `$S/scripts/s19-double-tap.mjs` on that build: review and hand-in with and without reduced motion, Enter pressed 23 ms after a step shows, and a new player's double tap on primer 1 leaves how to play open. Tried in Chrome only, not on an iPhone. Board load 1894 ms at normal speed (runs 2015, 1894, 1106), over the final 1600 limit, 3682 slowed, under 4800: the final (T) judges it. Not run: `game` and `requests` (no file of theirs changed; the final run does both). Artifact `$S/e2e-step/`. Next: Gemini's code review.
- 2026-12-26 03:57 UTC, Gemini's code review: APPROVE, no MUST-FIX, no new step. Lead read the code behind its four code suggestions: each is as described, none breaks this chapter (Summary); its Safari version not looked up. No code changed, so no checks run; CI on `7666f0ba`: `check` passed, `e2e` still running. `origin/main` is still `f67de2cd`. Next: the full Verification on the final code.
- 2026-12-26 04:40 UTC, final Verification on `aa6aea9b`: full (E) 2105/2105 in 23.5 min, (K) `[]`, (L) and (R) same; (Q) 0, 416 pass, 1 known `todo`; (C) and (D) 11 animals, 3 rounds, 0 problems; (B) build 0, `live-run` 57 `OK`; (W) 444/444; (CI) `check` and `e2e` passed. (T) missed one limit: board load 2177 ms at normal speed, 2011 on a rerun alone (486/486), limit 1600. Cause sought, not the branch: loads taken in turn with `origin/main` give 1918 against 2086 ms (Decisions). `e2e-step` and `shots` deleted, the two red-first logs kept in `$S/red-first/`. Next: the release.
- 2026-12-26 05:05 UTC, Release: full Verification again on `0a858483`, all as before; CI passed; PR #109 merged (`ec7aa135`), deployed, live smoke all `OK`, primer to Gold. H50 added (play it on a phone).

## Summary

The turtle chapter is three rounds now: primer, board, review, then the final match of all 11 turtles and the "Turtle Expert" badge. PR https://github.com/kc0588615/phaser-june/pull/109, merged and live since 2026-12-26 (`ec7aa135`, see Release): https://play.critterconnect.org/explore/?chapter=turtles. No production content build is needed. Nothing on the home page links to it.

### Results

On `aa6aea9b`, 2026-12-26; run again for the release with the same results (board load 1982 / 3778 ms). The artifact is the release's run: `/srv/critter-ai/agent-state/missions/cc-turtle-badge/e2e-final/` (`report.json`, screenshots, `run.log`, a log per check). Repeat: `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh` (seed 7).

| Check | Result |
|---|---|
| E2E, all parts | 2105/2105; no continent check lost since Baseline, same sizes and rounds |
| Typecheck, lint, `npm test` | 0, 0, 416 pass, 0 fail, 1 known `todo` |
| Content check, live and CI's copy | 11 animals, 3 rounds, 0 problems, on both |
| Production build, played primer to Gold | 57 `OK` |
| Website E2E (privacy page changed) | 444/444 |
| CI on the PR | `check` and `e2e` passed |
| Board load, median of 3 | **2177 ms, over the 1600 limit**; 2011 on a rerun; Baseline 1226 |
| Board load, CPU slowed 4 times | 3984 ms, limit 4800; Baseline 3841 |
| `checkChapter`, normal / slowed | 30 / 129 ms; Baseline 85 / 308 |

The load limit was set from one lucky Baseline median. Measured in turn with `origin/main`, 7 loads each, this branch is no slower: 1918 against 2086 ms (Decisions). A real phone is the owner's check.

### What differs from the brief

- Board 1 has Yangtze instead of Spiny Hill; board 3 has Radiated instead of Pig-nosed. With the brief's own boards, an answer goes against a page we cite. H49 asks whether to add the two records that would allow them.
- Six signatures changed, because another animal could claim them or the photo argues against them: Spurred (no mud), Radiated (Madagascar, not the yellow head), Blanding's (yellow throat), Softshell (no stripes), Spiny Hill (no tail), Yangtze (the world's largest, among others).
- The other choices the owner may want to change: "Decisions the owner may revisit" under Architecture.
- Two changes reach the continent game: Phaser's unused sound manager is off (it could throw an error when a board closed), and a reloaded board asks for all its photos (S18).

### Code reviews

- **Astra: REJECT,** 3 MUST-FIX. Two were real and are fixed, each with a check that failed first: a reload's photo requests could name the mystery (S18), and a double tap skipped a primer (S19). The third is rejected (Decisions). There was no second review.
- **Gemini: APPROVE,** on the code with both fixes, no MUST-FIX.

### Left as advice, from Astra's code review

- A damaged saved board (`pins` of another shape) can crash the board on reload. Only this tab writes it, and the continent game has the same gap.
- If the device refuses to store a Gold but still holds a Bronze, a reload shows 11 of 11 with "Bronze" as the badge.
- Next.js still prefetches a link's scripts on hover or touch with `prefetch={false}`. It tells the server a link was touched, nothing about a find.
- Board load over the 1600 ms limit: judged under Results. No slower than `main`.

### Left as advice, from Gemini's code review

- The double-tap guard is CSS (`pointer-events` in an animation). Gemini says Safari before 17.4 ignores it: there a double tap can still skip a step, but no button gets stuck. Not tried on an iPhone.
- The chapter check doesn't report a look-alike entry for an animal that isn't on the board. Worth adding before the next chapter is written.
- One E2E check counts a board photo asked for twice as once, so it would miss a double request that happens in every compared case.
- Older, also on `origin/main`: in the field guide, a side photo that failed to load stays hidden after a swipe to another animal.

### Gemini's words, before and after

Two rounds, 107 lines: 50 differ from the draft, 57 kept. None edited by Claude.

| Line | Before | After |
|---|---|---|
| `chapter.name` | Turtles and tortoises | (kept) |
| `chapter.loading` | Loading the turtles… | Loading turtles and tortoises… |
| `chapter.updating` | This chapter is being updated. Try again soon. | This chapter is being updated. Check back soon. |
| `nav.globe` | Back to the globe | (kept) |
| `credits.open` | Photos and sources | (kept) |
| `photo.none` | We have no photo of this one | No photo available |
| `title.primer` | Before round {n} | (kept) |
| `title.review` | Review of round {n} | Round {n} review |
| `title.match` | Final match | (kept) |
| `title.result` | Match result | Final match result |
| `round.name` | Round {n} | (kept) |
| `round.progress` | Round {n} of {total} | (kept) |
| `primer.intro` | One of the animals on the next board is the mystery. See what makes each one different. | One of the five on this board is the mystery. See what sets each apart. |
| `primer.twins` | Too alike to share a board | (kept) |
| `primer.offBoard` | Not on this board | (kept) |
| `primer.start` | Play round {n} | (kept) |
| `board.lost` | Not this time. The review shows how to tell all five apart. | (kept) |
| `board.outOfMoves` | Wrong, or skip, and the round is lost. The review comes next either way. | A wrong name or a skip loses the round. Either way, the review is next. |
| `board.next` | See the review | (kept) |
| `review.mystery` | The mystery was the {name} | (kept) |
| `review.lookAlike` | Easy to confuse with | (kept) |
| `review.others` | The others in this round | (kept) |
| `review.next` | On to round {n} | (kept) |
| `review.toMatch` | To the final match | Start final match |
| `home.intro` | Study the turtles, then match all {total} to their traits. | Learn what sets these animals apart, then match all {total} to their traits. |
| `home.noBadge` | No badge yet. Get {least} of {total} right in the match to earn Bronze. | No badge yet. Get {least} of {total} right in the final match to earn Bronze. |
| `home.reviews` | Study the turtles | Study the reviews |
| `home.play` | Play the rounds | (kept) |
| `home.resume` | Back to round {n} | (kept) |
| `home.match` | Start the match | Start final match |
| `home.lastMatch` | Your last match | Latest final match |
| `match.title` | Which trait is whose? | Match each trait |
| `match.progress` | Part {n} of {total} | (kept) |
| `match.how` | Tap a trait, then its turtle. Tap a turtle again to take its trait back. | Tap a trait, then its animal. Tap that animal again to take its trait back. |
| `match.animals` | Turtles | Animals |
| `match.traits` | Traits | (kept) |
| `match.trait` | has trait {trait} | (kept) |
| `match.noTrait` | no trait yet | (kept) |
| `match.goesTo` | goes to the {name} | (kept) |
| `match.picked` | Trait {trait} picked. Now choose its turtle. | Trait {trait} picked. Now choose its animal. |
| `match.unpicked` | Trait {trait} put back. | (kept) |
| `match.placed` | Trait {trait} goes to the {name}. {left} left to place. | (kept) |
| `match.full` | Trait {trait} goes to the {name}. All placed: you can hand them in. | Trait {trait} goes to the {name}. All placed. You can hand them in. |
| `match.takenBack` | Trait {trait} taken back from the {name}. {left} left to place. | (kept) |
| `match.handIn` | Hand in | (kept) |
| `match.final` | Once handed in, you can't change them. | Once handed in, you can't change your answers. |
| `match.stop` | Stop the match | Leave final match |
| `result.score` | {right} of {total} right | (kept) |
| `result.noBadge` | No badge this time | (kept) |
| `result.allRight` | Every turtle has its own trait. Nothing left to improve! | Every animal has the right trait. Perfect score! |
| `result.misses` | Worth another look | (kept) |
| `result.own` | Its own trait | Right trait |
| `result.chose` | You chose | (kept) |
| `result.retry` | Try again | Retry the match |
| `journal.met` | Met in a chapter | (kept) |
| `badge:bronze` | Turtle Expert: Bronze | (kept) |
| `earned:bronze` | You earned Bronze, Turtle Expert! | You earned Turtle Expert: Bronze! |
| `next:bronze` | {n} more right for Bronze | (kept) |
| `kept:bronze` | Your best badge is still Bronze | (kept) |
| `badge:silver` | Turtle Expert: Silver | (kept) |
| `earned:silver` | You earned Silver, Turtle Expert! | You earned Turtle Expert: Silver! |
| `next:silver` | {n} more right for Silver | (kept) |
| `kept:silver` | Your best badge is still Silver | (kept) |
| `badge:gold` | Turtle Expert: Gold | (kept) |
| `earned:gold` | You earned Gold, Turtle Expert! | You earned Turtle Expert: Gold! |
| `next:gold` | {n} more right for Gold | (kept) |
| `kept:gold` | Your best badge is still Gold | (kept) |
| `signature:Malacochersus tornieri` | Flat, bendy shell that fits into rock cracks | Flat, flexible shell; found in rock crevices |
| `signature:Centrochelys sulcata` | Spurs on its back legs | (kept) |
| `signature:Astrochelys radiata` | Lives wild only in Madagascar | (kept) |
| `signature:Chelonoidis niger` | From Floreana; the first Galápagos tortoise driven extinct | First Galápagos tortoise driven extinct |
| `signature:Chelonoidis abingdonii` | From Pinta Island; Lonesome George was the last known | Lonesome George, last known of his species |
| `signature:Emydoidea blandingii` | Bright yellow throat; its bottom shell shuts tight | Bright yellow throat; shell closes completely |
| `signature:Apalone spinifera` | Soft shell that can have small spines at the front | Soft shell; some have small front spines |
| `signature:Heosemys spinosa` | Spikes all around its shell's edge, clearest when young | Spikes around its shell edge, clearest when young |
| `signature:Platysternon megacephalum` | Head too big to pull into its shell; very long tail | Can't pull its head into its shell |
| `signature:Carettochelys insculpta` | Front flippers like a sea turtle's | (kept) |
| `signature:Rafetus swinhoei` | One of the world's largest freshwater turtles | (kept) |
| `photo:Malacochersus tornieri` | Three tortoises between flat rocks, with low, broad shells and lines that fan out on each plate. | (kept) |
| `photo:Centrochelys sulcata` | A tortoise walking on short grass, with a high, sandy brown shell and thick legs. | (kept) |
| `photo:Astrochelys radiata` | A tortoise on stony ground, with a high, dark shell and yellow lines that spread out like rays. | (kept) |
| `photo:Chelonoidis abingdonii` | Lonesome George lying beside a tree trunk, his very long neck stretched up high. | Lonesome George lying beside a tree trunk, with a grey shell raised at the front and a long neck stretched up high. |
| `photo:Emydoidea blandingii` | A turtle on a mossy bank with its neck stretched up, showing a bright yellow chin and throat. | (kept) |
| `photo:Apalone spinifera` | A turtle from above on a white background: a smooth, flat, spotted shell and a thin, pointed nose. | A turtle seen from above on a white background, with a smooth, flat, spotted shell and a thin, pointed nose. |
| `photo:Heosemys spinosa` | An adult turtle on a big log over dark water, with a rounded, grey-brown shell. | An adult turtle on a big log over dark water, with a rounded, grey-brown shell and no spikes showing. |
| `photo:Platysternon megacephalum` | A turtle on wet stones, with a big, broad head and a long tail curled along its side. | (kept) |
| `photo:Carettochelys insculpta` | A turtle swimming under water, with its wide, flat front flippers spread out. | A turtle swimming underwater, with wide, flat front flippers spread out and a short, blunt nose. |
| `photo:Rafetus swinhoei` | A turtle lying on dark netting, with a broad, smooth, grey-brown shell and yellow squiggles on its head. | (kept) |
| `theme:1` | Four tortoises and one that is not | Four tortoises and one that isn't |
| `note:1` | The Galápagos Islands belong to Ecuador, so on the map the Floreana Giant Tortoise counts as South America. | (kept) |
| `look-alike:1:Malacochersus tornieri` | Lines fan out on its shell, as on the {name}'s. | Lines fan out on its shell, just like on the {name}'s. |
| `look-alike:1:Centrochelys sulcata` | Yellowish legs, like the {name}. | It has yellowish legs, like the {name}. |
| `look-alike:1:Astrochelys radiata` | Lines fan out on its shell, as on the {name}'s. | Lines fan out on its shell, just like on the {name}'s. |
| `look-alike:1:Chelonoidis niger` | It was a giant, with a shell raised at the front, like the {name}. | It was a giant with a shell raised at the front, like the {name}. |
| `look-alike:1:Rafetus swinhoei` | A flat shell, like the {name}'s. | It has a flat shell, like the {name}. |
| `theme:2` | In and around fresh water | (kept) |
| `look-alike:2:Emydoidea blandingii` | It has spots, like the {name}. | (kept) |
| `look-alike:2:Platysternon megacephalum` | It lives by forest streams, like the {name}. | (kept) |
| `look-alike:2:Carettochelys insculpta` | Its nose works as a snorkel, like the {name}'s. | It uses its nose as a snorkel, like the {name}. |
| `look-alike:2:Apalone spinifera` | Its nose works as a snorkel, like the {name}'s. | It uses its nose as a snorkel, like the {name}. |
| `look-alike:2:Heosemys spinosa` | It lives by forest streams, like the {name}. | (kept) |
| `theme:3` | Look-alikes | (kept) |
| `look-alike:3:Rafetus swinhoei` | A flat shell, like the {name}'s. | It has a flat shell, like the {name}. |
| `look-alike:3:Astrochelys radiata` | Lines fan out on its shell. The {name} has such lines too, under its shell. | Lines fan out on its shell. The {name} has them too, on its bottom shell. |
| `look-alike:3:Apalone spinifera` | A flat shell, like the {name}'s. | It has a flat shell, like the {name}. |
| `look-alike:3:Heosemys spinosa` | Lines fan out on the plates under its shell. The {name} has them on top. | Lines fan out on its bottom shell. The {name} has them on top. |
| `look-alike:3:Malacochersus tornieri` | A flat shell, like the {name}'s. | It has a flat shell, like the {name}. |
