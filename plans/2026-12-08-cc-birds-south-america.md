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
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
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

- 2026-12-08 12:37 UTC: Baseline. Mission folder and tools set up from Oceania; typecheck, lint, unit (339 + 1 todo), bot, deals, sets, E2E seed 7 1358/1358 all pass; dev = main (100), live 92.

## Summary
