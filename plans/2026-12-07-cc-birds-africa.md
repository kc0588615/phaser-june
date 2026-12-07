---
mission: cc-birds-africa
project: critter-connect
branch: agent/cc-birds-africa
status: active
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
- [ ] Steps: `planner` writes Steps and Verification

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

## Verification

## Code review (Astra)


## Release

## Decisions

- Revision (2026-12-07): anchor: a bird keeps only its named anchor (`birds-candidates.md` Anchor column), present after `ranges` and `notPresent`; if lost, the bird is left out unless Danby approves a substitute (F6's test) by W11. Brief's Decision rules win; Fable M1 vs Astra M1 resolved for Astra.
- Seed 7 strict, no waiver, on dev or anywhere. One same-seed re-run only for the board-timing check; any other failure restores dev to 85 species and blocks (Gemini M1).
- False "no"s (F2) are a release gate: cleared by dropping the sign from a new-bird mystery, else the release waits for Danby (Astra M2).
- Release 2.9: tier b, then tier a, both filtered by `C144` (round-1 sheet must page at 144×64, Gemini M2). Non-coverage failures stop and restore; coverage misses move to the next seed (Astra M3 partly rejected, reason in Revision notes).
- A failed DoD check with no leave-out rule: fix in a new bird's profile, else handoff `Blocks: the release`, carry on.
- A left-out bird's dev `range_traced` rows are deleted; expected counts come from the shipped birds.
- Docs follow the content review (W13 review, W14 docs).

## Log

- 2026-12-07 05:10 UTC · Baseline: typecheck, lint, 337/337 unit, balance (4 continents), deals 60/60 (`95181f8a`), sets, e2e seed 7 1566/1566 all green; dev = live counts (85 species, 7 traced). Artifacts in `$A`.
- 2026-12-07 05:23 UTC · Architecture: architect wrote F1–F11 + target design (~20 units). Key risks: seed 7 replays Africa with birds (F1, predicted offline in analysis unit), ground-word witness bans (F2), all-bird sets expected (F3), only LSO→Aardvark changes in older animals (F4), Mayotte/FRA territory rule (F5), anchor reading (F6). No repo code change expected. Doc-only; no checks needed.
- 2026-12-07 05:40 UTC · Fable review: APPROVE_WITH_CHANGES, 1 MUST-FIX (F6 anchor substitute for Kori Bustard must be a recorded deviation with a checkable test + non-blocking handoff), 4 missed, 5 should-consider. Doc-only; no checks needed.
- 2026-12-07 05:37 UTC · Astra review: APPROVE_WITH_CHANGES, 3 MUST-FIX (F6 named anchor must hold or bird omitted; F2 false exclusions a release gate; release must stop on any seed failure, broaden mystery search), 2 should-consider. Doc-only; no checks needed.
- 2026-12-07 05:46 UTC · Gemini review: APPROVE_WITH_CHANGES, 2 MUST-FIX (no seed-7 waiver on dev, since CI runs seed 7 strict on phaser_june_dev; H31(a) fallback seed needs a round-1 suspect that pages at 144×64 or e2e.mjs crashes), 5 should-consider. Doc-only; no checks needed.
- 2026-12-07 06:05 UTC · Revision: architect resolved all 6 MUST-FIX (anchor: omit unless Danby approves substitute; seed 7 strict, no dev waiver; F2 false-"no" release gate over all barred signs; release stops/restores on non-coverage failure; C144 crash filter on fallback seeds) + Fable missed items; Astra M3 partly rejected (coverage misses move to next seed). Decisions recorded. Doc-only; no checks needed.

## Summary
