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

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

2027-01-02, `agent/cc-picture-pairs` `d03a759e` = `origin/main` `699cbb72` + this plan. `$S` = `/srv/critter-ai/agent-state/missions/cc-picture-pairs`.

- Packages were installed at the mission's start; no tracked file changed. No migration: the repo has none, and this mission changes no data. `.env.local` points at live `phaser_june`: read only here.
- `npm run typecheck` 0; `npm run lint` 0; `npm test` 329 pass, 0 fail. Logs `$S/baseline/`.
- **E2E: the parts this mission can touch first, `panel,deals`:** 607/607, nothing not reached, no console errors (`$S/baseline/e2e/report.json`; `panel` takes 9 min, `deals` 2).
- **The full run wasn't repeated.** Only Markdown differs from `276130f8`, which CI played whole and green at the last release. The last full run here: `/srv/critter-ai/agent-state/missions/cc-guess-dots/e2e-final/`.
- Not run: `npm run build`, `npm run e2e:site`.
- **Live before the change:** `version.txt` = `699cbb72` = `origin/main`, so the release ships only this mission. CI on that commit is red for one check, the parked 20 s hint of the `panel` part (issue #122).
- Disk 4.1 GB free (91% used).

**The pictures as they are,** in `$S/before/`:

- `sets/sets-1.png` to `sets-3.png`: every picture by set: its gem (large, 28 and 19 px), the full card and the smallest card open, yes and no, and last the open card shrunk onto a 19 px gem. Made by `$S/scripts/sets.mjs <folder> <seed>` with the app's own code, so the same command makes the "after".
- `sets/faces-gems.png`: every emoji on each of the four clue gems (`CLUE_GEMS`), at 40, 24 and 19 px.
- `drawings.png` and the blind sheets of `scripts/e2e/drawings.mjs`, seed 101.
- `$S/held.txt`: every animal that holds each question's tag, for the truth reader.

**Reader test, before.** In full: `$S/before/answers.md`, key `$S/before/key.json`.

- **Naming with a word list:** not repeated. No drawing changed since cc-question-variety's readers named every one right at full size (its "Drawing tests"); only the weight card's numbers did, for pounds.
- **Pairs, "which one is X?", 25 pairs, two new readers:** all right, large and small grey. Both were only fairly sure, at both sizes, of **sea against fresh water** ("the wavy lines could be sea too"), coasts against sea, feathers against scales, and day against dawn & dusk. Of rocky against caves, and of two weights, only when small.
- **"Drawn as one set?" Both said no to ten pairs:**

| Pair | What differs in how they are drawn |
|---|---|
| fresh water / sea, fresh water / land, rocky / caves | a pattern to the card's edge against one coloured picture in a round |
| land / sea | a far slice with the pin above it against a close wave with the pin in it |
| coasts / sea | seen from above against from the side; only one has a pin |
| desert / savanna | a view with a skyline against scattered marks |
| day / night | no sky against a full dark one |
| night / day & night | ground against none |
| shell / armor | a whole thing against a close patch |
| fur / spines | a flat patch against a fan seen from the side |

- **"One set", both:** fresh water / wetlands, savanna / grassland, forest / shrubland, day / dawn & dusk, the foods, skin / fur, scales / feathers, young, company, years, weights.
- **The emoji alone on a gem.** Both readers wrong or "don't know" on seven:

| Question | Emoji | Read as |
|---|---|---|
| Land | 🏞️ | wetlands |
| Savanna | 🌾 | grassland |
| Grassland | 🌱 | don't know |
| Wetlands | 💦 | don't know (sweat) |
| Forests | 🌳 | lives in trees |
| Lives in trees | 🌲 | forests |
| Has spines | 📍 | land (a map pin) |

  Right only as a guess: shrubland 🌿, scales 💠. Fairly sure: fresh water, plants & animals, both years, caves, gives birth, fur, bare skin, only plants, day & night, the three young. Only one reader was sure of groups 👪 (the other saw a family, so birth). Both were sure of the other 15 of the 38 shown (12 of the 38 stood on a grey or purple gem, which the game never gives a question; the script is mended).

**Which pictures meet in a round,** in 100 rounds of the nine pools (`$S/together.txt`, the balance bot's `--deals` with one table added):

- Habitats meet most: savanna with grassland 6.0 and with shrubland 6.0, grassland with shrubland 3.7, savanna with wetlands 3.3, forest with savanna 3.1. Forest with lives in trees 1.5.
- Fresh water with land 0.8, with wetlands 0.4, with sea 0.02. Sea is asked in 1.3 rounds and coasts in 1.0; fresh water in 15.2.
- Of one kind elsewhere: 1–2 with over 10 young 1.0, bugs with plants & animals 0.7. Day, night, company and weights almost never meet their own kind.

So most sets are seen one at a time, rounds apart: each picture must say its word alone, and the pair can't lean on both being in sight.

Pointers for the design (facts, no conclusions):

- **Two "yes" looks come from two frames** in `CluePicture.tsx`: `GroundCard` (eight grounds: pattern to the edge, its own fill for a yes, sign in the middle) and `WindowCard` (30 tags: a round window, `PAINT.yes` round it, sign in the corner). "No" looks the same in both. Weights colour the asked bar, maps the region.
- **Fresh water on its own fill is 2.69 to 1,** under the 3 to 1 the E2E asks; `CONTRAST_KNOWN` in `drawings.mjs` lets it pass as the owner's live drawing. A redraw can end that.
- **The emoji can vanish on a gem:** the moon 🌙 on the yellow one (almost nothing is left to see), the sun ☀️ and the hand ✋ there, the egg 🥚 on orange (the last three are faint).
- **"x1", "x3" and "x10" spill off the gem,** because Noto Color Emoji draws digits wide. `EMOJI_FONT` is the same on the board and in the app. Seen with this server's Noto font, which Android has too; an iPhone's emoji font may not do it.
- **The gem's letters are black in the app and white on the board** (S, M, L: `FaceIcon.tsx` takes the text colour, `faceTextures.ts` Phaser's white).
- **One place decides the face,** `clueFace(tag)`, but it is a string with many readers: the board (`faceTextures.ts`, drawn as text at 56 of 128 px), the flying gem (`useShownOrders.ts`), `FaceIcon`, the guide card, the log's lines, the chapter's clue grid, `chapterRules.ts`, and the dealer, which never deals two questions with one face (`animalBoard.ts:168-179`). **So a changed emoji can change which decks are dealt** if it makes two tags alike or stops two being alike; changed without that, the decks stay. The balance bot with `--deals` prints a fingerprint of the decks to compare: today `c2a54f37` (`$S/deals.txt`).
- **A whole card shrunk onto the 19 px gem can't be read** (last column of `sets-*.png`). A mark drawn for that size wasn't tried.
- **The emoji over a column** is about 10 px high while its ring fills, 13 px once answered; on the board about 20.
- `CONTEXT.md:94` defines the word "face" and `docs/ANIMAL_BOARD_PAPER.md:50` is frozen.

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

- 2027-01-02 07:55 UTC · Baseline: typecheck, lint, 329 unit tests pass; E2E `panel,deals` 607/607 here. Every picture put on sheets by set, and shown to two new readers: no pair is mistaken, but ten aren't drawn as one set (fresh water and sea among them), and seven gem emoji say something else. Counted which pictures meet in a round. No code changed.

## Summary
