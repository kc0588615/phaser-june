---
mission: cc-animal-page
project: critter-connect
branch: agent/cc-animal-page
status: active
started: 2026-12-30 03:15 UTC
---

# Mission: Critter Connect, one encyclopedia-like animal page, a journal that tracks progress, and a full-screen card during a round

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


<!-- Written by the lead for the owner (2026-12-30). The owner approved it in chat on 2026-12-30:
     mission start critter-connect <this file> -->

### Goal

An animal's information looks the same everywhere: sorted like an encyclopedia entry, with the player's own progress on it. Three parts, in this order:

1. **The animal page**, shared by the round-end card and the Field Journal.
2. **The journal's overview**: progress by family tree and by world region.
3. **The mid-round card** (the field guide): regrouped, full screen, and draggable to show the evidence grid.

### Why

The owner wants the journal and the species panels to match, and the journal to track what a player has learned (which animal groups, which places), not only times found and best moves.

### Start from

`/srv/critter-ai/agent-state/reviews/2026-12-30-field-journal/`:
- `mockups/field-journal-plan-1.html`: the journal's two overviews (screens 1 and 2).
- `mockups/field-journal-plan-3.html` (picture: `pages.png`): the mid-round card, the page after a round, the page in the journal. It replaces plan 1's animal pages.
- `mockups/drag-card-1.html` (picture: `drag-stops.png`): the draggable card, working. `drag-test.mjs` drives it.

The mockups show layout and behaviour. Use the game's own cc theme and components, not their CSS. Their found counts, dates and moves are made up.

### Scope

#### Part 1: the animal page (round-end card and journal)

- Same sections, same order: photo, name, Latin name, Red List status; links; the player's record (times found, best moves, first found, Sharp eye, or "Met in a chapter"); classification (class, order, family, genus); where it lives (range map, realm, countries, habitat); body and life; field notes with sources. A row with no record is left out.
- **Links by the name:** the IUCN Red List page (all 117 animals) and the Animal Diversity Web page where our records cite that species' own page (81 by the lead's count of the profiles; check that each link is that animal's page, under its current or an older name). No link where there is none.
- **Field notes:** the page has all of the animal's notes (18 to 44). Three show first, then a "Show all N notes" drop-down with the rest grouped by category. Every note keeps its source.
- **Progress counts** on class, order, family and realm, such as "8 of 11". After an animal's first find, the round-end card marks what it added ("+1"). A repeat find or a loss adds nothing and shows no "+1".
- The round-end card keeps its result, stars and points on top, its pencil scores and its button. "Reading the grid above" moves to the end of the card.

#### Part 2: the journal's overview

- It opens on the **family tree**: the four classes with their counts and how many orders have a find; a class opens to its orders and animals; an animal opens its page. A second view, **world regions**, lists the six realms that have animals, in plain names with the realm's name small.
- Animals not found show as "?" with no name or photo, as today's "N more to discover" gives nothing away. Animals met in a chapter show, marked as met, and are in no count.
- An animal in two realms counts in both; the screen says so.
- What the journal has today stays: the total, best score and streak, "Words you've learned", credits, Sharp eye.
- Progress is computed from the pool and what the device already saves. Old journals keep every find.

#### Part 3: the mid-round card

- One section per question category. Sections with a question come first; each question sits with its category's signs. The generated guide lines become short labels like the signs. All signs show at once: no pages that turn by themselves.
- Class and order show under the Latin name. (This changes the older decision that kept the family tree out of play; the owner saw it in the mockup and approved.)
- It keeps: pencil yes/no and the "not scouted" state, Rule out / Bring back, "It's this one!" with its second ask, the 1 to 5 buttons, arrows and arrow keys, the sideways swipe, the ruled-out and released notices, the photo credit.
- **On phones it opens over the whole screen and has three stops:** full; grid above and card below (today's place); closed, back on the gems. It follows the finger; a flick moves one stop. The handle and title row always move it. Pulling down on the body moves it once the body is scrolled to its top; otherwise the body scrolls. A sideways swipe still changes the animal.
- With the grid showing, tapping another animal's row switches the card, as today, and pencilling in the grid still works.
- It remembers the stop the player left it at, for the rest of that round.
- A button does what dragging does (WCAG 2.2, 2.5.7), and the keyboard and a screen reader can use every stop.
- On wide screens, where the grid is beside the board, the card keeps today's place and size.
- Use `motion`, which is already installed. No new library.

#### Out

- Any database, schema or content change. Progress by small bioregion: on the live data, of 75 bioregion groups 30 hold one animal, and the median is 2. The same goes for a progress list of families: 49 of 75 hold one animal, so a family shows only as a line on an animal's page.
- Accounts or saving progress anywhere but the device.
- The evidence grid, the picture panel, the menu and the board, apart from what the card needs. The chapter's primer, reviews and final match. `turtles.copy.json` (Gemini's: don't reword).
- New ways to open the card. Today a **hold** on an animal's row or board tile opens it and a **tap** picks it; keep both. (The mockup opens it on a tap only because it has no hold.)

### Rules

- **No spoilers.** During a round the card hides what answers that round's four questions, as plan 045 does now, and shows no links, map or field notes. If the journal is opened during a round, the page of an animal on that board hides the same things (matching rows, the class, order or realm if a question asks for it, map, links, notes) until the round ends, and says in a few words that they come back. Other animals' pages show whole.
- **What a player has found never shows in a request** (`scripts/e2e/requests.mjs`). The round-end card now draws a range map: what it loads must be the same, won or lost, whatever the animal and the journal.
- Facts and labels come from the records and the code's existing label tables. Write no new facts by hand. Labels as in the mockups, in plain words.
- WCAG 2.2 AA, light and dark, reduced motion, nothing told by color alone.
- Update `CONTEXT.md`, `docs/CLUE_MATCH.md` and the how-to where they describe the old screens.

### Definition of done

- `npm run e2e:fresh` passes in full with its artifact, with new checks for: the counts against a known journal and an old saved one; "+1" on a first find and not on a repeat or a loss; every note reachable; the links; the journal's spoiler rule in a round; and the card's stops, driven by real touch input: a slow drag, a flick each way, a pull on the body at its top and when scrolled, a sideways swipe, the button, the keyboard. The gem board never moves from a touch on the card. Typecheck and lint pass.
- Screenshots at 390×844, 375×667 and 375×548, plus one desktop size, light and dark, of each stop of the card, the round-end card after a win and a loss, both journal overviews and an animal page with its notes open. They are in the mission state folder and named in the Summary.
- A playtest of one turtle chapter round and one continent round.
- Released as usual. Then add a handoff item asking the owner to try the drag on their phone: a real finger is the one thing the tests can't judge.

### Decision rules

- The usual reviews: Fable, Astra and Gemini on the architecture, and Astra's code review at the end.
- Build in the order of the parts, and keep the app working after each.
- When the mockup and today's behaviour differ and this brief doesn't say, keep today's behaviour and record it.
- When a choice is arguable, take the safest option, record it and carry on. Add nothing the brief doesn't name: this owner prefers a calm screen with few words.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

2026-12-30, branch `agent/cc-animal-page` `f2e3d0c7` = `origin/main` `2b57dae9` + this plan. `$S` = `/srv/critter-ai/agent-state/missions/cc-animal-page`.

- `npm install` ran, no file changed. No migration: the repo has none, and the mission writes nothing to a database. `.env.local` points at live `phaser_june`, read only here.
- `npm run typecheck` 0; `npm run lint` 0; `npm test` 324 pass, 0 fail. Logs `$S/baseline-{typecheck,lint,test}.log`. Not run: `npm run build` and `npm run e2e:site` (CI runs both).
- `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh`, seed 7: **2776/2776, exit 0**, 29 min. Artifact `$S/baseline-e2e/full/` (`report.json`, screenshots), log `$S/baseline-e2e/run.log`.
- **E2E time:** chapter 269 s, panel 297 s, requests 198 s, the rest (about 16 min) is the game part. For a step use `E2E_PARTS`. The parts never run side by side: loads are timed, there are 2 CPUs, and all write to `.next-e2e`. Consider a part of its own for the card's stops and one for the journal.
- **Live before the change:** `version.txt` = `2b57dae9`, the same as `origin/main`.
- Disk 6.8 GB free (85% used).

Pointers for the design (measured or read; no conclusions):

- **Counts, from the live pool** (`$S/pool.json`; animals in play = 117): Mammals 52, Birds 39, Amphibians 15, Reptiles 11. 38 orders (mammals 19, birds 16, amphibians 2, reptiles 1); 19 of them hold one animal. 75 families, 49 hold one. Realms: Afrotropical 35, Neotropical 32, Indomalayan 20, Australasian 15, Palearctic 12, Nearctic 11; 8 animals are in two realms, so these add up to 125.
- **Labels in code today:** class (one animal: "Mammal"), order and family names in `speciesInfo.ts`; realm words exist only inside whole sentences (`profiles.ts:222`). The realm tags sit on the pool's Range clues (`REALM_TAGS`, `traits.ts:37`). The journal's saved `className` is read by no screen.
- **Notes:** an animal's field notes are its hand-written clues, then its facts (`questionMatchContent.ts:150-153`): 18 to 44, median 28. A `FieldNote` has text, source and tags but **no category**, which the grouped list needs. All have a source. The journal today shows three `keyFacts` instead (`pool.ts:132`), a different list.
- **Links:** Red List page for 117 of 117. Animal Diversity Web: **82**, one more than the brief's 81. 78 pages carry the animal's current name; 4 an older name or spelling (*Geochelone sulcata*, *Manis gigantea*, *Manis temminckii*, *Zaglossus bruijni*). The Ili Pika (47) cites only the page of its family, *Ochotonidae*, so it gets no link; six animals cite a genus or family page beside their own. The pages were matched by name, not opened.
- **Requests:** only the globe and the journal ask for ranges (72.6 KB compressed, 357 KB raw) and only the journal for the land drawing (31 KB). A round asks for neither, so the end card's map needs them asked for in a way that is the same won or lost. Journal pictures go only through `loadPictures` (`src/lib/pictures.ts`). `requests.mjs` covers the journal's path and the chapter.
- **The two cards:** `SuspectSheet` (`AnimalSheets.tsx:46-278`) and `RoundEndSheet` (`:640-798`) are in one 886-line file; the paged signs are `:281-417`. The guide's drawer reaches up to `boardBox.top` (`AnimalGame.tsx:164-189`), and the shared `Sheet.tsx` is used by others too. The guide already has two sideways gestures: the header's pointer handlers and the photo row's `drag="x"`. The journal is `JournalSheet.tsx` (145 lines), one scrolling list.
- **A find is recorded in an effect after the round ends** (`AnimalGame.tsx`, `record(...)`), so the end card can render before and after the journal holds it, and again after a reload (`recordedRound`). "+1" must come out the same each time.
- **Old journal fixture:** `tests/clueGame/old-journal.json`, used by `scripts/e2e.mjs:3422-3465`. Real touch in the harness: `Input.dispatchTouchEvent` through CDP (`e2e.mjs:689`, `:2286`).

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

- 2026-12-30 03:49 UTC · Baseline: typecheck, lint and 324 unit tests pass; full E2E 2776/2776 (seed 7, 29 min). Counts, notes and links measured on the live pool; ADW links are 82, not 81.

## Summary
