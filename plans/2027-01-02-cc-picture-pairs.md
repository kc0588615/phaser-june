---
mission: cc-picture-pairs
project: critter-connect
branch: agent/cc-picture-pairs
status: done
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
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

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

Final design, revised after the three reviews. Prototypes are in `$S/proto/`, drawn with the app's own grounds, drawings and gems: `revised-places.png` (every place at 53x40, open, yes, no, colour and grey), `revised-full.png`, `revised-frames.png` (the frames weighed), `revised-faces.png` (the gems, and the toys on them), `revised-inline.png` (faces in text). Where an older file there differs, `revised*.mjs` is right. **(D1)** to **(D14)** are under Decisions.

### Findings, by impact

1. **Two frames give two looks for one thing** (DRY, SRP). `CluePicture.tsx:59-74` (`GroundCard`) and `:95-109` (`WindowCard`) each build the patch, the edge, the window and the sign. So "yes" has two looks, and a place looks different by which frame it landed in. Fix: one frame.
2. **Answered, the smallest card loses what tells the picture** (a bug in use today). `CluePicture.tsx:41-42`: a "no" cuts a ground to a round of 30 units, so a forest is one tree, which reads as "lives in trees", and a savanna has no grass. The round drawings fare badly too: the sign (96,66, radius 19.2) runs 7.5 units into their round (60,45, radius 30) and hides some of the young. Fix: a band round the card, not a round hole in it, and the round moved clear of the sign.
3. **Fresh water never says which water it is.** `tagDrawings.tsx:17` is small waves to the edge, and sea and fresh water are almost never in view together (0.02 rounds). Fix: the picture shows the land round the water.
4. **A face on a gem is drawn by hand in three places** (DRY): `FaceIcon.tsx:8-13`, `useShownOrders.ts:34-37`, `faceTextures.ts:20-21`. They share only the height and the font. Hence:
   - S, M, L are white on the board (1.4 to 1 on yellow, 2.0 on green, 2.4 on orange), and in the app the text colour: black in light mode, near white in dark.
   - Nothing keeps a yellow moon off a yellow gem.
   - "x1", "x3", "x10" spill, because the colour emoji font draws their digits (`clueFaces.ts:11`).
5. **Seven faces say another question** (Baseline). Four of them say each other's: 🌳 reads as lives in trees, 🌲 as forests, 🌾 as grassland, 🏞️ as wetlands. 📍 reads as land. And 👪 reads as a family, while the question about pairs is "pairs or small families" (`questionMatch.ts:72`).
6. **Fresh water on its own fill is 2.69 to 1**, let through by `CONTRAST_KNOWN` (`drawings.mjs:31-32`). A known failure passes in silence (fail fast). The redraw ends it, and the exception goes.
7. Small: `EARTH` is private to `signDrawings.tsx:9`, and the new drawings need it. `answerEffects.ts:99` gives wetlands 💧, fresh water's face. The headers of `clueFaces.ts:1-3` and `faceTextures.ts:1-2` still promise drawn faces "later (Part 4)".

**Fine as they are:** `clueFace` as the one place that picks a face, `pictureOfQuestion`, `StateSign`, `Hatch`, `RegionMap`, `WeightCard`, the dealer. `clueFace`'s ❓ stays: `chapterRules.ts` gives it tags that may be wrong and reports them itself.

### 1. The audit

"Not one set" is the two Baseline readers' answer.

| Set and pair | Shared | Differs | What breaks the set | Verdict |
|---|---|---|---|---|
| **Fresh water / sea / land** | nothing | frame, scale, viewpoint, pin, colour | all of it; fresh water alone could be sea | **redraw all three** as one scene |
| Coasts / sea | round, blue water | coast from above, sea from the side; pin in one | viewpoint, pin | **redraw coasts** in that scene |
| Wetlands / fresh water | waves, whole card | reeds | nothing today. Later: a pattern beside a scene | wetlands **stays**: it meets savanna (3.3) and the other grounds, fresh water only 0.4 **(D1)** |
| Forest, savanna, shrubland, grassland, wetlands, rocky | whole card, upright marks row on row, one line colour | the mark | open they are lines on white, where every other place is coloured | drawings **stay**; **restyle**: their colour from the start |
| Desert / savanna | whole card, line colour, sparse marks | desert has a skyline | the viewpoint, a little. Named right every time; they meet in 1.0 | desert **stays**; restyled as above |
| Rocky / caves | stone | pattern to the edge / coloured lump in a round | frame, scale | **redraw caves**: the same picture, out to the edge |
| Lives in trees / forest | trees | one tree and a pin / rows of them | nothing while open: a habit, not a place. Answered and small, forest was one tree too | stays; the new frame keeps the rows |
| Day / night | ground line, disc above it | light or dark sky | both readers: no sky against a full dark one. That is the one difference, and the dark sky says night | both stay **(D9)** |
| Day / dawn & dusk | ground line, sun, rays | high or half down | nothing | both stay |
| Night / day & night | dark sky, stars, disc | no ground; disc larger and lower | ground line, scale | **redraw day & night** |
| Alone / pairs / groups | the same patch, dots | how many | nothing | stay |
| 1–2 / 3–10 / over 10 young | parent dot left, young right | how many | nothing | stay |
| Eggs / gives birth | grey, one outline, no ground | an egg / a body with a young one in it | nothing (one reader of two) | stay |
| 5–20 / over 20 years | the same calendar | number, sheets under it | nothing | stay |
| Skin, fur, feathers, scales, armor | a patch close up, grey, fills the round | the texture | nothing | stay |
| Shell / armor | grey, ink | whole thing / patch | scale. A patch of plates would be **false**: three of the eleven are softshells or the Pig-nosed Turtle, which have none | shell stays **(D9)** |
| Fur / spines | grey, ink | flat patch / fan from the side | viewpoint. From above a spine is a dot or a hair | spines stays **(D9)** |
| Plants / meat / bugs / plants & animals | the food itself, same size; the last shows the other three | the food | nothing | stay |
| Five weights | the same five bars | which bar | nothing | stay |

So: **six redraws** (fresh water, sea, land, coasts, caves, day & night), **one restyle** (seven grounds), **one answered frame for every drawing**, and no other line changes.

### 2. The rule, for `docs/CONTENT_SOURCES.md#adding-a-drawing`

> **Sets.** Questions of one kind are one set. A set shares its frame, scale, ground line and viewpoint, and one thing alone differs: that thing is the answer to the question.
> - A place fills the card (a pattern in `GROUND_LINES`, or a scene in `SCENES`). Anything else stands in the round.
> - Land, fresh water, sea and coast are one scene, cut through from the side, with a pin at the surface: only what is under the pin differs. By day, at night, at dawn & dusk and day & night share a ground line with a disc above it: only the sky differs.
> - Each picture must say its word alone: two of a set are rarely seen in one round.
> - The answer never changes a drawing. It is a band round it: green and ✓ for yes, hatched and ✗ for no. What tells a picture stays clear of the sign, at the lower right: look at it answered, at the smallest size, in grey.
> - The gem's face (`clueFaces.ts`) shows the same subject. Look at it on all four clue gems, at 19 px.

### 3. The redraws

All are drawn in the round of 36 units (centre 18,18, radius 17) that `TAG_DRAWINGS` uses. A scene goes on past the round, from x −26 to 58 and y −12 to 48, which covers the card at both sizes. Lines are `ink`, 1.7 wide. Exact paths: `$S/proto/drawings.mjs`, with the coast from `revised.mjs` (a third wave, as the small card shows more on the right). Lift them from there.

**The water scene.** Shared: side view, cut through; ground line at y 17; `Marker` in the middle, its point at the surface; empty sky. Colours: earth #a98a62 (ink on it 3.9), `water` #8cc4dc (ink 6.6), wave lines #1f5f7e as the sea has now (3.7), soil as short ink dashes.

| Picture | Under the pin | Small, answered, in grey (seen) | True of all, hints at none |
|---|---|---|---|
| **Fresh water** | Flat earth left and right, and between them a hollow 26 wide and 16 deep, its bottom round. Water in it from y 20, just under the banks, with three rows of small ripples. The pin's point dips in | The whole bowl, both banks, the pin | Any river, stream, lake or pond looks like this cut through. No reeds (wetlands), no trees, no depth or flow |
| **Sea** | Water from edge to edge, no land. Breaking waves 30 long and 14 high, all curling right, the pin in the trough between two; under them three rows of ripples | Two whole curling crests, the pin between | Its one holder lives in the sea near the coast. No depth, no bottom, no far horizon |
| **Land** | Earth from edge to edge, flat, with soil dashes. The pin stands on it | A dark half under a plain line | 112 holders, all on some ground. No grass, stones or sand: those are other questions |
| **Coasts & sea** | Earth on the left that slopes down under the sea from about x 2; the sea's wave, smaller (19 by 11.5), on the right. The pin at the waterline | The slope, two crests, the pin where they meet | Beach, estuary, mangrove: all are land that ends in the sea. Earth, not sand: sand would be only one of them |

- **Fresh against sea, alone and in grey:** banks on both sides and ripples, against no land and high curling waves. Two signs, each enough by itself.
- **Coasts against fresh water:** one bank and breakers, against two banks and ripples. **Coasts against land:** the slope and the breakers, against a flat line.

**Caves.** Today's cave, out to the card's edge: `rocky`'s grey (#cfcac0), a jagged top edge near y −5 to 2, cracks, the ground line at y 35. The dark mouth is 27 wide and 29 high with two stone teeth. Beside rocky places: the same stone, with a way in. True of both holders; nothing of a den, a bat or a burrow.

**Day & night.** The ground of day and night (`#cfcac0` from y 28.5). One disc, radius 7.4, at (18, 14): left half sun with rays on a light sky, right half crescent on a dark one with four stars. Stays in the round.

**Restyle: the seven grounds (D2).** Each shows its own fill from the start, not only on a yes. No line changes. Every line is 3.7 to 1 or more on its fill.
- Why: every other picture has its colours from the start, and "a pattern against one coloured picture" is what both readers named. Without it the redraw itself would leave five coloured scenes beside seven line drawings. The fills are the ones the owner passed.
- An open ground can't be taken for a yes: a yes now has a green band and a ✓.
- To undo it: drop the one `<rect>` that paints the fill. `drawings.mjs` keeps checking the lines on the paper as well (all 5.2 or more), so nothing else changes.

**If a redraw reads worse than the old one** (test in section 7): redraw it once, test the places group again, then fall back.
- Fresh water, sea and land stand or fall together, or the set is broken again. Falling back: today's three, with fresh water's line in #1f5f7e, so that its contrast still passes.
- Coasts, caves, and day & night each fall back alone. An old one stays in the round: its tag goes back to `DRAWN_TAGS`.

### 4. One yes, one no

**A band round the whole card (D3).** An answered card keeps the picture it had while open, and a band goes round it: green for yes, hatched for no, with the ✓ or ✗ in the lower right corner. The same band for every drawing, place or not.

- **Numbers,** in the card's 120x90 units: the band is 9 wide inside the patch (3, 3, 114x84), so the picture's frame is (12, 12, 96x66), corners 4, with an ink line of 1.2 px. That line keeps the picture apart from the green, which some fills come close to (forest 1.16 to 1).
- **A place** reaches the card's edge, so it steps back with it: scaled by 96/114 about the card's middle. Nothing is cut but what lies under the sign.
- **A round drawing** keeps its round and its size on white inside the band. It doesn't move when the answer lands.
- **The round's middle** goes from (60, 45) to (48, 45) in the smallest card, and from (70, 48) to (70, 46) in the full one. It is then wholly clear of the sign at both sizes, of the menu button and of the band. Scenes use the same middle, so the bowl, the crests and the cave's mouth are clear too.
- **Seen at 53x40** (`revised-places.png`), yes and no, colour and grey: sea two crests, savanna a tree with grass, forest rows of trees, rocky a whole boulder, wetlands reeds and waves, shrubland, grassland and desert as open. None looks like "lives in trees".
- **The route not taken:** keep the round and move the marks into it. It needs new lines in savanna, forest and rocky, which the owner passed, still leaves one or two marks of a pattern, and keeps hiding part of the round drawings (`revised-frames.png`, 1). The cost of the band: the yes and no of the 26 round drawings change their frame too, and show less green. With a round hole for those and a band for places (2), there are two looks again.
- **Weights and maps keep theirs.** There the asked thing is one part of the picture, so that part takes the green or the hatching and the sign.

The code:

- `roundPanel.ts`: a new kind `scene` with its own list, `DRAWN_SCENES` (land, fresh water, sea, coasts, caves), beside `DRAWN_TAGS` **(D10)**. Those four tags leave `DRAWN_TAGS`, and `freshwater` leaves `Ground` and `GROUNDS`. So typecheck asks for a scene's drawing, and a place can't land in the round by mistake.
- `tagDrawings.tsx`: `GROUND_LINES` loses `freshwater` (`fill`, `line` and `d` stay for the seven). `SCENES: Record<DrawnScene, ReactNode>` has the five; `TAG_DRAWINGS` loses the four and gets the new day & night. `breaker(length, height)` stands beside the other marks. `SCENE_PAINT` (earth, rock, wave) is exported for `signDrawings.tsx` and the contrast check.
- `CluePicture.tsx`: `DrawnCard` replaces `GroundCard` and `WindowCard`, for the kinds `ground`, `scene`, `tag` and `mark`. Told whether its picture fills the card, it picks the clip (patch, frame or round) and the scale. `Card`, `edge`, `windowOf`, `cornerSign`, `WeightCard` and `Note` stay.
- **Gone:** one frame, the ✓ in the middle, the fill that depends on the answer, the freshwater pattern, `CONTRAST_KNOWN`. The comments about "the round window that a no leaves" (`tagDrawings.tsx:14-15`) and "clear of the answer's sign" go with them.

Data flow is unchanged: tag → `pictureOfQuestion` → `CluePicture`. Nothing here learns the animal or the mystery.

### 5. The gem's faces

**Emoji stay; no drawn marks (D4).** I drew eight marks for 10 to 23 px (`faces2.png`). At 10 px only the moon beat its emoji, and a dark edge fixes that emoji as well. Marks would need a second way to draw in Phaser, the flying gem and React.

| Question | Now | Target | Why |
|---|---|---|---|
| Forests | 🌳 | 🌲 | both readers read 🌲 as forests |
| Lives in trees | 🌲 | 🌳 | both read it so, and it is the panel's one round tree |
| Grassland | 🌱 | 🌾 | both read it so; the panel's tufts |
| Savanna | 🌾 | 🌳🌾 | trees and grass, as the panel. No single emoji says it (I looked at a palm too: as much a beach), and it is the question asked most (27 in 100 rounds) **(D6)** |
| Wetlands | 💦 | 🏞️ | both read it so; the question says "rivers, lakes, marshes" |
| Land | 🏞️ | 🟫 | a block of earth, as the panel's. Not 📍: all four scenes have the pin, and it is the Range category's mark. Spare: 👣 **(D8)** |
| Has spines | 📍 | 🌵 | the spiny thing. Spare: 🪡 |
| 1–2, 3–10, over 10 young | x1, x3, x10 | 1, 3, 10 | the same numbers as letters: no spill, and no likeness to the region arrows, as keycaps have **(D11)** |
| Lives in groups | 👪 | 👥👥 | four heads after one and two. 👪 is a family, which is the pairs question's word. Spare: 👪 **(D7)** |
| All others | | the same | read right; the subject matches. The edge mends ☀️ 🌙 ✋ 🥚 |

**How a face is drawn (D12).** `faceGlyphs.ts` gets `faceMarks(face)`: what stands where, in parts of the face's own square (1.25 em).

- It tells them apart by the emoji in the text, `/\p{Extended_Pictographic}\uFE0F?/gu`. Never by length: ☀️ is two code points and XL two letters. All 66 questions fall in three kinds: 56 one emoji, 2 two, 8 letters.
- **One emoji:** size 1. **Two:** the first 0.7 at (−0.14, −0.11), the second in front, 0.66 at (+0.14, +0.11). **Letters:** 0.85, bold, in `sans-serif`; the emoji font's order stays.
- **Two emoji take the room of one.** Measured with Phaser's text box and the toys' own shapes, on 128 px: savanna x 35 to 93, groups 33 to 94, one emoji up to 33 to 94. The row arrows leave 33 to 95. The first design was 22 to 106, with 22% of it under the arrows.
- **What the toys hide:** row arrows 0% of every face. Burst 0% of savanna; groups 0% but 6% on the yellow gem, where 👥 and 👪 lose 12% and 10% today. Column arrows 4% and 13% at most, where 👥 loses 19%.
- **At 19 px** savanna is a tree with yellow grass at its foot, and groups two rows of heads. Groups is the weakest on the blue gem, where its edge carries it, as with 👤 and 👥 today.

**Ink and edge, on a gem only (D5).**

- Letters are `FACE_INK` #000000 with no edge: 5.39 to 1 at the blue gem's darkest stop, 6.69 orange, 6.79 green, 12.7 yellow. So they pass 4.5 wherever they sit.
- Emoji get a thin dark edge, `FACE_EDGE` #383329: 3.2 to 1 or more on all four. The moon, sun, hand and egg then show on each.
- The check is in `drawings.mjs`: both inks against every `stop-color` of the four `CLUE_GEMS` files, at 4.5 and 3.

**Who uses it:**

- `faceTextures.ts` draws each mark at 56 px times its size: letters once, emoji twice with the edge as the text's shadow, with padding so that it isn't cut.
- **`Face`,** a new component in `FaceIcon.tsx`, is a face inside text: one emoji or letters as plain text that can't wrap, letters heavy; two emoji in one inline box of 1.25 em. `FaceIcon` puts it on the gem with the ink and the edge. `GuideCard.tsx:243`, `AnimalGame.tsx:73,78,434,443` and `ClueGrid.tsx:118` use it in place of the bare string. At 16 px it is 20 px wide, so it fits the guide card's 24, and it never splits (`revised-inline.png`).
- `flyGem` maps the same marks, and gets a font size of its own (13 px), so the page's can't reach it.
- `answerEffects.ts:99`: wetlands' still emoji is 🏞️. The falling 💧 and its ripples stay for all three waters: they act out water, they don't name the question.

**The decks can't change.** The dealer, `chapterRules.ts` and the `deals` part only ask whether two faces are equal. `$S/proto/revised-check.mjs` compares the groups of alike tags over all 66 questions, with the targets and with every spare: the same as today. The proof at the end is the bot's `--deals` fingerprint, still `c2a54f37`, run as the Baseline ran it.

**If a face reads worse,** use its spare. Savanna and grassland go back together (🌾, 🌱), and so do 🌳 and 🌲. Land can't take 🏞️ back while wetlands has it: if 👣 fails too, keep the one more readers named. Run `revised-check.mjs` after each change: equal groups are the rule, the fingerprint is only a sample.

### 6. Files

| File | Change |
|---|---|
| `src/clueGame/roundPanel.ts` | kind `scene`, `DRAWN_SCENES` |
| `src/components/animalBoard/CluePicture.tsx` | one frame for drawn questions |
| `src/components/animalBoard/tagDrawings.tsx`, `signDrawings.tsx` | six drawings, `SCENES`, `breaker`, `SCENE_PAINT` |
| `src/clueGame/clueFaces.ts` | eleven faces, header |
| `src/game/faceGlyphs.ts`, `faceTextures.ts`, `src/components/animalBoard/FaceIcon.tsx`, `useShownOrders.ts` | one description of a face; `Face` |
| `src/components/animalBoard/GuideCard.tsx`, `AnimalGame.tsx`, `src/components/chapter/ClueGrid.tsx` | use `Face` |
| `src/game/answerEffects.ts` | wetlands' still emoji |
| `src/components/animalBoard/CategoryMark.tsx:3` | its comment names 🌲 as the trees question's face |
| `scripts/e2e/drawings.mjs` | `CONTRAST_KNOWN` goes. Added: the scenes' pairs, from `SCENE_PAINT` (wave on water, ink on water, earth and rock); the faces' inks on the gems; a small grey blind sheet of the answered cards, yes and no |
| `scripts/e2e/panel.mjs:604` | the loop takes `ground`, `scene` and `tag` |
| `scripts/e2e/chapter.mjs:333` | reads a column's face by `textContent`: `innerText` puts a line break between the two emoji of `Face` (tried in Chrome), and the check at `:484` would fail |
| `docs/CONTENT_SOURCES.md` | the rule; the table row for a place; the test's new sheets |
| `docs/CLUE_MATCH.md:28`, `CONTEXT.md:94` | how a yes looks; a face is one emoji, two, or letters |

**Untouched:** notes' drawings, maps, weight bars, photos, the dealer and every rule, content, database, copy, sizes of the board and the panel. `burrower` (a note) is also earth cut through, but it has a dark hole and a mound and no pin, so it doesn't clash. `swimmer` and `one_island` don't either. The third reader confirms this.

### 7. How each claim is checked

Readers are fresh agents, told nothing. Each gets one sheet at a time, **hardest first: small grey no, small grey yes, small grey open, then large**, each in its own order, so an easy sheet can't teach a hard one.

- **Truth:** one reader gets the new sheet, each question and `$S/held.txt`, as in the docs.
- **Naming:** the docs' blind test for the groups `places` and `habits`, two readers each, with the answered sheets added. Pass: right at full size, and no place taken for another, or for "lives in trees", on any small sheet.
- **Alone:** two more readers. One gets only fresh water, the other only the sea: small in grey as a no, a yes and open, then large. "Fresh water, the sea, or could be either?" Right every time, and never "either".
- **Pairs:** two readers, the Baseline's 25 pairs plus **fresh water / coasts and land / coasts**, on the four sheets. Pass: 27 of 27 on each; sea / fresh water "sure"; the water pairs, rocky / caves and night / day & night are now one set.
- **Faces:** the same two readers, the Baseline's face sheet. Pass: the seven read right, and no face that read right before reads wrong. Also asked: "which of these four cards does 🟫 go with?" (land), and whether 🌵 could be desert.
- **The script.** `sets.mjs` draws the gem by hand. For the "after" it uses the app's `FaceIcon`, adds the two pairs and makes the three small sheets. `revised-faces.mjs`, reading the app's `faceMarks`, prints what the toys hide: row arrows 0% for every face.
- **E2E.** The `panel` part plays a scene open, yes and no (`scene` is its own kind, so the loop can't miss it), at every phone size, with `31-panel-drawn-scene-*` in light and dark. Phaser's faces are judged on screenshots of the board, one with a savanna or groups row toy.
- **Code:** typecheck, lint, unit tests; E2E `panel,deals,chapter,guesses` while working; everything once at the end. The fingerprint.
- **Artifact:** one before-and-after sheet, by set, in `docs/playtests/`.

### 8. Risks

- **Every drawn yes and no gets a new frame (D3),** the round ones too, which the owner passed. And an open ground is coloured (D2). Both go first in the owner's item, D2 with its undo.
- **A place steps back by a sixth when its answer lands.** It should look like a frame closing round it, but I saw only still pictures: watch it in the app.
- **A round drawing sits 5 px left of the middle in the smallest card,** to stay clear of the sign.
- **🟫 is plain.** It matches the panel, but no reader has seen it alone. Spare: 👣.
- **Savanna's face is a tree first at a quick glance.** The word stands under the column.
- **Other phones' emoji differ.** All targets are as old as those in use (🟫 and 🪡 older than 🪶 or the same year). The edge needs only the glyph's outline, and two emoji overlap by their boxes, not their shapes. Not testable here.
- **The turtle rounds change too:** fresh water, grounds, frames, faces. The brief says so; name it in the Summary.

### Rejected alternatives

- **A sea ground of large waves, and fresh water as it is:** fresh water alone still doesn't say "fresh".
- **Fresh water as a river from above, with grass:** reads well, but land and sea have no such view, and it is only a river.
- **Every answered card cut to the round,** or a round hole for some and a band for others: section 4.
- **The band without shrinking the place:** savanna's grass and the cave's top are cut (tried).
- **Redraw wetlands into the scene (D1):** breaks it from the grounds it meets, to match one it seldom does.
- **Redraw desert, shell, spines and day because the readers said so (D9):** false for some, or nothing gained.
- **Drawn faces for all 38 questions:** see D4.
- **Two emoji side by side:** under the toys' arrows at a readable size, too small (0.44) clear of them.
- **Keep "x10", in a text font:** fits only at two thirds of the size, 6 px on the small gem.
- **A white disc under each face:** hides the gem's colour, which is what the player matches.
- **Putting a text font before the emoji font to mend "x10":** could turn ☀️ and ⏳ into black and white glyphs on some phones.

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

2027-01-02, one revision, by the architect. Every visual claim below was looked at in `$S/proto/revised-*.png`.

MUST-FIX:

- **Fable 1, Astra 1 (what tells a picture is cut away):** changed the frame, not the drawings. An answered card keeps its whole picture inside a green or hatched band, with an ink line; no ground's line changes. The small round moved clear of the sign, which also mends today's hidden young. Every place looked at as yes and no at 53x40, colour and grey. The sea keeps its large waves: both crests now show.
- **Fable 2, Astra 2 (tests):** section 7 has the answered cards at the smallest size in grey for naming, "alone" and pairs, hardest first, and the pairs fresh water / coasts and land / coasts. `scene` is its own kind, and the `panel` loop plays it.
- **Gemini 1 (letters' ink):** black, 5.39 to 1 or more at every gem's darkest stop, no edge on letters, and `drawings.mjs` checks the inks against the gem files.
- **Gemini 2 (two-emoji faces):** measured, and it was right (22% under the row arrows). The two now overlap in the room of one emoji: 0% under the row arrows, and no more under the burst than one emoji loses. In text, `Face` keeps them in one box of 1.25 em, used in the guide card, the log, the status line and the clue grid.

SHOULD-CONSIDER:

- **Keep D2 (Fable 1, Astra 1):** kept. The extra readers before coding: rejected; Fable and Astra keep it, Gemini raises nothing, the after test asks the same question, and the undo is one line.
- **D2's undo in one line (Fable 2):** taken; the lines stay checked on the paper too.
- **Plain 1, 3, 10 in a text font (Fable 3):** taken (D11).
- **Land's 📍 (Fable 4, Astra 4, Gemini 2):** taken: 🟫, spare 👣, and the readers are asked which scene it goes with (D8). 🌵 is watched for desert.
- **Blue busts on the blue gem, red pin on orange (Fable 5):** looked at. The busts show by their edge, faintly at 19 px; the pin is no longer used.
- **The ring inside a yes (Fable, missed 1):** taken, as the frame's line.
- **How a two-emoji face is told, and where its scale lives (Fable, missed 3; Astra 2):** taken: `faceMarks` in `faceGlyphs.ts`, by the emoji in the text.
- **D9 lacks day / night (Fable, missed 4):** taken, with its reason.
- **Compare the alike groups after every fallback (Astra 3):** taken: `revised-check.mjs`; the spares already pass.
- **`scene` as its own kind (Gemini 1):** taken (D10).
- **Export the scenes' colours (Gemini 3):** taken: `SCENE_PAINT`.
- **A base font size in `flyGem` (Gemini 4):** taken.
- **`answerEffects.ts` (Gemini 5):** taken for wetlands' still emoji. Rejected for the falling drop: it acts out water, and the brief says nothing else changes.

## Steps

Four steps of work and one fix from the code review (S5), then the final verification. One item is one session. "§1" to "§8" are the numbered parts of **Architecture**: read the ones a step names before you start it. Line numbers are those of `2b2b5e7e`; search by name once code has moved. "Correction:" marks what the Architecture misses against the code. Anything done otherwise than written goes under **Decisions**, with the reason.

### How every step runs

`S=/srv/critter-ai/agent-state/missions/cc-picture-pairs`. One heavy job at a time (2 CPUs). `.env.local` is the **live** database: read only. No new unit test.

- **(Q) Quick checks:** `npm run typecheck`, `npm run lint`, `npm test` (329 tests today), all exit 0.
- **(D) The drawings alone,** a few seconds, no server. It makes every sheet and checks the contrasts: exit 0, no `FAIL`.

  ```sh
  CHROME_PATH=~/.local/bin/chrome-nosandbox node scripts/e2e/drawings.mjs /tmp/cpp-drawings 101
  ```

- **(E) E2E,** only the parts the step names. Seed 7, the default. Bash timeout 7200000 ms. Minutes here: `panel` 10, `guesses` 8, `card` 7, `chapter` 5, `deals` 2.

  ```sh
  df -h /      # under 1.5 GB free: rm -rf .next-e2e .next .test-dist e2e-artifacts/*
  CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_TIMEOUT_MIN=90 E2E_PARTS=<parts> npm run e2e:fresh > $S/e2e-step.log 2>&1; echo "exit $?"
  grep -E "FAIL|not reached|checks passed|part:" $S/e2e-step.log
  ```

  It must exit 0 with nothing "not reached". The `panel` part's 20 s hint check is parked (issue #122): it fails on GitHub and passes here.
- **(A) Keep one intermediate artifact,** in place of the last one. The run's folder is `e2e-artifacts/<time>-seed7/`.

  ```sh
  r=$(ls -d e2e-artifacts/*-seed* | tail -1); [ -f "$r/report.json" ] && rm -rf $S/e2e-step && mv "$r" $S/e2e-step && rm -rf e2e-artifacts/*
  ```

- **(L) A dev server to look with,** never beside (E), which uses the same folder. Stop it after.

  ```sh
  NEXT_DIST_DIR=.next-e2e node_modules/.bin/next dev -p 3100 > /tmp/cpp-dev.log 2>&1 &
  ```

- **Rounds to look at** (corrected in S1: the first list named seeds the game deals otherwise; these were read in the browser; each is `?place=continent:<name>&seed=<n>`):

  | Round | Asks |
  |---|---|
  | South America 113 | fresh water (yes, yellow gem), savanna (no, green), 3–10 young (yes, blue), only plants (yes, orange) |
  | South America 75 | weight L (yes, orange), groups (no, yellow), savanna (yes, green), wetlands (yes, blue) |
  | Africa 94 | groups (no, green), savanna (no, blue), scales, southern Africa |
  | South America 19, North America 60, Asia 16, everywhere 7 (no `place`) | land (and fresh water), caves, coasts, sea |
  | South America 29, Oceania 108 | day & night with savanna, spines |

  A `?seed=` game is never saved. To change a round, start from a save: `savedRounds.mjs`, with the same seed and origin.

### Checklist

- [x] **S1. One frame for every drawn picture, the grounds in colour, and the six redraws.** §2, §3, §4, the first three rows of §6 that concern pictures, and the docs. First because it is most of what the owner asked for, and the readers can still send it back.
  - **E2E first.** `scripts/e2e/panel.mjs:604`: the loop takes `ground`, `scene` and `tag`; mend the comment above it (:597). It must fail on today's code ("no continent deals …"). `scripts/e2e/drawings.mjs`:
    - `CONTRAST_KNOWN` goes. The ground lines stay checked on the fill and on the paper.
    - New: wave on water, ink on water, ink on earth, ink on rock, from `SCENE_PAINT` and `PAINT`, at 3 to 1.
    - New, for each group: `drawings-blind-small-no-<group>.png` and `drawings-blind-small-yes-<group>.png`, small, compact and grey, questions only, each in its own order, and both in `drawings-key.json`. Name them in the header's list.
  - **App:** `src/clueGame/roundPanel.ts`, `src/components/animalBoard/tagDrawings.tsx`, `signDrawings.tsx` (its `EARTH` becomes `SCENE_PAINT.earth`), `CluePicture.tsx` (its header too: it describes the old frames).
    - **Lift the paths, don't redraw:** land, fresh water, sea, caves and day & night from `D` in `$S/proto/drawings.mjs`; the coast from `SCENE_ART` in `$S/proto/revised.mjs` (not exported, and its third wave is made by a `replace`: print it). Its `pin` is the app's `Marker`, its `rays` the app's `rays`.
    - **`DrawnCard`:** `card()` in `$S/proto/revised.mjs` with `FINAL` is the exact layout, layer by layer. Trap: the clip stands outside the scaled group, or the frame shrinks with the picture.
    - Trap: `mark` (only "under 5 years", which no round asks) goes through `DrawnCard` too, in the round.
  - **Docs, in the same commit:** `docs/CONTENT_SOURCES.md#adding-a-drawing`: §2's rule as written; a table row for a scene (`DRAWN_SCENES`, `SCENES`); "`CluePicture.tsx` frames it and colours it by the camera's answer" becomes the band; the test's step 1 gets the two answered sheets, hardest first. `docs/CLUE_MATCH.md:28`: "dashed while open, coloured in with ✓ for yes, hatched with ✗ for no" becomes the band, with weights and maps as before.
  - **Split here,** if it is too much: the frame, the band and the grounds' colour are in, `freshwater` is still a ground with `CONTRAST_KNOWN`, and `panel` passes with `ground` and `tag`. The rest is the `scene` kind and the six redraws.
  - **Look,** and say in the Log what you saw:
    - `drawings.png` and `drawings-small-grey.png` from (D), beside `$S/proto/revised-full.png` and `revised-places.png`. They must match.
    - The run's `31-panel-drawn-{ground,scene,tag}-*` at 390x844 and 375x548 (the smallest panel), light and dark, beside the same names in `$S/baseline/e2e/`. The menu button covers nothing that tells the picture.
    - **The answer landing, in motion.** A script `$S/scripts/land.mjs`, on the model of `/srv/critter-ai/agent-state/missions/cc-guess-dots/scripts/watch-set.mjs` (`plannedBoard`, `resumeWith`, `playAnd`, then screenshots in a row, here of `[data-panel-picture]`). South America 113 from a save, each question's `have` at one under full and its picture up: fresh water, savanna and 3–10 young, at 390x844 light and 375x548 dark. Does it look like a frame closing round the picture? The change is one frame long, as today. Don't add a transition (the brief: nothing else changes). If it jars, write it under Decisions and in the owner's item.
  - **Check:** (Q); (D); (E) with `panel`; (A). Then the baseline run has done its work: `cp $S/baseline/e2e/report.json $S/baseline/e2e-report.json && rm -rf $S/baseline/e2e`, so that no more than two artifact folders ever stand.

- [x] **S2. One way to draw a face, and the eleven new faces.** §5, D4 to D8, D11, D12, D14. Needs S1 only for its `drawings.mjs`.
  - **Tools first.**
    - **Correction:** `$S/proto/revised-check.mjs` compares its own table with the app's `clueFace`. Once the app has the new faces it compares them with themselves and always says "the same". Take the old table from `git show 699cbb72:src/clueGame/clueFaces.ts` (it imports nothing, so `bundleSrc` takes it as `stdin`) and compare the app's own faces with that. Prove that it can fail: give savanna 🌲 for one run.
    - `$S/proto/revised-faces.mjs`: `marks` reads the app's `faceMarks`. It writes its two pictures into the folder it is run from, so never run it in `$S/proto`, or it replaces the design's.
  - **E2E first.** `scripts/e2e/chapter.mjs:333`: a column's face by `textContent`, the rest of its text as now (by `textContent` alone the words would run together). `scripts/e2e/drawings.mjs`: `FACE_INK` at 4.5 to 1 and `FACE_EDGE` at 3 to 1 on every `stop-color` of the four `CLUE_GEMS` files in `public/assets/evidence/`.
  - **App:** `src/clueGame/clueFaces.ts` (eleven faces, header), `src/game/faceGlyphs.ts` (`faceMarks`, `FACE_INK`, `FACE_EDGE`), `src/game/faceTextures.ts` (header too), `src/components/animalBoard/FaceIcon.tsx` (`Face`), `useShownOrders.ts` (`flyGem`), `GuideCard.tsx:243`, `AnimalGame.tsx:73,78,434,443`, `src/components/chapter/ClueGrid.tsx:118`, the comment in `CategoryMark.tsx:3`, `src/game/answerEffects.ts`.
    - **The edge in the app:** the prototypes drew it on a canvas only. Tried in Chrome for this plan: `text-shadow: 0 0 .09em` in `FACE_EDGE`, twice. The moon, sun, hand and egg then show at 19 and 24 px on yellow, blue and orange. Nothing on letters.
    - `Face` is read aloud as the bare emoji is today (the log and the status line are live regions): no `aria-hidden` of its own.
    - Phaser's text style (shadow, padding): read it in `node_modules/phaser`, not from memory.
  - **Docs:** `CONTEXT.md:94`: a face is one emoji, two, or letters.
  - **Look.** A script `$S/scripts/look-faces.mjs` on (L), from saves. South America 75 and Africa 94 with toys put in the save (`board.toys[x][y]` = `'row'`, `'column'` or `'bomb'`, on gems of savanna's, groups' and L's colours), then South America 113 (the young's 3), South America 29 and Oceania 108:
    - the board at 390x844 and 375x548, light and dark, enlarged three times: savanna and groups as a row toy clear of the arrows, letters black, nothing cut at an edge;
    - each column's gem beside the board's: the same face, the same ink;
    - a gem in flight; the guide card's questions; the log and the status line, each with a two-emoji face, at 320 px wide;
    - measured in the page: a guide row, a log line, the status line and a clue grid head are as high with 🌳🌾 as with 💧.
  - **Check:** (Q); (D); `revised-check.mjs`: alike groups the same as at `699cbb72`, with every spare too; `revised-faces.mjs`: row arrows 0% for every face; the decks: `node scripts/run-typescript.mjs scripts/balance-044.ts --deals | tail -1` prints `8. Fingerprint of the decks: c2a54f37` (one second, no database); (E) with `chapter,card,deals,guesses`, about 22 min; (A). `card` is there because the guide card's rows change.

- [x] **S3. Reader tests, and what they send back.** §7, §3 "If a redraw reads worse", §5 "If a face reads worse". Needs S1 and S2. This step decides what the owner gets.
  - **Sheets.** (D) into `$S/after/drawings` with seed 102. `$S/scripts/sets.mjs <folder> <seed>` into `$S/after/sets` with seed 12, after these changes, tools only, nothing in the repo:
    - the gem is the app's `FaceIcon`, on a page of (L) for its styles and gem files (the model is `scripts/e2e/dotsPage.mjs`); keep the old `gem` function for S4;
    - two more pairs: fresh water / coasts, land / coasts;
    - pairs as four sheets, each with its own order, sides and questions: small grey no, small grey yes, small grey open, large open;
    - "alone": four such pictures of fresh water, four of the sea, under names that don't tell;
    - the four scenes as cards A to D beside land's gem.
  - **Correction:** §7 wants to know if a place is taken for "lives in trees", but that word is on the `habits` list, not on `places`. Add "lives in trees" to the readers' copy of the `places` list, and "forests" to that of `habits`.
  - **Readers:** new agents, one a row and reader, told only the question. Each gets copies of its own files in a folder of its own, one sheet at a time, **in this order: small grey no, small grey yes, small grey open, large.** Never a key, `sets-*.png`, this plan or a word about what changed.

    | Readers | Get | Asked | Pass |
    |---|---|---|---|
    | Naming: 2 for `places`, 2 for `habits` | the group's blind sheets, its word list | name every number, or "don't know" | all right at full size; on no small sheet is a place taken for another or for "lives in trees" |
    | Alone: 2 | one only fresh water, one only the sea | "Fresh water, the sea, or could be either?" and how sure | right every time, never "either" |
    | Pairs: 2 | the four pair sheets, 27 pairs | "Which one is X?", how sure; at the end, for each pair, "drawn as one set?" | 27 of 27 on each sheet; sea / fresh water "sure"; fresh water / sea, fresh water / land, land / sea, coasts / sea, rocky / caves, night / day & night are one set |
    | Faces: the same 2, after the pairs | `faces-blind.png`, its word list; then the cards A to D | name each gem; "which card does this gem go with?"; for 🌵, "could it be desert?" | the seven of the Baseline read right; none that read right before reads wrong; the block goes with land |
    | Truth: 1 | `drawings.png`, each question, `$S/held.txt` | false for any holder? says more than the word? points at one kind? could a witness note's drawing (burrower, swimmer, one island) be taken for one of the four scenes? | nothing false, no clash |

  - **If something fails.**
    - A redraw: redraw it once, then new readers for its whole group and its pairs. Fails again: §3's fallback. An old drawing goes back to `DRAWN_TAGS`. Fresh water, sea and land only go back together, fresh water as a ground with the line #1f5f7e.
    - A face: its spare (§5), then new readers for the faces. Savanna with grassland, and forests with lives in trees, go back together.
    - Read right but "not one set": the old one wasn't either, so that alone takes nothing back. Mend it in the one redraw if §2's rule allows it, else record it for the owner.
    - After any change: (Q), (D), `revised-check.mjs` (alike groups equal is the rule), the fingerprint still `c2a54f37`, then (E) with `panel` for a drawing, `chapter,deals` for a face, and (A). Mend the rule in `docs/CONTENT_SOURCES.md` if what it says is no longer so.
  - **Split here:** the first round of readers is done and written down. Each second try can be an item of its own.
  - **Write down:** all answers in `$S/after/answers.md`, in the form of `$S/before/answers.md`; a table `### Reader tests` under this checklist, one row a test, before against after; in `docs/CONTENT_SOURCES.md`, last paragraph of "The test", this plan beside the two it names.
  - **Check:** the table has no open fail; (Q); what the changes above ask for. Nothing changed in `src/`: no (E).

- [x] **S4. The owner's sheet and the release's tools.** Needs S3: the pictures are final.
  - **The before-and-after sheet, by set:** `docs/playtests/2027-01-02-picture-pairs.png`, by `$S/scripts/before-after.mjs`, from the parts of `sets.mjs`, on (L).
    - Before: the code of `699cbb72`, drawn by itself. This works (tried): `mkdir -p $S/base-src && git archive 699cbb72 src scripts public/assets/evidence package.json tsconfig.json | tar -x -C $S/base-src && ln -sfn $PWD/node_modules $S/base-src/node_modules`, then import `$S/base-src/scripts/e2e/bundleSrc.mjs` with `resolveDir` there. Its gem: the old `gem` function. `rm -rf $S/base-src` after.
    - A row for each question: the word; before: gem, open, yes, no; after: the same. Sets in the order of §1, water first, each with a line on what changed. One smallest card, yes and no, for the water set. Weights and maps: one line, only the gem's letters change.
    - All drawn questions are on it. Under 1 MB. Words readable at phone width when zoomed in. Look at it.
  - **For the release,** in `$S`, committed nowhere, on the models in `/srv/critter-ai/agent-state/missions/cc-guess-dots/`:
    - `scripts/live-check.mjs <base>` and `release-smoke.sh <merge commit>`: what they check is under **The release**, below.
    - `handoff-item.md`, the draft of H59: see item 8 of **Verification**.
  - **Check:** `bash -n $S/release-smoke.sh`; `live-check.mjs https://play.critterconnect.org` says BAD on checks 1 to 5 today, and `live-check.mjs http://localhost:3100` on (L) says OK on all; (Q). No (E).

- [x] **S5. A solid edge round the gems' emoji, and its contrast read from what is drawn.** From Astra's code review, must-fix 1.
  - **Why:** D5 promises 3 to 1, but the edge is a blur, and `drawings.mjs` compares only its colour value with the gem. Measured at 19 px with `$S/scripts/edge-contrast.mjs <out.png>` (a second): on orange and blue at most 18% of an emoji's outline reaches 3 to 1, on any of 12 faces; the moon 0% on all four gems. With a solid edge of .06em in the same colour, every other face has 60 to 100% at 19 px and 92 to 100% at 28 px. The moon has 38 to 50% at 19 px, in part because rays from the middle fit a crescent badly. Picture: `$S/edge-contrast.png`, each gem blurred, then solid.
  - **E2E first.** `scripts/e2e/drawings.mjs`: replace "the edges of the gems' emoji are" (a colour value) with one that reads pixels: every emoji face of `clueFaces.ts` on each clue gem, drawn by the app's own `FaceIcon` at 19 px and 3x, compared with the same gem without a face, in a band round the glyph's outline. Follow the outline itself, not rays from the middle, so that the moon is measured fairly. Measure each mark of a two-emoji face, where the other doesn't cover it. Set the share of the outline that must reach 3 to 1 from what is measured, and write it down here with the reason; don't set it low to pass. It must fail on today's blur. Under a minute.
  - **App:** `faceGlyphs.ts` (`FACE_EDGE_BLUR` becomes the edge's width, its comment too), `faceStyles.ts` (shadows without blur, in eight directions), `faceTextures.ts` (the same eight on the board; read how Phaser offsets a shadow in `node_modules/phaser`, and keep the padding wide enough). One list of the directions, shared. Letters stay as they are. Widen the edge only if 19 px needs it, and look at 🪡 and 🌾, whose thin lines it can fill.
  - **The board too:** the E2E above reads `FaceIcon`. Show that Phaser's texture matches: read the same band from a screenshot of the board in `look-faces.mjs`, for the moon and one more.
  - **Look and readers:** `look-faces.mjs <folder> boards` on (L), light and dark. Then the blind faces sheet, made again by `sets.mjs`, for two new readers under S3's rules: none that read right before reads wrong. Add a row to **Reader tests**.
  - **Made again after:** the sheet `docs/playtests/2027-01-02-picture-pairs.png` (`before-after.mjs`), looked at. D5's line in **Decisions**, if the words change.
  - **Check:** (Q); (D); `revised-check.mjs`; `revised-faces.mjs`: row arrows 0%; the fingerprint `c2a54f37`; (E) with `panel,chapter,deals`; (A).
  - **The share, as measured:** 90% of each mark's outline, read within 2 px of a 3x screenshot (under one CSS px). The faintest of the 180 emoji and gems has 94% (🍖 on green), most have 100%; the 4 points between are room for another version of the emoji font. The blur had 0 to 90%, and 170 of the 180 failed.

- [x] **V. Final verification, the artifact, the Summary and the owner's item.** Last, in a session of its own, once `## Code review (Astra)` is filled and the fixes it asked for are done as steps above this one. If that section is still empty, the review is this session's unit of work (mission step 6): do it and leave this item open. Then everything under **Verification**, and `status: done`.

### Reader tests

2027-01-02, in S3. All answers: `$S/after/answers.md`. "Small" is the smallest card, grey, as a no, a yes and open.

| Test | Before | After | |
|---|---|---|---|
| Naming places, 4 readers | right at full size (cc-question-variety) | 56 of 56 each, small and large; nothing taken for "lives in trees" | pass |
| Naming habits, 2 readers | the same | 72 of 72 each | pass |
| Fresh water alone | not asked; "could be sea too" | fresh water 4 of 4, never "either"; fairly sure in grey, sure in colour | pass |
| Sea alone | not asked | the sea 4 of 4, sure | pass |
| Pairs, 2 readers | 25 of 25, sea / fresh water only "fairly" | 27 of 27 on each of four sheets, sea / fresh water "sure" | pass |
| One set: the four water pairs, night / day & night | no | yes, both readers | pass |
| One set: rocky / caves | no | no; the one redraw didn't change it, so it was dropped | for the owner |
| Faces: the seven | wrong or don't know | right, six readers of six | pass |
| Faces: the others | right | right, but one reader of six swapped ⏳ and 🕰️ as a guess; those emoji are the old ones | pass, by decision |
| 🟫 goes with land's card | | yes, both | pass |
| 🌵 alone | | "desert" first, both: spare 🪡 used | pass after the change |
| Faces again with the solid edge (S5), 2 new readers | 36 of 38 at the worst (⏳ and 🕰️ swapped) | 38 of 38 each; 🪡 and 🌳🌾 "hard to make out" at 19 px, but named | pass |
| Truth, 1 reader | | the redraws false for no animal; no note taken for a scene | pass |

## Verification

Once, in this order, one at a time. `S` as in **Steps**. Mend a failure and run its command again before you go on. After a mend, run only the part of the E2E it touches, into `$S/e2e-final/again-<part>/`.

1. **The full E2E, once, all nine parts.** About 70 minutes. Bash timeout 7200000 ms.

   ```sh
   rm -rf .next-e2e .next e2e-artifacts/* $S/e2e-final; df -h /
   CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_TIMEOUT_MIN=110 npm run e2e:fresh > $S/e2e-final.log 2>&1; echo "exit $?"
   mv "$(ls -d e2e-artifacts/*-seed* | tail -1)" $S/e2e-final && mv $S/e2e-final.log $S/e2e-final/run.log
   jq '{parts, checks: (.checks | length), failed: [.checks[] | select(.ok | not) | .name], notReached, consoleErrors, failedRequests, drawings: .drawings.grounds}' $S/e2e-final/report.json
   ```

   Expected: exit 0, more than 5022 checks, and `failed`, `notReached`, `consoleErrors` and `failedRequests` empty. A failure that is only a gap in the test, or was on `main` already, doesn't hold the release: record it in Decisions and the Summary.

   | Scenario | Part | What it shows |
   |---|---|---|
   | A scene, a ground and a round drawing, each open, yes and no, at nine phone sizes | `panel` | the right kind, state and sign; nothing under the menu button; axe |
   | Every drawing on one page | `panel` (`drawings.mjs`) | no two alike; lines, waves and both inks on the gems over the WCAG floor |
   | The clue grid's faces | `chapter` | each column's face is the app's, two emoji too |
   | No two questions of a round share a face | `deals` | every dealt round |
   | The round as a player plays it | `game`, `card`, `groups`, `guesses`, `journal` | nothing else moved |

2. **`npm run typecheck`, `npm run lint`, `npm test`:** all exit 0, 329 tests or more.
3. **The decks are the same:** `node scripts/run-typescript.mjs scripts/balance-044.ts --deals | tail -1` prints `8. Fingerprint of the decks: c2a54f37`. `revised-check.mjs`: alike groups the same as at `699cbb72`.
4. **`npm run build`:** exit 0. Then, with port 3100 free (`ss -ltn`), `node_modules/.bin/next start -p 3100` in the background and `CHROME_PATH=~/.local/bin/chrome-nosandbox node $S/scripts/live-check.mjs http://localhost:3100`: all OK, exit 0. Stop the server, `rm -rf .next`.
5. **No check lost by accident.** Explain every line this prints in Decisions. Another tag, animal or seed in a name is fine.

   ```sh
   kinds() { jq -r '.checks[].name' "$@" | sed -E 's/[0-9]+/N/g' | sort -u; }
   comm -23 <(kinds /srv/critter-ai/agent-state/missions/cc-guess-dots/e2e-final/report.json) <(kinds $S/e2e-final/report.json)
   ```

6. **What shows each item of the brief.** Open every picture named here.

   | Brief | Shown by | Look at |
   |---|---|---|
   | 1 Audit | §1 | |
   | 2 The rule | `docs/CONTENT_SOURCES.md#adding-a-drawing` | |
   | 3 Redraws, water first | `### Reader tests`: alone, pairs | the sheet; `31-panel-drawn-scene-*` |
   | 4 One yes, one no | `panel` | `31-panel-drawn-{ground,scene,tag}-{yes,no}-*`, light and dark, at 390x844 and 375x548 |
   | 5 Gem and picture, one subject; no shared face | `### Reader tests`: faces; `deals`; 3 above | the board's screenshots, one with savanna or groups |
   | 6 True for all, hints at none | `### Reader tests`: truth | `drawings.png` |
   | Rules: contrast, no colour alone, turtles, nothing else | `drawings.mjs`; grey sheets; `chapter`; 5 above | the turtle clue grid |

7. **The artifact,** `$S/e2e-final/`: `report.json`, `run.log`, the screenshots and sheets of the run. Copy in `docs/playtests/2027-01-02-picture-pairs.png`, `$S/after/answers.md` and the pictures of `look-faces.mjs` and `land.mjs`. Then `rm -rf $S/e2e-step $S/e2e-step.log .next-e2e e2e-artifacts/*`. To repeat it: the second line of 1, on the same commit.
8. **The one handoff item,** from `$S/handoff-item.md` into `/srv/critter-ai/handoff/critter-connect.md` as **H59** (today "Last number used: H58"; update that line; if H59 is taken, the next one). Title: "Judge the before-and-after sheet of the clue pictures". `From: cc-picture-pairs`, `Blocks: nothing yet`. One link: the sheet on GitHub, `/blob/<commit>/docs/playtests/2027-01-02-picture-pairs.png`, which holds before and after the merge. In this order:
   1. **The yes and the no (D3).** Every answered picture now has a green band with ✓ or a hatched band with ✗ round it, and stays whole inside. That changes the round pictures he had passed, too, and there is less green than before.
   2. **The grounds in colour (D2).** Forest, savanna and the other five show their colour before the answer. If he wants them white again until a yes: an agent takes one line out of `CluePicture.tsx`, and no drawing changes.
   3. **Fresh water, sea, land and coast** as one scene.
   4. **The new faces on the gems:** savanna 🌳🌾, groups 👥👥, land 🟫, spines 🪡, young 1, 3, 10. On an iPhone they look different: does one read badly there?
   5. Anything the readers or `land.mjs` left open: rocky places and caves still don't look like one set; the brown square was a guess for every reader; on the smallest card the weight bars show no numbers.

   Reply lines: the yes and no (fine, or what to change); the grounds (colour, or white again); the water pictures; the faces. The release adds "live, merge `<commit>`".
9. **The Summary,** then `status: done`, commit and push. It says: what was redrawn, restyled and kept; the readers' results before and after; any fallback or spare used; that the turtle rounds change too, without a word of their copy; that decks, rules, content and database are the same, so no content build is needed; that the website's screenshots are of 2026-11-02 and show the old gems, as they showed an older panel before; that other phones' emoji weren't seen; Astra's SHOULD-CONSIDER items; the command that repeats the artifact.

`npm run e2e:site` isn't run: nothing under `src/site` or `scripts/site.mjs` changes, and CI's `check` runs it on the PR.

### The release

In its own session after `status: done`, as `~/.claude/CLAUDE.md` step 8 says. CI: `check` must pass; `e2e` is advice, and the parked hint check may fail there. After the deploy, `$S/release-smoke.sh <merge commit>`, all OK:

| Address | Expect |
|---|---|
| `https://play.critterconnect.org/version.txt` | the merge commit |
| `/`, `/explore/`, `/explore/?place=continent:south-america`, `/explore/?group=birds`, `/explore/?chapter=turtles`, `/review/?chapter=turtles` | 200 |
| `https://critterconnect.org/` | 200 |
| `check-live-board.mjs` on `/explore/?place=continent:africa` and on `/explore/?group=birds` | board drawn |

Then `live-check.mjs https://play.critterconnect.org`, alone. It needs no dev bridge, plants only in its own browser profile, and the game never writes to the database. One OK or BAD line a check, exit 1 on any BAD.

1. `/explore/?place=continent:south-america&seed=113` at 390x844, a tap on the fresh water question: the panel's picture is a `scene`, open, with no sign.
2. The same round, a tap on savanna: a `ground` with its own fill (#ecd78c) before any answer.
3. The columns' faces there: 💧 for fresh water, 🌳🌾 for savanna, 3 for the young.
4. A saved round with fresh water answered yes and savanna no: each picture in that state, one sign, the yes with the green band and the no with the hatching, at 390x844 and 375x548.
5. `/explore/?chapter=turtles`, past its primer: its fresh water question shows the same scene.
6. No console error, no failed request.

Last, add "live, merge `<commit>`" to H59.

## Code review (Astra)

2027-01-02, `astra-review --code origin/main`, on `ec7152ae`. Its fetch failed; ours before it worked, and `origin/main` was `699cbb72`.

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. `src/components/animalBoard/faceStyles.ts:15–17`, `src/game/faceTextures.ts:19`, `scripts/e2e/drawings.mjs:141–144` — The contrast check assumes an opaque outline, but both renderers use blurred shadows. In the saved 19px yellow moon screenshot, the strongest contrast across its middle ten rows is only 2.57:1. Provide a solid, readable edge and verify rendered contrast against the required 3:1.

SHOULD-CONSIDER:
1. `scripts/e2e/chapter.mjs:329–341` — `textContent` passes for hidden or clipped emoji. None of the 14 saved chapter checks exercised either two-emoji face. Check both marks’ visibility and bounds.
2. `plans/2027-01-02-cc-picture-pairs.md:562–563` — Extend blind naming tests to body and life pictures, which also received new answer frames.
3. `src/components/animalBoard/FaceIcon.tsx:19–24` — Hide decorative faces from screen readers so live announcements avoid redundant emoji descriptions and numbers.

Reviewed `agent/cc-picture-pairs` at `ec7152ae` against local `origin/main` at `699cbb72`. Remote freshness is unverified because fetch failed.

**What we did with it.** Must-fix 1 is right: measured, and now step S5. The three SHOULD-CONSIDER items go in the Summary for the owner.

## Release

- **Merge:** `b4f3e676` (PR #127), 2027-01-02. `main` was still `699cbb72`, so there was nothing to rebase and the final Verification stands.
- **CI:** `check` passes, and three of the four E2E jobs. `e2e (panel,journal)` failed twice (one rerun), each time on one step: "panel: with an animal up, the witness intro comes once, after the first hint, and the hint returns". It is the parked 20-second timing check (issue #122), which fails on `main` too and passes here. Merged anyway, as the owner's rule says. Run: https://github.com/kc0588615/phaser-june/actions/runs/53292812085
- **Deploy:** `deploy critter-connect: live at https://critterconnect.org`. `version.txt` shows the merge commit. Log: `/srv/critter-ai/agent-state/missions/cc-picture-pairs/deploy.log`.
- **Smoke:** 19 of 19 OK: seven pages 200, two boards drawn, and every picture check of `live-check.mjs`. Log: `release-smoke.log`, same folder.

Result: done

## Decisions

From the Architecture (2027-01-02), as revised after the reviews. The reasons stand there.

- **D1:** wetlands stays a ground; it isn't drawn into the water scene.
- **D2:** the seven grounds show their own colour from the start. Fable and Astra keep it; Gemini raises nothing.
- **D3 (revised):** one yes and one no for every drawing: a green band with ✓, or a hatched band with ✗, round the whole card. The picture inside stays whole. Weights and maps keep theirs.
- **D4:** the gems keep emoji; no drawn marks.
- **D5 (revised; solid since S5):** on a gem, an emoji gets a thin, solid dark edge (#383329, .07em wide), and letters are black with no edge, on the board and in the app.
- **D6:** savanna's face is two emoji, 🌳🌾, overlapped in the room of one.
- **D7 (revised):** groups' face is 👥👥, overlapped the same way, not 👤👥. Spare: 👪.
- **D8 (revised):** land's face is 🟫, a block of earth, not 📍. Spare: 👣.
- **D9 (revised):** desert, shell, spines, and day beside night stay, though both readers said they don't fit their neighbour. For day and night the sky is the one thing that should differ.
- **D10:** a scene is its own kind of picture (`DRAWN_SCENES`), so typecheck and the E2E can't miss one.
- **D11:** the young questions' faces are plain 1, 3 and 10 in the letters' style.
- **D12:** `faceMarks` in `faceGlyphs.ts` is the one description of how a face is drawn; `Face` shows it in text, in one emoji's room.
- **D13:** in the smallest card the round stands 12 units left of the middle, clear of the sign.
- **D14:** wetlands' still answer effect is 🏞️; the falling drop stays for all three waters.
- **D15 (S1):** the seeds the Steps named for looking dealt other questions, so they were searched again with the live pool and read in the browser. Same kinds of rounds, other numbers.
- **S1, for Verification 5:** two contrast checks changed their name. "a ground's lines are at least 3 to 1 on its fill and on the paper" is now "the grounds' lines are at least 3 to 1 on what is behind them", and the same stands for the scenes.
- **S2, where a face's styles live:** `FaceIcon` doesn't wrap `Face`. Both, and the flying gem, take their marks from a small new file, `src/components/animalBoard/faceStyles.ts` (`marksOnGem`, `marksInText`), because the flying gem is made without React. The `.ev-fly span` rule in `globals.css` went with it.
- **S2, for Verification 5:** three new checks in `drawings.mjs` (the letters' ink, the emoji's edge, and that every clue gem's file has its colours); none went.
- **S3, spines' face is 🪡, not 🌵** (the spare of §5). Both readers asked, and a third unasked, say "desert" first for a cactus alone. Alone, the needle says sewing first and spines second, but no question is about sewing, so it isn't taken for another question.
- **S3, caves keep S1's drawing.** Every reader names it, but all say "not one set" with rocky places. The one redraw allowed (the mouth in the stones of rocky places) was still "not one set" for both new readers, and it hinted at rocky places. Rocky places itself stays, as the owner passed it. It goes in the owner's item.
- **S3, ⏳ and 🕰️ stay.** One reader of six swapped them, as a guess. Both are unchanged, and the picture and the word beside them give the number.
- **S3, no note is redrawn.** The truth reader fears "one island" could pass for sea or coasts. Four naming readers saw all three on one sheet, small and large, and never mixed them.
- **S3, wetlands and plants & animals stay,** though the truth reader says they mislead for some. Both points were weighed when they were drawn (`2026-12-31-cc-continent-panel.md`, Decisions), and the owner passed them. Fresh water / wetlands is now "not one set", as D1 foresaw.
- **S3, the weight bars stay.** On the small card, which shows no numbers, both readers of the second round took the second bar for the third. The word stands beside the picture in the game. Old drawing, for the Summary.
- **S3, for the Summary, outside this mission:** both tapirs are listed as "bare skin (no fur or scales)", though they have short hair. Content, so not touched.
- **S4, the sheet's gems "before"** are drawn as the grid drew them (dark letters). On the board the letters were white; the sheet says so in words.
- **S4, the release's check 4 covers the smallest screen too,** and `live-check.mjs <base> <folder>` also saves a screenshot of each picture it reads.
- **Code review, must-fix 1 accepted.** The edge's colour passes 3 to 1, the blurred edge as drawn doesn't. So S2's "3.22 or more" for the edge is true of the colour only. S5 mends it.
- **Code review, for the Summary:** the chapter E2E reads a face's text, which a hidden or cut emoji would pass too; the body and life pictures had no naming readers, though their answered cards have the new bands; a face inside text is read aloud (S2 kept that on purpose, as the bare emoji was).
- **S5, the edge is .07em wide,** not .06: at .06 the landscape faces (🏞️ on orange and blue, 🌅 and 🏜️ on blue) had only 75 to 85% of their outline clear at 19 px. At .08 it gets heavy and uneven, and starts to fill 🪡 and 🌾.
- **S5, the board is read within 5 px of the outline,** not 2 (`$S/scripts/board-edge.mjs`): its canvas has one pixel for three of the screen's, as on `main`, and rounds a glyph to its own pixels. The old blur still fails that reading (0 to 67%).
- **S5, for Verification 5:** the check "the edges of the gems' emoji are at least 3 to 1" became two in `scripts/e2e/gemFaces.mjs`: every emoji face was read on every gem, and each stands out along 90% of its outline.
- **V, checks lost since cc-guess-dots:** one kind, the grounds' contrast check, renamed in S1 (above). The other new kinds are this mission's (fresh water answered yes and no, the gems' faces) and the `guesses` part's, which depend on how a run goes.
- **V, the artifact's `land/`** was filmed in S1. The drawings and the band haven't changed since; only the gems' edge did, and it isn't in those pictures.

## Log

- 2027-01-02 07:55 UTC · Baseline: typecheck, lint, 329 unit tests pass; E2E `panel,deals` 607/607 here. Every picture put on sheets by set, and shown to two new readers: no pair is mistaken, but ten aren't drawn as one set (fresh water and sea among them), and seven gem emoji say something else. Counted which pictures meet in a round. No code changed.
- 2027-01-02 08:06 UTC · Architecture: six redraws (fresh water, sea, land and coasts as one scene; caves; day & night), the grounds in colour from the start, one yes and one no, eleven gem faces. Checked: the prototypes looked at, the code it cites read, and the new faces keep the same questions alike (`$S/proto/alike.mjs`). No code changed.
- 2027-01-02 08:17 UTC · Fable review: approve with changes. Two must-fix items: the sea's crest is cut away once the card is answered, and the reader tests must cover the answered cards and two new pairs. It backs D2, the grounds in colour. Checked: its picture of the answered cards looked at, and its E2E finding read in `panel.mjs`. No code changed.
- 2027-01-02 08:18 UTC · Astra review: approve with changes. Two must-fix items, both widening Fable's: every drawing must still say its word in the answered window beside the sign (savanna loses its grass there), and the tests must cover open, yes and no at the smallest size, with a scene in the `panel` E2E. Checked: the savanna claim holds on the prototype sheet. No code changed.
- 2027-01-02 08:25 UTC · Gemini review: approve with changes. Two must-fix items: the letters' ink is too weak at the foot of the blue, orange and green gems, and the two-emoji faces run under the toys' arrows and can wrap in the guide card and the log. Checked: the contrast recomputed from the gem files, the cited code read. No code changed.
- 2027-01-02 08:38 UTC · Revision: all must-fix items resolved. An answered card keeps its whole picture inside a green or hatched band, so the sea keeps its crests and savanna its grass; letters on gems are black; the two-emoji faces overlap, clear of the row arrows; land's face is 🟫; the tests cover answered cards at the smallest size. Checked: every place looked at open, yes and no at 53x40 in colour and grey, the faces on the gems and toys; `revised-check.mjs` run again (same questions alike, black 5.39 to 1 or more); the cited code read. No code changed.
- 2027-01-02 08:48 UTC · Steps: four steps of work (pictures; faces; reader tests; the owner's sheet and the release's tools), then the final verification. Two gaps of the design are mended in them: the check of alike faces would have compared the new faces with themselves, and the naming test lacked "lives in trees". Checked: the deck fingerprint is `c2a54f37` with the command given, the last full E2E has 5022 checks, and the scripts the steps build on exist. No code changed.
- 2027-01-02 09:10 UTC · S1: one frame for every drawn picture, the seven grounds in colour, and the six redraws; the rule is in `docs/CONTENT_SOURCES.md`. Red first: `drawings.mjs` threw, and no question's picture was a `scene`, so the `panel` loop had none to play (that loop wasn't run on the old code). Checked: typecheck, lint, 329 unit tests; every contrast 3.69 to 1 or more, with no exception left; 96 cards compared with the approved prototype, all the same pixel for pixel (`$S/scripts/same-as-proto.mjs`); E2E `panel` 595/595, with a ground, a scene and a round drawing open, yes and no at nine sizes. Seen (`$S/look-s1/`): the menu button covers nothing that tells a picture, light and dark, at 390x844 and 375x548; when an answer lands the picture steps back once and the band stands round it, and nothing jars.
- 2027-01-02 09:38 UTC · S2: one description of a face (`faceMarks`) for the board, the gems on the screen, the flying gem and text, and the eleven new faces. Red first: `drawings.mjs` threw without the inks. Checked: typecheck, lint, 329 unit tests; letters 5.39 to 1 or more and the emoji's edge 3.22 or more on every gem; the same questions alike as at `699cbb72`, with every spare too (and the check fails when savanna is given 🌲); row arrows hide 0% of every face; deck fingerprint `c2a54f37`; E2E `chapter,card,deals,guesses` 1654/1654. Seen (`$S/look-s2/`, by `look-faces.mjs` and `look-grid.mjs`): five rounds' boards at 390x844 light and 375x548 dark with the three toys, each column's gem beside them, a gem in flight; letters black, nothing cut. At 320 px wide the status line and a guide row, and the clue grid's head at 390 px, are as high with two emoji or letters as with 💧.
- 2027-01-02 09:53 UTC · S3: fifteen fresh readers. Every place, habit and pair of the new pictures is named right, small and grey and answered too; fresh water and the sea are told apart alone and are now one set; the seven failing faces are read right. One face sent back: spines is 🪡, because a cactus alone says desert. One redraw tried and dropped: caves beside rocky places still isn't one set. Checked: typecheck, lint, 329 unit tests; the same questions alike, with every spare too; deck fingerprint `c2a54f37`; the drawings are those the readers saw; E2E `chapter,deals` 1012/1012.
- 2027-01-02 09:59 UTC · S4: the before-and-after sheet, `docs/playtests/2027-01-02-picture-pairs.png` (all 38 drawn questions by set, 659 kB; the script stops if one is missing), and the release's tools in `$S`: `scripts/live-check.mjs`, `release-smoke.sh`, `handoff-item.md`. Checked: the whole sheet looked at; `live-check.mjs` says OK on every check on the dev server, and BAD on checks 1 to 5 on today's live site; `bash -n` passes, the smoke itself runs at the release; typecheck, lint, 329 unit tests.
- 2027-01-02 10:04 UTC · Code review (Astra): approve with changes, one must-fix: the emoji's dark edge is a blur, so it doesn't reach the 3 to 1 that the check says. Checked: measured on 12 faces, four gems and two sizes (`$S/scripts/edge-contrast.mjs`); it is so, and a solid edge mends most of it. Added as S5. No code changed.
- 2027-01-02 10:31 UTC · S5: a solid edge round the gems' emoji, .07em wide, on the board and on the screen from one list. Red first: on the blur 170 of 180 emoji and gems failed the new pixel check; now each stands out along 94% or more of its outline at 19 px. The board's own texture, read from screenshots of three rounds with the moon on three gems: 95% or more (the blur: 0 to 67%). Checked: typecheck, lint, 329 unit tests; alike questions the same, with every spare; row arrows hide 0% of every face; deck fingerprint `c2a54f37`; two new readers name 38 of 38 each; E2E `panel,chapter,deals` 1600/1600. Seen (`$S/look-s5/`): the boards of South America 75 and Africa 94 with their toys, and South America 29. The before-and-after sheet made again and looked at.
- 2027-01-02 11:44 UTC · Final verification, on `5b7a6199`: full E2E 5076/5076 in nine parts, nothing failed or not reached, no console error; typecheck, lint, 329 unit tests, build; deck fingerprint `c2a54f37`; the same questions alike; `live-check.mjs` all OK on the built app. Every picture the plan names looked at: the answered cards at 390x844 and 375x548, light and dark, five boards, the turtle clue grid, both sheets. H59 added. No code changed.
- 2027-01-02 12:19 UTC · Release: PR #127 merged (`b4f3e676`) and deployed; the live smoke passes, 19 of 19. CI's `check` passes; its panel E2E failed twice on the parked hint check (issue #122) only.

## Summary

**Done and live** (PR #127, merge `b4f3e676`; 19 of 19 live checks pass). The clue pictures now read as sets, and fresh water and the sea look like opposites.

**What changed**
- **Redrawn (six):** fresh water, sea, land and coasts are one scene with one pin, and only what is under the pin differs. Caves fills the card, and day & night stands on the same ground as the others.
- **Restyled:** the seven places drawn as a pattern (forest, savanna, shrubland, grassland, wetlands, rocky places, desert) show their color before the answer. Every drawing has one yes (a green band, ✓) and one no (a hatched band, ✗), and stays whole inside it.
- **Kept:** all the other drawings, the weight bars, the maps and the witness notes.
- **Gems:** new faces for savanna, groups, land, wetlands, grassland, spines and the three "young" questions; forests and "lives in trees" swapped. Every emoji has a thin solid edge, and letters are black.
- **The rule** is in `docs/CONTENT_SOURCES.md#adding-a-drawing`.
- **The turtle rounds** use the same pictures, so they changed too. None of their words did.
- **Not changed:** decks, rules, content, database. No content build is needed.

**Readers** (fresh agents, told nothing)
- Before, ten pairs didn't look like one set, sea and fresh water among them, and seven gem emoji said something else.
- After, they named every place and habit right, small and grey and answered too. Sea and fresh water: told apart, and one set. All faces right for the last two readers.
- One spare was used: spines is a needle 🪡, because a cactus alone says "desert".

**Verification:** E2E 5076/5076, 329 unit tests, typecheck, lint, build. Artifact: `/srv/critter-ai/agent-state/missions/cc-picture-pairs/e2e-final/` (`report.json`, `run.log`, screenshots). To repeat it: `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_TIMEOUT_MIN=110 npm run e2e:fresh`. Before and after: `docs/playtests/2027-01-02-picture-pairs.png`.

**CI:** `check` passes. Its E2E job `panel,journal` failed twice on one step, "the witness intro comes once, after the first hint, and the hint returns": the parked timing check (issue #122), not this change. [Run](https://github.com/kc0588615/phaser-june/actions/runs/53292812085).

**Reviews:** Fable, Astra and Gemini on the design, and Astra on the code: all "approve with changes", and every must-fix is done.

**Left open**
- Rocky places and caves still don't look like one set. One more try didn't help and was dropped.
- Land's brown block is a guess when seen alone. 🪡 and 🌳🌾 are hard to make out at the smallest size.
- On the smallest screens the weight bars show no numbers, as before.
- Emoji on other phones, iPhones above all, weren't seen.
- The website's screenshots are of 2026-11-02 and show the old gems.
- Outside this mission: both tapirs are listed as "bare skin", though they have short hair.
- Astra's suggestions, not done: the chapter E2E should check that both emoji of a face can be seen; the body and life pictures, whose answered cards have the new bands, should get naming readers; screen readers should skip the decorative emoji.

**For the owner:** H59, judge the before-and-after sheet.
