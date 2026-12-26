---
mission: cc-review-compare
project: critter-connect
branch: agent/cc-review-compare
status: done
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
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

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
  | **With the grid and card** (S6, 2026-12-26), 390×844 | 2094 px, 2.71 (+793) | 1710 px, 2.22 (+739) | 1848 px, 2.39 (+797) | 1386 / 1065 / 1153 px (+425 / 417 / 421) |
  | Same, 320×720 | 2367 px, 3.65 (+955) | 1892 px, 2.92 (+807) | 2074 px, 3.20 (+925) | 1640 / 1265 / 1401 px (+501 / 453 / 485) |

  Limits (D20): +850 and +450 at 390, +1050 and +550 at 320. `$S/heights.log`.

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

Revised once after the three reviews. Checked by running the code on `db/content/` and on the live pool (`GET /api/clue-game/pool/`, read only): the 11 turtles' rows are the same in both except the source link on range rows, so every pick below is the same live. The revised data rules (D1 to D8) were also run as a prototype on a copy of the repo: `sh $S/scripts/revision/run.sh`, log `$S/revision.log`; `chapters.test.ts` passes unchanged on it (42 of 42). Focus and fonts were tried in Chrome on `next dev`: `$S/scripts/modal-probe.mjs`, log `$S/modal-probe.log`.

### Findings

Ranked. Real problems in today's code that this work meets.

- **F1. Two board answers rest on pages no player ever sees.** `reviewFacts` (`src/clueGame/chapterRules.ts:71`) credits look-alikes and the note; nothing reads `questions[].pages` for display. The zoo page and the Yangtze Wikipedia page (`chapters.ts:268`) prove "not small" for Floreana and Yangtze and are in no credits list. Breaks "every fact needs a source". Fix: D2, D7.
- **F2. The rule for "what is this animal's answer, and who says so" exists only inside the check, as problem strings** (`answerProblems`, `chapterRules.ts:142-157`): region = country list + record, else cited row, else the question's page, taken on trust. `proofOf` alone returns null for every region and for those two sizes. A grid with its own copy of the rule would drift from the check (DRY, SRP). Fix: one exported function both use (D2).
- **F3. `rowsOf` (`chapterRules.ts:23-29`) scans all 5,398 clue rows and re-derives signs on every `proofOf` call.** That is nearly all of `checkChapter`: in Node 18.5 ms, 2.4 ms with an animal's rows kept. Written on today's `rowsOf`, picking one round's extra traits took 31 ms, more than the whole check; about 4x that on a slow phone. Fix: D3.
- **F4. `Sheet` (`src/components/clueGame/Sheet.tsx:22`) says `aria-modal` but doesn't take focus, keep it, or give it back.** Tab goes on behind the drawer (probe: from its last control to the page's links and buttons). The grid's keyboard requirement can't be met with it as is. Fix: in the new caller only (D12). The board's sheets have the same gap; that's out of scope, for the Summary.
- **F5. The board's column labels fit 54 px only inside `.ev-grid`** (tighter letter spacing, `globals.css:497`). A new table with `columnLabel` at 54 px must carry that class.
- **F6. Fixed ids.** `review-others` (`ReviewCards.tsx:25`) is safe only because the home passes no mystery. The grid shows up to three times on the home: `useId`.
- **F7. The E2E's fit check looks only inside `<main>`, and exempts only `[data-credits] li` links from the target size** (`scripts/e2e/chapter.mjs`, `misfits`). The sheet sits outside `<main>` (D12) and holds the same inline citation links: the check must take it in, with the same exemption.
- **F8. Opening "Photos and sources" on a chapter page fetches a font today** (probe on `/review/`: `OpenRunde-Regular.woff2`), because the entries' numbers are `font-data` (`SourceList.tsx:43`), which only boards load. `requests.mjs` holds the home to no request once it is open, but never opens the credits. A column's sheet with the same entries would do it on every first tap. Fix: D18.

Fine as is: `checkChapter`'s proof of asked answers (C4 to C8), `chapterRun`, `chapterMatch`, the primer, photo loading and requests, `EvidenceGrid` (its header is bound to gem, highlight and press handlers; nothing worth extracting).

Brief against code: at 390 px the reviews are 1.3 to 1.7 screens today, not over two (Baseline). A chapter doesn't know which gem carried a question (the session deals it), so "clue faces" are the emoji on a neutral tile, as in the field guide (`AnimalSheets.tsx:232`), not gems.

### Target design

```
useChapter      pool, book -> checkChapter -> open { pool, book }
chapterRules    proofOf, recordedAnswer, listedAnswer -> answerOf -> checkChapter (closes a chapter)
                                                            |
chapterCompare                    compareRound, profileOf -> shownSources
                                                            |
screens         RoundReview, ChapterHome: compute once, hand the same objects to both:
                  ReviewCards -> RoundCompare -> ClueGrid, MysteryProfile (Gemini), ClueSheet
                  ChapterCredits
```

**Data (Claude, pure)**

- **D1. New `src/clueGame/chapterCompare.ts`**, beside `chapterRun`/`chapterMatch`; imports `chapterRules`, never the other way round.

  ```ts
  /** A question and each row's answer; null: no record. */
  export interface Column { tag: string; cells: ReadonlyArray<Proof | null> }
  /** `animals`: the rows, the mystery first, else the chapter's order. `board`: as asked. `more`: 0 to 4. */
  export interface Comparison { animals: readonly string[]; board: readonly Column[]; more: readonly Column[] }
  export interface ProfileCategory { category: ChargeCategory; asked: boolean; traits: ReadonlyArray<{ tag: string; proof: Proof }> }
  /** `categories`: all five, in CHARGE_CATEGORIES order; no traits = no record. `notes`: 0 to 2. */
  export interface Profile { animal: string; categories: readonly ProfileCategory[]; notes: ReadonlyArray<{ text: string; source: Source }> }

  export function compareRound(chapter: Chapter, pool: CluePool, book: Book, round: Round, mystery?: string): Comparison;
  export function profileOf(chapter: Chapter, pool: CluePool, book: Book, round: Round, animal: string): Profile;
  /** Every page these rest on, each once. */
  export function shownSources(compared: readonly Comparison[], profile?: Profile): Source[];
  ```

  A yes or no can't exist without its `Proof`, so "no record" is the only thing left to show when proof is missing. **Invariant, in `Proof`'s comment and held by V1: `sources` is never empty and every one is cited.** Rows are the board's five; the off-board twin (Pinta) was asked nothing and isn't in the grid (D9 marks its card).

- **D2. One answer function, in `chapterRules.ts`**, used by the check and the grid:

  ```ts
  /** A question, or just a tag nobody asked. */
  export type Asked = Pick<Question, 'tag'> & Partial<Question>;
  /** The animal's answer and the cited pages that show it; null: no record. */
  export function answerOf(chapter: Chapter, pool: CluePool, book: Book, asked: Asked, animal: string): Proof | null;
  ```

  1. **The record comes first:** `recordedAnswer(pool, book, animal, tag)` (private) reads `book.traits`, the record the board itself plays by. Nothing for that trait = null, whatever else says so. The book makes regions from the `country:` tags and holds none for an animal without them, so a blank is null for every region, never no (Livingstone's Flying Fox 45, Hispaniolan Solenodon 49).
  2. **Region:** `listedAnswer(chapter, animal, tag)` (private; the country list's answer) must equal the record (baseline point 3), and the animal's Red List page (`species.redlistUrl`), the source shown, must have a citation (Coastal Tailed Frog 8 has none). Else null.
  3. **Any other tag:** `proofOf`; else the question's own page for that animal (baseline point 4), only when the authored answer equals the record and the page has a citation. Else null. Floreana and Yangtze still get no from the zoo and Wikipedia pages on `size:small`.
  - `answerProblems` uses the same `recordedAnswer` and `listedAnswer` for its messages, which stay word for word, and `answerOf` for the proof of the rest. So each rule lives once, and a shown answer is a checked one.
  - Today's check against this one on 180 broken contents (each asked record gone, uncited, or authored wrong): never one that opens and the other doesn't; 176 say exactly the same. The other four are the two sizes with a named page: when the record is gone or differs, "nothing proves..." now follows the same first line as before, because a page alone no longer counts. C4 to C8 pass unchanged.
  - The book is built once in `useChapter` for the check and thrown away today. It joins `pool` in the open state; `ChapterGate` hands both on.
- **D3. `rowsOf` keeps an animal's rows per pool** (`WeakMap<CluePool, Map<string, Row[]>>`). The pool is never changed after loading, and tests build new ones.
- **D4. More traits: the picker.** Candidates: `COLUMN_LABEL`'s tags (its order breaks ties; it has no `trees:no`).
  1. Drop tags the board asked, and other values of an exclusive trait it asked (`EXCLUSIVE_PREFIXES`: size, diet, activity, young...).
  2. Keep columns with at most one "no record" and at least one yes and one no.
  3. Sort: categories the board didn't ask first; then the most even split, `min(yes, no)`; then `COLUMN_LABEL` order.
  4. The first column of each trait (prefix); then, only if that leaves room, further values of traits that hold several (system, habitat, region: not in `EXCLUSIVE_PREFIXES`, so no mirror columns). The first four.

  It doesn't depend on the mystery or row order, so a round always has the same columns. Result, unchanged by the revision (cells in the chapter's board order, `.` no record):

  | Round | More traits |
  |---|---|
  | 1 | Only plants? NNYNY · Over 10 young? NYNY. · In forests? NNYNY · East Africa? YYYNN |
  | 2 | Mostly bugs? YNNYN · In forests? NYNNY · Southeast Asia? NYNNY · In the sea? NNYNN |
  | 3 | Plants & animals? YNNYY · Mainly by day? .YYNY · In forests? NYNYN · East Africa? NYNNY |

  One per trait removes the mirror columns (point 2) and fills four here. It wouldn't in most later chapters: of 400 random boards of five from one family it leaves 232 short of four, 0 with step 4's second half; from one order 150, then 23. Round 2 has one unasked category to offer, so the rest come from asked ones (point 1). Fewer than four: fewer columns. None: no switch, only the board's grid.

  Three answers are true to our records and may surprise. Pig-nosed: **no** for Southeast Asia (its page lists "Indonesia (Papua)", per plan `2026-12-25-cc-turtle-badge`; the game counts Indonesian New Guinea as Oceania, on every board) and **yes** for "In the sea?" (`system:marine`); both show on every round 2 review. Radiated: **yes** for East Africa (Madagascar). A region column's sheet lists the countries, so it shows why. For the Summary and the owner's handoff item, with point 6.
- **D5. Mystery card.** Per category, every `COLUMN_LABEL` tag whose `answerOf` is yes, using the round's question when it asked the tag. Nothing left = "No record" (today only Floreana's life cycle, point 5). An unproved trait in a category that has others is left out, not marked. `asked` marks the category, not a trait: the mystery's own answer to that question may be no. Text is `traitLabel(tag)`, new in `questionMatch.ts`: the column label without "?", the words just read over the columns and the shortest we have, unless Gemini rewords it as a statement (D15). `habitat:marine` stays "Coasts & sea" for Radiated (point 6): true to its record; changing it is a profile edit, so it goes in the Summary.
- **D6. Notes: chosen by rule, not authored.** Pool: the animal's facts, and its hand-written untagged clues (`isHandWrittenClue`), each **by id**, which is the profile's order (`poolFromRows` sorts both by category; `animalsFromPool` restores it the same way). Tagged clues are out: most are standard sentences many animals share ("As an adult, it has no teeth at all."). Drop: categories `threat` and `conservation`; no citation; over 120 characters; placeholders (`isPlaceholderText`); any that holds a key word (`Facts.words`, `SharedSign.words`) of the signature, of the signs it claims, of this round's look-alike signs, or of the round's note. Take **the first fact and the first clue**; where one kind has none, two of the other; a repeated text once.
  - One of each, because the first two facts often say one kind of thing, and the clues mostly tell what the animal does. "Doesn't repeat" uses the words the chapter already authors to tell its lines apart. It drops too much rather than too little ("star" also hits "start"); 1 to 7 are left for each of the 15 cases. Authored picks would copy about 20 texts per chapter that go stale with each content edit. The rule can't judge meaning, so whoever writes a chapter reads the result (docs).
  - The picks for all 15 cases (round × animal), read on `db/content` 2026-12-26; an animal in two rounds gets the same two unless said:

    | Animal (rounds) | Fact | Clue |
    |---|---|---|
    | Pancake (1, 3) | Collecting and habitat damage cut its numbers by about 80% in 30 years. | (none left; second fact) In Kenya, about 95% of pancake tortoises live outside protected areas. |
    | African Spurred (1) | It is the largest tortoise in Africa. | It digs deep burrows, up to 15 m long, to escape the heat. |
    | Radiated (1, 3) | A radiated tortoise named Tu'i Malila, given to the royal family of Tonga, is said to have lived about 188 years. | It grazes the same patches again and again, keeping the plants trimmed short like a lawn mower. |
    | Yangtze (1, 3) | A giant turtle lived for decades in Hoan Kiem Lake in the middle of Hanoi, Vietnam, until it died in 2016. | It buries itself in the mud on the bottom of rivers and lakes. |
    | Floreana (1) | (none left) | By eating fruit and spreading the seeds, it helped shape the island's forests. |
    | Blanding's (2) | The older a Blanding's turtle gets, the better its chance of surviving each year. | It has yellow scales on its legs and tail. |
    | Big-headed (2) | Its hooked jaws can bite hard and hang on for a long time. | It is a poor swimmer but a good rock climber. |
    | Pig-nosed (2) | Females travel together to find safe beaches for their eggs. | Males never leave the water, and females come out only to lay eggs. |
    | Spiny Softshell (2, 3) | If it's bothered, it shoots out its long neck and can give a painful bite. | When disturbed, it dives and buries itself in sand with only its head showing. |
    | Spiny Hill (2, 3) | In Indonesia only 250 can be caught legally each year, and only small ones under 20 cm. | 2: Fallen fruit is one of its favorite foods. 3: It lives by hilly forest streams, in flooded forest and in lowland swamps. |

    Each cites its page (the pages weren't opened again), and none repeats the signature, look-alike or note line beside it. For the owner to judge (Summary, handoff item): Pancake's two and Spiny Hill's first are about trade and decline, not trivia; the Hanoi turtle isn't named as this species.
- **D7. Credits, from the very objects that are drawn.** `RoundReview` (`useMemo`: one comparison, one profile) and `ChapterHome` (three comparisons, no profile) compute them, and hand the same objects to `ReviewCards` and, through `shownSources`, to `ChapterCredits`: new `shown?: readonly Source[]`, merged after `lineSources` with `oncePerUrl` (exported). The home's credits list every round today, open or not; that stays. Pages: round 1 from 11 to 19 or 20 by mystery, round 2 from 9 to 12 or 13, round 3 from 10 to 14 or 15; all have citations. Notes get no source number: like every chapter line they rest on the credits.
- **D8. What `checkChapter` checks.**
  - Asked cells: one without proof already closes the chapter (C4 to C8), now through the function the grid draws from. One new line beside "has no countries": `<animal> has no cited Red List page` (missing, or without a citation), because its region answers would have no source. All 11 have one; of the 117 live animals only id 8 doesn't.
  - Extra columns, card and notes: **never a reason to close.** If a content build drops a proof, the cell turns "no record", or the column, trait or note goes. A check there would compare the function with itself. D1's invariant is the proof, tested on the committed profiles (`npm test`) and against the API's raw rows (E2E). This reading of the brief is under Decisions.

**UI**

- **D9. Components** (`src/components/chapter/`):

  | File | By | Does |
  |---|---|---|
  | `ClueGrid.tsx` | Gemini, whole | Heading, view switch, table, legend, hint. State: `view: 'board' \| 'more'`, not saved |
  | `MysteryProfile.tsx` | Gemini, whole | Five categories, asked marks, notes |
  | `RoundCompare.tsx` | Claude | Draws the three; `opened: { column, button } \| null` |
  | `ClueSheet.tsx` | Claude | The column's sheet and its focus |
  | `RoundReview`, `ChapterHome` | Claude | Compute (D7), pass on |
  | `useChapter`, `ChapterGate`, `ChapterPlay`, `ReviewScreen`, `ReviewCards`, `ChapterCredits` | Claude | A line or two each |
  | `ChapterCard` | Claude | "Not on this board" (`primer.offBoard`, its text fits as it is) also marks the off-board twin in a framed pair on a review, so six cards over five rows explain themselves. One condition goes. With a twin as the mystery, Pinta's label stays "Easy to confuse with" |

  ```tsx
  export function ClueGrid({ chapter, compared, nameOf, mystery, level, onOpen }: {
    chapter: Chapter; compared: Comparison; nameOf: (animal: string) => string;
    /** The first row, marked so. None when studied from the home. */
    mystery?: string;
    /** Of the heading: 2 after a board, 3 inside a review on the home. */
    level: 2 | 3;
    /** `button`: the one pressed; it gets the focus back. */
    onOpen: (column: Column, button: HTMLButtonElement) => void;
  })
  export function MysteryProfile({ chapter, profile }: { chapter: Chapter; profile: Profile })
  ```

  Words come only from `textOf`, `columnLabel`, `traitLabel`, `clueFace`, `CategoryMark`. After a board: pair, grid, card, others. On the home: cards, then the grid; no card.
- **D10. Table.** `<table className="ev-grid table-fixed">` named by its heading. Always four 54 px `<col>`s, so a view with fewer columns keeps the name column's width. `<th scope="col">` holds a button: emoji tile, category icon with its hidden word, label (no `aria-label`, so the name contains the visible text), `aria-haspopup="dialog"`, at least 44 px high; the label's box is always two lines tall. `<th scope="row">`: the name in full, no photo (the cards show it, and the name needs the room). The mystery's row: first, outlined as in the evidence grid, plus a visible word. `<td>`: an icon plus the hidden word. Yes: filled disc with a check; no: ring with a slash; no record: small dot. The legend shows all three in both views.
- **D11. Switch.** Two `aria-pressed` buttons in a `role="group"` (theme: Toggle group; as elsewhere in the app). Not tabs: one table changes columns, and arrow-key handling adds nothing. One table is drawn with the view's columns; rows, names and two-line label boxes are the same, so both views are the same height, and the E2E holds that.
- **D12. Column detail: a sheet, not inline.** Inline would push the page down and open under the table, often off screen. `ClueSheet` uses `Sheet`: title = `questionText(tag)`, category mark; for a region each answered animal's countries (all of `lands`, which is what proves a no as well as a yes); then `SourceEntries` with the column's pages, each once.
  - **Focus, in one effect, `Sheet` untouched.** `createPortal` into `document.body`. On opening: `inert` on every other child of `<body>` that isn't inert yet, then focus on the title, a `<span tabIndex={-1}>` passed as `Sheet`'s `title` node. On closing: those `inert`s off, then focus on the pressed button. Every other child, not only `<main>`: `next dev` adds `<nextjs-portal>` beside it. The button comes from the tap (D9), because Safari doesn't focus a tapped button.
  - **What that gives, tried with real Tab and Shift+Tab beside `<nextjs-portal>`:** focus goes round the sheet's controls and past the last one to the browser's own (`document.activeElement` is `body`), then back into the sheet; never to anything behind it. A native `<dialog>.showModal()` does exactly the same, so there is no key handling to write. With `inert` on `<main>` only, the dev portal's button is reached.
  - Escape, X and a tap on the backdrop close it, as in `Sheet` today. No exit animation.
- **D13. Widths.** 390: names get about 125 px, two lines at `text-xs`. 320: 288 - 216 - 18 leaves 54 px, so at `narrow` the table takes 8 px of the page's side padding each side (70 px): `narrow:-mx-xs` on a block `<div>` around the table, because a `w-full` table with it moves instead of widening. Names wrap with `hyphens-auto` and `[overflow-wrap:anywhere]` to three or four lines (`<html lang="en">` is set). No initials: with no photo beside them they'd mean nothing.
- **D14. Test hooks, part of the contract:** `data-clue-grid`, `data-view` on the switch, `data-tag` on column heads, `data-row`, `data-cell="yes|no|none"`, `data-legend`; `data-profile`, `data-category` + `data-asked`, `data-trait-tag`, `data-empty`, `data-trivia`; `data-clue-sheet`. Not `data-card` or `data-note`, which mean other things.
- **D22. Rest of Gemini's contract**, besides D9 to D14:
  - **Nothing that loads:** no images, links, effects or storage, and **no `font-data`**: chapter pages don't have that font, so drawing it is a request. Theme text only (`font-ui`, weights `regular`, `medium`, `heavy`), whose three files these pages already use.
  - Emoji tiles are `aria-hidden`; some faces are text (`x10`, `S`).
  - Icons, rings and edges at 3:1 or more: `neutral-7` or stronger, or `control-edge`. Never colour alone.
  - Theme classes only (`scripts/check-theme.mjs` says what it rejects), and only the words D9 names.

**Copy**

D15. Every new line is a `screenLines` id, so every chapter has it, and its text sits in the chapter's copy file like today's shared lines. None is about turtles, and none is factual. Gemini writes all texts.

| Id | Limit | Place |
|---|---|---|
| `compare.title` | 40 | Heading over the grid |
| `compare.board`, `compare.more` | 16 each | The two buttons |
| `compare.tap` | 44 | Hint: tap a clue for the question and its sources |
| `compare.yes`, `compare.no` | 8 each | Legend, and spoken in each cell |
| `compare.none` | 14 | Same, and an empty category on the card. Must not read as "no" |
| `compare.mystery` | 14 | On the mystery's row |
| `compare.countries` | 40 | Sheet: over each animal's countries, as the game's map divides them ("Indonesian New Guinea"). They follow its Red List page, but must not be called its words, nor "lives in": some are uncertain or extinct there |
| `compare.sources` | 24 | Sheet: over the citations |
| `profile.title` | 40 | Heading of the card |
| `profile.asked` | 14 | Mark on a category the board asked about |
| `profile.notes` | 24 | Over the notes |

Also for Gemini: the 66 trait labels as the card would say them ("Gives birth", "Over 20 years", "1–2 young"), to confirm or reword within the label's length. Any it rewords go in a small `TRAIT_LABEL` map that `traitLabel` reads first; none, no map.

**E2E and tests**

- **D16. Everything shown against the records, read a second way.** The E2E doesn't import `chapterCompare`, nor `proofOf` or `answerOf`; its own reader works on the API's raw rows, the chapter's data and the region map.
  - Asked cells: the chapter's hand-written `yes`. Others: a cited row holds the tag = yes; no row holds it and a cited row holds another value of the trait = no; else none. Regions: **no `country:` tag at all, or no citation for the Red List page = none**; `lands` and those tags agree = that answer; else none.
  - **Complete, not only correct,** so an empty view can't pass: the number of extra columns is what D4 allows (`min(4, ...)` of the traits that qualify, then of further systems, habitats and regions); each category on the card shows exactly the proved yeses; the notes are exactly the first fact and first clue that qualify (D6), word for word.
  - Extra columns also hold D4 as properties: not asked, no exclusive trait twice, at most one gap, both answers, unasked categories first; the same ones wherever the round shows.
- **D17. Where:** the three reviews as played, the twin's review, the three study reviews. Also:
  - equal height of both views; no name clipped;
  - `size:small` opened by Tab and Enter (its sheet must list the zoo and Wikipedia pages, F1). Focus on the title; then twice round with Tab and once back with Shift+Tab: `document.activeElement` is in the sheet or is `body` (the browser's own controls), never anything else, and each control of the sheet is reached; Escape; focus back on its button;
  - a region column by touch with its countries; after closing, a tap on the page works again;
  - credits include all shown pages; `checkFit` at 390×844 and 320×568 in both views and with the sheet open; axe with the sheet open; light and dark screenshots;
  - "Not on this board" on Pinta's card in round 1's study review.
- **D18. M29: a tap asks for nothing.** Everything comes from the pool already on the page, and the emoji are the system's.
  - The one request there would be is F8's font. `SourceEntries` gets `numberClass`, default `tabular-nums` in the page's own font; `SourceList`, the board's and the journal's way in, passes `font-data`, so those two look as they do. Chapter credits and the new sheet use the default.
  - `requests.mjs` already holds "review n asks for nothing" and opens the study reviews. Add to both: switch the view, open and close a column, open the credits.
  - Letters outside the loaded files would fetch one too (Latin Extended). None in the turtles' sheets, cards or notes; 3 of the pool's 633 citations have one, so a later chapter could.
- **D19. Failure modes, written into `tests/clueGame/chapterCompare.test.ts` before the code:**
  - V1 a yes or no that no cited page proves, in a cell or on the card: a `Proof` with no source, or one without a citation; a blank or missing sign read as no.
  - V2 a region where list and record disagree shown as yes or no; one for an animal with no countries on record (45, 49) read as no; one whose Red List page is missing or uncited (8).
  - V3 an asked cell that ignores `pages`, or loses that page; a page that counts though the animal has no record, the record says otherwise, or the page has no citation.
  - V4 asked columns out of order; the mystery not first; cells that don't follow their row.
  - V5 an extra column that was asked, mirrors an asked exclusive trait, repeats an exclusive trait, is constant, has two gaps, or is the fifth; a second habitat or region before another trait's first, or missing when there is room.
  - V6 an asked category before an unasked one; columns or notes that change with the mystery or the pool's row order.
  - V7 nothing qualifies: a crash instead of an empty list.
  - V8 the card lists an unproved trait, drops a proved one, or marks the wrong category.
  - V9 a note that is uncited, too long, a threat, a placeholder, there twice, or holds a key word; two facts though a clue qualifies; none left: a crash.
  - V10 a shown page missing from `shownSources`, listed twice, or without a citation.
  - V11 rows kept from one pool answer for another.
  - V12 (`chapters.test.ts`) an animal whose Red List page is missing, or has no citation, isn't reported.

**Budgets**

- **D20. Added height, at most:** 390 px: review +850, study +450. 320 px: review +1050, study +550. My line-by-line estimate is about 810 and 1010. In screens, before the added height and with all of it:

  | | Review 1 | Review 2 | Review 3 |
  |---|---|---|---|
  | 390×844 | 1.7 → 2.8 | 1.3 → 2.4 | 1.4 → 2.5 |
  | 320×720 | 2.2 → 3.8 | 1.7 → 3.3 | 1.8 → 3.4 |

  The button to the next round stays in view, so nobody has to scroll through. Over budget goes back to Gemini. Measured with `heights.mjs`, recorded next to Baseline; both rows go in the Summary.
- **D21. Time.** `checkChapter` must not rise above 30/126 ms; expect far less (prototype in Node: 18.5 to 2.4 ms). All three rounds' comparisons, which the home computes when it opens, take 6 ms there after the check, so the home gets faster too.

**Docs:** `CONTEXT.md` (Chapter review; new Clue grid and No record; Source gains the sheet), `AGENTS.md` (Chapters line), `docs/CLUE_MATCH.md` (review, code table, E2E), `docs/CONTENT_SOURCES.md#writing-a-chapter` (question pages and `lands` are now shown; a page named for an animal needs its record too; read `lands` again when an animal's `redList.url` changes; read the picked columns and notes).

### Step slices

1. Data: failure modes, then tests, D1 to D6, D8. No visible change.
2. Hand-off: folder and prompt (D9 to D15, D22). Copies only, no `.env`:
   - types and data: `chapterCompare.ts`, `Proof` and `Asked`, `questionMatch.ts` (labels), `clueFaces.ts`, `chapterCopy.ts`, the three rounds' real comparisons and the mysteries' profiles as JSON, the 66 trait labels;
   - components: `RoundReview`, `ReviewCards`, `ChapterCard`, `ChapterPage`, `EvidenceGrid`, `CategoryMark`, `Sheet`, the tile in `AnimalSheets.tsx` (lines 225 to 245);
   - design: `GUI.md`, `globals.css` (tokens, `.ev-grid`, `narrow`), `check-theme.mjs`, screenshots of today's reviews;
   - the owner's message and both reviews.

   Gemini replies with two files, the copy lines and the labels. Its raw reply stays in the state folder; nothing is committed to the app.
3. Wiring: copy ids and texts, `traitLabel`, both components, `RoundCompare`, `ClueSheet`, the book through the gate, credits (D7, `numberClass`), the twin's mark, in one commit (ids without texts fail `npm test`). Look at 390 and 320, both themes; measure. Design or wording faults go back to Gemini.
4. E2E and requests.
5. Docs.

**Left out:** photos in the grid, counts or percentages, a source number per note, a saved view, authored overrides for columns or notes, marking the look-alike's row, focus fixes in the board's own sheets.

### Rejected alternatives

- Cells from `proofOf` in the component: every region and two sizes would be blank (F2).
- `answerOf` without the book, regions worked out again from `country:` rows: a second copy of what the board plays by.
- `checkChapter` failing when fewer than four columns or no note qualify: closes a live chapter over a nicety.
- "One column per trait" by dropping only exact opposites: three values (young, size) still repeat a trait.
- Grid pages as extra `Facts` for `lineSources`: proves everything twice, and region pages aren't in the chapter's `sources`.
- Both tables drawn on top of each other to share height: double DOM for what equal rows already give.
- Field-guide lines on the card: full sentences, two or three lines each, over budget.
- Modeless `Sheet`: covers the grid wherever it's scrolled and leaves focus behind it.
- Native `<dialog>` for the sheet: same containment as D12, but as `Sheet`'s root it breaks the board's exit animations (a closed dialog isn't drawn); around `Sheet` it nests two dialogs, and Escape through `useEscapeKey` unmounts it unclosed, which loses the focus (probe).
- Wrapping Tab by hand in `onKeyDown`: `inert` already keeps focus in, and a trap would shut out the browser's own controls.
- `font-data` off all source lists: changes the board and the journal for a problem they don't have.
- Extracting a shared column header from `EvidenceGrid`: one line of markup in common; its functions are already shared.

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

Checked against code and `db/content` (read only; scratch scripts in `/tmp`, none in the repo). F1 to F7 are real: F1 re-run with `arch-check.ts` (both `size:small` pages `review:false home:false`), F2 `chapterRules.ts:142-157`, F4 `Sheet.tsx` has no focus code, F5 `globals.css:497` (`.ev-grid` sets letter spacing only), F7 `chapter.mjs:263-269`. The D4 picks match. Neither MUST-FIX shows on turtles today; both are wrong for chapters the same code will serve.

MUST-FIX:
1. **A region yes/no can rest on a page with no citation (D2, D8).** D8 checks only that `redlistUrl` exists ("all 117 have one"). Proof everywhere else means a cited page (`proofOf`, `chapterRules.ts:43`; C16). On `contentPool`, 1 of 117 has a Red List URL without a citation: id 8 Coastal Tailed Frog, `https://www.iucnredlist.org/species/54414/196332997` (`pool.citations[url]` undefined; citations exist only for pages a clue, fact or `extra` row cites with a complete entry, `pool.ts:91-99`). A frog chapter would open, and its region cells and credits would show the bare fallback (`SourceList.tsx:46-52`). Fix: `answerOf`'s region branch returns null unless `pool.citations[redlistUrl]`; D8's line becomes "no cited Red List page"; V12 covers both (missing, uncited).
2. **An animal with no `country:` tags at all must answer null for every region, not "no" (D2, D16, V2).** D2 says "agree" and doesn't say what a blank record is. The reference `arch-check.ts` reads it as agreement (`l === !!rec` gives `N`), and D16 has the same gap, so code and E2E could share the mistake. That breaks the brief ("a missing tag means no record, never no") and C6 (`chapterRules.ts:147-149`: "has no record"). Two live animals have no country tags: Livingstone's Flying Fox, Hispaniolan Solenodon. Fix: state it in D2 and D16; add to V2 "no countries on record read as no".

MISSED:
- **The region rule still exists twice**, which is what F2 set out to end: `answerProblems` reads `book.traits` regions (`chapterRules.ts:147-153`), `answerOf` (no `book` parameter) re-derives them from `country:` rows. Only the tests keep them equal.
- **Two picked columns need the same flag as point 6 (Radiated, coasts), and they show on every round 2 review:** "Southeast Asia?" is No for the Pig-nosed Turtle (`lands` `IDP`, `chapters.ts:229`; `regions.ts:135` puts Indonesian New Guinea in Melanesia). Its Red List page names Indonesia, which the game splits by its own rule (`docs/CONTENT_SOURCES.md:27`), so the credited page alone doesn't rule Southeast Asia out. And "In the sea?" is Yes for it (`system:marine`).
- **`traitLabel` makes about 66 new player-facing statements** (column label minus "?": "Gives birth", "Over 20 years", "1–2 young") that Gemini never sees, against the brief's copy rule.
- **The extra-column E2E properties pass with nothing drawn** (D16): an empty or one-column `more`, a card missing a proved trait, or one note where two qualify all satisfy "at most four, one per trait...".
- **Deviation from the brief not recorded:** "check in `chapterRules` that every yes and no has proof" is read as asked cells only (D8). The reasoning holds (extra cells come from `proofOf`, a check would be circular), but `Proof.sources` may be `[]` by type, so "proved by type" needs the invariant "never a `Proof` without a cited source" stated and tested (V1). Put the reading under Decisions.

SHOULD-CONSIDER:
1. One small region helper (listed and recorded answer for an animal and tag) used by both `answerProblems` and `answerOf`; messages stay, C4 to C8 unchanged. Also `answerOf(chapter, pool, tag, animal, question?)` instead of a made-up `{ tag, yes: [] }`.
2. E2E, from its own reader: shown extra columns = min(4, qualifying traits); the card shows every proved yes of each category; notes = the first two that qualify.
3. Hand-off folder is short of the brief's list and of what whole files import: add `chapterCompare.ts` and `Proof` (D1 isn't in "D9 to D15"), `ReviewCards`/`ChapterCard`/`RoundReview`, `CategoryMark`, `clueFaces.ts` and the tile at `AnimalSheets.tsx:232`, `questionMatch.ts`, `chapterCopy.ts`, `GUI.md`, the `narrow` variant and what `check-theme.mjs` rejects. State in the contract: heading level as a prop (h2/h3), emoji `aria-hidden` (some faces are text: `x10`, `S`), a fixed two-line label box (D11's equal height depends on it), `lang` for `hyphens-auto`, icons at 3:1 (neutral-7 or `control-edge`). Give Gemini the derived trait labels to confirm or reword.
4. Read what the rules picked before shipping, and record it like D4's table: the 15 cases' notes (Pancake's two and Spiny Hill's first are about trade and decline; Yangtze's is "A giant turtle lived for decades in Hoan Kiem Lake..."), plus the two columns above, in the Summary and the owner's handoff item. In the region sheet, `compare.countries` must not say the page "names" these countries: the list holds the game's units ("Indonesian New Guinea", "Central African Rep."). Add `round.note`'s words to the note filter when the note is about the mystery.
5. D20 gives only the 390 result. At 320×720 review 1 becomes 1412 + 1050 = 2462 px, 3.8 screens: record it beside the 2.8, since the owner judges on a phone.

Sound as designed: `answerOf` for non-region cells keeps C4 to C8 (same `proofOf ?? pages` order as `chapterRules.ts:154`); D3 (tests build new pool objects, `chapters.test.ts:108-116`); region "no" needing both `lands` and the record; D12's portal and `inert` (React 18: set on the node, as planned); M29 (no fetch, system emoji, `requests.mjs:516` already holds reviews to nothing). Nothing to cut.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **D2, D8 — Uncited region answers.** Require a cited Red List page for every region proof. Species 8 has a URL without a citation. Missing proof must produce “no record” and block an asked question.
2. **D2, D16 — Missing country records.** Animals without country tags must return “no record” for every region. Otherwise absent data can become a false negative. Species 45 and 49 demonstrate this case.
3. **D2 — Duplicate region rules.** Share one region decision function between chapter validation and comparison. Separate derivations violate DRY and allow displayed answers to diverge from validated answers.

SHOULD-CONSIDER:
1. Bind authored `lands` to its source assessment URL so updated assessments cannot silently inherit stale country lists.
2. Require every `Proof` to contain at least one cited source.
3. Derive credits from the same comparison and profile objects rendered on screen.
4. Verify E2E completeness of qualifying columns, profile traits and notes, including missing results.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **D2 — `question.pages` fallback in `answerOf` bypasses record verification and citation checks** (`plans/2026-12-26-cc-review-compare.md:155-159`, `src/clueGame/chapterRules.ts:43-49,144-156`, `src/clueGame/chapters.ts:26`). `proofOf` returns `null` both when an animal has no record (`tagOutcome === 'unknown'`) and when its record exists but lacks a cited source. Falling back directly from `proofOf === null` to `question.pages[animal]` using `question.yes.includes(animal)` lets `answerOf` turn a missing tag into `"no"`, override a contradicting uncited record, or return a `Proof` whose URL is absent from `pool.citations` — violating the brief ("A missing tag means 'no record', never 'no'. Every fact a player reads needs a source") and V1. Require the `pages` fallback in `answerOf` to verify both that the animal's own rows yield a non-`unknown` `tagOutcome` matching `question.yes.includes(animal)` and that `pool.citations[url]` exists.
2. **D12 — `ClueSheet` modal focus and Tab containment fail as designed against `Sheet` and `next dev`** (`plans/2026-12-26-cc-review-compare.md:214,246`, `src/components/clueGame/Sheet.tsx:14,22-35`, `src/pages/_document.tsx:12-15`, `scripts/e2e-fresh.mjs:40`, `scripts/e2e.mjs:462-463`). Two coupled issues with "without touching `Sheet`" and "sets `inert` on `<main>` and focuses the title":
   - `Sheet.tsx:28` renders `<h2 id={titleId}>` with no `tabIndex={-1}` or ref, so programmatic focus on the heading silently fails unless `Sheet` exposes heading focusability (as `StepHeading.tsx:8` does) rather than focusing an inner `<span>`.
   - `<main>` (`src/components/chapter/ChapterPage.tsx:18`) sits inside `#__next`, while `npm run e2e:fresh` runs `next dev` (`scripts/e2e-fresh.mjs:40`), which mounts `<nextjs-portal>` directly on `document.body` outside `<main>` (`scripts/e2e.mjs:462-463` hides it only during screenshots). Setting `inert` only on `<main>` leaves `<nextjs-portal>` (and any other `document.body` sibling) focusable and provides no Tab wrap-around, so Tab escapes the dialog and breaks D17 ("Tab staying inside") and WCAG 2.2 AA modal containment.
   - Fix: support title focus on `Sheet`, inert all non-portal `document.body` siblings (removing `inert` before restoring trigger focus on close), and wrap Tab/Shift+Tab inside the sheet via `Sheet`'s existing `onKeyDown` prop (`Sheet.tsx:14,24`).
3. **D12, D18 — Opening `ClueSheet` on `/review/` violates M29 / zero-request invariance via lazy `font-data` loading** (`plans/2026-12-26-cc-review-compare.md:214,247`, `src/components/clueGame/SourceList.tsx:43`, `src/styles/globals.css:54-65`, `scripts/e2e/requests.mjs:360,408-416,466-524`). Non-board chapter screens (`Primer`, `RoundReview`, `ChapterHome`, `FinalMatch`) render no visible `font-data` (`Open Runde`) text — `SourceEntries` only sits inside closed `<details data-credits>` (`ChapterCredits.tsx:14-22`), so `OpenRunde-Regular.woff2` is never fetched on `/review/` (`requests.mjs:360,504` confirms fonts load only on boards). Opening `ClueSheet` renders visible `<SourceEntries>` (`SourceList.tsx:43`), causing Chromium to send `GET /fonts/open-runde/OpenRunde-Regular.woff2` on `/review/` — leaking the tap as a network request and failing `requests.mjs:524` once D18 opens a column there. Similarly, if Gemini uses `font-data` in `ClueGrid` or `MysteryProfile`, loading `review 1–3` breaks `noBoardPage` (`requests.mjs:408-416`) and falls back on characters outside Open Runde's 21-glyph subset (`globals.css:54-65`). Avoid `font-data` in `ClueSheet`/chapter `SourceEntries` (use `font-ui` + `tabular-nums`) and explicitly forbid `font-data` in Gemini's hand-off contract.

SHOULD-CONSIDER:
1. **Sort `D6` facts by `id` (profile order), not `pool.facts` order:** `poolFromRows` (`src/clueGame/pool.ts:116`) sorts `facts` alphabetically by `category` (`behavior` before `key_fact`), unlike `animalsFromPool` (`src/clueGame/questionMatchContent.ts:183`), which restores profile order via `id`. Using `id` (or `key_fact` first) keeps headline trivia ahead of alphabetical `behavior` entries; also extend `V6` to assert note order is insensitive to pool row order.
2. **Relax `D4` prefix deduplication for `COMPLETE_PREFIXES` as a fallback:** Step 4 ("one column per prefix") prevents mirror columns on `EXCLUSIVE_PREFIXES`, but hard-dropping a second `habitat:*` or `region:*` column can leave future chapters with fewer than 4 extra columns even when independent habitats/regions qualify. Prefer unique prefixes first, then allow additional `COMPLETE_PREFIXES` tags to fill up to 4.
3. **Specify a block wrapper for the `narrow` bleed (`D13`):** Putting `-mx-xs` on a `w-full` `<table>` shifts it without widening it and triggers `misfits` sideways overflow; note in Gemini's layout contract that `narrow:-mx-xs` belongs on a wrapper `<div>` around the table.
4. **Mark the off-board twin on study reviews (`D1`, `D9`):** `ChapterCard.tsx:59` renders `primer.offBoard` only for `stage === 'primer'`, so `ChapterHome`'s Round 1 study review shows 6 animal cards above a 5-row grid with no cue explaining why Pinta is omitted.
5. **Filter placeholders and exact duplicates in `D6`:** Guard `profileOf` notes with `isPlaceholderText` (`src/clueGame/pool.ts:130`) and deduplicate text across `pool.facts` and untagged `pool.clues` so future profiles cannot surface placeholder or repeated lines.

## Revision notes

One line per item. Nothing was wrong enough to reject among the MUST-FIX; where the fix differs from the one proposed, it says so.

**Fable, MUST-FIX**
- 1 cited Red List page: adopted → D2 (null), D8 (`has no cited Red List page`), V2, V12, D16.
- 2 no countries on record: adopted → D2 step 1 (the book holds no region then), D16, V2.

**Fable, MISSED**
- Region rule twice: adopted → D2, `recordedAnswer` + `listedAnswer`, both used by check and grid.
- Pig-nosed's two columns: kept (the game's own map rule and record, as on every board), flagged → D4, Decisions; the sheet's countries show why.
- Trait labels unseen by Gemini: adopted → D5, D15, slice 2.
- E2E passes with nothing drawn: adopted → D16 "complete".
- Unrecorded deviation, `Proof.sources` can be `[]`: adopted → D1 invariant, V1, Decisions.

**Fable, SHOULD-CONSIDER**
- 1 region helper, no made-up question: adopted → D2 (`Asked`: a tag alone is enough).
- 2 E2E completeness: adopted → D16.
- 3 hand-off folder and contract: adopted → slice 2, D9 (`level`), D10 (label box), D22; `lang` not needed, `<html lang="en">` is set.
- 4 read the picks: adopted → D6 table; result: one fact + one clue instead of two facts. `compare.countries` wording → D15. Note words in the filter: adopted for every animal of the round, simpler → D6.
- 5 result at 320 px in screens: adopted → D20.

**Astra**
- MUST-FIX 1, 2, 3: as Fable 1, 2 and the region rule → D2, D8.
- SHOULD 1 bind `lands` to an assessment URL: rejected. A stale list can't make a wrong yes or no, since the cell also needs today's record; what's left is an outdated country name in a sheet. Binding costs a URL per animal in every chapter, and would close a live chapter whenever a content build ships a new assessment before the code. A line in the docs instead.
- SHOULD 2 every `Proof` cited: adopted → D1 invariant, V1.
- SHOULD 3 credits from the drawn objects: adopted → D1 (`shownSources` takes them), D7.
- SHOULD 4 E2E completeness: adopted → D16.

**Gemini**
- MUST-FIX 1 `pages` bypasses record and citation: adopted → D2 steps 1 and 3, V3. Floreana and Yangtze keep their pages. In the check a question on an animal without a record closes the chapter with the same first line as today; "nothing proves..." can now follow it.
- MUST-FIX 2 focus: adopted in part → D12, D17. Real: `<nextjs-portal>` is reached with `inert` on `<main>` only (probe), so every other child of `<body>` gets it. Not adopted: a Tab wrap in `onKeyDown` (the probe shows it isn't needed) and a change to `Sheet` (its `title` takes a node that can hold the focus). F4 stands for the board's sheets.
- MUST-FIX 3 font: adopted → F8, D18, D22. Opening the credits fetches that font already today (probe), so the fix sits in `SourceEntries` and covers both; board and journal keep `font-data`.
- SHOULD 1 facts by id: adopted → D6, V6.
- SHOULD 2 further habitats and regions as fallback: adopted → D4 step 4, V5 (58% of random family boards would fall short without it).
- SHOULD 3 wrapper for the narrow bleed: adopted → D13.
- SHOULD 4 off-board twin: adopted → D9 (`ChapterCard`), D17.
- SHOULD 5 placeholders and repeats: adopted → D6, V9 (none in the pool today).

## Steps

Before a step, read the Brief, the F and D items it names, and its own text. Letters in brackets, like (Q), are commands under Verification. Every step ends with (Q) green, its box ticked, a Log line, and one commit of code and plan, pushed. An E2E run is saved with (A), which replaces the one before. D19 is the failure list the unit tests need before any code; there is nothing to add to it.

**Order.** S1 makes the types and data all the rest uses. S2 asks Gemini early, so an outage shows while S3 and S4, which need nothing from it, are still open. The review itself changes in S5.

**If Gemini is unavailable** (S2, S6): `agy` exits non-zero, or `.status` isn't `SUCCESS`. Take S2's uncommitted edits out of the tree, keep `$S/gemini/`, leave the box open and log the reason. Then do the next open step that doesn't need it: S3 and S4 while S2 is open; S7 to S9 while S6 is. The next session tries Gemini again first. When only steps that need it are left: a handoff item (expired login: as `critter-ai` run `agy`, then the browser link and code) and `MISSION_BLOCKED`. Claude never writes a component or a line in its place.

- [x] **S1 · One answer rule, and the comparison.** D1 to D6, D8, D19, D21. No change a player can see.
  - Files: `src/clueGame/chapterRules.ts` (`Asked`, `answerOf`, `recordedAnswer`, `listedAnswer`, `rowsOf` kept per pool, `oncePerUrl` exported, D8's line); new `src/clueGame/chapterCompare.ts`; `src/clueGame/questionMatch.ts` (`traitLabel`: the column label without "?", no map yet); new `tests/clueGame/chapterCompare.test.ts`; `tests/clueGame/chapters.test.ts` (V12 only).
  - Tests first: D19's V1 to V11 as the new file's header, V12 in the list of `chapters.test.ts`, then the tests. Give the four new functions stubs that throw: one missing export breaks the bundle of the whole `npm test`. See the new tests fail, `npm test > $S/s1-red.log` (V11 can pass before D3), then write the code.
  - The prototype (`$S/scripts/revision/chapterRules.patch`, `chapterCompare.ts`) may be used once the tests are red. Its `notesOf` is exported only for its probe: keep it private.
  - `$S/scripts/picks.ts`, run with `node $S/scripts/run.mjs`: prints the columns of the 3 rounds and the notes of the 15 cases, and writes all three comparisons and the 15 profiles to `$S/gemini/in/compare.json` for S2.
  - Checks: (Q) with C1 to C22 not edited; the printout equals the tables in D4 and D6; (C); (D), because D8's new line could close the chapter on CI's copy; (E) `chapter` with (T): `checkChapter` under 30 / 126 ms.
  - Done as written. Added: `tests/clueGame/chapterFixtures.ts`, the helpers both chapter tests need, moved out of `chapters.test.ts` (C1 to C22 themselves untouched). V5 and V6 also run on boards of five neighbours from the whole pool, where the picker's second half (further habitats and regions) is needed. For quick loops: `node $S/scripts/one-test.mjs tests/clueGame/chapterCompare.test.ts` (4 s; the whole `npm test` takes 80 s). `picks.ts` holds its printout to D4 and D6 itself.

- [x] **S2 · Gemini writes the two components and the words.** D9 to D15, D20, D22; the brief's "Gemini helps implement". Needs S1. Nothing draws them yet.
  - Files: new `src/components/chapter/ClueGrid.tsx` and `MysteryProfile.tsx` (Gemini's, whole); `src/clueGame/turtles.copy.json` (its 13 lines); `src/clueGame/chapterCopy.ts` (the 13 ids of D15 in `screenLines`, limits and places by Claude); `questionMatch.ts` (`TRAIT_LABEL`, only if it rewords a label).
  - First load the `dataviz` skill (the brief asks; if this session doesn't list it, say so in the Log) and read `.agents/skills/graphical-ui/SKILL.md`: what they say of tables, states and contrast goes into the contract.
  - **Folder** `$S/gemini/in/`, copies only: everything Step slices 2 lists, with `chapterCopy.ts` as edited here, `compare.json`, the 66 labels as `traitLabel` gives them, and today's reviews (`20-chapter-review-*.png` and `21-chapter-home-review-*.png` from `$S/step-e2e/`). `grep -rlEi 'DATABASE_URL|postgres(ql)?://|api[_-]?key' $S/gemini` must print nothing.
  - **Prompt** `$S/gemini/prompt-1.txt`, under 120 KB (one shell argument holds 128 KB at most). Inline: who plays (as in `cc-turtle-badge/copy/prompt-1.txt`), both signatures, D10, D11, D13, D14, D20, D22, D15's table with each id's place and limit, and the 66 labels. The rest by absolute path, **every file by its full name**: Gemini's read tool can't list a folder and missed files on 2026-12-26. Reply format: blocks that each start with a line `=== ClueGrid.tsx`, `=== MysteryProfile.tsx`, `=== copy.json` (13 ids), `=== labels.json` (only reworded ones, else `{}`), `=== notes` (files read, choices made); whole files, no code fences.
    ```
    cd "$S/gemini/in" && agy -p "$(cat ../prompt-1.txt)" --output-format json --model gemini-4-neon-high --mode plan --add-dir "$S/gemini/in" </dev/null > ../reply-1.json 2> ../reply-1.err; echo "exit $?"; jq -r .status ../reply-1.json
    ```
  - **Save as written:** `$S/gemini/save.mjs <n>` cuts `.response` at the markers into `$S/gemini/out-<n>/`, byte for byte, and copies the files, lines and labels into the repo.
  - **Accept when:**
    - all five blocks are there; exactly the 13 ids; labels only for tags in `COLUMN_LABEL`, none longer than its column label without "?";
    - read each line where it will stand: `compare.none` can't be taken for "no"; `compare.countries` says neither "names" nor "lives in" (D15); no line speaks of turtles or states a fact;
    - no `<img`, `href`, `useEffect`, storage, `font-data`, literal colour, or words typed into the JSX;
    - `$S/scripts/render.tsx` (`renderToStaticMarkup` on the real data; the bundle needs `jsx: 'automatic'`), for all 15 cases and the 3 without a mystery: 5 rows, 4 `<col>`s, both views, each cell's state right, every hook of D14 that belongs to the two;
    - (Q), whose copy tests hold ids, limits and plain text.
  - **What fails:** Claude may fix only what stops types, lint, tests or accessibility. Each fix goes into `$S/gemini/fixes.md` with its reason, and `diff -u $S/gemini/out-<n>/<file> src/components/chapter/<file>` must show nothing else. The words are never edited. Anything else goes back in `prompt-2.txt`, same command: the fault, the reason, the file as it stands.
  - Done in two rounds, so S6 has one left. In the app: Gemini's files as in `$S/gemini/out-2/`, its lines and labels as in `out-1/`; no fix by Claude (`fixes.md`). Round 2 was for three faults of layout: marks up to 3 px off the middle of their cells; 12 of the 66 labels under 2 px from the edge of their button; "Not on record" 2 px under its category's line.
  - Instead of `render.tsx` (static markup): `$S/scripts/render/both.sh` draws the two in Chrome with the app's own CSS, both widths side by side (22 s), and holds the 18 cases to D9 to D14, the heights to D20, all 66 labels to their column, and runs axe in both themes. Pictures: `$S/gemini/shots/`. S6 can use it after any change to them.
  - For Gemini to read a file, it must lie in `$S/gemini/in/`: headless `agy` refuses any other path and then replies with nothing, though `.status` says `SUCCESS`. For the next round, the brief is there as `brief.txt`.

- [x] **S3 · What needs no new words: the font, and Pinta's mark.** F8, D18 (`numberClass`), D9 (`ChapterCard`). Needs nothing from S1 or S2.
  - Files: `src/components/clueGame/SourceList.tsx`, `src/components/chapter/ChapterCard.tsx`; `scripts/e2e/requests.mjs`, `scripts/e2e/chapter.mjs`.
  - Checks first, seen failing in one (E) `chapter,requests` (output to `$S/s3-red.log`):
    - `requests.mjs`, `playMatch`: open the home's credits beside the study reviews. Today that asks for `OpenRunde-Regular.woff2`. Only a page that has shown no board can catch this.
    - `chapter.mjs`: on the home, "no mystery" expects `card.label === null` on every card. Now Pinta has `primer.offBoard` in round 1's review, all others none; the same in `checkReview` when the twins stand framed among the others.
  - Then the code. Checks: (Q); (E) `chapter,requests` all pass.
  - Done as written. The label checks are now one of their own on each review (`marksOn` and `offBoardIn` in `chapter.mjs`), read from the round's `twins`.

- [x] **S4 · The E2E's own reader of the records.** D16. Needs S1 for the comparison only. No change to the app.
  - File: new `scripts/e2e/chapterRecords.mjs`, pure: from the pool as the API sends it, the chapter, a round and a mystery (or none), what the review must show: rows; the board's columns with each cell and its pages; the extra columns that qualify and how many must show; each category's proved traits and whether it was asked; the notes; all pages.
  - Write it from D4, D6 and D16, **without opening `chapterCompare.ts` or `answerOf`**: it is worth something only as a second reading. Through `importSrc` it may read `chapters`, `questionMatch` (labels, categories), `regions`, `traits`, `isPlaceholderText`, `isHandWrittenClue`.
  - `$S/scripts/reader-check.mjs` compares it with `compareRound` and `profileOf`: the 15 cases and 3 studies on the live pool; then on `db/content` 200 random boards of one family (as in `scripts/revision/further-columns.ts`), and pools with a record gone, a row uncited, no countries (45, 49), an uncited Red List page (8). Where they differ, the D text says which is wrong. If the app is, add the way it failed to the list in `chapterCompare.test.ts` and a failing test before the fix.
  - Checks: (Q); `reader-check` prints 0 differences and how many cells, traits and notes it compared.
  - Done, with these differences. The session had read `chapterCompare.ts` and `answerOf` before this step's text, so a fresh subagent wrote the reader from D1, D4 to D7 and D16 alone (`$S/reader/spec.md`), told not to open either; it reports it didn't. The reader names the extra columns themselves, in order, not only how many: D4 fixes them, and equal is the stronger check.
  - `reviewRecords({ chapter, pool, round, mystery, src })`; `src` = the modules `questionMatch`, `regions`, `traits`, `pool`, `profiles` from `importSrc`. 50 to 70 ms a review.
  - The comparison is `$S/scripts/reader-check.ts`, in two halves side by side (1 min): `HALF=1 node $S/scripts/run.mjs $S/scripts/reader-check.ts`, and `HALF=2`. Live pool as fetched: `$S/reader/live-pool.json`. Only two families have five animals, so all 200 family boards come from those; 120 more mix 8, 45 or 49 with other animals.
  - Not covered, because D16 trusts the hand-written `yes`: where a changed pool closes the chapter (80 of 286), its asked answers aren't compared; nobody sees them.

- [x] **S5 · Put them on the screens.** D7, D9, D12, D2 (last point). Needs S2 and S3.
  - Files: new `RoundCompare.tsx`, `ClueSheet.tsx`; `useChapter.ts`, `ChapterGate.tsx`, `ChapterPlay.tsx`, `ReviewScreen.tsx`, `RoundReview.tsx`, `ChapterHome.tsx`, `ReviewCards.tsx`, `ChapterCredits.tsx`, all in `src/components/chapter/`.
  - One comparison and one profile per screen, in `useMemo`, handed as the same objects to `ReviewCards` and `ChapterCredits`. `Sheet.tsx` isn't touched. `scripts/modal-probe.mjs` in `$S` shows what the focus must do.
  - Checks: (Q); (E) `chapter,requests`, every existing check still passes (its axe and fit runs now take in the grid and the card); by hand on `next dev`: a column's sheet opens, Escape closes it, focus is back on its button, on a review and on the home.
  - Done as written. `ReviewCards` takes the profile instead of the mystery's name, so the two can't differ. `ClueSheet` has two hooks beyond D14: `data-clue-sheet` holds the tag, `data-lands` the animal of each country list.
  - "By hand" is `$S/scripts/wired.mjs <repo> <base> <shots dir>` on a running `next dev` (20 s): Enter on a column, Tab 10 times each way, Escape; a size and a region on review 1, a region on the home.

- [x] **S6 · Look, measure, and send faults back to Gemini.** D10, D11, D13, D20, D22. Needs S5.
  - On a production build, port 3100: (H), and `$S/scripts/look.mjs` (new) into `$S/shots/`: the three reviews and the twin's, both views, the three study reviews, the sheets of `size:small` and of a region; 390×844 and 320×720; light and dark.
  - Look at every shot. Yes, no and no record told apart at a glance and without colour; the mystery's row plain to see; names whole; labels on two lines; nothing cramped, cut or doubled; each line right where it stands; `GUI.md`'s rules (`.agents/skills/graphical-audit/SKILL.md`).
  - Faults of design or wording, or a height over D20: back to Gemini as in S2, with the shot's path and the reason. At most three rounds with S2's; then the best version that passes every check stays, and what is left goes under Decisions.
  - Record the heights as new rows in Baseline's table, with the date.
  - Checks: (Q); (H) within its limits; (E) `chapter` if a component changed.
  - Done; nothing goes back to Gemini, so its files and words stay as S2 left them and its third round isn't used. Measured on every shot too: no label or name cut, column heads equally tall, both views equally tall.
  - One fault, not Gemini's: `ChapterPage`'s scroller wasn't `relative`, so the cells' hidden words were placed on the page, which grew to 3933 px on the home with the reviews open; a focus or `scrollIntoView` could then scroll the whole screen away, with no way back by touch. Fixed there, and `checkFit` now holds that only the scroller scrolls.
  - `look.mjs <repo> <base> <shots dir> <light|dark>`: 27 s with both themes side by side; `look-*.png` are its contact sheets. `outer.mjs`: whether the page scrolls behind its scroller.

- [x] **S7 · E2E: what a review shows is what the records say.** D16, D17, D11, D14. Needs S4 and S5.
  - File: `scripts/e2e/chapter.mjs`: `compareOn(tab, scope)` reads the screen by D14's hooks, `checkCompare(tab, label, round, mystery)` holds it to `chapterRecords.mjs`.
  - Where: the three reviews as played (part 1), the twin's review (part 2), the three study reviews (part 5, without mystery or card).
  - What: a real `<table>` with its heading's name; rows and their order, the mystery's mark on the first only; the board's four columns as asked, with label and face; each cell's state **and spoken word**, in both views; the extra columns equal to the reader's, which holds number and D4's properties, the same ones wherever a round shows (don't assert "unasked categories first" over all four: D4 step 4 puts a further habitat or region after every trait's first); the legend's three states in both views; the five categories in order, asked marks, exactly the proved traits, "no record" where empty; the notes word for word; the credits hold every page shown; both views equally tall; no name clipped; one `aria-pressed` button at a time.
  - Prove it can fail: four faults in the app at once (a cell flipped, an extra column gone, a trait gone from the card, the second note gone); each is reported by a check of its own. Take them out again and name the checks in the Log.
  - Checks: (Q); (E) `chapter`.
  - Done as written. Beyond it: each cell's shape is matched to the legend's own, and height and clipping are held at 320 px too. The home's "tap the summary to close" now scrolls to it first, since the comparison leaves the page scrolled.
  - Faults: `bash $S/scripts/fault-run.sh` (25 to 40 s, needs `src` clean) puts them in, plays only the twin's review, review 2 and the home, and takes them out again. S8 can add its two in `fault-run.py`.

- [x] **S8 · E2E: the sheet, keyboard, fit, looks and requests.** F7, D12, D17, D18. Needs S5 and S7.
  - Files: `scripts/e2e/chapter.mjs`, `scripts/e2e/requests.mjs`.
  - Keyboard, in a context of its own with nothing beside it: `size:small` in review 1 by Tab and Enter; its sheet has the full question, the zoo page and the Wikipedia page; focus on the title; Tab and Shift+Tab as D17 says; Escape; focus back on the column's button. The switch by keyboard too.
  - Touch: a region column; each answered animal with all its countries; closed by X and by the backdrop; then a tap on the page works.
  - `misfits` takes in the open sheet, its citation links exempt as in the credits. `checkFit` on reviews and home in both views and with the sheet open; axe on both views and the sheet, light and dark.
  - Screenshots, in light and dark: `23-chapter-compare-<review>-<board|more>-<390|320>-<theme>.png`, `23-chapter-profile-<review>-<theme>.png`, `23-chapter-sheet-<size|region>-<theme>.png`, `23-chapter-home-compare-<review>-<theme>.png`.
  - `requests.mjs`: on `review 1` and `review 2` of `play`, and on the home in `playMatch`: switch the view, open and close a column, open the credits; each asks for nothing (name the new steps so that the "asks for nothing" pattern takes them in).
  - Prove it can fail: `inert` on `<main>` only, and `font-data` back in the sheet; both reported, then out again.
  - Checks: (Q); (E) `chapter,requests`.
  - Done as written. Beyond it: on the three reviews every column's sheet is opened (24), held to the records (question, countries, pages with their citations) and to the fit at both widths; axe runs on two sheets a review. The home's sheet is opened in round 1's review. The 320 px screenshots are 720 px high, so a whole grid fits.
  - Faults: `bash $S/scripts/s8-fault-run.sh` (35 s, needs `src` clean; all it reported: `$S/s8-red.log`; the console prints each kind of failure once). `node $S/scripts/contact.mjs . $S/step-e2e $S/shots` puts the 40 pictures on four sheets, `s8-*.png`.

- [x] **S9 · Docs, and the script that plays the production build.** Needs S5. Wording of the screens only by id, since Gemini's lines may still change.
  - Files: `CONTEXT.md`, `AGENTS.md` (Chapters line), `docs/CLUE_MATCH.md`, `docs/CONTENT_SOURCES.md#writing-a-chapter`, each as the Architecture's "Docs" says; `.claude/skills/playtest/SKILL.md` section 4 (the review now has the grid and the card; to judge: can a reader tell "no" from "no record").
  - `$S/live-run.mjs`, from `agent-state/missions/cc-turtle-badge/live-run.mjs`: point `WORKTREE` here and add, with the 12 questions' yes lists written out by hand from `chapters.ts` and the extra columns from D4's table: on each review the grid's rows, both views' columns and cells, five categories, at least one note; a sheet opened and closed by touch, with its citations; the same grid in the three study reviews; and, in a tab that has shown no board, switch, sheet and credits ask our server for nothing.
  - Checks: (Q); (H) for its server, then (P) all `OK`; no doc names a file, id or function that isn't there.
  - Done as written. `live-run.mjs` opens two sheets a review (one per view, closed by its X and by a tap above it) and also holds the card to the grid. It plays in two browsers side by side, 74 s: the player, and one who only studies the reviews and follows old links. Screenshots: `$S/live-run/<host>/`.

- [x] **S10 · The full Verification,** in its order, on the commit Astra will review. Failures are fixed first; a fix bigger than this session becomes a step before this one. Then the mission's own units follow: Astra's code review, its fixes, Summary, Release. If one of them changes `src`, `scripts` or `tests`, the Verification runs again on the final commit (mission rule 7); if not, this run stands.

- [x] **S11 · Column labels whole under WCAG 1.4.12 text spacing.** Astra's code review, MUST-FIX 1 and SHOULD-CONSIDER 2.
  - Seen (`$S/spacing-probe.log`, production build, study reviews): with the spacing, 18 labels are cut at 390 and at 320 ("In fresh water?" needs 54 px of 32; "Australia/NZ?" is 67 px wide in 54). Without it, none.
  - First the check, seen failing: in `scripts/e2e/chapter.mjs`, `gridOn`'s `cut` is also read with line height 1.5, letter spacing .12em and word spacing .16em on everything, in both views at 390 and 320; the style is taken out again. No name or label cut, no sideways scroll. Equal height of the views is held at normal spacing only.
  - Then `ClueGrid.tsx`, the label's `<span>`: no `line-clamp-2`, no fixed `h-[…]`; keep `min-h`, add `hyphens-auto [overflow-wrap:anywhere]`. As CSS in the probe: nothing cut in either case, and heights at normal spacing unchanged to the pixel. The board's `EvidenceGrid` stays clamped (owner's exception).
  - An accessibility fix, so Claude's to make: write it in `$S/gemini/fixes.md` with the diff to `out-2/`.
  - Checks: (Q); (E) with `chapter`, (A) as `step-e2e`; (H) heights as in S6.
  - Done as written.
- [x] **S12 · The E2E's reader drops a repeated note before it picks two.** Astra's code review, MUST-FIX 2.
  - Seen in the code: facts `Same.`, `Fact B.` and clues `Same.`, `Clue B.` give `Same.`, `Fact B.` in the app (as `chapterCompare.test.ts` V9 holds it), but only `Same.` in `cardNotes` of `scripts/e2e/chapterRecords.mjs`. No committed animal has it; a later profile would fail the E2E for nothing. The app doesn't change.
  - First the case, seen failing, in `$S/scripts/reader-check.ts` (V9's own rows); then `cardNotes`: the first fact, the first clue, then the rest in order, each text once, two at most.
  - Checks: `reader-check.ts` in full, 0 differences; (Q); (E) with `chapter`, (A) as `step-e2e`.
  - Done as written. The check has six such cases, not one: repeats across the two kinds, within one, and nothing but repeats.
- [x] **S13 · The full Verification again, on the final commit** (S10; S11 and S12 changed `src` and `scripts`), then the Summary and `status: done` (mission rule 7).

## Verification

E2E first. No unit test is written after its code. One heavy job at a time (2 CPUs). From the repo root, with:

```
S=/srv/critter-ai/agent-state/missions/cc-review-compare; export CHROME_PATH=$HOME/.local/bin/chrome-nosandbox
```

- **(E) E2E.** Bash timeout 2 700 000 ms. All parts about 25 min; `chapter` 4 to 6, `requests` 3 to 4. The final run has no `E2E_PARTS`. Seed 7 is the default, so the same command repeats the run.
  ```
  E2E_PARTS=chapter npm run e2e:fresh > /tmp/crc-e2e.log 2>&1; echo "exit $?"; tail -25 /tmp/crc-e2e.log
  ```
  Good: exit 0 and "n/n checks passed" (Baseline, all parts: 2105). Without that line the server failed: `tail .next-e2e/server.log`.
- **(A) Save the run,** as `step-e2e`, the final one as `final-e2e`; never more than these two folders. Under 1.5 GB free (`df -h /`): delete `.next-e2e`, `.test-dist` and `e2e-artifacts/*` first.
  ```
  name=step-e2e; run=$(ls -1d e2e-artifacts/*/ | tail -1)
  rm -rf "${S:?}/${name:?}" "${S:?}/baseline-e2e" && mkdir -p "$S/$name" && cp -r "$run". "$S/$name/" && cp /tmp/crc-e2e.log "$S/$name/run.log"
  ls -1d e2e-artifacts/*/ | xargs -r rm -rf
  ```
  After the final run, also `rm -rf "$S/step-e2e" "$S/shots"`.
- **(T) Times,** medians of 3. `checkChapter` must not rise above Baseline, 30 / 126 ms (D21). Page loads are recorded against 2120 / 3912 (board) and 622 / 1518 (primer); a rise of more than a quarter on a second run alone needs its cause.
  ```
  node -e 'const c=require(process.argv[1]).chapter;console.log({board:[c.load.median,c.load.throttled.median],primer:[c.primerLoad.median,c.primerLoad.throttled.median],checkChapter:[c.checkChapter.x1.median,c.checkChapter.x4.median]})' "$S/$name/report.json"
  ```
- **(Q)** `npm run typecheck && npm run lint && npm test -- --test-concurrency=2`: exit 0, 0 failed, 1 known `todo`, more than Baseline's 416 passed. The same tests sooner: `bash $S/scripts/test-queue.sh` (two workers, slow files first); typecheck and lint side by side before it take 18 s.
- **(C)** `npm run content -- check`: exit 0, 0 errors, turtles 11 animals, 3 rounds, 0 problems. It only reads, but from the live database: never run `build`.
- **(D) The same on CI's copy:** the guarded command (D) in `plans/2026-12-25-cc-turtle-badge.md`, Verification, as it stands there (it never prints an address). Same result.
- **(H) Production build and heights.** Leave the server up for (P), then `fuser -sk 3100/tcp`.
  ```
  ss -ltn | grep -q ':3100 ' && echo 'port 3100 busy'
  npm run build > /tmp/crc-build.log 2>&1; echo "build exit $?"
  (setsid npx next start -p 3100 > /tmp/crc-serve.log 2>&1 &)
  timeout 60 bash -c 'until curl -sfo /dev/null http://localhost:3100/api/places/; do sleep 1; done'
  node "$S/scripts/heights.mjs" . | tee "$S/heights.log"
  ```
  Build exit 0, `sideways scroll false` on every line, and at most (Baseline + D20):

  | | Review 1 | Review 2 | Review 3 | Study reviews add |
  |---|---|---|---|---|
  | 390×844 | 2151 px | 1821 px | 1901 px | 1411 / 1098 / 1182 px |
  | 320×720 | 2462 px | 2135 px | 2199 px | 1689 / 1362 / 1466 px |
- **(P) The production build, played** from primer to Gold: `node "$S/live-run.mjs" http://localhost:3100; echo "exit $?"`. Every line `OK`, exit 0.

**Order of the final run:** (E) in full, (A) with `name=final-e2e`, (T), (Q), (C), (D), (H), (P); push.

**It must show:**

| Definition of done | Shown by |
|---|---|
| Typecheck, lint, `npm test`, build, `e2e:fresh` pass; artifact in the state folder | (Q), (H), (E) 0 failed; `$S/final-e2e/`: `report.json`, screenshots, `run.log`; repeat with `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh` |
| `dataviz` skill loaded before chart work | S2's Log line |
| Grid on all three reviews and the study reviews; every cell matches the records; both views | `chapter:` checks of S7, against `chapterRecords.mjs`; the twin's review too |
| Keyboard | S8: a column by Tab and Enter, focus kept in the sheet and given back |
| 390×844 and 320 px without sideways scroll | S8's fit checks in both views and with the sheet open; (H) |
| Screenshots in light and dark | `$S/final-e2e/23-chapter-*-{light,dark}.png` |
| No new request depends on what a player has found | `requests:` checks (S3, S8); (P) on the production build |
| Every fact sourced; a missing tag never "no" | `npm test` V1 to V12; S7's cells and credits; (C), (D) |
| WCAG 2.2 AA | axe in both themes on reviews, home and sheet (S8); `npm run lint` |
| Added height measured and recorded | (H), in Baseline's table |
| After deploy the flow plays live; owner asked | Release smoke and handoff item, below |

**The Summary has:** results and artifact path; both rows of D20 with what was measured; (T); Gemini's lines, the labels it reworded, and Claude's fixes (`$S/gemini/fixes.md`); what is true to the records but may surprise (Decisions; D6's last paragraph); F4 in the board's own sheets and the other changes outside the review; Astra's verdict and what was left as advice.

**Release smoke,** after `deploy critter-connect`, recorded under `## Release`:

```
P=https://play.critterconnect.org
curl -s $P/version.txt
for u in "/explore/?chapter=turtles" "/review/?chapter=turtles" "/explore/?place=continent:africa"; do curl -s -o /dev/null -w "%{http_code} $u\n" "$P$u"; done
node scripts/check-live-board.mjs "$P/explore/?place=continent:africa"
node "$S/live-run.mjs" $P; echo "exit $?"
```

- `version.txt` is the merge commit; three times 200, which proves little alone (the pages are empty shells); both scripts all `OK`: `live-run` is the proof, with the grid, the card and a sheet on each review, and it also checks that nothing on the globe links to a chapter. `deploy/check.sh`, run by the deploy, printed no `BAD`.
- **Only once all of it passes,** add the owner's item to `/srv/critter-ai/handoff/critter-connect.md`, under Open, in `~/AGENTS.md`'s form: it goes to his phone at once. Number: the highest `### H` in the whole file plus one (H50 on 2026-12-26). Title: `Judge the new round review on your phone`. `Blocks: nothing yet`.
  - Steps: open `https://play.critterconnect.org/explore/?chapter=turtles`, play round 1 (H50 can be done in the same go) and read its review; press the other button over the table; tap a column; then `https://play.critterconnect.org/review/?chapter=turtles`, open "Round 2". Screenshots: `/srv/critter-ai/agent-state/missions/cc-review-compare/final-e2e/23-chapter-*.png`.
  - Your reply, a line each: `Phone:`; `Can you tell yes, no and no record apart at a glance:`; `Too long, or fine:`; `Do Gemini's words sound right:`; `Keep or change what our records say (Pig-nosed: Southeast Asia no, in the sea yes; Radiated: East Africa yes, coasts and sea):`; `Keep or swap the notes about trade and decline (Pancake, Spiny Hill) and the Hanoi turtle (Yangtze):`.

**Risks**

- Gemini's table may not fit 54 px columns, D20's heights and 44 px targets at once: S6 has its own rounds and a stop.
- The reader and the app could share a mistake: S4 is written from the plan's text only, and `live-run` holds a third copy, by hand.
- A content build that goes live before the release can change columns or notes: (C) and `live-run` show it. Judge by D4 and D6, then update the script's hand-written list.
- The E2E grows by a minute or two; CI's `e2e` job took 18 of its 30 minutes on 2026-12-26.

## Code review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. `src/components/chapter/ClueGrid.tsx:118` — Fixed 54×32px labels clip under WCAG 1.4.12 text spacing. “America?” alone needs 60px. The `AGENTS.md:101` exception applies only to the playable evidence grid. Allow wrapping and height growth.
2. `scripts/e2e/chapterRecords.mjs:134–135` — The E2E reader deduplicates after selecting two notes. The app deduplicates first and backfills. Reproduced a false failure with identical first fact and clue, contradicting `tests/clueGame/chapterCompare.test.ts:240`.

SHOULD-CONSIDER:
1. `scripts/e2e/requests.mjs:476` — Include sheet closure in the measured request interval. Currently requests during closure escape detection.
2. `scripts/e2e/chapter.mjs:346` — Add text-spacing overrides to clipping checks.

Reviewed `agent/cc-review-compare` at `c02fb494` against `ec7aa135`. Remote freshness unverified because fetch was blocked. All 59 chapter tests passed. Saved E2E report confirms 2543/2543 checks passed.

## Release

2026-12-26, PR #110, merge commit `66ac77f60ceafe14d0f3aa191ead392715d1dda9`. Logs in `/srv/critter-ai/agent-state/missions/cc-review-compare/final-e2e/`.

- **Rebase:** nothing to do, `origin/main` was still `ec7aa135`.
- **Verification again, in full, on `1ecd6bb9`:** E2E 2557/2557, seed 7 (this run replaced S13's in `final-e2e/`); typecheck, lint, build 0; tests 433 pass, 0 fail, 1 known `todo`; content check 0 problems on live and on CI's copy; heights as in S6 to the pixel, no sideways scroll; `live-run` on the production build 133 `OK`. `checkChapter` 6 / 21 ms, board 1994 / 3812, primer 618 / 1456.
- **CI:** `check` and `e2e` passed on the same commit.
- **Deploy** (`deploy.log`): no `BAD`; last line `deploy critter-connect: live at https://critterconnect.org`.
- **Smoke** (`live-smoke.log`, `live-run-production.log`): `version.txt` is the merge commit; the three game addresses 200; Africa's board drawn; `live-run` on the live site 133 `OK`, primer to Gold, with the grid, the card and a sheet on each review.
- **Production content build:** not needed, no profile or content row changed.
- Handoff H51 asks the owner to judge the review on a phone.

Result: done

## Decisions

- 2026-12-26 (Revision) **"Check in `chapterRules` that every yes and no has proof"** is read as: `checkChapter` proves the asked answers and closes the chapter if one fails; extra columns, the card and the notes can't hold a yes, a no or a line without a cited source by construction (D1's invariant), held by `npm test` and the E2E's own reader. Checking them in `checkChapter` would compare the function with itself, and would close a live chapter over an extra (D8).
- 2026-12-26 (Revision) **Small changes outside the review itself,** because the parts are shared: the source numbers in the credits of every chapter screen, primer and match included, change from Open Runde to Nunito (F8, D18), and a review's card of the off-board twin says "Not on this board" (D9).
- 2026-12-26 (Revision) **Shown as our records say, though it may surprise:** Pig-nosed "Southeast Asia?" no and "In the sea?" yes, Radiated "East Africa?" yes and "Coasts & sea". The regions are the game's map rule and the others profile data, both out of scope; all four go to the owner in the Summary and the handoff item (D4, D5).

- 2026-12-26 (Code review) **Both of Astra's MUST-FIX items are taken** (S11, S12). SHOULD-CONSIDER 2 is S11's failing check. SHOULD-CONSIDER 1 stays advice, in the Summary.

## Log

- 2026-12-26 06:42 UTC · Baseline: all checks pass, E2E 2105/2105; review heights measured; probe of what the records allow (body never qualifies for "More traits", round 2 has only habits outside habitat and range).
- 2026-12-26 06:55 UTC · Architecture: F1–F7, D1–D21, five step slices. Recomputed apart from the architect (`$S/scripts/arch-check.ts`): the 12 extra columns match cell for cell; the two `size:small` pages are credited nowhere today; all 117 live animals have a Red List page. No code changed. For the reviews: added height, about +810 px at 390 (reviews up to 2.8 screens).
- 2026-12-26 07:06 UTC · Fable review: APPROVE_WITH_CHANGES, 2 MUST-FIX for the Revision (region answer needs a *cited* Red List page; no `country:` tags = no record, never no). Both facts re-checked on `db/content` and the live pool (`$S/scripts/fable-check.ts`): id 8 uncited, ids 45 and 49 without countries; no turtle affected. No code changed.
- 2026-12-26 07:08 UTC · Astra review: APPROVE_WITH_CHANGES, 3 MUST-FIX for the Revision: Fable's two, plus one shared region rule for check and grid (Fable listed it under MISSED). No code changed.
- 2026-12-26 07:20 UTC · Gemini review: APPROVE_WITH_CHANGES, 3 MUST-FIX for the Revision, read against the code (not run). (1) `pages` fallback: real as a rule of `answerOf` itself; an open chapter can't show it, since `checkChapter` already closes on a record that is missing or differs. (2) Focus: `<nextjs-portal>` is a dev-only sibling of `<main>`, but the E2E runs in dev, so real there; "focus silently fails" is overstated, as `Sheet`'s `title` takes a node that can hold the focus target. (3) Font: `SourceEntries` numbers use `font-data`, and `requests.mjs` holds the home's reviews to no requests, so real. Also true: facts are sorted by category in the pool (its SHOULD 1). No code changed.
- 2026-12-26 07:31 UTC · Revision: every MUST-FIX resolved in Architecture (region and `pages` answers need record + citation, one shared region rule, sheet sets `inert` on every other child of `<body>`, source numbers off `font-data` on chapter pages). Extra columns unchanged; notes now one fact + one clue. Prototype re-run apart from the architect: same output, `chapters.test.ts` 42/42; focus and font probe log read. Brief and reviews untouched. No code changed.
- 2026-12-26 07:39 UTC · Steps: 10 steps and Verification written; no separate Failure modes section, since D19 is that list. Gemini is needed for S2 and S6 only, so S3 and S4 can go on in an outage. Checked apart from the planner: the scripts, screenshots and test ids the steps cite exist, the height limits equal Baseline + D20, (T) runs on Baseline's report; the other commands not run. No code changed, so no app checks run. Next: S1.
- 2026-12-26 07:53 UTC · S1: `answerOf` is the one rule for check and grid; `chapterCompare.ts` gives the comparison, the profile and their sources. Nothing visible changed. 17 tests written first and seen failing (`$S/s1-red.log`), now `npm test` 433 pass, 0 fail, 1 known `todo`; typecheck, lint 0; content check 0 problems on live and on CI's copy; columns and notes equal D4 and D6. E2E `chapter` 486/486, `$S/step-e2e/`. `checkChapter` 9 / 23 ms (was 30 / 126), board 1944 / 3714, primer 613 / 1444. `$S/gemini/in/compare.json` is ready. Next: S2.
- 2026-12-26 09:07 UTC · S2: Gemini wrote `ClueGrid`, `MysteryProfile`, the 13 lines and 9 shorter habitat labels ("In forests" is "Forests" on the card); nothing draws them yet. `dataviz` loaded and `graphical-ui` read first; both fed the contract (a table, not a chart; state by shape and word; a legend). Two rounds, no fix by Claude. Drawn in Chrome: 18 cases, 1,440 cells, 338 traits and 58 notes right, both views equally high, axe clean in both themes. Heights, with real data but outside the page: grid 429 px at 390 and 501 at 320, with the card 805 and 939, plus the 16 px gap above them (limits 850 and 1050). Typecheck, lint 0; tests 433 pass, 0 fail, 1 known `todo`. No E2E: no screen changed. Next: S3.
- 2026-12-26 09:26 UTC · S3: the credits of chapter pages number their sources in the page's own font, so opening them fetches nothing; Pinta says "Not on this board" on reviews too. Checks seen failing first (`$S/s3-red.log`: 5 of 581, all three new checks), then E2E `chapter,requests` 581/581, `$S/step-e2e/`. Typecheck, lint 0; tests 433 pass, 0 fail, 1 known `todo` (`test-queue.sh`, 65 s). `checkChapter` 8 / 22 ms, board 1975 / 3716, primer 591 / 1423. Next: S4.
- 2026-12-26 09:36 UTC · S4: `scripts/e2e/chapterRecords.mjs`, a second reading of the records, written by a subagent that hadn't seen the app's rule. Held to `compareRound` and `profileOf` (`$S/reader/half-*.log`): 4,204 cases, 153,520 cells, 31,575 traits, 5,572 notes, 0 differences, on the live pool, `db/content`, 320 random boards and 286 pools with something taken out. Five faults put into the app's answers (cell, column, trait, note, page) are each reported. No fault found in the app, so no new test. Typecheck, lint 0; tests 433 pass, 0 fail, 1 known `todo`. No E2E: nothing calls the reader yet, no screen changed. Next: S5.
- 2026-12-26 09:49 UTC · S5: the grid, the mystery's card and a column's sheet are on the reviews, the grid and sheet on the home; their pages are in the credits, from the same objects. In Chrome on `next dev`: focus goes to the sheet's title, stays in the sheet, and is back on the button after Escape, with nothing left inert; `size:small` lists the zoo and Wikipedia pages (F1); no console error. E2E `chapter,requests` 581/581, `$S/step-e2e/`. Typecheck, lint 0; tests 433 pass, 0 fail, 1 known `todo`. `checkChapter` 5 / 17 ms, board 1985 / 3781, primer 602 / 1411. Heights not measured yet (S6). Next: S6.
- 2026-12-26 10:07 UTC · S6: looked at the three reviews, the twin's, the study reviews and two sheets, both views, 390 and 320 px, light and dark (`$S/shots/look-*.png`): nothing for Gemini. Heights within D20 on every line: at most +797 px at 390 and +955 at 320. One fault found and fixed: hidden words in the grid made the page itself 3933 px tall on the opened home, so a focus could scroll the screen away; `ChapterPage`'s scroller now holds them, seen before and after with `outer.mjs`, and `checkFit` checks it. E2E `chapter` 518/518, `$S/step-e2e/`. Typecheck, lint 0; tests 433 pass, 0 fail, 1 known `todo`; build 0. `checkChapter` 6 / 22 ms, board 1950 / 3743, primer 628 / 1471. Next: S7.
- 2026-12-26 10:19 UTC · S7: `checkCompare` holds the grid, card, notes and credits of all seven reviews (three played, the twin's, three studied) to `chapterRecords.mjs`. No fault found in the app. Seven put in on purpose (`$S/s7-red.log`), each reported by its own check: flipped cell, "every cell says"; extra column gone, "the columns the records give"; trait gone, "the mystery's card has"; second note gone, "the card's notes"; pages out of the credits, "the credits hold"; one view 8 px taller and a name cut (320 px), "equally tall, and no name or label is cut". The first four are the plan's; the note's needed review 2, since Floreana has only one. E2E `chapter` 627/627, `$S/step-e2e/`. Typecheck, lint 0; tests 433 pass, 0 fail, 1 known `todo` (`test-queue.sh`). `checkChapter` 6 / 25 ms, board 1196 / 3726, primer 598 / 1434. Next: S8.
- 2026-12-26 10:34 UTC · S8: a column by keyboard and by touch, every column's sheet against the records, fit and axe in both views and with the sheet open, 40 `23-chapter-*` screenshots (looked at, nothing wrong), and switch, column and credits asking for nothing, on reviews 1 and 2 and on the home without a board. No fault found in the app. Six put in on purpose, each reported by its own check: `inert` on the app only, "nothing behind it" (the dev server's button, both ways); no focus given back, "with focus back on the column"; `font-data` in the sheet, "ask for nothing" (`OpenRunde-Regular.woff2`); a page left out, "every page its answers rest on"; countries that don't wrap, "nothing past the side" at 390 and 320; pale headings, axe in both themes. E2E `chapter,requests` 1007/1007, `$S/step-e2e/`; the chapter block takes 271 s (was 234). Typecheck, lint 0; tests 433 pass, 0 fail, 1 known `todo` (`test-queue.sh`, 60 s). `checkChapter` 6 / 21 ms, board 1170 / 3712, primer 590 / 1482. Next: S9.
- 2026-12-26 10:43 UTC · S9: docs (`CONTEXT.md`, `AGENTS.md`, `docs/CLUE_MATCH.md`, `docs/CONTENT_SOURCES.md`, the playtest skill) and `$S/live-run.mjs`, whose grid answers are written out by hand. On the production build: 133 checks, all OK; five wrong expectations put into a copy of it (a cell, a column, a country, an asked category, a named page) are each reported. Heights as in S6, to the pixel. Typecheck, lint, build 0; tests 433 pass, 0 fail, 1 known `todo` (`test-queue.sh`, 56 s). Every name the docs added exists. No E2E: no `src`, `scripts` or `tests` changed. Next: S10.
- 2026-12-26 11:12 UTC · S10: full Verification on `e5a24e73` (app code) = the commit Astra reviews plus this record; `origin/main` hasn't moved. No failure, nothing changed. E2E, all parts, 2543/2543 (Baseline 2105), seed 7, `$S/final-e2e/` with 40 `23-chapter-*` screenshots. `checkChapter` 6 / 22 ms, board 1162 / 3768, primer 637 / 1409. Typecheck, lint, build 0; tests 433 pass, 0 fail, 1 known `todo`; content check 0 errors, turtles 0 problems, on live and on CI's copy. Heights within D20, as in S6 to the pixel, no sideways scroll; `live-run` on the production build all OK. Next: Astra's code review.
- 2026-12-26 11:16 UTC · Astra's code review of `c02fb494`: APPROVE_WITH_CHANGES, 2 MUST-FIX, both real: labels measured in Chrome (`$S/spacing-probe.log`, 18 cut with WCAG spacing, 0 with the fix tried as CSS), the reader's note rule read against the app's. Steps S11 and S12 added; no code changed, so no app checks run. `origin/main` hasn't moved. After them the full Verification runs again. Next: S11.
- 2026-12-26 11:30 UTC · S11: column labels wrap and grow, so none is cut with WCAG 1.4.12 text spacing. The check came first and failed on every grid (`$S/s11-red.log`: 14 of 926, labels only, nothing sideways); then E2E `chapter` 926/926, `$S/step-e2e/`. Production build: 0 labels cut at 390 and 320, with and without the spacing; heights at normal spacing as in S6 to the pixel. Claude's first fix to Gemini's files, in `$S/gemini/fixes.md`. Typecheck, lint, build 0; tests 433 pass, 0 fail, 1 known `todo` (`test-queue.sh`). `checkChapter` 8 / 22 ms, board 1175 / 3707, primer 593 / 1440. Next: S12.
- 2026-12-26 11:59 UTC · S12: the E2E's reader drops a repeated note before it picks two, as the app does. Six cases with a repeated line put into `reader-check.ts` first, 4 of them failing (`$S/s12-red.log`); then 0 differences over 4,210 cases, 153,760 cells, 31,653 traits, 5,583 notes (`$S/reader/half-*.log`). The app didn't change. E2E `chapter` 926/926, `$S/step-e2e/`. Typecheck, lint 0; tests 433 pass, 0 fail, 1 known `todo` (`test-queue.sh`). `checkChapter` 6 / 19 ms, board 1953 / 3714, primer 635 / 1448. S13 added: the full Verification on the final commit. Next: S13.
- 2026-12-26 12:35 UTC · S13: full Verification on `483f833f`, the final app code; `origin/main` hasn't moved. Nothing failed, nothing changed. E2E, all parts, 2557/2557, seed 7, `$S/final-e2e/`. Typecheck, lint, build 0; tests 433 pass, 0 fail, 1 known `todo`; content check 0 problems on live and on CI's copy; heights as in S6 to the pixel; `live-run` on the production build 133 `OK`. `checkChapter` 6 / 25 ms, board 1998 / 3795, primer 612 / 1457. Summary written, `status: done`. Next: the release.
- 2026-12-26 13:20 UTC · Release: full Verification again on `1ecd6bb9`, all as before; CI passed; PR #110 merged (`66ac77f6`), deployed, live smoke all `OK`, primer to Gold. H51 added (judge the review on a phone).

## Summary

**Released 2026-12-26:** PR #110, merge commit `66ac77f6`, deployed and played live from primer to Gold; see Release. No production content build needed.

Each round review of the turtle chapter now shows how the five animals compare: a clue grid with two views ("Board clues", "More traits"), then the mystery's traits in all five categories with one or two field notes. Tapping a column opens its full question and sources. The study reviews on the chapter home have the grid too. Everything comes from the chapter file and the records, so later chapters get it without new code.

### Results

On `483f833f`, 2026-12-26. Artifact: `/srv/critter-ai/agent-state/missions/cc-review-compare/final-e2e/` (`report.json`, screenshots, `run.log`, `crc-*.log` for the other checks). Repeat: `CHROME_PATH=~/.local/bin/chrome-nosandbox npm run e2e:fresh` (seed 7).

| Check | Result |
|---|---|
| E2E, all parts | 2557/2557 (Baseline 2105) |
| Typecheck, lint, build | 0, 0, 0 |
| `npm test` | 433 pass, 0 fail, 1 known `todo` |
| Content check, live and CI's copy | 11 animals, 3 rounds, 0 problems, on both |
| Production build, played primer to Gold | 133 `OK` |
| `checkChapter`, normal / CPU slowed 4 times | 6 / 25 ms; Baseline 30 / 126 |
| Board load | 1998 / 3795 ms; Baseline 2120 / 3912 |
| Primer load | 612 / 1457 ms; Baseline 622 / 1518 |

### Height

Every line is within its limit, with no sideways scroll. The button to the next round stays in view.

| | Review 1 | Review 2 | Review 3 | Study reviews, added | Limit, review / study |
|---|---|---|---|---|---|
| 390×844 | 1301 → 2094 px, 2.7 screens | 971 → 1710, 2.2 | 1051 → 1848, 2.4 | +425 / 417 / 421 | +850 / +450 |
| 320×720 | 1412 → 2367 px, 3.7 screens | 1085 → 1892, 2.9 | 1149 → 2074, 3.2 | +501 / 453 / 485 | +1050 / +550 |

### Gemini's part

- `ClueGrid`, `MysteryProfile` and all 13 new lines, in two rounds. The words are as written.
- It shortened nine habitat labels for the mystery's card: Land, Fresh water, Sea, Forests, Savanna, Grassland, Wetlands, Caves, Desert.
- Claude made one fix to its files, for accessibility (`$S/gemini/fixes.md`): column labels wrap instead of being cut when a reader widens the text spacing.

### True to our records, but may surprise

- Pig-nosed Turtle: "Southeast Asia?" is no, because the game counts Indonesian New Guinea as Oceania. "In the sea?" is yes.
- Radiated Tortoise: "East Africa?" is yes (Madagascar), and its habitats include "Coasts & sea".
- Field notes are picked by rule. Both of Pancake's and Spiny Hill's first are about trade and decline, not trivia. Yangtze's tells of the turtle in Hanoi's lake, whose text doesn't name the species.
- No round's "More traits" has a body question: too few body traits are both recorded and different. Body shows on the mystery's card.
- Floreana's birth and lifespan have no cited page, so its life cycle says "Not on record".

### Changes outside the comparison

- Source numbers in the credits of every chapter screen use the page's own font, so opening them requests nothing.
- Pinta, the twin that isn't on the board, says "Not on this board" on reviews too.
- The opened chapter home no longer grows behind its scroller (found in S6, caused by the grid's hidden words).

### Code review

Astra: APPROVE_WITH_CHANGES. Both MUST-FIX items were real and are fixed, each with a check that failed first (S11, S12). There was no second review.

### Left as advice

- From Astra: `scripts/e2e/requests.mjs` closes a column's sheet outside the measured interval, so a request made while it closes would go unseen.
- The board's own sheets say they are modal but don't take, keep or return keyboard focus (F4). Older than this mission; the new column sheet does all three.
