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
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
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

Read on `ae6bec2e`. Numbers marked *measured* come from `$S/pool.json` run through the app's own code (`animalsFromPool`, `pickSuspectSet`, `newAnimalRound`). Library facts come from the installed `motion` 14.0.0 source; Context7 wasn't available here.

### Findings

**1. The journal gives away a running round's answers.** `JournalSheet.tsx:83-121` prints class and order, the Red List link, the range map and three facts for every found animal. It opens from the game's menu while a round is playing (`AnimalGame.tsx:550`), so a suspect found before shows what the guide hides (`AnimalSheets.tsx:91`). *Breaks plan 045's rule and SRP: the rule lives inside one component.* Fix: one pure module decides what a round keeps back, and both screens use it.

**2. The guide opens every answer once the status isn't `playing`, including `out-of-moves`** (`AnimalSheets.tsx:91,101`), when the player still has a try at the name. Nothing closes the guide when the round stops: `sheet` resets only on a new round (`AnimalGame.tsx:237`), so a guide left open beside the board on a wide screen shows the answers around the out-of-moves sheet, and one opened while a last cascade runs stays over the end card (z 8200 over 8000). *Fail fast: an invalid state passes unnoticed.* Full screen would make it worse, since the guide would hide the result. Fix: the guide is drawn only while the round is `playing`.

**3. A map on the end card would break the request contract if it loaded there.** `requests.mjs` proves "the end of board n asks for nothing" and "a reload asks for the same while playing and on its card". The continent game already falls short: its end card asks Wikimedia for the mystery's 330 px photo (`AnimalSheets.tsx:718`, `loaded` only in chapters), and its guides ask per animal opened (`:216`). Fix: ask for all of it when the board is dealt, in both games.

**4. A field note doesn't know its category.** `FieldNote` has text, source and tags (`questionMatch.ts:31`), and `buildAnimal` drops the category it had (`questionMatchContent.ts:150-153`; facts lose theirs even earlier, `:186-187`). Fix: carry it through.

**5. "Any Animal Diversity Web URL" is the wrong link rule.** Six animals also cite a genus or family page, and the Ili Pika cites only its family's. Fix: match the page's species name (*measured*: 78 current names, 4 older ones, none for 47).

**6. Progress by order can name an animal the player hasn't found.** 19 of 38 orders hold one animal, so "Aardvarks, 0 of 1" is the answer to a "?". Fix: an order with no find isn't named.

**7. `AnimalSheets.tsx` (886 lines) holds six separate screens and their parts, and `Sheet.tsx` carries six props (`center`, `modeless`, `top`, `after`, `headerProps`, `onKeyDown`) that only the guide uses.** The guide also has two separate sideways gestures (`:133-144` by hand, `:194-222` by `drag="x"`). *SRP, DRY.* A third gesture on top would make three owners of one finger. Fix: move out the two cards this mission rewrites, give the guide its own shell and one gesture; leave the rest where it is.

**8. The journal's photos are 120 px wide** (`SpeciesPortrait.tsx:6`), right for a 48 px circle, blurred at the page's 144 px on a phone's 2x or 3x screen. Asking for a bigger one when a page opens would tell Wikimedia what was found. Fix: one larger size for all (item 6).

Dead after this change, so removed with it: sign paging (`AnimalSheets.tsx:280-416`, all but `SignChip` and its class, which the witness notes use), `keyFacts` (`pool.ts:132`), `taxonomyLine` (`speciesInfo.ts:89`, and its one test case, N4 in `birdNames.test.ts`), `Animal.guide` (`questionMatch.ts:46`; `content.test.ts:297` reads `traits` instead, and the made-up animal in `animalBoard.test.ts:186-196` drops it).

**Fine as they are:** `journal.ts` (merge and storage), the record effect (`AnimalGame.tsx:240-251`), `numberSources`, `pictures.ts`, `RangeMap`, `getJson`, `savedMet.ts`, the session rules. **Out of scope, noted:** the globe counts journal entries (`GlobeScreen.tsx:47`), so an animal that left the pool would still count there; the journal counts pool animals. No such animal exists today.

### Target design

#### Files

| File | Job |
|---|---|
| `src/clueGame/spoilers.ts` (new, pure) | What a running round keeps back |
| `src/clueGame/animalPage.ts` (new, pure) | An animal's page as data: links, rows, notes in groups |
| `src/clueGame/progress.ts` (new, pure) | Counts per class, order, family and realm; the overview's groups |
| `src/clueGame/guideSections.ts` (new, pure) | The mid-round card's sections: questions, then chips |
| `src/components/clueGame/AnimalPage.tsx` (new) | Draws a page. Knows nothing of rounds, storage or requests |
| `src/components/clueGame/JournalOverview.tsx` (new, part 2) | Family tree and world regions |
| `src/components/clueGame/JournalSheet.tsx` (rewritten) | The journal's shell: header, overview or page, words, credits |
| `src/components/clueGame/useRanges.ts` (moved out of JournalSheet) | Asks for every range and the land, once |
| `src/components/clueGame/SourceMarks.tsx` (was `FactsWithSources.tsx`) | One numbering for a page: marks in any row, one Sources list |
| `src/components/animalBoard/RoundEndSheet.tsx` (moved out) | Result, record, `AnimalPage`, grid key, button |
| `src/components/animalBoard/GuideCard.tsx` (was `SuspectSheet`, part 3) | The mid-round card |
| `src/components/animalBoard/useCardStops.ts` (new, part 3) | Stops, the one gesture, the card's height |

Data flows one way: pool, journal and round → pure functions → components. `AnimalGame` stays the only place that knows the round, the journal and the requests; it passes them down. `NotesSheet`, `NotesList`, `SignChip`, `GameMenu`, `OutOfMovesSheet` and how-to-play stay in `AnimalSheets.tsx`: nothing here changes them. The section heading's class (`LABEL`, copied in `AnimalSheets.tsx:32` and `ClueSheet.tsx:16`) is exported once from `Sheet.tsx`.

### Part 1: the animal page

#### 1. The page

```ts
// animalPage.ts
export type NoteCategory = ChargeCategory | 'conservation' | 'key';
export interface PagePart { text: string; detail: string | null; source: Source | null }  // "Over 10 young" · "A female lays 9 to 38 round eggs."
export interface PageRow { key: string; label: string; parts: PagePart[]; tag?: string; latin?: string }  // tag: the one its count is kept under
export interface AnimalPageData {
  links: { label: string; url: string }[];
  classification: PageRow[]; places: PageRow[]; body: PageRow[];
  showMap: boolean;
  notes: { total: number; first: FieldNote[]; groups: { category: NoteCategory; label: string; notes: FieldNote[] }[] } | null;
  keptBack: boolean;           // say that the rest comes back when the round ends
}
export function animalPage(pool: CluePool, species: PoolSpecies, animal: Animal, kept: KeptBack | null): AnimalPageData;
```

What a round keeps back is left out **of the data**, so a component can't show it by mistake.

`AnimalPage` props: `data`, `species`, `heading` (the caller's own heading element, since the levels and ids differ), `photo`, `record` (journal entry, or the "Met in a chapter" text, or null), `counts`, `gained` (the "+1"), `range`, `citations`, `credit`, and `children` (drawn under the name: the end card's pencil scores, Sharp eye line and loss notice). Two callers, no mode flag.

| Section | Rows | From |
|---|---|---|
| Head | photo with credit, name, Latin name, Red List status | `species`, `redListStatus` |
| Links | IUCN Red List, Animal Diversity Web | item 2 |
| Record | ×N found, best moves, first found (en-GB, "27 Dec 2026"), Sharp eye | the journal entry. Left out if the animal was never found; a date that doesn't parse leaves out its tile |
| Classification | Class, Order, Family: plain name, Latin name small beside it, count. Genus: Latin, no count | `animal.familyTree` (`plain` with "the " dropped and a capital, else the Latin name) |
| Where it lives | map and its credit; Region, one line per realm, with count; Countries; Habitat | realm tags; the country clue's own words; `traitLabel` of `system`, `habitat` and `trees` |
| Body and life | Covering, Size, Eats, Active (`activity`, `social`), Young (`birth`, `young`), Lifespan | `traitLabel`, plus the record's detail sentence |
| Field notes | item 3 | `animal.notes` |

- **Labels** are `traitLabel` (`questionMatch.ts:159`), the words the grid's columns and the chapter review already use. It has none for `trees:no` (74 animals), so `TRAIT_LABEL` gains `'trees:no': 'Not in trees'`. That's the only new trait word.
- **The detail sentence.** A generated trait clue is a template plus the profile's own sentence ("It has a shell. *Its shell is soft, flat and leathery…*"). *Measured*: all 853 match their template and 570 have a detail. The mockup's rows ("9 to 38 eggs") come from these, and once the mid-round lines become chips they'd show nowhere else. `profiles.ts` owns the templates, so it exports the inverse beside `withNote`: `traitDetail(tag, text): string | null`. Text that doesn't start with its template is returned whole: shown, never lost.
- **Countries** keep the rule the record already has (six or fewer: all; more: five "and N more countries"): the page takes the words between "It lives in " and the full stop, through a helper beside the template in `profiles.ts`.
- **Realm labels**, a new table beside `REALM_TEXT` in `profiles.ts`, with the mockup's words: North America (Nearctic), Central and South America (Neotropical), Europe, North Africa, northern Asia (Palearctic), Africa south of the Sahara (Afrotropical), South and Southeast Asia (Indomalayan), Australia and New Guinea (Australasian). The other two tags in `REALM_TAGS` get "Pacific islands" and "Antarctica". `REALM_TEXT` stays untouched: it's content, already in the live rows.
- The Latin family tree line on the end card (`AnimalSheets.tsx:735-741`) is replaced by the classification. Kingdom and phylum go: the brief lists class to genus.
- Notes use `GlossaryText` on both screens (today only the journal does).
- **Sources:** one numbering for the page. Trait rows and notes end in a mark (`CONTENT_SOURCES.md:236`: each fact line shown after a round ends in a source number). Class, realm, countries and habitat come from the Red List and the range maps; the link and the map's credit cover them. `SourceMarks` keeps `numberSources`, the jump and `SourceList` as they are; only the fixed `<ul>` goes.

End card order: result line; head, with the pencil scores and Sharp eye beside the photo and the loss notice under it; the rest of the page; "Reading the grid above"; then the footer as today. `#end-title`, the focus on open and the live announcement don't change.

Until part 2, the journal keeps today's list with each row a button that opens the page.

#### 2. Links

- **Red List:** `species.redlistUrl`.
- **Animal Diversity Web:** among the source URLs of the animal's own clues and facts, the one matching `https://animaldiversity.org/accounts/<Genus>_<epithet>/` whose epithet equals the animal's, with a final "ii" read as "i". The genus may be an older one. A family or genus page has no underscore; another species' page has another epithet. No match, no link. *Measured*: 82 links (78 + *Geochelone sulcata*, *Manis gigantea*, *Manis temminckii*, *Zaglossus bruijni*), none for 47.
- **Checking:** the journal E2E walks all 117 pages with a full journal and compares each link with its own reading of the pool: the URL's species against the animal's current name, plus the four older names above written out in the test as expected exceptions. The implementer opens those four once and records what each page says under Decisions. The suite never opens them: it must not depend on another site.

#### 3. Notes

- `FieldNote` gains `category: NoteCategory`, set in `buildAnimal` for both doors. Clues: morphology → body; behavior, diet → habits; habitat; geography → range; reproduction → life; conservation. Facts: `key_fact` → key; `behavior`, `diet_*` → habits; `life_description` → life; `threat` → conservation. A category with no home throws at load, as an unknown sign does.
- **First three:** key facts first, then the profile's own order until there are three. So today's journal facts stay on top (`keyFacts` was the same rows), and the 33 animals with one or two key facts still show three.
- **Show all N notes:** a button (`aria-expanded`) that opens the rest under Body, Habits, Habitat, Range, Life cycle, Conservation, Key facts, each with its count. An empty group is left out. Each note is on the page exactly once, so the first three plus the groups add up to N. "Show fewer" closes it.

#### 4 and 5. Counts and "+1"

```ts
// progress.ts
export interface Count { found: number; total: number }
export function countsByTag(animals: readonly Animal[], isFound: (animal: Animal) => boolean, kept: KeptBack | null): ReadonlyMap<string, Count>;
```

- `Animal.tags` stops being optional (both doors always set it), so a missing list can't pass as "counts nowhere".
- One pass over `animal.tags` for the prefixes `class`, `order`, `family`, `realm`. An animal in two realms has two realm tags, so it counts in both with no special case.
- `isFound` = the saved journal has the scientific name. A saved name that's no longer in the pool stays saved and counts nowhere. Met animals are never passed in. Nothing new is stored, so an old journal counts in full.
- **"+1"** shows on class, order, family and each realm when `end.outcome === 'found' && journal[name]?.timesSolved === 1`. It reads the saved result, not "before and after", so a re-render or a reload can't change it. The card is drawn only after the find is saved: `record` runs in the commit where `end` appears, and the card waits for the row to land (`reviewing`, `AnimalGame.tsx:444`). After a reload the journal comes from the device and `recordedRound` stops a second save. A repeat has 2 or more; a loss fails the first test. Chapter finds go through the same `record`, so they behave the same.
- Read out as "8 of 11 found, 1 new". The mark is text, not only a colour.

#### 6. Requests

`AnimalGame` asks for everything an end card can need when a session first exists, before any outcome:

| What | How | How often |
|---|---|---|
| every range (73 KB) | `useRanges(Boolean(session))` → `getJson(RANGES_URL)` | once per page load; usually in the browser's cache from the globe (`max-age=3600`) |
| the land (31 KB) | the same hook → `loadPictures([WORLD_LAND_URL])` | once per page load |
| the board's five 330 px photos (about 150 KB) | `loadPictures` in suspect order, per round | chapters have them already; the continent game now asks at the deal instead of when a guide or end card opens |

- The end card and guide then only draw, so won, lost, any animal and any journal ask for the same: nothing. `loaded` is always on in both cards, and the guide's `inChapter` branches for photos go. If the ranges failed, `getJson` has forgotten them and the journal doesn't ask again; the page shows no map, as today.
- `JournalSheet` gets `ranges` as a prop and asks only for the photos: all of them, in pool order, whatever was found.
- **Journal photo size: 250 px, from 120,** for tile and page alike. *Measured on ten*: about 21 KB each against 7, so about 2.4 MB against 0.8 MB on the first opening, then the browser's cache.
- **Proof in `requests.mjs`:** "the end of board n asks for nothing" and "a reload asks for the same" stay as they are. The first board's allowed list gains the ranges and the land. New: the continent game, same seed, named right with an empty journal and named wrong with a full one: the same requests from load to a settled end card, none after the deal, and the same on a reload. The journal's list changes to 250 px without ranges or land.

#### 7. Spoilers

```ts
// spoilers.ts
export interface KeptBack { onBoard: ReadonlySet<number>; kinds: ReadonlySet<string> }
/** null once the round is found or lost. Out of moves still counts as running: the name is still to be given. */
export function keptBack(round: AnimalRound | undefined): KeptBack | null;
export function isKept(kept: KeptBack | null, animalId: number, kind: string): boolean;
```

`kinds` = the prefixes of the round's four questions, plus what else answers them:

| Asked | Also kept back | Why |
|---|---|---|
| `covering`, `birth` | class, order, family | A bird has feathers and lays eggs. *Measured*: order settles covering for 93 of the 98 animals that share one, birth for all 98 |
| `region` | realm, countries | The same fact in other words |

- **Mid-round card:** leaves out chips, class and order of those kinds. Signs always show, as today.
- **Journal page of an animal on this board:** leaves out the same rows, and always the map, links and notes, and the detail sentences (one can answer another question: "A female lays 9 to 38 eggs"). One line: "The rest is back when this round ends." The name, photo, Latin name, status and record stay.
- **Any other animal's page:** whole.
- **The overview (part 2)** would otherwise give the same answers by where a tile stands. While `region` is asked, this board's found or met animals leave the regions; while `covering` or `birth` is asked, they leave the family tree. They stand in one row above instead, "On this board", with "Back in their groups when this round ends.", and still open their page. `countsByTag` leaves them out of `found` too, so no count can be subtracted to find them, and another animal's page shows the same number as the overview. The total in the header stays whole.
- `keptBack` reads the session's round, which a reload restores, so it holds after one. Chapter rounds are the same type.
- *Measured* on 239 dealt rounds: `region` is asked in 71%, `covering` or `birth` in 23%.

### Part 2: the journal's overview

#### 8. Overview and navigation

`JournalSheet` holds `view: { list: 'tree' | 'regions'; page: number | null }`, reset each time it opens.

- **Header:** as today (title, "N of M animals identified", best score, bar). E2E and players know it. On a page it gains a Back button.
- **Two buttons**, Family tree and World regions, with `aria-pressed`.
- **Family tree:** four `<details>`, largest class first: name, "8 of 11", bar, "3 of 19 orders". Open, it lists the orders with a find or a met animal: name, "2 of 4", the animals' tiles, then its "?"s. The other orders come last as one line, "16 more orders to discover", with their "?"s and **no names** (finding 6).
- **World regions:** six `<details>` in the same shape: plain name, realm small under it. Tiles and "?"s inside. Under them: "8 of the 117 animals live in two regions and count in both." (computed).
- **A tile** is a button: photo circle and name, plus the chapter's own "Met in a chapter" text on a met one. A "?" is a circle with no data on it at all: same size, no id, no order. The row's "?"s are hidden from a screen reader, which hears "3 more to discover" once.
- "?" = total − the animals shown, so a met animal takes its own place but isn't in the count.
- **Below:** words learned, credits, and the empty journal's first line, as today.
- **Focus:** opening a page focuses its name; Back focuses the tile it came from and restores the scroll. The overview stays mounted, hidden, so open groups stay open. Escape closes the journal from both, as today.

`progress.ts` builds the groups (`familyTree(...)`, `worldRegions(...)`: `{ tag, count, shown, unknown }`), so the component only draws. The order names and realm labels come from the tables above.

### Part 3: the mid-round card

#### 9. Content

`guideSections(animal, round.orders, kept)` returns `{ category, orders, chips }[]`: first the categories with a question, in the columns' order; then the others in `CHARGE_CATEGORIES` order. A category with neither question nor chip is left out.

- **Top row:** ‹ name ›, the grid button (item 10), ✕; under it the 1 to 5 buttons.
- **Photo row:** photo with credit, peeking neighbours; beside it the Latin name, Class and Order (missing when kept back). The signs leave this row.
- **A section:** `CategoryMark` heading; each question as a row (gem face, `shortQuestionText`, then the yes/no stamp or the two pencil buttons, whose spoken label still has the whole question and "Not scouted"); then the chips: trait labels, then signs. All at once.
- Chips are `traitLabel` with a small first letter, like the signs, except region names.
- Kept as today: the pencil hint line, the notices, Rule out / Bring back, "It's this one!" and its second ask, arrows and arrow keys, the first-time nudge. The `flushSync` focus trick goes with the pause button it served.
- The body is a focusable scrolling region, so a keyboard can read to the end.

#### 10. The draggable card

**Where it applies:** below `48rem`, where the grid is above the board. From `48rem` the grid is beside it: today's place and size, no handle, no grid button, no vertical drag.

**State.** `cardStop: 'full' | 'half'` in `AnimalGame`, set to `full` on each new round, passed down with `onStop`. *Closed* isn't a third value: it's `onClose()`, the state that exists today. So a closed card comes back at the stop it was left at. Not saved over a reload: "the rest of that round" reads as this sitting, and the card is closed after a reload anyway.

**One number.** `y`, a `MotionValue`: the card's top edge. Full = 0, half = `boardBox.top` (measured today), closed = the window's height.
- Between full and half the card changes height, so the footer stays on screen at both. Below half it slides down whole: `height: calc(100dvh - min(y, half))`, `translateY(max(0, y - half))`.
- Top padding is `max(0px, env(safe-area-inset-top) - y)`, so the notch is cleared only at full.
- `drawerUpMotion` stays on an outer element for opening and closing; `y` is on the inner one. They don't fight over one transform.
- Dragging sets `y` only. React renders when a stop is reached.

**One gesture owner:** `onPan` on the card (`useCardStops`). It replaces both sideways gestures. The kind is chosen once, when the finger has moved 8 px, by its larger direction:

| Starts on | Sideways | Up or down |
|---|---|---|
| handle, title row | changes the animal | moves the card |
| photo row | changes the animal; the row follows, as today | as the body |
| body | nothing | pulling down with `scrollTop <= 0`: moves the card. Otherwise the browser scrolls |
| footer | nothing | nothing |

- **Touch and the browser.** Handle and title row: `touch-action: pinch-zoom`. Body: `pan-y pinch-zoom`. For the pull at the top, a non-passive `touchmove` listener on the body looks at the first move: down, at the top, mostly vertical → it calls `preventDefault` for that whole touch, so the browser never starts scrolling and never cancels the pointer. In every other case it does nothing. A scroll that reaches the top stops there; the next pull moves the card.
- A mouse drags by the handle and title row only, so text in the body can still be selected.
- The click that ends a drag is swallowed, as the photo row does today.
- `pointercancel` puts the card back where the gesture began.

**Letting go** (pure, in the same file): `stopAfter({ from, y, velocity, half, closed })`. A flick (over 500 px/s, the mockup's 0.5 px/ms) moves exactly one stop from where the gesture **began**, in its direction. Anything slower goes to the nearest. `motion` works out velocity from its last recorded moves, not from now, so a finger that stops and then lifts still reports the old speed: no move in the last 100 ms counts as 0. `animate(y, target, LARGE)` settles; with `useReducedMotion()` it jumps (`MotionConfig` doesn't cover a direct `animate`). The card still follows the finger.

**Button and keyboard.** A grid button in the title row: "Show the grid" at full, "Fill the screen" at half. ✕ and Escape close, as today. That's every stop without a drag (2.5.7). The handle is only a picture.

**Reach and focus.**
- *Full:* `aria-modal="true"` and `<main>` is `inert` (set from a layout effect: React 18 has no such prop). If focus isn't in the card, it moves to the name.
- *Half:* `aria-modal="false"`, `<main>` live, focus left alone. Tapping a row switches the card and the grid takes pencils, exactly as today.
- *Close:* if focus was in the card, it returns to what had it when the card opened. The two places that open the card (`AnimalGame.tsx:201,486`) go through one `openGuide(id)` that notes it.
- The three spoken lines inside `<main>` (`AnimalGame.tsx`, status, teaching, round end) move out beside it, or `inert` would silence "You ruled out the…".

**The board never moves.** Every touch on the card belongs to the card's own element until it lifts, even over the board. The board isn't paused: its rules have no clock, a running cascade finishes behind the card as it does today, and `picked` needs `playing`, so a round that ends closes the card (finding 2).

**Resize and rotation:** `boardBox` is already measured again; a changed `half` puts `y` straight on the current stop. Crossing `48rem` switches layout.

`Sheet.tsx` loses the six props only the guide used and goes back to one job.

### 11. E2E

Two new parts in `parts.mjs`, each its own module, so a step can run one: `journal` and `card`. No isolated tests: the pure functions are all visible on screen, and `npm test` only loses or edits the lines named under Findings.

- **`journal`:** a known journal (finds in all four classes, one two-realm animal, one met animal, one name not in the pool) and `tests/clueGame/old-journal.json`: every class, order and realm count compared with the test's own sum over the pool. All 117 pages with a full journal: links, record, no empty row, every note's text once and with a source mark. An empty journal and the "?"s: no name, Latin name, photo, id or unfound order's name anywhere in the DOM. Back restores focus and scroll. In a round that asks a region and one that asks covering: the board animals' pages and the overview, before and after a reload, in a chapter round, and whole again after the end.
- **`game`:** "+1" after a first find, the same after a reload, none after a repeat or a loss, in both games.
- **`card`:** real touches through `Input.dispatchTouchEvent` with timed moves (`e2e.mjs:2286`; the mockup's `drag-test.mjs` has the moves): slow drags to each stop, a flick each way from each stop, a fast start that stops before lifting (nearest, not one on), a pull at the top, a pull when scrolled (body scrolls, card still), a sideways swipe on title and photo, a slanted one, a touch cancelled halfway, the button, Tab, arrows, Escape, remembered stop, new round back to full, rotation, reduced motion. After each: the board's pins, moves left and gem positions are unchanged. At half: tapping a row and pencilling in the grid. At full: nothing under it takes focus.
- **`requests`:** item 6.
- **Existing checks to change:** the guide helpers in `e2e.mjs` assume today's place, so they get a "to half" step; the paging checks (about 1807-1808, 1927-1990, 2056-2163, 2403-2496; read each first, some also check the rows and their marks, which stay checked) are deleted with the paging, which also saves their waits; the swipe checks (1866-1922) keep their cases with the new gesture; `ul[data-sourced-facts]`, `ol[aria-label="Family tree"]`, `end-notes` and `[data-guide-cat]` readers move to the new markup; `panel.mjs:695` (the guide starts at the board's top) holds at half.
- **Time:** 29 min today. The new parts add minutes and the paging waits give some back; measure in the last step of each part.

### 12. Docs

`CONTEXT.md`: Field guide, Sign, Met, Journal, Source; new: World region, Stop. `docs/CLUE_MATCH.md`: lines 9-30 where they describe the guide, end card and journal, the request note (26), the file table (43-47), the E2E list (111-113). `docs/CONTENT_SOURCES.md:75,236`. How to play: "that animal's journal page" stays true; the guide's line needs no new words. `AGENTS.md`: file names under "Where Things Live" and the part names under Testing. `.claude/skills/playtest/SKILL.md` where it describes the end card.

### Rejected alternatives

- **`drag="y"` with `dragDirectionLock` on the card:** `motion` tests the vertical direction first, so a quick sideways swipe that drifts 11 px down moves the card; and it can't share a finger with the body's scroll.
- **A CSS scroll-snap sheet:** the footer couldn't stay on screen at both stops, and an empty area over the grid would catch its taps.
- **Stops inside `Sheet.tsx`:** the three other sheets (notes, menu, chapter clue) would carry a gesture they never use.
- **Loading the map when the end card opens:** outcome-neutral, but breaks "the end asks for nothing" and the reload check for no gain.
- **A range or a larger photo per animal opened:** tells the server what was found.
- **A hand list of links:** goes stale with the next animal; the records already say it.
- **Saving progress or a "new" flag:** a second truth beside the journal; it can be worked out.
- **New short words for traits:** a third table beside the column labels and `TRAIT_LABEL`.
- **Hiding the whole overview, or every group of a board animal, in any round:** safe, but the journal only opens from the game, so the owner would rarely see a true tree.
- **Saving the stop over a reload:** one more stored thing for a card that's closed after a reload.
- **Splitting all of `AnimalSheets.tsx`:** churn; only the two rewritten cards move.

### Decisions made, for the reviewers to attack

1. Journal photos go from 120 to 250 px: about 1.6 MB more on the first opening. The alternative is a blurred page photo.
2. The continent game asks for five 330 px photos, the ranges and the land at the deal: up to about 250 KB on a first round, whether or not a guide is opened.
3. `diet` doesn't keep the order back. "Carnivores" fits 6 of its 11 animals, so it's no answer, but "Meat-eating marsupials" (one animal, the Tasmanian Devil) is one. Adding `diet` would hide the order in more than half of all rounds instead of a quarter.
4. While a question asks for it, the overview's counts drop by this board's finds. True counts would let a player subtract; the line above the groups says why they're lower.
5. Orders without a find aren't named. The brief doesn't say; a name would often be the animal.
6. The page's trait rows show the label and the record's own sentence, a bit longer than the mockup's hand-shortened words, because no words may be written by hand.
7. The guide's question rows use the short question, as in the mockup.
8. A pull on the body needs the non-passive `touchmove`. Chrome's real touch input can prove it here; iOS Safari can't be tested on this server, which is what the owner's phone check is for.
9. The title row holds four 44 px buttons. At 320 px that leaves about 105 px for the name; long names wrap to three lines. The E2E's "never clipped" check covers it, and the implementer should look at it at 320 and 375.
10. A flick from full never reaches closed, even a long one: "a flick moves one stop".

Not settled here: whether the four older-name pages still open on Animal Diversity Web (matched by name only; the implementer opens them once), and how much time the new E2E parts add.

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **The note-category table isn't total, and it throws at load (item 3).** It lists no home for a hand-written clue of category `taxonomy` or `key_fact`. Both are valid content: `checkProfile` accepts them (`profiles.ts:342,393`), the table's CHECK allows them (`db/schema.sql:62`), and `keyFacts` already expects key-fact clues (`pool.ts:135`). None exists today (measured: the 2,663 hand-written clues are morphology, behavior, diet, habitat, reproduction, conservation, geography), so nothing fails now. The first such clue in a content build would stop the live game loading for every player. `species_facts.category` has no CHECK at all (`db/schema.sql:79`). It also breaks the pool door's own rule: data from a newer content build is skipped with a warning, never a crash (`questionMatchContent.ts:179-183`); only the profiles door is strict. Fix: two typed tables, `Record<SpeciesClueCategory, NoteCategory>` and `Record<FactCategory, NoteCategory>`, so the compiler proves every category has a home. At the pool door, an unknown category warns and falls into one group; the profiles door and `npm run content -- check` are where it fails loud.

MISSED:
1. **`inert`, the exit animation and focus (item 10).** `AnimatePresence` keeps the card mounted for 280 ms after it closes. If `inert` is cleared in the effect's unmount cleanup, `<main>` stays dead for that time, and "focus returns to what had it" fails silently, because `.focus()` on an element inside an inert tree does nothing. Tie `inert` to `useIsPresent()` and the `full` stop, clear it first, then focus. `useOverlayPresence` exists for the same reason. The same order applies when the round's end closes a full card, and when a hold opens the card with the finger still on a row that then turns inert: the lift must still land (`e2e.mjs` "the sort" checks). `ClueSheet.tsx:24-33` already has this inert-and-focus code; share it instead of writing a second copy.
2. **There are five live regions in `<main>`, not three.** The board's own line (`AnimalGame.tsx:520`, what a move did, from `clue-board-announce`) and the load error (`role="alert"`, `:490`) are also inside. A cascade still running when the card opens full would lose its announcement.
3. **Part 1's interim journal still gives the answers away.** "Today's list with each row a button" keeps printing class, order, the Red List link, the map and three facts on every row (finding 1) until part 2. In part 1 the rows should shrink to photo, name and record, with the rest on the page, so the spoiler check can be written in part 1 and the app is right after each part.
4. **Departures and additions that aren't among the ten decisions.** All are defensible; record them under Decisions so the owner sees them:
   - The guide closes when the round stops (finding 2). It is a real leak today, confirmed in the code, but it changes today's behaviour.
   - Chips use the existing labels ("mostly bugs", "0.1–2 kg", "has a shell"), not the mockup's words ("eats insects", "lays eggs").
   - New hand-written labels: `trees:no`, and the two realm names with no animals.
   - Escape closes the card, as today; the mockup steps down one stop.
   - More is kept back than the brief lists: the family, the countries, and every detail sentence on a board animal's page.
   - Ranges are asked for once per page load, so a failed load is no longer retried when the journal opens.
   - Also beyond the brief, though listed: decisions 1, 2, 4 and 5.
5. **Decision 3 has one literal case.** "Meat-eating marsupials" beside "Only meat?" answers the question in words. I agree with not keeping the order back for `diet` (re-measured: order settles diet for 24 of 98 animals, against 93 for covering and 98 for birth; adding diet would hide the order in 138 of 239 rounds, against 55). It is the same kind of hint as an animal's own name. Record it as a known exception rather than leave it implied.

SHOULD-CONSIDER:
1. **One decision for a touch on the body.** `motion` calls `onPan` on the next frame (`asyncHandler`, `frame.update`), so the `touchmove` listener can't wait for the pan's 8 px choice and must decide by itself. That makes two detectors for one finger. On a slanted pull they can disagree: a dead gesture, or a card that starts moving and is cancelled. Let the listener's verdict be the kind for that touch, and have the pan follow it.
2. **Leave `trees:no` out instead of adding a label.** `TRAIT_LABEL` is marked "by Gemini: don't reword by hand", the mockup shows no such chip or row, and `neverAsked` (`traits.ts:28`) already names these tags. It saves a "not in trees" chip on 74 of 117 cards. Filter before `traitLabel`, which throws on it today.
3. **The countries helper must cut only the last full stop.** Country names hold dots: "Dem. Rep. Congo", "Eq. Guinea", "Central African Rep.". All 115 country clues fit `It lives in ….`; two animals have none.
4. **`requests.mjs` changes more than item 6 says.** Every fresh board load gains the ranges and the land, not only the first board: `boardPages` loads boards 1 to 3 and `isBoardPart` admits only gems and fonts. `PORTRAIT_PX` is shared by the journal's photos (now 250) and the board pins (still 120), so it splits in two.
5. **Give the name its width back.** Four 44 px buttons leave about 105 px at 320 px, so long names run to three lines and the body jumps between animals, which plan 048 fixed. The number row has room for the grid button.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Note categories (§3).** Valid `taxonomy` and `key_fact` clues lack mappings. Throwing during pool loading would prevent the entire game from opening. Cover every supported category and preserve compatibility with newer content.
2. **Spoiler protection (§7).** Visible trait rows retain source links through `SourceList`, allowing players to reach hidden species information. Apply the spoiler policy to citations and map credits as well as primary links.
3. **First-find tracking (§5).** `timesSolved === 1` cannot reliably identify what a particular round added. Another tab can record a repeat before the original result reloads. Preserve the first-find result with the saved round.
4. **Keyboard isolation (§10).** At half height, the covered board remains focusable and accepts keyboard moves. Keep the visible grid interactive while making covered controls inert.

SHOULD-CONSIDER:
1. Reuse `GEM_CATEGORIES` for note grouping to avoid maintaining another category mapping.
2. Give touch scrolling and dragging one shared gesture decision.
3. Explicitly coordinate focus restoration with exit animations and automatic round completion.
4. Match ADW links by full scientific name or verified aliases. An epithet alone does not establish species identity.
5. Review based on `agent/cc-animal-page` at `27406485`. Remote freshness remains unverified because the read-only workspace blocked fetching.

**Lead's check, for the Revision** (all four hold in the code at `27406485`; nothing decided here):
1. The same finding as Fable's MUST-FIX. `GEM_CATEGORIES` (`categories.ts:18`) already groups every clue and fact category under the labels this page needs, but it puts behavior and diet together and names a "Family tree" group. Its fact categories are plain strings, so the compiler still can't prove those.
2. A kept-back page drops links, map, notes and detail sentences, but its remaining trait rows keep their `source`, and `SourceList` prints the page's URL, often the animal's own page. The map's credit already goes with the map.
3. Real but rare: tab A finds an animal (1), tab B finds it again (2), tab A reloads, and its "+1" is gone. `useJournal` merges with storage on every save, so the count alone can't say which round was first.
4. True today as well: the board (`AnimalGame.tsx:507-521`) keeps `tabIndex=0` and `onBoardKey` under the open guide. Its own spoken line (`:520`) is inside it, so it has to move out before the board turns inert (Fable's missed point 2).
Freshness: fetched after the review; `origin/main` has nothing new.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **`Habitat` omits attribution for `trees` (violates `CONTENT_SOURCES.md` and CC licences).** The design places `trees` inside `Where it lives → Habitat` (`plans/2026-12-30-cc-animal-page.md:207`) and omits source marks from `Habitat` on the assumption that it comes from the Red List (`plans/2026-12-30-cc-animal-page.md:217`). Unlike `systems` and `habitats`, `traits.trees` uses arbitrary sources (`src/clueGame/profiles.ts:312`): 66 of 89 `trees` records across `db/content/animals/*.json` are non-IUCN (48 ADW under CC BY-NC-SA 3.0, 1 Wikipedia CC BY-SA 4.0 on Maned Wolf, plus literature/NGO/government/news/Smithsonian/All About Birds; even excluding `trees:no`, 13 of 15 `trees:yes` records are non-IUCN). Leaving `trees` unsourced violates `docs/CONTENT_SOURCES.md:236` and CC attribution terms. Fix: render `trees`'s own source mark (either on its `PagePart` inside `Habitat`, or place `trees` in `Body and life` alongside the other `behavior` traits).
2. **`family` plain names leak `region` and `system` answers on kept-back journal pages (violates the brief's no-spoilers rule).** `spoilers.ts` only keeps `family` back when `covering` or `birth` is asked (`plans/2026-12-30-cc-animal-page.md:276`). Six family plain names in `src/clueGame/speciesInfo.ts:27-48` explicitly name the animal's geographic region (`purple frogs of India`, `Asian river and leaf turtles`, `shrub frogs of Asia and Africa`, `monkeys of Africa and Asia`, `condors and vultures of the Americas`, `quails of the Americas`) and several explicitly name `system`/`habitat` (`land tortoises`, `pond and box turtles`). In the Turtles chapter alone (`src/clueGame/chapters.ts:267,295,313,315`), Round 1 asks `system:freshwater` while four board animals show `Land tortoises`, and Rounds 2–3 ask `region:east-asia`/`region:southeast-asia` while Spiny Hill Turtle shows `Asian river and leaf turtles`, breaking `plans/2026-12-30-cc-animal-page.md:79`. Fix: suppress `family` when `region`, `system`, or `habitat` is asked — or on all kept-back board-animal journal pages (the mid-round card never shows `family`).
3. **Desktop / breakpoint-crossing `inert` trap and `28rem–48rem` full-stop exposure.** `cardStop` defaults to `'full'` on every new round (`plans/2026-12-30-cc-animal-page.md:322`) and `Full` sets `aria-modal="true"` and makes `<main>` `inert` (`plans/2026-12-30-cc-animal-page.md:349`), while `>= 48rem` removes the handle, grid button, and vertical drag to keep the grid beside the card interactive (`plans/2026-12-30-cc-animal-page.md:320`). Modal/`inert` must be gated on `below48rem && cardStop === 'full' && present`; otherwise opening the guide on wide screens or rotating across `48rem` from `full` leaves `<main>` (including `EvidenceGrid` at `src/components/animalBoard/AnimalGame.tsx:480`) permanently `inert` with no control to exit `full`. Additionally, between `28rem` (`max-w-md`, `src/components/clueGame/Sheet.tsx:24`) and `48rem` (e.g. landscape phones), a `max-w-md` full card with no backdrop leaves the inert grid and board visibly exposed on both sides; at `< 48rem` full stop, span the viewport width or add a backdrop.

SHOULD-CONSIDER:
1. **Unindexed trait citations:** 13 trait rows across 9 profiles (`db/content/animals/*.json`, ids 4, 8, 18, 19, 22, 24, 32, 58, 77) cite URLs absent from `db/content/citations.json` because `src/clueGame/profiles.ts:412` and `src/clueGame/validatePool.ts:47` exclude traits; they will fall back to bare hostnames in `src/components/clueGame/SourceList.tsx:50`. Record this gap (since content edits are out of scope) and follow up in `checkCitations`/`validatePool`.
2. **Source numbering with collapsed notes:** Feed `SourceMarks` in visual display order (trait rows → first 3 notes → grouped rest) so visible marks start at `[1]` when "Show all N notes" is collapsed and never renumber on expand; decide explicitly whether `Sources (n)` counts all notes or only expanded ones.
3. **Met-only order counts in `progress.ts`:** Separate `ordersWithFind` (for the class header's "M of K orders", excluding met-only orders per the brief) from `hiddenOrders` (for "N more orders to discover", `plans/2026-12-30-cc-animal-page.md:296`). After losing Turtle Chapter Round 1, Reptiles has 0 finds, 1 shown order (6 met turtles), and 0 hidden orders — subtracting `ordersWithFind` from `totalOrders` would falsely show "1 more order to discover".
4. **Cross-trait spoiler edges & opener focus:** In `spoilers.ts`, decide (or record under Decisions) whether `habitat` should also suppress `trees:yes` (15/15 `trees:yes` animals live in `habitat:forest`). In `openGuide(id)` (`src/components/animalBoard/AnimalGame.tsx:201,486`), capture the opener element only when transitioning from closed to open so switching animals from the grid at `half` doesn't overwrite the return-focus target.
5. **Context note:** Review based on branch `agent/cc-animal-page` at `61a83dbb`; remote freshness is unverified because network access was not used per review instructions.

**Lead's check, for the Revision** (all three hold at `61a83dbb`; nothing decided here):
1. Recounted: 89 `trees` records, 66 not from the Red List (48 of them Animal Diversity Web); of the 15 `trees:yes`, 13. The page as designed shows them with no source mark.
2. The names are in `FAMILY_NAMES`, and family is kept back only for `covering` and `birth`. Turtle rounds 1 and 3 ask `system:freshwater`; rounds 2 and 3 ask about regions of Asia with the Spiny Hill Turtle ("Asian river and leaf turtles") on the board. No order name has a place word, so the order row is unaffected, on the card and the page.
3. Section 10 limits the drag to below `48rem`, but never says that `inert` and `aria-modal` stop there too, and `cardStop` starts at `full` at every width. The `28rem` cap is real (`max-w-md`, `Sheet.tsx:24`).
Its first SHOULD-CONSIDER was checked only in part: 5 trait rows with a page of their own (ids 4, 24, 32, 58, 77) are missing from `citations.json`; rows that use the profile's shared page weren't recounted.
Freshness: fetched after the review; `origin/main` has nothing new.

## Revision notes

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-12-30 03:49 UTC · Baseline: typecheck, lint and 324 unit tests pass; full E2E 2776/2776 (seed 7, 29 min). Counts, notes and links measured on the live pool; ADW links are 82, not 81.
- 2026-12-30 04:08 UTC · Architecture: eight findings and the target design for all three parts written by `architect`; the lead spot-checked its main code claims (journal spoilers, guide status, dead code, versions) and they hold. No code changed.
- 2026-12-30 04:22 UTC · Fable review: APPROVE_WITH_CHANGES, one MUST-FIX (the note-category table misses `taxonomy` and `key_fact` clues and would stop the game loading), five missed points; all ten decisions accepted. The lead checked the MUST-FIX and the five live regions in the code: both hold. For the Revision stage. No code changed.
- 2026-12-30 04:24 UTC · Astra review: APPROVE_WITH_CHANGES, four MUST-FIX (note categories, as Fable; source links on a kept-back page; "+1" with two tabs; the covered board still takes keys). The lead checked each in the code: all hold. For the Revision stage. No code changed.
- 2026-12-30 04:33 UTC · Gemini review: APPROVE_WITH_CHANGES, three MUST-FIX (no source mark on the "lives in trees" row; family names that give away region or water questions; `inert` not limited to narrow screens). The lead checked each in the code and data: all hold. For the Revision stage. No code changed.

## Summary
