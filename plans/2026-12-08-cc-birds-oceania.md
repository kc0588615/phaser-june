---
mission: cc-birds-oceania
project: critter-connect
branch: agent/cc-birds-oceania
status: active
started: 2026-12-08 04:17 UTC
---

# Mission: birds for Critter Connect, Oceania

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


### Goal

1. **Eight Oceania birds, playable**, as profiles in `db/content/animals/` with ids from the next free id (one past the highest profile on `main` when the mission starts), from the two Oceania sets in `docs/research/birds-candidates.md`, each set with its alternate as a fourth bird (Danby's rule since North America, 2026-12-06):
   - OC1: Papuan Hornbill (*Rhyticeros plicatus*, 22682544), Pesquet's Parrot (*Psittrichas fulgidus*, 22685025), Raggiana Bird-of-paradise (*Paradisaea raggiana*, 22706253), Palm Cockatoo (*Probosciger aterrimus*, 22684723).
   - OC2: Malleefowl (*Leipoa ocellata*, 22678646), Tasmanian Native-hen (*Tribonyx mortierii*, 22692900), Superb Lyrebird (*Menura novaehollandiae*, 22703605), Plains-wanderer (*Pedionomus torquatus*, 22693049).

   Each profile meets `docs/CONTENT_SOURCES.md`, its `## Birds` section included, as the earlier bird missions did: sourced traits (a trait no source states is left out), its own clues and facts, a `citations.json` entry for every cited page, `redList` (with `notPresent` by the country rule), a traced range credited as `sources.iucn_range_traced`, and a photo checked by eye. `npm run content -- preview` prints no `PROBLEM` and no `cite warn` line for any of them. Re-run the dealer check on the real profiles, with four birds per set, and record the decks dealt.
2. **Each bird's range traced and loaded on the dev copy:** the 8 maps in `/srv/critter-ai/agent-state/data/birds/iucn-maps/` (Danby, 2026-12-07; every file's assessment matches its link in `birds-candidates.md`, and the control room checked each is a full 2208-wide "Download distribution map" page with `file` before the queue started this mission) go through `docs/SHAPEFILE_BEST_PRACTICES.md#bird-ranges-traced-from-red-list-maps` steps 2–3. Every traced country is checked against the assessment's Country Occurrence list by the country rule (docs, "Bird-specific notes": H29 = a).
3. **The game with the new birds, played on the dev copy before Danby builds live,** in the order the earlier bird missions used and the docs give (`docs/SHAPEFILE_BEST_PRACTICES.md`, step 9 after the deploy):
   - Before the PR: `ranges` once over every profile, every rewritten profile committed and its `notPresent` checked (older Oceania animals can gain countries through the two-animal rule).
   - After the merge, deploy and live smoke, in the release session: a snapshot of the dev copy, `main` built into it, both refreshes, `content -- check` (the new total playable, 0 errors, 0 warnings), a plain `npm run e2e:fresh` (seed 7), and an Oceania round that deals a bird (`E2E_PLACE=continent:oceania`). How it ends (all unattended):
     - **A real failure** (the build, `content -- check`, seed 7, any invariant, or a crash on a deck that pages, that the commit before the birds passes): restore the snapshot, add a handoff item with the output that also says any earlier bird live-steps item is paused, and stop the release. This is the mission's one accepted stop.
     - **A pre-existing failure** (the same check fails on the commit before the birds, as `cc-birds-africa`'s H36 did with the mole's 320 px initials; Danby chose to carry on both times this came up): not a stop. Record it with both outputs, skip seeds that fail only that check, keep every other check strict, and list it in the Summary as a bug for later.
     - **A test-script gap** (the e2e script checks something the run never reached or read at the wrong moment, as `cc-birds-africa`'s H37 did with witness notes after a round ended): not a stop either. **Danby's standing answer (2026-12-08): a release problem that is a test-script gap or a pre-existing bug, not game content and not live data, is "carry on"**: skip that seed, record the output, keep every other check strict, list it in the Summary as a bug for later, and never file a blocking handoff item for it. A run counts if a shipped bird is dealt and every other failure is a coverage miss.
     - **No Oceania seed counts** because the search finds no seed that deals a bird without the field guide's round-1 paging crash (`scripts/e2e.mjs`; skip crashing seeds in the search, as `cc-birds-africa`'s plan does): keep the build when everything else passed, record the Oceania round as not run, write the live-steps item as usual with that said in it, and finish. This doesn't block.
   - Copy the release scripts (snapshot, restore, release-state file, seed search) from the most recent bird mission folder in `/srv/critter-ai/agent-state/missions/` (`cc-birds-africa/` first) and repoint them: they hard-code the mission folder, worktree and continent.
   - **Seeds for the Oceania round (Danby, H31 = a+b, 2026-12-07):** prefer seeds whose round 1 deals a non-bird deck (so the field guide's paging checks have a sheet that pages) and that deal a bird in a later round; every check stays strict. If no such seed is found among a reasonable search, a bird round may miss only those field-guide paging coverage checks when every other check passes. Seed 7 always runs strictly.
4. **The live steps for Danby, ready to copy,** as one handoff item in H32's form (Definition of done), cumulative (Decision rules).

### Why

Oceania is next in `cc-birds-list`'s suggested order. Its 78-animal pool is the smallest and splits least by size (0.50), so birds there change the balance most; what this mission finds feeds South America and Asia. The pipeline is proven end to end (North America live 2026-12-07; Africa after it). This mission starts by itself from a queue when `cc-birds-africa` has merged and released; nobody watches its start, so it must run without asking Danby anything.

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
  - The Africa, Asia, North America, South America rows must equal the baseline, unless a bird's range reaches one of them (then say which, and compare).
  - Oceania's rows change; the Summary compares before and after.
  - Every older Oceania animal is still in at least one suspect set, and every deck tells its animals apart.
- **Every database command** uses the dev-copy guard: load `critter-connect.env.local.dev-copy`, then check that `current_database()` is `phaser_june_dev`. Never `.env.local`. Never print a connection string or password.
- **Each traced bird:** its overlay looked at, its report kept, its countries matched against the Country Occurrence list by the country rule. A refused map is recorded with its refusal, never hand-edited to pass.
- **On the final commit before the PR:**
  - typecheck, lint and `npm test` exit 0;
  - `npm run e2e:fresh` passes against the dev copy;
  - `npm run content -- preview` gives no `PROBLEM` and no `cite warn` for the new birds;
  - `git diff --stat origin/main` touches only files Scope lists.
- **Artifacts** in `/srv/critter-ai/agent-state/missions/cc-birds-oceania/`: for each bird, its sources and what each gave, its trace report and overlay path, and its country check; the `ranges` diff; balance, deals and sets before and after; e2e reports; the post-merge dev build's snapshot, build, check and e2e output.
- **Reviews:** the usual Fable, Astra and Gemini reviews. A reviewer checks a sample of every bird's traits against their cited pages.
- **Handoff:** one item for after the deploy, in H32's form (`/srv/critter-ai/handoff/critter-connect.md`): a fresh dump; `git checkout main && git pull --ff-only && npm ci` and the empty `git diff --stat <merge> HEAD -- db/content src/clueGame scripts/content.ts` (if it isn't empty, a newer bird mission has merged: stop and wait for its item); a loop that loads, from `critter-vps` through `/tmp` only, an **explicit list of GeoJSON files fixed at release**: one per profile on the merge commit that credits `sources.iucn_range_traced` (every bird continent so far, not only this one), always loaded, since the loader replaces an id's rows; `npm run content -- build`; both refreshes in one `-1` transaction with `SET LOCAL statement_timeout = 0`; `content -- check` with the exact line the post-merge dev build gave; and an Oceania seed (from the dev run) to play, naming the birds it deals. Stop at the first refusal and paste the output. Under "After your reply (agents)": the inputs check comparing live and dev `range_traced` for every shipped id, and the read-only counts on live.
- **The Summary contains:**
  - per bird: traced (yes or refused, and why), countries (with any "trace vs page" difference), traits and their sources, and any bird left out;
  - which older animals' countries changed, and why;
  - the look-alike sets as dealt, and the balance before and after. **Say how many of Oceania's sets are all birds,** as the earlier bird Summaries did, and whether birds stay mixed with the continent's other animals: the evidence for Danby's call on the dealer;
  - what the next bird missions should know;
  - that the owner needs the live loads and the production content build (the handoff item, and any earlier one it supersedes);
  - the mission's cost (`mission usage`).
- **Release:** critter-connect's release rules (merge, `deploy`, live smoke), then the post-merge dev build (Goal 3). Until Danby's loads and build, live keeps its current animals, and nothing breaks.

### Decision rules

- **Unattended:** nobody answers during this mission. **No handoff item may block the release** except the one accepted stop in Goal 3. A check that fails on a new bird (a false "no" on a sign, a deck that doesn't split, a witness problem) is fixed in that bird's profile by dropping the sign or trait; if that can't fix it, leave the bird out (the last finished first) and re-run. Handoff items are for Danby's information and his own steps only. Where an earlier bird Summary asks Danby for a decision this mission would need, follow that Summary's recommendation if it gives one and record it in Decisions; otherwise leave the thing out and list it in the Summary. A handoff item is for what only Danby can do and doesn't block the mission.
- **Start:** read `cc-birds-africa`'s plan first, from its branch (`git show origin/agent/cc-birds-africa:plans/…`, since the Release record isn't on `main`) or its mission folder's `release-state.txt`: its Summary, "For the next bird missions", Decisions and Release, and apply its lessons. Check the dev copy: if its species count isn't `main`'s profile count (a failed release restored it), build `main` into it first, with both refreshes and `content -- check`, so the release snapshot starts from `main`. If `cc-birds-africa` left something broken on `main`, fix it first only if it's in Scope; otherwise record it and carry on.
- **Sourcing:** `docs/CONTENT_SOURCES.md` stays final. IUCN and BirdLife may be read and cited (BirdLife by Danby's email permission, 2026-12-06; its route and same-assessment rule are in the doc). Leave a trait out rather than guess. `size` from the highest-tier source that states a mass (`cc-birds-north-america` S11: a tier-1 assessment quoting a measured mass counts), never AVONET.
- **Assessments:** each bird's assessment is the one in its PNG's name. Read it as the earlier bird missions did (Save Page Now on `/pdf`). If one can't be read, add a handoff item asking Danby to save its `/pdf` into `iucn-maps/`, carry on with the others, and leave that bird out if the PDF isn't there when the profiles are finished.
- **A bird left out:** only when its map is refused, its overlay is visibly wrong, its assessment can't be read, it has no readable IUCN habitat classification (`docs/CONTENT_SOURCES.md`, Birds), `notPresent` would remove every country, it loses its anchor country, a failed check can't be fixed in its profile (Unattended), or too few traits can be sourced for it to deal an Oceania round. Finish the others; record why and what would unblock it. No spares; no birds off the list. The expected counts drop in every check; if `ranges` already ran with it, run it again without it.
- **Order:** the six picks (hornbill, parrot, bird-of-paradise, Malleefowl, native-hen, lyrebird) first, the Palm Cockatoo and the Plains-wanderer last. Ids in the order the profiles are finished.
- **Tracer problems:** a refusal stands. A bug these maps expose (not a threshold) may be fixed in Scope, tests first; every earlier map (the 6 test maps and every bird map already traced) is re-run and must give the same result.
- **Signs:** add a sign only with every field the sign rules require, and only if one of these birds needs it to split its set. Never stretch an existing sign's meaning. A witness sentence must not name its holder (`witnessNameProblems`): check each bird's signs against its own name.
- **Live steps are cumulative:** live may still lack an earlier continent's birds when this mission releases. The new handoff item brings live up to `main` by itself (Definition of done). If an earlier bird live-steps item is still `waiting on you` with nothing under its reply, set it to `closed`, add "superseded by H<n> (mission cc-birds-oceania)", move it under `## Closed`, and carry its notes into the new item (its play step, globe-vs-game differences, any sign list). If it has a reply, or is `done`, never supersede it: pick it up as usual (`~/AGENTS.md`) and act on what Danby wrote.

### Notes

- **New Guinea and Indonesia:** the game holds Indonesian New Guinea as its own code `IDP` (Oceania); the rest of Indonesia is `IDN` (Asia) (`scripts/countryShapes.ts`, the e2e `idn` checks, the IDP animals 17, 27 and 67). The Red List lists "Indonesia" once: let the trace decide IDP against IDN, by the country rule. The Papuan Hornbill's map fills the Moluccas west of Lydekker's Line (`docs/CLUE_MATCH.md`), so it is expected to reach `IDN` and play in Asia rounds: Asia's rows will change in this mission; say which birds reach `IDN` and compare.
- **Tracer risk:** OC1 is New Guinea and nearby islands, coasts in frame, low risk. The Palm Cockatoo spans Cape York and New Guinea in one frame. The Tasmanian Native-hen is Tasmania only (an island, coasts in frame). The Malleefowl's range is broad and patchy across southern Australia; the Plains-wanderer's is inland patches in eastern Australia, the case where North America's Sage Grouse refused on aspect. A refusal stands.
- **Size:** all six picks are in the small band, so size won't split them; give Oceania's size-band split before and after in the Summary.
- **Flightless swimmers:** the Tasmanian Native-hen is flightless and swims. That owner decision is still open: leave out any trait that needs it, and say so in the Summary.
- **BirdLife:** the candidates doc found the Tasmanian Native-hen loses its round without BirdLife's habitats. BirdLife is allowed now (H30); use its habitats only by the doc's same-assessment rule.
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
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

From `0d0c592c` (= `origin/main` `4fae58a8` + mission start), 2026-12-08 ~04:20–05:00 UTC, Node v24.21.0. `node_modules` installed by the runner; no migrations (schema baseline `db/schema.sql`). Every DB command runs through the guard `$A/dev.sh` (`critter_dev/phaser_june_dev`); live reads through `$A/live-ro.sh` (`critter_reader/phaser_june`); both copied from `cc-birds-africa`. `A=/srv/critter-ai/agent-state/missions/cc-birds-oceania/`. Africa's tools copied to `$A/tools/` and repointed (`cc-birds-africa` → `cc-birds-oceania` in every path; the `-na` copies dropped); runner `$A/baseline.sh`, statuses `$A/baseline-status.txt`.

| Check | Command | Result | Output |
|---|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 | `baseline-typecheck.txt` |
| Lint | `npm run lint` | exit 0 (eslint + theme check) | `baseline-lint.txt` |
| Unit | `npm test` | exit 0, 340 tests: 339 pass + 1 todo (C9, known tracer limit), 77 s | `baseline-test.txt` |
| Balance bot | `node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america,oceania` | exit 0, 8 m. careful found / ★★★ (expert ★★★, reader ★★★): africa (34, 24 sets) 99% / 83% (88, 60); asia (17, 15) 99% / 82% (87, 60); north-america (20, 12) 99% / 87% (89, 61); south-america (17, 12) 100% / 92% (92, 64); oceania (7, 5 sets) 99% / 82% (88, 55) | `balance-before.txt` (final AF, AS, NA, SA rows must match it unless a bird reaches them) |
| Deals | `balance-044.ts --deals --places …,oceania` | 63 sets (AF 24, AS 15, NA 12, SA 12, **OC 0: "falls back to Anywhere, oceania 7 < 12 animals"**), 63/63 decks tell all 5 apart, fingerprint `44e7ad93` | `deals-before.txt` |
| Sets check | `$A/tools/sets.sh sets africa asia north-america south-america` | exit 0: AF 34/34 seeds with a set, 24 sets (all-bird 4); AS 17/17, 15 (0); NA 20/20, 12 (3); SA 17/17, 12 (0). With `oceania` added it exits 1: `oceania: 7 animals < 12, the game falls back to Anywhere` | `sets-before.txt`, `sets-before-oceania-error.txt` |
| E2E | `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $A/dev.sh npm run e2e:fresh` | exit 0, **1358/1358** checks, seed 7, 11 m 40 s (Hairy Frog, Cuckoo Roller escaped, Giant Pangolin, Okapi); Anywhere load median 2119 ms (cpu ×1), 4522 ms (×4) | `baseline-e2e-full.txt`, artifact `e2e-baseline/` (report.json + screenshots) |

**Finding for the Architecture: Oceania isn't its own pool today.** It has 7 animals (17 Pig-nosed Turtle, 27 Western and 67 Eastern Long-beaked Echidna, 31 Northern Hairy-nosed Wombat, 37 Greater Bilby, 43 Goodfellow's Tree-kangaroo, 48 Tasmanian Devil), under `MIN_PLACE_ANIMALS = 12` (`src/clueGame/places.ts`), so the game and the dealer deal Oceania from Anywhere; the balance bot's oceania rows (7 animals, 5 sets) are the bot's own continent deal, not what players get. With the 8 birds Oceania reaches 15 and becomes a pool of its own (it needs at least 5 birds: 7 + 5 = 12). So "every older Oceania animal still in a set" has no game baseline to keep; the before/after comparison is the bot's 5-set Oceania vs the new pool, and the e2e Oceania round only exists after the birds. The brief's "78-animal pool" is the original 78's size split (`birds-candidates.md`, Size-band finding), not Oceania's count.

State (read-only queries):
- Dev `phaser_june_dev` = `main`: 92 species, 207 `iucn`, 14 `range_traced` (NA + Africa birds), 221 `range_polygons`, `clue_match_ranges` 92, `clue_match_places` 5. No pre-release build needed.
- Live `phaser_june`: 85 species, 7 `range_traced`, 214 `range_polygons`, `clue_match_ranges` 85 (H38, the Africa loads, still `waiting on you`, no reply: this mission's live-steps item supersedes it at release, by the Decision rules).
- `iucn-maps/` holds all 8 Oceania PNGs, each named with the assessment in `birds-candidates.md` (hornbill A184674368, parrot A118772050, bird-of-paradise A130413724, cockatoo A221314898, Malleefowl A212766400, native-hen A132063003, lyrebird A132071218, Plains-wanderer A212570062). No assessment PDFs yet.
- Handoff: nothing `done` to pick up; open: H38 (Africa live steps), H33 (Ground Woodpecker's 2026 map).
- Africa's lessons read (its Summary, "For the next bird missions", Release): DataCite for the latest assessment; pale-border maps refuse on inlierFraction; read narrow-strip overlays by eye (C9); "ground" birds can't carry "ground" signs; small birds may need open papers.
- Disk 3.2 GB free (93%): keep E2E artifacts to two per the rules.

## Architecture

Read on `5cc53a89`, 2026-12-08 ~05:00–07:00 UTC. Reuses `cc-birds-africa` (AF; plan read from `origin/agent/cc-birds-africa`) as far as it holds: its Architecture (F1–F11, Units W0a–W16), its Release procedure 0–4 as answered by H34, H36 and H37, and its Summary's "For the next bird missions" (NA's lessons come through it). Only what differs for Oceania is argued here. Checked by:
- `npm run trace -- legend` on the 8 PNGs, and `sharp` crops of each frame, legend and scale bar (`/tmp/oc-arch-view/`);
- read-only queries through `$A/dev.sh` (`phaser_june_dev`): Indonesia's Natural Earth parts against Lydekker's Line, and the island codes (Bougainville and New Britain PNG, Torres Strait and Tasmania AUS, Guadalcanal SLB);
- offline probes on `main`'s profiles (`/tmp/oc-arch-probe/`): `witnessNameProblems` on synthetic copies of the 8 birds, and every dealt note that shows a bird as not fitting, per continent and Anywhere;
- `sets.sh sets world`; the 320 px initials in every kept e2e report under `/srv/critter-ai/agent-state/missions/`;
- the handoff file: H33 open; **H38 closed** (Danby ran the Africa loads on 2026-12-08, after the Baseline read live: live now has 92 species and 14 `range_traced` ids);
- the copied tools (`dealer-check.ts`, `seeds.ts`, `ts.sh`, `snapshot.sh`, `restore.sh`).

Nothing in the repo or on dev was written. Revised on `d8d13f82` after the Fable and Gemini reviews (Revision notes); the sign sweep and the notes probe re-run offline then.

### Findings (ranked by impact)

**F1 · High · Oceania becomes a pool only with ≥ 5 shipped birds, so every Oceania check is new, not a comparison.**
- Under `MIN_PLACE_ANIMALS = 12` (`src/clueGame/places.ts:36`):
  - the game plays Anywhere (`useAnimalSession.ts:95-97`);
  - the globe shows "Coming soon" (`PlaceCard.tsx:16`, `PlaceList.tsx:22`);
  - the bot's `--deals` skips the place (`balance-044.ts:249`);
  - `dealer-check` and `seeds.ts` throw (`dealer-check.ts:151`, `seeds.ts:50`).
- The bot's rounds mode still deals Oceania (the Baseline's row: 7 animals, 5 sets). That is the bot's own deal, not what players get.
- 7 + 8 = 15. With 5 or more birds shipped, Oceania opens with no code change: `clue_match_places` already has `continent:oceania`, `regions.ts` has `australia-nz` and `melanesia` (IDP is in `melanesia`), and `e2e.mjs:468-470` takes `E2E_PLACE`.
- So "every older Oceania animal still in a set" is measured fresh: `sets`'s Oceania line must show (7 + n)/(7 + n) seeds with a set, the 7 older animals among them. Oceania's own deals and sets have no game baseline; the "befores" are the bot's 5-set row and Anywhere, which W0c records (F10). The e2e Oceania round exists only after the post-merge build.
- **Fewer than 5 shipped** (after leave-outs): Oceania stays Anywhere and the birds still ship (playing Anywhere, and Asia for the hornbill, F2), each only with an Anywhere set and deck (F10's PASS rule). The Oceania round is recorded as "not run: Oceania < 12" in the live-steps item, the PR and the Summary. This is not a stop: the brief's no-seed rule covers it (MUST-decide d).

**F2 · High · The hornbill reaches IDN, so Asia changes; the doc's overlap query can't tell IDP from IDN.**
- Natural Earth has one IDN, and its continent is Asia. The game splits its parts at Lydekker's Line (> 133.2°E, or > 130°E north of 3.5°S) into IDN (Asia) and IDP (Oceania): `scripts/countryShapes.ts:29-41`, copied in `db/schema.sql:253`.
- The doc's overlap query (`docs/SHAPEFILE_BEST_PRACTICES.md:173-179`, `$A/tools/overlap.sql`) reads `natural_earth.countries`, so a New Guinea fill and a Moluccan one both print "IDN".
- Dev, read-only:
  - IDN parts: Halmahera 18,214 km², Seram 17,347, Buru 8,609, Obi 2,500, Bacan, Morotai, and Kai (604 and 417).
  - IDP parts: the mainland 381,927 km², Raja Ampat (Misool 2,009 at 130.13°E 1.88°S, Waigeo, Salawati, Batanta) and Aru (3,918 and 2,326).
- **The hornbill.** Its frame fills Halmahera, Seram and Buru, far over its 5,000 km² line in IDN, where 7 animals already hold IDN (`scripts/content.ts:71-73`). So `ranges` gives it IDN and Asia: Asia goes from 17 to 18 animals, and its bot row, deals and sets change. The DoD asks to say which bird and to compare.
- **The other New Guinea birds.** The cockatoo's Aru and Raja Ampat are IDP. The parrot and the Raggiana are New Guinea only (IDP and PNG).
- The Red List lists "Indonesia" once (Notes), so the country rule needs one more definition.

Fix:
- **Overlap on the game's shapes.** `$A/tools/overlap-game.sql`, generated once by a short `overlap-sql.ts` that prints `BEGIN READ ONLY; WITH ${COUNTRY_SHAPES_CTE}, …`. It applies the kept-presence rule and gives each code its km² and whether it passes the 5 % / 5,000 km² line. Run it as `$A/dev.sh ./scripts/db -v iucn=<id> -f $A/tools/overlap-game.sql`. One copy of the split rule, so DRY. `overlap.sql`'s parts census stays, for specks.
- **The Indonesia row.** An "Indonesia" Country Occurrence row backs both IDN and IDP. Where the assessment gives subnational rows (Papua / West Papua for IDP; Maluku / North Maluku for IDN), each code needs its own row. A code with no backing row goes into `notPresent` as `uncertain` (H29 = a).
  - Aru is in Maluku province but IDP in the game's shapes (`countryShapes.ts:35`). A `Maluku` row backs IDN only where the range text puts the bird on an IDN part (Seram, Kai, Tanimbar and the rest west of the line, `:29`), never through Aru (Gemini SC1).
- **Asia.** dealer-check's PASS and gate cover Asia for the hornbill (F10). W12 compares Asia's bot row, deals and sets with the Baseline.
- **Docs** (W14): one sentence by the doc's overlap query, saying it shows Indonesia as IDN only and that IDN vs IDP comes from the game's shapes.

**F3 · High · Birds hold some signs by class, but no bird carries them. Notes from non-bird mysteries then show birds as not fitting. Pre-existing on `main`; these birds add more cases.**
- **The sweep** (all 206 active signs, `SIGNS` less retired, read by meaning at revision; Fable M1):
  - every bird: `toothless` (`src/clueGame/signs.ts:246`), `eggs_on_land` (`:90`; a floating nest is the one exception, none among the 22 birds), `stands_on_hind_legs` (`:223`), `walks_upright` (`:258`, implies the last; carried by 63);
  - every bird that flies: `wings` (`:265`, carried by 45). `flightless` denies it (`:115`), so the native-hen drops out by rule;
  - nearly every bird, per bird: `egg_guarding` (`:89`). Held only where a source says a parent incubates or guards (quote); never assumed (the Malleefowl's mound).
  - Every other sign is per bird (F9).
- A note is dealt when 2 to 4 of the 5 suspects fit (`animalBoard.ts:250`). A bird that holds the sign but doesn't carry it is shown as not fitting: a false fact.
- **Measured on `main`** (the probe, re-run at revision), notes from a non-bird mystery that show a bird as not fitting:
  - `toothless` and `eggs_on_land`: 28 (Africa 18, mysteries 15, 20, 21; North America 4, mysteries 1, 2; South America 6, at 9, 10, 76, 78);
  - `stands_on_hind_legs`: 4 (South America, 36, 71, 78); `egg_guarding`: 4 (Africa, 7, 11);
  - `walks_upright` and `wings`: none yet (63 and 45 share no set with a bird); Anywhere: 0.

  AF's gate never saw them, because it checks only the signs listed as held-not-carried, and those were the barred ones.
- **Here:**
  - In Oceania, 17 carries `toothless` and `eggs_on_land`, 27 and 67 `toothless`, and 37, 43 and 48 `stands_on_hind_legs`. The 6 mammals fill mammal-only sets; the turtle's set fills across classes.
  - In Asia, the turtles (4, 12, 18) and the pangolins (24, 59) carry the first two, and 24, 25, 28, 35, 40, 59 and 60 `stands_on_hind_legs`. The hornbill is Asia's only bird, so its set and the turtles' sets fill across classes by likeness (`pickSuspectSet`; AF F3).
- **Fixes in Scope don't work:**
  - Carrying the signs on the new birds fixes their own Oceania cases, but makes new false "no"s for the 14 shipped birds wherever old and new birds share a set (Anywhere: the Papuan Hornbill beside Africa's Bucerotiformes). Older profiles are Out of Scope.
  - A class rule ("every bird holds both") is a game-rule change: Out of Scope.

Fix (MUST-decide a; recorded under Decisions):
- The new birds carry none of these six signs.
- `dealer-check --universal toothless,eggs_on_land,stands_on_hind_legs,walks_upright,wings` treats every Aves profile as holding each, less any its own carried signs deny, and prints these entries in a separate "universal" list. W0c re-reads any sign added since and records the final list under Decisions.
- `egg_guarding` goes on each new bird's held-not-carried list with its quote (F9).
- They ship, under **H34 = a**: Danby's answer to the same question ("ship false 'no's on older mysteries that no change to the new bird's profile can fix; list them in the PR and Summary"). The brief says to follow an earlier answer like this, and no handoff item may block. The counts and shares per place (F10) go in the PR body, the Summary and the live-steps item.
- The Summary recommends a later mission add the class rule for the five universal signs, with `egg_guarding` per bird: one change fixes all 22 birds.
- Listed (non-universal) entries keep AF's gate step 1: when the mystery is a new bird, drop that bird's sign.

**F4 · Medium-High · Oceania's round-1 non-bird decks carry 4-letter initials the 320 px check may refuse (H36's bug).**
- The 320 px check (`e2e.mjs:839`) reads round 1's five initials: the first letter of each word, split on spaces and hyphens (`EvidenceGrid.tsx:60`).
- The kept reports: every name of 1–3 letters fits. Of the 4-letter ones, SYBH and PTTS fit, and DWGM (id 32) fails (H36).
- Oceania's 6 mammals make 5-of-6 sets, so every all-mammal deck holds 31 (NHNW) or 27 (WLBE); 67 is ELBE. The new Raggiana Bird-of-paradise is RBOP. None of these has been measured. NHNW has three wide capitals (N, N, W), and DWGM fails with W and M; NHNW is the likeliest to fail.
- So tier b (the brief's preference: round 1 a non-bird deck) may fail on every seed, at 12 minutes a try. AF found this mid-release and had to diagnose it after a restore.

Fix:
- **E0**, a unit before the traces: two runs on pre-birds dev with `E2E_PLACE=continent:oceania E2E_ROUNDS=1` (the check is in round 1; Fable SC2). With Oceania under 12 this plays Anywhere (`e2e.mjs:749` opens `/explore/?place=…`).
  - `seeds.ts world 93 2000 --want-round1 31` and `--want-round1 27,67` pick the seeds: round 1 deals a set holding 31 (world sets #23, #28, #33, #42), or #19 (27 and 67). No world set holds both. With no new birds the tiers are empty, hence the flag (Gemini SC2).
  - Only the 320 px check's detail is read. Place-scoped and end-of-run checks fail on such a run, and the report is still written (`finally`, `:2822`).
  - The result: which of NHNW, WLBE and ELBE fit, proved on the commit before the birds. A failing name's id joins the round-1 skip list.
- **`RBOP` can't be measured before the birds** (no such name on `main`; Fable MISSED). It is the same unchanged code (`EvidenceGrid.tsx:60`) and H36's fault met by a new name, so it goes on the list too (answer c): a failure skips the seed, joins the skip list, and is listed as a display fault on a shipped bird in the Summary and the live-steps item. Never a leave-out: a profile can't change a name.
- `seeds.ts` gains `--skip-round1 <ids>`, as AF skipped id 32 offline after H36.
- At release the skip is narrow (Fable M2). `:839` is one check for three things: the initials fit, the rows keep one height, the board keeps 280 px. A seed is skipped only when the detail shows 5 initials, all shown, rows within 1 px, the board ≥ 280 px, and every `fits: false` name on the list (E0's failing names, `RBOP`). A row or board failure, or any other name that doesn't fit, is a real failure (Release 2.9.4).

**F5 · Medium · The release: the brief's relaxed rules, seed 7 unchanged, cumulative live steps from 14 + n.**
- **Seed 7.** No Oceania bird reaches Africa: the hornbill's westmost range is the Moluccas. Africa is still the largest continent (34 animals vs Oceania's 15), so a plain `e2e:fresh` plays the same pool, and the expected replay is `7 90 55 29`, the Baseline's mysteries. AF's birds left the AS, NA and SA rows unchanged, which shows that birds don't move places they don't reach. W12 checks it with `sets.sh replay africa 7` on the real profiles; if it differs, AF F1's prediction steps apply.
- **Other e2e checks:**
  - The AmphibiaWeb probe picks its own continent (Africa, `e2e.mjs:2552-2556`): unchanged.
  - The `idn` checks (`e2e.mjs:2773-2809`) use fixed ids (5, 12, 17, 24, 25, 27, 28, 40, 44, 67), so the hornbill on both IDN and IDP doesn't touch them.
- **Live steps.** H38 is closed, so nothing is superseded today; the Decision rule is re-checked at release. The new item lists 14 + n GeoJSON files and expects live counts of 92 + n.
- **2.9, relaxed by the brief** compared with AF's release:
  - A run counts if a shipped bird is dealt and every other failure is a coverage miss (H37 = a's wider list, with the icon check narrowed to its no-mismatch case: Release 2.9.2).
  - A pre-existing failure or a test-script gap skips the seed, each only on its signature (Release 2.9.3; the standing answer).
  - Only a real failure stops the release: restore, handoff item, the one accepted stop.
  - If no seed counts: keep the build, record it, write the item, finish.

**F6 · Medium · Tracer risk by map.** km/px comes from the scale bars. Every legend class is in `VOCABULARY`. The page sizes are 3408 px (six maps) and 3360 px (the cockatoo and the Plains-wanderer), both known layouts.

| Map | km/px | Risk | Why |
|---|---|---|---|
| Papuan Hornbill | 1.98 | low | coasts everywhere, from the Moluccas to the Solomons |
| Pesquet's Parrot | 1.09 | low | New Guinea coasts; its Possibly Extant class isn't kept (presence 3) |
| Raggiana | 0.57 | low | south-east New Guinea coasts; finer than any bird placed so far (0.77), but within the design |
| Palm Cockatoo | 1.23 | low | two landmasses across the Torres Strait, so more coast |
| Malleefowl | 2.15 | medium | continent scale with patchy kept fill; the large hatched Possibly Extinct areas hide reference points (`SKIP_R`); the south coast is in the frame |
| Tasmanian Native-hen | 0.25 | low-medium | the finest yet. The tolerances are in km (τ_acc 2 km = 8 px; RMS 1 km = 4 px); the inset's uncertainty, about 268 px, is under the Ili Pika's 303 px, which placed; the cell cap is at about 0.09; coasts all round |
| Superb Lyrebird | 1.22 | low | south-east coast; the introduced Tasmania class is in AUS anyway |
| Plains-wanderer | 1.20 | medium | mostly hatched, with two small kept patches; coasts only on the south and east edges, so `SPAN_MIN` and aspect are the risk (NA's Sage Grouse refused on aspect with no coast) |

- State borders are drawn, as on NA's US maps, which placed.
- Low inlier fractions: check `isBorder` on a crop (AF's Kori: pale mauve borders refuse). Never tune the thresholds.
- A refusal stands. `--center` is only for `no inset box`. A refused bird is a leave-out.

**F7 · Medium · Sources are thin.**
- ADW is a stub for 7 of the 8 (all but the cockatoo). All About Birds has none of them. Wikipedia isn't cited (NA).
- **BirdLife:** its Wayback captures (2023-03 to 2024-07) postdate the 2017–2018 assessments (parrot, Raggiana, native-hen, lyrebird), so more may pass NA's same-assessment test than AF's 2 of 8. It is the native-hen's main route to habitats (Notes).
- **Tier 3:** `government` (`sources.json`: "Australian Government and others … recovery plans") for the four Australian birds' recovery plans and Conservation Advice. Open papers go in as `literature` (DOI).
- The dealer check, not a trait count, decides a leave-out (AF).

**F8 · Medium · Four assessments are from 2017–2018 and may be superseded:** the parrot (A118772050), the Raggiana (A130413724), the native-hen (A132063003) and the lyrebird (A132071218).
- W0 checks DataCite (prefix 10.83278) as well as Crossref.
- If a newer assessment exists, AF's S2/S11b/S12 rule applies:
  - trace the PNG;
  - `redList` and the trace stay on the PNG's assessment;
  - items only the newer text gives cite it by `url`;
  - flag it in the PR and the Summary;
  - add one non-blocking handoff item for the new map, in H33's form.

**F9 · Low-Medium · Signs.**
- **No barred signs.** The name probe bars no sign for 7 birds. The Plains-wanderer is barred only from `kopjes` ("plains"), which it doesn't hold.
- **No new sign is expected.** The birds split by region (`melanesia` vs `australia-nz`), habitat, diet, size within the small band, and `one_island`.
- **The native-hen:**
  - it carries `flightless`, so it walks (`animalBoard.ts:325`, D2);
  - `swimmer` (`signs.ts:238`) is withheld, because the owner decision is still open (brief), and goes on its held-not-carried list;
  - a `swimmer` note needs 2 suspects that fit: 17 and 48 carry it, and they share a set with a bird only if the turtle's set takes the devil;
  - any such entry is handled like F3's: listed and shipped (MUST-decide b).
- **`one_island`** (`signs.ts:160`: New Guinea and Tasmania count; two islands don't). 43, 48 and 67 hold it, so Oceania deals it.
  - The parrot, the Raggiana and the native-hen carry it only if a source says the whole range is on one island.
  - The native-hen's map has an Extant & Introduced class: if that range is off Tasmania, the sign doesn't hold. T3 settles this from its map and records it, so its profile unit doesn't reopen it (Fable SC4).
  - Otherwise it goes on the held-not-carried list.
- **`egg_guarding`** (F3): on each bird's held-not-carried list where a source says a parent incubates or guards, with the quote; not carried.
- **`feeds_on_ground`** (held by 27, 31, 37, 48 and 67): carry it only with AF's "most of its food" quote; otherwise list it as held, not carried.
- W13's content review checks every dealt note against the new birds it shows as not fitting (AF's crane `often_in_trees`).

**F10 · Low · The mission tools need more repointing than the Baseline did.**
- **`$A/paging-thresholds.txt` is missing** (`seeds.ts:20` reads it). Copy AF's (C144 5, C320 10, C390 10, from 50 sheets in 10 reports) and confirm it with `paging-thresholds.py` over AF's reports plus the Baseline's.
- **`ts.sh:7`** writes `/tmp/ccbaf-*`, the same paths as AF's tools. Change it to `/tmp/ccboc-`.
- **`dealer-check.ts`:**
  - The gate (`:149-151`) loops over `[continent, null]` and throws under 12. Loop over every continent any new bird has, plus Anywhere, skipping (with a printed line) any continent under 12.
  - The held file (`:63-70`, `:88-92`) accepts only new birds' `iucnId`s, so older birds' barred signs are invisible in sets they share with a new bird (Anywhere: the Papuan Hornbill beside 87 and 89). Accept any Aves profile's `iucnId`; `birdIds` stays `id ≥ firstId`, so only sets holding a new bird are scanned (Gemini M2). W0c seeds `$A/birds/held-not-carried.json` with Africa's entries as they are (22682638 `feeds_on_ground`; 22680945 `burrower`, `feeds_on_ground`).
  - Add `--universal <signs>` (F3).
  - Per place, print listed and universal entries apart, and the share of rounds that deal one: (start animal, mystery) pairs with a false "no" over starts × 5, as `useAnimalSession` picks them (Fable SC1). Asia's line is the hornbill's share.
  - PASS (`:121-138`; Fable M3) needs a set and deck on each of the bird's continents with 12 or more animals; a continent under 12 prints "plays Anywhere". When none has 12, PASS needs its Anywhere set and deck; no set is the brief's "too few traits to deal a round" leave-out. Today `if (place) pass = false` (`:128`) never judges Anywhere, so such a bird would PASS and ship never dealt.
- **`seeds.ts`:** add `world` (requested `null`, as `useAnimalSession` does on fallback), `--skip-round1 <ids>` (F4) and `--want-round1 <ids>` (seeds whose round 1 deals every id given; E0). It still throws for an Oceania under 12 (fail fast).
- **`overlap-sql.ts`** (F2).
- **`sets`:** run it on `africa asia north-america south-america oceania world`. Its check compares only the places in the before file, so W12 reads Oceania's line explicitly: (7 + n)/(7 + n) seeds with a set for n ≥ 5, the all-bird count, birds per set, and the classes birds share sets with; for n < 5, the `world` line.
- **The Anywhere before** (Fable MISSED). The Baseline ran no `world` place, yet Anywhere is what Oceania players get today. W0c saves it before P1 changes a profile: `sets.sh sets world`, `balance-044.ts --deals --places world` and the bot's `--places world` row (`sets-before-world.txt`, `deals-before-world.txt`, `balance-before-world.txt`). The DoD's "every older Oceania animal still in a set" then has a real before for 17, 27, 31, 37, 43, 48 and 67.

**F11 · Low · Docs** (W14, in Scope):
- `SHAPEFILE_BEST_PRACTICES.md`, Bird-specific notes: Oceania's km/px outcomes, and the IDN/IDP overlap sentence (F2).
- `CONTENT_SOURCES.md`: the Indonesia row rule with Aru (F2), the class-wide bird signs and `egg_guarding` per bird (F3), and Oceania's route results (F7). Its false-"no" paragraph (`:140`) says "The release waits for the owner's answer on each one"; replace that sentence with the rule bird missions now follow: ship, list the entries and shares per place in the PR, the Summary and the live-steps item, never block (H34 = a; Danby's standing answer, 2026-12-08). A new bird's own note still drops its sign. Otherwise this release breaks the doc its profiles must meet (Fable M1).
- `birds-candidates.md`: Oceania's outcome.
- `AGENTS.md`: the Birds line (Oceania, ids 93–100).
- `CONTEXT.md`: only if a term changes.

**Checked and fine:**
- **Names.** Every order and family the candidates CSV gives from the Red List and BirdLife (Bucerotidae, Psittacidae, Paradisaeidae, Cacatuidae, Megapodiidae, Rallidae, Menuridae, Pedionomidae, and their orders) has a glossary entry. eBird's Psittaculidae has none. W0a confirms the family each assessment gives; a missing one gets an inserted step, tests first.
- **Anchors.** PNG (OC1; the cockatoo is "AUS, PNG") and AUS (OC2) are each held by 3–4 profiles.
- **Older animals.** The only new code is SLB (the hornbill). No other animal holds it, so the two-animal rule drops it; record it as "traced, single holder". AUS (4), PNG (3), IDP (3) and IDN (7) already have 2 or more holders, so no older animal's countries can change. The expected `ranges` diff is the new profiles only.
- **Maps.** Legend classes and page layouts are all known. No map reaches NZL or TLS.

### Target design

**Boundaries and data flow:** as AF.
- Content: profiles from id 93, and `citations.json`.
- Dev data: the trace loads, one `ranges`, the post-merge build.
- Docs.
- Mission tools in `$A/tools/`, never committed.

No repo code change is planned. A sign, name, glossary, tracer or pipeline fix comes only by the brief's rules, tests first, as an inserted unit. The flow: PNG → trace → dev load → game-shape overlap + Country Occurrence → profile → `ranges` → dealer check, gate and bot → PR → deployed commit `D` → dev build → handoff.

**Rules carried from AF unchanged:**
- the country rule (H29 = a, with AF F5's territory rule), plus F2's Indonesia row;
- the anchor rule;
- the source order: the assessment by route 4 with the DataCite check, ADW, open papers, tier 3, BirdLife by the same-assessment test, then Wikipedia only through an online cited source;
- `size` from the highest tier that states a mass, never AVONET;
- Expected red (only `content.test.ts` and the every-set check, until `ranges`);
- **Leave-out:**
  - remove the profile and its orphan citations;
  - renumber later ids from 93;
  - re-run `ranges` if it already ran;
  - delete the bird's dev `range_traced` rows in one guarded, recorded transaction;
  - keep its trace in `traces/`.
- **Tracer bug:** an inserted fix unit, then re-run the 6 test maps and the 16 NA and AF bird maps; each must give the same result.

**Changed for this brief:**
- **Failed check:** first a sourced change to the new bird's profile (drop the sign or trait). Otherwise leave out the bird that causes it, or the last one finished if no single bird does, and re-run. No handoff item blocks.
- **Exceptions:**
  - F3's universal entries and any listed entry no change to the new bird's profile can fix: ship and list them (H34 = a).
  - An AF, NA or SA bot row that changes with no bird reaching it: investigate. It is a bug, not a bird's fault: record it, and fix it only if it's in Scope.
- **The gate's output** goes in the PR body, the Summary and the handoff item: listed entries and universal entries, and their shares of rounds, per place.

| Unit | What | Size |
|---|---|---|
| W0a | Assessments for OC1 (hornbill, parrot, Raggiana, cockatoo): route 4; Crossref and DataCite latest check (F8); AF's full W0 record (citation, category, criteria, year, trend, elevation, habitats, the full Country Occurrence table with subnational rows, the anchor's row first, order and family against the glossary); the BirdLife same-assessment test for each capture. A superseded assessment raises its handoff item now. | 1 |
| W0b | The same for OC2 (Malleefowl, native-hen, lyrebird, Plains-wanderer), plus their Australian `government` pages (F7). | 1 |
| W0c | Tools (F10): `dealer-check` (held file for any Aves `iucnId`, seeded with Africa's 2 birds; `--universal`; the PASS rule; shares per place), `seeds.ts` (`world`, `--skip-round1`, `--want-round1`), `overlap-sql.ts`, `ts.sh`, `paging-thresholds.txt`. The universal list re-checked against any sign added since 206 (F3), under Decisions. The Anywhere before: `sets`, `--deals` and the bot's `world` row (F10). Read live again, read-only (expect 92 species and 14 `range_traced` ids; record it). | 1 |
| E0 | The 320 px initials diagnostic (F4): two `E2E_ROUNDS=1` runs on seeds from `--want-round1`. `report.json` only; record the names that fit and the skip list. | 1 |
| T1–T4 | Traces, two per unit: hornbill + parrot; Raggiana + Malleefowl; native-hen + lyrebird; cockatoo + Plains-wanderer. Each: sidecar, `trace`, the overlay read by eye, `load --target phaser_june_dev`, the game-shape overlap (F2), the country check by the rule, the anchor. T3 also settles the native-hen's `one_island` from its map (F9). | 4 |
| P1–P8 | Profiles, one per unit, ids from 93 in the order finished: the six picks, then the cockatoo, then the Plains-wanderer. Each: every item with value, key, page and a quote of at most 25 words; its held-not-carried list (`egg_guarding` where sourced, withheld `swimmer`, unsourced `one_island`, anything the gate drops; F3, F9); `preview` with no `PROBLEM` and no `cite warn`; the photo looked at; Expected red only. | 8 |
| W11 | `ranges` once, off-peak (not 03:00–04:00 UTC). The diff must be the new profiles only (anything else is investigated); the hornbill gets IDN; SLB "traced, single holder". Country Occurrence for each added code; anchors; `npm test` green; `preview` clean. | 1 |
| W12 | Analysis. `dealer-check oceania 93 --universal <W0c's list>`: every bird PASS by F10's rule, decks recorded, the gate on Oceania (if ≥ 12), Asia and Anywhere with shares. The bot on 5 places plus `world` (AF, NA and SA rows equal the Baseline; AS, OC and `world` compared with the Baseline and W0c). Deals: every deck tells 5 apart; new fingerprint. `sets` (F10): every older animal on every continent still in a set; Oceania's line (7 + n)/(7 + n) for n ≥ 5, else the `world` line, against W0c's before; Oceania's all-bird count; Asia's change. Seed-7 replay `7 90 55 29`. A preview of the Oceania seed tiers (`seeds.ts oceania 93 2000 --skip-round1 …`). Oceania's size-band split, before and after. | 1 |
| W13 | Content review by an `architecture-reviewer` subagent: at least 2 traits per bird against the extracts; at least one per bird re-read on its archive copy; every `birdlife` item; every dealt note against the new birds it shows as not fitting (F9). Any change re-runs W12's dealer check, gate and sets. | 1 |
| W14 | Docs (F11), `CONTENT_SOURCES.md:140`'s release sentence included. | 1 |
| W15 | Release prep. `$A/h-draft.md` in H38's form (14 + n files; live 92 + n; placeholders as AF's W15). `$A/pr-body.md`: per bird; trace vs page; the hornbill in Asia; the gate counts; E0's result. Read the release tools through; `test ! -e $A/snapshot`. | 1 |
| W16 | Pre-PR checks: typecheck, lint, test, `preview`, the gate, E2E seed 7 on dev, `site:build` and `e2e:site`, `build` with CI's env, and `git diff --stat origin/main` within Scope. | 1 |

About 22 units, plus 5 stages, 1–4 review fixes and 1–2 release sessions: about 31. The brief's order puts the cockatoo and the Plains-wanderer last everywhere, so a session limit costs the alternates first.

**Release** (AF's procedure 0–4 and `release-state.txt`; `n` = shipped birds):
- **2.2:** `snapshot.sh <merge>`, expecting 92 species (it counts profiles at `<merge>^1`).
- **2.6:** `Pool: <92+n> playable of <92+n> species, …`, with 0 errors and 0 warnings.
- **2.7:** each shipped bird's globe keys equal its game continents, at any n (the globe lists a place's animals at any count; only its play button waits for 12, `PlaceCard.tsx:16`; Fable MISSED): `continent:oceania` for every bird, and `continent:asia` for every bird holding IDN. The dealer check and gate output equal W16's.
- **2.8, seed 7:** strict. Run the replay first. AF's one board-timing re-run applies. Any other failure is a real failure.
- **2.9, the Oceania round.** If n < 5 it is "not run" (F1). Otherwise:
  1. `seeds.ts oceania 93 2000 --skip-round1 <E0's failing ids>` on `D`'s profiles gives tier b and tier a, both filtered by C144 (AF 2.9.1).
  2. Try tier b's candidates, then tier a's. A run **counts** when a shipped bird is a mystery and every other failure is a coverage miss: AF 2.9's list (step 4's checks and H31's six paging checks, by name), plus the icon check (`e2e.mjs:1281`) only when its detail shows `headingMatches: 0`, `mismatched: []`, `groupMismatch: []`, `groupMatches` > 0 and 4 `tiles` (AF's seed 244: no dealt category has a guide heading; Gemini M1). `headingsOneIcon` isn't in that detail; seed 7's strict pass on the same build covers it (the icons come from code, by category). The first run that counts ends 2.9 (Gemini SC3).
  3. **Skip** (record the output, try the next seed) a run whose other failures are only these, each on its signature:
     - the 320 px check, as narrowed in F4 (Fable M2). The failing name's id joins `--skip-round1` for the rest of the search;
     - H37's round-end notes gap (Gemini M1): the witness-note checks of one round n (`:2044-2049`) fail with an empty dialog (`items` [], `witnessCount` ≥ 1), and the block's own screenshot `02c-notes.png` shows the round-end sheet up. Anything else in those checks is real;
     - a check that E0, the Baseline or AF's records show failing the same way before the birds.

     A resume-fixture failure (`:2216-2230`, with `E2E_RESUME_SEED` fixed at 7) gets one re-run of that seed with another `E2E_RESUME_SEED`, judged like any run; the same failure again is real (Gemini SC4).
  4. **Stop** on a real failure (an invariant, a crash on a deck that pages, behaviour met and wrong; any failure that is neither a coverage miss under 2 nor matched by a signature under 3): restore, add a handoff item with the output that also says any earlier live-steps item is paused, and end with `MISSION_BLOCKED`. This is the one accepted stop.
  5. **Budget:** tier b's first 3 runs that aren't skipped, then tier a's; at most 10 runs in all, skips included (about 2 h). If none counts, keep the build (if 2.6–2.8 passed), record "Oceania round not run" with the seeds tried, write the item and finish.
- **4, the handoff item**, in H38's form:
  - a loop over every profile on `D` that credits `sources.iucn_range_traced` (14 + n files);
  - the empty-diff check;
  - both refreshes in one `-1` transaction;
  - the exact check line;
  - an Oceania seed and the birds it deals, or "not run";
  - the gate counts and shares per place (F3, F10), and any display fault 2.9 met on a shipped bird (F4);
  - "After your reply (agents)": the inputs check for all 14 + n ids, then live `species` 92 + n, `clue_match_ranges` 92 + n and `range_traced` 14 + n.

  Supersede an earlier item only by the Decision rule (none today).
- **H33** stays Africa's. If Danby marks it done during this mission, record it under Decisions and leave the retrace to a later mission: other continents' birds are Out of Scope. The live loop uses the woodpecker's GeoJSON on `D`.

**Disk** (3.2 GB free): AF's rules. E0's two runs keep `report.json` only. At most two E2E folders with screenshots. Check `df -h /` ≥ 1 GB before every E2E and build.

### The brief's questions, settled

1. **Baseline 7 < 12:** F1. Oceania opens at 5 or more birds with no code change; the Oceania checks are measured fresh; with fewer than 5, the birds ship and the round is not run.
2. **The per-bird pipeline and ids:** W0a–P8. Ids 93–100 in the order finished; a leave-out renumbers.
3. **IDP vs IDN and similar traps:** F2. Overlap on the game's shapes, the Indonesia row rule, the hornbill in Asia. Bougainville and New Britain are PNG, the Torres Strait is AUS, SLB is a single holder.
4. **Tracer risk:** F6. The Malleefowl and the Plains-wanderer are medium; the native-hen is the finest scale yet, but within the design.
5. **Signs, the flightless swimmer, the dealer check:** F3 (five class-wide signs and `egg_guarding` per bird, listed and shipped), F9 (`swimmer` withheld, `one_island` settled at T3), and dealer-check across Oceania, Asia and Anywhere, older birds' entries included (F10).
6. **The release:** F5 and Release. The scripts are copied and generic (counts from git); the seed search adds a skip list and the brief's relaxed counting; the live steps cover 14 + n files.
7. **Lessons that would break here:**
   - the latest assessment at DataCite (F8);
   - pale borders refuse (F6);
   - 320 px initials (F4, E0 up front; the skip only for named initials);
   - the notes harness gap skips a seed, on its signature (Release 2.9.3);
   - the gate was blind to class-wide signs and to older birds' entries (F3, F10);
   - the C144 crash filter stays;
   - skip lists are applied offline;
   - seed 7 stays strict.

### Rejected alternatives

- **The new birds carry the class-wide signs or `egg_guarding`:** this creates false "no"s against the 14 shipped birds wherever old and new birds share a set, and fixes only part of the problem (F3).
- **A class rule, or the signs added to the 14 older birds:** game rules and existing animals' traits are Out of Scope. Recommended for a later mission.
- **Leaving birds out over universal entries** (the brief's rule read literally): the false "no" is already on `main` in 36 cases, H34 = a answered the same question, and Oceania might then not reach 12.
- **An Anywhere e2e round when n < 5** (Fable SC3): a fallback run fails place-scoped checks by design (F4), so 2.9's rules can't judge it; the brief's no-seed rule already covers n < 5.
- **A third hand-written copy of Lydekker's Line in the overlap SQL:** the rule already has two copies; generating the query from `COUNTRY_SHAPES_CTE` keeps one.
- **A tracer `countries` mode, or rewriting the doc's query:** a code change for a query only agents run. The generated tool plus one doc sentence is enough.
- **Reading the Red List's "Indonesia" as IDN only:** every IDP-only bird would get a false `notPresent` IDP.
- **Skipping E0 and diagnosing at release:** AF did that, and needed a restore and another release session.
- **Fixing the initials overflow in `EvidenceGrid`:** UI is Out of Scope, and the standing answer covers it.
- **A pre-merge dev build to see the Oceania deal:** CI plays dev on every PR, and `seeds.ts` predicts the deal exactly offline (AF).
- **Carrying `swimmer` on the native-hen:** the brief says to leave it out while the owner decision is open.
- **Superseding H38:** it's closed, and the rule supersedes only items still waiting with no reply.
- **Running `ranges` after each profile:** the brief says once (NA, AF).

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

Checked on `f3ab8db0`, 2026-12-08:
- Cited lines opened and right: `places.ts:36`, `useAnimalSession.ts:95-97`, `PlaceCard.tsx:16`, `PlaceList.tsx:22`, `balance-044.ts:249`, `animalBoard.ts:250` and `:325`, `signs.ts` (`toothless`, `eggs_on_land`, `swimmer`, `one_island`), `countryShapes.ts:29-41`, `content.ts:71-73`, `e2e.mjs:468-470`, `:749`, `:839`, `:2773-2809` (fixed ids), `EvidenceGrid.tsx:60`, the doc's overlap query, and `$A/tools` (`ts.sh:7`, `dealer-check.ts:123` and `:149-151`, `seeds.ts:20` and `:50`; `paging-thresholds.txt` is missing).
- Both probes re-run offline. Notes: 28 on `main` (`toothless` 15, `eggs_on_land` 13; Africa 18, North America 4, South America 6), Anywhere 0. Names: 0 barred for 7 birds, `kopjes` for the Plains-wanderer, 14 for the ground-hornbill (the control, as the doc says). No bird 79–92 carries either sign.
- H34, H36 and H37 replies read: as the plan quotes them.
- Not checked: F6's km/px, F7 and F8 (web), F2's island areas (dev queries), F4's world set numbers.

MUST-FIX:
1. **F3's universal list is too short, so the gate under-reports what ships under H34 = a.**
   - The same probe on `main` shows two more signs dealt against birds that hold them: `stands_on_hind_legs` ("rises up or moves on its back legs alone, at least sometimes", `signs.ts:223`) 4 times in South America (mysteries 36, 71, 78), and `egg_guarding` (`signs.ts:89`) 4 times in Africa (mysteries 7, 11). No bird carries either. Every bird holds the first; nearly every bird holds the second.
   - Here: 37, 43 and 48 carry `stands_on_hind_legs` in Oceania, and 24, 25, 28, 35, 40, 59 and 60 in Asia, where every set the hornbill joins is cross-class.
   - `CONTENT_SOURCES.md` (Birds) requires the dealer check to list every false "no" a player can meet. W13 would find these only after the profiles are done.
   - Fix: in W0c, read all 203 active signs once and write down the ones every bird holds by class (at least `toothless`, `eggs_on_land`, `stands_on_hind_legs`); pass that list to `--universal`. `egg_guarding` goes on a bird's held-not-carried list, with its quote, where a source says a parent incubates or guards (not assumed for the Malleefowl). None is carried, for F3's reason. The Summary's class-rule recommendation names the full list.
   - Fix, docs (W14): that doc paragraph says "The release waits for the owner's answer on each one". Replace it with the rule this mission follows (H34 = a and the standing answer: ship, list, never block), or the release breaks the doc the profiles must meet.
2. **The 320 px skip (F4, Release 2.9.3) is too wide.** `e2e.mjs:839` is one check for three things: the initials fit, the rows keep one height, the board keeps 280 px. Skipping "a run that fails the 320 px check" also skips a row or board failure on an Oceania deck, which is a real failure. Fix: skip only when the check's detail shows the rows and the board passing and every `fits: false` initial is a name on the list (E0's, plus `RBOP`: answer c). Anything else in that check is a real failure (2.9.4). Drop "or any other".
3. **With fewer than 5 birds (F1, F10), a bird can PASS with no pool that deals it.** `dealer-check.ts:123-131` fails a missing set only on a continent (`if (place) pass = false`), and F10 turns a continent under 12 into "plays Anywhere". A bird with no Anywhere set would PASS and ship never dealt. Fix: when none of a bird's continents has 12 animals, PASS needs its Anywhere set and deck; no set is the brief's "too few traits to deal a round" leave-out. W12's Oceania lines read `(7 + n)/(7 + n)` for n ≥ 5, and the `world` line for n < 5.

MISSED:
- **No "before" for Anywhere,** which is what Oceania players get today. The Baseline's bot, deals and sets ran without `world`; F10 adds `world` only to the after run, and `sets check` compares only places in the before file. Save `sets`, `--deals` and the bot's row for `world` in W0c, before P1 changes the profiles. The DoD's "every older Oceania animal still in a set" then has a real before for 17, 27, 31, 37, 43, 48 and 67.
- **`RBOP` can't be measured before the birds:** no such name is on `main`, so E0 can't show it "fails on the commit before" (answer c).
- **Release 2.7:** the globe lists a bird under `continent:oceania` at any n; only the card's button is gated by 12. Check globe keys against game continents without the "when Oceania has 12 or more" condition.

SHOULD-CONSIDER:
1. Gate output: per place, the share of rounds affected (H34 gave "at most about 6 % of Africa rounds"), with the hornbill's Asia share on its own line. That is the number Danby needs for the class rule.
2. E0 with `E2E_ROUNDS=1`: the 320 px check is in round 1, so this shortens both runs.
3. If n < 5: one run with `E2E_PLACE=continent:oceania` (it falls back to Anywhere, as E0 does) on a seed that deals a shipped bird, recorded as an Anywhere round beside "Oceania round not run".
4. `one_island` for the native-hen: settle it at T3 from the map (an Introduced class on another island means not held) and record it, so its profile unit doesn't reopen it.

ANSWERS a–d:
- **a · yes, with MUST-FIX 1** (the new birds don't carry the class-wide signs; the entries ship, listed, under H34 = a).
  - No source states "no teeth" for a bird, and the doc leaves unsourced traits out.
  - Carrying them makes two kinds of bird among the 22, which the later class rule would have to undo.
  - The fault is already on `main`. Leaving birds out over it (the brief's rule read literally) would empty Oceania for something no profile causes.
  - Never a blocking handoff item: the counts go in the PR, the Summary and the live-steps item.
- **b · yes** (the native-hen carries `flightless`; `swimmer` is withheld and listed as held, not carried; its entries ship, listed). The brief says so outright. `travelOf` returns `walk` for a flightless bird before it reads `swimmer` (`animalBoard.ts:325`), so nothing else depends on it. Keep the source's quote for swimming in the held list.
- **c · yes, narrowed by MUST-FIX 2** (an initials failure at release is H36's bug: skip the seed, never stop).
  - 31, 27 and 67: pre-existing, once E0 shows it.
  - `RBOP`: the same unchanged code (`EvidenceGrid.tsx:60`) and the fault H36 already showed on `main` (DWGM), met by a new name. Skip the seed, and list it in the Summary and the live-steps item as a display fault on a shipped bird. Not a leave-out: a profile can't change the name.
- **d · yes, with MUST-FIX 3** (n < 5: the birds ship and play Anywhere, and Asia for the hornbill; the Oceania round is "not run"; no stop). The brief's no-seed rule covers it, and nothing breaks: Oceania stays "Coming soon". Say in the Summary how many more birds Oceania needs.

## Architecture review (Astra)

Skipped: usage limit reached; next retry after 2026-12-08 08:36 UTC

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Release 2.9.2 misclassifies H37's round-end witness-notes gap as a passing run and drops the zero-mismatch guard on the icon-heading check.**
   - [plans/2026-12-08-cc-birds-oceania.md:363](file:///srv/critter-ai/worktrees/cc-birds-oceania/plans/2026-12-08-cc-birds-oceania.md#L363) puts both `H37's icon-heading and round-end notes checks` in **counts**.
   - Violates Brief Goal 3 ([plans/2026-12-08-cc-birds-oceania.md:29](file:///srv/critter-ai/worktrees/cc-birds-oceania/plans/2026-12-08-cc-birds-oceania.md#L29)) and H37 ([critter-connect.md:95-102](file:///srv/critter-ai/handoff/critter-connect.md#L95-L102)): the round-end notes gap ([scripts/e2e.mjs:2015-2049](file:///srv/critter-ai/worktrees/cc-birds-oceania/scripts/e2e.mjs#L2015-L2049)) is a test-script gap that must **skip** the seed (2.9.3), not count it as a passing Oceania verification run without verified witness notes.
   - [scripts/e2e.mjs:1281](file:///srv/critter-ai/worktrees/cc-birds-oceania/scripts/e2e.mjs#L1281) bundles 6 assertions into one check (`mismatched.length === 0`, `groupMismatch.length === 0`, `headingsOneIcon`, `headingMatches > 0`, etc.); waiving it unconditionally accepts real icon mismatches.
   - Fix: move the round-end notes gap (when verified as the round-end timing miss) to 2.9.3 (**skip**), and narrow 2.9.2's icon-heading waiver to `headingMatches === 0` with `mismatched.length === 0 && groupMismatch.length === 0 && headingsOneIcon`.

2. **False-"no" gate (`dealer-check.ts`) is blind to older shipped birds' barred signs in Anywhere sets.**
   - [docs/CONTENT_SOURCES.md:140](file:///srv/critter-ai/worktrees/cc-birds-oceania/docs/CONTENT_SOURCES.md#L140) requires listing every false "no" a player can meet on the continent and on Anywhere; [plans/2026-12-08-cc-birds-oceania.md:88](file:///srv/critter-ai/worktrees/cc-birds-oceania/plans/2026-12-08-cc-birds-oceania.md#L88) requires fixing a false "no" on a new bird by dropping its sign.
   - [dealer-check.ts:69-70](file:///srv/critter-ai/agent-state/missions/cc-birds-oceania/tools/dealer-check.ts#L69-L70) and [dealer-check.ts:88-92](file:///srv/critter-ai/agent-state/missions/cc-birds-oceania/tools/dealer-check.ts#L88-L92) restrict `held-not-carried.json` keys to `id >= firstId`, so Africa's barred signs in [held-not-carried.json:2-26](file:///srv/critter-ai/agent-state/missions/cc-birds-africa/birds/held-not-carried.json#L2-L26) (id 87 Southern Ground-hornbill `feeds_on_ground`, id 88 Ground Woodpecker `burrower` and `feeds_on_ground`) cannot be loaded.
   - Because `pickSuspectSet` ([src/clueGame/animalBoard.ts:216-218](file:///srv/critter-ai/worktrees/cc-birds-oceania/src/clueGame/animalBoard.ts#L216-L218)) clusters relatives first, in Anywhere the Papuan Hornbill (`Bucerotiformes · Bucerotidae`, noted at [plans/2026-12-08-cc-birds-oceania.md:201](file:///srv/critter-ai/worktrees/cc-birds-oceania/plans/2026-12-08-cc-birds-oceania.md#L201)) pairs with 87 and 89, and Oceania's ground birds carrying `feeds_on_ground` can deal it against 87 or 88 with zero gate output.
   - Fix: in W0c, allow `dealer-check.ts`'s `held-not-carried.json` to accept any Aves profile's `iucnId` (keeping `birdIds` as `id >= firstId` for `withBird`), and seed Oceania's file with Africa's existing entries (`22682638`, `22680945`).

SHOULD-CONSIDER:
1. **Maluku subnational rule vs Aru Islands ([plans/2026-12-08-cc-birds-oceania.md:174-181](file:///srv/critter-ai/worktrees/cc-birds-oceania/plans/2026-12-08-cc-birds-oceania.md#L174-L181), [scripts/countryShapes.ts:29-40](file:///srv/critter-ai/worktrees/cc-birds-oceania/scripts/countryShapes.ts#L29-L40)):** Aru is in `IDP` in the game's shapes, but administratively in Indonesia's Maluku province. If Palm Cockatoo's assessment lists subnational `Maluku` for Aru, don't let that row auto-back a trace speck in `IDN` (check the Range Description against Lydekker's Line).
2. **`seeds.ts world` in E0 ([plans/2026-12-08-cc-birds-oceania.md:219,291](file:///srv/critter-ai/worktrees/cc-birds-oceania/plans/2026-12-08-cc-birds-oceania.md#L219), [seeds.ts:109-110](file:///srv/critter-ai/agent-state/missions/cc-birds-oceania/tools/seeds.ts#L109-L110)):** Before birds exist (`id >= 93` empty), `seeds.ts` outputs 0 seeds for both tiers; add a `--want-round1 <ids>` flag in W0c so E0 can actually select round-1 seeds holding 31, 27, and 67.
3. **Tier-b strict preference vs budget ([plans/2026-12-08-cc-birds-oceania.md:32,362-366](file:///srv/critter-ai/worktrees/cc-birds-oceania/plans/2026-12-08-cc-birds-oceania.md#L362-L366)):** As written, 2.9.2 accepts any coverage-miss run immediately, making 2.9.5's "3 counted attempts per tier" unreachable; clarify whether tier b stops on first countable run or tries up to 3 for a strict pass before keeping the best countable one.
4. **Fixed `E2E_RESUME_SEED=7` on Oceania ([scripts/e2e.mjs:22,2219-2230,2283,2307](file:///srv/critter-ai/worktrees/cc-birds-oceania/scripts/e2e.mjs#L2219-L2230)):** Every `E2E_PLACE=continent:oceania` run reuses `RESUME_SEED=7` regardless of `E2E_SEED`; if Oceania seed 7 hits a resume-setup miss (releasing all look-alikes or escaping early), override `E2E_RESUME_SEED` rather than mistaking it for a per-seed or content failure.

## Revision notes

Architect, 2026-12-08, on `d8d13f82`. Every cited line re-opened; the notes probe re-run on `main`. All 5 MUST-FIX taken.

- **Fable M1 (sign sweep):** done at revision over all 206 active signs (Fable counted 203). Universal: `toothless`, `eggs_on_land`, `stands_on_hind_legs`, plus `walks_upright` (carried by 63) and `wings` (carried by 45; `flightless` denies it, so the native-hen drops out by rule). `egg_guarding` per bird, with a quote. None carried. The probe confirms Fable's 8 extra cases (36 on `main`). W0c re-checks signs added since. W14 replaces `CONTENT_SOURCES.md:140`'s "release waits" sentence. Changed: F3, F9, F11, W0c, P1–P8, W14, Rejected.
- **Fable M2 (320 px skip):** skip only when the detail shows 5 initials, all shown, rows within 1 px, board ≥ 280 px, and every `fits: false` name on the list (E0's, `RBOP`). Anything else in `:839` is real. "Or any other" dropped. Changed: F4, Release 2.9.3.
- **Fable M3 (PASS with no pool):** when none of a bird's continents has 12, PASS needs its Anywhere set and deck; no set is a leave-out. W12's Oceania line is (7 + n)/(7 + n) for n ≥ 5, else the `world` line. Changed: F1, F10, W12.
- **Gemini M1 (2.9.2):** the round-end notes gap is now a skip, on a signature (`:2044-2049` with an empty dialog, `witnessCount` ≥ 1, `02c-notes.png` showing the end sheet). The icon waiver is narrowed to `headingMatches: 0`, both mismatch lists empty, `groupMatches` > 0 and 4 tiles. Partly adapted: `headingsOneIcon` isn't in `:1281`'s printed detail, so the waiver can't test it. Seed 7's strict pass on the same build covers it, since icons come from code by category. Changed: F5, Release 2.9.2–2.9.4.
- **Gemini M2 (older birds' entries):** the held file accepts any Aves `iucnId`. `birdIds` stays `id ≥ firstId`. W0c seeds the file with Africa's 22682638 and 22680945. Changed: F10, W0c.
- **Fable MISSED, all taken:** the Anywhere before in W0c (F10); `RBOP` can't be measured pre-birds, so it is listed by answer c, skips, is reported as a display fault and is never a leave-out (F4); Release 2.7 checks the globe at any n.
- **SHOULD-CONSIDER taken:**
  - Fable 1: shares per place;
  - Fable 2: E0 with `E2E_ROUNDS=1`;
  - Fable 4: the native-hen's `one_island` at T3;
  - Gemini 1: Aru against the `Maluku` row;
  - Gemini 2: `--want-round1`;
  - Gemini 3: the first run that counts ends 2.9, and the budget counts non-skipped runs per tier, with at most 10 in all;
  - Gemini 4: one re-run with another `E2E_RESUME_SEED`.
- **SHOULD-CONSIDER declined:** Fable 3, the Anywhere run when n < 5. A fallback run fails place-scoped checks by design, so 2.9 can't judge it, and the brief's no-seed rule covers it (Rejected).

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-12-08 05:00 UTC · Baseline: tools copied and repointed; typecheck, lint 0; test 339 + 1 todo; balance (5 places), deals `44e7ad93`, sets; E2E seed 7 1358/1358. Found Oceania has 7 animals (< 12), so it plays as Anywhere until ≥ 5 birds ship.
- 2026-12-08 07:10 UTC · Architecture (architect): F1–F11 + units; key: Oceania a pool only with ≥5 birds; hornbill reaches IDN (Asia 17→18), overlap query on game shapes; birds lack `toothless`/`eggs_on_land` (28 false "no"s already on main, ship under H34 = a); E0 probes 320 px initials (NHNW, WLBE, ELBE) pre-birds. MUST-decide a–d for reviewers. H38 closed by Danby meanwhile (live 92 species), nothing to supersede. Plan only; no checks needed.
- 2026-12-08 05:20 UTC · Fable review: APPROVE_WITH_CHANGES, 3 MUST-FIX (full signs sweep for --universal; narrow 320 px skip; <5 birds needs Anywhere set+deck to PASS). Plan only; no checks needed.
- 2026-12-08 07:25 UTC · Astra review: skipped (exit 3, usage limit until 08:36 UTC); brief has no wait-for-Astra rule. Plan only; no checks needed.
- 2026-12-08 05:31 UTC · Gemini review: APPROVE_WITH_CHANGES, 2 MUST-FIX (2.9.2 counts H37 round-end notes gap + waives whole icon check: move to skip, narrow waiver; dealer-check blind to older birds' held-not-carried in Anywhere: accept any Aves iucnId, seed with Africa's), 4 SHOULD-CONSIDER. Plan only; no checks needed.
- 2026-12-08 07:55 UTC · Revision (architect): all 5 MUST-FIX taken (universal signs +stands_on_hind_legs/walks_upright/wings, 36 on main; narrow 320 px skip; Anywhere set+deck for PASS when n<5; H37 notes gap → skip, icon waiver narrowed; held file accepts any Aves iucnId, seeded w/ Africa's); Fable MISSED folded in; 7 of 8 SHOULD-CONSIDER adopted. Plan only; no checks needed.

## Summary
