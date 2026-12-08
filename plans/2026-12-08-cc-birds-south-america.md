---
mission: cc-birds-south-america
project: critter-connect
branch: agent/cc-birds-south-america
status: active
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
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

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

Read on `b007c8a2`, 2026-12-08 ~12:40–14:00 UTC. Reuses `cc-birds-oceania` (OC: its plan on `main`; its Release record from `origin/agent/cc-birds-oceania`) as far as it holds: Architecture F1–F11 and units W0a–W16, Revision notes, Steps conventions, the Final Verification block, Release procedure 0–4 (with `CC_WT`, OC S25). Only what differs for South America is argued here. Checked by:
- `npm run trace -- legend` on the 9 PNGs, `file` sizes, 600 px page thumbnails (`/tmp/sa-arch-view/`);
- an offline name probe (`/tmp/sa-arch-probe/probe.ts`: OC's `tools/probe/probe.ts` with the 8 SA birds), `witnessNameProblems` over the 203 signs with a witness;
- the 320 px initials in every kept e2e report under `/srv/critter-ai/agent-state/missions/`;
- `cc-birds-list`'s CSV, Crossref and BirdLife-Wayback notes for the 8; NA's bird file for 81;
- the handoff file (H33 `done`, H40 `waiting on you`, highest number H40), `$A/tools/`, and `git diff d8d13f82 HEAD` (no change to `src/clueGame`, `scripts/trace*`, `scripts/content.ts`, `scripts/e2e.mjs`, `scripts/countryShapes.ts` since OC's revision).

No database query; nothing in the repo or on dev written.

### Findings (ranked by impact)

**F1 · High · The woodpecker retrace breaks the release's restore unless dev's views are refreshed when its 2026 rows load.**
- The restore hash covers both views: `$A/tools/content-hash.expr.sql:6-7` (`clue_match_ranges` as `species_id:area_km2`, `clue_match_places`). `dev-restore.sql:15-18` reloads the four tables, refreshes the views, and raises if the hash differs from the snapshot's.
- `clue_match_ranges` joins `species` to `range_polygons`, which includes `range_traced` (`db/schema.sql:157-165`). Profile 88 has a species row, so after its 2026 rows load, the next refresh changes its `area_km2` (the 2026 range is smaller, H33). The 8 staged SA traces don't matter: no species rows (that is why OC's restore passed).
- Dev's views were last refreshed by OC's post-merge build. Left so, the release snapshot (2.2) hashes the 2017 area and the restore dry run (2.3) refreshes to the 2026 one: `restore: content hash differs`, and the release can't prove a restore.
- The credit must move in the same unit: `ranges` (`scripts/content.ts:161`) and `build` (`:183`) refuse a profile whose `redList.url` isn't its `range_traced.redlist_url`, or whose range citation isn't the rows' (`src/clueGame/profiles.ts:451-452`). So from the load until the merge, a `build` or `ranges` of `main` on dev refuses (loud, never silently wrong). The game on dev doesn't change until a refresh (the range map reads `clue_match_ranges`, `src/app/api/clue-game/range/route.ts`).
- `traces/` will hold two woodpecker GeoJSONs (`…A118945926`, and `…A288369197` after T0). A glob in the live loop loads both; the loader replaces an id's rows, so the last one wins.

Fix (unit T0):
- CI guard; trace, load, then `$A/dev.sh ./scripts/db -1 -f $A/tools/refresh.sql`, with `dev-content-hash.sql` before and after: only the `clue_match_ranges` line may change (`species 100` unchanged). Dev's views then match its rows, so 2.2 and 2.3 agree.
- Same commit: profile 88's `redList` (url, category, year, trend, `notPresent`) and `sources.iucn_range_traced` move to `A288369197`, with its `citations.json` entry (`accessed` 2026-12-08, H33's reply; `cite` = the sidecar's, verbatim); drop the orphaned `118945926#geographic-range` entry. Habitats and elevation take the 2026 table where it differs. A clue citing the 2017 page that the 2026 text contradicts (the Great Karoo gap, H33) is reworded or dropped. `sources.iucn` is already the 2026 page.
- The live file list is generated, never globbed: for each profile on `D` crediting `iucn_range_traced`, `distribution-map-T<iucnId>A<redList.url's last segment>`, each checked to exist in `traces/` (fail fast). A refused retrace then keeps the 2017 file with no edit.
- If the mission ends without merging: reload `…A118945926.geojson` on dev and refresh (a Failure mode for Steps).

**F2 · High · South America's birds will fill all-bird sets, and their decks get no Range split.**
- `pickSuspectSet` fills by family-tree closeness first (`src/clueGame/animalBoard.ts:216-218`; class, order, family, `questionMatch.ts:26`), so a bird seed takes every bird before any non-bird. With 10 birds in South America (8 + 81, 85), every bird-seeded set is all birds while 5 tell apart (Baseline 0 of 12; OC 6 of 11). Relatives: Salvin's Curassow, the guan and 81 (Cracidae); the toucan and 85 (Ramphastidae); the cock-of-the-rock and the umbrellabird (Cotingidae).
- South America is one region (`src/clueGame/regions.ts:32`). Only `region:central-america` splits there (81, 85 and the Central American mammals): it parts each relative from its NA cousin, never two SA-only birds. Oceania's decks leaned on `melanesia` vs `australia-nz`.
- Habitat questions are top-level only (`profiles.ts:270`): the four Andean forest birds share `habitat:forest`; SA1 is all small. Decks rest on diet, young, lifespan, activity, social, trees, system, wetland/grassland/savanna, and signs.
- So a deck that doesn't split, or a bird with no set, is likelier than in OC. The dealer check decides (P-unit previews, W12), in the brief's order: a sourced profile fix, then a sign, then leave out (last finished first). The dealer check's printed sets answer the brief's cracid question.

**F3 · High · The name check bars the mountain-toucan from `high_mountains`, the Andes' best splitter** (probe):
- Grey-breasted Mountain-toucan: `above_tree_line`, `cold_streams`, `high_mountains`, `mountain_meadows` ("mountain" in their witness sentences). Andean Cock-of-the-rock: `climber`, `climbs_boulders`, `crevice_hider`, `eats_lichen`, `rests_by_waterfalls`, `sucker_mouth_tadpoles` ("rock"; it holds none as far as known; confirm at its profile). The other six: none.
- The toucan holds `high_mountains` (its elevation): held, not carried, with the quote. Then any new bird carrying it (guan, coot, cock-of-the-rock if "upper slopes" is sourced) that shares a set with the toucan, in SA or Anywhere, shows a false "no" on its own note, and the gate drops it (`docs/CONTENT_SOURCES.md`, Birds). The Andean Bear (71) carries it: an older-mystery entry ships under H34 = a.
- Expect `high_mountains` to survive only on birds never dealt with the toucan. Africa's "ground" lesson again; rewording a sign is out (Signs rule). It tightens F2.

**F4 · Medium-High · The gate can't see what 81 and 85 hold, and they now share sets with the new birds.**
- The held file takes any Aves `iucnId` (OC S8), but NA predates it: 81 and 85 have no entries. NA left 81's `feeds_on_ground` out as unsourced (`cc-birds-north-america/birds/22678521-great-curassow.md:151`), so that one isn't a false "no"; others may be.
- Anywhere relatives that do have entries: 97 with the coot (Rallidae: `swimmer`, `feeds_on_ground`), 96 with the cracids (Galliformes: `feeds_on_ground`, `egg_guarding`, `camouflage`), 88 with the toucan (Piciformes: `burrower`, `feeds_on_ground`), 94 and 99 with the macaw. Predicted gate drop: the cracids' `feeds_on_ground` (the Malleefowl's listed entry; OC's native-hen and lyrebird precedent).

Fix: `$A/birds/held-not-carried.json` starts as OC's whole file (AF + OC entries). In each P unit's dealer preview and in W13, every dealt note showing 81 or 85 as not fitting is read against their NA bird files; a sourced hold joins the held file with its quote. Bounded: only notes the dealer deals.

**F5 · Medium-High · Two new names likely overflow the 320 px grid; one older SA name is unmeasured.**
- Initials are each word's first letter, split on spaces and hyphens (`src/components/animalBoard/EvidenceGrid.tsx:60`): **ACOTR** (5) for Andean Cock-of-the-rock, **GBMT** (4, with M) for the toucan. Kept reports: every 1–3-letter name fits; DWGM, NHNW, WLBE fail; ELBE, SYBH, PTTS fit; RBOP was never met.
- Older SA: only **DPDF** (Dyeing Poison Dart Frog, 9) has 4 letters; never measured.
- Giant Coot and Great Curassow are both "GC": `e2e.mjs:839` doesn't check it; a display ambiguity for the Summary.

Fix: E0 measures DPDF before the birds. `SKIP` = E0's failing ids + the cock-of-the-rock's and toucan's ids (OC answer c: unmeasurable before the birds; a display fault, never a leave-out). The release skip stays OC's narrowed one (5 initials shown, rows within 1 px, board ≥ 280 px, every `fits: false` name on the list). Tier b (round 1 without a new bird) is untouched.

**F6 · Medium · South America is already a pool, so its release round can be rehearsed now.**
- 17 animals ≥ 12 (`src/clueGame/places.ts:36`): `E2E_PLACE=continent:south-america` plays a real SA round on today's dev. No mission has run one; OC met its pre-existing header bug only at release and needed a probe and a session.
- Known: `region:central-america` fit at every header size in NA's release runs (seed 18, exit 0); `region:south-america` never splits an SA deck.
- Seed 7 plays the continent with the most animals (`e2e.mjs:470`): Africa (34) over SA (17 → 25). Pre-merge runs read `main`'s content on dev, so they replay the Baseline (1358, `7 90 55 29`). After the merge 88's countries change but not its region (`southern-africa`), so the replay should stay `7 90 55 29`; W12 predicts it on the branch.

Fix: E0, one full SA run on pre-birds dev, seeded so round 1 deals DPDF. It measures DPDF; gives the release a "before" for every SA check (failing here = pre-existing, the brief's definition); and checks that `seeds.ts south-america` replays the game (OC's SW1).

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

**F9 · Medium · The coot and the open flightless-swimmer decision.**
- Neither `flightless` ("can't fly", `signs.ts:115`; adults are "nearly") nor `swimmer` is carried (brief). `swimmer` goes on its held list with the quote; SA's swimmers (10, 51–54, 70, 71, 73) can deal it, and those listed entries ship (H34 = a).
- `--universal` counts it as holding `wings` (nothing it carries denies it); only 45 (Africa) carries `wings`, so only Anywhere counts move.
- `travelOf` (`animalBoard.ts:325`) makes it fly when released. All three go in the Summary under the open decision.

**F10 · Low-Medium · Tools left to repoint** (the Baseline fixed every path):
- `final-verify.sh`: `SKIP=27,31,95`, `OC=oceania` (`:10-11`), `dealer-check … oceania 93` (`:48`), `seeds.ts africa 93` (`:50`), `seeds-oc` (`:51`), `bands oceania 93` (`:52`), `/tmp/ccboc-site-serve.log` (`:34`) → SA, 101, `seeds-sa`, no place guard (SA is always a pool), `/tmp/ccbsa-`.
- `ts.sh:9` and the release's detached checkout: `/tmp/ccboc-` → `/tmp/ccbsa-`.
- Missing: `$A/paging-thresholds.txt` (`seeds.ts:25`): copy OC's (C144 5, C320 7, C390 10), confirm with `paging-thresholds.py` over OC's kept reports, the Baseline and E0. `$A/birds/held-not-carried.json` (`dealer-check.ts:33`): F4.
- Generic, no change: `dealer-check.ts` (PASS rule, `--universal`, shares; anchors from `birds-candidates.md`), `seeds.ts` (`world`, `--skip-round1`, `--want-round1`), `sets.ts`, `region-cols.ts`, `overlap-game.sql` (`countryShapes.ts` unchanged), `snapshot.sh`/`restore.sh` (count at `<merge>^1` = 100; F1).
- `U` stays `toothless,eggs_on_land,stands_on_hind_legs,walks_upright,wings`: `signs.ts` unchanged since OC's sweep.

**F11 · Low · Handoff.**
- H33 is `done`: T0 closes it (refused or not).
- H40 is `waiting on you`; under **Your reply** is only the template's prompt line, which isn't a reply, so the release supersedes it (re-checked then) and carries its notes. Its heading line is doubled; keep one when moving it.
- The new item (H41 unless more are filed first): 22 + n files; live afterwards `species` 100 + n, `range_traced` 22 + n ids, `clue_match_ranges` 100 + n, whether or not H40 ran first (the loop loads everything).

**Checked and fine:**
- `main` is healthy (Baseline all pass); Oceania left nothing broken. Its pre-existing, out-of-Scope items go to the Summary again: the "Australia & NZ" header (`questionMatch.ts:141`), the NHNW/WLBE/DWGM initials, the goshawk's LSO `notPresent`, ADW lifespans on 6, 10, 68.
- Names: every order and family here (Psittacidae, Cotingidae, Ramphastidae, Anhimidae, Rallidae, Cracidae and their orders) is in `speciesInfo.ts` and `glossary.ts`.
- Anchors BRA, PER, ECU, COL, BOL each have ≥ 2 older SA holders; so does every code these maps reach except CHL. Expected `ranges` diff: the new profiles and 88.

### Target design

**Boundaries and data flow:** as OC. Content (profiles 101+, profile 88, `citations.json`), dev data (trace loads, T0's refresh, one `ranges`, the post-merge build), docs, mission tools in `$A/tools/` (never committed). No repo code change is planned: a sign, name, tracer or pipeline fix comes only by the brief's rules, tests first, as an inserted unit. Flow: PNG → trace → dev load → game-shape overlap + Country Occurrence → profile → `ranges` → dealer check, gate, bot, sets → PR → deployed `D` → dev build → handoff. Woodpecker: PNG → trace → load → refresh → profile 88's credit (T0) → `ranges` (W11).

**Carried from OC unchanged:** the country rule (H29: any overlap; unlisted → `notPresent` `uncertain`); the anchor rule; the source order (assessment with the DataCite check, ADW, open papers, tier 3, BirdLife by the same-assessment test, Wikipedia only through an online cited source); `size` never AVONET; Expected red; `U` and `egg_guarding` never carried; held-not-carried lists; failed checks and H34 = a (gate step 1 drops a new mystery's own sign; every other entry ships, listed with shares per place); leave-out mechanics (renumber from 101, delete the bird's dev rows in one guarded transaction, re-run `ranges` if it ran); the tracer-bug unit (re-run the 6 test maps, the 24 earlier bird maps with their refusals, the woodpecker's 2026 and every SA map so far: same report and GeoJSON, or revert and leave out).

**Units**, in order (24, plus the 5 remaining stages, review fixes and 1–2 release sessions: ~33 sessions):

| Unit | What | Size |
|---|---|---|
| W0a | SA1 assessments (macaw, cock-of-the-rock, toucan, umbrellabird): route 4; Crossref + DataCite (F8); OC's full record (citation, category, criteria, year, trend, elevation, habitats, Country Occurrence with the anchor's row first, order and family); each BirdLife capture's same-assessment result. `accessed` for the SA range citations fixed under Decisions (2026-12-07, brief). | 1 |
| W0b | SA2 (screamer, coot, Salvin's, guan) the same; plus the woodpecker's 2026 record from its archived `/pdf` (already in `citations.json`) against profile 88. | 1 |
| W0c | Tools (F10), the held file (F4), `final-verify.sh` (`SKIP` filled after E0); `U` confirmed; live read-only (expect 92/14/92, or 100/22/100 if H40 ran). | 1 |
| E0 | SA rehearsal (F5, F6): `seeds.ts south-america 101 2000 --want-round1 9`, first seed meeting C144; one full `E2E_PLACE=continent:south-america E2E_SEED=<s>` run on dev now; `report.json` and log only. `$A/e0.md`: DPDF fits or not; every failing check with its detail (the SA "before"); SW1 over all 4 rounds. `SKIP` under Decisions; thresholds re-confirmed. | 1 |
| T0 | Woodpecker 2026 (F1): CI guard, sidecar, trace, overlay, load, refresh with the hash before/after, both overlaps, country check against W0b's list, profile 88 to 2026, citations, `preview` clean, H33 closed. Refused: keep 2017, no profile change, H33 closed saying so. | 1 |
| T1–T4 | Two maps each, in the brief's order: macaw + cock-of-the-rock; toucan + screamer; coot + Salvin's; umbrellabird + guan. Each as OC (legend, sidecar, trace, overlay read, load, both overlaps, country check, anchor), with F7's notes and PAN reach recorded. | 4 |
| P1–P8 | Profiles, ids 101–108 in the order finished (expected macaw, cock-of-the-rock, toucan, screamer, coot, Salvin's, umbrellabird, guan). OC's profile unit, plus: the toucan's bars and its `high_mountains` held entry (F3); the coot's `swimmer` held, `flightless` withheld (F9); each preview `dealer-check south-america 101 --universal $U` read for notes that show 81 or 85 not fitting (F4); `size` by F8. A FAIL is fixed in the profile when a sourced change can (F2). | 8 |
| W11 | `ranges` once, off-peak. Expected diff: the new profiles and 88 (SWZ likely). Anything else (a CHL partner, F7) is read against its assessment. `notPresent` per the rule (88's against its 2026 list); anchors; `npm test` fully green; `preview` clean. | 1 |
| W12 | OC's W12 with South America in Oceania's place: dealer check (n PASS; gate `mystery id ≥ 101: 0`; entries and shares on SA and Anywhere), bot (5 places + world), deals, sets and both checks, seed-7 replay and prediction, SA tiers (`--skip-round1 $SKIP`), size bands. Must show: AF, AS, NA, OC bot rows equal the Baseline (Africa compared explicitly for the woodpecker; a change is investigated); SA (17 + n)/(17 + n) seeds with a set, the 17 older among them; SA's all-bird count, birds per set, classes shared; whether the cracids are dealt together. | 1 |
| W13 | Content review (`architecture-reviewer`): ≥ 2 traits per bird against the extracts, ≥ 1 on its archive copy, every `birdlife` item, every dealt note against the new birds **and 81, 85** it shows not fitting, profile 88's 2026 edits. A change re-runs W12. | 1 |
| W14 | Docs (below). | 1 |
| W15 | Release prep: `$A/h-draft.md` in H40's form (generated file list, counts, H40's notes, placeholders), `$A/pr-body.md`, release tools read through, `test ! -e $A/snapshot`. | 1 |
| W16 | Pre-PR: the Final Verification block. E2E seed 7 on dev equals the Baseline (dev content is still `main`'s). | 1 |

**Docs (W14):**
- `CONTENT_SOURCES.md` Birds: the new bars ("rock", "mountain", and `high_mountains`'s false "no"s); newly checked reusable signs; SA's route results; SA's gate counts in the false-no paragraph.
- `SHAPEFILE_BEST_PRACTICES.md` Bird-specific notes: SA's km/px outcomes; **retracing a shipped bird on a newer map** (load, refresh both views, move `redList` and the range credit in the same commit; the restore hash covers the views; the live list names files by `redList.url`).
- `birds-candidates.md`: SA's outcome in OC's form; the woodpecker's 2026 line under Africa.
- `AGENTS.md` Birds line: "South America (ids 101–<100+n>)". `CONTEXT.md`: only for a new term.

**Release** (OC's procedure 0–4; `n` = shipped SA birds, `S` = 100 + n). Changes:
- **0:** re-read the handoff file. Supersede H40 only if it's still `waiting on you` with nothing but the template under its reply; if Danby answered or ran it, pick it up first (`~/AGENTS.md`).
- **2.2:** `snapshot ok … (species 100)`; **2.3** must print `restore verified` (F1).
- **2.4:** `/tmp/ccbsa-D`, `CC_WT` as OC S25.
- **2.6:** `Pool: <S> playable of <S> species, …`, 0 errors, 0 warnings.
- **2.7:** each SA bird's globe keys are `continent:south-america` (plus `continent:north-america` for any bird W11 put in a NA country); 88 stays `continent:africa`; dealer check on `D` = `dealer-check-final.txt`.
- **2.8:** seed 7 strict, replay = W12's prediction (expected `7 90 55 29`).
- **2.9, SA round** (at any n ≥ 1): `seeds.ts south-america 101 2000 --skip-round1 $SKIP`; tier b, then tier a; counts, skips and budget as OC 2.9. Pre-existing = failing the same way in E0, or, for a check E0 never reached, failing on the pre-birds commit by OC's label-probe method (temporary edit, reverted). Anything else is real.
- **3:** a real failure restores, files an item that also pauses any earlier live-steps item, ends `MISSION_BLOCKED`.
- **4:** the new item from `h-draft.md`: the generated 22 + n files (F1), their load lines (woodpecker `replaced 1 row(s)`, SA birds `replaced 0`, with km²), build, both refreshes in one `-1` transaction, the exact check line, an SA seed and its birds (or "not run"), gate counts and shares, display faults met (ACOTR, GBMT, GC), H40's notes (Oceania's seed 199 play step, the hornbill in Asia, the "Australia & NZ" header). "After your reply": the inputs check over all 22 + n ids; live `species` S, `clue_match_ranges` S, `range_traced` 22 + n. Smoke: the site says `<S>` real animals and `<22 + n>` birds.

**Artifacts** (`$A`): per bird `birds/<sis>-<slug>.md` (sources, quotes, country table, held list), `-preview.txt`, `-dealer.txt`; `legend-`, `trace-`, `load-`, `overlap-`, `overlap-game-<sis>.txt`; `birds/22680945-ground-woodpecker-2026.md`, `t0-hash-before.txt`, `t0-hash-after.txt`; `e0.md`, `e0-<s>-report.json`, `e0-e2e-<s>.txt`; `ranges-run.txt`, `ranges-diff.patch`; `balance-`, `deals-`, `sets-`, `dealer-check-`, `seed7-`, `seeds-sa-`, `sizeband-<P>.txt`; `e2e-final/` (the named artifact); release `release-state.txt`, `postmerge-*`, `e2e-postmerge/`, `snapshot/`. Disk as OC: at most two E2E folders with screenshots; E0, failed and `P=rel` runs keep `report.json` only; `df -h /` ≥ 1 GB before each E2E and build.

**Decision rules, applied:**
- **Bird left out:** the brief's reasons only; OC's mechanics. SA stays a pool at any n, so its round runs if n ≥ 1; every count drops (S, 22 + n).
- **Sign added:** only when a bird's deck can't split on sourced traits and no existing sign honestly holds; every field, tests first, an inserted step before W13. None expected; F3 makes the Andean birds the likeliest case.
- **Refusal stands:** no tuning or hand edits; `--center` only on `no inset box`; a low inlier fraction gets the `isBorder` crop check first. A refused SA map is a leave-out; a refused woodpecker map keeps 2017.
- **Earlier Summaries' asks:** OC's recommendation (birds hold the class-wide signs in the witness check) is a game rule, Out of Scope: not adopted; the universal entries ship under H34 = a (record under Decisions).

### Open risks

1. All-bird SA decks that don't split (F2, F3) → leave-outs, alternates last. Mitigation: a dealer preview in every P unit; sourced traits first.
2. Salvin's Curassow's inland frame refuses (F7) → a pick left out; SA2 keeps three.
3. Thin sources (F8) → a bird too thin to deal is left out.
4. The cock-of-the-rock's 2018 assessment superseded → AF's rule and a non-blocking map item; no wait.
5. The woodpecker's rows ahead of `main` on dev (F1): T0 refreshes; a `main` build on dev refuses until the merge; an abandoned mission reloads 2017.
6. No SA seed counts within 10 runs → build kept, round "not run" (brief).
7. H40 answered mid-mission → picked up, not superseded.
8. Sessions (~33): a limit costs the alternates first.

### Rejected alternatives

- **Load the woodpecker's 2026 map only at release:** `ranges` needs it before the PR, and the brief loads it on dev.
- **No refresh after T0, or views dropped from the restore hash:** the first breaks 2.3 (F1); the second weakens a proven check of what players see.
- **Glob `traces/` for the live loop:** two woodpecker files; the profiles name the right one.
- **Reword `high_mountains`, or carry it on the toucan:** rewording is forbidden; the name check bars carrying it.
- **Carry `flightless` or `swimmer` on the coot:** the owner decision is open.
- **Skip E0 and meet SA's pre-existing failures at release:** OC paid a probe and a session for that; E0 is one 12-minute run.
- **Read every sign for 81 and 85 up front:** unbounded; only notes the dealer deals against them matter.
- **A separate dealer check for the woodpecker:** its signs and region don't change; deals, sets and the bot cover its Africa set.
- **A dealer change to mix birds with other classes:** Out of Scope; the all-bird counts go to Danby as evidence.
- **A pre-merge rehearsal build of the birds:** CI plays dev, and `seeds.ts` predicts the deal offline (OC).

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

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-12-08 12:37 UTC: Baseline. Mission folder and tools set up from Oceania; typecheck, lint, unit (339 + 1 todo), bot, deals, sets, E2E seed 7 1358/1358 all pass; dev = main (100), live 92.
- 2026-12-08 14:10 UTC: Architecture (architect). F1 woodpecker retrace must refresh dev views + move 88's credit same unit (restore hash); F2 SA birds fill all-bird sets, no Range split; F3 mountain-toucan name bars `high_mountains`; F4 held file lacks 81/85; F5 320 px initials. Design only; no DB or repo writes besides the plan.
- 2026-12-08 13:00 UTC: Fable review (architecture-reviewer): APPROVE WITH CHANGES. MUST-FIX 1 keep 88's 2017 citations.json entries (live still cites them until Danby's build); MUST-FIX 2 H40 pickup check expects 22680945 + staged SA ids to differ on dev, never reload 2017 file. 5 SHOULD-CONSIDER. Read-only; no DB writes.
- 2026-12-08 13:01 UTC: Astra review: APPROVE WITH CHANGES. MUST-FIX: 1 rollback must restore 88's 2017 trace+credit+views together (pre-T0 state); 2 keep 2017 citations (= Fable 1); 3 H40 check vs its own frozen inputs (≈ Fable 2); 4 release 2.7 globe keys from continent geometry, not W11. 2 SHOULD-CONSIDER. Plan-only.
- 2026-12-08 13:09 UTC: Gemini review: APPROVE WITH CHANGES. MUST-FIX: 1 dealer-check blind to SA before W11 (no range → no continents) and never lists 81/85 non-fitters; 2 floating-nest Giant Coot vs universal eggs_on_land; 3 region:central-america never askable in SA (zero Range splits). 5 SHOULD-CONSIDER. Plan-only.

## Summary
