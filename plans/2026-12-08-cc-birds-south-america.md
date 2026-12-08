---
mission: cc-birds-south-america
project: critter-connect
branch: agent/cc-birds-south-america
status: done
started: 2026-12-08 12:08 UTC
---

# Mission: birds for Critter Connect, South America

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


### Goal

1. **Eight South America birds, playable**, as profiles in `db/content/animals/` with ids from the next free id (one past the highest profile on `main` when the mission starts), from the two South America sets in `docs/research/birds-candidates.md`, each set with its alternate as a fourth bird (Danby's rule since North America, 2026-12-06):
   - SA1: Hyacinth Macaw (*Anodorhynchus hyacinthinus*, 22685516), Andean Cock-of-the-rock (*Rupicola peruvianus*, 22700974), Grey-breasted Mountain-toucan (*Andigena hypoglauca*, 22682055), Long-wattled Umbrellabird (*Cephalopterus penduliger*, 22700936).
   - SA2: Northern Screamer (*Chauna chavaria*, 22679726), Giant Coot (*Fulica gigantea*, 22692943), Salvin's Curassow (*Mitu salvini*, 22678472), Andean Guan (*Penelope montagnii*, 22678364).

   Each profile meets `docs/CONTENT_SOURCES.md`, its `## Birds` section included, as the earlier bird missions did: sourced traits (a trait no source states is left out), its own clues and facts, a `citations.json` entry for every cited page, `redList` (with `notPresent` by the country rule), a traced range credited as `sources.iucn_range_traced`, and a photo checked by eye. `npm run content -- preview` prints no `PROBLEM` and no `cite warn` line for any of them. Re-run the dealer check on the real profiles, with four birds per set, and record the decks dealt.
2. **Each bird's range traced and loaded on the dev copy:** the 8 maps in `/srv/critter-ai/agent-state/data/birds/iucn-maps/` (Danby, 2026-12-07; every file's assessment matches its link in `birds-candidates.md`, and the control room checked each is a full 2208-wide "Download distribution map" page with `file` before the queue started this mission) go through `docs/SHAPEFILE_BEST_PRACTICES.md#bird-ranges-traced-from-red-list-maps` steps 2–3. Every traced country is checked against the assessment's Country Occurrence list by the country rule (docs, "Bird-specific notes": H29 = a).
3. **The game with the new birds, played on the dev copy before Danby builds live,** in the order the earlier bird missions used and the docs give (`docs/SHAPEFILE_BEST_PRACTICES.md`, step 9 after the deploy):
   - Before the PR: `ranges` once over every profile, every rewritten profile committed and its `notPresent` checked (older South America animals can gain countries through the two-animal rule).
   - After the merge, deploy and live smoke, in the release session: a snapshot of the dev copy, `main` built into it, both refreshes, `content -- check` (the new total playable, 0 errors, 0 warnings), a plain `npm run e2e:fresh` (seed 7), and a South America round that deals a bird (`E2E_PLACE=continent:south-america`). How it ends (all unattended):
     - **A real failure** (the build, `content -- check`, seed 7, any invariant, or a crash on a deck that pages, that the commit before the birds passes): restore the snapshot, add a handoff item with the output that also says any earlier bird live-steps item is paused, and stop the release. This is the mission's one accepted stop.
     - **A pre-existing failure** (the same check fails on the commit before the birds, as `cc-birds-africa`'s H36 did with the mole's 320 px initials; Danby chose to carry on both times this came up): not a stop. Record it with both outputs, skip seeds that fail only that check, keep every other check strict, and list it in the Summary as a bug for later.
     - **A test-script gap** (the e2e script checks something the run never reached or read at the wrong moment, as `cc-birds-africa`'s H37 did with witness notes after a round ended): not a stop either. **Danby's standing answer (2026-12-08): a release problem that is a test-script gap or a pre-existing bug, not game content and not live data, is "carry on"**: skip that seed, record the output, keep every other check strict, list it in the Summary as a bug for later, and never file a blocking handoff item for it. A run counts if a shipped bird is dealt and every other failure is a coverage miss.
     - **No South America seed counts** because the search finds no seed that deals a bird without the field guide's round-1 paging crash (`scripts/e2e.mjs`; skip crashing seeds in the search, as `cc-birds-africa`'s plan does): keep the build when everything else passed, record the South America round as not run, write the live-steps item as usual with that said in it, and finish. This doesn't block.
   - Copy the release scripts (snapshot, restore, release-state file, seed search) from the most recent bird mission folder in `/srv/critter-ai/agent-state/missions/` (`cc-birds-oceania/` first) and repoint them: they hard-code the mission folder, worktree and continent.
   - **Seeds for the South America round (Danby, H31 = a+b, 2026-12-07):** prefer seeds whose round 1 deals a non-bird deck (so the field guide's paging checks have a sheet that pages) and that deal a bird in a later round; every check stays strict. If no such seed is found among a reasonable search, a bird round may miss only those field-guide paging coverage checks when every other check passes. Seed 7 always runs strictly.
4. **The live steps for Danby, ready to copy,** as one handoff item in H32's form (Definition of done), cumulative (Decision rules).

### Why

South America is next in `cc-birds-list`'s suggested order, after Oceania. Its bird pool is the largest (1,450 candidates); what this mission finds feeds Asia, the last continent on the list. The pipeline is proven end to end (North America live 2026-12-07; Africa after it). This mission starts by itself from a queue when `cc-birds-oceania` has merged and released; nobody watches its start, so it must run without asking Danby anything.

### Scope

In:
- New profiles from the next free id onward, `db/content/citations.json`, `db/content/sources.json` (a new source only if a fact needs it)
- Other profiles: only what `npm run content -- ranges` rewrites, and the `notPresent` entries those rewrites force
- `src/clueGame/signs.ts`, `glossary.ts`, `speciesInfo.ts`, and their tests: only a sign, name or glossary entry these birds need, with every field the sign rules require
- `docs/CONTENT_SOURCES.md`, `docs/SHAPEFILE_BEST_PRACTICES.md`, `docs/research/birds-candidates.md`, `AGENTS.md`, `CONTEXT.md`
- The tracer (`scripts/trace-range.ts`, `scripts/trace/`) and the pipeline (`scripts/content.ts`, `src/clueGame/profiles.ts` checks, `tests/`): only to fix what these birds show is broken, tests first. The accuracy thresholds stay frozen.
- The dev copy `phaser_june_dev`: `range_traced` loads, `ranges`, snapshots and restores, the post-merge build of `main`, both refreshes, `content -- check`
- Traces, sidecars and overlays in `/srv/critter-ai/agent-state/data/birds/traces/` and beside the PNGs
- Reading live through `critter-connect.env.local.read-only`
- The handoff file: the new live-steps item, and marking an earlier bird live-steps item superseded (Decision rules)

Out:
- **Any write to live `phaser_june`.** The live trace loads and the content build are Danby's (handoff item).
- Other continents' birds, the Sage Grouse (refused), and any bird not on the list
- Game rules: size bands, questions, the dealer, suspect picking, balance settings
- The existing animals' traits, clues, facts and photos, except what `ranges` and `notPresent` require (list other problems in the Summary, including the ADW-average lifespans on profiles 6, 10 and 68 if still there)
- The owner decisions still open: swimming flightless birds, migrants, the dealer, and making the views draw the same shape on every refresh
- Committing PNGs, sidecars, GeoJSON, overlays, or rows of the BirdLife or AVONET data (the repo is public)
- Getting past bot walls or logins: eBird species pages, Birds of the World

### Definition of done

- **Baseline and final:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run e2e:fresh` against the dev copy (`CHROME_PATH=$HOME/.local/bin/chrome-nosandbox`), and the balance bot with `--places africa,asia,north-america,south-america,oceania`, plus the deals and sets checks the earlier bird missions used, each result recorded in the plan.
  - The Africa, Asia, North America, Oceania rows must equal the baseline, unless a bird's range reaches one of them (then say which, and compare).
  - South America's rows change; the Summary compares before and after.
  - Every older South America animal is still in at least one suspect set, and every deck tells its animals apart.
- **Every database command** uses the dev-copy guard: load `critter-connect.env.local.dev-copy`, then check that `current_database()` is `phaser_june_dev`. Never `.env.local`. Never print a connection string or password.
- **Each traced bird:** its overlay looked at, its report kept, its countries matched against the Country Occurrence list by the country rule. A refused map is recorded with its refusal, never hand-edited to pass.
- **On the final commit before the PR:**
  - typecheck, lint and `npm test` exit 0;
  - `npm run e2e:fresh` passes against the dev copy;
  - `npm run content -- preview` gives no `PROBLEM` and no `cite warn` for the new birds;
  - `git diff --stat origin/main` touches only files Scope lists.
- **Artifacts** in `/srv/critter-ai/agent-state/missions/cc-birds-south-america/`: for each bird, its sources and what each gave, its trace report and overlay path, and its country check; the `ranges` diff; balance, deals and sets before and after; e2e reports; the post-merge dev build's snapshot, build, check and e2e output.
- **Reviews:** the usual Fable, Astra and Gemini reviews. A reviewer checks a sample of every bird's traits against their cited pages.
- **Handoff:** one item for after the deploy, in H32's form (`/srv/critter-ai/handoff/critter-connect.md`): a fresh dump; `git checkout main && git pull --ff-only && npm ci` and the empty `git diff --stat <merge> HEAD -- db/content src/clueGame scripts/content.ts` (if it isn't empty, a newer bird mission has merged: stop and wait for its item); a loop that loads, from `critter-vps` through `/tmp` only, an **explicit list of GeoJSON files fixed at release**: one per profile on the merge commit that credits `sources.iucn_range_traced` (every bird continent so far, not only this one), always loaded, since the loader replaces an id's rows; `npm run content -- build`; both refreshes in one `-1` transaction with `SET LOCAL statement_timeout = 0`; `content -- check` with the exact line the post-merge dev build gave; and a South America seed (from the dev run) to play, naming the birds it deals. Stop at the first refusal and paste the output. Under "After your reply (agents)": the inputs check comparing live and dev `range_traced` for every shipped id, and the read-only counts on live.
- **The Summary contains:**
  - per bird: traced (yes or refused, and why), countries (with any "trace vs page" difference), traits and their sources, and any bird left out;
  - which older animals' countries changed, and why;
  - the look-alike sets as dealt, and the balance before and after. **Say how many of South America's sets are all birds,** as the earlier bird Summaries did, and whether birds stay mixed with the continent's other animals: the evidence for Danby's call on the dealer;
  - what the next bird missions should know;
  - that the owner needs the live loads and the production content build (the handoff item, and any earlier one it supersedes);
  - the mission's cost (`mission usage`).
- **Release:** critter-connect's release rules (merge, `deploy`, live smoke), then the post-merge dev build (Goal 3). Until Danby's loads and build, live keeps its current animals, and nothing breaks.

### Decision rules

- **Unattended:** nobody answers during this mission. **No handoff item may block the release** except the one accepted stop in Goal 3. A check that fails on a new bird (a false "no" on a sign, a deck that doesn't split, a witness problem) is fixed in that bird's profile by dropping the sign or trait; if that can't fix it, leave the bird out (the last finished first) and re-run. Handoff items are for Danby's information and his own steps only. Where an earlier bird Summary asks Danby for a decision this mission would need, follow that Summary's recommendation if it gives one and record it in Decisions; otherwise leave the thing out and list it in the Summary. A handoff item is for what only Danby can do and doesn't block the mission.
- **Start:** read `cc-birds-oceania`'s plan first, from its branch (`git show origin/agent/cc-birds-oceania:plans/…`, since the Release record isn't on `main`) or its mission folder's `release-state.txt`: its Summary, "For the next bird missions", Decisions and Release, and apply its lessons. Check the dev copy: if its species count isn't `main`'s profile count (a failed release restored it), build `main` into it first, with both refreshes and `content -- check`, so the release snapshot starts from `main`. If `cc-birds-oceania` left something broken on `main`, fix it first only if it's in Scope; otherwise record it and carry on.
- **Sourcing:** `docs/CONTENT_SOURCES.md` stays final. IUCN and BirdLife may be read and cited (BirdLife by Danby's email permission, 2026-12-06; its route and same-assessment rule are in the doc). Leave a trait out rather than guess. `size` from the highest-tier source that states a mass (`cc-birds-north-america` S11: a tier-1 assessment quoting a measured mass counts), never AVONET.
- **Assessments:** each bird's assessment is the one in its PNG's name. Read it as the earlier bird missions did (Save Page Now on `/pdf`). If one can't be read, add a handoff item asking Danby to save its `/pdf` into `iucn-maps/`, carry on with the others, and leave that bird out if the PDF isn't there when the profiles are finished.
- **A bird left out:** only when its map is refused, its overlay is visibly wrong, its assessment can't be read, it has no readable IUCN habitat classification (`docs/CONTENT_SOURCES.md`, Birds), `notPresent` would remove every country, it loses its anchor country, a failed check can't be fixed in its profile (Unattended), or too few traits can be sourced for it to deal a South America round. Finish the others; record why and what would unblock it. No spares; no birds off the list. The expected counts drop in every check; if `ranges` already ran with it, run it again without it.
- **Order:** the six picks (macaw, cock-of-the-rock, mountain-toucan, screamer, coot, Salvin's Curassow) first, the Long-wattled Umbrellabird and the Andean Guan last. Ids in the order the profiles are finished.
- **Tracer problems:** a refusal stands. A bug these maps expose (not a threshold) may be fixed in Scope, tests first; every earlier map (the 6 test maps and every bird map already traced) is re-run and must give the same result.
- **Signs:** add a sign only with every field the sign rules require, and only if one of these birds needs it to split its set. Never stretch an existing sign's meaning. A witness sentence must not name its holder (`witnessNameProblems`): check each bird's signs against its own name.
- **Live steps are cumulative:** live may still lack an earlier continent's birds when this mission releases. The new handoff item brings live up to `main` by itself (Definition of done). If an earlier bird live-steps item is still `waiting on you` with nothing under its reply, set it to `closed`, add "superseded by H<n> (mission cc-birds-south-america)", move it under `## Closed`, and carry its notes into the new item (its play step, globe-vs-game differences, any sign list). If it has a reply, or is `done`, never supersede it: pick it up as usual (`~/AGENTS.md`) and act on what Danby wrote.

### Notes

- **Tracer risk:** the Andean birds (cock-of-the-rock, mountain-toucan, guan, umbrellabird) have long, thin ranges along the slopes; the Giant Coot lives on small high-Andes lakes, scattered patches. Expect thin-strip and speck problems; a refusal stands. If a range reaches Central America (North America in the game), compare the North America rows.
- **Size:** the candidates doc found no tier 1–2 mass for SA2; a profile carries `size` only if a tier 1–2 source states a mass (S11 rule).
- **Flightless swimmers:** adult Giant Coots are described as nearly flightless. That owner decision is still open: leave out any trait that needs it, and say so in the Summary.
- **Relatives:** the dealer fills a round relatives-first, and North America's Great Curassow is a cracid like Salvin's Curassow and the Andean Guan. Record whether they're dealt together.
- **Also in scope: the Ground Woodpecker's 2026 map (H33, Danby 2026-12-08).** Profile 88 (Africa) was traced on its 2017 map; `iucn-maps/distribution-map-T22680945A288369197.png` (2208 × 3360) is the 2026 assessment's. Trace it (steps 2–3), load it on the dev copy (the loader replaces id 22680945's rows), point profile 88's range credit and assessment at 2026, re-check its countries by the country rule, and re-run `ranges`. If the new map refuses, keep the 2017 trace and say so. This one older profile and Africa's rows are then in Scope; compare Africa's balance before and after. The live-steps item loads its new GeoJSON with the rest. Close H33 when done.
- **BirdLife:** the candidates doc found the Northern Screamer and Salvin's Curassow lose their round without BirdLife's habitats. BirdLife is allowed now (H30); use it only by the doc's same-assessment rule.
- **Drafts:** `/srv/critter-ai/agent-state/missions/cc-birds-list/` has `birds-candidates.csv`, `birds-draft.json` and the dealer-check tool (`tools/dealer-check.ts`); the earlier bird missions' folders have their repointed copies and release scripts. Starting points, not checked data.
- **What earlier missions learned:** North America (`plans/2026-12-06-cc-birds-north-america.md`): the tracer placed 7 of 8; inland frames with no coast refuse on aspect; IUCN `/pdf` through Save Page Now gave every assessment; ADW and All About Birds gave most traits (All About Birds covers few birds outside the Americas); Wikipedia's trait lines mostly cite offline books, so it was never cited. Read Africa's and any later bird plan for more.
- **Live:** check it read-only at the start; it holds whatever bird continents Danby has built (85 animals after North America, 2026-12-07).
- **Ids:** clue and fact ids are `species id × 100 + position`.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

## Baseline

From `2c4f933f` (= `origin/main` `3fc1b3c3` + mission start), 2026-12-08 ~12:10–12:35 UTC, Node v24.21.0. `node_modules` installed by the runner; no migrations (schema baseline `db/schema.sql`). Every DB command runs through the guard `$A/dev.sh` (`critter_dev/phaser_june_dev`); live reads through `$A/live-ro.sh` (`critter_reader/phaser_june`); both copied from `cc-birds-oceania`. `A=/srv/critter-ai/agent-state/missions/cc-birds-south-america/`. Oceania's tools copied to `$A/tools/` with every `missions/` and `worktrees/` path repointed (the `.pre-s8` copies dropped); still Oceania-specific, to repoint when used: `final-verify.sh` (`OC=oceania`, first id 93, SKIP), `dealer-check.ts` `DEFAULT_HELD` (`$A/birds/held-not-carried.json`, not yet written), `seeds.ts` `THRESHOLDS` (`$A/paging-thresholds.txt`, not yet written), `region-cols.ts`. Runner `$A/baseline.sh`, statuses `$A/baseline-status.txt`.

| Check | Command | Result | Output |
|---|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 | `baseline-typecheck.txt` |
| Lint | `npm run lint` | exit 0 (eslint + theme check) | `baseline-lint.txt` |
| Unit | `npm test` | exit 0, 340 tests: 339 pass + 1 todo (C9, known tracer limit), 77 s | `baseline-test.txt` |
| Balance bot | `node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america,oceania` | exit 0, 8 m. careful found / ★★★ (expert ★★★, reader ★★★): africa (34, 24 sets) 99% / 83% (88, 60); asia (18, 16) 99% / 82% (89, 61); north-america (20, 12) 99% / 87% (89, 61); **south-america (17, 12) 100% / 92% (92, 64)**; oceania (15, 11) 99% / 83% (91, 54). = Oceania's final rows | `balance-before.txt` (final AF, AS, NA, OC rows must match it unless a bird reaches them) |
| Balance bot, world | `… --places world` | world (100, 72 sets) careful 99% / 83%, expert 88%, reader 55% | `balance-before-world.txt` |
| Deals | `balance-044.ts --deals --places …` | 75 sets (AF 24, AS 16, NA 12, SA 12, OC 11), 75/75 decks tell all 5 apart, fingerprint `13f105b9` (= Oceania final); world 72/72, `070e4bd9` | `deals-before.txt`, `deals-before-world.txt` |
| Sets | `$A/tools/sets.sh sets africa asia north-america south-america oceania` (and `world`) | exit 0. all-bird sets: AF 4/24, AS 0/16, NA 3/12, **SA 0/12** (birds per set 0:9 1:1 2:2; share sets with Amphibia 2, Mammalia 3), OC 6/11; world 21/72 | `sets-before.txt`, `sets-before-world.txt` |
| Size bands | `$A/tools/sets.sh bands south-america 101` | SA 17 animals: tiny 2, small 1, medium 6, large 7, none 1 (Suriname Toad); split 0.648 | `sizeband-before.txt` |
| E2E | `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $A/dev.sh npm run e2e:fresh` | exit 0, **1358/1358** checks, seed 7, 11 m 46 s (Hairy Frog, Cuckoo Roller escaped, Giant Pangolin, Okapi); Anywhere load median 2276 ms (cpu ×1), 4552 ms (×4) | `baseline-e2e-full.txt`, artifact `$A/e2e-baseline/` (report.json + screenshots) |

**South America today:** 17 animals, two of them birds from North America whose ranges reach it: 81 Great Curassow (a cracid, medium; relative of Salvin's Curassow and the Andean Guan, brief Notes "Relatives") and 85 Keel-billed Toucan (small; the only small animal, so the new small birds change the size split). 12 sets, none all birds.

State (read-only queries):
- Dev `phaser_june_dev` = `main`: 100 species (= 100 profiles), 207 `iucn`, 22 `range_traced` (NA, Africa, Oceania birds), 229 `range_polygons`, `clue_match_ranges` 100, `clue_match_places` 5. No pre-release build needed.
- Live `phaser_june`: 92 species, 14 `range_traced`, 221 `range_polygons`, `clue_match_ranges` 92: H40 (Oceania live steps) is `waiting on you` with no reply, so this mission's live-steps item supersedes it at release (Decision rules).
- `iucn-maps/` holds all 8 South America PNGs, each named with the assessment in the brief/`birds-candidates.md`: macaw `T22685516A202613596`, cock-of-the-rock `T22700974A130267257`, mountain-toucan `T22682055A221678095`, umbrellabird `T22700936A222825005`, screamer `T22679726A222706866`, Giant Coot `T22692943A281017403`, Salvin's Curassow `T22678472A264100361`, Andean Guan `T22678364A264073050`; plus the Ground Woodpecker's 2026 `T22680945A288369197` (H33). No assessment PDFs yet.
- Handoff: H33 `done` (Danby saved the woodpecker's 2026 map): its use is this mission's retrace step; the item is closed there (brief Notes). H40 `waiting on you`.
- Oceania's lessons read (`origin/agent/cc-birds-oceania` plan: Summary, Decisions, Release): H29 counts any overlap (a speck under the line still needs `notPresent` `uncertain`); a newer assessment than the PNG's is cited by `url` only for what it alone gives; C320 paging threshold 7; pre-existing display faults (initials at 320 px, the "Australia & NZ" header at 390 px) are carried on, not stops; tools that read the checkout take `CC_WT` (release runs from a `/tmp` checkout of `main`); recommendation pending with Danby: treat birds as holding class-wide signs in the witness check.
- Disk 3.3 GB free (93%): E2E artifacts kept to two per the rules.

## Architecture

Read on `b007c8a2`, 2026-12-08 ~12:40–14:00 UTC; revised on `811692ba` ~14:30 UTC after the three reviews (see Revision notes). Reuses `cc-birds-oceania` (OC: its plan on `main`; its Release record from `origin/agent/cc-birds-oceania`) as far as it holds: Architecture F1–F11 and units W0a–W16, Revision notes, Steps conventions, the Final Verification block, Release procedure 0–4 (with `CC_WT`, OC S25). Only what differs for South America is argued here. Checked by:
- `npm run trace -- legend` on the 9 PNGs, `file` sizes, 600 px page thumbnails (`/tmp/sa-arch-view/`);
- an offline name probe (`/tmp/sa-arch-probe/probe.ts`: OC's `tools/probe/probe.ts` with the 8 SA birds), `witnessNameProblems` over the 203 signs with a witness;
- the 320 px initials in every kept e2e report under `/srv/critter-ai/agent-state/missions/`;
- `cc-birds-list`'s CSV, Crossref and BirdLife-Wayback notes for the 8; NA's bird file for 81;
- the handoff file (H33 `done`, H40 `waiting on you`, highest number H40), `$A/tools/`, and `git diff d8d13f82 HEAD` (no change to `src/clueGame`, `scripts/trace*`, `scripts/content.ts`, `scripts/e2e.mjs`, `scripts/countryShapes.ts` since OC's revision);
- revision: `git ls-remote origin main` = `3fc1b3c3` = this branch's base; `animalBoard.ts:94-116,214-233`, `questionMatch.ts:18-24`, `questionMatchContent.ts:123-138`, profiles 81 and 85; `$A/tools/{dealer-check.ts,final-verify.sh,seeds.ts,content-hash.expr.sql,dev-snapshot.sql,dev-restore.sql,snapshot.sh,overlap-game.sql}`; H40's text; `db/schema.sql:102-114,217-274`.

No database query; nothing in the repo or on dev written.

### Findings (ranked by impact)

**F1 · High · The woodpecker retrace puts a 2026 trace on dev beside 2017 content; the release's snapshot and rollback must keep profile 88 on one assessment.**
- The restore hash covers both views: `$A/tools/content-hash.expr.sql:6-7` (`clue_match_ranges` as `species_id:area_km2`, `clue_match_places`). `dev-restore.sql` reloads the four build tables, refreshes the views, and raises if the hash differs from the snapshot's. The snapshot holds those four tables only (`dev-snapshot.sql`), not `range_traced`.
- `clue_match_ranges` joins `species` to `range_polygons`, which includes `range_traced` (`db/schema.sql:157-165`). Profile 88 has a species row, so a refresh after its 2026 rows load changes its `area_km2` (the 2026 range is smaller, H33). The 8 staged SA traces don't matter: no species rows (that is why OC's restore passed).
- So every refresh reads whatever trace dev holds then. A snapshot of the 2017 views taken while dev holds the 2026 rows fails its restore (2.3: `content hash differs`); one taken after a refresh on the 2026 rows passes, but a rollback then returns 88's 2017 content (credit, countries, clues) on the 2026 map (Astra M1).
- The credit must move in the same commit: `ranges` (`scripts/content.ts:161`) and `build` (`:183`) refuse a profile whose `redList.url` isn't its `range_traced.redlist_url`, or whose range citation isn't the rows' (`src/clueGame/profiles.ts:451-452`). `preview` reads no database.
- Live keeps citing 88's 2017 pages until Danby's build after the deploy (Fable M1): the app bundles `citations.json` (`src/lib/contentCitations.ts:4`); without `…/118945926#geographic-range`, `rangeCredit` is null (`src/clueGame/pool.ts:140-143`) and the journal loses the map credit, which neither e2e nor `validatePool` checks. `docs/CONTENT_SOURCES.md:253` (Release order 3) forbids deleting it.
- `traces/` will hold two woodpecker GeoJSONs (`…A118945926`, and `…A288369197` after T0). A glob in the live loop loads both; the loader replaces an id's rows, so the last one wins.

Fix:
- **T0** first records the pre-T0 state: `t0-hash-before.txt` (the 6 hash lines) and `pre-t0-traced.txt` (the inputs check's `range_traced` lines, `docs/SHAPEFILE_BEST_PRACTICES.md:166`, for the 22 ids: the rows H40's 22 files load, so also H40's frozen inputs, F11). Then CI guard, trace, load the 2026 file, **no refresh**: the hash after equals `t0-hash-before.txt` on all 6 lines, so dev's game doesn't change until the release; only `ranges` (W11), the overlaps and the inputs check see the 2026 rows.
- Same commit: profile 88's `redList` (url, category, year, trend, `notPresent`) and `sources.iucn_range_traced` move to `A288369197`; `citations.json` gains `…/288369197#geographic-range` (`accessed` 2026-12-08, H33's reply; `cite` = the sidecar's, verbatim). **Both 2017 entries stay** (`…/118945926`, cited by the road-cuttings clue, `88-ground-woodpecker.json:68`, and `…/118945926#geographic-range`): removable only after Danby's build of this mission's item (Summary, live-steps item, W14). Habitats and elevation take the 2026 table where it differs; a clue the 2026 text contradicts (the Great Karoo gap, H33) is reworded or dropped (its 2017 page entry stays either way). `sources.iucn` is already the 2026 page.
- **Release** (Target design): 2.2 first puts dev back in its pre-T0 state (load the 2017 file, refresh, compare with both records), then snapshots; the snapshot and restore also cover `range_traced` (a 7th hash line); 2.5 loads the generated file list on dev (the woodpecker's 2026 file among them) before the build. A rollback then restores the 2017 trace, the 2017 content and views refreshed from them, in one transaction, under one hash.
- The live file list is generated, never globbed: for each profile on `D` crediting `iucn_range_traced`, `distribution-map-T<iucnId>A<redList.url's last segment>`, each checked to exist in `traces/` (fail fast). A refused retrace then keeps the 2017 file with no edit.
- If the mission ends without merging: load the 2017 file on dev, refresh, compare with both records (a Failure mode for Steps).

**F2 · High · South America asks no Range question, 81's few records cap every set it joins, and birds will fill all-bird sets.**
- `pickSuspectSet` fills by family-tree closeness first (`src/clueGame/animalBoard.ts:216-218`; class, order, family, `questionMatch.ts:26`), so a bird seed takes every bird it can tell apart before any non-bird. With 10 birds in South America (8 + 81, 85), bird-seeded sets are all birds (Baseline 0 of 12; OC 6 of 11). Relatives: Salvin's Curassow, the guan and 81 (Cracidae); the toucan and 85 (Ramphastidae); the cock-of-the-rock and the umbrellabird (Cotingidae).
- **No Range question in an SA round** (Gemini M3): `questionGroups` drops every `region:*` tag whose continent isn't the place (`animalBoard.ts:99`); `region:central-america` is North America's (`regions.ts:30`) and South America is one region (`:32`). Nothing parts 81 or 85 from their SA cousins by range in SA (0 of 12 SA decks ask one today, `sets-before.txt`); only Anywhere asks `region:central-america` vs `region:south-america`. Oceania's decks leaned on `melanesia` vs `australia-nz`; SA has no such split.
- A question is asked only when every suspect has a record for it (`animalBoard.ts:103`), and a deck needs 4 splits (`ANIMAL_RULES.clues`); the greedy pick checks only that the set tells apart, then returns null when no 4-question deck exists (`:220-224`). 81 records size (medium), covering, diet (mixed), birth, young (one), habitats and system only: a set holding 81 can't ask activity, social, trees or lifespan, and in an all-bird set covering and birth are alike, leaving size, diet, young, habitat and system. 85 lacks lifespan. Habitat questions are top-level only (`profiles.ts:270`): the four Andean forest birds share `habitat:forest`; SA1 is all small. Filling 81's and 85's records is Out of Scope (Summary).
- Sets and decks split on trait questions only (`PREFIX_CATEGORY`, `questionMatch.ts:18-24`; `questionMatchContent.ts:123`); a sign adds witness notes, never a question. So a bird with no set or deck is fixed by a sourced trait, else left out (last finished first); a sign can't rescue it.
- **Sourcing priority in P units:** first the records every SA suspect is asked on: size (S11: a tier 1–2 mass), diet, young, top-level habitats (shrubland, grassland, wetlands part the guan, the coot and the screamer from forest), system; then activity, social, trees, lifespan. For Salvin's and the guan, the values where they differ from 81's (medium, mixed, one, forest); for the toucan, from 85's (small, mixed, day, groups, trees yes, few). The simulated-range dealer previews (F4) show which sets fail before W11. The dealer check's printed sets answer the brief's cracid question.

**F3 · High · The name check bars the mountain-toucan from `high_mountains`, the Andes' best splitter** (probe):
- Grey-breasted Mountain-toucan: `above_tree_line`, `cold_streams`, `high_mountains`, `mountain_meadows` ("mountain" in their witness sentences). Andean Cock-of-the-rock: `climber`, `climbs_boulders`, `crevice_hider`, `eats_lichen`, `rests_by_waterfalls`, `sucker_mouth_tadpoles` ("rock"; it holds none as far as known; confirm at its profile). The other six: none.
- The toucan holds `high_mountains` (its elevation): held, not carried, with the quote. Then any new bird carrying it (guan, coot, cock-of-the-rock if "upper slopes" is sourced) that shares a set with the toucan, in SA or Anywhere, shows a false "no" on its own note, and the gate drops it (`docs/CONTENT_SOURCES.md`, Birds). The Andean Bear (71) carries it: an older-mystery entry ships under H34 = a. So does 88 (it carries `high_mountains`), which the toucan's Anywhere set takes as a Piciformes relative: 88's own note shows the toucan not fitting, a listed entry that ships (Fable MISSED).
- Expect `high_mountains` to survive only on birds never dealt with the toucan. Africa's "ground" lesson again; rewording a sign is out (Signs rule). It tightens F2.

**F4 · Medium-High · The dealer check can't preview South America before W11, and can't see what NA's birds (81, 85 among them) hold.**
- Before W11 a new profile has no `range`, so `animalsFromProfiles` gives it no countries, region or continent and warns `no countries` (`questionMatchContent.ts:130-138`); `dealer-check.ts:168` then fails it as `south-america not among its continents` and builds no SA set, deck or note (Gemini M1). OC met this as a "pre-`ranges` artifact" and simulated ranges by hand (OC S17).
- The tool prints `FALSE-NO` only for a sign in the held file or `--universal` (`dealer-check.ts:230-248`); any other note showing a suspect not fitting is never printed (`:181-185` lists only the mystery's notes). The held file takes any Aves `iucnId` (OC S8), but NA predates it: 79–85 have no entries. NA left 81's `feeds_on_ground` out as unsourced (`cc-birds-north-america/birds/22678521-great-curassow.md:151`), so that one isn't a false "no"; others may be.
- Anywhere relatives that do have entries: 97 with the coot (Rallidae: `swimmer`, `feeds_on_ground`), 96 with the cracids (Galliformes: `feeds_on_ground`, `egg_guarding`, `camouflage`), 88 with the toucan (Piciformes: `burrower`, `feeds_on_ground`; F3), 94 and 99 with the macaw. NA's 80 and 82 (Galliformes) can join the cracids' Anywhere sets. Predicted gate drop: the cracids' `feeds_on_ground` (the Malleefowl's listed entry; OC's native-hen and lyrebird precedent).

Fix (W0c; mission tool only):
- `--sim-range`: a new bird with no `range` gets, in memory only, its anchor (`birds-candidates.md`, or `--anchor`) as `range.countries`. Every SA country is one region, so this gives the region trait and continent `ranges` will (no fill reaches Panama, F7). Printed `SIMULATED`, the anchor check reads `simulated`, the verdict reads `PREVIEW`, never `PASS`.
- `--audit <ids>`: in every distinct set holding a new bird (each counted place and Anywhere), each note that shows an audited suspect not fitting and isn't already a `FALSE-NO` or `UNIVERSAL-NO` prints as `AUDIT`, then one line per (suspect, sign) pair with its notes, places and how many are a new bird's own. Outside the gate counts.
- Audited: NA's 79–85. P units run `--sim-range --audit 79,80,81,82,83,84,85` (preview); W12 runs `--audit` without `--sim-range` (the verdict; a bird with no `range` fails); W13 reads every pair against that bird's NA bird file. A sourced hold (quote) joins the held file: the next run lists it as `FALSE-NO`, and on a new mystery's own note that profile drops the sign (gate step 1; brief, Unattended).
- `$A/birds/held-not-carried.json` starts as OC's whole file (AF + OC entries).

**F5 · Medium-High · Two new names likely overflow the 320 px grid; one older SA name is unmeasured.**
- Initials are each word's first letter, split on spaces and hyphens (`src/components/animalBoard/EvidenceGrid.tsx:60`): **ACOTR** (5) for Andean Cock-of-the-rock, **GBMT** (4, with M) for the toucan. Kept reports: every 1–3-letter name fits; DWGM, NHNW, WLBE fail; ELBE, SYBH, PTTS fit; RBOP was never met.
- Older SA: only **DPDF** (Dyeing Poison Dart Frog, 9) has 4 letters; never measured.
- Giant Coot and Great Curassow are both "GC": `e2e.mjs:839` doesn't check it; a display ambiguity for the Summary.

Fix: E0 measures DPDF before the birds. `SKIP` = E0's failing ids, plus the cock-of-the-rock's and toucan's ids once their profiles exist (P units), re-checked in W12 against the final ids (a leave-out renumbers; Gemini SC1) (OC answer c: unmeasurable before the birds; a display fault, never a leave-out). Since `SKIP` keeps ACOTR and GBMT out of every round 1, they are reported "not measured", never "met" (Fable SC2, Astra SC1). The release skip stays OC's narrowed one (5 initials shown, rows within 1 px, board ≥ 280 px, every `fits: false` name on the list). Tier b (round 1 without a new bird) is untouched.

**F6 · Medium · South America is already a pool, so its release round can be rehearsed now.**
- 17 animals ≥ 12 (`src/clueGame/places.ts:36`): `E2E_PLACE=continent:south-america` plays a real SA round on today's dev. No mission has run one; OC met its pre-existing header bug only at release and needed a probe and a session.
- Known: an SA round asks no Range question (F2), so no Range column header can clip there; Anywhere asks `region:central-america`, which fit at every header size in NA's release runs (seed 18, exit 0).
- Seed 7 plays the continent with the most animals (`e2e.mjs:470`): Africa (34) over SA (17 → 25). Pre-merge runs read `main`'s content on dev (T0 refreshes nothing), so they replay the Baseline (1358, `7 90 55 29`). After the merge 88's region stays `southern-africa`, but T0's habitat or elevation edits can move Africa's deal: T0 records Africa before and after, a change traced to T0 is recorded, not a failure, and W12's prediction, not `7 90 55 29`, is what Release 2.8 must equal (Fable SC4).

Fix: E0, one full SA run on pre-birds dev, seeded so round 1 deals DPDF: `seeds.ts south-america 101 2000 --want-round1 9` lists candidates (round 1 only), and the pick passed back positionally (`seeds.ts south-america 101 2000 <s>`) prints all 4 rounds and C144 (Gemini SC5). It measures DPDF; gives the release a "before" for every SA check (failing here = pre-existing, the brief's definition); and checks that `seeds.ts south-america` replays the game (OC's SW1).

**F7 · Medium · Tracer risk by map.** All 2208 wide, known layouts (3408 for the cock-of-the-rock, 3360 for the rest). Legend classes all known: `Extant (resident)`, plus hatched `Possibly Extinct` (macaw) and `Possibly Extant (resident)` #8A4566 (toucan, umbrellabird); neither kept, neither the kept hue, so not C9's case. km/px from the thumbnails' scale bars, approximate:

| Map | km/px | Risk | Why |
|---|---|---|---|
| Hyacinth Macaw | ≈1.4 | medium-low | NE and E coasts in frame; the large hatched area hides features (the Malleefowl placed so) |
| Andean Cock-of-the-rock | ≈1.5 | low | Andean strips 40–100 km wide; both coasts in frame |
| Grey-breasted Mountain-toucan | ≈1.2 | low-medium | kept fill in fragments among Possibly Extant; bits under ~12 px may drop (big ECU and N Peru blocks keep the anchors); read the overlay |
| Long-wattled Umbrellabird | ≈0.5 | low | Pacific coast; its south patch reaches the Peru border (a PER speck → `notPresent`; the CSV lists COL, ECU) |
| Northern Screamer | ≈0.4 | low | Caribbean coast, Lake Maracaibo |
| Giant Coot | ≈1.0 | low | not specks: one continuous altiplano band (PER, BOL, CHL, ARG) and one small NW Argentina patch; Pacific coast |
| Salvin's Curassow | ≈0.5 | medium | inland Amazon frame, no coast, borders only (the Shoebill placed so; the Kori's pale borders refused). A pick: a refusal leaves SA2 three birds |
| Andean Guan | ≈1.7 | low | wide frame, both coasts and Central America |
| Ground Woodpecker 2026 | ≈0.9 | low | coasts round South Africa; the 2017 map placed |

- No fill reaches Panama (the screamer stops at the Gulf of Urabá; the guan's frame shows Panama, its fill starts in Colombia): NA rows should equal the Baseline; each bird's game-shape overlap confirms.
- **CHL:** no older profile holds it, so the coot is its only holder and the two-animal rule drops it ("traced, single holder", as OC's SLB). If an older animal is also over Chile's line, both gain CHL: read that animal's Country Occurrence at W11.
- The woodpecker's 2026 fill covers Lesotho and much of eSwatini: SWZ likely passes the line now ("same three countries", H33). NAM or MOZ specks → `notPresent` `uncertain` (H29 counts any overlap). Its region stays `southern-africa`, so Africa's decks shouldn't move.

**F8 · Medium · Sources.**
- ADW: full for the macaw and the toucan; stubs for six. All About Birds: none.
- Assessments (Crossref): macaw 2025, cock-of-the-rock **2018**, toucan 2023, umbrellabird 2022, screamer 2023, coot 2025, Salvin's 2024, guan 2024. W0 checks DataCite too (2026 assessments are only there: OC's parrot, the woodpecker). A newer one → AF's rule (trace and `redList` on the PNG's, newer text cited by `url`, a non-blocking map item in H33's form).
- BirdLife captures postdate their assessments (can pass the same-assessment test) for the cock-of-the-rock, toucan, umbrellabird, screamer and Salvin's; predate them (fail) for the macaw, coot and guan. The brief's worry (screamer and Salvin's need BirdLife habitats) is moot: each assessment has its own habitat table (route 4 read all 24 earlier), and both captures may pass anyway.
- `size`: `literature` is tier 2 (`db/content/sources.json`), so an open paper can size SA2 (S11). The coot may sit within ±10% of 2 kg: then a second tier 1–2 source must agree, or no `size`.

**F9 · Medium · The coot: the open flightless-swimmer decision, and its nest in the water.**
- Neither `flightless` ("can't fly", `signs.ts:115`; adults are "nearly") nor `swimmer` is carried (brief). `swimmer` goes on its held list with the quote; SA's swimmers (10, 51–54, 70, 71, 73) can deal it, and those listed entries ship (H34 = a).
- `--universal` counts it as holding `wings` (nothing it carries denies it); only 45 (Africa) carries `wings`, so only Anywhere counts move.
- `travelOf` (`animalBoard.ts:325`) makes it fly when released. All three go in the Summary under the open decision.
- **`eggs_on_land`** (Gemini M2): the coot nests on a platform in the water, floating or built up from the lake bed; the sign means "out of the water, on land or underground, away from water" (`signs.ts:90`), so the coot doesn't hold it, the exception `docs/CONTENT_SOURCES.md:138` names. The game is already right: a suspect fits a note only by its own tags and what they imply (`animalFitsNote`, `animalBoard.ts:229-233`; no class rule), so the coot is shown not fitting, which is true. Only the tool over-counts: `--universal` gives every Aves profile the sign less what its carried signs deny (`dealer-check.ts:195-205`), and the only denier, `fully_aquatic` ("its whole life in water", `signs.ts:117`), isn't the coot's. Each `eggs_on_land` mystery dealt with it (SA's frogs, tortoises) would count a bogus `UNIVERSAL-NO` in the gate shares the PR, Summary and item report.

Fix (W0c tool, P-unit data; no game change: Out of Scope, and nothing is wrong there):
- `--except <file>` (default `$A/birds/universal-except.json`, starts `{}`): the held file's shape and checks (`readHeld`); each entry removes one class-wide sign from one Aves profile's universal holds, with source, url and quote (≤ 25 words), printed in the "universal denied" line; a sign not in `--universal` exits non-zero.
- P5 adds the coot's `eggs_on_land` entry from its nesting quote. P4 checks the Northern Screamer the same way: an entry only with a quote that its nest floats or stands in water; nothing stated, no entry (recorded in its bird file). Any `UNIVERSAL-NO eggs_on_land` on an older wetland bird (the crane, the Shoebill, the native-hen) is read against its bird file the same way (bounded by dealt notes, as F4). W14 widens the doc's "a floating nest" to "a nest that floats or stands in water, listed per bird with its quote".

**F10 · Low-Medium · Tools left to repoint and extend** (the Baseline fixed every path):
- `final-verify.sh` (Fable SC1): `:10` `SKIP` (F5); `:34` `/tmp/ccboc-site-serve.log` → `/tmp/ccbsa-`; `:48` → `dealer-check.ts south-america 101 --universal $U --audit 79,80,81,82,83,84,85` (`--except` by default); `:50` `seeds.ts africa 93` → `africa 101` (seed 7 still plays Africa, 34 vs 17 + n); `:51` → `seeds-sa`, `seeds.ts south-america 101 2000 --skip-round1 $SKIP` (no place guard: SA is always a pool); `:52` → `bands south-america 101`. Unchanged: `:11` `OC=oceania` (it feeds only `:45`'s five-place `sets` list: `south-america` there would list SA twice, drop Oceania and fail `sets check`) and `:49` `replay africa 7`.
- `ts.sh:9` and the release's detached checkout: `/tmp/ccboc-` → `/tmp/ccbsa-`.
- Missing: `$A/paging-thresholds.txt` (`seeds.ts:25`): copy OC's (C144 5, C320 7, C390 10), confirm with `paging-thresholds.py` over OC's kept reports, the Baseline and E0. `$A/birds/held-not-carried.json` (`dealer-check.ts:33`): F4. `$A/birds/universal-except.json`: F9.
- Extended: `dealer-check.ts` `--sim-range`, `--audit` (F4), `--except` (F9). `overlap-game.sql` also prints each id's expected globe keys by the view's own rule (`db/schema.sql:259-274`: continent areas from the same `country_parts`, the same `LEAST(5%, 5,000 km²)` line), self-checked in W0c against `clue_match_places` for the 22 traced birds (Astra M4). `content-hash.expr.sql`, `dev-snapshot.sql`, `dev-restore.sql` and `snapshot.sh` cover `range_traced` (its non-generated columns: `redlist_url` is generated, `db/schema.sql:109`) (F1).
- Generic, no change: `seeds.ts` (`world`, `--skip-round1`, `--want-round1`), `sets.ts`, `region-cols.ts`, `overlap.sql`, `restore.sh` (count at `<merge>^1` = 100).
- `U` stays `toothless,eggs_on_land,stands_on_hind_legs,walks_upright,wings`: `signs.ts` unchanged since OC's sweep.

**F11 · Low-Medium · H40 and the handoff.**
- H33 is `done`: T0 closes it (refused or not).
- H40 is `waiting on you`; under **Your reply** is only the template's prompt line, which isn't a reply. Its heading line is doubled; keep one when moving it.
- **H40 answered mid-mission** (Fable M2, Astra M3): its "After your reply" wants live and dev byte-equal on its 22 ids, with no dev extras (`cc-birds-oceania/h40.md:67-70`). From T0 to Release 2.2 dev's 22680945 holds the 2026 trace, and T1–T4 stage up to 8 dev-only ids. The pickup compares live's `range_traced` lines for the 22 ids with `$A/pre-t0-traced.txt` (H40's frozen inputs, recorded before T0), not with dev; dev's 22680945 and the staged SA ids are listed as expected; nothing is loaded on dev to match (dev returns to 2017 only at Release 2.2, by design). The **Picked up** line says so. Live then reads `species` 100, `clue_match_ranges` 100, `range_traced` 22.
- H40 stays open until it is picked up or Release 4 files the new item: the supersede is made in step 4, in the same edit, after re-reading H40 (Astra M3).
- The new item (H41 unless more are filed first): 22 + n files; live afterwards `species` S, `range_traced` 22 + n ids, `clue_match_ranges` S, whether or not H40 ran first (the loop loads everything). Load lines by H40's state at step 4 (Fable SC3): superseded → NA's and Africa's 14 `replaced 1` (the woodpecker's now 2026), Oceania's 8 and the SA birds `replaced 0`; picked up → all 22 older `replaced 1`, the SA birds `replaced 0`. km² for every new or changed file (the woodpecker's from T0).

**Checked and fine:**
- `main` is healthy (Baseline all pass); Oceania left nothing broken. Its pre-existing, out-of-Scope items go to the Summary again: the "Australia & NZ" header (`questionMatch.ts:141`), the NHNW/WLBE/DWGM initials, the goshawk's LSO `notPresent`, ADW lifespans on 6, 10, 68.
- Names: every order and family here (Psittacidae, Cotingidae, Ramphastidae, Anhimidae, Rallidae, Cracidae and their orders) is in `speciesInfo.ts` and `glossary.ts`.
- Anchors BRA, PER, ECU, COL, BOL each have ≥ 2 older SA holders; so does every code these maps reach except CHL. Expected `ranges` diff: the new profiles and 88.
- Freshness: `origin/main` = `3fc1b3c3` (`git ls-remote`, at revision) = this branch's base; W0a fetches again (Astra SC2).

### Target design

**Boundaries and data flow:** as OC. Content (profiles 101+, profile 88, `citations.json`), dev data (trace loads, one `ranges`, the post-merge loads and build), docs, mission tools in `$A/tools/` (never committed). No repo code change is planned: a name, tracer or pipeline fix comes only by the brief's rules, tests first, as an inserted unit; no sign is expected (F2). Flow: PNG → trace → dev load → game-shape overlap + Country Occurrence + expected globe keys → profile (dealer preview on a simulated range) → `ranges` → dealer check, audit, gate, bot, sets, globe expectation → PR → deployed `D` → dev: 2017 back, snapshot, generated loads, build → handoff. Woodpecker: PNG → trace → load, no refresh (T0, pre-T0 state recorded) → profile 88's credit (T0) → `ranges` (W11) → Release 2.2 / 2.5.

**Carried from OC unchanged:** the country rule (H29: any overlap; unlisted → `notPresent` `uncertain`); the anchor rule; the source order (assessment with the DataCite check, ADW, open papers, tier 3, BirdLife by the same-assessment test, Wikipedia only through an online cited source); `size` never AVONET; Expected red; `U` and `egg_guarding` never carried; held-not-carried lists; failed checks and H34 = a (gate step 1 drops a new mystery's own sign; every other entry ships, listed with shares per place); leave-out mechanics (renumber from 101, delete the bird's dev rows in one guarded transaction, re-run `ranges` if it ran); the tracer-bug unit (re-run the 6 test maps, the 24 earlier bird maps with their refusals, the woodpecker's 2026 and every SA map so far: same report and GeoJSON, or revert and leave out).

**Units**, in order (23, plus Steps, the code review and its fixes, and 1–2 release sessions: ~29 sessions). Every dev write (T0, T1–T4, W11) runs off-peak (not 03:00–04:00 UTC, the backup hour) after the CI guard (Fable SC5):

| Unit | What | Size |
|---|---|---|
| W0a | `git fetch origin --prune` first (a `main` past `3fc1b3c3` re-reads the findings its diff touches). SA1 assessments (macaw, cock-of-the-rock, toucan, umbrellabird): route 4; Crossref + DataCite (F8); OC's full record (citation, category, criteria, year, trend, elevation, habitats, Country Occurrence with the anchor's row first, order and family); each BirdLife capture's same-assessment result. `accessed` for the SA range citations fixed under Decisions (2026-12-07, brief). | 1 |
| W0b | SA2 (screamer, coot, Salvin's, guan) the same, plus each nest's description where the assessment gives one (F9); the woodpecker's 2026 record from its archived `/pdf` (already in `citations.json`) against profile 88. | 1 |
| W0c | Tools (F10): repoints; `dealer-check.ts` `--sim-range`, `--audit`, `--except`, each tried once on today's profiles; `overlap-game.sql`'s globe keys, self-checked read-only against `clue_match_places` for the 22 traced birds; the held file (F4) and `universal-except.json` (`{}`); `final-verify.sh` (`SKIP` filled after E0 and P units); `U` confirmed; live read-only (expect 92/14/92, or 100/22/100 if H40 ran). | 1 |
| E0 | SA rehearsal (F5, F6): `seeds.ts south-america 101 2000 --want-round1 9`, first seed meeting C144, passed back positionally for all 4 rounds; one full `E2E_PLACE=continent:south-america E2E_SEED=<s>` run on dev now; `report.json` and log only. `$A/e0.md`: DPDF fits or not; every failing check with its detail (the SA "before"); SW1 over all 4 rounds. `SKIP`'s E0 part under Decisions; thresholds re-confirmed. | 1 |
| T0 | Woodpecker 2026 (F1): `t0-hash-before.txt` and `pre-t0-traced.txt` first; sidecar, trace, overlay, load (no refresh: hash after = before), both overlaps, country check against W0b's list, profile 88 to 2026, citations (both 2017 entries kept), `preview` clean, H33 closed. Africa before and after, offline: bot `--places africa`, deals, `sets` africa, seed-7 replay, and `dealer-check africa 86 --universal $U` when 88's traits change (Gemini SC2; only Africa's false-no lists are read); a change traced to T0 is recorded, not a failure. Refused: keep 2017, no profile change, H33 closed saying so. | 1 |
| T1–T4 | Two maps each, in the brief's order: macaw + cock-of-the-rock; toucan + screamer; coot + Salvin's; umbrellabird + guan. Each as OC (legend, sidecar, trace, overlay read, load, both overlaps, country check, anchor), with F7's notes, PAN reach and the expected globe keys recorded. | 4 |
| P1–P8 | Profiles, ids 101–108 in the order finished (expected macaw, cock-of-the-rock, toucan, screamer, coot, Salvin's, umbrellabird, guan). OC's profile unit, plus: F2's sourcing priority; the toucan's bars and its `high_mountains` held entry (F3); the coot's `swimmer` held, `flightless` withheld, its `eggs_on_land` exception (F9), the screamer's nest checked; each preview `dealer-check south-america 101 --universal $U --sim-range --audit 79,80,81,82,83,84,85` (F4), its FAILs and AUDIT pairs read now (a `PREVIEW`, never the verdict); the cock-of-the-rock's and toucan's ids into `SKIP` (F5); `size` by F8. A preview FAIL is fixed by a sourced trait when one exists (F2). | 8 |
| W11 | `ranges` once, off-peak (dev holds 88's 2026 rows since T0). Expected diff: the new profiles and 88 (SWZ likely). Anything else (a CHL partner, F7) is read against its assessment. `notPresent` per the rule (88's against its 2026 list); anchors; `npm test` fully green; `preview` clean. | 1 |
| W12 | OC's W12 with South America in Oceania's place: dealer check with `--audit`, no `--sim-range` (n PASS; gate `mystery id ≥ 101: 0`; entries and shares on SA and Anywhere; AUDIT pairs); `overlap-game` globe keys for every shipped bird and 88 → `$A/globe-expect.txt`, each bird's game continents beside them (Release 2.7); bot (5 places + world), deals, sets and both checks, seed-7 replay and prediction (2.8's expected value), SA tiers (`--skip-round1 $SKIP` with the final ids), size bands. Must show: AS, NA, OC bot rows equal the Baseline and Africa's equal T0's after (a change is investigated); SA (17 + n)/(17 + n) seeds with a set, the 17 older among them; SA's all-bird count, birds per set, classes shared; whether the cracids are dealt together. | 1 |
| W13 | Content review (`architecture-reviewer`): ≥ 2 traits per bird against the extracts, ≥ 1 on its archive copy, every `birdlife` item, every dealt note against the new birds, every AUDIT pair (79–85) and every `universal-except` entry against its quote, profile 88's 2026 edits. A change re-runs W12. | 1 |
| W14 | Docs (below). | 1 |
| W15 | Release prep: snapshot, restore and hash cover `range_traced` (F1; proven by 2.3's dry run, as OC's restore was); `$A/h-draft.md` in H40's form (generated file list, load lines for both H40 states, counts, H40's notes, the 2017 citations' removal note, placeholders), `$A/pr-body.md`, release tools read through, `test ! -e $A/snapshot`. | 1 |
| W16 | Pre-PR: the Final Verification block. E2E seed 7 on dev equals the Baseline (dev content and views are still `main`'s). | 1 |

**Docs (W14):**
- `CONTENT_SOURCES.md` Birds: the new bars ("rock", "mountain", and `high_mountains`'s false "no"s); newly checked reusable signs; the class-wide `eggs_on_land` exception widened (F9); SA's route results; SA's gate counts in the false-no paragraph.
- `SHAPEFILE_BEST_PRACTICES.md` Bird-specific notes: SA's km/px outcomes; **retracing a shipped bird on a newer map** (load without a refresh, move `redList` and the range credit in the same commit, keep the old page's `citations.json` entries until the owner's build; the release puts the old trace back before its snapshot, which covers `range_traced`; the live list names files by `redList.url`).
- `birds-candidates.md`: SA's outcome in OC's form; the woodpecker's 2026 line under Africa.
- `AGENTS.md` Birds line: "South America (ids 101–<100+n>)". `CONTEXT.md`: only for a new term.

**Release** (OC's procedure 0–4; `n` = shipped SA birds, `S` = 100 + n). Changes:
- **0:** re-read the handoff file and read live (read-only): `L` = its species count (92, or 100 if H40 ran). H40 `done` → picked up now (F11). Otherwise it is decided in 4.
- **1:** smoke: the live pool still has `L` species (Gemini SC4); the site says `<S>` real animals and `<22 + n>` birds.
- **2.2:** only if `$A/snapshot/` doesn't exist: CI guard; load `…A118945926.geojson` on dev (`replaced 1`); `refresh.sql`; the 6 content and view lines = `t0-hash-before.txt` and 22680945's `range_traced` line = `pre-t0-traced.txt`'s (else a mission-tool problem in 2.1–2.4: fix, retry); then `snapshot.sh` → `snapshot ok … (species 100)` with its `range_traced` line. If it exists, it is this release's: go on.
- **2.3** must print `restore verified` (now including `range_traced`).
- **2.4:** `/tmp/ccbsa-D`, `CC_WT` as OC S25.
- **2.5:** CI guard; the generated loop on dev, 22 + n files, each `replaced 1` (the woodpecker's back to 2026) → `$A/postmerge-loads.txt`; then build and refresh, back to back.
- **2.6:** `Pool: <S> playable of <S> species, …`, 0 errors, 0 warnings.
- **2.7** (Astra M4): each shipped bird's and 88's `clue_match_places` keys must equal `globe-expect.txt` (same geometry, same rule: a difference means the build or refresh went wrong → 3); the game continents (`dealer-check` on `D`, which must equal `dealer-check-final.txt`) are recorded beside them; a globe-vs-game difference goes in the item's "Globe vs game" line and the Summary, never a failure.
- **2.8:** seed 7 strict; replay and prediction = W12's (`7 90 55 29` unless T0 moved Africa's deal).
- **2.9, SA round** (at any n ≥ 1): `seeds.ts south-america 101 2000 --skip-round1 $SKIP`; tier b, then tier a; counts, skips and budget as OC 2.9. Pre-existing = failing the same way in E0, or, for a check E0 never reached, failing on the pre-birds commit by OC's label-probe method (temporary edit, reverted). A field-guide `flip.peeks` failure beside a photo-less animal (19, 47: `photo: null`) is a pre-existing test-script gap: skip the seed by the standing answer (Gemini SC3). Anything else is real.
- **3:** a real failure: CI guard, `restore.sh` → `restore verified` (the 2017 trace, the 2017 content and views refreshed from them) and 22680945's line = `pre-t0-traced.txt`'s; an item that also pauses any earlier live-steps item; `MISSION_BLOCKED`.
- **4:** the new item from `h-draft.md`: the generated 22 + n files (F1), their load lines for H40's state (F11), with km²; build; both refreshes in one `-1` transaction; the exact check line; an SA seed and its birds (or "not run"); gate counts and shares; display faults (ACOTR and GBMT not measured, GC ambiguous); Globe vs game (2.7); 88's 2017 citations removable after this build; H40's notes if superseded (Oceania's seed 199 play step, the hornbill in Asia, the "Australia & NZ" header). H40 is superseded here, after re-reading it, in the same edit. "After your reply": the inputs check over all 22 + n ids; live `species` S, `clue_match_ranges` S, `range_traced` 22 + n.

**Artifacts** (`$A`): per bird `birds/<sis>-<slug>.md` (sources, quotes, country table, held list, nest quote where read), `-preview.txt`, `-dealer.txt`; `legend-`, `trace-`, `load-`, `overlap-`, `overlap-game-<sis>.txt`; `birds/22680945-ground-woodpecker-2026.md`, `t0-hash-before.txt`, `t0-hash-after.txt`, `pre-t0-traced.txt`, `t0-africa-{before,after}-*.txt`; `birds/held-not-carried.json`, `birds/universal-except.json`; `e0.md`, `e0-<s>-report.json`, `e0-e2e-<s>.txt`; `ranges-run.txt`, `ranges-diff.patch`; `globe-expect.txt`; `balance-`, `deals-`, `sets-`, `dealer-check-`, `seed7-`, `seeds-sa-`, `sizeband-<P>.txt`; `e2e-final/` (the named artifact); release `release-state.txt`, `postmerge-*` (`postmerge-loads.txt` among them), `e2e-postmerge/`, `snapshot/`. Disk as OC: at most two E2E folders with screenshots; E0, failed and `P=rel` runs keep `report.json` only; `df -h /` ≥ 1 GB before each E2E and build.

**Decision rules, applied:**
- **Bird left out:** the brief's reasons only; OC's mechanics. SA stays a pool at any n, so its round runs if n ≥ 1; every count drops (S, 22 + n).
- **Sign added:** none expected. Sets and decks split on trait questions only (F2), so a sign can't make a set split; a bird whose set or deck fails gets a sourced trait or is left out. A sign is added only if a name or witness problem leaves a sourced fact with no honest existing sign: every field, tests first, an inserted step before W13.
- **Refusal stands:** no tuning or hand edits; `--center` only on `no inset box`; a low inlier fraction gets the `isBorder` crop check first. A refused SA map is a leave-out; a refused woodpecker map keeps 2017.
- **Earlier Summaries' asks:** OC's recommendation (birds hold the class-wide signs in the witness check) is a game rule, Out of Scope: not adopted; the universal entries ship under H34 = a (record under Decisions).

### Open risks

1. SA sets that don't deal (F2, F3): no Range question, and 81's five askable records cap every set it joins → leave-outs, alternates last. Mitigation: F2's sourcing priority; a simulated-range dealer preview in every P unit (F4).
2. Salvin's Curassow's inland frame refuses (F7) → a pick left out; SA2 keeps three.
3. Thin sources (F8) → a bird too thin to deal is left out.
4. The cock-of-the-rock's 2018 assessment superseded → AF's rule and a non-blocking map item; no wait.
5. Dev holds 88's 2026 rows from T0 to Release 2.2 (F1): invisible to the game until a refresh; if anyone refreshes dev meanwhile, dev shows the 2026 map with 2017 credit until 2.2, whose refresh and checks put it back. `ranges` and `build` of `main` on dev refuse in that window (loud). An abandoned mission loads 2017 back.
6. No SA seed counts within 10 runs → build kept, round "not run" (brief).
7. H40 answered mid-mission → picked up against `pre-t0-traced.txt` (F11), not superseded; the new item's load lines follow.
8. Sessions (~29): a limit costs the alternates first.

### Rejected alternatives

- **Load the woodpecker's 2026 map only at release:** `ranges` needs it before the PR, and the brief loads it on dev.
- **Refresh at T0 and keep 2026 on dev to the release (the first design):** the snapshot then holds 2017 content on the 2026 map, and a rollback restores that mix (Astra M1).
- **Load 2017 back right after W11 instead of at 2.2:** any later `ranges` (a leave-out re-run) would need 2026 again; dev's game is the same either way, since T0 refreshes nothing.
- **Restore 88 by a separate 2017 load after `restore.sh`:** outside the restore's one transaction and its hash; a snapshot covering `range_traced` is atomic and dry-run in 2.3.
- **Views dropped from the restore hash:** weakens a proven check of what players see.
- **Delete 88's 2017 citations in T0:** live rows cite them until Danby's build (Release order 3).
- **Compare H40's pickup with dev's current rows, or reload 2017 on dev to match:** dev runs ahead by design; H40's own inputs are the record.
- **Expected globe keys from W11's countries:** the globe's 5% / 5,000 km² rule isn't the country rule, so correct data could roll back (Astra M4).
- **Glob `traces/` for the live loop:** two woodpecker files; the profiles name the right one.
- **Reword `high_mountains`, or carry it on the toucan:** rewording is forbidden; the name check bars carrying it.
- **Add a sign to split an SA set:** signs never enter the deck (F2).
- **Carry `flightless` or `swimmer` on the coot:** the owner decision is open.
- **A game class rule for `eggs_on_land` (floating nests):** a game rule, Out of Scope; the game already shows the coot correctly (F9).
- **Simulate ranges from each trace's overlap instead of the anchor:** every SA country is one region, so the same region and continent, with more parsing.
- **Skip E0 and meet SA's pre-existing failures at release:** OC paid a probe and a session for that; E0 is one 12-minute run.
- **Read every sign of NA's birds up front:** unbounded; `--audit` limits it to the notes the dealer deals.
- **A standing dealer check for the woodpecker:** its region doesn't change; T0 runs `africa 86` only when its traits change.
- **A dealer change to mix birds with other classes:** Out of Scope; the all-bird counts go to Danby as evidence.
- **A pre-merge rehearsal build of the birds:** CI plays dev, and `seeds.ts` predicts the deal offline (OC).
- **A diagnostic E2E run to measure ACOTR and GBMT:** extra runs on a tight disk for a display fault answer c already covers; reported "not measured".

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

Read on `32ca2ceb`, 2026-12-08. F1–F11 are real; the two fixes below are to F1's fix and to Open risk 7.

MUST-FIX:

1. **T0 must not drop profile 88's old `citations.json` entries (F1 fix, plan line 169: "drop the orphaned `118945926#geographic-range` entry").**
   - Rule: `docs/CONTENT_SOURCES.md:253`, Release order 3: "Never delete an entry while a live row may still cite its page (until the owner's next build after the profile stops citing it). Changing a cited URL is the same: the old entry stays."
   - Effect: the deploy bundles `citations.json` (`src/lib/contentCitations.ts:4`) before Danby's build. Until that build, live's rows for 88 still cite `…/118945926#geographic-range` as `iucn_range_traced`; with no entry `renderCitation` gives null (`src/clueGame/citations.ts:74`), so `rangeCredit` is null (`src/clueGame/pool.ts:140-143`) and the Field Journal shows the traced range with no BirdLife map credit (`JournalSheet.tsx:49,72`). Nothing catches it: e2e checks no credit, and `validatePool` only covers facts and hand-written clues. Same on dev from the merge until Release 2.5. H40 has been waiting, so the window can be days.
   - The same holds for the page entry `…/22680945/118945926` if T0 rewords or drops the one clue that cites it (`db/content/animals/88-ground-woodpecker.json:68`, the road cuttings clue): on live that hand-written clue would lose its citation and `content -- check` would error.
   - Fix: T0 adds the `…/288369197#geographic-range` entry and keeps both 2017 entries. An uncited entry is harmless (`tests/clueGame/citations.test.ts:118`, F15). List the two as removable after Danby's build (Summary, live-steps item). W14's retrace note says the same.

2. **Say what H40's pickup does once dev runs ahead (Open risk 7 only says "picked up, not superseded").**
   - Evidence: H40's "After your reply (agents)" (`cc-birds-oceania/h40.md:67-70`, same text in the handoff file) wants live and dev `range_traced` byte-equal for every shipped id, 22680945 among them, and "Dev has no extra ids". After T0, dev holds the 2026 rows for 22680945 (read-only dev query today: 1 row, assessment 118945926, 769,486 km², = `clue_match_ranges` 88) while H40 loads the 2017 file on live; after T1–T4 dev holds up to 8 staged ids.
   - Effect: if Danby runs H40 mid-mission, the pickup fails its own check through no fault of his: a false "waiting on you" back to his phone, or a session "fixing" dev by reloading the 2017 file, which undoes T0 and re-breaks F1.
   - Fix: in T0 and Release 0, write: after T0, H40's inputs check expects 22680945 to differ (dev 2026, live 2017, until the new item's loop) and the staged SA ids as dev-only; compare the other 21; never reload the 2017 file on dev to match; say so in the **Picked up** line. Live counts then start at 100/22, and the new item's load lines read `replaced 1` for all 22 older birds.

MISSED:

- None beyond MUST-FIX 2. One prediction to add to F3/F4: on Anywhere the toucan's relatives-first set takes 88 (Piciformes), and 88 carries `high_mountains` (`88-ground-woodpecker.json`), so the toucan's held entry gives a listed false "no" on 88's own note. It ships under H34 = a; F4 names only `burrower` and `feeds_on_ground` for that pair.

SHOULD-CONSIDER:

1. F10's repoint of `final-verify.sh` reads as "everything → SA". Line 45 must keep `oceania` (`OC` feeds only that line; `OC=south-america` lists South America twice and drops Oceania from `sets-$P.txt`, so `sets check` fails). Lines 49–50 stay `africa` (seed 7 plays Africa: places 35 vs 18 + n); only 93 → 101.
2. `SKIP` keeps ACOTR and GBMT out of every round 1, so they are never measured, yet Release 4 lists them as "display faults met". Either one diagnostic run after the counted one (a seed whose round 1 holds each, `report.json` only, outside the counting rule), or write "not measured" in the item and Summary.
3. The item's expected load lines depend on H40: Oceania's 8 print `replaced 0` if it hasn't run, `1` if it has. Give both, or expect only the km².
4. T0 may change 88's habitats, elevation and clues, so Africa's bot rows, sets and the seed-7 replay can move for that reason alone. Say that a change traced to T0's edits is recorded, not a failure (the brief asks to compare, not to match), and that W12's prediction, not F6's `7 90 55 29`, is what 2.8 must equal.
5. T0's load and refresh and T1–T4's loads off-peak, like W11: dev shares live's Postgres. Units count 23, not 24.

Verified: every cited line (`animalBoard.ts:216-218` and `:325`, `questionMatch.ts:26` and `:141`, `regions.ts:32`, `profiles.ts:270` and `:451-452`, `places.ts:36`, `EvidenceGrid.tsx:60`, `signs.ts:115`, `content.ts:161` and `:183`, `e2e.mjs:470` and `:839`, `db/schema.sql:157-165`); the restore chain (`content-hash.expr.sql`, `dev-snapshot.sql`, `dev-restore.sql`, `refresh.sql`, `snapshot.sh`, `restore.sh`), so F1's break and its refresh fix hold; the name probe re-run offline (same output: 6 barred for the cock-of-the-rock, 4 for the toucan, none for the other six, 203 signs); the file-name rule `T<iucnId>A<redList.url's last segment>` against all 22 traced profiles and `traces/` (22 of 22 exist; profile 88 on 118945926, its `sources.iucn` already 2026); the 9 PNG sizes, `legend` on three maps and three thumbnails (coot band and patch, guan fill starting in Colombia, the woodpecker's 2026 frame); initials (ACOTR, GBMT, DPDF the only older 4-letter SA name, GC twice); CHL with no holder and every anchor with two or more; the candidates rows and anchors; `sources.json` tiers; the held file's shape and its lack of 81 and 85; `seeds.ts` running with no new bird (E0); the loader and the tracer's per-base cleanup (the 2017 GeoJSON survives T0); the handoff file (H33 `done`, H40 `waiting on you`); CI (only `e2e` touches dev, and it builds nothing). One read-only dev query, no write, no E2E, bot or tests run. The trait sample against cited pages stays possible later: W13 and the code review have the per-bird files and archive copies the design keeps.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. **Restore profile 88 to a consistent assessment.** The release snapshot is taken after T0 replaces the woodpecker’s geometry. A failed release can report `restore verified` while pairing 2017 content with the 2026 map. Record the pre-T0 state and verify that rollback restores the 2017 trace, credit, and refreshed views together.
2. **Keep the 2017 citations through the production content build.** T0 deletes the old range citation, but live rows still reference it after the app deploy. Retain the old range and clue citations until the owner’s build removes those references. [Content release rules](/srv/critter-ai/worktrees/cc-birds-south-america/docs/CONTENT_SOURCES.md:249)
3. **Verify H40 against its own release.** If the owner completes H40 after T0, correct live data will differ from staged dev data. Check live against H40’s frozen trace inputs. Keep H40 open until its reply is processed or the replacement handoff is filed in step 4.
4. **Use globe membership rules for release check 2.7.** W11 calculates country membership. The globe thresholds overlap across a whole continent. Deriving expected globe keys from W11 can trigger a rollback on correct data. Calculate expected keys from continent geometry and record game membership separately. [Globe membership query](/srv/critter-ai/worktrees/cc-birds-south-america/db/schema.sql:262)

SHOULD-CONSIDER:

1. Report ACOTR and GBMT as unmeasured unless a release run displays them at 320 px. The planned seed filter excludes both from round one.
2. Recheck against fresh `origin/main` before implementation. Reviewed `agent/cc-birds-south-america` at `77ca8871`. The read-only checkout prevented fetch, so upstream freshness is unverified.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. **F4 and P1–P8's `dealer-check` design is blind to South America sets before W11 and cannot surface 81/85 false "no"s even after W11.**
   - Evidence: [plans/2026-12-08-cc-birds-south-america.md:188,266,301](file:///srv/critter-ai/worktrees/cc-birds-south-america/plans/2026-12-08-cc-birds-south-america.md#L188), [plans/2026-12-08-cc-birds-oceania.md:720](file:///srv/critter-ai/worktrees/cc-birds-south-america/plans/2026-12-08-cc-birds-oceania.md#L720), [docs/SHAPEFILE_BEST_PRACTICES.md:55](file:///srv/critter-ai/worktrees/cc-birds-south-america/docs/SHAPEFILE_BEST_PRACTICES.md#L55), [src/clueGame/questionMatchContent.ts:132-138](file:///srv/critter-ai/worktrees/cc-birds-south-america/src/clueGame/questionMatchContent.ts#L132-L138), [dealer-check.ts:168-185,209,230-248](file:///srv/critter-ai/agent-state/missions/cc-birds-south-america/tools/dealer-check.ts#L168-L185).
   - Problem: New profiles carry no `range` until W11, so `animalsFromProfiles` assigns `continents = []`. `dealer-check.ts` loops only over `bird.continents` and `null` (Anywhere), so every P1–P8 preview unconditionally fails `south-america not among its continents` and never constructs a single SA set, deck, or SA witness note—leaving Open risk 1's early split mitigation and F4's P-unit audit blind to SA. Worse, even after W11, `dealer-check.ts:230-248` prints `FALSE-NO` only for signs already in `held-not-carried.json` or `--universal`, while `:181-185` prints only new-bird mysteries without naming non-fitting suspects. Because 81 and 85 start with no held entries, notes showing 81 or 85 not fitting (including on new-bird mysteries, which the brief's `Unattended` rule at [plans/2026-12-08-cc-birds-south-america.md:88](file:///srv/critter-ai/worktrees/cc-birds-south-america/plans/2026-12-08-cc-birds-south-america.md#L88) requires dropping) are silently omitted from `dealer-check.txt`.
   - Fix: Add an explicit non-fitter listing mode to `dealer-check.ts` (for every dealt note in sets holding a new bird, report non-fitting Aves suspects—at least 81 and 85), run the 81/85 audit in W12 (not only P1–P8/W13), and either supply simulated countries/continents to P1–P8 previews or stop relying on P1–P8 previews to catch SA split failures.

2. **F10/F9 applies universal `eggs_on_land` to every `Aves` profile, violating the documented floating-nest exception for the Giant Coot (and any other floating-nest SA bird).**
   - Evidence: [plans/2026-12-08-cc-birds-south-america.md:229-231,238](file:///srv/critter-ai/worktrees/cc-birds-south-america/plans/2026-12-08-cc-birds-south-america.md#L229-L231), [docs/CONTENT_SOURCES.md:138,142](file:///srv/critter-ai/worktrees/cc-birds-south-america/docs/CONTENT_SOURCES.md#L138), [src/clueGame/signs.ts:90,117](file:///srv/critter-ai/worktrees/cc-birds-south-america/src/clueGame/signs.ts#L90), [dealer-check.ts:195-205](file:///srv/critter-ai/agent-state/missions/cc-birds-south-america/tools/dealer-check.ts#L195-L205), [docs/research/birds-candidates.md:228](file:///srv/critter-ai/worktrees/cc-birds-south-america/docs/research/birds-candidates.md#L228).
   - Problem: `CONTENT_SOURCES.md:138` explicitly exempts floating-nest builders from universal `eggs_on_land` ("out of the water, on land or underground, away from water"). Unlike the 22 earlier birds, the Giant Coot builds floating nests (and Northern Screamer marsh-platform nesting should be checked at profiling), yet it cannot carry `fully_aquatic` (the only sign denying `eggs_on_land`). `dealer-check.ts` therefore stamps `eggs_on_land` onto it and emits bogus `UNIVERSAL-NO` entries wherever it shares a set with an `eggs_on_land` mystery (e.g., SA frogs 9/76 or tortoises 19/22), corrupting the gate counts and shares reported in the PR, Summary, and live-steps item.
   - Fix: Add a per-bird universal-exception mechanism to `dealer-check.ts` (backed by the nesting quote in the bird file) so floating-nest birds are excluded from universal `eggs_on_land`.

3. **F2 and F6 misstate the Range-question rule: `region:central-america` never splits South America decks.**
   - Evidence: [plans/2026-12-08-cc-birds-south-america.md:175,199](file:///srv/critter-ai/worktrees/cc-birds-south-america/plans/2026-12-08-cc-birds-south-america.md#L175), [src/clueGame/animalBoard.ts:99,106](file:///srv/critter-ai/worktrees/cc-birds-south-america/src/clueGame/animalBoard.ts#L99), [src/clueGame/regions.ts:30,32](file:///srv/critter-ai/worktrees/cc-birds-south-america/src/clueGame/regions.ts#L30), [sets-before.txt:218-267](file:///srv/critter-ai/agent-state/missions/cc-birds-south-america/sets-before.txt#L218-L267).
   - Problem: `animalBoard.ts:99` filters out every `region:*` tag whose continent differs from `place`. Because `REGIONS['central-america'].continent` is `'north-america'` (`regions.ts:30`), `region:central-america` is never askable in `south-america`, and `region:south-america` is uniform across all SA animals (`:106`). Zero Range questions ever appear in SA decks (confirmed by 0/12 in `sets-before.txt`). F2's premise that `region:central-america` separates 81/85 from their SA cousins (Cracidae: 81 + Salvin's + guan; Ramphastidae: 85 + mountain-toucan) is false; those closest-relative sets must split entirely on non-Range traits.
   - Fix: Correct F2 and F6 so P1–P8 treat SA as having zero Range splits (not even between 81/85 and SA-only birds) and prioritize sourcing non-Range differentiators for the Cracidae and Ramphastidae pairs.

SHOULD-CONSIDER:

1. **Resolve new-bird ids in `SKIP` after P1–P8, not at E0** ([plans/2026-12-08-cc-birds-south-america.md:93,195,262-266](file:///srv/critter-ai/worktrees/cc-birds-south-america/plans/2026-12-08-cc-birds-south-america.md#L195)): unlike Oceania, SA runs E0 before T1–T4 and P1–P8; any refusal, leave-out, or gate reorder shifts cock-of-the-rock and mountain-toucan's numeric ids (e.g., 101/102 instead of 102/103), leaving `final-verify.sh` with stale ids.
2. **Run `dealer-check africa 86 --universal $U` if T0 changes profile 88's habitats** ([plans/2026-12-08-cc-birds-south-america.md:169,319](file:///srv/critter-ai/worktrees/cc-birds-south-america/plans/2026-12-08-cc-birds-south-america.md#L319), [src/clueGame/animalBoard.ts:218](file:///srv/critter-ai/worktrees/cc-birds-south-america/src/clueGame/animalBoard.ts#L218)): habitat edits can change 88's Africa suspect sets via `likeness`, exposing new false "no"s on 88's 14 barred "ground" signs that `deals`/`sets`/bot don't check and `dealer-check south-america 101` never scans.
3. **Note `photo: null` on Floreana Giant Tortoise (19) for Release 2.9** ([db/content/animals/19-floreana-giant-tortoise.json:236](file:///srv/critter-ai/worktrees/cc-birds-south-america/db/content/animals/19-floreana-giant-tortoise.json#L236), [src/components/animalBoard/AnimalCard.tsx:15](file:///srv/critter-ai/worktrees/cc-birds-south-america/src/components/animalBoard/AnimalCard.tsx#L15), [scripts/e2e.mjs:1121,1146](file:///srv/critter-ai/worktrees/cc-birds-south-america/scripts/e2e.mjs#L1121)): if any SA round-1 set puts 19 adjacent to its lowest-id suspect (e.g., paired with 9 or 10), `SuspectPhoto` renders a badge `<span>` instead of `<img>` and trips `flip.peeks === 2` as a pre-existing test-script gap.
4. **Parameterize Release 1 smoke's live-pool count** ([plans/2026-12-08-cc-birds-south-america.md:149,281,289](file:///srv/critter-ai/worktrees/cc-birds-south-america/plans/2026-12-08-cc-birds-south-america.md#L281), [plans/2026-12-08-cc-birds-oceania.md:1008](file:///srv/critter-ai/worktrees/cc-birds-south-america/plans/2026-12-08-cc-birds-oceania.md#L1008)): inherited smoke expects 92 live species, which will be 100 if H40 runs mid-mission; assert the count matches Release 0's live read.
5. **Confirm E0's chosen seed with a positional arg to `seeds.ts`** ([plans/2026-12-08-cc-birds-south-america.md:263](file:///srv/critter-ai/worktrees/cc-birds-south-america/plans/2026-12-08-cc-birds-south-america.md#L263), [seeds.ts:112-117,136-141](file:///srv/critter-ai/agent-state/missions/cc-birds-south-america/tools/seeds.ts#L136-L141)): `--want-round1` prints only round 1 without C144 or rounds 2–4, so pass the picked seed back in to record all 4 rounds for SW1.

## Revision notes

Revised on `811692ba`, 2026-12-08 ~14:30 UTC (`architect`, the one revision round). Every MUST-FIX checked against the code and taken; none rejected. Design only; no DB query, nothing in the repo besides this plan written.

MUST-FIX:
- **Fable 1 / Astra 2 · keep 88's 2017 citations.** T0 adds `…/288369197#geographic-range` and keeps `…/118945926` (road-cuttings clue, `88-ground-woodpecker.json:68`) and `…/118945926#geographic-range`; both listed as removable after Danby's build. F1 (bullet and Fix), T0, W14, W15, Release 4, Rejected.
- **Fable 2 / Astra 3 · H40 pickup once dev runs ahead.** T0 first records `pre-t0-traced.txt` (= H40's frozen inputs); a pickup compares live with that file, lists 22680945 and the staged SA ids as expected dev differences, never loads anything on dev to match, and says so in **Picked up**. H40 stays open until picked up or superseded in Release 4 (re-read there, same edit). F11, T0, Release 0 and 4, Open risk 7, Rejected.
- **Astra 1 · rollback restores 88 consistently.** T0 no longer refreshes dev (hash after = before; dev's game unchanged). Release 2.2 loads the 2017 file back, refreshes and checks against both pre-T0 records before the snapshot; snapshot, restore and hash cover `range_traced`; 2.5 loads the generated list (the woodpecker's 2026 file) before the build. A rollback = 2017 trace + 2017 content + views refreshed from them, one transaction, one hash, dry-run in 2.3. F1, F10, W15, Release 2.2/2.3/2.5/3, Open risk 5, Rejected. (Fable 2's "never reload 2017 on dev" still holds for the pickup; 2.2's reload is the designed pre-snapshot step that replaces T0's refresh.)
- **Astra 4 · 2.7 from geometry.** `overlap-game.sql` prints each id's globe keys by the view's own continent rule (`db/schema.sql:259-274`), self-checked in W0c against `clue_match_places` for the 22 traced birds; W12 writes `globe-expect.txt`; 2.7 requires the built keys to equal it and records game continents separately; globe ≠ game is never a failure. F10, W0c, T1–T4, W12, Release 2.7, Rejected.
- **Gemini 1 · dealer check blind before W11, no non-fitter list.** Confirmed (`questionMatchContent.ts:130-138`; `dealer-check.ts:168,181-185,230-248`). `--sim-range` gives a new bird its anchor as an in-memory range (PREVIEW only) for P units; `--audit 79–85` lists every dealt note that shows an NA bird not fitting, in P previews and authoritatively in W12; W13 reads every pair. F4, F10, W0c, P1–P8, W12, W13.
- **Gemini 2 · floating nest vs universal `eggs_on_land`.** The game is already right: `animalFitsNote` (`animalBoard.ts:229-233`) uses the suspect's own tags only, no class rule, so the coot is shown not fitting, which is true. Only the tool's `--universal` over-counts: `--except` file (held file's shape and checks), the coot's entry from its nesting quote (P5), the screamer checked (P4), older wetland birds bounded by dealt notes; no game change; doc wording in W14. F9, F10, W0b, W0c, P units, W13, W14, Rejected.
- **Gemini 3 · no Range split in SA.** Confirmed (`animalBoard.ts:99`, `regions.ts:30,32`). F2 and F6 corrected. Also found while checking: a question needs every suspect's record (`animalBoard.ts:103`), and 81 lacks activity, social, trees and lifespan, so any set holding 81 asks only size, diet, young, habitat, system; signs never enter a deck (`questionMatch.ts:18-24`), so "then a sign" is dropped from the fix order. Sourcing priority for the cracids and toucans against 81's and 85's values. F2, F6, P1–P8, Decision rules, Open risk 1, Rejected.

SHOULD-CONSIDER, taken:
- Fable SC1: `final-verify.sh` by line, `:11` `OC=oceania` and `:49` `africa` kept (F10).
- Fable SC2 / Astra SC1: ACOTR and GBMT reported "not measured" (F5, Release 4).
- Fable SC3: load lines for both H40 states (F11, W15, Release 4).
- Fable SC4: T0 records Africa before and after; a change traced to T0 is recorded, not a failure; 2.8 = W12's prediction (F6, T0, W12, Release 2.8).
- Fable SC5: every dev write off-peak (not 03:00–04:00 UTC); 23 units (Units).
- Astra SC2: `git ls-remote origin main` = `3fc1b3c3` = base at revision; W0a fetches again (Checked and fine, W0a).
- Gemini SC1: `SKIP`'s bird ids filled in P units, re-checked in W12 (F5).
- Gemini SC2: `dealer-check africa 86` before and after T0 when 88's traits change (T0).
- Gemini SC3: a `flip.peeks` failure beside a photo-less animal (19, 47) is a pre-existing test-script gap (Release 2.9).
- Gemini SC4: smoke's live count = Release 0's read `L` (Release 1).
- Gemini SC5: E0's seed passed back positionally for all 4 rounds (F6, E0).
- Fable MISSED: 88's own `high_mountains` note on Anywhere shows the toucan not fitting (F3, F4).

Declined:
- Fable SC2's other option, a diagnostic E2E run for ACOTR and GBMT: extra runs on a 3.3 GB disk for a display fault answer c already covers.

## Steps

**Order:** the Architecture's units, in its order. One change: W0c is split in two (S3, S4) to fit a session. S3 must come before S6, because GK1 reads the views while dev still holds the 2017 trace. 24 steps.

**Conventions (every step)**
- **Start** (`~/.claude/CLAUDE.md`, "In a mission session"): `git fetch origin --prune`, `git status`, the handoff file.
  - H33 `done`: S6 is its pickup. Earlier steps leave it alone.
  - **H40 `done`** (Danby ran Oceania's live steps): pick it up first (F11). `$A/live-ro.sh ./scripts/db -tA -f $A/tools/traced-lines.sql > $A/h40-live-traced.txt`, then compare its 22 ids with `$A/pre-t0-traced.txt` (before S6, compare with dev's `traced-lines.sql` output). 22680945 (on 2026 on dev after S6) and the staged SA ids are expected dev differences. **Never load anything on dev to match.** Live then reads `species` 100, `clue_match_ranges` 100, `range_traced` 22. Say so in the **Picked up** line, close it, and record it under Decisions. The new item's load lines are then all `replaced` for the 22 older birds (F11).
  - Any other `done` item (a PDF, a newer map): use it.
  - S-numbers are names. An inserted step takes a letter (S12b).
- **Paths:**
  - `A=/srv/critter-ai/agent-state/missions/cc-birds-south-america`, `OCA=/srv/critter-ai/agent-state/missions/cc-birds-oceania` (forms: `$OCA/birds/*.md`, `$OCA/e0.md`, `$OCA/h40.md`, `$OCA/pr-body.md`), `NA=/srv/critter-ai/agent-state/missions/cc-birds-north-america` (79–85's bird files: `$NA/birds/`), `L=/srv/critter-ai/agent-state/missions/cc-birds-list`.
  - `MAPS=/srv/critter-ai/agent-state/data/birds/iucn-maps`, `TR=/srv/critter-ai/agent-state/data/birds/traces`.
  - `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox`.
  - `U=toothless,eggs_on_land,stands_on_hind_legs,walks_upright,wings` (S3 confirms). `AUD=79,80,81,82,83,84,85`. `SKIP` = E0's failing ids (S5) plus the cock-of-the-rock's and the toucan's ids (S12, S13), re-checked in S20 and kept under Decisions.
  - `WP17=distribution-map-T22680945A118945926`, `WP26=distribution-map-T22680945A288369197`.
  - Run everything from the worktree root.
- **Birds**, in the brief's order. `<base>` = `distribution-map-T<sis>A<assessment>`; the bird file is `$A/birds/<sis>-<slug>.md`; the anchor comes from `birds-candidates.md`. Ids run from 101 in the order the profiles are finished.

  | Bird | slug | sis | assessment | anchor | trace | profile |
  |---|---|---|---|---|---|---|
  | Hyacinth Macaw | hyacinth-macaw | 22685516 | 202613596 | BRA | S7 | S11 |
  | Andean Cock-of-the-rock | andean-cock-of-the-rock | 22700974 | 130267257 | PER | S7 | S12 |
  | Grey-breasted Mountain-toucan | grey-breasted-mountain-toucan | 22682055 | 221678095 | ECU, PER | S8 | S13 |
  | Northern Screamer | northern-screamer | 22679726 | 222706866 | COL | S8 | S14 |
  | Giant Coot | giant-coot | 22692943 | 281017403 | BOL, PER | S9 | S15 |
  | Salvin's Curassow | salvins-curassow | 22678472 | 264100361 | PER | S9 | S16 |
  | Long-wattled Umbrellabird | long-wattled-umbrellabird | 22700936 | 222825005 | ECU | S10 | S17 |
  | Andean Guan | andean-guan | 22678364 | 264073050 | ECU, PER | S10 | S18 |
  | Ground Woodpecker (retrace) | ground-woodpecker-2026 | 22680945 | 288369197 (was 118945926) | ZAF | S6 | 88, in S6 |

- **Dev guard:**
  - Every DB command runs as `$A/dev.sh <cmd>`. Never `.env.local`. Never `cat` an env file, run `env` or `set -x`, or print a URL.
  - `critter_dev` stops statements at 60 s. Run long ones with `./scripts/db -1` and `SET LOCAL statement_timeout = 0`.
  - Live is read only, through `$A/live-ro.sh`. **No step writes live.**
- **Dev writes** (S6's load, S7–S10's loads, S19's `ranges`, a leave-out's delete):
  - not between 03:00 and 04:00 UTC;
  - CI guard first: `gh run list -R kc0588615/phaser-june --json databaseId,status --jq '.[] | select(.status != "completed")'` prints nothing (otherwise `gh run watch <id>`, then check again);
  - **no refresh and no `content -- build` on dev before Release 2.2** (F1).
- **Base checks:** `npm run typecheck > $A/sN-typecheck.txt 2>&1` and `npm run lint > $A/sN-lint.txt 2>&1` exit 0 in every step. Also `npm test > $A/sN-test.txt 2>&1` wherever repo code or content changes. Heavy jobs run one at a time. `df -h /` ≥ 1 GB before every E2E and build.
- **Expected red, from S11 until S19.** `npm test` may fail in two places only. Anything else is real. The Log names the failures.
  - `tests/clueGame/content.test.ts`, "every profile is complete…": per bird, `no tagged Range clue` and `no Range clue or fact` (the second is absent for a bird with a hand-written `geography` clue).
  - `tests/clueGame/animalBoard.test.ts`'s every-set check, for a set holding a new bird.
- **Tests first** (any repo code change): append its failure modes under `## Failure modes`, write them as tests, and see them fail (`$A/sN-tests-red.txt`). Then write the code. A `src/` change also runs E2E seed 7.
- **Found mid-step:**
  - **A new legend label:** add its `VOCABULARY` row and its L9 row in `tests/trace/tracer.test.ts` first, in the same step.
  - **A tracer or pipeline bug** (not a threshold): commit what's done and insert a fix step next (tests first). After the fix, re-trace into `/tmp/sNb-retrace/` the 6 test maps, the 24 earlier bird maps (refusals included), WP26 and every SA map so far. Each must give the same report (except `elapsedS` and `maxRssMb`) and the same GeoJSON (except `traced_on`). Otherwise revert the fix and leave the bird out.
  - **A missing order or family** (none expected): insert a names step before that profile.
  - **A sign:** only by the Architecture's "Sign added" rule, inserted before S21, tests first.
- **Leave-out** (the brief's reasons only):
  - Write why, and what would unblock it, in the bird file and under Decisions. Check off the bird's remaining steps as `left out: <why>`.
  - **If its profile is committed:** delete it and the citations only it cites. Renumber later birds down from 101 (file name, `id`, clue and fact ids `id × 100 + position`). If `ranges` already ran, re-run S19.
  - **Dev rows** (dev-write rules): `$A/dev.sh ./scripts/db -1 -c "DELETE FROM range_traced WHERE id_no = <sis>" > $A/leftout-<sis>.txt 2>&1`. Its files stay in `$TR`.
  - Every count drops (`n`, `S` = 100 + n, 22 + n), and the `SKIP` ids are re-checked. South America stays a pool at any n.
- **Failed check** (Unattended rule):
  1. First, a sourced change to the new bird's profile: drop the sign or trait, or, for a set or deck FAIL, add a sourced trait (F2).
  2. Otherwise, leave out the bird that causes it (or the last one finished).

  Listed entries on older mysteries, and universal entries, ship under H34 = a, with their shares. No handoff item blocks.
- **E2E** (only where a step says): `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox [E2E_PLACE=… E2E_SEED=…] $A/dev.sh npm run e2e:fresh > $A/sN-e2e.txt 2>&1`. Copy what Disk keeps from `e2e-artifacts/<run>/`, then delete the folder.
- **Handoff:** the next free `H<n>` (H41 at planning), in `~/AGENTS.md`'s format. Never a value in a title, and never `Blocks: the release`. Three kinds: a PDF item and a newer-map item in H33's form (S1, S2), and the live-steps item (Release 4).
- **Abandon (AB):** if a session ends `MISSION_BLOCKED` before the merge, after S6 loaded WP26, put dev back first:
  1. Dev-write rules, then `$A/dev.sh npm run trace -- load $TR/$WP17.geojson --target phaser_june_dev`, then `$A/dev.sh ./scripts/db -1 -f $A/tools/refresh.sql`.
  2. The 6 hash lines must equal `t0-hash-before.txt`, and 22680945's `traced-lines.sql` lines must equal `pre-t0-traced.txt`'s. Save to `$A/abandon.txt` and record under Decisions.

  A resumed mission reloads WP26 (S6 step 4) before any `ranges` run.
- **Close:** check the step off, add one Log line (UTC, what, checks), commit code and plan together, and push. Never commit PNGs, sidecars, GeoJSON, overlays, page extracts, or BirdLife or AVONET rows.

**Assessments** (W0a, W0b; research only)

- [x] S1 · **W0a · SA1 assessments: macaw, cock-of-the-rock, toucan, umbrellabird** (F8).
  - `git fetch origin --prune`. If `origin/main` ≠ `3fc1b3c3`, re-check each finding its diff touches (Decisions).
  - Save the architecture's probes, if they're still there: `/tmp/sa-arch-probe/` → `$A/tools/probe-sa/`, `/tmp/sa-arch-view/` → `$A/arch-view/`.
  - **Per bird, as OC S1:**
    - Route 4: Save Page Now on `https://www.iucnredlist.org/species/<sis>/<assessment>/pdf`, then the raw `id_` capture, then `python3 -I $A/tools/w0-extract.py <extract>`.
    - Latest-assessment check: Crossref (`$L/source-trials/crossref/<sis>.txt`), DataCite (`curl -g 'https://api.datacite.org/dois?prefix=10.83278&query=id:*t<sis>a*'`), and the page's "not the latest" warning.
    - OC's full record: citation, category, criteria, year, trend, elevation, habitats, the full Country Occurrence table with the anchor's row first, order and family, publication date.
    - Each BirdLife capture (`$L/source-trials/birdlife-wayback/`), with its same-assessment result.
  - **An assessment no route reads:** file one PDF item now, with `Blocks: nothing yet (the bird is left out if its PDF isn't there when the profiles are done)`.
  - **A newer assessment** (the cock-of-the-rock's is from 2018): AF's rule applies, plus a non-blocking newer-map item in H33's form.
  - `accessed` for every SA `iucn_range_traced` citation is 2026-12-07 (the brief). Record it under Decisions.
  - Delete raw pages once extracted.
  - **Verify:** 4 bird files, each with its record and both check results; any item filed; `git status` shows only the plan; base checks.
- [x] S2 · **W0b · SA2 assessments (screamer, coot, Salvin's, guan), plus the woodpecker's 2026 record** (F8, F9).
  - The four as in S1.
  - Also quote each nest's description where the assessment gives one: floating, standing in water, or on land (F9).
  - **Woodpecker:** read its 2026 record from the archived `/pdf` already in `citations.json`, into `$A/birds/22680945-ground-woodpecker-2026.md`. List every field that differs from profile 88: category, year, trend, habitats, elevation, Country Occurrence, and any text a clue contradicts (the Great Karoo gap).
  - If Danby saved a PDF since S1, read it and complete that record.
  - **Verify:** 4 records and the woodpecker's diff list; base checks.

**Mission tools** (F4, F9, F10; in `$A/tools/`, never committed). Their failure modes (`## Failure modes`) must pass before any of their output is trusted.

- [x] S3 · **W0c 1/2 · Repoints, thresholds, held and except files, globe keys, live read.** Must run before S6.
  - **Repoint** `ts.sh:9` (`/tmp/ccboc-` → `/tmp/ccbsa-`) and `final-verify.sh` by F10's line list. Set `:10` to `SKIP=__E0__`: S5, S12 and S13 fill it, and until then `seeds.ts` throws on it. Keep `:11 OC=oceania` and `:49`.
  - **`$A/paging-thresholds.txt`:** copy `$OCA/paging-thresholds.txt`. Confirm it with `python3 -I $A/tools/paging-thresholds.py <the reports it lists> <OC's kept game reports> $A/e2e-baseline/report.json > $A/s3-thresholds.txt`. Expect C144 5, C320 7, C390 10. A changed value is taken and recorded.
  - **Held and except files:** `$A/birds/held-not-carried.json` = `$OCA/birds/held-not-carried.json` (the whole file); `$A/birds/universal-except.json` = `{}`.
  - **`U`:** `git diff d8d13f82 HEAD -- src/clueGame/signs.ts` is empty, so `U` is unchanged (Decisions).
  - **`$A/tools/traced-lines.sql`:** the inputs check's `range_traced` query (`docs/SHAPEFILE_BEST_PRACTICES.md`, step 2b), read only.
  - **`overlap-sql.ts` → `overlap-game.sql`:** also prints each id's expected globe keys, by the view's own rule (`db/schema.sql:259-274`).
  - **Checks** GK1–GK3, TL1 and FV1 → `$A/s3-tools-checks.txt`.
  - **Live, read only:** `$A/live-ro.sh ./scripts/db -tA -c "select (select count(*) from species), (select count(distinct id_no) from range_traced), (select count(*) from clue_match_ranges)" > $A/s3-live.txt`. Expect 92/14/92 (100/22/100 if H40 ran).
  - **Verify:** every check passes; `git status` shows only the plan; base checks.
- [x] S4 · **W0c 2/2 · `dealer-check.ts`: `--sim-range`, `--audit`, `--except`** (F4, F9).
  - Add the three flags as F4 and F9 specify. `--except` defaults to `$A/birds/universal-except.json`.
  - **Checks** DC0, SR1–SR3, AU1–AU3 and EX1–EX3 → `$A/s4-tools-checks.txt`. Remove the `/tmp/ccbsa-sr` worktree after.
  - **Verify:** every check passes; `git status` shows only the plan; base checks.

**E0**

- [x] S5 · **E0 · South America rehearsal on pre-birds dev** (F5, F6).
  - **Pick the seed:** `$A/tools/ts.sh $A/tools/seeds.ts south-america 101 2000 --want-round1 9 > $A/e0-seeds-9.txt`. Pass each candidate back positionally (`… seeds.ts south-america 101 2000 <s>`) until one meets C144. Save that seed's 4 rounds to `$A/e0-seed.txt`.
  - **One full run:** `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox E2E_PLACE=continent:south-america E2E_SEED=<s> $A/dev.sh npm run e2e:fresh > $A/e0-e2e-<s>.txt 2>&1`.
    - A non-zero exit is data, not a stop.
    - Keep `report.json` only, as `$A/e0-<s>-report.json`, and delete the run folder.
  - **`$A/e0.md`:**
    - DPDF (9) at 320 px, from `e2e.mjs:839`'s detail: `fits`, rows within 1 px, board ≥ 280 px;
    - every failing check with its detail: South America's "before", for Release 2.9;
    - SW1;
    - the thresholds re-confirmed with this report added.
  - **`SKIP`** = E0's failing ids (9 if DPDF fails). Write it into `final-verify.sh` and under Decisions.
  - **Verify:** the report and `e0.md` exist; SW1 holds (if not, fix `seeds.ts`, re-check and record); `git status` shows only the plan; base checks.

**T0 · The woodpecker's 2026 map**

- [x] S6 · **T0 · Retrace profile 88 on its 2026 map, with no refresh; close H33** (F1, F7; Fable M1, Astra M1–M3).
  1. **Record first** (read only; dev-write rules from step 4 on):
     - `$A/dev.sh ./scripts/db -tA -f $A/tools/dev-content-hash.sql > $A/t0-hash-before.txt` (6 lines);
     - `$A/dev.sh ./scripts/db -tA -f $A/tools/traced-lines.sql > $A/pre-t0-traced.txt` (22 ids; also H40's frozen inputs).
  2. **Africa before**, offline. Each of these goes to `$A/t0-africa-before-{balance,deals,sets,seed7,dealer}.txt`:
     - `node scripts/run-typescript.mjs scripts/balance-044.ts --places africa` (its rows must equal the Baseline's Africa rows);
     - `… --deals --places africa`;
     - `$A/tools/sets.sh sets africa`;
     - `$A/tools/sets.sh replay africa 7`;
     - `$A/tools/ts.sh $A/tools/dealer-check.ts africa 86 --universal $U`.
  3. **Trace** WP26 by the Traces recipe below: legend, sidecar `$MAPS/$WP26.json`, trace, overlay read. **If it refuses:** keep `<base>.refused.txt`, skip steps 4–7 (no load, no profile change, 2017 kept), record under Decisions, and go to step 8.
  4. **Load, no refresh:** `$A/dev.sh npm run trace -- load $TR/$WP26.geojson --target phaser_june_dev > $A/load-T22680945A288369197.txt 2>&1`. Then two read-only checks:
     - `t0-hash-after.txt` = `t0-hash-before.txt` (T0a);
     - `t0-traced-after.txt` = `pre-t0-traced.txt` on the 21 other ids (T0b).
  5. **Overlaps and country check** (`-v iucn=22680945` → `$A/overlap-game-22680945-2026.txt`, `$A/overlap-22680945-2026.txt`), against S2's 2026 Country Occurrence list:
     - SWZ is likely over the line;
     - NAM or MOZ specks → `notPresent` `uncertain` (H29);
     - the anchor is ZAF, and the region stays `southern-africa`.
  6. **Profile 88 moves to 2026**, all in the same commit:
     - `redList`: url `…/22680945/288369197`, category, year, trend, and `notPresent` by step 5. `range` is untouched (S19 writes it).
     - `sources.iucn_range_traced` → `…/288369197#geographic-range`.
     - `citations.json` gains that entry: `accessed` 2026-12-08, and `cite` = the sidecar's, verbatim.
     - **Both 2017 entries stay:** `…/118945926` and `…/118945926#geographic-range`.
     - Habitats and elevation follow the 2026 table where it differs. A clue the 2026 text contradicts is reworded or dropped.
     - Every change goes in the bird file, with its quote.
  7. **Africa after:** step 2's runs again → `t0-africa-after-*.txt` (the dealer check only if 88's traits changed; otherwise write "traits unchanged"). A difference traced to step 6 is recorded under Decisions, not a failure. It becomes S20's Africa baseline and the seed-7 value to predict.
  8. **H33:** set `Status: closed`, add a `**Picked up:**` line (traced, loaded on dev and 88 moved to 2026; or refused, 2017 kept), and move it under `## Closed`.
  - **Verify:** T0a and T0b; `npm run content -- preview "Ground Woodpecker"` shows no `PROBLEM` and no `cite warn`; `npm test` green; base checks.

**Traces** (T1–T4; dev data only). For each map, record in the bird file:
- **Legend:** `npm run trace -- legend $MAPS/<base>.png > $A/legend-<sis>.txt`.
- **Sidecar:** `$MAPS/<base>.json` in OC's form (`legend` labels, colours and `hatched`; `citation` joined with one space; `scaleBarKm`), read from crops (`$A/arch-view/`).
- **Trace:** `$A/dev.sh npm run trace -- trace $MAPS/<base>.png --out $TR > $A/trace-<sis>.txt 2>&1`. Look at the overlay `$TR/<base>.overlay.jpg` (Read tool). The report stays.
- **Load** (dev-write rules): `$A/dev.sh npm run trace -- load $TR/<base>.geojson --target phaser_june_dev > $A/load-T<sis>A<assessment>.txt 2>&1`. No refresh.
- **Overlap**, read only:
  - `$A/dev.sh ./scripts/db -v iucn=<sis> -f $A/tools/overlap-game.sql > $A/overlap-game-<sis>.txt`: codes and expected globe keys;
  - `$A/dev.sh ./scripts/db -v iucn=<sis> -f $A/tools/overlap.sql > $A/overlap-<sis>.txt`.
- **Country check** (H29: any overlap counts). Per code: its km², the line, its Country Occurrence row, and the action (keep; `notPresent` `uncertain`; its own status; "listed, not traced"; "traced, single holder"). Also any PAN reach (none expected).
- **Anchor:** it must pass the line on an extant, native, resident row. Otherwise leave the bird out.
- **Refused:**
  - Keep `<base>.refused.txt`. Use `--center` only on `georef: no inset box`.
  - On a low inlier fraction, check `isBorder` on a crop first.
  - Never tune thresholds or hand-edit.
  - A refusal, a visibly wrong overlay, or a `notPresent` that would remove every country: leave the bird out.
- **Verify:** the legend, report, overlay, load and both overlap paths are in the bird file; base checks; `npm test` if `VOCABULARY` changed.

- [x] S7 · **T1 · Hyacinth Macaw, Andean Cock-of-the-rock.**
  - **Macaw** (≈1.4 km/px): its hatched `Possibly Extinct` class isn't kept and hides reference points. Read the kept patches against the coasts.
  - **Cock-of-the-rock** (≈1.5 km/px, 3408 px tall): Andean strips 40–100 km wide.
- [x] S8 · **T2 · Grey-breasted Mountain-toucan, Northern Screamer.**
  - **Toucan** (≈1.2 km/px): the kept fill is in fragments among `Possibly Extant` (#8A4566, not kept). Bits under ~12 px may drop. The Ecuador and north Peru blocks must keep the anchors.
  - **Screamer** (≈0.4 km/px): it stops at the Gulf of Urabá (no PAN).
- [x] S9 · **T3 · Giant Coot, Salvin's Curassow.**
  - **Coot** (≈1.0 km/px): one altiplano band (PER, BOL, CHL, ARG) and an NW Argentina patch. CHL is likely "traced, single holder" (F7).
  - **Salvin's** (≈0.5 km/px, medium risk): an inland Amazon frame with borders only. A refusal leaves SA2 with three birds.
- [x] S10 · **T4 · Long-wattled Umbrellabird, Andean Guan.**
  - **Umbrellabird** (≈0.5 km/px): its south patch reaches the Peru border; a PER speck goes into `notPresent` `uncertain`.
  - **Guan** (≈1.7 km/px): its fill starts in Colombia (no PAN).
  - **Count the birds placed** on readable assessments (`n`) and record it under Decisions.

**Profiles** (P1–P8; ids from 101, in the order finished). Each profile step:
- **Gate:** S4 is done; the assessment is read; the trace is placed and loaded, its country check done and its anchor present. If the gate fails, move the step below the last profile step (Log it) and do the next one. If it's still gated after every other profile, leave the bird out.
- **Profile** `db/content/animals/<id>-<slug>.json`, fields as OC's 93–100:
  - `scientificName` as the assessment spells it; taxonomy with `class: "Aves"`; `iucnId`;
  - `redList` from the W0 record (never the CSV), with `notPresent` by the country check;
  - `sources.iucn` = `redList.url`;
  - `sources.iucn_range_traced` = `<redList.url>#geographic-range`, with its citation (`accessed` 2026-12-07; `cite` = the sidecar's, verbatim);
  - no `range` (S19 writes it);
  - the photo: the candidates doc's Commons file (500 px thumb), looked at.
- **Sources**, in this order:
  1. the assessment, DataCite-checked;
  2. ADW;
  3. open papers (`literature`, with a DOI);
  4. tier 3 (`government`);
  5. BirdLife, by the same-assessment test only;
  6. Wikipedia only through a cited source that is online.

  `$L`'s drafts are leads only. `size` only from a tier 1–2 mass (S11), never AVONET; a mass within ±10 % of a band edge needs a second, agreeing tier 1–2 source. A trait no source states is left out.
- **Sourcing priority** (F2: South America asks no Range question):
  - first size, diet, young, top-level habitats (shrubland, grassland and wetlands against forest) and system;
  - then activity, social, trees and lifespan.

  Against relatives, source the values that tell them apart: 81 is medium, mixed, one, forest; 85 is small, mixed, day, groups, trees yes, few.
- **Signs:**
  - An active sign only when its meaning, witness, `implies` and `denies` all hold. Never one `witnessNameProblems` bars (check it against the bird's own name). Never a `U` sign or `egg_guarding`.
  - Record newly checked signs for S22.
  - **Held, not carried** (in the bird file and in `held-not-carried.json`, each with its quote): `egg_guarding` where sourced; `feeds_on_ground` without a "most of its food" quote; a name-barred sign it holds; anything the gate drops later.
- **Bird file:** every trait, clue and fact, with its value, source key, page (and archive copy) and a quote of at most 25 words.
- **Same commit:** a `citations.json` entry for every cited page. A `sources.json` row only for a new source.
- **Verify:**
  - `npm run content -- preview "<common name>" > $A/birds/<sis>-<slug>-preview.txt 2>&1` shows no `PROBLEM` and no `cite warn`;
  - the photo is looked at;
  - `$A/tools/ts.sh $A/tools/dealer-check.ts south-america 101 --universal $U --sim-range --audit $AUD > $A/birds/<sis>-<slug>-dealer.txt`. This is a `PREVIEW`: note its FAILs and AUDIT pairs in the bird file. Fix a FAIL now with a sourced trait if one exists; otherwise S20 judges it;
  - base checks; `npm test` shows Expected red only.
- **Cleanup:** delete raw pages; keep the text extracts.

- [x] S11 · **P1 · Hyacinth Macaw** (id 101). ADW has a full account. Its BirdLife capture predates its assessment, so it fails the test.
- [x] S12 · **P2 · Andean Cock-of-the-rock** (id 102).
  - The name check bars `climber`, `climbs_boulders`, `crevice_hider`, `eats_lichen`, `rests_by_waterfalls` and `sucker_mouth_tadpoles` ("rock"). Confirm it holds none; a sourced one goes on its held list.
  - Its id joins `SKIP` (ACOTR, F5).
  - `notPresent` (S7): BRA and CRI `uncertain` (park-lettering specks, "trace vs page").
  - Its assessment is from 2018: S1's latest-assessment result applies.
- [x] S13 · **P3 · Grey-breasted Mountain-toucan** (id 103). ADW has a full account.
  - The name check bars `above_tree_line`, `cold_streams`, `high_mountains` and `mountain_meadows`. `high_mountains` is held, not carried, with its elevation quote (F3).
  - Its id joins `SKIP` (GBMT).
  - Source what parts it from 85.
- [x] S14 · **P4 · Northern Screamer** (id 104). ADW is a stub.
  - It gets a `universal-except.json` `eggs_on_land` entry only with a quote that its nest floats or stands in water. If no source says so, no entry; record that in its bird file (F9).
- [x] S15 · **P5 · Giant Coot** (id 105).
  - `flightless` is withheld (adults are only "nearly" flightless). `swimmer` is held, with its quote (an open owner decision).
  - Its `eggs_on_land` except entry comes from its nesting quote (F9).
  - Note for the Summary: `travelOf` makes it fly when released.
  - A `size` near 2 kg needs two agreeing tier 1–2 sources.
  - Its BirdLife capture predates its assessment.
- [x] S16 · **P6 · Salvin's Curassow** (id 106). Part it from 81 (medium, mixed, one, forest) on sourced values. Note whether the preview deals it with 81.
- [x] S17 · **P7 · Long-wattled Umbrellabird** (id 107). ADW is a stub. A cotinga, like the cock-of-the-rock.
- [x] S18 · **P8 · Andean Guan** (id 108). Part it from 81 and Salvin's. Its BirdLife capture predates its assessment. `notPresent` (S10): CRI `uncertain` (border-line speck, "trace vs page").

**Ranges, analysis, review, docs, release prep, pre-PR**

- [x] S19 · **W11 · `ranges`, once** (F1, F7).
  - **Gate:** every profile step is done or left out, and `npm run content -- preview` prints no `PROBLEM`.
  1. Dev-write rules. Dev holds 88's 2026 rows since S6 (its 2017 rows if S6 refused). Run `$A/dev.sh npm run content -- ranges > $A/ranges-run.txt 2>&1`.
  2. `git diff db/content/animals > $A/ranges-diff.patch`.
     - Expect the new profiles and 88 (SWZ likely).
     - Anything else: find the cause first (specks, or the overlap on that code). A real change is kept, read against that animal's assessment, given its `notPresent` by the rule, and listed for the Summary. A CHL partner is one such case (F7).
  3. For each code the diff adds: its Country Occurrence reading, and any `notPresent` edits in the same commit (88's against its 2026 list). CHL is "traced, single holder" if it has one holder.
  4. Each bird's anchor must be in `range.countries` minus `notPresent`. Append the result to `ranges-run.txt` and the bird file. A missing anchor means leave the bird out and re-run steps 1–4 without it.
  5. `npm test > $A/s19-test.txt 2>&1` is fully green. `npm run content -- preview > $A/s19-preview.txt 2>&1` shows no `PROBLEM` and no `cite warn` for any profile.
  - **Verify:** step 5; base checks.

- [x] S20 · **W12 · Dealer check and audit, globe keys, bot, deals, sets, seed 7, South America's tiers, size bands** (F2–F6).
  - **Runs**, one at a time:
    - `$A/tools/ts.sh $A/tools/dealer-check.ts south-america 101 --universal $U --audit $AUD > $A/dealer-check.txt`
    - `$A/dev.sh ./scripts/db -v iucn=<shipped sis list>,22680945 -f $A/tools/overlap-game.sql > $A/globe-expect.txt` (read only). Add each bird's game continents, from `dealer-check.txt`, beside its keys.
    - `node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america,oceania > $A/balance-after.txt`, then `… --places world > $A/balance-after-world.txt`
    - `… --deals` with the same two place lists → `$A/deals-after.txt`, `$A/deals-after-world.txt`
    - `$A/tools/sets.sh sets africa asia north-america south-america oceania world > $A/sets-after.txt`, then `sets.sh check $A/sets-before.txt $A/sets-after.txt > $A/sets-check.txt` and `sets.sh check $A/sets-before-world.txt $A/sets-after.txt > $A/sets-check-world.txt`
    - `$A/tools/sets.sh replay africa 7 > $A/seed7-replay.txt` and `$A/tools/ts.sh $A/tools/seeds.ts africa 101 40 7 --amphibia > $A/seed7-prediction.txt`
    - `$A/tools/ts.sh $A/tools/seeds.ts south-america 101 2000 --skip-round1 $SKIP > $A/seeds-sa-preview.txt`, with `SKIP` re-checked against the final ids
    - `$A/tools/sets.sh bands south-america 101 > $A/sizeband-after.txt`
  - **Must show:** Verification's "Must show", from Bot through Size bands.
  - **Handling:**
    - **A bird FAILs:** first a sourced profile fix (a trait left out by mistake, or a sourced trait that splits it), then re-run. Otherwise leave it out (the last finished first) and re-run S19 and these runs.
    - **A gate entry whose mystery is a new bird** (id ≥ 101): drop the sign from that profile, and add it to its held list with `"note": "dropped by the gate"`. Re-run the dealer check, deals, sets, `npm test` and preview, in the same commit.
    - **Every other entry** ships under H34 = a. Its counts and shares per place go to S23.
    - **AUDIT pairs** are read in S21.
    - **A bot row changes** (Asia, North America or Oceania with no bird reaching it, or Africa differing from S6's after): it's a bug, not a bird's. Investigate and record it; fix it only if it's in Scope.
    - **Seed 7:** the replay and prediction value is recorded as Release 2.8's expected value. If C144, C320 or C390 is missed, apply AF F1's prediction steps.
  - **Verify:** base checks; `npm test` and preview if a profile changed.

- [x] S21 · **W13 · Content review** (DoD, Reviews; F4, F9).
  - An `architecture-reviewer` subagent writes `$A/content-review.md`, listing every mismatch it finds. It checks:
    - at least 2 traits per shipped bird, against the extracts in `$A/birds/`;
    - at least 1 trait per bird, re-read on its archive copy;
    - every `birdlife` item;
    - every dealt note in `dealer-check.txt` against the new birds;
    - every AUDIT pair (79–85) against `$NA/birds/<sis>-*.md`;
    - every `universal-except.json` entry against its quote;
    - profile 88's 2026 edits.
  - Fix each mismatch here (profile, `citations.json`, bird file), or split it into steps before S22.
  - **An AUDIT pair the NA bird file sources as held** (with a quote) gets a `held-not-carried.json` entry. If it lands on a new mystery's own note, that profile drops the sign. Otherwise it ships, listed.
  - Any trait, sign, held or except change re-runs S20's runs into `$A/s21-*.txt`, with S20's must-shows and handling.
  - **Verify:** base checks; `npm test` green; preview clean.

- [x] S22 · **W14 · Docs.**
  - **`docs/CONTENT_SOURCES.md`**, Birds:
    - the name bars ("rock", "mountain") and `high_mountains`'s false "no"s;
    - the newly checked reusable signs;
    - the `eggs_on_land` exception widened to "a nest that floats or stands in water, listed per bird with its quote" (F9);
    - South America's route results;
    - South America's gate counts in the false-no paragraph.
  - **`docs/SHAPEFILE_BEST_PRACTICES.md`**, Bird-specific notes:
    - South America's km/px outcomes;
    - **retracing a shipped bird on a newer map:** load it without a refresh; move `redList` and the range credit in the same commit; keep the old page's `citations.json` entries until the owner's build. The release reloads the old trace before its snapshot, which covers `range_traced`, and the live list names files by `redList.url`.
  - **`docs/research/birds-candidates.md`:**
    - `#### Outcome (mission cc-birds-south-america, …)` under South America, in OC's form: per bird, countries, trace vs page and decks; all-bird sets `<a> of <k>`, birds per set and the classes they share sets with; whether cracids, toucans and cotingas are dealt together; the gate counts;
    - the woodpecker's 2026 line under Africa, replacing "its map is awaited (H33)".
  - **`AGENTS.md`**, the Birds line: "…, Oceania (ids 93–100) and South America (ids 101–<100+n>)…".
  - **`CONTEXT.md`:** only for a new term. **`docs/CLUE_MATCH.md`:** re-read it, and change only what is now wrong.
  - **Verify:**
    - `rg -n 'South America \(ids 101' AGENTS.md` prints the line;
    - `rg -n 'map is awaited' docs/research/birds-candidates.md` prints nothing (unless S6 refused);
    - `git diff --stat` shows docs only;
    - base checks.

- [x] S23 · **W15 · Release prep: the snapshot covers `range_traced`; live file list, item draft, PR body** (F1, F11; Release).
  - **Tools:**
    - `content-hash.expr.sql` gets a 7th line, `range_traced <rows> <md5>`, over the non-generated columns.
    - `dev-snapshot.sql` copies `range_traced`. `dev-restore.sql` deletes and reloads it (with an explicit column list) before `\ir refresh.sql`.
    - `snapshot.sh` expects 7 lines and prints the `range_traced` one.
    - Checks RT1–RT6 → `$A/s23-tools-checks.txt`.
  - **Live file list:** `$A/tools/live-files.sh <commit>` prints one GeoJSON per profile on `<commit>` that credits `sources.iucn_range_traced`, named `distribution-map-T<iucnId>A<redList.url's last segment>.geojson`. Each must exist in `$TR`, or it exits non-zero (fail fast). Checks FL1–FL3.
  - **`$A/h-draft.md`**, in `$OCA/h40.md`'s form, with the DoD's Handoff content:
    - a fresh dump;
    - `git checkout main && git pull --ff-only && npm ci`, then the empty `git diff --stat <merge> HEAD -- db/content src/clueGame scripts/content.ts`. If it isn't empty, a newer bird mission has merged: stop and wait for its item;
    - the `/tmp` loop (`critter-vps:`) over the generated 22 + n files, with km² for every new or changed file (the woodpecker's from S6);
    - load lines for both of H40's states (F11). Superseded: NA's and Africa's 14 `replaced` (the woodpecker's now 2026), Oceania's 8 and the SA birds `replaced 0`. Picked up: all 22 older `replaced`, the SA birds `replaced 0`;
    - `npm run content -- build`;
    - both refreshes in one `-1` transaction, with `SET LOCAL statement_timeout = 0`;
    - `content -- check` and its exact line;
    - a South America seed and its birds;
    - "stop at the first refusal and paste the output";
    - 88's two 2017 citations, removable after this build.

    Placeholders: `<D>`, `<n>`, `<check line>`, `<SA seed and birds | not run: why>`, `<seeds tried>`, `<2.7 globe vs game>`, the gate's counts and shares, display faults (ACOTR and GBMT not measured; GC ambiguous), any superseded assessment, and H40's notes if superseded.

    "After your reply (agents)": the inputs check over the 22 + n ids. Then live reads `species` S, `clue_match_ranges` S, `range_traced` 22 + n.
  - **`$A/pr-body.md`:**
    - what changed;
    - per bird: traced, refused or left out, and trace vs page with km²;
    - the woodpecker's retrace, with Africa before and after;
    - the gate's entries and shares, and the AUDIT outcome;
    - E0 and `SKIP` (ACOTR and GBMT not measured);
    - South America's all-bird sets, and whether the cracids are dealt together;
    - the flightless-swimmer items;
    - no rehearsal build;
    - ending with the PR attribution line.
  - **Read the release tools through:** `snapshot.sh`, `restore.sh`, `dev-snapshot.sql`, `dev-restore.sql`, `dev-content-hash.sql`, `content-hash.expr.sql`, `refresh.sql`. Never run `snapshot.sh` or `restore.sh` before the release.
  - **Verify:**
    - RT and FL pass;
    - `rg -n 'missions/cc-birds-oceania|worktrees/cc-birds-oceania|/tmp/ccboc' $A/tools $A/dev.sh $A/live-ro.sh` prints nothing;
    - `bash -n` passes on `dev.sh`, `live-ro.sh`, `snapshot.sh`, `restore.sh` and `live-files.sh`;
    - `test ! -e $A/snapshot && test ! -e $A/release-state.txt`;
    - `dev-content-hash.sql` (read only) → `$A/s23-dev-hash-now.txt`: lines 1–6 equal `t0-hash-before.txt` (`species 100`);
    - base checks.

- [x] S24 · **W16 · Pre-PR checks: the full Verification** (the DoD's final-commit list).
  - Run `$A/tools/final-verify.sh s24`: the Final Verification block, `P=s24`. E2E E1 goes to `$A/e2e-s24/`.
  - Then copy `$A/e2e-baseline/report.json` to `$A/e2e-baseline-report.json` and delete `e2e-baseline/` (Disk).
  - **Must show:** every Verification item. E2E equals the Baseline, since dev's content and views are still `main`'s.
  - A path outside Scope in `$A/s24-diffstat.txt`: revert it, or record why it stays.
  - **Verify:** every must-show holds; `git status` is clean after the E2E.

- [x] S25 · **Code review fixes: Grey-breasted Mountain-toucan 103** (Astra code review MUST-FIX 2, 4, 5).
  - **`seed_spreader`:** drop the tag from the "fruit it carries in its bill falls to the ground" clue (keep the clue, untagged). The witness says "passing the seeds in its droppings"; no source here says so (the macaw's S11 reasoning). Record it under the bird file's "not taken".
  - **Nest:** the "No nest or egg of this bird has ever been described" clue is out of date. Source: Vogt, Bravo & Molina 2024, "Gray-breasted Mountain-Toucan *Andigena hypoglauca*, first nest record", *Revista Ecuatoriana de Ornitología* 10(1): 29–31, https://doi.org/10.18272/reo.v10i1.2598 (CC BY-NC 4.0; nest at Llaviucu, Azuay, southern Ecuador). Download its PDF (`https://revistas.usfq.edu.ec/index.php/reo/en/article/download/2598/3691/29669`) into a fresh folder under `$A/birds/`, `pdftotext` it to `22682055-grey-breasted-mountain-toucan-vogt-2024.txt`, and read the month, nest site and what adults brought. Replace the clue with what it records (`literature`, url = the DOI, a `citations.json` entry). If its dates contradict ADW's "June to November in Ecuador and Peru", reword that breeding clue to keep only what still holds (Colombia's window, and the record). Re-read `young` and `egg_guarding` only from quotes it gives. If the PDF can't be read: drop the "no nest" clue and add nothing from the abstract beyond "first nest found in southern Ecuador, 2024".
  - **Louse fact:** "the only known host" is false: Price & Weckstein 2005, *Zootaxa* 918, p. 13 (`Austrophilopterus andigenae`, type host *A. hypoglauca*; also ex *A. nigrirostris* and *A. laminirostris*, with *A. pacificus* synonymized). Reword the key_fact without "only" (for example, the louse was first described from this bird and also lives on two other mountain-toucans), cited `literature` to that paper, or drop it (2 key_facts stay).
  - **Verify:** `content -- preview` no PROBLEM, no cite warn; the toucan's dealer preview (no FAIL, gate ≥ 101 0); bird file updated; typecheck, lint, `npm test` exit 0.
- [x] S26 · **Code review fix: Hyacinth Macaw 101 `loud_calls`** (Astra code review MUST-FIX 3).
  - The macaw truly holds `loud_calls` (its assessment: "Loud, raucous croaking and screeching calls"), so South America set `[85,101,102,104,107]` shows it as not fitting: an unlisted false "no". S21 left it out only to keep S20's deals.
  - Find a source of tier ≤ 3 stating its calls carry far (the bar in `docs/CONTENT_SOURCES.md`, Birds), starting with Astra's London Zoo page (https://www.londonzoo.org/whats-here/animals/hyacinth-macaw, through Wayback if blocked). **Found:** add a behavior clue tagged `loud_calls` (name check clean), with its citation. **Not found:** add `loud_calls` to `$A/birds/held-not-carried.json` for 101 with the assessment's quote, so the dealer check lists the false "no".
  - **Verify:** preview clean; the macaw's dealer preview (no FAIL, gate ≥ 101 0); bird file's Signs updated; typecheck, lint exit 0.
- [x] S27 · **Re-run S21's checks after S25–S26.** Dealer check (birds 8 PASS, gate ≥ 101 0, listed and universal counts), bot (`--places south-america`, world), deals, sets, as S21 (`s27-*` files). Update every doc count that changed (`docs/CONTENT_SOURCES.md` SA false-no counts, `docs/research/birds-candidates.md` SA Outcome). **Verify:** each output saved; changes beyond SA/world traced to S25–S26; typecheck, lint, test exit 0.

**After S24** (the runner's rules, not steps):
1. The Astra code review fills `## Code review (Astra)`; its accepted MUST-FIX items become steps S25 and on.
2. The **Final unit** runs the block with `P=final` (`e2e-final/`), writes the Summary and sets `status: done`.
3. The **release** (Verification, Release procedure) files the live-steps item from `h-draft.md` at its step 4.

**Risks:** the Architecture's Open risks 1–8. Sessions: 24 steps, plus code review fixes, the Final unit and 1–3 release sessions: about 30.

## Verification

**E2E first.**
- Before the merge, dev has no `species` rows from 101, and S6 refreshes nothing. So E1 and E2 play `main`'s content on the branch's code, with no `src` change planned. They must equal the Baseline: seed 7, 1358/1358, mysteries Hairy Frog, Cuckoo Roller, Giant Pangolin, Okapi.
- The birds' content is proved offline: preview, `npm test`, the dealer check and audit, the bot, deals, sets, the seed-7 prediction and South America's tiers. E0 gives South America's "before".
- The birds' own E2E runs are E3 and E4, in the release, on the post-merge dev build.

| ID | Where | Env | Must show | Kept |
|---|---|---|---|---|
| E0 | S5, pre-birds dev | `E2E_PLACE=continent:south-america E2E_SEED=<s>` (round 1 deals DPDF, C144 met) | Read, not judged: DPDF at 320 px; every failing check (South America's "before"); SW1 over 4 rounds | `$A/e0-<s>-report.json`, `$A/e0-e2e-<s>.txt`, `$A/e0.md` |
| E1 | S24 | none (seed 7); then `npm run e2e:site` | exit 0, `1358/1358`, the Baseline's 4 mysteries; site test exit 0 | `$A/e2e-s24/`, `$A/s24-e2e.txt`, `$A/s24-e2e-site-report.json` |
| E2 | Final unit | as E1 | as E1 | **`$A/e2e-final/`** (report.json and screenshots): **the named artifact** |
| E3 | Release 2.8 | none (seed 7), post-merge build | strict, every check; the replay and prediction equal S20's value first | `$A/e2e-postmerge/seed7/`, `$A/postmerge-e2e-seed7*.txt` |
| E4 | Release 2.9 | `E2E_PLACE=continent:south-america E2E_SEED=<s>`, tier b then tier a from `$A/seeds-sa.txt` | a shipped bird is a mystery, every other failure is a coverage miss, skips only on their signatures | `$A/e2e-postmerge/sa-seed<s>/` (the run that counts); others `report.json` only |

**Reproduce:** `cd /srv/critter-ai/worktrees/cc-birds-south-america && git checkout <logged commit> && CHROME_PATH=$HOME/.local/bin/chrome-nosandbox [E2E_PLACE=… E2E_SEED=…] /srv/critter-ai/agent-state/missions/cc-birds-south-america/dev.sh npm run e2e:fresh`. For E3 and E4, dev must first be built from `D`. The same seed gives the same run, and it writes `e2e-artifacts/<run>/report.json` plus screenshots.

**Final Verification block** = `$A/tools/final-verify.sh <P>`, as repointed in S3 (statuses in `$A/$P-status.txt`). Three runs use it: S24 (`P=s24`), the Final unit (`P=final`) and Release 1 (`P=rel`). It runs, one at a time, from the worktree root:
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
npm run site:serve > /tmp/ccbsa-site-serve.log 2>&1 &     # port 3101 must be free first
CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:site > $A/$P-e2e-site.txt 2>&1; pkill -f 'http.server 3101'
#   cp e2e-artifacts/<run>-site/report.json $A/$P-e2e-site-report.json && rm -rf e2e-artifacts/<run>-site
DATABASE_URL=postgres://build@127.0.0.1:1/build NEXT_TELEMETRY_DISABLED=1 npm run build > $A/$P-build.txt 2>&1; rm -rf .next
node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america,oceania > $A/balance-$P.txt
node scripts/run-typescript.mjs scripts/balance-044.ts --places world > $A/balance-world-$P.txt
node scripts/run-typescript.mjs scripts/balance-044.ts --deals --places africa,asia,north-america,south-america,oceania > $A/deals-$P.txt
node scripts/run-typescript.mjs scripts/balance-044.ts --deals --places world > $A/deals-world-$P.txt
$A/tools/sets.sh sets africa asia north-america south-america oceania world > $A/sets-$P.txt
$A/tools/sets.sh check $A/sets-before.txt $A/sets-$P.txt > $A/sets-check-$P.txt
$A/tools/sets.sh check $A/sets-before-world.txt $A/sets-$P.txt > $A/sets-check-world-$P.txt
$A/tools/ts.sh $A/tools/dealer-check.ts south-america 101 --universal $U --audit $AUD > $A/dealer-check-$P.txt
$A/tools/sets.sh replay africa 7 > $A/seed7-replay-$P.txt
$A/tools/ts.sh $A/tools/seeds.ts africa 101 40 7 --amphibia > $A/seed7-prediction-$P.txt
$A/tools/ts.sh $A/tools/seeds.ts south-america 101 2000 --skip-round1 $SKIP > $A/seeds-sa-$P.txt
$A/tools/sets.sh bands south-america 101 > $A/sizeband-$P.txt
git diff --stat origin/main > $A/$P-diffstat.txt
```
**Must show.** Record each result in the Log; the final run's results go in the Summary, each with its file.
- **Exits:** typecheck, lint, `npm test`, `site:build`, `e2e:site` and `build` exit 0, with no Expected red left. `npm test` shows 339 pass + 1 todo, plus any tests an inserted step added.
- **Preview:** no `PROBLEM` and no `cite warn` for any profile.
- **E2E:** exit 0, `1358/1358` (explain any other count), seed 7, mysteries Hairy Frog, Cuckoo Roller, Giant Pangolin, Okapi.
- **Bot:**
  - `diff <(grep -E '^\| (asia|north-america|oceania) ' $A/balance-before.txt) <(grep -E '^\| (asia|north-america|oceania) ' $A/balance-$P.txt)` prints nothing. If a bird reaches North America, name it and compare.
  - `diff <(grep -E '^\| africa ' $A/t0-africa-after-balance.txt) <(grep -E '^\| africa ' $A/balance-$P.txt)` prints nothing.
  - South America (17, 12) careful 100% / ★★★ 92%, expert 92%, reader 64% → after.
  - `world` (`balance-before-world.txt`) → after.
- **Deals:**
  - `<k> of <k> decks tell all 5 apart`, in both files.
  - Africa 24 (or S6's after), Asia 16, North America 12 and Oceania 11 sets, as in `deals-before.txt`. South America 12 → its new count.
  - The new fingerprint, recorded. World compared with `deals-before-world.txt`.
- **Sets:**
  - `sets-check-$P.txt` and `sets-check-world-$P.txt` both say `RESULT PASS`.
  - South America's line: (17 + n)/(17 + n) seeds with a set, with all 17 older animals among them; all-bird sets `<a> of <k>` (Baseline 0 of 12); birds per set; the classes birds share sets with; whether the cracids (81, Salvin's, guan), toucans (85, mountain-toucan) and cotingas are dealt together.
- **Dealer check** (`dealer-check-$P.txt`):
  - `birds: <n> PASS of <n>`, each on South America with its anchor present and its decks recorded. No line reads `SIMULATED` or `PREVIEW`.
  - Gate `mystery id ≥ 101: 0`. Listed and universal entries are recorded with their shares per place (South America, Anywhere, and any other place a bird reaches): they ship under H34 = a.
  - The "universal denied" line lists every `universal-except.json` entry.
  - Every AUDIT pair was resolved in S21 (a held entry, or recorded as a true "no").
- **Globe:** `globe-expect.txt` (S20) holds every shipped bird and 88.
- **Seed 7:** the replay and prediction give S20's value (`7 90 55 29` unless S6 moved Africa's deal). C144, C320 and C390 are met; AmphibiaWeb hits seed 7.
- **South America's tiers:** record the tier b and tier a counts. If both are empty, Release 2.9 is "not run".
- **Size bands:** South America before (tiny 2, small 1, medium 6, large 7, none 1; split 0.648) → after.
- **Diffstat:** only these, plus this plan:
  - `db/content/animals/101-…` to `<100+n>-…`;
  - `88-ground-woodpecker.json`;
  - profiles `ranges` rewrote, with their `notPresent`;
  - `db/content/citations.json`, and `sources.json` if a source was added;
  - `docs/CONTENT_SOURCES.md`, `docs/SHAPEFILE_BEST_PRACTICES.md`, `docs/research/birds-candidates.md`, `AGENTS.md`, and `CONTEXT.md` if a term was added.
- **`P=final` only:**
  - If a number S22 wrote changed, update the docs and re-run typecheck and lint.
  - Fill `$A/pr-body.md` with the final numbers.
  - Write the Summary as the DoD lists it, with the cost from `mission usage cc-birds-south-america`. Include: the coot's open-decision items, the display faults, 81's and 85's missing records, the ADW lifespans on profiles 6, 10 and 68, and OC's pre-existing items.
  - Delete `e2e-s24/` once `e2e-final/` is written.

**Release procedure.** This is the runner's release unit (`Release: deploy`), not a step, and it may span sessions.
- **Base:** OC's procedure (`plans/2026-12-08-cc-birds-oceania.md`, Verification, "Release procedure", with S25's `CC_WT`), changed by this Architecture's Release.
- **Terms:** `n` = shipped SA birds, `S` = 100 + n, `D` = the deployed commit, `L` = live's species count read at step 0.
- **Record** every finished sub-step in `$A/release-state.txt` as `<UTC> <sub-step> <detail>`. A resumed session starts at the first sub-step with no line. Each 2.8 and 2.9 run gets its own line.
- **CI guard** before every dev write (2.2, 2.3, 2.5, 3).

0. **Preconditions:**
   - `## Code review (Astra)` is filled (or Skipped), and its steps are checked.
   - `dealer-check-final.txt` is recorded.
   - Re-read the handoff file. Read `L` with `$A/live-ro.sh` (read only): 92, or 100 if H40 ran.
   - H40 `done`: pick it up now (Conventions). H40 waiting with no reply: it is superseded at step 4.
1. **Merge and deploy:**
   - Rebase on `origin/main`, run `final-verify.sh rel`, push. `gh pr create --base main --body-file $A/pr-body.md` if there is no PR yet.
   - CI, per `~/.claude/CLAUDE.md`:
     - `check` must pass.
     - `e2e` is advice: one `gh run rerun <id> --failed`, then merge anyway, and say so in the PR, the Summary and `## Release`.
     - `no checks reported`: wait 30 s, up to five times. Still none: follow AF's H35 precedent (CI's steps run locally into `$A/rel-ci-local.txt`).
   - `gh pr merge <n> --merge`, then `deploy critter-connect > $A/postmerge-deploy.txt 2>&1`.
   - **Smoke** → `$A/postmerge-smoke.txt`:
     - critterconnect.org, play.critterconnect.org, `/explore/`, `/api/places/` and `/api/clue-game/pool/` return 200;
     - the site says `<S>` real animals and `<22 + n>` birds;
     - the live pool still has `L` species.
   - Record `merged <sha>`. Set `D=$(curl -s https://play.critterconnect.org/version.txt)`, check `git merge-base --is-ancestor <merge> $D`, and record `deployed <D>`.
   - **A failed deploy or smoke:** revert as `~/.claude/CLAUDE.md` says, write `Result: failed: <what>`, add a handoff item, and end `MISSION_BLOCKED`.
2. **The post-merge dev build, from `D`:**
   1. **CI on the merge push:** `gh run list -R kc0588615/phaser-june --commit <merge> --event push --json databaseId,status,conclusion`. If none is listed, wait 30 s, up to five times. Then `gh run watch <id>`; any conclusion is fine. Record it.
   2. **Back to pre-T0, then snapshot.** Only if `$A/snapshot/` doesn't exist; if it does, it is this release's: go on.
      - CI guard, then `$A/dev.sh npm run trace -- load $TR/$WP17.geojson --target phaser_june_dev > $A/postmerge-load-wp17.txt 2>&1` (skip it if S6 refused).
      - `$A/dev.sh ./scripts/db -1 -f $A/tools/refresh.sql`.
      - Check: `dev-content-hash.sql` lines 1–6 equal `t0-hash-before.txt`, and `traced-lines.sql`'s 22680945 lines equal `pre-t0-traced.txt`'s → `$A/postmerge-pre-t0-check.txt`. If not, it's a mission-tool problem: fix it and retry.
      - Then `$A/tools/snapshot.sh <merge> > $A/postmerge-snapshot.txt 2>&1` → `snapshot ok … (species 100)`, with 7 lines, `range_traced` among them.
   3. **Restore dry run:** CI guard, then `$A/tools/restore.sh > $A/postmerge-restore-dryrun.txt 2>&1` → `restore verified`.
   4. **What to build:**
      - If `git diff --quiet $D HEAD -- db src scripts`, build in place.
      - Otherwise `git worktree add --detach /tmp/ccbsa-D $D` (`node_modules` symlinked, `.env.local` copied in with mode 600; all removed after). Then run 2.5–2.9 there, with `export CC_WT=/tmp/ccbsa-D`, and `cd` back before 3 or 4.
      - Record the commit built and `CC_WT`.
   5. **Load, build and refresh:** CI guard. Load every file `$A/tools/live-files.sh $D` lists with `$A/dev.sh npm run trace -- load $TR/<file> --target phaser_june_dev`: 22 + n files, each replacing its existing rows (the woodpecker's back to 2026) → `$A/postmerge-loads.txt`. Then, back to back: `$A/dev.sh npm run content -- build > $A/postmerge-build.txt 2>&1 && $A/dev.sh ./scripts/db -1 -f $A/tools/refresh.sql > $A/postmerge-refresh.txt 2>&1`.
   6. **Check:** `$A/dev.sh npm run content -- check > $A/postmerge-check.txt 2>&1` → `Pool: <S> playable of <S> species, …` and `0 errors, 0 warnings.`
   7. **Globe vs game** (read only):
      - Each shipped bird's and 88's `clue_match_places` keys → `$A/postmerge-globe.txt`. They must equal `globe-expect.txt`; otherwise → 3.
      - `dealer-check.ts south-america 101 --universal $U --audit $AUD > $A/postmerge-dealer-check.txt`, on `D`, must equal `dealer-check-final.txt`; otherwise → 3.
      - Record the game continents beside the globe keys. A globe-vs-game difference goes in the item's "Globe vs game" line and the Summary. It is never a failure.
   8. **Seed 7 (E3):**
      - First, `sets.sh replay africa 7` and `seeds.ts africa 101 40 7 > $A/postmerge-seed7-prediction.txt` must give S20's value.
      - Then `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $A/dev.sh npm run e2e:fresh > $A/postmerge-e2e-seed7.txt 2>&1`: strict, exit 0, every check.
      - One re-run (`-try2`) is allowed only when the sole failure is board timing. Any other failure → 3.
   9. **The South America round (E4)**, at any n ≥ 1:
      - `seeds.ts south-america 101 2000 --skip-round1 $SKIP > $A/seeds-sa.txt` gives tier b and tier a, both filtered by C144.
      - Each run: `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox E2E_PLACE=continent:south-america E2E_SEED=<s> $A/dev.sh npm run e2e:fresh > $A/postmerge-e2e-sa<s>.txt 2>&1`. Judge it by OC's Architecture, Release 2.9, steps 2–5:
        - **Counts:** a shipped bird is a mystery, and every other failure is a coverage miss (H31's six paging checks, by name; the icon check only on its zero-mismatch signature). The first run that counts ends 2.9.
        - **Skip** (record it and try the next seed), only on these signatures:
          - the narrowed 320 px check: 5 initials shown, rows within 1 px, board ≥ 280 px, and every `fits: false` name on `SKIP`'s list (that id joins `SKIP` for the rest of the search);
          - H37's round-end notes gap;
          - a check that fails the same way in E0;
          - for a check E0 never reached, one that fails on the pre-birds commit by OC's label-probe method (a temporary edit, reverted);
          - a `flip.peeks` failure beside a photo-less animal (19, 47).

          A resume-fixture failure gets one re-run with another `E2E_RESUME_SEED`. The board-timing re-run applies here too.
        - **Real failure** → 3.
        - **Budget:** tier b's first 3 runs that aren't skipped, then tier a's; at most 10 runs in all, skips included. If none counts: keep the build (2.6–2.8 passed), record "South America round not run" with the seeds tried, and go to 4.
3. **Real failure** (the brief's one accepted stop):
   - **From 2.5 on:** CI guard, then `$A/tools/restore.sh > $A/postmerge-restore.txt 2>&1` → `restore verified`. That restores the 2017 trace, the 2017 content and the views refreshed from them (species 100). `traced-lines.sql`'s 22680945 lines must equal `pre-t0-traced.txt`'s. Record `restored`. Then a handoff item with the output, which also says any earlier bird live-steps item (H40 if waiting) is paused. No live-steps item. End `MISSION_BLOCKED`.
   - **In 2.1–2.4:** a mission-tool problem gets fixed, recorded and retried. If it can't be fixed: a handoff item and `MISSION_BLOCKED`.
   - **Not a stop:** a pre-existing failure, a test-script gap, or no seed counting.
4. **Live-steps item:**
   - Re-read H40.
   - Fill every placeholder in `$A/h-draft.md`: `D`, `n`, the 22 + n files from `live-files.sh $D` with km², the load lines for H40's state, the check line, the South America seed and its birds (or "not run"), the gate's counts and shares, display faults, globe vs game, 88's 2017 citations, and H40's notes if superseded.
   - File it as the next `H<n>`, with `Blocks: the birds in the live game (live keeps L animals until this runs; nothing is broken meanwhile)`.
   - In the same edit: if H40 is still waiting with no reply, set it `closed`, add "superseded by H<n> (mission cc-birds-south-america)", and move it under `## Closed`.
   - Record `H<n> written`.
- **Record under `## Release`:**
  - the merge, the deploy's last line, and the smoke;
  - the post-merge build: check line, globe, seed 7, and 2.9's seeds with the run that counted (or "not run");
  - `release-state.txt`, copied.

  Then `Result: done`, and a line in the PR and in the Summary.
- **Artifacts:** `release-state.txt`, `postmerge-*.txt`, `seeds-sa.txt`, `snapshot/`, and `e2e-postmerge/` (`seed7/` and the counted South America run in full; `report.json` only from the others).

**Disk** (3.1 GB free at planning):
- **E2E folders with screenshots:** at most two at a time.
  - `e2e-baseline/` stays until S24, then becomes `e2e-baseline-report.json`.
  - `e2e-s24/` is deleted once `e2e-final/` is written.
  - `e2e-final/` and `e2e-postmerge/` are kept for the release.
  - An inserted `src/` step's `e2e-sN/` replaces any older intermediate folder.
- **`report.json` only:** E0, `P=rel`, diagnostics, failed runs and the site test.
- **Clean up:** delete `e2e-artifacts/<run>/` after copying, `.next/` after each build, and raw pages once extracted.
- `df -h /` ≥ 1 GB before every E2E and build.

## Failure modes

Written before the code (owner's rule).
- **Repo code:** none is planned. An inserted code step appends its own failure modes here first, writes them as tests, and sees them fail.
- **Mission tools:** never committed. Each line below reads "what could go wrong → the recorded check that catches it". Each check runs before the tool's output is trusted.

**`overlap-game.sql` globe keys, `traced-lines.sql`, `final-verify.sh`** (S3 → `$A/s3-tools-checks.txt`):
- **GK1 · The keys follow another rule than the view's** (continent split, the 5 % / 5,000 km² line, ≥ vs >) → run over the 22 traced birds' sis **before S6** (after it, 88's rows are 2026 while its view row is 2017). Each id's printed keys must equal its `clue_match_places` keys. A difference fixes the tool, never the data.
- **GK2 · The added output changes the country rows** → OC's 8 birds' rows equal `$OCA/overlap-game-<sis>.txt`.
- **GK3 · It writes, or stops at the 60 s cap** → the file opens `BEGIN TRANSACTION READ ONLY; SET LOCAL statement_timeout = 0;` and ends `COMMIT;`, and GK1's run finishes. Record its time.
- **TL1 · `traced-lines.sql` isn't the doc's query, or writes** → its SELECT equals step 2b's `range_traced` line, it runs read only, and it prints 22 ids on today's dev.
- **FV1 · `final-verify.sh` is left on Oceania, or lists South America twice** → `rg -n 'oceania 93|seeds-oc|bands oceania|ccboc' $A/tools/final-verify.sh $A/tools/ts.sh` prints nothing; `:11 OC=oceania` and `replay africa 7` are kept; `bash -n` passes; `SKIP=__E0__` makes `seeds.ts` exit non-zero.

**`dealer-check.ts`** (S4 → `$A/s4-tools-checks.txt`):
- **DC0 · The new flags change today's output** → `dealer-check oceania 93 --universal $U` (no new flags; the default except file is `{}`) equals `$OCA/dealer-check-final.txt`, apart from a header line naming the except file.
- **SR1 · A simulated range reaches a verdict** → in `/tmp/ccbsa-sr` (detached HEAD, `node_modules` symlinked, `CC_WT=/tmp/ccbsa-sr`), remove `range` from 97. With `--sim-range`, 97 prints `SIMULATED` (AUS), anchor `simulated`, verdict `PREVIEW`, and its Oceania set and deck, and never `PASS`. Without the flag, it FAILs `oceania not among its continents`.
- **SR2 · It touches a bird that has a range** → in SR1's run, every other bird's lines equal those of the run without `--sim-range`.
- **SR3 · Two-code anchors read wrong** → with 99's `range` also removed, 99 gets both AUS and PNG.
- **AU1 · It misses a non-fitter** → `--audit $AUD` on today's profiles (`oceania 93`): for one Anywhere set holding both an NA and an OC bird, the AUDIT lines equal a hand count of the dealt notes that show 79–85 not fitting.
- **AU2 · It double-counts, or moves the gate** → no AUDIT line repeats a `FALSE-NO` or `UNIVERSAL-NO` line, and the gate's counts, shares and verdicts equal DC0's.
- **AU3 · It takes a non-bird or an unknown id** → `--audit 17` and `--audit 999` each exit non-zero, naming the id.
- **EX1 · An entry removes more than its one bird and sign** → with a `/tmp` except file holding 97 `eggs_on_land`, only 97's `eggs_on_land` universal lines drop against DC0 (counted by hand), and the "universal denied" line names it.
- **EX2 · Bad entries pass** → a sign not in `--universal`, a non-Aves sis, an unknown sign, and a quote over 25 words each exit non-zero, naming it.
- **EX3 · A missing except file reads as empty** → `--except /tmp/none.json` exits non-zero, naming it.

**`seeds.ts`** (code unchanged; S5):
- **SW1 · `south-america` replays a different deal from the game's** → in E0's report, each round's suspects and mystery equal those of `seeds.ts south-america 101 2000 <s>`.

**Snapshot, restore and hash with `range_traced`** (S23 → `$A/s23-tools-checks.txt`; proven for real by Release 2.3's dry run):
- **RT1 · The 7th line isn't stable** → `dev-content-hash.sql` (read only), run twice, prints the same 7 lines both times, and its `range_traced` row count equals `SELECT count(*) FROM range_traced`.
- **RT2 · `\copy` hits the generated `redlist_url`** → the snapshot and the restore name the non-generated columns explicitly; `rg -n redlist_url` in both files prints nothing.
- **RT3 · The views refresh before `range_traced` is back** → `\ir refresh.sql` comes after every `\copy` (read).
- **RT4 · `snapshot.sh` still expects 6 lines** → it checks 7, `range_traced` among them; `bash -n` passes.
- **RT5 · The id trigger blocks the reload** → `SELECT count(*) FROM iucn WHERE id_no IN (SELECT id_no FROM range_traced)` returns 0 (read only).
- **RT6 · 2.2 compares the 7th line with the 6-line `t0-hash-before.txt`** → 2.2 compares lines 1–6 only, plus 22680945's traced lines against `pre-t0-traced.txt`.

**Live file list** (S23):
- **FL1 · A glob over `traces/`** (it holds two woodpecker files) → the list is generated from the profiles. On HEAD it has 22 + n lines, and the woodpecker's is `A288369197` (`A118945926` if S6 refused).
- **FL2 · A missing file passes** → with `TR` pointed at an empty folder, it exits non-zero, naming the first file.
- **FL3 · Duplicates or order drift** → sorted by id, with one line per id.

**T0 discipline** (S6; recorded checks, no code):
- **T0a · A refresh or build slips in** → `t0-hash-after.txt` equals `t0-hash-before.txt`. S23 checks lines 1–6 again.
- **T0b · The load touches another id** → `t0-traced-after.txt` equals `pre-t0-traced.txt` on the 21 other ids.
- **AB · The mission stops before the merge with the 2026 rows on dev** → Conventions, Abandon.

## Code review (Astra)

Run 2026-12-08, `astra-review --code origin/main` (exit 0), at `a56625d4`.

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. `docs/SHAPEFILE_BEST_PRACTICES.md:125` — Park lettering survives as visible habitat on the cock-of-the-rock and mountain-toucan maps. It accounts for 14.5% of the toucan’s traced area. `notPresent` fixes country clues but leaves the polygons on screen. Correct and regression-check the traces, or omit the affected birds under the plan’s overlay rule.
2. `db/content/animals/103-grey-breasted-mountain-toucan.json:168` — The `seed_spreader` witness tells players the toucan spreads seeds mostly through droppings. Its cited clue describes fruit falling from its bill. Remove the tag or source the claimed mechanism, then rerun the dealer check.
3. `db/content/animals/101-hyacinth-macaw.json:122` — The `loud_calls` witness in South America set `[85,101,102,104,107]` rules out the macaw, although its calls carry up to a kilometre. Correct the sign assignment and rerun the check for false exclusions. [London Zoo species account](https://www.londonzoo.org/whats-here/animals/hyacinth-macaw)
4. `db/content/animals/103-grey-breasted-mountain-toucan.json:179` — A 2024 paper describes a nest observed in Ecuador in February, with adults bringing food in March. Replace the “no nest” claim and update the June–November breeding window at line 174. [First nest record](https://revistas.usfq.edu.ec/index.php/reo/en/article/view/2598)
5. `db/content/animals/103-grey-breasted-mountain-toucan.json:221` — The “only known host” claim is false. Researchers also recovered this louse from Black-billed and Plate-billed Mountain-toucans. Remove the exclusivity claim. [Taxonomic study, p. 13](https://www.mapress.com/zootaxa/2005f/zt00918.pdf#page=13)
6. `db/content/animals/108-andean-guan.json:104` — The `fruit_eater` witness says fruit is a main or favourite food. The cited inventory counts three fruit types and one flower, which establishes dietary variety but gives no feeding frequency or preference. Source the stronger claim or remove the tag.

SHOULD-CONSIDER:

1. `db/content/animals/101-hyacinth-macaw.json:54` — Cite the captive lifespan record directly. ADW labels 38.8 years a captive average, while AnAge documents the individual bird. [AnAge longevity record](https://genomics.senescence.info/species/entry.php?species=Anodorhynchus_hyacinthinus)
2. Confirm the merge base before opening the PR. I reviewed `agent/cc-birds-south-america` at `a56625d4` against local `origin/main` at `3fc1b3c3`. The read-only checkout blocked fetch, and the remote lookup failed.

## Release

- **Merge:** PR #98 (https://github.com/kc0588615/phaser-june/pull/98), CI `check` pass, `e2e` pass; merged `04284109302df33fc50b4874d4ed0cd9432bcf3e`. No rebase needed (`origin/main` `3fc1b3c3` already in the branch). `final-verify.sh rel`: all exits 0, = final (`$A/rel-status.txt`; E2E seed 7 1358/1358).
- **Deploy:** `deploy: live at https://critterconnect.org` (last line, `$A/postmerge-deploy.txt`); `version.txt` = `04284109`.
- **Smoke** (`$A/postmerge-smoke.txt`): critterconnect.org, play., `/explore/`, `/api/places/`, `/api/clue-game/pool/` all 200; site "108 real animals", "30 birds"; live pool 92 species (= L, until H41).
- **Post-merge dev build** (in place: db/src/scripts at HEAD = D): merge-push CI run 48151072248 success; dev back to pre-T0 (2017 woodpecker load, refresh, hash = `t0-hash-before`, 22680945 = `pre-t0-traced`); snapshot ok (species 100, 7 lines); restore dry run verified; 30 loads each `replaced 1` (woodpecker 589,031 km², 2026); build + refresh exit 0; `content -- check`: `Pool: 108 playable of 108 species, 4978 clues (3799 deductive), 698 facts.` `0 errors, 0 warnings.`
- **Globe vs game:** `clue_match_places` keys = `globe-expect.txt` for 101–108 and 88 (`$A/postmerge-globe.txt`; SA place 26 animals); dealer check on D = `dealer-check-final.txt`; globe = game for all 9.
- **Seed 7 (E3):** replay and prediction `7 90 55 29`; strict E2E exit 0, 1358/1358 (`$A/e2e-postmerge/seed7/`).
- **South America (E4):** seed 93 (tier b, first tried) counted: strict exit 0, 1580/1580; mysteries Andean Bear, Giant Coot (escaped), Andean Cock-of-the-rock, Hyacinth Macaw (`$A/e2e-postmerge/sa-seed93/`). No skip, no fault met. Oceania seed 199 replay unchanged (`96 95 98 94`).
- **Handoff:** H41 (live: 30 trace loads + production content build); H40 superseded and closed in the same edit.
- `release-state.txt`:

```
2026-12-08 19:36 0 preconditions: astra code review filled, S25-S27 checked; dealer-check-final recorded; L=92 (live species 92, ranges 92, traced 14); H40 waiting, no reply -> superseded at 4; origin/main 3fc1b3c3 = merge-base
2026-12-08 20:01 1 rel-verify: all exits 0 (rel-status.txt), test 339/0/1 todo, E2E seed 7 1358/1358, bot/deals/sets/dealer/seeds/bands = final; no rebase needed (origin/main 3fc1b3c3 ancestor)
2026-12-08 20:02 1 pr: #98 opened; CI run 48148953992
2026-12-08 20:12 1 merged 04284109302df33fc50b4874d4ed0cd9432bcf3e (CI check pass, e2e pass)
2026-12-08T20:14:05Z 1 deployed 04284109302df33fc50b4874d4ed0cd9432bcf3e (deploy: live at https://critterconnect.org); smoke 5x200, site 108 real animals/30 birds, live pool 92 (= L)
2026-12-08 20:23 2.1 CI push run 48151072248 completed success (check, e2e)
2026-12-08 20:24 2.2 pre-T0: wp17 loaded (replaced 1, 769486 km²), refresh ok, hash 1-6 = t0-hash-before, 22680945 = pre-t0-traced (postmerge-pre-t0-check.txt)
2026-12-08 20:24 2.2 snapshot ok (species 100, 7 lines, range_traced 30 c9e7ac58)
2026-12-08 20:25 2.3 restore verified (dry run, postmerge-restore-dryrun.txt)
2026-12-08 20:25 2.4 build in place: git diff 04284109302df33fc50b4874d4ed0cd9432bcf3e HEAD -- db src scripts empty; built commit = HEAD 87176743 (tree of db/src/scripts = D); CC_WT unset
2026-12-08 20:26 2.5 loads: 30 files, each replaced 1 (22680945 589031 km², 2026) -> postmerge-loads.txt
2026-12-08 20:27 2.5 build+refresh rc 0 (species 108, clues 4978, facts 698)
2026-12-08 20:27 2.6 check: Pool: 108 playable of 108 species, 4978 clues (3799 deductive), 698 facts. 0 errors, 0 warnings.
2026-12-08 20:27 2.7 globe = globe-expect (9 ids; SA place 26 animals); dealer-check on D = dealer-check-final; globe vs game equal for all 9
2026-12-08 20:39 2.8 seed 7: replay+prediction 7 90 55 29 (= final); e2e strict exit 0, 1358/1358 (e2e-postmerge/seed7/)
2026-12-08 20:51 2.9 SA seed 93 (tier b #1): exit 0, 1580/1580 strict; mysteries Andean Bear, Giant Coot (escaped), Andean Cock-of-the-rock, Hyacinth Macaw; counted (e2e-postmerge/sa-seed93/); seeds tried: 93
2026-12-08 20:52 4 H41 written (live-steps: 30 loads, build, check line 108, SA seed 93, OC seed 199 re-checked 96 95 98 94); H40 superseded -> Closed, same edit
```

Result: done

## Decisions

- **S1 · `accessed` for every SA `sources.iucn_range_traced` citation: 2026-12-07** (the brief: Danby saved the PNGs that day; the files' mtime, 2026-12-08 03:31–03:32 UTC, is the copy onto the VPS).
- **S1 · `origin/main` = `3fc1b3c3`** at S1's fetch: no finding to re-check.
- **S1 · Cock-of-the-rock: the 2018 assessment is the latest, not superseded** (Crossref newest A130267257, DataCite 0, no warning on the page). The "newer assessment" branch (AF's rule, newer-map item) doesn't apply; no item filed. Its assessment has no Range Description or Habitat and Ecology prose: habitats from the Appendix table only (F8: thin sources; P2 reads its BirdLife `/details`).
- **S1 · F8 corrected: the umbrellabird's BirdLife copy fails the same-assessment test** (`/details` 2023-09-29 shows 2016 VU A2cd+3cd+4cd; `/text` 2023-12-07 predates the 2023-1 publication; CDX has no later old-layout capture). Cross-check only. Its assessment's own ecology text carries leks, one egg and forest use. SA1 results: macaw FAIL (as F8), cock-of-the-rock PASS, toucan PASS, umbrellabird FAIL.
- **S2 · Salvin's Curassow and Andean Guan: "Native, Extant (breeding)" rows counted as resident** for the anchor test (map legend EXTANT (RESIDENT), habitat rows Season Resident, Not a Migrant; Africa's S1 precedent for the 2017 woodpecker).
- **S2 · Andean Guan: Argentina is `Extant & Origin Uncertain (breeding)`**: an ARG overlap at S10 gets its own status (`notPresent` `uncertain`), never a plain keep.
- **S2 · Nests (F9):** Northern Screamer's assessment says "The nest is a large mass of marsh vegetation built up from the water" → P4 adds its `eggs_on_land` except entry with that quote. Giant Coot's assessment has no prose (nor its BirdLife copy, FAIL): P5 needs another tier 1–2 source for its entry, or no entry. Salvin's, guan: no nest text, no entry needed.
- **S2 · SA2 BirdLife same-assessment:** screamer PASS, Salvin's PASS, coot FAIL, guan FAIL (= F8). All four PNG assessments are the latest (Crossref + DataCite 0). No PDF item, no newer-map item.
- **S2 · Profile 88 vs 2026:** no clue or fact contradicted (the uncited items hold under 2026; "old, empty buildings" stays on its 2017 citation). S6 changes `redList` year/url (+ `notPresent` by its step 5), the range credit and its citation, and adds `"elevation": [0, 2100]` (2026 gives both limits).
- **S3 · `U` unchanged** (`toothless,eggs_on_land,stands_on_hind_legs,walks_upright,wings`): `git diff d8d13f82 HEAD -- src/clueGame/signs.ts` is empty.
- **S3 · Paging thresholds unchanged:** C144 5, C320 7, C390 10, re-read over 19 reports (OC's 10 listed, OC's 8 kept game reports, SA baseline; `s3-thresholds.txt`). OC's `e2e-baseline/report.json` is kept as `e2e-baseline-report.json`.
- **S3 · Globe keys tool:** `overlap-game.sql` gains a 2nd result (`globe_key`, `on_globe`) by the view's `areas`/`lives_in` rule; the view's place floor (≥ 2 playable species) isn't applied (a place property). GK1 equal on all 22 traced birds (25 keys), GK2 equal on OC's 8.
- **S4 · `--sim-range` simulates from the anchor only** (`birds-candidates.md` or `--anchor`; country names from `regions.ts`, no realms: realms aren't askable). A bird with no range and no anchor isn't simulated and fails as before. A simulated bird's set lines and verdict read `PREVIEW`; the tally reads `k PASS, m PREVIEW of n`; exit 0 when nothing FAILs (a PREVIEW is never counted as PASS).
- **S4 · SR2 read against the real-range run** (DC0): the literal no-flag run in the SR tree differs on other birds' Oceania sets only because 97 leaves the Oceania pool without a range (a pool effect, not the flag). Against DC0 every other bird's lines are equal.
- **S4 · An except entry also drops any universal sign implying it** (holding the implier would imply the excepted sign); listed in the "universal denied" line as `excepted (<sign>; <source>: "<quote>")`. Entries are checked by `readHeld` plus "sign in `--universal`".
- **S4 · `--audit` ids must be Aves profiles** (any id, not only < firstId). AUDIT lines come after FALSE-NO and UNIVERSAL-NO in the same else-chain, so never repeat them; the pair summary prints per (suspect, sign) its notes, places and how many are on a bird's own mystery. Today's profiles (`oceania 93`): 184 AUDIT notes, 38 pairs, all Anywhere (input for W13's read, not a verdict).
- **S5 · E0 seed 7; `SKIP`'s E0 part is none.** `--want-round1 9` gave 451 seeds; seed 7 (first) meets C144 (14 ≥ 5). SA seed 7 on pre-birds dev: exit 0, 1546/1546; DPDF fits at 320 px (rows 42 ×6, board 320×300). So South America's "before" is all pass, and `SKIP` = ACOTR's and GBMT's ids only (S12, S13); `final-verify.sh:10` holds `__S12_S13__`, which `seeds.ts` refuses until filled. SW1 4/4. Thresholds unchanged over 20 reports. The place header's `animals: 18` (pool 17) is the same +1 the Baseline's Africa report shows (35 vs 34): not new (`$A/e0.md`).
- **S6 · Woodpecker 2026 map traced and loaded on dev; profile 88 on 2026** (not refused): 589,031 km², one part (2017: 769,486), inliers 0.90, rms 0.78 px; overlay right (Karoo gap a hole, NE lobe ends near Pretoria). Sidecar read from the PNG: `Extant (resident)` #D48D00, citation `BirdLife International 2006`, 100 km bar. Load with no refresh: T0a (6 hash lines equal) and T0b (21 other ids equal) pass.
- **S6 · 88's countries unchanged, no `notPresent`:** ZAF 555,138 and LSO 30,107 km² pass the line, SWZ 3,669 km² under it but listed (Native, Extant (resident)); no NAM or MOZ overlap. Anchor ZAF passes.
- **S6 · 88's edits:** `redList` year 2026 and url A288369197; `elevation` [0, 2100]; range credit A288369197 with its new `citations.json` entry (`accessed` 2026-12-08). Both 2017 entries kept (Fable M1). The optional road-cuttings reword not taken (2026 is silent on buildings, not contradicting).
- **S6 · Africa after = Africa before** (balance, sets, seed-7 replay identical; deals differ only in the timing line, fingerprint `bb21df58` both; traits unchanged, so no second dealer check). S20's Africa baseline = Baseline's rows; seed 7 unchanged.
- **S6 · H33 closed** (moved under Closed with a Picked-up line).
- **S7 · Hyacinth Macaw placed and right:** 738,660 km², 8 parts, inliers 0.582 (the hatched Possibly Extinct block hides inland borders; coasts and BOL/PRY borders fit, RMS 0.83 px). BRA (anchor), BOL pass; PRY 3,652 km² under the line but listed. No `notPresent`.
- **S7 · Andean Cock-of-the-rock placed; park-lettering specks accepted by the country rule, not a leave-out.** The three Andean strips are right (inliers 0.828), but 64 specks (≈12,800 km², 4.7 %) sit on pale grey-green park lettering, which unblends as faint #D48D00 over water. It is the docs' known lettering limit (the Klipspringer, the parrot's AUS park symbol), and shipped traces carry up to 83 parts (not checked for lettering), so a tracer fix could change shipped maps, which the re-trace rule then reverts. So: no fix this mission. BRA 5,872 km² (specks only, passes the line) and CRI 62 km² → `notPresent` `uncertain` at P2 ("trace vs page"); VEN 4,481 km² under the line, listed. The view keeps 4 speck parts ≥ 0.05 deg² (two BRA dots show on its range map): Summary item, with a tracer follow-up (an ink rule for pale park lettering, re-tracing every shipped map).
- **S8 · Grey-breasted Mountain-toucan placed and right; park-lettering specks handled as S7's:** 87,331 km², 103 parts, inliers 0.728, RMS 0.82 px; the Extant fragments sit right inside the Possibly Extant strip (not kept), anchors ECU and PER kept. ≈50 speck parts (≈12,700 km², 14.5 %) on park lettering east of the Andes (Pacaya-Samiria, Alto Purús, Manu, Madidi, Pico da Neblina, Rondônia). PER, COL, ECU pass the line (listed); BRA 3,582, BOL 1,131, VEN 56 km² under the line, not listed → `notPresent` `uncertain` at P3. Five speck parts ≥ 0.05 deg² stay on the range map (Summary item, same tracer follow-up as S7).
- **S8 · Northern Screamer placed and right:** 114,055 km², 10 parts, inliers 0.868, RMS 1.72 px; coast, Gulf of Urabá and Lake Maracaibo fit. COL (anchor) and VEN pass, both listed. PAN 20 km² = 7 specks on Darién park lettering (under the line, not listed) → `notPresent` `uncertain` at P4; `continent:north-america` 20 km², not on globe, so North America's rows are unaffected.
- **S9 · Giant Coot placed and right:** 535,083 km², 32 parts, inliers 0.899, RMS 0.67 px; the altiplano band and the NW Argentina dot (Catamarca, 1,218 km²) as on the map; 30 specks (903 km², each < 100 km², dropped by the view) on yungas/park lettering, all inside countries the band covers. BOL, PER (anchors), CHL, ARG pass the line, all listed: no `notPresent`. CHL is "traced, single holder" (no older profile holds it; F7).
- **S9 · Salvin's Curassow placed and right** (the inland-frame risk didn't happen): 490,098 km², 1 part, inliers 0.850, RMS 1.08 px; borders on the basemap's. PER (anchor), COL, ECU pass, all listed: no `notPresent`. Shares COL, ECU with 81 (81 has no PER).
- **S10 · Long-wattled Umbrellabird placed and right:** 34,541 km², 4 parts (the Pacific-slope strip, Mache-Chindul, Quevedo, the south blob by Loja), inliers 0.675, RMS 1.47 px; `Possibly Extant` (#8A4566) not kept, as designed. ECU (anchor) and COL pass the line (1,727 km², 5 % of a small range), both listed: no `notPresent`. The expected PER speck didn't happen (the south blob stops north of the border).
- **S10 · Andean Guan placed and right:** 368,211 km², 4 parts (Santa Marta; Eastern Andes, Mérida and the Central/Western fork to southern Ecuador; Peru–Bolivia strip), inliers 0.665, RMS 0.82 px. PER, ECU (anchors), COL, BOL, VEN pass, all listed. CRI 39 km² = one speck on the map's CRI–PAN border lines (no fill on the PNG) → `notPresent` `uncertain` at P8 ("trace vs page"); `continent:north-america` 39 km², not on globe, so North America's rows are unaffected. ARG (Extant & Origin Uncertain) listed, not traced: no overlap, nothing to add.
- **S10 · `n` = 8:** all eight SA birds are placed on readable assessments, anchors present, none left out. Expected counts: species 108 (100 + 8), `range_traced` 30 ids (22 + 8; 22680945 on its 2026 map).
- **S11 · Hyacinth Macaw = id 101** (iucn 2025 + ADW full account; BirdLife fails, not cited). Traits: size small (ADW 1,200–1,700 g, clear of the 2 kg edge zone), diet mixed (snails), day, lifespan long (38.8 y captive), young one; `social` out (ADW pairs vs groups), `trees` out (feeds mostly on the ground but roosts and nests in trees). Habitats = the table (caatinga not added as shrubland). Elevation [0, 800]. Carried `bare_face`, `face_markings`, `fruit_eater`.
- **S11 · Macaw's `feeds_on_ground` held, not carried:** its own note, dealt on its own mystery, showed the Malleefowl and the Ground Woodpecker (held, not carried) as not fitting; dropped by the rule (Oceania's native-hen and lyrebird precedent). Its 2 listed false "no"s on mysteries 80 and 82 (Anywhere, 0.4 % of rounds) ship (H34 = a). `egg_guarding` held too. `seed_spreader` not held (it cracks the nuts; Palm Cockatoo precedent).
- **S12 · Andean Cock-of-the-rock = id 102, on open papers and NGO pages** (assessment 2018 has no ecology prose; ADW stub; no All About Birds capture). Sources: `iucn`; `literature` Luy & Bigio 1994 and Rodríguez-Ferraro & Azpiroz 2005 (Ornitol. Neotrop., no DOI: SORA PDF + Wayback); `ngo` American Bird Conservancy and World Land Trust pages (Save Page Now copies). Traits: diet mixed (mainly fruit, young fed small vertebrates), young one (usually two eggs); `size` out (no tier 1–2 mass; San Diego Zoo's 200–220 g is tier 3 and covers both *Rupicola* species), activity, social (lek vs solitary foraging; Raggiana precedent), trees, lifespan out. Carried `fruit_eater`, `seed_spreader`, `feather_crest`; holds none of the six "rock"-barred signs; `egg_guarding` held. `notPresent` BRA, CRI `uncertain` (S7).
- **S12 · `SKIP` = 102 so far** (`final-verify.sh:10` `102,__S13__`; S13 adds GBMT's id).
- **S13 · Grey-breasted Mountain-toucan = id 103** (iucn 2023 + ADW full account, Naymick 2008 + Remsen et al. 1993, The Condor, DOI 10.2307/1369399). Traits: size small (ADW 244–370 g), trees yes ("arboreal, spending most time in tree canopies"); activity, social (alone/pairs/≤ 6), young (no nest or egg record), lifespan (toucans as a group only) out. Carried `bare_face`, `often_in_trees`, `fruit_eater`, `seed_spreader`. Elevation [2000, 3650]; habitats 1.9 only. `notPresent` BRA, BOL, VEN `uncertain` (S8).
- **S13 · Toucan's `diet` left out:** Remsen's 14 stomachs held fruit only, but ADW adds "animals may be fed to the young". `plants` needs no animal food named; `mixed` would rest on a "may". Not settled, so out (leave out rather than guess). Effect: no recorded trait parts it from 85 (both small, trees yes); in the preview they meet only in the world set, parted by `region:central-america`. No FAIL.
- **S13 · Toucan's `seed_spreader` carried** on ADW's "disperses seeds" (fruit dropped from its bill): the meaning's "mostly by … droppings" is the usual way, not a condition. `high_mountains` held, not carried (F3, name-barred "mountain"); no `egg_guarding` (no nest record).
- **S13 · `SKIP` = 102,103** (`final-verify.sh:10` filled; `seeds.ts` no longer refuses).
- **S14 · Northern Screamer = id 104** (iucn 2023 + BirdLife factsheet (PASS; **first profile citing `birdlife`**: its Identification section, absent from the assessment) + Renjifo et al. 2016 *Libro rojo de aves de Colombia* II as `literature` (no DOI; MinAmbiente PDF, Wayback same digest)). Traits: diet plants ("exclusively vegetarian"), young few (2–7); `size` out (no readable tier 1–3 mass), activity, social (alone/pairs/≤ 12, populations to 50), trees, lifespan out. Carried `shallow_wetlands`, `feather_crest`, `throat_patch`, `face_markings`, `loud_calls` ("one of the loudest birds in the world"). Not `grazer` (aquatic plants, also Cecropia), not `leg_spurs` (wing spurs). Nothing held; `egg_guarding` unsourced. `notPresent` PAN `uncertain` (S8).
- **S14 · F9 except entry filed:** `universal-except.json` `22679726` `eggs_on_land` on the assessment's "nest … built up from the water"; the dealer check shows it excepted. Universal false "no"s 4 in SA (screamer in the frog/armadillo/tamandua set, 2.9 % of rounds; H34 = a, S20 judges).
- **S15 · Giant Coot = id 105, on McFarlane 1975 (The Condor, DOI 10.2307/1366228, SORA via Wayback), Chile's MMA RCE-15 species sheet (`government`) and Richard & Contreras 2010 (Bol. Chil. Ornitol., `literature`, no DOI)** (assessment 2025 has no prose; ADW stub; BirdLife FAIL). Traits: diet plants (MMA "Herbívora"; McFarlane plants only; Wikipedia's chick prey cites BoW, unreadable), young few (3–4 eggs), trees no ("muy acuática"); `size` out (only MMA's tier-3 2–2.5 kg, on the 2 kg edge; F8 needs two tier 1–2), activity, social (gregarious mid-lake vs territorial pairs), lifespan out. Carried `high_mountains`, `territorial`, `red_eyes`. `flightless` withheld (brief); `swimmer` and `egg_guarding` held, not carried. No `notPresent`.
- **S15 · F9 except entry filed for the coot on a tier 2 source:** McFarlane: nests are "non-floating" heaps that "rest directly on the bottom", "farther offshore than the aquatic plant beds" → `universal-except.json` `22692943` `eggs_on_land` (S2's "needs another tier 1–2 source" met). Dealer check shows it excepted.
- **S15 · SA universal false "no" share 2.9 % → 6.4 %** (9 notes, 7/110 rounds): the coot joins two sets with tooth-less/upright mammals and amphibians ([9,10,36,78,105], [9,36,52,76,105]). Sim-range preview only; H34 = a; S20 judges on real ranges.
- **S16 · Salvin's Curassow = id 106, on Santamaría & Franco 2000 (Wilson Bull. 112(4), DOI-checked; BioStor archive.org copy, CC BY-NC 3.0) and Ogilvie-Grant 1893 (Cat. Birds Brit. Mus. 22 p. 487, BHL scan; plumage only)** besides the 2024 assessment. BirdLife PASS but adds nothing (no Identification section): not cited. Wikipedia lines all cite BoW: not cited. The 1893 catalogue is cited as `literature` like the roller's Rand 1936 archive.org scan (colours, crest and tail tip only). Traits: diet mixed (70 % fruit + "invertebrates and vertebrates"), young one (two eggs), social pairs ("pairs all year round", S&F agrees); `size` out (no tier 1–2 mass; Wikipedia's 3,100 g cites BoW), activity, trees, lifespan, elevation (upper only) out. Carried `fruit_eater`, `feather_crest`, `white_tail_tip`. No `notPresent`.
- **S16 · Parting from 81:** 106 has social pairs and `white_tail_tip`, lowland moist forest only; 81 has size medium and three more forest kinds; both diet mixed, young one, `feather_crest`, `fruit_eater`. The preview deals 106 with 81 on Anywhere only ([80,81,82,96,106], parted by region:central-america), not in South America (sim-range anchor PER; S20 re-checks on real ranges, which share COL, ECU).
- **S16 · `feeds_on_ground` held, not carried** (S&F "food was obtained primarily from the forest floor"): carried, its own note on its own mystery showed the Malleefowl (held) not fitting; dropped by the macaw's rule. Listed false "no" 2 → 4, all on older mysteries 80 and 82 (Anywhere, 1.9 % of rounds; H34 = a, ship listed).
- **S17 · Long-wattled Umbrellabird = id 107, on four open tier-2 papers** besides the 2023 assessment (ADW stub, BirdLife FAIL, Wikipedia BoW-cited): Jahn et al. 1999 and Karubian et al. 2003 (Bird Conserv. Int., free cambridge.org PDFs, Save Page Now copies byte-identical), Karubian et al. 2012 (Biotropica, DOI key, Wayback copy of the author's page) and Greeney et al. 2006 (Ornitol. Neotrop., SORA Wayback). Traits: diet mixed (palm nuts + insects, frogs, lizards), young one, trees yes (Jahn "inhabits the canopy and mid-storey level"); `size` out (no tier 1–2 mass), activity, social (male leks vs solitary females; the cock-of-the-rock's rule), lifespan out. Elevation [80, 1900]; habitats 1.6, 1.9 (artificial skipped). Carried `often_in_trees`, `feather_crest`, `loud_calls`, `fruit_eater`, `seed_spreader`; `egg_guarding` held. No `notPresent`.
- **S17 · Umbrellabird's `loud_calls` carried** on Jahn's "deep far-carrying and prolonged boooh" calls; the assessment's "Generally silent, but displaying males grunt" describes the low grunts, not the boooh, so no conflict. Clue texts keep "wattle" (its defining feature; clue text isn't name-checked, only witness sentences, as the Tomato Frog's and Pancake Tortoise's clues).
- **S18 · Andean Guan = id 108, on four open sources besides the 2024 assessment (no prose; ADW stub; BirdLife FAIL):** Castillo-Figueroa & Collazos-González 2020 (Ornithology Research, DOI; closed, **cited by its abstract only**, Springer page Save Page Now; the Pesquet's Parrot abstract precedent), Muñoz & Kattan 2007 (Ornitol. Neotrop. cracid diet review, Wayback PDF), Blake 1955 (Fieldiana Zool., BHL DOI, archive.org scan), Ogilvie-Grant 1893 (same scan as 106; its shared `cite` widened to "pp. 487–493"), plus Birds of Bolivia's species account as `ngo` (tier 3, Wayback). Traits: young few (abstract: "clutch size consisted of three"; Wikipedia's uncited "single egg" is tier 4), trees yes (BoB "Arboreal", the `trees` rule's own word); `size` (no tier 1–2 mass; BirdLife's 706 g FAIL), diet (4 recorded items only, all plant, but army-ant following reported on secondary sites: not `plants` on that), social (groups mainly outside breeding), activity, lifespan out. Elevation [430, 4270]; habitat 1.9 only. Carried `high_mountains`, `often_in_trees`, `fruit_eater`; nothing held. `notPresent` CRI `uncertain` (S10).
- **S18 · Relatives (brief Notes):** the preview deals the guan with Great Curassow (81) in South America and with 81 and Salvin's (106) on Anywhere; it parts from both on young:few (81, 106 young one). Universal false "no" 9 → 11 (the guan in the frog set [9,76,104,105,108], `eggs_on_land`; SA 7.2 % of rounds; H34 = a, ships listed). Listed false "no" 4 unchanged.
- **S19 · `ranges` diff = the 8 new profiles + Darwin's Frog (03), not 88.** The frog gains CHL: the coot is now Chile's 2nd holder, so the two-animal rule keeps it for both (F7's "CHL partner"). Its 2018 assessment's Country Occurrence: "Native, Extant (resident): Argentina (Neuquén, Rio Negro); Chile (Aisén)" → listed, no `notPresent`; kept (it had `countries: []` before). Summary item: Darwin's Frog now has a country, hence a region and continent trait. Profile 88 unchanged: SWZ listed but under the line (as S6). Macaw drops PRY (under the line); coot keeps CHL (2 holders now, not "single holder").
- **S20 · `SKIP` re-checked = 102,103** (102 cock-of-the-rock, 103 mountain-toucan on the final ids; no leave-out, no renumbering). `final-verify.sh:10` unchanged.
- **S20 · Darwin's Frog (3) joins South America's pool** through S19's CHL gain (before: CHL single holder, no countries kept for it on SA). So SA = 17 older + Darwin's Frog + 8 birds = 26, not 17 + n. `sets.sh check` still counts the 17 older animals (all in ≥ 1 set). Not a bot bug: a real `ranges` result, listed for the Summary.
- **S20 · Gate entries ship under H34 = a:** gate `mystery id ≥ 101: 0`. Listed 4 false "no" (Anywhere, mysteries 80, 82 on `feeds_on_ground` via Malleefowl and Salvin's; 6/540 = 1.1 % of rounds). Universal 14 (SA, frog sets with 85, 104, 105: `toothless`, `eggs_on_land`; 7/130 = 5.4 % of rounds); 0 on Anywhere. To S23.
- **S20 · No bot row changed outside SA and world:** Asia, North America, Oceania equal `balance-before.txt`; Africa equals `t0-africa-after-balance.txt`. No bird reaches North America (NA overlaps 20–62 km² all under line; globe = game for all 9 ids).
- **S20 · Seed 7 expected value for Release 2.8: `7 90 55 29`** (replay and prediction; C144 22, C320 yes, C390 26; AmphibiaWeb hits seed 7). Unchanged from T0.
- **S21 · Content review (Fable, `$A/content-review.md`): 14 mismatches, all fixed; no trait value, `redList`, habitats, elevation, `notPresent` or size band wrong.** Wording: 101 clue 1, 102 fact 4, 103 fact 0, 105 clue 14 and `trees` note, 106 clues 12, 23, 26, 108 fact 2. Citations: ABC key `/bird/` → `/birds/` (301), Libro Rojo `cite` → the account authors (Zuluaga-Bonilla & Umaña 2016). M2 (macaw's assessment states "Loud, raucous" calls): record corrected, no clue added (keeps deals).
- **S21 · No profile cites `birdlife` after all:** the screamer's 7 Identification/Voice clues are in its assessment capture, so they cite `iucn`; `sources.birdlife` and its citations.json key removed. S22's docs must not say the screamer is the first `birdlife` profile.
- **S21 · AUDIT: 34 pairs, 2 held (a), 14 correct "no" (b), 18 unsourced (c).** Held: 85 Keel-billed Toucan `face_markings` (ADW "bright yellow bib and cheeks") and 81 Great Curassow `face_markings` (females' barred head, as NA held the quail's male-only face). 85's landed on 101's and 104's own notes, so both drop `face_markings` (gate rule; held, "dropped by the gate"); `bare_face`, `throat_patch` stay. Listed false "no" 4 → 8, all on older mysteries (Anywhere 8/540 = 1.5 %: 81 on 80, 82; 101 on 80, 99), ship under H34 = a; gate ≥ 101 0. To S23.
- **S21 · `loud_calls` evenness (review Note 4):** the screamer carries it on "one of the loudest birds in the world"; the macaw, cock-of-the-rock and coot were refused for lack of a "carries far" quote. Kept as is; S22 adds one doc line on what `loud_calls` needs.
- **S22 · Docs: `CONTEXT.md` and `docs/CLUE_MATCH.md` unchanged** (no new term; CLUE_MATCH has no bird counts or continent lists now wrong). `high_mountains`'s false "no"s via the toucan: 0 dealt (S21 check); written as such. Great Curassow's `high_mountains` AUDIT pair is a true "no" (lowland, S21 (b)), not documented as a false "no".

- **S23 · Only one of 88's 2017 citations is removable after the owner's build:** `…/118945926#geographic-range` (the old range credit). The page entry `…/118945926` stays, since the road-cuttings clue still cites it (S6 kept that clue; 2026 is silent on buildings). The plan's "both removable" (W15, Release 4) is corrected in `h-draft.md`.
- **S23 · `live-files.sh` prints `<id> <file>`** (the id shows the sort, FL3); Release 4 takes the second column. The hash's 7th line hashes `ROW(<non-generated columns>)`, the same list the snapshot and restore copy; its CSV round trip was proven on a scratch local database (dropped), not on dev.

- **Code review (Astra), accepted: MUST-FIX 2, 3, 4, 5 → S25–S27.** Checked before accepting: 2, the `seed_spreader` witness says droppings, the cited ADW clue says fruit falls from the bill (the macaw's S11 reason); 3, the assessment says "Loud", and S21's reason to skip it (keep S20's deals) isn't one; 4, the 2024 paper's abstract: "The first nest of Gray-breasted Mountain-Toucan … is described", Llaviucu, Azuay; 5, Zootaxa 918 p. 13 lists *A. andigenae* also ex *A. nigrirostris* and *A. laminirostris*.
- **Code review (Astra), rejected: MUST-FIX 1 (park-lettering specks).** S7/S8's decision stands: the real ranges are right on both overlays, the speck countries are in `notPresent`, no game rule reads range area (`area_km2` is display only), and most specks fall under the view's 0.05 deg² floor. A tracer ink rule would change shipped maps, so it needs a mission that re-traces and compares every one (SHAPEFILE, known limit). The leave-out rule is a visibly wrong overlay, not stray specks. The few dots left on the two range maps go in the Summary as a known limit.
- **Code review (Astra), rejected: MUST-FIX 6 (Andean Guan `fruit_eater`).** The meaning is "Fruit is a main or favorite part of its food": Muñoz & Kattan 2007 Table 2 gives 75 % of its recorded food items as fruit, and Birds of Bolivia says it congregates "especially in fruiting trees". That makes fruit its main recorded food; no source names another main food.
- **S25 · Toucan breeding clue drops "June to November in Ecuador and Peru"** (Vogt 2024: an active Ecuador nest in February, "contrary to previous breeding records in June-November for Ecuador"); Peru's window goes with it, since ADW gives it only jointly with Ecuador. **Louse fact kept, reworded** (not dropped): Price & Weckstein 2005 states the type host and the two other hosts directly.
- **Code review (Astra), SHOULD-CONSIDER:** 1 (cite AnAge for the macaw's 39-year captive record) to the Summary for the owner; 2 (merge base) is the release's rebase on `origin/main`.
## Log

- 2026-12-08 12:37 UTC: Baseline. Mission folder and tools set up from Oceania; typecheck, lint, unit (339 + 1 todo), bot, deals, sets, E2E seed 7 1358/1358 all pass; dev = main (100), live 92.
- 2026-12-08 14:10 UTC: Architecture (architect). F1 woodpecker retrace must refresh dev views + move 88's credit same unit (restore hash); F2 SA birds fill all-bird sets, no Range split; F3 mountain-toucan name bars `high_mountains`; F4 held file lacks 81/85; F5 320 px initials. Design only; no DB or repo writes besides the plan.
- 2026-12-08 13:00 UTC: Fable review (architecture-reviewer): APPROVE WITH CHANGES. MUST-FIX 1 keep 88's 2017 citations.json entries (live still cites them until Danby's build); MUST-FIX 2 H40 pickup check expects 22680945 + staged SA ids to differ on dev, never reload 2017 file. 5 SHOULD-CONSIDER. Read-only; no DB writes.
- 2026-12-08 13:01 UTC: Astra review: APPROVE WITH CHANGES. MUST-FIX: 1 rollback must restore 88's 2017 trace+credit+views together (pre-T0 state); 2 keep 2017 citations (= Fable 1); 3 H40 check vs its own frozen inputs (≈ Fable 2); 4 release 2.7 globe keys from continent geometry, not W11. 2 SHOULD-CONSIDER. Plan-only.
- 2026-12-08 13:09 UTC: Gemini review: APPROVE WITH CHANGES. MUST-FIX: 1 dealer-check blind to SA before W11 (no range → no continents) and never lists 81/85 non-fitters; 2 floating-nest Giant Coot vs universal eggs_on_land; 3 region:central-america never askable in SA (zero Range splits). 5 SHOULD-CONSIDER. Plan-only.
- 2026-12-08 14:45 UTC: Revision (architect): all 9 MUST-FIX taken, none rejected. 88 keeps 2017 citations; H40 pickup vs `pre-t0-traced.txt`; T0 no dev refresh, release 2.2 reloads 2017 before snapshot (rollback consistent); 2.7 globe keys from view's continent rule; dealer-check `--sim-range`/`--audit 79–85`/`--except` (coot; game already right); SA zero Range splits, 81 lacks 4 traits. 11 SHOULD-CONSIDER taken. Plan-only.
- 2026-12-08 13:36 UTC: Steps (planner): 24 steps S1–S24 in the architecture's unit order (W0a, W0b, W0c split in two (S3, S4), E0, T0, T1–T4, P1–P8, W11–W16), plus Verification (E0–E4, the Final Verification block, the Release procedure, Disk) and Failure modes (GK, TL, FV, DC, SR, AU, EX, SW1, RT, FL, T0a/b, AB). Plan-only.
- 2026-12-08 13:43 UTC: S1. SA1 assessments all readable (macaw from an existing Nov `/pdf` capture; cock-of-the-rock, toucan, umbrellabird by Save Page Now); each PNG's assessment is the latest (Crossref + DataCite); BirdLife same-assessment: cock-of-the-rock, toucan PASS; macaw, umbrellabird FAIL (F8 had the umbrellabird as passing). No item filed. 4 bird files in `$A/birds/`; probes saved. typecheck, lint exit 0.
- 2026-12-08 13:50 UTC: S2. SA2 assessments read by Save Page Now (captures 20261208134501–134620), all latest (Crossref + DataCite 0); BirdLife: screamer, Salvin's PASS; coot, guan FAIL. Screamer nest stands in water (except entry at P4); coot nest unsourced. Woodpecker 2026 record from the citations.json archive + diff list vs 88 (only redList, range credit, elevation; no clue contradicted). 5 bird files. typecheck, lint exit 0.
- 2026-12-08 13:55 UTC: S3. Tools repointed (`ts.sh`, `final-verify.sh` by F10, `SKIP=__E0__`); thresholds confirmed (5/7/10, 19 reports); held file = OC's, except `{}`; `traced-lines.sql`; `overlap-game.sql` globe keys. GK1 (25 keys = view), GK2 (OC 8 equal), GK3 (read only, 15 s), TL1, FV1 pass (`s3-tools-checks.txt`). Live 92/14/92. typecheck, lint exit 0.
- 2026-12-08 13:58 UTC: S4. `dealer-check.ts` gains `--sim-range` (anchor as in-memory range, PREVIEW), `--audit` (non-fitting audited suspects, outside gate) and `--except` (default `universal-except.json`). DC0, SR1–SR3, AU1–AU3, EX1–EX3 pass (`s4-tools-checks.txt`, outputs `s4-checks/`); SR worktree removed; tool tsc-clean. typecheck, lint exit 0.
- 2026-12-08 14:12 UTC: S5. E0: SA seed 7 (round 1 deals DPDF, C144 met) on pre-birds dev, exit 0, 1546/1546; DPDF fits at 320 px → `SKIP` E0 part none; SW1 4/4; thresholds 5/7/10 unchanged (20 reports). `e0.md`, `e0-7-report.json`. typecheck, lint exit 0.
- 2026-12-08 14:19 UTC: S6. Woodpecker 2026 map traced (589,031 km², 1 part, overlay right), loaded on dev with no refresh: T0a, T0b pass. Countries ZAF, LSO, SWZ (listed, under line), no notPresent. 88 → 2026 (redList, elevation 0–2100, range credit + citation; 2017 entries kept). Africa before = after. H33 closed. preview clean; typecheck, lint, test (339 + 1 todo) exit 0.
- 2026-12-08 14:30 UTC: S7. Macaw traced (738,660 km², 8 parts, overlay right; BRA, BOL, PRY listed; no notPresent) and cock-of-the-rock (270,480 km², 3 strips right + 64 park-lettering specks; BRA 5,872 and CRI 62 km² → notPresent uncertain at P2); sidecars written, both loaded on dev with no refresh, overlaps saved. typecheck, lint exit 0.
- 2026-12-08 14:28 UTC: S8. Toucan traced (87,331 km², fragments right, ≈12,700 km² park-lettering specks; BRA/BOL/VEN → notPresent uncertain at P3) and screamer (114,055 km², right; PAN 20 km² Darién lettering → notPresent uncertain at P4); sidecars written, both loaded on dev with no refresh, overlaps saved. typecheck, lint exit 0.
- 2026-12-08 14:40 UTC: S9. Coot traced (535,083 km², band + NW Argentina dot right, 903 km² lettering specks in covered countries; BOL/PER/CHL/ARG listed, no notPresent, CHL single holder) and Salvin's (490,098 km², 1 part, right; PER/COL/ECU listed, no notPresent); sidecars written, both loaded on dev with no refresh, overlaps saved. typecheck, lint exit 0.
- 2026-12-08 14:35 UTC: S10. Umbrellabird traced (34,541 km², 4 parts, right; ECU/COL listed, no notPresent, no PER speck) and guan (368,211 km², 4 parts, right; PER/ECU/COL/BOL/VEN listed; CRI 39 km² border-line speck → notPresent uncertain at P8, NA rows unaffected); sidecars written, both loaded on dev with no refresh, overlaps saved. n = 8. typecheck, lint exit 0.
- 2026-12-08 14:41 UTC: S11. Hyacinth Macaw profile 101 (iucn 2025, ADW full; 22 clues, 5 facts; size small, mixed, day, long, one; social, trees out) + 3 citations; photo looked at; `feeds_on_ground` dropped from its own note after the dealer preview (false "no" on its own mystery) → held list with `egg_guarding`. Preview clean; dealer PREVIEW, no FAIL, listed false "no" on own mystery 0. typecheck, lint exit 0; test 338 pass, 1 fail = Expected red (macaw Range clue).
- 2026-12-08 14:51 UTC: S12. Andean Cock-of-the-rock profile 102 (iucn 2018 + 2 Ornitol. Neotrop. papers + ABC/WLT pages; 23 clues, 5 facts; diet mixed, young one; size, activity, social, trees, lifespan out) + 6 citations; photo looked at; notPresent BRA, CRI uncertain; no rock-barred sign held; egg_guarding held. Preview clean; dealer PREVIEW, no FAIL, listed false "no" 2 (unchanged, none on mystery ≥ 101). SKIP 102. typecheck, lint exit 0; test 338 pass, 1 fail = Expected red (macaw, cock-of-the-rock Range lines).
- 2026-12-08 14:57 UTC: S13. Grey-breasted Mountain-toucan profile 103 (iucn 2023 + ADW full + Remsen 1993 stomach table; 26 clues, 5 facts; size small, trees yes; diet out (fruit-only data vs ADW's hedged "animals may be fed to the young"), activity, social, young, lifespan out) + 4 citations; photo looked at; notPresent BRA, BOL, VEN uncertain; high_mountains held. Preview clean; dealer PREVIEW, no FAIL, listed false "no" 2 unchanged (none on ≥ 101), universal 6 (toothless, SA 2.0 %). SKIP 102,103. typecheck, lint exit 0; test 338 pass, 1 fail = Expected red (101–103 Range lines).
- 2026-12-08 15:05 UTC: S14. Northern Screamer profile 104 (iucn 2023 + BirdLife Identification + Libro Rojo Colombia 2016; 22 clues, 5 facts; diet plants, young few; size, activity, social, trees, lifespan out) + 4 citations; photo looked at; notPresent PAN uncertain; eggs_on_land except entry (floating nest). Preview clean; dealer PREVIEW, no FAIL, listed false "no" 2 unchanged (none on ≥ 101), universal 4 (SA 2.9 %). typecheck, lint exit 0; test 338 pass, 1 fail = Expected red (101–104 Range lines).
- 2026-12-08 15:13 UTC: S15. Giant Coot profile 105 (iucn 2025 + McFarlane 1975 Condor + MMA RCE-15 sheet + Richard & Contreras 2010; 29 clues, 5 facts; diet plants, young few, trees no; size/activity/social/lifespan out) + 5 citations; photo looked at; eggs_on_land except (nest rests on lake bottom offshore); swimmer, egg_guarding held. Preview clean; dealer PREVIEW, no FAIL, listed false "no" 2 unchanged, universal 9 (SA 6.4 %). typecheck, lint exit 0; test 338 pass, 1 fail = Expected red (101–105 Range lines).
- 2026-12-08 15:21 UTC: S16. Salvin's Curassow profile 106 (iucn 2024 + Santamaría & Franco 2000 Wilson Bull. + Ogilvie-Grant 1893 catalogue; 27 clues, 5 facts; diet mixed, young one, social pairs; size/activity/trees/lifespan out) + 4 citations; photo looked at; no notPresent; feeds_on_ground dropped from own note (false "no" on own mystery via Malleefowl) → held. Preview clean; dealer PREVIEW, no FAIL; dealt with 81 on Anywhere only; listed false "no" 4 (older 80/82 mysteries, 1.9 %), universal 9 (SA 6.1 %). typecheck, lint exit 0; test 338 pass, 1 fail = Expected red (101–106 Range lines).
- 2026-12-08 15:30 UTC: S17. Long-wattled Umbrellabird profile 107 (iucn 2023 + Jahn 1999 + Karubian 2003, 2012 + Greeney 2006; 26 clues, 5 facts; diet mixed, young one, trees yes; size/activity/social/lifespan out) + 6 citations; photo looked at; no notPresent; egg_guarding held. Preview clean; dealer PREVIEW, no FAIL; SA set all birds (85,101,102,105,107); listed false "no" 4 unchanged (none on ≥ 101), universal 9 (SA 5.8 %). typecheck, lint exit 0; test 338 pass, 1 fail = Expected red (101–107 Range lines).
- 2026-12-08 17:15 UTC: S18. Andean Guan profile 108 (iucn 2024 + Castillo-Figueroa 2020 abstract + Muñoz & Kattan 2007 + Blake 1955 + Ogilvie-Grant 1893 + Birds of Bolivia ngo; 17 clues, 6 facts; young few, trees yes; size/diet/social/activity/lifespan out) + 6 citations (OG cite widened); photo looked at; notPresent CRI uncertain. Preview clean; dealer PREVIEW, no FAIL; dealt with 81 (SA) and 81+106 (Anywhere), parted by young:few; listed false "no" 4 unchanged, universal 11 (SA 7.2 %). typecheck, lint exit 0; test 338 pass, 1 fail = Expected red (Range lines), 1 todo.
- 2026-12-08 17:35 UTC: S19. `content -- ranges` on dev (CI guard clear, 1 m 58 s): diff = 101–108 + Darwin's Frog gains CHL (coot 2nd holder; IUCN lists Chile, kept); 88 unchanged (SWZ under line). All 8 anchors present (`ranges-run.txt`, bird files). test fully green (339 pass, 0 fail, 1 todo); preview no PROBLEM, no cite warn; typecheck, lint exit 0.
- 2026-12-08 17:55 UTC: S20. Dealer check: birds 8 PASS of 8, gate ≥ 101 0, no SIMULATED/PREVIEW, listed 4 (Anywhere 1.1 %), universal 14 (SA 5.4 %), 34 AUDIT pairs for S21. Globe keys (`globe-expect.txt`) = game continents for 101–108 and 88. Bot: Asia/NA/OC = before, Africa = T0 after; SA (26, 18 sets) careful 99 % / ★★★ 82 %, expert 87 %, reader 57 % (was 100/92, 92, 64); world (108) careful 98/80. Deals 81/81 (SA 12 → 18 sets), fingerprint 13f105b9 → cdeaa8d0; world 72/72, 070e4bd9 → 44cfaafb. Sets check PASS both; SA 26/26 with a set, all-bird 7 of 18, birds mixed with frogs/toad (#1, #2) and frogs + armadillo (#11); cracids 81+108, 106+108 together, 81+106 not on SA; toucans 85+103 never; cotingas 102+107 together. Seed 7 `7 90 55 29`. SA tiers b 727, a 983 (SKIP 102,103). Size bands 17 (tiny 2, small 1, medium 6, large 7, none 1; 0.648) → 26 (tiny 3, small 3, medium 6, large 7, none 7; 0.715). typecheck, lint exit 0.
- 2026-12-08 18:07 UTC: S21. Content review (Fable): 14 mismatches fixed (8 wordings, 2 citations, screamer `birdlife` → `iucn`, 3 record quotes); AUDIT 2 held (85, 81 `face_markings`) → 101, 104 drop `face_markings` by the gate. Re-runs `s21-*`: dealer 8 PASS, gate ≥ 101 0, listed 8 (Anywhere 1.5 %), universal 14; bot only SA/world ±1; deals, sets, seed 7, bands = S20. typecheck, lint, test (339/0/1 todo), preview clean.
- 2026-12-08 18:10 UTC: S22. Docs: CONTENT_SOURCES Birds (rock/mountain name bars + toucan's held `high_mountains`, newly checked signs `white_tail_tip`/`shallow_wetlands`/`high_mountains`, `loud_calls` needs "carries far", `eggs_on_land` exception widened, SA route results + routes paragraph, SA false-no counts + audit); SHAPEFILE (SA km/px, park-lettering limit, retracing a shipped bird on a newer map); birds-candidates (SA Outcome, woodpecker 2026 line + row 88); AGENTS.md Birds line 101–108. rg checks pass; diff docs only; typecheck, lint exit 0.
- 2026-12-08 18:15 UTC: S23. Release tools cover `range_traced` (hash 7th line, snapshot copy, restore delete + reload by column list before refresh, `snapshot.sh` expects 7); `live-files.sh` (30 files on HEAD, woodpecker A288369197; 22 on origin/main); `h-draft.md` (both H40 variants, km², 30-file loop) and `pr-body.md` drafted. RT1–RT6, FL1–FL3 pass (round trip on a scratch db: hash equal); no Oceania paths; bash -n ok; no snapshot/release-state; dev hash lines 1–6 = t0-hash-before. typecheck, lint exit 0.
- 2026-12-08 18:41 UTC: S24. `final-verify.sh s24`: all exits 0 (`s24-status.txt`); test 339/0/1 todo (C9 known limit, as Baseline); preview 0 PROBLEM/cite warn; E2E seed 7 1358/1358, mysteries Hairy Frog, Cuckoo Roller, Giant Pangolin, Okapi = Baseline (`e2e-s24/`); site 444/444; build ok. Bot Asia/NA/OC = before, Africa = T0 after, SA + world = S21; deals, sets (PASS both), dealer (0 SIMULATED/PREVIEW), seed 7 `7 90 55 29`, SA tiers b 727 / a 983, bands all = S21 (deals differ only in timing lines). Diffstat in Scope (03 = `ranges` rewrite). `e2e-baseline/` → `e2e-baseline-report.json`. git status clean.
- 2026-12-08 18:48 UTC: Code review (Astra): APPROVE WITH CHANGES, 6 MUST-FIX. Accepted 2–5 (toucan `seed_spreader`, nest record 2024, louse host; macaw `loud_calls`), sources checked; rejected 1 (park-lettering specks, S7/S8) and 6 (guan `fruit_eater` holds). Steps S25–S27 added. Plan-only.
- 2026-12-08 18:51 UTC: S25. Toucan 103: `seed_spreader` untagged (not taken); Vogt 2024 PDF read (nest 7 Feb 2022 Llaviuco, ~12 m in a decaying tree, pair brought fruit 5 Mar) → nest clue replaced (`literature`), breeding clue keeps Colombia only (Feb Ecuador record contradicts Jun–Nov); louse key_fact reworded from Price & Weckstein 2005 p. 13 (type host, also 2 other *Andigena*); 2 citations. young, egg_guarding unchanged. Preview clean; dealer 8 PASS, gate ≥ 101 0, listed/universal = S24; typecheck, lint, test (339/0/1 todo) exit 0.
- 2026-12-08 18:56 UTC: S26. Macaw 101 `loud_calls` carried: London Zoo (ZSL, `ngo`) via Wayback 20261027173156, "They can be heard up to a kilometre away" → new behavior clue + citation; CONTENT_SOURCES `loud_calls` line updated (macaw now carries it). Preview clean; dealer 8 PASS, gate ≥ 101 0, listed 8, universal 14 (= S25); new AUDIT pairs (85, turkey, amazon on 101's mystery) = S21 audit (c). typecheck, lint, test exit 0.
- 2026-12-08 19:09 UTC: S27. Re-ran S21's checks (`s27-*`): dealer 8 PASS, gate ≥ 101 0, listed 8 (Anywhere 1.5 %), universal 14 (SA 5.4 %), AUDIT 113 → 119 notes, still 32 pairs (new notes = macaw `loud_calls` on 101's mystery, S21 audit (c)); bot only SA/world ±1 pt (SA careful 99 / ★★★ 82 %, expert 88 %, reader 57 %); Asia/NA/OC/Africa = S24; deals = S24 but timing; sets PASS both, = S24; seed 7 and SA tiers = S24 (chips 101 2 → 3, 103 4 → 3); bands = S24. Docs: birds-candidates SA Outcome notes (umbrellabird set + `loud_calls`, mountain-toucan − `seed_spreader`); CONTENT_SOURCES counts unchanged. typecheck, lint, test (339/0/1 todo) exit 0.
- 2026-12-08 19:45 UTC: Final unit. `final-verify.sh final` on `7d9fa241`: all exits 0 (`final-status.txt`), git status clean before/after; test 339/0/1 todo; preview 0 PROBLEM/cite warn; E2E seed 7 1358/1358, Baseline mysteries (`e2e-final/`, named artifact); site 444/444; build ok. Bot, deals, sets (PASS both), dealer (8 PASS, gate 0, listed 8, universal 14), seed 7, SA tiers, bands = S27; AS/NA/OC = before, AF = T0 after. No doc number changed. `pr-body.md` filled; Summary written; `e2e-s24/` deleted. status: done.
- 2026-12-08 20:55 UTC: Release. P=rel all pass; PR #98 CI check+e2e pass; merged `04284109`, deployed, smoke pass (108 animals/30 birds on site, live pool 92); dev built from D: Pool 108/108, 0/0; globe = expect; seed 7 1358/1358; SA seed 93 counted 1580/1580 (coot, cock-of-the-rock, macaw mysteries); H41 filed, H40 superseded. Result: done.

## Summary

**Shipped (content and docs only, no code):** 8 South America birds, ids 101–108 (Hyacinth Macaw, Andean Cock-of-the-rock, Grey-breasted Mountain-toucan, Northern Screamer, Giant Coot, Salvin's Curassow, Long-wattled Umbrellabird, Andean Guan), all traced from their Red List maps, none left out; plus the Ground Woodpecker (88, Africa) moved to its 2026 assessment and map (H33 closed). South America goes from 17 animals to 26 (the 8 birds and Darwin's Frog, below). `citations.json` +38; `sources.json` unchanged; docs `CONTENT_SOURCES.md`, `SHAPEFILE_BEST_PRACTICES.md`, `birds-candidates.md` (SA Outcome), `AGENTS.md`. Per-bird sources, traces, overlays, country checks: `$A/birds/`; `ranges` diff `$A/ranges-diff.patch`; PR body `$A/pr-body.md`.

**Per bird** (traced km²; countries = range minus `notPresent`; traits carried; sources besides each one's IUCN assessment):
- 101 Hyacinth Macaw (VU 2025): 738,660; BOL, BRA (PRY listed, under the line). size small, diet mixed, day, lifespan long, young one. ADW full account; London Zoo (`loud_calls`).
- 102 Andean Cock-of-the-rock (LC 2018): 270,480; BOL, COL, ECU, PER; BRA and CRI park-lettering specks → `notPresent` `uncertain`. diet mixed, young one. Luy & Bigio 1994, Rodríguez-Ferraro & Azpiroz 2005 (Ornitol. Neotrop.); ABC and WLT pages.
- 103 Grey-breasted Mountain-toucan (LC 2023): 87,331; COL, ECU, PER; BRA, BOL, VEN specks → `notPresent` `uncertain`. size small, trees yes; diet left out (fruit-only stomachs vs ADW's "may" feed animals). ADW; Remsen 1993; Vogt 2024 (first nest); Price & Weckstein 2005 (louse).
- 104 Northern Screamer (LC 2023): 114,055; COL, VEN; PAN 20 km² Darién lettering → `notPresent` `uncertain`. diet plants, young few. Libro Rojo Colombia 2016. `eggs_on_land` excepted (nest built up from the water).
- 105 Giant Coot (LC 2025): 535,083; ARG, BOL, CHL, PER. diet plants, young few, trees no. McFarlane 1975 (Condor), Chile MMA sheet, Richard & Contreras 2010. `eggs_on_land` excepted (offshore nests).
- 106 Salvin's Curassow (LC 2024): 490,098; COL, ECU, PER. diet mixed, young one, social pairs. Santamaría & Franco 2000 (Wilson Bull.), Ogilvie-Grant 1893.
- 107 Long-wattled Umbrellabird (VU 2023): 34,541; COL, ECU. diet mixed, young one, trees yes. Jahn 1999, Karubian 2003 and 2012, Greeney 2006.
- 108 Andean Guan (LC 2024): 368,211; BOL, COL, ECU, PER, VEN; CRI 39 km² border speck → `notPresent` `uncertain`; ARG listed (origin uncertain), not traced. young few, trees yes. Castillo-Figueroa 2020 (abstract), Muñoz & Kattan 2007, Blake 1955, Ogilvie-Grant 1893, Birds of Bolivia.
- `size` only for the macaw and mountain-toucan (no other tier 1–2 mass; never AVONET). No new sign. No profile cites `birdlife` (the screamer's lines are in its assessment).

**Older animals' countries:** Darwin's Frog (3) gained CHL (its assessment lists Chile; the coot is Chile's second holder, so the two-animal rule keeps it). It had no country before, so it now plays South America and gains region and continent traits. No other older profile changed; 88's countries unchanged (ZAF, LSO, SWZ). No bird reaches North America (screamer and guan Central America specks under the line, off the globe).

**Final Verification** (P=final, on `7d9fa241`; statuses `$A/final-status.txt`; git status clean before and after):
- typecheck, lint, `npm test` (339 pass, 0 fail, 1 todo), `site:build`, `e2e:site` (444/444), `next build`: all exit 0. Preview: 0 `PROBLEM`, 0 `cite warn`.
- **E2E** seed 7: **1358/1358**, mysteries Hairy Frog, Cuckoo Roller, Giant Pangolin, Okapi (= Baseline). Artifact **`$A/e2e-final/`** (report.json + screenshots). Reproduce: `git checkout 7d9fa241 && CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $A/dev.sh npm run e2e:fresh`. The birds' own E2E (seed 7 and a South America seed) runs on the post-merge dev build (Release 2.8, 2.9).
- **Bot** (`$A/balance-final.txt`, `$A/balance-world-final.txt`): Asia, North America, Oceania = baseline; Africa = T0 after (= baseline). **South America 17 → 26 animals, 12 → 18 sets: careful found 100 → 99 %, ★★★ 92 → 82 %; expert ★★★ 92 → 88 %; reader ★★★ 64 → 57 %.** Anywhere 100 → 108 animals (72 sets): careful ★★★ 83 → 80 %, expert 88 → 88 %, reader 55 → 58 %.
- **Deals:** 81/81 decks tell all 5 apart (AF 24, AS 16, NA 12, SA 18, OC 11), fingerprint `13f105b9` → `cdeaa8d0`; Anywhere 72/72, `070e4bd9` → `44cfaafb`.
- **Sets** (`$A/sets-final.txt`): both checks RESULT PASS; South America 26/26 seeds with a set, all 17 older animals in one. **7 of 18 South America sets are all birds** (Oceania 6 of 11, Africa 4 of 24, North America 3 of 12). Birds per set: 8 none, 1 one, 2 two, 7 five. Birds mix only with amphibians (frogs and the Suriname Toad, 3 sets; one also with the Giant Armadillo); no mammal- or tortoise-seeded set takes a bird. SA decks deal no Range question (South America is one region): habitat, system, diet and young carry them. Evidence for Danby's call on the dealer.
- **Relatives:** cracids meet (guan with Great Curassow in 2 sets, with Salvin's in 1; the two curassows only on Anywhere, parted by region; the guan parts on young few). Cotingas share 2 sets; the toucans (85, 103) never.
- **Dealer check** (`$A/dealer-check-final.txt`): `birds: 8 PASS of 8`, no SIMULATED/PREVIEW; gate `mystery id >= 101: 0`. Shipped under H34 = a: listed 8 (Anywhere only, 1.5 % of rounds: `feeds_on_ground` via Malleefowl and Salvin's, `face_markings` via Great Curassow and macaw), universal 14 (South America only, 5.4 %: 85, screamer, coot vs `toothless`/`eggs_on_land` in the frog sets). Universal-denied line lists both except entries.
- Seed 7 replay and prediction `7 90 55 29`, C144/C320/C390 met, AmphibiaWeb seed 7. South America tiers: b 727, a 983 of 2000 (round 1 skips 102, 103). Size bands: South America 0.648 (17) → 0.715 (26; tiny 3, small 3, medium 6, large 7, none 7); no SA bird deck deals size.
- Diffstat: 16 files, all in Scope plus this plan (`$A/final-diffstat.txt`).

**Reviews:** architecture Fable, Astra, Gemini all APPROVE_WITH_CHANGES; all 9 MUST-FIX taken at Revision. Content review (Fable): 14 mismatches, all fixed, no wrong trait value. Code review (Astra): APPROVE_WITH_CHANGES; MUST-FIX 2–5 fixed (S25–S27: toucan `seed_spreader` removed, 2024 nest record, louse hosts; macaw `loud_calls`), 1 (park specks) and 6 (guan `fruit_eater`) rejected with reasons under Decisions. No Gemini code review (the brief doesn't ask for one).

**For the owner:**
- After the merge and deploy: the live trace loads (30 files, the woodpecker's 2026 one included) and the production content build stay yours (live-steps handoff item, written in the release; it supersedes H40 if that is still waiting with no reply).
- **Giant Coot, open decision:** adults are only "nearly" flightless, so `flightless` is withheld and `swimmer` held, not carried, until you decide on flightless swimmers; the game lets it fly.
- **Display faults:** the cock-of-the-rock's `ACOTR` and the mountain-toucan's `GBMT` initials are not measured at 320 px (kept out of round 1 in the release's seed search); Giant Coot and Great Curassow are both "GC" (a display ambiguity; e2e doesn't check it).
- **Park lettering:** a few speck dots show on the cock-of-the-rock's and mountain-toucan's range maps (country clues fixed by `notPresent`); a tracer fix means re-tracing every shipped map.
- **81's and 85's missing records:** the Great Curassow (81) records no activity, social, trees or lifespan, and the Keel-billed Toucan (85) no lifespan, so sets holding them ask fewer questions. Sourcing them (a later mission) would widen South America's decks.
- Code review SHOULD-CONSIDER: cite AnAge for the macaw's 39-year captive record (ADW calls 38.8 years an average).
- Recommendation (rules change, not in this PR, as Oceania): treat every bird as holding the class-wide signs in the witness check; removes the 14 universal false "no"s.
- Still there from Oceania (out of Scope): the "Australia & NZ" Range header clipped at 390 px (`questionMatch.ts:141`); NHNW/WLBE/DWGM initials at 320 px; the Pale Chanting-goshawk's missing LSO `notPresent`; ADW lifespans on profiles 6, 10 and 68.

**For the next bird missions:** park lettering east of the Andes reads as faint fill (expect specks; the country rule handles them); BirdLife's same-assessment test failed for 4 of 8 here, and many South American birds have assessments with no prose, so open papers (SORA, BHL, BioStor) carried most traits; a bird with no tier 1–2 mass gets no `size`, so all-bird decks lean on habitat, system, diet and young; check each new range's country against older single holders (Darwin's Frog gained CHL here).

**Cost** (`mission usage cc-birds-south-america`, before this session): 36 sessions, 312 minutes; list price Opus $82.43, Fable $20.48, Haiku $0.33 (≈ $103).

**Release:** PR #98 merged (`04284109`) after CI `check` and `e2e` passed, deployed (`version.txt` = `04284109`), smoke pass (site 108 animals, 30 birds; live pool 92 until H41). Dev built from D: `Pool: 108 playable of 108 species`, 0 errors, 0 warnings; seed 7 1358/1358; South America seed 93 counted (Giant Coot, Andean Cock-of-the-rock, Hyacinth Macaw as mysteries; 1580/1580). **Owner: H41** (30 live trace loads + production content build; supersedes H40).
