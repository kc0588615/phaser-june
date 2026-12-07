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
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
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

Read on `84aa6b1b`, 2026-12-07 ~05:40 UTC. Reuses `cc-birds-north-america` (NA) as far as it holds: its Architecture W0–W16, its Release 1–4 and its Summary's "For the next bird missions". Only what differs for Africa is argued here. Checked by:
- `npm run trace -- legend` on the 8 Africa PNGs (no database, writes nothing);
- `sharp` pixel reads in `/tmp` (scale bars, legend crops);
- three read-only queries on the dev copy through `$A/dev.sh` (`phaser_june_dev`): Natural Earth lakes and Mayotte, and the older animals' overlap in the small countries;
- an offline probe of `witnessNameProblems` on synthetic copies of the 8 birds;
- `$A/tools/sets.sh replay africa 7`.

Nothing in the repo or on dev was written.

### Findings (ranked by impact)

**F1 · High · New for Africa: the birds change seed 7, which the release and CI's e2e must pass strictly.**
- A plain `e2e:fresh` plays the continent with the most animals (`scripts/e2e.mjs:464-470`). Africa goes from 27 to 35 animals, so seed 7 plays Africa with the birds after the post-merge build. In NA, seed 7 was untouched (NA birds aren't in Africa).
- The game picks round sets by `rng() * seeds.length`, so the new pool reshuffles every round.
- A deck with no sheet that pages fails the field guide's paging checks (`e2e.mjs:1311-1314`, `:1356`, `:1630-1632`, `:2176-2183`; NA's H31). The brief allows the H31 fallback only for the Africa bird round: "Seed 7 always runs strictly".
- After the build, every later PR's CI e2e plays the same dev copy with seed 7.
- Rough odds: about 8 of 35 sets are seeded by birds, and frog and tortoise sets may gain birds (F3). So round 1 holding a bird deck is likely enough to plan for.
- It can be predicted offline, exactly: `sets.sh replay africa 7` prints `7 69 68 41`, the Baseline e2e's four mysteries.

Fix: the analysis unit (W12) replays seed 7 on the real profiles after `ranges`. It records each round's deck as `B` (holds a bird) or `m` (none), with the suspects' sign counts. If round 1 is `B`, or rounds 2–4 have no `m`, a handoff item goes out at once. It gives the prediction and asks Danby how the release should treat seed 7 (`Blocks:` the release's dev build). Until he answers, the release keeps Goal 3: restore, and report.

**F2 · Medium · The "ground" signs give the Southern Ground-hornbill and the Ground Woodpecker false "no"s.**
- `witnessNameProblems` (`src/clueGame/questionMatchContent.ts:89-101`) censors name words, groups, countries and regions. The probe found these signs barred:
  - for both birds, 14 signs: `burrower`, `feeds_on_ground`, `forest_floor`, `flightless`, `grazer`, `leaf_litter`, `never_climbs`, `often_in_trees`, `seldom_on_ground`, `senses_vibrations`, `sleeps_high_in_trees`, `snowy_winters`, `surfaces_to_breed`, `walks_on_knuckles`;
  - for the yellow-billed hornbill, `yellow_head` and `yellow_legs`;
  - for the goshawk, `spectacles` ("pale").
  - None for the Kori Bustard, the crane, the Shoebill or the roller.
- Both ground birds truly feed on the ground, and the woodpecker digs its nest tunnels (`burrower`'s meaning). The Kori Bustard and the yellow-billed hornbill may hold `feeds_on_ground`.
- So in an all-bird deck (F3), a dealt `feeds_on_ground` note counts the ground-hornbill or the woodpecker as not fitting, which is false.
- The brief's rule stands, and witness wording and the dealer are out of Scope. Fix (measurement only):
  - each bird file records which barred signs its sources say it holds;
  - W12 lists every Africa deck where such a note can be dealt beside a barred holder;
  - the Summary gives that list to Danby.

**F3 · Medium · Birds will sit in all-bird sets; they can mix only with frogs and tortoises. This is the dealer's design, and the brief's "how many sets are all birds" measures it.**
- `pickSuspectSet` sorts candidates by how many of `FAMILY_TREE_RANKS` = class, order and family they share, then by `likeness` (`src/clueGame/animalBoard.ts:214-226`, `questionMatch.ts:26`, `:170-178`).
- Africa today has 20 mammals, 4 frogs and 3 tortoises (`sets-before.txt`).
- Mammal-seeded sets fill from mammals.
- Bird-seeded sets fill from the 8 birds (expected all birds).
- Frog and tortoise sets fill their last 1–2 places by `likeness` from other classes. Birds share `birth:eggs` with them, so they may outrank mammals there.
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

**F6 · Medium · The anchor needs an Africa reading, or the Kori Bustard could be left out for no reason.**
- The candidates doc's anchors are picks from AVONET centroids: ZMB for all three AF1 picks, UGA for the Shoebill, ZAF for the woodpecker, BWA for the yellow-billed hornbill and the goshawk, MDG for the roller.
- The Kori Bustard's Zambia is a small south-western edge on a 2.76 km/px map (F7), so it could fall under the line while the bird keeps ZAF, NAM, BWA, KEN and TZA.
- The anchor's purpose is "so it plays in that continent's rounds" (`docs/research/birds-candidates.md`, Method 3).
- Reading: a bird keeps its anchor when the named code is present, or when another present country in its core range is held by 2 or more older Africa animals (the Method's own definition). A substitute is recorded under Decisions.
- The dealer check also requires an Africa set (F10). A bird failing both is left out.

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
- **Shoebill's legend:** `Extant (resident)` + `Extant (non-breeding)` (#E8BD61, one patch in the Central African Republic). It's the first non-breeding class on a traced map. It's not kept and not hatched, so it's fine.
  - Watch its overlay for an edge ring there. A CAF overlap goes through rule (b): a non-breeding row counts as not listed, so `notPresent` `uncertain`.
- No tracer change is expected. A refusal stands.

**F8 · Medium · Assessments and BirdLife: the dates are known now, and the CSV's are stale.**
- Crossref copies cached by `cc-birds-list` (`source-trials/crossref/`) list each PNG's assessment as the latest: Kori 2025-2, crane 2024-2, ground-hornbill 2025-2, Shoebill 2018-2, woodpecker 2017-3, yellow-billed hornbill 2024-2, roller 2025-2, goshawk 2024-2.
- The CSV's `rl_year` is stale for five (the Kori says 2016), so `redList` comes only from the assessment read in W0.
- The cached BirdLife Wayback copies (`source-trials/birdlife-wayback/`) were captured between 2023-03 and 2025-01. For the 2024–25 assessments most predate publication, so they fail F11's test 2 and are cross-checks only. Expect passes only for the Shoebill and the woodpecker (maybe the yellow-billed hornbill's 2024-11 `/details`).
- NA found that passing copies only repeated the assessment, so BirdLife is the last tier-1 lead, not a route to plan on.

**F9 · Medium · Sources are thin for AF2.**
- ADW is a stub for the woodpecker, the yellow-billed hornbill and the roller; it's full for the Kori, crane, ground-hornbill, Shoebill and goshawk (CSV `accounts`).
- All About Birds covers no African bird.
- Wikipedia has 4–11 references for AF2, and NA never cited it.
- So AF2's traits come mostly from the assessment's own text and from open tier-2 papers (`literature`, as NA's Amazon). Expect AF2 to profile with few traits.
- The leave-out test for "too few traits" is the dealer check after `ranges` (W12), not a count in the profile step. A valid profile needs no optional trait (`checkProfile`, `src/clueGame/profiles.ts:341-385`).

**F10 · Low · The mission tools say "North America".**
- `$A/tools/dealer-check.ts:15` (`REQUIRED = 'north-america'`, and it checks every Aves profile, so NA's 7 would FAIL).
- `seeds-na.ts:18` (`poolFor(…, 'north-america')`).
- `sets.ts` has no class marker.

Fix: W12 (Mission tools).

**F11 · Low · The docs lag the brief.**
- `docs/CONTENT_SOURCES.md:125` (Birds, `size`) still says "a tier-2 account". The brief (Decision rules, Sourcing) takes the highest-tier source that states a mass (NA S11; Astra's contrary MUST-FIX was rejected). One rule, one place: reword the row.
- `:139` names only the ground-hornbill for `feeds_on_ground`. Add the woodpecker, and point to the probe's barred list (F2).
- `AGENTS.md:58` (Birds line) and `docs/research/birds-candidates.md` (Africa outcome) get the results.

**Checked and fine, no change:**
- **Pipeline:** names and glossary entries exist for all 7 orders and 7 families (`speciesInfo.ts:16-20, 43-50`; `glossary.ts`). `CLASS_NAMES` has `Aves` (`src/site/render.tsx:26`). The traced-range credit, `ranges` and `build` checks are as NA proved them. N5 is already scoped to non-birds. No repo code change is expected.
- **Release tools:** already repointed to `$A` (`snapshot.sh`, `restore.sh`, `dev-*.sql`). `snapshot.sh` expects 85 species at `<merge>^1`, which is right.
- **Globe:** continents are the only places (`db/schema.sql:217-292`). Every bird's range lies wholly in Africa, so the globe and the game should both say `continent:africa`, the roller through MDG.
- **Bot:** NA's run showed `makeBook` and `poolFor` have no cross-continent effect. Asia, North America and South America must equal `balance-before.txt`; no bird reaches them (FRA is dropped, F5).
- **Assessment links:** all 8 in `birds-candidates.md` equal the PNGs' assessments. No link edits.
- **E1 (NA's early run on the continent):** not needed. Baseline seed 7 already plays Africa (1566/1566).

### Target design

**Boundaries.** As NA:
- content: profiles 86–93, `citations.json`;
- dev data: 8 trace loads, one `ranges`, the post-merge build;
- docs;
- mission tools in `$A/tools/` (never committed).

No repo code change is planned. A sign, glossary entry or tracer or pipeline fix comes only by the brief's rules, tests first, as an inserted unit. Data flows as in NA (PNG → trace → dev load → overlap + Country Occurrence → profile → `ranges` → dealer check and bot → PR → deployed commit `D` → dev build → handoff).

**Country rule** (H29 = a, NA's F9 definitions), plus F5's territory rule and F6's anchor reading. Per bird, per code, record:
- km²;
- 5 % / 5,000 km² line: passed or not;
- its Country Occurrence row;
- the action: keep, `notPresent` `uncertain`, its own status, "traced, under the line", or "listed, not traced".

ISO aliases become Natural Earth codes (SSD→SDS); SOL takes Somalia's status; Mayotte covers FRA.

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
- `preview`'s `witnessNameProblems` enforces F2.
- If W12's dealer check fails a bird:
  1. look for a sourced trait or sign left out by mistake;
  2. then, only if this bird needs it to split its set, a new sign with every field the rules require, tests first, in an inserted unit;
  3. else leave the bird out.

**Mission tools** (`$A/tools/`, through `ts.sh`):
- `dealer-check.ts <continent> <firstId>`:
  - birds = Aves profiles with `id ≥ firstId`;
  - PASS needs a set and deck on `<continent>`, plus one on every other continent the bird has;
  - it prints each bird's present countries and anchor status (F6), and lists the decks where a "ground" note can be dealt beside a barred holder (F2, from the bird files' list).
  - Run as `africa 86`.
- `seeds.ts <continent> [--plain-later] [maxSeed] [seeds…]`: from `seeds-na.ts` with the continent as a parameter. For each given seed it prints the four mysteries, `B`/`m` per round and the suspects' sign counts (F1).
- `sets.ts`: marks each animal's class and adds, per place, a line with the all-bird sets, birds per set and the classes birds share sets with (F3).
- Release tools as copied, read through again in W16.

**Units of work.** One per session. Every unit leaves typecheck and lint green, writes its artifacts to `$A`, and runs every DB command through `$A/dev.sh`. NA's Conventions apply unchanged:
- **Expected red:** from the first profile until `ranges`, `npm test` fails only in `content.test.ts` (2 lines per bird) and in `animalBoard.test.ts`'s every-set check for a set holding a bird.
- **Leave-out:** the profile is removed, later ids renumbered from 86, and `ranges` re-run.
- **Tracer bug:** an inserted fix unit, re-running all 14 earlier maps.

| Unit | What | Size |
|---|---|---|
| W0a | Assessment access check for all 8 (raise any PDF ask now). Full W0 records for AF1's four (Kori, crane, ground-hornbill, Shoebill): citation, category, criteria, year, trend, elevation, habitat table, full Country Occurrence table, scientific name, publication date, Crossref list, and each cached BirdLife copy's F11 result. Raw pages deleted once extracted, as in NA. | 1 session |
| W0b | Same for AF2's four (woodpecker, yellow-billed hornbill, roller, goshawk) | 1 |
| T1–T4 | Traces, two per unit, in the brief's order: Kori + crane; ground-hornbill + woodpecker; yellow-billed hornbill + roller; Shoebill + goshawk. Each: sidecar (a wrapped citation joined by a space), `trace`, overlay read, `load --target phaser_june_dev`, overlap query, country check by the rule above. Continent-scale overlaps list 10–16 codes, so two maps fill a unit. A refusal: `--center` only on `no inset box`, else leave out. | 4 |
| P1–P8 | Profiles, one per unit, ids 86 on in the order finished: Kori, crane, ground-hornbill, woodpecker, yellow-billed hornbill, roller, Shoebill, goshawk. Each: every item in the bird file with value, key, page and a quote of at most 25 words; barred signs it truly holds (F2); `preview` with no `PROBLEM` and no `cite warn`; photo looked at; Expected red only. | 8 |
| W11 | `ranges` once, off-peak (not 03:00–04:00 UTC). Diff: the birds plus Aardvark LSO (F4); anything else investigated. Country Occurrence reading for each added code. Anchor check (F6). Then `npm test` green and `preview` clean. | 1 |
| W12 | Analysis. Tools per above. `dealer-check africa 86` (8 PASS, decks recorded, "four birds per set" satisfied with all 8 in the pool). Bot on 4 places (AS, NA, SA rows = `balance-before.txt`). Deals (every deck tells 5 apart). Sets (every older AF, AS, NA and SA animal still in ≥ 1 set; F3's counts). The seed-7 replay; F1's handoff if predicted. F2's deck list. | 1 |
| W13 | Docs. `CONTENT_SOURCES.md`: Birds `size` row and `:139` (F11); the reusable sign list (signs newly checked); route results (ADW, BirdLife same-assessment results, AF2's thin accounts); F5's territory sentence beside Somaliland's. `SHAPEFILE_BEST_PRACTICES.md` Bird-specific notes: Africa outcomes (km/px placed or refused), the Shoebill's non-breeding class. `birds-candidates.md`: Africa outcome (per bird traced/refused, countries, decks dealt, all-bird set count). `AGENTS.md:58`. | 1 |
| W14 | Content review: an `architecture-reviewer` subagent checks ≥ 2 traits per bird and every `birdlife` item against `$A/birds/` extracts. Fixes here; any trait change re-runs W12's dealer check, sets and seed-7 replay. | 1 |
| W15 | Release prep. `$A/h-draft.md` in H32's form with placeholders (`<D>`, `<check line>`, `<Africa seed and the birds it deals>`, `<seeds tried>`, 2.7's differences). `$A/pr-body.md` (per bird, "trace vs page" km², Aardvark LSO, rehearsal not done and why). Release tools read through; `test ! -e $A/snapshot`. | 1 |
| W16 | Pre-PR checks. typecheck, lint, test, `preview` (all 93), E2E seed 7 (dev has no bird species yet, so this proves code against `main`'s content), `site:build`, `build` with CI's env, `git diff --stat origin/main` within Scope. | 1 |

Then the Astra code review and its fix units, the Final Verification (which re-runs W12's checks and the seed-7 replay), and the release. About 20 units, plus 5 stages, 1–4 review fixes, and 1–2 release sessions: about 30 of 60. The brief's bird order puts the Shoebill and the goshawk last everywhere, so the session limit costs the alternates first.

**Release** (NA's Release 1–4 and `release-state.txt`, unchanged except):
- **2.2:** `snapshot.sh <merge>`, expecting species 85.
- **2.6:** `Pool: 93 playable of 93 species, …`, 0 errors, 0 warnings (fewer if a bird was left out).
- **2.7:** every shipped bird's `clue_match_places` keys and its game continents both include `continent:africa`.
- **2.8, seed 7:** strict, as the brief requires, now dealing Africa with birds. W12's replay on `D`'s profiles is re-run first and recorded. If F1's handoff was answered, follow the answer.
- **2.9, Africa round** (H31 = a+b):
  1. Run `seeds.ts africa --plain-later` on `D`'s profiles: round 1 a non-bird deck, a bird as mystery in rounds 2–4, and a non-bird deck in rounds 2–4. The last condition comes from NA's lesson: the 390 px paging shot is searched only from round 2 on (`e2e.mjs:1630-1632`).
  2. Run `E2E_PLACE=continent:africa E2E_SEED=<s>` for the top three in turn.
  3. The first run that passes every check, with a shipped bird in `rounds[].mysteryId`, counts.
  4. If none does, the earliest of those runs that failed only the field guide's paging checks (H31's list: the round-1 forced and 320 px paging checks, and the end-of-run paging-shot group), with every other check passing and a bird dealt, counts under (a). Say so in the handoff item.
  5. Anything else: restore, add a handoff item, end `MISSION_BLOCKED` (NA's Release 3).
- **4, the handoff item in H32's form**, written only after 2.9 passes:
  - the 8 shipped bases in the `/tmp` loop;
  - `git diff --stat <D> HEAD -- db/content src/clueGame scripts/content.ts`, which must print nothing;
  - both refreshes in one `-1` transaction with `SET LOCAL statement_timeout = 0`;
  - the exact check line;
  - the Africa seed's URL and the birds its rounds deal.
  - "After your reply (agents)": the inputs check for every shipped bird id (the 7 NA and the new 8, byte-equal), then live `species` 93, `clue_match_ranges` 93, and `range_traced` 15 ids.

**Disk** (4.4 GB free). As NA:
- `report.json` only for runs that are diagnostic or didn't pass;
- at most two E2E folders with screenshots;
- raw pages deleted once extracted;
- `df -h /` ≥ 1 GB before every E2E and build.

Continent-scale GeoJSON is larger, about 1 MB at most each.

### The brief's questions, settled

1. **Work order and unit size:** the Units table. Assessments 2 sessions, traces 2 per session, profiles 1 per session, then `ranges`, analysis, docs, review, prep, pre-PR. About 30 sessions.
2. **Tracing risk:** F7. The Shoebill is the riskiest, not AF1. The country rule, F5 (Mayotte) and F6 (anchor) settle how countries and `notPresent` apply. The roller keeps only MDG; COM is under the line (F4). Older animals: only the Aardvark gains LSO, already `notPresent` (F4).
3. **Sourcing:** the source order above (F8, F9). No All About Birds. BirdLife mostly fails the same-assessment test. AF2 is thin, and the dealer check, not a trait count, decides a leave-out.
4. **Signs:** none expected (Signs). F2 lists every sign barred by name: 14 "ground" signs for the ground-hornbill and the woodpecker, two "yellow" signs for the yellow-billed hornbill, `spectacles` for the goshawk. The false-exclusion decks go to the Summary.
5. **Checks:** NA's set, with the tools generalised (F10). "All-bird sets" is counted from `sets.ts africa`'s distinct sets, plus birds per set and the classes they mix with (F3). The seed-7 replay is added (F1).
6. **Release:** NA's scripts and Release 1–4, with the changes listed under Release. The Africa seed search is `seeds.ts africa --plain-later`, with H31 (a) as the last resort for the bird round only. The handoff item is in H32's form.
7. **Tracer and pipeline:** nothing broken is expected. All 8 pass `legend`, and both 3408 pages fall under NA's fix. The new things are the Shoebill's non-breeding class (handled, F7) and Mayotte → FRA (a doc rule, no code, F5). A real bug still gets a test-first fix and a re-run of the 14 earlier maps.

### Rejected alternatives
- **A pre-merge rehearsal build to see seed 7 with birds:** it writes dev while other PRs' CI play it. The offline replay predicts the deal exactly (F1), and the brief's Goal 3 order is post-merge.
- **An early Africa E2E like NA's E1:** Baseline seed 7 already plays Africa (1566/1566).
- **Reword `feeds_on_ground`'s witness, or add a "ground"-free twin:** the doc says never reword a sign for birds, and a twin duplicates a meaning. The brief's rule stands (F2).
- **Make the dealer mix classes:** game rules are out of Scope. F3 supplies the evidence for Danby.
- **`notPresent` FRA for the roller's Mayotte:** wrong data (France isn't listed as absent), and FRA isn't a game country there (F5).
- **Leave out the Kori if ZMB falls under the line:** the anchor's purpose holds through its other countries (F6).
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

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-12-07 05:10 UTC · Baseline: typecheck, lint, 337/337 unit, balance (4 continents), deals 60/60 (`95181f8a`), sets, e2e seed 7 1566/1566 all green; dev = live counts (85 species, 7 traced). Artifacts in `$A`.
- 2026-12-07 05:23 UTC · Architecture: architect wrote F1–F10 + target design (~20 units). Key risks: seed 7 replays Africa with birds (F1, predicted offline in analysis unit), ground-word witness bans (F2), all-bird sets expected (F3), only LSO→Aardvark changes in older animals (F4), Mayotte/FRA territory rule (F5), anchor reading (F6). No repo code change expected. Doc-only; no checks needed.
- 2026-12-07 05:40 UTC · Fable review: APPROVE_WITH_CHANGES, 1 MUST-FIX (F6 anchor substitute for Kori Bustard must be a recorded deviation with a checkable test + non-blocking handoff), 4 missed, 5 should-consider. Doc-only; no checks needed.
- 2026-12-07 05:37 UTC · Astra review: APPROVE_WITH_CHANGES, 3 MUST-FIX (F6 named anchor must hold or bird omitted; F2 false exclusions a release gate; release must stop on any seed failure, broaden mystery search), 2 should-consider. Doc-only; no checks needed.
- 2026-12-07 05:46 UTC · Gemini review: APPROVE_WITH_CHANGES, 2 MUST-FIX (no seed-7 waiver on dev, since CI runs seed 7 strict on phaser_june_dev; H31(a) fallback seed needs a round-1 suspect that pages at 144×64 or e2e.mjs crashes), 5 should-consider. Doc-only; no checks needed.

## Summary
