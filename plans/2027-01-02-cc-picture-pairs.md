---
mission: cc-picture-pairs
project: critter-connect
branch: agent/cc-picture-pairs
status: active
started: 2027-01-02 07:36 UTC
---

# Mission: cc-picture-pairs: clue pictures that belong together and differ where it counts

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


Approved by the owner on 2027-01-01 ("i want you to design missions. and then run them"). Last of four in a chain; starts from `main` after cc-guess-dots.

### Owner's words (2027-01-01)
"have the image gem output be more consistent and coherent across themselves and in opposition to the other: eg: salt vs fresh water"

### Goal
Pictures of one kind look like one set, and two opposite answers look like opposites: the same scene with one clear difference.

### What is there (looked at on 2027-01-01)
- Sheets of every drawing: `docs/playtests/2026-12-31-continent-panel-drawings.png` and `docs/playtests/2026-12-31-question-variety-drawings.png`. Code: `CluePicture.tsx`, `tagDrawings.tsx`, `signDrawings.tsx`, `RegionMap.tsx`; the gems' emoji: `src/clueGame/clueFaces.ts`.
- **Water, the owner's example:** fresh water fills the whole card with small waves; the sea is a round picture with one breaking wave and a map pin; the coast is a round picture of a beach; land is round with a pin.
- **Places in two styles:** forest, savanna, shrubland, grassland, wetlands, rocky places, desert and fresh water fill the card; caves, coasts, sea and land sit in a round window.
- **"Yes" in two styles:** a full card turns its own colour with the tick in the middle; a round one turns green with the tick in the corner.
- **Two pictures for one fact:** the gem on the board and over the column has an emoji, the panel a drawing, and they don't always match.

### Must do
1. **Audit every question picture** as sets and pairs: water (fresh, sea, coast, wetlands) and land; the habitats; day, night, dawn and dusk, both; alone, pairs, groups; 1–2, 3–10, over 10 young; eggs and live birth; 5–20 and over 20 years; the coverings; the diets; the weights. For each, what is shared, what differs, and what breaks the set. Put it in the plan.
2. **Write the rule** in a few lines in `docs/CONTENT_SOURCES.md#adding-a-drawing`: what a set shares (frame, scale, ground line, viewpoint) and that one thing alone differs.
3. **Redraw only what breaks a set.** Water first: fresh and salt water must be told apart at a glance and read as a pair. The owner has passed every present drawing as fine, so a picture that fits its set stays.
4. **One way to say yes and no** across all of them, unless the audit shows why two are better.
5. **The gem's emoji and the panel's picture show the same subject.** Where a small version of the drawing is readable at the size the gem has over a column (about 19 px) and on the board, consider it; where it isn't, choose the emoji that matches. No two questions in one round share a face.
6. **True for every animal it stands for:** no drawing is false for any animal with that tag, and none hints at one animal.

### Rules
- Turtle rounds use the same pictures; its copy isn't reworded.
- Colour is never the only difference. WCAG 2.2 AA, light and dark, and at the smallest panel.
- SVG in the code, as now. No new library, no rule, content or database change. Nothing else on the screen changes.

### Process
- Usual reviews: Fable, Astra and Gemini on the architecture; Astra on the code at the end.
- **Reader tests** as in the docs, before and after: name each picture with no words; and for each pair, "which one is fresh water?" with both side by side. A redrawn picture that reads worse than the old one isn't used.
- Full E2E once at the end. The `panel` part's 20 s hint check fails on GitHub (issue #122): parked, leave it alone.
- Artifact: `/srv/critter-ai/agent-state/missions/cc-picture-pairs/e2e-final/`, and one before-and-after sheet, by set, in `docs/playtests/`.
- Release as usual. One handoff item: judge the before-and-after sheet.

### Out of scope
The witness notes' drawings, except one that clashes with a redrawn question; photos; maps; and the "corner match" idea, which the owner dropped.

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
