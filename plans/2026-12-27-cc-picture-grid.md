---
mission: cc-picture-grid
project: critter-connect
branch: agent/cc-picture-grid
status: active
started: 2026-12-27 20:23 UTC
---

# Mission: Critter Connect, a quieter table on every board and a picture panel for the turtle chapter

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


<!-- Written by the lead for the owner (2026-12-27). The owner approved it in chat on 2026-12-27:
     mission start critter-connect <this file> -->

### Goal

The evidence grid becomes calm and easy to read on every board (turtle chapter and continent game). In the turtle chapter's rounds, what the player unlocks also shows as pictures in one panel above it, with very few words.

### Why

The owner finds the grid visually busy and not fun. They chose design 1 of the Opus round, and asked that unlocked clues show as pictures rather than text.

### Start from

In `/srv/critter-ai/agent-state/reviews/2026-12-27-hud-ideas/opus/`: `report.md` (design 1, part 1), `mockup.html`, `src/`.

For the drawings: `/srv/critter-ai/vault/research/critter-connect/field-hud.md`, `field-hud/in-round-pictures.jpg`, and the mockup `/srv/critter-ai/agent-state/missions/cc-field-hud/mockups/field-hud.html`.

### Scope

In:

1. **Quiet table.** No boxes or question marks: an unknown answer is a small dot, still tappable for a pencil guess. Answers are Yes and No. The camera's answer sits at the top of its column; the "On camera" row goes. **All boards.** What that row does today must move, not vanish: opening the witness notes, where a collected witness gem flies, the count of ruled-out animals a screen reader hears, and the reveal at round end.
2. **Picture panel** (turtle chapter only; the continent game keeps its status line), above the table, in place of the status line. The picture is the main thing. It has a short label (a few words, no sentences). The hints the status line shows today (`roundHint.ts`) still appear, and screen readers still hear changes.
3. **Pictures.** Region questions: a map (dashed = open, filled ✓ = yes, hatched ✗ = no). Habitat and water questions: the research's ground patches. Weight: the mockup's scale. Witness notes: the research's ten turtle clue drawings. Anything without a true picture (such as "one young at a time"): its category mark and its word.
4. **Old marks stay on the map.** Every answered region keeps its ✓ or ✗, and the view zooms out as far as it needs. Rounds 2 and 3 ask about regions on different continents: if those can't be read at phone size, show the newest region big and the earlier answers as small marks beside it.
5. **Collected clues stay.** Each witness note remains as a small picture in the panel, and a tap shows it big. It still works when a round has more notes than fit in one row.
6. **Two at once.** When one move changes two questions: show a new camera answer first; otherwise the question that got the most gems.
7. **Ruled out** shows as that animal's photo with ✗. Only for animals that really are ruled out (by Auto rule-out or by the player).
8. Tapping an animal shows it in the panel with Rule out / Bring back. No button is clipped with the longest name.
9. **Words that point at the old grid.** The how-to and the hints mention the "On camera" row and tapping a "?". They describe the new screen, in one set of words for all boards where the screens are the same.

Out: the family table and TanStack Table (later; the owner hasn't decided on showing families mid-round); the picture panel on continent boards; any theme change; new database content.

### Rules

- A clue's drawing is the same for every animal that has that sign, and never chosen by the hidden animal's class.
- No animal outline or true drawing during a round.
- Keep what the grid does today: sliding a photo, holding a row for the guide, a question lighting up its gems, gems flying to their question, the board's size.
- Every picture has a word on screen and an accessible name. Nothing is told by color alone. WCAG 2.2 AA, reduced motion, light and dark.
- `turtles.copy.json` is Gemini's: don't reword by hand. Gemini writes any new player-facing words at the end.

### Definition of done

- `npm run e2e:fresh` passes (both the game and chapter parts), with its artifact. Typecheck and lint pass.
- Screenshots at 390×844 and 375×667 of: round start, a question filling, a camera answer, a witness note, a tapped animal, two clues collected. They are in the mission state folder and named in the Summary. On the short phone the panel is still readable.
- The same screenshots of a continent board's quiet table, mid-round and at round end.
- A playtest of one turtle chapter round and one continent round.
- Released as usual, so the owner can judge it on their phone.

### Decision rules

- The owner asked: Fable reviews the plan before anything is built (the pipeline's Fable review). If it can't run, don't implement: add a handoff item and stop.
- Build with the drawings that already exist. Draw no new clue pictures; the owner wants to judge the style first (2026-12-27).
- When a choice is arguable, take the safest option, record it and carry on.
- Simple beats rich. Cut any picture that doesn't help the player work out or remember the animal.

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
