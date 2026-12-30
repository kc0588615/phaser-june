---
mission: cc-animal-page
project: critter-connect
branch: agent/cc-animal-page
status: done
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
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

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

Read on `ae6bec2e`; revised after the three reviews on `368ea221` (no code changed between). Numbers marked *measured* come from `$S/pool.json` run through the app's own code (`animalsFromPool`, `pickSuspectSet`, `newAnimalRound`). Behaviour marked *tested* was tried on a scratch page in this server's headless Chrome. Library facts come from the installed `motion` 14.0.0 source; Context7 wasn't available here.

### Findings

**1. The journal gives away a running round's answers.** `JournalSheet.tsx:83-121` prints class and order, the Red List link, the range map and three facts for every found animal. It opens from the game's menu while a round is playing (`AnimalGame.tsx:550`), so a suspect found before shows what the guide hides (`AnimalSheets.tsx:91`). *Breaks plan 045's rule and SRP: the rule lives inside one component.* Fix: one pure module decides what a round keeps back, and both screens use it.

**2. The guide opens every answer once the status isn't `playing`, including `out-of-moves`** (`AnimalSheets.tsx:91,101`), when the player still has a try at the name. Nothing closes the guide when the round stops: `sheet` resets only on a new round (`AnimalGame.tsx:237`), so a guide left open beside the board on a wide screen shows the answers around the out-of-moves sheet, and one opened while a last cascade runs stays over the end card (z 8200 over 8000). *Fail fast: an invalid state passes unnoticed.* Full screen would make it worse, since the guide would hide the result. Fix: the guide is drawn only while the round is `playing`.

**3. A map on the end card would break the request contract if it loaded there.** `requests.mjs` proves "the end of board n asks for nothing" and "a reload asks for the same while playing and on its card". The continent game already falls short: its end card asks Wikimedia for the mystery's 330 px photo (`AnimalSheets.tsx:718`, `loaded` only in chapters), and its guides ask per animal opened (`:216`). Fix: ask for all of it when the board is dealt, in both games.

**4. A field note doesn't know its category.** `FieldNote` has text, source and tags (`questionMatch.ts:31`), and `buildAnimal` drops the category it had (`questionMatchContent.ts:150-153`; facts lose theirs even earlier, `:186-187`). Fix: carry it through as the record has it.

**5. "Any Animal Diversity Web URL" is the wrong link rule.** Six animals also cite a genus or family page, and the Ili Pika cites only its family's. Fix: match the page's species name (*measured*: 78 current names, 4 older ones, none for 47).

**6. Progress by order can name an animal the player hasn't found.** 19 of 38 orders hold one animal, so "Aardvarks, 0 of 1" is the answer to a "?". Fix: an order with no find isn't named.

**7. `AnimalSheets.tsx` (886 lines) holds six separate screens and their parts, and `Sheet.tsx` carries six props (`center`, `modeless`, `top`, `after`, `headerProps`, `onKeyDown`) that only the guide uses.** The guide also has two separate sideways gestures (`:133-144` by hand, `:194-222` by `drag="x"`). *SRP, DRY.* A third gesture on top would make three owners of one finger. Fix: move out the two cards this mission rewrites, give the guide its own shell and one gesture; leave the rest where it is.

**8. The journal's photos are 120 px wide** (`SpeciesPortrait.tsx:6`), right for a 48 px circle, blurred at the page's 144 px on a phone's 2x or 3x screen. Asking for a bigger one when a page opens would tell Wikimedia what was found. Fix: one larger size for all (item 6).

**9. Under the open guide the covered board still takes focus and keys** (`AnimalGame.tsx:507-521`: `tabIndex={0}`, `onBoardKey`), so a keyboard player moves gems they can't see. *WCAG 2.2, 2.4.11.* The board's own spoken line (`:520`) sits inside it. Fix: what the card covers is inert, and the spoken lines stand outside it (item 10).

Dead after this change, so removed with it: sign paging (`AnimalSheets.tsx:280-416`, all but `SignChip` and its class, which the witness notes use), `keyFacts` (`pool.ts:132`), `taxonomyLine` (`speciesInfo.ts:89`, and its one test case, N4 in `birdNames.test.ts`), `Animal.guide` (`questionMatch.ts:46`; `content.test.ts:297` reads `traits` instead, and the made-up animal in `animalBoard.test.ts:186-196` drops it).

**Fine as they are:** `journal.ts` (merge and storage), `numberSources`, `pictures.ts`, `RangeMap`, `getJson`, `savedMet.ts`, the session rules. **Out of scope, noted:** the globe counts journal entries (`GlobeScreen.tsx:47`), so an animal that left the pool would still count there; the journal counts pool animals. No such animal exists today.

### Target design

#### Files

| File | Job |
|---|---|
| `src/clueGame/spoilers.ts` (new, pure) | What a running round keeps back |
| `src/clueGame/animalPage.ts` (new, pure) | An animal's page as data: links, rows, map credit, notes in groups |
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
| `src/components/animalBoard/useCardCover.ts` (new, part 3) | What the card covers is inert; where the focus goes |

Small edits in place: `categories.ts` and `validatePool.ts` (item 3); `useJournal.ts`, `useAnimalSession.ts` and `savedGame.ts` (items 4 and 5); one handler in `EvidenceGrid.tsx` (item 10).

Data flows one way: pool, journal and round → pure functions → components. `AnimalGame` stays the only place that knows the round, the journal and the requests; it passes them down. `NotesSheet`, `NotesList`, `SignChip`, `GameMenu`, `OutOfMovesSheet` and how-to-play stay in `AnimalSheets.tsx`: nothing here changes them. The section heading's class (`LABEL`, copied in `AnimalSheets.tsx:32` and `ClueSheet.tsx:16`) is exported once from `Sheet.tsx`.

### Part 1: the animal page

#### 1. The page

```ts
// animalPage.ts
export interface PagePart { text: string; detail: string | null; source: Source | null }  // "Over 10 young" · "A female lays 9 to 38 round eggs."
export interface PageRow { key: string; label: string; parts: PagePart[]; tag?: string; latin?: string }  // tag: the one its count is kept under
export interface AnimalPageData {
  links: { label: string; url: string }[];
  classification: PageRow[]; places: PageRow[]; body: PageRow[];
  map: { credit: Citation | null } | null;   // null: kept back. credit: the range's own, where it has one
  notes: { total: number; first: FieldNote[]; groups: { label: string; notes: FieldNote[] }[] } | null;
  keptBack: boolean;           // say that the rest comes back when the round ends
}
export function animalPage(pool: CluePool, species: PoolSpecies, animal: Animal, kept: KeptBack | null): AnimalPageData;
```

What a round keeps back is left out **of the data**, sources and map credit too, so a component can't show it by mistake.

`AnimalPage` props: `data`, `species`, `heading` (the caller's own heading element, since the levels and ids differ), `photo`, `record` (journal entry, or the "Met in a chapter" text, or null), `counts`, `gained` (the "+1"), `range`, `citations`, and `children` (drawn under the name: the end card's pencil scores, Sharp eye line and loss notice). Two callers, no mode flag.

| Section | Rows | From |
|---|---|---|
| Head | photo with credit, name, Latin name, Red List status | `species`, `redListStatus` |
| Links | IUCN Red List, Animal Diversity Web | item 2 |
| Record | ×N found, best moves, first found (en-GB, "27 Dec 2026"), Sharp eye | the journal entry. Left out if the animal was never found; a date that doesn't parse leaves out its tile |
| Classification | Class, Order, Family: plain name, Latin name small beside it, count. Genus: Latin, no count | `animal.familyTree` (`plain` with "the " dropped and a capital, else the Latin name) |
| Where it lives | map and its credit; Region, one line per realm, with count; Countries; Habitat | realm tags; the country clue's own words; `traitLabel` of `system` and `habitat`, then `trees` with its sentence and source mark |
| Body and life | Covering, Size, Eats, Active (`activity`, `social`), Young (`birth`, `young`), Lifespan | `traitLabel`, plus the record's detail sentence |
| Field notes | item 3 | `animal.notes` |

- **Labels** are `traitLabel` (`questionMatch.ts:159`), the words the grid's columns and the chapter review already use.
- **"Not in trees" has no label and gets none.** `traitLabel` throws on `trees:no` (74 animals), so a `neverAsked` tag (`traits.ts:28`) is dropped before it, on the page and on the mid-round card. On the page its sentence stays, alone: "It digs burrows and lives under the ground." *Measured*: all 74 have one, and once the mid-round lines become chips it would show nowhere else.
- **The detail sentence.** A generated trait clue is a template plus the profile's own sentence ("It has a shell. *Its shell is soft, flat and leathery…*"). *Measured*: all 853 match their template and 570 have a detail. The mockup's rows ("9 to 38 eggs") come from these. `profiles.ts` owns the templates, so it exports the inverse beside `withNote`: `traitDetail(tag, text): string | null`. Text that doesn't start with its template is returned whole: shown, never lost.
- **Countries** keep the rule the record already has (six or fewer: all; more: five "and N more countries"): the page takes the words between "It lives in " and the **last** full stop, through a helper beside the template in `profiles.ts`. 13 of the 115 country clues have a dot inside ("Dem. Rep. Congo"); two animals have no country clue, so no row.
- **Realm labels**, a new table beside `REALM_TEXT` in `profiles.ts`, one per `REALM_TAGS` entry so the compiler proves it whole, with the mockup's words: North America (Nearctic), Central and South America (Neotropical), Europe, North Africa, northern Asia (Palearctic), Africa south of the Sahara (Afrotropical), South and Southeast Asia (Indomalayan), Australia and New Guinea (Australasian). The two realms without an animal get "Pacific islands" and "Antarctica". `REALM_TEXT` stays untouched: it's content, already in the live rows.
- The Latin family tree line on the end card (`AnimalSheets.tsx:735-741`) is replaced by the classification. Kingdom and phylum go: the brief lists class to genus.
- Notes use `GlossaryText` on both screens (today only the journal does).
- **A source mark goes with the fact, not with the row** (`CONTENT_SOURCES.md:236`: each fact line shown after a round ends in a source number). The nine traits of `AnimalProfile.traits`, `trees` among them, name their own source, so each of their parts carries it and ends in a mark, whatever row it stands in; notes too. Class to genus, systems, habitats, realms and countries always come from the Red List or the range maps (*measured*); the link and the map's credit cover them.
- **Numbers follow the page's reading order:** the rows, the first three notes, then the groups. So the marks on screen start at 1 and opening the notes never renumbers. "Sources (n)" counts the whole page, notes open or closed. `SourceMarks` keeps `numberSources`, the jump and `SourceList` as they are; only the fixed `<ul>` goes.
- **Pages without a citation entry.** 13 trait rows on 9 animals cite a page that `citations.json` doesn't have, because until now a trait never showed its source. They show the source's name and link, as `SourceEntries` does for any such page. The entries are content, so they aren't added here.
- **The map's credit:** the range's own citation where it has one (`rangeCredit`), then the journal's general line about range maps and realms (`JournalSheet.tsx`, its last row today). 78 maps have only that line, and the end card has no footer to carry it. One constant, used by the page and at the foot of the overview.

End card order: result line; head, with the pencil scores and Sharp eye beside the photo and the loss notice under it; the rest of the page; "Reading the grid above"; then the footer as today. `#end-title`, the focus on open and the live announcement don't change.

**The journal until part 2:** today's list, but each row shrinks to photo, name and record (or "Met in a chapter") and is a button that opens the page. Class, order, link, map and facts leave the rows, so finding 1 is fixed, and its check written, in part 1.

#### 2. Links

- **Red List:** `species.redlistUrl`.
- **Animal Diversity Web:** among the source URLs of the animal's own clues and facts, the one matching `https://animaldiversity.org/accounts/<Genus>_<epithet>/` whose epithet equals the animal's, with a final "ii" read as "i". The genus may be an older one. The epithet only picks among pages this animal's own record already cites. A family or genus page has no underscore; another species' page has another epithet. No match, no link. *Measured*: 82 links (78 + *Geochelone sulcata*, *Manis gigantea*, *Manis temminckii*, *Zaglossus bruijni*), none for 47.
- **Checking:** the journal E2E walks all 117 pages with a full journal and compares each link with its own reading of the pool: the URL's species against the animal's current name, plus the four older names above written out in the test as the only exceptions, so a fifth fails until someone has looked at it. The implementer opens those four once and records what each page says under Decisions. The suite never opens them: it must not depend on another site.

#### 3. Notes

- `FieldNote` gains `category: string`, the record's own word, carried through `buildAnimal` from both doors. Nothing is mapped or checked while the game loads, so **no category can stop it loading**.
- **Groups** are made on the page, with the table that already exists: `GEM_CATEGORIES` (`categories.ts:18`) puts every clue and fact category in one of eight labelled groups, in the order this page needs: Family tree, Body, Habits, Habitat, Range, Life cycle, Conservation, Key facts. Its "Behavior & diet" is renamed "Habits", the board's and the mockup's word (no screen shows that label today; `validatePool.test.ts:49` and `CONTENT_SOURCES.md:44` follow). An empty group is left out, so "Family tree" shows only once someone writes such a note.
- **A category no group holds** (a newer content build in an older tab; `species_facts.category` has no CHECK) goes in a last group, "Other notes". It fails loud where content is made: `checkProfile` already refuses it, and `validatePool` gains an error for it, so `npm run content -- check` fails on live rows too.
- **First three:** `key_fact` notes first, then the profile's own order until there are three. So today's journal facts stay on top (`keyFacts` was the same rows), and the 33 animals with one or two key facts still show three.
- **Show all N notes:** a button (`aria-expanded`) that opens the rest in their groups, each with its count. Each note is on the page exactly once, so the first three plus the groups add up to N. "Show fewer" closes it.

#### 4 and 5. Counts and "+1"

```ts
// progress.ts
export interface Count { found: number; total: number }
export function countsByTag(animals: readonly Animal[], isFound: (animal: Animal) => boolean, kept: KeptBack | null): ReadonlyMap<string, Count>;
```

- `Animal.tags` stops being optional (both doors always set it), so a missing list can't pass as "counts nowhere".
- One pass over `animal.tags` for the prefixes `class`, `order`, `family`, `realm`. An animal in two realms has two realm tags, so it counts in both with no special case.
- `isFound` = the saved journal has the scientific name. A saved name that's no longer in the pool stays saved and counts nowhere. Met animals are never passed in. The counts store nothing new, so an old journal counts in full.
- **"+1" is a fact about one round, so it's saved with that round.** The journal can't tell it later: another tab may have found the animal again since. `useJournal` gains a query, `isNew(scientificName)`: is it in no journal this device holds right now, another tab's finds included (`keptJournal()` merged with the tab's copy). The record effect (`AnimalGame.tsx:240-251`) asks it, then records as today; a yes sets `firstFind` to the round's number.
- `firstFind: number | null` lives in `useAnimalSession` beside `rowOrder` and is saved the same way: an optional field of `SavedGame`, outside the session. `fitsShape` checks the session only, so **rounds saved before this change still load**; one that had already ended has no mark and shows no "+1".
- **"+1"** shows on class, order, family and each realm when `end?.outcome === 'found' && firstFind === roundNo`. A re-render or a reload can't change it, nor can another tab. A repeat isn't new, a loss records nothing, and an animal another tab found first isn't new either. Chapter rounds save through the same `SavedGame`, so they behave the same.
- The card is drawn only after the find is saved: the record effect runs in the commit where `end` appears, and the card waits for the row to land (`reviewing`, `AnimalGame.tsx:444`). After a reload `recordedRound` stops a second save.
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
- **Journal photo size: 250 px, from 120,** for tile and page alike. *Measured on ten*: about 21 KB each against 7, so about 2.4 MB against 0.8 MB on the first opening, then the browser's cache. The board's pins keep 120.
- **Proof in `requests.mjs`:** "the end of board n asks for nothing" and "a reload asks for the same" stay as they are. **Every** fresh load of a board gains the ranges and the land, so `isBoardPart` admits those two and `boardPages` (boards 1 to 3) expects them, as does the first Play. `PORTRAIT_PX` splits in two: 250 for the journal, 120 for the pins. New: the continent game, same seed, named right with an empty journal and named wrong with a full one: the same requests from load to a settled end card, none after the deal, and the same on a reload. The journal's list changes to 250 px without ranges or land.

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
| anything | family | Its plain names say places, water and body parts: "the purple frogs of India", "the land tortoises", "the Asian river and leaf turtles". *Measured*: on 71 of 239 dealt boards a family's name says an asked answer in words, and every round asks at least one of the kinds these names say |
| `covering`, `birth` | class, order | A bird has feathers and lays eggs. *Measured*: order settles covering for 93 of the 98 animals that share one, birth for all 98 |
| `region` | realm, countries | The same fact in other words |

- **Mid-round card:** leaves out chips, class and order of those kinds. It has no family line at all. Signs always show, as today.
- **Journal page of an animal on this board:** leaves out the same rows, and always the map with its credit, the links, the notes, the detail sentences (one can answer another question: "A female lays 9 to 38 eggs") and **every source**. The rows left are bare labels, as on the mid-round card, so the page has no marks and no Sources list, whose entries often link to the animal's own page. One line: "The rest is back when this round ends." The name, photo, Latin name, status and record stay, and the photo's credit, which its licence asks for and the mid-round card shows too: the only link on the page.
- **Any other animal's page:** whole.
- **The overview (part 2)** would otherwise give the same answers by where a tile stands. While `region` is asked, this board's found or met animals leave the regions; while `covering` or `birth` is asked, they leave the family tree. They stand in one row above instead, "On this board", with "Back in their groups when this round ends.", and still open their page.
- **Counts:** `countsByTag` doesn't count a found animal under a kind kept back for it, family included. So no count can be subtracted to find it, and another animal's page can't say it either ("2 of 2" in a family of two would). The total in the header stays whole.
- **Other words on screen, checked for the same leak.** Row labels are the same for every animal. No order name names a region. A few name food: "Carnivores" eat only meat in 6 of 11 cases, and the anteaters' own names say it already. One does answer: "Meat-eating marsupials" holds only the Tasmanian Devil, which meets a diet question in 6 of the 239 rounds. Keeping the order back for `diet` would hide it in 138 rounds instead of 55, so that one stays, as a hint like an animal's own name. Related facts stay as hints too, as in today's guide: "wetlands" beside a fresh-water question (true of 29 of 37 wetland animals), "forests" beside "lives in trees" (15 of 84).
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

`progress.ts` builds the groups (`familyTree(...)`, `worldRegions(...)`: `{ tag, count, shown, unknown }`), so the component only draws. A class keeps **three** order numbers apart: orders with a find (the "3 of 19"), orders shown (a find or a met animal) and orders hidden (neither: the "16 more"). A met animal's order is shown but isn't a find, so one can't be worked out from the other. Animals the round keeps back are taken out first, so an order only they fill counts as hidden. The order names and realm labels come from the tables above.

### Part 3: the mid-round card

#### 9. Content

`guideSections(animal, round.orders, kept)` returns `{ category, orders, chips }[]`: first the categories with a question, in the columns' order; then the others in `CHARGE_CATEGORIES` order. A category with neither question nor chip is left out.

- **Title row:** ‹ name › and ✕, as today, so a name has today's width and lines and the body doesn't jump between animals. **Number row** under it: 1 to 5, and the grid button (item 10) at its right end.
- **Photo row:** photo with credit, peeking neighbours; beside it the Latin name, Class and Order (missing when kept back). The signs leave this row.
- **A section:** `CategoryMark` heading; each question as a row (gem face, `shortQuestionText`, then the yes/no stamp or the two pencil buttons, whose spoken label still has the whole question and "Not scouted"); then the chips: trait labels (never a `neverAsked` one), then signs. All at once.
- Chips are `traitLabel` with a small first letter, like the signs, except region names.
- Kept as today: the pencil hint line, the notices, Rule out / Bring back, "It's this one!" and its second ask, arrows and arrow keys, the first-time nudge. The `flushSync` focus trick goes with the pause button it served.
- The body is a focusable scrolling region, so a keyboard can read to the end.

#### 10. The draggable card

**Where it applies:** below `48rem`, where the grid is above the board. `AnimalGame` reads that once (`beside`, with its own `useMedia`), and the stops, the drag, `inert` and `aria-modal` all hang on it. There the card takes the screen's whole width at both stops, its contents in today's centred 28rem column. A phone up to 448 px wide sees no difference at half; a wider one (a small phone on its side) has no strip of dead grid beside a full card. From `48rem` the grid is beside the board: today's place, size and behaviour, with no handle, no grid button, no vertical drag and nothing inert, because the board stays partly in view and playable there.

**State.** `cardStop: 'full' | 'half'` in `AnimalGame`, set to `full` on each new round, passed down with `onStop`. *Closed* isn't a third value: it's `onClose()`, the state that exists today. So a closed card comes back at the stop it was left at. From `48rem` it's ignored, not changed. Not saved over a reload: "the rest of that round" reads as this sitting, and the card is closed after a reload anyway.

**One open or closed.** `picked` needs `playing` (finding 2), and every place that asks `sheet?.kind === 'suspect'` (the box measuring, `onSelect`, `tickerHeld`) asks `picked` instead, so a round that stops can't leave half the screen thinking the guide is open.

**One number.** `y`, a `MotionValue`: the card's top edge. Full = 0, half = `boardBox.top` (measured today), closed = the window's height.
- Between full and half the card changes height, so the footer stays on screen at both. Below half it slides down whole: `height: calc(100dvh - min(y, half))`, `translateY(max(0, y - half))`.
- Top padding is `max(0px, env(safe-area-inset-top) - y)`, so the notch is cleared only at full.
- `drawerUpMotion` stays on an outer element for opening and closing; `y` is on the inner one. They don't fight over one transform.
- Dragging sets `y` only. React renders when the finger lifts.

**One gesture owner, one decision.** `useCardStops` owns the whole card's finger and replaces both sideways gestures. What a touch does is chosen **once**, 8 px from where it began, by one pure function, `kindOf({ zone, dx, dy, atTop })`; the answer stays in one ref until the finger lifts, and everything else only reads it.

| Starts on | Sideways | Up or down |
|---|---|---|
| handle, title row, number row | changes the animal | moves the card |
| photo row | changes the animal; the row follows, as today | as the body |
| body | nothing | pulling down with `scrollTop <= 0`: moves the card. Otherwise the browser scrolls |
| footer | nothing | nothing |

- **Who asks.** A finger's answer is chosen in one non-passive `touchmove` listener on the card, because only there can the browser be told not to scroll. A mouse has no `touchmove`, so the pan's first move asks. `onPan` can't ask for a finger: *tested*, Chrome sends the first `touchmove` only after about 15 px, scrolls at once unless that very event is cancelled, and `motion` runs `onPan` a frame later still.
- **What the listener does with it:** card → `preventDefault` for the rest of the touch, so the browser never scrolls and never cancels the pointer (*tested*). Not chosen yet, at the top and going down → `preventDefault` as well: there's nothing above to scroll to, and Safari sends moves sooner than Chrome. Anything else → nothing, and the browser scrolls. A scroll that reaches the top stops there; the next pull moves the card.
- **`onPan` follows:** it moves `y` or the photo row by the chosen kind, measured from where it was chosen, so the card doesn't jump by those first pixels. `onPanEnd` lets go.
- `touch-action`: handle, title and number rows `pinch-zoom`; photo row and body `pan-y pinch-zoom`.
- A mouse moves the card by the handle, title and number rows only, so text in the body can still be selected. Sideways on the photo row it changes the animal, as today.
- The click that ends a drag is swallowed, as the photo row does today.
- `pointercancel` (a second finger, a system gesture) puts the card back where the gesture began.

**Letting go** (pure, in the same file): `stopAfter({ from, y, velocity, half, closed })`. A flick (over 500 px/s, the mockup's 0.5 px/ms) moves exactly one stop from where the gesture **began**, in its direction. Anything slower goes to the nearest. `motion` works out velocity from its last recorded moves, not from now, so a finger that stops and then lifts still reports the old speed: no move in the last 100 ms counts as 0. `onStop` or `onClose` is called as the finger lifts, not when the slide ends. `animate(y, target, LARGE)` settles; with `useReducedMotion()` it jumps (`MotionConfig` doesn't cover a direct `animate`). The card still follows the finger.

**Button and keyboard.** The grid button: "Show the grid" at full, "Fill the screen" at half, 36 px, at the right end of the number row. ✕ and Escape close, as today. That's every stop without a drag (2.5.7). The handle is only a picture.

**What the card covers** (`useCardCover`). One value, worked out in `AnimalGame`: `covers = !picked || beside ? null : cardStop === 'full' ? 'page' : 'board'`.

| `covers` | Inert | `aria-modal` | Focus |
|---|---|---|---|
| `page` (full) | `<main>` | true | to the animal's name, unless it's already in the card |
| `board` (half) | the board and the status row above it, both under the card | false | left alone, unless it was in one of those two: then to the name |
| null, open from `48rem` | nothing | false | left alone, as today |
| null, closed | nothing | | if it was in the card, back to where it was when the card opened |

At half the grid, its corner and a chapter's picture panel stay live: tapping a row switches the card and the grid takes pencils, exactly as today. The covered board takes no focus and no keys.

One layout effect does it, always in this order:
1. What is no longer covered stops being inert. It hangs on `picked`, not on the card being mounted, so it happens in the commit that starts the 280 ms exit animation, not after it.
2. What is covered now becomes inert (the DOM property: React 18 has no such prop).
3. Focus moves, as the table says. It must come last: `.focus()` on something inert does nothing (*tested*).

- The two places that open the card (`AnimalGame.tsx:201,486`) go through one `openGuide(id)`. It notes the focused element only when the card was closed, so switching animals from the grid keeps the first one.
- **A round that ends or stops under an open card** closes it by the same three steps. The end card then takes the focus as it opens, as today.
- **The finger that opened the card.** A hold opens it with the finger still down on a row that then turns inert. *Tested*: the row still gets its `pointerup` and `touchend`, so the grid's waiting sort goes on. But Chrome then sends that lift's click to whatever is under the finger, which is now the full card: it could pencil a guess. So the row's button gets `onTouchEnd`: after a hold or a slide (`skipClick`) it cancels the event, which stops the click (*tested*), and clears `skipClick`. A mouse's click still goes to the row, which skips it as today. The board needs nothing: Phaser already cancels touches on its canvas.
- **Spoken lines.** Four of the five live regions in `<main>` move out beside it, or `inert` would silence them: status, teaching, round end, and the board's own line (`:520`), which a cascade still running behind the card speaks through. The fifth, the load error (`:490`), stays: it shows only when no round exists, so no card can cover it.

**The board never moves.** Every touch on the card belongs to the card's own element until it lifts, even over the board. The board isn't paused: its rules have no clock, and a running cascade finishes behind the card as it does today.

**Resize and rotation:** `boardBox` is already measured again; a changed `half` puts `y` straight on the current stop. Crossing `48rem` switches layout, and `covers` with it: a full card that becomes a wide screen's frees the page in the same commit.

`Sheet.tsx` loses the six props only the guide used and goes back to one job.

### 11. E2E

Two new parts in `parts.mjs`, each its own module, so a step can run one: `journal` and `card`. No isolated tests: the pure functions are all visible on screen, and `npm test` only loses or edits the lines named under Findings and item 3.

- **`journal`:** a known journal (finds in all four classes, one two-realm animal, one met animal alone in its order, one name not in the pool) and `tests/clueGame/old-journal.json`: every class, order and realm count, "N of M orders" and "N more orders" compared with the test's own sum over the pool. All 117 pages with a full journal: links, record, no empty row, every note's text once; every note and every trait, "lives in trees" included, with a source mark; first uses numbered in reading order from 1, and unchanged by "Show all". An empty journal and the "?"s: no name, Latin name, photo, id or unfound order's name anywhere in the DOM. Back restores focus and scroll.
- **`journal`, spoilers:** in a round that asks a region, one that asks covering and turtle round 1 (fresh water, with land tortoises on the board), before and after a reload: a board animal's page has no family, no kept row, no source mark or list, no map credit, and no link but the photo's; the overview; and all of it whole again after the end.
- **`journal`, categories:** the pool answered with one hand-written `taxonomy` clue, one `key_fact` clue and one fact of a made-up category added on the way in: the game deals a round, and the page lists them under Family tree, Key facts and Other notes.
- **`game`:** "+1" after a first find, the same after a reload, none after a repeat or a loss, in both games. With the two-tab check (`e2e.mjs:3468`): tab B finds tab A's animal again, tab A reloads and still shows "+1", tab B shows none. A saved ended round with `firstFind` taken out loads its card without "+1".
- **`card`, moves:** real touches through `Input.dispatchTouchEvent` with timed moves (`e2e.mjs:2286`; the mockup's `drag-test.mjs` has the moves): slow drags to each stop, a flick each way from each stop, a fast start that stops before lifting (nearest, not one on), a pull at the top, a pull when scrolled (body scrolls, card still), a sideways swipe on title and photo, a slanted one on each zone (one thing moves, never two), a touch cancelled halfway, the button, Tab, arrows, Escape, remembered stop, new round back to full, reduced motion. After each: the board's pins, moves left and gem positions are unchanged.
- **`card`, cover:** at full nothing under it takes focus. At half, Tab goes round the grid and the card and never reaches the board, Shift and an arrow move no gem, and tapping a row and pencilling in the grid work. Closed from full by ✕: the focus is on the row at once, before the exit animation ends. Named from full: the focus ends on the end card's title. A real finger's hold opens it full, and lifting pencils nothing, presses nothing and lets the grid sort. "You ruled out…" is spoken from outside anything inert. At 600×800 the full card spans the screen. At 1024×768 and after turning a full card from 390×844 to 844×390, the grid is live and nothing is inert.
- **`requests`:** item 6.
- **Existing checks to change:** the guide helpers in `e2e.mjs` assume today's place, so they get a "to half" step (also `scripts/shots/take.mjs:139-145`, whose guide shot has the board behind it); the paging checks (about 1807-1808, 1927-1990, 2056-2163, 2403-2496; read each first, some also check the rows and their marks, which stay checked) are deleted with the paging, which also saves their waits; the swipe checks (1866-1922) keep their cases with the new gesture; `ul[data-sourced-facts]`, `ol[aria-label="Family tree"]`, `end-notes` and `[data-guide-cat]` readers move to the new markup; `panel.mjs:695` (the guide starts at the board's top) holds at half.
- **Time:** 29 min today. The new parts add minutes and the paging waits give some back; measure in the last step of each part.

### 12. Docs

`CONTEXT.md`: Field guide, Sign, Met, Journal, Source; new: World region, Stop. `docs/CLUE_MATCH.md`: lines 9-30 where they describe the guide, end card and journal, the request note (26), the file table (43-47), the E2E list (111-113). `docs/CONTENT_SOURCES.md:44,75,236`, and where it and `checkCitations`' comment (`profiles.ts`) say a trait shows no citation: after a round it now does. How to play: "that animal's journal page" stays true; the guide's line needs no new words. `AGENTS.md`: file names under "Where Things Live" and the part names under Testing. `.claude/skills/playtest/SKILL.md` where it describes the end card.

### Rejected alternatives

- **`drag="y"` with `dragDirectionLock` on the card:** `motion` tests the vertical direction first, so a quick sideways swipe that drifts 11 px down moves the card; and it can't share a finger with the body's scroll.
- **A CSS scroll-snap sheet:** the footer couldn't stay on screen at both stops, and an empty area over the grid would catch its taps.
- **Stops inside `Sheet.tsx`:** the three other sheets (notes, menu, chapter clue) would carry a gesture they never use.
- **One shared inert-and-focus helper with `ClueSheet.tsx`:** it closes off everything in `<body>` from mount to unmount; this one changes with the stop and frees the page before the exit. They'd share one line, and the chapter's reviews are out of scope.
- **Loading the map when the end card opens:** outcome-neutral, but breaks "the end asks for nothing" and the reload check for no gain.
- **A range or a larger photo per animal opened:** tells the server what was found.
- **A hand list of links, or of older Latin names in the code:** goes stale with the next animal; the records already say it, and the E2E holds the four older names.
- **A new table of note categories:** a second copy of `GEM_CATEGORIES`.
- **"+1" worked out from the journal:** another tab can raise `timesSolved` after the round, and the first date doesn't say which round it was.
- **Progress saved in the journal:** a second truth; the counts can be worked out.
- **New short words for traits:** a third table beside the column labels and `TRAIT_LABEL`.
- **Family kept back only for the questions it can answer:** those are asked in every round, so the longer rule does the same.
- **Hiding the whole overview, or every group of a board animal, in any round:** safe, but the journal only opens from the game, so the owner would rarely see a true tree.
- **Saving the stop over a reload:** one more stored thing for a card that's closed after a reload.
- **Splitting all of `AnimalSheets.tsx`:** churn; only the two rewritten cards move.

### Choices and what's left open

What departs from the brief, the mockups or today's game is listed once, under **Decisions** (D1 to D21).

Left for the implementer: open the four older-name pages on Animal Diversity Web once (matched by name only so far); measure the time the new E2E parts add; try the drag on the owner's phone through the handoff item, because Safari's touch can't be tested on this server.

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

One pass by `architect`, 2026-12-30, on `368ea221`. "Item" means the numbered item in the Architecture. All MUST-FIX items are adopted.

**Fable**
- MUST-FIX 1 (note categories; same as Astra 1): adopted, item 3. A note keeps the record's own category, nothing is mapped at load, and the page groups with `GEM_CATEGORIES`. An unknown one is listed under "Other notes" and is an error in the content check. No typed tables: nothing depends on the list being whole any more.
- Missed 1 (`inert`, exit animation, focus): adopted, item 10, "What the card covers": three steps, always in one order. `inert` hangs on the page's own state instead of `useIsPresent()`, which gives the same moment. Sharing `ClueSheet`'s code: declined, see Rejected alternatives.
- Missed 2 (live regions): adopted for four of the five, item 10. The load error stays, because no card can be open when it shows.
- Missed 3 (the journal in part 1): adopted, end of item 1.
- Missed 4 (departures not listed): adopted, all under Decisions.
- Missed 5 ("Meat-eating marsupials"): adopted, item 7 and D4.
- Should 1 (one decision per touch; same as Astra 2): adopted, item 10. The listener decides for a finger, and the pan follows.
- Should 2 (leave `trees:no` out): adopted, item 1. Its sentence stays on the page, or 74 facts would show nowhere.
- Should 3 (last full stop): adopted, item 1.
- Should 4 (`requests.mjs`): adopted, item 6.
- Should 5 (room for the name): adopted, item 9. The grid button moves to the number row.

**Astra**
- MUST-FIX 1: see Fable 1.
- MUST-FIX 2 (sources on a kept-back page): adopted, items 1 and 7. Sources and the map's credit are left out of the data. Only the photo's credit stays.
- MUST-FIX 3 (which round was the first find): adopted, items 4 and 5. `firstFind` is saved beside the round, and older saves still load.
- MUST-FIX 4 (keys on the covered board): adopted, finding 9 and item 10. At half the board and the status row are inert and the grid stays live.
- Should 1 (reuse `GEM_CATEGORIES`): adopted, item 3.
- Should 2: see Fable, should 1.
- Should 3 (focus, exit and round end): adopted, item 10.
- Should 4 (match links by full name or verified aliases): declined. The link must already be a page the animal's own record cites, and the E2E holds the four older names, so a fifth fails until someone checks it. A list in the code would go stale.
- Should 5 (freshness): nothing to do; the lead fetched and `origin/main` has nothing new.

**Gemini**
- MUST-FIX 1 (source of `trees`): adopted, item 1. The mark goes with the fact, whatever row it stands in.
- MUST-FIX 2 (family names): adopted, item 7. Family is kept back in every round. Order names, row labels, counts and the overview were checked too: only counts needed a change, and one order name stays as a known hint (D4).
- MUST-FIX 3 (`inert` by width; 28rem to 48rem): adopted, item 10. One value, `covers`, is null from `48rem`, and below it the card spans the screen.
- Should 1 (trait pages without a citation entry): adopted as a recorded gap, item 1 and D20. Confirmed: 13 rows, 9 animals. The entries and a check for them are content work, out of scope.
- Should 2 (source numbers): adopted, item 1. Reading order; "Sources (n)" counts the whole page.
- Should 3 (orders with only a met animal): adopted, item 8.
- Should 4, forests and "lives in trees": declined. Every tree animal lives in forest, but so do 44 of the 74 that don't live in trees, so it's a hint, as today. The opener's focus: adopted, item 10.
- Should 5 (freshness): as Astra, should 5.

**Found while revising**
- When a hold opens the full card, Chrome sends the lift's click to the card under the finger (item 10, "The finger that opened the card").
- 78 range maps have no credit of their own and lean on the journal's last line, which the end card doesn't have (item 1, "The map's credit").

## Steps

One box is one session. Read the Brief, the Architecture items the step names, the Decisions they mention, and **Commands** under Verification. The step doesn't repeat the design: where the two seem to differ, the Architecture wins.

**Every step**

- Read every file before changing it. Line numbers are those of `d34538b5` and drift.
- A changed screen and its E2E checks go in one commit, old checks that break included. A deleted check needs a successor, or one line in the Log saying why it's gone: (K) lists them.
- Then (Q), the parts named, (A) and (K). Look at the screenshots. Tick the box, add a Log line, commit code and plan together, push.
- **"Faults"**: commit first, then break the code in each way named, one at a time, see the part fail, and restore the file with `git checkout -- <file>`. A check that stays green is fixed before the step ends.
- What a check expects (how many animals, orders, notes) is worked out from the pool the server answers, never written as 117 or 82: CI plays the scrubbed copy.
- **`?seed=` games are never saved** (`useAnimalSession.ts:69-71`). A check that reloads needs a game without it, opened from a saved seed: `deal` in `panel.mjs:100-125`, or the opening of `checkReleases` in `requests.mjs`.
- `game` takes about 16 min. Use the small part named first as the loop and run `game` once, at the end.
- No new database access, no content change. Reading the pool is enough.

**Marks for the tests** (new `data-` attributes, so every session uses the same ones)

| Where | Marks |
|---|---|
| Page | `data-animal-page="<id>"`, `data-page-section="<name>"`, `data-page-row="<key>"`, `data-progress="8/11"` on a count, `data-gained` on "+1", `data-fact` on each part that must end in a source mark, `data-field-note`, `data-note-group="<label>"`, `data-show-notes`, `data-kept-back` |
| Journal | `data-tile="<id>"`, `data-journal-scroller`, `data-journal-view="tree"` or `"regions"`, `data-group="<tag>"`, `data-unknowns` on the row of "?"s only (a "?" itself carries nothing), `data-on-board` |
| Card | `data-guide-card="full"`, `"half"` or `"side"`, `data-guide-handle`, `data-guide-stop` (the grid button), `data-guide-section="<category>"` |
| Kept | `data-source-mark`, `data-sources`, `data-source-entry`, `data-sharp-eyes`, `data-met`, `#end-title`, `#journal-title` with its count line, `data-guide-name`, `data-guide-number`, `data-guide-swipe`, `data-answer-tag`, `data-pencil-guide`, `data-name-it`, `data-name-confirm`, `data-sign` |

(`data-count` and `data-note` are taken: the grid's rings and the chapter's cards use them.)

### Part 1: the animal page

- [x] 1. **What a page says, as data.** Items 1, 2, 3 and 7, the pure code only. Nothing changes on screen.
  - **Tests first,** since only `npm test` can see these. Ways to fail: (a) a clue whose category no group holds isn't an error; (b) the same for a fact; (c) `taxonomy` and `key_fact` clues are reported by mistake; (d) today's content is reported; (e) the two doors give one note different categories. Put (a) to (d) in `tests/clueGame/validatePool.test.ts`, and add `note.category` to what `content.test.ts:270` compares. Run `npm test`, see (a), (b) and (e) red, keep the output as `$S/s1-red.log`, then write the code.
  - `categories.ts`: "Behavior & diet" becomes "Habits" (`validatePool.test.ts:49` follows), and its comment that no screen reads the labels goes. `validatePool.ts`: the new error. `questionMatch.ts`: `FieldNote.category`; `Animal.tags` no longer optional. `questionMatchContent.ts`: both doors carry the category, facts too (`:186-187`).
  - `profiles.ts`: `traitDetail`, the countries helper, the realm labels. New: `spoilers.ts`, `animalPage.ts`.
  - **Check:** (Q). A script `$S/scripts/s1-pages.mjs` runs `animalPage` over `$S/pool.json` (it bundles `src/` as `importSrc` does, `scripts/e2e.mjs:109-123`: `run-typescript.mjs` only takes files under `scripts/`) and must print the measured numbers: 82 Animal Diversity Web links and none for 47; 853 trait clues on their template, 570 with a detail; 74 "not in trees", each with its sentence and no label; 115 country rows, 13 with a dot inside; 13 trait rows without a citation entry, on 9 animals; 18 to 44 notes each, first three plus groups = all; 78 maps without a credit of their own. Then `npm run content -- check` once: 0 errors (it only reads the live rows). No E2E: no screen reads the new code yet.

- [x] 2. **A round asks for everything at the deal.** Item 6, finding 3, D10 to D12.
  - `useRanges.ts` (moved out of `JournalSheet.tsx`), called by `AnimalGame.tsx`, which also asks for the board's five 330 px photos at the deal in both games. `JournalSheet.tsx` takes `ranges` as a prop. `SpeciesPortrait.tsx`: 250 px in the journal, 120 px on the pins. `AnimalSheets.tsx`: `loaded` always on in both cards, the `inChapter` branches for photos gone.
  - `requests.mjs`: `PORTRAIT_PX` splits in two; `isBoardPart`, `boardPages` (boards 1 to 3) and the first Play expect the ranges and the land; the journal's list is 250 px, without either. In the step-by-step chapter run only the **first** Play gains them, because the page then keeps them; every fresh load does.
  - New there: the continent game from one saved seed, named right with an empty journal and named wrong with a full one, asks for the same from load to a settled end card, for nothing after the deal, and for the same on a reload. `inContext({ session })` writes its storage again on **every** load and would undo the ended round, so write the seed once, as `checkReleases` does. Its comment about the continent's end card goes.
  - **Faults:** ranges asked for only after a find; the mystery's photo asked for as the end card opens.
  - **Check:** (Q), then `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_PARTS=chapter,requests npm run e2e:fresh`. Must leave working: both cards show their photos, the journal still draws its maps.

- [x] 3. **The page on the round-end card.** Item 1. Counts and "+1" come in step 6.
  - `SourceMarks.tsx`, `AnimalPage.tsx`, `RoundEndSheet.tsx` (moved out of `AnimalSheets.tsx`, in item 1's order). `LABEL` is exported from `Sheet.tsx` and its two copies go. `FactsWithSources.tsx` stays for the journal until step 4.
  - **The `journal` part starts here:** `scripts/e2e/journal.mjs`, its name in `parts.mjs` after `panel`, its call beside the others in `e2e.mjs` (about 3695), its name in that file's header comment. Move `deal`, `resumeWith` and what they need out of `panel.mjs` into a small shared module both parts use. In this part's tabs the harness answers `https://*.wikimedia.org/*` itself, with one pixel and `access-control-allow-origin: *` (`Fetch.fulfillRequest`), so no run loads 117 photos from Wikimedia.
  - **Its checks,** on a card after a find and after a loss: the sections in order; no empty row, and no record for an animal never found; map and credit line; every `data-fact` and note ends in a mark; first uses read 1, 2, 3 … in reading order, and "Show all N notes" changes none of them nor "Sources (n)"; three notes first, then every note once; "Reading the grid above" after the page and before the button; focus on `#end-title`; axe in both themes; no sideways scroll at 320 px.
  - **Old checks that break:** `e2e.mjs` 497-575 (the source readers serve card and journal: let them read both markups until step 4), 2897-2908 (family tree line, now the classification rows), 2950-2963 (`#end-notes`: open the drop-down first), 3288-3363 and 3366-3419 (Sharp eye, sources). `chapter.mjs` 398-402: its search for "trails", "points" and such skips only `#end-notes`; it must skip the page's record-made text (`data-fact`, `data-field-note`), or a fact about hiking trails fails it.
  - **Check:** (Q); loop with `E2E_PARTS=journal`; then `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_PARTS=panel,journal,requests npm run e2e:fresh` (`requests` because a new font on the card would be a request at the round's end), then the same with `E2E_PARTS=game,chapter`.

- [x] 4. **The page in the journal, for every animal.** The end of item 1, and item 2.
  - `JournalSheet.tsx`: rows shrink to a button with photo, name and record (`data-tile`); a page with Back in the header; focus on the name, and Back restores focus and scroll. One constant for the general map credit. Then delete what nothing reads: `keyFacts` (`pool.ts:132`), `taxonomyLine` (`speciesInfo.ts:89`) with N4 in `birdNames.test.ts` (lines 8, 16, 74-81), `FactsWithSources.tsx`.
  - **`journal` part,** with every animal found: every page has its links, record and rows, no empty row, each note once, each note and trait ("lives in trees" included) with a mark, numbers in order. The test reads links from the pool by itself: Red List for all; for Animal Diversity Web the page's species must be the animal's current name, with *Geochelone sulcata*, *Manis gigantea*, *Manis temminckii* and *Zaglossus bruijni* written out as the only exceptions. A met animal's page says "Met in a chapter" and has no record.
  - **Old checks that break:** `e2e.mjs` 3012-3022, 3422-3466 and 3560-3680 where they read the journal's rows; the source readers lose the old markup; `chapter.mjs` 247-254 (`journalOn`) and 669-674; `requests.mjs` 194-259 (the selector of the portraits and what it scrolls).
  - Open those four Animal Diversity Web pages once, by hand, and write under Decisions what each says. If the site refuses, write that instead: the link is a page our record already cites.
  - **Check:** (Q); `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_PARTS=chapter,journal,requests npm run e2e:fresh`, then `E2E_PARTS=game`.

- [x] 5. **The journal gives no answers during a round.** Item 7 for pages, finding 1, D2.
  - `AnimalGame.tsx` passes `keptBack(round)` to the journal, the journal to `animalPage`. The page draws the one line (`data-kept-back`).
  - **`journal` part,** three rounds: one that asks a region, one that asks covering, turtle round 1. Work out in Node which seed deals the first two, with the app's own functions, since covering or birth comes in only about a quarter of rounds. In each, before and after a reload, and once the moves have run out (that sheet covers the menu, so open the journal while the last move still plays): a board animal's page has no family, no kept row, no detail sentence, no mark, no Sources list, no map, no credit but the photo's, no other link. Another animal's page is whole. After the end, all of it is back.
  - **`journal` part, note categories:** item 11's hand-made clues and fact, added to the pool on the way in (as `chapter.mjs:1262-1269` does it).
  - **Faults:** out of moves counts as over; the sources stay in the data; countries stay when a region is asked; an unknown category throws.
  - **Check:** (Q); `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_PARTS=journal npm run e2e:fresh`.

- [x] 6. **Counts and "+1".** Items 4 and 5, D19.
  - `progress.ts` with `countsByTag`; `isNew` in `useJournal.ts`; `firstFind` in `useAnimalSession.ts` and `savedGame.ts`, beside `rowOrder`; the counts on both screens, "+1" on the end card. `savedGame.test.ts` must pass untouched: `fitsShape` doesn't change.
  - **`journal` part:** item 11's known journal and `tests/clueGame/old-journal.json`: each count on the pages equals the test's own sum over the pool. During a round, no page counts a board animal under a kind kept back for it, and the header's total stays whole.
  - **`game` and `chapter` parts:** "+1" on every row a first find counts in, two realms included, read out as "1 new"; the same after a reload; none after a repeat or a loss; none on a saved ended round with `firstFind` taken out. Two tabs: B finds A's animal again, A reloads and keeps its "+1", B has none. The block at `e2e.mjs:3468` uses `?seed=` addresses, which don't survive a reload, so these tabs need games from a saved seed.
  - **Faults:** "+1" taken from `timesSolved === 1`; `isNew` asked after `record`; a met animal counted.
  - **Check:** (Q); loop with `E2E_PARTS=journal`; then `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_PARTS=game,chapter,journal npm run e2e:fresh`. Part 1 is done: write in the Log how long `journal` takes.

### Part 2: the journal's overview

- [x] 7. **Family tree and world regions.** Item 8, D5. The row "On this board" comes in step 8; until then a tile's place can still hint at an answer, and nothing is released before that.
  - `progress.ts`: `familyTree`, `worldRegions`. `JournalOverview.tsx`. `JournalSheet.tsx`: the view, both buttons, Back to the same tile and scroll, words and credits below as today.
  - **`journal` part:** with the known journal and the old one: every class, order and realm count, "N of M orders", "N more orders", the "?"s (total minus shown) and the two-regions line, each against the test's own sum. A met animal alone in its order: the order is shown, not counted, not hidden. A saved name not in the pool counts nowhere. With an empty journal and beside every "?": no name, Latin name, photo, id or unfound order's name anywhere in the DOM. Back restores focus and scroll in both views, and open groups stay open. Escape closes from both. By keyboard alone: open a class, open a page, go back.
  - **Old checks that break:** the same readers as in step 4, now inside groups that start closed (`e2e.mjs`, `chapter.mjs` `journalOn`, `requests.mjs`). The photos must still be asked for all at once, in pool order.
  - **Faults:** an order with only a met animal counts as a find; the order's name is on a "?" group.
  - **Check:** (Q); loop with `E2E_PARTS=journal`; then `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_PARTS=chapter,journal,requests npm run e2e:fresh`, then `E2E_PARTS=game`.

- [x] 8. **The overview during a round, and its look.** Item 7 for the overview, D3.
  - The row "On this board" (`data-on-board`); kept animals leave the groups and the counts first, so an order only they fill counts as hidden.
  - **`journal` part:** in step 5's three rounds, before and after a reload: found and met board animals stand in that row and in no group a question asks about; they open their page; no count lets one be worked out; after the end they're back. With no such animal, no row.
  - **Look:** both views at 390×844, 375×667, 375×548, 320×568 and 1280×800, light and dark, beside mockup 1. Long names wrap and nothing scrolls sideways; axe passes in both themes with groups open; targets are 24 px or more; the text holds at 200% zoom.
  - **Faults:** the row is skipped for `birth`; counts ignore `kept`.
  - **Check:** (Q); `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_PARTS=journal npm run e2e:fresh`. Part 2 is done: the part's time in the Log.

### Part 3: the mid-round card

- [x] 9. **What the card says.** Item 9, finding 2, D1, D6, D8. It keeps today's place and today's gestures.
  - `guideSections.ts`; `GuideCard.tsx` (was `SuspectSheet`), still in `Sheet`. `picked` needs `playing`, and the box measuring, `onSelect` and `tickerHeld` ask `picked`. Delete the sign paging (all but `SignChip` and its class) and `Animal.guide` with its two test lines (`content.test.ts:297`, `animalBoard.test.ts:195`).
  - **The `card` part starts here:** `scripts/e2e/card.mjs`, wired like `journal`, after it. For all five animals of a region round, a covering round and turtle round 1: every sign shows at once; each question stands in its category's section, those sections first; class and order show, or are missing when kept back; no chip answers one of the four questions; no "not in trees"; the pencil, "Not scouted", the notices and the second ask work; Tab reaches the scrolling body. A card open when the round ends, and one open beside the board at 1280×800 when the moves run out, both close.
  - **Old checks,** in `e2e.mjs`: read each before touching it. Paging goes: helpers at 57-103, 1919-2128, 2403-2496, 2989-2995. The checks among them on rows, marks, category icons and leaked question words stay, on the new markup, and so do the board tile's long press (2129-2163) and the moved row (2221-2272). The readers of `[data-guide-cat]` and `[data-guide-signs]` (1798-1865) move.
  - **Faults:** a card that stays while out of moves; a chip of an asked kind.
  - **Check:** (Q); loop with `E2E_PARTS=card`; then `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_PARTS=chapter,panel,card,requests npm run e2e:fresh`, then `E2E_PARTS=game`. (K) matters most here: every lost line gets a word in the Log.

- [x] 10. **The card's own shell, and its stops by button.** Item 10: "Where it applies", "State", "One number", "Button and keyboard", "Resize and rotation", and the row's `onTouchEnd`. D13, D16 to D18. No drag yet: the two sideways gestures stay as they are until step 12.
  - First measure today's card at 1280×800, 1024×768 and 844×390 (it must be the same there afterwards).
  - `useCardStops.ts` (the stop, `y`, heights, notch), `GuideCard.tsx` in its own shell, `beside` and `cardStop` in `AnimalGame.tsx`, `onTouchEnd` in `EvidenceGrid.tsx`. `onTouchEnd` must come in this step: full is now the first stop, so without it the lift of a hold lands on the card. `Sheet.tsx` loses its seven guide-only props (step 9 added `bodyProps`, the focusable body).
  - `GuideCard.tsx` already sends the focus to its text when the next animal lacks the focused button (`onKeyDown`): keep that.
  - **`card` part:** a hold opens it over the whole screen, 600×800 included; the grid button puts it at the board's top, and back; the footer is in view at both; names, 1 to 5, arrows and Escape work at both; closed and opened again it's at the stop it was left at; a new round starts full; at half a tap on another row switches it and the grid takes a pencil. At the three wide sizes: the measured box, no handle, no grid button. A **real** finger's hold (`Input.dispatchTouchEvent`, as at `e2e.mjs:2274-2292`) opens it, and lifting pencils nothing, presses nothing and lets the grid sort. Turned from 390×844 to 844×390 and back, it stands right.
  - **Old checks that break:** those that need the grid or board behind the card get one shared "to half" step: `e2e.mjs` 1109-1144, 1798-1918, 2221-2292, 2517-2538, 3236-3262 and the insets block 3560-3680 (the notch is cleared at full, not at half); `panel.mjs` 683-703; `scripts/shots/take.mjs` 139-145.
  - **Fault:** without `onTouchEnd`.
  - **Check:** (Q); loop with `E2E_PARTS=card`; then `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_PARTS=chapter,panel,card npm run e2e:fresh`, then `E2E_PARTS=game`.

- [x] 11. **What the card covers.** Item 10: "What the card covers", finding 9, D15.
  - `useCardCover.ts`; `openGuide(id)` for both places that open the card; four live regions move out of `<main>`, the load error stays.
  - **`card` part:** item 11's "`card`, cover" list, whole. It includes: Tab at full and at half; keys on the covered board move no gem; closed by ✕ the focus is back on the row at once, during the exit animation; named from full it ends on `#end-title`; "You ruled out…" is spoken from outside anything inert; at 1024×768, and after a full card is turned to 844×390, nothing is inert. Axe in both themes at full, half and beside.
  - **Old checks that may break:** the readers of the live regions (`panel.mjs` 1007-1040, `e2e.mjs` where it reads `main [aria-live]`).
  - **Faults:** `inert` freed when the card unmounts instead of when it closes; the opener noted on every switch; `covers` ignores `beside`.
  - **Check:** (Q); loop with `E2E_PARTS=card`; then `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_PARTS=chapter,panel,card npm run e2e:fresh`, then `E2E_PARTS=game`.

- [x] 12. **The drag.** Item 10: "One gesture owner", "Letting go", "The board never moves". D14.
  - `kindOf`, `stopAfter`, the `touchmove` listener and the pan in `useCardStops.ts`. The header's pointer handlers and the photo row's `drag="x"` go.
  - **`card` part:** item 11's "`card`, moves" list, whole, with real timed touches (moves: `/srv/critter-ai/agent-state/reviews/2026-12-30-field-journal/drag-test.mjs`). After **each** move: the pins, the moves left and the gems are as before, and the page hasn't scrolled. Also a mouse: the handle moves the card, text in the body can be selected. The checks count what moved, so "one thing, never two" is measured, not assumed.
  - **Old checks:** the swipe checks (`e2e.mjs` 1866-1918) keep every case. They send made-up pointer events, which the new listener never sees for a finger, so turn them into real touches.
  - **Faults:** no `preventDefault` on the pull at the top; the 100 ms rule taken out; a flick measured from where the finger is, not where it began; `pointercancel` ignored.
  - **Check:** (Q); loop with `E2E_PARTS=card`, twice in a row at the end, since timed touches can be flaky; then `CHROME_PATH=~/.local/bin/chrome-nosandbox E2E_PARTS=panel,card npm run e2e:fresh`, then `E2E_PARTS=game`.
  - **CI's time.** Add up the latest time of each part. CI runs in about 0.7 of the time here, and its `e2e` job stops at 30 min. If the sum is over 37 min, set `timeout-minutes` to 45 in `.github/workflows/ci.yml` and record it under Decisions.

### Close

- [x] 13. **Docs.** Item 12, whole.
  - `CONTEXT.md`, `docs/CLUE_MATCH.md`, `docs/CONTENT_SOURCES.md`, `AGENTS.md`, `.claude/skills/playtest/SKILL.md`, the comment at `checkCitations` in `profiles.ts`. Check the how-to's words against the new screens; change them only if one is now untrue.
  - `docs/CLUE_MATCH.md`, "Plain words": tap-to-read definitions are no longer in the field guide (D38), but in the witness notes, the round-end card and the journal.
  - Then `rg` in `docs`, `src`, `scripts`, `AGENTS.md`, `CONTEXT.md` and `.claude/skills` for `SuspectSheet`, `FactsWithSources`, `keyFacts`, `taxonomyLine`, `sourced-facts`, `data-guide-cat`, `data-guide-signs`, "Behavior & diet" and "a long list pages": nothing left but history (`plans/`, `docs/playtests/`, `docs/research/`).
  - **Check:** (Q). Every path and mark named in the docs exists.

- [x] 14. **Screenshots, and a look at every screen.** Definition of done, second bullet.
  - `$S/scripts/screens.mjs` takes the set under **Screenshots** below into `$S/screens/`, on the dev server, with real photos. Look at each one beside the mockups and `GUI.md`: clipped or wrapped text, a button out of view on the short phone, contrast, spacing, too many words. Fix what's wrong, then run the part that covers it.
  - `$S/live-check.mjs <base>`, for a production build and for the live site, so without `window.__cc`. Model: `/srv/critter-ai/agent-state/missions/cc-picture-grid/live-check.mjs`. What it checks: **Release smoke** below. Run it with (B).
  - `npm run site:shots -- play` once, to see that the changed script still works. Delete its output (`e2e-artifacts/shots-raw`) and `.next`. Don't convert or commit the website's pictures.
  - **Check:** (Q); (B); the part of anything fixed.

- [x] 15. **Playtest: one turtle round and one continent round.** Definition of done, third bullet. The `playtest` skill, seed 7, touch, at 390×844, with a look at 375×548.
  - Play as a player would: open the card by a hold, read, drag to the grid, pencil there, drag back, swipe to the next animal, name one. After the round read the page and open all notes. Open the journal during the next round and after it, both views. If no browser tool is there, use a script (model: `/srv/critter-ai/agent-state/missions/cc-picture-grid/scripts/s10-play.mjs`).
  - Report: `docs/playtests/<date>-animal-page.md` (model: `2026-12-28-picture-panel.md`): what was played, findings by weight, what was fixed. Pictures stay in `$S/playtest/`.
  - Fix faults, with a check for each that an E2E can see. Matters of taste go to the Summary.
  - **Check:** (Q); the parts of what was fixed; the docs if a fix changed what they say.

### Fixes from the code review (Astra)

- [x] 16. **The card on a phone on its side.** Must-fix 1. D52.
  - Measured (`$S/scripts/review-check.mjs <base>`): at 667×375 in turtle round 1 the lower stop starts at 285, so its words get 12 px and its buttons stand at 405-449, off the screen. The same at 740×360 and 568×320, and in the continent game. The full stop is right there (words 96-303, buttons 315-359).
  - Where the board's top leaves the card too little room (under about 240 px: head 96, foot 72, a few lines), there is no lower stop: the card is full or closed, without the grid button, and a flick or a drag down closes it. 375×548 leaves 263 and stays as it is. The stop the player chose is kept for when the phone is upright again. The grid covered in part, with the card higher up, was the other way: its hidden rows would still take the focus.
  - One place decides it, for `useCardStops` (`stopAfter`, `target`), the button and `covers` in `AnimalGame.tsx`. Beside the grid (768 px and wider) nothing changes.
  - The round-end card uses the same top (`boardBox.top`). Measure it at 667×375 too; if its button is off the screen, fix it with the same rule.
  - **`card` part, written first and seen to fail:** at 667×375, turtle round and continent round: opens full, the buttons and ✕ on the screen, no grid button, a flick down closes it, and what it covers is inert. Left at the lower stop upright, turned on its side and back: it's at the lower stop again.
  - `docs/CLUE_MATCH.md`: one line, where the stops are described.
  - **Check:** (Q); then (E) with `E2E_PARTS=card`, and `panel` if the round-end card changed.

- [x] 17. **The arrow keys keep working when a pencil goes dead.** Must-fix 2.
  - Measured with the same script: with the focus on a pencil button, → to a ruled-out animal turns that same button off. The focus falls to the page, the next → does nothing, and after Escape the focus isn't back on the row.
  - `GuideCard.tsx`, `onKeyDown`: the focus goes to the words also when the focused button is now disabled, not only when it is gone.
  - **`card` part, written first and seen to fail:** that very walk, at full and beside the grid: the focus is on the words, → goes on, Escape gives the focus back to the row.
  - **Check:** (Q); then (E) with `E2E_PARTS=card`.

**After step 15 there is no box for the Verification.** An open box would hold back Astra's code review, which starts once every box is ticked. So: 15 ticked → code review → its fixes as new boxes here → the final Verification → release.

## Verification

E2E first. One heavy job at a time (2 CPUs). From the repo root:

```
S=/srv/critter-ai/agent-state/missions/cc-animal-page; export CHROME_PATH=$HOME/.local/bin/chrome-nosandbox
```

### Commands

- **(Q)** `npm run typecheck && npm run lint && npm test`: exit 0, 0 failed. The baseline had 324; step 1 adds a few, step 4 takes one away.
- **(E)** Bash timeout 2 700 000 ms for some parts, 3 900 000 for all of them.
  ```
  E2E_PARTS=journal npm run e2e:fresh > /tmp/ccap-e2e.log 2>&1; echo "exit $?"; tail -25 /tmp/ccap-e2e.log
  ```
  Good: exit 0 and "n/n checks passed". Without that line the server failed: `tail .next-e2e/server.log`. How it's set: `E2E_PARTS` is a comma list (`parts.mjs`; none = all; always in the file's order); `E2E_SEED` is 7 unless given, so the same command repeats the run; the folder is always `e2e-artifacts/<time>-seed<seed>/` and can't be chosen, hence (A). `E2E_ROUNDS=1` saves only 3 min and turns off "a case not reached is a failure": don't use it. After a change in `globals.css`: `rm -rf .next-e2e` first, its cache has served old CSS.
- **(A) Keep the run,** as `step-e2e`; the final one as `final-e2e`. Never more than these two folders.
  ```
  name=step-e2e; run=$(ls -1d e2e-artifacts/*-seed*/ | tail -1)
  rm -rf "${S:?}/${name:?}" && mkdir -p "$S/$name" && cp -r "$run". "$S/$name/" && cp /tmp/ccap-e2e.log "$S/$name/run.log"
  find "$S/baseline-e2e" -name '*.png' -delete; ls -1d e2e-artifacts/*/ | xargs -r rm -rf
  ```
  It keeps the baseline's `report.json` and log, not its pictures. `df -h /` before each run (7.1 GB free on 2026-12-30). Under 1.5 GB: delete `.next-e2e`, `.next`, `.test-dist` and `e2e-artifacts/*`.
- **(K) Which kinds of checks are gone.** After each (A). Lines of a part that didn't run don't count.
  ```
  kinds() { jq -r '.checks[].name, .notReached[]' "$1" | sed -E 's/[0-9]+/N/g' | sort -u; }
  kinds "$S/baseline-e2e/full/report.json" > "$S/baseline-kinds.txt"
  comm -23 "$S/baseline-kinds.txt" <(kinds "$S/step-e2e/report.json")
  ```
- **(B) Production build,** port 3100.
  ```
  ss -ltn | grep -q ':3100 ' && echo 'port 3100 busy'
  npm run build > "$S/final-build.log" 2>&1; echo "build exit $?"
  (setsid npx next start -p 3100 > /tmp/ccap-serve.log 2>&1 &)
  timeout 60 bash -c 'until curl -sfo /dev/null http://localhost:3100/api/places/; do sleep 1; done'
  node "$S/live-check.mjs" http://localhost:3100; echo "exit $?"
  fuser -sk 3100/tcp
  ```
  Build exit 0, every line `OK`.
- **(W) The website,** as CI runs it. Port 3101.
  ```
  npm run site:build && (setsid npm run site:serve > /tmp/ccap-site.log 2>&1 &)
  timeout 30 bash -c 'until curl -fs -o /dev/null http://127.0.0.1:3101/; do sleep 1; done'
  npm run e2e:site; echo "exit $?"; fuser -sk 3101/tcp
  ```

### The final run

After Astra's code review is recorded and its fix steps are ticked, on the commit that will be merged, in this order:

1. (Q).
2. (E) with **no** `E2E_PARTS`: exit 0, all six parts, "n/n checks passed", and `notReached` empty in `report.json`. Then (A) with `name=final-e2e`.
3. (K) with `final-e2e`: every line has its word in the Log.
4. (B), then (W).
5. If `src/` changed since step 14, take `$S/screens/` again and look at what changed.
6. Delete `$S/step-e2e` and `.next`. Write the Summary, set `status: done`, commit, push. The release is the next unit.

The baseline had no failure, so no flake is known. If the only failure is a wait in `requests`, or one timed touch in `card`, run that part alone once: if it passes, keep that run in `$S/final-e2e/rerun/` and write both results in the Summary. The same failure twice is real. A gap in the harness, or a fault `main` has too, doesn't block the release: record it under Decisions and in the Summary.

**Artifact:** `$S/final-e2e/` (`report.json`, screenshots, `run.log`). To repeat: `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh`.

### Screenshots

`$S/screens/<screen>-<size>-<light|dark>.png`; sizes `390x844`, `375x667`, `375x548`, `1280x800`.

| Screen | Shows |
|---|---|
| `card-full`, `card-half` | The card at its two stops (phones) |
| `card-closed` | Back on the gems (phones) |
| `card-side` | The card beside the grid (1280×800 only) |
| `end-won`, `end-lost` | The round-end card, its top. `-page`: the same card scrolled to classification and map |
| `journal-tree`, `journal-regions` | Both overviews, one group open |
| `page-notes` | An animal's page with all its notes open |

### What proves what

| Definition of done, or rule | Shown by |
|---|---|
| `e2e:fresh` in full with its artifact; typecheck, lint | Final run, 1 and 2 |
| Counts against a known journal and an old saved one | `journal` (steps 6, 7) |
| "+1" on a first find, not on a repeat or a loss | `game`, `chapter` (step 6), after a reload and with two tabs too |
| Every note reachable | `journal`: every page, each note once (steps 3, 4) |
| The links | `journal`: every page against the pool (step 4); the four older names opened by hand (Decisions) |
| The journal's spoiler rule in a round | `journal`: three rounds, before and after a reload, out of moves, after the end (steps 5, 8) |
| Slow drag, a flick each way, pull at the top and when scrolled, sideways swipe | `card`, real touches (step 12) |
| The button; the keyboard; a screen reader's page | `card` (steps 10, 11): grid button, Tab, arrows, Escape, focus, `inert`, live regions |
| The board never moves from a touch on the card | `card`: pins, moves left and gems after each move (step 12) |
| Remembers its stop; wide screens as today | `card` (step 10) |
| What was found never shows in a request | `requests` (step 2) |
| WCAG 2.2 AA, both themes, reduced motion | axe on end card, page, both overviews and the card at every stop; reduced motion in `card`; "1 new" in words |
| Old journals and saved rounds still load | `journal` (old journal), `game` (a save without `firstFind`) |
| Screenshots | `$S/screens/`, looked at one by one (step 14) |
| Playtest of a turtle and a continent round | `docs/playtests/<date>-animal-page.md` (step 15) |
| Docs | Step 13's `rg` finds no old name |
| Released; the owner's phone | The release unit, below |

### Release smoke

For the release unit, after its CI, merge and `deploy critter-connect` (`~/.claude/CLAUDE.md`, step 8). Log: `$S/release-smoke.log`.

1. `curl -s https://play.critterconnect.org/version.txt` is the merge commit (before: `2b57dae9`). The deploy's own `deploy/check.sh` shows no BAD.
2. 200 for `https://play.critterconnect.org/`, `/explore/?chapter=turtles`, `/explore/?place=continent:africa`, `/review/?chapter=turtles`, and `https://critterconnect.org/`.
3. `node scripts/check-live-board.mjs 'https://play.critterconnect.org/explore/?place=continent:africa'`: the board is drawn.
4. `node "$S/live-check.mjs" https://play.critterconnect.org`, every line `OK`:
   - a real finger's hold on a row opens the card over the whole screen; the grid button puts it at half; a drag up fills the screen again; ✕ closes it;
   - naming an animal ends the round: the card has classification, map, three notes and "Show all", and the Red List link;
   - the journal, with a find put in this browser's own storage: both views with their counts, and a page with links and notes;
   - no console error and no failed request.
5. No content build and no database change: this mission has neither.
6. Then add the handoff item to `/srv/critter-ai/handoff/critter-connect.md`: try the drag on your phone. Ask for a slow drag, a flick each way, a pull on the text at its top, a sideways swipe, on the phone and browser they use; what to look for in each; blocks nothing.

### The Summary holds

What changed for the player, part by part; the final results and where the artifact is; the screenshots by name; the review verdicts; the playtest's findings; D1 to D21 and later calls worth the owner's eye; Astra's SHOULD-CONSIDER items; and the points below.

### Risks and open points

- **Safari's touch can't be tested here.** Chrome's can. The handoff item covers it.
- **The website's pictures** of the guide, the end card and the journal (`src/site/shots/field-guide.webp`, `round-end.webp`, `journal.webp`) show the old screens after this. The brief doesn't ask for new ones: a line in the Summary, for the owner to decide.
- **Checks go away with the paging.** (K) keeps the list honest.
- **CI's 30 minutes** may not hold two more parts: step 12.
- **A step that turns out too big** is split into new boxes, the first one done, never left half done.

## Code review (Astra)

Run on 2026-12-30 on `a5a0962c` against `origin/main` at `2b57dae9`.

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. `src/components/animalBoard/useCardStops.ts:80` — At 667×375 in a turtle round, the lower stop leaves about 90px for a 96px header and 72px footer. The body collapses and action buttons fall offscreen. Add a short-landscape layout and E2E coverage.
2. `src/components/animalBoard/GuideCard.tsx:101` — Switching from a focused pencil to a ruled-out animal disables the same button without disconnecting it. Focus drops, arrow navigation stops, and Escape fails to restore the opener. Recover focus when the button becomes disabled too.

SHOULD-CONSIDER:
1. `src/components/clueGame/JournalSheet.tsx:68–76` — Keep keyboard focus inside the modal journal. Shift+Tab can reach obscured game controls.
2. `src/components/animalBoard/GuideCard.tsx:275` — Give selected pencils a visible non-color indicator, as the brief requires.
3. Review used `agent/cc-animal-page` at `a5a0962c` against local `origin/main` at `2b57dae9`. Fetch failed in the read-only environment. Existing test artifacts were inspected, but tests were not rerun.

**Checked by the mission session:** both must-fix items are real, measured in the browser. The live site has both faults today, so this mission didn't bring them in; they are small and on the card it rebuilt, so they are fixed as steps 16 and 17. The two should-consider items are in the Summary, for the owner.

## Release

- PR: https://github.com/kc0588615/phaser-june/pull/118. `main` had not moved since the branch was cut (`2b57dae9`), so there was no rebase and the final Verification stands.
- CI on `b60e7982`: `check` passed (3m42s), `e2e` passed (24m16s): https://github.com/kc0588615/phaser-june/actions/runs/52783239576.
- Merge commit: `00c03894aa1550a86f9850271070042cd69a67d5`, 2026-12-30.
- Deploy: no BAD line; last line `deploy critter-connect: live at https://critterconnect.org`. Log: `/srv/critter-ai/agent-state/missions/cc-animal-page/release-deploy.log`.
- Smoke: `version.txt` is the merge commit; the five pages answer 200; the Africa board is drawn; `live-check.mjs` 10/10 on the live game. Log: `/srv/critter-ai/agent-state/missions/cc-animal-page/release-smoke.log`. To repeat: `scripts/release-smoke.sh <merge commit>` in that folder, run from the repo root.
- No content build and no database change is needed.
- The phone check is handoff item H53.

Result: done

## Decisions

Where this design departs from the brief, the mockups or today's game (Architecture, 2026-12-30).

**Hiding answers**
- D1. The animal card closes when the round stops, also when the moves run out. Today it stays open and shows the answers while you can still name the animal.
- D2. On the journal page of an animal on the board, more is hidden than the brief lists: its family in every round (names like "the purple frogs of India" give answers away), its countries when a question asks a region, the extra sentence on each fact, and the list of sources. It's all back when the round ends.
- D3. In the journal's overview, animals on the board leave the groups a question asks about. They stand in one row, "On this board". The counts are lower until the round ends, so the answer can't be worked out by subtracting.
- D4. One known hint stays. The Tasmanian Devil's order is "Meat-eating marsupials", also when the question is "Only meat?". Hiding the order for every food question would hide it in more than half of all rounds. "Wetlands" can still show beside a fresh-water question, as today.
- D5. Orders without a find have no name in the family tree, only "16 more orders to discover". Half of the orders hold one animal, so the name would be the answer.

**Words**
- D6. The card's short labels are the game's own words ("mostly bugs", "has a shell"), not the mockup's ("eats insects", "shell").
- D7. The page's rows show that label and the record's own sentence. They are a bit longer than the mockup's, because no facts may be written by hand.
- D8. "Not in trees" isn't shown as a label. The page shows the record's sentence instead, such as "It digs burrows and lives under the ground."
- D9. Three labels are new and nobody sees them yet: "Pacific islands" and "Antarctica", for two realms without animals, and "Other notes", for a kind of note we don't have.

**Loading**
- D10. Journal photos are 250 pixels wide instead of 120, so the page's photo isn't blurred. The first opening loads about 2.4 MB instead of 0.8 MB.
- D11. A round loads the range maps, the land and its five photos at the start: up to about 250 KB on the first round, seen or not. That way a request never tells whether you won.
- D12. If the range maps fail to load, opening the journal doesn't try again. Reloading the page does.

**The card**
- D13. Escape closes the card, as today. In the mockup it goes down one stop.
- D14. A flick down from full screen always stops at the grid, however long it is. A second flick, a slow drag to the bottom or ✕ closes it.
- D15. With the grid showing, the gems behind the card take no keys. Today they do, unseen.
- D16. On a phone wider than 448 pixels (a small one on its side) the card fills the width. Today it stays 448 wide.
- D17. The grid button stands beside the numbers 1 to 5, not beside ✕ as in the mockup, so long names keep their room.
- D18. The evidence grid changes in one small way: lifting your finger after a hold no longer taps what has opened under it.

**The page**
- D19. A round that had already ended before this update shows no "+1" after a reload. Every round after it does, if it was a first find.
- D20. 13 facts on 9 animals (4, 8, 18, 19, 22, 24, 32, 58, 77) show their source as a name and a link, not a full citation, because our citation list lacks those pages. Adding them is content work for later.
- D21. The Animal Diversity Web links are 82, not 81. Four of those pages use an older Latin name.

**While building**
- D22. On the journal page of an animal on the board, "not in trees" is left out in every round. It has no label, only the record's sentence, and sentences are kept back there (D2).
- D23. A round also asks for two font files at the start (33 KB). One draws the end card's result. The other holds letters such as the "š" in Pašukonis, an author some animals' sources cite. Before, opening those sources could tell our server which animal it was.
- D24. Five photos (animals 13, 31, 78, 88, 117) are stored as whole files, so the journal and the card share one address for them. The journal doesn't ask again for one the board already has. That depends on the board, not on what was found.
- D25. On the round-end card the animal's name stands beside its photo, as in the mockup, in 24 px letters. Before, it stood under the photo in 36 px letters, and the short phone had to scroll to it. On a 320 px phone it still drops under the photo.
- D26. After a loss, the round-end card also shows what the journal knows: your earlier finds of that animal, or "Met in a chapter". An animal you never found or met has no record there.
- D27. The four Animal Diversity Web pages with an older Latin name were opened on 2026-12-30, and each is about our animal. *Geochelone sulcata* is headed "African Spurred Tortoise" (south edge of the Sahara). *Manis gigantea* is "giant pangolin" (West and Central Africa). *Manis temminckii* is "ground pangolin", and its text calls it Temminck's pangolin (Chad and Sudan to South Africa). *Zaglossus bruijni* is "western long-beaked echidna" (New Guinea), and its text already spells it *bruijnii*.
- D28. A journal row shows the photo, the name and the record. The Latin name, the Red List status and the photo's credit moved to the animal's page, one tap away.
- D29. When a round keeps back everything under "Where it lives", that heading goes too. It happens when a round asks for the region, the waters and the habitat. Otherwise the heading would stand over nothing.
- D30. The checks of "+1" in the continent game, two tabs included, are in the `journal` part, not in `game`: the saved-seed games they need are there, and that part runs alone in about 3 minutes. The chapter's are in `chapter`, as planned.
- D31. In the journal's overview a tile shows the photo and the name, plus "Met in a chapter" or "Sharp eye". Times found and best moves are on the animal's page, one tap away. The brief keeps Sharp eye in the journal, so it stays in view.
- D32. The mockup's small pictures beside the four classes are left out: the design doesn't name them, and the game's own picture for reptiles is a lizard, while all our reptiles are turtles.
- D33. Switching between the two views closes the groups you had opened. Going back from an animal's page keeps them open.
- D34. "N more animals to discover" is gone from the end of the list. Each group says it with its count and its "?"s, and the header has the total.
- D35. While an animal stands in the row "On this board", its group shows one more "?" in its place. If the group just got shorter, the gap would tell where the animal belongs.
- D36. One small hint stays. A player who has found nearly every animal can see from the lower counts how many of the board's animals belong to a group, but not which ones.
- D37. The `journal` part has a fourth round, one that asks birth. None of the three planned rounds asks it, so nothing would have noticed if birth stopped hiding the class and order. It checks only up to the overview, to save time.
- D38. The mid-round card has no words to tap for their meaning any more. They were in the sentences that the short labels replace. The notes, the round-end card and the journal still have them.
- D39. Holding an animal right after the round has stopped no longer opens its card. Before, that worked for the moment until the round-end card came.
- D40. The line "Pencil a guess where you haven't scouted" stands once, above the sections, since the questions are now spread over them.
- D41. The numbers 1 to 5 stand in the middle of the screen, under the name's row, with the grid button at their right. The card's words lose 8 px of height at the lower stop for it.
- D42. The Tab key goes through the card in the same order as before: back arrow, numbers, grid button, next arrow, ✕, then the words. So nothing changes on wide screens.
- D43. If the card was opened with a finger on the board, there is nothing to give the focus back to, so closing it leaves the focus on the page, as before.
- D44. On a phone on its side (844×390) the card still hides the animals' names in the grid, as it did before this mission. The answer cells at the right stay in view and take pencils.
- D45. The card works out a finger's speed itself, from the times of its touches. The design used `motion`'s number, but on a busy phone that is far too low: measured here, flicks of about 4,000 px a second came out as 41 to 175, and a flick counts from 500. Quick flicks would have done nothing.
- D46. The first 8 px of a drag move nothing, and from there the card follows. The design measured from where the browser first told us of the move, which on a busy phone left the card up to 100 px behind the finger.
- D47. A pen works like a mouse on the card: it drags by the handle, name and numbers, not by the words.
- D48. The animal's name and the numbers can't be selected with a mouse any more, since dragging there moves the card. The words below still can.
- D49. CI's `e2e` job may take 45 minutes instead of 30. The parts now add up to 37.4 minutes here (game 14.9, journal 5.1, card 4.9, panel 4.9, chapter 4.5, requests 3.3), just over the limit the step set.
- D50. On a phone, an animal's tile in the journal has no space at its left and right any more, so long names keep their words whole. At 375 px "Woodpecker" broke before its last letter, and four names did in all.
- D51. The website's screenshot script (`npm run site:shots -- play`) crashed once in three runs, with Chrome's "Promise was collected", just before the journal's picture. The page hadn't reloaded in the run that logged it, and the next two runs took all five pictures. The code that crashed (`cdp.mjs`) isn't from this mission. Left as it is: a gap in the harness, not in the game.
- D52. Steps 16 and 17 fix two faults of the card that the live game has too. On a phone on its side with no room under the grid, the card will be full or closed, with no stop between.
- D53. The round-end card follows the same rule: in the turtle chapter its button was cut off or off the screen on such a phone. There it fills the screen, without "Reading the grid above", since it covers the grid. The menu is covered too: turn the phone upright to reach it, or go on with the button.

## Log

- 2026-12-30 03:49 UTC · Baseline: typecheck, lint and 324 unit tests pass; full E2E 2776/2776 (seed 7, 29 min). Counts, notes and links measured on the live pool; ADW links are 82, not 81.
- 2026-12-30 04:08 UTC · Architecture: eight findings and the target design for all three parts written by `architect`; the lead spot-checked its main code claims (journal spoilers, guide status, dead code, versions) and they hold. No code changed.
- 2026-12-30 04:22 UTC · Fable review: APPROVE_WITH_CHANGES, one MUST-FIX (the note-category table misses `taxonomy` and `key_fact` clues and would stop the game loading), five missed points; all ten decisions accepted. The lead checked the MUST-FIX and the five live regions in the code: both hold. For the Revision stage. No code changed.
- 2026-12-30 04:24 UTC · Astra review: APPROVE_WITH_CHANGES, four MUST-FIX (note categories, as Fable; source links on a kept-back page; "+1" with two tabs; the covered board still takes keys). The lead checked each in the code: all hold. For the Revision stage. No code changed.
- 2026-12-30 04:33 UTC · Gemini review: APPROVE_WITH_CHANGES, three MUST-FIX (no source mark on the "lives in trees" row; family names that give away region or water questions; `inert` not limited to narrow screens). The lead checked each in the code and data: all hold. For the Revision stage. No code changed.
- 2026-12-30 04:47 UTC · Revision: `architect` rewrote the Architecture as one design; all MUST-FIX items adopted (8, two of them the same), one suggestion (Astra 4) and parts of a few others declined with reasons (Revision notes), 21 decisions listed for the owner (D1 to D21). The lead spot-checked the new code claims (note groups, saved rounds, live regions, journal merge): they hold. No code changed.
- 2026-12-30 05:01 UTC · Steps: `planner` wrote 15 steps (six for part 1, two for part 2, four for part 3, three to close) and the Verification. The lead checked their files, line numbers, E2E settings, report format and saved-game claims against the code: they hold. No code changed.
- 2026-12-30 05:07 UTC · Step 1: `animalPage.ts` and `spoilers.ts` written; notes carry their category; the content check refuses a category no group holds. Tests seen red first (`$S/s1-red.log`; the "Habits" rename red too), then typecheck, lint and 327 tests pass. `$S/scripts/s1-pages.mjs`: every measured number matches, and no board page says what its round asks. Content check on the live rows: 0 errors. Nothing changes on screen, so no E2E.
- 2026-12-30 05:41 UTC · Step 2: the range maps, the land, the board's five photos and the cards' fonts load at the deal in both games; the cards and the journal only draw them; journal photos are 250 px. New check in `requests`: a continent round named right with an empty journal and named wrong with a full one asks for the same, and for nothing after the deal. It found the font in D23. Typecheck, lint and 327 tests pass; E2E `chapter` passes (`$S/step-e2e/`; its one failure in `requests` was a wrong expectation in a new check, corrected), then `requests` 119/119 (`$S/step-e2e/requests/`). Both faults were seen to fail (`$S/s2-faults.log`; `$S/scripts/fault-run.sh` stops at the expected failure). (K): two `requests` names changed wording (the journal's photo list, what a board asks our server for); no check is gone.
- 2026-12-30 06:37 UTC · Step 3: the round-end card draws the shared page (`AnimalPage.tsx`, `SourceMarks.tsx`, `RoundEndSheet.tsx`). `AnimalPage` takes two extras, not one: `beside` (pencil scores, Sharp eye) and `children` (the loss notice, full width under the photo). `FactsWithSources.tsx` is a thin wrapper for the journal until step 4. New E2E part `journal` (31 s), sharing `savedRounds.mjs` with `panel`. Typecheck, lint and 327 tests pass. E2E: `panel,journal,requests` 375/375, `game,chapter` 2467/2467, then, after the loss notice moved, `chapter,journal` 969/969 (`$S/step-e2e/` and its two subfolders); `game` wasn't run again for that move. Two faults were seen to fail: a fact without its mark, and notes numbered before the rows (`$S/s3-faults.log`). (K): nothing is gone beyond the two names step 2 changed; the "Animalia › Chordata" words of the family tree check went with that line (kingdom and phylum aren't on the page).
- 2026-12-30 07:22 UTC · Step 4: a journal row is a button with photo, name and record, and opens the animal's page; Back returns to the same row and place. Removed: `keyFacts`, `taxonomyLine` with test N4, `FactsWithSources.tsx`. The four older-name pages were opened: all right (D27). `journal` part: all 117 pages against the pool (82 Animal Diversity Web links), a met animal, Back, Enter, Escape, axe; it takes 64 s, each page read in one go inside the browser. `requests` now also opens two pages, which ask for nothing. New shared `scripts/e2e/journalSheet.mjs`. Typecheck, lint and 326 tests pass. E2E: `chapter,requests` 1035/1035 (`$S/step-e2e/chapter-requests/`), `game,journal` 1637/1637 (`$S/step-e2e/`). Two faults were seen to fail: any Animal Diversity Web page as a link, and Back to the top of the list (`$S/s4-faults.log`). (K): nothing is gone beyond the two names step 2 changed.
- 2026-12-30 07:42 UTC · Step 5: while a round runs, the journal's pages of its five animals show only what answers none of its questions, and one line says the rest comes back; other animals' pages stay whole. New in the `journal` part: a round that asks a region, one that asks covering and turtle round 1, each as dealt, after a reload, out of moves and once over; and three made-up notes, two of kinds today's content lacks. The part's earlier page checks now end their round first. Typecheck, lint and 326 tests pass. E2E: `journal` 332/332 (`$S/step-e2e/`), `requests` 119/119 (run too, since it opens pages during a round; not kept). `game` and `chapter` weren't run: they open no board animal's page during a round, and step 6 runs both. The four faults were seen to fail (`$S/s5-faults.log`; `$S/scripts/s5-faults.sh` repeats them). (K): no `journal` check is gone. The part takes 143 s now, 22 s for each of the three rounds; `report.json` lists the time by block.
- 2026-12-30 08:20 UTC · Step 6, the last of part 1: class, order, family and each region show how many of their animals you have found, on both screens; a first find adds "+1" on the round-end card, saved with the round. New `progress.ts`. In a round, a find on the board isn't counted under a kind kept back for it. The `journal` part now checks the counts on every page it opens, a known journal, the old saved one, and "+1" after a first find, a reload, a repeat, a loss, a second tab and a save without the field (D30); `chapter` checks "+1" on its three cards and after a reload. Typecheck, lint and 326 tests pass. E2E: `game,chapter,journal` 2837/2837 (`$S/step-e2e/`). Four faults were seen to fail, the plan's three and one more, a kept-back find counted (`$S/s6-faults.log`; `$S/scripts/s6-faults.sh` repeats them). (K): no check of these three parts is gone. A met turtle alone in its order can't share a journal with a found reptile, since all our reptiles are turtles, so the met-only journal covers that case. The `journal` part takes 196 s.
- 2026-12-30 09:01 UTC · Step 7: the journal opens on the family tree (four classes, each opens to its orders and animals), with a second view, world regions. `progress.ts` builds both, new `JournalOverview.tsx` draws them; the view is kept there, not in `JournalSheet`, and starts anew each time the journal opens. Animals still to find are plain "?"s, and orders without one found or met are only a number. The `journal` part compares both views with its own sums for five journals (all found, known, old, only met, empty), looks for any name, photo or id of an animal still to find, and goes through a class, a page and Back by keyboard alone; axe passes on both views with every group open. Typecheck, lint and 326 tests pass. E2E: `chapter,journal,requests` 1444/1444 (`$S/step-e2e/`), `game` 1551/1551 (`$S/step-e2e/game/`). Three faults were seen to fail, the plan's two and one more, groups closing after a page (`$S/s7-faults.log`; `$S/scripts/s7-faults.sh` repeats them). (K): nothing is gone beyond the two names step 2 changed. The only-met journal is again the one where a met turtle is alone in its order (step 6). The `journal` part takes 228 s.
- 2026-12-30 09:16 UTC · Step 8, the last of part 2: while a round asks something a group would tell, the found and met animals of its board stand in a row "On this board" above the groups, and their groups count and show them as not found (D35, D36). The row is in the family tree when covering or birth is asked, in the world regions when a region is. The `journal` part checks both views against its own sums in four rounds (D37), as dealt and after a reload, and in three of them out of moves and once over; also with one animal found, one met (where the chapter has one) and with none known. Looked at both views at 390×844, 375×667, 375×548, 320×568, 1280×800 and 200% zoom, light and dark, with real photos: nothing to fix (`$S/step-e2e/look/`; `$S/scripts/s8-look.mjs` repeats it). Typecheck, lint and 326 tests pass. E2E: `journal` 673/673 (`$S/step-e2e/`). Three faults were seen to fail, the plan's two and one more, the animals standing in their groups too (`$S/s8-faults.log`; `$S/scripts/s8-faults.sh` repeats them). (K): no `journal` check is gone. The part takes 303 s now, 75 s more than in step 7: 27 s of it is the birth round. `$S/scripts/s8-trim.py` cuts the part to chosen rounds for a loop.
- 2026-12-30 10:29 UTC · Step 9, the first of part 3: the mid-round card (`GuideCard.tsx`, sections from the pure `guideSections.ts`) has a section per question category, each question beside the traits and signs that bear on it, every sign at once; class and order show unless the round keeps them back; the card is drawn only while the round plays, and one left open is put away. The sign pages and `Animal.guide` are gone. Over 300 dealt rounds no label answers a question (`$S/scripts/s9-chips.mjs`). New E2E part `card` (90 s): five animals in each of three rounds, pencils, notices, the second ask, keyboard, axe, and three ways a round stops. Its seed finder, turtle deal and last-move helper are shared with `journal` in `savedRounds.mjs`. Typecheck, lint and 326 tests pass. E2E: `game` 1541/1541 (`$S/step-e2e/game/`); `chapter,panel,journal,card,requests` 1885/1886 (`$S/step-e2e/`), then `requests` alone 119/119 (`$S/step-e2e/requests/`). That one failure was an old check, broken since step 8, which ran only `journal`: it waited for field notes on the page of an animal of the running round, which keeps them back; the check is fixed. Four faults were seen to fail, the plan's two and two more, class and order shown when covering is asked and a card that comes back with the next round (`$S/s9-faults.log`; `$S/scripts/s9-faults.sh` repeats them). (K), 13 kinds of `game` check are gone: eight on pages, pausing and their fit went with the paging ("all in view at once", "nothing scrolls sideways" and "nothing turns by itself" in `card` stand in for them); the pause button's focus ring and the arrows keeping the focus are now checked on the card's text, in `card`; signs grouped by category, hidden answers and shared icons (3 kinds, and the one that said the icon case was reached) stay under new names. The other two are step 2's.
- 2026-12-30 11:11 UTC · Step 10: on a phone the mid-round card opens over the whole screen; the grid button puts it under the grid and back; it keeps its stop for the round, also while closed. New `useCardStops.ts`; `GuideCard.tsx` has a shell of its own; `Sheet.tsx` lost its seven guide-only props. Measured before and after at 1280×800, 1024×768 and 844×390, in both games: every box is the same (`$S/s10-before.txt`, `$S/s10-after.txt`; `$S/scripts/s10-measure.mjs`). A finger's lift after a hold no longer clicks what the card put under it. The `card` part checks the stops with real touches, the hold's lift, turning the phone, a camera's insets, 600×800 and a new round (129 s now); the old checks that need the grid go through one shared "to half" step. Looked at both stops at five phone sizes, light and dark (`$S/step-e2e/look/`; `$S/scripts/s10-look.mjs`): nothing to fix. Typecheck, lint and 326 tests pass. E2E: `chapter,panel,card` 1229/1229 (`$S/step-e2e/`), `game` 1541/1541 (`$S/step-e2e/game/`). Three faults were seen to fail, the plan's one and two more, a new round that keeps the old stop and a camera cleared under the grid too (`$S/s10-faults.log`; `$S/scripts/s10-faults.sh` repeats them, on the part cut by `s10-trim.py`). (K): two checks changed wording (the field guide's "lower stop" starts at the board's top, and at the status row's); the other 13 lines are step 9's. The changed `scripts/shots/take.mjs` wasn't run; step 14 runs it.
- 2026-12-30 12:11 UTC · Step 11: what the mid-round card covers is inert: the whole page at full screen, the board and its status row under the grid, nothing beside it. New `useCardCover.ts`; it also moves the focus to the animal's name and back to where it was, at once, while the card is still leaving. It notes the opener itself, so `openGuide` stayed as it was. The four lines read aloud stand beside `<main>`. Found on the way: ruling an animal out on its card re-sorts the grid, whose rows then pulled the focus back onto the leaving card; `useRowOrder.ts` now restores only a focus inside the grid. The `card` part checks Tab, keys on the covered board, focus after ✕, Rule out and a name, what is said aloud, turning the phone, 1024×768, and axe on the whole page in both themes at full, half and beside (181 s now). Known and left: turning a phone while the focus is on the grid button loses that focus, since the button goes. Typecheck, lint and 326 tests pass. E2E: `chapter,panel,card` 1249/1249 (`$S/step-e2e/`), `game` 1541/1541 (`$S/step-e2e/game/`). Four faults were seen to fail, the plan's three and one more, the re-sort's (`$S/s11-faults.log`; `$S/scripts/s11-faults.sh` repeats them). (K): nothing is gone beyond what steps 9 and 10 changed.
- 2026-12-30 13:17 UTC · Step 12, the last of part 3: the mid-round card follows the finger. `useCardStops.ts` owns every touch on it and chooses once, 8 px in, what it does: move the card, change the animal, or leave it to the browser. The title row's and the photo row's own gestures are gone. Three departures from the design, all measured: the card's own speed, where following starts, and pens (D45 to D47). Found on the way: with reduced motion a dragged card stayed where it was let go, because `motion` loses a jump made before its values listen again; the effect now stands after them. The `card` part makes 44 timed moves with a real finger and a mouse, four of them beside the grid, and counts what moved: never two things, never the board, the page or a button. It also checks a drag broken off, a card opened again while it leaves, words scrolled while it slides, words selected with a mouse, and reduced motion. New `scripts/e2e/drag.mjs`; the `game` part's old swipe checks use it, so they are real touches now. Typecheck, lint and 326 tests pass. E2E: `panel,card` 379/379 (`$S/step-e2e/panel-card/`), `card` again 165/165, `game` 1541/1541. After those runs only the check's own picture changed (`45-card-dragged.png`, now taken mid-drag), run with the drag block alone, 25/25. Eight faults were seen to fail, the plan's four and four more (`$S/s12-faults.log`, where 6 and 7 first got through, until their checks were tightened; `$S/scripts/s12-faults.sh` repeats them). (K): nothing is gone beyond what steps 9 and 10 changed. The `card` part takes 292 s.
- 2026-12-30 13:22 UTC · Step 13: the docs describe the new screens. `CONTEXT.md` has three new terms: Stop, World region and Animal page (the third isn't in item 12, but the others lean on it). Also corrected, beyond item 12's list: `README.md`, `docs/DATABASE_SCHEMA.md` (where the facts show), two comments in `profiles.ts`, and one error message of `checkCitations`, which said a trait's citation never shows: it now says it isn't checked (its five test lines follow). The how-to's words are all still true, so none changed. Searched for the old names: none left outside history; every file, mark and component the new lines name exists (`report.json` is a run's output). Typecheck, lint and 326 tests pass. No E2E: nothing on screen changed.
- 2026-12-30 13:47 UTC · Step 14: the set of screenshots is in `$S/screens/` (84 pictures: the table's screens, plus `page`, the top of an animal's page; `$S/scripts/screens.mjs` repeats it, or only `card`, `end` or `journal` of it). Looked at every one beside the mockups. Two faults, both in the journal's overview and both fixed: names broken inside a word at 375 px (D50; "Sharp eye" needs one line there now, not two) and "1 of 1 orders", now "1 of 1 order". Nothing else is cut, past an edge or out of reach; only the photo's credit on the mid-round card is shortened, as before. The `journal` part has a new check for whole words and the new wording in its old one; both were seen to fail on the old code (`$S/s14-faults.log`; `$S/scripts/s14-trim.py` cuts the part to them, 25 s). `$S/live-check.mjs` is written, 10 checks: all OK on the dev server and on the production build (B), which was built before the "order" wording. `npm run site:shots -- play` works, with one crash of its own in three runs (D51); its output is deleted. Typecheck, lint and 326 tests pass. E2E: `journal` 675/675 (`$S/step-e2e/`). (K): no `journal` check is gone.
- 2026-12-30 14:02 UTC · Step 15: played turtle round 1 and Africa's first animal to their ends (both found), then lost Africa's second on purpose, with real touches at 390×844 and a look at 375×548; report `docs/playtests/2026-12-30-animal-page.md`. No fault found, so no code changed. The drags, pencils, holds, Rule out and naming work as designed; the gem board was the same before and after the drags; "+1" showed on the two finds and not on the loss; the journal kept back what a round asks; no console error or failed request. Five small points are left for the Summary, three of them matters of `main` too (the ring on small ranges, the gap under the journal's progress bar, a turtle without a photo). `$S/scripts/s15-play.mjs` plays one step at a time and replays them all: replayed once, the same rounds and results (`$S/playtest/replay.log`, where step 12's tap on "World regions" misses, since the list is scrolled). Typecheck, lint and 326 tests pass. No E2E: nothing it covers changed.
- 2026-12-30 14:07 UTC · Code review (Astra): APPROVE_WITH_CHANGES, two must-fix. Both were measured in the browser on this branch and on the live site: real on both. Added as steps 16 and 17. No code changed, so no tests were run.
- 2026-12-30 14:34 UTC · Step 16: where the grid leaves less than 240 px under it (a phone on its side), the mid-round card fills the screen or is closed, with no grid button, and is at the player's stop again once upright. The round-end card had the same fault and has the same rule (D53). One place decides it, in `AnimalGame.tsx`; the cards' box is now measured with no card open too, so one opened after a turn stands right at once. The `card` part checks a turtle round at 568×320 and Africa at 667×375, to the round's end and into the next round; seen to fail on the old code (`$S/s16-red.log`). Looked at the pictures of both cards: nothing to fix. Typecheck, lint and unit tests pass. E2E: `card` 182/182 (`$S/step-e2e/`, 336 s), `panel` with no failure (`$S/step-e2e/panel/`; the two failures of that run are in `card`: the new check left the tab on the turtle page, put right before the run above). Three faults were seen to fail (`$S/s16-faults.log`; `$S/scripts/s16-faults.sh` repeats them). (K): no check of `card` or `panel` is gone by this step.
- 2026-12-30 14:55 UTC · Step 17: an arrow key from a pencil to a ruled-out animal, whose same pencil is off, now moves the focus to the card's words, so the arrows go on and Escape gives the focus back to the row (`GuideCard.tsx`, `onKeyDown`). The `card` part walks that way beside the grid and over the whole screen; both were seen to fail on the old code (`$S/s17-red.log`). Typecheck, lint and 326 tests pass. E2E: `card` 184/184 (`$S/step-e2e/`, 343 s). The run before it, started right after the unit tests with the machine at load 2, was 183/184: one timed touch, "a push up on the text, half", moved nothing (`$S/s17-flake.log`). It isn't in the code changed here, and it passed in the red run before and in the repeat on an idle machine: let the load fall before a `card` run. Every box is ticked and the code review is recorded, so the final Verification is next.
- 2026-12-30 15:40 UTC · Final Verification on `cbb230c9`: typecheck, lint and 326 tests pass; full E2E 3621/3621, `notReached` empty (`$S/final-e2e/`); (K): the baseline kinds that are gone are those of steps 2, 9 and 10, each explained there; production build with `live-check.mjs` 10/10; `e2e:site` 444/444. Steps 16 and 17 changed the two cards, so their 52 screenshots were taken again and looked at: nothing to fix. The journal's 32 stay, since its code didn't change. `$S/step-e2e` and `.next` deleted. The release is next.
- 2026-12-30 16:20 UTC · Release: PR #118, CI `check` and `e2e` passed, merged as `00c03894`, deployed with no BAD line, live smoke passed in full (`$S/release-smoke.log`). Handoff item H53 asks for the drag on a real phone.

## Summary

An animal's information now looks the same after a round and in the journal, the journal tracks what you have learned, and the card during a round is full screen and follows your finger. No database, schema or content change.

**What changed for the player**
- **The animal page.** The round-end card and the journal share one page: photo and names, links (Red List for all 117 animals, Animal Diversity Web for 82), your record, classification, where it lives, body and life, field notes. Three notes show first, and one button opens them all, by category, each with its source. Class, order, family and world region say how many of their animals you have found. After a first find the round-end card marks "+1".
- **The journal** opens on the family tree, with world regions as a second view. Animals still to find are a plain "?". Old journals keep every find. During a round it keeps back what answers that round, and says so.
- **The card during a round** has one section per kind of question, with every sign listed, and class and order under the name. On phones it has three stops: full screen, under the grid, closed. You can drag it, flick it, or use the grid button and the keyboard. It remembers its stop for the round. On wide screens it stays where it was.
- **Also fixed,** both also wrong in the live game: on a phone on its side the card's buttons were off the screen, and the arrow keys stopped at a ruled-out animal.

**Verification**, on the commit before this record
- `npm run e2e:fresh`, all six parts, seed 7: **3621 of 3621 checks pass**, no case unreached, no console error, no failed request (37 minutes).
- Artifact: `/srv/critter-ai/agent-state/missions/cc-animal-page/final-e2e/` (`report.json`, screenshots, `run.log`). To repeat: `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh`.
- Typecheck, lint and 326 unit tests pass. The production build passes its 10 browser checks, and the website's suite passes 444 of 444.
- Every kind of check the baseline had is still there, or the Log says what replaced it (steps 2, 9 and 10).

**Screenshots:** `/srv/critter-ai/agent-state/missions/cc-animal-page/screens/`, 84 pictures named `<screen>-<size>-<light|dark>.png`, at 390×844, 375×667, 375×548 and 1280×800. `card-full`, `card-half`, `card-closed` (phones) and `card-side` (desktop); `end-won` and `end-lost`, each also as `-page` (scrolled to the classification); `journal-tree`, `journal-regions`; `page`, `page-notes`.

**Reviews:** Fable, Astra and Gemini on the architecture: approve with changes, all must-fix items adopted. Astra on the code: approve with changes, both must-fix items fixed (steps 16 and 17).

**For the owner to decide.** None of it blocks anything.
- From Astra's code review, both the same in the live game: in the journal, Shift+Tab can move the keyboard focus to the game behind it; and a chosen pencil answer on the card shows by its darker box only. Screen readers hear it, but a mark such as a tick would show it without shades.
- The website's pictures of the guide, the round-end card and the journal still show the old screens.
- From the playtest (`docs/playtests/2026-12-30-animal-page.md`): a sideways swipe works on the title and the photo, not on the words; on a 375×548 phone the lower stop shows little more than the photo. On `main` too: small ranges such as the Hairy Frog's are hard to see, there is no gap under the journal's progress bar, and the Floreana Giant Tortoise has no photo.

**Choices worth a look** (all under Decisions): the card closes when the moves run out (D1); a long flick down stops at the grid first (D14); the journal keeps back a little more than the brief lists (D2, D3); orders without a find have no name (D5); journal photos are sharper, so the first opening loads about 2.4 MB instead of 0.8 (D10); each round loads its maps and photos at the start, so a request never tells what you found (D11); 13 facts on 9 animals show a plain link as their source (D20).

**Can't be tested here:** a real finger, and Safari's touch. Handoff item H53 asks for that.

**Released** 2026-12-30 as `00c03894` (PR #118): CI passed, the deploy printed no `BAD`, and the live smoke passed in full.
