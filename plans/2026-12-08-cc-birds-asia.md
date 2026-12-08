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
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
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

Read on `311a18f5`, 2026-12-08 ~21:30–22:40 UTC (`git fetch`: `origin/main` = `04284109`, this branch's base). **Base design: `cc-birds-south-america`** (SA: Architecture F1–F11, units W0a–W16, Revision notes, Steps conventions, Final Verification block, Release procedure 0–4, all on `main`; Release record and Decisions S1–S27 from `origin/agent/cc-birds-south-america`). Everything SA proved holds unless said here; only what differs for Asia is argued. Checked by:
- `npm run trace -- legend` on the 8 PNGs, `file` sizes, page and frame thumbnails and crops (`/tmp/as-arch-view/`);
- the offline name probe (OC's `tools/probe/probe.ts` with the 8 Asia birds and their likely countries, `/tmp/as-arch-probe/`), `witnessNameProblems` over the 203 signs with a witness;
- holders per Asian country code over all 108 profiles; carriers of every candidate bird sign; `photo: null` profiles;
- the 320 px initials in every kept e2e report under `/srv/critter-ai/agent-state/missions/`;
- two read-only dev queries (dev guard): older profiles' overlaps with single-holder Asian codes (PAK, IRN, PHL, SGP, HKG, AFG, TLS);
- `cc-birds-list`'s CSV rows for the 8 (route notes; its AVONET values are not reproduced here), `$A/tools/` and `$A/birds/`, H41's text, `speciesInfo.ts`/`glossary.ts` names, `template.ts`, `legend.ts`, `georef.ts:640-699`, `content.ts:46-80`, `animalBoard.ts:90-125,205-233`, `questionMatch.ts:125-145`, `regions.ts`, `e2e.mjs:460-470,828-839,1121-1146`.

Nothing in the repo besides this section, nor on dev, written.

### Findings (ranked by impact)

**F1 · High · The Indian Peafowl's PNG is a world map: it refuses, and the refusal stands. AS1 ships three birds.**
- `legend` refuses: `unknown layout: frame left edge (insideWhite=1.000 outsideWhite=1.000)` (`scripts/trace/template.ts:62-73`: column x 80 is white inside the frame). The page draws the whole world (scale bar 2,000 km, about 20 km/px): India's native fill plus purple `Extant & Introduced (resident)` patches in Australia, Florida and Hawaii (origin 3, never kept: `legend.ts:40,45-47`). The inset's red box spans the globe.
- Not a bug the brief lets us fix: the template refuses unknown layouts by design (`template.ts:1-2`). A measured world layout would still meet georef's `antimeridian` and `pole` guards (`georef.ts:660-661`, `LAT_LIMIT` 85), and at ~20 km/px it is ~7× coarser than anything the accuracy run or five bird missions placed (≤ 2.75 km/px; the Tamandua refused at 2.8). Thresholds are frozen; a crop to India is a hand edit.
- Measured: page 2208 × 3360, frame x 89–2116 (2,028 px; columns 80–88 and 2117–2127 pure white), the whole world at ≈ 19.8 km/px.
- Fix: T1 records the refusal with the tracer itself. `trace` reads the sidecar (`trace-range.ts:204`) before `checkTemplate` (`:208`), and a missing sidecar is an ENOENT, not a `TraceRefusal` (`:233`): no `.refused.txt`. So T1 first writes a well-formed sidecar beside the PNG: two rows read off a crop, `Extant (resident)` and `Extant & Introduced (resident)`, each with the colour its swatch shows; the page's citation line; `scaleBarKm` 2000. Then `$A/dev.sh npm run trace -- trace <png> --out $TR` (`connect()` at `:201` needs the guard) refuses in `checkTemplate` before any colour is compared and writes `<base>.refused.txt` (`reason=unknown layout: frame left edge`). Nothing is edited to pass. The bird file records the refusal; the bird is left out (brief: "its map is refused"). Expected `n` = 7, ids 109–115 in the finishing order (hornbill, bustard, trogon, bee-eater, malkoha, then Green Peafowl, woodpecker). AS1 = hornbill, bustard, Green Peafowl, so the brief's "four birds per set" holds for AS2 only: say so in the dealer record and Summary. The brief's "introduced rows" note becomes moot.
- What would unblock it: real range polygons (BirdLife's spatial data, on request under its data terms: Danby's call), or a world-page tracer mode with its own accuracy run (a later tracer mission). Summary and `birds-candidates.md` only; no handoff item (brief: items are for Danby's own steps).

**F2 · High · Asia asks Range questions; SA's anchor-only `--sim-range` would preview the wrong decks.**
- Asia has 5 regions (`regions.ts:20-24`); `questionGroups` keeps a place's own regions (`animalBoard.ts:99`), so Asia decks deal Range (`sets-before.txt`: `region:east-asia` or `southeast-asia` in 11 of 16 decks). That's unlike SA, which has one region and no Range question.
- `--sim-range` gives a rangeless bird its anchor as its countries (SA S4). An Asia anchor yields one region, but these birds span one to three: from the maps, bustard and malkoha are `south-asia` only; trogon, bee-eater, hornbill and woodpecker are `south-asia`, `southeast-asia` and probably `east-asia`; Green Peafowl is `southeast-asia` and `east-asia`. An anchor-only preview deals decks the real ranges won't.
- `dealer-check.ts` (read): `--anchor <sis>=<CODE>,<CODE>…` takes a list and repeats (`:57-60`); every Aves id ≥ 109 with no `range` is simulated from `anchorArgs.get(sis) ?? listed.get(sis)` (`:153,158`), so a new bird without its own `--anchor` falls back to its one listed anchor; and an `--anchor` for a sis with no id ≥ 109 profile yet stops the run (`:151`, `--anchor: unknown sis`). No new profile has `range` until W11.
- Fix, no tool change: one cumulative file, `$A/birds/anchors.args`, one line `--anchor <sis>=<codes>` per **profiled** new bird.
  - T units record each bird's codes in its `.md` only: its above-line codes from `overlap-game-<sis>.txt`, less its planned `notPresent` codes, less codes that would have one holder (kept: a code some older profile's `range.countries` lists, PAK (59 is its one older holder, F4), or one another traced Asia bird also passes; dropped: the rest, today PHL, SGP, HKG, TWN). That mirrors `ranges`' two-animal rule (`content.ts:71-73`).
  - Each P unit appends its own bird's line when its profile lands, then runs the preview with the whole file (`$(< $A/birds/anchors.args)`): every profiled bird is simulated on its trace's regions, and no line names a bird without a profile. A profile removed takes its line out (else `:151` stops the next preview: fail fast).
  - Only P units pass the file. Never W12, `final-verify.sh` or Release 2.7: there `--anchor` would replace the named anchor in the anchor check (`:204-207`).
- Still `PREVIEW`; W12's real-range run is the verdict.

**F3 · High · Bird seeds fill all-bird sets, and thin records cap them. Signs can't rescue a deck.**
- `pickSuspectSet` sorts by family-tree closeness first (`animalBoard.ts:216-218`; class counts), so a bird seed takes every bird it can tell apart before any other animal. Asia goes from 1 bird to 8 (7 + 93), from 0 all-bird sets of 16 to several.
- A question needs every suspect's record (`animalBoard.ts:103`), and a deck needs 4 splits. Signs never enter a deck (`questionMatch.ts:18-24`), so a bird with no set or deck gets a sourced trait or is left out (last finished first, decided only in W12).
- 93 Papuan Hornbill records only feathers, eggs, small, mixed and pairs (OC S10). Every set holding it (all Great Hornbill sets: Bucerotidae, closeness 3) asks only size, diet, social, habitat, system and region. GH and 93 part on region (93 is `southeast-asia` only, through IDN) and on size if GH's is sourced.
- AS2 look-alike risk: trogon and bee-eater share regions, diet (insects) and forest, may share a size, and both have ADW stubs.
- Sourcing priority for P units: first the records every Asia suspect is asked on (diet, young, top-level habitats, system, size by S11), then social, activity, trees and lifespan. For the trogon and bee-eater, the records where they differ. The F2 preview in each P unit shows a failing set before W11.

**F4 · Medium-High · `ranges` will give PAK to the Indian Pangolin (59); no other older animal is expected to change.**
- PAK has one holder today: 59 overlaps it by 148,016 km², over its 5,000 km² line (read-only query). It drops out by the two-animal rule (`content.ts:71-73`).
- The malkoha's fill covers Pakistani Punjab, so PAK gets a second holder: 59 and the malkoha gain it, and so does the bustard if its Thar fill passes the line.
- 59 stays `south-asia`, so only its country clue changes. W11 reads 59's Country Occurrence for Pakistan (`notPresent` if unlisted; `SHAPEFILE_BEST_PRACTICES.md` step 4).
- Other single-holder codes: IRN (cheetah; no bird reaches Iran); older PHL, SGP, HKG overlaps all under their lines. So the woodpecker's Palawan PHL is "traced, single holder" (dropped). SGP stays under the 5,000 km² line for every range this size.
- Expected diff: the new profiles + 59. Anything else gets read against its assessment.

**F5 · Medium · Tracer risk by map.** All are 2208 wide, known layouts: 3408 (hornbill, bustard, Green Peafowl), 3360 (the rest). Legend classes are all known. km/px is read approximately from the thumbnails' scale bars.

| Map | km/px | Risk | Why |
|---|---|---|---|
| Indian Peafowl | ~20 | refuses | F1 |
| Great Hornbill | ≈2.2 | low | Western Ghats strip, Himalayan foothills, mainland SE Asia, Sumatra (IDN); coasts throughout |
| Great Indian Bustard | ≈1.3 | medium-low | Hatched `Possibly Extinct` (#A61919, not kept) covers much of the frame and hides inland borders: the macaw and Plains-wanderer case (a low inlier fraction is read on the overlay, never refused by hand). Correction to the brief: the resident fill is several large blocks (Thar, Kutch, the Deccan), not small patches; Gujarat and Konkan coasts in frame. A PAK edge is possible (country rule; a `possibly extinct` row keeps its own status) |
| Green Peafowl | ≈2.1 | medium-low | Hatched block over Thailand, Laos and the Malay Peninsula. Resident fill: Myanmar–Yunnan, which runs into western and northern Thailand (crop viewed, so THA, the anchor, should pass); Cambodia–southern Vietnam; Java (IDN), not Sumatra. NE India or Bangladesh edge specks take their rows' status |
| Red-headed Trogon | ≈2.5 | medium | Second class `Extant (non-breeding)` #E8BD61: the Shoebill's pale tint. It's a strip ~20–50 px wide on the Chittagong–Arakan edge and near Guwahati, wider than the ≤ 4 px C9 limit, so `classify.ts`'s inside rule should keep it non-breeding: read the overlay. BGD by the country rule (non-breeding = not listed) |
| Blue-bearded Bee-eater | ≈2.2 | low | Peninsular and NE India, mainland SE Asia, Hainan (CHN) |
| Sirkeer Malkoha | ≈1.8 | low | India, Pakistan, Nepal, SE Sri Lanka; BGD edge |
| Great Slaty Woodpecker | ≈2.5 | low-medium | Continent scale (the crane placed at 2.35). Borneo has pale interior holes: read them as real gaps, not lettering. Palawan (PHL), Java; a possible SGP speck |

- Every fill lies west of Lydekker's Line: Java, Sumatra and Kalimantan are `IDN` (Asia), backed by an "Indonesia" row or a western subnational row (`CONTENT_SOURCES.md:27`). No IDP, and nothing reaches Africa, Europe or Oceania. So the AF, NA, SA and OC bot rows must equal the Baseline; each bird's `overlap-game` continents confirm it.
- Park and place lettering may read as specks, as in SA (S7, S8). The country rule handles them: `notPresent` `uncertain` for an unlisted country.

**F6 · Medium · `size`: band edges and sexed masses.**
- Tier 1–2 only, never AVONET. ADW has full accounts for the hornbill and the Indian Peafowl (out) only; stubs for the other six (list CSV).
- The trogon and bee-eater may sit near the 100 g tiny/small edge: in the 90–110 g zone a second tier 1–2 source must agree, or `size` is left out.
- The Green Peafowl's sexes differ in band (female small, male medium). If the source gives only sexed masses on both sides of the 2 kg edge, there is no "typical adult mass": leave `size` out and record it under Decisions (the brief's "leave a trait out rather than guess"). The Kori and Southern Ground-hornbill precedents had both sexes in one band.
- Effect: Asia decks deal size only in mammal sets today (`sets-before.txt`). Report bands with `sets.sh bands asia 109`.

**F7 · Medium · Signs: none to add. Every likely one exists.**
- Name probe: Green Peafowl barred from `algae_fur` and `bright_green`, trogon from `red_orange`, the others none. "beard" and "Indian" bar nothing. Whether either bird holds its barred sign is read in its P unit from its plumage quotes: a held one can't be carried and joins `held-not-carried.json` (Wallace's Flying Frog carries `bright_green`, the orangutan `red_orange`, so each has one Asia carrier and its note deals on Anywhere only).
- Exists and fits (each carried only on a tier 1–2 quote):
  - `casque` (hornbill): no profile carries it, and 93 holds it but doesn't carry it (OC S10). A witness note needs 2 carriers, so GH's casque shows on its field guide but is never dealt as a note.
  - `breast_band`: no carrier yet. The bustard's male black band and the trogon's white band would make it dealable in all-bird sets.
  - Others: `feather_crest` (GP), `bare_face` (GP's facial skin, the trogon's eye skin), `throat_patch` (the bee-eater's blue "beard"), `white_tail_tip` (hornbill, malkoha), `fruit_eater` and `seed_spreader` (hornbill), `often_in_trees`, `loud_calls` (needs a "carries far" quote), `tap_forager` (only with a "listens for hollow spots" quote).
- Not available: `long_tail` isn't for birds (`CONTENT_SOURCES.md` Birds). The peacock train has no sign and gets none: the brief allows a sign only to split a set, and signs never split sets (F3).
- `feeds_on_ground` (bustard, GP and malkoha likely hold it): GP's Anywhere set takes Galliformes first (80 Phasianidae; 82, 96, the cracids), and 96 Malleefowl holds it without carrying it. GP's own note then shows 96 not fitting, and GP drops the sign: the macaw and Salvin's precedent. Any Asia bird whose own note shows another holder not fitting drops it the same way.
- `egg_guarding` (e.g. the hornbill's sealed female) is held, never carried.
- No floating nests (cavities, bank burrows, ground scrapes, a bush nest): no `universal-except` entry unless a quote says otherwise.

**F8 · Medium · Audit every older bird the new birds' sets deal.**
- Older birds' held lists were written for their own missions' signs, before anyone carried `breast_band` or `casque`.
- Relatives dealt with the new birds: 93 in Asia; on Anywhere, Bucerotidae with GH, Picidae (88) and Piciformes (85, 103) with the woodpecker, and Galliformes (80–82, 96, 106, 108) with GP.
- Fix: `--audit` every older Aves id (79–108). The tool bounds it to dealt notes in sets holding a new bird (SA S4). W13 reads each pair against that bird's file. A sourced hold joins `held-not-carried.json`, and on a new bird's own note the gate drops the sign.

**F9 · Medium · Asia can be rehearsed now; three round-1 hazards are known.**
- Asia is already a pool (18 ≥ 12), and no kept report is an Asia round.
- Initials (`EvidenceGrid.tsx:60`, the check at `e2e.mjs:839`):
  - older unmeasured 4-letter names: **YGST** (18) and **GSNM** (34; its M and N are wide, like DWGM and NHNW, which fail);
  - new: **BBBE** (bee-eater); every other new name has ≤ 3 letters.
- **47 Ili Pika has `photo: null`**: the field guide's `flip.peeks` check (`e2e.mjs:1121,1146`) is a pre-existing test-script gap beside it (SA Gemini SC3).
- Display ambiguities for the Summary: Green Peafowl and Giant Panda (60) are both "GP"; Ili Pika and Indian Pangolin are already both "IP".
- Fix, E0:
  - One `E2E_PLACE=continent:asia` run on pre-birds dev, keeping `report.json` and the log only. Its seed is from `seeds.ts asia 109 2000 --want-round1 34`, round 1 without 18 and 47 and meeting C144, passed back positionally for all 4 rounds (SW1). Among those, the first whose four rounds' sets deal `region:southeast-asia` (by `sets-before.txt`'s decks: `dealClues` is fixed per set, `animalBoard.ts:165-169`; only 3 of 16 pre-birds decks do, `east-asia` 8); if none, the first, noted.
  - It gives Asia's "before" for every check: a failure there is pre-existing by the brief's definition. It also measures GSNM and the Asia Range headers it deals (`South­east Asia`, `East Asia`) at every viewport, and re-confirms the thresholds. `South Asia` is in no pre-birds deck, so it can't be measured before; a failure on it at release goes to 2.9's label-probe rule.
  - `SKIP` (round 1 only) = 18 (unmeasured), 47 (test-script gap), the bee-eater's id (unmeasured), plus 34 if E0 fails it. Each is reported "not measured" or "pre-existing", never as met.

**F10 · Low-Medium · Tools: repoint only, no new flags.** (The Baseline repointed paths; `dealer-check.ts`, `seeds.ts`, `sets.ts`, `live-files.sh`, `snapshot.sh` and `restore.sh` are generic.)
- `final-verify.sh` (no other line changes):
  - `:10` `SKIP` (F9);
  - `:34` `/tmp/ccbsa-` → `/tmp/ccbas-`;
  - `:48` → `dealer-check.ts asia 109 --universal $U --audit 79,…,<108+n>` (older birds and the new ones: an early bird's held list predates later birds' carried signs);
  - `:50` `africa 101` → `africa 109`;
  - `:51` → `seeds-as`, `seeds.ts asia 109 2000 --skip-round1 $SKIP`;
  - `:52` → `bands asia 109`;
  - keep `:11` `OC=oceania` (it only completes `:45`'s five-place list) and `:49` `replay africa 7`.
- `ts.sh:9`: `/tmp/ccbsa-` → `/tmp/ccbas-`.
- Stale comments, fixed with the repoints: `final-verify.sh:10` (SA's `SKIP=102,103` note) and `dev-snapshot.sql:2` (the woodpecker's 2017 rows, "reloaded in Release 2.2": no reload this mission).
- `region-cols.ts` is used only if E0 finds a clipped Range header.
- `U` is unchanged (`signs.ts` is unchanged since SA's sweep).
- No retrace this mission, so SA's T0 machinery is gone: Release 2.2 reloads no old trace. The snapshot, restore and hash keep `range_traced` (proven in SA's release). Dev's staged Asia rows have no species rows, so they're invisible and harmless in the snapshot.

**F11 · Low · Handoff.**
- H41 (SA's live steps, 30 files) is `waiting on you`, with only the template's prompt under its reply. The new item (H42, unless more are filed first) supersedes it at Release 4, after re-reading it in the same edit.
- **If H41 is `done` mid-mission:** pick it up. Its inputs check compares its 30 ids live vs dev; these should be equal, since this mission retraces nothing. Staged Asia ids are expected dev-only, and nothing is loaded on dev to match. `L` becomes 108.
- The new item's load lines:
  - H41 superseded: NA and Africa's 14 print `replaced 1` (live's woodpecker 2017 → 2026); OC and SA's 16, and the Asia `n`, print `replaced 0`.
  - H41 picked up: all 30 print `replaced 1`; the Asia `n` print `replaced 0`.
- Live afterwards: `species` 108 + n, `clue_match_ranges` 108 + n, `range_traced` 30 + n ids.
- If superseded, carry every H41 note live hasn't run yet, so the item stands alone: the SA seed-93 and OC seed-199 play steps; the km² of OC's and SA's 16 files; Darwin's Frog (3) gaining CHL; Oceania opening on the globe (and 93 also playing Asia: live Asia 17 → 18 + n); the "Australia & NZ" header; and that the woodpecker's 2017 range-credit entry can be removed.

**F12 · Low · Sources.**
- ADW: full for GH only (among the shipped birds). All About Birds: none.
- Assessments by route 4 (Save Page Now on `/pdf`), then the Crossref and DataCite newest-assessment check (AF's rule if a newer one exists). BirdLife copies only by the same-assessment test.
- Open Asian routes to try in W0, **not checked reachable here** (cited as `literature` with DOI or archive link, like SA's SORA, BHL and BioStor papers):
  - *Forktail* (Oriental Bird Club PDFs), *Indian BIRDS*, *Journal of the Bombay Natural History Society* (BHL scans), *Raffles Bulletin of Zoology*;
  - Baker's *Fauna of British India: Birds* on BHL or archive.org (plumage, nest, clutch; cited as SA cited Ogilvie-Grant 1893);
  - the Hornbill Specialist Group page (`ngo`, as for 93);
  - India's MoEFCC or Wildlife Institute of India bustard documents (`government`).
- Never Birds of the World or eBird pages. Wikipedia only through its online cited source.

**Checked and fine:**
- `main` is healthy (Baseline: all pass, = SA final).
- Every order and family (Galliformes/Phasianidae, Bucerotiformes/Bucerotidae, Otidiformes/Otididae, Trogoniformes/Trogonidae, Coraciiformes/Meropidae, Cuculiformes/Cuculidae, Piciformes/Picidae) is in `speciesInfo.ts` and `glossary.ts`: no names step.
- Anchors: MMR (6 older holders), IND (5), THA (6), VNM (4), KHM (2). Every anchor already has ≥ 2 holders.
- Seed 7 still plays Africa: the globe's Africa place lists 35, Asia ~27 after (`e2e.mjs:466-469`). Its replay and prediction should stay `7 90 55 29`, since Africa's pool is unchanged.

### Target design

**Boundaries and data flow:** as SA, minus T0.
- Content: profiles 109+, profile 59's `range` (+ `notPresent` if needed), `citations.json`.
- Dev data: trace loads, one `ranges` run, the post-merge loads and build.
- Docs.
- Mission tools in `$A/tools/`, never committed.
- No repo code change is planned. A tracer or pipeline fix comes only by the brief's rule (tests first; every earlier map re-run), as an inserted unit. No sign (F7).
- Flow: PNG → trace → dev load → `overlap-game` (countries, continents, globe keys) + Country Occurrence → profile (dealer preview with the trace's codes, F2) → `ranges` → dealer check with audit, gate, bot, sets, globe expectation → PR → deployed `D` → dev: snapshot, generated loads, build → handoff.

**Carried from SA unchanged:**
- the country rule (H29: any overlap; unlisted → `notPresent` `uncertain`);
- the anchor rule (the named anchor present after `ranges` and `notPresent`, else leave the bird out);
- the source order;
- `size` by S11, never AVONET;
- `U` and `egg_guarding` never carried;
- held-not-carried and except files, and the gate (H34 = a: a new mystery's own false "no" drops the sign; every other entry ships, listed with shares per place);
- leave-out mechanics (renumber from 109, delete the bird's dev rows in one guarded transaction, re-run `ranges` if it ran);
- the tracer-bug unit;
- every dev write off-peak (not 03:00–04:00 UTC) after the CI guard;
- the release in place in the worktree (`CC_WT` unset).

**Units**, in order: 20, plus Steps, the code review and its fixes, and 1–2 release sessions (≈ 25 sessions).

| Unit | What | Size |
|---|---|---|
| W0a | `git fetch origin --prune` first (if `main` has moved past `04284109`, re-read the findings its diff touches). AS1 assessments (hornbill, bustard, Green Peafowl): route 4, Crossref + DataCite, SA's full record (citation, category, year, trend, elevation, habitats, the full Country Occurrence table with subnational Indonesia rows and the anchor's row first, order and family), the BirdLife same-assessment result. Record `accessed` for the range citations (2026-12-07, the PNG download day, as SA S1) under Decisions. The Indian Peafowl's assessment isn't read: F1 decides it at T1. | 1 |
| W0b | AS2 the same (trogon, bee-eater, malkoha, woodpecker), plus the F12 routes' reachability (one probe each; results in `$A/w0-routes.md`). | 1 |
| W0c+E0 | Tools (F10); live read-only (92/14/92, or 108/30/108 if H41 ran). Then E0 (F9): the seed search, one Asia run on pre-birds dev (`report.json` + log), `$A/e0.md` (every Asia check with its detail; GSNM fits or not; headers; SW1 over 4 rounds), `SKIP`'s E0 part under Decisions, thresholds re-confirmed. | 1 |
| T1–T4 | Two maps per unit, in the brief's order: T1 Indian Peafowl (sidecar first, then `trace` under the guard; refusal recorded, F1) + Great Hornbill; T2 bustard + trogon; T3 bee-eater + malkoha; T4 Green Peafowl + woodpecker. Each as SA: sidecar, `trace`, overlay read (the trogon's non-breeding strip, the bustard's hatching and the woodpecker's Borneo holes, F5), load, `overlap.sql` + `overlap-game.sql`, country check, anchor, the preview codes into the bird's `.md` only (F2), PAK above or under the line (F4). | 4 |
| P1–P7 | Profiles, ids from 109 in the order finished. SA's profile unit, plus: F3's sourcing priority; F6's size rules; F7's signs, barred-sign holds and held lists; the bird's line appended to `$A/birds/anchors.args` (F2), then the preview `dealer-check asia 109 --universal $U --sim-range $(< $A/birds/anchors.args) --audit 79,…,108` (F2, F8), its FAILs and AUDIT pairs read now; the bee-eater's id into `SKIP` (F9). **A preview never leaves a bird out:** a FAIL is fixed with a sourced trait if one exists, else noted in the bird file and carried to W12. | 7 |
| W11 | `ranges` once, off-peak. Expected diff: the new profiles + 59 PAK (F4); anything else is read against its assessment. `notPresent` by the rule (59's Pakistan row included); anchors; `npm test` fully green; `preview` clean. | 1 |
| W12 | SA's W12 with Asia in its place: `dealer-check asia 109 --universal $U --audit 79,…,<108+n>` (no `--sim-range`, no `--anchor`: `n PASS`, gate `mystery id ≥ 109: 0`, entries and shares on Asia and Anywhere, AUDIT pairs); `globe-expect.txt` for every shipped bird; bot (5 places + world), deals, sets and both checks, the seed-7 replay and prediction, Asia tiers (`--skip-round1 $SKIP`, final ids), size bands. Must show: AF, NA, SA, OC rows = Baseline (a change is investigated, F5); Asia (18 + n) of (18 + n) seeds with a set, all 18 older animals in one; Asia's all-bird count, birds per set, classes shared; whether the hornbills (93, GH) and AS2's look-alikes are dealt together. **Dealing leave-outs are decided here only** (real ranges, every profile in): a FAIL (no set, no deck, a set that doesn't split) first gets a sourced trait if one exists; else the last finished of the new birds in the failing set or deck is left out (leave-out mechanics), and W12 re-runs. The same if an older Asia animal is left in no set: the last finished of the new birds now in the sets that held it at Baseline (seeds from `sets-before.txt`), or else of all new birds. One leave-out per session if it runs long. | 1+ |
| W13 | Content review (`architecture-reviewer`): ≥ 2 traits per bird against the extracts, ≥ 1 on its archive copy, every dealt note on the new birds, every AUDIT pair, every held entry, 59's PAK. A change re-runs W12. | 1 |
| W14 | Docs (below). | 1 |
| W15 | Release prep: `$A/h-draft.md` in H41's form (the generated file list, load lines for both H41 states, counts, H41's notes carried, placeholders), `$A/pr-body.md`, release tools read through, `test ! -e $A/snapshot`. | 1 |
| W16 | Pre-PR: the Final Verification block (repointed `final-verify.sh final`). Seed 7 on dev = Baseline (dev's content and views are still `main`'s). | 1 |

**Docs (W14):**
- `CONTENT_SOURCES.md` Birds:
  - Asia's route results (which open journals carried traits, BirdLife results);
  - newly checked reusable signs (`breast_band`, `casque` carried for the first time);
  - the sexed-mass `size` rule if F6 applied it;
  - Asia's gate counts in the false-no paragraph.
- `SHAPEFILE_BEST_PRACTICES.md` Bird-specific notes:
  - Asia's km/px outcomes;
  - **world-extent pages** (a bird with introduced populations far away gets a world map that the template refuses; not a bug, F1), with the peafowl's measurement (frame x 89–2116, ≈ 19.8 km/px) and that `trace` needs a well-formed sidecar to record the refusal;
  - the trogon's non-breeding strip outcome.
- `birds-candidates.md`:
  - Asia's Outcome in SA's form;
  - `## Next` rewritten as the whole list's end state: 37 of 40 expected in the game, with the Sage Grouse, the Kori Bustard and the Indian Peafowl left out, each with what would unblock it.
- `AGENTS.md` Birds line: "Asia (ids 109–<108+n>)". `CONTEXT.md` only for a new term.

**Release** (SA's procedure 0–4; `n` = shipped Asia birds, `S` = 108 + n). Changes:
- **0:** re-read the handoff file and live read-only, `L` = 92 or 108 (F11).
- **1:** smoke: live pool still `L`; the site says `<S>` real animals and `<30 + n>` birds.
- **2.2:** CI guard, then `snapshot.sh` (7 lines, `species 108`). No old-trace reload.
- **2.3:** `restore verified`.
- **2.4 (replaces SA's):** build in place if `git diff --quiet $D HEAD -- db src scripts` (as SA's release did). Otherwise `git worktree add --detach /tmp/ccbas-D $D` with `node_modules` symlinked and **no `.env.local`** (SA's copy would point any unwrapped command at live). Every DB command there already runs through `$A/dev.sh`, whose exported dev `DATABASE_URL` and keys are all the checkout needs (`dotenv` and `scripts/db` don't override a set `DATABASE_URL`); an unwrapped one fails fast (`connect.ts:9`, `scripts/db`: "DATABASE_URL is not set"). `export CC_WT=/tmp/ccbas-D` for 2.5–2.9; `cd` back before 3 or 4; removed after.
- **2.5:** the generated loop (`live-files.sh D`, 30 + n files, each `replaced 1` on dev), then build and refresh back to back.
- **2.6:** `Pool: <S> playable of <S> species, …`, 0 errors, 0 warnings.
- **2.7:** each shipped bird's `clue_match_places` keys = `globe-expect.txt`; game continents recorded beside them; a globe-vs-game difference is a note, never a failure.
- **2.8:** seed 7 strict; replay and prediction = W12's.
- **2.9, Asia round:** `seeds.ts asia 109 2000 --skip-round1 $SKIP`, tier b then tier a, with OC's counts, skips and budget.
  - Pre-existing = failing the same way in E0, or (for a check E0 never reached) failing on the pre-birds commit by OC's label-probe method.
  - A `flip.peeks` failure beside 47, or an initials failure on a `SKIP` name, is a test-script gap or a pre-existing fault: skip that seed (standing answer).
  - No seed counts → "not run", build kept (brief).
- **3:** a real failure: CI guard, `restore.sh` → `restore verified`, then an item that also pauses H41 or any earlier live-steps item, and `MISSION_BLOCKED`. The item says the restore keeps the n staged Asia `range_traced` rows (they were in the 2.2 snapshot): invisible to the views and CI, but listed by the leftover-range query (`SHAPEFILE_BEST_PRACTICES.md`, after step 8).
- **4:** the item from `h-draft.md`, containing:
  - the 30 + n files with their load lines for H41's state and km² for the new ones; build; both refreshes in one `-1` transaction; the exact check line;
  - the Asia seed and the birds it deals (or "not run");
  - gate counts and shares; display faults (BBBE, YGST, GSNM unless measured; GP twice); Globe vs game;
  - the Indian Peafowl left out;
  - H41's notes if superseded (F11's full list).

  H41 is superseded in the same edit. "After your reply": the inputs check over all 30 + n ids, then live `species` S, `clue_match_ranges` S, `range_traced` 30 + n.

**Artifacts** (`$A`), as SA:
- per bird: `birds/<sis>-<slug>.md` (sources, quotes, country table, held list, F2 codes), `-preview.txt`, `-dealer.txt`; `legend-`, `trace-`, `load-`, `overlap-`, `overlap-game-<sis>.txt`; the peafowl's refusal copied as `refused-22679435.txt`;
- `e0.md`, `e0-<s>-report.json`, `e0-e2e-<s>.txt`;
- `ranges-run.txt`, `ranges-diff.patch`, `globe-expect.txt`;
- `balance-`, `deals-`, `sets-`, `dealer-check-`, `seed7-`, `seeds-as-`, `sizeband-<P>.txt`;
- `e2e-final/` (the named artifact);
- release: `release-state.txt`, `postmerge-*`, `e2e-postmerge/`, `snapshot/`.

**Disk** (1.8 GB free, 97%):
- At most two E2E folders with screenshots in `$A` (`e2e-baseline/` until `e2e-final/` exists, then the latest intermediate run).
- E0, failed, diagnostic and `P=rel` runs keep `report.json` only; delete `e2e-artifacts/<run>/` after copying, `.next/` after each build, and raw page captures once extracted.
- `df -h /` ≥ 1 GB before each E2E and build; if lower, delete this mission's own older artifacts first.
- Never touch other missions' folders or worktrees.

**Decision rules, applied:**
- **Bird left out:** the Indian Peafowl (F1; refusal stands; no spare). Any other only for the brief's reasons, with every count dropping (S, 30 + n). A failed dealing check is judged only in W12, last finished first among the new birds it involves (W12 row); a P-unit preview never leaves a bird out.
- **Brief items the Steps must carry** (not otherwise in the units): the Summary's list of all 40 list birds across the five missions, in the game (id) or left out (why, what would unblock it), matching `birds-candidates.md` `## Next`; the ADW-average lifespans on profiles 6, 10 and 68 listed in the Summary if still there (Out of Scope to fix); and the unreadable-assessment rule in W0a/W0b (a non-blocking item asking Danby to save the `/pdf` into `iucn-maps/`; the bird left out if it isn't there when P7 ends).
- **Signs:** none added (F7).
- **Earlier Summaries' asks:**
  - SA's and OC's recommendation (treat birds as holding the class-wide signs in the witness check) is a game rule, Out of Scope: not adopted; universal entries ship under H34 = a (record under Decisions).
  - The dealer stays as is; Asia's all-bird count goes to Danby as evidence, with the five-continent table in the Summary.

### Open risks

1. AS2's look-alikes have thin records, so sets don't deal → sourced trait in the P unit; a leave-out only in W12 (F3). Mitigation: F2's trace-region previews from P1 on.
2. The trogon's or the woodpecker's map (≈ 2.5 km/px, between the crane's 2.35, placed, and the Kori's 2.75 and Tamandua's 2.8, refused) is refused by `georef` → the refusal stands; n drops to 6 or 5, and AS2's dealer record and Summary say which birds it deals.
3. The trogon's non-breeding strip is painted resident → visible on the overlay. A bug this map exposes may be fixed by the tracer-bug unit (tests first, every earlier map re-traced identically); otherwise the bird is left out.
4. The bustard's or GP's hatching drives the inlier fraction low → read on the overlay; a refusal stands, and AS1 drops to two.
5. GP's anchor THA fails the line → GP is left out (anchor rule; no substitute unattended).
6. Thin sources (six ADW stubs) → few traits; F12's journals; a bird too thin to deal is left out in W12.
7. An assessment is superseded → AF's rule and a non-blocking map item; no wait.
8. H41 answered mid-mission → picked up (F11); load lines follow its state.
9. No Asia seed counts within the budget → build kept, round "not run" (brief).
10. Disk pressure → retention above; heavy jobs one at a time.

### Rejected alternatives

- **Add a world-extent layout to trace the Indian Peafowl:** the map then fails georef's antimeridian and pole guards, and ~20 km/px is outside the frozen accuracy envelope.
- **Crop or mask the peafowl's PNG to India:** a hand edit (brief: never edited to pass).
- **Replace the peafowl with another bird:** no spares, no birds off the list (brief).
- **Anchor-only `--sim-range` as in SA:** wrong regions in Asia (F2); the trace's codes cost nothing.
- **Write every traced bird's `--anchor` in T1–T4 and pass them all:** `dealer-check.ts:151` stops on a sis with no profile yet, so P1–P6 would crash.
- **Relax `dealer-check.ts:151` under `--sim-range`:** a tool change (failure list first) that drops a typo guard, when appending per P unit needs none.
- **Leave a bird out on a P-unit preview FAIL:** the preview runs on simulated countries and without the later birds, so the set it judges isn't W12's (bird seeds take birds first); the brief's reason is a check its profile can't fix, which only W12 shows.
- **Copy `.env.local` into the release's `/tmp` worktree (SA 2.4):** `$A/dev.sh` already supplies the dev copy; the copy only lets an unwrapped command reach live.
- **A `train` or other new sign:** signs never split a set, the brief's only reason (F7).
- **Carry `casque` on 93, or fill 93's missing records:** older content, Out of Scope.
- **Audit only some older birds:** the audit is bounded by dealt notes anyway, and new carried signs (`breast_band`, `casque`) reach every older bird's set (F8).
- **A second E0 run to measure YGST:** extra disk and time for a display fault that answer c covers; 18 stays in `SKIP`, reported "not measured".
- **Skip E0:** Asia has never been played by a bird mission; meeting its pre-existing faults at release cost OC a probe and a session.
- **A pre-merge rehearsal build:** CI plays dev; `seeds.ts` predicts deals offline (as SA).
- **Free disk by deleting finished missions' worktrees:** not this mission's to touch.

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

Read on `07b6b98b`, 2026-12-08 (`origin/main` = `04284109`). F1–F12 are real, and F1's leave-out is right. Both fixes are to the P units' dealer preview (F2's fix, the P1–P7 row).

MUST-FIX:

1. **A preview FAIL must not leave a bird out (P1–P7 row: "else the bird is left out (the woodpecker, then GP, go first)").**
   - It contradicts F2 ("Still `PREVIEW`; W12's real-range run is the verdict") and drops SA's rule ("Fix a FAIL now with a sourced trait if one exists; otherwise S20 judges it").
   - Effect: a P-unit preview runs on simulated countries and before the later birds exist. Bird seeds take birds first (`animalBoard.ts:216-218`), so a bird's set at P2 isn't its set at W12, and a FAIL can vanish or appear in between. A bird dropped on it is left out for a reason the brief doesn't list (its reason is a failed check that its profile can't fix).
   - Fix: in P units, fix a preview FAIL with a sourced trait when one exists; otherwise note it in the bird file and go on. Leave-outs for dealing are decided only in W12 (real ranges, every profile in). There, "last finished first" orders the new birds in the failing set or deck, not "the woodpecker first" whatever failed. The same holds if an older Asia animal loses its only set.

2. **Every preview needs `--anchor` for every rangeless new bird, not only the one being written (P1–P7 row: `--anchor <sis>=<trace codes>`).**
   - `$A/tools/dealer-check.ts:153-161`: each Aves id ≥ 109 with no `range` is simulated from `anchorArgs.get(sis) ?? listed.get(sis)`. No new profile has `range` until W11. So in P3's preview the hornbill and the bustard fall back to their one listed anchor (MMR, IND): F2's wrong-region decks, for every bird finished earlier.
   - Fix: keep one cumulative file (`$A/birds/anchors.args`: one `--anchor <sis>=<codes>` per traced bird, written in T1–T4, less planned `notPresent` codes, updated when a `notPresent` is decided) and pass all of it in every preview. The flag repeats (`:57-60`). Never pass it in W12 or `final-verify.sh`: there it replaces the named anchor in the anchor check (`:204-207`).

MISSED:

- **T1 can't record the peafowl's refusal as F1 writes it.** `trace` reads the sidecar (`scripts/trace-range.ts:204`) before `checkTemplate` (`:208`). With no sidecar it stops on ENOENT, which isn't a `TraceRefusal` (`:233`), so no `.refused.txt` is written. `legend` refuses too, so it prints no swatches to copy. Fix: write a well-formed sidecar first (two rows read off a crop, `Extant (resident)` and `Extant & Introduced (resident)`; the citation line; `scaleBarKm` 2000), then run `trace` under the dev guard. `checkTemplate` refuses before any colour is compared, so this records the refusal and edits nothing to pass.
- Otherwise none.

SHOULD-CONSIDER:

1. F7's "none of the barred signs is held" is said before any source is read. Wallace's Flying Frog (5) carries `bright_green` and the Sumatran Orangutan (40) `red_orange`, both in Asia. Decide in the Green Peafowl's and the trogon's P units from their plumage quotes; a held one joins `held-not-carried.json`. Exposure is small: each sign has one Asia carrier, so its note (2+ fits) is dealt on Anywhere only.
2. Open risks name the hatching (bustard, GP) and the trogon's strip, but not a plain `georef` refusal for the trogon and the woodpecker at ≈ 2.5 km/px, between the coarsest placed map (crane, 2.35) and the two refused (Kori 2.75, Tamandua 2.8). Add it: a refusal stands, n drops to 6 or 5, and AS2 says which three or two it deals.
3. Steps should carry three brief items the design doesn't name: the Summary's list of all 40 list birds (Notes, "The whole list"); the ADW-average lifespans on 6, 10 and 68 if still there (Scope, Out); and the unreadable-assessment rule (a non-blocking item asking Danby for the `/pdf`, the bird left out if it isn't there when the profiles are finished).
4. W14's world-page note can give the measurement: the peafowl's page is 2208 × 3360, but its frame is x 89–2116 (2,028 px; columns 80–88 and 2117–2127 are pure white), the whole world at about 19.8 km/px.
5. Two stale comments in the copied tools, to fix with F10's repoints: `dev-snapshot.sql:2` (the woodpecker's 2017 rows, "reloaded in Release 2.2") and `final-verify.sh:10` (SA's `SKIP=102,103`).

Verified:
- F1: `legend` re-run (same refusal); `template.ts:62-73`, `legend.ts:40,45-47`, `georef.ts:659-661`; the PNG viewed.
- F5: `legend` on the other seven (heights and swatches as the table says; the trogon's second row `#E8BD61`); the bustard's, Green Peafowl's and trogon's pages viewed.
- F2, F3, F8, F10: `regions.ts:20-24`, `animalBoard.ts:99,103-104,214-226`, `dealer-check.ts`, `seeds.ts`, every `final-verify.sh` line F10 names, `snapshot.sh`, `restore.sh`, `dev-snapshot.sql`, `dev-restore.sql`, `live-files.sh`, `profiles.ts:436-455` (a traced id with no profile is staged, not a problem).
- F4: one read-only dev query over all 108 ranges and every Asian country. Exactly one older holder over its line: PAK (59, 148,016 km²), IRN (58), SAU and YEM (20). Under the line: PHL (12, 762 km²), SGP (12, 24), HKG (4). So 59's PAK is the only expected change.
- F7, F9: the name probe re-run (203 signs; Green Peafowl `algae_fur`, `bright_green`; trogon `red_orange`; the rest none); every listed sign is in `signs.ts`, and `casque` and `breast_band` have no carrier; anchors' holder counts (MMR 6, IND 5, THA 6, VNM 4, KHM 2); `photo: null` on 19 and 47 only; initials by `EvidenceGrid.tsx:60` (BBBE, YGST, GSNM; GP and IP twice); `e2e.mjs:466-469,839,1121,1146`.
- F11: H41 is `waiting on you` with no reply; its 30 files and load lines match.
- Not checked: the F12 routes (W0b probes them), the 320 px measurements in other missions' kept reports, and the bot, deals and sets numbers in the Baseline (taken from its files).

## Architecture review (Astra)

Skipped: usage limit reached; next retry after 2026-12-08 23:42 UTC (exit 3).

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Populating `anchors.args` in T1–T4 crashes P1–P6 previews** ([2026-12-08-cc-birds-asia.md](file:///srv/critter-ai/worktrees/cc-birds-asia/plans/2026-12-08-cc-birds-asia.md#L168), [:302](file:///srv/critter-ai/worktrees/cc-birds-asia/plans/2026-12-08-cc-birds-asia.md#L302), [:408-410](file:///srv/critter-ai/worktrees/cc-birds-asia/plans/2026-12-08-cc-birds-asia.md#L408-L410); [dealer-check.ts:148-151](file:///srv/critter-ai/agent-state/missions/cc-birds-asia/tools/dealer-check.ts#L148-L151)). `dealer-check.ts:151` throws `--anchor: unknown sis` for any SIS id not yet present as an `id >= 109` profile in `db/content/animals/`. Passing all 7 traced birds from T1–T4 on every P1–P6 run fails immediately. Fix: keep trace codes in each bird's `.md` during T1–T4 and append each bird's `--anchor <sis>=<codes>` to `$A/birds/anchors.args` only in its own P unit (no tool change, keeps typo guard), or relax `dealer-check.ts:151` under `--sim-range` (tests first).
2. **Inherited Release 2.4 copies live `.env.local` into a `/tmp` detached worktree** ([2026-12-08-cc-birds-asia.md:53,67,147,325](file:///srv/critter-ai/worktrees/cc-birds-asia/plans/2026-12-08-cc-birds-asia.md#L53-L67); [2026-12-08-cc-birds-south-america.md:956](file:///srv/critter-ai/worktrees/cc-birds-asia/plans/2026-12-08-cc-birds-south-america.md#L956); [connect.ts:8](file:///srv/critter-ai/worktrees/cc-birds-asia/scripts/connect.ts#L8); [scripts/db:15-27](file:///srv/critter-ai/worktrees/cc-birds-asia/scripts/db#L15-L27); [dev.sh:5-10](file:///srv/critter-ai/agent-state/missions/cc-birds-asia/dev.sh#L5-L10)). On this VPS `.env.local` targets live `phaser_june` as `postgres`, violating Brief ("Never `.env.local`", Out: any write to live). `$A/dev.sh` injects `critter_dev/phaser_june_dev` via `DATABASE_URL` and never needs `.env.local`; copying `.env.local` into `/tmp` means any unguarded command in 2.5–2.9 silently writes to live instead of failing fast. Fix: override SA's 2.4 in Asia's Release—if `/tmp/ccbas-D` is needed, symlink `node_modules` only and never copy `.env.local` (also rename `/tmp/ccbsa-D` → `/tmp/ccbas-D`).

SHOULD-CONSIDER:
1. **E0 header coverage** ([2026-12-08-cc-birds-asia.md:230-231](file:///srv/critter-ai/worktrees/cc-birds-asia/plans/2026-12-08-cc-birds-asia.md#L230-L231); [sets-before.txt:100-165](file:///srv/critter-ai/agent-state/missions/cc-birds-asia/sets-before.txt#L100-L165)): 0/16 pre-birds Asia sets deal `region:south-asia` (`South Asia`) and only 3/16 deal `region:southeast-asia`. Pick an E0 seed whose 4 rounds deal both `east-asia` and `southeast-asia`, and note `South Asia` cannot be measured pre-birds (falls back to Release 2.9's label-probe rule).
2. **Audit new Asia birds against each other in W12** ([2026-12-08-cc-birds-asia.md:220,304-305](file:///srv/critter-ai/worktrees/cc-birds-asia/plans/2026-12-08-cc-birds-asia.md#L220); [dealer-check.ts:170-175,297](file:///srv/critter-ai/agent-state/missions/cc-birds-asia/tools/dealer-check.ts#L170-L175)): pass `79,…,108+n` (not only `79,…,108`) in W12's `--audit` so early P-unit birds are mechanically checked against signs (`breast_band`, `feather_crest`, etc.) introduced by later P units.
3. **Exclude single-holder codes from simulated `--anchor` lists** ([2026-12-08-cc-birds-asia.md:168](file:///srv/critter-ai/worktrees/cc-birds-asia/plans/2026-12-08-cc-birds-asia.md#L168); [content.ts:71-73](file:///srv/critter-ai/worktrees/cc-birds-asia/scripts/content.ts#L71-L73)): `overlap-game.sql` omits `HAVING count(*) >= 2`; stripping known single-holder codes (e.g., `PHL`) keeps P-unit previews aligned with `ranges`.
4. **Carry all un-run H41 live notes if superseded** ([2026-12-08-cc-birds-asia.md:254,344](file:///srv/critter-ai/worktrees/cc-birds-asia/plans/2026-12-08-cc-birds-asia.md#L254); [critter-connect.md:18,78,84,89](file:///srv/critter-ai/handoff/critter-connect.md#L18)): also carry OC+SA's 16 km² figures, Darwin's Frog gaining Chile, and Oceania opening on the globe so the cumulative item stays self-contained.
5. **Document staged `range_traced` rows on Release 3 rollback** ([2026-12-08-cc-birds-asia.md:246,328,338](file:///srv/critter-ai/worktrees/cc-birds-asia/plans/2026-12-08-cc-birds-asia.md#L246); [SHAPEFILE_BEST_PRACTICES.md:195](file:///srv/critter-ai/worktrees/cc-birds-asia/docs/SHAPEFILE_BEST_PRACTICES.md#L195)): restoring the 2.2 snapshot leaves the `n` staged Asia rows in dev's `range_traced` (invisible to views/CI, but shown by the leftover-range audit query); state this in any blocked-release handoff item.

## Revision notes

Revised on `4b6a3eec` (2026-12-08), plan only. Checked: `$A/tools/dealer-check.ts:57-60,146-162,204-207`, `profiles.ts:234-237` (`presentCountries` drops `notPresent`), `trace-range.ts:196-240`, `trace/legend.ts:58-79` (sidecar shape), `$A/dev.sh`, `connect.ts:7-9`, `scripts/db:13-27`, SA Release 2.4 (`plans/…-south-america.md:953-957`), OC S25, `restore.sh` + `dev-snapshot.sql`/`dev-restore.sql` (range_traced in the snapshot), H41's text, `sets-before.txt` regions, holders per Asian code in the 108 profiles, the peafowl's frame columns (re-measured).

MUST-FIX and MISSED:
- **Fable MF1 (preview leave-outs):** accepted. P1–P7 row: a preview FAIL gets a sourced trait if one exists, else a note in the bird file; never a leave-out. W12 row: dealing leave-outs decided there only, last finished first among the new birds in the failing set or deck (or, for an older Asia animal left in no set, in the sets that held it at Baseline, else all new birds). F3, Decision rules applied, Open risks 1 and 6 match.
- **Fable MF2 + Gemini MF1 (anchors):** both verified (`:153,158` fallback to the listed anchor; `:151` throws on a sis with no id ≥ 109 profile). Resolved together, no tool change (F2): T units keep each bird's codes in its `.md`; each P unit appends its own line to `$A/birds/anchors.args` when its profile lands, and every preview passes the whole file. Codes: above-line, less planned `notPresent`, less would-be single holders (Gemini SC3). Never passed in W12, `final-verify.sh` or Release 2.7. Rejected alternatives record the two other options.
- **Fable MISSED (peafowl refusal):** verified (`readSidecar` at `:204` before `checkTemplate` at `:208`; ENOENT isn't a `TraceRefusal`, `:233`). F1 and T1: a well-formed sidecar first (two rows read off a crop, citation, `scaleBarKm` 2000), then `trace` under `$A/dev.sh` (it connects at `:201`); `checkTemplate` refuses before any colour is compared.
- **Gemini MF2 (`.env.local` in `/tmp`):** verified (SA 2.4 copies it; `dev.sh` exports `DATABASE_URL`, which `dotenv` and `scripts/db` don't override). Release 2.4 replaced: in place if `db src scripts` are unchanged; else `/tmp/ccbas-D` with `node_modules` symlinked, no `.env.local`, everything through `dev.sh`, unwrapped commands fail fast.

SHOULD-CONSIDER:
- Fable 1 (barred signs held): taken, F7; read in GP's and the trogon's P units, a held one to `held-not-carried.json`.
- Fable 2 (georef refusal at ≈ 2.5 km/px): taken, Open risk 2.
- Fable 3 (three brief items for Steps): taken, "Brief items the Steps must carry" under Decision rules applied.
- Fable 4 (world-page measurement): taken, F1 and W14; frame x 89–2116 re-measured.
- Fable 5 (stale tool comments): taken, F10.
- Gemini 1 (E0 header coverage): taken, F9; E0 prefers a seed whose rounds deal `southeast-asia`; `South Asia` noted unmeasurable before birds (0/16 decks, verified), left to 2.9's label probe.
- Gemini 2 (audit new birds against each other): taken, W12 and `final-verify.sh:48` audit `79,…,<108+n>`; P previews keep `79,…,108` (W12 is the verdict).
- Gemini 3 (no single-holder codes in previews): taken, part of the F2 fix (today PHL, SGP, HKG, TWN have no holder in any profile; PAK keeps 59).
- Gemini 4 (carry all of H41's notes): taken, F11 lists them (km², Darwin's Frog's CHL, Oceania opening, 93 in Asia).
- Gemini 5 (staged rows after a Release 3 restore): taken, one sentence in Release 3's item.

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-12-08 21:20 UTC · Baseline: SA tools copied/repointed to `$A`; typecheck, lint, unit (339+1 todo), bot (5 places + world), deals, sets, bands, E2E seed 7 (1358/1358) all exit 0 and = SA final; dev = main (108), live 92 (H41 waiting).
- 2026-12-08 22:35 UTC · Architecture: `architect` wrote 12 findings + 20 work units (SA design reused; Asia deltas). Indian Peafowl map is a world map, `trace legend` refuses it (`unknown layout: frame left edge`, re-run by lead, PNG looked at): planned 7 birds, ids 109–115. Plan-only change, no checks needed.

- 2026-12-08 22:55 UTC · Fable review: APPROVE_WITH_CHANGES, 2 MUST-FIX (no preview leave-outs, W12 decides; cumulative `--anchor` file in every preview) + 1 missed (peafowl sidecar before `trace` refusal); go to Revision. Plan-only, no checks needed.
- 2026-12-08 23:05 UTC · Astra review: Skipped (exit 3, usage limit; brief doesn't ask to wait). Plan-only, no checks needed.
- 2026-12-08 23:00 UTC · Gemini review: APPROVE_WITH_CHANGES, 2 MUST-FIX (`--anchor` on unknown sis throws in P previews: append per P unit; Release 2.4 must not copy live `.env.local` to /tmp) + 5 SHOULD-CONSIDER; go to Revision. Plan-only, no checks needed.
- 2026-12-09 00:00 UTC · Revision: `architect` resolved all 4 MUST-FIX/MISSED (preview FAIL never a leave-out, W12 decides; cumulative `anchors.args` appended per P unit, no tool change; peafowl sidecar before `trace`; Release 2.4 never copies `.env.local`) + all 10 SHOULD-CONSIDER folded in; claims re-checked in `dealer-check.ts:151-158`, `connect.ts:8`. Plan-only, no checks needed.

## Summary
