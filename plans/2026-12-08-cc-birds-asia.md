---
mission: cc-birds-asia
project: critter-connect
branch: agent/cc-birds-asia
status: active
started: 2026-12-08 20:54 UTC
---

# Mission: birds for Critter Connect, Asia

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


### Goal

1. **Eight Asia birds, playable**, as profiles in `db/content/animals/` with ids from the next free id (one past the highest profile on `main` when the mission starts), from the two Asia sets in `docs/research/birds-candidates.md`, each set with its alternate as a fourth bird (Danby's rule since North America, 2026-12-06):
   - AS1: Indian Peafowl (*Pavo cristatus*, 22679435), Great Hornbill (*Buceros bicornis*, 22682453), Great Indian Bustard (*Ardeotis nigriceps*, 22691932), Green Peafowl (*Pavo muticus*, 22679440).
   - AS2: Red-headed Trogon (*Harpactes erythrocephalus*, 22682854), Blue-bearded Bee-eater (*Nyctyornis athertoni*, 22683664), Sirkeer Malkoha (*Taccocua leschenaultii*, 22684104), Great Slaty Woodpecker (*Mulleripicus pulverulentus*, 22681585).

   Each profile meets `docs/CONTENT_SOURCES.md`, its `## Birds` section included, as the earlier bird missions did: sourced traits (a trait no source states is left out), its own clues and facts, a `citations.json` entry for every cited page, `redList` (with `notPresent` by the country rule), a traced range credited as `sources.iucn_range_traced`, and a photo checked by eye. `npm run content -- preview` prints no `PROBLEM` and no `cite warn` line for any of them. Re-run the dealer check on the real profiles, with four birds per set, and record the decks dealt.
2. **Each bird's range traced and loaded on the dev copy:** the 8 maps in `/srv/critter-ai/agent-state/data/birds/iucn-maps/` (Danby, 2026-12-07; every file's assessment matches its link in `birds-candidates.md`, and the control room checked each is a full 2208-wide "Download distribution map" page with `file` before the queue started this mission) go through `docs/SHAPEFILE_BEST_PRACTICES.md#bird-ranges-traced-from-red-list-maps` steps 2–3. Every traced country is checked against the assessment's Country Occurrence list by the country rule (docs, "Bird-specific notes": H29 = a).
3. **The game with the new birds, played on the dev copy before Danby builds live,** in the order the earlier bird missions used and the docs give (`docs/SHAPEFILE_BEST_PRACTICES.md`, step 9 after the deploy):
   - Before the PR: `ranges` once over every profile, every rewritten profile committed and its `notPresent` checked (older Asia animals can gain countries through the two-animal rule).
   - After the merge, deploy and live smoke, in the release session: a snapshot of the dev copy, `main` built into it, both refreshes, `content -- check` (the new total playable, 0 errors, 0 warnings), a plain `npm run e2e:fresh` (seed 7), and an Asia round that deals a bird (`E2E_PLACE=continent:asia`). How it ends (all unattended):
     - **A real failure** (the build, `content -- check`, seed 7, any invariant, or a crash on a deck that pages, that the commit before the birds passes): restore the snapshot, add a handoff item with the output that also says any earlier bird live-steps item is paused, and stop the release. This is the mission's one accepted stop.
     - **A pre-existing failure** (the same check fails on the commit before the birds, as `cc-birds-africa`'s H36 did with the mole's 320 px initials; Danby chose to carry on both times this came up): not a stop. Record it with both outputs, skip seeds that fail only that check, keep every other check strict, and list it in the Summary as a bug for later.
     - **A test-script gap** (the e2e script checks something the run never reached or read at the wrong moment, as `cc-birds-africa`'s H37 did with witness notes after a round ended): not a stop either. **Danby's standing answer (2026-12-08): a release problem that is a test-script gap or a pre-existing bug, not game content and not live data, is "carry on"**: skip that seed, record the output, keep every other check strict, list it in the Summary as a bug for later, and never file a blocking handoff item for it. A run counts if a shipped bird is dealt and every other failure is a coverage miss.
     - **No Asia seed counts** because the search finds no seed that deals a bird without the field guide's round-1 paging crash (`scripts/e2e.mjs`; skip crashing seeds in the search, as `cc-birds-africa`'s plan does): keep the build when everything else passed, record the Asia round as not run, write the live-steps item as usual with that said in it, and finish. This doesn't block.
   - Copy the release scripts (snapshot, restore, release-state file, seed search) from the most recent bird mission folder in `/srv/critter-ai/agent-state/missions/` (`cc-birds-south-america/` first) and repoint them: they hard-code the mission folder, worktree and continent.
   - **Seeds for the Asia round (Danby, H31 = a+b, 2026-12-07):** prefer seeds whose round 1 deals a non-bird deck (so the field guide's paging checks have a sheet that pages) and that deal a bird in a later round; every check stays strict. If no such seed is found among a reasonable search, a bird round may miss only those field-guide paging coverage checks when every other check passes. Seed 7 always runs strictly.
4. **The live steps for Danby, ready to copy,** as one handoff item in H32's form (Definition of done), cumulative (Decision rules).

### Why

Asia is the last continent in `cc-birds-list`'s suggested order. After it, every list bird is either in the game or recorded as left out. The pipeline is proven end to end (North America live 2026-12-07; Africa after it). This mission starts by itself from a queue when `cc-birds-south-america` has merged and released; nobody watches its start, so it must run without asking Danby anything.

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
  - The Africa, North America, South America, Oceania rows must equal the baseline, unless a bird's range reaches one of them (then say which, and compare).
  - Asia's rows change; the Summary compares before and after.
  - Every older Asia animal is still in at least one suspect set, and every deck tells its animals apart.
- **Every database command** uses the dev-copy guard: load `critter-connect.env.local.dev-copy`, then check that `current_database()` is `phaser_june_dev`. Never `.env.local`. Never print a connection string or password.
- **Each traced bird:** its overlay looked at, its report kept, its countries matched against the Country Occurrence list by the country rule. A refused map is recorded with its refusal, never hand-edited to pass.
- **On the final commit before the PR:**
  - typecheck, lint and `npm test` exit 0;
  - `npm run e2e:fresh` passes against the dev copy;
  - `npm run content -- preview` gives no `PROBLEM` and no `cite warn` for the new birds;
  - `git diff --stat origin/main` touches only files Scope lists.
- **Artifacts** in `/srv/critter-ai/agent-state/missions/cc-birds-asia/`: for each bird, its sources and what each gave, its trace report and overlay path, and its country check; the `ranges` diff; balance, deals and sets before and after; e2e reports; the post-merge dev build's snapshot, build, check and e2e output.
- **Reviews:** the usual Fable, Astra and Gemini reviews. A reviewer checks a sample of every bird's traits against their cited pages.
- **Handoff:** one item for after the deploy, in H32's form (`/srv/critter-ai/handoff/critter-connect.md`): a fresh dump; `git checkout main && git pull --ff-only && npm ci` and the empty `git diff --stat <merge> HEAD -- db/content src/clueGame scripts/content.ts` (if it isn't empty, a newer bird mission has merged: stop and wait for its item); a loop that loads, from `critter-vps` through `/tmp` only, an **explicit list of GeoJSON files fixed at release**: one per profile on the merge commit that credits `sources.iucn_range_traced` (every bird continent so far, not only this one), always loaded, since the loader replaces an id's rows; `npm run content -- build`; both refreshes in one `-1` transaction with `SET LOCAL statement_timeout = 0`; `content -- check` with the exact line the post-merge dev build gave; and an Asia seed (from the dev run) to play, naming the birds it deals. Stop at the first refusal and paste the output. Under "After your reply (agents)": the inputs check comparing live and dev `range_traced` for every shipped id, and the read-only counts on live.
- **The Summary contains:**
  - per bird: traced (yes or refused, and why), countries (with any "trace vs page" difference), traits and their sources, and any bird left out;
  - which older animals' countries changed, and why;
  - the look-alike sets as dealt, and the balance before and after. **Say how many of Asia's sets are all birds,** as the earlier bird Summaries did, and whether birds stay mixed with the continent's other animals: the evidence for Danby's call on the dealer;
  - what the next bird missions should know;
  - that the owner needs the live loads and the production content build (the handoff item, and any earlier one it supersedes);
  - the mission's cost (`mission usage`).
- **Release:** critter-connect's release rules (merge, `deploy`, live smoke), then the post-merge dev build (Goal 3). Until Danby's loads and build, live keeps its current animals, and nothing breaks.

### Decision rules

- **Unattended:** nobody answers during this mission. **No handoff item may block the release** except the one accepted stop in Goal 3. A check that fails on a new bird (a false "no" on a sign, a deck that doesn't split, a witness problem) is fixed in that bird's profile by dropping the sign or trait; if that can't fix it, leave the bird out (the last finished first) and re-run. Handoff items are for Danby's information and his own steps only. Where an earlier bird Summary asks Danby for a decision this mission would need, follow that Summary's recommendation if it gives one and record it in Decisions; otherwise leave the thing out and list it in the Summary. A handoff item is for what only Danby can do and doesn't block the mission.
- **Start:** read `cc-birds-south-america`'s plan first, from its branch (`git show origin/agent/cc-birds-south-america:plans/…`, since the Release record isn't on `main`) or its mission folder's `release-state.txt`: its Summary, "For the next bird missions", Decisions and Release, and apply its lessons. Check the dev copy: if its species count isn't `main`'s profile count (a failed release restored it), build `main` into it first, with both refreshes and `content -- check`, so the release snapshot starts from `main`. If `cc-birds-south-america` left something broken on `main`, fix it first only if it's in Scope; otherwise record it and carry on.
- **Sourcing:** `docs/CONTENT_SOURCES.md` stays final. IUCN and BirdLife may be read and cited (BirdLife by Danby's email permission, 2026-12-06; its route and same-assessment rule are in the doc). Leave a trait out rather than guess. `size` from the highest-tier source that states a mass (`cc-birds-north-america` S11: a tier-1 assessment quoting a measured mass counts), never AVONET.
- **Assessments:** each bird's assessment is the one in its PNG's name. Read it as the earlier bird missions did (Save Page Now on `/pdf`). If one can't be read, add a handoff item asking Danby to save its `/pdf` into `iucn-maps/`, carry on with the others, and leave that bird out if the PDF isn't there when the profiles are finished.
- **A bird left out:** only when its map is refused, its overlay is visibly wrong, its assessment can't be read, it has no readable IUCN habitat classification (`docs/CONTENT_SOURCES.md`, Birds), `notPresent` would remove every country, it loses its anchor country, a failed check can't be fixed in its profile (Unattended), or too few traits can be sourced for it to deal an Asia round. Finish the others; record why and what would unblock it. No spares; no birds off the list. The expected counts drop in every check; if `ranges` already ran with it, run it again without it.
- **Order:** the six picks (Indian Peafowl, Great Hornbill, Great Indian Bustard, trogon, bee-eater, malkoha) first, the Green Peafowl and the Great Slaty Woodpecker last. Ids in the order the profiles are finished.
- **Tracer problems:** a refusal stands. A bug these maps expose (not a threshold) may be fixed in Scope, tests first; every earlier map (the 6 test maps and every bird map already traced) is re-run and must give the same result.
- **Signs:** add a sign only with every field the sign rules require, and only if one of these birds needs it to split its set. Never stretch an existing sign's meaning. A witness sentence must not name its holder (`witnessNameProblems`): check each bird's signs against its own name.
- **Live steps are cumulative:** live may still lack an earlier continent's birds when this mission releases. The new handoff item brings live up to `main` by itself (Definition of done). If an earlier bird live-steps item is still `waiting on you` with nothing under its reply, set it to `closed`, add "superseded by H<n> (mission cc-birds-asia)", move it under `## Closed`, and carry its notes into the new item (its play step, globe-vs-game differences, any sign list). If it has a reply, or is `done`, never supersede it: pick it up as usual (`~/AGENTS.md`) and act on what Danby wrote.

### Notes

- **Tracer risk:** the Great Indian Bustard's frame holds both Indian coasts, so it isn't the Sage Grouse case; its oddity is a large hatched “possibly extinct” class around small resident patches (trace only the classes the country rule and the docs allow). A refusal stands. The Indian Peafowl is introduced in many countries: only extant, native, resident Country Occurrence rows count. The Green Peafowl and the Great Hornbill reach Java or Sumatra, which are `IDN` (Asia), not `IDP`.
- **The dealer:** Danby hasn't decided whether the dealer needs a look before Asia (North America's Summary raised it; Africa's and later Summaries give the evidence). This mission doesn't change the dealer (Scope). Report all-bird sets for Asia, and gather every bird continent's count into one table in the Summary, so Danby can decide.
- **The whole list:** as the last bird mission, the Summary also lists every one of the 40 list birds across the five bird missions: in the game (id) or left out (why, and what would unblock it). Update `docs/research/birds-candidates.md`'s `## Next` to match.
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

From `feefc9b7` (= `origin/main` `04284109` + mission start), 2026-12-08 ~20:55–21:20 UTC, Node v24.21.0. `node_modules` installed by the runner; no migrations (schema baseline `db/schema.sql`). `A=/srv/critter-ai/agent-state/missions/cc-birds-asia/`. Guards copied from `cc-birds-south-america`: every DB command through `$A/dev.sh` (`critter_dev/phaser_june_dev`), live reads through `$A/live-ro.sh` (`critter_reader/phaser_june`). SA's tools copied to `$A/tools/` with every `cc-birds-south-america` path repointed; still SA-specific, to repoint when used: `final-verify.sh` (`south-america`, first id 101, SKIP, audit ids), `region-cols.ts`. `$A/birds/held-not-carried.json` and `universal-except.json` copied from SA's final (older birds' entries; Asia adds its own). `$A/paging-thresholds.txt` = SA's. Runner `$A/baseline.sh`, statuses `$A/baseline-status.txt`.

| Check | Command | Result | Output |
|---|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 | `baseline-typecheck.txt` |
| Lint | `npm run lint` | exit 0 (eslint + theme check) | `baseline-lint.txt` |
| Unit | `npm test` | exit 0, 340 tests: 339 pass + 1 todo (C9, known tracer limit), 77 s | `baseline-test.txt` |
| Balance bot | `node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america,oceania` | exit 0, 8 m. careful found / ★★★ (expert ★★★, reader ★★★): africa (34, 24 sets) 99% / 83%; **asia (18, 16) 99% / 82% (89, 61)**; north-america (20, 12) 99% / 87%; south-america (26, 18) 99% / 82%; oceania (15, 11) 99% / 83%. Identical to SA's `balance-final.txt` (timings aside) | `balance-before.txt` (final AF, NA, SA, OC rows must match it unless a bird reaches them) |
| Balance bot, world | `… --places world` | = SA's `balance-world-final.txt` (world 108 animals, 72 sets) | `balance-before-world.txt` |
| Deals | `balance-044.ts --deals --places …` | 81 sets (AF 24, AS 16, NA 12, SA 18, OC 11), 81/81 decks tell all 5 apart, fingerprint `cdeaa8d0`; world 72/72, `44cfaafb` (both = SA final) | `deals-before.txt`, `deals-before-world.txt` |
| Sets | `$A/tools/sets.sh sets africa asia north-america south-america oceania` (and `world`) | exit 0, = SA's `sets-final.txt`. all-bird sets: AF 4/24, **AS 0/16** (birds per set 0:14 1:2; the one bird, 93 Papuan Hornbill, shares sets with Amphibia 1, Mammalia 1, Reptilia 2), NA 3/12, SA 7/18, OC 6/11; world 21/72 | `sets-before.txt`, `sets-before-world.txt` |
| Size bands | `$A/tools/sets.sh bands asia 109` | Asia 18 animals: tiny 1, small 2, medium 5, large 5, huge 2, none 3 (turtles 4, 12, Purple Frog 16); split 0.738 | `sizeband-before.txt` |
| E2E | `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $A/dev.sh npm run e2e:fresh` | exit 0, **1358/1358** checks, seed 7, 11 m 42 s (Hairy Frog, Cuckoo Roller escaped, Giant Pangolin, Okapi; = SA's baseline and final); Anywhere load median 2234 ms (cpu ×1), 5162 ms (×4) | `baseline-e2e-full.txt`, artifact `$A/e2e-baseline/` (report.json + screenshots) |

**Asia today:** 18 animals (17 non-birds + 93 Papuan Hornbill via its Moluccas range, `IDN`); the globe's Asia place lists 20 (its own keying, as in Oceania's Summary). 16 sets, none all birds. Small band holds only the Ili Pika (47) and the hornbill, tiny only Wallace's Flying Frog (5): the AS2 birds (trogon, bee-eater tiny; malkoha, woodpecker small) will reshape those bands.

State (read-only queries):
- Dev `phaser_june_dev` = `main`: 108 species (= 108 profiles on `main`), 207 `iucn`, 30 `range_traced` ids, 237 `range_polygons`, `clue_match_ranges` 108, `clue_match_places` 5. No pre-release build needed. Next free id **109**.
- Live `phaser_june` (`version.txt` `04284109`): 92 species, 14 `range_traced` ids, 221 `range_polygons`, `clue_match_ranges` 92. H41 (SA live steps, 30 loads) is `waiting on you` with no reply: this mission's live-steps item supersedes it at release (Decision rules) unless Danby answers it first.
- `iucn-maps/` holds all 8 Asia PNGs, each named with the assessment in the brief/`birds-candidates.md`: Indian Peafowl `T22679435A154429562`, Great Hornbill `T22682453A184603863`, Great Indian Bustard `T22691932A134188105`, Green Peafowl `T22679440A131749282`, Red-headed Trogon `T22682854A263971309`, Blue-bearded Bee-eater `T22683664A264032074`, Sirkeer Malkoha `T22684104A282308914`, Great Slaty Woodpecker `T22681585A241500854`. No assessment PDFs yet.
- Handoff: no `done` item to pick up; H41 `waiting on you` (above).
- SA's lessons read (`origin/agent/cc-birds-south-america` plan: Summary, Decisions, Release): park lettering reads as faint fill (specks; country rule → `notPresent` `uncertain`); BirdLife's same-assessment test often fails, so open papers (SORA, BHL, BioStor) carry traits; no tier 1–2 mass → no `size`; check every new range against older single holders (Darwin's Frog gained CHL); `SKIP` in the seed search for birds whose initials aren't measured at 320 px; ground-feeding birds drop `feeds_on_ground` when their own note shows another held bird as not fitting; the post-merge dev build ran in place in the worktree (`CC_WT` unset).
- `main` from SA: nothing broken found (all checks above pass).
- Disk 1.8 GB free (97%): E2E artifacts (~15 MB each) kept to two per the rules.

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

- 2026-12-08 21:20 UTC · Baseline: SA tools copied/repointed to `$A`; typecheck, lint, unit (339+1 todo), bot (5 places + world), deals, sets, bands, E2E seed 7 (1358/1358) all exit 0 and = SA final; dev = main (108), live 92 (H41 waiting).

## Summary
