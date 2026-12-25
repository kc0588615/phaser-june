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

- [ ] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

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

## Summary
