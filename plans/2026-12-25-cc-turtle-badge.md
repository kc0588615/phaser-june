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
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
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

- 2026-12-25 19:58 UTC, Baseline: typecheck, lint, 402 tests, build, content check pass; E2E 1827/1827 (22.2 min). The three boards all deal today. Next: Architecture.

## Summary
