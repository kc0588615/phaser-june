---
mission: cc-birds-north-america
project: critter-connect
branch: agent/cc-birds-north-america
status: active
started: 2026-12-06 17:31 UTC
---

# Mission: the first birds in Critter Connect, North America

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


### Goal

1. **Eight North American birds, playable**, as profiles in `db/content/animals/` with ids from 79, from the two sets in `docs/research/birds-candidates.md`, each set with its alternate added as a fourth bird (Danby, 2026-12-06):
   - NA1: California Condor (*Gymnogyps californianus*, 22697636), Ocellated Turkey (*Meleagris ocellata*, 22679529), Great Curassow (*Crax rubra*, 22678521), Sage Grouse (*Centrocercus urophasianus*, 22679503).
   - NA2: Gambel's Quail (*Callipepla gambelii*, 22679609), Yellow-billed Magpie (*Pica nuttalli*, 22705874), Yellow-naped Amazon (*Amazona auropalliata*, 22686342), Keel-billed Toucan (*Ramphastos sulfuratus*, 22682102).

   Each profile meets `docs/CONTENT_SOURCES.md`, including its `## Birds` section: sourced traits (a trait no source states is left out), its own clues and facts, a `citations.json` entry for every cited page, `redList` (with `notPresent` where the Country Occurrence list calls for it), a traced range credited as `sources.iucn_range_traced`, and a photo checked by eye. `npm run content -- preview` prints no `PROBLEM` line and no `cite warn` line for any of them.

   The dealer check in `cc-birds-list` ran each alternate in place of a pick, not beside it. With four birds per set, re-run it on the real profiles and record the decks dealt. Its tool is `/srv/critter-ai/agent-state/missions/cc-birds-list/tools/dealer-check.ts`; its imports point at the `cc-birds-list` worktree, so copy it into this mission's folder and repoint them.
2. **Each bird's range traced and loaded on the dev copy:** the 8 maps in `/srv/critter-ai/agent-state/data/birds/iucn-maps/` go through `docs/SHAPEFILE_BEST_PRACTICES.md#bird-ranges-traced-from-red-list-maps` steps 2–3 (legend, sidecar, trace, overlay read by eye, `load --target phaser_june_dev`). Every traced country is checked against the assessment's Country Occurrence list, by the country rule in Decision rules.
3. **The game with the new birds, played on the dev copy before Danby builds live:**
   - Before the PR: `ranges` once over every profile, with every profile it rewrote committed and its `notPresent` checked as the doc's step 4 says. Older animals can gain countries through the two-animal rule, in North America and in South America too: the Great Curassow (COL, ECU) and the Keel-billed Toucan (COL, VEN) reach it.
   - A rehearsal build of the branch on the dev copy is optional, and only under the doc's conditions (`docs/SHAPEFILE_BEST_PRACTICES.md`, the paragraph after step 9). This mission changes `citations.ts` (Goal 4), so expect them not to hold. If so, skip it and say why.
   - **After the merge, deploy and live smoke, in the release session:** build `main` into the dev copy (the doc's step 9, run before Danby's step 8 on purpose), then both refreshes. Then `content -- check`, which must give the new total playable (86 if no bird was left out), 0 errors and 0 warnings. Then a plain `npm run e2e:fresh` (CI's seed 7) and one North America round (`E2E_PLACE=continent:north-america`). Take a snapshot of the dev copy's four build tables first, using the trial's scripts: `/srv/critter-ai/agent-state/missions/cc-add-animal-trial/dev-snapshot.sql`, `dev-restore.sql` and `dev.sh`. If any of it fails, restore the snapshot and add a handoff item with the output. Update the doc's step order (step 9 may run straight after the deploy) in the PR.
4. **BirdLife as a source:** Danby has BirdLife's permission by email to use its data (H30, 2026-12-06).
   - Add a `birdlife` key to `db/content/sources.json`, with the tier `docs/CONTENT_SOURCES.md`'s source tiers give it, and record why.
   - Add it to `FULL_CITATION_KEYS` (`src/clueGame/citations.ts`), with its test. BirdLife's data terms, clause 6, require full acknowledgement and citation (`/srv/critter-ai/agent-state/missions/cc-birds-list/licences.md`).
   - Add its terms and Danby's permission to `CONTENT_LICENSE.md`.
   - In `docs/CONTENT_SOURCES.md#birds`, replace the "Held" row and text with the route the mission uses and its citation form.
5. **The live steps for Danby, ready to copy,** as one handoff item (Definition of done).

### Why

Danby wants birds in the game, and these are the first. The foundations and the list missions built the tracer, the range storage, the bird signs and names, and the source rules; none of them has run on a real bird profile yet. North America goes first because all 8 of its maps have a low tracer risk and its accounts are the deepest (`cc-birds-list` Summary). What this mission learns makes the Africa, Oceania, South America and Asia missions routine.

### Scope

In:
- New profiles `db/content/animals/79-…` onward, `db/content/citations.json`, `db/content/sources.json` (`birdlife` and any other new source a fact needs)
- Other profiles: only what `npm run content -- ranges` rewrites, and the `notPresent` entries those rewrites force
- `src/clueGame/citations.ts`: only `'birdlife'` added to `FULL_CITATION_KEYS`, with its test
- `src/clueGame/signs.ts`, `glossary.ts`, `speciesInfo.ts`, and their tests: only a sign, name or glossary entry these birds need, with every field the sign rules require
- `docs/CONTENT_SOURCES.md`, `docs/SHAPEFILE_BEST_PRACTICES.md`, `docs/research/birds-candidates.md`, `CONTENT_LICENSE.md`, `AGENTS.md`, `CONTEXT.md`; counts like "78 animals" in `src/site/` text
- The "live: pending H27" notes, now stale (H27 ran on live on 2026-12-06), in `docs/SHAPEFILE_BEST_PRACTICES.md`, `docs/DATABASE_SCHEMA.md`, `docs/DATABASE_ACCESS.md` and `db/schema.sql` comments (text only)
- The tracer (`scripts/trace-range.ts`, `scripts/trace/`, `VOCABULARY` in `scripts/trace/legend.ts`) and the pipeline (`scripts/content.ts`, `src/clueGame/profiles.ts` checks, `tests/`): only to fix what these birds show is broken, tests first. The accuracy thresholds stay frozen.
- The dev copy `phaser_june_dev`: `range_traced` loads, `ranges`, snapshots and restores, the post-merge build of `main`, both refreshes, `content -- check`
- Traces, sidecars and overlays in `/srv/critter-ai/agent-state/data/birds/traces/` and beside the PNGs
- Reading live through `critter-connect.env.local.read-only`

Out:
- **Any write to live `phaser_june`.** The live trace loads and the content build are Danby's (handoff item).
- The other continents' birds, and the 32 maps not yet downloaded (H28 stays open for them)
- Game rules: size bands, questions, the dealer, suspect picking, balance settings
- The 78 animals' traits, clues, facts and photos, except what `ranges` and `notPresent` require (list other problems you notice in the Summary)
- The owner decisions still open: swimming flightless birds, migrants, and making the views draw the same shape on every refresh
- Committing PNGs, sidecars, GeoJSON, overlays, or rows of the BirdLife or AVONET data (the repo is public)
- Getting past bot walls or logins: eBird species pages, Birds of the World (`docs/CONTENT_SOURCES.md#birds`)

### Definition of done

- **Baseline and final:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run e2e:fresh` against the dev copy (`CHROME_PATH=$HOME/.local/bin/chrome-nosandbox`), and the balance bot with `--places africa,asia,north-america,south-america`, each result recorded in the plan. The bot's output has only totals per place, and seeded rounds reshuffle when the pool changes. So:
  - the Africa and Asia rows must equal the baseline;
  - North and South America's rows change, and the Summary compares them;
  - a sets check like the trial's shows every older North and South America animal still in at least one suspect set.
- **Every database command** uses the dev-copy guard from the 2026-12-01 trial brief: load `critter-connect.env.local.dev-copy`, then check that `current_database()` is `phaser_june_dev`. Never `.env.local`. Never print a connection string or password.
- **Each traced bird:** its overlay looked at, its report kept, its countries matched against the Country Occurrence list, each difference handled by the country rule. A refused map is recorded with its refusal, never hand-edited to pass.
- **On the final commit before the PR:**
  - typecheck, lint and `npm test` exit 0;
  - `npm run e2e:fresh` passes against the dev copy;
  - `npm run content -- preview` gives no `PROBLEM` and no `cite warn` for the new birds;
  - `git diff --stat origin/main` touches only files Scope lists.

  The traced rows stay on dev: with no `species` row, they're invisible to CI until the post-merge build.
- **Artifacts** in `/srv/critter-ai/agent-state/missions/cc-birds-north-america/`:
  - for each bird: its sources and what each gave, its trace report and overlay path, and its country check;
  - the `ranges` diff over all profiles;
  - balance bot output before and after, and the sets check;
  - e2e reports;
  - the post-merge dev build's snapshot, build, check and e2e output.
- **Reviews:** the usual Fable, Astra and Gemini reviews. Content gets the same scrutiny as code: a reviewer checks a sample of every bird's traits against their cited pages.
- **Handoff:** one item in `/srv/critter-ai/handoff/critter-connect.md`, for after the deploy. Danby's steps, in order and ready to copy:
  1. A fresh dump with H27's exact command (`ssh root@play.critterconnect.org /opt/critter-connect/deploy/backup/pg-backup.sh`). Go on only after `backup ok: <file>`.
  2. `git checkout main && git pull --ff-only && npm ci`. The tracer needs `sharp`, which his WSL checkout may not have installed yet.
  3. For each bird, `scp critter-vps:/srv/critter-ai/agent-state/data/birds/traces/<base>.geojson .`, then `npm run trace -- load <base>.geojson --target phaser_june`. Do every load before the build, and list only the birds that were finished.
  4. `npm run content -- build`.
  5. Both refreshes, in H27's form: `./scripts/db -c "SET statement_timeout = 0" -c "REFRESH …"`.
  6. `npm run content -- check`, expecting the exact line the post-merge dev build gave.
  7. Play `/explore/?seed=1` and one North America round.
  8. If a load or the build refuses: stop and paste the output.

  WSL has the `critter-vps` alias; a bare IP fails there. Under a separate line, "After your reply (agents)", list what the control room runs then: the inputs check comparing live and dev `range_traced`, and closing the item.
- **The Summary contains:**
  - per bird: traced (yes or refused, and why), countries (with any "trace vs page" difference), the traits it got and from which source, and any bird left out;
  - which older animals' countries changed, and why;
  - the look-alike sets as dealt, and the balance before and after;
  - what the next bird missions should know: tracer behaviour on real bird maps, which routes paid off, what took longest, and any fix made to the docs or code;
  - BirdLife's route and citation as now written, and whether its terms ask for anything when bird profiles ship (its data terms, clause 7, ask for a copy of published products: say so for Danby);
  - that the owner needs the live loads and the production content build (the handoff item);
  - the mission's cost (`mission usage`).
- **Release:** critter-connect's release rules (merge, `deploy`, live smoke), then the post-merge dev build (Goal 3). The deploy ships before Danby's loads and build. Until then live keeps 78 animals, and nothing breaks: `citations.json` only gains entries, and the site counts profiles.

### Decision rules

- **Sourcing:** `docs/CONTENT_SOURCES.md` stays final, its `## Birds` section included. IUCN and BirdLife may be read and cited (Danby, 2026-11-06 for IUCN; 2026-12-06 for BirdLife, by email permission). Leave a trait out rather than guess. `size` only from a tier-2 account's stated mass, never AVONET.
- **Assessments:** each bird's assessment is the one in its PNG's name (`redList.url`; the tracer requires it). A BirdLife or Red List copy of an older assessment is a cross-check only (`docs/CONTENT_SOURCES.md`, Research access). If the PNG's assessment can't be read for a bird (Crossref has no DOI for the Amazon's `A180373727`), add a handoff item asking Danby to save its `/pdf` into `/srv/critter-ai/agent-state/data/birds/iucn-maps/`, and carry on with the other birds. If the PDF isn't there by the time the profiles are finished, leave that bird out.
- **Countries (H29 = a):** the trace's countries minus `notPresent`.
  - A country the trace gives and the assessment doesn't list goes into `notPresent` with status `uncertain`, and the PR lists it as "trace vs page". On a traced range, that difference is most likely a tracing error. Change `docs/CONTENT_SOURCES.md`'s "a country the map counts but the list doesn't name stays" to apply to IUCN polygons only.
  - A country the assessment lists and the trace misses is recorded.
  - Never hand-edit `range.countries`.
- **A bird left out:** only when its map is refused, its overlay is visibly wrong, `notPresent` would remove every country, it loses its anchor country, or too few traits can be sourced for it to deal a North America round. Finish the others, and record why and what would unblock it. There are no spares; don't bring in birds that aren't on the list. The expected counts drop in every check. If `ranges` already ran with it, run `ranges` again without it.
- **Order:** the six picks (condor, turkey, curassow, quail, magpie, amazon) first, the Sage Grouse and the Toucan last, so the session limit (60) can't cost a pick. Ids go in the order the profiles are finished.
- **Tracer problems:** a refusal stands. A bug these maps expose (not a threshold) may be fixed in Scope, tests first, then every earlier map is re-run and must give the same result as before. A new legend label is added to `VOCABULARY` with its IUCN codes.
- **Signs:** add a sign only with every field the sign rules require, and only if one of these birds needs it to split its set. Never stretch an existing sign's meaning, and keep to the "Not for birds as written" list.

### Notes

- **Maps:** all 8 are in `/srv/critter-ai/agent-state/data/birds/iucn-maps/` (Danby, 2026-12-06). The Yellow-naped Amazon's is `distribution-map-T22686342A180373727.png`, a newer assessment than the `…/118961453` in `birds-candidates.md`; update the doc's link. The other 7 match the doc.
- **Drafts already made:** `/srv/critter-ai/agent-state/missions/cc-birds-list/` has `birds-candidates.csv` (accounts, countries, tracer risk, sign quotes), `birds-draft.json` (the dealer-check drafts, built from accounts) and `s10-trait-brief.md`. Use them as a starting point, not checked data: verify every trait against its source.
- **BirdLife:** the copies fetched by `cc-birds-list` (live factsheets and Wayback) gave 27 of the list's country lists and about 30 habitat lists. Under H30 they may be used, but most are older assessments (Decision rules). The live factsheet's tables load by script; its JSON or a Wayback copy are both fine now. Record which route works.
- **Accounts for North America:** ADW full accounts for 5 of the 8; All About Birds via Wayback for the condor, quail, magpie and Sage Grouse; Wikipedia for all.
- **Tracer:** `cc-birds-foundations` Summary (`plans/2026-12-05-cc-birds-foundations.md`): placed 4 of 6 test maps at IoU 0.978–0.985; the scale-bar latitude fix (S12a) is in, so maps north of 37° work. The California Condor's map may show "Extant & Reintroduced (resident)"; that class is kept.
- **Live:** H27 ran on 2026-12-06, so `range_traced` and `range_polygons` exist on live (empty and 207 rows). `load --target phaser_june` works there.
- **Ids:** the last profile is 78; clue and fact ids are `species id × 100 + position`.
- No mission is running (2026-12-06).

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

From `f71860ca` (= `origin/main` `0777938d` + mission start), 2026-12-06 ~17:35 UTC, Node v24.21.0. `node_modules` installed by the runner; no migrations (schema baseline `db/schema.sql`). Worktree `.env.local` is NOT the dev copy, so every DB command runs through the guard `$A/dev.sh` (copied from the trial: loads `critter-connect.env.local.dev-copy`, asserts `critter_dev/phaser_june_dev`); live reads through `$A/live-ro.sh` (`critter_reader/phaser_june`). `A=/srv/critter-ai/agent-state/missions/cc-birds-north-america/`.

| Check | Command | Result | Output |
|---|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 | `baseline-typecheck.txt` |
| Lint | `npm run lint` | exit 0 (eslint + theme check) | `baseline-lint.txt` |
| Unit | `npm test` | exit 0, 325/325 pass, 67 s | `baseline-test.txt` |
| Balance bot | `node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america` | exit 0, 6 m 18 s; careful found / ★★★: africa (27, 21 sets) 99% / 91%, asia (17, 15 sets) 99% / 82%, north-america (13, 9 sets) 100% / 87%, south-america (15, 10 sets) 99% / 90% | `balance-before.txt` (final africa and asia rows must match it) |
| Deals | `balance-044.ts --deals --places north-america,south-america` | 19 sets (NA 9, SA 10), 19/19 decks tell all 5 apart, fingerprint `6287be60` | `deals-before.txt` |
| Sets check | `$A/tools/sets.sh sets north-america south-america` (trial's `sets.ts`, repointed here) | NA 13 animals, 13 seed animals with a set, 9 sets; SA 15, 15, 10 sets | `sets-before.txt` |
| E2E | `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $A/dev.sh npm run e2e:fresh` | exit 0, 1566/1566 checks, seed 7, 13 m 55 s | `baseline-e2e.txt`, artifact `e2e-baseline/` |

State (read-only queries):
- Dev copy `phaser_june_dev`: 78 species, 207 `iucn`, 0 `range_traced`, 207 `range_polygons`, `clue_match_ranges` 78, `clue_match_places` 5.
- Live `phaser_june` (read-only): 78 species, 207 `iucn`, 0 `range_traced`, 207 `range_polygons` (H27 applied).
- `iucn-maps/` holds all 8 NA PNGs (no sidecars yet) plus the foundations' 6 test maps (with sidecars). No assessment PDFs.
- Handoff: H29 and H30 (`done`, from cc-birds-list) picked up and closed; their answers are this brief's country rule and Goal 4. H28 stays open (other continents).
- Disk was 365 MB free (100%). Freed ~2.4 GB per the ops runbook's "Free disk" row: deleted `node_modules` in `moves-and-signs-design/mockups/app` and the raw `test-results/` folders of the finished critwire missions (`critwire-web-modernize`, `critwire-learn-full-results`), keeping every HTML report. Now 2.5 GB free (95%); keep artifacts small.

## Architecture

Read on `f6726fb8` (`origin/main` `0777938d` + mission start), 2026-12-06 ~18:15 UTC. Besides the code and docs, checked by: `npm run trace -- legend` on all 8 PNGs (no database, writes nothing); pixel measurements of the PNGs with `sharp` (read-only, in `/tmp`); one read-only query on the dev copy through `$A/dev.sh`; Crossref and Wayback CDX for the Amazon. Nothing else was written.

### Findings (ranked by impact)

**F1 · Critical · Three NA1 picks' maps are refused before tracing starts.** `trace -- legend` on the California Condor (`T22697636A181151405`), Ocellated Turkey (`T22679529A178204994`) and Great Curassow (`T22678521A178001922`) prints `unknown layout: page size (width=2208 height=3408)`. `checkTemplate` accepts only `PAGE = { width: 2208, height: 3360 }` (`scripts/trace/template.ts:6`, refusal at `:34`). The other five pass and print their ids and swatches. The cause, measured: on the three 3408 pages the map's citation wraps to two lines ("BirdLife International and Handbook of the Birds of the World (2016)" / "2000" or "2006"). That pushes the category bar and the world inset 48 px down, and nothing else moves:
- the frame passes the edge test at `FRAME`'s own coordinates (inside white ≤ 0.002, outside 1.000);
- swatch rows 1 and 2 read at y 2462 and 2518, as on the 3360 maps;
- the scale bar is dark at (202, 2131);
- the inset's top border is at y 2722, against 2674 on the 3360 maps.

This is a layout gap these maps expose, not an accuracy threshold (Decision rules, Tracer problems). Left alone, NA1 loses all three picks. `INSET` is read by `insetBox` (`template.ts:102-103`) and by `firstGuess` (`scripts/trace/georef.ts:109-110`), which turns the red box into the first guess. With the 3360 origin, a 3408 page's guess would land about 48 inset px, roughly 3,200 Mercator km, off. `readSwatches` also bounds its loop by the constant `PAGE.height` (`scripts/trace/legend.ts:160`). Fix: W1.

**F2 · High · The first bird profile turns `npm test` red in N5.** `tests/clueGame/birdNames.test.ts:80-86` asserts that no bird glossary term marks any clue or fact in `contentPool`, which means every profile. A bird's own generated clues contain those terms. Checked with the repo's `glossaryParts`: it marks `Aves` in "It's a bird (class Aves).", `Galliformes` in the order clue, and `Phasianidae` in the family clue. The test's stated intent is the non-bird text ("the 78's clue or fact text", `:9`). Fix (W2): scope N5 to species whose class isn't `AVES`.

**F3 · High · No documented route reads the Amazon's assessment yet, so check at the start, not at its turn.**
- Crossref (prefix 10.2305) lists only `t22686342a39047907` (2012), `a93107875` (2016) and `a118961453` (2017). There's no DOI for the PNG's `A180373727`, so route 5 can't give its `cite`.
- Wayback has no `/pdf` capture of it. It has 16 status-200 captures of the new-site page (2021-12 to 2025-08). The newest, `20250803215439`, is a shell with no assessment text; the others are unread.
- The old site's `details/22686342/0` captures date from 2016–2018, before this assessment.

The Decision rules ask Danby for the `/pdf` when it can't be read. He's asleep, so the ask has to go out in the first step unit (W0), together with the access check for the other seven, not when the Amazon's profile comes up (sixth).

**F4 · High · `npm test` is red by design between the first profile and `ranges`.** A profile has no `range` until `ranges` runs (Goal 3 says once, before the PR; `docs/SHAPEFILE_BEST_PRACTICES.md:55` expects this). Until then:
- `validatePool` warns `<bird>: no tagged Range clue` (`src/clueGame/validatePool.ts:89`), which fails `tests/clueGame/content.test.ts:14-20`;
- a rangeless bird still joins world play (`poolFor(…, null)` takes everyone, `src/clueGame/questionMatch.ts:164-166`), so the every-set check in `tests/clueGame/animalBoard.test.ts:48` can fail on its sets.

The verification must make exactly those failures expected and recognisable, so that a real failure in a profile session can't hide among them (W5–W12).

**F5 · Medium · The dealer check can't run on real profiles as written.** `/srv/critter-ai/agent-state/missions/cc-birds-list/tools/dealer-check.ts` has five problems:
- It imports by absolute paths into the `cc-birds-list` worktree (lines 8–14), which has `main`'s old code without this mission's changes.
- It reads synthetic drafts from `birds-draft.json`.
- It throws `draft id … is already taken` once the birds are real profiles in `db/content/animals/`.
- It stands each alternate in for its pick; the brief now wants four birds per set, side by side.
- It pads the registry with placeholder `birdlife`, `allaboutbirds` and `bow` rows.

Rewrite: W14 (Mission tools).

**F6 · Medium · The trial's snapshot and restore scripts write into the trial's folder.** `cc-add-animal-trial/dev-snapshot.sql`, `dev-restore.sql` and `dev-content-hash.sql` hard-code `/srv/critter-ai/agent-state/missions/cc-add-animal-trial/` for their CSVs, `content-hash.expr.sql` and `dev-content-before.txt`, and `\ir refresh.sql` resolves beside the script. Run in place, they'd overwrite the trial's evidence and restore from it. Copy all five scripts into `$A/tools/` and repoint every path (W14).

**F7 · Medium · `ranges` should change no older animal's countries, so the brief's COL/ECU/VEN example doesn't apply.**
- A country reaches an animal only when 2 or more animals' kept ranges meet `LEAST(5 % of the range, 5,000 km²)` there (`scripts/content.ts:71-73`). So an older animal can gain a country only if no profile holds that country today.
- Today's holders, out of the 78: COL 11, ECU 11, VEN 8, PAN 6, MEX 5, USA 5, HND, NIC and CRI 5 each, CAN 4, GTM and BLZ 3 each. The curassow and the toucan can't add COL, ECU or VEN to anyone.
- The only country on these birds' Country Occurrence lists (candidates CSV) that no profile holds is El Salvador (SLV). The only older range there is the giant anteater's 38 km², against a 5,000 km² line (read-only dev query).

Expected result: the `ranges` diff touches only the new profiles. If it changes an older profile, the likely cause is a stray trace pixel in a country nobody holds; investigate before committing. SLV itself appears only if 2 or more birds meet the line there (the Amazon, maybe the curassow). A bird alone in a country loses it under the same rule, and the country check records that as "dropped (two-animal rule)", not "missed by the trace".

**F8 · Medium · Two maps are riskier than "low".** The list graded tracer risk before any PNG existed (its Summary: "S20's tracer check had no list-bird PNGs"). From the frames:
- **Gambel's Quail:** a 500 km bar, like the Klipspringer (placed, 3.40 km/px) and the Tamandua (refused, 2.77 km/px). Most of its frame is open Pacific, with Hawaii (its purple `Extant & Introduced` class) in a corner.
- **Sage Grouse:** an inland frame. Its only references are the straight 49° N border and a sliver of Salish Sea coast. The Ili Pika refused for an inland frame.

Either may refuse, and the rule then leaves the bird out; the quail is a pick. Separately, the condor's frame stops near San Diego with no Baja California patch, so expect MEX to show as "listed, not traced".

**F9 · Medium · The H29 rule needs three definitions so all 8 birds get the same treatment.**
- (a) "The trace gives" a country: any overlap in the overlap query (`docs/SHAPEFILE_BEST_PRACTICES.md:167-175`), as the doc's `notPresent` rule already reads it. Not only `range.countries`, which also drops countries by the two-animal rule and the 5 % / 5,000 km² line.
- (b) "The assessment lists" a country: its Country Occurrence row is extant or probably extant, native or reintroduced, and resident (the map's kept classes). Any other row (vagrant, introduced, passage) counts as not listed. Extinct, possibly-extinct and presence-uncertain rows keep their own status in `notPresent`, as today.
- (c) `docs/CONTENT_SOURCES.md:26`'s "a country the map counts but the list doesn't name stays" applies to IUCN polygons only. On a traced range, such a country goes into `notPresent` as `uncertain`, and the PR lists it as "trace vs page" with its km².

**F10 · Medium · The post-merge North America E2E round vs "if any of it fails, restore".** The doc says the "a run sees …" coverage checks are tuned to CI's seed 7, so another place or seed can fail one with no bug (`docs/SHAPEFILE_BEST_PRACTICES.md:67`). Restoring dev for such a failure would leave dev behind `main`. No pre-merge E2E plays a bird either: the rehearsal conditions fail because this branch changes `src/clueGame/citations.ts`. So this round is the birds' first E2E. Settled in Release (below).

**F11 · Low · BirdLife's tier, citation and limits (Goal 4).**
- **Tier 1.** BirdLife International is the IUCN Red List Authority for birds. Every bird assessment is BirdLife's own ("BirdLife International. <year>. …"), and its factsheet republishes that assessment's text and classification tables. That is tier 1's use list (`docs/CONTENT_SOURCES.md:15`).
- **Limit 1, same assessment only.** A factsheet counts only when it shows the PNG's own assessment. Any other version, older or newer, is a cross-check only: the Decision rule says "older", and a newer one is just as far from `redList.url`.
- **Limit 2, `iucn` first.** Where the assessment page or PDF and the factsheet state the same fact, cite `iucn` (`sources.json` id 1: "First choice for every fact it covers").
- **No `size`.** It never comes from BirdLife; the brief allows only a tier-2 account's mass.
- **Citation.** `citeAs` is `{cite} Accessed {accessed}.`. `cite` is the factsheet's own recommended citation without its "Downloaded from … on …" tail, since the template's link and date replace it (as with IUCN's "Downloaded on"). That keeps the "(2026)" version that clause 6 asks for. `archive` when read from Wayback. No `license`: there's no CC licence, and its terms go in `CONTENT_LICENSE.md`.
- **Full-citation key.** Clause 6 makes it one, like the CC sources. The wording "a CC licence" at `docs/CONTENT_SOURCES.md:157` widens to "or terms that require citation".

**F12 · Low · Docs to change (text only).**
- **Step 9's header,** "after step 8" (`docs/SHAPEFILE_BEST_PRACTICES.md:65`), becomes "straight after step 6's deploy, before or after the owner's steps 7–8". Keep the step numbers, because the brief, H27 and the plans cite them. Say why: dev already holds every range the build needs (2b's copies, step 3's loads), and its `content -- check` line becomes the one step 8 must match. Dev may run ahead of live until the owner builds.
- **"Bird-specific notes"** (`:115-117`): the open owner question becomes H29 = a, with F9's definitions. Add the second page layout (F1).
- **"live: pending H27"** (H27 ran on live 2026-12-06):
  - `docs/SHAPEFILE_BEST_PRACTICES.md:21, 37, 38, 74, 80, 155, 167, 177, 184`;
  - `docs/DATABASE_SCHEMA.md:9, 17, 26–28, 172, 188, 193, 268, 270, 329–331, 347, 365, 367, 374, 463, 473`;
  - `docs/DATABASE_ACCESS.md:225`;
  - `db/schema.sql:24`.

  `range_traced`'s row counts become dev's loads, and live's 0 until the owner loads. The ERD files (`docs/schema/*`) also say "pending H27" but are outside Scope: leave them, make `DATABASE_SCHEMA.md:463, 473` say those labels predate H27's live run, and list the ERD in the Summary.
- **`docs/CONTENT_SOURCES.md`:** the BirdLife row (`:149`) and Research access entry (`:187`) get the route used; `:26` per F9(c); `:157` per F11. The Birds sign list (`:136`) gains any sign reused under W5–W12's rule.
- **`docs/research/birds-candidates.md:137`:** the Amazon's link becomes `…/22686342/180373727`. North America's outcome (traced or refused, the decks dealt) goes in its section.

**F13 · Low · `taxonomy.class` must be exactly `"Aves"`.** The website counts classes through `CLASS_NAMES` (`src/site/render.tsx:26`) and throws on any other spelling (`:44-45`), which would fail CI's `site:build`. The 78 use title-case Latin ("Mammalia").

**F14 · Low · Building `main` after the merge.** `content -- build` runs "on `main` …, never a branch" (steps 7 and 9). After `gh pr merge --merge`, `origin/main`'s tree equals the branch's unless `main` moved. Check `git diff --quiet origin/main HEAD -- db src scripts` and build in place if it's clean; otherwise build from a detached worktree, as the trial did (`git worktree add --detach /tmp/cc-main origin/main`, `node_modules` symlinked). Record the commit built.

**F15 · Low · The live inputs check after Danby's loads.** The doc's check (`docs/SHAPEFILE_BEST_PRACTICES.md:155-165`) diffs every `range_traced` row. A bird left out after its trace was loaded on dev (most likely the Amazon) keeps those staged rows on dev: they're invisible without a `species` row, and live won't have them. So the "After your reply (agents)" check compares the shipped ids only and lists dev's extra ids as expected.

**Checked and fine, no change needed:**
- **The pipeline handles a traced bird end to end:**
  - `checkProfile` holds `sources.iucn_range_traced` to `<redList.url>#geographic-range` (`src/clueGame/profiles.ts:345-346`);
  - `checkCitations` requires that page's entry with a `cite` (`:403`; `iucn_range_traced` is in `FULL_CITATION_KEYS`, `src/clueGame/citations.ts:28`);
  - range clues switch to the traced key (`profiles.ts:278`);
  - `ranges` and `build` refuse a credit that `range_traced` doesn't back (`scripts/content.ts:104-108, 161, 182-183`);
  - `trace` creates its `--out` folder (`scripts/trace-range.ts:197`).
- **Names and glossary:** all 8 birds' Red List orders and families have plain names and glossary entries (`src/clueGame/speciesInfo.ts:17-20, 44-51`; `glossary.ts:132-168`; listed in `birdNames.test.ts` N1–N2).
- **Signs:** every sign the drafts give these 8 is active, and `birdSigns.test.ts:44-51` (S2) already passes them on synthetic copies of these birds. No new sign is expected.
- **The bot's Africa and Asia rows:** suspects come from `poolFor(animals, place)`, and `makeBook` works per animal (`questionMatch.ts:157-167`). The birds' Country Occurrence puts them in North and South America only.
- **Site counts:** computed from the profiles (`render.tsx:41-50`). No "78" is hard-coded in `src/site/`, `AGENTS.md`, `CONTEXT.md` or `README.md`, so there's no count to edit.

### Target design

**Boundaries.**
- Code: two small test-first fixes (the tracer layout, N5's scope) and one registry change (`birdlife`).
- Everything else:
  - content: profiles, `citations.json`, `sources.json`;
  - data on the dev copy: trace loads, `ranges`, the post-merge build;
  - docs;
  - mission-only tools in `$A/tools/`, never committed.

Data flows one way:
1. PNG + sidecar → `trace` (GeoJSON, overlay and report in `/srv/critter-ai/agent-state/data/birds/traces/`).
2. `load` on dev → overlap query + the assessment's Country Occurrence → country check.
3. Profile (`redList`, `notPresent`, the traced credit) → `ranges` writes `range`.
4. Dealer check and bot → PR → merge and deploy → dev build from `main`.
5. Handoff → Danby loads the same GeoJSON on live and builds.

**Code, tests first.**
- **Tracer layout** (`scripts/trace/template.ts`, `georef.ts`, `legend.ts`; tests in `tests/trace/tracer.test.ts`, page helper in `tests/trace/synthetic.ts`):
  - `PAGE` takes the two measured heights, `[3360, 3408]`.
  - A pure query, `insetOf(page)`, returns `INSET` moved down by `page.height − 3360`; `insetBox` and `firstGuess` use it.
  - `readSwatches` bounds its loop by `page.height`.
  - Any other height still refuses. No threshold and no `FRAME`, `SWATCH` or `SCALE_*` constant changes.

  Failure modes, written first as a test:
  - A synthetic page with 48 white rows inserted between the legend and the inset passes `checkTemplate`, reads the same swatches, and gives the same first guess as the 3360 page.
  - The same 48 rows inserted above the frame still refuse (frame edge).
  - Heights 3361 and 3456 still refuse (page size).
- **N5** (`tests/clueGame/birdNames.test.ts`): reads only the clue and fact text of species whose class isn't `AVES`. Its header says "the non-bird animals".
- **`birdlife`** (`src/clueGame/citations.ts`, `tests/clueGame/citations.test.ts`): a new test F19, failure modes first.
  - (a) A `birdlife` page with an entry but no `cite` is a `checkCitations` error, `no full birdlife citation for <url> (missing cite)`. The test uses the real registry (`sources` from `contentPool`), so it fails until both the `sources.json` row and the key exist.
  - (b) With a `cite`, `renderCitation` gives `<cite> Accessed <d Mon yyyy>.` with a null licence.

  Then `FULL_CITATION_KEYS` becomes `['amphibiaweb', 'wikipedia', 'iucn_range_traced', 'birdlife']`.
- **Anything else** (a sign, a glossary word, a new `VOCABULARY` label added as a row of `tracer.test.ts` L9 first): only when a bird needs it, test first, within Scope.

**Content.**
- **`sources.json` id 19:** `{ "key": "birdlife", "tier": 1, "name": "BirdLife International Data Zone", "url": "https://datazone.birdlife.org", "notes": <F11's two limits, one sentence each>, "citeAs": "{cite} Accessed {accessed}." }`.
- **Profiles** `79-<slug>.json` onward, ids in the order finished:
  - `taxonomy`: the Red List's, with `class: "Aves"`;
  - `iucnId` and `redList.url`: from the PNG name; `sources.iucn` = `redList.url`;
  - `sources.iucn_range_traced` = `<redList.url>#geographic-range`, with the `citations.json` entry `{ "accessed": "2026-12-06", "cite": <the sidecar's citation, verbatim> }` (2026-12-06 is the download date);
  - `redList.notPresent`: by F9;
  - traits: by `docs/CONTENT_SOURCES.md#birds`;
  - photo: the candidates CSV's checked Commons file, set by hand (500 px thumb) and looked at.

  Every cited page's `citations.json` entry goes in the same commit as the profile.
- **`CONTENT_LICENSE.md`:** a `birdlife` row: no CC licence; BirdLife's data terms (https://datazone.birdlife.org/terms-and-conditions#data-terms-of-use), clauses 6, 7, 9 and 11 quoted as in `cc-birds-list/licences.md`; the permission is Danby's email from BirdLife, 2026-12-06 (H30). No handoff for the email's text: H30 asks for one only "if the wording or a date is needed", and the date is known.

**Mission tools** (`$A/tools/`, never committed).
- **`ts.sh <tool.ts> [args]`:** `sets.sh`'s esbuild bundling (the worktree's `tsconfig`, `@/` imports), generalised so `sets.ts` and the dealer check share one runner.
- **`dealer-check.ts`:** the list's tool with `@/` imports.
  - Birds: profiles whose `taxonomy.class` is `Aves`. Pool: every profile. No drafts, no alternates, no placeholder registry rows.
  - Output per bird, for each of its continents and for world play: the set, the deck and the witness notes.
  - PASS: a set on every continent the bird has.
- **Snapshot scripts:** `dev-snapshot.sql`, `dev-restore.sql`, `dev-content-hash.sql`, `content-hash.expr.sql` and `refresh.sql`, the trial's, with every path repointed to `$A` (F6).

**Units of work.** One per session. Each leaves typecheck and lint green and puts its artifacts in `$A`. Every DB command goes through `$A/dev.sh` or `$A/live-ro.sh`.

- **W0 · Assessment access (research, no repo change).** For each bird, in the brief's order:
  - The PNG's assessment through `docs/CONTENT_SOURCES.md#research-access` routes 2–5: new-site captures whose text has both "Geographic Range" and the citation `e.T<id>A<assessment>`, then `/pdf`, then the Crossref `cite`.
  - Then BirdLife: the live factsheet's JSON if its static page names the endpoint, else Wayback copies of the old `/text` and `/details` pages, requests at least 5 s apart. Record which route works. A factsheet counts only if it shows the PNG's assessment (F11).
  - Record per bird in `$A/birds/<sis>-<slug>.md`: each route's result, the citation line, category, year, trend, elevation, the habitat table and the full Country Occurrence table.
  - For every bird whose PNG assessment no route reads (expected: the Amazon), one handoff item, H31, asking Danby to save `https://www.iucnredlist.org/species/<id>/<assessment>/pdf` into `iucn-maps/`, with `Blocks:` naming that bird's profile.
- **W1 · Tracer layout fix (code).**
  1. Before the fix, trace the 6 foundations maps that have sidecars into `/tmp/trace-before` (dev guard; no load).
  2. Tests first (above), then the fix.
  3. Trace the same 6 into `/tmp/trace-after`. Every report line except timing and memory, and every GeoJSON geometry, must be identical, and the two refusals unchanged (`$A/tracer-regression.txt`).
  4. `legend` on all 8 NA PNGs: no page-size refusal. `npm test` green.
- **W2 · N5 and the BirdLife registry (code + content).** N5's scope; F19 first, then the `sources.json` row and the key; the `CONTENT_LICENSE.md` row. `npm test` green. This lands before any profile cites `birdlife` (`docs/CONTENT_SOURCES.md:157`).
- **W3–W4 · Traces (dev data, no repo change).** In the brief's order, about four maps a session. For each map:
  1. `legend`.
  2. Write the sidecar: crop and read the labels, the scale bar and the citation (a wrapped citation's two lines joined with one space).
  3. `trace --out /srv/critter-ai/agent-state/data/birds/traces`.
  4. Read the overlay (Read tool) for fit and specks.
  5. `load --target phaser_june_dev`.
  6. Run the overlap query.
  7. Do the country check against W0's table, by F9: per country its code, km², whether it passes the 5 % / 5,000 km² line, its Country Occurrence row, and the action (keep, `notPresent uncertain`, its own status, or recorded as missed).

  The Amazon is traced and loaded either way; its check waits for its assessment.
  - A refusal: keep `<base>.refused.txt`, record it, and leave the bird out. Use `--center` only when the refusal is `georef: no inset box`.
  - A tracer bug (not a threshold): stop, fix it test first in its own unit, re-run every map traced so far (same results), then go on.
  - Record the report and overlay paths and the check in `$A/birds/<sis>-<slug>.md`.
- **W5–W12 · One bird per session (content).**
  - **Order:** condor, turkey, curassow, quail, magpie, Amazon, Sage Grouse, toucan, skipping any refused or left-out bird. The Amazon waits on H31 until the last other profile is done; if the PDF still isn't there, it's left out.
  - **Sources, in order:**
    1. the assessment (W0);
    2. BirdLife (same assessment only);
    3. ADW (`curl`, at least 8 s apart);
    4. All About Birds via Wayback (condor, quail, magpie, Sage Grouse);
    5. tier 3 where it fills a gap (`government`, e.g. USFWS for the condor and Sage Grouse; `sdzwa`);
    6. Wikipedia last, checked against its cited source.

    The list's drafts and `source-trials/` extracts are leads only.
  - **Record:** every trait, clue and fact in the bird's file, with its value, source key, page (and archive) and a quote of at most 25 words, so a reviewer can check a sample without fetching anything.
  - **Signs:** an active sign that isn't on the "Not for birds as written" list (`docs/CONTENT_SOURCES.md:137`) may be used only when its meaning, witness, `implies` and `denies` all hold for the bird (e.g. `scavenger` for the condor). Record it for the doc's list.
  - **Verification:**
    - `content -- preview "<name>"` prints no `PROBLEM` and no `cite warn`; typecheck and lint pass.
    - `npm test` may fail only in `content.test.ts` "every profile is complete…", with exactly the `<bird>: no tagged Range clue` lines for the birds profiled so far, plus any `animalBoard.test.ts` every-set failure whose set holds one of them. Any other failure is real.
  - **Cleanup:** raw pages are deleted once their text is extracted (`python3 -I`).
- **W13 · `ranges`, once (content + dev read).**
  1. Off-peak: `$A/dev.sh npm run content -- ranges` → `$A/ranges-run.txt`.
  2. The commit's diff → `$A/ranges-diff.patch`. Expected: only the new profiles change (F7).
  3. For every country code the diff adds to any profile, do step 4's Country Occurrence reading (F9). Any `notPresent` edits go in the same commit.
  4. `npm test` must now be green, and `preview` clean for every bird.

  A bird left out after this: remove its profile and run `ranges` again (Decision rules).
- **W14 · Deals, balance, sets, seed (analysis).** Outputs:
  - the dealer check → `$A/dealer-check.txt`;
  - the bot with `--places africa,asia,north-america,south-america` → `$A/balance-after.txt`, whose Africa and Asia rows must equal `balance-before.txt`;
  - `--deals --places north-america,south-america` → `$A/deals-after.txt`;
  - `sets north-america south-america` → `$A/sets-after.txt`: every older NA and SA animal is still in a set;
  - `seeds north-america <bird id>` and `replay` → the NA E2E seed whose four rounds have the most birds as mysteries (`$A/seeds-na.txt`).

  Also copy and repoint the snapshot scripts now (F6), so the release session only runs them.
- **W15 · Docs.** F11's and F12's edits. `AGENTS.md`'s Birds line says the first birds are in the game.
- **W16 · Final Verification:** the Definition of done's list. The E2E runs against the dev copy, which has no bird species yet, so it proves the branch's code against `main`'s content. Artifact: `$A/e2e-final/`.
- **Code review(s) and their fixes.**
- **Release (one session).**
  1. critter-connect's release rules: rebase, Verification, PR, CI `check`, merge, `deploy critter-connect`, live smoke (including `version.txt` = the merge commit).
  2. The post-merge dev build (F14):
     1. snapshot: `dev-snapshot.sql`, then `dev-content-hash.sql` → `dev-content-before.txt`;
     2. restore dry run: `dev-restore.sql` must print "restore verified";
     3. `content -- build`;
     4. `./scripts/db -1 -f $A/tools/refresh.sql`;
     5. `content -- check`: expect `Pool: 86 playable of 86 species, …` if no bird was left out, and 0 errors, 0 warnings;
     6. `e2e:fresh` (seed 7), then the NA round: `E2E_PLACE=continent:north-america E2E_SEED=<W14's seed>`.
  3. What counts as failure (settles F10):
     - Any failure in the build, a refresh, the check or the seed-7 run, or an invariant failure or crash in the NA round: restore, add a handoff item with the output, and write no H32.
     - A failed "a run sees …" coverage check in the NA round alone is read and recorded, not restored, because the doc defines such a miss on another place or seed as no bug.
  4. **H32:** the brief's eight steps, the exact `content -- check` line, and the shipped birds' GeoJSON bases. Under "After your reply (agents)": the inputs check on the shipped ids (F15).

  Artifacts: `$A/postmerge-*.txt` and `$A/e2e-postmerge/`.

**Disk** (2.5 GB free).
- Each map leaves about 250 KB of overlay and 100 KB of GeoJSON.
- Keep text extracts only. Raw HTML and PDFs are deleted once extracted, except a PDF the owner saves into `iucn-maps/`.
- The snapshot CSVs are a few MB.
- E2E folders: `e2e-baseline/` (15 MB), the latest intermediate, and `e2e-final/` / `e2e-postmerge/`. Delete the worktree's `e2e-artifacts/<run>/` after copying it.
- `/tmp/trace-before` and `/tmp/trace-after` are deleted after W1.

**Sessions.** W0–W16 come to about 18–20 units. With the remaining stages (6), the code review (1–2) and the release (1), that's about 30 of the 60. W3–W4 and W5–W12 keep the brief's bird order, so if the limit bites, the alternates go first.

### Rejected alternatives
- **Leave the three 3408 maps refused:** drops all of NA1's picks over a layout gap, not an accuracy limit.
- **Crop or re-save those PNGs to 3360:** that hand-edits the input, which the refusal rule forbids.
- **Find the inset by scanning for its border:** that's guessing the layout. Two measured layouts are simpler and keep "never guesses where the map is".
- **Run `ranges` after each profile to keep `npm test` green:** the brief says once. Each run is about 2 minutes of PostGIS on the Postgres that serves live, and the older-animal diff is meant to be read once.
- **Keep profiles outside the repo until `ranges`:** loses the per-session commit and push, and `preview` reads only `db/content/animals/`.
- **BirdLife as tier 3 (`ngo`):** it's the Red List Authority. Tier 3 would rank ADW's account above the assessment's own text.
- **Cite habitats or countries to `birdlife`:** they're template clues that cite `iucn`, which is the same assessment.
- **`size` from a factsheet's mass:** the brief allows only a tier-2 account's.
- **A pre-merge rehearsal build:** its conditions fail because `src/clueGame/citations.ts` changes. Skip it, and the PR says why.
- **Run the trial's snapshot scripts in place:** they'd overwrite the trial's evidence (F6).
- **One handoff item per missing PDF:** a single item listing every unreadable assessment is enough.
- **Delete a left-out bird's dev trace rows:** no tool does it, the rows are invisible without a `species` row, and the next mission can reuse them.

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Release 2.1 (F6, W14): the dev snapshot can be overwritten after the build, and then "restore" restores the birds.**
   - Evidence: `dev-snapshot.sql` rewrites its four CSVs on every run, and `dev-content-before.txt` is a shell redirect of `dev-content-hash.sql` (the trial's scripts; the repointed copies behave the same). Nothing stops a second run.
   - How it happens: about 30 minutes of E2E follow `content -- build`. If that session is cut off (usage limit, crash), the next one starts the Release unit again at "snapshot". It saves the 86-species state, and the dry run passes against itself. A later failure then "restores" to the built state, so the brief's failure rule (Goal 3) does nothing, with no error. `~/.claude/CLAUDE.md` step 1 only recovers git state.
   - Fix: make the snapshot write-once (the wrapper refuses if `$A` already holds the snapshot CSVs or the hash file). Before building, check the snapshot holds the pre-build count (78 species). Write each finished sub-step (merged, deployed, snapshot, dry run, built, refreshed, checked, each E2E) to `## Release` or a state file in `$A` before the next starts, so a resumed session continues from there.
2. **W5–W12 Verification (F4): the allowed-failure list is wrong.**
   - Evidence: a rangeless bird gives two warnings, `src/clueGame/validatePool.ts:89` "no tagged Range clue" and `:90` "no Range clue or fact (every profile needs one)". Reproduced on a copy of the repo in `/tmp` with one rangeless Aves profile added: `npm test` 323/325, failing only N5 and `content.test.ts`, the latter with both lines. With a `range` added: 324/325, only N5 (so F2 and F4 are otherwise right).
   - As written ("exactly the `no tagged Range clue` lines … Any other failure is real"), every profile session trips its own rule. Name both lines; the second appears unless the bird has its own clue or fact in the Range colour.

MISSED:
1. **F8 misreads the condor's map.**
   - The frame runs about 270 px (roughly 300 km) south of the border at Tijuana, and it has an `Extant (resident)` patch in Baja California: 402 ochre px at page x 1291–1309, y 2128–2161, roughly 600 km².
   - So expect MEX in the overlap query but under `ranges`' 5,000 km² line: record it as "traced, dropped by the line", not "listed, not traced".
   - Its legend is `Extant (resident)` plus a hatched `Possibly Extinct` that runs from Vancouver to Baja, not "Extant & Reintroduced". The Sage Grouse's legend is the same pair, and the quail's second row is `Extant & Introduced (resident)`. All three labels are in `VOCABULARY`.
2. **F11's Limit 1 has no test.** "A factsheet counts only when it shows the PNG's own assessment", but the design doesn't say how a session tells. As far as I know a BirdLife factsheet prints no Red List assessment id (not checked here: no fetch). Define the test, for example: its last-assessment year and category equal the PNG assessment's citation year and category, and a Wayback copy was captured after that assessment was published. Also say whether a same-assessment factsheet counts as "reading the assessment" for the leave-out rule, or only adds to an assessment already read. Without both, the eight sessions will judge differently, and a wrong call breaks the brief's Assessments rule.

SHOULD-CONSIDER:
1. F10's exception departs from the brief's "if any of it fails, restore". Record it under Decisions, widen it to every end-of-run coverage check (`scripts/e2e.mjs:2176-2192`: "was found and shot", "checked at least once", "a run sees"), and put any miss with its output in H32, so the owner sees it before building live.
2. W1: P8 in `tests/trace/primitives.test.ts:304-333` already holds the page-size cases (`PAGE.height + 8`) and needs the new `PAGE` shape; add the new failure modes there. One cheap extra template check would refuse a 3408 page of another cause as "unknown layout" instead of at georef: the inset's border rows at `insetOf(page).y − 4` (measured dark at y 2674–2677 on seven 3360 pages and 2722–2725 on the three 3408 pages).
3. W0: read the BirdLife copies `cc-birds-list` already holds (`source-trials/birdlife*/`) before any new fetch. datazone's robots.txt still names AI agents (`cc-birds-list/licences.md`), so keep new fetches few, and have W15's doc text say the permission is the owner's (H30).
4. The brief's content review ("a sample of every bird's traits against their cited pages") has no owner in the units. Name it in the code-review unit, and keep the page text extracts in `$A/birds/` until it's done: the 25-word quotes are the author's own transcription.
5. Before the merge (W16), run one `E2E_PLACE=continent:north-america` round on today's 13 animals. Plain seed 7 plays Africa, the continent with the most animals (`scripts/e2e.mjs:468-470`), so no run before the merge shows which coverage checks North America misses without birds.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. Make the pre-build dev snapshot write-once and run every restore in one transaction. A restarted release can overwrite the 78-species snapshot with the new state. The restore script deletes all four tables’ contents before reloading them, so an interrupted restore without `-1` can also leave dev partially empty.
2. Require each shipped bird to retain a documented North American anchor after `ranges` and `notPresent`, and to deal a North America round. W14 checks only the continents the finished profile retains. A curassow or toucan that loses North America could pass on South America alone.
3. Cover BirdLife pages used only for traits. `checkCitations` skips traits, so adding `birdlife` to `FULL_CITATION_KEYS` still permits a trait-only source to ship without full acknowledgement. Require each such page to have a validated citation visible in the game.
4. Tie the dev build and owner handoff to the deployed content revision. F14 and the later WSL `git pull` can select different revisions of `main`. Verify that the profiles, citations, and source registry match the deployed revision before either database build.
5. Honor Goal 3’s rollback rule. Release step 3 permits a failed North America E2E to proceed to handoff. Select a seed that plays a shipped bird and passes the required checks, or restore dev and report the failure.

SHOULD-CONSIDER:

1. Compare refreshed globe membership with game-pool membership for each shipped bird. The globe derives continents from polygon area, while the dealer derives them from retained countries.
2. Require the exact assessment ID when accepting a BirdLife factsheet as evidence. An amendment can retain the same year and category.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Serialize Release step 2 against `main`'s post-merge CI `e2e` run on shared `phaser_june_dev`.** Merging the PR in Release step 1 (`plans/2026-12-06-cc-birds-north-america.md:380`) triggers GitHub Actions `push` on `main` (`.github/workflows/ci.yml:3-5`), whose `e2e` job runs `npm run e2e:fresh` against `phaser_june_dev` (`.github/workflows/ci.yml:62-75`). Running Release step 2 (`plans/2026-12-06-cc-birds-north-america.md:381-387`) straight after deploy mutates `phaser_june_dev` (`dev-restore.sql`, `content -- build`, `refresh.sql`) while CI `e2e` is still reading it; because `scripts/content.ts:179-192` commits `species`/clues/facts before `refresh.sql` updates `clue_match_places` and `clue_match_ranges`, concurrent reads across reloads (`scripts/e2e.mjs:466,757,2553`) can hit a mixed 78/86 pool/places state and turn `main` CI red. Wait for `main`'s post-merge `e2e` workflow to complete (and verify no other CI run is using `phaser_june_dev`) before starting Release step 2.

SHOULD-CONSIDER:
1. **Stage H32's live GeoJSON loads outside the git worktree (`/tmp/`) and delete after loading.** H32 step 3 (`plans/2026-12-06-cc-birds-north-america.md:89,391`, `docs/SHAPEFILE_BEST_PRACTICES.md:108`) copies IUCN-derived `<base>.geojson` into `.`, but `.gitignore:1-66` does not ignore `*.geojson`. `scripts/trace-range.ts:433-436` accepts any `.geojson` path, so staging in `/tmp/` avoids accidental commits of non-redistributable polygons (`CONTENT_LICENSE.md:28`) to the public repo.
2. **Avoid session-level `SET` through PgBouncer in H32 step 5.** `./scripts/db -c "SET statement_timeout = 0" -c "REFRESH …"` (`plans/2026-12-06-cc-birds-north-america.md:91,391`) executes two separate transactions without `-1` (`scripts/db:65-73`), violating `docs/DATABASE_ACCESS.md:217-218` under PgBouncer transaction pooling (leaks `SET` to the pooled backend and is not guaranteed to apply to `REFRESH`). Use `-1` with `SET LOCAL statement_timeout = 0` (matching `docs/SHAPEFILE_BEST_PRACTICES.md:65` and `refresh.sql`).
3. **Keep `sources.birdlife` on the human factsheet URL and settle Yellow-billed Magpie's `scientificName` before shipping.** If W0 fetches a BirdLife JSON endpoint (`plans/2026-12-06-cc-birds-north-america.md:322`), key `sources.birdlife` / `citations.json` on the human-readable factsheet page (`src/components/clueGame/FactsWithSources.tsx:89` renders `citation.url` to players). Also resolve `Pica nuttalli` (`plans/2026-12-06-cc-birds-north-america.md:20`) vs `Pica nutalli` (`docs/research/birds-candidates.md:136`, `docs/CONTENT_SOURCES.md:153`) up front, because `species.scientificName` is the permanent `localStorage` Field Journal key (`src/components/clueGame/JournalSheet.tsx:22`).
4. **Guard `insetOf(page)` on invalid heights and verify `rangeCredit` in the post-merge NA E2E.** Having `insetOf` refuse heights outside `PAGE.heights` prevents silent out-of-bounds pixel reads if `insetBox` or `firstGuess` (`scripts/trace/georef.ts:105-110`) is called without `checkTemplate`. Also explicitly check `rangeCredit` (`src/components/clueGame/JournalSheet.tsx:72`, `src/clueGame/pool.ts:140-144`) in the post-merge NA E2E artifact, since `scripts/e2e.mjs:398-410` only checks `FactsWithSources` and never asserts traced-range map credits.
5. **Run `npm run site:build` and `npm run build` in W16, and clean up `docs/DATABASE_SCHEMA.md:402` in W15.** CI's `check` job runs both builds (`.github/workflows/ci.yml:36,55`, where `src/site/render.tsx:44-45` validates `CLASS_NAMES`), and `docs/DATABASE_SCHEMA.md:402` has a remaining "dev only until H27" paragraph omitted from F12 (`plans/2026-12-06-cc-birds-north-america.md:235`).

## Revision notes

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-12-06 18:00 UTC · Baseline: typecheck/lint 0, test 325/325, E2E 1566/1566 (seed 7), bot 4 places + deals + sets recorded; H29/H30 closed; freed 2.4 GB disk (finished missions' node_modules/test-results).
- 2026-12-06 18:16 UTC · Architecture: architect wrote findings F1–F15 and target design W0–W16; read-only checks (trace legend on 8 PNGs: condor/turkey/curassow refused, page height 3408 layout gap; N5 bird-glossary test will break on first bird; Amazon assessment unreadable, handoff ask first). No code changed.
- 2026-12-06 18:32 UTC · Fable review: APPROVE_WITH_CHANGES, 2 MUST-FIX (release snapshot write-once; rangeless bird gives 2 validatePool warnings), 2 missed, 5 SHOULD-CONSIDER. Plan only.
- 2026-12-06 18:34 UTC · Astra review: APPROVE_WITH_CHANGES, 5 MUST-FIX (write-once snapshot + one-transaction restore; NA anchor per bird; BirdLife trait-only citations; pin content revision for builds; failed NA E2E must not proceed), 2 SHOULD-CONSIDER. Plan only.
- 2026-12-06 18:48 UTC · Gemini review: APPROVE_WITH_CHANGES, 1 MUST-FIX (wait for main post-merge CI e2e before mutating phaser_june_dev in Release step 2), 5 SHOULD-CONSIDER. Plan only.

## Summary
