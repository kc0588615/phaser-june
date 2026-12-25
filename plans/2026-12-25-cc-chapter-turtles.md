---
mission: cc-chapter-turtles
project: critter-connect
branch: agent/cc-chapter-turtles
status: active
started: 2026-12-25 06:41 UTC
---

# Mission: Critter Connect's first chapter, turtles and tortoises, with its quiz

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


<!-- Started by the lead for the owner ("start 1 and 2", 2026-12-25):
     mission start critter-connect /srv/critter-ai/agent-state/missions/briefs/2026-12-25-cc-chapter-turtles.md -->

### Goal

Builds 1 and 2 of the animal-group report, live. The report is `/srv/critter-ai/vault/research/critter-connect/animal-groups.md` (vault `main`, `11cd59e`): section 7 for the design, and the turtle parts of sections 1 and 3 to 5.

1. **`/explore/?chapter=turtles`** plays a run of five rounds and three hearts with the 11 turtles and tortoises only. All 11 can come up. Sets are dealt by section 4's rule, and every set asks "Does it live in fresh water?".
2. **After each round**, one line: what was found or got away, and how many of the 11 are found (section 7's words).
3. **The run ends on the chapter review**, won or lost: the *Read* page (three points and the small chart).
4. **Then the quiz:** section 5's three questions, with photo credits and sources. "Done" is saved on the device. The review and quiz open again any time at `/review/?chapter=turtles`.
5. **One chapter file and its check** (`src/clueGame/chapters.ts`, section 7), so a second chapter is data, not new code. The check fails when a claim no longer matches the records or the chapter can't deal; live, such a chapter says it is being updated.
6. **No leak of what a player has found** (M29 in `research/critter-connect/metagame.md`, and the journal's photos, section 7): the game's server and Wikimedia get the same requests with 0, 1 and all animals found.

### Why

The owner wants animal-group chapters to become the game's main mode: learning with a visible path of progress, each chapter ending "read, then quiz". This is the first one he can play. He chose to see it with its quiz.

### Scope

In:
- The chapter dealing, the chapter file and check, the round's line, the review and quiz page, saved progress on the device, the M29 map change and the journal's photo loading.
- E2E for all of it, `CONTEXT.md` terms (*Chapter*, *Chapter review*) and the docs the change makes wrong.

Out:
- The path as the home page, `/globe/`, other chapters, the place question, new species (builds 3 to 5).
- Content: no profile, trait, range or diet edits (the Cheetah, Wild Dog and Jaguar questions are still open, H10 in `handoff/vault.md`). No content build, no database writes.
- The board, the 30 moves, hearts, clues and notes, scoring, and continent mode's behaviour, apart from item 6.

### Definition of done

- Typecheck, lint, `npm test`, build and `npm run e2e:fresh` pass on the final commit; the artifact is in this mission's state folder.
- E2E shows: a won and a lost run both reach the review; the quiz by keyboard and at 390×844; a reload keeps the round, the review step and the quiz step; "done" survives a new visit; old `?place=` and `?seed=` links work as before; an unknown chapter shows an error.
- A script shows that all 11 animals are in the dealt sets and every set asks the lesson's question.
- The time to work out the sets is measured in headless Chrome with CPU throttling and recorded. A real phone is the owner's check.
- After the deploy, both new addresses answer 200 and a run can be played on the live site.
- A handoff item in `handoff/critter-connect.md` asks the owner to play it: the two addresses, what to try, what to judge (is the review clear, are the quiz questions fair, how long does it take to start on their phone), one reply line each.
- The plan's Summary says where the build differs from the report, and what build 3 should know.

### Decision rules

- The report is an AI draft. Check its claims about the code against the code, and keep its meaning if the code has moved.
- **Facts players read must be sourced.** Every line in *Read* and the quiz needs a source that says it. A missing sign never means "no". Look at each photo a question depends on and confirm it shows the feature (for Q1, the legs and toes); if it doesn't, change the question, and say so.
- WCAG 2.2 AA and `GUI.md` apply to the new screens. Board size comes first.
- Nothing about a player leaves the device. No money, ads or accounts.
- Release even though the chapter has no link from the home page: the owner tries it by its address.

### Outside reviews (owner asked for both on this work)

Astra and Gemini both review, at design (the standard Astra and Gemini review stages) and on the finished code: after `## Code review (Astra)`, run `gemini-review --code origin/main <plan>` and record it under `## Code review (Gemini)`. Ask reviewers for better ideas as well as faults. **Don't release without both:** Astra out of usage (exit 3): end with `MISSION_WAIT_ASTRA`. Any other failure of either: log it, retry in a later session, and if only that is left, add a handoff item and end with `MISSION_BLOCKED`.

### Notes

- The research mission's working files are in `/srv/critter-ai/agent-state/missions/cc-animal-groups/` (read them, don't change them): `scripts/report/chapters.json` (chapter definitions), `code/scripts/chapter-deals.ts` and `report-boards.ts` (the dealing rule as tested; section 4 has the commands).
- Section 4's rule gave the turtles 14 sets, each animal in at least 4, in under 0.2 s on this server.
- Sets are listed by number, because today's list has room for one set per animal (section 7).
- About 30 won rounds are needed to meet all 11; that is expected.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

2026-12-25, branch `agent/cc-chapter-turtles` `8ebf2989` = `origin/main` `77ba1f2b` + this plan. `$S` = `/srv/critter-ai/agent-state/missions/cc-chapter-turtles`, `$R` = `/srv/critter-ai/agent-state/missions/cc-animal-groups`.

- `npm install` clean. No migration: the repo has none, and the mission does no DB writes. `.env.local` points at live `phaser_june` (read only here; its "dev copy" comment is stale).
- `npm run typecheck` 0; `npm run lint` 0; `npm test` 371 pass, 0 fail, 1 todo (tracer, known limit); `npm run build` 0 (41 s). Logs `$S/baseline-{typecheck,lint,test,build}.log`.
- `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh`: 1547/1547 checks, 16 min 42 s, seed 7. Anywhere load median 1494 ms, 5239 ms at cpu x4. Artifact `$S/baseline-e2e/`, log `$S/baseline-e2e.log`.
- **Code since the report: none.** It was written against `77ba1f2b`, still `origin/main`. `$R/code` `src/` and `db/content/` equal this branch's (`diff -rq`), so its line links hold.
- **Dealing rule re-run** (`cd $R/code && node scripts/run-typescript.mjs scripts/report-boards.ts ../scripts/report/chapters.json '^Turt'`, 1.8 s with 24 other names): 14 sets, 4 turns, every animal in at least 4, `system:freshwater` in 100%, 1.00 map question a set, split 6 yes / 5 no / 0 no record. Same as section 4. With other names: goal reached 24 of 24. Log `$S/baseline-deals.log`.
- **Live before the change:** `version.txt` = `77ba1f2b`; `/review/?chapter=turtles` 404; `/explore/?chapter=turtles` 200, because the page exists (it has no chapter code yet), so the release smoke must check content, not only status.
- Disk 5.6 GB free.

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

- 2026-12-25 07:03 UTC: Baseline. Typecheck, lint, unit (371 pass), build, e2e 1547/1547 all green; report's turtle deal reproduced (14 sets).

## Summary
