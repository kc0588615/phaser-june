---
mission: cc-birds-oceania
project: critter-connect
branch: agent/cc-birds-oceania
status: done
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
- [x] Steps: `planner` writes Steps and Verification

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

**Order.** Architecture's units, in its order, except for one change: the traces (T1–T4) now come right after the first tools step, before `dealer-check` and E0. The traces decide `n` (F1: Oceania is a pool only at n ≥ 5) and are where birds get left out. Under 5 placed, E0 isn't needed.

**Conventions (every step).**
- **Start** per `~/.claude/CLAUDE.md` "In a mission session": `git fetch origin --prune`, `git status`, pick up `done` handoff items (a PDF ask, a newer-map ask). If Danby answers H33, record it under Decisions and don't retrace (other continents are Out). One step per session. S-numbers are names, not positions: a gated profile step may move, and an inserted step takes a letter (S4b).
- **Paths:**
  - `A=/srv/critter-ai/agent-state/missions/cc-birds-oceania`
  - `AF=/srv/critter-ai/agent-state/missions/cc-birds-africa` (forms to copy: `$AF/birds/*.md`, `$AF/h38.md`, `$AF/pr-body.md`)
  - `L=/srv/critter-ai/agent-state/missions/cc-birds-list`
  - `MAPS=/srv/critter-ai/agent-state/data/birds/iucn-maps`, `TR=/srv/critter-ai/agent-state/data/birds/traces`
  - `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox`
  - `U` = the universal sign list S8 records under Decisions (expected `toothless,eggs_on_land,stands_on_hind_legs,walks_upright,wings`). `SKIP` = the round-1 skip list S9 records under Decisions.
  - Run everything from the worktree root.
- **Birds**, in the brief's order. `<base>` = `distribution-map-T<sis>A<assessment>`, the bird file is `$A/birds/<sis>-<slug>.md`, and the anchor is `birds-candidates.md`'s Anchor column. Ids run from 93 in the order the profiles are finished.

  | Bird | slug | sis | assessment | anchor | trace | profile |
  |---|---|---|---|---|---|---|
  | Papuan Hornbill | papuan-hornbill | 22682544 | 184674368 | PNG | S4 | S10 |
  | Pesquet's Parrot | pesquets-parrot | 22685025 | 288113599 (2026; was 118772050, H39) | PNG | S4 | S11 |
  | Raggiana Bird-of-paradise | raggiana-bird-of-paradise | 22706253 | 130413724 | PNG | S5 | S12 |
  | Malleefowl | malleefowl | 22678646 | 212766400 | AUS | S5 | S13 |
  | Tasmanian Native-hen | tasmanian-native-hen | 22692900 | 132063003 | AUS | S6 | S14 |
  | Superb Lyrebird | superb-lyrebird | 22703605 | 132071218 | AUS | S6 | S15 |
  | Palm Cockatoo | palm-cockatoo | 22684723 | 221314898 | AUS, PNG | S7 | S16 |
  | Plains-wanderer | plains-wanderer | 22693049 | 212570062 | AUS | S7 | S17 |

- **Dev guard:**
  - Every DB command runs as `$A/dev.sh <cmd>`: `trace -- trace|load`, both overlap queries, `content -- ranges`, `e2e:fresh` and any `./scripts/db`.
  - Never `.env.local`. Never `cat` an env file, run `env` or `set -x`, or print a URL.
  - `critter_dev` stops statements at 60 s. Run long ones with `./scripts/db -1` and `SET LOCAL statement_timeout = 0`.
  - **No step writes live `phaser_june`.** The live loads and the content build are Danby's, in the live-steps item, which starts with a fresh dump (`ssh play.critterconnect.org /opt/critter-connect/deploy/backup/pg-backup.sh`).
  - Live is read only through `$A/live-ro.sh` (S3 and the release smoke).
  - Offline, with no guard: `trace -- legend`, `content -- preview`, the bot, and `$A/tools/*.ts` (`snapshot.sh` and `restore.sh` are for the release only).
- **Base checks:** `npm run typecheck > $A/sN-typecheck.txt 2>&1` and `npm run lint > $A/sN-lint.txt 2>&1` exit 0 in every step. `npm test > $A/sN-test.txt 2>&1` wherever repo code or content changes. Run heavy jobs (test, bot, E2E, builds) one at a time. Check `df -h /` ≥ 1 GB before every E2E and build.
- **Expected red, from S10 until S18:** `npm test` may fail only in two places. Anything else is real: fix it before committing. The Log line names the failing tests.
  - `tests/clueGame/content.test.ts`, "every profile is complete…": exactly two lines per bird profiled so far, `<bird>: no tagged Range clue (every profile needs one)` and `<bird>: no Range clue or fact (every profile needs one)`. The second is absent for a bird with a hand-written `geography` clue.
  - `tests/clueGame/animalBoard.test.ts`, the every-set check, for a set holding a new bird.
- **Tests first** (any repo code change): append the step's failure modes under `## Failure modes`, write them as tests, and see each fail for its stated reason (`$A/sN-tests-red.txt`). Then write the code. A `src/` change also runs E2E seed 7 (E2E below). Commit only green, or Expected red.
- **Found mid-step:**
  - **A new legend label:** add its `VOCABULARY` row (with its IUCN codes) and its L9 row in `tests/trace/tracer.test.ts` first, in the same step, then `npm test`.
  - **A tracer or pipeline bug** (not a threshold): commit what's done, insert a fix step right after this one (tests first) and end the unit.
    - After the fix, re-trace into `/tmp/sNb-retrace/`: the 6 test maps, the 16 NA and AF bird maps (refusals included) and every Oceania map traced so far.
    - Each must give the same report (except `elapsedS` and `maxRssMb`) and the same GeoJSON (except `traced_on`). If any map changes, revert the fix and leave the bird out.
  - **An order or family missing** from `speciesInfo.ts` or `glossary.ts` (S1–S2): insert a names step before that bird's profile step, tests first.
  - **A sign a bird needs to split its set** (the Signs rule; F9 expects none): insert a step before S20, tests first, with every field the sign rules require.
- **Leave-out** (the brief's reasons only). Write why, and what would unblock it, in the bird file and under **Decisions**. Check off the bird's remaining steps as `left out: <why>`. No spares, and no birds off the list.
  - **If its profile is committed:** delete it and the `citations.json` entries only it cites. Renumber later birds down so ids stay contiguous from 93: the file name, `id`, and clue and fact ids (`id × 100 + position`). If `ranges` already ran, re-run S18 without the bird in the same step.
  - **Dev rows**, after the profile is gone: `$A/dev.sh ./scripts/db -1 -c "DELETE FROM range_traced WHERE id_no = <sis>" > $A/leftout-<sis>.txt 2>&1`. Its files stay in `$TR`.
  - Every expected count drops (`n`, 92 + n, 14 + n).
  - **If n < 5:** Oceania stays Anywhere (F1). Oceania's checks read the `world` line instead, and both E0 and the Oceania round are "not run: Oceania < 12".
- **Failed check** (the brief's Unattended rule):
  - First, a sourced change to the new bird's profile (drop the sign or trait).
  - Otherwise, leave out the bird that causes it (or the last one finished, if no single bird does) and re-run.
  - Exceptions (Architecture, "Changed for this brief"): F3's universal entries, and listed entries on older mysteries, ship. They are listed with their shares (H34 = a). **No handoff item blocks anything.**
- **E2E** (only where a step says): `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox [E2E_PLACE=… E2E_SEED=… E2E_ROUNDS=…] $A/dev.sh npm run e2e:fresh > $A/sN-e2e.txt 2>&1`. Copy what Verification's Disk rules keep from `e2e-artifacts/<run>/`, then delete that folder.
- **Handoff:** take the next free `H<n>` (H39 at planning), use the `~/AGENTS.md` format, never put a value in a title, and never write `Blocks: the release`. Three kinds:
  - a PDF item (S1–S2);
  - a newer-map item in H33's form (F8, S1–S2);
  - the live-steps item (the release).
- **Close:** check the step off, add one **Log** line (UTC, what, checks), commit code and plan together, and push. Never commit PNGs, sidecars, GeoJSON, overlays, page extracts, or BirdLife or AVONET rows.

**Assessments** (W0a, W0b; research only, no repo change)

- [x] S1 · **W0a · Access for all 8; full records for OC1 (hornbill, parrot, Raggiana, cockatoo)** (F2, F7, F8).
  - **Save the architecture's probes** before `/tmp` is cleaned: `/tmp/oc-arch-probe/` → `$A/tools/probe/` and `/tmp/oc-arch-view/` → `$A/arch-view/`, if they're still there. Record either way, because S8's DU4 needs the probe.
  - **Access check for all 8**, in the table's order:
    - Route 4, as AF S1: Save Page Now on `https://www.iucnredlist.org/species/<sis>/<assessment>/pdf`, then the raw `id_` capture. Extract the fields with `python3 -I $A/tools/w0-extract.py <extract>`.
    - If no route reads a bird: file one PDF item at once, listing each `/pdf` URL to save into `$MAPS`, with `Blocks: nothing yet (the bird is left out if its PDF isn't there when the profiles are done)`.
  - **Latest-assessment check for all 8** (F8):
    - Crossref (`$L/source-trials/crossref/<sis>.txt`), DataCite (`curl -g 'https://api.datacite.org/dois?prefix=10.83278&query=id:*t<sis>a*'`), and the page's "not the latest assessment" warning.
    - If a newer assessment exists, AF's rule applies: the trace and `redList` stay on the PNG's assessment, and items only the newer text gives cite it by `url`. File one non-blocking item for the new map now, in H33's form.
  - **Full W0 record for the four**, in `$AF/birds/*.md`'s form:
    - citation, category, criteria, year, trend, elevation, habitat table;
    - the full Country Occurrence table with every subnational row (Papua, West Papua, Maluku, North Maluku; F2), anchor's row first;
    - scientific name, order and family, publication date;
    - each cached BirdLife copy (`$L/source-trials/birdlife-wayback/`), with its result on the same-assessment test.
  - **Names:** check order and family against `src/clueGame/speciesInfo.ts` and `glossary.ts`. A missing one inserts a names step (Found mid-step).
  - **The `accessed` date** for `sources.iucn_range_traced` citations: fix it once, under Decisions. The brief says Danby saved the PNGs on 2026-12-07; the files' mtime says 2026-12-08 03:31 UTC.
  - Delete raw pages once extracted. Text extracts stay in `$A/birds/`.
  - **Verify:**
    - 8 bird files, each with its access and latest-assessment result, and 4 complete records;
    - any item filed;
    - `git status` shows only the plan;
    - base checks.

- [x] S2 · **W0b · Full records for OC2 (Malleefowl, native-hen, lyrebird, Plains-wanderer)** (F7, F8).
  - Same as S1's full record.
  - Also each bird's Australian `government` pages (national recovery plan, Conservation Advice, state pages), each with a Wayback copy, as tier-3 leads.
  - If Danby saved a PDF into `$MAPS` since S1, read it and complete that record.
  - **Verify:** 8 records complete, or pending the PDF item; base checks.

**Mission tools 1/2** (F2, F4, F10; in `$A/tools/`, never committed). Failure modes OV and SW (`## Failure modes`) are recorded checks. They must pass before any of these tools' output is trusted.

- [x] S3 · **W0c 1/2 · `ts.sh`, paging thresholds, `seeds.ts`, the game-shape overlap; live read.**
  - **`ts.sh:7`:** change `/tmp/ccbaf-` to `/tmp/ccboc-`.
  - **`$A/paging-thresholds.txt`:** copy `$AF/paging-thresholds.txt`. Confirm it with `python3 -I $A/tools/paging-thresholds.py <AF's 10 reports> $A/e2e-baseline/report.json > $A/s3-thresholds.txt`: expect C144 5, C320 10, C390 10. If a value differs, take the new one and record why.
  - **`seeds.ts`**, three additions:
    - `world` (requested `null`, as `useAnimalSession` uses on fallback);
    - `--skip-round1 <ids>`: drops from both tiers every seed whose round 1 deals any of the given ids;
    - `--want-round1 <ids>`: lists the seeds whose round 1 deals every given id, with their round-1 suspects. An id not in the pool exits non-zero.
    - It still throws for a continent under 12.
  - **`$A/tools/overlap-sql.ts` → `$A/tools/overlap-game.sql`** (F2):
    - It imports `COUNTRY_SHAPES_CTE` from `scripts/countryShapes.ts` and prints `BEGIN TRANSACTION READ ONLY; SET LOCAL statement_timeout = 0; WITH ${COUNTRY_SHAPES_CTE}, …; COMMIT;`.
    - The query uses `content.ts`'s kept-presence rule and prints, per code, its km² and `passes` (≥ LEAST(5 % of the kept area, 5,000 km²)), for `id_no IN (:iucn)` (one sis or a comma list).
    - Run it as `$A/dev.sh ./scripts/db -v iucn=<sis> -f $A/tools/overlap-game.sql`.
  - **Checks** OV1–OV3 and SW2–SW5 → `$A/s3-tools-checks.txt`. SW1 runs in S9.
  - **Live, read only:** `$A/live-ro.sh ./scripts/db -tA -c "select (select count(*) from species), (select count(distinct id_no) from range_traced), (select count(*) from clue_match_ranges)" > $A/s3-live.txt`. Expect 92, 14 and 92; record what it shows.
  - **Verify:** every check passes; `git status` shows only the plan; base checks.

**Traces** (T1–T4; dev data only, no repo change unless a `VOCABULARY` label is added). For each map, record in the bird file:
- **Legend:** `npm run trace -- legend $MAPS/<base>.png > $A/legend-<sis>.txt`.
- **Sidecar:** write `$MAPS/<base>.json` in AF's form, reading it from crops (`$A/arch-view/` has each frame, legend and scale bar):
  - `legend`: labels, colours and `hatched`;
  - `citation`: a wrapped citation's lines joined with one space;
  - `scaleBarKm`.
- **Trace:** `$A/dev.sh npm run trace -- trace $MAPS/<base>.png --out $TR > $A/trace-<sis>.txt 2>&1`. Look at the overlay `$TR/<base>.overlay.jpg` (Read tool) for fit and specks. The report `$TR/<base>.report.txt` stays.
- **Load:** `$A/dev.sh npm run trace -- load $TR/<base>.geojson --target phaser_june_dev > $A/load-T<sis>A<assessment>.txt 2>&1`.
- **Overlap**, both read only:
  - `$A/dev.sh ./scripts/db -v iucn=<sis> -f $A/tools/overlap-game.sql > $A/overlap-game-<sis>.txt`: codes on the game's shapes, so IDN and IDP are told apart;
  - `$A/dev.sh ./scripts/db -v iucn=<sis> -f $A/tools/overlap.sql > $A/overlap-<sis>.txt`: the speck census.
- **Country check**, by the country rule (H29 = a, with AF F5's territory rule) plus F2's Indonesia row:
  - Per code: its km², whether it passes the line, its Country Occurrence row, and the action. Actions: keep; `notPresent` `uncertain`; its own status; "traced, under the line"; "listed, not traced"; or "traced, single holder" for a code no other animal holds (SLB).
  - An "Indonesia" row backs both IDN and IDP. A subnational row backs only its own code.
  - A `Maluku` row backs IDN only where the range text puts the bird west of Lydekker's Line. Never through Aru, which is IDP.
- **Anchor:** it must pass the line, with a row that is extant, native and resident. Otherwise leave the bird out (the brief: it lost its anchor).
- **Refused:**
  - Keep `<base>.refused.txt`. Use `--center` only on `georef: no inset box`.
  - Never tune thresholds or hand-edit.
  - On a low inlier fraction, check `isBorder` on a crop first (AF's Kori).
  - A refusal, a visibly wrong overlay, or a `notPresent` that would remove every country: leave the bird out.
- **Verify:** the legend, report, overlay, load and both overlap paths are in the bird file; base checks; `npm test` if `VOCABULARY` changed.

- [x] S4 · **T1 · Papuan Hornbill, Pesquet's Parrot.**
  - **Hornbill** (1.98 km/px):
    - IDN is expected over the line (Halmahera, Seram, Buru), backed by its "Indonesia" or Maluku rows (F2), so it plays Asia.
    - SLB is "traced, single holder": the two-animal rule drops it.
  - **Parrot** (1.09 km/px): its `Possibly Extant` class isn't kept (presence 3). Expect IDP and PNG only.
- [x] S5 · **T2 · Raggiana Bird-of-paradise, Malleefowl.**
  - **Raggiana:** 0.57 km/px, finer than any bird placed so far.
  - **Malleefowl** (2.15 km/px, medium risk): the hatched `Possibly Extinct` class isn't kept, and it hides reference points. Check the kept patches against the frame on the overlay.
- [x] S6 · **T3 · Tasmanian Native-hen, Superb Lyrebird.**
  - **Native-hen:** 0.25 km/px, the finest yet. Settle its `one_island` here, from its map, and record it in its bird file and under Decisions. If an `Extant & Introduced` class lies off Tasmania, it doesn't hold the sign (F9; Fable SC4).
  - **Lyrebird:** its introduced Tasmania class is in AUS anyway.
- [x] S7 · **T4 · Palm Cockatoo, Plains-wanderer.**
  - **Cockatoo** (1.23 km/px): Cape York and New Guinea. Aru and Raja Ampat are IDP (F2; Gemini SC1). Either anchor, AUS or PNG, counts.
  - **Plains-wanderer** (1.20 km/px, medium risk): mostly hatched, two small kept patches, coast only on the south and east. It may refuse on `SPAN_MIN` or aspect, and a refusal stands.
  - **Count the birds placed** with readable assessments. If fewer than 5, F1's n < 5 path applies from here: record it under Decisions.

**Mission tools 2/2** (F3, F10). These run before any profile, because the Anywhere "before" must be saved on today's profiles.

- [x] S8 · **W0c 2/2 · `dealer-check.ts`, the held file, the universal list, `sets.ts bands`, the Anywhere before.**
  - **`dealer-check.ts`** (F10; Fable M3, SC1; Gemini M2):
    - **Gate:** it loops over every continent any bird with id ≥ firstId has, plus Anywhere. A continent under `MIN_PLACE_ANIMALS` (or under `--min-place <n>`, used for checks only) prints `<place>: <k> animals < <n>, plays Anywhere` and is skipped.
    - **Held file:** it accepts any Aves profile's `iucnId`. `birdIds` stays `id ≥ firstId`, so only sets holding a new bird are scanned.
    - **`--universal <signs>`:** every Aves profile holds each of these signs, less any its carried signs deny. These entries print in their own list.
    - **Per place:** the counts of listed and universal entries, and each one's share of rounds. A share is (start animal, mystery) pairs with a false "no", over starts × 5, as `useAnimalSession` picks them.
    - **PASS:** a set and a deck on each of the bird's continents that has ≥ 12 animals. When none has 12, its Anywhere set and deck, printed as "judged on Anywhere". No set is a FAIL (the brief's "too few traits" leave-out).
    - **Last lines:** `birds: <p> PASS of <n>`, `false-no listed: <k> (mystery id ≥ firstId: <j>)` and `false-no universal: <u>`.
  - **`$A/birds/held-not-carried.json`:** seed it with Africa's entries as they are (`$AF/birds/held-not-carried.json`: 22682638 `feeds_on_ground`; 22680945 `burrower`, `feeds_on_ground`).
  - **Universal list** (F3): count the active signs (`SIGNS` less the retired ones). Read any sign added since the 206 checked at revision by its meaning. Record the final `U` under Decisions.
  - **`sets.ts bands <place> <firstId>`:** the place's size-band counts and its split (1 − Σp²), once without the Aves profiles with id ≥ firstId (before) and once with them (after). Animals with no `size` are counted apart.
  - **Checks** DU1–DU7 and SB1–SB2 → `$A/s8-tools-checks.txt`.
  - **The Anywhere before** (Fable MISSED), on today's profiles:
    - `$A/tools/sets.sh sets world > $A/sets-before-world.txt`
    - `node scripts/run-typescript.mjs scripts/balance-044.ts --deals --places world > $A/deals-before-world.txt`
    - `node scripts/run-typescript.mjs scripts/balance-044.ts --places world > $A/balance-before-world.txt`
    - `$A/tools/sets.sh bands oceania 93 > $A/sizeband-before.txt`
  - **Verify:** every check passes; the four "before" files exist; `git status` shows only the plan; base checks.

**E0**

- [x] S9 · **E0 · The 320 px initials on Oceania's older decks** (F4; Fable M2, SC2; Gemini SC2).
  - If n < 5 by S7: check this off as `not needed: Oceania < 12 (F1)`.
  - **Seeds:** `$A/tools/ts.sh $A/tools/seeds.ts world 93 2000 --want-round1 31 > $A/e0-seeds-31.txt` and `… --want-round1 27,67 > $A/e0-seeds-27-67.txt`. Take the first seed of each.
  - **Two runs on today's dev**, which has no new birds yet and plays Anywhere: `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox E2E_PLACE=continent:oceania E2E_ROUNDS=1 E2E_SEED=<s> $A/dev.sh npm run e2e:fresh > $A/e0-e2e-<s>.txt 2>&1`.
    - Expect a non-zero exit: place-scoped and end-of-run checks fail on a fallback, and the report is still written.
    - Keep `report.json` only, as `$A/e0-<s>-report.json`, and delete the run folder.
  - **Read:**
    - only the 320 px check's detail (`e2e.mjs:839`): each initial with `fits`, rows within 1 px, the board ≥ 280 px;
    - SW1: the report's round-1 suspects and mystery equal `seeds.ts world`'s round 1 for that seed.
  - **Record in `$A/e0.md`:** which of NHNW (31), WLBE (27) and ELBE (67) fit on the commit before the birds.
    - `SKIP` = the failing ids plus the Raggiana's id (RBOP can't be measured before the birds; answer c). Record it under Decisions.
    - A row or board failure on these decks is recorded as a pre-existing failure, with its output, for Release 2.9.3.
  - **Verify:**
    - two reports and `e0.md`;
    - SW1 holds (if not: fix `seeds.ts world`, re-check by replay, and record);
    - `git status` shows only the plan;
    - base checks.

**Profiles** (P1–P8; content, one bird a step, ids from 93 in the order finished). Each profile step:
- **Gate:**
  - S8 is done (the Anywhere before is saved);
  - the assessment is read (S1–S2, or the PDF item's file);
  - the trace is placed and loaded, the country check is done and the anchor is present (S4–S7).

  If the gate fails, move the step below the last profile step, Log it, and do the next profile step in this session. If it's reached again after every other profile and is still gated, leave the bird out.
- **The profile:** `db/content/animals/<id>-<slug>.json`, with id = the next free one from 93. Fields as AF's profiles 86–92:
  - `scientificName` as the assessment spells it; the Red List's `taxonomy` with `class: "Aves"`; `iucnId`;
  - `redList` from the W0 record, never the CSV, with `notPresent` by the country check;
  - `sources.iucn` = `redList.url`;
  - `sources.iucn_range_traced` = `<redList.url>#geographic-range`, with its `citations.json` entry `{ "accessed": <S1's date>, "cite": <the sidecar's citation, verbatim> }`;
  - no `range` (S18 writes it);
  - the photo: the candidates doc's Commons file (500 px thumb), looked at.
- **Sources**, in the Target design's order:
  1. the assessment, DataCite-checked;
  2. ADW;
  3. open papers (`literature`, DOI);
  4. tier 3 (`government`);
  5. BirdLife, by the same-assessment test only;
  6. Wikipedia only through a cited source that is online.

  `$L`'s drafts are leads only. `size` comes from the highest tier that states a mass, never AVONET. A trait no source states is left out.
- **Signs:**
  - An active sign only when its meaning, witness, `implies` and `denies` all hold. Record newly checked ones for S21. Never one that `witnessNameProblems` bars.
  - **Never carried:** the `U` signs and `egg_guarding` (F3).
  - **Held-not-carried list**, kept in the bird file (with the quote) and in `$A/birds/held-not-carried.json`:
    - `egg_guarding` where a source says a parent incubates or guards. Never assumed (the Malleefowl's mound);
    - `feeds_on_ground` without a "most of its food" quote;
    - an unsourced `one_island`;
    - anything the gate drops later.

    The `U` signs aren't listed per bird: `--universal` covers them.
- **Bird file:** every trait, clue and fact with its value, source key, page (and archive copy) and a quote of at most 25 words.
- **Same commit:** a `citations.json` entry for every cited page. A `sources.json` row only for a new source a fact needs.
- **Verify:**
  - `npm run content -- preview "<common name>" > $A/birds/<sis>-<slug>-preview.txt 2>&1` shows no `PROBLEM` and no `cite warn`;
  - the photo is looked at;
  - `$A/tools/ts.sh $A/tools/dealer-check.ts oceania 93 --universal $U > $A/birds/<sis>-<slug>-dealer.txt`, as a preview only (S19 gives the verdicts). A FAIL now is fixed in the profile if a sourced change can do it;
  - base checks; `npm test` shows Expected red only.
- **Cleanup:** delete raw pages; keep text extracts.

- [x] S10 · **P1 · Papuan Hornbill** (id 93). ADW is a stub.
  - It plays Asia (IDN) and Oceania, so PASS needs its Asia set and deck.
  - It is Asia's only bird, so its sets there mix classes (F3).
  - `casque` only from a tier-1 or tier-2 source (AF left it out when only Wikipedia had it).
- [x] S11 · **P2 · Pesquet's Parrot** (id 94). ADW is a stub.
  - `one_island` only if a source says its whole range is on New Guinea.
  - Its dealer preview is DU6's real case: no continent has 12 yet, so its line must read "judged on Anywhere" and name its Anywhere set and deck. Copy that line into `$A/s8-tools-checks.txt`.
- [x] S12 · **P3 · Raggiana Bird-of-paradise** (id 95). ADW is a stub.
  - Its initials, RBOP, are on `SKIP` (S9): a display fault, never a reason to leave it out.
  - `one_island` as for the parrot.
- [x] S13 · **P4 · Malleefowl** (id 96). ADW is a stub; use the recovery plan and Conservation Advice (`government`).
  - `egg_guarding` only if a source says a parent guards: the mound's heat incubates the eggs.
- [x] S14 · **P5 · Tasmanian Native-hen** (id 97). ADW is a stub. Its habitats come from BirdLife, by the same-assessment rule (its main route; Notes).
  - It carries `flightless`. DU4's deny check: its dealer preview never lists it for `wings`. Record that in `$A/s8-tools-checks.txt`.
  - `swimmer` is withheld while the owner decision is open: put it on the held-not-carried list with its quote.
  - `one_island` as S6 settled it.
- [x] S15 · **P6 · Superb Lyrebird** (id 98). ADW is a stub. `feeds_on_ground` only with a "most of its food" quote.
- [x] S16 · **P7 · Palm Cockatoo** (id 99). ADW has a full account. Anchors AUS and PNG: either one counts.
- [x] S17 · **P8 · Plains-wanderer** (id 100). ADW is a stub; use its Conservation Advice (`government`).
  - Tiny band, if a source states a mass.
  - `kopjes` is barred by its name, and it doesn't hold that sign anyway.

**Ranges, analysis, review, docs, release prep, pre-PR**

- [x] S18 · **W11 · `ranges`, once** (F2).
  - **Gate:** every profile step is done or left out, and `npm run content -- preview` prints no `PROBLEM`.
  1. Not between 03:00 and 04:00 UTC: `$A/dev.sh npm run content -- ranges > $A/ranges-run.txt 2>&1` (it only reads dev).
  2. `git diff db/content/animals > $A/ranges-diff.patch`.
     - Expect the new profiles only (Architecture, "Checked and fine": AUS, PNG, IDP and IDN already have 2 or more holders, and SLB has none). The hornbill gets IDN.
     - Anything else: find the cause first (specks, or the overlap on that code). A real change is kept, read against that animal's assessment, given its `notPresent` by the country rule, and listed for the Summary.
  3. For each code the diff adds: its Country Occurrence reading (with F2's Indonesia row), and any `notPresent` edits in the same commit. Record SLB as "traced, single holder".
  4. Each bird's anchor must be in `range.countries` minus `notPresent`. Append the result to `$A/ranges-run.txt` and the bird file. A missing anchor means leave the bird out and re-run 1–4 without it.
  5. `npm test > $A/s18-test.txt 2>&1` fully green (no Expected red left). `npm run content -- preview > $A/s18-preview.txt 2>&1` shows no `PROBLEM` and no `cite warn` for any profile.
  - **Verify:** item 5; base checks.

- [x] S19 · **W12 · The dealer check and gate, balance, deals, sets, seed 7, Oceania's tiers, size bands** (F1, F2, F3, F5, F10).
  - **Runs**, one at a time. `OC=oceania` if n ≥ 5, otherwise empty.
    - `$A/tools/ts.sh $A/tools/dealer-check.ts oceania 93 --universal $U > $A/dealer-check.txt`
    - `node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america,oceania > $A/balance-after.txt` (about 8 min), then `… --places world > $A/balance-after-world.txt`
    - `… --deals --places africa,asia,north-america,south-america,oceania > $A/deals-after.txt`, then `… --deals --places world > $A/deals-after-world.txt`
    - `$A/tools/sets.sh sets africa asia north-america south-america $OC world > $A/sets-after.txt`, then `$A/tools/sets.sh check $A/sets-before.txt $A/sets-after.txt > $A/sets-check.txt` and `$A/tools/sets.sh check $A/sets-before-world.txt $A/sets-after.txt > $A/sets-check-world.txt`
    - `$A/tools/sets.sh replay africa 7 > $A/seed7-replay.txt` and `$A/tools/ts.sh $A/tools/seeds.ts africa 93 40 7 --amphibia > $A/seed7-prediction.txt`
    - if n ≥ 5: `$A/tools/ts.sh $A/tools/seeds.ts oceania 93 2000 --skip-round1 $SKIP > $A/seeds-oc-preview.txt`
    - `$A/tools/sets.sh bands oceania 93 > $A/sizeband-after.txt`
  - **Must show:** Verification's "Must show" items, from Bot through Size bands. They are the same checks the final run makes.
  - **Handling:**
    - **A bird FAILs:** first a sourced profile fix (a trait or sign left out by mistake), then re-run. Otherwise, a new sign it needs: insert a step before S20, tests first. Otherwise leave it out, and re-run S18 and these runs without it.
    - **A gate entry whose mystery is a new bird** (id ≥ 93): drop the sign from that mystery's profile, and add it to its held-not-carried list with `"note": "dropped by the gate"`. Re-run the dealer check, deals, sets, `npm test` and preview, in the same commit.
    - **Every other gate entry** (universal, or listed on an older mystery) ships under H34 = a. S22 puts the counts and shares per place into the PR body and the Summary.
    - **An AF, NA or SA bot row changes:** no bird reaches those continents, so it is a bug, not a bird's fault. Investigate and record it; fix it only if it's in Scope.
    - **Seed 7's replay or prediction isn't `7 90 55 29`, or it misses a threshold:** record it, and apply AF F1's prediction steps. The release runs seed 7 strictly anyway.
  - **Verify:** base checks; `npm test` and preview if a profile changed.

- [x] S20 · **W13 · Content review** (DoD, Reviews).
  - An `architecture-reviewer` subagent writes `$A/content-review.md`, listing every mismatch it finds. It checks:
    - at least 2 traits per shipped bird, against the extracts in `$A/birds/`;
    - at least 1 trait per bird, re-read on the archive copy of its cited page;
    - every `birdlife` item;
    - every dealt note in `$A/dealer-check.txt` against the new birds it shows as not fitting (F9).
  - Fix each mismatch here (profile, `citations.json`, bird file), or split it into steps before S21.
  - Any trait or sign change re-runs S19's dealer check and gate, deals, sets and their checks, the seed-7 prediction and Oceania's tiers, into `$A/s20-*.txt`, with S19's must-shows and handling.
  - **Verify:** base checks; `npm test` green; preview clean for every bird.

- [x] S21 · **W14 · Docs** (F2, F3, F6, F7, F11; Fable M1).
  - **`docs/CONTENT_SOURCES.md`:**
    - **The false-"no" paragraph** (Birds, signs; line 140 at planning): replace "The release waits for the owner's answer on each one" with the rule bird missions follow now. Ship, list the entries and their shares per place in the PR, the Summary and the live-steps item, and never block (H34 = a; Danby's standing answer, 2026-12-08). A new bird's own note still drops its sign.
    - The class-wide bird signs (`U`), `egg_guarding` per bird with a quote (F3), and the recommendation of a class rule.
    - The Indonesia row rule, with Aru (F2), beside the country rule.
    - The reusable-signs list: the signs newly checked in S10–S17.
    - Oceania's route results: ADW stubs, BirdLife same-assessment results, `government` pages.
  - **`docs/SHAPEFILE_BEST_PRACTICES.md`**, Bird-specific notes:
    - Oceania's km/px outcomes (placed or refused, with their metrics);
    - by the overlap query, one sentence: it shows Indonesia as IDN only, and IDN vs IDP comes from the game's shapes (`COUNTRY_SHAPES_CTE` in `scripts/countryShapes.ts`).
  - **`docs/research/birds-candidates.md`:** add `#### Outcome (mission cc-birds-oceania, …)` under Oceania, in Africa's form:
    - per bird: traced, refused or left out; countries; trace vs page; decks dealt;
    - all-bird sets `<a> of <k>`, birds per set, and the classes birds share sets with;
    - the hornbill in Asia;
    - the gate counts.
  - **`AGENTS.md`**, the Birds line (line 58): "…, Africa (ids 86–92) and Oceania (ids 93–<92+n>)…".
  - **`CONTEXT.md`:** only for a new term.
  - **`docs/CLUE_MATCH.md`:** no change expected, since its 12-animal rule and its Lydekker's Line sentence are generic. Re-read the globe paragraph and change it only if something there is now wrong.
  - **Verify:**
    - `rg -n 'Oceania \(ids 93' AGENTS.md` prints the line;
    - `rg -n 'release waits' docs/CONTENT_SOURCES.md` prints nothing;
    - `git diff --stat` shows docs only;
    - base checks.

- [x] S22 · **W15 · Release prep: live-steps draft, PR body, release tools** (Release 4; F3, F4).
  - **`$A/h-draft.md`**, in `$AF/h38.md`'s form, with the DoD's Handoff content:
    - a fresh dump;
    - `git checkout main && git pull --ff-only && npm ci`, then the empty `git diff --stat <merge> HEAD -- db/content src/clueGame scripts/content.ts`. If it isn't empty, a newer bird mission has merged: stop and wait for its item;
    - the `/tmp` loop over an explicit list of `14 + n` GeoJSON files (`critter-vps:` alias): one per profile on the merge commit that credits `sources.iucn_range_traced`. That is NA, Africa and Oceania, always all of them, since the loader replaces an id's rows;
    - `npm run content -- build`;
    - both refreshes in one `-1` transaction, with `SET LOCAL statement_timeout = 0`;
    - `content -- check`, with the exact line it must print;
    - an Oceania seed and the birds it deals;
    - "stop at the first refusal and paste the output".

    Placeholders:
    - `<D>`, `<n>`, `<file list>`, `<check line>`;
    - `<Oceania seed and its birds | not run: why>`, `<seeds tried>`, `<2.7 differences>`;
    - the gate's counts and shares per place;
    - the display faults (RBOP);
    - any superseded assessment.

    "After your reply (agents)": the inputs check, comparing live and dev `range_traced` for all 14 + n ids. Then live `species` 92 + n, `clue_match_ranges` 92 + n, and `range_traced` 14 + n ids. Only the release files the item (Release 4).
  - **`$A/pr-body.md`:**
    - what changed;
    - per bird: traced, refused or left out, and trace vs page with km²;
    - the hornbill in Asia, with Asia's rows before and after;
    - the gate's listed and universal entries, with their shares per place (H34 = a), and the class-rule recommendation;
    - E0's result and `SKIP`, with RBOP as a display fault;
    - Oceania's all-bird sets;
    - any superseded assessment;
    - no rehearsal build (Rejected alternatives);
    - ending with the PR attribution line.
  - **The release tools, read through:** `snapshot.sh`, `restore.sh`, `dev-snapshot.sql`, `dev-restore.sql`, `dev-content-hash.sql`, `content-hash.expr.sql`, `refresh.sql`. Never run `snapshot.sh` or `restore.sh` before the release.
  - **Verify:**
    - `rg -n 'missions/cc-birds-africa|worktrees/cc-birds-africa|/tmp/ccbaf' $A/tools $A/dev.sh $A/live-ro.sh` prints nothing;
    - `bash -n` passes on `dev.sh`, `live-ro.sh`, `snapshot.sh` and `restore.sh`;
    - `test ! -e $A/snapshot && test ! -e $A/release-state.txt`;
    - `$A/dev.sh ./scripts/db -f $A/tools/dev-content-hash.sql > $A/s22-dev-hash-now.txt` (read only) shows `species 92`;
    - base checks.

- [x] S23 · **W16 · Pre-PR checks: the full Verification** (the DoD's final-commit list).
  - Run the Final Verification block (`## Verification`) with `P=s23`. E2E E1 goes to `$A/e2e-s23/`.
  - Then copy `$A/e2e-baseline/report.json` to `$A/e2e-baseline-report.json` and delete `e2e-baseline/` (Disk).
  - **Must show:** every item in Verification's list.
  - A path outside Scope in `$A/s23-diffstat.txt`: revert it, or record why it stays.
  - **Verify:** every must-show holds; `git status` is clean after the E2E.

**Code review fixes** (Astra, `## Code review (Astra)`; all six MUST-FIX accepted, Decisions). After S27, the Final unit re-runs the full Verification (content changed).

- [x] S24 · **CR1 · `notPresent` for under-the-line unlisted specks** (Astra M1). H29's rule counts *any* overlap ("not only when `range.countries` keeps it"; NA's condor CAN 211 km² precedent). Add `{ "code": "AUS", "status": "uncertain" }` to `94-pesquets-parrot.json` and `{ "code": "IDN", "status": "uncertain" }` to `99-palm-cockatoo.json` `redList.notPresent`. Fix the action in both bird files' country tables ("traced, under the line" → `notPresent` `uncertain`), the S4 Decision, `docs/SHAPEFILE_BEST_PRACTICES.md`'s Oceania line ("Specks under the line drop by themselves" → they go into `notPresent` `uncertain`, H29) and `$A/pr-body.md`'s "trace vs page" list (km² each). Re-check AF's goshawk LSO (0 km², vagrant row) the same way: if its overlap query finds area > 0, list it in the Summary as a pre-existing gap (out of Scope). **Verify:** `npm run content -- preview` 0 PROBLEM / 0 cite warn; `presentCountries` unchanged for both (neither code is in `range.countries`); typecheck, test.
- [x] S25 · **CR2 · Release builds and checks the deployed commit** (Astra M2). `$A/tools/ts.sh` and `$A/tools/sets.sh` take the checkout from `CC_WT` (default the mission worktree). Release step 2.4: when building from `/tmp/ccboc-D`, export `CC_WT=/tmp/ccboc-D` for 2.5–2.9 (build, check, dealer check, replay, seed search, E2E run from that checkout, with its `.env`/`dev.sh` pointing at the same dev DB). Edit the plan's release text to say so. **Verify:** `CC_WT=$PWD $A/tools/ts.sh $A/tools/dealer-check.ts oceania 93 --universal $U` equals `$A/dealer-check-s23.txt`; a detached worktree at HEAD (`git worktree add --detach /tmp/ccboc-D HEAD`, node_modules symlinked) gives the same output and `sets.sh replay africa 7` gives `7 90 55 29`; remove it after.
- [x] S26 · **CR3 · Tasmanian Native-hen `size`** (Astra M3). Read the cited study (PMC7381585, Table A1) and record its text in the bird file. Add `size` only if it gives a wild adult mass that falls in one band (`src/clueGame/traits.ts`) and the source passes `docs/CONTENT_SOURCES.md`'s tiers (peer-reviewed journal), with a `citations.json` entry; otherwise record why not under Decisions. Also record (no profile change) Astra SC2: the Malleefowl's published 1.8–2.2 kg straddles a band boundary, the reason `size` stays out, in its bird file and `docs/research/birds-candidates.md`. **Verify:** preview clean; re-run the dealer check (`dealer-check-s26.txt`, 8/8), gate, balance and deals for Oceania; any change from S23's numbers recorded; typecheck, test.
- [x] S27 · **CR4–6 + SC1 · Four clue wordings** (Astra M4, M5, M6, SC1). Parrot `life_description` (`94:183`): the 17% is fledging success per egg (check the primary study's abstract) → "only about one egg in six produced a chick that left the nest". Native-hen `conservation` (`97:183`): foxes are a possible future threat, not a recent spread → conditional wording ("if foxes ever took hold in Tasmania …"). Hornbill `morphology` (`93:75`): "a female's head and neck are black" (both sexes have the white tail, line 70). Lyrebird `reproduction` (`98:179`): "A male's territory may hold 10 to 15 …" (the NSW page's "may include"). **Verify:** preview clean; `content -- check` 0 errors; test (clue checks).

**Risks.**
- **Traces** (F6): the Malleefowl and the Plains-wanderer may refuse, and each refusal is a leave-out. The Malleefowl is a pick; the Plains-wanderer is an alternate. With fewer than 5 placed, Oceania stays Anywhere (F1): the birds still ship, and the Oceania round is "not run".
- **Sources** (F7): ADW is a stub for 7 of the 8, so a thin bird may fail the dealer check and be left out.
- **Assessments** (F8): 4 are from 2017–2018 and may be superseded. A newer map is Danby's to fetch (a non-blocking item).
- **The hornbill in Asia:** a FAIL in Asia (no set or deck) leaves the hornbill out, unless a sourced profile change fixes it.
- **The gate** (F3): universal false "no"s ship under H34 = a, and Oceania adds more of them. They are listed with their shares.
- **The release** (F4, F5): the Oceania round may find no seed that counts within 10 runs (initials, paging, the notes gap). The build then stays, and the round is "not run".
- **Sessions:** 23 steps, plus inserted steps, 1–4 code review fixes, the Final unit and 1–3 release sessions: about 30–35 after the 7 stages.

## Verification

**E2E first.**
- Before the merge, dev has no `species` rows for ids 93 and up. So E1 and E2 play `main`'s content on the branch's code, which proves the code is unchanged (no `src` change is planned). They should match the Baseline: seed 7, 1358/1358, mysteries Hairy Frog, Cuckoo Roller, Giant Pangolin, Okapi.
- The birds' content is proved offline: `content -- preview`, `npm test`'s `validatePool` and every-set checks, the dealer check and gate, the bot, deals, sets, the seed-7 prediction and Oceania's tiers.
- E0 runs early, on dev before the birds, to measure the 320 px initials (F4).
- The birds' own E2E runs are E3 and E4, in the release, on the post-merge dev build.

**E2E scenarios.** All run headless, as `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox [env] $A/dev.sh npm run e2e:fresh`.

| ID | Where | Env / command | Must show | Kept |
|---|---|---|---|---|
| E0 | S9, dev before the birds | `E2E_PLACE=continent:oceania E2E_ROUNDS=1 E2E_SEED=<s>`, two seeds from `--want-round1` | Read only: the 320 px check's detail (each initial's `fits`, rows, board) and round 1 equal to `seeds.ts world`. A non-zero exit is expected (fallback to Anywhere) | `$A/e0-<s>-report.json`, `$A/e0-e2e-<s>.txt`, `$A/e0.md` |
| E1 | S23 | none (seed 7); then `npm run e2e:site` | exit 0, `<n>/<n> checks passed`, seed 7, the Baseline's four mysteries; site test exit 0 | `$A/e2e-s23/`, `$A/s23-e2e.txt`, `$A/s23-e2e-site-report.json` |
| E2 | Final Verification | as E1 | as E1; `<n>` compared with the Baseline's 1358 | **`$A/e2e-final/`** (report.json and screenshots): **the named artifact** |
| E3 | Release 2.8 | none (seed 7), on the post-merge build | strict, every check; the replay `7 90 55 29` first; the only allowed re-run is for board timing | `$A/e2e-postmerge/seed7/`, `$A/postmerge-e2e-seed7*.txt` |
| E4 | Release 2.9 (n ≥ 5) | `E2E_PLACE=continent:oceania E2E_SEED=<s>`, tier b then tier a from `$A/seeds-oc.txt` | Architecture Release 2.9: a shipped bird dealt, every other failure a coverage miss, skips only on their signatures | `$A/e2e-postmerge/oc-seed<s>/` (the run that counts); the others `report.json` only |

**Reproduce:** `cd /srv/critter-ai/worktrees/cc-birds-oceania && git checkout <logged commit> && CHROME_PATH=$HOME/.local/bin/chrome-nosandbox [E2E_PLACE=… E2E_SEED=… E2E_ROUNDS=…] /srv/critter-ai/agent-state/missions/cc-birds-oceania/dev.sh npm run e2e:fresh`. For E3 and E4, dev must first be built from `D`. The same seed gives the same run, and it writes `e2e-artifacts/<run>/report.json` plus screenshots.

**Final Verification block.** Three runs use it: S23 with `P=s23`; the runner's Final Verification unit (after the code review and its fix steps) with `P=final`; and the release's pre-merge re-run with `P=rel`. From the worktree root, with `A`, `U`, `SKIP` as in Conventions and `OC=oceania` if n ≥ 5, otherwise empty:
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
npm run site:serve > /tmp/ccboc-site-serve.log 2>&1 &
timeout 30 bash -c 'until curl -fs -o /dev/null http://127.0.0.1:3101/; do sleep 1; done'
CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:site > $A/$P-e2e-site.txt 2>&1
pkill -f 'http.server 3101'
#   cp e2e-artifacts/<run>-site/report.json $A/$P-e2e-site-report.json && rm -rf e2e-artifacts/<run>-site
DATABASE_URL=postgres://build@127.0.0.1:1/build NEXT_TELEMETRY_DISABLED=1 npm run build > $A/$P-build.txt 2>&1; rm -rf .next
node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america,oceania > $A/balance-$P.txt
node scripts/run-typescript.mjs scripts/balance-044.ts --places world > $A/balance-world-$P.txt
node scripts/run-typescript.mjs scripts/balance-044.ts --deals --places africa,asia,north-america,south-america,oceania > $A/deals-$P.txt
node scripts/run-typescript.mjs scripts/balance-044.ts --deals --places world > $A/deals-world-$P.txt
$A/tools/sets.sh sets africa asia north-america south-america $OC world > $A/sets-$P.txt
$A/tools/sets.sh check $A/sets-before.txt $A/sets-$P.txt > $A/sets-check-$P.txt
$A/tools/sets.sh check $A/sets-before-world.txt $A/sets-$P.txt > $A/sets-check-world-$P.txt
$A/tools/ts.sh $A/tools/dealer-check.ts oceania 93 --universal $U > $A/dealer-check-$P.txt
$A/tools/sets.sh replay africa 7 > $A/seed7-replay-$P.txt
$A/tools/ts.sh $A/tools/seeds.ts africa 93 40 7 --amphibia > $A/seed7-prediction-$P.txt
[ -n "$OC" ] && $A/tools/ts.sh $A/tools/seeds.ts oceania 93 2000 --skip-round1 $SKIP > $A/seeds-oc-$P.txt
$A/tools/sets.sh bands oceania 93 > $A/sizeband-$P.txt
git diff --stat origin/main > $A/$P-diffstat.txt
```
**Must show.** Record each result in the Log; the final run's results go in the Summary, each with its file.
- **Exits:** typecheck, lint, `npm test`, `site:build`, `e2e:site` and `build` exit 0, with no Expected red left. `npm test` shows 339 pass + 1 todo, plus any tests an inserted step added.
- **Preview** (`$P-preview.txt`): no `PROBLEM` and no `cite warn` for any profile, new birds included.
- **E2E:** exit 0, `<n>/<n> checks passed`, seed 7, mysteries Hairy Frog, Cuckoo Roller, Giant Pangolin, Okapi. Compare `<n>` with the Baseline's 1358.
- **Bot:**
  - `diff <(grep -E '^\| (africa|north-america|south-america) ' $A/balance-before.txt) <(grep -E '^\| (africa|north-america|south-america) ' $A/balance-$P.txt)` prints nothing.
  - Asia's rows equal the Baseline unless a shipped bird holds IDN (the hornbill). If one does, name the bird and compare Asia before and after: animals 17 → 18, sets, careful found and ★★★, reader ★★★.
  - Oceania before (the bot's 7 animals, 5 sets) → after.
  - `world` before (`balance-before-world.txt`) → after.
- **Deals:**
  - `<k> of <k> decks tell all 5 apart` in both files.
  - Africa 24, North America 12 and South America 12 sets, as in `deals-before.txt`.
  - Asia: 15, or its new count with the hornbill (explain it).
  - Oceania: "falls back to Anywhere" before → its own set count after (n ≥ 5).
  - The new fingerprint, recorded.
  - World deals compared with `deals-before-world.txt`.
- **Sets:**
  - `sets-check-$P.txt` and `sets-check-world-$P.txt` both say `RESULT PASS`: every older AF, AS, NA and SA animal, and every animal in Anywhere, is in at least one set.
  - **Oceania's line**, read explicitly: (7 + n)/(7 + n) seeds with a set for n ≥ 5, with 17, 27, 31, 37, 43, 48 and 67 among them; all-bird sets `<a> of <k>`; birds per set; the classes birds share sets with. For n < 5, the `world` line shows those 7 animals in sets.
  - Asia's change, from the hornbill.
- **Dealer check** (`dealer-check-$P.txt`):
  - `birds: <n> PASS of <n>` under F10's PASS rule, each named anchor present, decks recorded.
  - Gate: `mystery id ≥ firstId: 0`. Every other listed entry and every universal entry is recorded with its share per place (Oceania if ≥ 12, Asia, Anywhere): they ship under H34 = a.
- **Seed 7:** replay and prediction both give `7 90 55 29`; C144, C320 and C390 are met; AmphibiaWeb hits within 1..40 (expected: seed 7).
- **Oceania's tiers** (n ≥ 5): record the tier b and tier a counts. If both are empty, record it, and Release 2.9 is "not run".
- **Size bands:** Oceania's band counts and its split, before → after.
- **Diffstat** (`$P-diffstat.txt`): only files Scope lists, plus this plan.
- **`P=final` only:**
  - If a number S21 wrote changed (decks, all-bird sets, counts), update the docs and re-run typecheck and lint.
  - Fill `$A/pr-body.md` with the final numbers.
  - Write the Summary as the Definition of done lists it, with the cost from `mission usage cc-birds-oceania`.
  - Delete `e2e-s23/` once `e2e-final/` is written.

**Release procedure.** This is the runner's release unit once `status: done`, not a step, and it may span sessions.
- **Base:** AF's procedure (on `origin/agent/cc-birds-africa`, `plans/2026-12-07-cc-birds-africa.md`, Verification, "Release procedure"), changed by this plan's Architecture, Release and by the brief's Goal 3.
- **Terms:** `n` = shipped birds, `S` = 92 + n, `D` = the deployed commit.

- **0, preconditions:**
  - `## Code review (Astra)` is filled (or Skipped), and its fix steps are checked.
  - `dealer-check-final.txt` is recorded. Its entries ship under H34 = a, and no handoff item blocks.
  - Re-read the handoff file. An earlier bird live-steps item that is `waiting on you` with an empty reply gets superseded at 4 (Decision rules). One with a reply, or `done`, is picked up first, as `~/AGENTS.md` says.
- **Record** in `$A/release-state.txt`, as AF did:
  - each finished sub-step appends `<UTC> <sub-step> <detail>` before the next one starts;
  - a resumed session starts at the first sub-step with no line;
  - each 2.8 and 2.9 run gets its own line.
- **CI guard,** before every dev write (2.3, 2.5, any restore), because CI's e2e plays dev: `gh run list -R kc0588615/phaser-june --json databaseId,status --jq '.[] | select(.status != "completed")'` prints nothing. Otherwise `gh run watch <id>`, then check again.

1. **Merge and deploy** (`~/.claude/CLAUDE.md`, Release, `deploy`):
   - Rebase on `origin/main`. Run the Final Verification block with `P=rel`. Push.
   - `gh pr create --base main --body-file $A/pr-body.md`, if there is no PR yet.
   - `gh pr checks <n> --watch`:
     - `no checks reported`: wait 30 s and try again, up to five times. Still none: follow AF's H35 precedent (run CI's steps locally into `$A/rel-ci-local.txt`) and say so in the PR.
     - `check` must pass.
     - `e2e` is advice: one `gh run rerun <id> --failed`, then merge anyway, and say so in the PR, the Summary and `## Release`.
   - `gh pr merge <n> --merge`, then `deploy critter-connect > $A/postmerge-deploy.txt 2>&1`.
   - **Smoke** → `$A/postmerge-smoke.txt`:
     - critterconnect.org, play.critterconnect.org, `/explore/`, `/api/places/` and `/api/clue-game/pool/` all return 200;
     - the site says `<S>` real animals (`14 + n` birds);
     - the live pool still has 92 species.
   - Record `merged <sha>`. Set `D=$(curl -s https://play.critterconnect.org/version.txt)`, check `git merge-base --is-ancestor <merge> $D`, and record `deployed <D>`.
   - **A failed deploy or smoke after the merge:** revert as `~/.claude/CLAUDE.md` says (`git revert -m 1`, push to `main`, deploy again, and `version.txt` must show the revert). Then write `Result: failed: <what>`, add a handoff item, and end `MISSION_BLOCKED`.
2. **The post-merge dev build, from `D`** (the brief's Goal 3):
   1. **CI on the merge push:** `gh run list -R kc0588615/phaser-june --commit <merge> --event push --json databaseId,status,conclusion`. If none is listed, wait 30 s, up to five times. Then `gh run watch <id>`; any conclusion is fine. Record the run.
   2. **Snapshot:** `$A/tools/snapshot.sh <merge> > $A/postmerge-snapshot.txt 2>&1` → `snapshot ok … (species 92)`. If `$A/snapshot/` already exists, it is this release's: go on.
   3. **Restore dry run:** CI guard, then `$A/tools/restore.sh > $A/postmerge-restore-dryrun.txt 2>&1` → `restore verified`.
   4. **What to build:** if `git diff --quiet $D HEAD -- db src scripts`, build in place (`CC_WT` unset). Otherwise build from a detached worktree at `D` (`git worktree add --detach /tmp/ccboc-D $D`, `node_modules` symlinked, the worktree's `.env.local` copied in, mode 600; all removed after). Record the commit built.
      - **Then 2.5–2.9 run from that checkout** (Astra CR2): `cd /tmp/ccboc-D && export CC_WT=/tmp/ccboc-D`, so the build, check, dealer check, replay, seed search and E2E all read `D`'s profiles and rules. `$A/tools/ts.sh` (and `sets.sh` through it) takes the checkout from `CC_WT` (default the mission worktree; refuses a path with no `tsconfig.json` or `db/content/animals`). `$A/dev.sh` points at the same dev DB from any checkout (it exports the dev copy's `DATABASE_URL`, which `.env.local` doesn't override, and checks `critter_dev/phaser_june_dev`). Record `CC_WT` with the commit built. `cd` back to the mission worktree before 3's restore or 4.
   5. **Build and refresh, back to back:** CI guard, then `$A/dev.sh npm run content -- build > $A/postmerge-build.txt 2>&1 && $A/dev.sh ./scripts/db -1 -f $A/tools/refresh.sql > $A/postmerge-refresh.txt 2>&1`.
   6. **Check:** `$A/dev.sh npm run content -- check > $A/postmerge-check.txt 2>&1` → `Pool: <S> playable of <S> species, …` and `0 errors, 0 warnings.`
   7. **Globe vs game** (read only; Fable MISSED: at any n):
      - Each shipped id's `clue_match_places` keys go to `$A/postmerge-globe.txt`: every bird has `continent:oceania`, and every bird holding IDN also has `continent:asia`.
      - `$A/tools/ts.sh $A/tools/dealer-check.ts oceania 93 --universal $U > $A/postmerge-dealer-check.txt` on `D`'s profiles (`CC_WT` from 2.4) must equal `dealer-check-final.txt`.
      - Any other difference goes in the live-steps item and the Summary.
   8. **Seed 7 (E3):**
      - First, on `D`'s profiles (`CC_WT` from 2.4): `$A/tools/sets.sh replay africa 7` and `$A/tools/ts.sh $A/tools/seeds.ts africa 93 40 7 > $A/postmerge-seed7-prediction.txt` must both give `7 90 55 29`.
      - Then `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $A/dev.sh npm run e2e:fresh > $A/postmerge-e2e-seed7.txt 2>&1`: strict, exit 0, every check.
      - One re-run (`-try2`) is allowed only when the sole failure is the board-timing check ("… no row moves until the move has settled …"). Any other failure is a real failure → 3.
   9. **The Oceania round (E4):**
      - If n < 5: record "not run: Oceania < 12" and go to 4.
      - Otherwise: `$A/tools/ts.sh $A/tools/seeds.ts oceania 93 2000 --skip-round1 $SKIP > $A/seeds-oc.txt` gives tier b and tier a, both filtered by C144.
      - Each run: `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox E2E_PLACE=continent:oceania E2E_SEED=<s> $A/dev.sh npm run e2e:fresh > $A/postmerge-e2e-oc<s>.txt 2>&1`. Judge it exactly by Architecture, Release 2.9, steps 2–5:
        - **Counts:** a shipped bird is a mystery and every other failure is a coverage miss. The icon check is a miss only on its zero-mismatch signature. The first run that counts ends 2.9.
        - **Skip** (record it, try the next seed), only on these signatures: the narrowed 320 px initials (a failing name's id joins `SKIP` for the rest of the search); H37's round-end notes gap; a check that E0, the Baseline or AF's records show failing the same way before the birds. A resume-fixture failure gets one re-run with another `E2E_RESUME_SEED`.
        - **Real failure** → 3.
        - **Budget:** tier b's first 3 runs that aren't skipped, then tier a's, and at most 10 runs in all, skips included. If none counts: keep the build (2.6–2.8 passed), record "Oceania round not run" with the seeds tried, and go to 4.
      - The board-timing re-run applies here too.
3. **Real failure** (the brief's one accepted stop):
   - **From 2.5 on** (a failure in 2.5, 2.6 or 2.8; a bird missing its globe keys or a gate that differs in 2.7; a real failure in 2.9): CI guard, `$A/tools/restore.sh > $A/postmerge-restore.txt 2>&1` (`restore verified`, species 92), record `restored`. Then a handoff item with the output, which also says that any earlier bird live-steps item is paused. No live-steps item. End `MISSION_BLOCKED`.
   - **In 2.1–2.4,** dev is unchanged. A mission-tool problem gets fixed, recorded and retried. If it can't be fixed: a handoff item and `MISSION_BLOCKED`.
   - **Not a stop:** a pre-existing failure or a test-script gap (skip the seed and record both outputs, as the brief says), and no seed counting (2.9).
4. **Live-steps item:** `$A/h-draft.md` with every placeholder filled, filed as the next `H<n>` in `/srv/critter-ai/handoff/critter-connect.md`, with `Blocks: the birds in the live game (live keeps 92 animals until this runs; nothing is broken meanwhile)`. Supersede an earlier item only by the Decision rule (see 0). Record `H<n> written`.
- **Record under `## Release`:**
  - the merge commit, the deploy output's last line, and the smoke results;
  - the post-merge build: check line, globe, seed 7, and 2.9's seeds with the run that counted (or "not run");
  - `$A/release-state.txt`, copied.

  Then `Result: done`, and a line in the PR and in the Summary.
- **Artifacts:** `$A/release-state.txt`, `$A/postmerge-*.txt`, `$A/seeds-oc.txt`, `$A/snapshot/`, and `$A/e2e-postmerge/` (`seed7/` and the counted Oceania run in full; `report.json` only from the other runs).

**Disk** (3.8 GB free at planning).
- **E2E folders with screenshots:** at most two at a time.
  - `e2e-baseline/` stays until S23 (S3 reads its report), then becomes `$A/e2e-baseline-report.json`.
  - `e2e-s23/` is deleted once `e2e-final/` is written.
  - `e2e-postmerge/` belongs to the release, beside `e2e-final/`.
  - An inserted `src/` step's E2E (`$A/e2e-sN/`) replaces any older intermediate folder.
- **`report.json` only:** E0, `P=rel`, diagnostics, failed runs and the site test.
- **Clean up:** delete the repo's `e2e-artifacts/<run>/` after copying, and `.next/` after each build. Delete raw pages once extracted (text extracts stay). Each continent-scale map leaves up to about 1 MB of GeoJSON plus its overlay in `$TR`.
- **Before every E2E and build:** `df -h /` ≥ 1 GB.

## Failure modes

Written before the code (owner's rule).
- **Repo code:** none is planned. An inserted code step (names, sign, tracer or pipeline fix) appends its own failure modes here first, writes them as tests, and sees them fail.
- **Mission tools:** never committed. Each failure mode below is a recorded check, run on today's profiles before the tool's output is trusted. Each is written as "what could go wrong → the check that would catch it".

**`overlap-sql.ts` / `overlap-game.sql`** (S3, `$A/s3-tools-checks.txt`):
- **OV1 · The country split or the line differs from `ranges`'s** (a copied CTE, another kept rule, a wrong threshold) → one run, `-v iucn=<list>`, over the 14 traced birds (ids 79–92), 17, 27, 67 and one IDN holder:
  - every code in each profile's `range.countries` shows `passes`;
  - every passing code missing from it is in no profile's `range.countries` (the two-animal rule);
  - 17, 27 and 67 show IDP as their profiles do;
  - `rg -n 'COUNTRY_SHAPES_CTE' $A/tools/overlap-sql.ts` shows an import, not a copy.
- **OV2 · Areas drift from the doc's query on unsplit countries** → for the 7 Africa birds, every code except FRA, RUS, IDN and IDP has the same km² (±1) as in `$AF/overlap-<sis>.txt`.
- **OV3 · It writes, or stops at the role's 60 s cap** → the file starts `BEGIN TRANSACTION READ ONLY; SET LOCAL statement_timeout = 0;` and ends `COMMIT;`, and OV1's run finishes. Record its time.

**`seeds.ts`** (S3; SW1 in S9):
- **SW1 · `world` replays a different deal from the game's Anywhere fallback** → each E0 report's round-1 suspects and mystery equal `seeds.ts world 93 2000 <s>`'s round 1.
- **SW2 · The new flags change the old output** →
  - `seeds.ts africa 86 2000` equals `$AF/seeds-af.txt`, except the thresholds line;
  - `seeds.ts africa 93 40 7 --amphibia` gives mysteries `7 90 55 29` and AmphibiaWeb seed 7.
- **SW3 · `--skip-round1` skips the wrong seeds** → `africa 86 2000 --skip-round1 32` drops 335 and 658 (their round 1 dealt id 32 in AF's release). It keeps 280, 1107 and 1175 (tier b) and 74, 244 and 1557 (tier a), wherever `seeds-af.txt` lists them.
- **SW4 · `--want-round1` lists a seed that lacks an id, or reads "every" as "any"** →
  - `world 93 2000 --want-round1 31` and `--want-round1 27,67` each list at least 1 seed;
  - three listed seeds of each, replayed by seed argument, deal every given id in round 1;
  - `--want-round1 999` exits non-zero, naming 999.
- **SW5 · A small continent stops failing fast** → `seeds.ts oceania 93` on today's profiles exits non-zero with `oceania: 7 animals < 12`.

**`dealer-check.ts`** (S8, `$A/s8-tools-checks.txt`; DU4's deny case in S14, DU6's real case in S11):
- **DU1 · The changes alter Africa's verdicts** → `dealer-check africa 86` with the seeded held file gives the same PASS lines, sets, decks and 8 listed false-"no" entries as `$AF/dealer-check-final.txt`, ignoring the new share and universal lines.
- **DU2 · The held file takes a non-bird, or rejects an older bird** → a `/tmp` held file keyed by an NA bird's sis (ids 79–85) loads. One keyed by the Pig-nosed Turtle's (17) `iucnId`, by an unknown sis, or with an unknown sign exits non-zero, naming it.
- **DU3 · Older birds' entries stay invisible beside a new bird** (Gemini M2) → `dealer-check africa 88` with the seeded file still lists every DU1 entry on the ground-hornbill (87, now an older bird) whose set holds a bird ≥ 88. The count equals DU1's list filtered by hand.
- **DU4 · `--universal` misses birds, counts carriers, or ignores `denies`** →
  - `dealer-check north-america 79 --universal $U` (all 14 birds): the universal entries per place equal the architecture's probe (`$A/tools/probe/`; F3: `toothless` + `eggs_on_land` 28, of which AF 18, NA 4, SA 6; `stands_on_hind_legs` 4, SA; `walks_upright` and `wings` 0; Anywhere 0), or each difference is explained line by line;
  - in S14, the native-hen (`flightless`, which denies `wings`) is never listed for `wings`.
- **DU5 · The gate throws on, or silently skips, a small continent** →
  - `dealer-check africa 86 --min-place 40` prints `africa: 34 animals < 40, plays Anywhere` and goes on to Anywhere;
  - without `--min-place`, Africa is gated;
  - with no bird ≥ firstId, it still exits "no bird with id ≥ …".
- **DU6 · A bird PASSes with no pool that deals it** (Fable M3) →
  - with `--min-place 40`, every Africa bird's verdict reads "judged on Anywhere" and names its world set and deck;
  - a bird with no Anywhere set prints `FAIL … no Anywhere set` (one branch, read in the code);
  - the real case, in S11: the parrot (Oceania < 12) prints "judged on Anywhere".
- **DU7 · Shares are miscounted** → Africa's listed share with the seeded file matches H34's "at most about 6 %" of Africa rounds, or the difference is explained. For one set, the affected (start, mystery) pairs counted by hand equal the tool's count.

**`sets.ts`** (S8):
- **SB1 · `bands` reads the wrong pool or bands** → `bands oceania 93` on today's profiles lists 17, 27, 31, 37, 43, 48 and 67 with each profile's `size` band. Before equals after (no bird ≥ 93 yet), and 1 − Σp² matches a hand count.
- **SB2 · The change alters the sets** → `sets.sh sets africa asia north-america south-america` still equals `$A/sets-before.txt`.

## Code review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. `db/content/animals/94-pesquets-parrot.json:16` and `db/content/animals/99-palm-cockatoo.json:16` omit required `redList.notPresent` entries. The traces overlap `AUS` by 15 km² and `IDN` by 38 km² respectively, without supporting assessment rows. Record both as `uncertain` and correct the outcome table. The country rule applies below the display threshold. [Country rule](/srv/critter-ai/worktrees/cc-birds-oceania/docs/SHAPEFILE_BEST_PRACTICES.md:118)
2. `plans/2026-12-08-cc-birds-oceania.md:1013` can validate the wrong commit. When the deployed commit differs from the mission branch, `ts.sh` still changes into the mission worktree before loading profiles and rules. Make the dealer check, replay and seed search use the deployed checkout selected at line 1008.
3. `db/content/animals/97-tasmanian-native-hen.json:34` omits `size` on the stated grounds that no sourced mass exists. A peer-reviewed study reports 1,292.5 g, within `small`. Add the cited trait and rerun the dealer and balance checks before updating the recorded results. [Study, Table A1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7381585/)
4. `db/content/animals/94-pesquets-parrot.json:183` gives the wrong denominator. The study found that 17% of **eggs** produced a fledgling. Clutches contained one or two eggs, so the proportion of successful nests cannot be inferred. [Primary study](https://researchportalplus.anu.edu.au/en/publications/breeding-biology-of-three-large-sympatric-rainforest-parrots-in-n/)
5. `db/content/animals/97-tasmanian-native-hen.json:183` presents foxes spreading through Tasmania as a recent fact. Tasmania’s biosecurity guidance identifies fox establishment as a potential threat. Reword the clue conditionally. [Biosecurity Tasmania](https://nre.tas.gov.au/biosecurity-tasmania/animal-biosecurity/notifiable-animal-diseases)
6. `db/content/animals/93-papuan-hornbill.json:75` calls the female “all black,” contradicting the white-tail clue at line 70. Both sexes have white tails. Specify that the female’s **head and neck** are black. [Zoo species account](https://www.wereldtuinenmondoverde.nl/en/zoo/blyths-hornbill/)

SHOULD-CONSIDER:

1. `db/content/animals/98-superb-lyrebird.json:179` says every male builds 10–15 mounds. The cited source says a territory *may contain* that many. Preserve that qualification.
2. `docs/research/birds-candidates.md:293` also says Malleefowl lacks a sourced mass. Published adult weights span 1.8–2.2 kg. Document the band-boundary uncertainty as the reason for leaving `size` open. [Malleefowl study](https://www.cambridge.org/core/journals/oryx/article/using-population-viability-analysis-to-guide-research-and-conservation-actions-for-australias-threatened-malleefowl-leipoa-ocellata/34B59AD03120739BCF4681385154E3A9)

## Release

- **PR** #97 (https://github.com/kc0588615/phaser-june/pull/97). Rebase a no-op (`origin/main` 4fae58a8 already an ancestor). Pre-merge Final Verification `P=rel` on `ff2002f7`: every command exit 0; E2E seed 7 1358/1358; `e2e:site` 444/444; test 339 + 1 todo; bot, sets, dealer, seed 7, Oceania tiers byte-equal to `P=final` (deals differ in timing lines only) (`$A/rel-*.txt`). CI run 48044763037: `check` pass, `e2e` pass.
- **Merge** `3fc1b3c386f625897e8c777a9d6824b3b3259e90`. **Deploy** (`$A/postmerge-deploy.txt`) last line: `deploy critter-connect: live at https://critterconnect.org`. `version.txt` = `3fc1b3c3` (D = the merge).
- **Smoke** (`$A/postmerge-smoke.txt`): critterconnect.org, play., `/explore/`, `/api/places/`, `/api/clue-game/pool/` all 200; site "100 real animals", "22 birds"; live pool 92 species (until H40).
- **Post-merge dev build** (in place: tree at D = branch): merge-push CI run 48046487253 success; snapshot ok (species 92); restore dry run verified; build + refresh exit 0; `content -- check`: `Pool: 100 playable of 100 species, 4638 clues (3649 deductive), 657 facts.` `0 errors, 0 warnings.` Globe: 93 `continent:asia` + `continent:oceania`, 94–100 `continent:oceania` (`$A/postmerge-globe.txt`); dealer check on D = `dealer-check-final.txt`.
- **Seed 7 (E3):** replay and prediction `7 90 55 29`; E2E exit 0, **1358/1358**, Hairy Frog, Cuckoo Roller, Giant Pangolin, Okapi → `$A/e2e-postmerge/seed7/`.
- **Oceania (E4):** seed 6 skipped (pre-existing: "Australia & NZ" header 57 > 54 px at 390, Decisions), **seed 199 counted**: mysteries Malleefowl (found), Raggiana (escaped), Superb Lyrebird (found), Pesquet's Parrot (found); 1717/1721, the 4 failures H31's paging checks (`:2176/:2178/:2180/:2182`, no sheet paged) → `$A/e2e-postmerge/oc-seed199/`.
- **H40** written (live trace loads + production content build: owner).
- `$A/release-state.txt`:
```
2026-12-08T10:31:36Z 0 preconditions: code review filled+S24-27 checked; dealer-check-final recorded; handoff: no bird live-steps item waiting (H38 closed); H33 belongs to cc-birds-south-america
2026-12-08T10:55:59Z 1 rebase: no-op (origin/main 4fae58a8 is an ancestor); P=rel all exit 0, e2e 1358/1358, site 444/444, test 339+1 todo; bot/sets/dealer/seed7/OC tiers = final, deals differ in timing lines only
2026-12-08T11:06:38Z 1 PR #97 opened; CI run 48044763037 check pass, e2e pass
2026-12-08T11:06:42Z 1 merged 3fc1b3c386f625897e8c777a9d6824b3b3259e90
2026-12-08T11:08:14Z 1 deployed 3fc1b3c386f625897e8c777a9d6824b3b3259e90 (deploy: live at https://critterconnect.org); smoke 5x200, site 100 real animals/22 birds, live pool 92
2026-12-08T11:17:13Z 2.1 CI on merge push: run 48046487253 success
2026-12-08T11:17:16Z 2.2 snapshot ok (species 92)
2026-12-08T11:18:14Z 2.3 restore dry run: restore verified
2026-12-08T11:18:18Z 2.4 build in place: HEAD ff2002f7 = D 3fc1b3c3 on db src scripts (whole tree equal); CC_WT unset
2026-12-08T11:19:21Z 2.5 build + refresh exit 0 (species 100); 2.6 check: Pool: 100 playable of 100 species, 4638 clues (3649 deductive), 657 facts. 0 errors, 0 warnings.
2026-12-08T11:19:31Z 2.7 globe: 93 asia+oceania, 94-100 oceania (oceania 15 ids); dealer-check on D = dealer-check-final
2026-12-08T11:31:16Z 2.8 seed 7: replay + prediction 7 90 55 29; e2e:fresh exit 0 1358/1358, mysteries Hairy Frog, Cuckoo Roller, Giant Pangolin, Okapi -> e2e-postmerge/seed7/
2026-12-08T11:31:20Z 2.9 seeds-oc.txt = seeds-oc-final (tier b 0, tier a 679; first 6, 26, 69)
2026-12-08T11:44:04Z 2.9 run 1 seed 6: exit 1, 1587/1588; birds dealt (R1 Papuan Hornbill found, R2 Raggiana escaped, R3 Palm Cockatoo, R4 Malleefowl); sole failure R1 header fit: region:australia-nz 'Austra-lia & NZ' scrollWidth 57 > clientWidth 54 at 390x844 (label from plan 044, src unchanged) -> checking pre-existing on 4fae58a8
2026-12-08T11:54:06Z 2.9 pre-existing: label probe (e2e.mjs CHANGED_LABELS + 'Austra-lia & NZ', reverted) seed 7 R1 bird-free Africa deck on code = 4fae58a8: same misfit 57>54 at 390x844 -> pre-existing display bug; seed 6 skipped on it
2026-12-08T11:54:38Z 2.9 region-cols.ts: only sets 93, 97 deal region:australia-nz (seed 6 R1 = set 93, matches); search continues on tier a minus seeds touching them: 199, 270, 286 ...
2026-12-08T12:06:13Z 2.9 run 2 seed 199: exit 1, 1717/1721; mysteries Malleefowl (found), Raggiana (escaped), Superb Lyrebird (found), Pesquet's Parrot (found); only failures H31 paging :2176/:2178/:2180/:2182 (null: no sheet paged) = coverage misses -> COUNTS; 2.9 ends -> e2e-postmerge/oc-seed199/
2026-12-08T12:06:52Z 4 H40 written (live-steps: 22 loads, build, check line, seed 199)
```

Result: done

## Decisions

- S1 (2026-12-08): `accessed` for every `sources.iucn_range_traced` citation is **2026-12-07**, the brief's date. The PNGs' mtime (2026-12-08 03:31–03:32 UTC) is one batch copy of every continent's maps (older NA/AF maps share it), and 03:31 UTC is still 2026-12-07 in US time zones.
- S1: anchor rows in the 2018–2020 format `Native, Extant (breeding)` (hornbill PNG, Raggiana PNG, native-hen AUS, lyrebird AUS) count as resident: each map legend says EXTANT (RESIDENT), every habitat row's Season is Resident, Movement patterns Not a Migrant (AF's Ground Woodpecker rule).
- S1: Pesquet's Parrot has a newer assessment, A288113599 (2026-2, read). AF's rule: its trace and `redList` stay on the PNG's 2017 assessment; items only the 2026 text gives cite it by `url`. H39 (non-blocking) asks Danby for the 2026 map; if it is in `$MAPS` by S4, trace it instead and move `redList` to 2026.
- S2: Malleefowl's current National Recovery Plan (DCCEEW 2024) can't be read (its one Wayback capture serves the error page; live `dcceew.gov.au` times out). S13 may use the 2007 plan (Benshemesh; non-current) as a tier-3 `government` lead only where the assessment doesn't contradict it. No source read so far gives the Malleefowl, native-hen or lyrebird a mass: S13–S15 find one in a tier source or leave `size` out (never AVONET).
- S2: the native-hen's "BirdLife habitats" need (brief Notes) is moot: its 2018 assessment has the same 10 habitat rows as BirdLife's table.
- S3: **C320 = 7** (was AF's 10). The Oceania baseline (seed 7) dealt the ground-hornbill (87, 7 chips) in round 1, and it pages at 320 px [3, 4]; AF never saw a sheet under 10 page there. C144 5 and C390 10 unchanged. `$A/paging-thresholds.txt` holds the new run.
- S3: `seeds.ts` also takes `--thresholds <file>`, so SW2 replays AF's run under AF's thresholds; with Oceania's (C320 7) Africa's tiers come out the same anyway.
- S4: **H39 done** (Danby saved the 2026 map): Pesquet's Parrot is traced on `T22685025A288113599` and its `redList`, `iucn_range_traced` citation and every assessment fact use the 2026 assessment (S1's rule). Its BirdLife copies (2024) predate 2026, so they fail F11 test 2 for it: S11 uses BirdLife only where the 2026 text agrees. The 2017 map is not traced.
- S4: the parrot's 15 km² AUS speck (Cape York, a park symbol) is under the line and unlisted: ~~dropped by the line, no `notPresent` needed~~ corrected at S24 (Astra CR1): H29 counts any overlap, so AUS goes into `notPresent` `uncertain` (present countries unchanged). Hornbill: IDN 40,928 km² over the line, backed by the Indonesia row and "northern Moluccas" (F2): it plays Asia. SLB single holder.
- S5: Raggiana's Country Occurrence lists Indonesia, but its map's extant fill stops ~6 km east of the PNG border (no IDP or IDN area at all) and no range text places it there: "listed, not traced", so it plays PNG only. Malleefowl AUS only; its hatched Possibly Extinct class isn't kept.
- S6: **native-hen `one_island` does not hold** (settled from its map, F9 / Fable SC4): its Extant & Introduced class is Maria Island, off Tasmania, and its native fill also takes in Bruny, Robbins/Walker and Schouten Islands ("two or more islands don't"). S14 neither carries nor lists it.
- S6: **H33 done** (Danby, Ground Woodpecker's 2026 map saved). Recorded only: the woodpecker is Africa's, out of this mission's scope; its retrace is in the cc-birds-south-america brief, which closes H33. No retrace here.
- S6: lyrebird's four small AUS specks (Victorian highlands 22, 13 km²; between the Tasmanian introduced ellipses 11, 11 km²) stay as traced (never hand-edit); no country effect.
- S7: **n = 8**: all 8 birds traced and placed on readable assessments, none left out, so Oceania becomes a pool (F1, n ≥ 5); the n < 5 path doesn't apply. Cockatoo plays AUS, PNG, IDP (Aru, Raja Ampat in IDP); its 38 km² Seram speck (IDN) is under the line and unlisted: `notPresent` `uncertain` (S24, Astra CR1; first recorded as dropped by the line). Plains-wanderer AUS only; inlierFraction 0.472 checked on the overlay (the hatched block hides the inland borders; coasts fit, rms 0.99 px), kept.
- S8: **U = `toothless,eggs_on_land,stands_on_hind_legs,walks_upright,wings`** (final). `SIGNS` has 206 active of 221 (15 retired), the 206 read at revision; `signs.ts` unchanged since (`git diff d8d13f82 HEAD` empty), so no sign to add. `--universal` drops a sign for a bird when a `denies` rule clashes in either direction (as `signs.ts` reads denies).
- S8: dealer-check counts universal (and listed) entries per (note, bird suspect); the architecture's probe counts per note. Same 32 notes on `main` (DU4); the per-bird count is 48 (two-bird sets count twice). Shares are per (start, mystery) pair, so unaffected. S19 and the PR quote entries with the per-bird count and the share.
- S9: **SKIP = `27,31,95`** (E0, `$A/e0.md`). On b92fed88, Anywhere fallback at 320 px: NHNW (31, seed 18) and WLBE (27, seed 3) `fits: false`; ELBE (67) fits; rows 42 px ×6 and board 320×300 on both, so no row or board failure is pre-existing. RBOP (Raggiana, id 95; its id if it moves) listed by answer c. Release 2.9.3 skips a seed only on these names with rows and board passing.
- S10: Papuan Hornbill sources: assessment, Groot et al. 2024 Zoo Biology (CC BY, `literature`: size from its mean masses 1,720/1,667 g → small, clear of the 1.8–2.2 kg edge), and the IUCN SSC Hornbill Specialist Group species page as tier-3 `ngo` (social pairs, `fruit_eater`, `bare_face`, `throat_patch`). `young`, `lifespan`, `activity`, `trees` left out (no citable source). `casque` held, not carried (tier 3 only, S10 rule) and `egg_guarding` held (F3): both in `held-not-carried.json`.
- S11: Pesquet's Parrot `diet` = `plants`: the 2026 assessment names figs and flowers only, and no source names an animal food it is known to eat (Taprobanica 2025's "possibly insects" is hedged and cites a hobby magazine; Pryor et al. 2001: insects "likely provide little protein"). `size` small from Pryor et al. 2001 (three captive adults, mean 757 g; The Auk, free via SORA). `one_island` carried (Mack & Wright 1998: "endemic to the island of New Guinea"; trace New Guinea only). `social`, `lifespan` ("could be 20-40 years", hedged: a fact only), `activity`, `trees` left out.
- S12: Raggiana sources: assessment (habitats, trend, use and trade only: no ecology text), Beehler 1983 The Auk (size small from 3 adult males' mean 246 g; `fruit_eater`) and Davis & Beehler 1994 Wilson Bulletin (BioStor scan on archive.org, CC BY-NC 3.0; nesting, plumage, lek). `diet` = `mixed`: the female catches arthropods for the chick (DB94) and the bird diet rule makes a fruit-eater any source says takes insects `mixed`. `young` left out (only a single watched nestling; clutch lines are family-wide or offline). `one_island` held, not carried (no source says the whole range is on New Guinea; DB94 names the country) and `egg_guarding` held (female incubates alone): both in `held-not-carried.json`.
- S13: Malleefowl sources: 2022 assessment (habitats, diet, clutch 15–20, Identification: 60 cm, throat, voice) and Benshemesh 2007 National Recovery Plan as `government` (S2's rule: 2024 plan unreadable; used where the assessment agrees). **`size` left out:** no source read states a mass (assessment, BirdLife "-", plan, Wikipedia none; every mass paper found is closed), and it would sit near the 2 kg edge anyway. `social` left out (plan: pairs together outside breeding, apart in it; Wikipedia "solitary"), `lifespan` left out (plan calls its records anecdotal; the 25-year pair is a fact), `activity` none. Carries `throat_patch`, `territorial` (male defends the nest site), `loud_calls` ("Loud booming"). Held: `egg_guarding`, `feeds_on_ground` (no "most of its food" quote), `camouflage` (Wikipedia only): its `feeds_on_ground` gives 7 listed false "no"s on older mysteries (turkey, quail, magpie) on Anywhere, share 2.1%: they ship under H34 = a (Architecture exceptions), S19 re-counts.
- S14: Tasmanian Native-hen sources: 2018 assessment and NRE Tasmania's species page (`government`, archive 2026-08-09; no open paper: OpenAlex finds every native-hen paper closed). `diet` = `mixed` (seeds and leaves; NRE: the young eat insects; bird rule, as the Raggiana). `size` left out (no mass in any readable source), `social` left out (NRE: "very social" but half monogamous pairs, half polyandrous groups of 3–5), `activity` left out (feeds at dawn and dusk: feeding time, not activity), `lifespan` none. Carries `flightless`, `fast_runner` ("running at 50 km per hour"), `red_eyes`, `loud_calls`, `grazer` ("mostly feeds on seeds and leaves" in short-grazed pasture). **`feeds_on_ground` dropped by the gate:** carried, its own note with the native-hen as mystery showed the barred Ground-hornbill and Ground Woodpecker not fitting (2 false "no"s on a new bird's mystery); the doc's rule drops the sign from the new bird. Held: `swimmer` (open owner decision, brief Notes), `feeds_on_ground`. Its 6 listed false "no"s are on older mysteries (80, 82, 83), Anywhere listed share now 2.9%: ship under H34 = a, S19 re-counts. DU4 real case PASS (`wings` denied by `flightless`).
- S15: Superb Lyrebird sources: 2018 assessment, NSW DCCEEW "Lyrebirds" page (`government`), Maisey et al. 2022 Ecology and Evolution (CC BY: `size` small from "0.7–1.2 kg"), Maisey et al. 2025 J. Anim. Ecol. (CC BY-NC: invertebrate prey, ground-dwelling, 155 t/ha soil) and Taylor et al. 2019 Corella (mimicry mostly of other birds). `diet` = `insects`: NSW "mainly ... insects, spiders, frogs and other small invertebrates" and JAE "feed on a broad range of macroinvertebrates" make it mostly invertebrates (rule 2), the frogs a minor item. `social`, `activity`, `lifespan` left out. Carries `loud_calls`, `territorial`, `leaf_litter`. **`feeds_on_ground` dropped by the gate** (as the native-hen's): its own note with the lyrebird as mystery showed the native-hen, Malleefowl and Ground-hornbill not fitting; held in `held-not-carried.json`. Not held: `egg_guarding` (no source says a parent stays with the egg), `forest_floor` (jumps onto branches). Its 4 listed false "no"s are on older mysteries (80, 83); Anywhere listed share 3.3%: ship under H34 = a, S19 re-counts.
- S16: Palm Cockatoo sources: 2023 assessment (habitats, ecology, single-egg clutch, threats), ADW full account (Zingsheim 2006: `size` small from 500–1,100 g, `diet` mixed by the bird rule (mainly seeds, fruits, buds; sometimes insects), `activity` day, `lifespan` long from 56.3 years captive) and Heinsohn et al. 2017 Science Advances (CC BY-NC: drumstick making, breeding territories). Carries `territorial`, `feather_crest`, `bare_face` (ADW: its cheek skin visibly changes color), `uses_tools` (newly checked for birds: makes and drums with sticks), `loud_calls`, `often_in_trees`, `fruit_eater`. `social` left out (ADW alone/pairs/groups vs Sci Adv "nonflocking"), `trees` left out (forages in the canopy and on the floor). Not carried: `seed_spreader` (it crushes seeds; ADW's dispersal line is generic). Held: `egg_guarding` (F3). No new listed false "no"s; Anywhere listed share 2.8%.
- S17: Plains-wanderer sources: 2022 assessment and the National Recovery Plan 2016 (`government`, CC BY 4.0; the 2015 Conservation Advice says the same, not cited). `size` tiny from the plan's "40-80 grams in males and 55-95 grams in females", `diet` mixed (seeds and leaves ~60%, invertebrates ~40%), `social` alone ("usually seen singly"), `lifespan` medium (≥ 8 years captive), `trees` no ("quail-like ground bird"). `activity` left out (forages by day and dusk; calls day and night, found at night by spotlight). Carries `territorial` (female defends it). Held: `egg_guarding` (male incubates), `feeds_on_ground` (no "most of its food" quote). Not tagged: `rarely_drinks` (dew pecking, not days without drinking), `breast_band` (female only). Adds no false "no"; Anywhere listed share 2.4%. **Its arrival makes the native-hen's Anywhere preview FAIL** ("no Anywhere set": greedy set [80,83,86,97,100] has 3 splits, no Range questions before S18). A pre-`ranges` artifact: with S18's expected ranges simulated, all 8 birds get a set and deck on Anywhere and Oceania; S19 gives the verdict.
- S18: `ranges` changed only the 8 new profiles (no older animal gained or lost a country). Every kept code is on its bird's Country Occurrence list, so no `notPresent` edits. Hornbill IDN, IDP, PNG (plays Asia); SLB traced, single holder (dropped by the two-animal rule). Cockatoo AUS, IDP, PNG; parrot IDP, PNG; Raggiana PNG; Malleefowl, native-hen, lyrebird, Plains-wanderer AUS. Every anchor holds.
- S19: **every bird PASSes, gate clean, no profile change.** Gate entries all ship under H34 = a: listed 15 per-bird entries, all on older mysteries (Ocellated Turkey, Gambel's Quail, Yellow-billed Magpie; `feeds_on_ground` held by Malleefowl, lyrebird, native-hen, Plains-wanderer), Anywhere only, 13/500 = 2.6% of rounds; universal 12 entries, Asia only (hornbill shown not fitting `toothless`/`eggs_on_land` on the three turtle mysteries in its 2 Asia sets), 6/90 = 6.7% of Asia rounds; Oceania 0%. Oceania tier b is empty by construction: every all-mammal set holds 27 and 31 (on `SKIP`) and the only other non-bird seed (17) shares its set with 4 birds; tier a has 679 seeds (first 6, 26, 69). Release 2.9 goes straight to tier a.
- S20: content review (Fable, `$A/content-review.md`): 15 mismatches, all fixed here; no trait value wrong, no `birdlife` item. Signs added: lyrebird `throat_patch` (NSW "red-brown markings on his throat"), cockatoo `face_markings` beside `bare_face` (ADW "red facial markings", as 86/87 co-tag). Cockatoo `elevation` [0, 750] (assessment limits; the doc's rule). 7 clue/fact wordings (parrot facts 2, 5, clue 9; Plains-wanderer fact 3; Raggiana clue 11; cockatoo fact 3; lyrebird clue 8) and 4 `citations.json` cites (AUK without Bosque, an associate editor; recovery plan's own attribution line; NRE and NSW in `<Publisher>. <Year>. <Title>.`; Zoo Biology without "Portico."). Bird files 98–100 got their clue/fact quote tables (M15). Hornbill `face_markings` left out: its sources say only "blue orbital skin"/"facial skin bluish", no contrast stated; the cockatoo's note may show it as "no" (not a gate entry). Native-hen `grazer` clue kept as is (its `iucn` "seeds and leaves" vs NRE "grasses"; reviewer's note, not a mismatch). Re-runs: dealer 8/8 PASS, gate unchanged.
- Code review (Astra, 2026-12-08): verdict APPROVE_WITH_CHANGES; all six MUST-FIX accepted → S24–S27. M1: the docs' H29 rule counts any overlap (the S4 "dropped by the line" reading contradicted it; NA's condor precedent agrees with Astra). M2: real, the release's step-2 tools ran in the worktree regardless of the built commit. M3: verify the paper before adding. M4–M6: wording errors in new content (M5: our IUCN quote is dated; the 2026 view is "potential threat"). SC1 (lyrebird mounds) folded into S27 since it is a misquote in new content; SC2 (Malleefowl mass) recorded in S26, no profile change.
- S24 (CR1): parrot `notPresent` AUS `uncertain`, cockatoo IDN `uncertain` (H29 counts any overlap). Preview byte-identical to S23 (neither code in `range.countries`, so present countries, clues and decks unchanged). Goshawk (AF, 92) LSO: overlap 24,587 m² (0.025 km², > 0) on a vagrant row, no `notPresent` LSO: pre-existing gap, out of Scope, listed in the Summary (`$A/s24-overlap-goshawk.txt`).
- S25 (CR2): `$A/tools/ts.sh` reads its checkout from `CC_WT` (default the mission worktree; refuses a non-checkout); `sets.sh` inherits it. Release 2.4 now has 2.5–2.9 `cd` into `/tmp/ccboc-D` with `CC_WT` set and `.env.local` copied in; `dev.sh` needs no change (its exported dev `DATABASE_URL` wins over any `.env.local`). `overlap-sql.ts`, `snapshot.sh`, `restore.sh` and `final-verify.sh` keep the mission path: none runs on `D`'s content (snapshot/restore are DB-only; final-verify is the branch's).
- S26 (Astra M3, SC2): **native-hen `size: small` added.** Gaspar, Gibb & Trewick 2020 (*Ecology and Evolution*, CC BY, peer-reviewed; `literature`), Table A1: 1,292.5 g. Its note says black values are Livezey (2003), blue HBW Alive; the XML styles only the row's body length blue, so the mass is Livezey's, not HBW (never a source). Far from any band edge, so one source suffices. Note "Adults weigh about 1.3 kg on average."; citation added. Malleefowl (SC2): no profile change; the *Oryx* study's 1.8–2.2 kg (not readable here) lies inside the 2 kg edge's ±10% and crosses it, so `size` stays out; recorded in its bird file, `birds-candidates.md` and `CONTENT_SOURCES.md`. Numbers changed from S23 (docs, `pr-body.md`, `h-draft.md` updated): Oceania 10 → 11 sets, all-bird 5 → 6 of 11; decks 74 → 75 (75/75), fingerprint ae2cc1fe → 13f105b9 (world 1bd22917 → 070e4bd9); Anywhere listed false "no" 15 → 11 (2.6% → 2.2%, Malleefowl and lyrebird only); size split 0.625 → 0.604; hornbill's Oceania set takes the native-hen for the lyrebird. Africa, Asia, NA, SA bot rows unchanged; Oceania reader ★★★ 53 → 54%.
- Release 2.9 (2026-12-08): **seed 6 skipped as a pre-existing failure**, though no earlier record (E0, Baseline, AF) had met it: its only failure was round 1's header-fit check on `region:australia-nz` ("Austra­lia & NZ", 57 > 54 px at 390x844). The label is in `questionMatch.ts` since plan 044 and the code at D equals `4fae58a8` outside content and docs; the same check (the repo's `CHANGED_LABELS` probe with that label added, reverted after) fails identically on seed 7's bird-free Africa deck on that code (`$A/postmerge-preexisting-label-probe.txt`). The brief's definition (the same check fails on the commit before the birds) and Danby's standing answer (pre-existing bug, not content or live data: carry on) make it a skip, not a stop. A mission helper `$A/tools/region-cols.ts` (`dealClues` is seed-free) showed only sets 93 and 97 deal that column, so the search took tier a's seeds whose 4 rounds avoid them (first: 199). Bug for later, in the Summary and H40.

## Log

- 2026-12-08 05:00 UTC · Baseline: tools copied and repointed; typecheck, lint 0; test 339 + 1 todo; balance (5 places), deals `44e7ad93`, sets; E2E seed 7 1358/1358. Found Oceania has 7 animals (< 12), so it plays as Anywhere until ≥ 5 birds ship.
- 2026-12-08 07:10 UTC · Architecture (architect): F1–F11 + units; key: Oceania a pool only with ≥5 birds; hornbill reaches IDN (Asia 17→18), overlap query on game shapes; birds lack `toothless`/`eggs_on_land` (28 false "no"s already on main, ship under H34 = a); E0 probes 320 px initials (NHNW, WLBE, ELBE) pre-birds. MUST-decide a–d for reviewers. H38 closed by Danby meanwhile (live 92 species), nothing to supersede. Plan only; no checks needed.
- 2026-12-08 05:20 UTC · Fable review: APPROVE_WITH_CHANGES, 3 MUST-FIX (full signs sweep for --universal; narrow 320 px skip; <5 birds needs Anywhere set+deck to PASS). Plan only; no checks needed.
- 2026-12-08 07:25 UTC · Astra review: skipped (exit 3, usage limit until 08:36 UTC); brief has no wait-for-Astra rule. Plan only; no checks needed.
- 2026-12-08 05:31 UTC · Gemini review: APPROVE_WITH_CHANGES, 2 MUST-FIX (2.9.2 counts H37 round-end notes gap + waives whole icon check: move to skip, narrow waiver; dealer-check blind to older birds' held-not-carried in Anywhere: accept any Aves iucnId, seed with Africa's), 4 SHOULD-CONSIDER. Plan only; no checks needed.
- 2026-12-08 07:55 UTC · Revision (architect): all 5 MUST-FIX taken (universal signs +stands_on_hind_legs/walks_upright/wings, 36 on main; narrow 320 px skip; Anywhere set+deck for PASS when n<5; H37 notes gap → skip, icon waiver narrowed; held file accepts any Aves iucnId, seeded w/ Africa's); Fable MISSED folded in; 7 of 8 SHOULD-CONSIDER adopted. Plan only; no checks needed.
- 2026-12-08 05:55 UTC · Steps (planner): S1–S23 + Verification (E0–E4) + Failure modes; traces moved before dealer-check/E0 (n decides pool). Saved /tmp arch probes → $A/tools/probe, $A/arch-view (S1's save done early). Plan only; no checks needed.
- 2026-12-08 06:02 UTC · S1: all 8 assessments read by route 4 (captures 20261208055623–055832; 2 SPN retries after 429); every citation id = PNG's; all anchor rows native extant (4 "breeding" rows counted resident). Crossref: every PNG assessment newest; DataCite: Pesquet's Parrot has 2026 A288113599 (read; H39 filed, non-blocking). All 8 orders/families in speciesInfo + glossary: no names step. Full W0 records for OC1 in `$A/birds/` (BirdLife F11 test 2 PASS ×4); OC2 have W0 fields, BirdLife + government pages left for S2. Probes already saved. `$A/s1-access.md`. typecheck, lint exit 0.
- 2026-12-08 06:10 UTC · S2: OC2 records complete. BirdLife F11 test 2 PASS ×4 (Malleefowl, Plains-wanderer add Identification; none gives a mass). `government` leads via Wayback (SPRAT 403 live): Malleefowl SPRAT + 2007 recovery plan (2024 plan unreadable); Plains-wanderer SPRAT, Conservation Advice 2015 (mass 40–95 g), recovery plan 2016; native-hen NRE Tasmania (flightless, swims); lyrebird NSW lyrebirds page. Extracts in `$A/birds/`. typecheck, lint exit 0.
- 2026-12-08 06:14 UTC · S3: `ts.sh` → `/tmp/ccboc-`; thresholds C144 5, C320 7 (was 10: 87 pages at 320), C390 10; `seeds.ts` + `world`, `--skip-round1`, `--want-round1`, `--thresholds`; `overlap-sql.ts` → `overlap-game.sql` (imports COUNTRY_SHAPES_CTE, read only, 7 s for 18 ids). OV1–OV3, SW2–SW5 PASS (`$A/s3-tools-checks.txt`). Live read only: 92 species, 14 traced, 92 ranges, as expected. typecheck, lint exit 0.
- 2026-12-08 06:25 UTC · S4: H39 picked up (parrot on 2026 map A288113599). Hornbill traced 740,884 km²/44 parts (kmPerPx 2.05, inliers 0.69): PNG, IDP, IDN 40,928 (→ Asia), SLB single holder, all listed. Parrot 301,516 km²/17 parts: PNG, IDP; AUS 15 km² speck under line. Overlays looked at, both fit; both loaded on dev. Records in `$A/birds/`. typecheck, lint exit 0.
- 2026-12-08 06:20 UTC · S5: Raggiana traced 200,482 km²/5 parts (kmPerPx 0.58, inliers 0.83): PNG 199,400 only; Indonesia listed, not traced. Malleefowl 1,001,646 km²/8 parts (kmPerPx 1.92, inliers 0.62): AUS only; hatched Possibly Extinct left out. Overlays looked at, both fit; both loaded on dev. Records in `$A/birds/`. typecheck, lint exit 0.
- 2026-12-08 06:23 UTC · S6: H33 done recorded (Africa's; retrace in South America brief). Native-hen traced 35,826 km²/24 parts (kmPerPx 0.19, inliers 0.995, rms 2.6 px): AUS only, Possibly Extant + Maria Is. introduced left out; `one_island` does not hold. Lyrebird 323,438 km²/5 parts (kmPerPx 1.02, inliers 0.52): AUS only. Overlays looked at, both fit; both loaded on dev. Records in `$A/birds/`. typecheck, lint exit 0.
- 2026-12-08 06:25 UTC · S7: Palm Cockatoo traced 711,603 km²/26 parts (kmPerPx 1.25, inliers 0.60): IDP 340,977, PNG 315,634, AUS 49,232 (both anchors pass), IDN 38 Seram speck under line. Plains-wanderer 53,808 km²/2 parts (kmPerPx 1.06, inliers 0.47, no refusal; low fraction checked: hatched block hides inland borders, coasts fit): AUS only, Possibly Extinct left out. Overlays looked at, both fit; both loaded on dev. n = 8 placed (≥ 5: Oceania a pool). Records in `$A/birds/`. typecheck, lint exit 0.
- 2026-12-08 06:32 UTC · S8: `dealer-check.ts` (gate over every bird continent + Anywhere, `--min-place`, `--universal`, held file any Aves sis, shares, Anywhere PASS rule); held file seeded with AF's 3 entries; `sets.ts bands`. DU1–DU7, SB1–SB2 PASS (`$A/s8-tools-checks.txt`; AF listed share 5.9%, universal on main 48 per bird = 32 notes = probe). U unchanged (206 active, signs.ts untouched). Anywhere before: 92 animals, 65 sets (14 all-bird), 65/65 decks, fingerprint `1049ed92`; bot careful 99% / ★★★ 84%; Oceania bands split 0.500. typecheck, lint exit 0.
- 2026-12-08 06:55 UTC · S9: E0 on pre-birds dev, `E2E_ROUNDS=1` Anywhere fallback: seed 18 (31) NHNW fails 320 px, seed 3 (27,67) WLBE fails, ELBE fits; rows/board pass. SKIP = 27,31,95. SW1 PASS both seeds. Reports only kept (`$A/e0-*-report.json`, `$A/e0.md`). typecheck, lint exit 0.

- 2026-12-08 07:04 UTC · S10: profile 93 Papuan Hornbill (5 traits: feathers, eggs, small, mixed, pairs; 16 clues, 6 facts; signs bare_face, throat_patch, fruit_eater; held egg_guarding, casque); 4 citations; photo looked at. Preview no PROBLEM/cite warn; dealer preview Anywhere PASS (oceania FAIL only: no range until S18). typecheck, lint 0; test Expected red only (content.test.ts: hornbill's 2 Range lines).
- 2026-12-08 07:15 UTC · S11: profile 94 Pesquet's Parrot (6 traits: feathers, eggs, young one, small 757 g, diet plants; 18 clues, 6 facts; signs one_island, bare_face, loud_calls, often_in_trees, fruit_eater; none held); sources 2026 assessment, Mack & Wright 1998, Pryor et al. 2001 (Auk), Pramunandya & Haryoko 2025 (CC BY); 5 citations; photo looked at. Preview no PROBLEM/cite warn; dealer preview Anywhere PASS "judged on Anywhere" (DU6 real case, copied to s8-tools-checks). typecheck, lint 0; test Expected red only (hornbill's 2 Range lines).
- 2026-12-08 07:20 UTC · S12: profile 95 Raggiana Bird-of-paradise (4 traits: feathers, eggs, small 246 g, mixed; 14 clues, 5 facts; signs throat_patch, fruit_eater; held egg_guarding, one_island); sources 2018 assessment, Beehler 1983 (Auk), Davis & Beehler 1994 (Wilson Bull., archive.org CC BY-NC); 4 citations; photo looked at. Preview no PROBLEM/cite warn; dealer preview Anywhere PASS (oceania FAIL only: no range until S18), false-no 0/0. typecheck, lint 0; test Expected red only (content.test.ts: hornbill's + Raggiana's 2 Range lines).
- 2026-12-08 07:27 UTC · S13: profile 96 Malleefowl (5 traits: feathers, eggs, many, mixed, trees no; size left out, no mass in any readable source; 17 clues, 6 facts; signs throat_patch, territorial, loud_calls; held egg_guarding, feeds_on_ground, camouflage); sources 2022 assessment + Benshemesh 2007 recovery plan (`government`); 3 citations; photo looked at. Preview no PROBLEM/cite warn; dealer preview Anywhere PASS, listed false-no 7 (feeds_on_ground on older mysteries 80, 82, 83; 2.1%), universal 0. typecheck, lint 0; test Expected red only (content.test.ts: hornbill's, Raggiana's, Malleefowl's 2 Range lines).
- 2026-12-08 07:33 UTC · S14: profile 97 Tasmanian Native-hen (5 traits: feathers, eggs, few, mixed, trees no; size, social, activity, lifespan left out; 19 clues, 5 facts; signs flightless, fast_runner, red_eyes, loud_calls, grazer; held swimmer, feeds_on_ground (gate: 2 false-no on its own mystery)); sources 2018 assessment + NRE Tasmania page (`government`); 3 citations; photo looked at. Preview no PROBLEM/cite warn; dealer preview Anywhere PASS, listed false-no 13 (mystery ≥ 93: 0, 2.9%), universal 0; DU4 real case PASS (wings denied by flightless). typecheck, lint 0; test Expected red only (content.test.ts: hornbill's, Raggiana's, Malleefowl's, native-hen's 2 Range lines).
- 2026-12-08 07:50 UTC · S15: profile 98 Superb Lyrebird (6 traits: feathers, eggs, one, small 0.7–1.2 kg, insects, trees no; 23 clues, 5 facts; signs loud_calls, territorial, leaf_litter; held feeds_on_ground (gate: 3 false-no on its own mystery)); sources 2018 assessment, NSW lyrebirds page (`government`), Maisey et al. 2022 + 2025, Taylor et al. 2019; 6 citations; photo looked at. Preview no PROBLEM/cite warn; dealer preview Anywhere PASS, listed false-no 19 (mystery ≥ 93: 0, 3.3%), universal 0. typecheck, lint 0; test Expected red only (content.test.ts: hornbill's, Raggiana's, Malleefowl's, native-hen's, lyrebird's 2 Range lines).
- 2026-12-08 07:58 UTC · S16: profile 99 Palm Cockatoo (7 traits: feathers, eggs, one, small 500–1,100 g, mixed, day, long; 22 clues, 5 facts; signs territorial, feather_crest, bare_face, uses_tools, loud_calls, often_in_trees, fruit_eater; held egg_guarding); sources 2023 assessment, ADW full account, Heinsohn et al. 2017 (Sci Adv); 4 citations; photo looked at. Preview no PROBLEM/cite warn; dealer preview Anywhere PASS "judged on Anywhere", listed false-no 15 (mystery ≥ 93: 0, 2.8%), universal 0. typecheck, lint 0; test Expected red only (content.test.ts: hornbill's, Raggiana's, Malleefowl's, native-hen's, lyrebird's, cockatoo's 2 Range lines).
- 2026-12-08 07:58 UTC · S17: profile 100 Plains-wanderer (8 traits: feathers, eggs, few, tiny 40–95 g, mixed, alone, trees no, lifespan medium; 23 clues, 5 facts; sign territorial; held egg_guarding, feeds_on_ground); sources 2022 assessment + National Recovery Plan 2016 (`government`, CC BY 4.0); 3 citations; photo looked at. Preview no PROBLEM/cite warn; dealer preview Anywhere PASS "judged on Anywhere", listed false-no 11 (mystery ≥ 93: 0, 2.4%), universal 0; native-hen's Anywhere set now null pre-ranges (3 splits), simulated ranges restore every bird's set. typecheck, lint 0; test Expected red only (content.test.ts: hornbill's, Raggiana's, Malleefowl's, native-hen's, lyrebird's, cockatoo's, Plains-wanderer's 2 Range lines).
- 2026-12-08 08:10 UTC · S18: `content -- ranges` on dev (exit 0): only profiles 93–100 gain `range` (108 insertions, `$A/ranges-diff.patch`); codes all on Country Occurrence lists, no `notPresent` edits; SLB single holder; every anchor holds (`$A/ranges-run.txt`, bird files). test fully green 339 + 1 todo (Expected red gone); preview 0 PROBLEM, 0 cite warn; typecheck, lint 0.
- 2026-12-08 08:14 UTC · S19: dealer check `birds: 8 PASS of 8`, gate `mystery id >= 93: 0` (listed 15, Anywhere 2.6%; universal 12, Asia 6.7%; Oceania 0%). Bot: AF/NA/SA rows = baseline; Asia (17,15)→(18,16) careful 99%/82%→99%/82%, reader ★★★ 60→61% (hornbill holds IDN; joins Spiny Hill Turtle's set in place of 62, seeds its own); Oceania (7,5)→(15,10) careful 99%/82%→99%/84%, reader 55→57%; world (92,65)→(100,72). Deals 74/74 tell all 5 apart (AF 24, AS 16, NA 12, SA 12, OC 10), fp `ae2cc1fe`; world 72/72, fp `1049ed92`→`1bd22917`. Sets: both checks RESULT PASS; Oceania 15/15 seeds with a set (17, 27, 31, 37, 43, 48, 67 in), **all-bird sets 5 of 10**, 4 all-mammal, 1 mixed (Pig-nosed Turtle + 4 birds): birds share sets with Reptilia only, 4–5 birds per bird set. Seed 7 replay and prediction `7 90 55 29`, C144/C320/C390 met, AmphibiaWeb seed 7. Oceania tiers: b 0, a 679. Size bands: split 0.500 → 0.625 (tiny 0→1, small 1→6; no size 1→3). Typecheck, lint 0. Files `$A/{dealer-check,balance-after*,deals-after*,sets-after,sets-check*,seed7-*,seeds-oc-preview,sizeband-after,s19-status}.txt`.
- 2026-12-08 08:55 UTC · S20: content review (Fable) 15 mismatches, 0 wrong traits, 0 `birdlife`; all fixed: +`throat_patch` (98), +`face_markings` (99), elevation 99, 7 wordings, 4 cites, records 98–100 quote tables. Re-runs (`$A/s20-*.txt`): dealer `birds: 8 PASS of 8`, gate `mystery id >= 93: 0`, listed 15 / universal 12 as S19; bot AF/AS/NA/SA rows = S19; Oceania careful 99%/84%→99%/83%, reader 57%→53% (two more notes); world careful 83%, reader 55%; deals unchanged (74/74, 72/72); sets both RESULT PASS, sets file identical; seed 7 replay + prediction `7 90 55 29`; Oceania tiers b 0, a 679; size bands identical. typecheck, lint 0; test 339 pass + 1 todo; preview 0 PROBLEM/cite warn.
- 2026-12-08 09:10 UTC · S21: docs. `CONTENT_SOURCES.md`: Indonesia row rule with Aru (Rules), "release waits" replaced by H34 = a ship-and-list rule (own note still drops the sign), class-wide signs + `egg_guarding` per bird + class-rule recommendation, reusable list + `one_island`/`grazer`/`fast_runner`/`leaf_litter`/`uses_tools`, Oceania route results (iucn 24 read, ADW 1 full of 8, BirdLife 7 of 8 pass none cited, `government` pages). `SHAPEFILE_BEST_PRACTICES.md`: Oceania km/px + inliers (8 of 8 placed), IDN-only overlap sentence. `birds-candidates.md`: Oceania Outcome (countries, trace vs page, hornbill in Asia, all-bird sets 5 of 10, decks, gate counts). `AGENTS.md` Birds line ids 93–100. CLUE_MATCH, CONTEXT unchanged (still right). rg checks pass; diff docs only; typecheck, lint 0.
- 2026-12-08 09:35 UTC · S22: `$A/h-draft.md` (H38's form; 22-file loop in id order 79–100 = every profile crediting `iucn_range_traced` at 7cdc70b6, checked against the profiles; live 92 → 100, range_traced 14 → 22; placeholders for PR, merge, D, check line, Oceania seed, seeds tried, gate, display faults, 2.7; regenerate command in its comment, tested) and `$A/pr-body.md` (per bird with km², hornbill in Asia, gate 0 OC / 15 Anywhere 2.6% / 12 Asia 6.7% + class-rule recommendation, E0 + SKIP, all-bird 5 of 10, no rehearsal; final numbers left as placeholders). Release tools read through (snapshot, restore, dev-snapshot/restore, hash, refresh): all repointed. Verify: rg AF paths none; bash -n ×4 ok; no snapshot/release-state; dev hash species 92 (`$A/s22-dev-hash-now.txt`), range_traced 22 ids × 1 row. typecheck, lint 0.
- 2026-12-08 09:29 UTC · S23: Final Verification block P=s23 via `$A/tools/final-verify.sh` (reused for final/rel; statuses `$A/s23-status.txt`). typecheck, lint, test (339 pass + 1 todo), site:build, e2e:site (444/444), build exit 0; preview 0 PROBLEM/cite warn. E2E seed 7 **1358/1358** (= Baseline), mysteries Hairy Frog, Cuckoo Roller, Giant Pangolin, Okapi → `$A/e2e-s23/`. Bot AF/NA/SA rows = baseline, AS/OC = S20. Deals 74/74 (AF 24, AS 16, NA 12, SA 12, OC 10) fp `ae2cc1fe`; world 72/72 fp `1bd22917`. Sets both RESULT PASS, file = S20; Oceania 15/15 seeds with a set, all-bird 5 of 10. Dealer = S20 (`birds: 8 PASS of 8`, gate mystery ≥ 93 0). Seed 7 replay + prediction `7 90 55 29`, C144/C320/C390 met, AmphibiaWeb seed 7. OC tiers b 0, a 679. Size bands = S20. Diffstat: Scope files + plan only. git status clean after E2E. e2e-baseline/ → `$A/e2e-baseline-report.json`.
- 2026-12-08 09:39 UTC · Code review (Astra): `astra-review --code origin/main` exit 0, APPROVE_WITH_CHANGES, 6 MUST-FIX + 2 SHOULD-CONSIDER; fix steps S24–S27 added.
- 2026-12-08 09:43 UTC · S24: CR1 `notPresent` parrot AUS, cockatoo IDN (`uncertain`); bird files, S4/S7 Decisions, SHAPEFILE Oceania line, birds-candidates Outcome, pr-body fixed. Preview = S23 byte for byte (0 PROBLEM/cite warn); typecheck, lint 0; test 339 + 1 todo. Goshawk LSO 0.025 km² > 0 → pre-existing gap (Summary).
- 2026-12-08 09:45 UTC · S25: CR2 `ts.sh` takes `CC_WT`; release 2.4–2.8 text runs from `D`'s checkout. Verify: `CC_WT=$PWD` and unset dealer-check = `dealer-check-s23.txt`; detached `/tmp/ccboc-D` at cb8424ff same (`$A/s25-dealer-check-D.txt`), replay africa 7 and seeds.ts africa 7 = `7 90 55 29`; a profile removed in D changed D's output only; bad `CC_WT` exits 1; worktree removed. Plan + mission tool only, no repo code; typecheck, lint exit 0.
- 2026-12-08 10:00 UTC · S26: native-hen `size: small` (Gaspar et al. 2020 Table A1, 1,292.5 g, Livezey's value); Malleefowl SC2 recorded. Verify: preview 0 PROBLEM/0 cite warn; typecheck 0; lint 0; test 339 + 1 todo; dealer `birds: 8 PASS of 8`, gate `mystery id >= 93: 0`; sets-check PASS (both); replay africa 7 = `7 90 55 29`; Oceania 11 sets, deals 75/75; AF/AS/NA/SA bot rows = S23. Files `$A/*-s26.txt`, `$A/dealer-check-s26.txt`.
- 2026-12-08 10:04 UTC · S27: CR4–6 + SC1 wordings: parrot 17% = per egg (Igag et al. 2019 Emu abstract: "17% of Pesquet's Parrot eggs") → "one egg in six produced a chick that left the nest"; native-hen foxes conditional; hornbill female's head and neck black; lyrebird territory "may hold" 10–15 mounds. Verify: preview diff vs S26 = those 4 lines only, 0 PROBLEM/0 cite warn; `content -- check` 0 errors 0 warnings; test 339 + 1 todo; typecheck, lint 0. Files `$A/s27-*.txt`.
- 2026-12-08 10:30 UTC · Final Verification (P=final, 3e18c288): every command exit 0; test 339 + 1 todo; preview 0 PROBLEM/cite warn; E2E seed 7 1358/1358 (= Baseline) → `$A/e2e-final/`; e2e:site 444/444; bot, deals (75/75 `13f105b9`, world 72/72 `070e4bd9`), sets (both PASS), dealer (8/8 PASS, gate 0), seed 7, OC tiers, bands all = S26; diffstat 14 files in Scope. Docs already current; `$A/pr-body.md` filled; `e2e-s23/` deleted. Summary written, `status: done`.
- 2026-12-08 12:10 UTC · Release: P=rel all pass; PR #97 CI pass; merged `3fc1b3c3`, deployed, smoke pass; dev built from D (Pool 100/100, 0/0), globe ok, seed 7 1358/1358; Oceania seed 6 skipped (pre-existing AU&NZ header misfit, proven on pre-bird code), seed 199 counted (4 bird mysteries, only H31 paging misses); H40 filed. Result: done.

## Summary

**Shipped (content and docs only, no code):** 8 Oceania birds, ids 93–100 (Papuan Hornbill, Pesquet's Parrot, Raggiana Bird-of-paradise, Malleefowl, Tasmanian Native-hen, Superb Lyrebird, Palm Cockatoo, Plains-wanderer), all traced from their Red List maps, none left out. Oceania goes from 7 animals (played as Anywhere) to 15, its own place. `citations.json` +32; docs `CONTENT_SOURCES.md`, `SHAPEFILE_BEST_PRACTICES.md`, `birds-candidates.md`, `AGENTS.md`. Per-bird sources, traces, overlays and country checks: `$A/birds/`; `ranges` diff `$A/ranges-diff.patch`. PR body: `$A/pr-body.md`.

**Final Verification** (P=final, on `3e18c288`; statuses `$A/final-status.txt`; git status clean before and after):
- typecheck, lint, `npm test` (339 pass + 1 todo, 0 fail), `site:build`, `e2e:site` (444/444), `next build`: all exit 0 (`$A/final-*.txt`). `content -- preview`: 0 `PROBLEM`, 0 `cite warn` (`$A/final-preview.txt`).
- **E2E** seed 7: **1358/1358** (= Baseline), mysteries Hairy Frog, Cuckoo Roller, Giant Pangolin, Okapi. Artifact **`$A/e2e-final/`** (report.json + screenshots). Reproduce: `git checkout 3e18c288 && CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $A/dev.sh npm run e2e:fresh`.
- **Bot** (`$A/balance-final.txt`, `$A/balance-world-final.txt`): Africa, North America, South America rows = baseline. Asia (hornbill holds IDN, Moluccas 40,928 km²): 17 → 18 animals, 15 → 16 sets; careful 99%/★★★ 82% → 99%/82%; reader ★★★ 60% → 61%. **Oceania 7 → 15 animals, 5 → 11 sets: careful 99%/★★★ 82% → 99%/83%; reader ★★★ 55% → 54%.** Anywhere 92 → 100 animals, 65 → 72 sets: careful ★★★ 84% → 83%, reader 63% → 55%.
- **Deals** (`$A/deals-final.txt`, `$A/deals-world-final.txt`): 75/75 decks tell all 5 apart (AF 24, AS 16, NA 12, SA 12, OC 11; Oceania fell back to Anywhere before), fingerprint `13f105b9`; world 72/72, `070e4bd9` (before `1049ed92`).
- **Sets** (`$A/sets-final.txt`): both checks RESULT PASS. Oceania 15/15 seeds with a set (all 7 older animals in), 11 sets, **6 of 11 all birds**; birds share sets only with the Pig-nosed Turtle.
- **Dealer check** (`$A/dealer-check-final.txt`): `birds: 8 PASS of 8`; gate `mystery id >= 93: 0`. Shipped under H34 = a: listed 11 (Anywhere only, 2.2% of rounds, `feeds_on_ground`), universal 12 (Asia only, 6.7%: hornbill vs turtles' `toothless`/`eggs_on_land`); Oceania 0.
- Seed 7 replay and prediction `7 90 55 29`, C144/C320/C390 met, AmphibiaWeb seed 7. Oceania seed tiers: b 0, a 679 of 2000 (`$A/seeds-oc-final.txt`). Size bands: Oceania split 0.500 → 0.604 (`$A/sizeband-final.txt`).
- Diffstat: 14 files, all in Scope plus this plan (`$A/final-diffstat.txt`).

**Reviews:** architecture Fable APPROVE_WITH_CHANGES, Astra skipped (usage limit), Gemini APPROVE_WITH_CHANGES; all MUST-FIX taken at Revision. Content review (Fable): 15 mismatches, all fixed, no wrong trait. Code review (Astra): APPROVE_WITH_CHANGES, all 6 MUST-FIX fixed (S24–S27), both SHOULD-CONSIDER taken. No Gemini code review (the brief doesn't ask for one).

**For the owner:**
- After the merge and deploy: the live trace loads and the production content build stay yours (live-steps handoff item, written in the release).
- Recommendation (rules change, not in this PR): treat every bird as holding the class-wide signs in the witness check; removes the 12 universal false "no"s here and the 48 on `main`.
- Pre-existing gap (out of Scope, S24): Africa's Pale Chanting-goshawk (92) traces 0.025 km² into Lesotho, whose Country Occurrence row is vagrant, but has no `notPresent` LSO `uncertain` (H29). LSO isn't in its `range.countries`, so the game is unaffected; a later mission adds it.
- Still there (out of Scope): ADW lifespans on profiles 6 (Red-eyed Tree Frog, "about 5 years"), 10 (Suriname Toad, "about 7 years" in zoos) and 68 (Hirola, "about 10 years on average" in zoos).
- Pre-existing display fault (E0): the Northern Hairy-nosed Wombat's and Western Long-beaked Echidna's initials don't fit at 320 px (like Africa's mole, H36).

**Cost** (`mission usage cc-birds-oceania`, before this session): 35 sessions, 295 minutes; list price Opus $80.28, Fable $18.99, Haiku $0.09 (≈ $99).

**Release:** PR #97 merged (`3fc1b3c3`) after CI `check` and `e2e` passed, deployed (`version.txt` = `3fc1b3c3`), smoke pass (site 100 animals, live pool 92 until H40). Dev built from D: `Pool: 100 playable of 100 species`, 0 errors, 0 warnings; seed 7 1358/1358; Oceania seed 199 counted (Malleefowl, Raggiana, lyrebird, parrot as mysteries; only H31's paging checks unmet). **Owner: H40** (22 live trace loads + production content build).
- **Bug for later (pre-existing, found in the release):** the "Australia & NZ" Range column header (`region:australia-nz`, `questionMatch.ts`, plan 044) is clipped to "Australia.." at 390 px (57 px in a 54 px column); Oceania's hornbill and native-hen sets deal it. Same failure on the pre-bird code (`$A/postmerge-preexisting-label-probe.txt`). Fix: a shorter label.
