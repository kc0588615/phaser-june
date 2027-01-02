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
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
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

Prototypes: `$S/proto/` (throwaway, drawn with the app's own grounds and gems). `drawings.png` is the target for the redraws, `places.png` the whole set of places, `faces3.png` and `canvas.png` the gems. **(D1)** to **(D9)** mark choices to record under Decisions.

### Findings, by impact

1. **Two frames give two looks for one thing** (DRY, SRP). `CluePicture.tsx:59-74` (`GroundCard`) and `:95-109` (`WindowCard`) each build the patch, the edge, the window and the sign. So "yes" has two looks, and a place looks different by which frame it landed in. Fix: one frame.
2. **Fresh water never says which water it is.** `tagDrawings.tsx:17` is small waves to the edge. Nothing in it says "fresh", and sea and fresh water are almost never in view together (0.02 rounds). A reader only knows by elimination. Fix: the picture shows the land round the water.
3. **A face on a gem is drawn by hand in three places** (DRY): `FaceIcon.tsx:8-13`, `useShownOrders.ts:34-37`, `faceTextures.ts:20-21`. They share only the height and the font. Hence:
   - S, M, L are white on the board (1.4 to 1 on yellow, 2.0 on green, 2.4 on orange). In the app they take the text colour: black in light mode, near white in dark.
   - Nothing keeps a yellow moon off a yellow gem.
4. **"x1", "x3", "x10" spill** because the colour emoji font draws their digits (`clueFaces.ts:11`).
5. **Seven faces say another question** (Baseline). Four of them say each other's: 🌳 reads as lives in trees, 🌲 as forests, 🌾 as grassland, 🏞️ as wetlands. 📍 reads as land. The pictures are fine; they're on the wrong tags.
6. **Fresh water on its own fill is 2.69 to 1**, let through by `CONTRAST_KNOWN` (`drawings.mjs:31-32`). A known failure passes in silence (fail fast). The redraw ends it, and the exception goes.
7. Small: `EARTH` is private to `signDrawings.tsx:9`, and the new drawings need it. The headers of `clueFaces.ts:1-3` and `faceTextures.ts:1-2` still promise drawn faces "later (Part 4)".

**Fine as they are:** `clueFace` as the one place that picks a face, `pictureOfQuestion`, `StateSign`, `Hatch`, `RegionMap`, `WeightCard`, the dealer. `clueFace`'s ❓ stays: `chapterRules.ts` gives it tags that may be wrong and reports them itself.

### 1. The audit

"Not one set" is the two Baseline readers' answer. Open cards, unless it says otherwise.

| Set and pair | Shared | Differs | What breaks the set | Verdict |
|---|---|---|---|---|
| **Fresh water / sea / land** | nothing | frame, scale, viewpoint, pin, colour | all of it; fresh water alone could be sea | **redraw all three** as one scene |
| Coasts / sea | round, blue water | coast from above, sea from the side; pin in one | viewpoint, pin | **redraw coasts** in that scene |
| Wetlands / fresh water | waves, whole card | reeds | nothing today. Later: a pattern beside a scene | wetlands **stays**: it meets savanna (3.3) and the other grounds, fresh water only 0.4 **(D1)** |
| Forest, savanna, shrubland, grassland, wetlands, rocky | whole card, upright marks row on row, one line colour | the mark | open they are lines on white, where every other place is coloured | drawings **stay**; **restyle**: their colour from the start |
| Desert / savanna | whole card, line colour, sparse marks | desert has a skyline | the viewpoint, a little. Named right every time; they meet in 1.0 | desert **stays**; restyled as above |
| Rocky / caves | stone | pattern to the edge / coloured lump in a round | frame, scale | **redraw caves**: the same picture, out to the edge |
| Lives in trees / forest | trees | one tree and a pin / rows of them | nothing: a habit, not a place; the one tree is the difference | stays |
| Day / night | ground line, disc above it | light or dark sky | nothing: the sky is the one difference | both stay |
| Day / dawn & dusk | ground line, sun, rays | high or half down | nothing | both stay |
| Night / day & night | dark sky, stars, disc | no ground; disc larger and lower | ground line, scale | **redraw day & night** |
| Alone / pairs / groups | the same patch, dots | how many | nothing | stay |
| 1–2 / 3–10 / over 10 young | parent dot left, young right | how many | nothing | stay |
| Eggs / gives birth | grey, one outline, no ground | an egg / a body with a young one in it | nothing (one reader of two) | stay |
| 5–20 / over 20 years | the same calendar | number, sheets under it | nothing | stay |
| Skin, fur, feathers, scales, armor | a patch close up, grey, fills the round | the texture | nothing | stay |
| Shell / armor | grey, ink | whole thing / patch | scale. A patch of plates would be **false**: three of the eleven are softshells or the Pig-nosed Turtle, which have none | shell stays |
| Fur / spines | grey, ink | flat patch / fan from the side | viewpoint. From above a spine is a dot or a hair | spines stays |
| Plants / meat / bugs / plants & animals | the food itself, same size; the last shows the other three | the food | nothing | stay |
| Five weights | the same five bars | which bar | nothing | stay |

So: **six redraws** (fresh water, sea, land, coasts, caves, day & night), **one restyle** (seven grounds), and the rest untouched.

### 2. The rule, for `docs/CONTENT_SOURCES.md#adding-a-drawing`

> **Sets.** Questions of one kind are one set. A set shares its frame, scale, ground line and viewpoint, and one thing alone differs: that thing is the answer to the question.
> - A place fills the card (a pattern in `GROUND_LINES`, or a scene in `SCENES`). Anything else stands in the round.
> - Land, fresh water, sea and coast are one scene, cut through from the side, with a pin at the surface: only what is under the pin differs. By day, at night, at dawn & dusk and day & night share a ground line with a disc above it: only the sky differs.
> - Each picture must say its word alone: two of a set are rarely seen in one round.
> - The answer never changes a drawing. It goes round it: green and ✓ for yes, hatching and ✗ for no.
> - The gem's face (`clueFaces.ts`) shows the same subject. Look at it on all four clue gems, at 19 px.

### 3. The redraws

All are `TAG_DRAWINGS` entries in its round of 36 units (window: centre 18,18, radius 17). A scene's marks go on past the round, from x −26 to 58 and y −12 to 48, which covers the card at both sizes. Lines are `ink`, 1.7 wide. The smallest card is 53x40 px. Exact paths: `$S/proto/drawings.mjs`; lift them from there.

**The water scene.** Shared: side view, cut through; ground line at y 17; `Marker` in the middle, its point at the surface; empty sky. Colours: earth `EARTH` #a98a62 (ink on it 3.9), `water` #8cc4dc (ink 6.6), wave lines #1f5f7e as the sea has now (3.7), soil as short ink dashes.

| Picture | Under the pin | Small, and without colour | True of all, hints at none |
|---|---|---|---|
| **Fresh water** | Flat earth left and right, and between them a hollow 26 wide and 16 deep, its bottom round. Water in it from y 20, just under the banks, with three rows of small ripples. The pin's point dips in | The bowl, with a bank on each side. In the answer's window both banks still show (about 4 units each) | Any river, stream, lake or pond looks like this cut through. No reeds (wetlands), no trees, no depth or flow |
| **Sea** | Water from edge to edge, no land. Breaking waves 30 long and 14 high, all curling right, the pin in the trough between two; under them three rows of ripples | Two large curling crests | Its one holder lives in the sea near the coast. No depth, no bottom, no far horizon |
| **Land** | Earth from edge to edge, flat, with soil dashes. The pin stands on it | A dark half under a plain line | 112 holders, all on some ground. No grass, stones or sand: those are other questions |
| **Coasts & sea** | Earth on the left that slopes down under the sea from about x 2; the sea's wave, smaller (19 by 11.5), on the right. The pin at the waterline | Half earth, half water, one crest in the window | Beach, estuary, mangrove: all are land that ends in the sea. Earth, not sand: sand would be only one of them |

- **Fresh against sea, alone and in grey:** banks on both sides and ripples, against no land and high curling waves. Two signs, each enough by itself.
- **Coasts against fresh water:** one bank and a breaker, against two banks and ripples.

**Caves.** Today's cave, out to the card's edge: `rocky`'s grey (#cfcac0), a jagged top edge near y −5 to 2, cracks, the ground line at y 35. The dark mouth is 27 wide and 29 high with two stone teeth, in the middle, so it fills the window. Beside rocky places: the same stone, with a way in. True of both holders; nothing of a den, a bat or a burrow.

**Day & night.** The ground of day and night (`#cfcac0` from y 28.5). One disc, radius 7.4, at (18, 14): left half sun with rays on a light sky, right half crescent on a dark one with four stars. Stays in the round.

**Restyle: the seven grounds (D2).** Each shows its own fill from the start, not only on a yes. No line changes. Every line is 3.7 to 1 or more on its fill.
- Why: every other picture has its colours from the start, and "a pattern against one coloured picture" is what both readers named. The fills are the ones the owner passed. See `places.png`, 1 against 2.
- Cost: an open ground now looks a little like yesterday's yes. The dashed edge, no ✓ and no green round it tell it apart.
- To undo it: drop the one `<rect>` that paints the fill.

**If a redraw reads worse than the old one** (test in section 7): redraw it once, test the places group again, then fall back.
- Fresh water, sea and land stand or fall together, or the set is broken again. Falling back: today's three, with fresh water's line in #1f5f7e, so that its contrast still passes.
- Coasts, caves, and day & night each fall back alone. An old one stays in the round: take it out of `SCENES`.

### 4. One yes, one no

**One way (D3).** A drawn card's answer goes round the drawing: green or hatching, and the ✓ or ✗ in the same corner. An answered place closes to the round window, as a "no" does today. This is today's look for the 30 tags in the round, and for every "no". Only the yes of the grounds changes.

- Why not the other way, each card in its own colour with the ✓ in the middle: most drawings have no ground colour, and the ✓ would cover the pin, the cave or the one tree.
- **Weights and maps keep theirs.** There the asked thing is one part of the picture, so that part takes the green or the hatching and the sign. Same paint, same sign, and no window to go round.

The code:

- `CluePicture.tsx`: `DrawnCard` replaces `GroundCard` and `WindowCard`, for the kinds `ground`, `tag` and `mark`. It picks the marks (pattern, scene, drawing or category mark) and the clip: the whole card for an open place, else the window. `Card`, `edge`, `windowOf`, `cornerSign`, `WeightCard` and `Note` stay.
- `tagDrawings.tsx`: `GROUND_LINES` loses `freshwater` (`fill`, `line` and `d` stay for the seven). `TAG_DRAWINGS` gets the six. New: `SCENES`, the five tags that fill the card (the four of the water scene, and caves), `breaker(length, height)` beside the other marks, and `EARTH`, exported as `SKIN` is.
- `roundPanel.ts`: `system:freshwater` moves from `GROUNDS` to `DRAWN_TAGS`, and `freshwater` leaves `Ground`. No new kind, so `data-picture` and the E2E's loop over `ground` and `tag` hold.
- **Gone:** one frame, the ✓ in the middle, the fill that depends on the answer, the freshwater pattern, `CONTRAST_KNOWN`.

Data flow is unchanged: tag → `pictureOfQuestion` → `CluePicture`. Nothing here learns the animal or the mystery.

### 5. The gem's faces

**Emoji stay; no drawn marks (D4).** I drew eight marks for 10 to 23 px (`faces2.png`). At 10 px only the moon beat its emoji, and a dark edge fixes that emoji as well. Marks would need a second way to draw in Phaser, the flying gem and React, and flat marks beside glossy emoji would make the gems less of a set. 31 of 38 emoji already read right.

**Every face gets a thin dark edge and one ink (D5).** The moon, and the faint sun, hand and egg, then show on all four gems (`canvas.png`). Letters are `ink` everywhere: 4.9 to 1 on the blue gem's colour (3.2 at its dark foot), more on the others.

| Question | Now | Target | Why |
|---|---|---|---|
| Forests | 🌳 | 🌲 | both readers read 🌲 as forests |
| Lives in trees | 🌲 | 🌳 | both read it so, and it is the panel's one round tree |
| Grassland | 🌱 | 🌾 | both read it so; the panel's tufts |
| Savanna | 🌾 | 🌳🌾 | trees and grass, as the panel. No single emoji says it, and it is the question asked most (27 in 100 rounds) **(D6)** |
| Wetlands | 💦 | 🏞️ | both read it so; the question says "rivers, lakes, marshes" |
| Land | 🏞️ | 📍 | both read it so; the panel's pin. The other three of the scene have a pin too, but their faces are water |
| Has spines | 📍 | 🌵 | the spiny thing. Spare: 🪡 |
| 1–2, 3–10, over 10 young | x1, x3, x10 | 1️⃣ 3️⃣ 🔟 | the same numbers, one glyph each: no spill |
| Lives in groups | 👪 | 👤👥 | 👪 read as a family (birth). One, two, three heads, as the panel's dots **(D7)** |
| By day, at night, bare skin, lays eggs | ☀️ 🌙 ✋ 🥚 | the same | the edge fixes them |
| Fresh water, sea, coasts | 💧 🌊 🏖️ | the same | a drop, a breaker, a shore: as the panel |
| Both years | ⏳ 🕰️ | the same | "time", as the calendar. Two calendar emoji can't be told apart |
| Day & night, dawn & dusk, alone, pairs, shrubland, desert, rocky, caves, the other coverings, the foods, gives birth, weights, regions | | the same | read right; the subject matches |

- **One description of a face on a gem.** `faceGlyphs.ts` gets `FACE_INK`, the edge, `faceScale(face)` (0.66 for a face of two emoji, else 1) and `faceStyle(gem, face)`: place, font, size in em, ink, edge, no wrap. `FaceIcon` and `flyGem` both use `faceStyle`. `faceTextures.ts` uses the same constants: 56 px times the scale, `FACE_INK`, and the edge as the text's shadow (blur 5, drawn twice, with padding so that it isn't cut).
- **`GuideCard.tsx:243`** is 24 px wide, so a two-emoji face takes `faceScale` there too. The log, the status line and the chapter's clue grid have room for two.
- **The decks can't change.** The dealer, `chapterRules.ts` and the `deals` part only ask whether two faces are equal. Today no two questions are alike except regions with regions, and the new table keeps exactly that. `$S/proto/alike.mjs` compares the groups of alike tags over all 66 questions: the same. The proof at the end is the bot's `--deals` fingerprint, still `c2a54f37`, run as the Baseline ran it.
- **If a face reads worse,** go back in chain order, or two questions share one: 📍 (spines, then land), 🏞️ (land, then wetlands), 🌾 (savanna, then grassland), 🌳 and 🌲 together. Second choices: spines 🪡, land 🟫, groups 👪. Run `alike.mjs` after each.

### 6. Files

| File | Change |
|---|---|
| `src/components/animalBoard/CluePicture.tsx` | one frame for drawn questions |
| `src/components/animalBoard/tagDrawings.tsx`, `signDrawings.tsx` | six drawings, `SCENES`, `breaker`; `EARTH` shared |
| `src/clueGame/roundPanel.ts` | fresh water is a drawn tag |
| `src/clueGame/clueFaces.ts` | eleven faces, header |
| `src/game/faceGlyphs.ts`, `faceTextures.ts`, `src/components/animalBoard/FaceIcon.tsx`, `useShownOrders.ts`, `GuideCard.tsx` | one description of a face |
| `src/components/animalBoard/CategoryMark.tsx:3` | its comment names 🌲 as the trees question's face |
| `scripts/e2e/drawings.mjs` | `CONTRAST_KNOWN` goes. Grounds are checked on their fill only, as they no longer stand on paper. Added: the scenes' pairs (wave on water, ink on water, ink on earth, mouth on rock) |
| `docs/CONTENT_SOURCES.md` | the rule; the table row for a place |
| `docs/CLUE_MATCH.md:28`, `CONTEXT.md:94` | how a yes looks; a face is one emoji, two, or letters |

**Untouched:** notes' drawings, maps, weight bars, photos, the dealer and every rule, content, database, copy, sizes of the board and the panel. `burrower` (a note) is also earth cut through, but it has a dark hole and a mound and no pin, so it doesn't clash. `swimmer` and `one_island` don't either. The third reader confirms this.

### 7. How each claim is checked

- **Truth:** one fresh reader gets the new sheet, each question and `$S/held.txt`, as in the docs.
- **Naming:** the docs' blind test for the groups `places` and `habits`, two fresh readers each. Body and life pictures don't change, so they aren't repeated.
- **Alone:** two more fresh readers. Each gets one water card, large, then small and grey: one gets fresh water, the other sea. "Fresh water, the sea, or could be either?" Must be right, and not "either".
- **Pairs and faces:** the Baseline's questions with the Baseline's script, two fresh readers. Pass: 25 of 25 again; sea / fresh water "sure"; the water pairs, rocky / caves and night / day & night are now one set; the seven faces read right; no face that read right before reads wrong.
- **`sets.mjs` draws the gem by hand,** so it would hide the edge and the two-emoji size. For the "after" it must use the app's `FaceIcon`. Phaser's side is judged on E2E screenshots of the board.
- **Looks:** the sheets, and the `31-panel-drawn-*` screenshots in light and dark at the smallest panel.
- **Code:** typecheck, lint, unit tests; E2E `panel,deals,chapter,guesses` while working; everything once at the end. The fingerprint.
- **Artifact:** one before-and-after sheet, by set, in `docs/playtests/`.

### 8. Risks

- **An open ground looks like the old yes (D2).** Shown first in the owner's item, with how to undo it.
- **🌳🌾 and 👤👥 are small at 19 px.** On the board they are clear. The word stands under the column.
- **Keycaps look like the region arrows:** both are blue-grey squares. The sign in them differs, and so does the gem. The face readers see some of both.
- **📍 is also the Range category's mark (D8).** The column's own mark says Habitat. If readers take it for a place on the map, use 🟫.
- **Two emoji make a status line one character longer.** The `panel` part checks that it fits.
- **Other phones' emoji differ.** All targets are as old as those in use (🌵 🏞️ 🔟 older; 🪡 as 🪶). The edge needs only the glyph's outline. Not testable here.
- **The turtle rounds change too:** fresh water, grounds, faces. The brief says so; name it in the Summary.

### Rejected alternatives

- **A sea ground of large waves, and fresh water as it is:** fresh water alone still doesn't say "fresh".
- **Fresh water as a river from above, with grass:** reads well, but land and sea have no such view, and it is only a river.
- **Everything in the round, open too:** no redraw at all, but savanna would be one tree, and the grounds are asked most.
- **The ground's fill only in the window of a yes:** keeps the open look, but the answer would change a drawing again, and the places stay half coloured.
- **Redraw wetlands into the scene (D1):** breaks it from the grounds it meets, to match one it seldom does.
- **Redraw desert, shell and spines because the readers said so:** false for some, or nothing gained (D9).
- **Drawn faces for all 38 questions:** see D4.
- **A white disc under each face:** fixes the contrast too, but hides the gem's colour, which is what the player matches.
- **Putting a text font before the emoji font to mend "x10":** could turn ☀️ and ⏳ into black and white glyphs on some phones.

### For the reviewers to look at

Seen on the prototypes by the lead, not settled:

- **The sea in the answer's window loses its crests.** In `drawings.png` and `places.png` the round cuts both, so a yes or a no at the smallest card is mostly blue with a pin. The open card reads well. A crest inside the round, beside the pin, may be needed; coasts has one.
- **D2 recolours seven grounds the owner passed.** The brief says to redraw only what breaks a set. Is the set worth it, or are lines on white enough once the yes is the same for all?

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **The sea's answered card doesn't say sea** (the reviewers' first point: yes, fix it). With `breaker(30, 14)` from x −46.4 the curls stand at x 2–7 and 32–37, y 6–12, and the round (18, 18, r 17) is only x 4–32 wide there. So it cuts the left curl in half and the right one away. At 53x40 px what is left is a blue round with a pin (enlarged: `$S/proto/fable/zoom.png`, made with the prototype's own `card`). That is what the Baseline readers said of today's fresh water. Put one whole crest inside the round, beside the pin. The simplest way: the sea takes the coast's breaker (19 by 11.5). It fits whole, and the two then share a scale, as the plan's own rule asks.
   - The same for every scene: what tells it must lie inside the round **and** clear of the corner sign. At the smallest card the sign (centre 96,66, r 19.2) hides the round's lower right: about 11 units round (38, 30) in the drawing. Fresh water's right bank is a sliver about 3 px wide there, so "both banks still show" holds only at full size. Its left bank, bowl and pin are enough; say so, and keep the sea's crest up and left.
2. **Section 7 tests open cards only, and not the new neighbours.** The Baseline's pair sheets (`pairs-blind*.png`) and the "alone" test show the open card. D3 makes every answered place a round cut from a scene drawn for the whole card, and that is what stays on screen. Without a test the fault in 1 passes. Add:
   - to "alone": the sea and fresh water as yes and as no, at the smallest card, in grey, with the same pass rule;
   - to the pairs: fresh water / coasts and land / coasts. The Baseline's 25 lack them, and the redraw makes these alike in all but one thing (the brief: "for each pair").

MISSED:
1. **With D2, the round can't be seen inside a yes.** A ground's fill against `PAINT.yes`: forest 1.16, grassland 1.40, wetlands 1.55, rocky 1.65, shrubland 1.67, savanna 1.88, desert 2.00. Paper is 2.61 today. The scenes' earth is 1.20. So for the places asked most, "green round the drawing" is a green card with a few marks. The ✓ and the solid edge still say yes, so no rule breaks, but the one yes looks like two again. A thin ink ring round the window, as `Note` has a soft one, mends it for every card in one line.
2. **The `panel` E2E may never show a scene.** Its loop (`panel.mjs:604`) takes one `ground` and the first `tag` it finds, which can be a round one. So the new path (a tag that fills the card while open and closes to the round once answered) isn't sure to run in the app, or to be in the `31-panel-drawn-*` screenshots that section 7 leans on. Add fresh water (15 in 100 rounds) to that loop.
3. **`faceScale` can't go by length.** ☀️ and 🏞️ are two code points, 1️⃣ is three, "XL" is two letters. Say how a two-emoji face is told (two `\p{Extended_Pictographic}`), or the planner will guess.
4. **D9 leaves out day / night.** Both readers said "not one set" (no sky against a full dark one), and the audit keeps both. Record it with its reason, as for desert, shell and spines.

Checked and found right: the cited lines; the scene covers the card at both sizes (x −7 to 140, y −5 to 101 at full size); every ground line is 3.7 to 1 or more on its fill; the dealer, `chapterRules.ts` and `deals.mjs` only ask whether faces are equal, and the new table keeps all non-region faces different; each question has its own gem in a round, so alike faces never have to be told apart there; the holders of caves, sea, coasts, spines and shell in `held.txt`; no chapter copy names a picture's look; `FACE_INK` in `src/game/` is outside the theme check's roots.

SHOULD-CONSIDER:
1. **D2 (the reviewers' second point): keep it.** Without it the redraw itself makes the split the readers named: five coloured scenes beside seven line drawings. Rocky (lines on white) wouldn't pair with caves (grey stone), which the plan promises, and wetlands would leave fresh water, which is "one set" today. No line changes and the fills are the owner's. But settle it before coding: give blocks 1 and 2 of `$S/proto/places.png` to the two set readers, and put their answer in the owner's item.
2. **Make D2's undo truly one line:** keep the `drawings.mjs` check on the paper too. Every ground passes it today (5.2 or more), and then an undo needs no E2E change.
3. **Young: try plain "1", "3", "10" in the letters' ink,** drawn by a text font that `faceStyle` picks only for a face with no emoji in it. No spill on any phone, no likeness to the region arrows, the same style as S to XL, and the emoji font order stays as the plan rightly left it. Put them on the face sheet beside the keycaps.
4. **Land's 📍 names what all four scene cards share,** so by the plan's own rule it says none of them; the readers read it as land from today's picture. In the after test, also ask which of the four scene cards the face goes with. If they split, 🟫. And 🌵: Noto's 🏜️ has a cactus in it too, so watch for "desert".
5. **On the after sheet, look at the blue busts (👤 👥 👤👥) on the blue gem and the red pin on the orange one.** D5 names only the moon, sun, hand and egg, and these are as close to their gem's colour.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. The shared answer frame clips essential visual information. The prototype loses the sea’s breaking waves and compact savanna’s grass. Require every drawing’s distinguishing features to survive the answered window and corner sign.
2. Section 7 cannot reliably detect that regression. Test recognition in open, yes and no states at the smallest size in greyscale. Explicitly exercise a scene in the panel E2E.

SHOULD-CONSIDER:
1. Keep D2. Consistent fills bring the grounds and scenes together without redrawing accepted artwork.
2. Keep face selection and scaling metadata together so React and Phaser cannot interpret compound faces differently.
3. Compare the complete face-equivalence groups against the baseline after every fallback. A sampled deal fingerprint alone cannot prove unchanged dealing rules.
4. Test whether readers associate the land pin with land specifically, since all four water scenes share it.
5. Remote freshness is unverified. The read-only workspace blocked fetching. Reviewed `agent/cc-picture-pairs` at `1bdc4a09`.

**Checked by the lead, for the Revision:** must-fix 1 is right, and wider than Fable's point. In `$S/proto/places.png`, at the smallest size, an answered savanna is one tree with no grass, and an answered forest is one tree too, close to the "lives in trees" picture. Today a "no" already looks so; the one yes (D3) makes it so for a "yes" as well. On its 5th point: `git fetch` ran just before this review, and `origin/main` had nothing new.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **`FACE_INK` (`#383329`) fails WCAG 2.2 AA text contrast on the gem gradients, with no check catching it.** The brief requires WCAG 2.2 AA (`plans/2027-01-02-cc-picture-pairs.md:41`). The letter faces (`XS`–`XL`, rendered at 10–20 px) are normal text and need 4.5:1, not 3:1. Against `blue.svg:3` (`#7dd0ff` → `#2f7df6`), `#383329` at `FACE_Y.blue = 60` (`src/game/faceGlyphs.ts:6`) drops to 4.14:1 across the lower half of the letters and 3.22:1 at the bottom stop (as noted at `plans/2027-01-02-cc-picture-pairs.md:239`); `orange.svg:3` (4.00:1) and `green.svg:3` (4.06:1) also dip below 4.5:1 at their lower stops. Adding a `#383329` shadow around `#383329` letters adds no contrast and blurs 10–13 px text (`src/components/animalBoard/QuestionHead.tsx:67`). Because `scripts/check-theme.mjs:11` skips `src/game/` and `scripts/e2e/drawings.mjs:125` checks only ground/scene colours, this fails silently. Use `#000000` for `FACE_INK` (5.39:1 at `blue.svg`'s darkest stop, 6.69:1+ on the others), skip the dark shadow on text faces, and check `FACE_INK` against all four gem gradient stops in `drawings.mjs`.
2. **Compound faces (`🌳🌾`, `👤👥`) collide with toy rim overlays and wrap across lines in non-gem UI slots.**
   - On the board, `src/game/ClueBoardScene.ts:159-160` stamps toy overlays on top of `faceTextures`. `src/game/toyTextures.ts:21-22` draws row-line arrows at `x = 2..33` and `95..126` (leaving only 62 px clear), and `src/game/toyTextures.ts:33-34` draws bomb spikes inward to radius 42 px. At `56 * 0.66 = 37 px` (`plans/2027-01-02-cc-picture-pairs.md:257`), two Noto Color Emoji span ~92 px (`x ≈ 18..110`), so row-line arrows and bomb spikes obscure Savanna (the most-asked question) and Groups when turned into toys. Keep compound faces within the 62 px clear band on `faceTextures` (or test toys in Section 7 and tighten `faceScale` / letter-spacing).
   - Outside gems, `src/components/animalBoard/GuideCard.tsx:243` puts `{clueFace(order.tag)}` in a 24 px (`w-6`) span with no `whitespace-nowrap`; at `16 px * 0.66 = 10.56 px`, two Noto Color Emoji (~26–27 px wide) wrap onto two lines between the emoji. `src/components/animalBoard/AnimalGame.tsx:78` also renders `{clueFace(entry.tag)}` mid-line without `whitespace-nowrap`, letting a compound face split across lines in the status ticker/log. Prevent wrapping wherever a compound face renders inline.

SHOULD-CONSIDER:
1. **Make scenes a first-class kind in `src/clueGame/roundPanel.ts:67-96` instead of a `SCENES` side-list in `tagDrawings.tsx`.** Putting `SCENES` in `tagDrawings.tsx` splits picture-frame classification across two layers and breaks the type-checked contract in `docs/CONTENT_SOURCES.md:208-214` (adding a scene to `DRAWN_TAGS` without adding it to `SCENES` compiles cleanly and silently clips it into a round window). A `kind: 'scene'` (or `DRAWN_SCENES`) in `roundPanel.ts` enforces exhaustiveness and lets `scripts/e2e/panel.mjs:604` cover `ground`, `scene`, and `tag` without hardcoding `system:freshwater`.
2. **Resolve the `📍` vs `CategoryMark` cross-category clash before committing to D8.** `src/components/animalBoard/CategoryMark.tsx:3-4` records the plan-055 rule that a question's face must not point at another category's mark, yet D8 assigns `📍` to `system:terrestrial` (Habitat, `src/clueGame/questionMatch.ts:21`) while `CATEGORY_ICON.range` is `MapPin` (`src/components/animalBoard/CategoryMark.tsx:8`). Section 7 tests faces without `CategoryMark` headers, so this confusion won't surface unless tested in context (or avoided by picking a non-pin land face).
3. **Export the scene palette from `tagDrawings.tsx` for `scripts/e2e/drawings.mjs:60,125`.** Today `drawings.mjs` imports `GROUND_LINES` and `PAINT` so contrast checks cannot drift from rendered SVGs; export the scene wave/rock/earth constants the same way instead of duplicating hex values in `drawings.mjs`.
4. **Set an explicit base `fontSize` on `el` in `flyGem` (`src/components/animalBoard/useShownOrders.ts:26-37`).** `FaceIcon` callers pass explicit pixel sizes (`text-[10px]` / `text-[13px]`), whereas `flyGem` appends `.ev-fly` directly to `document.body`; giving `el` its own base `fontSize` keeps `faceStyle`'s `em` scaling independent of `body`'s `--size-s` (`src/styles/globals.css:449`).
5. **Check `src/game/answerEffects.ts:96-98` for face consistency.** `habitat:wetlands` uses `💧` in reduced motion (moving to `🏞️` in `clueFaces.ts`), and `system:marine` plays the `water` drop (`💧`) animation even though its face is `🌊`.

**Checked by the lead, for the Revision** (file links above shortened to paths, the text is Gemini's):
- Must-fix 1 holds. Recomputed from the gem files, `#383329` on the darkest stop is 3.22 on blue, 4.00 on orange, 4.06 on green and 3.26 on black; `#000000` is 5.39, 6.69, 6.79 and 5.46. Letters sit mid-gem, so they meet less than the darkest stop, but section 5's "4.9" is the middle, not the letters' foot. A dark edge round dark letters adds nothing.
- Must-fix 2 holds. The row arrows with their outline reach x 33 and 95, and the burst's points reach in to radius 42, so 62 px is clear; two emoji at 37 px are wider than that by Gemini's figure (about 92 px, not measured here). `GuideCard.tsx:243` and `AnimalGame.tsx:78` have no `whitespace-nowrap`. Section 5 gives "no wrap" only to `faceStyle`, which neither uses.
- Also true: `answerEffects.ts:98` gives wetlands 💧, which would no longer match its new face 🏞️. And 📍 for land is now doubted by all three reviewers (D8).

## Revision notes

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

From the Architecture (2027-01-02), before the reviews. The reasons stand there.

- **D1:** wetlands stays a ground; it isn't drawn into the water scene.
- **D2:** the seven grounds show their own colour from the start.
- **D3:** one yes and one no for every drawing: green and ✓, or hatching and ✗, go round it. Weights and maps keep theirs.
- **D4:** the gems keep emoji; no drawn marks.
- **D5:** every face gets a thin dark edge, and letters one dark ink, on the board and in the app.
- **D6:** savanna's face is two emoji, 🌳🌾.
- **D7:** groups' face is 👤👥.
- **D8:** land's face is 📍, though the Range category has a pin too. Spare: 🟫.
- **D9:** desert, shell and spines stay, though both readers said they don't fit their neighbour.

## Log

- 2027-01-02 07:55 UTC · Baseline: typecheck, lint, 329 unit tests pass; E2E `panel,deals` 607/607 here. Every picture put on sheets by set, and shown to two new readers: no pair is mistaken, but ten aren't drawn as one set (fresh water and sea among them), and seven gem emoji say something else. Counted which pictures meet in a round. No code changed.
- 2027-01-02 08:06 UTC · Architecture: six redraws (fresh water, sea, land and coasts as one scene; caves; day & night), the grounds in colour from the start, one yes and one no, eleven gem faces. Checked: the prototypes looked at, the code it cites read, and the new faces keep the same questions alike (`$S/proto/alike.mjs`). No code changed.
- 2027-01-02 08:17 UTC · Fable review: approve with changes. Two must-fix items: the sea's crest is cut away once the card is answered, and the reader tests must cover the answered cards and two new pairs. It backs D2, the grounds in colour. Checked: its picture of the answered cards looked at, and its E2E finding read in `panel.mjs`. No code changed.
- 2027-01-02 08:18 UTC · Astra review: approve with changes. Two must-fix items, both widening Fable's: every drawing must still say its word in the answered window beside the sign (savanna loses its grass there), and the tests must cover open, yes and no at the smallest size, with a scene in the `panel` E2E. Checked: the savanna claim holds on the prototype sheet. No code changed.
- 2027-01-02 08:25 UTC · Gemini review: approve with changes. Two must-fix items: the letters' ink is too weak at the foot of the blue, orange and green gems, and the two-emoji faces run under the toys' arrows and can wrap in the guide card and the log. Checked: the contrast recomputed from the gem files, the cited code read. No code changed.

## Summary
