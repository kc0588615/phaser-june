---
mission: cc-birds-africa
project: critter-connect
branch: agent/cc-birds-africa
status: done
started: 2026-12-07 04:44 UTC
---

# Mission: birds for Critter Connect, Africa

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


### Goal

1. **Eight African birds, playable**, as profiles in `db/content/animals/` with ids from 86, from the two Africa sets in `docs/research/birds-candidates.md`, each set with its alternate as a fourth bird (Danby's rule since North America, 2026-12-06):
   - AF1: Kori Bustard (*Ardeotis kori*, 22691928), Grey Crowned Crane (*Balearica regulorum*, 22692046), Southern Ground-hornbill (*Bucorvus leadbeateri*, 22682638), Shoebill (*Balaeniceps rex*, 22697583).
   - AF2: Ground Woodpecker (*Geocolaptes olivaceus*, 22680945), Southern Yellow-billed Hornbill (*Tockus leucomelas*, 22682384), Cuckoo Roller (*Leptosomus discolor*, 22682975), Pale Chanting-goshawk (*Melierax canorus*, 22695438).

   Each profile meets `docs/CONTENT_SOURCES.md`, its `## Birds` section included, as the North America birds did: sourced traits (a trait no source states is left out), its own clues and facts, a `citations.json` entry for every cited page, `redList` (with `notPresent` by the country rule), a traced range credited as `sources.iucn_range_traced`, and a photo checked by eye. `npm run content -- preview` prints no `PROBLEM` and no `cite warn` line for any of them. Re-run the dealer check on the real profiles, with four birds per set, and record the decks dealt.
2. **Each bird's range traced and loaded on the dev copy:** the 8 maps in `/srv/critter-ai/agent-state/data/birds/iucn-maps/` (Danby, 2026-12-07; every file's assessment matches its link in `birds-candidates.md`) go through `docs/SHAPEFILE_BEST_PRACTICES.md#bird-ranges-traced-from-red-list-maps` steps 2–3. Every traced country is checked against the assessment's Country Occurrence list by the country rule (docs, "Bird-specific notes": H29 = a).
3. **The game with the new birds, played on the dev copy before Danby builds live,** in the order `cc-birds-north-america` used and the docs now give (`docs/SHAPEFILE_BEST_PRACTICES.md`, step 9 after the deploy):
   - Before the PR: `ranges` once over every profile, every rewritten profile committed and its `notPresent` checked (older African animals can gain countries through the two-animal rule).
   - After the merge, deploy and live smoke, in the release session: a snapshot of the dev copy, `main` built into it, both refreshes, `content -- check` (the new total playable, 0 errors, 0 warnings), a plain `npm run e2e:fresh` (seed 7), and an Africa round that deals a bird (`E2E_PLACE=continent:africa`). If any of it fails, restore the snapshot and add a handoff item with the output. Reuse `cc-birds-north-america`'s release scripts (snapshot, restore, release-state file) from `/srv/critter-ai/agent-state/missions/cc-birds-north-america/`.
   - **Seeds for the Africa round (Danby, H31 = a+b, 2026-12-07):** prefer seeds whose round 1 deals a non-bird deck (so the field guide's paging checks have a sheet that pages) and that deal a bird in a later round; every check stays strict. If no such seed is found among a reasonable search, a bird round may miss only those field-guide paging coverage checks when every other check passes. Seed 7 always runs strictly.
4. **The live steps for Danby, ready to copy,** as one handoff item in H32's form (Definition of done).

### Why

Birds are live for North America (7 birds, ids 79–85, 2026-12-07). Africa is next in `cc-birds-list`'s suggested order: no bird there depends on missing Red List habitats, and Africa already holds most of the 78, so the birds join a full continent. The pipeline is proven end to end; this mission should be routine, and what it finds feeds Oceania, South America and Asia.

### Scope

In:
- New profiles `db/content/animals/86-…` onward, `db/content/citations.json`, `db/content/sources.json` (a new source only if a fact needs it)
- Other profiles: only what `npm run content -- ranges` rewrites, and the `notPresent` entries those rewrites force
- `src/clueGame/signs.ts`, `glossary.ts`, `speciesInfo.ts`, and their tests: only a sign, name or glossary entry these birds need, with every field the sign rules require
- `docs/CONTENT_SOURCES.md`, `docs/SHAPEFILE_BEST_PRACTICES.md`, `docs/research/birds-candidates.md`, `AGENTS.md`, `CONTEXT.md`
- The tracer (`scripts/trace-range.ts`, `scripts/trace/`) and the pipeline (`scripts/content.ts`, `src/clueGame/profiles.ts` checks, `tests/`): only to fix what these birds show is broken, tests first. The accuracy thresholds stay frozen.
- The dev copy `phaser_june_dev`: `range_traced` loads, `ranges`, snapshots and restores, the post-merge build of `main`, both refreshes, `content -- check`
- Traces, sidecars and overlays in `/srv/critter-ai/agent-state/data/birds/traces/` and beside the PNGs
- Reading live through `critter-connect.env.local.read-only`

Out:
- **Any write to live `phaser_june`.** The live trace loads and the content build are Danby's (handoff item).
- Other continents' birds, and the Sage Grouse (refused); H28 stays open for the remaining maps
- Game rules: size bands, questions, the dealer, suspect picking, balance settings
- The 85 animals' traits, clues, facts and photos, except what `ranges` and `notPresent` require (list other problems in the Summary, including the ADW-average lifespans on profiles 6, 10 and 68)
- The owner decisions still open: swimming flightless birds, migrants, and making the views draw the same shape on every refresh
- Committing PNGs, sidecars, GeoJSON, overlays, or rows of the BirdLife or AVONET data (the repo is public)
- Getting past bot walls or logins: eBird species pages, Birds of the World

### Definition of done

- **Baseline and final:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run e2e:fresh` against the dev copy (`CHROME_PATH=$HOME/.local/bin/chrome-nosandbox`), and the balance bot with `--places africa,asia,north-america,south-america`, plus the deals and sets checks `cc-birds-north-america` used, each result recorded in the plan.
  - The Asia, North America and South America rows must equal the baseline, unless a bird's range reaches one of them (then say which, and compare).
  - Africa's rows change; the Summary compares before and after.
  - Every older African animal is still in at least one suspect set, and every deck tells its animals apart.
- **Every database command** uses the dev-copy guard: load `critter-connect.env.local.dev-copy`, then check that `current_database()` is `phaser_june_dev`. Never `.env.local`. Never print a connection string or password.
- **Each traced bird:** its overlay looked at, its report kept, its countries matched against the Country Occurrence list by the country rule. A refused map is recorded with its refusal, never hand-edited to pass.
- **On the final commit before the PR:**
  - typecheck, lint and `npm test` exit 0;
  - `npm run e2e:fresh` passes against the dev copy;
  - `npm run content -- preview` gives no `PROBLEM` and no `cite warn` for the new birds;
  - `git diff --stat origin/main` touches only files Scope lists.
- **Artifacts** in `/srv/critter-ai/agent-state/missions/cc-birds-africa/`: for each bird, its sources and what each gave, its trace report and overlay path, and its country check; the `ranges` diff; balance, deals and sets before and after; e2e reports; the post-merge dev build's snapshot, build, check and e2e output.
- **Reviews:** the usual Fable, Astra and Gemini reviews. A reviewer checks a sample of every bird's traits against their cited pages.
- **Handoff:** one item for after the deploy, in H32's form (`/srv/critter-ai/handoff/critter-connect.md`, under `## Closed`): a fresh dump; `git checkout main && git pull --ff-only && npm ci` and the empty `git diff --stat <merge> HEAD -- db/content src/clueGame scripts/content.ts`; a loop that loads each bird's GeoJSON from `critter-vps` through `/tmp` only; `npm run content -- build`; both refreshes in one `-1` transaction with `SET LOCAL statement_timeout = 0`; `content -- check` with the exact line the post-merge dev build gave; and an Africa seed (from the dev run) to play, naming the birds it deals. Stop at the first refusal and paste the output. Under "After your reply (agents)": the inputs check comparing live and dev `range_traced` for the shipped ids, and the read-only counts on live.
- **The Summary contains:**
  - per bird: traced (yes or refused, and why), countries (with any "trace vs page" difference), traits and their sources, and any bird left out;
  - which older animals' countries changed, and why;
  - the look-alike sets as dealt, and the balance before and after. **Say how many of Africa's sets are all birds,** as North America's Summary did (3 of its 12), and whether Africa's larger pool keeps birds mixed with mammals: the evidence for Danby's call on whether the dealer needs a look before Asia;
  - what the next bird missions should know;
  - that the owner needs the live loads and the production content build (the handoff item);
  - the mission's cost (`mission usage`).
- **Release:** critter-connect's release rules (merge, `deploy`, live smoke), then the post-merge dev build (Goal 3). Until Danby's loads and build, live keeps 85 animals, and nothing breaks.

### Decision rules

- **Sourcing:** `docs/CONTENT_SOURCES.md` stays final. IUCN and BirdLife may be read and cited (BirdLife by Danby's email permission, 2026-12-06; its route and same-assessment rule are in the doc). Leave a trait out rather than guess. `size` from the highest-tier source that states a mass (`cc-birds-north-america` S11: a tier-1 assessment quoting a measured mass counts), never AVONET.
- **Assessments:** each bird's assessment is the one in its PNG's name. Read it as North America did (route 4: Save Page Now on `/pdf`). If one can't be read, add a handoff item asking Danby to save its `/pdf` into `iucn-maps/`, carry on with the others, and leave that bird out if the PDF isn't there when the profiles are finished.
- **A bird left out:** only when its map is refused, its overlay is visibly wrong, `notPresent` would remove every country, it loses its anchor country, or too few traits can be sourced for it to deal an Africa round. Finish the others; record why and what would unblock it. No spares; no birds off the list. The expected counts drop in every check; if `ranges` already ran with it, run it again without it.
- **Order:** the six picks (bustard, crane, ground-hornbill, woodpecker, yellow-billed hornbill, cuckoo roller) first, the Shoebill and the goshawk last. Ids in the order the profiles are finished.
- **Tracer problems:** a refusal stands. A bug these maps expose (not a threshold) may be fixed in Scope, tests first; every earlier map (the 6 test maps and the 8 North America maps) is re-run and must give the same result.
- **Signs:** add a sign only with every field the sign rules require, and only if one of these birds needs it to split its set. Never stretch an existing sign's meaning. A witness sentence must not name its holder (`witnessNameProblems`): `feeds_on_ground` can't go on the Southern Ground-hornbill or the Ground Woodpecker.

### Notes

- **What North America learned** (`plans/2026-12-06-cc-birds-north-america.md`, Summary, "For the next bird missions"): the tracer placed 7 of 8 (relief and label specks are normal; the 3408 px page is handled); inland frames with no coast refuse on aspect. IUCN `/pdf` through Save Page Now gave every assessment; ADW full accounts and All About Birds gave most traits (All About Birds covers no African bird). BirdLife's same-assessment copies only repeated the assessment, so no profile cites it yet. Wikipedia's trait lines mostly cite offline books, so it was never cited.
- **Tracer risk:** AF1's three picks have continent-scale ranges, the case the tracer handles worst at the borders; the Klipspringer's Africa map placed at 3.4 km per pixel with IoU 0.985, so Africa-scale maps can work. The Shoebill (low risk) is the fourth bird either way. AF2 is low risk. The Cuckoo Roller lives in Madagascar and the Comoros: island maps place well when the coasts are in frame.
- **Drafts:** `/srv/critter-ai/agent-state/missions/cc-birds-list/` has `birds-candidates.csv`, `birds-draft.json` and the dealer-check tool (`tools/dealer-check.ts`); `cc-birds-north-america`'s folder has the repointed copy and its release scripts. Starting points, not checked data.
- **Accounts:** the candidates doc notes AF2's ADW accounts are stubs. Expect thin traits there; the dealer check decides whether each bird still deals.
- **Live:** 85 animals since 2026-12-07 (H32); `range_traced` holds the 7 North America birds on live and dev, byte-equal.
- **Ids:** the last profile is 85; clue and fact ids are `species id × 100 + position`.
- No mission is running (2026-12-07).

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

## Baseline

From `4a1ee867` (= `origin/main` `23a55153` + mission start), 2026-12-07 ~04:50 UTC, Node v24.21.0. `node_modules` installed by the runner; no migrations (schema baseline `db/schema.sql`). Every DB command runs through the guard `$A/dev.sh` (`critter_dev/phaser_june_dev`); live reads through `$A/live-ro.sh` (`critter_reader/phaser_june`); both copied from `cc-birds-north-america` and checked. `A=/srv/critter-ai/agent-state/missions/cc-birds-africa/`. NA's tools copied to `$A/tools/`, paths repointed to this mission (`dealer-check.ts` still says `north-america`; repoint when it runs).

| Check | Command | Result | Output |
|---|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 | `baseline-typecheck.txt` |
| Lint | `npm run lint` | exit 0 (eslint + theme check) | `baseline-lint.txt` |
| Unit | `npm test` | exit 0, 337/337 pass, 68 s | `baseline-test.txt` |
| Balance bot | `node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america` | exit 0, 6 m 16 s; careful found / ★★★: africa (27, 21 sets) 99% / 91%, asia (17, 15 sets) 99% / 82%, north-america (20, 12 sets) 99% / 87%, south-america (17, 12 sets) 100% / 92% | `balance-before.txt` (final asia, NA, SA rows must match it) |
| Deals | `balance-044.ts --deals --places africa,asia,north-america,south-america` | 60 sets (AF 21, AS 15, NA 12, SA 12), 60/60 decks tell all 5 apart, fingerprint `95181f8a` | `deals-before.txt` |
| Sets check | `$A/tools/sets.sh sets africa asia north-america south-america` | every animal is a seed with a set: AF 27/27, 21 sets; AS 17/17, 15; NA 20/20, 12; SA 17/17, 12 | `sets-before.txt` |
| E2E | `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $A/dev.sh npm run e2e:fresh` | exit 0, 1566/1566 checks, seed 7, 13 m 55 s (Hairy Frog, Dama Gazelle escaped, Hirola, African Forest Elephant) | `baseline-e2e-full.txt`, artifact `e2e-baseline/` |

State (read-only queries):
- Dev `phaser_june_dev` and live `phaser_june` agree: 85 species, 207 `iucn`, 7 `range_traced` (the NA birds), 214 `range_polygons`, `clue_match_ranges` 85, `clue_match_places` 5.
- `iucn-maps/` holds all 8 Africa PNGs, each named with the assessment in `birds-candidates.md`. No assessment PDFs yet.
- Handoff: nothing `done` to pick up; H28 stays open (Asia, South America, Oceania maps).
- Disk 4.4 GB free (91%).

## Architecture

Read on `84aa6b1b`, 2026-12-07 ~05:40 UTC; revised ~06:40 UTC after the Fable, Astra and Gemini reviews (Revision notes). Finding numbers are kept so the reviews' references hold; impact labels are revised. Reuses `cc-birds-north-america` (NA) as far as it holds: its Architecture W0–W16, its Release 1–4 and its Summary's "For the next bird missions". Only what differs for Africa is argued here. Checked by:
- `npm run trace -- legend` on the 8 Africa PNGs (no database, writes nothing);
- `sharp` pixel reads in `/tmp` (scale bars, legend crops);
- three read-only queries on the dev copy through `$A/dev.sh` (`phaser_june_dev`): Natural Earth lakes and Mayotte, and the older animals' overlap in the small countries;
- an offline probe of `witnessNameProblems` on synthetic copies of the 8 birds;
- `$A/tools/sets.sh replay africa 7`;
- for the revision: `scripts/e2e.mjs` (paging checks, the round-1 pause tap, the AmphibiaWeb probe), `AnimalSheets.tsx:397-407`, `.github/workflows/ci.yml:62-75`, `useAnimalSession.ts:72-97`, `animalBoard.ts:229-256`, the `range_traced` key (`db/schema.sql:102-114`), the Baseline's `report.json` and NA's post-merge reports.

Nothing in the repo or on dev was written.

### Findings (ranked by impact)

**F1 · High · The birds change seed 7, which the release, and every CI e2e after it, must pass strictly.**
- A plain `e2e:fresh` plays the continent with the most animals (`scripts/e2e.mjs:464-470`). Africa goes from 27 to 35 animals, so seed 7 plays Africa with the birds after the post-merge build. In NA, seed 7 was untouched (NA birds aren't in Africa).
- The game picks round sets by `rng() * seeds.length`, so the new pool reshuffles every round.
- CI's `e2e` job runs `npm run e2e:fresh` (seed 7, `e2e.mjs:21-22`) against `phaser_june_dev` on every PR and every push to `main` (`.github/workflows/ci.yml:62-75`). A dev build left in place with a failing seed 7 breaks every later run. So no seed-7 waiver exists anywhere: seed 7 passes strictly or dev is restored (Release 2.8; Gemini M1).
- Checks that need a sheet whose signs page (lines at `84aa6b1b`):
  - round 1, the forced 144×64 box: `:1311` (some sheet pages), `:1314` (a split and a move), `:1350` (the most-chips sheet's pages turn and pause);
  - round 1, 320 px: `:1356`;
  - rounds 2–4, 390 px: the paging-shot group `:2176`, `:2178`, `:2180`, `:2182` (searched from round 2 on, `:1632`).
- **A crash, not a miss** (Gemini M2): `:1337` taps the most-chips round-1 sheet's pause button unconditionally, and `AnimalSheets.tsx:397-407` renders it only when the sheet has more than one page. If that sheet doesn't page at 144×64, `tap(null)` throws, the run aborts (`run completed` fails, `:2820`) and nothing after round 1 is checked. NA's all-bird round-1 deck still paged there (seed 64: its 4-chip sheets paged, 3-chip ones didn't); AF2's thinner profiles may not.
- Other strict checks can fail on a reshuffled deal and can't be predicted offline: the end-of-run coverage checks (`:2183-2194`) and the resume setup (`:2282`).
- The AmphibiaWeb probe (`:2552-2573`) needs a seed in 1..40 whose round-1 mystery on Africa (the continent with the most AmphibiaWeb-sourced animals: frogs 7, 11, 13, 14) is one of them. The birds reshuffle those seeds too (Gemini SC1).
- Deals can be predicted offline, exactly: `sets.sh replay africa 7` prints `7 69 68 41`, the Baseline e2e's four mysteries.

Fix (W12; re-run in W13, the Final Verification and Release 2.8):
- **Paging thresholds**, from the kept reports (the Baseline's and NA's post-merge `report.json`s list every round-1 sheet's pages at 144×64 and 320 px, and the 390 px sheet shot):
  - `C144` (it decides a crash, so it must be safe): one more than the most chips of any sheet seen on one page at 144×64;
  - `C320`, `C390` (seed selection only): the fewest chips of a sheet seen paging at that width;
  - calibration: `seeds.ts`'s chip counts equal the Baseline report's for its five round-1 sheets.
- **Seed-7 prediction** on the real profiles (decided by chips, not by `B`/`m`; Fable SC1): round 1's most-chips suspect ≥ `C144`; a round-1 suspect ≥ `C320`; a round-2–4 suspect ≥ `C390`; an AmphibiaWeb hit in seeds 1..40.
- If any prediction fails: one handoff item at once (`Blocks: nothing yet`). It gives the prediction; says CI plays the same deal on dev; says the release will still merge and deploy, then try the dev build, run seed 7 strictly, restore dev to 85 species if it fails (so CI stays green) and end `MISSION_BLOCKED`; and says anything else (another CI seed, an `e2e.mjs` change) is out of Scope unless Danby widens it.

**F2 · High · Barred signs give birds false "no"s; none may ship without Danby's answer.**
- `witnessNameProblems` (`src/clueGame/questionMatchContent.ts:89-101`) censors name words, groups, countries and regions. The probe found these signs barred:
  - for both ground birds, 14 signs: `burrower`, `feeds_on_ground`, `forest_floor`, `flightless`, `grazer`, `leaf_litter`, `never_climbs`, `often_in_trees`, `seldom_on_ground`, `senses_vibrations`, `sleeps_high_in_trees`, `snowy_winters`, `surfaces_to_breed`, `walks_on_knuckles`;
  - for the yellow-billed hornbill, `yellow_head` and `yellow_legs`;
  - for the goshawk, `spectacles` ("pale").
  - None for the Kori Bustard, the crane, the Shoebill or the roller.
- Both ground birds truly feed on the ground; the woodpecker digs its nest tunnels (`burrower`) and may never climb trees (`never_climbs`). Other holders: maybe the Kori, crane and yellow-billed hornbill (`feeds_on_ground`); the Desert Rain Frog (14: `burrower`, `feeds_on_ground`, `never_climbs`) and the Red Rain Frog (13: `burrower`), if a bird joins a frog set (F3).
- How it goes wrong: a witness note is one of the mystery's signs; a suspect fits only if its profile holds the sign; the note is dealt when 2–4 of the 5 fit (`witnessNotes`, `src/clueGame/animalBoard.ts:245-256`). A barred bird that truly holds the sign is shown as not fitting: a false fact. Signs reach the player only as notes and guide chips, never as deck questions.
- Every pair a player can meet is enumerable offline: each round is a seed animal's fixed set with a uniform mystery among it (`useAnimalSession.ts:72-83`), on Africa and on Anywhere (`/explore` with no place deals the whole pool, `:96-97`).
- The brief's rule stands (a witness sentence must not name its holder); witness wording and the dealer are out of Scope. Fix, a gate (Astra M2), not only a Summary list:
  - Each bird file lists its **held, not carried** signs: every barred sign (all of them, not only "ground"; Gemini SC2) its sources say it holds, with the quote, plus any sign this gate drops. A machine-readable copy sits beside the bird files.
  - `dealer-check.ts` prints the **false-"no" list**: on Africa and Anywhere, for every distinct set holding a new bird, every member as mystery, each dealt note whose sign a non-fitting suspect holds but doesn't carry.
  - **The gate:** the list is empty, or Danby has answered for each entry, before the release. Checked in W12, W13, W16, the Final Verification and Release 2.7.
  - **Resolving an entry**, in order:
    1. The mystery is a new bird (id ≥ 86): drop the sign from its profile (a profile never has to carry every true sign; the sign joins its held-not-carried list), then re-run the dealer check, deals, sets and the gate.
    2. Otherwise (an older animal's note, whose traits are out of Scope; or a drop that fails a check or leaves an entry step 1 can't clear): the Failed-check rule (Units). Its handoff item lists the entries and the options (ship as is; leave the bird out; a sign or wording change in a later mission), `Blocks: the release`.
  - The list, and Danby's answer if any, go in the PR body, the Summary and the live-steps item (Fable SC5).

**F3 · Medium · Birds will sit in all-bird sets; they can mix only with frogs and tortoises. This is the dealer's design, and the brief's "how many sets are all birds" measures it.**
- `pickSuspectSet` sorts candidates by how many of `FAMILY_TREE_RANKS` = class, order and family they share, then by `likeness` (`src/clueGame/animalBoard.ts:214-226`, `questionMatch.ts:26`, `:170-178`).
- Africa today has 20 mammals, 4 frogs and 3 tortoises (`sets-before.txt`).
- Mammal-seeded sets fill from mammals.
- Bird-seeded sets fill from the new birds (expected all birds).
- Frog and tortoise sets fill their last 1–2 places by `likeness` from other classes. Birds share `birth:eggs` with them, so they may outrank mammals there (and meet F2's frog holders).
- Measure it (W12): `sets.ts` marks each animal's class and prints, for Africa, how many distinct sets are all birds, the number of birds per set, and the classes birds share sets with. Expectation: few mammal sets with birds. The Summary compares this with NA's 3 of 12.

**F4 · Medium · Older animals: only Lesotho can change, measured.**
- Of the countries these birds can reach, only LSO and COM are held by no profile today (all 85 `range.countries`). Every other code on the 8 birds' lists is held by 2–11 profiles, and only those two of Africa's 52 region codes are within reach.
- **LSO:** only the Aardvark meets the line there (30,107 km², all of Lesotho; Black Rhinoceros 386, Klipspringer 18; read-only query). So the first bird over the line in Lesotho (the Ground Woodpecker, whose fill covers it; maybe the crane) makes `ranges` add LSO to the Aardvark.
  - `57-aardvark.json` already has `notPresent` LSO `uncertain`, so its present countries and clues don't change.
  - Expected `ranges` diff: the birds' profiles plus LSO in profile 57's `range.countries`. Anything else is investigated before committing (NA S17's rule).
- **COM:** Comoros is 1,672 km² in Natural Earth, under the roller's 5,000 km² line (`scripts/content.ts:71-73`). So the roller can never keep COM, and Livingstone's Flying Fox keeps its existing `no countries` warning. Record it as "traced, under the line".

**F5 · Medium · Mayotte is FRA in the overlap query, and the H29 rule as written would put a false `notPresent`.**
- Natural Earth folds Mayotte into France (read-only: a point on Mayotte → `FRA France Europe`).
- The doc's overlap query reads `natural_earth.countries`, so the roller's trace shows FRA.
- `ranges` drops it: `country_shapes` keeps only parts whose continent is the country's home (`scripts/countryShapes.ts:16, 44`). So FRA never reaches the game.
- But H29 (a) counts "any overlap", and the assessment names "Mayotte", not France. Read literally, that gives `notPresent` FRA `uncertain` and a false "trace vs page" line.
- Rule, like Somaliland's (`docs/CONTENT_SOURCES.md:26`): a Country Occurrence row for a territory that Natural Earth folds into a sovereign code covers that code's overlap inside the territory. So Mayotte's row lists FRA's overlap there, and nothing goes in `notPresent`. One sentence in the doc (W14).

**F6 · High · The brief leaves out a bird that loses its named anchor, and the Kori Bustard likely will.**
- The anchor is the code in `birds-candidates.md`'s Anchor column: ZMB for the three AF1 picks, UGA for the Shoebill, ZAF for the woodpecker, BWA for the yellow-billed hornbill and the goshawk, MDG for the roller. The brief's Decision rules leave a bird out when "it loses its anchor country"; NA enforced that code (its F16).
- The Kori's PNG draws Zambia under `Possibly Extant (resident)` (#8A4566, not kept); the resident fill reaches Zambia's border as a sliver at most (Fable's read; T1 measures it). So ZMB likely falls under the 5,000 km² line, though the bird keeps ZAF, NAM, BWA, KEN and TZA (each held by 7–11 profiles).
- The first draft's reading (any core-range country held by 2+ older animals) replaced the brief's rule and is withdrawn (Fable M1, Astra M1). The brief wins. Its own words give the way back: "record why and what would unblock it".
- Fix:
  - **Known early:** W0a reads the anchor's Country Occurrence row; T1–T4's overlap shows whether it passes the line, which `ranges` applies the same way. W11 confirms after `ranges` and `notPresent`.
  - **Lost:** the bird is left out by default. One handoff item at once (`Blocks: the <bird>'s profile`): the map evidence, and a proposed substitute that passes a checkable test (Fable M1): a present country after `ranges` and `notPresent`, whose Country Occurrence row is extant, native and resident, held as a present country by 2 or more of Africa's older profiles; and the bird must pass `dealer-check africa`. It asks Danby to approve shipping the bird with it.
  - **Waiting:** the bird's profile unit moves after the last profile and runs only if Danby has approved by then. No approval by W11: left out (Units, Leave-out), the substitute recorded as what would unblock it.
  - **Approved:** the call is Danby's, recorded under Decisions; W11 checks the substitute instead; the PR body, the Summary and the live-steps item name it; W14 corrects the Anchor column in `birds-candidates.md`.
- The dealer check also requires an Africa set (F10).

**F7 · Medium · Tracer risk, regraded from the PNGs.**
- All 8 pass `legend`: ids match their names, and the swatches read. Pages: the Shoebill (`… (2016) 2014`) and the woodpecker (`… (2016) 2006`) are 3408 px (NA's S2 layout); the other 6 are 3360. Every legend label is in `VOCABULARY` (`scripts/trace/legend.ts:29-41`).
- km/px from the measured bars, against the Klipspringer's placed Africa map (3.38 km/px, IoU 0.985, a nearly identical frame):

  | Bird | Bar | km/px | Risk |
  |---|---|---|---|
  | Kori Bustard | 500 km | 2.76 | medium (Klipspringer-like frame; borderline border countries) |
  | Grey Crowned Crane | 200 km | 2.35 | low–medium |
  | Southern Ground-hornbill | 200 km | 2.15 | low–medium |
  | Shoebill | 200 km | 1.35 | **medium, not low** |
  | Southern Yellow-billed Hornbill | 200 km | 1.40 | low |
  | Pale Chanting-goshawk | 200 km | 1.22 | low |
  | Ground Woodpecker | 100 km | 0.86 | low |
  | Cuckoo Roller | 100 km | 0.88 | low (coasts all round) |

- **Shoebill:** an inland frame from the Sudd to Bangweulu. Its only coast is a sliver along the right edge (Mombasa to Dar es Salaam).
  - Its big lakes aren't reference lines: Natural Earth's countries cover Victoria, Tanganyika and Malawi (read-only check), and the reference is `ST_Boundary(natural_earth.countries)` (`scripts/trace-range.ts:69`).
  - Unlike the Sage Grouse, it has many borders running in different directions, so a refusal is possible but not expected.
- **Kori Bustard's legend:** `Extant (resident)` + `Possibly Extant (resident)` (#8A4566, as on the Klipspringer's map) + hatched `Possibly Extinct`. Only the first is kept.
- **Shoebill's legend:** `Extant (resident)` + `Extant (non-breeding)` (#E8BD61, one patch in the Central African Republic). It's the first non-breeding class on a traced map; not kept, not hatched.
  - It's a lighter tint of the resident swatch (#D48D00): the first same-hue pair on a real map, and `scripts/trace/classify.ts` settles two claims by the smaller residual (Fable SC2).
  - If the outline takes in the CAR patch, the overlay is visibly wrong: a tracer-bug unit, or a leave-out. Never `notPresent` CAF alone: the polygon is drawn on the range map.
  - A CAF overlap from a correct outline (edge specks) goes through rule (b): a non-breeding row counts as not listed, so `notPresent` `uncertain`.
- No tracer change is expected. A refusal stands.

**F8 · Medium · Assessments and BirdLife: the dates are known now, and the CSV's are stale.**
- Crossref copies cached by `cc-birds-list` (`source-trials/crossref/`) list each PNG's assessment as the latest: Kori 2025-2, crane 2024-2, ground-hornbill 2025-2, Shoebill 2018-2, woodpecker 2017-3, yellow-billed hornbill 2024-2, roller 2025-2, goshawk 2024-2.
- The CSV's `rl_year` is stale for five (the Kori says 2016), so `redList` comes only from the assessment read in W0.
- The cached BirdLife Wayback copies (`source-trials/birdlife-wayback/`) were captured between 2023-03 and 2025-01. For the 2024–25 assessments most predate publication, so they fail NA's F11 test 2 (same assessment) and are cross-checks only. Expect passes only for the Shoebill and the woodpecker (maybe the yellow-billed hornbill's 2024-11 `/details`).
- NA found that passing copies only repeated the assessment, so BirdLife is the last tier-1 lead, not a route to plan on.

**F9 · Medium · Sources are thin for AF2.**
- ADW is a stub for the woodpecker, the yellow-billed hornbill and the roller; it's full for the Kori, crane, ground-hornbill, Shoebill and goshawk (CSV `accounts`).
- All About Birds covers no African bird.
- Wikipedia has 4–11 references for AF2, and NA never cited it.
- So AF2's traits come mostly from the assessment's own text and from open tier-2 papers (`literature`, as NA's Amazon). Expect AF2 to profile with few traits.
- The leave-out test for "too few traits" is the dealer check after `ranges` (W12), not a count in the profile step. A valid profile needs no optional trait (`checkProfile`, `src/clueGame/profiles.ts:341-385`).

**F10 · Low · The mission tools say "North America".**
- `$A/tools/dealer-check.ts:15` (`REQUIRED = 'north-america'`, and it checks every Aves profile, so NA's 7 would FAIL).
- `seeds-na.ts:18` (`poolFor(…, 'north-america')`), and `:14` marks every Aves profile as a bird, NA's 7 included (Gemini SC3).
- `sets.ts` has no class marker, and `:19` orders profiles by file name, not `id` (right only while ids have two digits; Gemini SC3).

Fix: W12 (Mission tools).

**F11 · Low · The docs lag the brief.**
- `docs/CONTENT_SOURCES.md:125` (Birds, `size`) says "a tier-2 account" and, near a band edge, "a second tier-2 source"; `:155` (AVONET) repeats "a tier-2 account's stated mass" (Fable missed 2). The brief (Decision rules, Sourcing) takes the highest-tier source that states a mass (NA S11; Astra's contrary MUST-FIX was rejected). One rule, one place: reword the `size` row (the second source: tier 1 or 2), and have `:155` point to it.
- `:139` names only the ground-hornbill for `feeds_on_ground`. Add the woodpecker, the probe's barred list, and one line on the false-"no" gate (F2).
- `AGENTS.md:58` (Birds line) and `docs/research/birds-candidates.md` (Africa outcome; the Anchor column if F6's substitute is approved) get the results.

**Checked and fine, no change:**
- **Pipeline:** names and glossary entries exist for the candidates doc's 7 orders and 7 families (`speciesInfo.ts:16-20, 43-50`; `glossary.ts`). `CLASS_NAMES` has `Aves` (`src/site/render.tsx:26`). The traced-range credit, `ranges` and `build` checks are as NA proved them. N5 is scoped to non-birds, so a bird family missing from `FAMILY_NAMES` and the glossary would pass every check and its clue would read "Its family is X." with no plain name: W0a confirms each assessment's order and family (`birds-candidates.md:27, :266`; Fable missed 1). A difference is an inserted names unit, tests first; none is expected (`ref.birdlife_checklist` puts the ground-hornbill under Hornbills). No repo code change is expected.
- **Release tools:** already repointed to `$A` (`snapshot.sh`, `restore.sh`, `dev-*.sql`). `snapshot.sh` expects 85 species at `<merge>^1`, which is right.
- **Globe:** continents are the only places (`db/schema.sql:217-292`). Every bird's range lies wholly in Africa, so the globe and the game should both say `continent:africa`, the roller through MDG.
- **Bot:** NA's run showed `makeBook` and `poolFor` have no cross-continent effect. Asia, North America and South America must equal `balance-before.txt`; no bird reaches them (FRA is dropped, F5).
- **Assessment links:** all 8 in `birds-candidates.md` equal the PNGs' assessments. No link edits.
- **E1 (NA's early run on the continent):** not needed. Baseline seed 7 already plays Africa (1566/1566).

### Target design

**Boundaries.** As NA:
- content: profiles from 86, `citations.json`;
- dev data: the trace loads, one `ranges`, the post-merge build;
- docs;
- mission tools in `$A/tools/` (never committed).

No repo code change is planned. A sign, glossary entry or tracer or pipeline fix comes only by the brief's rules, tests first, as an inserted unit. Data flows as in NA (PNG → trace → dev load → overlap + Country Occurrence → profile → `ranges` → dealer check, gate and bot → PR → deployed commit `D` → dev build → handoff).

**Country rule** (H29 = a, NA's F9 definitions), plus F5's territory rule. Per bird, per code, record:
- km²;
- 5 % / 5,000 km² line: passed or not;
- its Country Occurrence row;
- the action: keep, `notPresent` `uncertain`, its own status, "traced, under the line", or "listed, not traced".

ISO aliases become Natural Earth codes (SSD→SDS); SOL takes Somalia's status; Mayotte covers FRA.

**Anchor rule** (F6, the brief's): the named anchor must be present after `ranges` and `notPresent`; a substitute only with Danby's approval, by F6's test.

**Sources per bird, in order** (NA's W5–W12, minus All About Birds):
1. The assessment, read by route 4 (Save Page Now on `/pdf`, then the raw `id_` capture), with its Crossref `cite`. Expected for all 8, as NA. A bird no route reads gets one handoff item at once in W0a, for the PDF in `iucn-maps/` (Decision rules).
2. ADW: full for 5, stubs for AF2.
3. Open-access tier-2 papers (`literature`, DOI).
4. Tier 3 already keyed (`smithsonian`, `sdzwa`, `government`), for gaps.
5. BirdLife: same assessment only (F8), `iucn` first.
6. Wikipedia last, and only where its cited source is read online.

`cc-birds-list`'s CSV, drafts and `source-trials/` are leads only. `size` comes from the highest tier that states a mass, never AVONET.

**Signs.** No new sign is expected: AF1 is mostly medium and AF2 small, and diet, habitat (wetlands for the Shoebill and the crane, rocky or grassland for the woodpecker, forest for the roller) and region (southern vs east, with MDG in `east-africa`) split them.
- An active sign is used only when its meaning, witness, `implies` and `denies` all hold. A newly checked one goes on the doc's reusable list.
- `preview`'s `witnessNameProblems` enforces the brief's rule; F2's gate catches the false "no"s it causes.
- If W12's dealer check fails a bird:
  1. look for a sourced trait or sign left out by mistake;
  2. then, only if this bird needs it to split its set, a new sign with every field the rules require, tests first, in an inserted unit;
  3. else leave the bird out.

**Mission tools** (`$A/tools/`, through `ts.sh`):
- `dealer-check.ts <continent> <firstId>`:
  - birds = Aves profiles with `id ≥ firstId`;
  - PASS needs a set and deck on `<continent>`, plus one on every other continent the bird has;
  - prints each bird's present countries and its named anchor's status (or the approved substitute's; F6);
  - prints F2's false-"no" list for `<continent>` and Anywhere, from the held-not-carried lists.
  - Run as `africa 86`.
- `seeds.ts <continent> <firstId> [maxSeed] [seeds…]`: from `seeds-na.ts`, with the continent a parameter and birds = Aves with `id ≥ firstId` (Gemini SC3). Per seed: each round's suspects with chips and bird marks, the mysteries, and F1's paging predictions against `C144`/`C320`/`C390`. It lists Release 2.9's tier b and tier a candidates, and with `--amphibia` the round-1 mysteries of seeds 1..40 against the AmphibiaWeb-sourced ids (F1).
- `sets.ts`: orders profiles by `id`; marks each animal's class and adds, per place, a line with the all-bird sets, birds per set and the classes birds share sets with (F3).
- Release tools as copied, read through again in W15.

**Units of work.** One per session. Every unit leaves typecheck and lint green, writes its artifacts to `$A`, and runs every DB command through `$A/dev.sh`. NA's Conventions apply, plus:
- **Expected red:** from the first profile until `ranges`, `npm test` fails only in `content.test.ts` (2 lines per bird) and in `animalBoard.test.ts`'s every-set check for a set holding a bird.
- **Leave-out** (any of the brief's reasons):
  - the profile is removed if written, its `citations.json` entries that no other profile cites are removed (no live row cites them; `docs/CONTENT_SOURCES.md:246`; Gemini SC4), later ids renumbered from 86, and `ranges` re-run if it already ran;
  - its dev `range_traced` rows are deleted under the guard in one recorded transaction (`range_traced` is keyed by `id_no`, so nothing else moves). Dev then holds exactly the shipped birds, and every expected count derives from them (Fable missed 3, Astra SC1). Its trace, sidecar and overlay stay in `traces/` for a later mission.
- **Failed check with no leave-out rule** (an older animal losing its last set; a deck that doesn't tell 5 apart; an Asia, North America or South America bot row changed with no bird reaching it; an F2 entry step 1 can't clear): first a sourced change to a new bird's profile, if one fixes it. Otherwise record it, add one handoff item at once (`Blocks: the release`), and carry on with every unit before the release. The release starts only with Danby's answer, else `MISSION_BLOCKED` there (Fable missed 4; NA did "record, handoff, carry on").
- **Tracer bug:** an inserted fix unit, re-running all 14 earlier maps.

| Unit | What | Size |
|---|---|---|
| W0a | Assessment access check for all 8 (raise any PDF ask now). Full W0 records for AF1's four (Kori, crane, ground-hornbill, Shoebill): citation, category, criteria, year, trend, elevation, habitat table, full Country Occurrence table (the anchor's row first: a lost anchor raises F6's item now), scientific name, order and family (Fable missed 1), publication date, Crossref list, and each cached BirdLife copy's result on NA's F11 same-assessment test. Raw pages deleted once extracted, as in NA. | 1 session |
| W0b | Same for AF2's four (woodpecker, yellow-billed hornbill, roller, goshawk) | 1 |
| T1–T4 | Traces, two per unit, in the brief's order: Kori + crane; ground-hornbill + woodpecker; yellow-billed hornbill + roller; Shoebill + goshawk. Each: sidecar (a wrapped citation joined by a space), `trace`, overlay read (the Shoebill's CAR patch, F7), `load --target phaser_june_dev`, overlap query, country check by the rule above, anchor status (F6). Continent-scale overlaps list 10–16 codes, so two maps fill a unit. A refusal: `--center` only on `no inset box`, else leave out. | 4 |
| P1–P8 | Profiles, one per unit, ids from 86 in the order finished: Kori, crane, ground-hornbill, woodpecker, yellow-billed hornbill, roller, Shoebill, goshawk; a bird whose anchor is lost goes last, and only with Danby's approval (F6). Each: every item in the bird file with value, key, page and a quote of at most 25 words; its held-not-carried signs (F2); `preview` with no `PROBLEM` and no `cite warn`; photo looked at; Expected red only. | 8 |
| W11 | `ranges` once, off-peak (not 03:00–04:00 UTC). Diff: the birds plus Aardvark LSO (F4); anything else investigated. Country Occurrence reading for each added code. Anchor check: the named anchor, or the approved substitute, present after `ranges` and `notPresent`, else the bird is left out (F6). Then `npm test` green and `preview` clean. | 1 |
| W12 | Analysis. Tools per above. `dealer-check africa 86` (every shipped bird PASS, decks recorded; "four birds per set" with every shipped bird in the pool). Bot on 4 places (AS, NA, SA rows = `balance-before.txt`). Deals (every deck tells 5 apart). Sets (every older AF, AS, NA and SA animal still in ≥ 1 set; F3's counts). F2's gate. F1's thresholds, calibration, seed-7 prediction and AmphibiaWeb check. Any handoff item F1, F2 or the Failed-check rule calls for goes out here. | 1 |
| W13 | Content review (before the docs, so the docs' numbers are final; Fable SC3). An `architecture-reviewer` subagent checks ≥ 2 traits per bird and every `birdlife` item against `$A/birds/` extracts, and re-reads at least one trait per bird on its cited page's `archive` copy (Fable SC4, Astra SC2). Fixes here; any trait or sign change re-runs W12's dealer check, sets, gate and seed-7 prediction. | 1 |
| W14 | Docs. `CONTENT_SOURCES.md`: the `size` row and `:155`, `:139` with the gate line (F11); the reusable sign list (signs newly checked); route results (ADW, BirdLife same-assessment results, AF2's thin accounts); F5's territory sentence beside Somaliland's. `SHAPEFILE_BEST_PRACTICES.md` Bird-specific notes: Africa outcomes (km/px placed or refused), the Shoebill's non-breeding class. `birds-candidates.md`: Africa outcome (per bird traced/refused, countries, decks dealt, all-bird set count, anchor or approved substitute). `AGENTS.md:58`. | 1 |
| W15 | Release prep. `$A/h-draft.md` in H32's form with placeholders (`<D>`, `<n shipped>`, `<check line>`, `<Africa seed and the birds it deals>`, `<seeds tried>`, 2.7's differences, the gate result). `$A/pr-body.md` (per bird, "trace vs page" km², Aardvark LSO, any substitute anchor, the gate result, rehearsal not done and why). Release tools read through; `test ! -e $A/snapshot`. | 1 |
| W16 | Pre-PR checks. typecheck, lint, test, `preview` (every profile), the gate (empty or answered), E2E seed 7 (dev has no bird species yet, so this proves code against `main`'s content), `site:build` and `e2e:site` (CI's `check` job runs it; Gemini SC5), `build` with CI's env, `git diff --stat origin/main` within Scope. | 1 |

Then the Astra code review and its fix units, the Final Verification (which re-runs W12's checks: dealer check, gate, sets, seed-7 prediction; if a number W14 wrote changed, it updates the docs), and the release. About 20 units, plus 5 stages, 1–4 review fixes, and 1–2 release sessions: about 30 of 60. The brief's bird order puts the Shoebill and the goshawk last everywhere, so the session limit costs the alternates first (after any bird waiting on F6).

**Release** (NA's Release 1–4 and `release-state.txt`, unchanged except as below; `n` = shipped birds):
- **2.2:** `snapshot.sh <merge>`, expecting species 85.
- **2.6:** `Pool: <85+n> playable of <85+n> species, …`, 0 errors, 0 warnings.
- **2.7:** every shipped bird's `clue_match_places` keys and its game continents both include `continent:africa`; the gate on `D`'s profiles is empty or answered (F2).
- **2.8, seed 7:** strict, every check, no waiver (F1; Gemini M1). The replay and F1's predictions on `D`'s profiles are re-run first and recorded. The only retry is NA's: one re-run of the same seed when its only failure is the board-timing check ("… no row moves until the move has settled …", NA's try 1); a second failure is a failure. Any failure: restore, handoff item with the output, no live-steps item, `MISSION_BLOCKED` (NA's Release 3). Dev never keeps a build whose seed 7 fails, so CI stays green.
- **2.9, Africa round** (H31 = a+b):
  1. `seeds.ts africa 86 2000` on `D`'s profiles gives two lists, each ranked by shipped birds dealt as mysteries. Both need round 1's most-chips suspect ≥ `C144`, so no run can crash at `:1337` (a crash would stop 2.9; Gemini M2):
     - **tier b** (the brief's preference; every check strict): round 1 a non-bird deck, a shipped bird as mystery in rounds 2–4, and a round-2–4 suspect ≥ `C390` (NA's lesson: the 390 px shot is searched from round 2 on);
     - **tier a** (the fallback, searched without the deck filter; Astra M3): a shipped bird as mystery in any round.
  2. Run `E2E_PLACE=continent:africa E2E_SEED=<s>` for tier b's top three in turn. The first that exits 0, passes every check and has a shipped bird in `rounds[].mysteryId` counts.
  3. If none counts: tier a's top three in turn. The first whose only failures are H31's six paging checks (below), each a coverage miss, with a shipped bird dealt, counts under (a); the handoff item says so and names them.
  4. **Coverage miss or failure** (Astra M3). A coverage miss means the run never met the situation:
     - `:1314` or `:1356` with no bad page or break in its detail;
     - the 390 px group `:2176-2182` when no sheet was found (`null` detail);
     - the end-of-run "checked at least once", "collected and checked a witness note" and sort "a run sees / reaches / freezes" checks (`:2183-2194`).

     A run whose failures are all coverage misses, or that deals no shipped bird, is recorded and the next seed tried. Anything else, in any run (a crash, `run completed` false, an invariant, a check on behaviour the run met), stops 2.9 at once: restore, handoff item with the output, `MISSION_BLOCKED`, whatever later seeds might do. 2.8's board-timing re-run applies here too.
  5. No run counts after both tiers: restore, handoff, `MISSION_BLOCKED`.

  H31's six paging checks (by name; lines at `84aa6b1b`): `:1314` "a sign group that fits on a page starts the next page whole …", `:1356` "on a 320 px phone the signs page instead of overflowing …", `:2176` "a sheet whose signs page at 390 px was found and shot …", `:2178` "the signs' pause button shows its keyboard focus ring …", `:2180` "signs keyboard pause after drag …", `:2182` "signs arrows keep focus …". `:1311` and `:1350` aren't among them: the `C144` filter makes them pass.
- **4, the handoff item in H32's form**, written only after 2.9 passes:
  - the `n` shipped bases in the `/tmp` loop;
  - `git diff --stat <D> HEAD -- db/content src/clueGame scripts/content.ts`, which must print nothing;
  - both refreshes in one `-1` transaction with `SET LOCAL statement_timeout = 0`;
  - the exact check line;
  - the Africa seed's URL and the birds its rounds deal, the seeds tried and any (a) misses;
  - any substitute anchor, and the gate result with Danby's answer (F2, F6);
  - "After your reply (agents)": the inputs check for every shipped bird id (the 7 NA and the `n` new, byte-equal), then live `species` 85+n, `clue_match_ranges` 85+n, and `range_traced` 7+n ids.

**Disk** (4.4 GB free). As NA:
- `report.json` only for runs that are diagnostic or didn't pass;
- at most two E2E folders with screenshots;
- raw pages deleted once extracted;
- `df -h /` ≥ 1 GB before every E2E and build.

Continent-scale GeoJSON is larger, about 1 MB at most each.

### The brief's questions, settled

1. **Work order and unit size:** the Units table. Assessments 2 sessions, traces 2 per session, profiles 1 per session (a bird with a lost anchor last), then `ranges`, analysis, content review, docs, prep, pre-PR. About 30 sessions.
2. **Tracing risk:** F7. The Shoebill is the riskiest, not AF1. The country rule and F5 (Mayotte) settle how countries and `notPresent` apply. The roller keeps only MDG; COM is under the line (F4). Older animals: only the Aardvark gains LSO, already `notPresent` (F4). Anchor (F6): the named code holds or the bird is left out unless Danby approves a substitute; the Kori is the likely case.
3. **Sourcing:** the source order above (F8, F9). No All About Birds. BirdLife mostly fails the same-assessment test. AF2 is thin, and the dealer check, not a trait count, decides a leave-out.
4. **Signs:** none expected (Signs). F2 lists every sign barred by name: 14 "ground" signs for the ground-hornbill and the woodpecker, two "yellow" signs for the yellow-billed hornbill, `spectacles` for the goshawk. Its gate keeps any false "no" from shipping without Danby's answer.
5. **Checks:** NA's set, with the tools generalised (F10). "All-bird sets" is counted from `sets.ts africa`'s distinct sets, plus birds per set and the classes they mix with (F3). Added: F2's gate, and F1's seed-7 prediction with the AmphibiaWeb check.
6. **Release:** NA's scripts and Release 1–4, with the changes under Release: seed 7 strict with no waiver; the Africa seed search in two tiers (b, then a with the crash filter); any failure that isn't a coverage miss restores. The handoff item is in H32's form, its counts from the shipped birds.
7. **Tracer and pipeline:** nothing broken is expected. All 8 pass `legend`, and both 3408 pages fall under NA's fix. The new things are the Shoebill's non-breeding class (handled, F7) and Mayotte → FRA (a doc rule, no code, F5). A real bug still gets a test-first fix and a re-run of the 14 earlier maps.

### Rejected alternatives
- **A pre-merge rehearsal build to see seed 7 with birds:** it writes dev while other PRs' CI play it. The offline replay predicts the deal exactly (F1), and the brief's Goal 3 order is post-merge.
- **An early Africa E2E like NA's E1:** Baseline seed 7 already plays Africa (1566/1566).
- **A seed-7 waiver on dev, or H31 (a) for seed 7:** CI plays seed 7 on dev on every PR and push, and the brief says seed 7 always runs strictly (F1).
- **Reword `feeds_on_ground`'s witness, or add a "ground"-free twin:** the doc says never reword a sign for birds, and a twin duplicates a meaning. The brief's rule stands (F2).
- **Ship the false "no"s with only a Summary note** (the first draft's F2): the game would teach a false fact; the gate costs one offline check.
- **Make the dealer mix classes:** game rules are out of Scope. F3 supplies the evidence for Danby.
- **`notPresent` FRA for the roller's Mayotte:** wrong data (France isn't listed as absent), and FRA isn't a game country there (F5).
- **Keep a bird whose named anchor is lost, on the mission's own reading** (the first draft's F6): the brief names the anchor country; only Danby can approve a substitute.
- **Stop 2.9 on any coverage miss** (Astra M3 read literally): a coverage check records that a run never met a situation, not that the game misbehaved; the counted run still holds them all, except H31's six under (a).
- **Keep a left-out bird's dev trace rows:** dev would hold a range live never gets, and the counts would drift; reloading from `traces/` is one command.
- **Trace before reading the assessments:** the country check needs the Country Occurrence table. NA's order worked.
- **Take `redList` or countries from the candidates CSV:** stale for five birds (F8).
- **Hand-edit `range.countries` (Aardvark LSO, the roller's COM):** forbidden. `ranges` and `notPresent` decide.
- **Run `ranges` after each profile:** the brief says once (NA's reason).

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **F6 replaces a brief rule, and the Kori Bustard's map shows it will be used.** The brief leaves a bird out when "it loses its anchor country", and NA enforced the documented code (its F16: "A bird without its anchor is left out"). The Kori's PNG draws Zambia under `Possibly Extant (resident)` (#8A4566, not kept); the resident fill reaches Zambia's border as a sliver at most, so ZMB will fall under the 5,000 km² line. F6 says "could". Keeping the bird is right (BWA, NAM, ZAF, KEN and TZA are each held by 7–11 profiles), but as a stated deviation, not a reading:
   - Record it under Decisions at Revision, with the map evidence.
   - Make the test checkable and drop "core range". A substitute is a present country (after `ranges` and `notPresent`) whose Country Occurrence row is extant, native and resident, and that 2 or more older Africa profiles hold as a present country. The bird must also pass `dealer-check africa`.
   - Tell Danby early. At T1, once ZMB's overlap is known, add a handoff item (`Blocks: nothing yet`): the Kori ships with the substitute unless he says to leave it out. Name the substitute in the PR body, the Summary and the live-steps item, and correct the Anchor column in `birds-candidates.md` in the docs unit.

MISSED:
1. **W0 doesn't record the assessment's order and family.** `birds-candidates.md:27` and `:266` say to confirm them at profiling. The glossary test N5 is scoped to non-birds, so a bird family missing from `FAMILY_NAMES` and the glossary passes every check, and its clue reads "Its family is X." with no plain name. Add both to the W0 record; a difference is an inserted names unit, tests first. None is expected: the dev copy's `ref.birdlife_checklist` puts the ground-hornbill under "Hornbills".
2. **The `size` rule is written twice.** `docs/CONTENT_SOURCES.md:155` (AVONET paragraph) also says "a tier-2 account's stated mass". F11 rewords only `:125`. Reword both, and `:125`'s "a second tier-2 source", or the doc contradicts itself.
3. **A bird left out after its trace is loaded** (anchor, `notPresent`, too few traits) leaves `range_traced` rows on dev that live never gets; the Baseline says dev = live. Say what happens: keep and record them (the Summary, the live-steps item's expected counts), or remove them under the guard in one recorded transaction.
4. **No rule for a failed check that has no leave-out rule:** an older African animal losing its last set, a deck that doesn't tell 5 apart, or a changed Asia, North America or South America bot row. NA decided "record, handoff, carry on". State it, so the planner can write Failure modes.

SHOULD-CONSIDER:
1. **F1's trigger:** decide by sign counts, not `B`/`m`. Round 1 needs a sheet that pages in the forced box and at 320 px; rounds 2–4 need one that pages at 390 px. NA's birds (2–5 signs) never paged, but a frog deck holding one bird is `B` and still pages. Take the paging count from the baseline report's paging sheet. In the handoff item, give Danby options (a new CI seed that `seeds.ts` finds, or H31 (a) for seed 7) and say that CI plays the same deal. Its `Blocks:` should say the release still tries the build and restores.
2. **The Shoebill's non-breeding swatch** (#E8BD61) is a lighter tint of the resident one (#D48D00): the first same-hue pair on a real map. The classifier settles two claims by the smaller residual (`scripts/trace/classify.ts`, step 3). If the outline takes in the Central African Republic patch, that is "overlay visibly wrong" (a tracer-bug unit, or a leave-out), not `notPresent` CAF alone: the polygon is drawn on the range map.
3. **Docs before the content review go stale.** Put W13 after W14, or have W14 and the Final Verification refresh the doc's numbers (decks dealt, all-bird sets). Review and Astra fixes changed traits in NA (S25).
4. **W14:** the brief says "against their cited pages". Re-read at least one trait per bird from its `archive` copy, not only the mission's own extracts.
5. **Clean-ups:** F5 names W14 for the doc sentence (docs are W13). Mission tools names W16 for the release tools (W15). "F11's test 2" in F8 and W0a means NA's F11, not this plan's. The Log says F1–F10. Put F2's false-"no" deck list in the PR body and the live-steps item too, so Danby sees it before he builds live.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. F6 allows an Africa deal to override loss of the bird’s named anchor. The brief requires both. Check the named country after `ranges` and `notPresent`. If it is absent, omit the bird unless the owner explicitly approves a substitute.
2. F2 records decks where a witness note excludes a bird known to fit it, then allows them to ship. Make that check a release gate across every reachable suspect set and mystery. Resolve confirmed false exclusions through sourced profile changes, or hold the affected content for an owner decision.
3. Release 2.9 can accept a passing seed after an earlier seed exposed a gameplay failure. Stop and restore on any failure outside H31’s paging exception. Also search for a shipped-bird mystery without the non-bird-deck filter if the preferred search finds no candidate. Seed 7 stays strict.

SHOULD-CONSIDER:
1. Derive the live load list and expected counts from the final shipped birds. Record any dev-only trace left behind when a bird is omitted.
2. Check at least one trait per bird directly against its cited page. Reviewing only the mission’s extracts cannot catch an extraction error.

Reviewed `agent/cc-birds-africa` at `168f53fc`. Remote freshness was unverified because the read-only checkout blocked `git fetch`.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **F1 / Release 2.8 allows a release-only seed-7 waiver, violating the brief and risking permanent CI breakage on `phaser_june_dev`.**
   - Evidence: [plans/2026-12-07-cc-birds-africa.md:27](file:///srv/critter-ai/worktrees/cc-birds-africa/plans/2026-12-07-cc-birds-africa.md#L27) ("Seed 7 always runs strictly"), [plans/2026-12-07-cc-birds-africa.md:146-150](file:///srv/critter-ai/worktrees/cc-birds-africa/plans/2026-12-07-cc-birds-africa.md#L146-L150), [plans/2026-12-07-cc-birds-africa.md:320](file:///srv/critter-ai/worktrees/cc-birds-africa/plans/2026-12-07-cc-birds-africa.md#L320); [.github/workflows/ci.yml:62-75](file:///srv/critter-ai/worktrees/cc-birds-africa/.github/workflows/ci.yml#L62-L75); [scripts/e2e.mjs:21-22](file:///srv/critter-ai/worktrees/cc-birds-africa/scripts/e2e.mjs#L21-L22).
   - Problem: `.github/workflows/ci.yml` runs `npm run e2e:fresh` strictly on `phaser_june_dev` with default `SEED=7` / `RESUME_SEED=7` on every push to `main` and every PR. Leaving a 93-species dev build in place under a release-only waiver (H31(a)-style) leaves CI permanently red. Also, reshuffling Africa seed 7 can fail strict checks beyond paging ([scripts/e2e.mjs:2183-2194](file:///srv/critter-ai/worktrees/cc-birds-africa/scripts/e2e.mjs#L2183-L2194), [scripts/e2e.mjs:2282](file:///srv/critter-ai/worktrees/cc-birds-africa/scripts/e2e.mjs#L2282)).
   - Fix: Remove any option to waive seed 7 on dev. If seed 7 fails with the African birds, keep `phaser_june_dev` restored at 85 species (`restore.sh`) and stop `MISSION_BLOCKED` until CI's default seed is changed in `scripts/e2e.mjs` / `.github/workflows/ci.yml` (out of Scope here) or Scope is explicitly expanded before Release 2.5.

2. **Release 2.9's H31(a) fallback crashes `scripts/e2e.mjs` if no round-1 suspect overflows the `144×64` forced box.**
   - Evidence: [plans/2026-12-07-cc-birds-africa.md:325](file:///srv/critter-ai/worktrees/cc-birds-africa/plans/2026-12-07-cc-birds-africa.md#L325); [src/components/animalBoard/AnimalSheets.tsx:397-407](file:///srv/critter-ai/worktrees/cc-birds-africa/src/components/animalBoard/AnimalSheets.tsx#L397-L407); [scripts/e2e.mjs:1317-1350](file:///srv/critter-ai/worktrees/cc-birds-africa/scripts/e2e.mjs#L1317-L1350), [scripts/e2e.mjs:2820](file:///srv/critter-ai/worktrees/cc-birds-africa/scripts/e2e.mjs#L2820).
   - Problem: `AnimalSheets.tsx` omits `button[aria-label="Pause the signs"]` when `pages.length === 1`. In round 1, `scripts/e2e.mjs:1337` unconditionally executes `tap(button())` on the round-1 suspect with the most signs in `FORCED = [144, 64]`. On an all-bird round-1 deck with thin AF2 profiles (F9), if every suspect fits on one page at `144×64`, `button()` is `null`, throwing an uncaught `TypeError` that aborts the run at `:2820` before round 1 plays a move—making "every other check passing" impossible under H31(a).
   - Fix: Require any H31(a) fallback seed to include a round-1 suspect that pages in `144×64` (so `e2e.mjs` completes), and list the exact check names covered by H31(a) ([scripts/e2e.mjs:1311](file:///srv/critter-ai/worktrees/cc-birds-africa/scripts/e2e.mjs#L1311), [:1314](file:///srv/critter-ai/worktrees/cc-birds-africa/scripts/e2e.mjs#L1314), [:1356](file:///srv/critter-ai/worktrees/cc-birds-africa/scripts/e2e.mjs#L1356), [:2176-2182](file:///srv/critter-ai/worktrees/cc-birds-africa/scripts/e2e.mjs#L2176-L2182)).

SHOULD-CONSIDER:
1. **Check the AmphibiaWeb seed probe offline in W12.** [scripts/e2e.mjs:2552-2573](file:///srv/critter-ai/worktrees/cc-birds-africa/scripts/e2e.mjs#L2552-L2573) probes seeds `1..40` on the continent with the most AmphibiaWeb-sourced facts (Africa, 4 frogs: ids 7, 11, 13, 14) for a round-1 frog mystery; adding 8 Africa birds reshuffles seeds `1..40`. Verify a hit in `seeds.ts`.
2. **Check all barred signs—not only `"ground"`—in `dealer-check.ts`.** [plans/2026-12-07-cc-birds-africa.md:290](file:///srv/critter-ai/worktrees/cc-birds-africa/plans/2026-12-07-cc-birds-africa.md#L290) limits the check to `"ground"` notes, omitting hornbill (`yellow_head`, `yellow_legs`) and goshawk (`spectacles`) from F2 ([plans/2026-12-07-cc-birds-africa.md:155-156](file:///srv/critter-ai/worktrees/cc-birds-africa/plans/2026-12-07-cc-birds-africa.md#L155-L156)).
3. **Scope `seeds.ts` by `firstId` and sort `sets.ts` by `profile.id`.** [tools/seeds-na.ts:14](file:///srv/critter-ai/agent-state/missions/cc-birds-africa/tools/seeds-na.ts#L14) matches all `Aves` (breaks on continents that already have birds), and [tools/sets.ts:19](file:///srv/critter-ai/agent-state/missions/cc-birds-africa/tools/sets.ts#L19) sorts by filename string rather than numeric `id` ([src/clueGame/pool.ts:94](file:///srv/critter-ai/worktrees/cc-birds-africa/src/clueGame/pool.ts#L94)), which drifts once ids hit 100.
4. **Drop orphaned `citations.json` entries on a post-commit leave-out.** [plans/2026-12-07-cc-birds-africa.md:298](file:///srv/critter-ai/worktrees/cc-birds-africa/plans/2026-12-07-cc-birds-africa.md#L298) deletes the profile and renumbers ids, but omits removing `citations.json` entries cited only by the omitted bird (safe pre-merge per [docs/CONTENT_SOURCES.md:246](file:///srv/critter-ai/worktrees/cc-birds-africa/docs/CONTENT_SOURCES.md#L246)).
5. **Run `npm run e2e:site` in W16.** [.github/workflows/ci.yml:42-47](file:///srv/critter-ai/worktrees/cc-birds-africa/.github/workflows/ci.yml#L42-L47) runs it in `check`, whereas W16 ([plans/2026-12-07-cc-birds-africa.md:312](file:///srv/critter-ai/worktrees/cc-birds-africa/plans/2026-12-07-cc-birds-africa.md#L312)) runs only `site:build`.

Reviewed `agent/cc-birds-africa` at `eee9f487` (remote freshness unverified: network disallowed).

## Revision notes

2026-12-07 ~06:40 UTC, architect, one round. Every MUST-FIX resolved by a design change; no item rejected outright.

- **Fable M1 / Astra M1 (anchor), conflict settled for Astra:** the brief's Decision rules leave a bird out when "it loses its anchor country", and the Anchor column names one code per bird, so F6's "reading" broke the brief. F6 now: the named anchor must be present after `ranges` and `notPresent`; a lost anchor means left out by default. Fable's part is kept as the way back the brief itself offers ("what would unblock it"): a handoff item at once (W0a or T1–T4) proposing a substitute by Fable's checkable test, and the bird's profile moves last and runs only if Danby approves by W11. Changed: F6, Anchor rule, Units (P1–P8, W0a, T1–T4, W11), Release 4, Questions 2, Rejected alternatives.
- **Astra M2 + Gemini SC2 (false exclusions):** F2 is now a release gate over all barred signs, on Africa and Anywhere, every set × mystery (enumerable: `useAnimalSession.ts:72-97`). Entries are cleared by dropping the sign from a new-bird mystery (the profile change Astra names), else handed to Danby with `Blocks: the release`. Checked in W12, W13, W16, the Final Verification and Release 2.7. Changed: F2, Signs, Mission tools, Units, Release 2.7 and 4, Rejected alternatives.
- **Astra M3 (2.9):** any failure that isn't a coverage miss, in any run, now stops 2.9, restores and blocks. Coverage misses are defined exactly (Release 2.9 step 4). A tier a search with no deck filter follows tier b. Partly rejected: Astra's literal "stop on any failure outside H31's exception" would also stop on a tried seed's end-of-run "a run sees …" miss. Those checks record that a run never met a situation, not a defect, and NA moved to the next seed on them. A real defect still ends in restore, because the counted run must pass them all, except H31's six under (a).
- **Gemini M1 (seed-7 waiver):** verified (`ci.yml:62-75`, `e2e.mjs:21-22`). "If F1's handoff was answered, follow the answer" is gone. Seed 7 is strict with no waiver; the only retry is a same-seed re-run for the board-timing check (NA's 2.8). Any failure restores dev to 85, so CI stays green. F1's handoff item now only warns and says the release will restore; anything else needs Danby to widen Scope. Changed: F1, Release 2.8, Rejected alternatives.
- **Gemini M2 (crash):** verified. `e2e.mjs:1337` taps the pause button unconditionally, and `AnimalSheets.tsx:397-407` renders it only for a sheet with more than one page; the throw aborts the run at `:2820`. Both 2.9 tiers now require round 1's most-chips suspect ≥ `C144`, a threshold measured conservatively from the kept reports. H31's six checks are listed by name and line; `:1311` and `:1350` are not among them. Changed: F1, Mission tools (`seeds.ts`), Release 2.9.
- **Fable missed 1 (order, family):** W0a records them; a difference is an inserted names unit. Changed: Checked and fine (Pipeline), W0a.
- **Fable missed 2 (`size` twice):** F11 and W14 reword `:125` (including its second-source clause) and `:155`.
- **Fable missed 3 (dev trace of a left-out bird):** its `range_traced` rows are deleted under the guard in one recorded transaction (rows are keyed by `id_no`, so renumbering is safe); its files stay in `traces/`. Changed: Units (Leave-out).
- **Fable missed 4 (failed check with no leave-out rule):** new Failed-check rule: a sourced new-bird fix first, else a handoff item (`Blocks: the release`), and carry on. Changed: Units.
- **Fable SC1:** taken. F1 decides by chip counts against measured thresholds, not `B`/`m`; the handoff text says CI plays the same deal and the release still tries and restores.
- **Fable SC2:** taken. If the Shoebill's outline takes in the CAR patch, the overlay is visibly wrong: a tracer-bug unit or a leave-out, never `notPresent` alone (F7).
- **Fable SC3:** taken. The content review (now W13) comes before the docs (now W14); the Final Verification updates the docs' numbers if they change.
- **Fable SC4 / Astra SC2:** taken. W13 re-reads at least one trait per bird on its cited page's `archive` copy.
- **Fable SC5:** taken. F5's "W14" is now right after the swap; Mission tools says W15; F8 and W0a say "NA's F11"; F2's list (with the gate result) goes in the PR body and the live-steps item. The Log's "F1–F10" (Architecture line) should read F1–F11: the lead can note it when logging this revision.
- **Astra SC1:** taken. Every count (2.6, Release 4, W12, W16) derives from `n` shipped birds.
- **Gemini SC1:** taken. W12 checks that seeds 1..40 on Africa still deal an AmphibiaWeb frog in round 1 (`seeds.ts --amphibia`).
- **Gemini SC3:** taken. `seeds.ts` takes `firstId`; `sets.ts` orders by `id`.
- **Gemini SC4:** taken. A leave-out removes the bird's `citations.json` entries that no other profile cites.
- **Gemini SC5:** taken. W16 runs `e2e:site`.

For Decisions:
- Anchor: a bird keeps only its named anchor (the `birds-candidates.md` Anchor column), present after `ranges` and `notPresent`. If it's lost, the bird is left out unless Danby approves a substitute (F6's test) by W11. Brief, Decision rules; Fable M1 vs Astra M1.
- Seed 7: strict, no waiver, on dev or anywhere. One same-seed re-run only for the board-timing check; any failure restores dev to 85 and blocks. Brief Goal 3; Gemini M1.
- False "no"s: a release gate (F2). Entries are cleared by dropping the sign from a new-bird mystery, else the release waits for Danby. Astra M2.
- Release 2.9: tier b, then tier a, both with the crash filter `C144`. Any failure that isn't a coverage miss stops and restores; coverage misses move to the next seed. Astra M3 partly rejected (Revision notes).
- A failed DoD check with no leave-out rule: fix in a new bird's profile, else handoff `Blocks: the release`, carry on.
- A left-out bird's dev `range_traced` rows are deleted; expected counts come from the shipped birds.
- Docs follow the content review (W13 review, W14 docs).

## Steps

**Conventions (every step).**
- Start per `~/.claude/CLAUDE.md` "In a mission session": `git fetch origin --prune`, `git status`, pick up `done` handoff items (a PDF ask, F6's anchor approval, F1's warning, an F2 or Failed-check answer). One step per session. S-numbers are names, not positions (a gated profile step may move).
- `A=/srv/critter-ai/agent-state/missions/cc-birds-africa`, `L=/srv/critter-ai/agent-state/missions/cc-birds-list`, `N=/srv/critter-ai/agent-state/missions/cc-birds-north-america` (forms to copy: `$N/birds/*.md`, `$N/h32-draft.md`, `$N/pr-body.md`), `MAPS=/srv/critter-ai/agent-state/data/birds/iucn-maps`, `TR=/srv/critter-ai/agent-state/data/birds/traces`, `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox`. Run from the worktree root.
- Birds, in the brief's order. `<base>` = `distribution-map-T<sis>A<assessment>`; bird file `$A/birds/<sis>-<slug>.md`; anchor = `birds-candidates.md`'s Anchor column (F6).

  | Bird | slug | sis | assessment | anchor |
  |---|---|---|---|---|
  | Kori Bustard | kori-bustard | 22691928 | 246077557 | ZMB |
  | Grey Crowned Crane | grey-crowned-crane | 22692046 | 240198049 | ZMB |
  | Southern Ground-hornbill | southern-ground-hornbill | 22682638 | 266675349 | ZMB |
  | Ground Woodpecker | ground-woodpecker | 22680945 | 118945926 (PNG); latest 288369197, see S11b | ZAF |
  | Southern Yellow-billed Hornbill | southern-yellow-billed-hornbill | 22682384 | 263685196 | BWA |
  | Cuckoo Roller | cuckoo-roller | 22682975 | 280901247 | MDG |
  | Shoebill | shoebill | 22697583 | 133840708 | UGA |
  | Pale Chanting-goshawk | pale-chanting-goshawk | 22695438 | 263715652 | BWA |

- **Dev guard:** every DB command (`trace -- trace|load`, the overlap query, `content -- ranges`, `e2e:fresh`, any `./scripts/db`) runs as `$A/dev.sh <cmd>` (asserts `critter_dev/phaser_june_dev`, else exits). Never `.env.local`; never `cat` an env file, `env`, `set -x`, or print a URL. `critter_dev` stops statements at 60 s: long ones via `./scripts/db -1` with `SET LOCAL statement_timeout = 0`. Nothing writes live; live reads only through `$A/live-ro.sh` (none planned before the release). Offline, no guard: `trace -- legend`, `content -- preview`, the bot, `$A/tools/*` (except `snapshot.sh`/`restore.sh`, release only).
- **Base checks:** `npm run typecheck > $A/sN-typecheck.txt 2>&1` and `npm run lint > $A/sN-lint.txt 2>&1` exit 0, every step. `npm test > $A/sN-test.txt 2>&1` wherever repo code or content changes. Heavy jobs (test, bot, E2E, builds) one at a time.
- **Expected red, from S9 until S17:** `npm test` may fail only in `content.test.ts` "every profile is complete…", with exactly two lines per bird profiled so far (`<bird>: no tagged Range clue (every profile needs one)`, `<bird>: no Range clue or fact (every profile needs one)`; the second absent for a bird with a hand-written `geography` clue), and in `animalBoard.test.ts`'s every-set check for a set holding a bird. The Log line names the failing tests. Anything else is real: fix before commit.
- **Tests first** (any code change): append the step's failure modes under `## Failure modes`, write them as tests, run them, each seen failing for its stated reason (`$A/sN-tests-red.txt`); then the code. Commit only green (or Expected red).
- **Found mid-step:**
  - new legend label: `VOCABULARY` row with its IUCN codes, its `tracer.test.ts` L9 row first, same step, `npm test`;
  - tracer or pipeline bug (not a threshold): commit what's done, insert a fix step right after this one, end the unit. After the fix, the 14 earlier maps (6 test, 8 NA) and every Africa map traced so far re-run and must match their earlier reports and GeoJSON;
  - an order or family missing from `speciesInfo.ts`/`glossary.ts` (S1–S2), or a sign a bird needs (S18, Signs rule 2): insert a step before that bird's profile step (or before S19), tests first, every field the sign rules require. A `src/` change also runs E2E seed 7.
- **Leave-out** (the brief's reasons only; Architecture, Units, Leave-out): why and what would unblock it in the bird file and under **Decisions**; the bird's remaining steps checked off as `left out: <why>`; no spares.
  - Profile committed: delete it and the `citations.json` entries only it cites; renumber later birds down so ids stay contiguous from 86 (file name + `id`; clue and fact ids follow). `ranges` already ran: re-run S17 items 1–5 without it, same step.
  - Dev rows, after the profile is gone: `$A/dev.sh ./scripts/db -1 -c "DELETE FROM range_traced WHERE id_no = <sis>" > $A/leftout-<sis>.txt 2>&1`. Its files stay in `$TR`.
  - Every expected count drops (`n`, 85+n, 7+n).
- **Failed check with no leave-out rule** (Architecture, Units): a sourced change to a new bird's profile first; else a Decisions line and a handoff item at once (`Blocks: the release`), and carry on with every step.
- **E2E** (only where a step says): `df -h /` ≥ 1 GB; `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox [E2E_PLACE=… E2E_SEED=…] $A/dev.sh npm run e2e:fresh > $A/sN-e2e.txt 2>&1`; exit 0 with `<n>/<n> checks passed`; artifacts per Verification, Disk.
- **Handoff:** items take the next free `H<n>` (H33 next), format per `~/AGENTS.md`, no value in a title. Named here by role: the PDF item (S1–S2), F6's anchor item (S1–S6), F1's seed-7 item (S18), F2 or Failed-check items (S18–S19), the live-steps item (release, H32's form).
- **Close:** check off, one **Log** line (UTC, what, checks), commit code + plan together, push. Never commit PNGs, sidecars, GeoJSON, overlays, page extracts, BirdLife or AVONET rows.

**Assessments** (W0; research, no repo change)

- [x] S1 · **W0a · Assessment access for all 8; full records for Kori, crane, ground-hornbill, Shoebill** (F6, F8; Fable missed 1).
  - Access check for all 8, in the table's order: route 4 (Save Page Now on `https://www.iucnredlist.org/species/<sis>/<assessment>/pdf`, then the raw `id_` capture), as NA S1. Fields from the text extract by `python3 -I $A/tools/w0-extract.py <extract>`.
  - Any bird no route reads: one PDF item at once, listing each `/pdf` URL to save into `$MAPS`, `Blocks:` those birds' profiles.
  - Full W0 record for the four in their bird files (`$N/birds/*.md` form): citation, category, criteria, year, trend, elevation, habitat table, full Country Occurrence table (anchor's row first), scientific name, order and family, publication date, Crossref list (`$L/source-trials/crossref/<sis>.txt`), and each cached BirdLife copy (`$L/source-trials/birdlife-wayback/`) with its result on NA's F11 test 2 (same assessment).
  - An anchor row that isn't extant, native and resident: F6's item at once (`Blocks: the <bird>'s profile`), with a substitute by F6's test (Traces, anchor status).
  - Order and family against `src/clueGame/speciesInfo.ts` and `glossary.ts`: one missing → insert a names step (Found mid-step).
  - Raw pages deleted once extracted (`python3 -I`); text extracts stay in `$A/birds/` (S19 needs them).
  - Verify: 8 bird files with their access result, 4 complete; the PDF item filed if any route failed; nothing in the repo changed but the plan; base checks.

- [x] S2 · **W0b · Full records: woodpecker, yellow-billed hornbill, roller, goshawk** (F8, F9). As S1. A PDF Danby saved into `$MAPS` since S1: read it and complete that record.
  - Verify: 8 records complete, or pending the PDF item; base checks.

**Traces** (T1–T4; dev data, no repo change unless a `VOCABULARY` label). Per map, recorded in the bird file:
- `npm run trace -- legend $MAPS/<base>.png > $A/legend-<sis>.txt`.
- Sidecar `$MAPS/<base>.json` in NA's form (`legend` labels, colours and `hatched`; `citation`, a wrapped one's two lines joined by one space; `scaleBarKm`), read from crops.
- `$A/dev.sh npm run trace -- trace $MAPS/<base>.png --out $TR`; read the overlay `$TR/<base>.overlay.jpg` (Read tool) for fit and specks.
- `$A/dev.sh npm run trace -- load $TR/<base>.geojson --target phaser_june_dev > $A/load-T<sis>A<assessment>.txt 2>&1`.
- `$A/dev.sh ./scripts/db -v iucn=<sis> -f $A/tools/overlap.sql > $A/overlap-<sis>.txt` (overlap + speck census, read only).
- Country check by Target design, Country rule: per code its km², the 5 % / 5,000 km² line, its Country Occurrence row, the action (keep, `notPresent` `uncertain`, its own status, "traced, under the line", "listed, not traced"). SSD→SDS; SOL takes Somalia's status; Mayotte's row covers FRA (F5).
- Anchor status (F6): the anchor passes the line and its row is extant, native and resident; else F6's item at once, `Blocks: the <bird>'s profile`, with the map evidence and a substitute that passes F6's test: present after the line and `notPresent`, row extant, native and resident, a present country of ≥ 2 older Africa profiles (count from `db/content/animals/*.json`, `range.countries` minus `redList.notPresent`); the bird must still pass `dealer-check africa` (S18).
- Refused: keep `<base>.refused.txt`; `--center` only on `georef: no inset box`; otherwise leave out. Overlay visibly wrong, or `notPresent` would remove every country: leave out.
- Verify: legend, report, overlay, load and overlap paths in the bird file; base checks; `npm test` if `VOCABULARY` changed.

- [x] S3 · **T1 · Kori Bustard, Grey Crowned Crane.** Kori per F7: keep `Extant (resident)` only; `Possibly Extant (resident)` (#8A4566) and hatched `Possibly Extinct` not kept; 500 km bar. ZMB measured: under the line → F6's item now (one item: if S1 filed it, add the map evidence there).
- [x] S4 · **T2 · Southern Ground-hornbill.** (The woodpecker's trace moved to S11b, S2.)
- [x] S5 · **T3 · Southern Yellow-billed Hornbill, Cuckoo Roller.** Roller: MDG kept; COM "traced, under the line" (F4); FRA's overlap on Mayotte is covered by Mayotte's row, no `notPresent` (F5).
- [x] S6 · **T4 · Shoebill, Pale Chanting-goshawk.** Done for the goshawk; the Shoebill placed but its outline took in the CAR patch (tracer bug, Decisions) → S6b, S6c. Shoebill per F7: 3408 px page; inland frame (may refuse); `Extant (non-breeding)` (#E8BD61, the CAR patch) not kept. An outline that takes in the CAR patch is "overlay visibly wrong" (tracer-bug step or leave-out), never `notPresent` CAF alone; CAF edge specks from a correct outline → rule (b), `notPresent` `uncertain`.
- [x] S6b · **Tracer fix · a non-kept class's patch classified as kept** (Found mid-step; Decisions S6). Evidence: `$A/birds/22697583-shoebill.md`, "Trace (S6)". The Shoebill's `Extant (non-breeding)` patch (page px (232,205,134), = row 2 #E8BD61 at α 0.665) ends in `Extant (resident)` (GeoJSON part 0, 20.69 E 8.64 N), while `alpha2` = 0.665 is right and `pixels2` = 40,458 sits elsewhere. Find where in `scripts/trace/classify.ts` (fill-like decision by colour, the 50 % rule's "smaller residual", the unobserved fill) or `vectorize.ts`/`finish` the patch goes to class 1.
  - Failure modes under `## Failure modes` first, then tests in `tests/` (a synthetic two-class frame: a pale non-kept patch beside a darker kept fill must not be kept), each seen failing (`$A/s6b-tests-red.txt`); then the fix. No threshold change.
  - Re-run the 14 earlier maps (6 test, 8 NA) and the 5 Africa maps traced (crane, ground-hornbill, yellow-billed hornbill, roller, goshawk) into `/tmp/s6b-retrace/`: reports' metrics (bar `elapsedS`, `maxRssMb`) and GeoJSON (bar `traced_on`) must equal the kept ones; any difference stops the fix (record it; leave the Shoebill out instead).
  - Verify: `npm test`, typecheck, lint; a `src/`-free change needs no E2E. If no fix holds every earlier map: Shoebill left out (brief: overlay visibly wrong), S6c and S15 checked off `left out`.
- [x] S6c · **T4b · Shoebill retrace** after S6b: trace, overlay read (the CAR patch must be outside the magenta), load on dev, overlap, country check by the Country rule (UGA anchor), as T1–T4.

**Mission tools** (W12, tools part; moved before the profiles so P1–P8 write F2's list in the format the dealer check reads, and so the tools are proved on today's 85 before any bird exists). `$A/tools/`, never committed; no repo change. Failure modes SD, DC and ST are checks written before the code, each run and recorded.

- [x] S7 · **W12 tools 1/2 · `seeds.ts`, paging thresholds, calibration** (F1, F10; Fable SC1, Gemini SC1, SC3).
  - `$A/tools/seeds.ts <continent> <firstId> [maxSeed] [seeds…] [--amphibia]`, from `seeds-na.ts`, per Target design, Mission tools: birds = Aves with `id ≥ firstId`; per seed, each round's suspects with chips and bird marks, and the mysteries; F1's predictions against `C144`/`C320`/`C390`; Release 2.9's tier b and tier a lists, both filtered by `C144`; `--amphibia`: the first of seeds 1..40 whose round-1 mystery on the continent is AmphibiaWeb-sourced (Africa: 7, 11, 13, 14).
  - Thresholds from the kept reports (`$A/e2e-baseline/report.json`, `$N/e2e-final/report.json`, `$N/e2e-postmerge/{seed7,na-seed18}/report.json`, `$N/e2e-postmerge/*-report.json`, `$N/e2e-na-before.json`) → `$A/paging-thresholds.txt`, each value with the run and sheet that sets it: `C144` = 1 + the most chips of any sheet seen on one page at 144×64; `C320`, `C390` = the fewest chips of a sheet seen paging at that width.
  - SD1–SD5 → `$A/s7-seeds-checks.txt`.
  - Verify: SD1–SD5 pass; base checks; nothing in the repo changed but the plan.
- [x] S8 · **W12 tools 2/2 · `dealer-check.ts`, `sets.ts`, F2's list format** (F2, F3, F6, F10; Gemini SC2, SC3).
  - `$A/tools/dealer-check.ts <continent> <firstId> [--held <file>] [--anchor <sis>=<code>]` per Target design, Mission tools:
    - birds = Aves with `id ≥ firstId`; PASS = a set and deck on `<continent>` plus one on every other continent the bird has;
    - per bird: present countries, and its anchor (from `birds-candidates.md`'s Anchor column by `iucnId`, or `--anchor` for a substitute Danby approved, under Decisions) present or not;
    - F2's false-"no" list for `<continent>` and Anywhere: every distinct set holding a bird, every member as mystery, each dealt note whose sign a non-fitting suspect holds but doesn't carry, from `--held` (default `$A/birds/held-not-carried.json`);
    - ends with `birds: <p> PASS of <n>` and `false-no: <k> entries`.
  - `$A/birds/held-not-carried.json`, created as `{}`: `{ "<sis>": [ { "sign", "source", "url", "quote" (≤ 25 words), "note" (optional) } ] }`, keyed by `sis` (stable when ids are renumbered). An unknown sis or sign key is an error.
  - `$A/tools/sets.ts`: profiles ordered by `id`; each animal marked with its class; per place one line: all-bird sets `<a> of <k>`, birds per set, classes birds share sets with. New mode `check <before.txt> <after.txt>`: per place, every older animal of before in ≥ 1 after set, then `RESULT PASS|FAIL` (NA's `sets-check.txt` form).
  - DC1–DC6, ST1–ST3 → `$A/s8-tools-checks.txt`.
  - Verify: all pass; base checks; nothing in the repo changed but the plan.

**Profiles** (P1–P8; content, one bird a step, ids from 86 in the order finished). Each profile step:
- Gate: assessment read (S1–S2, or the PDF item's file), trace placed and loaded, country check done, named anchor present (S3–S6) or Danby's approval of F6's substitute (Decisions). Gate fails: don't check the item; move it below the last profile step, Log it, and do the next profile step in this session. Reached again after every other profile, still gated: left out (Leave-out); its handoff item's `Blocks:` becomes "the next bird mission".
- `db/content/animals/<id>-<slug>.json`, id = next free from 86. Fields per NA's Target design, Content, Profiles (`plans/2026-12-06-cc-birds-north-america.md`):
  - `scientificName` as the assessment spells it; the Red List's `taxonomy` with `class: "Aves"`; `iucnId`;
  - `redList` from the W0 record, never the CSV (F8), with `notPresent` by the country check;
  - `sources.iucn` = `redList.url`; `sources.iucn_range_traced` = `<redList.url>#geographic-range`, its `citations.json` entry `{ "accessed": "2026-12-07", "cite": <the sidecar's citation, verbatim> }` (the PNGs' download date);
  - no `range` (S17 writes it); photo: the candidates doc's checked Commons file (500 px thumb), looked at.
- Sources in Target design's order: the assessment; ADW; open tier-2 papers (`literature`, DOI); tier 3 already keyed; BirdLife same-assessment only; Wikipedia last, only where its cited source is read online. `$L`'s CSV, drafts and `source-trials/` are leads only. `size` from the highest tier that states a mass, never AVONET. A trait no source states is left out; whether a thin bird still deals is S18's call (F9).
- Signs: an active sign only when its meaning, witness, `implies` and `denies` all hold (record newly checked ones for S20). Never a barred sign (`preview` flags `witnessNameProblems`). Every barred sign the sources say the bird holds goes in its held-not-carried list: the bird file (with the quote) and `$A/birds/held-not-carried.json` (F2).
- Bird file: every trait, clue and fact with value, source key, page (and archive) and a quote of at most 25 words.
- Same commit: every cited page's `citations.json` entry; a `sources.json` row only for a new source a fact needs.
- Verify: `npm run content -- preview "<common name>" > $A/birds/<sis>-<slug>-preview.txt 2>&1`: no `PROBLEM`, no `cite warn`; photo looked at; base checks; `npm test` Expected red only.
- Cleanup: raw pages deleted; text extracts kept.

- [x] S9 · left out: Kori Bustard map refused at S3 (`georef: not placed`, inlierFraction 0.177; Decisions). ~~**P1 · Kori Bustard** (id 86 unless moved).~~ ADW full. Gate: ZMB present per S3, or F6 approval; expected to move (F6).
- [x] S10 · **P2 · Grey Crowned Crane** (id 86). ADW full; wetlands.
- [x] S11 · **P3 · Southern Ground-hornbill** (id 87). ADW full. The 14 "ground" signs are barred (F2): those its sources say it holds (e.g. `feeds_on_ground`) go in its held-not-carried list.
- [x] S11b · **T2b · Ground Woodpecker** (moved from S4 at S2: its 2017 PNG is superseded by A288369197, 2026-2; H33 asks Danby for the 2026 page PNG). `distribution-map-T22680945A288369197.png` in `$MAPS` → trace it, `<base>` and the profile's `redList` on A288369197 (record in `$A/birds/22680945-ground-woodpecker.md`, "Latest assessment"). Absent → trace the 2017 PNG; profile on A118945926 (the brief's PNG rule; `tracedRangeProblems` needs one assessment for both), flagged "superseded by 2026-2, map awaited (H33)" in the PR and Summary; H33 stays open. Either way: 3408 px page (NA's S2 layout), 100 km bar; LSO expected over the line (F4: the Aardvark gains LSO at S17). Trace steps as T1–T4.
- [x] S12 · **P4 · Ground Woodpecker** (id 88). Assessment per S11b. ADW stub (F9): the assessment and open tier-2 papers. The 14 "ground" signs barred: `burrower`, `feeds_on_ground`, `never_climbs` if sourced go in its list.
- [x] S13 · **P5 · Southern Yellow-billed Hornbill** (id 89). ADW stub (F9). `yellow_head`, `yellow_legs` barred (F2).
- [x] S14 · **P6 · Cuckoo Roller** (id 90). ADW stub (F9). MDG only; COM under the line, FRA covered by Mayotte's row (S5).
- [x] S15 · **P7 · Shoebill** (id 91). ADW full. CAF per S6.
- [x] S16 · **P8 · Pale Chanting-goshawk** (id 92). ADW full. `spectacles` barred (F2).

**Ranges, analysis, review, docs, release prep, pre-PR**

- [x] S17 · **W11 · `ranges`, once** (F4, F5, F6; content + dev read).
  - Gate: every profile step done or left out, moved ones included; `npm run content -- preview` prints no `PROBLEM` (`ranges` refuses otherwise).
  1. Not 03:00–04:00 UTC (nightly backup): `$A/dev.sh npm run content -- ranges > $A/ranges-run.txt 2>&1` (~2 min, read only).
  2. `git diff db/content/animals > $A/ranges-diff.patch`. Expected: the bird profiles, plus LSO in `57-aardvark.json`'s `range.countries` (F4; already `notPresent` `uncertain`). Anything else: find the cause first (specks, the overlap on that code); a real change is kept, read against that animal's assessment, listed for the Summary.
  3. Each code the diff adds to any profile: Country Occurrence reading by the Country rule; `notPresent` edits in the same commit. Record the roller's COM ("traced, under the line") and FRA (dropped by `ranges`, F5).
  4. `npm test > $A/s17-test.txt 2>&1` fully green; `npm run content -- preview > $A/s17-preview.txt 2>&1` clean for every profile.
  5. Anchor: each bird's named anchor (or approved substitute) in `range.countries` minus `notPresent`, appended to `$A/ranges-run.txt` and the bird file. Missing: leave out, re-run 1–4 without it.
  - Verify: item 4; base checks.

- [x] S18 · **W12 · Dealer check, F2 gate, balance, deals, sets, seed-7 prediction** (F1, F2, F3, F6, F9; analysis).
  - Runs, one at a time:
    - `$A/tools/ts.sh $A/tools/dealer-check.ts africa 86 > $A/dealer-check.txt`
    - `node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america > $A/balance-after.txt` (~6 min)
    - `node scripts/run-typescript.mjs scripts/balance-044.ts --deals --places africa,asia,north-america,south-america > $A/deals-after.txt`
    - `$A/tools/sets.sh sets africa asia north-america south-america > $A/sets-after.txt`; `$A/tools/sets.sh check $A/sets-before.txt $A/sets-after.txt > $A/sets-check.txt`
    - `$A/tools/ts.sh $A/tools/seeds.ts africa 86 40 7 --amphibia > $A/seed7-prediction.txt`
  - Must show:
    - every shipped bird PASS with its anchor present; decks recorded (Goal 1's "four birds per set": every shipped bird in the pool);
    - `diff <(grep -E '^\| (asia|north-america|south-america) ' $A/balance-before.txt) <(grep -E '^\| (asia|north-america|south-america) ' $A/balance-after.txt)` prints nothing;
    - `deals-after.txt`: `<k> of <k> decks tell all 5 apart`; Asia 15, North America 12, South America 12 sets, as `deals-before.txt`;
    - `sets-check.txt` `RESULT PASS` (every older AF, AS, NA and SA animal in ≥ 1 set), and Africa's F3 line;
    - `false-no: 0 entries`, after resolutions;
    - seed 7 meets `C144`, `C320` and `C390`, and seeds 1..40 have an AmphibiaWeb hit.
  - Handling:
    - A bird FAILs: Target design, Signs: a sourced trait or sign left out by mistake → profile fix, re-run; else a new sign it needs → insert a step before S19, tests first; else leave out (re-run S17 and these runs without it; insert S18b if it doesn't fit).
    - F2 entries, by F2's order: (1) mystery id ≥ 86: drop the sign from its profile, add the sign to its held-not-carried list with `"note": "dropped by the F2 gate"`, re-run the dealer check, deals, sets and the gate, `npm test`, preview; same commit. (2) Otherwise: the Failed-check rule; its item lists the entries and the options (ship as is; leave the bird out; a sign or wording change in a later mission), `Blocks: the release`.
    - Any other failed check with no leave-out rule: Conventions.
    - A seed-7 prediction or the AmphibiaWeb hit fails: F1's item at once (`Blocks: nothing yet`) with F1's text: the prediction; CI plays the same deal on dev; the release will still merge and deploy, then try the dev build, run seed 7 strictly and restore dev to 85 species if it fails, ending `MISSION_BLOCKED`; anything else (another CI seed, an `e2e.mjs` change) needs Danby to widen Scope.
  - Verify: base checks; `npm test` and preview if a profile changed.

- [x] S19 · **W13 · Content review** (Fable SC3, SC4; Astra SC2).
  - An `architecture-reviewer` subagent → `$A/content-review.md`: ≥ 2 traits per shipped bird and every `birdlife` item against the `$A/birds/` extracts, and ≥ 1 trait per bird re-read on its cited page's `archive` copy. It lists every mismatch.
  - Each mismatch fixed here (profile, `citations.json`, bird file) or split into steps before S20. Any trait or sign change: re-run S18's dealer check, sets and check, gate and seed-7 prediction → `$A/s19-*.txt`, with S18's must-shows and handling.
  - Verify: base checks; `npm test` green; preview clean for every bird.

- [x] S20 · **W14 · Docs** (F2, F5, F7, F11; Fable missed 2). Line numbers at `84aa6b1b`.
  - (S2) `CONTENT_SOURCES.md` Research access, latest-assessment check: IUCN's DOIs from 2026-2 use prefix 10.83278 at DataCite, which the Crossref query (10.2305) can't see; add `curl -g 'https://api.datacite.org/dois?prefix=10.83278&query=id:*t<taxon>a*'` beside it, and the page's "not the latest assessment" warning as a check.
  - `docs/CONTENT_SOURCES.md`:
    - the Birds `size` row (`:125`): the highest-tier source that states a mass; near a band edge a second source of tier 1 or 2; `:155` (AVONET) points to that row;
    - `:139`: the woodpecker beside the ground-hornbill, the probe's barred list (F2), one line on the false-"no" gate;
    - `:136` reusable list: signs newly checked in S9–S16;
    - route results: ADW full or stub, BirdLife same-assessment results, AF2's thin accounts;
    - F5's territory sentence beside Somaliland's (`:26`).
  - `docs/SHAPEFILE_BEST_PRACTICES.md`, Bird-specific notes: Africa outcomes (km/px, placed or refused), the Shoebill's non-breeding class and its same-hue swatch pair.
  - `docs/research/birds-candidates.md`, Africa outcome: per bird traced, refused or left out, countries, decks dealt, all-bird sets `<a> of <k>`, anchor (the Anchor column changes only for a substitute Danby approved).
  - `AGENTS.md` Birds line (`:58`): Africa's birds and ids. `CONTEXT.md` only for a new term.
  - Verify: `rg -n '85 animals' src/site AGENTS.md CONTEXT.md README.md` prints nothing; `git diff --stat` docs only; base checks.

- [x] S21 · **W15 · Release prep: live-steps draft, PR body, release tools** (Release 4; F2, F6; Astra SC1).
  - `$A/h-draft.md`: H32 (`/srv/critter-ai/handoff/critter-connect.md`, `## Closed`) as the form, with Architecture Release 4's content:
    - the `/tmp` loop over each shipped bird's `<base>` (`critter-vps:` alias);
    - placeholders `<D>`, `<n shipped>`, `<check line>`, `<Africa seed URL and the birds it deals>`, `<seeds tried, (a) misses>`, `<2.7 differences>`, the F2 gate result with Danby's answer, any substitute anchor;
    - "After your reply (agents)": the inputs check on the 7 NA and `n` shipped ids (byte-equal), then live `species` 85+n, `clue_match_ranges` 85+n, `range_traced` 7+n ids.
    - Written to the handoff file only by the release, after 2.9 counts.
  - `$A/pr-body.md`: what changed; per bird traced, refused or left out; "trace vs page" countries with km²; the Aardvark's LSO; any substitute anchor; F2's list and the gate result; F3's all-bird sets; rehearsal build not done and why (Rejected alternatives); ends with the PR attribution line.
  - Release tools read through (`snapshot.sh`, `restore.sh`, `dev-snapshot.sql`, `dev-restore.sql`, `dev-content-hash.sql`, `content-hash.expr.sql`, `refresh.sql`). Never run `snapshot.sh` or `restore.sh` before the release.
  - Verify: `rg -n 'missions/cc-birds-north-america|worktrees/cc-birds-north-america|cc-add-animal-trial' $A/tools $A/dev.sh $A/live-ro.sh` prints nothing; `bash -n` both wrappers; `test ! -e $A/snapshot`; `$A/dev.sh ./scripts/db -f $A/tools/dev-content-hash.sql > $A/s21-dev-hash-now.txt` (read only) shows `species 85`; base checks.

- [x] S22 · **W16 · Pre-PR checks: the full Verification** (Definition of done, final-commit list; Gemini SC5).
  - The Final Verification block (## Verification) with `P=s22`; E2E E1 → `$A/e2e-s22/`; then `$A/e2e-baseline/report.json` → `$A/e2e-baseline-report.json` and the folder deleted (Disk).
  - Must show: Verification's list. The F2 gate and every `Blocks: the release` item recorded as empty, answered or waiting (waiting: the release can't start; Release 0).
  - A path outside Scope in `$A/s22-diffstat.txt`: revert it, or record why.
  - Verify: every must-show holds; `git status` clean after the E2E.

**Code review fixes** (Astra code review, 2026-12-07: M1–M5 accepted, M6 already the release gate H34; Decisions). After these, the final unit re-runs the full Verification (P=final) before the Summary.

- [x] S23 · **Astra M2 · C8's fixture gets a partial-cover edge** (`tests/trace/tracer.test.ts:407`). C8 claims the kept class keeps its anti-aliased edge, but the synthetic map draws every range pixel at full α, so it passed Astra's prototype that lost 3,246 real resident edge pixels on the Shoebill.
  - Failure modes first under `## Failure modes` (a fix that hands the kept class's partial-cover ring to the pale class; one that hands the pale strip's ring to the kept class). Then give the resident shape in `paleClassified()` (or a new scene beside it) a 1–2 px ring at partial cover (α between 0.2 and 0.8 of the class's α), as the page renderer draws it, and assert which class keeps that ring (the kept class, within C8's 1 % / 2 px).
  - Must pass on today's `classify.ts` (it keeps the Shoebill's resident edge, S6c's overlay). If it fails, today's tracer loses real edge: record it, and S24 fixes both.
  - Verify: `npm test`; typecheck, lint (`$A/s23-*.txt`). No `src/` change, no E2E.
  - Done: `coverShape` in `tests/trace/synthetic.ts` (exact in x, 4 sub-rows) + `antialias` per class; the pale scene draws both classes anti-aliased; C8 asserts the ring (E1–E4). Today's tracer passes: ring 930 px (cover 0.5–1.0), kept 96.99 %, pale 0, area 0.000 %, edge 1 px. The naive "full α wins" mutant (no AREA_R opening in `interiors`) now fails C8 (kept 86.9 % of its ring; it passed before, S6b) → `$A/s23-mutant-naive.txt`. S24's C9 builds on this scene.
- [x] S24 · **Astra M1 · a narrow non-kept strip of the kept hue goes to the kept class** (`scripts/trace/classify.ts:428`, `interiors`). A pale non-kept strip narrower than the AREA_R opening has no interior, so the residual rule hands it to the darker kept class (Astra: a detached 200 × 4 strip, all 800 px resident).
  - Tests first: failure mode + test C9 (S23's scene plus a detached ≤ 4 px wide pale strip away from the kept fill: 0 px of it kept, ≥ 99 % non-kept), seen failing (`$A/s24-tests-red.txt`) for that reason; C7, C8 (with S23's edge) stay green.
  - Fix (no threshold, no new constant): an unclaimed pixel (no class's interior) joins a class only if it unblends at that class's full α or touches that class's interior through member pixels; a detached component of full-α pale pixels that never reaches the kept interior stays non-kept. Keep it the smallest change that turns C9 green with C7, C8 green.
  - Re-run every earlier map into `/tmp/s24-retrace/` as S6b did (14 earlier + the 7 Africa maps + the refused Kori): metrics (bar `elapsedS`, `maxRssMb`) and GeoJSON (bar `traced_on`) equal the kept ones, Kori refuses on the same metric (`$A/s24-retrace.txt`). A changed map: stop, record it, revert the fix, and put M1 under Decisions as a known limit (listed in the PR) instead.
  - Verify: `npm test`; typecheck, lint; no `src/` change, no E2E.
  - Done, **fix reverted, M1 a known limit**. C9 (S23's classes + a pixel-aligned 200 × 4 pale strip + a sand tone (250,251,236), since the generator's land gave the kept class no partial-cover fit; N1) red on today's code: 297 of 800 strip px kept (`$A/s24-tests-red.txt`). Fix tried: outside every interior a class claims only within reach (through its members) of a member at full α; C7–C9 green, real Shoebill page with 3 planted strips 156/12/0 → 0/0/0 kept. Retrace stopped after 8 maps: 5 of 7 compared changed (T12763 and T22678111, single-class, lose kept islands; T15485's Possibly Extant 9,247 → 267 px; T23179; T21350 refusal metrics); today's code re-traces T15485 equal to the reference (`$A/s24-retrace.txt`). Reverted (`$A/s24-fix-reverted.patch`); C9 kept as a `todo` in its own scene (runs, fails 297/800, doesn't fail the run). `classify.ts` = HEAD; `synthetic.ts` gains `fitFor`, `pixelRect`. PR body + `SHAPEFILE_BEST_PRACTICES.md` list the limit. test 339 pass + 1 todo, typecheck, lint 0 (`$A/s24-*.txt`).
- [x] S25 · **Astra M3 · Grey Crowned Crane holds `often_in_trees`** (`db/content/animals/86-grey-crowned-crane.json`). Its meaning includes sleeping in branches; the AEWA Grey Crowned-crane action plan (AEWA Technical Series No. 59, §1.4, PDF p. 12–13: "Grey Crowned-cranes roost primarily in tall trees in the vicinity of wetlands"; they leave the roost at dawn and return at nightfall) plus ADW ("arboreal"; long hind toes to roost in trees) support it. S9 left it out on the assessment's "roosts in water … or perches on nearby trees"; the action plan settles which is usual. A roller round that excludes the crane by it is a false "no".
  - Source: register the action plan by the source rules (`db/content/sources.json` tier per `docs/CONTENT_SOURCES.md`; an intergovernmental plan citing field studies), `citations.json` entry, archive copy (Wayback) per the citations rule. If the rules don't admit it at a tier that may carry a sign: Decisions line, M3 rejected with that reason, no profile change.
  - Profile: a sourced clue ("It roosts mostly in tall trees near wetlands, leaving at dawn and coming back at nightfall.") tagged `often_in_trees`; check `denies` (nothing the crane holds denies it) and the witness name rule. Bird file: move `often_in_trees` from "Considered, not used" to carried, with the quote.
  - Re-run S18's checks as S19 did (`$A/s25-*.txt`): preview (no PROBLEM / cite warn), dealer check (7/7 PASS, anchors), sets + sets check, deals, seed 7 prediction (C144/C320/C390), tiers b / a, the F2 gate (H34's list: same, or update H34 and the PR body), bot Africa row. A dealer-check FAIL: Failed check rule.
  - Verify: `npm test`; typecheck, lint; `$A/pr-body.md` updated if decks, seed 7 or the gate changed.
  - Done: clue behavior/4 "It roosts mostly in tall trees near wetlands, leaving at dawn and coming back at nightfall." `[often_in_trees]`, `government`, url the AEWA PDF (§1.4, PDF p. 14–15: "roost primarily in tall trees in the vicinity of wetlands"; leave "between dawn and an hour after dawn and return around nightfall"). `citations.json`: the plan's recommended citation (Morrison 2015, AEWA TS 59), archive `20260917082302` (Wayback digest = the live PDF's SHA-1). Bird file: carried, quote; text kept `$A/birds/22692046-grey-crowned-crane-aewa-ts59.txt`. Re-runs = S19 bar the crane: dealer 7/7 PASS, anchors, gate 8 entries (same list; Cuckoo Roller's `often_in_trees` note fits 3, crane fits it); sets = S19, check PASS; deals 63/63 same (timing only); seed 7 `7 90 55 29` C144/C320/C390 yes; tiers b 17 / a same seeds (crane 6 → 7 chips); bot AS/NA/SA = before, Africa careful 83 %, reader 60 %. PR body: Sources line names the plan. preview clean; test 339 + 1 todo; typecheck, lint 0 (`$A/s25-*.txt`).
- [x] S26 · **Astra M4 · Ground Woodpecker's generated clues cite the 2017 page** (`88-ground-woodpecker.json:18`). `profileClues` cites `sources.iucn` (the 2017 assessment, A118945926) for systems, habitats, elevation and taxonomy, but `systems` (terrestrial only) and `elevation` come from 2026 (A288369197); the 2017 page lists Freshwater, so "fresh water: no" cites a page saying yes.
  - First check what binds `sources.iucn` (`rg -n "sources" src/clueGame/profiles.ts`; `tracedRangeProblems` binds `redList.url` and `sources.iucn_range_traced`). If nothing binds it to `redList.url`: set `sources.iucn` to `https://www.iucnredlist.org/species/22680945/288369197`, so every generated `iucn` clue and every own item without `url` cites 2026; then check each such item against the 2026 text (`$A/birds/22680945-ground-woodpecker-iucn-2026.txt`): habitats identical (S2), covering and birth hold, taxonomy same. `redList` and the trace stay 2017 (H33). Else the smallest change that makes the systems and elevation clues cite 2026, and record it.
  - `citations.json`: the 2026 page's entry already exists (S12); the 2017 entry stays if `redList.url` still cites it.
  - Verify: `npm run content -- preview` for 88 shows the systems and elevation clues' url = the 2026 page, no PROBLEM / cite warn; `npm test`; typecheck, lint. No tag change, so no dealer re-run.
  - Done: nothing binds `sources.iucn` (only `redList.url` + the trace) → `sources.iucn` = 2026 page. Moved to 2026 (`$A/s26-urls-diff.txt`): taxonomy ×4, systems ("It lives on land."), habitats ×10, covering, birth, both Red List lines, 2 own clues, 2 facts; each holds in the 2026 text (bird file). "road cuttings and old, empty buildings" not in 2026 → `url` pinned to 2017. No `elevation` field (the elevation clue already cited 2026 by `url`). Range clues stay 2017 traced. Preview (`woodpecker` and all) no PROBLEM / cite warn; test 339 + 1 todo; typecheck, lint 0; PR body line updated (`$A/s26-*.txt`).
- [x] S27 · **Astra M5 · the goshawk's "not protected by law" clue** (`92-pale-chanting-goshawk.json:184`). South Africa's Northern Cape lists *Melierax canorus* as specially protected (Northern Cape Nature Conservation Act 2009, Schedule 1). Reword to what holds across its range without a legal claim ("It is sometimes shot by landowners or hit by cars along roads.", ADW), and check `$A/birds/22695438-pale-chanting-goshawk.md` and the PR body for the same claim.
  - Verify: preview (no PROBLEM / cite warn); `npm test`; typecheck, lint. No tag change.
  - Done: clue now "It is sometimes shot by landowners or hit by cars along roads." (ADW; legal claim dropped). Bird file row reworded with the reason; PR body had no such claim. preview exit 0, no PROBLEM / cite warn; test 339 + 1 todo; typecheck, lint 0 (`$A/s27-*.txt`).

**Risks.**
- F6: the Kori Bustard's ZMB is likely under the line, so its profile waits for Danby; without his approval it's left out (7 birds).
- F7: the Shoebill may refuse (inland frame) or take in the CAR patch; then the goshawk is AF1's only alternate left.
- F9: AF2's thin accounts can fail S18's dealer check (leave-out).
- F2: an entry on an older animal's note, or a drop that fails a check, holds the release for Danby.
- F1: seed 7 on the post-merge build can still fail strictly: dev is restored and the mission blocks (S18 warns early). 2.9 can find no seed that counts: same.
- Sessions: 22 steps + inserted steps + 1–4 review fixes + Final + 1–2 release ≈ 35 of 60, after 7 stages.

## Verification

E2E first. Before the merge, dev has no bird `species` row, so E1 and E2 play `main`'s content on the branch's code: they prove the code (no `src` change is planned, so they should equal the Baseline: seed 7, 1566/1566, mysteries `7 69 68 41`). The birds' content is proved offline: `content -- preview`, `npm test`'s `validatePool` and every-set checks, the dealer check and F2's gate, the bot, deals, sets and F1's seed-7 prediction. The birds' first E2E runs are E3 and E4, in the release.

**E2E scenarios** (headless, `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox`, under `$A/dev.sh`):

| ID | Where | Command | Must show | Kept |
|---|---|---|---|---|
| E1 | S22 | `… $A/dev.sh npm run e2e:fresh` (seed 7); `npm run e2e:site` | exit 0, `<n>/<n> checks passed`, seed 7; site test exit 0 | `$A/e2e-s22/`, `$A/s22-e2e.txt`, `$A/s22-e2e-site-report.json` |
| E2 | Final Verification | as E1 | as E1; `<n>` compared with the Baseline's 1566 | `$A/e2e-final/` (report.json + screenshots): **the named artifact** |
| E3 | Release 2.8 | `… $A/dev.sh npm run e2e:fresh` on the post-merge build (seed 7 now plays Africa with the birds) | strict, every check; the only re-run is 2.8's | `$A/e2e-postmerge/seed7/`, `$A/postmerge-e2e-seed7*.txt` |
| E4 | Release 2.9 | `… E2E_PLACE=continent:africa E2E_SEED=<s> $A/dev.sh npm run e2e:fresh`, tier b then tier a from `$A/seeds-af.txt` | Architecture Release 2.9, steps 2–5 | `$A/e2e-postmerge/af-seed<s>/` (the counted run); other runs `report.json` only |

Reproduce: the same command from the worktree at the logged commit (E3, E4: dev built from `D`); same seed, same run.

**Final Verification block.** S22 runs it with `P=s22`; the runner's Final Verification unit (after the code review and its fix steps) with `P=final`; the release's pre-merge re-run with `P=rel`. From the worktree root:
```
git fetch origin --prune && git status --short            # clean
df -h /                                                   # ≥ 1 GB free
npm run typecheck > $A/$P-typecheck.txt 2>&1
npm run lint      > $A/$P-lint.txt 2>&1
npm test          > $A/$P-test.txt 2>&1
npm run content -- preview > $A/$P-preview.txt 2>&1
grep -E 'PROBLEM|cite warn' $A/$P-preview.txt          # prints nothing
CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $A/dev.sh npm run e2e:fresh > $A/$P-e2e.txt 2>&1
#   cp -r e2e-artifacts/<run> $A/e2e-$P && rm -rf e2e-artifacts/<run>     (P=rel: report.json only, $A/rel-e2e-report.json)
npm run site:build > $A/$P-site-build.txt 2>&1
ss -ltn | grep -q ':3101 ' && echo 'port 3101 busy: wait'   # prints nothing
npm run site:serve > /tmp/ccbaf-site-serve.log 2>&1 &
timeout 30 bash -c 'until curl -fs -o /dev/null http://127.0.0.1:3101/; do sleep 1; done'
CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:site > $A/$P-e2e-site.txt 2>&1
pkill -f 'http.server 3101'
#   cp e2e-artifacts/<run>-site/report.json $A/$P-e2e-site-report.json && rm -rf e2e-artifacts/<run>-site
DATABASE_URL=postgres://build@127.0.0.1:1/build NEXT_TELEMETRY_DISABLED=1 npm run build > $A/$P-build.txt 2>&1; rm -rf .next
node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america > $A/balance-$P.txt
node scripts/run-typescript.mjs scripts/balance-044.ts --deals --places africa,asia,north-america,south-america > $A/deals-$P.txt
$A/tools/sets.sh sets africa asia north-america south-america > $A/sets-$P.txt
$A/tools/sets.sh check $A/sets-before.txt $A/sets-$P.txt > $A/sets-check-$P.txt
$A/tools/ts.sh $A/tools/dealer-check.ts africa 86 > $A/dealer-check-$P.txt
$A/tools/ts.sh $A/tools/seeds.ts africa 86 40 7 --amphibia > $A/seed7-prediction-$P.txt
git diff --stat origin/main > $A/$P-diffstat.txt
```
Must show (each recorded in the Log, and the final run's in the Summary with its file):
- typecheck, lint, `npm test`, `site:build`, `e2e:site` and `build` exit 0; no Expected red left.
- `$P-preview.txt`: no `PROBLEM`, no `cite warn`, every profile (the new birds included).
- E2E: exit 0, `<n>/<n> checks passed`, seed 7; `<n>` against the Baseline's 1566.
- Bot: `diff <(grep -E '^\| (asia|north-america|south-america) ' $A/balance-before.txt) <(grep -E '^\| (asia|north-america|south-america) ' $A/balance-$P.txt)` prints nothing (no bird reaches them; if one does, say which and compare). Africa's rows, before → after (animals 27 → 27+n, sets, careful found and ★★★, reader ★★★), in the Summary.
- `deals-$P.txt`: `<k> of <k> decks tell all 5 apart`; Asia 15, North America 12, South America 12 sets, as `deals-before.txt`; Africa's count in the Summary.
- `sets-check-$P.txt`: `RESULT PASS` (every older AF, AS, NA and SA animal of `sets-before.txt` in ≥ 1 set). Africa's F3 line (all-bird sets `<a> of <k>`, birds per set, classes birds share sets with) goes in the Summary beside North America's 3 of 12.
- `dealer-check-$P.txt`: every shipped bird PASS, its named anchor (or approved substitute) present, decks recorded; **F2 gate:** `false-no: 0 entries`, or every entry answered by Danby (item named).
- `seed7-prediction-$P.txt`: `C144`, `C320`, `C390` met and an AmphibiaWeb hit in 1..40; if not, F1's item exists (the release decides, at 2.8).
- `$P-diffstat.txt`: Scope's files only (the plan is the mission's own).
- `P=final` only: if a number S20 wrote (decks, all-bird sets, counts) changed, update the docs, re-run typecheck and lint. Fill `$A/pr-body.md` with the final numbers. Write the Summary as the Definition of done lists it (cost from `mission usage`). `e2e-s22/` deleted once `e2e-final/` is written.

**Release procedure** (the runner's release unit once `status: done`; may span sessions; not a step). The base is NA's Architecture "Release (one unit; it may span sessions…)" in `plans/2026-12-06-cc-birds-north-america.md` (Record, CI guard, 1, 2.1–2.9, 3, 4), changed by this plan's Architecture, Release (2.2, 2.6–2.9, 4). `n` = shipped birds, `S` = 85 + n, `D` = the deployed commit.
- **0, preconditions:** `## Code review (Astra)` filled and its fix steps checked; every handoff item this mission filed with `Blocks: the release` answered and picked up; the F2 gate holds on `dealer-check-final.txt`. Else end `MISSION_BLOCKED: <item>`.
- **Record:** each finished sub-step appends `<UTC> <sub-step> <detail>` to `$A/release-state.txt` before the next starts; a resumed session starts at the first sub-step with no line. Each 2.8 and 2.9 attempt gets its own line. A restore appends `restored`; a retry after Danby's answer starts again at 2.3, with the same snapshot.
- **CI guard,** before every dev write (2.3, 2.5, any restore): `gh run list -R kc0588615/phaser-june --json databaseId,status --jq '.[] | select(.status != "completed")'` prints nothing; else `gh run watch <id>` and check again.
1. **Merge and deploy** (`~/.claude/CLAUDE.md`, Release, `deploy`): rebase on `origin/main`; the Final Verification block with `P=rel`; push; `gh pr create --base main --body-file $A/pr-body.md` if there is no PR; `gh pr checks <n> --watch` (`check` must pass; `e2e` is advice: one `gh run rerun <id> --failed`, then merge anyway and say so); `gh pr merge <n> --merge`; `deploy critter-connect > $A/postmerge-deploy.txt 2>&1`. Smoke → `$A/postmerge-smoke.txt`: critterconnect.org, play.critterconnect.org, `/explore/`, `/api/places/`, `/api/clue-game/pool/` all 200; the site counts `<S>` animals; the live pool still has 85 species (Danby's loads and build pending). Record `merged <sha>`; `D=$(curl -s https://play.critterconnect.org/version.txt)`; `git merge-base --is-ancestor <merge> $D`; record `deployed <D>`.
2. **The post-merge dev build, from `D`:**
   1. Wait for CI: `gh run list -R kc0588615/phaser-june --commit <merge> --event push --json databaseId,status,conclusion` (none listed: 30 s, up to five times), `gh run watch <id>`; any conclusion. Record the run.
   2. Snapshot: `$A/tools/snapshot.sh <merge> > $A/postmerge-snapshot.txt 2>&1` → `snapshot ok … (species 85)`. If `$A/snapshot/` exists, it's this release's: go on.
   3. CI guard; restore dry run: `$A/tools/restore.sh > $A/postmerge-restore-dryrun.txt 2>&1` → `restore verified`.
   4. Revision: `git diff --quiet $D HEAD -- db src scripts` → build in place; else a detached worktree at `D` (`git worktree add --detach /tmp/ccbaf-D $D`, `node_modules` symlinked, `git worktree remove` after). Record the commit built.
   5. CI guard; build and refresh back to back: `$A/dev.sh npm run content -- build > $A/postmerge-build.txt 2>&1 && $A/dev.sh ./scripts/db -1 -f $A/tools/refresh.sql > $A/postmerge-refresh.txt 2>&1`.
   6. `$A/dev.sh npm run content -- check > $A/postmerge-check.txt 2>&1` → `Pool: <S> playable of <S> species, …` and `0 errors, 0 warnings.`
   7. Globe vs game and the gate (read only): each shipped id's `clue_match_places` keys (rows whose `species_ids` hold it) → `$A/postmerge-globe.txt` (`id|name|keys`, NA's form); `$A/tools/ts.sh $A/tools/dealer-check.ts africa 86 > $A/postmerge-dealer-check.txt` on `D`'s profiles. Every shipped bird has `continent:africa` on both; the F2 gate holds. Other differences go in the live-steps item and the Summary.
   8. Seed 7 (E3): first, on `D`'s profiles, `$A/tools/sets.sh replay africa 7` and `$A/tools/ts.sh $A/tools/seeds.ts africa 86 40 7 > $A/postmerge-seed7-prediction.txt` (recorded). Then `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $A/dev.sh npm run e2e:fresh > $A/postmerge-e2e-seed7.txt 2>&1`: exit 0, every check. One re-run of seed 7 (`-try2`) only when its sole failure is the board-timing check ("… no row moves until the move has settled …"). Anything else → 3.
   9. Africa round (E4): `$A/tools/ts.sh $A/tools/seeds.ts africa 86 2000 > $A/seeds-af.txt` (tier b and tier a, both `C144`-filtered). Then Architecture Release 2.9 steps 2–5 with `CHROME_PATH=… E2E_PLACE=continent:africa E2E_SEED=<s> $A/dev.sh npm run e2e:fresh > $A/postmerge-e2e-af<s>.txt 2>&1`: tier b's top three, then tier a's. A coverage miss (as 2.9 step 4 defines it) or no shipped bird dealt: record, next seed. Anything else in any run → 3 at once. The board-timing re-run applies.
3. **Failure:** in 2.1–2.4 dev is unchanged: a handoff item with the output, no live-steps item, `MISSION_BLOCKED`. From 2.5 on (any failure in 2.5, 2.6 or 2.8; a bird missing `continent:africa` or the gate failing in 2.7; a 2.9 failure that isn't a coverage miss; no run counted after both tiers): CI guard, `$A/tools/restore.sh > $A/postmerge-restore.txt 2>&1` (`restore verified`, species 85), record `restored`, a handoff item with the output, no live-steps item, `MISSION_BLOCKED`. Dev never keeps a build whose seed 7 fails.
4. **Live-steps item,** only after 2.9 counts: `$A/h-draft.md` with every placeholder filled (Architecture Release 4), filed as the next `H<n>` in `/srv/critter-ai/handoff/critter-connect.md`, `Blocks: the birds in the live game (live keeps 85 animals until this runs; nothing is broken meanwhile)`. Record `H<n> written`.
- **Record under `## Release`:** the merge commit, the deploy output's last line, the smoke results, the post-merge build (check line, globe, seed 7, 2.9's seeds and the counted run), `$A/release-state.txt` copied; then `Result: done`, and a line in the PR and the Summary.
- Artifacts: `$A/release-state.txt`, `$A/postmerge-*.txt`, `$A/seeds-af.txt`, `$A/snapshot/`, `$A/e2e-postmerge/` (`seed7/` and the counted Africa run in full; `report.json` only from the others).

**Disk** (4.4 GB free at Baseline).
- At most two E2E folders with screenshots at a time. `e2e-baseline/` stays until S22 (S7 reads its `report.json`), then becomes `$A/e2e-baseline-report.json`. `e2e-s22/` is deleted when `e2e-final/` is written. `e2e-postmerge/` is the release's, beside `e2e-final/`. An inserted `src/` step's E2E (`$A/e2e-sN/`) replaces any older intermediate folder. Every other run (P=rel, diagnostics, failures, the site test) keeps `report.json` only. The repo's `e2e-artifacts/<run>/` is deleted after copying.
- Raw pages deleted once extracted; text extracts kept in `$A/birds/`. `.next/` deleted after each build. Each continent-scale map leaves up to ~1 MB of GeoJSON plus its overlay in `$TR`.
- `df -h /` ≥ 1 GB before every E2E and build.

## Failure modes

Written before the code (owner's rule). No repo code change is planned. An inserted code step (names, sign, tracer or pipeline fix) appends its own here first and writes them as tests, seen failing.

**Mission tools** (S7–S8; never committed, so each failure mode is a recorded check, run on today's 85 profiles before any output is trusted):
- `seeds.ts` (S7, `$A/s7-seeds-checks.txt`):
  - SD1 The replay drifts from the game's deal (rng draws, pool order, the history rule) → `seeds.ts africa 86 … 7` gives mysteries `7 69 68 41` (= `sets.sh replay africa 7` = the Baseline e2e); `seeds.ts north-america 79 … 18 127 64` gives `52 26 82 81`, `70 83 81 82`, `82 80 85 81` (`$N/release-state.txt`).
  - SD2 Chips counted unlike the sheet → seed 7's five round-1 sheets' chip counts equal the Baseline report's.
  - SD3 `C144` isn't safe → no kept report has a sheet with `C144` or more chips on one page at 144×64.
  - SD4 Birds marked by class alone → `north-america 86` marks none of NA's 7; `north-america 79` marks all 7.
  - SD5 `--amphibia` misreads the probe (`scripts/e2e.mjs:2548-2573`) → Africa's first hit is seed 7, the Baseline report's `sources.amphibiaweb.seed`.
- `dealer-check.ts` (S8, `$A/s8-tools-checks.txt`):
  - DC1 Generalising changes verdicts → `dealer-check north-america 79`: the PASS lines, sets and decks equal `$N/dealer-check-final.txt` (ignoring the new anchor and false-"no" lines).
  - DC2 Birds by class alone → `dealer-check africa 86` exits non-zero with "no bird with id ≥ 86", never PASS for NA's 7.
  - DC3 The false-"no" list stays silent → a `/tmp` held file making one NA bird hold, not carry, a sign dealt as a note in one of its NA sets: the list names that set, mystery, note and bird, on `north-america` and Anywhere; with `{}`: `false-no: 0 entries`.
  - DC4 Anywhere skipped → the output counts the sets checked per place, Anywhere > 0.
  - DC5 Anchors misread → the NA run shows USA, MEX or HND present for each of the 7, as NA S17 recorded.
  - DC6 A bad held file passes → an unknown sis or sign key exits non-zero, naming it.
- `sets.ts` (S8):
  - ST1 Ordering by `id` changes the sets → `sets africa asia north-america south-america` equals `$A/sets-before.txt` once the class marks and the new per-place lines are stripped.
  - ST2 The all-bird count is wrong → North America prints `3 of 12` (NA's Summary).
  - ST3 `check` misses a lost animal → against `$A/sets-before.txt`: `RESULT PASS`; against a `/tmp` copy with a fake id 999 added to one set: `RESULT FAIL` naming 999.

**Tracer fix S6b** (`scripts/trace/classify.ts`; tests in `tests/trace/tracer.test.ts`, seen failing in `$A/s6b-tests-red.txt`):
- C7 A pale non-kept fill of the kept class's hue (the Shoebill's `Extant (non-breeding)` #E8BD61 beside `Extant (resident)` #D48D00) is claimed by both classes, and the kept class wins it: its 50 % window ([α/2, α]) unblends the patch at partial cover (a ≈ 0.43 of 0.71) with a smaller residual than the true class at its full α. → On a synthetic map with that pair, the non-kept patch's pixels must not be in the kept mask, and ≥ 99 % of them must be non-kept.
- C8 The fix eats the kept class's anti-aliased edge: a 1 px ring at partial cover is the same colour as the pale fill's interior, so preferring "full α" everywhere moves it to the pale class (the first prototype lost 3,246 resident edge px on the Shoebill). → On C7's map the kept class's area stays within 1 % of the truth, its edge within 2 px, and no hole (C1/C3's bars). The synthetic generator fills by pixel centre (no anti-aliased edge), so this can't fail there (the naive variant passed it too, `$A/s6b-tests-red.txt`): the real check is the Shoebill's main body, unchanged pixel for pixel outside the CAR patch (the naive variant lost 3,246 edge px; the fix 0), recorded in `$A/s6b-retrace.txt`.
- C9 The fix moves pixels on maps without a same-hue pair → the 14 earlier maps and the 5 Africa maps re-trace identically (S6b's re-run, not a unit test); C1–C6 stay green.

**S23, C8's anti-aliased edge** (Astra code review M2; `tests/trace/synthetic.ts`, `tests/trace/tracer.test.ts`). Written before the test:
- E1 The kept class's partial-cover ring (its edge pixels, cover between 0 and 1, so ochre at a < α over land: the same colour as the pale fill's interior) goes to the pale class → in the pale scene, drawn anti-aliased as the page renderer draws it (α × the pixel's area cover), the pale mask holds none of the resident truth's partial-cover pixels.
- E2 The same ring goes to no class (dropped as basemap or unexplained) → the kept mask holds ≥ 95 % of the resident truth's partial-cover pixels (centre inside, cover < 1; a pixel at cover just over 0.5 sits under the 50 % window's α/2 after rounding, so not all 100 %), and C8's bars hold: area within 1 %, edge 2 px, no hole.
- E3 The pale fill's own partial-cover ring (pale at a < α_pale over land, paler than its interior) goes to the kept class → C7 on the anti-aliased scene: 0 px of the pale truth in the kept mask.
- E4 The generator's "anti-aliasing" isn't partial cover (a hard edge again, so E1–E2 can't fail) → the scene asserts its own ring: the resident truth has ≥ 1 partial-cover pixel per 2 px of its perimeter, and their covers span (0.2, 0.8) and beyond.

**S24, a narrow pale strip** (Astra code review M1; `scripts/trace/classify.ts` `interiors` and the claim loop; test C9 in `tests/trace/tracer.test.ts`; S6b's "C9" above is the retrace bar, not a test). Written before the test:
- N1 A pale non-kept strip narrower than the AREA_R opening has no interior in either class, so the residual rule hands it to the kept class (partial cover in its 50 % window, smaller residual) → test C9: S23's scene plus a detached 200 × 4 px pale strip on land (pixel-aligned, full cover), away from the kept fill: 0 px of it in the kept mask, ≥ 99 % of it pale. The kept class's window explains pale-over-land only when the palette holds a very light tone (the real Shoebill page has ≈ 245,246,241; the generator's land and tint don't), so the scene adds a sand patch (250,251,236): without it the strip stays pale on today's code and C9 can't fail.
- N2 The fix drops the kept class's own pixels that have no interior: its 1–2 px partial-cover ring (C8, S23's edge) or a kept island narrower than the opening → C8 stays green; the retrace (below) keeps every earlier map identical, islands included.
- N3 The fix hands the strip's own partial-cover ring (pale at < full α, so in neither class's full-α set) to the kept class or to nothing → C9 counts every truth pixel of the strip, its edge rows included.
- N4 The fix moves pixels on real maps → the 14 earlier + 7 Africa maps + the refused Kori re-trace identically (`$A/s24-retrace.txt`); a changed map reverts the fix and makes M1 a known limit.
- Outcome: N4 happened (the reach rule dropped kept islands on single-class maps), so the fix was reverted and C9 is a todo; N2 is what broke on real maps, which C8 alone didn't catch.

## Code review (Astra)

VERDICT: REJECT

MUST-FIX:

1. [scripts/trace/classify.ts:428](scripts/trace/classify.ts:428) — The radius-two opening erases narrow non-breeding patches. On the Shoebill map, the classifier assigned all 800 pixels of a detached 200 × 4 strip of non-breeding fill to resident. Preserve detached strips when resolving ambiguous edge pixels.
2. [tests/trace/tracer.test.ts:407](tests/trace/tracer.test.ts:407) — C8 claims to test anti-aliased edges, but its fixture draws only full-opacity range pixels. It passed the prototype that lost 3,246 real resident edge pixels. Add a partial-opacity edge and assert which class retains it.
3. [db/content/animals/86-grey-crowned-crane.json:146](db/content/animals/86-grey-crowned-crane.json:146) — The Cuckoo Roller’s `often_in_trees` note excludes the crane. The sign explicitly includes sleeping in branches, and cranes primarily roost in tall trees. Add the sourced sign and rerun the dealer check. [AEWA species action plan, p. 12](https://www.unep-aewa.org/sites/default/files/document/gcc_iwg_inf_1_issap.pdf#page=14)
4. [db/content/animals/88-ground-woodpecker.json:18](db/content/animals/88-ground-woodpecker.json:18) — The Africa deck answers “no” to freshwater using the 2026 assessment, while the generated clue cites the 2017 assessment, which lists freshwater. Make the player-facing citation match the assessment used for the answer.
5. [db/content/animals/92-pale-chanting-goshawk.json:184](db/content/animals/92-pale-chanting-goshawk.json:184) — Remove the claim that the goshawk lacks legal protection. South Africa’s Northern Cape explicitly lists *Melierax canorus* as specially protected. [Northern Cape Nature Conservation Act, Schedule 1](https://www.saflii.org/za/gaz/ZANCPrGaz/2010/1.pdf#page=64)
6. [docs/research/birds-candidates.md:94](docs/research/birds-candidates.md:94) — H34 remains open for eight reproducible false exclusions across frog and tortoise rounds. Keep release blocked until the owner accepts those cases or the affected deals are corrected.

SHOULD-CONSIDER:

1. [db/content/animals/91-shoebill.json:49](db/content/animals/91-shoebill.json:49) — Cite the published adult mass range of 4.0–6.7 kg for `size`. It directly supports the existing medium band and avoids inferring typical adult mass from a mostly juvenile sample. [Mullers & Amar, 2015](https://doi.org/10.1675/063.038.0102)


## Release

Procedure: `## Verification`, "Release procedure" (0–4). Record the outcome here, then `Result: done`.

- 2026-12-07 11:37 UTC: not started. H34 (gate F2, Astra M6) still `waiting on you`; no rebase, merge or deploy. The next session after Danby's answer runs the procedure (IF-B notes in `$A/h-draft.md` if the answer is b; option c means no release).
- 2026-12-07 21:00 UTC: H34 = a picked up. Release 1 done: PR #96, P=rel block all pass (`$A/rel-*.txt`), CI run 47901033908 `check` + `e2e` pass, merged **`4fae58a8`** (`gh pr merge --merge`), deployed (`deploy critter-connect: live at https://critterconnect.org`; `$A/postmerge-deploy.txt`); smoke (`$A/postmerge-smoke.txt`): critterconnect.org, play., `/explore/`, `/api/places/`, `/api/clue-game/pool/` all 200; site "92 real animals" (52 mammals, 15 amphibians, 14 birds, 11 reptiles); live pool 85; `version.txt` = `4fae58a8`.
- Release 2: CI on the merge push 47905679483 success; snapshot ok (species 85); restore dry run verified; built in place (`db src scripts` = D); build + refreshes ok; check `Pool: 92 playable of 92 species, 4322 clues (3476 deductive), 614 facts.` `0 errors, 0 warnings.`; globe 86–92 `continent:africa` = game; dealer check = P=rel (gate 8, H34 = a); **seed 7 (E3) 1358/1358**, mysteries Hairy Frog, Cuckoo Roller, Giant Pangolin, Okapi = prediction (`$A/e2e-postmerge/seed7/`). 2.9: seed 280 (tier b) only coverage misses (`:1314` bad 0; sort "reaches … hidden answers"), next; **seed 335 FAIL** "on a 320px-wide phone the grid shows names as initials that fit" (DWGM, De Winton's Golden Mole, round 1 all-mammal deck) → Release 3: dev restored (`$A/postmerge-restore.txt`, restore verified, species 85). Pre-existing: pre-birds `main`, Africa seed 20, same deck, same failure (`$A/premerge-e2e-af20.txt`). H36 filed.
- Release 3 (2026-12-08): H36 = a picked up. Retry from 2.3 on the same snapshot: restore dry run verified; built in place (= D); check `Pool: 92 playable of 92 species, 4322 clues (3476 deductive), 614 facts.` `0 errors, 0 warnings.`; globe and dealer check = release 2; **seed 7 (E3) 1358/1358** again (`$A/e2e-postmerge/seed7/`). 2.9: 658 (tier b) dealt the mole in round 1 → skipped (H36); seeds with id 32 in round 1 skipped offline after; 1107 and 1175 (tier b) coverage misses only; 244 (tier a) H31 misses + icon-heading witness miss (coverage, not countable under a); **1557 (tier a) FAIL** round 2 witness-note checks: an `e2e.mjs` gap (the run-wide notes check has no `!revealed` guard; the first note came on the move that lost round 2) → dev restored (`$A/postmerge-restore2.txt`, verified, species 85), H37 filed (also: no run counts under the current rules; option a widens (a) to every coverage miss).
- Release 4 (2026-12-08): H37 = a picked up (a run counts if a shipped bird is dealt and every failure is a coverage miss: step 4's list plus the icon-heading check with 0 mismatches). Retry from 2.3 on the same snapshot: restore dry run verified; built in place (= D); check `Pool: 92 playable of 92 species, 4322 clues (3476 deductive), 614 facts.` `0 errors, 0 warnings.`; globe and dealer check = release 2; **seed 7 (E3) 1358/1358** again (`$A/e2e-postmerge/seed7/`). 2.9: tier a's **seed 74** first board-timing only (1268/1269, one re-run allowed), `-try2` **exit 0, 1269/1269, every check strict**: Southern Ground-hornbill found (round 1), Southern Yellow-billed Hornbill escaped (round 2), De Winton's Golden Mole (round 3), Shoebill found (round 4) → **counts** (`$A/e2e-postmerge/af-seed74/`). Dev keeps the 92-animal build. Live-steps item **H38** filed (seed 74 for Danby's play-through).
- Record (`$A/release-state.txt`):
```
2026-12-07 18:49 0 preconditions ok (H34 = a picked up; Astra code review filled, S23–S27 checked; gate F2 answered)
2026-12-07 18:49 1 rebase: origin/main = merge-base 23a55153, no-op
2026-12-07 19:12 1 P=rel at bd695464: typecheck/lint/test(339+1todo)/preview clean; e2e seed7 1566/1566; site 444/444; build 0; bot, deals 63/63, sets PASS, dealer 7/7 = final; seed7 pred = final
2026-12-07 19:13 1 PR #96 opened
2026-12-07 19:30 1 CI: no Actions run created for PR #96 (opened, close/reopen); CI steps run locally (/srv/critter-ai/agent-state/missions/cc-birds-africa/rel-ci-local.txt + rel-*); H35 filed; merging on local checks (H8 precedent)
2026-12-07 19:57 1 CI run 47901033908 (on the 19:32 push): check pass, e2e pass; H35 closed (not needed)
2026-12-07 19:57 1 merged 4fae58a83466fa385b30f699657d8a1250de214d
2026-12-07 19:59 1 deployed 4fae58a83466fa385b30f699657d8a1250de214d (deploy: 'deploy critter-connect: live at https://critterconnect.org'); smoke 5×200, site 92 (14 birds), live pool 85
2026-12-07 20:09 2.1 CI run 47905679483 on merge push: success (check, e2e)
2026-12-07 20:09 2.2 snapshot ok (species 85)
2026-12-07 20:10 2.3 CI guard clear; restore dry run: restore verified
2026-12-07 20:10 2.4 db/src/scripts at HEAD ec546b55 = D: build in place
2026-12-07 20:11 2.5 CI guard clear; content build (species 92, clues 4322, facts 614) + both refreshes ok
2026-12-07 20:12 2.6 check: Pool: 92 playable of 92 species, 4322 clues (3476 deductive), 614 facts; 0 errors, 0 warnings
2026-12-07 20:12 2.7 globe: 86–92 continent:africa only, = game; dealer check = rel, gate 8 (H34 = a)
2026-12-07 20:12 2.8 prediction: replay + seeds.ts seed 7 = 7 90 55 29
2026-12-07 20:23 2.8 e2e seed 7: exit 0, 1358/1358, mysteries Hairy Frog, Cuckoo Roller (escaped), Giant Pangolin, Okapi ($A/e2e-postmerge/seed7/)
2026-12-07 20:23 2.9 seeds-af: tier b 723, tier a 1394 of 1..2000; tier b top 3: 280 335 658
2026-12-07 20:36 2.9 seed 280 (tier b): exit 1, 1407/1409; misses only (:1314 bad 0 moves 0; sort 'reaches … hidden answers' hiddenWouldMove false); birds Shoebill, crane, ground-hornbill; next
2026-12-07 20:48 2.9 seed 335 (tier b): exit 1, 1518/1520; FAIL 320px initials (DWGM, De Winton's Golden Mole, fits false; round 1 deck 23 32 55 57 63, all mammals) = not a coverage miss → 3; plus :1314 miss
2026-12-07 20:49 3 restored (restore verified, species 85)
2026-12-07 21:06 3 diagnosis: pre-birds main (src = D's, dev restored 85), Africa seed 20, same round-1 deck 23 32 55 57 63: same FAIL (DWGM fits false), 1423/1425 → pre-existing, not the birds'
2026-12-07 21:06 3 H36 filed; MISSION_BLOCKED
2026-12-08 02:04 H36 = a picked up (skip only seeds whose sole non-coverage failure is the 320px initials check on De Winton's Golden Mole); retry from 2.3, same snapshot
2026-12-08 02:04 2.3 CI guard clear; restore dry run: restore verified (postmerge-restore-dryrun2.txt)
2026-12-08 02:04 2.4 db/src/scripts at HEAD 8555a5e6 = D: build in place
2026-12-08 02:05 2.5 CI guard clear; content build (species 92, clues 4322, facts 614) + both refreshes ok (postmerge-build2/refresh2)
2026-12-08 02:05 2.6 check: Pool: 92 playable of 92 species, 4322 clues (3476 deductive), 614 facts; 0 errors, 0 warnings
2026-12-08 02:05 2.7 globe: 86–92 continent:africa only, = game (= postmerge-globe.txt); dealer check = earlier postmerge (gate 8, H34 = a)
2026-12-08 02:05 2.8 prediction: replay + seeds.ts seed 7 = earlier (7 90 55 29)
2026-12-08 02:17 2.8 e2e seed 7: exit 0, 1358/1358, mysteries Hairy Frog, Cuckoo Roller, Giant Pangolin, Okapi ($A/e2e-postmerge/seed7/; 2026-12-07 run's report kept as seed7-20261207-report.json)
2026-12-08 02:17 2.9 seeds-af unchanged (D's profiles); seed 280 stays a coverage-miss run; seed 335 skipped under H36 = a (its only non-coverage failure: 320px initials, De Winton's Golden Mole); next 658
2026-12-08 02:30 2.9 seed 658 (tier b): exit 1, 1738/1740; 320px initials (DWGM, id 32, round 1 deck 29 32 55 57 63) + :1314 coverage miss (bad 0, moves 0); birds crane, goshawk, ground-hornbill; skipped (H36 = a). Seeds whose round 1 deals id 32 skipped offline from here (same check); next tier b without 32 in round 1: 1107
2026-12-08 02:42 2.9 seed 1107 (tier b): exit 1, 1509/1510; only miss: sort 'a run sees more matches lift…' (coverage); birds crane, Shoebill, ground-hornbill; next 1175
2026-12-08 02:55 2.9 seed 1175 (tier b): exit 1, 1670/1671; only miss :1314 (bad 0, moves 0; coverage); birds woodpecker, yellow-billed hornbill, crane. Tier b done (280, 1107, 1175 counted attempts: coverage misses only; 335, 658 skipped H36) → tier a: 244
2026-12-08 03:07 2.9 seed 244 (tier a): exit 1, 1727/1733; 5 H31 paging misses (:1314 bad 0; 390px group null) + icon check headingMatches 0 with 0 mismatches (round 1 dealt only system/habitat/region = every Habitat and Range guide line hidden, so no heading of a dealt category exists: coverage miss by construction); not countable under (a); next 1557
2026-12-08 03:20 2.9 seed 1557 (tier a): exit 1, 1702/1712; FAIL round 2 witness-note checks (4: dialog text empty, items [], witnessCount 1) = check on behaviour the run met → 3. Cause (read in e2e.mjs): notesChecked is run-wide and the notes check (:2015) has no !revealed guard; round 1 had 0 notes, round 2's first note came on the move that lost it, so the check clicked the notes button under the end sheet. Plus H31 paging misses and the icon-heading miss
2026-12-08 03:21 3 restored (restore verified, species 85; postmerge-restore2.txt)
2026-12-08 03:21 3 H37 filed; MISSION_BLOCKED
2026-12-08 03:35 H37 = a picked up (count: shipped bird dealt + every failure a coverage miss, step 4 list + icon-heading check with 0 mismatches; skip seeds whose only other failure is the round-end notes gap or the mole's initials); retry from 2.3, same snapshot
2026-12-08 03:35 2.3 CI guard clear; restore dry run: restore verified (postmerge-restore-dryrun3.txt)
2026-12-08 03:35 2.4 db/src/scripts at HEAD 3f6f2ed8 = D: build in place
2026-12-08 03:36 2.5 CI guard clear; content build (species 92, clues 4322, facts 614) + both refreshes ok (postmerge-build3/refresh3)
2026-12-08 03:36 2.6 check: Pool: 92 playable of 92 species, 4322 clues (3476 deductive), 614 facts; 0 errors, 0 warnings (postmerge-check3.txt)
2026-12-08 03:36 2.7 globe: 86–92 continent:africa only, = game (postmerge-globe3.txt = globe2); dealer check = postmerge-dealer-check2 (gate 8, H34 = a)
2026-12-08 03:36 2.8 prediction: replay + seeds.ts seed 7 = earlier (7 90 55 29)
2026-12-08 03:48 2.8 e2e seed 7: exit 0, 1358/1358, mysteries Hairy Frog, Cuckoo Roller, Giant Pangolin, Okapi ($A/e2e-postmerge/seed7/; 02:17 run's report kept as seed7-20261208a-report.json)
2026-12-08 04:00 2.9 seed 74 (tier a): exit 1, 1268/1269; sole failure board-timing ('no row moves until the move has settled…', round 1 move 6) → one re-run (-try2); birds ground-hornbill (found), yellow-billed hornbill, Shoebill
2026-12-08 04:12 2.9 seed 74 (tier a) -try2: exit 0, 1269/1269 (every check strict); mysteries Southern Ground-hornbill (found), Southern Yellow-billed Hornbill (escaped), De Winton's Golden Mole (found, round 3), Shoebill (found) → COUNTS ($A/e2e-postmerge/af-seed74/)
2026-12-08 04:12 4 H38 written (live-steps item, seed 74)
```
Result: done

## Decisions
- H36 = a picked up (2026-12-08): a mole-skipped seed doesn't use up a tier's "top three"; only the run-counting attempts do (tier b: 280, 1107, 1175). After 658 showed the mole is id 32 (8 chips), seeds dealing id 32 in round 1 were skipped offline (the 320 px check reads round 1 only), saving 12-min runs on a known result.
- Release 2.9 (2026-12-08): seed 244's icon check (`headingMatches 0`, no mismatch) is a coverage miss by construction: round 1 dealt only `system`/`habitat`/`region`, the whole Habitat and Range categories, so no dealt category's guide heading exists. Not in step 4's list, so it doesn't make 244 countable under (a); it didn't stop 2.9.
- Release 2.9 (2026-12-08): seed 1557's witness-note failure was met behaviour, so 2.9 stopped and restored per step 4 (Astra M3), though the cause reads as the e2e harness (run-wide `notesChecked`, no `!revealed` guard, first note on the losing move). Seed 74 not tried. H37 asks to carry on (and widen (a) to all coverage misses, since no run would count otherwise), fix the harness first, or hold.

- Revision (2026-12-07): anchor: a bird keeps only its named anchor (`birds-candidates.md` Anchor column), present after `ranges` and `notPresent`; if lost, the bird is left out unless Danby approves a substitute (F6's test) by W11. Brief's Decision rules win; Fable M1 vs Astra M1 resolved for Astra.
- Seed 7 strict, no waiver, on dev or anywhere. One same-seed re-run only for the board-timing check; any other failure restores dev to 85 species and blocks (Gemini M1).
- False "no"s (F2) are a release gate: cleared by dropping the sign from a new-bird mystery, else the release waits for Danby (Astra M2).
- Release 2.9: tier b, then tier a, both filtered by `C144` (round-1 sheet must page at 144×64, Gemini M2). Non-coverage failures stop and restore; coverage misses move to the next seed (Astra M3 partly rejected, reason in Revision notes).
- A failed DoD check with no leave-out rule: fix in a new bird's profile, else handoff `Blocks: the release`, carry on.
- A left-out bird's dev `range_traced` rows are deleted; expected counts come from the shipped birds.
- Docs follow the content review (W13 review, W14 docs).
- S1 (2026-12-07): Ground Woodpecker's ZAF anchor row reads `Native, Extant (breeding)` (every row of its 2017 assessment), but the same assessment's map legend says EXTANT (RESIDENT), all 6 habitat rows say Season Resident, and Movement patterns says Not a Migrant: counted as resident for F6's test; no F6 item. (S2: moot if the 2026 assessment is used; its rows say resident.)
- S2 (2026-12-07): the Ground Woodpecker's PNG assessment (A118945926, 2017) is superseded by A288369197 (2026-2, published 2026-12-04; NT A2bc, same 3 countries, smaller map). Crossref missed it (new DOI prefix 10.83278 at DataCite). `CONTENT_SOURCES.md` says the latest assessment; the brief says the PNG's; `tracedRangeProblems` needs one for both trace and profile. So: H33 asks Danby for the 2026 page PNG (not blocking); the woodpecker's trace moves to S11b, just before its profile; 2026 PNG there → both on 2026, else both on 2017 (the brief's rule), flagged superseded. Not a leave-out (none of the brief's reasons). DataCite shows no newer assessment for the other 7 or the 7 NA birds.
- S3 (2026-12-07): **Kori Bustard left out** (brief: "its map is refused"). Refused `georef: not placed` on `inlierFraction` alone (0.177 < 0.45); rms 0.99 px, bar 0.98, no rival, and the fit is right by eye (Cape Town, Maputo on their pixels). Cause: its PNG's borders are a paler mauve (R−G, B−G 3–7) than `isBorder` accepts (≥ 8, `georef.ts:155-158`), so only coasts give features. Treated as a calibration constant, not a code bug: lowering it moves every earlier map's fit (the re-run must match) and risks reading relief as border. ZMB anchor would very likely have failed too (F6: only `Possibly Extant` reaches Zambia). Unblock: a per-map border-tint calibration in a later mission (Danby's call), then F6's substitute approved. Ids shift: the crane is 86. Counts: n = 7 (92 species, 14 `range_traced`) unless another bird drops. No handoff item (nothing needs Danby to proceed); Summary names it.
- S6 (2026-12-07): the Shoebill's map placed (inlier 0.836) but the tracer wrote its `Extant (non-breeding)` CAR patch as `Extant (resident)`. Its pixels unblend to the non-breeding swatch at the tracer's own alpha2, so a classification bug, not a threshold: fix step S6b (tests first, every earlier map must re-trace identically), retrace S6c. Not loaded on dev. Leave-out only if no fix holds the earlier maps (F7).
- S6b (2026-12-07): two-claim rule in `classify.ts`: a class whose fill's interior a pixel is (unblends at the class's own α, in an AREA_R area) wins; else the smaller residual. Cause and evidence in the Shoebill's bird file. No threshold changed; no new constant (reuses AREA_R). All 19 earlier maps re-trace identically (`$A/s6b-retrace.txt`); the refused Kori still refuses on the same metric. C8's edge case can't arise on the synthetic generator (hard edges), so it is checked on the real Shoebill (0 resident px moved outside the patch).
- S6c (2026-12-07): Shoebill's trace takes in western Kenya (104,087 km²), Gambela (ETH, 68,271, vagrant row) and eastern Burundi (9,690) because the page's fill crosses those borders; none is a resident row, so all three are `notPresent` `uncertain` by H29 = a (the assessment wins), listed in the PR as "trace vs page". CAF (resident row, but the page draws its patch as non-breeding) and SDN: "listed, not traced". Not a leave-out: UGA anchor passes, 6 countries remain.
- S7 (2026-12-07): thresholds `C144` 5, `C320` 10, `C390` 10 (`$A/paging-thresholds.txt`, 50 round-1 sheets from 10 kept reports). `C144` is 1 + the most chips on any one 144×64 page (4), not only a single-page sheet's (3): a 4-chip page shows a 4-chip sheet could fit one page. Tier b also needs a round-1 sheet ≥ `C320`, so `:1356` passes strictly (the plan's tier b named only `C144` and `C390`). The AmphibiaWeb probe's continent is a tie (Africa 4, North America 4); `/api/places` lists continents by name and the probe's sort is stable, so Africa wins; `seeds.ts` breaks ties the same way. Retrodiction on NA's kept runs: every failed check matched a NO prediction; the only all-yes seed (18) passed.
- S11 (2026-12-07): Southern Ground-hornbill: `casque` left out (only Wikipedia states it, in a sentence with no reference to check). `feeds_on_ground` held, not carried (F2). The gate preview already shows 4 Anywhere false "no"s (mysteries 80, 82, `feeds_on_ground`, vs this bird): older mysteries, so F2 step 2 at S18 if they stand. ADW's range paragraph (no South Africa) contradicts the assessment; unused.
- S11b (2026-12-07): Ground Woodpecker's 2026 page PNG not in `$MAPS` (H33 waiting): traced the 2017 PNG; its profile (S12) uses A118945926, flagged "superseded by 2026-2, map awaited (H33)" in the PR and Summary. H33 stays open. SWZ (3,580 km²) under the line: listed, kept, `ranges` drops it.
- S12 (2026-12-07): Ground Woodpecker on A118945926 (`redList`, trace), but items the 2017 text lacks cite the latest assessment (A288369197) by `url` on `iucn` (CONTENT_SOURCES: Red List data from the latest assessment; `tracedRangeProblems` binds only `redList.url` and the trace). Systems `terrestrial` only: 2026 dropped 2017's Freshwater (a ground woodpecker answering yes to "lives in fresh water?" would mislead). No `elevation` field (2017 gives no lower limit); 2026's 0–2,100 m is a hand clue. Size, young, lifespan, social left out (no tier-1/2 source; ADW is a classification-only stub, no open paper found; Wikipedia cites offline books). Thin: S18's dealer check decides (F9).
- S13 (2026-12-07): Southern Yellow-billed Hornbill (id 89) from five open papers (`literature`: Pattinson 2022 CC BY, Smith 2025 CC BY, van de Ven 2019 and 2020 author copies on UP's repository, Stander 2021 in the Hornbill Specialist Group's journal), because the 2024 assessment has no ecology text and ADW is a stub. No `elevation`: the assessment's 50–300 m is contradicted by Stander 2021's study site ("at an altitude of 700 m above sea level"; S19 corrected an unsourced "~900 m"). Diet left out (prey list has arthropods and birds' eggs, no proportions), social and trees left out (no tier-2 statement). Nothing held-not-carried (no source says yellow head or legs).
- S14 (2026-12-07): Cuckoo Roller (id 90) from two open old papers on archive.org (`literature`: Rand 1936, Bull. AMNH, the 1929–31 expedition's field notes; Herremans & Louette 1992, Bull. B.O.C.), because the 2025 assessment has no ecology text, ADW is a stub and Appert 1968 / Forbes-Watson 1967 are paywalled. Only size, covering, birth: diet left out (chameleons and insects, no proportions), young, activity, social, lifespan, trees unsourced. `face_markings` not carried: only adult males have the pattern, the sign has no one-sex wording, and the photo is a female.
- S15 (2026-12-07): Shoebill (id 91): `size` medium from Acácio et al. 2021 (Sci. Rep., CC BY 4.0, `literature`): 4.9–6.3 kg at tagging for 10 near-fledging juveniles and 1 adult. No tier-1/2 source states an adult mass (assessment none, ADW full account none, BirdLife "-"); the range sits 2.2× above the 2.2 kg edge and far below 27 kg, so no plausible adult mass leaves `medium`; the note says who was weighed. Habitats add `wetlands:bogs_marshes` (5.4) from the assessment's "large swamps" / "permanent non-papyrus swamps" (table lists only pools under 8 ha). `trees` no from ADW "terricolous" + "most of their time foraging in aquatic environments".
- S16 (2026-12-07): Pale Chanting-goshawk (id 92) from ADW's full account (Stedman 2014) + the assessment (habitats, elevation). `diet` meat: ADW lists vertebrates and insects without proportions, but its Primary Diet field says "carnivore … eats terrestrial vertebrates" and no plant food is named (the hornbill's and roller's sources had no such field). `social` alone from ADW "mainly a solitary species" with a note on breeding-season family groups (one tier-2 account, no conflict). `trees` left out: roosts and perches in trees but hunts by stalking on the ground (Birds `trees` rule). ADW's "beak is yellow" unused (photo: dark bill, orange-red cere). `spectacles` barred but not held: nothing held-not-carried.
- S18 (2026-12-07): F2 gate: 8 false "no"s, all on older mysteries (Africa; Anywhere 0): set [7,11,13,14,88] mysteries 13, 14, note `burrower` (woodpecker); sets [15,20,21,87,92] and [15,20,21,86,87] mysteries 15, 20, 21, note `feeds_on_ground` (ground-hornbill). F2 step 2 (no new-bird mystery to drop from; the signs are barred, so no sourced profile change fixes them): H34 (`Blocks: the release`) asks Danby a ship as is / b leave both ground birds out / c hold for a sign change. The mission carries on through S22; the release waits for H34. The gate sees only barred signs: the crane's `feeds_on_ground` was left out at S10 (no "most of its food" quote) and the goshawk's (strikes ground prey from perches) is for S19's review.
- S19 (2026-12-07): content review (`$A/content-review.md`, Fable): 47 trait values and 27 carried signs supported; archive copies re-read for 7/7; no `birdlife` item; goshawk `feeds_on_ground` correctly left out (no "most of its food" quote). 7 mismatches, all fixed: M6 `shares_food` added to the ground-hornbill's helpers clue (iucn "helpers … provision a nest"; ADW "other hornbills in the flock provide food for the incubating female"); M2–M5 wording (yellow-billed hornbill: capture rate not share, no "on the ground", "one of her chicks"; goshawk: "scavenges along roads"); M1 `license` CC BY-NC 3.0 on Herremans & Louette's archive.org entry; M7 S13's elevation evidence (Stander 2021, 700 m). Ground-hornbill's held `feeds_on_ground` kept (cautious; its quote fails the crane's strict test), one line added to H34 saying 6 of 8 entries rest on it. For S21's PR body (review Notes 1, 5): the woodpecker's `systems` follows 2026 (terrestrial) but its generated clue cites the 2017 page ("Terrestrial, Freshwater"); `covering`/`birth` cite the 2017 page.
- Astra code review (2026-12-07, REJECT): M1 (narrow pale strip → kept), M2 (C8 fixture has no partial-cover edge), M3 (crane `often_in_trees`: checked, the AEWA action plan p. 12 says "roost primarily in tall trees"), M4 (woodpecker systems clue cites the 2017 page, which lists Freshwater: checked in `profiles.ts:269` + `questionMatchContent.ts:200`), M5 (goshawk "not protected by law": Northern Cape Schedule 1) accepted → S23–S27. M6 (H34 open) accepted as already handled: the F2 gate already blocks the release until Danby answers H34; no step. SC1 (Shoebill adult mass 4.0–6.7 kg, Mullers & Amar 2015) goes to the Summary for Danby; `size` medium stands either way.
- H34 = a (Danby, 2026-12-07, control room): ship all 7; the 8 false-"no" entries listed in the PR and Summary; a later mission rewords `burrower` / `feeds_on_ground` so their witnesses don't say "ground". Picked up 2026-12-07; the F2 gate holds (every entry answered); no scope change. PR body filled.
- Release 1 (2026-12-07): GitHub Actions created no run for PR #96's first events (open, close/reopen); the P=rel block and the CI greps ran locally meanwhile (`$A/rel-ci-local.txt`) and H35 was filed. The next push (19:32) got run 47901033908, `check` and `e2e` both pass, so the merge waited for real CI after all; H35 closed by the mission (not needed).
- Release 2.9 (2026-12-07): seed 335's 320 px initials failure (De Winton's Golden Mole, "DWGM" doesn't fit; round 1 all mammals) is not a coverage miss, so 2.9 stopped and dev was restored (Release 3), even though a later seed might pass. Diagnosed after the restore: pre-birds `main` (same `src`, dev at 85) on Africa seed 20 deals the same deck and fails the same check (`$A/premerge-e2e-af20.txt`), so it's a pre-existing bug the birds' reshuffled deal exposed. H36 asks Danby: a carry on (skip seeds failing only that check), b fix the initials first, c hold. The deploy stays (its smoke passed; live keeps 85 animals until the live steps).
- S24 (2026-12-07): Astra M1 is a known limit, not fixed. The reach fix (claims outside an interior only through a class's members from a full-α member) cured the synthetic strip and planted strips on the Shoebill page, but moved 5 of the first 7 earlier maps (kept islands lost on single-class maps; a Possibly Extant class nearly emptied), and the step says a changed map reverts. Exposure: only the Shoebill's map pairs a pale class with the kept hue, and its overlay was read by eye (S6c). Listed in the PR; C9 stays as a todo for a future fix (patch in `$A/s24-fix-reverted.patch`).
- S25 (2026-12-07): Astra M3 accepted. The AEWA action plan is `government` (tier 3): an intergovernmental treaty's adopted species plan, the recovery-plan kind that key covers; no rule bars a tier-3 page from carrying a sign. No higher tier contradicts it: the assessment lists water, trees and posts without saying which is usual, ADW says they fly to trees to roost. Clue placed after the flocking clue (crane clue ids shift by one; no bird is on live yet).
- S26 (2026-12-07): Astra M4 fixed by pointing the woodpecker's `sources.iucn` at A288369197, not by per-item `url`s: one field, and every unpinned item holds in the 2026 text. The generated "IUCN Red List (2017): Near Threatened." line now cites the 2026 page, which lists 2017 – NT under Previously Published (true; the line's year follows `redList`, kept on 2017 for the trace). The one 2017-only item (derelict buildings) pins the 2017 page.

## Log

- 2026-12-07 05:10 UTC · Baseline: typecheck, lint, 337/337 unit, balance (4 continents), deals 60/60 (`95181f8a`), sets, e2e seed 7 1566/1566 all green; dev = live counts (85 species, 7 traced). Artifacts in `$A`.
- 2026-12-07 05:23 UTC · Architecture: architect wrote F1–F11 + target design (~20 units). Key risks: seed 7 replays Africa with birds (F1, predicted offline in analysis unit), ground-word witness bans (F2), all-bird sets expected (F3), only LSO→Aardvark changes in older animals (F4), Mayotte/FRA territory rule (F5), anchor reading (F6). No repo code change expected. Doc-only; no checks needed.
- 2026-12-07 05:40 UTC · Fable review: APPROVE_WITH_CHANGES, 1 MUST-FIX (F6 anchor substitute for Kori Bustard must be a recorded deviation with a checkable test + non-blocking handoff), 4 missed, 5 should-consider. Doc-only; no checks needed.
- 2026-12-07 05:37 UTC · Astra review: APPROVE_WITH_CHANGES, 3 MUST-FIX (F6 named anchor must hold or bird omitted; F2 false exclusions a release gate; release must stop on any seed failure, broaden mystery search), 2 should-consider. Doc-only; no checks needed.
- 2026-12-07 05:46 UTC · Gemini review: APPROVE_WITH_CHANGES, 2 MUST-FIX (no seed-7 waiver on dev, since CI runs seed 7 strict on phaser_june_dev; H31(a) fallback seed needs a round-1 suspect that pages at 144×64 or e2e.mjs crashes), 5 should-consider. Doc-only; no checks needed.
- 2026-12-07 05:59 UTC · Revision: architect resolved all 6 MUST-FIX (anchor: omit unless Danby approves substitute; seed 7 strict, no dev waiver; F2 false-"no" release gate over all barred signs; release stops/restores on non-coverage failure; C144 crash filter on fallback seeds) + Fable missed items; Astra M3 partly rejected (coverage misses move to next seed). Decisions recorded. Doc-only; no checks needed.
- 2026-12-07 06:12 UTC · Steps: planner wrote S1–S22 (W0a/W0b records, T1–T4 traces, S7–S8 mission tools proved on 85 profiles, P1–P8 profiles, W11 ranges, W12 analysis + F2 gate, W13 review, W14 docs, W15 release prep, W16 full Verification), Verification (incl. full Release 0–4 procedure) and Failure modes (mission tools). Doc-only; no checks needed.
- 2026-12-07 06:30 UTC · S1: all 8 assessments read by route 4 (new captures 20261207061347–061727; gzipped `id_`, new `tools/html-to-text.py`); every citation id = PNG's. No PDF item, no F6 item (all anchor rows native extant; woodpecker "breeding" counted resident, Decisions). All 7 orders/families already in `speciesInfo.ts` + `glossary.ts`: no names step. Full W0 records for Kori, crane, ground-hornbill, Shoebill in `$A/birds/`; BirdLife F11 test 2: Shoebill PASS, other 3 FAIL (copies predate 2024–25 assessments). `$A/s1-access.md`. typecheck, lint exit 0.
- 2026-12-07 06:27 UTC · S2: full W0 records for woodpecker, yellow-billed hornbill, roller, goshawk in `$A/birds/`. Woodpecker's 2017 PNG assessment is superseded by A288369197 (2026-2, DOI prefix 10.83278 at DataCite, invisible to Crossref; read by route 4, capture 20261207062315; smaller map, same 3 countries): H33 asks for the 2026 map, trace moved to S11b, fallback both-on-2017 (Decisions); S20 gains a DataCite docs note. DataCite: no newer assessment for the other 7 or NA's 7. BirdLife NA-F11 test 2: hornbill `/details` PASS (2024-11), woodpecker/roller/goshawk FAIL. typecheck, lint exit 0 (`$A/s2-*.txt`).
- 2026-12-07 06:31 UTC · S3: crane traced (inlier 0.599, rms 0.82, 2.76 M km², 21 parts, 10 label specks), loaded on dev, overlap + country check in its bird file: ZMB anchor passes; `notPresent` `uncertain` ETH (5,810 km², page draws it, list doesn't), GAB, MDG, CMR (specks), SWZ (vagrant row); SDS under the line. Kori refused (inlierFraction 0.177: pale border tint) → left out, S9 checked off (Decisions). No repo change but the plan. typecheck, lint exit 0 (`$A/s3-*.txt`).
- 2026-12-07 06:33 UTC · S4: ground-hornbill traced (inlier 0.681, rms 0.81, 2.15 km/px, 4.87 M km², 3 parts, 2 label specks in COD), loaded on dev, overlap + country check in its bird file: all 16 listed countries traced, none unlisted; 14 over the 5,000 km² line, ZMB anchor passes (742,243 km²); LSO 3,676 and UGA 1,925 "traced, under the line"; no `notPresent`. No repo change but the plan. typecheck, lint exit 0 (`$A/s4-*.txt`).
- 2026-12-07 06:35 UTC · S5: yellow-billed hornbill traced (inlier 0.666, rms 0.77, 1.33 km/px, 1.82 M km², 2 parts: main + Bloemfontein patch, no specks): all 9 listed traced, none unlisted, BWA anchor passes (558,373 km²), MWI 4,194 "traced, under the line", no `notPresent`. Roller traced (inlier 0.838, rms 1.11, 0.85 km/px, 589 k km², 5 parts: MDG + 4 Comoro-arc islands): MDG anchor passes; COM 1,421 "traced, under the line" (F4); FRA 285 = Mayotte, covered by its row (F5), no `notPresent`. Both loaded on dev; records in bird files. No repo change but the plan. typecheck, lint exit 0 (`$A/s5-*.txt`).
- 2026-12-07 06:39 UTC · S6: goshawk traced (inlier 0.731, rms 0.73, 1.11 km/px, 2.24 M km², 1 part, no specks), loaded on dev: BWA anchor passes, ZAF NAM BWA ZWE AGO over the line, LSO 0 km² edge touch (vagrant row) "traced, under the line", no `notPresent`. Shoebill placed (inlier 0.836, rms 0.73) but its non-breeding CAR patch came out as `Extant (resident)` (classifier bug; pixels = row 2 at alpha2): not loaded; S6b (tracer fix, tests first) + S6c (retrace) inserted (Decisions). No repo change but the plan. typecheck, lint exit 0 (`$A/s6-*.txt`).
- 2026-12-07 06:56 UTC · S6b: tracer fix. Cause: the resident fill's 50 % window explained the pale non-breeding patch as partial cover with a smaller residual. Fix: a class's interior (unblends at its own α, AREA_R opening) wins two claims. Tests first: C7 (pale patch stays non-kept) and C8 (kept edge) red (`$A/s6b-tests-red.txt`), then green. Re-run: 14 earlier + 5 Africa maps identical (reports, GeoJSON, overlays); Shoebill loses only the CAR patch (12→11 parts, 1,267,676 km²). typecheck, lint 0; test 339/339 (`$A/s6b-*.txt`).
- 2026-12-07 06:59 UTC · S6c: Shoebill retraced with S6b's fix (same metrics as the S6b re-run: inlier 0.836, rms 0.73, 1.38 km/px, 1.27 M km², 11 parts); overlay: CAR non-breeding patch outside the magenta, no specks. Loaded on dev (13 `range_traced`). Country check: UGA anchor passes; keep SDS COD TZA UGA ZMB RWA; `notPresent` `uncertain` KEN 104,087, ETH 68,271 (vagrant), BDI 9,690 (trace vs page); CAF, SDN listed, not traced. No repo change but the plan. typecheck, lint exit 0 (`$A/s6c-*.txt`).
- 2026-12-07 07:04 UTC · S7: `$A/tools/seeds.ts` (continent + firstId; chips, bird marks, F1 predictions, tier b/a, `--amphibia`) and `$A/tools/paging-thresholds.py` → `$A/paging-thresholds.txt` (C144 5, C320 10, C390 10). SD1–SD5 PASS (`$A/s7-seeds-checks.txt`): replay `7 69 68 41` and NA's 3 seeds; seed 7 chips = Baseline report's; C144 safe on all 50 sheets; firstId marks; probe seed 7. Retrodiction on NA's 5 post-merge runs matches. Decisions: C144 page-level, tier b adds C320, probe tie rule. No repo change but the plan. typecheck, lint exit 0 (`$A/s7-*.txt`).
- 2026-12-07 07:08 UTC · S8: `$A/tools/dealer-check.ts <continent> <firstId> [--held] [--anchor]` (birds = Aves id ≥ firstId; PASS adds the anchor from `birds-candidates.md`; F2 false-"no" list on continent + Anywhere from `$A/birds/held-not-carried.json`, created `{}`, validated) and `sets.ts` (id order, `[Class]` marks, per-place all-bird / birds-per-set / mixes line, `check before after`); NA originals kept as `*-na.ts`. DC1–DC6, ST1–ST3 PASS (`$A/s8-tools-checks.txt`): NA output identical to `$N/dealer-check-final.txt`; `africa 86` exits 1; synthetic held entry listed 8× per place; anchors 7/7; bad sis/sign exit 1; sets = `sets-before.txt`, NA `3 of 12`, check PASS / FAIL naming 999. A false "no" counts as an implied sign too (held sign's implications). No repo change but the plan. typecheck, lint exit 0 (`$A/s8-*.txt`).
- 2026-12-07 07:14 UTC · S10: Grey Crowned Crane profile id 86 (`86-grey-crowned-crane.json`, 3 `citations.json` entries): ADW full (Thairu 2011) + assessment A240198049; traits size medium (3–4 kg), young few (2–4), lifespan long (25 y), diet mixed (iucn), activity day, eggs, feathers; social and trees left out (sources conflict); 17 clues (signs `shallow_wetlands`, `feather_crest`, `bare_face`, `face_markings`, `throat_patch`, `territorial`), 9 facts; `notPresent` uncertain ETH GAB MDG CMR SWZ (S3); photo Luc Viatour CC BY-SA 3.0 looked at; no held-not-carried. Preview: no PROBLEM, no cite warn. typecheck, lint 0; test 338/339, Expected red only (`content.test.ts` every-profile: crane's 2 Range lines). Record in `$A/birds/22692046-grey-crowned-crane.md`.
- 2026-12-07 07:20 UTC · S11: Southern Ground-hornbill profile id 87 (`87-southern-ground-hornbill.json`, 3 `citations.json` entries): assessment A266675349 (Identification Information gives mass and plumage) + ADW full (Gentilcore & Sorenson 2014); traits size medium (iucn, M 3.5–6.2 / F 2.2–4.6 kg), young one (usually 2), lifespan long (70 y captive), diet insects, activity day, social groups, trees no, eggs, feathers; 19 clues (signs `bare_face`, `face_markings`, `throat_patch`, `territorial`, `loud_calls`, `stores_food`), 9 facts; no `notPresent`; `casque` left out (Wikipedia only); held-not-carried `feeds_on_ground` (F2; gate preview 4 Anywhere false "no"s on NA mysteries 80, 82, for S18); photo JerryFriedman CC BY-SA 3.0 looked at. Preview: no PROBLEM, no cite warn. typecheck, lint 0; test 338/339, Expected red only (`content.test.ts` every-profile: crane's and ground-hornbill's 2 Range lines each). Record in `$A/birds/22682638-southern-ground-hornbill.md`.
- 2026-12-07 07:25 UTC · S11b: 2026 woodpecker PNG absent (H33 open) → 2017 PNG traced (inlier 0.952, rms 0.78, 0.77 km/px, 769,486 km², 1 part, no specks; sidecar: Extant (resident) #D48D00, citation "…(2016) 2006", 100 km bar). Loaded on dev (14 `range_traced`). Country check: ZAF anchor passes (735,692), LSO 30,107 over the line (F4), SWZ 3,580 "traced, under the line"; no `notPresent`. Profile goes on A118945926, flagged superseded (Decisions). No repo change but the plan. typecheck, lint exit 0 (`$A/s11b-*.txt`).
- 2026-12-07 07:45 UTC · S12: Ground Woodpecker profile id 88 (`88-ground-woodpecker.json`, 3 `citations.json` entries): assessment A118945926 (redList NT 2017, habitats, 2017 text) + latest A288369197 by `url` (diet, nests, tongue, elevation; Decisions); ADW classification-only, no open paper. Traits covering, birth, diet insects, activity day, trees no; size, young, lifespan, social left out (unsourced). 15 clues (signs `long_tongue`, `high_mountains`), 4 facts; no `notPresent`; held-not-carried `burrower`, `feeds_on_ground` (F2); photo Alan Manson CC BY-SA 2.0 looked at. Preview: no PROBLEM, no cite warn. typecheck, lint 0; test 338/339, Expected red only (`content.test.ts` every-profile: crane's, ground-hornbill's, woodpecker's 2 Range lines each). Record in `$A/birds/22680945-ground-woodpecker.md`.
- 2026-12-07 07:39 UTC · S13: Southern Yellow-billed Hornbill profile id 89 (`89-southern-yellow-billed-hornbill.json`, 7 `citations.json` entries): assessment A263685196 (redList LC 2024, 4 habitats, terrestrial+freshwater) + 5 open papers; traits size small (F 180–240 g), young few (3.7), lifespan long (23 y captive), activity day, eggs, feathers; diet, social, trees, elevation left out (Decisions). 14 clues (sign `territorial`), 4 facts. Photo looked at. Preview: no PROBLEM, no cite warn. typecheck, lint 0; `npm test` 338 pass, 1 fail = Expected red only (`content.test.ts` every-profile-complete: 2 Range lines each for 86–89).
- 2026-12-07 07:47 UTC · S14: Cuckoo Roller profile id 90 (`90-cuckoo-roller.json`, 4 `citations.json` entries): assessment A280901247 (redList LC 2025, 5 game habitats, elevation 0–2,180 m) + Rand 1936 and Herremans & Louette 1992 (archive.org scans); traits size small (male 192–222 g), covering, birth; diet, young, activity, social, lifespan, trees left out (Decisions). 17 clues (signs `often_in_trees`, `loud_calls`), 3 facts; no `notPresent`; nothing held-not-carried; photo frank wouters CC BY 2.0 looked at. Preview: no PROBLEM, no cite warn. typecheck, lint 0; `npm test` 338 pass, 1 fail = Expected red only (`content.test.ts` every-profile-complete: 2 Range lines each for 86–90). Record in `$A/birds/22682975-cuckoo-roller.md`.
- 2026-12-07 07:54 UTC · S15: Shoebill profile id 91 (`91-shoebill.json`, 4 `citations.json` entries): assessment A133840708 (redList VU 2018, freshwater, wetland rows + `bogs_marshes` added) + ADW full (Steffen 2007) + Acácio et al. 2021 (size, one fact); traits size medium (4.9–6.3 kg tagged birds; Decisions), young one (normally 2), lifespan long (~50 y), diet meat, activity day, social alone, trees no, eggs, feathers. 21 clues (signs `shallow_wetlands`, `feather_crest`, `large_eyes`, `territorial`, `soars`, `fish_eater`), 10 facts; `notPresent` uncertain KEN ETH BDI (S6c); nothing held-not-carried; photo Guérin Nicolas CC BY-SA 3.0 looked at. Preview: no PROBLEM, no cite warn. typecheck, lint 0; `npm test` 338 pass, 1 fail = Expected red only (`content.test.ts` every-profile-complete: 2 Range lines each for 86–91). Record in `$A/birds/22697583-shoebill.md`.
- 2026-12-07 07:59 UTC · S16: Pale Chanting-goshawk profile id 92 (`92-pale-chanting-goshawk.json`, 3 `citations.json` entries): assessment A263715652 (redList LC 2024 stable, 4 habitats, terrestrial) + ADW full (Stedman 2014); traits size small (M 647 / F 808 g), young one (1–2), lifespan long (30 y wild), diet meat, activity day, social alone, eggs, feathers; trees left out (Decisions). 21 clues (signs `territorial`, `loud_calls`, `often_in_trees`, `scavenger`), 8 facts; no `notPresent`; nothing held-not-carried; photo Alastair Rae CC BY-SA 2.0 looked at. Preview: no PROBLEM, no cite warn. typecheck, lint 0; `npm test` 338 pass, 1 fail = Expected red only (`content.test.ts` every-profile-complete: 2 Range lines each for 86–92). Record in `$A/birds/22695438-pale-chanting-goshawk.md`.
- 2026-12-07 08:06 UTC · S17: `content -- ranges` on dev (exit 0, `$A/ranges-run.txt`); diff (`$A/ranges-diff.patch`) = the 7 birds' `range`s + LSO in `57-aardvark.json` (F4, already `notPresent` `uncertain`), nothing else. Every bird's codes = its overlap codes ≥ 5,000 km² (country checks S3–S11b), so no new `notPresent`; roller: MDG only, COM traced under the line, FRA (Mayotte) dropped (F5). Anchors: all 7 present after `notPresent`. typecheck, lint 0; `npm test` 339/339 green (Expected red over); preview clean, no PROBLEM / cite warn (`$A/s17-*.txt`).
- 2026-12-07 08:13 UTC · S18: dealer check 7/7 PASS, anchors present (`$A/dealer-check.txt`); bot: AS/NA/SA rows = baseline, Africa (34, 24 sets) careful found 99% / ★★★ 91→83%, expert 94→88%, reader 67→60% (`balance-after.txt`); deals 63/63 tell all 5 apart, AS 15 NA 12 SA 12, fingerprint `44e7ad93`; sets check PASS (every older animal ≥ 1 set; AF min 2); Africa all-bird sets 4 of 24, birds per set 1:3 2:2 5:4, mixed with frogs (2 sets), tortoises (3), mammals (1); seed 7 = mysteries `7 90 55 29`, C144/C320/C390 yes, AmphibiaWeb hit seed 7 (no F1 item); tier b 17 / tier a 25 seeds in 1..40. F2 gate 8 entries on older mysteries → H34 (Blocks: the release; Decisions). No repo change but the plan. typecheck, lint exit 0 (`$A/s18-*.txt`).

- 2026-12-07 09:50 UTC · S19: content review (Fable subagent, `$A/content-review.md`): 7 mismatches, all fixed (1 sign: `shares_food` on 87; 4 wordings on 89, 92; 1 citation licence; S13 evidence); H34 gains the review's `feeds_on_ground` note (Decisions). Re-runs (`$A/s19-*.txt`): dealer check identical to S18 (7/7 PASS, anchors), sets identical, check PASS, deals 63/63 same (timing only), seed 7 `7 90 55 29` C144/C320/C390 yes, tiers b 17 / a 25, gate 8 entries (same). typecheck, lint 0; test 339/339; preview clean.

- 2026-12-07 09:54 UTC · S20: docs. `CONTENT_SOURCES.md`: Birds `size` row = highest-tier source with a mass, second source tier 1 or 2 near an edge, AVONET paragraph points to it (F11, Fable missed 2); barred-sign list for both ground birds, hornbill, goshawk + false-"no" gate line (F2); reusable signs `shallow_wetlands`, `large_eyes`, `long_tongue`, `high_mountains`, `shares_food` (+ holders of `stores_food`, `scavenger`); Africa route results (iucn, ADW full 5/8, BirdLife 2/8 passed none cited) + Thin accounts paragraph; Mayotte territory rule (F5); DataCite 10.83278 latest-assessment check + page warning (S2). `SHAPEFILE_BEST_PRACTICES.md`: same-hue classes / S6b fix, Africa km/px placed 7, Kori refused (F7). `birds-candidates.md`: Africa outcome (countries, trace vs page, decks, all-bird sets 4 of 24, false "no"s, Kori). `AGENTS.md` Birds line: ids 86–92. CONTEXT.md unchanged (no new term). `rg '85 animals'` empty; diff docs only; typecheck, lint exit 0 (`$A/s20-*.txt`).
- 2026-12-07 09:57 UTC · S21: release prep. `$A/h-draft.md` in H32's form (7 Africa bases in the `/tmp` loop, all GeoJSON present, each load 1 row Extant (resident); inputs check on 7 NA + 7 AF ids; placeholders for D, check line, Africa seed, H34's answer; IF-B notes for H34 = b). `$A/pr-body.md` (per bird with km/px, trace vs page km², Aardvark LSO, no substitute anchor, F2's 8 entries + H34 placeholder, all-bird sets 4 of 24, rehearsal not done, woodpecker 2017/2026 notes from S19; Final Verification and Astra placeholders). Release tools read through: paths all `cc-birds-africa`, `rg` for NA/trial paths empty, `bash -n` both wrappers ok, no `$A/snapshot`; dev hash read-only `species 85` (`$A/s21-dev-hash-now.txt`), dev `range_traced` 14 ids, Kori none (`$A/s21-dev-range-traced.txt`). No repo change but the plan. typecheck, lint exit 0 (`$A/s21-*.txt`).
- 2026-12-07 10:21 UTC · S22: full Verification block, P=s22 (`$A/s22-*.txt`), every command exit 0, `git status` clean before and after. typecheck, lint 0; test 339/339; preview no PROBLEM / cite warn; E1 e2e seed 7 1566/1566 = Baseline (`$A/e2e-s22/`); site:build, e2e:site 444/444 (`$A/s22-e2e-site-report.json`); build (CI env) 0. Bot: AS/NA/SA rows = `balance-before.txt`; Africa (34, 24 sets) = S18's (careful ★★★ 83%, reader 60%). Deals 63/63 tell all 5 apart, AS 15 NA 12 SA 12, fingerprint `44e7ad93`. Sets = S19's, check PASS. Dealer check 7/7 PASS, anchors present, = S19; **F2 gate: 8 entries, H34 waiting on Danby (Blocks: the release), so Release 0 can't start until it's answered.** Seed 7 prediction = S19's (`7 90 55 29`, C144/C320/C390 yes, AmphibiaWeb hit seed 7). Diffstat 16 files, all in Scope. `e2e-baseline/` → `$A/e2e-baseline-report.json`, folder deleted (Disk; 4.3 GB free).
- 2026-12-07 10:27 UTC · Code review (Astra): `astra-review --code origin/main` exit 0, REJECT, 6 MUST-FIX + 1 SHOULD-CONSIDER (output under `## Code review (Astra)`, raw `/srv/critter-ai/agent-state/missions/cc-birds-africa-astra-code.txt`). Checked each: M1–M5 real → steps S23–S27; M6 = H34, already the release gate; SC1 → Summary (Decisions). Plan only, no code change.

- 2026-12-07 10:32 UTC · S23: C8's pale scene drawn anti-aliased (both classes, α × area cover); C8 asserts kept ≥ 95 % of its partial-cover ring, pale none. Passes on today's `classify.ts` (96.99 %, area 0.000 %, edge 1 px); the naive mutant fails it (86.9 %). Tests 339/339, typecheck, lint 0 (`$A/s23-*.txt`).
- 2026-12-07 10:50 UTC · S24: Astra M1. C9 (200 × 4 pale strip + sand tone) red on today's code (297/800 kept). Reach fix turned C7–C9 green and cleared planted strips on the real Shoebill page, but the retrace changed 5 of the first 7 maps (kept islands lost on single-class maps): stopped, fix reverted, M1 a known limit (Decisions, PR body, SHAPEFILE doc); C9 kept as a todo. test 339 + 1 todo, typecheck, lint 0 (`$A/s24-*.txt`, `$A/s24-retrace.txt`).
- 2026-12-07 11:01 UTC · S25: Astra M3. Crane carries `often_in_trees` on a new roosting clue citing the AEWA Grey Crowned-crane action plan (`government`, archive 2026-09-17). Re-runs = S19 bar the crane (dealer 7/7 PASS, gate same 8, sets PASS, deals same, seed 7 yes, bot Africa same). preview clean, test 339 + 1 todo, typecheck, lint 0 (`$A/s25-*.txt`).
- 2026-12-07 11:05 UTC · S26: Astra M4. Woodpecker's `sources.iucn` → 2026 page (A288369197); generated `iucn` clues (systems incl.) + unpinned own items cite 2026, all checked against the 2026 text; buildings clue pinned to 2017. preview clean, test 339 + 1 todo, typecheck, lint 0 (`$A/s26-*.txt`).
- 2026-12-07 11:10 UTC · S27: Astra M5. Goshawk conservation clue drops "not protected by law" (Northern Cape Sch. 1 lists it); keeps ADW's shot / road-kill wording; bird file updated, PR body clean. preview clean, test 339 + 1 todo, typecheck, lint 0 (`$A/s27-*.txt`). Next: final Verification (P=final).
- 2026-12-07 11:35 UTC · Final Verification (P=final, `127e2715`; `$A/final-*.txt`): typecheck, lint 0; test 339 + 1 todo (C9), 0 fail; preview no PROBLEM / cite warn; E2 e2e seed 7 1566/1566 = Baseline, mysteries `7 69 68 41` (`$A/e2e-final/`, named artifact; `e2e-s22/` deleted); site:build 0, e2e:site 444/444; next build 0; bot AS/NA/SA = baseline, Africa = S22 (±0.1); deals 63/63; sets check PASS; dealer check 7/7 PASS + anchors, F2 gate the same 8 (H34); seed 7 prediction `7 90 55 29`, C144/C320/C390 met; diffstat 17 files, Scope. Only change vs S22: crane deck gains `often_in_trees` (S25) → `birds-candidates.md` crane notes line updated, typecheck + lint re-run 0. PR body filled (Final Verification, Code review). Summary written, status done.
- 2026-12-07 11:37 UTC · Release: blocked on H34 (no answer yet); nothing merged or deployed. Plan only, no checks needed.
- 2026-12-07 21:00 UTC · Release: H34 = a picked up; PR #96 merged `4fae58a8` and deployed, smoke ok; dev build 92 playable, 0/0, seed 7 1358/1358; Africa seed 335 failed the 320 px initials check (De Winton's Golden Mole, pre-existing: pre-birds seed 20 fails the same) → dev restored (verified, 85), H36. Plan only.
- 2026-12-08 03:21 UTC · Release 3: H36 = a picked up; dev rebuilt (92 playable, 0/0), seed 7 1358/1358; Africa 658 skipped (mole), 1107/1175/244 coverage misses only, 1557 failed round-2 witness-note checks (e2e harness gap) → dev restored (verified, 85); H37 filed; blocked.
- 2026-12-08 04:12 UTC · Release 4: H37 = a picked up; dev rebuilt from `4fae58a8` (92 playable, 0/0), seed 7 1358/1358; Africa seed 74 (tier a) 1269/1269 on the board-timing re-run, 3 shipped birds dealt → counts; H38 (live loads + content build) filed; Result: done.

## Summary

Seven African birds, ids 86–92, each on a range traced from its Red List map; the Kori Bustard left out (map refused). One tracer fix (`scripts/trace/classify.ts`). H34 = a (ship all 7). **Merged (PR #96, `4fae58a8`) and deployed; the dev-copy Africa round is blocked on H36**: seed 335 fails the 320 px initials check on De Winton's Golden Mole, a pre-existing bug (pre-birds `main` fails it too); dev restored. Live keeps 85 animals until H36 is answered and the live-steps item is written. H33 (the woodpecker's 2026 map) doesn't block.

**Final Verification** (`127e2715`, Log 11:35): typecheck, lint 0; `npm test` 339 pass + 1 todo (C9, known tracer limit); preview 92 profiles, no `PROBLEM` / `cite warn`; E2E seed 7 **1566/1566** (Baseline 1566; dev has no bird row before the merge, so it proves the code on `main`'s content), artifact `/srv/critter-ai/agent-state/missions/cc-birds-africa/e2e-final/` (report.json + screenshots), reproduce `CHROME_PATH=~/.local/bin/chrome-nosandbox …/cc-birds-africa/dev.sh npm run e2e:fresh` at this commit; `e2e:site` 444/444; `site:build`, `next build` 0; diffstat 17 files, all in Scope.

**Per bird** (countries = range minus `notPresent`, by H29 = a; table and sources also in `$A/pr-body.md` and `docs/research/birds-candidates.md#africa`):
- 86 Grey Crowned Crane: traced; AGO BDI BWA COD KEN MOZ MWI NAM RWA TZA UGA ZAF ZMB ZWE; trace vs page: ETH, GAB, MDG, CMR, SWZ specks/border patches → `notPresent` uncertain. Traits covering, size medium, lifespan long, activity day, birth, young few (ADW), diet mixed (IUCN); tree roost from the AEWA action plan (`government`).
- 87 Southern Ground-hornbill: traced; AGO BDI BWA COD KEN MOZ MWI NAM RWA SWZ TZA ZAF ZMB ZWE (LSO, UGA under the line). Covering, size medium, diet insects, social groups, birth, young one (IUCN); lifespan, activity, trees no (ADW). `casque` left out (Wikipedia only).
- 88 Ground Woodpecker: traced on the 2017 map (A118945926; superseded 2026-12-04 by A288369197, H33); LSO ZAF (SWZ under the line). Covering, diet insects, activity, trees no, birth (IUCN); no size. Text items cite the 2026 page (Astra M4).
- 89 Southern Yellow-billed Hornbill: traced; AGO BWA MOZ NAM SWZ ZAF ZMB ZWE (MWI under the line). Covering, size small, lifespan long, activity, birth, young few, all from five open papers (`literature`; ADW stub, no ecology text in the assessment).
- 90 Cuckoo Roller: traced; MDG (COM under the line; Mayotte is FRA, covered by its row). Covering, size small, birth only (Rand 1936, Herremans & Louette 1992 on archive.org).
- 91 Shoebill: traced after the tracer fix; COD RWA SDS TZA UGA ZMB; trace vs page: KEN 104,087 km², ETH 68,271, BDI 9,690 → `notPresent` uncertain; CAF and SDN listed, not traced. Covering, activity, trees no, birth, young one (ADW); lifespan, diet meat, social alone (IUCN); size medium (Acácio et al. 2021).
- 92 Pale Chanting-goshawk: traced; AGO BWA NAM ZAF ZWE. Every trait from ADW's full account (covering, size small, lifespan, diet meat, activity, social alone, birth, young one).
- Left out: **Kori Bustard**, map refused (`georef: not placed`, inlierFraction 0.177 < 0.45): its page's borders are paler than the tracer's border tint; not hand-edited.

**Older animals:** only the Aardvark (57) gains LSO (`ranges`; the woodpecker is the first other animal over the line there); its `notPresent` already marks LSO uncertain, so its clues don't change. Every older AF/AS/NA/SA animal is still in ≥ 1 set (`sets-check-final.txt` PASS).

**Sets and balance** (`$A/balance-before.txt` → `balance-final.txt`, `deals-final.txt`, `sets-final.txt`):
- Asia, North America, South America rows = baseline (no bird reaches them).
- Africa 27 → 34 animals, 21 → 24 sets: careful found 99 → 99 %, ★★★ 91 → 83 %; expert ★★★ 94 → 88 %; reader ★★★ 67 → 60 %. Birds share size, covering and birth, so their decks lean on habitat, region and signs.
- `--deals`: 63/63 decks tell all 5 apart (Africa 24, Asia 15, NA 12, SA 12).
- **All-bird sets: 4 of Africa's 24** (North America 3 of 12). Birds per set: 15 none, 3 one, 2 two, 4 five. Birds mix with frogs (2 sets), tortoises (3) and mammals (1, a tortoise-seeded set with the Addax); **no mammal-seeded set takes a bird**. So a larger pool doesn't mix birds with mammals: birds still cluster. Evidence for Danby's call on a dealer look before Asia.
- Sets as dealt (dealer check, Africa round): crane: crane, ground-hornbill, yellow-billed hornbill, roller, Shoebill; ground-hornbill / woodpecker / goshawk: ground-hornbill, woodpecker, yellow-billed hornbill, roller, goshawk; yellow-billed hornbill / roller: crane, ground-hornbill, yellow-billed hornbill, roller, goshawk; Shoebill: crane, ground-hornbill, yellow-billed hornbill, Shoebill, goshawk. Decks and notes in `birds-candidates.md`.
- Seed 7 after the merge is predicted to play Africa, mysteries `7 90 55 29` (the roller in round 2), paging thresholds met.

**False "no" gate (H34):** 8 entries, all Africa, all older mysteries: the woodpecker on `burrower` (Tomato Frog, Desert Rain Frog; 2) and the ground-hornbill on `feeds_on_ground` (three tortoises in two sets; 6). The signs are barred for birds named "ground", so no profile change fixes them; ≤ ~6 % of Africa rounds.

**Code review (Astra):** REJECT; M2–M5 fixed (S23, S25–S27); M1 kept as a known tracer limit (S24: the fix moved 5 earlier maps; test C9 todo); M6 = H34. SHOULD-CONSIDER for Danby: the Shoebill's `size` could cite the published adult mass 4.0–6.7 kg (Mullers & Amar 2015) instead of Acácio's mostly juvenile sample; the band (medium) is the same either way.

**Other problems seen, not fixed (out of scope):** the ADW-average lifespans on profiles 6, 10 and 68 (brief) stay as they are.

**For the next bird missions:**
- Check the latest assessment at DataCite (prefix 10.83278); Crossref misses 2026 assessments. A newer assessment than the saved PNG means asking for the new map early (H33).
- Pale-border pages (the Kori's) refuse on inlierFraction: a per-map border-tint calibration would unblock them; don't loosen the constant (it moves every earlier map).
- Maps whose non-kept class shares the kept hue: S6b's fix holds wide patches; strips ≤ 4 px wide can still go to the kept class (C9), so read those overlays by eye.
- Birds named "ground" can't carry the "ground" signs, which yields false "no"s against older ground animals: a sign-wording mission ("ground"-free witnesses) would remove the class of problem.
- Small African birds have ADW stubs and assessments without ecology text: open papers on archive.org and university repositories gave the traits; BirdLife copies only repeat the assessment.

**Release:** PR #96 merged `4fae58a8` and deployed (smoke 5×200; site 92 animals, 14 birds). Post-merge dev build: 92 playable, 0 errors/warnings; seed 7 1358/1358; Africa seed 74 passed every check (1269/1269), Southern Ground-hornbill, Southern Yellow-billed Hornbill and Shoebill dealt. Pre-existing e2e issues met on the way and left for later fixes: De Winton's Golden Mole's 320 px initials (H36), the round-end witness-notes check in `scripts/e2e.mjs` (H37).

**Owner:** **H38**: load the 7 traced ranges on live and run the production content build (WSL); until then live keeps 85 animals and nothing breaks. H33 (the woodpecker's 2026 map) stays open.

**Cost** (`mission usage cc-birds-africa`, through S27): 38 sessions, 266 minutes; list price Opus 5.5 $76.94, Fable 5.2 $25.84, Haiku 5.5 $0.19 (≈ $103), plus Astra and Gemini reviews.
