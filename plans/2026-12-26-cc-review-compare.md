---
mission: cc-review-compare
project: critter-connect
branch: agent/cc-review-compare
status: active
started: 2026-12-26 06:12 UTC
---

# Mission: Critter Connect, show how a round's animals compare in the round review

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


<!-- Started by the lead for the owner ("use fable to review this idea, and then have gemini review that and also read this prompt and help implement this feature", 2026-12-26):
     mission start critter-connect /srv/critter-ai/agent-state/missions/briefs/2026-12-26-cc-review-compare.md -->

### Goal

Owner, verbatim: `/srv/critter-ai/agent-state/reviews/2026-12-26-review-compare/owner-prompt.md`. They like "Easy to confuse with" and "The others". They want the review to show more than the signature: the other clue categories and trivia, for the last board and what the database holds, "perhaps a data visualization".

Add to the turtle chapter's round review (live, `ec7aa135`), between the mystery pair and "The others in this round":

1. **Clue grid.** Animals are **rows** (mystery first, highlighted), questions are **columns** (reuse the board's column labels and clue faces).
   - *Board clues*: the four questions that board asked, in order.
   - *More traits*: up to four unasked traits that differ between the five, unasked categories first (habits, life cycle, body). Each is proved for at least four of the five.
   - Three states, told apart by shape, never colour alone: yes; no (a source rules it out); no record. Visible legend, real `<table>`, tap a column for the question in full and its sources (regions: their countries).
2. **The mystery in all five categories** (body, habits, habitat, range, life cycle), marking which the board asked, with "no record" where empty, plus one or two cited trivia notes that don't repeat the signature or look-alike line.

### Reviews of the idea (read both; this brief decides)

`/srv/critter-ai/agent-state/reviews/2026-12-26-review-compare/`: `fable-review.md`, then `gemini-review.md` (Gemini on Fable's).

Settled from them:
- Grid, not radar, Venn, heatmap or "N of 117" counts.
- Animals as rows (Gemini), so names fit and the board's 54px columns are reused.
- No signature row in the grid: the card above says it, and the others' blanks would read as "no".
- Gemini's mock values are illustrations, not facts.
- Fable's data counts were not independently checked. Both reviews say no board asks a habits question; confirm.

### Scope

In:
- Data-driven from the chapter file and profiles: no turtle-specific code. About 10 more chapters will follow.
- Works on the chapter home's study reviews too (no mystery there).
- Shown sources join the page's credits. Check in `chapterRules` that every yes and no has proof. E2E, `CONTEXT.md`, docs.

Out:
- "More facts" on the other four cards (later, if the owner wants it).
- What the player filled or ruled out on the board.
- Profile edits, content build, database writes. An unsourced cell shows "no record".
- Primer, board, match, badge, continent mode.

### Gemini helps implement (owner)

- **Components:** Gemini 4 Neon writes the grid and the mystery card. Claude does the data layer, wiring and tests.
- **Copy:** Gemini writes every new player-facing line (standing from cc-turtle-badge: applied as written, never edited by Claude).
- How: from an empty folder in the mission's state folder, put copies of what it needs (data types, design tokens, `EvidenceGrid`, the review components, the owner's message, both reviews) inline or in that folder. No `.env` or secrets there. Ask for whole files **in its reply**, and save them as written:
  `agy -p "$(cat <prompt-file>)" --output-format json --model gemini-4-neon-high --mode plan --add-dir <folder> </dev/null`
- Claude may fix only what stops types, lint, tests or accessibility, and lists each fix in the Summary. Design or wording problems go back to Gemini with the reason.
- Gemini unavailable: retry in a later session; if only that is left, handoff item and `MISSION_BLOCKED`.

### Definition of done

- Typecheck, lint, `npm test`, build, `npm run e2e:fresh` pass; artifact in this mission's state folder. Load the `dataviz` skill before any chart work.
- E2E: grid on all three reviews and the study reviews; every cell matches the records; both views; keyboard; 390×844 and 320px without sideways page scroll; screenshots in light and dark.
- No new request depends on what a player has found (M29 holds).
- After deploy, the flow plays live; handoff item asks the owner to judge the review on their phone, with the screenshot path.

### Rules

- A missing tag means "no record", never "no". Every fact a player reads needs a source.
- WCAG 2.2 AA, `GUI.md`. The review is already over two phone screens: the two views share one space, and the added height is measured and recorded.
- Release as before, no home-page link.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

2026-12-26, branch `agent/cc-review-compare` `6f98daf7` = `origin/main` `ec7aa135` + this plan. Live `version.txt` = `ec7aa135`. `$S` = `/srv/critter-ai/agent-state/missions/cc-review-compare`.

- `npm install` clean. No migration: the repo has none, and the mission writes nothing to a database. `.env.local` points at live `phaser_june` (read only here).
- `npm run typecheck` 0; `npm run lint` 0; `npm test` 416 pass, 0 fail, 1 known `todo`; `npm run build` 0; `npm run content -- check` 0 errors, turtles 11 animals, 3 rounds, 0 problems. Logs `$S/baseline-{typecheck,lint,test,build,content-check}.log`.
- `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh`: 2105/2105, seed 7. Artifact `$S/baseline-e2e/` (`report.json`, screenshots, `run.log`). Chapter block 228 s, requests 195 s, the rest is the continent game. For a step, `E2E_PARTS=chapter` is enough; parts never run side by side (2 CPUs, timed loads, owner's rule).
- **Load, median of 3** (x1 / x4 CPU): chapter board 2120 / 3912 ms, primer 622 / 1518 ms, `checkChapter` 30 / 126 ms. x1 is noisy: runs 2116 to 2508.
- **Review height today** (production build, seed 7; `node $S/scripts/heights.mjs .` with `next start -p 3100`; `$S/baseline-heights.log`). The brief says "over two phone screens"; at 390×844 it is under, at 320 round 1 is over. No sideways scroll.

  | | Review 1 | Review 2 | Review 3 | Study reviews add |
  |---|---|---|---|---|
  | 390×844 (772 px view) | 1301 px, 1.69 | 971 px, 1.26 | 1051 px, 1.36 | 961 / 648 / 732 px |
  | 320×720 (648 px view) | 1412 px, 2.18 | 1085 px, 1.67 | 1149 px, 1.77 | 1139 / 812 / 916 px |

### What the records allow

From `db/content/`, no database: `node $S/scripts/run.mjs $S/scripts/grid-probe.ts`, log `$S/baseline-grid.log`. Proof = `proofOf`; regions = the chapter's `lands`.

- **Confirmed:** no board asks a habits question (R1 habitat, body, 2 range; R2 habitat, 3 range; R3 habitat, life, 2 range). Fable's 37 of 45 for round 1 is right, but counts records: 4 of the 37 have no cited proof (Floreana size, birth, lifespan; Yangtze size). R2 34, R3 38 of 45. Signs: 14 to 19 per animal in round 1, as Fable says; up to 25 in the chapter.
- **Extra traits proved for at least 4 of 5, with a yes and a no** (order as in the log's `ROUND` lines; `.` no record):

  | Round | Habits | Life cycle | Body | Habitat, range |
  |---|---|---|---|---|
  | 1 | `diet:plants` NNYNY, `diet:mixed` YYNYN | `young:one` YNNN., `young:few` NNYN., `young:many` NYNY. | none | 7 habitat, 6 range |
  | 2 | `diet:insects` YNNYN, `diet:mixed` NYYNY | **none** (`young` proved for 3) | **none** | 4 habitat, 3 range |
  | 3 | `diet:plants`, `diet:insects`, `diet:mixed`, `activity:day` .YYNY, `activity:night` .NNYN | `young:few`, `young:many` | **none** | 7 habitat, 3 range |

For the architect:

1. **Body never qualifies:** `covering` is the same for all, and `size` is proved for at most 3. Round 2 has only habits outside habitat and range. So "unasked categories first" can't fill every view; body shows on the mystery card only.
2. **Mirror columns:** diet in rounds 1 and 2 gives two columns that are exact opposites, and so does `activity` in round 3. Two values of one trait say one thing twice: consider one column per trait.
3. **Region cells can contradict the record:** `lands` gives Yangtze East Asia and Spurred the Middle East; their records don't. A derived region column needs both to agree, as `answerProblems` demands of asked ones (R1 `region:east-asia`, `region:west-asia` fail this).
4. **`size:small` in round 1** is proved for Floreana and Yangtze only by the question's own `pages`, so grid cells and credits must read those too. `reviewFacts` credits no question source today.
5. **Mystery card gaps:** without cited proof are Floreana's size, birth and lifespan and Yangtze's size: "no record" by the brief's rule. Size has no record at all for four: Spiny Softshell, Spiny Hill, Big-headed, Pig-nosed.
6. **`habitat:marine`** is yes for Radiated ("Coasts & sea?"): true to its record, odd to read for a tortoise.
7. **Notes:** 19 to 34 per animal, all with a cited page, 20 to 173 characters.
- Disk 5.1 GB free.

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

- 2026-12-26 06:42 UTC · Baseline: all checks pass, E2E 2105/2105; review heights measured; probe of what the records allow (body never qualifies for "More traits", round 2 has only habits outside habitat and range).

## Summary
