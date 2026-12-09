---
mission: cc-birds-asia
project: critter-connect
branch: agent/cc-birds-asia
status: done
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
- [x] Steps: `planner` writes Steps and Verification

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

**Order:** the Architecture's 20 units, one step each, in its order (S1–S20; W0c and E0 share S3, since the repoints are small). The brief's Order rule holds: traces and profiles take the six picks first, then the Green Peafowl and the Great Slaty Woodpecker. Ids follow the order profiles finish. The Indian Peafowl is refused in S4 (F1), so 7 birds are expected, ids 109–115.

**Conventions (every step)**
- **Start** (`~/.claude/CLAUDE.md`, "In a mission session"): `git fetch origin --prune`, `git status` (finish or revert an interrupted step), the handoff file.
  - **H41 `done`** (Danby ran SA's live steps): pick it up first (F11). Run `traced-lines.sql` under both guards, `$A/live-ro.sh ./scripts/db -tA -f $A/tools/traced-lines.sql > $A/h41-live-traced.txt` and the same with `$A/dev.sh` into `$A/h41-dev-traced.txt`. Its 30 ids must be equal (this mission retraces nothing); staged Asia ids are dev-only by design. **Never load anything on dev to match.** Live then reads `species` 108, `clue_match_ranges` 108, `range_traced` 30. Write the **Picked up** line, close it, record it under Decisions. `L` becomes 108, and the new item's load lines are the "picked up" set (S19).
  - **H41 with a reply but not `done`:** never supersede it (Decision rules). Act on what Danby wrote (`~/AGENTS.md`), and record it under Decisions.
  - A PDF Danby saved for an unread assessment (S1, S2): use it.
  - S-numbers are names. An inserted step takes a letter (S12b).
- **Paths and names:**
  - `A=/srv/critter-ai/agent-state/missions/cc-birds-asia` and `M=/srv/critter-ai/agent-state/missions`. Earlier birds' files: `$M/cc-birds-{north-america,africa,oceania,south-america}/birds/`. `SAM=$M/cc-birds-south-america` holds the forms (`$SAM/birds/*.md`, `$SAM/e0.md`, `$SAM/h-draft.md`, `$SAM/pr-body.md`). `LIST=$M/cc-birds-list` holds drafts, which are leads only.
  - `MAPS=/srv/critter-ai/agent-state/data/birds/iucn-maps`, `TR=/srv/critter-ai/agent-state/data/birds/traces`; `<base>` = `distribution-map-T<sis>A<assessment>`.
  - `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox`.
  - `U=toothless,eggs_on_land,stands_on_hind_legs,walks_upright,wings` (unchanged, F10; S3 confirms it).
  - `AUD=$(seq -s, 79 108)` for P-unit previews. `AUDN=$(seq -s, 79 <highest profile id>)`, the older and the new birds (F8), for S16, `final-verify.sh` and Release 2.7.
  - `SKIP` = 18 (YGST) and 47 (`photo: null`), plus 34 if E0 fails GSNM (S3), plus the bee-eater's id (S11). It is re-checked against the final ids in S16, and kept in `final-verify.sh:10` and under Decisions.
  - `$A/birds/anchors.args` holds one `--anchor <sis>=<codes>` line per **profiled** new bird (F2). Each P unit appends its bird's line, and only P-unit previews pass the file.
  - `n` = shipped Asia birds (7 expected), `S` = 108 + n species, 30 + n traced ids.
  - Run everything from the worktree root.
- **Birds** (anchors from `birds-candidates.md`; the ids shown are expected, and the real ones follow the finishing order):

  | Bird | slug | sis | assessment | anchor | trace | profile |
  |---|---|---|---|---|---|---|
  | Indian Peafowl | indian-peafowl | 22679435 | 154429562 | IND | S4 (refuses, F1) | left out |
  | Great Hornbill | great-hornbill | 22682453 | 184603863 | MMR | S4 | S8 (109) |
  | Great Indian Bustard | great-indian-bustard | 22691932 | 134188105 | IND | S5 | S9 (110) |
  | Red-headed Trogon | red-headed-trogon | 22682854 | 263971309 | VNM | S5 | S10 (111) |
  | Blue-bearded Bee-eater | blue-bearded-bee-eater | 22683664 | 264032074 | MMR | S6 | S11 (112) |
  | Sirkeer Malkoha | sirkeer-malkoha | 22684104 | 282308914 | IND | S6 | S12 (113) |
  | Green Peafowl | green-peafowl | 22679440 | 131749282 | THA | S7 | S13 (114) |
  | Great Slaty Woodpecker | great-slaty-woodpecker | 22681585 | 241500854 | KHM | S7 | S14 (115) |

- **Dev guard:**
  - Every DB command runs as `$A/dev.sh <cmd>`. Never `.env.local`. Never `cat` an env file, run `env` or `set -x`, or print a URL.
  - `critter_dev` stops statements at 60 s. Run long ones with `./scripts/db -1` and `SET LOCAL statement_timeout = 0`.
  - Live is read only, through `$A/live-ro.sh`. **No step writes live.**
- **Dev writes** (S4–S7's loads, S15's `ranges`, a leave-out's delete):
  - Not between 03:00 and 04:00 UTC.
  - CI guard first: `gh run list -R kc0588615/phaser-june --json databaseId,status --jq '.[] | select(.status != "completed")'` prints nothing (otherwise `gh run watch <id>`, then check again).
  - **No refresh and no `content -- build` on dev before Release 2.5:** CI plays dev, E1 and E2 must equal the Baseline, and the 2.2 snapshot needs dev's pre-build state (species 108). Staged `range_traced` rows have no species rows, so neither the game nor CI sees them.
- **Base checks:**
  - Every step: `npm run typecheck > $A/sN-typecheck.txt 2>&1` and `npm run lint > $A/sN-lint.txt 2>&1` exit 0.
  - Wherever repo code or content changes: `npm test > $A/sN-test.txt 2>&1`.
  - Heavy jobs run one at a time.
  - `df -h /` ≥ 1 GB before every E2E and build. If it's lower, delete this mission's own older artifacts first, never another mission's.
- **Expected red, from S8 until S15.** `npm test` may fail in two places only. Anything else is real, and the Log names the failures.
  - `tests/clueGame/content.test.ts`, "every profile is complete…": per new bird, `no tagged Range clue` and `no Range clue or fact` (the second is absent for a bird with a hand-written `geography` clue).
  - `tests/clueGame/animalBoard.test.ts`'s every-set check, for a set holding a new bird.
- **Tests first** (for any repo code change; none is planned): append its failure modes under `## Failure modes`, write them as tests, and see them fail (`$A/sN-tests-red.txt`). Then write the code. A `src/` change also runs E2E seed 7.
- **Found mid-step:**
  - **A new legend label:** add its `VOCABULARY` row and its L9 row in `tests/trace/tracer.test.ts` first, in the same step, then run `npm test`.
  - **A tracer or pipeline bug** (not a threshold):
    - Commit what's done and insert a fix step next (tests first).
    - After the fix, re-trace into `/tmp/sNb-retrace/` the 6 test maps and every map with a `.report.txt` or `.refused.txt` in `$TR`: every earlier bird map, refusals and both woodpecker maps included, and every Asia map so far.
    - Each must give the same report (except `elapsedS` and `maxRssMb`) and the same GeoJSON (except `traced_on`). Otherwise revert the fix and leave the bird out.
  - **A missing order or family:** none is expected (all 7 are in `speciesInfo.ts` and `glossary.ts`). If one turns up, insert a names step before that profile.
  - **A sign:** none is planned (F7). One may be added only under the brief's sign rule, as an inserted step before S17, tests first.
- **Leave-out** (the brief's reasons only):
  - Write why, and what would unblock it, in the bird file and under Decisions. Check off the bird's remaining steps as `left out: <why>`.
  - **If its profile is committed:**
    - Delete it, its `anchors.args` line, and the citations only it cites.
    - Renumber later birds down from 109: file name, `id`, and clue and fact ids (`id × 100 + position`).
    - Fix `SKIP` if the bee-eater's id moved.
    - If `ranges` already ran, re-run S15.
  - **Dev rows** (dev-write rules): `$A/dev.sh ./scripts/db -1 -c "DELETE FROM range_traced WHERE id_no = <sis>" > $A/leftout-<sis>.txt 2>&1`. Its files stay in `$TR`.
  - Every count drops (`n`, `S`, 30 + n). Asia stays a pool at any n (18 ≥ 12).
- **Failed check** (Unattended rule):
  - **P-unit preview** (S8–S14): a FAIL gets a sourced trait if one exists. Otherwise it is noted in the bird file and carried to S16. **A preview FAIL never leaves a bird out.**
  - **S16 only:** first a sourced profile fix (drop the sign or trait; for a set or deck FAIL, add a sourced trait that splits it). Otherwise S16's leave-out order applies.
  - A gate entry on a new bird's own mystery drops that sign (H34 = a). Listed entries on older mysteries, and universal entries, ship under H34 = a with their shares. No handoff item blocks.
- **E2E** (only where a step says): `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox [E2E_PLACE=… E2E_SEED=…] $A/dev.sh npm run e2e:fresh > $A/sN-e2e.txt 2>&1`. Copy what Disk keeps from `e2e-artifacts/<run>/`, then delete the folder.
- **Handoff:**
  - Use the next free `H<n>` (H42 at planning), in `~/AGENTS.md`'s format.
  - Never put a value in a title, and never write `Blocks: the release`.
  - Three kinds: a PDF item or a newer-map item (S1, S2), and the live-steps item (Release 4).
- **Abandon:** if the mission stops before the merge, dev keeps the staged Asia `range_traced` rows. They are invisible to the views and CI, but the leftover-range query lists them (`SHAPEFILE_BEST_PRACTICES.md`, after step 8). Say so in the Summary; there is nothing to undo.
- **Close:** check the step off, add one Log line (UTC, what, checks), commit code and plan together, and push. Never commit PNGs, sidecars, GeoJSON, overlays, page extracts, or BirdLife or AVONET rows.

**Assessments** (W0a, W0b; research only)

- [x] S1 · **W0a · AS1 assessments: Great Hornbill, Great Indian Bustard, Green Peafowl** (F12).
  - `git fetch origin --prune`. If `origin/main` ≠ `04284109`, re-read the findings its diff touches, and record it under Decisions.
  - **Save the architecture's probes** before `/tmp` is cleaned: `/tmp/as-arch-probe/` → `$A/tools/probe-as/`, and `/tmp/as-arch-view/` → `$A/arch-view/` (the crops for the sidecars). Record the result either way.
  - **Per bird, as SA S1**, into `$A/birds/<sis>-<slug>.md`:
    - Route 4: Save Page Now on `https://www.iucnredlist.org/species/<sis>/<assessment>/pdf`, then the raw `id_` capture, then `python3 -I $A/tools/w0-extract.py <extract>`.
    - Latest-assessment check: Crossref (`$LIST/source-trials/crossref/<sis>.txt`), DataCite (`curl -g 'https://api.datacite.org/dois?prefix=10.83278&query=id:*t<sis>a*'`), and the page's "not the latest" warning.
    - SA's full record: citation, category, criteria, year, trend, elevation, habitats, order and family, publication date, and the full Country Occurrence table with the anchor's row first and any subnational Indonesia rows (F5).
    - The BirdLife capture (`$LIST/source-trials/birdlife-wayback/<sis>.txt`), with its same-assessment result.
  - The Indian Peafowl's assessment isn't read: S4 records its refusal (F1).
  - **An assessment no route reads:** file one PDF item now, asking Danby to save its `/pdf` into `iucn-maps/`, with `Blocks: nothing yet (the bird is left out if its PDF isn't there when the profiles are done)`.
  - **A newer assessment:** AF's rule (AF Decisions, S2). File a non-blocking newer-map item, and move the bird's trace to just before its profile. If the new PNG is there by then, the trace and the profile use the new assessment. Otherwise both use the PNG's assessment, flagged superseded. It is never a leave-out.
  - `accessed` for every Asia `iucn_range_traced` citation is 2026-12-07, the PNG download day (as SA S1). Record it under Decisions.
  - Delete raw pages once extracted.
  - **Verify:** 3 bird files, each with its record and both check results; any item filed; `git status` shows only the plan; base checks.
- [x] S2 · **W0b · AS2 assessments (trogon, bee-eater, malkoha, woodpecker) and the route probes** (F12).
  - The four birds as in S1.
  - **Routes:** one reachability probe each, results in `$A/w0-routes.md`:
    - *Forktail* (Oriental Bird Club PDFs), *Indian BIRDS*, *JBNHS* (BHL scans), *Raffles Bulletin of Zoology*;
    - Baker's *Fauna of British India: Birds* (BHL or archive.org);
    - the Hornbill Specialist Group page (`ngo`);
    - the MoEFCC and WII bustard documents (`government`);
    - ADW per bird (full account or stub).

    Never Birds of the World or eBird.
  - If Danby saved a PDF since S1, read it and complete that record.
  - **Verify:** 4 records and `w0-routes.md`; base checks.

**Mission tools and E0**

- [x] S3 · **W0c + E0 · Repoints, live read, Asia rehearsal on pre-birds dev** (F9, F10).
  - **Repoint**, by F10's list; nothing else in the tools changes:
    - `final-verify.sh`:
      - `:10` becomes `SKIP=__E0__` until E0 below;
      - `:34` `/tmp/ccbsa-` → `/tmp/ccbas-`;
      - `:48` → `dealer-check.ts asia 109 --universal $U --audit $AUDN`. The script computes `AUDN` from the highest profile id in `db/content/animals/`: 79..108 today, and it follows every P unit and leave-out;
      - `:50` `africa 101` → `africa 109`;
      - `:51` → `seeds-as`, `seeds.ts asia 109 2000 --skip-round1 $SKIP`;
      - `:52` → `bands asia 109`;
      - the header comment's `s23` → `s20`;
      - keep `:11 OC=oceania` and `:49 replay africa 7`.
    - `ts.sh:9`: `/tmp/ccbsa-` → `/tmp/ccbas-`.
    - `dev-snapshot.sql:2`'s stale comment now says `range_traced` holds dev's rows, staged Asia rows included, and nothing is reloaded this mission.
    - `U`: `git diff d8d13f82 HEAD -- src/clueGame/signs.ts` is empty, so `U` is unchanged (Decisions).
    - Checks FV1, FV2 and TS1 → `$A/s3-tools-checks.txt`.
  - **Live, read only:** `$A/live-ro.sh ./scripts/db -tA -c "select (select count(*) from species), (select count(distinct id_no) from range_traced), (select count(*) from clue_match_ranges)" > $A/s3-live.txt`. Expect 92/14/92 (108/30/108 if H41 ran).
  - **E0 seed:**
    1. `$A/tools/ts.sh $A/tools/seeds.ts asia 109 2000 --want-round1 34 > $A/e0-seeds-34.txt`.
    2. Pass candidates back positionally (`… seeds.ts asia 109 2000 <s> …`) → `$A/e0-candidates.txt`.
    3. Keep the seeds whose round 1 holds neither 18 nor 47 and meets C144.
    4. Of those, take the first whose four rounds' sets deal `region:southeast-asia`, reading each set's deck in `sets-before.txt`. Prefer one that also deals `region:east-asia`. If none deals `southeast-asia`, take the first, noted.
    5. Save its 4 rounds to `$A/e0-seed.txt`.
  - **E0 run** (`df -h /` first): `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox E2E_PLACE=continent:asia E2E_SEED=<s> $A/dev.sh npm run e2e:fresh > $A/e0-e2e-<s>.txt 2>&1`.
    - A non-zero exit is data, not a stop.
    - Keep `report.json` only, as `$A/e0-<s>-report.json`, and delete the run folder.
  - **`$A/e0.md`**, in `$SAM/e0.md`'s form:
    - GSNM (34) at 320 px, from `e2e.mjs:839`'s detail: `fits`, rows within 1 px, board ≥ 280 px.
    - The Range headers it deals (`Southeast Asia`, `East Asia`) at every viewport. A clipped header is measured with `$A/tools/region-cols.ts` and recorded. `South Asia` is in no pre-birds deck, so it can't be measured now; Release 2.9's label probe covers it.
    - Every failing check with its detail, including any `flip.peeks` failure beside 47: Asia's "before", for Release 2.9.
    - SW1.
    - Thresholds re-confirmed: `python3 -I $A/tools/paging-thresholds.py <the reports $A/paging-thresholds.txt lists> $A/e2e-baseline/report.json $A/e0-<s>-report.json > $A/e0-thresholds.txt`. Expect C144 5, C320 7, C390 10; a changed value is taken and recorded.
  - **`SKIP`** = `18,47`, plus 34 if GSNM doesn't fit. Write it into `final-verify.sh:10`, with a comment giving each id's reason, and under Decisions.
  - **Verify:** FV1, FV2 and TS1 pass; SW1 holds (if not, fix `seeds.ts`, re-check and record); the report and `e0.md` exist; `git status` shows only the plan; base checks.

**Traces** (T1–T4; dev data only). For each map, record in the bird file:
- **Legend:** `npm run trace -- legend $MAPS/<base>.png > $A/legend-<sis>.txt`.
- **Sidecar:** `$MAPS/<base>.json` in SA's form (`legend` labels, colours and `hatched`; `citation` joined with one space; `scaleBarKm`), read from crops (`$A/arch-view/`, `$A/tools/crop.cjs`).
- **Trace:** `$A/dev.sh npm run trace -- trace $MAPS/<base>.png --out $TR > $A/trace-<sis>.txt 2>&1`. Look at the overlay `$TR/<base>.overlay.jpg` (Read tool), with F5's point for that map in mind. The report stays.
- **Load** (dev-write rules): `$A/dev.sh npm run trace -- load $TR/<base>.geojson --target phaser_june_dev > $A/load-T<sis>A<assessment>.txt 2>&1`. No refresh.
- **Overlaps**, read only:
  - `$A/dev.sh ./scripts/db -v iucn=<sis> -f $A/tools/overlap-game.sql > $A/overlap-game-<sis>.txt`: codes, continents and expected globe keys;
  - `$A/dev.sh ./scripts/db -v iucn=<sis> -f $A/tools/overlap.sql > $A/overlap-<sis>.txt`.
- **Country check** (H29: any overlap counts). Per code: its km², the line, its Country Occurrence row, and the action.
  - Actions: keep; `notPresent` `uncertain`; its own status (a `possibly extinct` row keeps its own); "listed, not traced"; "traced, single holder".
  - Only extant, native, resident rows count. The 2018–2024 `Native, Extant (breeding)` row format counts as resident when the legend's kept class is resident and the bird is Not a Migrant (AF/OC precedent; the trogon and bee-eater, Decisions S2). So the trogon's BGD **is listed**: kept if the resident trace reaches it, else "listed, not traced".
  - Indonesian fill is `IDN` (F5).
  - Record the bird's game continents. Only Asia is expected; flag any other for S16.
- **PAK** (F4): over or under the line, recorded.
- **Anchor:** it must pass the line on an extant, native, resident row. Otherwise leave the bird out (no substitute).
- **Preview codes** (F2), in the bird file only:
  - start from the codes over the line;
  - drop planned `notPresent` codes;
  - drop codes that would have a single holder. Keep a code that an older profile lists (`jq -r '.range.countries[]?.code' db/content/animals/*.json | sort -u`), PAK, or a code another traced Asia bird also passes. Today PHL, SGP, HKG and TWN drop.

  The codes stay provisional until S7.
- **Refused:**
  - Keep `<base>.refused.txt`.
  - Use `--center` only on `georef: no inset box`.
  - On a low inlier fraction, check `isBorder` on a crop first.
  - Never tune thresholds or hand-edit.
  - A refusal, a visibly wrong overlay, or a `notPresent` that would remove every country leaves the bird out.
- **Verify:** the legend, report, overlay, load and both overlap paths are in the bird file; base checks; `npm test` if `VOCABULARY` changed.

- [x] S4 · **T1 · Indian Peafowl (its refusal recorded), Great Hornbill** (F1, F5).
  - **Indian Peafowl:**
    - `legend` refuses (`unknown layout: frame left edge`), so read the sidecar off a crop: two rows, `Extant (resident)` and `Extant & Introduced (resident)`, each with its swatch colour; the page's citation line; `scaleBarKm` 2000.
    - Then run `trace` under the guard (PR1). Expect it to refuse in `checkTemplate`, before any colour is compared, and write `<base>.refused.txt` (`reason=unknown layout: frame left edge`). Copy that file to `$A/refused-22679435.txt`. No load.
    - `$A/birds/22679435-indian-peafowl.md` records the refusal, the frame (x 89–2116, ≈ 19.8 km/px), and what would unblock it: BirdLife's spatial data on request (Danby's call), or a world-page tracer mode with its own accuracy run.
    - Left out, under Decisions; no handoff item.
    - **If `trace` places it anyway** (not expected): don't load. Record it and insert S4b before S8: read its assessment by S1's recipe, then judge the overlay.
  - **Great Hornbill** (≈ 2.2 km/px, low risk): the Western Ghats strip, the Himalayan foothills, mainland SE Asia, and Sumatra (`IDN`). Anchor MMR.
- [x] S5 · **T2 · Great Indian Bustard, Red-headed Trogon** (F5; Open risks 2–4).
  - **Bustard** (≈ 1.3 km/px, Open risk 4): the hatched `Possibly Extinct` class (#A61919) isn't kept, and it hides inland borders.
    - Read the kept blocks (Thar, Kutch, the Deccan) against the coasts.
    - A low inlier fraction is read on the overlay, never refused by hand.
    - A PAK edge follows the country rule. Anchor IND.
  - **Trogon** (≈ 2.5 km/px, medium risk; Open risk 2): the `Extant (non-breeding)` strip (#E8BD61), on the Chittagong–Arakan edge and near Guwahati, must stay non-breeding on the overlay.
    - If it is painted resident (Open risk 3): the tracer-bug rule, or leave the bird out.
    - BGD follows the country rule. Anchor VNM.
- [x] S6 · **T3 · Blue-bearded Bee-eater, Sirkeer Malkoha** (F4, F5).
  - **Bee-eater** (≈ 2.2 km/px): peninsular and NE India, mainland SE Asia, Hainan (`CHN`). Anchor MMR.
  - **Malkoha** (≈ 1.8 km/px): India, Pakistan, Nepal, SE Sri Lanka, and a BGD edge. PAK is expected over the line (F4). Anchor IND.
- [x] S7 · **T4 · Green Peafowl, Great Slaty Woodpecker; `n`; final preview codes** (F2, F5; Open risks 2, 4, 5).
  - **Green Peafowl** (≈ 2.1 km/px): a hatched block over Thailand, Laos and the Malay Peninsula.
    - Its resident fill: Myanmar–Yunnan into western and northern Thailand; Cambodia–southern Vietnam; Java (`IDN`).
    - THA must pass the line. Otherwise the bird is left out (Open risk 5).
    - NE India or Bangladesh edge specks take their rows' status.
  - **Woodpecker** (≈ 2.5 km/px, Open risk 2):
    - Borneo's pale interior holes are real gaps, not lettering.
    - Palawan's PHL is "traced, single holder" and drops from the preview codes. A SGP speck is possible.
    - Anchor KHM.
  - **Count** the birds placed on readable assessments (`n`), and record it under Decisions.
  - **Finalize every traced bird's preview codes** in its bird file, now that every Asia trace is in (the "another traced Asia bird" rule).

**Profiles** (P1–P7; ids from 109, in the order finished). Each profile step:
- **Gate:** S3 is done; the assessment is read; the trace is placed and loaded, its country check done and its anchor present. If the gate fails, move the step below the last profile step (Log it) and do the next one. If it's still gated after every other profile, leave the bird out.
- **Profile** `db/content/animals/<id>-<slug>.json`, with fields as SA's 101–108:
  - `scientificName` as the assessment spells it; taxonomy with `class: "Aves"`; `iucnId`;
  - `redList` from the W0 record (never the CSV), with `notPresent` by the country check;
  - `sources.iucn` = `redList.url`;
  - `sources.iucn_range_traced` = `<redList.url>#geographic-range`, with its citation (`accessed` 2026-12-07; `cite` = the sidecar's, verbatim);
  - no `range` (S15 writes it);
  - the photo: the candidates doc's Commons file (500 px thumb), looked at.
- **Sources**, in this order:
  1. the assessment, DataCite-checked;
  2. ADW;
  3. open papers (`literature`, with a DOI or archive link; S2's routes);
  4. tier 3 (`government`, `ngo`);
  5. BirdLife, by the same-assessment test only;
  6. Wikipedia only through a cited source that is online.

  `$LIST`'s drafts are leads only. A trait no source states is left out.
- **`size`** (F6):
  - Only from the highest-tier tier 1–2 source that states a mass (S11). Never AVONET.
  - Within ±10 % of a band edge (90–110 g, 1.8–2.2 kg), a second tier 1–2 source must agree on the band. Otherwise no `size`.
  - A source that gives only sexed masses on both sides of an edge states no typical adult mass, so no `size`. Record it under Decisions.
- **Sourcing priority** (F3: Asia asks Range questions):
  - first the records every Asia suspect is asked on: diet, young, top-level habitats, system and size;
  - then social, activity, trees and lifespan;
  - against a relative or look-alike, the records that tell them apart.
- **Signs** (F7):
  - An active sign only on a tier 1–2 quote, and only when its meaning, witness, `implies` and `denies` all hold. Never stretch a sign's meaning.
  - Never one `witnessNameProblems` bars for this bird's own name. Never a `U` sign or `egg_guarding`.
  - **Held, not carried** (in the bird file and in `held-not-carried.json`, each with its quote): `egg_guarding` where sourced; `feeds_on_ground` without a "most of its food" quote; a name-barred sign it holds; anything the gate drops later.
  - A `universal-except.json` entry only with a floating-nest quote (none expected).
  - Record newly checked signs for S18.
- **Bird file:** every trait, clue and fact, with its value, source key, page (and archive copy), and a quote of at most 25 words.
- **Same commit:** a `citations.json` entry for every cited page. A `sources.json` row only for a new source.
- **`anchors.args`:** once the profile lands, append `--anchor <sis>=<codes>`: the bird file's S7 codes, less any `notPresent` decided since. Check AA1 and AA2.
- **Verify:**
  - `npm run content -- preview "<common name>" > $A/birds/<sis>-<slug>-preview.txt 2>&1` shows no `PROBLEM` and no `cite warn`;
  - the photo is looked at;
  - `$A/tools/ts.sh $A/tools/dealer-check.ts asia 109 --universal $U --sim-range $(< $A/birds/anchors.args) --audit $AUD > $A/birds/<sis>-<slug>-dealer.txt`. This is a `PREVIEW`:
    - note its FAILs, gate entries and AUDIT pairs in the bird file, and in an earlier bird's file if that bird now FAILs;
    - fix a FAIL with a sourced trait if one exists; otherwise S16 judges it;
  - base checks; `npm test` shows Expected red only.
- **Cleanup:** delete raw pages; keep the text extracts.

- [x] S8 · **P1 · Great Hornbill** (id 109). ADW has a full account.
  - Signs:
    - `casque`: its first carrier. With one carrier, no note is dealt; it shows on the field guide only.
    - `fruit_eater` and `often_in_trees`.
    - `seed_spreader` only with a quote matching its witness (SA S25).
    - `white_tail_tip`.
    - `loud_calls` only with a "carries far" quote.
    - The sealed female's `egg_guarding` is held, not carried.
  - Part it from 93 (small, `southeast-asia` only) on region, and on size if a mass is sourced.
- [x] S9 · **P2 · Great Indian Bustard** (id 110). Tier 3 MoEFCC and WII documents likely carry its traits.
  - `breast_band` (the male's black band) on a quote.
  - `feeds_on_ground` is held unless a "most of its food" quote exists.
  - PAK as S5 found.
- [x] S10 · **P3 · Red-headed Trogon** (id 111).
  - The name check bars `red_orange`: if its plumage quotes hold the sign, add a held entry.
  - `breast_band` (the white band) on a quote.
  - `bare_face` only if a quote shows bare skin.
  - `size` sits near 100 g (F6).
  - Source what parts it from the bee-eater.
- [x] S11 · **P4 · Blue-bearded Bee-eater** (id 112).
  - `throat_patch` (the blue "beard").
  - `size` sits near 100 g (F6).
  - Part it from the trogon.
  - Its id joins `SKIP` (BBBE, F9), in `final-verify.sh:10` and under Decisions.
- [x] S12 · **P5 · Sirkeer Malkoha** (id 113). `white_tail_tip`; `feeds_on_ground` is held unless quoted; PAK (F4).
- [x] S13 · **P6 · Green Peafowl** (id 114). Anchor THA.
  - The name check bars `algae_fur` and `bright_green`. A held `bright_green` (likely) gets a held entry.
  - `feather_crest`, and `bare_face` (its facial skin).
  - `size` by F6's sexed-mass rule.
  - `feeds_on_ground`: its Anywhere set takes the Galliformes first, and 96 holds the sign without carrying it. If the preview's gate already shows 96 as not fitting GP's own note, drop the sign now (the macaw and Salvin's precedent).
- [x] S14 · **P7 · Great Slaty Woodpecker** (id 115). **Left out: map refused by `georef` (S7; inlierFraction 0.353, pale borders, the Kori case).** The "Then" check is moot: every assessment was read (S1, S2).
  - `tap_forager` only with a "listens for hollow spots" quote; `loud_calls` only with "carries far"; `often_in_trees`.
  - On Anywhere it meets 88 (Picidae), 85 and 103 (Piciformes): note them.
  - **Then:** any bird whose assessment PDF still isn't there is left out (unreadable-assessment rule).

**Ranges, analysis, review, docs, release prep, pre-PR**

- [x] S15 · **W11 · `ranges`, once** (F4).
  - **Gate:** every profile step is done or left out, and `npm run content -- preview` prints no `PROBLEM`.
  1. Dev-write rules, off-peak. Run `$A/dev.sh npm run content -- ranges > $A/ranges-run.txt 2>&1`.
  2. `git diff db/content/animals > $A/ranges-diff.patch`.
     - Expect the new profiles, and 59 Indian Pangolin gaining PAK (with the malkoha, and the bustard if its Thar fill passes the line).
     - Anything else: find the cause first (specks, or the overlap on that code). A real change is kept, read against that animal's assessment, given its `notPresent` by the rule, and listed for the Summary.
  3. For each code the diff adds: its Country Occurrence reading, and any `notPresent` edits in the same commit. For 59, read its assessment's Pakistan row (route 4 if needed) into `$A/older-59.md`. Unlisted → `notPresent` `uncertain` (`SHAPEFILE_BEST_PRACTICES.md`, step 4).
  4. Each bird's anchor must be in `range.countries` minus `notPresent`. Append the result to `ranges-run.txt` and the bird file. A missing anchor leaves the bird out; then re-run steps 1–4 without it.
  5. `npm test > $A/s15-test.txt 2>&1` is fully green (the Expected red is gone). `npm run content -- preview > $A/s15-preview.txt 2>&1` shows no `PROBLEM` and no `cite warn` for any profile.
  - Commit every rewritten profile with its `notPresent` (brief, Goal 3).
  - **Verify:** step 5; base checks.

- [x] S16 · **W12 · Dealer check and audit, decks per set, globe keys, bot, deals, sets, seed 7, Asia's tiers, size bands** (F2–F9).
  - **Runs**, one at a time:
    - `$A/tools/ts.sh $A/tools/dealer-check.ts asia 109 --universal $U --audit $AUDN > $A/dealer-check.txt` (no `--sim-range`, no `--anchor`)
    - `$A/dev.sh ./scripts/db -v iucn=<shipped sis list> -f $A/tools/overlap-game.sql > $A/globe-expect.txt` (read only). Add each bird's game continents, from `dealer-check.txt`, beside its keys.
    - `node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america,oceania > $A/balance-after.txt`, then `… --places world > $A/balance-after-world.txt`
    - `… --deals` with the same two place lists → `$A/deals-after.txt`, `$A/deals-after-world.txt`
    - `$A/tools/sets.sh sets africa asia north-america south-america oceania world > $A/sets-after.txt`, then `sets.sh check $A/sets-before.txt $A/sets-after.txt > $A/sets-check.txt` and `sets.sh check $A/sets-before-world.txt $A/sets-after.txt > $A/sets-check-world.txt`
    - `$A/tools/sets.sh replay africa 7 > $A/seed7-replay.txt` and `$A/tools/ts.sh $A/tools/seeds.ts africa 109 40 7 --amphibia > $A/seed7-prediction.txt`
    - `$A/tools/ts.sh $A/tools/seeds.ts asia 109 2000 --skip-round1 $SKIP > $A/seeds-as-preview.txt`, with `SKIP` re-checked against the final ids
    - `$A/tools/sets.sh bands asia 109 > $A/sizeband-after.txt`
  - **Decks per brief set** (Goal 1, "four birds per set") → `$A/decks-dealt.md`. Each bird's Asia set and deck, and its Anywhere set, as dealt. AS2 has its four birds (trogon, bee-eater, malkoha, woodpecker). AS1 has three (hornbill, bustard, Green Peafowl), since the Indian Peafowl was refused (F1).
  - **Must show:** Verification's "Must show", from Bot through Older animals.
  - **Handling:**
    - **A FAIL** (a bird with no set or deck, or a set that doesn't split):
      - First a sourced profile fix, then re-run.
      - Otherwise leave out the last finished of the new birds in the failing set or deck (leave-out mechanics), and re-run S15 and these runs.
      - **An older Asia animal in no set:** the same, choosing among the new birds now in the sets that held it at Baseline (`sets-before.txt`), or else among all new birds.
      - One leave-out per session if it runs long (S16b, …).
    - **A gate entry on a new mystery** (id ≥ 109): drop the sign from that profile, and add it to its held list with `"note": "dropped by the gate"`. Re-run the dealer check, deals, sets, `npm test` and preview, in the same commit.
    - **Every other entry** ships under H34 = a. Its counts and shares per place go to S19.
    - **AUDIT pairs** are read in S17.
    - **A bot row changes** for Africa, North America, South America or Oceania, with no bird reaching it: it's a bug, not a bird's. Investigate and record it; fix it only if it's in Scope. A bird that does reach one (none expected, F5): name it and compare.
    - **Seed 7:** the replay and prediction value (expected `7 90 55 29`) is recorded as Release 2.8's expected value. If C144, C320 or C390 is missed, apply AF F1's prediction steps.
  - **Verify:** base checks; `npm test` and preview if a profile changed.

- [x] S17 · **W13 · Content review** (DoD, Reviews; F8).
  - An `architecture-reviewer` subagent writes `$A/content-review.md`, listing every mismatch it finds. It checks:
    - at least 2 traits per shipped bird against the extracts in `$A/birds/`, and at least 1 per bird re-read on its archive copy;
    - every `birdlife` item;
    - every dealt note in `dealer-check.txt` on the new birds;
    - every AUDIT pair (79–<108+n>) against that bird's file (`$M/cc-birds-*/birds/<sis>-*.md` or `$A/birds/`);
    - every held entry Asia added, and every `universal-except.json` entry, against its quote;
    - 59's PAK reading.
  - Fix each mismatch here (profile, `citations.json`, bird file), or split it into steps before S18.
  - **An AUDIT pair the bird file sources as held** (with a quote) gets a `held-not-carried.json` entry. If it lands on a new mystery's own note, that profile drops the sign. Otherwise it ships, listed.
  - Any trait, sign, held or except change re-runs S16's runs into `$A/s17-*.txt`, with S16's must-shows and handling.
  - **Verify:** base checks; `npm test` green; preview clean.

- [x] S18 · **W14 · Docs** (Architecture, Docs).
  - **`docs/CONTENT_SOURCES.md`**, Birds:
    - Asia's route results: which journals and tier 3 pages carried traits, and the BirdLife results;
    - the newly checked reusable signs (`breast_band` and `casque` carried for the first time);
    - the sexed-mass `size` rule, if F6 applied it;
    - Asia's gate counts in the false-no paragraph.
  - **`docs/SHAPEFILE_BEST_PRACTICES.md`**, Bird-specific notes:
    - Asia's km/px outcomes;
    - **world-extent pages:** a bird with introduced populations far away gets a world map, which the template refuses by design. Give the peafowl's frame (x 89–2116, ≈ 19.8 km/px), and say `trace` needs a well-formed sidecar to record the refusal;
    - the trogon's non-breeding strip outcome.
  - **`docs/research/birds-candidates.md`:**
    - `#### Outcome (mission cc-birds-asia, …)` under Asia, in SA's form:
      - per bird, its countries and trace vs page;
      - 59's PAK;
      - the decks dealt (`decks-dealt.md`);
      - all-bird sets `<a> of <k>` (Baseline 0 of 16), birds per set, and the classes birds share sets with;
      - the hornbills (93, GH) and AS2's look-alikes;
      - the gate counts;
      - the Indian Peafowl's refusal and what would unblock it.
    - `## Next`, rewritten as the whole list's end state: <37> of 40 in the game. The Sage Grouse, the Kori Bustard and the Indian Peafowl (and any other bird) are left out, each with what would unblock it.
  - **`$A/whole-list.md`** (for the Summary, not committed): all 40 list birds across the five missions, each in the game (with its id) or left out (why, and what would unblock it), matching `## Next`.
  - **`AGENTS.md`**, the Birds line: "…, South America (ids 101–108) and Asia (ids 109–<108+n>), all with traced ranges…".
  - **`CONTEXT.md`:** only for a new term. **`docs/CLUE_MATCH.md`** is outside Scope: anything now wrong there goes to the Summary.
  - **Verify:**
    - `grep -n 'Asia (ids 109' AGENTS.md` prints the line;
    - `## Next` and `whole-list.md` agree (40 birds);
    - `git diff --stat` shows docs only;
    - base checks.

- [x] S19 · **W15 · Release prep: live file list, item draft, PR body, release tools** (F11; Release).
  - **Live file list:** `$A/tools/live-files.sh HEAD > $A/s19-live-files.txt` gives 30 + n lines, sorted by id, with the woodpecker's `A288369197` and every file present (FL1–FL3).
  - **`$A/h-draft.md`**, in H41's form (H32's, as `$SAM/h-draft.md`), with the DoD's Handoff content:
    - a fresh dump;
    - `git checkout main && git pull --ff-only && npm ci`, then the empty `git diff --stat <merge> HEAD -- db/content src/clueGame scripts/content.ts`. If it isn't empty, a newer bird mission has merged: stop and wait for its item;
    - the `/tmp` loop (`critter-vps:`) over the explicit list of 30 + n files fixed at release (`live-files.sh D`), all of them always loaded, with km² for the n new ones;
    - load lines for both H41 states (F11):
      - **superseded** (live `range_traced` 14): North America's and Africa's 14 print `replaced 1` (the woodpecker's 2017 → 2026); Oceania's and South America's 16, and the n Asia files, print `replaced 0`;
      - **picked up** (30): all 30 print `replaced 1`, and the n Asia files `replaced 0`;
    - `npm run content -- build`;
    - both refreshes in one `-1` transaction, with `SET LOCAL statement_timeout = 0`;
    - `content -- check` and its exact line;
    - an Asia seed to play, naming the birds it deals;
    - "stop at the first refusal and paste the output".
    - **Placeholders:**
      - `<D>`, `<n>`, `<check line>`, `<Asia seed and birds | not run: why>`, `<seeds tried>`, `<2.7 globe vs game>`;
      - the gate's counts and shares;
      - display faults: BBBE and YGST not measured; GSNM per E0; "GP" for both the Green Peafowl and the Giant Panda; "IP" for both the Ili Pika and the Indian Pangolin;
      - the Indian Peafowl left out (F1);
      - any superseded assessment;
      - if H41 is superseded, its notes (F11): SA's seed-93 and OC's seed-199 play steps; the km² of OC's and SA's 16 files; Darwin's Frog (3) gaining CHL; Oceania opening on the globe, and 93 also in Asia (live Asia 17 → 18 + n); the "Australia & NZ" header; and the woodpecker's 2017 range-credit entry, removable after this build.
    - **"After your reply (agents)":** the inputs check over all 30 + n ids (live vs dev `range_traced`). Then live reads `species` S, `clue_match_ranges` S, `range_traced` 30 + n.
  - **`$A/pr-body.md`:**
    - what changed;
    - per bird: traced, refused or left out, and trace vs page with km²;
    - 59's PAK;
    - the gate's entries and shares, and the AUDIT outcome;
    - E0 and `SKIP` (BBBE and YGST not measured; GSNM per E0);
    - Asia's all-bird sets, the hornbills and the look-alikes;
    - the Indian Peafowl's refusal;
    - no rehearsal build;
    - ending with the PR attribution line.
  - **Read the release tools through:** `snapshot.sh`, `restore.sh`, `dev-snapshot.sql`, `dev-restore.sql`, `dev-content-hash.sql`, `content-hash.expr.sql`, `refresh.sql`, `live-files.sh`. Never run `snapshot.sh` or `restore.sh` before the release.
  - **Verify:**
    - FL1–FL3 and TS1 pass;
    - `bash -n` passes on `dev.sh`, `live-ro.sh`, `snapshot.sh`, `restore.sh`, `live-files.sh` and `final-verify.sh`;
    - `test ! -e $A/snapshot && test ! -e $A/release-state.txt`;
    - `$A/dev.sh ./scripts/db -tA -f $A/tools/dev-content-hash.sql > $A/s19-dev-hash-now.txt` (read only) shows `species 108`: dev still holds `main`'s content;
    - base checks.

- [x] S20 · **W16 · Pre-PR checks: the Final Verification block** (the DoD's final-commit list).
  - Run `$A/tools/final-verify.sh s20` (`P=s20`). E2E E1 goes to `$A/e2e-s20/`.
  - Then copy `$A/e2e-baseline/report.json` to `$A/e2e-baseline-report.json` and delete `e2e-baseline/` (Disk).
  - **Must show:** every Verification item. E2E equals the Baseline, since dev's content and views are still `main`'s.
  - A path outside Scope in `$A/s20-diffstat.txt`: revert it, or record why it stays.
  - **Verify:** every must-show holds; `git status` is clean after the E2E.

**After S20** (the runner's units, not steps):
1. The Astra code review fills `## Code review (Astra)`. Its accepted MUST-FIX items become steps S21 and on, before Verification.
2. The **Final unit** runs the block with `P=final` (`e2e-final/`), writes the Summary and sets `status: done`.
3. The **release** follows Verification's "Release procedure", and files the live-steps item at its step 4.

**Risks / open questions:**
- The Architecture's Open risks 1–10 stand.
- Sessions: 20 steps, plus the code review and its fixes, the Final unit and 1–2 release sessions: about 25.
- No question is left open. The planner's calls, each recorded under Decisions by the step that first applies it:
  - `AUDN` is computed from the profiles, not hand-written (S3);
  - S7 finalizes every bird's preview codes, once every trace is in;
  - `docs/CLUE_MATCH.md` stays out of Scope (S18);
  - H41 with a reply but not `done` is never superseded (Conventions, Release 4).

## Verification

**E2E first.**
- Before the merge, dev has no `species` rows from 109: the traces are staged, with no build or refresh. So E1 and E2 play `main`'s content on the branch's code (no `src` change is planned). They must equal the Baseline: seed 7, 1358/1358, mysteries Hairy Frog, Cuckoo Roller (escaped), Giant Pangolin, Okapi.
- The birds' content is proved offline: preview, `npm test`, the dealer check and audit, the bot, deals, sets, the seed-7 prediction and Asia's tiers. E0 gives Asia's "before".
- The birds' own E2E runs are E3 and E4, in the release, on the post-merge dev build.

| ID | Where | Env | Must show | Kept |
|---|---|---|---|---|
| E0 | S3, pre-birds dev | `E2E_PLACE=continent:asia E2E_SEED=<s>` (round 1 deals GSNM, not 18 or 47; C144 met; a `southeast-asia` deck if any seed has one) | Read, not judged: GSNM at 320 px; Range headers at every viewport; every failing check (Asia's "before"); SW1 over 4 rounds | `$A/e0-<s>-report.json`, `$A/e0-e2e-<s>.txt`, `$A/e0.md` |
| E1 | S20 | none (seed 7); then `npm run e2e:site` | exit 0, `1358/1358`, the Baseline's 4 mysteries; site test exit 0 | `$A/e2e-s20/`, `$A/s20-e2e.txt`, `$A/s20-e2e-site-report.json` |
| E2 | Final unit | as E1 | as E1 | **`$A/e2e-final/`** (report.json and screenshots): **the named artifact** |
| E3 | Release 2.8 | none (seed 7), post-merge build | strict, every check; replay and prediction equal S16's value first | `$A/e2e-postmerge/seed7/`, `$A/postmerge-e2e-seed7*.txt` |
| E4 | Release 2.9 | `E2E_PLACE=continent:asia E2E_SEED=<s>`, tier b then tier a from `$A/seeds-as.txt` | a shipped bird is a mystery; every other failure is a coverage miss; skips only on their signatures | `$A/e2e-postmerge/as-seed<s>/` (the run that counts); others `report.json` only |

**Reproduce:** `cd /srv/critter-ai/worktrees/cc-birds-asia && git checkout <logged commit> && CHROME_PATH=$HOME/.local/bin/chrome-nosandbox [E2E_PLACE=… E2E_SEED=…] /srv/critter-ai/agent-state/missions/cc-birds-asia/dev.sh npm run e2e:fresh`. For E3 and E4, dev must first be built from `D`. The same seed gives the same run, and each run writes `e2e-artifacts/<run>/report.json` plus screenshots.

**Final Verification block** = `$A/tools/final-verify.sh <P>`, as repointed in S3, with statuses in `$A/$P-status.txt`. Three runs use it: S20 (`P=s20`), the Final unit (`P=final`) and Release 1 (`P=rel`). It runs, one job at a time, from the worktree root:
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
npm run site:serve > /tmp/ccbas-site-serve.log 2>&1 &     # port 3101 must be free first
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
$A/tools/ts.sh $A/tools/dealer-check.ts asia 109 --universal $U --audit $AUDN > $A/dealer-check-$P.txt
$A/tools/sets.sh replay africa 7 > $A/seed7-replay-$P.txt
$A/tools/ts.sh $A/tools/seeds.ts africa 109 40 7 --amphibia > $A/seed7-prediction-$P.txt
$A/tools/ts.sh $A/tools/seeds.ts asia 109 2000 --skip-round1 $SKIP > $A/seeds-as-$P.txt
$A/tools/sets.sh bands asia 109 > $A/sizeband-$P.txt
git diff --stat origin/main > $A/$P-diffstat.txt
```
**Must show.** Record each result in the Log. The final run's results go in the Summary, each with its file.
- **Exits:** typecheck, lint, `npm test`, `site:build`, `e2e:site` and `build` exit 0, with no Expected red left. `npm test` shows 339 pass + 1 todo, plus any tests an inserted step added.
- **Preview:** no `PROBLEM` and no `cite warn` for any profile.
- **E2E:** exit 0, `1358/1358` (explain any other count), seed 7, mysteries Hairy Frog, Cuckoo Roller, Giant Pangolin, Okapi.
- **Bot:**
  - `diff <(grep -E '^\| (africa|north-america|south-america|oceania) ' $A/balance-before.txt) <(grep -E '^\| (africa|north-america|south-america|oceania) ' $A/balance-$P.txt)` prints nothing. If a bird reaches one of those places, name it and compare.
  - Asia: (18, 16 sets), careful found 99 %, ★★★ 82 % (expert ★★★ 89 %, reader ★★★ 61 %) → after, with (18 + n) animals.
  - World: `balance-before-world.txt` (108 animals, 72 sets) → after (108 + n).
- **Deals:**
  - `<k> of <k> decks tell all 5 apart`, in both files.
  - Africa 24, North America 12, South America 18 and Oceania 11 sets, as in `deals-before.txt`. Asia 16 → its new count.
  - New fingerprints recorded: 5 places `cdeaa8d0` → …, world `44cfaafb` → ….
- **Sets:**
  - `sets-check-$P.txt` and `sets-check-world-$P.txt` both say `RESULT PASS`.
  - Asia's line: (18 + n)/(18 + n) seeds with a set, with all 18 older Asia animals among them.
  - Asia's all-bird sets `<a> of <k>` (Baseline 0 of 16); birds per set (Baseline 0:14 1:2); the classes birds share sets with (whether birds stay mixed with Asia's other animals).
  - Whether the hornbills (93, GH), AS2's look-alikes (trogon, bee-eater) and, on Anywhere, the Galliformes with GP are dealt together, and what parts them.
- **Dealer check** (`dealer-check-$P.txt`):
  - `birds: <n> PASS of <n>`, each on Asia with its anchor present and its decks recorded. No line reads `SIMULATED` or `PREVIEW`.
  - Gate `mystery id ≥ 109: 0`. Listed and universal entries are recorded with their shares per place (Asia, Anywhere, and any other place a bird reaches); they ship under H34 = a.
  - The "universal denied" line lists every `universal-except.json` entry.
  - Every AUDIT pair was resolved in S17: a held entry, or recorded as a true "no".
- **Decks per set:** `decks-dealt.md` (S16) holds AS1's three and AS2's four birds, each with its set and deck.
- **Globe:** `globe-expect.txt` (S16) holds every shipped bird.
- **Seed 7:** the replay and prediction give S16's value (`7 90 55 29`). C144, C320 and C390 are met, and AmphibiaWeb hits seed 7.
- **Asia's tiers:** record the tier b and tier a counts. If both are empty, Release 2.9 is "not run".
- **Size bands:** Asia before (tiny 1, small 2, medium 5, large 5, huge 2, none 3; split 0.738) → after.
- **Older animals:** `ranges-diff.patch` changes only the new profiles and 59 (PAK, with its `notPresent` if unlisted). Any other change is listed with its cause.
- **Diffstat:** only these files, plus this plan:
  - `db/content/animals/109-…` to `<108+n>-…`;
  - `59-indian-pangolin.json`, and any other profile `ranges` rewrote, with their `notPresent`;
  - `db/content/citations.json`, and `sources.json` if a source was added;
  - `docs/CONTENT_SOURCES.md`, `docs/SHAPEFILE_BEST_PRACTICES.md`, `docs/research/birds-candidates.md`, `AGENTS.md`, and `CONTEXT.md` if a term was added;
  - files an inserted, in-Scope code step changed (with its tests).
- **`P=final` only:**
  - If a number S18 wrote changed, update the docs and re-run typecheck and lint.
  - Fill `$A/pr-body.md` with the final numbers.
  - Delete `e2e-s20/` once `e2e-final/` is written.
  - Write the **Summary**, as the DoD lists it:
    - per bird: traced (yes or refused, and why), countries with any "trace vs page" difference, traits and their sources, and any bird left out (the Indian Peafowl, F1, with what would unblock it);
    - older animals whose countries changed, and why (59's PAK);
    - the look-alike sets as dealt (`decks-dealt.md`), and the balance before and after;
    - **how many of Asia's sets are all birds**, and whether birds stay mixed with Asia's other animals, plus **one table of all-bird sets for every bird continent**: AF 4/24, NA 3/12, SA 7/18, OC 6/11, AS 0/16 → after, and world 21/72 → after. This is the evidence for Danby's call on the dealer;
    - **the whole list:** all 40 list birds across the five bird missions, each in the game (with its id) or left out (why, and what would unblock it), from `$A/whole-list.md`, matching `birds-candidates.md`'s `## Next`;
    - what later bird missions should know;
    - that the owner needs the live loads and the production content build (the handoff item, and H41 if it supersedes it);
    - display faults (BBBE, YGST, GSNM unless E0 measured it; "GP" and "IP" each shared by two animals); 47's `photo: null` gap in the `flip.peeks` check; 93's missing records;
    - the ADW-average lifespans on profiles 6, 10 and 68 if still there (each one's `traits.lifespan` and its source), and SA's and OC's pre-existing items if still there ("Australia & NZ" header; NHNW, WLBE and DWGM initials; the Pale Chanting-goshawk's LSO);
    - the earlier Summaries' recommendation, not adopted (Decisions);
    - the cost from `mission usage cc-birds-asia`.

**Release procedure.** This is the runner's release unit (`Release: deploy`), not a step, and it may span sessions. It carries out the brief's Goal 3.
- **Base:** SA's procedure (`plans/2026-12-08-cc-birds-south-america.md`, Verification, "Release procedure"), changed by this plan's Architecture, Release 0–4. It is written out in full below.
- **Terms:** `n` = shipped Asia birds, `S` = 108 + n, `D` = the deployed commit, `L` = live's species count read at step 0.
- **Record** every finished sub-step in `$A/release-state.txt` as `<UTC> <sub-step> <detail>`. A resumed session starts at the first sub-step with no line. Each 2.8 and 2.9 run gets its own line.
- **CI guard** before every dev write (2.2, 2.3, 2.5, 3).

0. **Preconditions:**
   - `## Code review (Astra)` is filled (or Skipped), and its steps are checked. `dealer-check-final.txt` is recorded.
   - Re-read the handoff file. Read live with `$A/live-ro.sh` (read only): 92/14/92 (`L` = 92), or 108/30/108 if H41 ran (`L` = 108).
   - H41 `done`: pick it up now (Conventions). H41 waiting with no reply: it is superseded at step 4. H41 with a reply but not `done`: never superseded.
1. **Merge and deploy:**
   - Rebase on `origin/main`, run `$A/tools/final-verify.sh rel` (every must-show; E2E `report.json` only), and push. `gh pr create --base main --body-file $A/pr-body.md` if there is no PR yet.
   - CI, per `~/.claude/CLAUDE.md`:
     - `check` must pass.
     - `e2e` is advice: one `gh run rerun <id> --failed`, then merge anyway, and say so in the PR, the Summary and `## Release`.
     - `no checks reported`: wait 30 s, up to five times. Still none: follow AF's H35 precedent (run CI's steps locally into `$A/rel-ci-local.txt`).
   - `gh pr merge <n> --merge`, then `deploy critter-connect > $A/postmerge-deploy.txt 2>&1`.
   - **Smoke** → `$A/postmerge-smoke.txt`:
     - critterconnect.org, play.critterconnect.org, `/explore/`, `/api/places/` and `/api/clue-game/pool/` return 200;
     - the site says `<S>` real animals and `<30 + n>` birds;
     - the live pool still has `L` species.
   - Record `merged <sha>`. Set `D=$(curl -s https://play.critterconnect.org/version.txt)`, check `git merge-base --is-ancestor <merge> $D`, and record `deployed <D>`.
   - **A failed deploy or smoke:** revert as `~/.claude/CLAUDE.md` says, write `Result: failed: <what>`, add a handoff item, and end `MISSION_BLOCKED`.
2. **The post-merge dev build, from `D`** (brief, Goal 3):
   1. **CI on the merge push:** `gh run list -R kc0588615/phaser-june --commit <merge> --event push --json databaseId,status,conclusion`. If none is listed, wait 30 s, up to five times. Then `gh run watch <id>`; any conclusion is fine. Record it.
   2. **Snapshot**, only if `$A/snapshot/` doesn't exist (if it does, it is this release's: go on). CI guard, then `$A/tools/snapshot.sh <merge> > $A/postmerge-snapshot.txt 2>&1` → `snapshot ok … (species 108)`, with 7 lines, `range_traced` among them (it holds the n staged Asia rows). No old trace is reloaded this mission.
   3. **Restore dry run:** CI guard, then `$A/tools/restore.sh > $A/postmerge-restore-dryrun.txt 2>&1` → `restore verified`.
   4. **What to build:**
      - If `git diff --quiet $D HEAD -- db src scripts`, build in place (`CC_WT` unset).
      - Otherwise `git worktree add --detach /tmp/ccbas-D $D`, then `ln -s "$PWD/node_modules" /tmp/ccbas-D/node_modules`. **Never copy `.env.local` there** (RS1). Every DB command there runs through `$A/dev.sh`. `export CC_WT=/tmp/ccbas-D` for 2.5–2.9; `cd` back before 3 or 4; `git worktree remove /tmp/ccbas-D` after.
      - Record the commit built and `CC_WT`.
   5. **Load, build and refresh:** CI guard.
      - Load every file `$A/tools/live-files.sh $D` lists (30 + n) with `$A/dev.sh npm run trace -- load $TR/<file> --target phaser_june_dev`. Each prints `replaced 1` → `$A/postmerge-loads.txt`.
      - Then, back to back: `$A/dev.sh npm run content -- build > $A/postmerge-build.txt 2>&1 && $A/dev.sh ./scripts/db -1 -f $A/tools/refresh.sql > $A/postmerge-refresh.txt 2>&1` (both refreshes).
      - A load that refuses, or a build or refresh that fails → 3.
   6. **Check:** `$A/dev.sh npm run content -- check > $A/postmerge-check.txt 2>&1` → `Pool: <S> playable of <S> species, …` and `0 errors, 0 warnings.` Anything else → 3.
   7. **Globe vs game** (read only):
      - `$A/dev.sh ./scripts/db -v iucn=<shipped sis list> -f $A/tools/gk1-view-keys.sql > $A/postmerge-globe.txt`. The keys must equal `globe-expect.txt`'s; otherwise → 3.
      - `$A/tools/ts.sh $A/tools/dealer-check.ts asia 109 --universal $U --audit $AUDN > $A/postmerge-dealer-check.txt` (no `--anchor`, no `--sim-range`), on `D`, must equal `dealer-check-final.txt`; otherwise → 3.
      - Record the game continents beside the globe keys. A globe-vs-game difference goes in the item's "Globe vs game" line and the Summary; it is never a failure.
   8. **Seed 7 (E3):**
      - First, `sets.sh replay africa 7` and `seeds.ts africa 109 40 7 > $A/postmerge-seed7-prediction.txt` must give S16's value (`7 90 55 29`).
      - Then `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $A/dev.sh npm run e2e:fresh > $A/postmerge-e2e-seed7.txt 2>&1`: strict, exit 0, every check.
      - One re-run (`-try2`) is allowed only when the sole failure is board timing.
      - A test-script gap on its signature (H37's round-end notes gap): record it and carry on (Danby's standing answer).
      - Any other failure is real → 3. E1 and E2 passed seed 7 on the commit before the birds, so nothing here is pre-existing.
   9. **The Asia round (E4)**, at any n ≥ 1 (Asia is a pool at any n):
      - `$A/tools/ts.sh $A/tools/seeds.ts asia 109 2000 --skip-round1 $SKIP > $A/seeds-as.txt` gives tier b and tier a (H31 = a + b), both filtered by C144.
      - Each run: `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox E2E_PLACE=continent:asia E2E_SEED=<s> $A/dev.sh npm run e2e:fresh > $A/postmerge-e2e-as<s>.txt 2>&1`. It is judged by OC's Release 2.9, steps 2–5:
        - **Counts:** a shipped bird is a mystery, and every other failure is a coverage miss (H31's six paging checks, by name; the icon check only on its zero-mismatch signature). The first run that counts ends 2.9.
        - **Skip** (record it and try the next seed), only on these signatures:
          - the narrowed 320 px check: 5 initials shown, rows within 1 px, board ≥ 280 px, and every `fits: false` name on `SKIP`'s list (BBBE, YGST; GSNM if E0 failed it). That id joins `SKIP` for the rest of the search;
          - H37's round-end notes gap;
          - a check that fails the same way in E0 (`$A/e0.md`);
          - a check E0 never reached (a `South Asia` header, for one) that fails on the pre-birds commit by OC's label-probe method. That means a temporary `e2e.mjs` `CHANGED_LABELS` edit with the label added, seed 7 on the pre-birds code, then reverted (OC's Decisions) → `$A/postmerge-preexisting-<check>.txt`;
          - a `flip.peeks` failure beside a photo-less animal (19, 47).

          A resume-fixture failure gets one re-run with another `E2E_RESUME_SEED`. The board-timing re-run applies here too.
        - **Real failure** → 3.
        - **Budget:** tier b's first 3 runs that aren't skipped, then tier a's; at most 10 runs in all, skips included. If none counts: keep the build (2.6–2.8 passed), record "Asia round not run" with the seeds tried, and go to 4.
3. **Real failure** (the brief's one accepted stop):
   - **From 2.5 on:**
     - `cd` back from `/tmp/ccbas-D` if there, then CI guard.
     - `$A/tools/restore.sh > $A/postmerge-restore.txt 2>&1` → `restore verified`. That puts back species 108, with the content, views and `range_traced` as at 2.2. Record `restored`.
     - Then add a handoff item with the output. It says that H41 (if waiting), or any earlier bird live-steps item, is paused. It also says dev keeps the n staged Asia `range_traced` rows: invisible to the views and CI, but listed by the leftover-range query (`SHAPEFILE_BEST_PRACTICES.md`, after step 8).
     - No live-steps item. Write `Result: failed: <what>` under `## Release`, and end `MISSION_BLOCKED`.
   - **In 2.1–2.4:** a mission-tool problem gets fixed, recorded and retried. If it can't be fixed: a handoff item and `MISSION_BLOCKED`.
   - **Not a stop** (Danby's standing answer): a pre-existing failure, a test-script gap, or no seed counting. Record both outputs, skip that seed, keep every other check strict, list it in the Summary as a bug for later, and never file a blocking item for it.
4. **Live-steps item:**
   - Re-read the handoff file and H41 now: this is the run-time check.
   - Fill every placeholder in `$A/h-draft.md`:
     - `D` and `n`;
     - the 30 + n files from `live-files.sh $D`, with km² for the new ones;
     - the load lines for H41's state as read now;
     - the check line;
     - the Asia seed and the birds it deals (or "not run", with why and the seeds tried);
     - the gate's counts and shares, display faults, and globe vs game;
     - the Indian Peafowl left out;
     - H41's notes, if it is superseded.
   - File it as the next `H<n>`, with `Blocks: the birds in the live game (live keeps L animals until this runs; nothing is broken meanwhile)`.
   - In the same edit, if H41 is still `waiting on you` with nothing under **Your reply**: set it `closed`, add "superseded by H<n> (mission cc-birds-asia)", and move it under `## Closed`. If it has a reply, or is `done`, never supersede it: pick it up as usual and act on what Danby wrote.
   - Record `H<n> written`.
- **Record under `## Release`:**
  - the merge, the deploy's last line, and the smoke;
  - the post-merge build: the snapshot line, check line, globe, seed 7, and 2.9's seeds with the run that counted (or "not run"), plus any pre-existing or test-script items;
  - `release-state.txt`, copied.

  Then `Result: done`, and a line in the PR and in the Summary.
- **Artifacts:** `release-state.txt`, `postmerge-*.txt`, `seeds-as.txt`, `snapshot/`, and `e2e-postmerge/` (`seed7/` and the counted Asia run `as-seed<s>/` in full; `report.json` only from the others).

**Disk** (1.8 GB free at planning):
- **E2E folders with screenshots:** at most two at a time.
  - `e2e-baseline/` stays until S20, then becomes `e2e-baseline-report.json`.
  - `e2e-s20/` is deleted once `e2e-final/` is written.
  - `e2e-final/` and `e2e-postmerge/` are kept for the release.
  - An inserted `src/` step's `e2e-sN/` replaces any older intermediate folder.
- **`report.json` only:** E0, `P=rel`, diagnostics, failed or skipped runs, and the site test.
- **Clean up:** delete `e2e-artifacts/<run>/` after copying, `.next/` after each build, and raw pages once extracted.
- `df -h /` ≥ 1 GB before every E2E and build.

## Failure modes

Written before any code (owner's rule).
- **Repo code:** none is planned. An inserted code step (a tracer or pipeline bug, a sign) appends its failure modes here first, writes them as tests, and sees them fail. The tracer re-run (Conventions) is its regression check.
- **Mission tools:** repointed only, never committed; no new tool code. Each line reads "what could go wrong → the recorded check that catches it". Each check runs before the tool's output is trusted.

**Repoints** (S3 → `$A/s3-tools-checks.txt`):
- **FV1 · `final-verify.sh` is left on South America, or lists Asia twice** → `grep -n -E 'south-america 101|seeds-sa|bands south-america|africa 101|ccbsa' $A/tools/final-verify.sh` prints nothing; `:11 OC=oceania` and `replay africa 7` are kept; `bash -n` passes; `SKIP=__E0__` makes `seeds.ts` exit non-zero.
- **FV2 · `AUDN` is wrong** → the script's computed `AUDN`, printed once, is `79,…,108` today. `dealer-check.ts asia 109 --audit "$AUDN"` exits 0, so no id is a non-bird.
- **TS1 · Bundles or paths still point at SA** → `grep -rn -E 'missions/cc-birds-south-america|worktrees/cc-birds-south-america|/tmp/ccbsa' $A/tools $A/dev.sh $A/live-ro.sh` prints nothing (re-run in S19).

**`anchors.args`** (every P unit; results in the bird file):
- **AA1 · A line names a bird with no profile** → `dealer-check.ts:151` stops (`--anchor: unknown sis`): fail fast. The line count equals the number of profiles from 109, and each sis matches one's `iucnId`.
- **AA2 · A profiled bird has no line** (it falls back to its one listed anchor, `:153,158`) → in the preview, each new bird's `SIMULATED` countries equal its bird file's codes.
- **AA3 · Codes `ranges` won't give** (a `notPresent` or would-be single-holder code) → S7's derivation in each bird file. S16, with no `--anchor`, is the verdict; a region that differs between the preview and S16 is noted, not a failure.
- **AA4 · The file leaks into a verdict run** → `grep -c -E -- '--anchor|--sim-range' $A/tools/final-verify.sh` prints 0, and S16's and Release 2.7's command lines carry neither.

**`seeds.ts`** (code unchanged; S3):
- **SW1 · `asia` replays a different deal from the game's** → in E0's report, each round's suspects and mystery equal those of `seeds.ts asia 109 2000 <s>`.

**Live file list** (S19; SA's checks, re-run):
- **FL1 · A glob over `traces/`** (it holds both woodpecker files) → the list is generated from the profiles. On HEAD it has 30 + n lines, and the woodpecker's is `A288369197`.
- **FL2 · A missing file passes** → with `TR` pointed at an empty folder, it exits non-zero, naming the first file.
- **FL3 · Duplicates or order drift** → sorted by id, with one line per id.

**The release's `/tmp` checkout** (Release 2.4, only when not building in place):
- **RS1 · An unwrapped command reaches live** → `test ! -e /tmp/ccbas-D/.env.local`, and `(cd /tmp/ccbas-D && ./scripts/db -tA -c 'select 1')` exits non-zero with "DATABASE_URL is not set". Record both in `release-state.txt`.

**The peafowl's refusal** (S4; recorded, no code):
- **PR1 · `trace` stops on a missing sidecar (ENOENT) and writes no `.refused.txt`** → the sidecar is written first. `$TR/<base>.refused.txt` then exists with `reason=unknown layout: frame left edge`, and there is no `<base>.geojson` and no load.

## Code review (Astra)

Skipped: usage limit reached; next retry after 2026-12-09 05:32 UTC (`astra-review --code origin/main`, exit 3, at `a96a793a`, 2026-12-09 04:33 UTC). The brief doesn't ask to wait for Astra; no MUST-FIX steps added.

## Release

- **Merge and deploy:** PR #99 (https://github.com/kc0588615/phaser-june/pull/99), no rebase needed (base `origin/main` 04284109). `final-verify.sh rel`: every exit 0, equal to the final run (E2E seed 7 1358/1358, site 444/444; bot, sets, dealer, seeds equal; deals differ in the timing line only). CI run 48235808495: `check` pass, `e2e` pass. Merged `a1f0c2c06e715c422ca5fa941906584b928c729d`; merge-push CI 48237117567 success. `deploy critter-connect`: `deploy critter-connect: live at https://critterconnect.org`; `version.txt` = merge.
- **Smoke** (`$A/postmerge-smoke.txt`): critterconnect.org, play., `/explore/`, `/api/places/`, `/api/clue-game/pool/` all 200; site says 114 real animals, 36 birds; live pool still 92 (= L; the birds wait for H42).
- **Post-merge dev build (from D = the merge, in place):** snapshot `snapshot ok … (species 108)`, 7 lines, `range_traced` 36; restore dry run `restore verified`; 36/36 loads `replaced 1 row(s) with 1`; build 114 species; both refreshes; check `Pool: 114 playable of 114 species, 5243 clues (3917 deductive), 724 facts.` `0 errors, 0 warnings.`
- **Globe vs game:** all 6 birds `continent:asia`, play Asia (= `globe-expect.txt`); globe Asia 26, game 24 (extras African Spurred Tortoise, Cheetah, as before the birds). Dealer check on D = `dealer-check-final.txt`.
- **E3 seed 7:** replay and prediction `7 90 55 29`; strict, exit 0, 1358/1358, Hairy Frog, Cuckoo Roller (escaped), Giant Pangolin, Okapi → `$A/e2e-postmerge/seed7/`.
- **E4 Asia:** seed 383 (tier b, first tried) strict, exit 0, 1305/1305, no skips: Big-headed Turtle, Great Indian Bustard (escaped), Sirkeer Malkoha, Great Hornbill → `$A/e2e-postmerge/as-seed383/`. No pre-existing or test-script items met.
- **Handoff:** H42 (live loads, 36 files, and the production content build) filed; H41 (waiting, no reply) closed as superseded by H42.
- `$A/release-state.txt`:
```
2026-12-09T04:59:45Z 0 preconditions: Astra code review Skipped (exit 3), dealer-check-final recorded; live 92/14/92 (L=92); H41 waiting, no reply -> superseded at 4; no handoff item done
2026-12-09T05:24:37Z 1.verify final-verify rel all exit 0 = final (E2E seed 7 1358/1358, mysteries 7 90 55 29; site 444/444; bot/sets/dealer/seeds equal final; deals differ in timing line only); no rebase (base = origin/main 04284109)
2026-12-09T05:34:57Z 1.pr PR #99 opened; CI run 48235808495: check pass 4m20s, e2e pass 9m49s
2026-12-09T05:36:32Z 1.merged a1f0c2c06e715c422ca5fa941906584b928c729d
2026-12-09T05:36:32Z 1.deployed a1f0c2c06e715c422ca5fa941906584b928c729d (deploy: "deploy critter-connect: live at https://critterconnect.org"; smoke all 200, site 114/36, live pool 92)
2026-12-09T05:46:05Z 2.1 merge-push CI run 48237117567 success (check, e2e)
2026-12-09T05:46:10Z 2.2 snapshot ok (species 108; 7 lines; range_traced 36)
2026-12-09T05:47:12Z 2.3 restore dry run: restore verified
2026-12-09T05:47:12Z 2.4 build in place: git diff --quiet a1f0c2c06e715c422ca5fa941906584b928c729d HEAD -- db src scripts (HEAD afed0f55); CC_WT unset
2026-12-09T05:49:05Z 2.5 loads 36/36 replaced 1 row(s) with 1; build species 114, clues 5243, facts 724; both refreshes ok
2026-12-09T05:49:05Z 2.6 check: Pool: 114 playable of 114 species, 5243 clues (3917 deductive), 724 facts. 0 errors, 0 warnings.
2026-12-09T05:49:24Z 2.7 globe keys = globe-expect (6 birds continent:asia, game asia); globe Asia 26 (game 24; extras 20 African Spurred Tortoise, 58 Cheetah, as pre-birds 20 vs 18); postmerge-dealer-check = dealer-check-final
2026-12-09T06:01:06Z 2.8 seed 7: replay+prediction 7 90 55 29 (= S16); e2e:fresh exit 0, 1358/1358, Hairy Frog, Cuckoo Roller (escaped), Giant Pangolin, Okapi -> e2e-postmerge/seed7/
2026-12-09T06:13:32Z 2.9 Asia seed 383 (tier b, first): e2e:fresh E2E_PLACE=continent:asia exit 0, 1305/1305 strict, no skips; mysteries Big-headed Turtle, Great Indian Bustard (escaped), Sirkeer Malkoha, Great Hornbill -> counts; e2e-postmerge/as-seed383/
2026-12-09T06:14:16Z 4 H42 written (36 files, check line, Asia seed 383); H41 closed, superseded by H42
```

Result: done

## Decisions

- **S1 · `origin/main` unchanged** at `04284109` (fetched 2026-12-08 23:20 UTC): no finding to re-read.
- **S1 · `accessed` for every Asia `iucn_range_traced` citation is 2026-12-07**, the PNG download day (as SA S1).
- **S1 · AS1 assessments all readable and latest** (Crossref newest = PNG's; DataCite 0, control query 1): hornbill 2020-3 (existing Wayback `/pdf` capture 20261207210926, served gzip), bustard and Green Peafowl 2018-2 (Save Page Now 20261208232223, 232235). No PDF or newer-map item filed. BirdLife same-assessment: all three PASS. No subnational Country Occurrence rows. Green Peafowl's `Native, Extinct` rows (BGD, IND, MYS) never count as holders; the bustard's Pakistan row is extant resident (F4 decides PAK at T2).
- **S2 · AS2 assessments all readable and latest** (Save Page Now 20261208232531/546/600/614; Crossref newest = PNG's; DataCite 0): trogon and bee-eater 2024-2, malkoha 2025-2, woodpecker 2023-1. No PDF or newer-map item filed. Trogon, bee-eater and malkoha assessments are the short format: **no range or ecology prose** (traits from F12's routes).
- **S2 · `Native, Extant (breeding)` rows counted resident** for the trogon and bee-eater (legend kept class resident, habitat Seasons Resident, Not a Migrant), as AF's Ground Woodpecker and OC's birds. Corrects the plan's assumption that the trogon's BGD is non-breeding: the assessment lists BGD; S5's country check text is updated.
- **S2 · BirdLife same-assessment:** woodpecker PASS; trogon, bee-eater, malkoha **FAIL** (latest captures show the 2016 assessment; no later capture in CDX): cross-check only, never cited.
- **S2 · Routes** (`$A/w0-routes.md`): ADW full only for the hornbill; HSG hornbill page full (gives mass); Baker 2nd ed. on archive.org (vol. IV: woodpecker, malkoha, bee-eater, hornbill, trogon; V: Green Peafowl; VI: bustard); Forktail and Indian BIRDS direct; JBNHS via archive.org BioStor (BHL direct 403); Raffles behind a bot wall (Wayback only); WII/MoEFCC bustard documents through Wayback only.
- **S3 · Tools repointed** (F10 list; `s3-tools-checks.txt`): FV1, TS1 pass; `U` unchanged (`signs.ts` diff since d8d13f82 empty). `final-verify.sh` computes `AUDN` = 79..highest profile id. **FV2's exit-0 form can't hold before S8**: `dealer-check.ts asia 109` throws `no bird with id >= 109` (`:149`) before reading `--audit`; proxy with first id 93 validated all 30 audit ids as Aves. FV2 re-run as written at S8 and S16.
- **S3 · E0 seed 1** (first of 364 kept, round 1 [25,34,38,40,60] = a `southeast-asia` deck, r3 an `east-asia` deck): 1344/1345, the one failure GSNM's initials at 320 px (pre-existing). Headers fit everywhere; SW1 4/4. **`SKIP` = 18,47,34** (+ the bee-eater at S11), in `final-verify.sh:10`.
- **S3 · C144 5 → 6** (E0's Giant Panda sheet put 5 chips on one 144 px page): taken, `paging-thresholds.txt` replaced (old beside it). No candidate seed flips. OC's and SA's baselines now sit at `e2e-baseline-report.json`, so the listed `e2e-baseline/report.json` paths were skipped as missing (same reports, other path).
- **S4 · Indian Peafowl left out: map refused** (`unknown layout: frame left edge`; world page, ≈ 19.8 km/px). Sidecar written first (PR1), `trace` refused in `checkTemplate`, `.refused.txt` kept (`$A/refused-22679435.txt`). Unblock: BirdLife spatial data on request (Danby's call) or a world-page tracer mode with its own accuracy run. No handoff item. AS1 ships three birds.
- **S4 · Great Hornbill placed** (2.185 km/px, inliers 0.571, no rival), loaded on dev. 11 codes pass, all listed resident; anchor MMR passes; BTN listed but under the line (page draws no fill there; label specks only); no PAK. ~35 label/relief specks recorded as artefacts, none decides a code.
- **S5 · Great Indian Bustard placed** (1.228 km/px, inliers 0.682, no rival; hatched `Possibly Extinct` not kept), loaded on dev. IND (anchor) and **PAK 5,102 km² pass** (Thar fill over the border, listed resident: keep; PAK's holders become 59 + the bustard). NPL 818 = Himalayan relief specks (43 parts), under the line.
- **S5 · Red-headed Trogon placed** (2.379 km/px, inliers 0.562, no rival), loaded on dev. Non-breeding strip stays out of the trace (Open risk 3 didn't bite). 11 codes pass, all listed; anchor VNM passes; **BGD 971 km² under the line** ("listed, under the line": the page's BGD fill is mostly non-breeding); HKG 356 under, unlisted.
- **S6 · Blue-bearded Bee-eater placed** (2.133 km/px, inliers 0.527, no rival), loaded on dev. 10 codes pass, every listed row (counted resident) traced; anchor MMR passes; **BGD 33,962 km² passes** (listed: keep); MYS 66 km² label speck under the line, unlisted. No PAK.
- **S6 · Sirkeer Malkoha placed** (1.678 km/px, inliers 0.566, no rival), loaded on dev; sidecar citation is HBW **2009** (not 2014). IND (anchor), **PAK 51,564 km² passes** (listed resident: keep; F4), NPL, LKA pass. BTN 2,484 km² = label specks, under the line, unlisted. No BGD overlap (plan expected a possible edge).
- **S7 · Green Peafowl placed** (2.112 km/px, inliers 0.635, no rival; hatched `Possibly Extinct` not kept, Open risk 4 didn't bite), loaded on dev. 7 codes pass, all listed resident; **anchor THA passes (81,718 km²)**, Open risk 5 didn't bite. BTN 231 (label) and TWN 69 (speck) unlisted, under the line: `notPresent` `uncertain`. `Native, Extinct` BGD, IND, MYS: no overlap, no entry.
- **S7 · Great Slaty Woodpecker left out: map refused** (`georef: not placed`, inlierFraction 0.353 < 0.45; RMS 1.09, bar ratio 0.986: the fit looks right). `isBorder` crop check: its borders read R−G ≈ 4–5 (needs ≥ 8; 81 of 1,488 mauve px pass, vs 496 on GP's page), the Kori Bustard's case, plus a sea-heavy frame with inland borders under fill. A tint calibration isn't a tracer bug (Africa: "a later mission's call"; widening it changes every shipped map's features, so the re-trace rule can't hold). Refusal stands (Open risk 2). Unblock: a per-page `isBorder` calibration mission re-tracing every shipped map, or BirdLife spatial data (Danby's call). No profile, no dev row, nothing to undo; S14 checked off. No handoff item.
- **S7 · `n` = 6** (hornbill, bustard, trogon, bee-eater, malkoha, Green Peafowl), expected ids 109–114 in finishing order; `S` = 114 species, 36 traced ids. AS1 ships three (hornbill, bustard, GP; Indian Peafowl refused), AS2 three (trogon, bee-eater, malkoha; woodpecker refused).
- **S7 · Speck rule corrected:** S4–S6 wrote "nothing (under the line)" for unlisted specks; the H29 rule (`SHAPEFILE_BEST_PRACTICES.md:117-120`, `CONTENT_SOURCES.md:26`; OC's parrot AUS 15 km²) puts **any** unlisted overlap into `notPresent` `uncertain`. Fixed in the bird files: bustard NPL, trogon HKG, bee-eater MYS, malkoha BTN (and GP's BTN, TWN). Present countries don't change (`range.countries` never holds them). Listed-under-line codes (hornbill BTN, trogon BGD) take no entry.
- **S7 · Final preview codes** (bird files; every code has an older holder or is PAK, none drops): hornbill BGD CHN IDN IND KHM LAO MMR MYS NPL THA VNM; bustard IND PAK; trogon BTN CHN IDN IND KHM LAO MMR MYS NPL THA VNM; bee-eater BGD BTN CHN IND KHM LAO MMR NPL THA VNM; malkoha IND LKA NPL PAK; GP CHN IDN KHM LAO MMR THA VNM.
- **S8 · Great Hornbill profiled, id 109** (`iucn` 2020 + `adw` full + `ngo` HSG). `size` medium (ADW 3 kg, outside the edge zone; HSG masses agree), `diet` mixed, `activity` day, `trees` yes (ADW "arboreal"; HSG "Occasionally descends"), `lifespan` long, `young` one; `social` left out (pairs/family groups vs roost flocks of hundreds: conflict). Signs carried: `casque` (first carrier; one holder, field guide only), `white_tail_tip`, `loud_calls` (HSG "heard over 800 meters"), `often_in_trees`, `fruit_eater`, `territorial`.
- **S8 · `territorial` carried, not held** (beyond F7's P1 list): held, it gave 11 listed false "no"s on Anywhere (mysteries 86, 87, 89, 92); ADW quotes it, so carrying it is the sourced fix (0). `seed_spreader` not taken: no source says the seeds pass in droppings (the witness), so the gape/nutmeg clue is untagged. For S18: `casque` and `territorial` newly checked for a bird.

- **S9 · Great Indian Bustard profiled, id 110** (`iucn` 2018 + `literature`: Baker 1929 *Fauna* vol. VI, Kulkarni 1981, Joshua et al. 2005, Shivrajkumar 1962, the last three *JBNHS* on BioStor). `size` medium (Baker: male average 21 lb ≈ 9.5 kg, female 8–11 lb; tier 2, both sexes mid-band; WII 2023 captive masses agree, not cited), `diet` mixed, `activity` day, `social` groups (winter flocks, summer harems; no source says solitary), `young` one. Left out: `trees` (no "lives on the ground" quote), `lifespan` (none stated), `elevation` (upper limit not given; Salvin's precedent). `notPresent` NPL `uncertain`. Signs carried: `breast_band` (first carrier, iucn), `feather_crest`, `loud_calls` (Kulkarni "heard from a long distance"), `territorial`, `camouflage`; held: `feeds_on_ground` (no "most of its food" quote), `egg_guarding`. WII/MoEFCC route (F12) gave nothing citable: the 2023 WII report's masses are captive birds'. For S18: `breast_band`, `camouflage`, `feather_crest` newly checked for a bird.
- **S10 · Red-headed Trogon profiled, id 111** (`iucn` 2024 short format + `literature` Baker 1927 *Fauna* vol. IV pp. 318–319, Blanford 1895 vol. III pp. 199–201; both DLI scans on archive.org, public domain). `diet` insects (Baker: insects, centipedes, woodlice; no plant food named), `young` few (2–4, midpoint 3; Blanford "generally four"), habitats/elevation from iucn. **No `size`**: no open source states a mass (F6 needed two near 100 g anyway). Left out: `activity` (sits through the day's heat, hawks moths at dawn and dusk: no statement), `social`, `trees`, `lifespan`. `notPresent` HKG `uncertain`. Signs carried: `bare_face` (orbital skin; genus "Face naked at sides"), `white_tail_tip`, `often_in_trees` (perches through the day in forest); held: `egg_guarding` (both incubate). **`breast_band` not taken** (plan expected it): Baker "often obsolete and sometimes absent", Blanford "ill-marked": the "at least in adult males" witness fails. `red_eyes` not taken (iris "dull red" vs witness "bright crimson"); `red_orange` name-barred and not held (crimson). Baker vol. IV's citation is one URL for S11/S12 too: widen its pages there. For S18: `bare_face`, `white_tail_tip`, `often_in_trees` checked for this bird.
- **S11 · Blue-bearded Bee-eater profiled, id 112** (`iucn` 2024 short format + `literature` Baker 1927 vol. IV pp. 242–243, Blanford 1895 vol. III pp. 115–116; the trogon's two citations widened, one entry per URL). `young` few (Baker 4–6), habitats/elevation [0, 2530] from iucn. **`diet` left out**: Baker names "insects and honey" from flowers with no proportions; `insects` needs "mostly", and `mixed`'s template would claim "not mostly insects", which no source says (leave out rather than guess; S17 reviews). **No `size`** (no open mass). Left out: `activity`, `social` ("singly or in pairs"), `trees` (treetops, but digs bank burrows all year), `lifespan`. `notPresent` MYS `uncertain`. Signs carried: `throat_patch`, `often_in_trees`, `nectar_drinker` (Baker "honey"), `burrower` (digs its nest tunnels); none held. `bright_green` not taken (ochre-buff underside: "mostly" fails). **`SKIP` = 18,47,34,112** (`final-verify.sh:10`; BBBE initials unmeasured). For S18: `throat_patch`, `nectar_drinker`, `burrower` newly checked for a bird.
- **S12 · Sirkeer Malkoha profiled, id 113** (`iucn` 2025 short format + `literature` Baker 1927 vol. IV pp. 185–188, Blanford 1895 vol. III pp. 237–239; both citations widened again, 2 new IUCN entries). `diet` insects (Baker "principally on insects", Blanford "chiefly on grasshoppers and other insects"; berries, seeds, fruit and lizards are extras). `young` few from Blanford's "usually three" (Baker's "Two or three" alone is midpoint 2.5, left out by rule). Habitats 1.5, 3.5 and elevation [0, 1400] from iucn. **No `size`** (no open mass). Left out: `activity`, `social`, `lifespan` (none stated), `trees` (Blanford "Ground-Cuckoo" vs Baker hunts "in the bushes and trees"). `notPresent` BTN `uncertain`. Signs carried: `white_tail_tip`. **Held, not carried: `feeds_on_ground`** (Blanford "It feeds on the ground", Baker "both on the ground and in the bushes and trees": no "most of its food"). Not taken: `red_eyes` (iris varies), `bare_face` (draft lead; only bristles round the eye are sourced), `long_tail` (not for birds). Its sim-range Asia preview set is all birds (93, 109–111, 113): S16 judges on real ranges. For S18: `white_tail_tip` checked again (malkoha).
- **S13 · Green Peafowl profiled, id 114** (`iucn` 2018 + `literature` Baker 1928 *Fauna* vol. V pp. 282–285, Blanford 1898 vol. IV pp. 67–70, Oates 1898 *Manual of the Game Birds of India* I pp. 280–283; 5 new citations). `young` few (Baker 3–5), `social` groups (Oates: flocks of up to fourteen; no source says solitary), habitats (10, artificial skipped) and elevation [0, 2100] from iucn. **No `size` (F6):** only Baker's male mass (8.5–11 lb, medium); no tier 1–2 female mass, and the sexes differ in band, so no typical adult mass. **No `diet`:** Baker and Blanford give its habits only as "those of" the Indian Peafowl; no muticus food statement. Left out: `activity`, `trees`, `lifespan`. `notPresent` BTN, TWN `uncertain`. Signs carried: `feather_crest`, `bare_face`, `loud_calls` (iucn "far-carrying"), `leg_spurs` (genus "in males armed with a spur"; 80 its other bird carrier); **held: `bright_green`** (name-barred; male "largely brilliant glossy-green"). Not taken: `feeds_on_ground` (no quote; the 96 drop is moot), `territorial` ("territorial call" only), `roosts_in_trees`. Dealer preview: no FAIL; **listed 6**, all older mysteries 80 and 82 in GP's Anywhere set (81 holds `face_markings`, 96 `feeds_on_ground`; older profiles out of Scope): S16 judges. For S18: `feather_crest`, `bare_face`, `leg_spurs` checked for this bird.
- **S15 · `ranges` diff = expected exactly** (`ranges-diff.patch`): 109–114 gain `realms` + `countries` (each = its S7 preview codes; `notPresent` unchanged), and **59 Indian Pangolin gains PAK** (now also held by 110, 113). 59's 2019 assessment (Wayback `/pdf` 20261203231547) lists Pakistan `Native, Extant (resident)`: keep, no `notPresent` (`older-59.md`). No other older animal changed. All 6 anchors in countries minus `notPresent`. For the Summary: 59's country clue now names Pakistan.
- **S16 · No FAIL, no leave-out, no profile change** (all runs on 2ab9006b, files in `$A`). Dealer check `birds: 6 PASS of 6`, each on Asia with its anchor present, 0 `SIMULATED`/`PREVIEW`; gate `mystery id >= 109: 0`. **Ship under H34 = a (for S19):** listed 6, all Anywhere, older mysteries 80 and 82 in GP's sets [80,81,82,96,114] and [80,81,82,108,114] (`face_markings` by 81, `feeds_on_ground` by 96), share 6/570 = 1.1 %; universal 12, all Asia set [4,12,18,93,109] (turtle mysteries 4, 12, 18; `toothless`, `eggs_on_land` held by 93 and 109), share 3/120 = 2.5 %. Universal-denied line lists 97 (flightless) and both `universal-except.json` entries (104, 105). AUDIT: 612 notes, 137 pairs, for S17.
- **S16 · Bot:** Africa, North America, South America, Oceania rows = Baseline (diff empty; no bird reaches them). Asia (18, 16 sets) → (24, 22 sets): careful found 99 % → 99 %, ★★★ 82 → 83 %; expert ★★★ 89 → 88 %; reader ★★★ 61 → 65 %. World (108, 72) → (114, 80): careful ★★★ 80 → 78 %, expert 88 → 84 %, reader 58 → 56 %.
- **S16 · Deals:** 87 of 87 (5 places) and 80 of 80 (world) decks tell all 5 apart; Africa 24, NA 12, SA 18, OC 11 unchanged, Asia 16 → 22. Fingerprints: 5 places `cdeaa8d0` → `d2c30f36`, world `44cfaafb` → `0265ed9b`.
- **S16 · Sets:** `sets-check.txt` and `sets-check-world.txt` `RESULT PASS`; Asia 24/24 seeds with a set, all 18 older Asia animals in ≥ 1 (47 in 1). **Asia all-bird sets 6 of 22** (Baseline 0 of 16); birds per set 0:13 2:3 5:6; birds share sets with Amphibia (2) and Reptilia (1): 3 of 9 bird-holding sets mixed. World 21/72 → 29/80, never mixed. Hornbills 93 + 109 dealt together (region parts them on Asia, size or region on Anywhere); trogon + bee-eater never together; GP's Anywhere sets are Galliformes (region:east-asia, young:few or grassland part it). `decks-dealt.md` holds AS1's three and AS2's three birds.
- **S16 · Globe:** every shipped bird has one key, `continent:asia`, = its game continent (`globe-expect.txt`).
- **S16 · Seed 7:** replay and prediction `7 90 55 29` (Release 2.8's expected value); C144, C320, C390 met; AmphibiaWeb hits seed 7 (round-1 mystery 7).
- **S16 · Asia tiers** (`SKIP` = 18,47,34,112, re-checked: final ids, bee-eater 112): tier b 447 seeds (first 383, 16, 26), tier a 840 (first 773, 38, 70) of 1..2000.
- **S16 · Size bands:** Asia tiny 1, small 2, medium 5 → 7, large 5, huge 2, none 3 → 7; split 0.738 → 0.713 (4 of the 6 birds have no `size`: no open mass).
- **S17 · Content review** (`$A/content-review.md`, Fable subagent; lead's applied section at its end): 10 mismatches, no trait value wrong, no `birdlife` item, photos 6/6, 59 PAK right. Applied all: **M1** 93 Papuan Hornbill holds `white_tail_tip` (HSG "Black with white tail", untagged) and its 9 notes fell on new mysteries 109, 111, 113, so the gate dropped `white_tail_tip` from those three (held entries for 93, 109, 111, 113; tagging 93 instead would edit an Oceania profile, out of Scope); 113 now carries no sign. **M2** 114 holds `face_markings` (Blanford's blue/yellow facial skin): held entry, ships listed (H34 = a, older mysteries 80, 82). M3–M8 wordings (112 elevations from the tier-1 limit only, 110 territorial wording, 109 "echoing" and "mammals", 111 3.7 m, 114 Burma → Myanmar). M9 `license` removed from the six archive.org book scans (pages state none; rule `CONTENT_SOURCES.md` `license` row). M10 four extracts re-saved with full pages. Arguable calls kept as profiled (109 `bare_face` not held: no source says bare skin; 113 `often_in_trees`, 114 `territorial`, 111 `camouflage`); Notes 3 (109 `seed_spreader` vs 103) and 7 (114 `diet` via "those of the preceding species") go to the Summary.
- **S17 · Re-runs** (`$A/s17-*.txt`, `s17-runs.sh`): dealer `6 PASS of 6`, gate `mystery id >= 109: 0`; **listed 6 → 10** (the 4 new: 114 `face_markings` on mysteries 80, 82; share still 6/570 = 1.1 %), universal 12 (3/120 = 2.5 %); audit 566 notes, 129 pairs. Bot: Africa, NA, SA, OC rows unchanged; Asia ★★★ careful 83 → 82 %, expert 88 → 86 %, reader 65 → 63 % (found 99–100 %); world reader 56 → 55 %. Deals, sets (`RESULT PASS` ×2), seed 7 (`7 90 55 29`), size bands = S16. Asia tiers: b 447 (first 383, 16, 26, unchanged), a 840 → 598 (fewer bird sign chips in round 1). For S18/S19: `white_tail_tip` is no longer newly carried by an Asia bird; listed count 10.
- **S18 · Docs:** `CONTENT_SOURCES.md` Birds (sexed-mass `size` rule from F6/GP and the bustard; Asia's sign checks incl. `breast_band`/`casque` first carried, `white_tail_tip`'s gate drop, `loud_calls` quotes; "red"/"green" name bars, computed with `witnessNameProblems` over every sign: trogon `red_orange`, GP `algae_fur`, `bright_green`; Asia's false-no counts and audit 1 of 75; iucn, adw, birdlife rows; an Asia routes paragraph), `SHAPEFILE_BEST_PRACTICES.md` (Asia km/px and inliers, woodpecker refusal, trogon non-breeding strip, world-extent pages with the peafowl's frame and sidecar-first), `birds-candidates.md` (Asia Outcome in SA's form; `## Next` = whole list), `AGENTS.md` Birds line. **The list ends at 36 of 40**, not the planned 37: the woodpecker refused too (S7). `$A/whole-list.md` matches `## Next`. `CONTEXT.md`: no new term. `docs/CLUE_MATCH.md`: nothing now wrong (its globe line already names birds' blue tint).
- **S19 · Release prep:** `s19-live-files.txt` 36 lines (79–114, 88 on `A288369197`; 79–108 = H41's loop exactly); FL2 exits 1 naming the first missing file; FL3 sorted, no duplicate id or file; TS1 empty; `bash -n` ok ×6; no `snapshot/`, no `release-state.txt`; dev hash `species 108`, `range_traced 36` (30 + 6 staged). `h-draft.md` (title 36 loads; both H41 load-line variants; H41's notes carried, its SA seed-93 and OC seed-199 deals re-replayed on HEAD: `71 105 102 101`, `96 95 98 94` = H41's, `s19-h41-replays.txt`) and `pr-body.md` written; release tools read through, no change needed. H41 still `waiting on you`, no reply.
- **Code review · Astra skipped (exit 3), no Gemini code review:** the brief's "usual Fable, Astra and Gemini reviews" are the plan's three architecture reviews plus Astra's code review, as AF, OC and SA ran (none ran a Gemini code review); `~/.claude/CLAUDE.md` runs `gemini-review --code` only when a brief asks for it. So the branch goes to the Final unit with no code review; the Summary says so for the owner.

## Log

- 2026-12-08 21:20 UTC · Baseline: SA tools copied/repointed to `$A`; typecheck, lint, unit (339+1 todo), bot (5 places + world), deals, sets, bands, E2E seed 7 (1358/1358) all exit 0 and = SA final; dev = main (108), live 92 (H41 waiting).
- 2026-12-08 22:35 UTC · Architecture: `architect` wrote 12 findings + 20 work units (SA design reused; Asia deltas). Indian Peafowl map is a world map, `trace legend` refuses it (`unknown layout: frame left edge`, re-run by lead, PNG looked at): planned 7 birds, ids 109–115. Plan-only change, no checks needed.

- 2026-12-08 22:55 UTC · Fable review: APPROVE_WITH_CHANGES, 2 MUST-FIX (no preview leave-outs, W12 decides; cumulative `--anchor` file in every preview) + 1 missed (peafowl sidecar before `trace` refusal); go to Revision. Plan-only, no checks needed.
- 2026-12-08 23:05 UTC · Astra review: Skipped (exit 3, usage limit; brief doesn't ask to wait). Plan-only, no checks needed.
- 2026-12-08 23:00 UTC · Gemini review: APPROVE_WITH_CHANGES, 2 MUST-FIX (`--anchor` on unknown sis throws in P previews: append per P unit; Release 2.4 must not copy live `.env.local` to /tmp) + 5 SHOULD-CONSIDER; go to Revision. Plan-only, no checks needed.
- 2026-12-08 23:06 UTC · Revision: `architect` resolved all 4 MUST-FIX/MISSED (preview FAIL never a leave-out, W12 decides; cumulative `anchors.args` appended per P unit, no tool change; peafowl sidecar before `trace`; Release 2.4 never copies `.env.local`) + all 10 SHOULD-CONSIDER folded in; claims re-checked in `dealer-check.ts:151-158`, `connect.ts:8`. Plan-only, no checks needed.
- 2026-12-08 23:35 UTC · Steps: `planner` wrote S1–S20 (one per design unit; 7 birds expected, ids 109–115), Verification (E0–E4, final-verify, release 0–4 per Goal 3) and Failure modes. Lead copied `/tmp/as-arch-probe` → `$A/tools/probe-as/`, `/tmp/as-arch-view` → `$A/arch-view/` (S1's save done early). Plan-only, no checks needed.
- 2026-12-08 23:30 UTC · S1: AS1 assessments (hornbill, bustard, Green Peafowl) read by route 4, all latest (Crossref + DataCite), BirdLife PASS ×3; 3 bird files + iucn/birdlife extracts in `$A/birds/`; probes already saved (diff = same). No item filed. typecheck, lint exit 0.
- 2026-12-08 23:38 UTC · S2: AS2 assessments (trogon, bee-eater, malkoha, woodpecker) read by route 4, all latest; BirdLife PASS woodpecker only; `breeding` rows counted resident (trogon BGD listed, S5 text fixed); route probes in `$A/w0-routes.md`. typecheck, lint exit 0.
- 2026-12-08 23:53 UTC · S3: tools repointed (FV1, TS1 pass; FV2 proxied pre-birds), live 92/14/92; E0 Asia seed 1 on pre-birds dev 1344/1345 (only GSNM at 320 px), SW1 4/4, headers fit; SKIP=18,47,34; C144 5→6 taken (`e0.md`). typecheck, lint exit 0.
- 2026-12-08 23:58 UTC · S4: Indian Peafowl sidecar + `trace` → refused (frame left edge), left out; Great Hornbill traced (2.93M km², 39 parts, overlay right, BHUTAN label specks only), loaded on dev, 11 codes keep, BTN under line, anchor MMR passes. typecheck, lint exit 0.
- 2026-12-09 00:00 UTC · S5: bustard traced (451,858 km², 7 blocks + 43 Himalayan specks; overlay right), PAK passes by 102 km² (keep), anchor IND; trogon traced (2,555,282 km², 8 parts; non-breeding strip excluded), BGD under line, anchor VNM; both loaded on dev, no refresh. typecheck, lint exit 0.
- 2026-12-09 00:05 UTC · S6: bee-eater traced (2,615,239 km², 27 parts; overlay right), 10 codes keep incl. BGD, anchor MMR; malkoha traced (2,354,688 km², 52 parts, Himalayan label specks), PAK passes (keep), BTN under line, anchor IND; both loaded on dev, no refresh. typecheck, lint exit 0.
- 2026-12-09 00:08 UTC · S7: Green Peafowl traced (1,107,288 km², 8 parts; overlay right, hatched not kept), anchor THA passes, loaded on dev, no refresh; woodpecker refused (inliers 0.353, pale borders, Kori case), left out, S14 checked; n = 6; speck rule corrected (unlisted overlaps → `notPresent` `uncertain`); final preview codes in bird files. typecheck, lint exit 0.
- 2026-12-09 00:40 UTC · S8: Great Hornbill profile 109 (iucn, adw, ngo HSG; 4 citations), photo looked at; preview 0 PROBLEM/cite warn; dealer PREVIEW no FAIL, listed 0 (territorial carried, was 11 held), universal 22 on older Asia turtle mysteries (7.4%, H34 = a); AA1/AA2 hold. typecheck, lint exit 0; test 338/1 Expected red/1 todo.
- 2026-12-09 00:23 UTC · S9: Great Indian Bustard profile 110 (iucn + 4 open `literature` pages; 6 citations), photo looked at; preview 0 PROBLEM/cite warn; dealer PREVIEW no FAIL, listed 0, universal 26 (Asia turtle mysteries, 7.0%, H34 = a); AA1/AA2 hold. typecheck, lint exit 0; test 338/1 Expected red/1 todo.
- 2026-12-09 00:29 UTC · S10: Red-headed Trogon profile 111 (iucn + Baker 1927 vol. IV, Blanford 1895 vol. III; 4 citations), photo looked at; preview 0 PROBLEM/cite warn; dealer PREVIEW no FAIL, listed 0, universal 16 (6.7%, H34 = a); no size (no mass), breast_band not taken (band often absent); AA1/AA2 hold. typecheck, lint exit 0; test 338/1 Expected red/1 todo.
- 2026-12-09 00:35 UTC · S11: Blue-bearded Bee-eater profile 112 (iucn + Baker 1927 vol. IV, Blanford 1895 vol. III; 2 new + 2 widened citations), photo looked at; preview 0 PROBLEM/cite warn; dealer PREVIEW no FAIL, listed 0, universal 16 (6.4%, H34 = a); diet and size left out (no proportions, no mass); SKIP += 112; AA1/AA2 hold. typecheck, lint exit 0; test 338/1 Expected red/1 todo.
- 2026-12-09 00:42 UTC · S12: Sirkeer Malkoha profile 113 (iucn + Baker 1927 vol. IV, Blanford 1895 vol. III; 2 new + 2 widened citations), photo looked at; preview 0 PROBLEM/cite warn; dealer PREVIEW no FAIL, listed 0, universal 12 (2.6%, H34 = a); size, trees left out; feeds_on_ground held; AA1/AA2 hold. typecheck, lint exit 0; test 338/1 Expected red/1 todo.
- 2026-12-09 00:48 UTC · S13: Green Peafowl profile 114 (iucn + Baker 1928 vol. V, Blanford 1898 vol. IV, Oates 1898; 5 new citations), photo looked at; preview 0 PROBLEM/cite warn; dealer PREVIEW no FAIL, listed 6 (older 80/82 mysteries in GP's Anywhere set; S16), universal 12 (2.5%, H34 = a); size, diet left out; bright_green held; AA1/AA2 hold. typecheck, lint exit 0; test 338/1 Expected red/1 todo.
- 2026-12-09 00:58 UTC · S15: `ranges` on dev (CI idle, off-peak): diff = 109–114 + 59 PAK only; 59's assessment lists Pakistan resident (keep); 6 anchors pass; `npm test` fully green (339 pass, 0 fail, 1 todo; Expected red gone); preview 0 PROBLEM/cite warn; typecheck, lint exit 0.
- 2026-12-09 01:10 UTC · S16: dealer check 6 PASS of 6, gate 0 (listed 6 Anywhere 1.1 %, universal 12 Asia 2.5 %, H34 = a); bot 4 places = Baseline, Asia 24/22 sets ★★★ 83 %; deals 87/87 + 80/80; sets PASS ×2, Asia all-bird 6 of 22; seed 7 = 7 90 55 29; tiers b 447 / a 840; bands split 0.713; `decks-dealt.md`, `globe-expect.txt` written. No profile change. typecheck, lint exit 0.
- 2026-12-09 03:55 UTC · S17: content review (Fable) 10 mismatches, all applied: gate drops `white_tail_tip` from 109/111/113 (93 holds it), 114 `face_markings` held (listed 6 → 10), 6 wordings, 6 licences removed, 4 extracts re-saved; S16 runs re-run: dealer 6/6 PASS, gate 0; bot 4 places = Baseline, Asia ★★★ 82 %; deals, sets, seed 7 = S16. typecheck, lint exit 0; test 339 pass/0 fail/1 todo; preview 0 PROBLEM/cite warn.
- 2026-12-09 04:03 UTC · S18: docs: CONTENT_SOURCES Birds (size sexed-mass rule, Asia signs/bars/false-no/routes), SHAPEFILE (Asia km/px, refusals, trogon strip, world pages), birds-candidates (Asia Outcome; Next = 36 of 40 + 4 left out), AGENTS Birds line; `whole-list.md` = Next (40). typecheck, lint exit 0; diff docs only.
- 2026-12-09 04:06 UTC · S19: live file list 36 (FL1–FL3, TS1 pass), `h-draft.md` (H41-superseded and picked-up variants, H41 notes carried, SA/OC replays unchanged), `pr-body.md`, release tools read (bash -n ok), no snapshot/release-state, dev species 108. typecheck, lint exit 0.
- 2026-12-09 04:32 UTC · S20: `final-verify.sh s20` all exit 0 (`s20-status.txt`), tree clean before/after: typecheck, lint, test 339 pass/0 fail/1 todo, preview 0 PROBLEM/cite warn, E2E seed 7 1358/1358 (Hairy Frog, Cuckoo Roller escaped, Giant Pangolin, Okapi = Baseline; `$A/e2e-s20/`), site build + e2e:site, next build; bot = S17 (4 places = Baseline, Asia 24/22 ★★★ 82 %), world bot = S17; deals 87/87 (`d2c30f36`) + 80/80 (`0265ed9b`), = S17 but timing; sets PASS ×2; dealer = S17 (6 PASS of 6, gate 0, listed 10); seed 7 `7 90 55 29`; tiers b 447 / a 598; bands split 0.713; diffstat in Scope only. `e2e-baseline/` → `e2e-baseline-report.json` (Disk).
- 2026-12-09 04:33 UTC · Code review (Astra): Skipped (exit 3, usage limit; brief doesn't ask to wait). No steps added; next unit is Final. Plan-only, no checks needed.
- 2026-12-09 04:58 UTC · Final unit: `final-verify.sh final` all exit 0 on `c99ea637`, tree clean before/after; every result = S20 but timing lines (test 339/0/1, preview 0, E2E seed 7 1358/1358 = Baseline, artifact `$A/e2e-final/`; site 444/444; bot, deals, sets, dealer, seed 7, tiers, bands = S20). No S18 number changed (docs untouched). `e2e-s20/` deleted; `pr-body.md` filled. Summary written, `status: done`.
- 2026-12-09 06:20 UTC · Release: `final-verify rel` all exit 0 (= final); PR #99 CI check+e2e pass; merged `a1f0c2c0`, deployed, smoke pass (live pool 92); dev build from D: check 114/114, 0 errors, 0 warnings; seed 7 1358/1358 strict; Asia seed 383 1305/1305 strict (bustard, malkoha, Great Hornbill); H42 filed, H41 superseded. Result: done.

## Summary

**Shipped (content and docs only, no code):** 6 Asia birds, ids 109–114 (Great Hornbill, Great Indian Bustard, Red-headed Trogon, Blue-bearded Bee-eater, Sirkeer Malkoha, Green Peafowl), each traced from its Red List map. **Left out: 2**, both tracer refusals: the Indian Peafowl and the Great Slaty Woodpecker. Asia goes from 18 animals to 24. `citations.json` +23; `sources.json` unchanged; docs `CONTENT_SOURCES.md`, `SHAPEFILE_BEST_PRACTICES.md`, `birds-candidates.md` (Asia Outcome, `## Next` = the whole list), `AGENTS.md`. Per-bird sources, traces, overlays and country checks: `$A/birds/` (`A=/srv/critter-ai/agent-state/missions/cc-birds-asia`); `ranges` diff `$A/ranges-diff.patch`.

**Per bird** (traced km²; countries = range minus `notPresent`; traits carried; sources besides each one's IUCN assessment):
- 109 Great Hornbill (2020): 2,933,908; BGD, CHN, IDN, IND, KHM, LAO, MMR, MYS, NPL, THA, VNM (BTN listed, label specks, under the line). size medium, diet mixed, day, trees yes, lifespan long, young one; social left out (sources conflict). ADW full account, Hornbill Specialist Group page. Signs `casque` (first carrier), `loud_calls`, `often_in_trees`, `fruit_eater`, `territorial`.
- 110 Great Indian Bustard (2018): 451,858 (hatched Possibly Extinct not kept); IND, PAK (5,102 km², listed: kept); NPL relief specks → `notPresent` `uncertain`. size medium (Baker's male and female masses, both mid-band), diet mixed, day, social groups, young one. Baker *Fauna* vol. VI; Kulkarni 1981, Joshua et al. 2005, Shivrajkumar 1962 (*JBNHS*, BioStor). Signs `breast_band` (first carrier), `feather_crest`, `loud_calls`, `territorial`, `camouflage`.
- 111 Red-headed Trogon (2024, short format): 2,555,282 (non-breeding strip not kept); BTN, CHN, IDN, IND, KHM, LAO, MMR, MYS, NPL, THA, VNM; HKG speck → `notPresent` `uncertain`; BGD listed, under the line. diet insects, young few. Baker vol. IV, Blanford vol. III. Signs `bare_face`, `often_in_trees`.
- 112 Blue-bearded Bee-eater (2024, short format): 2,615,239; BGD, BTN, CHN, IND, KHM, LAO, MMR, NPL, THA, VNM; MYS label speck → `notPresent` `uncertain`. young few; diet left out (insects and honey, no proportions). Baker vol. IV, Blanford vol. III. Signs `throat_patch`, `often_in_trees`, `nectar_drinker`, `burrower`.
- 113 Sirkeer Malkoha (2025, short format): 2,354,688; IND, LKA, NPL, PAK (51,564 km², listed: kept); BTN label specks → `notPresent` `uncertain`. diet insects, young few. Baker vol. IV, Blanford vol. III. No sign carried (`white_tail_tip` dropped at review; `feeds_on_ground` held).
- 114 Green Peafowl (2018): 1,107,288 (hatched Possibly Extinct not kept); CHN, IDN, KHM, LAO, MMR, THA (anchor, 81,718 km²), VNM; BTN, TWN specks → `notPresent` `uncertain`; its `Native, Extinct` BGD, IND, MYS not traced. social groups, young few; size left out (male mass only, sexes differ in band), diet left out (no *muticus* statement). Baker vol. V, Blanford vol. IV, Oates 1898. Signs `feather_crest`, `bare_face`, `loud_calls`, `leg_spurs`; `face_markings` held (ships listed).
- **Indian Peafowl (22679435): left out, map refused** (`unknown layout: frame left edge`): its introduced populations make the page a world map (≈ 19.8 km/px), refused by design. Unblock: BirdLife range polygons (your call) or a world-page tracer mode with its own accuracy run.
- **Great Slaty Woodpecker (22681585): left out, map refused** (`georef: not placed`, inlierFraction 0.353 < 0.45): borders paler than the tracer reads as border on a mostly-sea frame (the Kori Bustard's case). Unblock: a per-page border-tint calibration that re-traces every shipped map, or BirdLife polygons. Neither map hand-edited.
- `size` only for the hornbill and the bustard (no other tier 1–2 typical adult mass; never AVONET). No new sign. No profile cites `birdlife` (same-assessment test failed for the trogon, bee-eater and malkoha; passed but unneeded for the rest). Every bird keeps its anchor and plays Asia only (globe = game).

**Older animals' countries:** Indian Pangolin (59) gained PAK: its 2019 assessment lists Pakistan resident, and the bustard and malkoha are Pakistan's other holders, so the two-animal rule keeps it (its country clue now names Pakistan). No other older profile changed. No bird reaches Africa, North America, South America or Oceania.

**Final Verification** (P=final, on `c99ea637`; statuses `$A/final-status.txt`; git status clean before and after; every result = S20 except timing lines):
- typecheck, lint, `npm test` (339 pass, 0 fail, 1 todo), `site:build`, `e2e:site` (444/444), `next build`: all exit 0. Preview: 0 `PROBLEM`, 0 `cite warn`.
- **E2E** seed 7: **1358/1358**, mysteries Hairy Frog, Cuckoo Roller (escaped), Giant Pangolin, Okapi (= Baseline; dev still holds `main`'s content until the release builds it). Artifact **`$A/e2e-final/`** (report.json + screenshots). Reproduce: `git checkout c99ea637 && CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $A/dev.sh npm run e2e:fresh`. The birds' own E2E (seed 7 and an Asia seed) runs on the post-merge dev build (Release 2.8, 2.9).
- **Bot** (`$A/balance-final.txt`, `$A/balance-world-final.txt`): Africa, North America, South America, Oceania = Baseline. **Asia 18 → 24 animals, 16 → 22 sets: careful found 99 → 100 %, ★★★ 82 → 82 %; expert ★★★ 89 → 86 %; reader ★★★ 61 → 63 %.** Anywhere 108 → 114 animals, 72 → 80 sets: careful ★★★ 80 → 78 %, expert 88 → 84 %, reader 58 → 55 %.
- **Deals:** 87/87 decks tell all 5 apart (AF 24, AS 22, NA 12, SA 18, OC 11), fingerprint `cdeaa8d0` → `d2c30f36`; Anywhere 80/80, `44cfaafb` → `0265ed9b`.
- **Sets** (`$A/sets-final.txt`): both checks `RESULT PASS`; Asia 24/24 seeds with a set, all 18 older Asia animals in at least one.
- **Dealer check** (`$A/dealer-check-final.txt`): `birds: 6 PASS of 6`, each on Asia with its anchor; gate `mystery id >= 109: 0`. Ships under H34 = a: listed 10 (Anywhere, 1.1 % of rounds), universal 12 (Asia, 2.5 %).
- Seed 7 replay and prediction `7 90 55 29`; Asia tiers b 447, a 598 of 2000 (round 1 skips 18, 47, 34, 112). Size bands Asia: medium 5 → 7, no size 3 → 7, split 0.738 → 0.713.
- Diffstat (`$A/final-diffstat.txt`): 12 files, all in Scope, plus this plan.

**Dealer evidence: all-bird sets per place** (the game's dealer, real ranges):

| Place | Sets | All-bird sets |
|---|---|---|
| Africa | 24 | 4 |
| North America | 12 | 3 |
| South America | 18 | 7 |
| Oceania | 11 | 6 |
| **Asia** | 16 → **22** | 0 → **6** |
| Anywhere | 72 → **80** | 21 → **29** |

Asia's birds per set: 13 none, 3 two, 6 five. 3 of the 9 Asia sets holding a bird are mixed, with amphibians (2) and the turtles (1); no mammal-seeded set takes a bird; Anywhere's bird sets are never mixed. The all-bird decks lean on habitat, region and young, since 4 of 6 birds have no `size`. Your call on the dealer.

**Look-alikes** (`$A/decks-dealt.md`): the two hornbills (93, 109) share 3 Asia and 4 Anywhere sets; region parts them on Asia, size or region on Anywhere. The trogon and the bee-eater are never dealt together. On Anywhere the Green Peafowl meets the Galliformes (80, 81, 82, 96, 106, 108); region, young or grassland parts it.

**Reviews:** architecture Fable and Gemini APPROVE_WITH_CHANGES, MUST-FIX all taken at Revision; Astra architecture review skipped (usage limit). Content review (Fable, every bird against its cited pages): 10 mismatches, all fixed, no wrong trait value. **Code review: none ran** (Astra skipped, exit 3 usage limit; the brief doesn't ask to wait and asks no Gemini code review). The change is content and docs only.

**For the owner:**
- **Released 2026-12-09:** PR #99 merged (`a1f0c2c0`), deployed, smoke passed (CI `check` and `e2e` both passed). Post-merge dev build: `Pool: 114 playable of 114 species`, 0 errors, 0 warnings; seed 7 and Asia seed 383 strict pass. **Live still has 92 animals until you run H42** (live loads of 36 files + the production content build); H42 supersedes H41.
- **Whole list (40), end state:** 36 in the game (NA 79–85, AF 86–92, OC 93–100, SA 101–108, AS 109–114); 4 left out, all tracer refusals: Sage Grouse (inland frame, aspect), Kori Bustard and Great Slaty Woodpecker (pale borders), Indian Peafowl (world page). All four unblock with BirdLife's polygons (your call); the pale-border pair also with a tint-calibration mission, the peafowl with a world-page mode. Table: `$A/whole-list.md` = `docs/research/birds-candidates.md` `## Next`.
- **False "no" notes shipped (H34 = a):** gate 0. Asia universal 12 (2.5 % of rounds: the hornbills vs `toothless`/`eggs_on_land` in the turtle set); Anywhere listed 10 (1.1 %: `face_markings` via Great Curassow and Green Peafowl, `feeds_on_ground` via Malleefowl). The earlier Summaries' recommendation (treat every bird as holding the class-wide signs in the witness check) is a rules change: not adopted, your call.
- **Display faults:** BBBE (bee-eater) and YGST initials not measured at 320 px; GSNM doesn't fit at 320 px (pre-existing, E0); "GP" (Green Peafowl, Giant Panda) and "IP" (Ili Pika, Indian Pangolin) each shared. The release's Asia seed search keeps 112, 18, 34 and 47 out of round 1.
- **Test-script gap:** the Ili Pika (47) has `photo: null`, which the e2e `flip.peeks` check doesn't allow for.
- **Missing records:** the Papuan Hornbill (93) records no activity, lifespan or trees, and its white tail is untagged (so three Asia birds dropped `white_tail_tip`); tagging it would widen Asia's bird decks. Also still 81 (no activity, social, trees, lifespan) and 85 (no lifespan).
- Still there (out of Scope): ADW lifespans on 6 Red-eyed Tree Frog ("In the wild it lives about 5 years"), 10 Suriname Toad ("In zoos they live about 7 years") and 68 Hirola ("In zoos it lived about 10 years on average"), all `medium` from ADW averages; the "Australia & NZ" Range header at 390 px; NHNW, WLBE, DWGM initials at 320 px; the Pale Chanting-goshawk's (92) missing LSO `notPresent`.

**For the next bird missions:** pages for birds with introduced populations are world maps and refuse by design (write the sidecar first); pale-border pages refuse on inliers (3 of 40 so far); short-format 2024–25 assessments have no range or ecology prose, so Baker's and Blanford's *Fauna of British India* (archive.org, public domain) carried most South Asian traits; a mass given for one sex only is no `size` when the sexes differ in band; any unlisted overlap, however small, goes to `notPresent` `uncertain`; check each new code against older single holders (59 gained PAK here); tag older birds' sourced features (93's white tail) before new birds carry the same sign.

**Cost** (`mission usage cc-birds-asia`, before this session): 29 sessions, 201 minutes; list price Opus $66.96, Fable $33.48 (≈ $100).
