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
