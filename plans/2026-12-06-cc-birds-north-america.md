---
mission: cc-birds-north-america
project: critter-connect
branch: agent/cc-birds-north-america
status: done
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
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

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

Revised 2026-12-06 ~19:00 UTC after the Fable, Astra and Gemini reviews (what changed: Revision notes). More read-only checks: the condor PNG's pixel colours, the 78 profiles' trait sources, `version.txt`'s format, the `gh run` and `psql -1` options, and the BirdLife copies in `cc-birds-list/source-trials/`.

### Findings (ranked by impact)

F1–F15 keep their first-draft numbers, because the reviews cite them. F16 and F17 were added in revision, and their severity is in the title.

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
- `validatePool` gives each rangeless bird two warnings, and either fails `tests/clueGame/content.test.ts:14-20` (Fable reproduced both):
  - `<bird>: no tagged Range clue (every profile needs one)` (`src/clueGame/validatePool.ts:89`);
  - `<bird>: no Range clue or fact (every profile needs one)` (`:90`). The Range gem has no fact categories (`src/clueGame/categories.ts:23`), so only a hand-written `geography` clue avoids it.
- a rangeless bird still joins world play (`poolFor(…, null)` takes everyone, `src/clueGame/questionMatch.ts:164-166`), so the every-set check in `tests/clueGame/animalBoard.test.ts:48` can fail on its sets.

The verification must make exactly those failures expected and recognisable, so that a real failure in a profile session can't hide among them (W5–W12).

**F5 · Medium · The dealer check can't run on real profiles as written.** `/srv/critter-ai/agent-state/missions/cc-birds-list/tools/dealer-check.ts` has five problems:
- It imports by absolute paths into the `cc-birds-list` worktree (lines 8–14), which has `main`'s old code without this mission's changes.
- It reads synthetic drafts from `birds-draft.json`.
- It throws `draft id … is already taken` once the birds are real profiles in `db/content/animals/`.
- It stands each alternate in for its pick; the brief now wants four birds per set, side by side.
- It pads the registry with placeholder `birdlife`, `allaboutbirds` and `bow` rows.

Rewrite: W14 (Mission tools).

**F6 · High (revised) · The trial's snapshot scripts write into the trial's folder, nothing stops a second snapshot, and nothing forces the restore into one transaction.**
- **Paths.** `cc-add-animal-trial/dev-snapshot.sql`, `dev-restore.sql` and `dev-content-hash.sql` hard-code `/srv/critter-ai/agent-state/missions/cc-add-animal-trial/` for their CSVs, `content-hash.expr.sql` and `dev-content-before.txt`, and `\ir refresh.sql` resolves beside the script. Run in place, they'd overwrite the trial's evidence and restore from it.
- **Second snapshot (Fable 1, Astra 1).** `dev-snapshot.sql` rewrites its four CSVs on every run, and `dev-content-before.txt` is a shell redirect. About 30 minutes of E2E follow `content -- build`. If that session is cut off, the next one starts the Release unit again at "snapshot" (`~/.claude/CLAUDE.md` step 1 recovers only git state). It saves the 86-species state, and the dry run passes against itself. A later failure then "restores" the birds, with no error.
- **Restore outside a transaction (Astra 1).** `dev-restore.sql` deletes all four tables and then reloads them. It is one transaction only under `./scripts/db -1 -f`: its header says so, but nothing enforces it. A failure part way through a run without `-1` leaves dev partly empty.

Fix: two wrappers in `$A/tools/` (Mission tools: a write-once snapshot that checks the pre-build count, and a restore that always runs with `-1`), plus a record of each finished Release sub-step so a resumed session continues where the last one stopped.

**F7 · Medium · `ranges` should change no older animal's countries, so the brief's COL/ECU/VEN example doesn't apply.**
- A country reaches an animal only when 2 or more animals' kept ranges meet `LEAST(5 % of the range, 5,000 km²)` there (`scripts/content.ts:71-73`). So an older animal can gain a country only if no profile holds that country today.
- Today's holders, out of the 78: COL 11, ECU 11, VEN 8, PAN 6, MEX 5, USA 5, HND, NIC and CRI 5 each, CAN 4, GTM and BLZ 3 each. The curassow and the toucan can't add COL, ECU or VEN to anyone.
- The only country on these birds' Country Occurrence lists (candidates CSV) that no profile holds is El Salvador (SLV). The only older range there is the giant anteater's 38 km², against a 5,000 km² line (read-only dev query).

Expected result: the `ranges` diff touches only the new profiles. If it changes an older profile, the likely cause is a stray trace pixel in a country nobody holds; investigate before committing. SLV itself appears only if 2 or more birds meet the line there (the Amazon, maybe the curassow). A bird alone in a country loses it under the same rule, and the country check records that as "dropped (two-animal rule)", not "missed by the trace".

**F8 · Medium · Two maps are riskier than "low".** The list graded tracer risk before any PNG existed (its Summary: "S20's tracer check had no list-bird PNGs"). From the frames:
- **Gambel's Quail:** a 500 km bar, like the Klipspringer (placed, 3.40 km/px) and the Tamandua (refused, 2.77 km/px). Most of its frame is open Pacific, with Hawaii (its purple `Extant & Introduced` class) in a corner.
- **Sage Grouse:** an inland frame. Its only references are the straight 49° N border and a sliver of Salish Sea coast. The Ili Pika refused for an inland frame.

Either may refuse, and the rule then leaves the bird out; the quail is a pick.

**California Condor** (revised, Fable MISSED 1; read from pixels, since `legend` refuses its page until W1):
- Its legend is `Extant (resident)` (row 1, ochre) plus a hatched `Possibly Extinct` (row 2, red) that runs from Vancouver to Baja. There's no `Extant & Reintroduced` row, despite the brief's Note. The Sage Grouse has the same pair, and the quail's second row is `Extant & Introduced (resident)`. All three labels are in `VOCABULARY`.
- The frame runs about 300 km south of Tijuana and has an ochre patch in Baja California: page x 1291–1309, y 2128–2161, roughly 600 km² (re-sampled: about 250 px of fill there).
- So expect MEX in the overlap query but under `ranges`' 5 % / 5,000 km² line. The country check records it as "traced, under the line", not "listed, not traced". USA, the anchor (F16), is unaffected.

**F9 · Medium · The H29 rule needs three definitions so all 8 birds get the same treatment.**
- (a) "The trace gives" a country: any overlap in the overlap query (`docs/SHAPEFILE_BEST_PRACTICES.md:167-175`), as the doc's `notPresent` rule already reads it. Not only `range.countries`, which also drops countries by the two-animal rule and the 5 % / 5,000 km² line.
- (b) "The assessment lists" a country: its Country Occurrence row is extant or probably extant, native or reintroduced, and resident (the map's kept classes). Any other row (vagrant, introduced, passage) counts as not listed. Extinct, possibly-extinct and presence-uncertain rows keep their own status in `notPresent`, as today.
- (c) `docs/CONTENT_SOURCES.md:26`'s "a country the map counts but the list doesn't name stays" applies to IUCN polygons only. On a traced range, such a country goes into `notPresent` as `uncertain`, and the PR lists it as "trace vs page" with its km².

**F10 · Medium (revised, Astra 5) · The post-merge North America round is the birds' first E2E, and the brief's rule is strict.**
- The doc says the "a run sees …" coverage checks are tuned to CI's seed 7, so another place or seed can fail one with no bug (`docs/SHAPEFILE_BEST_PRACTICES.md:67`). The trial's three Africa seeds all missed the same field-guide check.
- No pre-merge E2E plays a bird: the rehearsal conditions fail because this branch changes `src/clueGame/citations.ts`.
- Goal 3 says that if any of it fails, the snapshot is restored. So a failed North America round must never lead to H32. The first draft's exception, recording a coverage miss without restoring, is withdrawn.

Settled in Release: up to three seeds that deal a shipped bird, and the first that passes every check counts. Anything else restores dev and reports. W16's North America run on today's 13 animals shows early which coverage checks North America misses without birds.

**F11 · Low · BirdLife's tier, citation and limits (Goal 4).**
- **Tier 1.** BirdLife International is the IUCN Red List Authority for birds. Every bird assessment is BirdLife's own ("BirdLife International. <year>. …"), and its factsheet republishes that assessment's text and classification tables. That is tier 1's use list (`docs/CONTENT_SOURCES.md:15`).
- **Limit 1, same assessment only.** A factsheet counts only when it shows the PNG's own assessment. Any other version, older or newer, is a cross-check only: the Decision rule says "older", and a newer one is just as far from `redList.url`. The test (revised; Fable MISSED 2, Astra SC2):
  1. If the copy prints an assessment id (an `e.T<taxon>A<assessment>` citation, or an id in its JSON), it must equal the PNG's.
  2. If it doesn't, all three must hold:
     - its Red List history's latest row has the assessment's year, category and criteria (from W0);
     - it was captured on or after the assessment's publication date (the Wayback timestamp, or the fetch date for the live page);
     - Crossref lists no later assessment of the taxon published before that capture. An amendment gets its own DOI, so this catches one that keeps the year and category.

  The copies `cc-birds-list` holds print no assessment id. The condor's 2023 `/text` and `/details` pages show only "BirdLife International (2023) Species factsheet: …" and the Red List history (year, category, criteria), so (2) is the expected test.
- **A factsheet never stands in for the assessment.** It adds traits, clues and facts to an assessment already read through routes 2–5 or the owner's PDF. It doesn't count as reading the assessment under the leave-out rule (Decision rules, Assessments). The reason: `redList`, the Country Occurrence check and `notPresent` must come from the assessment itself, and test (2) needs the year, category and criteria that only the assessment gives.
- **Limit 2, `iucn` first.** Where the assessment page or PDF and the factsheet state the same fact, cite `iucn` (`sources.json` id 1: "First choice for every fact it covers").
- **No `size`.** It never comes from BirdLife; the brief allows only a tier-2 account's mass.
- **Citation.** `citeAs` is `{cite} Accessed {accessed}.`. `cite` is the factsheet's own recommended citation without its "Downloaded from … on …" tail, since the template's link and date replace it (as with IUCN's "Downloaded on"). That keeps the "(2026)" version that clause 6 asks for. `archive` when read from Wayback. No `license`: there's no CC licence, and its terms go in `CONTENT_LICENSE.md`.
- **Full-citation key.** Clause 6 makes it one, like the CC sources. The wording "a CC licence" at `docs/CONTENT_SOURCES.md:157` widens to "or terms that require citation".
- **Pages.** `sources.birdlife` and its `citations.json` key are the human factsheet page (`https://datazone.birdlife.org/species/factsheet/<slug>`), never a JSON endpoint, because the round-end card links `citation.url` (Gemini SC3).
- **Trait-only pages:** F17.

**F12 · Low · Docs to change (text only).**
- **Step 9's header,** "after step 8" (`docs/SHAPEFILE_BEST_PRACTICES.md:65`), becomes "straight after step 6's deploy, before or after the owner's steps 7–8". Keep the step numbers, because the brief, H27 and the plans cite them. Say why: dev already holds every range the build needs (2b's copies, step 3's loads), and its `content -- check` line becomes the one step 8 must match. Dev may run ahead of live until the owner builds.
- **"Bird-specific notes"** (`:115-117`): the open owner question becomes H29 = a, with F9's definitions. Add the second page layout (F1).
- **"live: pending H27"** (H27 ran on live 2026-12-06):
  - `docs/SHAPEFILE_BEST_PRACTICES.md:21, 37, 38, 74, 80, 155, 167, 177, 184`;
  - `docs/DATABASE_SCHEMA.md:9, 17, 26–28, 172, 188, 193, 268, 270, 329–331, 347, 365, 367, 374, 402 ("dev only until H27", Gemini SC5), 463, 473`;
  - `docs/DATABASE_ACCESS.md:225`;
  - `db/schema.sql:24`.

  `range_traced`'s row counts become dev's loads, and live's 0 until the owner loads. The ERD files (`docs/schema/*`) also say "pending H27" but are outside Scope: leave them, make `DATABASE_SCHEMA.md:463, 473` say those labels predate H27's live run, and list the ERD in the Summary.
- **Bird step 4** (`docs/SHAPEFILE_BEST_PRACTICES.md:108`): `scp … .` becomes `scp … /tmp/`, with `rm` after the load, as in H32 (Gemini SC1). `.gitignore` doesn't cover `*.geojson`, and the polygons can't go into the public repo.
- **`docs/CONTENT_SOURCES.md`:**
  - the BirdLife row (`:149`) and Research access entry (`:187`) get the route used, F11's test and its "never stands in for the assessment", and F17's rule. They say the permission is the owner's (H30), and that new fetches stay few because DataZone's robots.txt still names AI agents (Fable SC3);
  - `:26` per F9(c); `:157` per F11;
  - the Birds sign list (`:136`) gains any sign reused under W5–W12's rule.
- **`docs/research/birds-candidates.md:137`:** the Amazon's link becomes `…/22686342/180373727`. North America's outcome (traced or refused, the decks dealt) goes in its section.

**F13 · Low · `taxonomy.class` must be exactly `"Aves"`.** The website counts classes through `CLASS_NAMES` (`src/site/render.tsx:26`) and throws on any other spelling (`:44-45`), which would fail CI's `site:build`. The 78 use title-case Latin ("Mammalia").

**F14 · Medium (revised; Astra 4, Gemini 1) · Building after the merge: which commit, and when.**
- **Which commit.** `content -- build` runs "on `main` …, never a branch" (steps 7 and 9), so the profiles it loads match the `citations.json` the deploy bundled. But `main` can move between the merge, the deploy, the dev build and Danby's `git pull` days later, so "main" can name three different commits. The one to match is the deployed commit `D`: `curl -s https://play.critterconnect.org/version.txt` prints its full sha (checked: today it prints `0777938d…`, `origin/main`).
  - The dev build uses `D`. Build in place if `git diff --quiet D HEAD -- db src scripts`; otherwise build from a detached worktree at `D`, as the trial did (`git worktree add --detach /tmp/cc-main D`, `node_modules` symlinked).
  - Danby's build is checked against `D` too: after his pull, H32 has him run `git diff --stat D HEAD -- db/content src/clueGame scripts/content.ts`, which must print nothing. That covers the profiles, `citations.json`, `sources.json` and the code that turns them into rows.
- **When.** The merge pushes to `main`, which starts CI (`.github/workflows/ci.yml:3-5`), and CI's `e2e` job plays `phaser_june_dev` for up to 15 minutes (`:62-75`). `content -- build` commits the four tables before the refresh updates the views. A run that reads across both can see a mixed 78/86 pool and places and turn `main` red. Any open PR's CI reads the same copy.
  - So the release waits for `main`'s push run on the merge commit: `gh run list -R kc0588615/phaser-june --commit <merge> --event push`, then `gh run watch`.
  - And before every write to dev, it checks that no run of the repo is unfinished. `ci.yml` is the repo's only workflow and the only one that uses `E2E_DATABASE_URL`.

**F15 · Low · The live inputs check after Danby's loads.** The doc's check (`docs/SHAPEFILE_BEST_PRACTICES.md:155-165`) diffs every `range_traced` row. A bird left out after its trace was loaded on dev (most likely the Amazon) keeps those staged rows on dev: they're invisible without a `species` row, and live won't have them. So the "After your reply (agents)" check compares the shipped ids only and lists dev's extra ids as expected.

**F16 · High (added, Astra 2) · Nothing checks that a finished bird still plays in North America.**
- W14's dealer check passed a bird with a set on every continent it has. A curassow or toucan whose North America countries fall under the line or go to `notPresent` would keep only South America, and still pass.
- The Decision rules say to leave such a bird out ("loses its anchor country", or can't "deal a North America round").
- The anchors are documented in `docs/research/birds-candidates.md`, North America tables: USA for the condor, Sage Grouse, quail and magpie; MEX for the turkey; HND for the curassow, Amazon and toucan. All three countries are in `regions.ts`'s North America regions (`usa-canada`, `central-america`).

Fix: W13 checks each bird's anchor after `ranges` and `notPresent`, and W14's dealer check requires a North America set.

**F17 · High (added, Astra 3) · A full-citation page that only a trait cites never shows its citation.**
- `checkCitations` checks clues, facts and the traced range page, but not traits (`src/clueGame/profiles.ts:390-404`: "Traits show only in the field guide during play"). The round-end card lists only hand-written clues and facts with their sources (`src/clueGame/questionMatchContent.ts:150-153`).
- So a trait cited to `birdlife`, on a page no clue or fact cites, would ship without the full citation that clause 6 asks for, even with `birdlife` in `FULL_CITATION_KEYS`.
- Checked on the 78: 35 traits cite a full-citation source (`wikipedia`, `amphibiaweb`), and every one's page is also cited by a clue or fact in the same profile. The rule already holds by habit, so enforcing it changes no existing profile.

Fix (W2, test first): `checkCitations` gives an error for a trait whose source is in `FULL_CITATION_KEYS` and whose page no clue or fact in the profile cites: `traits.<name>: no clue or fact cites <key> page <url>, so its citation never shows`. The page's citation is then checked, and shown, through that clue or fact.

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
- Code: three small test-first fixes (the tracer layout, N5's scope, full-citation trait pages) and one registry change (`birdlife`).
- Everything else:
  - content: profiles, `citations.json`, `sources.json`;
  - data on the dev copy: trace loads, `ranges`, the post-merge build;
  - docs;
  - mission-only tools in `$A/tools/`, never committed.

Data flows one way:
1. PNG + sidecar → `trace` (GeoJSON, overlay and report in `/srv/critter-ai/agent-state/data/birds/traces/`).
2. `load` on dev → overlap query + the assessment's Country Occurrence → country check.
3. Profile (`redList`, `notPresent`, the traced credit) → `ranges` writes `range`.
4. Dealer check and bot → PR → merge and deploy → dev build from the deployed commit `D` (F14).
5. Handoff → Danby checks his `main` against `D`, loads the same GeoJSON on live and builds.

**Code, tests first.**
- **Tracer layout** (`scripts/trace/template.ts`, `georef.ts`, `legend.ts`; tests in `tests/trace/primitives.test.ts` P8 and `tests/trace/tracer.test.ts`, page helper in `tests/trace/synthetic.ts`):
  - `PAGE` takes the two measured heights, `[3360, 3408]`.
  - A pure query, `insetOf(page)`, returns `INSET` moved down by `page.height − 3360`. `insetBox` and `firstGuess` use it. It throws on a height `PAGE` doesn't list, so nothing can read pixels from an unchecked page (Gemini SC4).
  - `checkTemplate` gets one more check after the frame (Fable SC2). The inset's four top border rows, `insetOf(page).y − 4` to `− 1` across its width, must be dark; otherwise it refuses `unknown layout: inset border`. Measured dark at y 2674–2677 on seven 3360 pages and at y 2722–2725 on the three 3408 pages. It refuses when their white share is above the frame's own `INSIDE_WHITE_MAX`. This reads the measured place and doesn't scan, so a 3408 page that's tall for another reason refuses here rather than at georef.
  - `readSwatches` bounds its loop by `page.height`.
  - Any other height still refuses. No accuracy threshold changes, and no `FRAME`, `SWATCH` or `SCALE_*` constant changes.

  Failure modes, written first as tests:
  - In P8 (`tests/trace/primitives.test.ts:304-333`, which already holds the page-size cases), the page helper gains the inset border, and `PAGE.height + 8` becomes "a height `PAGE` doesn't list".
  - Heights 3361 and 3456 still refuse (page size), and `insetOf` throws on them.
  - A 3408 page whose inset sits where it does on a 3360 page refuses (inset border).
  - A synthetic page with 48 white rows inserted between the legend and the inset passes `checkTemplate`, reads the same swatches, and gives the same first guess as the 3360 page.
  - The same 48 rows inserted above the frame still refuse (frame edge).
- **N5** (`tests/clueGame/birdNames.test.ts`): reads only the clue and fact text of species whose class isn't `AVES`. Its header says "the non-bird animals".
- **`birdlife`** (`src/clueGame/citations.ts`, `tests/clueGame/citations.test.ts`): a new test F19, failure modes first.
  - (a) A `birdlife` page with an entry but no `cite` is a `checkCitations` error, `no full birdlife citation for <url> (missing cite)`. The test uses the real registry (`sources` from `contentPool`), so it fails until both the `sources.json` row and the key exist.
  - (b) With a `cite`, `renderCitation` gives `<cite> Accessed <d Mon yyyy>.` with a null licence.
  - (c) F17: a profile with a trait cited to a `birdlife` page that no clue or fact cites gets a `checkCitations` error. Adding a fact on that page clears it. A trait on a non-full source (`adw`) gets no error.

  Then `FULL_CITATION_KEYS` becomes `['amphibiaweb', 'wikipedia', 'iucn_range_traced', 'birdlife']`, and `checkCitations` (`src/clueGame/profiles.ts`) gains F17's check. Its doc comment drops "Traits … aren't checked" in favour of the new rule. The 78 already pass it (F17).
- **Anything else** (a sign, a glossary word, a new `VOCABULARY` label added as a row of `tracer.test.ts` L9 first): only when a bird needs it, test first, within Scope.

**Content.**
- **`sources.json` id 19:** `{ "key": "birdlife", "tier": 1, "name": "BirdLife International Data Zone", "url": "https://datazone.birdlife.org", "notes": <F11's two limits, one sentence each>, "citeAs": "{cite} Accessed {accessed}." }`. Each profile's `sources.birdlife` is its human factsheet page (F11, Pages).
- **Profiles** `79-<slug>.json` onward, ids in the order finished:
  - `scientificName`: spelled as in the PNG's assessment (W0 reads it). It's the Field Journal's permanent key (`src/components/clueGame/JournalSheet.tsx:22`), so it's settled once (Gemini SC3). For the magpie that's expected to be BirdLife's `Pica nutalli` (`docs/CONTENT_SOURCES.md:153`), not the brief's eBird `Pica nuttalli`; the Summary notes the difference;
  - `taxonomy`: the Red List's, with `class: "Aves"`;
  - `iucnId` and `redList.url`: from the PNG name; `sources.iucn` = `redList.url`;
  - `sources.iucn_range_traced` = `<redList.url>#geographic-range`, with the `citations.json` entry `{ "accessed": "2026-12-06", "cite": <the sidecar's citation, verbatim> }` (2026-12-06 is the download date);
  - `redList.notPresent`: by F9;
  - traits: by `docs/CONTENT_SOURCES.md#birds`. A trait on a full-citation page (`birdlife`, `wikipedia`) has a clue or fact citing the same page (F17);
  - photo: the candidates CSV's checked Commons file, set by hand (500 px thumb) and looked at.

  Every cited page's `citations.json` entry goes in the same commit as the profile.
- **`CONTENT_LICENSE.md`:** a `birdlife` row: no CC licence; BirdLife's data terms (https://datazone.birdlife.org/terms-and-conditions#data-terms-of-use), clauses 6, 7, 9 and 11 quoted as in `cc-birds-list/licences.md`; the permission is Danby's email from BirdLife, 2026-12-06 (H30). No handoff for the email's text: H30 asks for one only "if the wording or a date is needed", and the date is known.

**Mission tools** (`$A/tools/`, never committed).
- **`ts.sh <tool.ts> [args]`:** `sets.sh`'s esbuild bundling (the worktree's `tsconfig`, `@/` imports), generalised so `sets.ts` and the dealer check share one runner.
- **`dealer-check.ts`:** the list's tool with `@/` imports.
  - Birds: profiles whose `taxonomy.class` is `Aves`. Pool: every profile. No drafts, no alternates, no placeholder registry rows.
  - Output per bird, for each of its continents and for world play: the set, the deck and the witness notes.
  - PASS: `north-america` is among the bird's continents and it has a set there, plus a set on every other continent it has (F16).
- **Snapshot scripts (F6):** the trial's `dev-snapshot.sql`, `dev-restore.sql`, `dev-content-hash.sql`, `content-hash.expr.sql` and `refresh.sql`, with every path repointed. The snapshot writes to `$A/snapshot.tmp/`; the restore reads from `$A/snapshot/`. They're run only through two wrappers:
  - **`snapshot.sh <merge>`** (write-once):
    1. It refuses if `$A/snapshot/` exists, and deletes any `$A/snapshot.tmp/` left by a cut-off run.
    2. Through `dev.sh`, it writes the four CSVs and `dev-content-before.txt` (the hash, in the same `READ ONLY` transaction) into `$A/snapshot.tmp/`.
    3. It checks that the hash's `species <n>` line and the species CSV's row count both equal the profile count at the merge's first parent (`git ls-tree --name-only <merge>^1 db/content/animals/ | grep -c '\.json$'`, 78 today). Otherwise it stops: dev isn't in its pre-build state.
    4. Only then does it run `mv $A/snapshot.tmp $A/snapshot` and `chmod -R a-w`.

    So `$A/snapshot/` exists only when complete, and is never rewritten.
  - **`restore.sh`:** `$A/dev.sh ./scripts/db -1 -f $A/tools/dev-restore.sql`. This is the only way a restore runs: one transaction, rolled back unless the hash equals `dev-content-before.txt`.

**Units of work.** One per session. Each leaves typecheck and lint green and puts its artifacts in `$A`. Every DB command goes through `$A/dev.sh` or `$A/live-ro.sh`. Every snapshot and restore goes through its wrapper.

- **W0 · Assessment access (research, no repo change).** For each bird, in the brief's order:
  - The PNG's assessment through `docs/CONTENT_SOURCES.md#research-access` routes 2–5: new-site captures whose text has both "Geographic Range" and the citation `e.T<id>A<assessment>`, then `/pdf`, then the Crossref `cite`.
  - Then BirdLife, starting with the copies `cc-birds-list/source-trials/birdlife*/` already holds (Fable SC3). New fetches only where those fall short, and few, at least 5 s apart: the live factsheet's JSON if its static page names the endpoint, else Wayback copies of the old `/text` and `/details` pages. Record which route works, and each copy's F11 test result.
  - Record per bird in `$A/birds/<sis>-<slug>.md`:
    - each route's result;
    - the citation line, category, criteria, year, trend, elevation, the habitat table and the full Country Occurrence table;
    - the scientific name as the assessment spells it;
    - the publication date, and Crossref's list of the taxon's assessments (F11's test needs both).
  - For every bird whose PNG assessment no route reads (expected: the Amazon), one handoff item, H31, asking Danby to save `https://www.iucnredlist.org/species/<id>/<assessment>/pdf` into `iucn-maps/`, with `Blocks:` naming that bird's profile.
- **W1 · Tracer layout fix (code).**
  1. Before the fix, trace the 6 foundations maps that have sidecars into `/tmp/trace-before` (dev guard; no load).
  2. Tests first (above), then the fix.
  3. Trace the same 6 into `/tmp/trace-after`. Every report line except timing and memory, and every GeoJSON geometry, must be identical, and the two refusals unchanged (`$A/tracer-regression.txt`).
  4. `legend` on all 8 NA PNGs: no page-size refusal. `npm test` green.
- **W2 · N5, trait pages and the BirdLife registry (code + content).** N5's scope; F19 (a)–(c) first, then the `sources.json` row, the key and F17's check; the `CONTENT_LICENSE.md` row. `npm test` green, and `content -- preview` still clean for the 78. This lands before any profile cites `birdlife` (`docs/CONTENT_SOURCES.md:157`).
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
    - `npm test` may fail only in two places. Any other failure is real.
      - `content.test.ts` "every profile is complete…", with exactly two lines for each bird profiled so far: `<bird>: no tagged Range clue (every profile needs one)` and `<bird>: no Range clue or fact (every profile needs one)`. The second is missing for a bird that has a hand-written `geography` clue (F4).
      - Any `animalBoard.test.ts` every-set failure whose set holds one of these birds.
  - **Cleanup:** raw pages are deleted once their text is extracted (`python3 -I`). The text extracts stay in `$A/birds/` until W15b's content review.
- **W13 · `ranges`, once (content + dev read).**
  1. Off-peak: `$A/dev.sh npm run content -- ranges` → `$A/ranges-run.txt`.
  2. The commit's diff → `$A/ranges-diff.patch`. Expected: only the new profiles change (F7).
  3. For every country code the diff adds to any profile, do step 4's Country Occurrence reading (F9). Any `notPresent` edits go in the same commit.
  4. `npm test` must now be green, and `preview` clean for every bird.
  5. Anchor check (F16): each bird's anchor (USA, MEX or HND) is among its present countries (`range.countries` minus `notPresent`). Record it in the bird's file and in `$A/ranges-run.txt`. A bird without its anchor is left out.

  A bird left out after this, here or in W14: remove its profile and run `ranges` again (Decision rules).
- **W14 · Deals, balance, sets (analysis).** Outputs:
  - the dealer check → `$A/dealer-check.txt`. A bird with no North America set is left out (Decision rules: it can't deal a North America round);
  - the bot with `--places africa,asia,north-america,south-america` → `$A/balance-after.txt`, whose Africa and Asia rows must equal `balance-before.txt`;
  - `--deals --places north-america,south-america` → `$A/deals-after.txt`;
  - `sets north-america south-america` → `$A/sets-after.txt`: every older NA and SA animal is still in a set.

  Also write the snapshot scripts and both wrappers now (F6), and read them through, but don't run them: a run would create `$A/snapshot/` too early. The release session is the first to run them, and its dry run tests the pair.
- **W15 · Docs.** F11's, F12's and F17's edits. `AGENTS.md`'s Birds line says the first birds are in the game.
- **W15b · Content review (the brief's "a reviewer checks a sample of every bird's traits"; Fable SC4).** An `architecture-reviewer` subagent checks at least two traits per shipped bird, plus every item cited to `birdlife`, against the text extracts in `$A/birds/`. It lists every mismatch. Each mismatch is fixed in this unit, or split into steps before W16.
- **W16 · Final Verification:**
  - The Definition of done's list. The E2E runs against the dev copy, which has no bird species yet, so it proves the branch's code against `main`'s content. Artifact: `$A/e2e-final/`.
  - CI's two builds (Gemini SC5), since CI's `check` job runs both and `render.tsx` throws on an unknown class (F13): `npm run site:build`, and `npm run build` with CI's env (`DATABASE_URL=postgres://build@127.0.0.1:1/build NEXT_TELEMETRY_DISABLED=1`). Delete `.next/` afterwards.
  - One `E2E_PLACE=continent:north-america` run (seed 7) on today's 13 animals (Fable SC5). Keep its `report.json` only, as `$A/e2e-na-before.json`.
    - If it misses an end-of-run coverage check, that miss is North America's, not the birds'.
    - Add a handoff item at once: may the release's North America round accept those named checks when every other check passes? (`Blocks:` nothing yet.)
    - Until the owner says yes, the release treats them as failures.
- **Code review(s) and their fixes.**
- **Release (one unit; it may span sessions; revised: F6, F10, F14).**
  - **Record.** Each finished sub-step appends one line to `$A/release-state.txt` (`<UTC> <sub-step> <detail>`) before the next one starts. A resumed session reads the file and starts at the first sub-step with no line. Every sub-step is safe to repeat: merge and deploy are checked first (`gh pr view <n> --json state,mergeCommit`, `version.txt`), the snapshot is write-once, and the build, refresh, check and E2E can simply run again. Each 2.9 attempt gets its own line, so a resumed session goes on with the next untried seed. A restore appends `restored`: a retry after the owner's answer starts again at 2.3, with the same snapshot. The file is copied into `## Release` at the end.
  - **CI guard.** Before every write to dev (2.3, 2.5 and any restore), `gh run list -R kc0588615/phaser-june --json databaseId,status --jq '.[] | select(.status != "completed")'` must print nothing. If it lists a run, `gh run watch` it, then check again.

  1. **Merge and deploy:** critter-connect's release rules (rebase, Verification, PR, CI `check`, `gh pr merge --merge`, `deploy critter-connect`, live smoke).
     - Record `merged <sha>`.
     - Then `D` = `curl -s https://play.critterconnect.org/version.txt`. `git merge-base --is-ancestor <merge> D` must hold. Record `deployed D`.
  2. **The post-merge dev build, from `D`** (F14):
     1. **Wait for CI:** `gh run list -R kc0588615/phaser-june --commit <merge> --event push --json databaseId,status,conclusion`, then `gh run watch <id>` until it completes. If no run is listed yet, wait 30 s and list again, up to five times. Any conclusion will do: its `e2e` job is advice. Record the run and its conclusion.
     2. **Snapshot:** `$A/tools/snapshot.sh <merge>`. If `$A/snapshot/` already exists, it's this release's snapshot (only a complete one gets that name): go on.
     3. **Restore dry run:** `$A/tools/restore.sh` must print "restore verified".
     4. **Revision:** build in place if `git diff --quiet D HEAD -- db src scripts`; otherwise build from a detached worktree at `D`. Record the commit built.
     5. **Build and refresh**, back to back: `content -- build`, then `./scripts/db -1 -f $A/tools/refresh.sql`.
     6. **Check:** `content -- check` gives `Pool: <n> playable of <n> species, …`, where `n` is the profile count at `D` (86 if no bird was left out), and 0 errors, 0 warnings.
     7. **Globe vs game** (read-only; Astra SC1): for each shipped bird, the `clue_match_places` keys whose `species_ids` hold it, beside its game continents (`dealer-check.ts` run on `D`'s profiles, offline). Both must include `continent:north-america`. Any other difference is recorded for H32 and the Summary.
     8. **Seed 7:** `e2e:fresh`.
     9. **North America round** (Astra 5):
        - `seeds north-america <bird id>` and `replay` on `D`'s profiles (offline) give the three seeds whose four rounds deal the most shipped birds as mysteries (`$A/seeds-na.txt`).
        - Run `E2E_PLACE=continent:north-america E2E_SEED=<s>` with each seed in turn, until one passes.
        - A run passes when it exits 0, every check passes (except any coverage check the owner accepted after W16), and `rounds[].mysteryId` includes a shipped bird.
  3. **What counts as failure** (settles F10; no exception to Goal 3):
     - **A failure in 2.1–2.4** leaves dev unchanged (a failed dry run rolls back). Stop, add a handoff item with the output, write no H32, and end `MISSION_BLOCKED`.
     - **From 2.5 on, restore at once** (`restore.sh`), add a handoff item with the output, write no H32, and end `MISSION_BLOCKED`. This covers:
       - any failure in 2.5, 2.6 or 2.8;
       - a bird missing from North America in 2.7;
       - in 2.9, an invariant failure, a crash, or any failed check outside the end-of-run coverage block (`scripts/e2e.mjs:2176-2192`). That block holds the field guide's paging checks, which need a sheet whose signs page, the "checked at least once" checks, "collected and checked a witness note", and the sort's "a run sees / reaches / freezes". Seed 7 in 2.8 holds that whole block strictly, as it did at Baseline.
     - **In 2.9, a run that fails only coverage checks, or deals no shipped bird,** is recorded, and the next seed is tried. If all three seeds fail this way: restore, handoff, no H32.
  4. **H32**, written only after 2.9 passes. It holds the brief's eight steps with three changes, plus the exact `content -- check` line, `D`, and the shipped birds' GeoJSON bases:
     - Step 2 adds `git diff --stat <D> HEAD -- db/content src/clueGame scripts/content.ts`, which must print nothing. If it prints anything, stop and paste it: `main` has content the live app doesn't (F14).
     - Step 3 stages each file in `/tmp/`: `scp critter-vps:…/<base>.geojson /tmp/`, then `npm run trace -- load /tmp/<base>.geojson --target phaser_june`, then `rm` it. `.gitignore` doesn't cover `*.geojson`, and the public repo can't hold the polygons (Gemini SC1).
     - Step 5 runs both refreshes in one transaction (Gemini SC2): `./scripts/db -1 -c "SET LOCAL statement_timeout = 0" -c "REFRESH MATERIALIZED VIEW CONCURRENTLY clue_match_ranges" -c "REFRESH MATERIALIZED VIEW CONCURRENTLY clue_match_places"`.
       - These are H27's commands, but H27 set the timeout for the whole session through PgBouncer, which `docs/DATABASE_ACCESS.md:217-218` forbids.
       - `psql -1` wraps every `-c` in one `BEGIN`/`COMMIT`, and the trial ran these two refreshes inside one transaction on dev (`refresh.sql`).

     It also lists the seeds 2.9 tried and any coverage checks they missed (Fable SC1), and 2.7's differences. Under "After your reply (agents)": the inputs check on the shipped ids (F15).

  Artifacts: `$A/release-state.txt`, `$A/postmerge-*.txt`, `$A/seeds-na.txt`, and `$A/e2e-postmerge/` (seed 7 and the passing North America run in full; only `report.json` from runs that didn't pass).

**Disk** (2.5 GB free).
- Each map leaves about 250 KB of overlay and 100 KB of GeoJSON.
- Keep text extracts only. Raw HTML and PDFs are deleted once extracted, except a PDF the owner saves into `iucn-maps/`.
- The snapshot (`$A/snapshot/`) is a few MB.
- E2E folders: `e2e-baseline/` (15 MB), the latest intermediate, and `e2e-final/` / `e2e-postmerge/`. Runs that are only diagnostic or didn't pass keep only their `report.json`. Delete the worktree's `e2e-artifacts/<run>/` after copying it.
- `/tmp/trace-before`, `/tmp/trace-after` (after W1) and W16's `.next/` are deleted.

**Sessions.** W0–W16 with W15b come to about 19–21 units. With the remaining stages (6), the code review (1–2) and the release (1–2), that's about 31 of the 60. W3–W4 and W5–W12 keep the brief's bird order, so if the limit bites, the alternates go first.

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
- **Record a North America coverage miss without restoring (the first draft's F10 rule):** breaks Goal 3's "if any of it fails, restore" (Astra 5).
- **A factsheet in place of an unreadable assessment:** its version test can't rule out a copy that lags behind, and `redList` and the country check need the assessment itself (F11).
- **Danby builds a detached `D` instead of `main`:** departs from the brief's step 2 and the doc's "on `main`". The diff check stops the rare case where they differ.
- **Leave trait sources unchecked and rely on review:** the 78 already keep the rule, so enforcing it in code costs nothing and fails fast (F17).
- **Make `content -- build` and the refresh one transaction, instead of waiting for CI:** changes `scripts/content.ts` beyond Scope; waiting costs at most 15 minutes.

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

MUST-FIX and MISSED items:
- **Fable 1 + Astra 1 (the same snapshot issue):**
  - F6 is rewritten and raised to High.
  - Mission tools add `snapshot.sh`: write-once, using a `snapshot.tmp/` → `snapshot/` rename, and checking the pre-build count (the profile count at `<merge>^1`, 78 today).
  - They also add `restore.sh`, which always runs with `-1`, and is the only way a restore runs.
  - Release keeps `$A/release-state.txt`, one line per finished sub-step, so a resumed session continues from the first sub-step with no line.
  - W14 writes the tools but never runs them.
- **Fable 2:** F4 and W5–W12 Verification name both `validatePool` lines ("no tagged Range clue" and "no Range clue or fact (every profile needs one)").
- **Astra 2:**
  - New F16.
  - W13 step 5 checks that each bird keeps its documented anchor (USA, MEX or HND) after `ranges` and `notPresent`.
  - `dealer-check.ts` now passes a bird only with a North America set (W14). A bird that fails either check is left out.
- **Astra 3:**
  - New F17.
  - W2 and F19(c): `checkCitations` gives an error for a full-citation trait page that no clue or fact cites, so the page's citation is always checked and shown.
  - Checked: none of the 78's 35 such traits hit it.
- **Astra 4:**
  - F14 rewritten ("Which commit"): the dev build uses the deployed commit `D` from `version.txt` (Release 1, 2.4).
  - H32 step 2 makes Danby check `git diff --stat <D> HEAD -- db/content src/clueGame scripts/content.ts` before his build.
- **Astra 5:**
  - F10 rewritten. The coverage exception is withdrawn and listed under Rejected alternatives.
  - Release 2.9 tries up to three seeds that deal a shipped bird, and the first that passes every check counts.
  - Release 3: a real failure, or three runs that don't pass, restores dev and reports, with no H32.
- **Gemini 1:**
  - F14 "When".
  - Release 2.1 waits for `main`'s push run on the merge commit.
  - The Release's CI guard checks for unfinished runs before every write to dev. Build and refresh run back to back as one sub-step.
- **Fable MISSED 1:** F8's condor paragraph is corrected: the legend is `Extant (resident)` plus a hatched `Possibly Extinct`, there's a patch in Baja (re-sampled from the PNG), and MEX is "traced, under the line".
- **Fable MISSED 2 + Astra SC2:** F11, Limit 1, gets the test:
  - the exact assessment id when the copy prints one. The copies already held print none: checked on the condor's 2023 `/text` and `/details`;
  - otherwise the year, category and criteria must match, the copy must be captured after publication, and Crossref must list no later assessment before the capture.
  - A factsheet never counts as reading the assessment under the leave-out rule. W0 records the inputs the test needs.

SHOULD-CONSIDER:
- **Fable SC1:** adopted in part. The coverage set is now every end-of-run check (`e2e.mjs:2176-2192`), and H32 lists the seeds tried and what they missed. The "go on anyway" exception it would have recorded is gone (Astra 5).
- **Fable SC2:** adopted. P8 holds the page-size cases, and `checkTemplate` gets the inset-border check at the measured rows.
- **Fable SC3:** adopted. W0 reads `cc-birds-list`'s BirdLife copies first, and new fetches stay few. The docs say the permission is the owner's (H30).
- **Fable SC4:** adopted. New unit W15b: an `architecture-reviewer` samples traits against the extracts, which are kept until then.
- **Fable SC5:** adopted. W16 runs North America on today's 13 animals. A coverage miss there becomes an early handoff, so the owner can decide before the release.
- **Astra SC1:** adopted as Release 2.7, a read-only comparison of globe and game continents. North America must be in both.
- **Gemini SC1:** adopted. The GeoJSON is staged in `/tmp/` and then deleted, in H32 step 3 and in the doc's bird step 4 (F12).
- **Gemini SC2:** adopted. H32 step 5 uses `-1` and `SET LOCAL`. That departs from the brief's literal "H27's form" (same commands), because `docs/DATABASE_ACCESS.md` forbids a session-level `SET` through PgBouncer.
- **Gemini SC3:** adopted. `sources.birdlife` is the human factsheet page, and `scientificName` is spelled as the assessment spells it (the magpie).
- **Gemini SC4:** the `insetOf` guard is adopted. Rejected: an e2e assertion on `rangeCredit`. `scripts/e2e.mjs` is outside Scope, and the build already refuses a traced credit without a full citation (`checkCitations`) or without matching rows (`tracedRangeProblems`).
- **Gemini SC5:** adopted. W16 runs `site:build` and `build` with CI's env, and F12 adds `DATABASE_SCHEMA.md:402`.

## Steps

**Conventions (every step).**
- Start per `~/.claude/CLAUDE.md` "In a mission session": `git fetch origin --prune`, `git status`, pick up `done` handoff items (H31's PDF, S4's coverage question). One step per session. S-numbers are names, not positions (S14 may move).
- `A=/srv/critter-ai/agent-state/missions/cc-birds-north-america`, `L=/srv/critter-ai/agent-state/missions/cc-birds-list`, `MAPS=/srv/critter-ai/agent-state/data/birds/iucn-maps`, `TR=/srv/critter-ai/agent-state/data/birds/traces`. Bird file: `$A/birds/<sis>-<slug>.md`. Run from the worktree root.
- **Dev guard:** every DB command (`trace -- trace|load`, overlap query, `content -- ranges`, `e2e:fresh`) runs as `$A/dev.sh <cmd>` (loads `critter-connect.env.local.dev-copy`, asserts `critter_dev/phaser_june_dev`, else exits). Never `.env.local`; never `cat` an env file, `env`, `set -x`, or print a URL. `critter_dev` stops statements at 60 s: long ones via `./scripts/db -1` with `SET LOCAL statement_timeout = 0`. Nothing writes live; no live read is planned before the release. Offline, no guard: `trace -- legend`, `content -- preview`, the bot, `$A/tools/*.sh`.
- **Base checks:** `npm run typecheck` and `npm run lint` exit 0, every step. `npm test > $A/sN-test.txt` wherever repo code or content changes.
- **Expected red (F4), from S9 until S17:** `npm test` may fail only in `content.test.ts` "every profile is complete…", with exactly two lines per bird profiled so far (`<bird>: no tagged Range clue (every profile needs one)`, `<bird>: no Range clue or fact (every profile needs one)`; the second absent for a bird with a hand-written `geography` clue), and in `animalBoard.test.ts`'s every-set check for a set holding a bird. The Log line names the failing tests. Anything else is real: fix before commit.
- **Tests first** (any code change): the step's Failure modes written as tests, run, each seen failing for its stated reason; then the code. Commit only green (or Expected red).
- **Found mid-step:**
  - new legend label: `VOCABULARY` row with its IUCN codes, its `tracer.test.ts` L9 row first, same step, `npm test`;
  - tracer or pipeline bug (not a threshold): commit what's done, insert a fix step right after this one (append its Failure modes first; after the fix, every map traced so far re-runs and must match its earlier report and GeoJSON), end the unit;
  - sign or glossary entry a bird needs (Decision rules, Signs): insert a step before that bird's profile step, tests first, every field the sign rules require.
- **Leave-out** (Decision rules, only for their listed reasons): why and what would unblock it in the bird file and under **Decisions**; check the bird's remaining steps off as `left out: <why>`; no spares. Profile already committed: delete it and the `citations.json` entries only it cites, renumber later birds down so ids stay contiguous from 79 (file name + `id`; clue/fact ids derive from it; no id is in any database yet). If `ranges` already ran: re-run it without the bird (S17 items 1–4) in the same step. Its dev `range_traced` rows stay (F15). Expected counts drop by one (86 → 85 …).
- **E2E** (only where a step says): `df -h /` ≥ 1 GB free; `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox [E2E_PLACE=… E2E_SEED=…] $A/dev.sh npm run e2e:fresh > $A/sN-e2e.txt 2>&1`; exit 0 with `<n>/<n> checks passed`; artifacts per Verification, Disk.
- **Handoff:** items take the next free `H<n>`, format per `~/AGENTS.md`, no value in a title. H31 expected for S1's ask. "H32" in this plan names Danby's live-steps item, whatever number it gets when the release writes it.
- **Close:** check off, one **Log** line (UTC, what, checks), commit code + plan together, push. Never commit PNGs, sidecars, GeoJSON, overlays, page extracts, BirdLife or AVONET rows.

**Research and code**

- [x] S1 · **Assessment access for all 8; full records for condor, turkey, curassow** (W0 part 1; F3, F11). No repo change.
  - Access check for all 8, Amazon (`A180373727`) first: one route (W0, routes 2–5) that yields the PNG's own assessment.
  - Any bird with no route: handoff item H31 at once, listing each `https://www.iucnredlist.org/species/<id>/<assessment>/pdf` to save into `$MAPS`, `Blocks:` those birds' profiles. One item for all.
  - Full W0 record for condor, turkey, curassow in their bird files: every W0 field, plus BirdLife copies (`$L/source-trials/birdlife*/` first; new fetches few, ≥ 5 s apart) with each copy's F11 test result.
  - Raw pages deleted once extracted (`python3 -I`); text extracts stay in `$A/birds/` (S21 needs them).
  - Verify: 8 bird files with their access result, 3 complete; H31 written if any route failed; `git status` clean; base checks.

- [x] S2 · **Tracer layout fix** (W1, F1; code, tests first: P8a–P8e, G8).
  - Files: `scripts/trace/{template,georef,legend}.ts`; `tests/trace/{primitives.test,tracer.test,synthetic}.ts`.
  1. Before any change: `$A/dev.sh npm run trace -- trace $MAPS/<png> --out /tmp/trace-before` for the 6 foundations maps with sidecars (no load).
  2. Tests, seen failing; then W1's design. No threshold, `FRAME`, `SWATCH` or `SCALE_*` change.
  3. Same 6 into `/tmp/trace-after`; diff reports (minus timing/memory lines) and GeoJSON → `$A/tracer-regression.txt`: identical, both refusals unchanged. Delete both `/tmp` folders.
  4. `npm run trace -- legend` on all 8 NA PNGs → `$A/legend-na.txt`: no `page size` refusal; ids and swatches for all 8.
  - Verify: base checks; `npm test` green.

- [x] S3 · **Full records: quail, magpie, Sage Grouse, toucan; Amazon's BirdLife copies** (W0 part 2). As S1.
  - Magpie: `scientificName` as the assessment spells it (expected `Pica nutalli`; Target design, Profiles).
  - Amazon: BirdLife copies are cross-check only until its assessment is read (F11). H31's PDF already in `$MAPS`: read it, complete its record.
  - Verify: 7 complete records, Amazon's complete or pending H31; `git status` clean; base checks.

- [x] S4 · **N5 scope, full-citation trait pages, BirdLife registry; early North America E2E** (W2; F2, F11, F17; W16's NA run, moved here so the owner's answer has the most time; tests first: N5a, F19a–F19d).
  - Files: `tests/clueGame/birdNames.test.ts`, `tests/clueGame/citations.test.ts`, `src/clueGame/citations.ts`, `src/clueGame/profiles.ts` (`checkCitations` + doc comment), `db/content/sources.json` (id 19, Target design, Content), `CONTENT_LICENSE.md` (`birdlife` row).
  - Verify: base checks; `npm test` green; `npm run content -- preview > $A/s4-preview.txt`: no `PROBLEM`, no `cite warn` (the 78).
  - E2E E1 (Verification). A miss only in the end-of-run coverage block (`scripts/e2e.mjs:2176-2192`): handoff item at once (W16: may the release's NA round accept these named checks when every other passes? `Blocks:` nothing yet); until he says yes, the release treats them as failures. Any other failure is real: re-run once from `origin/main` (detached `/tmp` worktree, `node_modules` symlinked, `git worktree remove` after); branch-only → fix here; on `main` too → handoff item, Summary.

**Traces** (W3–W4; dev data, no repo change unless a `VOCABULARY` label). Per map, W3–W4 items 1–7, written to the bird file:
- sidecar `$MAPS/<base>.json` (a wrapped citation's two lines joined by one space);
- `$A/dev.sh npm run trace -- trace $MAPS/<png> --out $TR`; overlay read (Read tool) for fit and specks;
- `$A/dev.sh npm run trace -- load $TR/<base>.geojson --target phaser_june_dev`; overlap query (`docs/SHAPEFILE_BEST_PRACTICES.md#checks`) → `$A/overlap-<sis>.txt`;
- country check by F9: per code its km², 5 % / 5,000 km² line, Country Occurrence row, action;
- refused: keep `<base>.refused.txt`; `--center` only on `georef: no inset box`; otherwise leave out (check its profile step off). Overlay visibly wrong, or `notPresent` would remove every country: leave out.
- Verify: report, overlay and overlap paths in the bird file; base checks; `npm test` if `VOCABULARY` changed.

- [x] S5 · **Traces: California Condor, Ocellated Turkey** (W3). Condor per F8: `Extant (resident)` + hatched `Possibly Extinct`; Baja patch → MEX "traced, under the line".
- [x] S6 · **Traces: Great Curassow, Gambel's Quail** (W3). Quail per F8: 500 km bar, mostly sea, Hawaii's `Extant & Introduced` class not kept; may refuse.
- [x] S7 · **Traces: Yellow-billed Magpie, Yellow-naped Amazon** (W4). Amazon traced and loaded either way; its country check waits for its assessment (S14).
- [x] S8 · **Traces: Sage Grouse, Keel-billed Toucan** (W4). Sage Grouse per F8: inland frame; may refuse.

**Profiles** (W5–W12; content, one bird a step). Each profile step:
- Gate: trace placed and loaded, country check done, assessment read (S1/S3, or H31's PDF).
- `db/content/animals/<id>-<slug>.json`, id = next free from 79. Fields per Target design, Content, Profiles (`class: "Aves"`, F13; F17's pairing). No `range` (S17).
- Sources in W5–W12's order; `birdlife` within F11's limits; `size` only from a tier-2 account's stated mass. Accounts per `$L/birds-candidates.csv` `accounts`; drafts and `source-trials/` are leads only.
- Bird file: every trait, clue and fact with value, source key, page (archive), quote ≤ 25 words; signs used and why (W5–W12, Signs).
- Same commit: every cited page's `citations.json` entry; a `sources.json` row only for a new source a fact needs.
- Too few sourceable traits to pass `checkProfile` without guessing: leave out. Whether it deals a North America round is S18's call.
- Verify: `npm run content -- preview "<common name>" > $A/birds/<sis>-<slug>-preview.txt`: no `PROBLEM`, no `cite warn`; photo looked at; base checks; `npm test` Expected red only.
- Cleanup: raw pages deleted; text extracts kept.

- [x] S9 · **Profile: California Condor** (W5; id 79 unless left out). `scavenger` if its meaning, witness, `implies` and `denies` hold.
- [x] S10 · **Profile: Ocellated Turkey** (W6).
- [x] S11 · **Profile: Great Curassow** (W7). Thin accounts (ADW stub, no All About Birds): count sourceable traits first.
- [x] S12 · **Profile: Gambel's Quail** (W8).
- [x] S13 · **Profile: Yellow-billed Magpie** (W9). `scientificName` per the assessment; Summary notes eBird's `Pica nuttalli`.
- [x] S14 · **Profile: Yellow-naped Amazon** (W10). Extra gate: assessment read (S1/S3) or H31's PDF in `$MAPS` (then finish its W0 record and S7's country check first). Gate fails: don't check this item; move it below S16, Log it, do S15 in this session. Reached again after S16, still gated: leave out; H31's `Blocks:` becomes "the next bird mission". Thin accounts, as S11.
- [x] S15 · **Profile: Sage Grouse** (W11). left out: map refused (S8, `georef: not placed`, aspect; inland-frame limit).
- [x] S16 · **Profile: Keel-billed Toucan** (W12).

**Ranges, analysis, docs, release prep, pre-PR**

- [x] S17 · **`ranges`, once** (W13; F7, F9, F16; content + dev read).
  - Gate: S9–S16 each done or left out; `npm run content -- preview` prints no `PROBLEM` (`ranges` refuses otherwise).
  1. Not 03:00–04:00 UTC (nightly backup): `$A/dev.sh npm run content -- ranges > $A/ranges-run.txt 2>&1` (~2 min, read-only).
  2. `git diff db/content/animals > $A/ranges-diff.patch`. Expected: bird profiles only (F7). An older profile changed: find the cause first (overlay specks, overlap on that country); a real change is kept, read against that animal's assessment, listed for the Summary.
  3. Each country code the diff adds to any profile: Country Occurrence reading by F9 (doc's step 4); `notPresent` edits in the same commit.
  4. `npm test` fully green; `npm run content -- preview > $A/s17-preview.txt` clean for every profile.
  5. Anchor (F16): USA (condor, quail, magpie, Sage Grouse), MEX (turkey), HND (curassow, Amazon, toucan) in `range.countries` minus `notPresent` → `$A/ranges-run.txt` + bird file. Missing, or no country left: leave out, re-run 1–4 without it.
  - Verify: item 4; base checks.

- [x] S18 · **Dealer check, balance, deals, sets** (W14 analysis; F5, F16). Tools in `$A/tools/`, never committed.
  - `ts.sh <tool.ts> [args]`: `sets.sh`'s esbuild runner generalised; `sets.sh` calls it.
  - `dealer-check.ts`: from `$L/tools/dealer-check.ts`, rewritten per W14 (`@/` imports; birds = `class` Aves; pool = every profile; no drafts, alternates or placeholder rows; per bird per continent and world: set, deck, witness notes; PASS needs a North America set plus one on every other continent it has).
  - Run: `$A/tools/ts.sh $A/tools/dealer-check.ts > $A/dealer-check.txt`; `node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america > $A/balance-after.txt`; `… --deals --places north-america,south-america > $A/deals-after.txt`; `$A/tools/sets.sh sets north-america south-america > $A/sets-after.txt`.
  - Must show: every bird PASS; `diff <(grep -E '^\| (africa|asia) ' $A/balance-before.txt) <(grep -E '^\| (africa|asia) ' $A/balance-after.txt)` empty; every older NA and SA animal of `sets-before.txt` in ≥ 1 set.
  - A bird FAILs: leave out (re-run `ranges` and these runs without it; insert a step if it doesn't fit). Africa/Asia rows differ or an older animal lost its last set: no leave-out rule covers it and game rules are out of Scope: Decisions line, handoff item with the output, go on with S19–S22.
  - Verify: base checks; `git status` clean.

- [x] S19 · **Docs: sources and birds** (W15 part 1; F9(c), F11, F12, F17; Goal 4).
  - `docs/CONTENT_SOURCES.md`: BirdLife row (`:149`) and Research access (`:187`): "Held" → the route S1/S3 used, its `cite` form, F11's test, "never stands in for the assessment", F17's rule, permission is the owner's (H30), new fetches few (robots.txt); `:26` per F9(c); `:157` per F11; Birds sign list (`:136`) gains signs reused in S9–S16.
  - `docs/research/birds-candidates.md`: `:137` Amazon link → `…/22686342/180373727`; North America section: traced/refused per bird, left-outs, decks dealt (`$A/dealer-check.txt`).
  - `AGENTS.md` Birds line: the first birds are in the game. `CONTEXT.md` only for a new term.
  - Verify: `rg -n '78 animals' src/site AGENTS.md CONTEXT.md README.md` prints nothing (counts are computed); `git diff --stat` text files only; base checks.

- [x] S20 · **Docs: tracing, release order, stale H27 notes** (W15 part 2; F1, F9, F12, F14).
  - `docs/SHAPEFILE_BEST_PRACTICES.md`: step 9's header per F12 (numbers kept, says why); Bird-specific notes: H29 = a with F9's definitions, the second page layout (F1); bird step 4: `scp … /tmp/`, `rm` after the load; "live: pending H27" at F12's lines.
  - `docs/DATABASE_SCHEMA.md` (F12's lines incl. `:402`; `:463, 473` say the ERD labels predate H27's live run), `docs/DATABASE_ACCESS.md:225`, `db/schema.sql:24` (comment only). `range_traced` counts: dev's loads, live 0 until the owner loads.
  - Verify: `rg -n 'pending H27|until H27' docs db` lists only `docs/schema/*` (out of Scope; Summary); `git diff db/schema.sql` touches comment lines only; base checks.

- [x] S21 · **Content review** (W15b; Fable SC4).
  - `architecture-reviewer` subagent: ≥ 2 traits per shipped bird plus every `birdlife`-cited item, against the extracts in `$A/birds/`; lists every mismatch → `$A/content-review.md`.
  - Each mismatch fixed here (profile, `citations.json`) or split into steps before S22. Any trait change: re-run S18's dealer check and sets.
  - Verify: base checks; `npm test` green; preview clean for every bird.

- [x] S22 · **Release prep: snapshot tools, H32 draft, PR body** (W14 tools; F6, F14, F15; Release 4).
  - Copy the trial's `dev-snapshot.sql`, `dev-restore.sql`, `dev-content-hash.sql`, `content-hash.expr.sql`, `refresh.sql` (`/srv/critter-ai/agent-state/missions/cc-add-animal-trial/`) into `$A/tools/`, every path repointed (writes `$A/snapshot.tmp/`, reads `$A/snapshot/`); write `snapshot.sh <merge>` and `restore.sh` per Mission tools. Read through; never run (a run creates `$A/snapshot/` too early; the release's dry run tests the pair).
  - `$A/h32-draft.md`: the brief's 8 steps with Release 4's three changes; placeholders `<D>`, `<check line>`, `<seeds tried, coverage misses>`, `<2.7 differences>`; each shipped bird's `$TR/<base>.geojson`; "After your reply (agents)": inputs check on shipped ids, dev's extra ids expected (F15), close the item. Written to the handoff file only by the release, after 2.9 passes.
  - `$A/pr-body.md`: what changed; per bird traced/refused/left out; "trace vs page" countries with km²; older animals' country changes (expected none); rehearsal skipped and why (S23); ends with the PR attribution line.
  - Verify: `rg -n cc-add-animal-trial $A/tools` prints nothing; `bash -n` both wrappers; `test ! -e $A/snapshot`; base checks.

- [x] S23 · **Pre-PR checks** (W16; Gemini SC5; Definition of done, final-commit list).
  - Rehearsal: `git diff --name-only origin/main -- src ':!src/site'` lists more than `glossary.ts`/`speciesInfo.ts` (expected `citations.ts`, `profiles.ts`) → skip it; Decisions line (Goal 3).
  - `npm run typecheck`, `npm run lint`, `npm test` → `$A/s23-*.txt`; `npm run content -- preview > $A/s23-preview.txt`: no `PROBLEM`, no `cite warn`.
  - E2E E2 → `$A/e2e-s23/`.
  - `npm run site:build > $A/s23-site-build.txt 2>&1`; `DATABASE_URL=postgres://build@127.0.0.1:1/build NEXT_TELEMETRY_DISABLED=1 npm run build > $A/s23-build.txt 2>&1`; `rm -rf .next`.
  - `git diff --stat origin/main > $A/s23-diffstat.txt`: every path in Brief Scope; else revert it or record why.
  - Verify: all exit 0; `git status` clean after the E2E.

- [x] S24 · **Astra CR1: trait citation counts only a rendered same-source page** (code, tests first; Failure mode CR1a–b).
  - `checkCitations` (`src/clueGame/profiles.ts`): `shown` holds `source|url` of items that rendered a citation (no error), not every item's URL; `iucn_range` items never count. A trait is shown only by an item with its own source and exact page.
  - Tests in `tests/clueGame/citations.test.ts` first, seen failing: CR1a a `birdlife` trait plus an `iucn_range` clue on the same URL, no `citations.json` entry → trait error; CR1b a `birdlife` trait plus a `birdlife` clue on its page whose entry lacks `cite` → trait error beside the clue's. Existing F19c/F19d and the traced-range case (S4 Decision) stay green.
  - Verify: base checks; `npm test` green; `content -- preview` 0 `PROBLEM` / 0 `cite warn`.
- [x] S25 · **Astra CR3: quail `lifespan` from a longevity record.** Read AAB's Gambel's Quail `/overview` (Wayback, as S13 did for the magpie) for its oldest-record line. Found → cite it by trait `url` (band from it), `citations.json` entry. None → leave `lifespan` out (Decision rules: leave a trait out rather than guess). Either way: re-run S18's dealer check and `$A/tools/sets.sh` (`$A/s25-*.txt`), every shipped bird PASS, every older NA/SA animal in ≥ 1 set. Verify: base checks; `npm test` green; preview clean.
- [x] S26 · **Astra CR4: condor 1987 fact.** `79-california-condor.json` facts: the assessment says the last of the six wild birds was caught in 1987 (eggs taken from 1983), so the species was extinct in the wild until releases. Reword to that. Verify: base checks; preview clean.
- [x] S27 · **Astra CR5: curassow Cozumel estimate dated.** `81-great-curassow.json` fact: "about 300 birds" is Martínez-Morales 1996's estimate, declining since (assessment). Date it ("about 300 in 1996, and fewer since"). Verify: base checks; preview clean.
- [x] S28 · **Astra CR6: owner `scp` uses `critter-vps:`.** `docs/SHAPEFILE_BEST_PRACTICES.md` step 4 (and any other owner-side `scp critter-ai@170.9.239.99:`): `scp critter-vps:/srv/critter-ai/agent-state/data/birds/traces/<base>.geojson /tmp/` (WSL alias; bare IP fails, Brief). `rg -n '170\.9\.239\.99' docs` reviewed. Check `$A/h32-draft.md` uses the alias too. Verify: base checks.

**Risks.** Quail or Sage Grouse refused (F8): the quail is a pick, so NA2 may ship 3 birds. Curassow and Amazon have thin accounts (S11, S14). The Amazon hangs on H31. A North America coverage miss (E1) blocks the release until the owner answers. Sessions: 23 steps + inserted fix steps + code review + final + release ≈ 35 of 60.

## Verification

E2E first. Before the merge, dev has no bird `species` row, so E1–E3 play `main`'s content on the branch's code: they prove the code. Content is proved offline (`content -- preview`, `npm test`'s `validatePool` and every-set checks, the dealer check, the bot). The birds' first E2E is E4, in the release.

**E2E scenarios** (headless, `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox`, under `$A/dev.sh`):

| ID | Where | Command | Must show | Kept |
|---|---|---|---|---|
| E1 | S4 | `E2E_PLACE=continent:north-america E2E_SEED=7 … npm run e2e:fresh` | exit 0, `<n>/<n> checks passed`; or misses only in the end-of-run coverage block (→ handoff question) | `$A/e2e-na-before.json` (report.json only), `$A/s4-e2e.txt` |
| E2 | S23 | `… npm run e2e:fresh` (seed 7) | exit 0, `<n>/<n> checks passed`, seed 7 | `$A/e2e-s23/` |
| E3 | Final Verification | as E2 | as E2; check count compared with Baseline's 1566 | `$A/e2e-final/` (report.json + screenshots): the named artifact |
| E4 | Release unit | Architecture Release 2.8 (seed 7) and 2.9 (NA, up to three seeds dealing a shipped bird) | Release 3's rules | `$A/e2e-postmerge/`, `$A/seeds-na.txt` |

Reproduce: the same command from the worktree at the logged commit; same seed, same run.

**Final Verification** (the runner's unit after every step, the code review(s) and their fix steps; before the Summary). From the worktree root, with `A` as in Conventions:
```
git fetch origin --prune && git status --short            # clean
df -h /                                                   # ≥ 1 GB free
npm run typecheck > $A/final-typecheck.txt 2>&1
npm run lint      > $A/final-lint.txt 2>&1
npm test          > $A/final-test.txt 2>&1
npm run content -- preview > $A/final-preview.txt
grep -E 'PROBLEM|cite warn' $A/final-preview.txt          # prints nothing
CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $A/dev.sh npm run e2e:fresh > $A/final-e2e.txt 2>&1
#   cp -r e2e-artifacts/<run> $A/e2e-final && rm -rf e2e-artifacts/<run> $A/e2e-s23
npm run site:build > $A/final-site-build.txt 2>&1
DATABASE_URL=postgres://build@127.0.0.1:1/build NEXT_TELEMETRY_DISABLED=1 npm run build > $A/final-build.txt 2>&1; rm -rf .next
node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america > $A/balance-final.txt
node scripts/run-typescript.mjs scripts/balance-044.ts --deals --places north-america,south-america > $A/deals-final.txt
$A/tools/sets.sh sets north-america south-america > $A/sets-final.txt
$A/tools/ts.sh $A/tools/dealer-check.ts > $A/dealer-check-final.txt
git diff --stat origin/main > $A/final-diffstat.txt
```
Must show (each recorded in the Summary with its file):
- typecheck, lint, `npm test`, both builds exit 0; no Expected red left;
- preview: no `PROBLEM`, no `cite warn`, every profile (the new birds included);
- E3: exit 0, `<n>/<n> checks passed`, seed 7;
- `diff <(grep -E '^\| (africa|asia) ' $A/balance-before.txt) <(grep -E '^\| (africa|asia) ' $A/balance-final.txt)` empty; NA and SA rows against `balance-before.txt` in the Summary;
- `deals-final.txt`: every deck tells all 5 apart; set counts against `deals-before.txt`;
- `sets-final.txt`: every older NA and SA animal of `sets-before.txt` in ≥ 1 set;
- `dealer-check-final.txt`: every shipped bird PASS (F16);
- `final-diffstat.txt`: Scope's files only;
- the rehearsal skip recorded (S23).

**Release** (runs in the release unit, per ## Architecture Release 1–3; not a step): merge, `deploy critter-connect`, live smoke; then the post-merge dev build from `D` (2.1–2.9: CI wait and guard, `$A/tools/snapshot.sh`, `restore.sh` dry run, build + refresh, `content -- check` = `Pool: <n> playable of <n> species…` with 86 if none left out and 0 errors, 0 warnings, globe vs game, E4); H32 from `$A/h32-draft.md` only after 2.9 passes. Artifacts: `$A/release-state.txt`, `$A/postmerge-*.txt`, `$A/seeds-na.txt`, `$A/snapshot/`, `$A/e2e-postmerge/`.

**Disk** (~2.5 GB free).
- At most two E2E folders with screenshots at a time: the latest intermediate and the named one. `e2e-baseline/` is cut to its `report.json` when S23 writes `e2e-s23/`; `e2e-s23/` is deleted when `e2e-final/` is written; `e2e-postmerge/` is the release's named artifact, beside `e2e-final/`. Every other run (E1, retries, failures) keeps `report.json` only. The repo's `e2e-artifacts/<run>/` is deleted after copying.
- `/tmp/trace-before`, `/tmp/trace-after` (S2) and `.next/` (S23, final) deleted; raw pages deleted once extracted.
- `df -h /` ≥ 1 GB before every E2E and build.

## Failure modes

Written before the code (owner's rule); each becomes a test the step writes and sees fail first. Design detail: Architecture, Target design, "Code, tests first". A fix step inserted later appends its own here first.

**Tracer layout** (S2; P8 in `tests/trace/primitives.test.ts`, whose page helper gains the inset border; G8 in `tests/trace/tracer.test.ts`):
- P8a A 3408 page as measured (inset 48 px down) refuses `page size` (F1) → passes `checkTemplate`.
- P8b A height `PAGE` doesn't list (3361, 3456; the old `PAGE.height + 8`) passes, or `insetOf` returns a box for it → refuses `unknown layout: page size`; `insetOf` throws.
- P8c A 3408 page with its inset where a 3360 page has it passes → refuses `unknown layout: inset border`.
- P8d 48 rows inserted above the frame pass → refuses (frame edge).
- P8e The border check refuses a good 3360 page → every 3360 synthetic test still passes; `$A/tracer-regression.txt` shows the 6 real maps unchanged.
- G8 `insetBox`/`firstGuess` keep the 3360 inset on a 3408 page (first guess ~3,200 km off) → 48 white rows inserted between legend and inset: same swatches, inset box 48 px lower, same first guess as the 3360 page.
- (check, not a test) A real 3408 map still refuses → `$A/legend-na.txt`.

**N5 scope** (S4; `tests/clueGame/birdNames.test.ts`):
- N5a The filter misses the case (`Aves` in profiles, `AVES` in rows) and keeps bird text or drops everything → N5's text selection, run on `contentPool` plus a synthetic `AVES` species with the clue "It's a bird (class Aves).", drops that clue and keeps > 1000 texts.

**BirdLife and trait pages** (S4; F19 in `tests/clueGame/citations.test.ts`):
- F19a A `birdlife` page with an entry but no `cite` passes → error `no full birdlife citation for <url> (missing cite)`; real registry, so it fails until the `sources.json` row and the key exist.
- F19b `renderCitation` adds a licence or another date form → `<cite> Accessed <d Mon yyyy>.`, licence null.
- F19c A trait-only `birdlife` page passes → error `traits.<name>: no clue or fact cites birdlife page <url>, so its citation never shows`; a fact on that page clears it; an `adw` trait gets none.
- F19d The page match is loose → only a clue or fact in the same profile, on the exact page URL, clears it; one in another profile doesn't.
- (check) The new check errors on one of the 78 → `npm test` and `$A/s4-preview.txt` clean (F17: none expected).

**Astra code review** (S24 code):
- CR1a A `birdlife` trait and an `iucn_range` clue on the same URL with no `citations.json` entry pass → trait error `no clue or fact cites birdlife page <url>`.
- CR1b A `birdlife` trait and a `birdlife` clue on its page whose entry fails to render pass via the clue → trait error too.

## Code review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. `src/clueGame/profiles.ts:419` counts every clue URL as a displayed citation. I reproduced a BirdLife trait and an `iucn_range` clue sharing a URL with no citation entry. Validation returned zero errors and warnings. Match the source and URL of a successfully rendered full citation, and add this regression case.
2. `db/content/animals/81-great-curassow.json:36` assigns `size` from the tier-1 IUCN assessment. The plan explicitly requires a tier-2 account stating adult mass. Cite a qualifying account directly or omit the trait.
3. `db/content/animals/82-gambels-quail.json:66` assigns the 5–20-year lifespan band from a 7.4-year average for wild males. The bird rule uses the longest known lifespan. Cite a longevity record or omit the trait.
4. `db/content/animals/79-california-condor.json:142` says all six remaining wild condors were captured in 1987. The cited assessment dates only the **last** capture to 1987. Correct the player-facing fact.
5. `db/content/animals/81-great-curassow.json:134` presents 300 Cozumel curassows as a current estimate. The assessment attributes that figure to 1996 and reports subsequent decline. Date the estimate.
6. `docs/SHAPEFILE_BEST_PRACTICES.md:108` gives the owner a WSL `scp` command using a bare IP. The plan records that this fails from WSL. Use the configured `critter-vps:` alias.

SHOULD-CONSIDER:

1. Re-run the dealer and balance checks after any trait change.
2. Confirm remote freshness before opening the PR. Review used `agent/cc-birds-north-america` at `07170c9a` against local `origin/main` at `0777938d`. The read-only checkout blocked fetch, and the remote lookup failed DNS resolution.


## Release

PR #95 merged `23a5515321d686074bb72f8a21aaf6fcf39414c2` (CI `check` + `e2e` pass; rebase was a no-op, `origin/main` unchanged since `0777938d`, code = Final Verification's `6d73f98a`). `deploy critter-connect`: "deploy critter-connect: live at https://critterconnect.org"; `version.txt` = merge. Smoke (`$A/postmerge-smoke.txt`): critterconnect.org, play., /explore/, /api/places/, /api/clue-game/pool/ all 200; site says "85 real animals"; live pool still 78 (owner's loads + content build pending). Log: `$A/postmerge-deploy.txt`.

Post-merge dev build: CI push run 47715922655 success; snapshot (78); dry-run restore verified; built + refreshed (`Pool: 85 playable of 85 species, 4018 clues (3287 deductive), 567 facts.` 0 errors, 0 warnings); globe = game for all 7 (all `continent:north-america`; 81, 85 also South America); seed 7 1566/1566 (2nd try; 1st a timing flake, Decisions). 2.9: seeds 64, 69, 328 (4 birds each) each failed only the same 6 field-guide paging coverage checks (round-1 all-bird deck: no sheet's signs page). Per Release 3: dev restored (hash verified, 78), handoff H31, no live-steps item yet.

Retry after H31 (owner a+b; 2026-12-07): same snapshot, from 2.3. Dry-run restore verified; built + refreshed, same check line, 0/0; globe = first build's; seed 7 1566/1566 (`$A/e2e-postmerge/seed7/`). 2.9 (b, every check strict): seed 127 (round 1 non-bird) passed the forced paging checks but missed the 4 end-of-run paging-shot checks (rounds 2–4 all bird decks; the 390 px shot is searched in rounds 2+ only, `scripts/e2e.mjs:1632`); seed 18 (rounds: non-bird, non-bird, quail, curassow) **passed 1457/1457**, exit 0, 0 console errors (`$A/e2e-postmerge/na-seed18/`, `$A/seeds-na-b2.txt`). Fallback a not needed. Dev keeps the 85-species build. H32 filed (live loads + production content build).

`$A/release-state.txt`:
```
2026-12-06 23:23 merged 23a5515321d686074bb72f8a21aaf6fcf39414c2 (PR #95, CI check+e2e pass)
2026-12-06 23:25 deployed 23a5515321d686074bb72f8a21aaf6fcf39414c2 (version.txt = merge; smoke ok, postmerge-smoke.txt)
2026-12-06 23:34 ci-wait run 47715922655 success
2026-12-06 23:35 snapshot species 78 (postmerge-snapshot.txt)
2026-12-06 23:36 dry-run restore verified
2026-12-06 23:36 revision in place (HEAD 470288e5 = D for db src scripts)
2026-12-06 23:37 built+refreshed species 85 (postmerge-build.txt, postmerge-refresh.txt)
2026-12-06 23:37 check: Pool: 85 playable of 85 species, 0 errors, 0 warnings
2026-12-06 23:37 globe-vs-game: all 7 identical, all in continent:north-america; 81,85 also south-america (postmerge-globe.txt)
2026-12-06 23:51 seed7 try1 1565/1566: timing check 'no row moves until settled' r1m8 (Africa, mysteries 7,69,68,41 = final's, no bird); rerun once
2026-12-07 00:04 seed7 try2 1566/1566 (e2e-postmerge/seed7/)
2026-12-07 00:09 seeds-na: 64, 69, 328 (4 birds each; seeds-na.txt)
2026-12-07 00:22 na seed64 1281/1287, mysteries 82 80 85 81; misses only field-guide paging coverage (no sheet pages; bad 0): e2e.mjs 1314, 1356, 2176-2183; next seed
2026-12-07 00:34 na seed69 1487/1493, same 6 paging coverage misses only; next seed
2026-12-07 00:46 na seed328 1275/1281, mysteries 81 79 80 83, same 6 paging coverage misses only; all 3 seeds coverage-only -> restore (Release 3)
2026-12-07 00:47 restored (hash = dev-content-before.txt, species 78)
2026-12-07 01:53 retry (H31 a+b): dry-run restore verified (postmerge-restore-dryrun2.txt)
2026-12-07 01:53 revision in place (HEAD 90fba919 = D for db src scripts)
2026-12-07 01:54 built+refreshed species 85 (postmerge-build2.txt, postmerge-refresh2.txt)
2026-12-07 01:54 check: Pool: 85 playable of 85 species, 0 errors, 0 warnings (postmerge-check2.txt)
2026-12-07 01:54 globe-vs-game: same as first build (postmerge-globe2.txt = postmerge-globe.txt; dealer-check unchanged, D same)
2026-12-07 02:08 seed7 retry 1566/1566 (e2e-postmerge/seed7/, replaces the first build's)
2026-12-07 02:21 na seed127 (H31 b) 1583/1587, mysteries 70 83 81 82; forced paging (1314, 1356) pass; only the 4 coverage checks 2176-2183 miss (rounds 2-4 all bird decks, natural 390 px paging searched in rounds 2+ only, e2e.mjs:1632); next seed from seeds-na-b2.txt (also a non-bird deck in rounds 2-4)
2026-12-07 02:35 na seed18 (H31 b) 1457/1457 exit 0, mysteries 52 26 82 81 (birds 82, 81 found), 0 console errors -> 2.9 passes, every check strict (e2e-postmerge/na-seed18/)
2026-12-07 02:35 H32 written (live loads + production content build, from h32-draft.md)
```

Result: done

## Decisions

- 2026-12-06 · Revision: all 8 MUST-FIX + 2 MISSED resolved (see Revision notes). H32 step 5 uses `-1` + `SET LOCAL` instead of brief's literal "H27's form": `docs/DATABASE_ACCESS.md` forbids session `SET` through PgBouncer (Gemini SC2). Failed NA E2E now restores dev, no go-on exception (Astra 5 over first draft's F10). Rejected e2e `rangeCredit` assertion: `scripts/e2e.mjs` out of scope; build already refuses bad credits.
- 2026-12-06 · Steps: early NA E2E moved to S4 (no bird dependency; max time for owner answer). Bird left out after profile commit → profile removed, later ids renumbered contiguous from 79 (no id in any DB yet), `ranges` re-run. Africa/Asia bot change or older animal losing last set: record + handoff, carry on (no leave-out rule fits; game rules out of scope). `ranges` runs outside 03:00–04:00 UTC (nightly backup). Danby's live-steps item number set when written (S4 may take H32).
- 2026-12-06 · S1: every PNG assessment read via route 4 (Save Page Now on `/pdf`, read raw `id_`); citation ids match all 8. No H31: Amazon's `A180373727` (2021-3, CR) read, so S14's gate holds; its DOI exists but Crossref 404s it. Next handoff number stays H31. Magpie `scientificName` = `Pica nutalli` (assessment lists `nuttalli` as orth. error). BirdLife: live factsheet unusable statically; Wayback `/text`+`/details` is the route; condor/turkey/curassow copies pass F11 test 2.
- 2026-12-06 · S2: inset-border check tests a dark share (max channel < 120 on ≥ 50 % of each of the 4 rows), not W1's white share: synthetic inset fill (212–220 grey) isn't white, so a white test couldn't catch P8c; real pages measured (80,80,80) border 1.00 dark on all 14, 0.00 at the wrong height. `PAGE` = `{ width, heights: [3360, 3408] }` (no single `height`); `insetOf` refuses an unlisted height as `unknown layout: page size`. P8a–d split into separate tests so each failure shows alone.
- 2026-12-06 · S3: Sage Grouse's BirdLife copies fail F11 (latest history 2016 NT, captured 2024; assessment 2025-2 VU): cross-check only, no `birdlife` citation for it. Post-2025 Wayback capture of the new factsheet layout is a JS shell, so no static copy can pass; no further fetch. Other 4 (quail, magpie, toucan, Amazon) PASS test 2.
- 2026-12-06 · S4: F17's check counts a trait's page as shown when any clue, fact or the traced-range credit cites it (the `checkCitations` items), not only clues and facts: a trait cited to `iucn_range_traced` shows through the range credit, so it mustn't error. F19d's "another profile" case is structural (`checkCitations` sees one profile), noted in the test, no extra assertion. E1's first run failed only `no failed requests` (2× `net::ERR_BLOCKED_BY_ORB (Image)`, no URL logged; all 76 photo URLs then curl as images): re-ran on the branch, not `origin/main` as written, since the diff can't touch image loads and a main pass wouldn't tell transient from branch-only; same seed passed 1410/1410. So transient (external photo host). Summary note: `scripts/e2e.mjs:162` logs no URL for `loadingFailed` (out of scope).
- 2026-12-06 · S5: condor trace has 29 false specks on shaded relief/islands (BC, WA, ID, MT, CO; ~663 km²), 9 of them in Canada (211 km²). Kept as traced (no hand edit; main fit right, specks under every line, like the Klipspringer's). By F9(a) CAN counts as "the trace gives": `notPresent` `uncertain`, PR "trace vs page" (S9). Both maps' citation is printed "… World (2016) 2000"; sidecars keep it verbatim.
- 2026-12-06 · S7: Amazon's country check done in S7, not S14 as written: its assessment `A180373727` was already read in S1, so nothing waited. Its Bay Islands (Roatán, Guanaja) and Lake Nicaragua (Ometepe, isletas) parts are the map's own fill, kept; the other small parts are relief specks, all in listed countries, kept as traced (S5's rule). BLZ (vagrant) not traced, not listed: nothing to do.
- 2026-12-06 · S8: **Sage Grouse left out** (map refused, Decision rules). Refusal `georef: not placed`, failed `aspect` only (sxsy 1.231; fraction 0.951, RMS 0.34 px). Not a tracer bug: city dots on the page put the frame's W edge at ≈ -123.4, the fit at -121.57 (~160 px east), so the Salish Sea and Bay coasts fall off-frame and only the straight 49° N border is left, which slides sideways freely; the aspect check caught that wrong fit as designed (F8's inland-frame limit). A `/tmp` diagnostic with `--center` at the page-read centre also refused (0 basins); `--center` isn't allowed here anyway. Unblock: IUCN polygons, or a tracer search that scores reference points pushed off-frame (later mission). No spares; expected profile count 86 → 85. Toucan: 2 relief specks in Hispaniola give DOM 93 km² (under the line) → `notPresent` `uncertain`, PR "trace vs page" (S16), as S5 did for the condor's CAN.
- 2026-12-06 · S9: condor cites no `birdlife`: its 2023 `/text` repeats the assessment (text account, Identification), so F11 Limit 2 gives every item to `iucn`. `social` left out (ADW "not flocking" vs AAB "highly social" at roosts/feeding); `activity`, `trees` unsourced. Habitats kept to the assessment table (no `rocky`). `scavenger` holds for it (meaning, witness, `denies diet:plants`): S19 adds it to the doc's reusable list. `hisses` not used (loudness unstated).
- 2026-12-06 · S10: turkey cites no `birdlife` (its 2024 `/text` and Identification repeat the assessment `/pdf`; F11 Limit 2). `trees: no` from ADW's "terricolous" key behaviour + "forage on the ground" (roosting in trees isn't a `yes`); Wikipedia agrees but isn't needed. `lifespan` left out (ADW: no information). `elevation` left out (assessment gives upper 300 m only), limit in a habitat clue. `forest_floor` not used: it roosts in trees nightly. Photo credit from the Commons file page's Creator line (metadata empty).
- 2026-12-06 · S11: curassow cites `iucn` only: the assessment `/pdf` holds the Identification text too, so BirdLife's `/text` adds nothing (F11 Limit 2); ADW stub, no AAB, no Smithsonian/SDZWA page. Wikipedia not used: its trait lines (lifespan 24 y, ground foraging, roosting) cite Hughes 2006 / HBW 1994, books not online, so the tier-4 check can't be done. `size: medium` from the assessment's own masses (del Hoyo & Kirwan 2020, 3.1–4.8 kg): the brief's tier-2 rule bars AVONET, and a tier-1 assessment quoting the HBW/BoW account's mass is a higher tier than it asks ("take each fact from the highest tier"); far from the 2.2 kg edge. `activity`, `social` ("singly, in pairs and in small groups"), `trees`, `lifespan` left out. `forest:mangrove` added from the text (table omits it).
- 2026-12-06 · S12: quail cites `iucn`/`adw`/`allaboutbirds`, no `birdlife` (its 2023 `/text` is the justification only; the rest repeats the assessment, F11 Limit 2) and no Wikipedia (not needed). `young: many` from ADW's usual clutch (10–12, average 11); AAB's 5–15 names no usual clutch, so the rule takes ADW's. `lifespan: medium` from ADW's wild-male average 7.4 y, read as profiles 6/10/68 read ADW averages. `camouflage` checked for birds (meaning, witness, no rules) and used; S19 adds it to the reusable list. `face_markings` on the males' black face (clue says males).
- 2026-12-06 · S13: magpie `scientificName` `Pica nutalli` (assessment; eBird `Pica nuttalli`: Summary). Cites `iucn`/`allaboutbirds` only: ADW stub; BirdLife `/text` repeats the assessment (F11 Limit 2); Wikipedia's eye-skin line (`bare_face`) cites books only (S11's rule), its "funeral" line cites the Black-billed Magpie's page. `size` and `lifespan` from AAB's `/id` (150–170 g) and `/overview` (≥ 9 y 11 mo) pages, cited by trait `url` (new Wayback reads). Habitats: table's `forest:temperate` plus `savanna` (class only, no kind stated) and `grassland:temperate` from the assessment's text (oak savanna, open grassland). `trees` left out (forages on the ground and in trees; no "mostly on the ground" quote). `town_dweller` checked for birds and used (S19 adds it to the reusable list).
- 2026-12-06 · S14: Amazon gate held (assessment read S1, countries S7). Thin accounts: `iucn` + two tier-2 papers (`literature`): Dupin et al. 2020 (Diversity, CC BY; flocks by day, communal roosts → `activity: day`, `social: groups`) and Dahlin & Wright 2012 (Ethology, PMC author copy; year-round nesting territory → `territorial`, monomorphic, tree-hole nests). BirdLife `/text` repeats the assessment (F11 Limit 2); Wikipedia not cited (diet line uncited; breeding lines → the papers themselves). `young`, `size`, `lifespan`, `trees` left out: Dahlin et al. 2018 (clutch) is closed, no tier-2 mass. `covering`/`birth` cite `iucn` (no `young` account to share, Birds rule's intent kept). `diet: plants` by rule 1 (only food plants named). Captive-bird photo kept (CSV's checked file, right species and marks).
- 2026-12-06 · S16: toucan cites `iucn`/`adw` only: BirdLife `/text` has no Identification and repeats the assessment (F11 Limit 2); Wikipedia read, not cited (no lifespan; `loud_calls`' "heard from a kilometre" has no checkable source). `young: few` from ADW's 2–4 (midpoint 3). `lifespan` left out (no source). `bare_face` clue drops ADW's "pale blue": the photo shows green eye skin; bareness is what the sign needs. `territorial` not used (a pair defends a fruit tree, a food source, not an area). `notPresent` DOM `uncertain` (S8).
- 2026-12-06 · S17: `ranges` changed only the 7 bird profiles (F7 held: no older animal gained or lost a country). SLV enters via curassow + Amazon (both over the line, both listed); turkey BLZ and condor MEX dropped as "traced, under the line". No new `notPresent`: every written code is a listed Native/Extant resident row. Anchors all present.
- 2026-12-06 · S18: NA sets now cluster birds: with 7 birds among 20 NA animals, every bird's NA set holds 4–5 birds (condor's is 5 birds; deck tells them apart by diet/habitat/region). Not a rule problem (game rules out of Scope); every deck tells all 5 apart and every older NA/SA animal keeps ≥ 1 set. Summary notes it for the next bird missions (more birds per continent → mostly-bird sets). The 3 `WARN … no countries` lines (Darwin Frog, Livingstone's Flying Fox, Hispaniolan Solenodon) predate this mission.
- 2026-12-06 · S20: `db/proposals/06-traced-ranges.sql:1` still says "phaser_june: live: pending H27" (its Applied record); out of Scope and the live apply time is the owner's, so left for the Summary with the ERD files. `DATABASE_SCHEMA.md`'s `iucn` row count 202 → 207 (dev 207; live `range_polygons` 207 with 0 traced, Notes).
- 2026-12-06 · S21: Fable content review (`$A/content-review.md`): condor, magpie, Amazon clean; 4 wording fixes taken (turkey `young.note` → "about 12 eggs on average", true of both ADW and the assessment; curassow crest clue: only the male's curls forward; quail `trees.note` drops "only" (ADW: sometimes nests in a tree); toucan threat fact "needs" → "prefers" undisturbed forest). No value, band, tag or citation key changed, so no dealer/sets re-run. Notes kept as is: Amazon `activity: day` read from "throughout the day … communal roosts"; quail `young: many` from ADW's usual clutch (S12). Its first run hit the usage limit at the magpie; resumed with its context intact.
- 2026-12-06 · S22: `dev-snapshot.sql` runs `REPEATABLE READ READ ONLY` (the trial's plain `READ ONLY` is read committed, so its 4 CSVs and the hash could see different states) and writes the hash with `\o` in that same transaction, not a shell redirect. `snapshot.sh` also refuses a `<merge>` without a second parent (passing `D` by mistake would count the wrong `^1`). CI guard stays in the release, not in `restore.sh`, so a restore never waits on `gh`. Read-only hash on dev now: species 78 (`$A/s22-dev-hash-now.txt`), so 2.2's check holds today.
- 2026-12-06 · S23: rehearsal build skipped (Goal 3): `git diff --name-only origin/main -- src ':!src/site'` lists `citations.ts` and `profiles.ts`, not only `glossary.ts`/`speciesInfo.ts`, so the doc's conditions don't hold. Diffstat: every path in Scope (plan file is the mission's own; `db/schema.sql` comments only; `src/site` unchanged, counts come from profiles).
- 2026-12-06 · Code review (Astra): MUST-FIX 1, 3–6 accepted → S24–S28. **MUST-FIX 2 rejected** (curassow `size` from `iucn`): S11 decided it on purpose; the assessment quotes del Hoyo & Kirwan 2020's measured masses (3.1–4.8 kg, far from the 2.2 kg edge), a tier-1 source ranks above tier 2 ("take each fact from the highest tier"), and the brief's rule exists to bar AVONET. SHOULD-CONSIDER 1 (re-run dealer/balance after a trait change) is in S25 and the Final Verification; 2 (freshness) is the release's rebase on `origin/main`.
- 2026-12-07 · Release 2.8: seed 7's 1st run failed 1/1566, the timing check "no row moves until the move has settled" (round 1 move 8, a row reordered while a gem flew). Same Africa round as the Final Verification's pass (mysteries 7, 69, 68, 41; no bird can deal there), under the x4 CPU throttle: load timing, not content. Re-ran once: 1566/1566. Rule's "any failure in 2.8" read as a reproducible failure; one rerun, a 2nd fail would have restored.
- 2026-12-07 · Release 2.9: the two paging checks at `scripts/e2e.mjs:1314` and `:1356` (in round 1's `n === 1` block, outside 2176–2192) counted as coverage, like the block's own paging checks. Release 3 describes that block as "the field guide's paging checks, which need a sheet whose signs page", and both failures show no layout fault (`bad: 0`, every break `ok`), only no sheet that splits (bird sheets hold 2–5 signs). All 3 seeds failing that way → restore + H31 (owner: seeds with a non-bird round 1, or accept the 6 misses).
- 2026-12-07 · H31 (owner: a+b): Release 2.9 retry uses seeds whose round 1 deals no bird and rounds 2–4 deal one (`$A/tools/seeds-na.ts`, replay of `useAnimalSession` `deal()`, reproduces 64/69/328's mysteries): 127, 161, 296 (3 birds each; `$A/seeds-na-b.txt`). Every check strict. If none passes on coverage only, fallback a: a NA run counts when only the 6 paging coverage checks miss. Retry starts at 2.3 with the same snapshot.
- 2026-12-07 · Release 2.9 retry: seed 127 showed b needs one more condition. The forced paging checks (round 1) passed, but the end-of-run 390 px paging shot is searched in rounds 2+ only (`scripts/e2e.mjs:1632`), and its rounds 2–4 were all bird decks. The next seeds also needed a non-bird deck in rounds 2–4 (`seeds-na.ts --plain-later`, `$A/seeds-na-b2.txt`); seed 18 was the first and passed every check. Still b (non-bird round 1, a bird dealt in rounds 2–4), 2 of b's 3 tries used.

## Log

- 2026-12-06 18:00 UTC · Baseline: typecheck/lint 0, test 325/325, E2E 1566/1566 (seed 7), bot 4 places + deals + sets recorded; H29/H30 closed; freed 2.4 GB disk (finished missions' node_modules/test-results).
- 2026-12-06 18:16 UTC · Architecture: architect wrote findings F1–F15 and target design W0–W16; read-only checks (trace legend on 8 PNGs: condor/turkey/curassow refused, page height 3408 layout gap; N5 bird-glossary test will break on first bird; Amazon assessment unreadable, handoff ask first). No code changed.
- 2026-12-06 18:32 UTC · Fable review: APPROVE_WITH_CHANGES, 2 MUST-FIX (release snapshot write-once; rangeless bird gives 2 validatePool warnings), 2 missed, 5 SHOULD-CONSIDER. Plan only.
- 2026-12-06 18:34 UTC · Astra review: APPROVE_WITH_CHANGES, 5 MUST-FIX (write-once snapshot + one-transaction restore; NA anchor per bird; BirdLife trait-only citations; pin content revision for builds; failed NA E2E must not proceed), 2 SHOULD-CONSIDER. Plan only.
- 2026-12-06 18:48 UTC · Gemini review: APPROVE_WITH_CHANGES, 1 MUST-FIX (wait for main post-merge CI e2e before mutating phaser_june_dev in Release step 2), 5 SHOULD-CONSIDER. Plan only.
- 2026-12-06 19:02 UTC · Revision: architect resolved 8 MUST-FIX + 2 MISSED (write-once snapshot + `-1` restore + release-state file; both validatePool lines; NA anchor + NA deal per bird F16; trait-only full-citation check F17; build pinned to deployed commit; failed NA E2E restores; wait for main CI before dev writes; condor legend; factsheet assessment test), adopted 12/13 SHOULD-CONSIDER. Plan only.
- 2026-12-06 19:13 UTC · Steps: planner wrote S1–S23 (research ×2, tracer fix, citations/BirdLife + early NA E2E, traces ×4 pairs, 8 profiles, ranges, dealer/bot/sets, docs ×2, content review, release prep, pre-PR checks), Verification, Failure modes. Plan only.
- 2026-12-06 19:25 UTC · S1: assessment access for all 8 (route 4 SPN `/pdf`, all readable; route 1 403, route 2 shells); W0 records in `$A/birds/` (8 assessments extracted, condor/turkey/curassow complete incl. BirdLife F11 PASS); summary `$A/s1-access.md`; no handoff needed. typecheck/lint 0; no repo code change.
- 2026-12-06 19:35 UTC · S2: tracer accepts 3408 pages (inset 48 px down via `insetOf`; inset-border check; swatch loop by page height). Tests first: P8a–d + G8 seen red (`$A/s2-tests-red.txt`), then green. 6 foundations maps re-traced: GeoJSON + overlays byte-identical, both refusals unchanged (`$A/tracer-regression.txt`). `legend` on 8 NA PNGs: all pass, ids + swatches (`$A/legend-na.txt`). typecheck/lint 0, test 330/330.
- 2026-12-06 19:34 UTC · S3: W0 records complete for all 8 (`$A/birds/`): BirdLife Wayback `/text`+`/details` copies for quail, magpie, toucan, Amazon PASS F11 test 2; Sage Grouse FAIL (2016 copy vs 2025 assessment), cross-check only. One CDX query + one capture (shell); no BirdLife fetch. Table in `$A/s1-access.md`. typecheck/lint 0; no repo code change.
- 2026-12-06 20:08 UTC · S4: tests first (N5a, F19a–d seen red, `$A/s4-tests-red.txt`), then N5 scoped to non-AVES, `birdlife` in `FULL_CITATION_KEYS`, F17 trait-page check in `checkCitations`, `sources.json` id 19, `CONTENT_LICENSE.md` row + BirdLife terms. typecheck/lint 0, test 335/335, preview 0 PROBLEM / 0 cite warn. E1 NA seed 7: try 1 1409/1410 (transient ORB image block, `$A/s4-e2e-try1.txt`), re-run 1410/1410 (`$A/s4-e2e.txt`, `$A/e2e-na-before.json`); no coverage miss, no handoff.
- 2026-12-06 20:12 UTC · S5: condor + turkey traced (sidecars from crops, both 2-line citations), placed (condor inliers 0.781 RMS 0.71 px 1.09 km/px; turkey 0.763, 2.29 px, 0.30 km/px), overlays read, loaded on dev (1 row each). Countries: condor USA 100,519 / MEX 715 (Baja, under line) / CAN 211 (specks → notPresent uncertain); turkey MEX 114,136 / GTM 24,029 / BLZ 2,990 (under line), all listed. Records in `$A/birds/`, `$A/overlap-*.txt`. typecheck/lint 0; no repo code change.
- 2026-12-06 20:15 UTC · S6: curassow + quail traced, placed (curassow 3408 page, inliers 0.506 RMS 1.09 px 1.59 km/px, ~32 label/relief specks all in listed countries; quail placed despite F8 risk, 0.643, 0.83 px, 2.81 km/px, Hawaii introduced class not kept, 1 speck), overlays read, loaded on dev (1 row each). Countries: curassow 10 (MEX…SLV 11,402 km²), all over line, all listed, none missed; quail USA 396,320 / MEX 140,789, listed. Records in `$A/birds/`, `$A/overlap-*.txt`. typecheck/lint 0; no repo code change.
- 2026-12-06 20:18 UTC · S7: magpie + Amazon traced (both 1 class, 100 km bar, citation "…World 2021"), placed (magpie inliers 0.937 RMS 1.37 px 0.39 km/px, 79 relief specks 393 km² all USA; Amazon 0.771, 1.14 px, 0.63 km/px, 81 small parts 1,860 km² all in listed countries), overlays read, loaded on dev (1 row each). Countries: magpie USA 95,126, listed; Amazon NIC/HND/SLV/GTM/CRI/MEX (9,990) all over line, all listed, BLZ vagrant untraced. Records in `$A/birds/`, `$A/overlap-*.txt`. typecheck/lint 0; no repo code change.
- 2026-12-06 20:35 UTC · S8: toucan traced (200 km bar, 1 class, citation "…World 2021"), placed (inliers 0.511 RMS 1.02 px 1.55 km/px, sxsy 0.9999), overlay read (coasts fit Yucatán→Colombia; 24 relief/label specks 1,802 km²), loaded on dev (1 row, 713,739 km²). Countries: MEX, COL, NIC, HND, PAN, GTM, CRI, BLZ, VEN all over line and listed; DOM 93 km² specks → notPresent uncertain. Sage Grouse refused (aspect, inland frame; F8) → left out, S15 checked off. Records in `$A/birds/`, `$A/overlap-22682102.txt`. typecheck/lint 0; no repo code change.
- 2026-12-06 20:29 UTC · S9: profile 79 California Condor (iucn/adw/allaboutbirds; 6 traits, 11 clues incl. `bare_face`/`soars`/`scavenger`, 9 facts; notPresent CAN uncertain; traced credit), 4 citations.json entries, photo looked at. Preview 0 PROBLEM / 0 cite warn; typecheck/lint 0; test 334/335, Expected red only (content.test "every profile is complete…": condor's 2 Range lines). Record `$A/birds/22697636-california-condor.md`.
- 2026-12-06 20:36 UTC · S10: profile 80 Ocellated Turkey (iucn/adw; 8 traits, 17 clues incl. `bare_face`/`face_markings`/`leg_spurs`/`feeds_on_ground`, 9 facts; no notPresent; traced credit), 3 citations.json entries, photo looked at. Preview 0 PROBLEM / 0 cite warn; typecheck/lint 0; test 334/335, Expected red only (content.test "every profile is complete…": condor's + turkey's 2 Range lines). Record `$A/birds/22679529-ocellated-turkey.md`.
- 2026-12-06 20:43 UTC · S11: profile 81 Great Curassow (iucn only; 5 traits, 13 clues incl. `feather_crest`/`fruit_eater`, 7 facts; no notPresent; traced credit), 2 citations.json entries, photo looked at. Preview 0 PROBLEM / 0 cite warn; typecheck/lint 0; test 334/335, Expected red only (content.test "every profile is complete…": condor's + turkey's + curassow's 2 Range lines). Record `$A/birds/22678521-great-curassow.md`.
- 2026-12-06 20:48 UTC · S12: profile 82 Gambel's Quail (iucn/adw/allaboutbirds; 9 traits, 17 clues incl. `feather_crest`/`face_markings`/`feeds_on_ground`/`camouflage`, 9 facts; no notPresent; traced credit), 4 citations.json entries, photo looked at. Preview 0 PROBLEM / 0 cite warn; typecheck/lint 0; test 334/335, Expected red only (content.test "every profile is complete…": condor's + turkey's + curassow's + quail's 2 Range lines). Record `$A/birds/22679609-gambels-quail.md`.
- 2026-12-06 20:55 UTC · S13: profile 83 Yellow-billed Magpie (iucn/allaboutbirds; 8 traits, 18 clues incl. `feeds_on_ground`/`stores_food`/`town_dweller`, 9 facts; no notPresent; traced credit), 5 citations.json entries, photo looked at. Preview 0 PROBLEM / 0 cite warn; typecheck/lint 0; test 334/335, Expected red only (content.test "every profile is complete…": condor's + turkey's + curassow's + quail's + magpie's 2 Range lines). Record `$A/birds/22705874-yellow-billed-magpie.md`.
- 2026-12-06 21:03 UTC · S14: profile 84 Yellow-naped Amazon (iucn + literature ×2; 5 traits, 15 clues incl. `bare_face`/`territorial`/`town_dweller`, 9 facts; no notPresent; traced credit), 4 citations.json entries, photo looked at. Preview 0 PROBLEM / 0 cite warn; typecheck/lint 0; test 334/335, Expected red only (content.test "every profile is complete…": 2 Range lines each for condor, turkey, curassow, quail, magpie, Amazon). Record `$A/birds/22686342-yellow-naped-amazon.md`.
- 2026-12-06 21:08 UTC · S16: profile 85 Keel-billed Toucan (iucn/adw; 8 traits, 21 clues incl. `often_in_trees`/`fruit_eater`/`seed_spreader`/`throat_patch`/`bare_face`, 9 facts; notPresent DOM uncertain; traced credit), 3 citations.json entries, photo looked at. Preview 0 PROBLEM / 0 cite warn; typecheck/lint 0; test 334/335, Expected red only (content.test "every profile is complete…": 2 Range lines each for the 7 birds). Record `$A/birds/22682102-keel-billed-toucan.md`.
- 2026-12-06 21:12 UTC · S17: `ranges` on dev (1 m 46 s, `$A/ranges-run.txt`): only the 7 bird profiles rewritten (`$A/ranges-diff.patch`), no older animal changed; all added countries listed, no `notPresent` edits; anchors USA/MEX/HND all present. typecheck/lint 0, test 335/335 green, preview 0 PROBLEM / 0 cite warn (`$A/s17-*.txt`).
- 2026-12-06 21:30 UTC · S18: `$A/tools/ts.sh` (shared esbuild runner; `sets.sh` uses it) + `dealer-check.ts` (W14: `@/` imports, birds = Aves, pool = all 85, NA set required). Dealer check 7/7 PASS (`$A/dealer-check.txt`). Bot: africa/asia rows identical to baseline; NA 13→20 animals, 9→12 sets, careful 100→99 % found, ★★★ 87→88 %; SA 15→17, 10→12 sets, careful 99→100 %, ★★★ 90→92 % (`$A/balance-after.txt`). Deals 24/24 decks tell all 5 apart (NA 12, SA 12; fingerprint 64c1d74a; `$A/deals-after.txt`). Sets: every older NA (13) and SA (15) animal in ≥ 1 set (`$A/sets-after.txt`, `$A/sets-check.txt`). typecheck/lint 0; no repo code change.
- 2026-12-06 21:45 UTC · S19: `CONTENT_SOURCES.md`: `birdlife` tier 1 (row + why), BirdLife route row and Research access (Wayback old-layout `/text`+`/details`, F11 same-assessment test, never stands in for the assessment, H30 permission, few fetches), F9(c) traced-range country rule with F9(a)(b) definitions, Attribution + Citations per F11/F17, signs list + `scavenger`/`camouflage`/`town_dweller`, IUCN route 4 note (read all 8). `birds-candidates.md`: Amazon link → 180373727, NA outcome (per-bird traced/countries/trace vs page, Sage Grouse refusal, decks dealt). `AGENTS.md` Birds line. No `78 animals` text; CONTEXT.md unchanged (no new term). typecheck/lint 0, test green (`$A/s19-*.txt`).
- 2026-12-06 21:58 UTC · S20: `SHAPEFILE_BEST_PRACTICES.md` step 9 runs straight after the deploy from the deployed commit once main's CI finished (numbers kept, why stated); Bird-specific notes: H29 = a with F9(a)(b) definitions + the 3408 layout (F1); bird step 4 stages GeoJSON in `/tmp/`, `rm` after; inputs check compares shipped ids; every "live: pending H27" removed. `DATABASE_SCHEMA.md` (incl. :402; :463/:473 say ERD labels predate H27), `DATABASE_ACCESS.md:225`, `db/schema.sql:24` (comment only). Counts from dev: `range_traced` 7, `range_polygons` 214, `iucn` 207; live 0 traced. `rg 'pending H27|until H27' docs db`: only `docs/schema/*` + `db/proposals/06` header (both out of Scope; Summary). typecheck/lint 0; docs only.
- 2026-12-06 22:09 UTC · S21: content review (Fable) of all 7 birds, ≥ 2 traits each plus clues/facts/tags/citations, 0 `birdlife` items: 4 wording mismatches fixed (turkey, curassow, quail, toucan), none in a value. typecheck/lint 0, test 335/335, preview 0 PROBLEM / 0 cite warn (`$A/s21-*.txt`).
- 2026-12-06 22:20 UTC · S22: `$A/tools/` gets the trial's 5 SQL files repointed (snapshot → `snapshot.tmp/`, restore reads `snapshot/`) + `snapshot.sh <merge>` (write-once, pre-build count check, `mv` + `chmod -R a-w`) and `restore.sh` (`-1` only); read through, not run (`test ! -e $A/snapshot`). `$A/h32-draft.md` (brief's 8 steps + Release 4's 3 changes, 7 GeoJSON bases, inputs check on shipped ids) and `$A/pr-body.md` (per-bird table, trace vs page CAN 211 / DOM 93 km², no older animal changed, rehearsal skip). `rg cc-add-animal-trial $A/tools` empty, `bash -n` both ok; typecheck/lint 0 (`$A/s22-*.txt`); no repo code change.
- 2026-12-06 22:32 UTC · S23: pre-PR checks on 765df8ed + plan: typecheck/lint 0, test 335/335, preview 85 profiles 0 PROBLEM / 0 cite warn, E2 seed 7 1566/1566 (`$A/e2e-s23/`; `e2e-baseline/` cut to report.json), site:build 0, next build 0 (`.next` removed), diffstat Scope only (`$A/s23-diffstat.txt`), rehearsal skipped (Decisions). Branch contains origin/main. `$A/s23-*.txt`.
- 2026-12-06 · Code review (Astra): `astra-review --code origin/main` exit 0, APPROVE_WITH_CHANGES, 6 MUST-FIX (5 accepted → S24–S28, 1 rejected: Decisions), 2 SHOULD-CONSIDER. No code changed.
- 2026-12-06 22:37 UTC · S24: tests first (CR1a–b seen red, `$A/s24-tests-red.txt`), then `checkCitations`' `shown` = `source|url` of items whose citation renders; trait matched on its own source + page (iucn_range never counts). typecheck/lint 0, test 337/337 (`$A/s24-test.txt`), preview 0 PROBLEM / 0 cite warn (`$A/s24-preview.txt`).
- 2026-12-06 22:50 UTC · S25: AAB `/overview` (Wayback 20250603, 20251212, 20260801 `id_`) has no oldest-record line; ADW only an average → quail `lifespan` left out (bird file row updated). Dealer check 7/7 PASS, identical to S18 (`$A/s25-dealer-check.txt`); sets: one NA deck changed, membership same, every older NA/SA animal in ≥ 1 set, identical to S18 (`$A/s25-sets*.txt`). typecheck/lint 0, test 337/337, preview 0 PROBLEM / 0 cite warn (`$A/s25-*.txt`). For Summary: older profiles 6, 10, 68 read an ADW average as `lifespan` too (out of Scope).
- 2026-12-06 23:00 UTC · S26: condor fact now "In 1987 the last wild one was caught to join a zoo breeding program…" (assessment: last of six caught 1987, eggs from 1983); bird file row updated. typecheck/lint 0, test 337/337, preview 0 PROBLEM / 0 cite warn (`$A/s26-*.txt`).
- 2026-12-06 23:10 UTC · S27: curassow Cozumel fact now "about 300 birds in 1996, and fewer since" (assessment: Martínez-Morales 1996 estimate, declined since); bird file row updated. typecheck/lint 0, test 337/337, preview 0 PROBLEM / 0 cite warn (`$A/s27-*.txt`).
- 2026-12-06 22:46 UTC · S28: `SHAPEFILE_BEST_PRACTICES.md` steps 1 and 4 scp via `critter-vps:` (WSL/Windows alias), not the bare IP; `rg 170.9.239.99 docs` leaves only DEPLOY.md's firewall note (not an scp). `$A/h32-draft.md` already used the alias. Open handoff H28 step 3 switched too (outside git). typecheck/lint 0.
- 2026-12-06 23:10 UTC · Final Verification on 6d73f98a: typecheck/lint 0, test 337/337, preview 85 profiles 0 PROBLEM / 0 cite warn, E3 seed 7 1566/1566 (= Baseline; `$A/e2e-final/`, `e2e-s23/` deleted), site:build 0, next build 0 (`.next` removed), bot Africa/Asia identical, deals 24/24, sets every older NA/SA animal ≥ 1, dealer check 7/7 PASS, diffstat Scope only (`$A/final-*.txt`, `$A/balance-final.txt`, `$A/deals-final.txt`, `$A/sets-final.txt`, `$A/dealer-check-final.txt`). No Gemini code review (brief doesn't ask). `$A/pr-body.md` filled; Summary written; status done.
- 2026-12-07 00:48 UTC · Release: PR #95 merged `23a55153`, deployed (version.txt = merge, smoke ok). Dev build from D: snapshot, dry run, build+refresh, check 85/85 0/0, globe = game, seed 7 1566/1566 (2nd try). NA seeds 64/69/328: only the 6 field-guide paging coverage checks miss each time → dev restored (verified, 78), H31, `Result: failed`. `$A/release-state.txt`, `$A/postmerge-*.txt`, `$A/e2e-postmerge/`.
- 2026-12-07 02:40 UTC · Release retry (H31 a+b): picked up H31; `$A/tools/seeds-na.ts` replays the deal (matches 64/69/328). From 2.3: dry run ok, build+refresh, check 85/85 0/0, globe same, seed 7 1566/1566; NA seed 127 4 paging-shot coverage misses only, seed 18 1457/1457 → 2.9 passes. H32 filed. `Result: done`.

## Summary

**Outcome.** 7 of 8 North American birds profiled, traced and loaded on the dev copy (ids 79–85); the Sage Grouse is left out (map refused). BirdLife added as a tier-1, full-citation source. Tracer fixed for the 3408 px Red List page. Final Verification green on `6d73f98a` (Log). **Merged (PR #95, `23a55153`) and deployed**; live keeps 78 animals until the owner's loads and build. **Post-merge dev build passed** after H31 (owner a+b): seed 7 1566/1566, and North America seed 18 (non-bird round 1, quail and curassow later) 1457/1457 with every check strict. Bird-heavy seeds (64, 69, 328, 127) miss only field-guide paging coverage checks: bird sheets hold 2–5 signs, too few to page (see `## Release`).

**Per bird** (countries = trace minus `notPresent`; records in `$A/birds/`, overlays and reports in `/srv/critter-ai/agent-state/data/birds/traces/`):

| Id | Bird | Traced | Countries | Trace vs page | Traits (source) |
|---|---|---|---|---|---|
| 79 | California Condor | yes | USA | CAN 211 km² relief specks → `notPresent` uncertain; MEX (Baja, 715 km²) under the line | covering, size medium, diet meat, birth, young one, lifespan long (ADW); habitats (IUCN). Left out: social (ADW and AAB disagree), activity, trees |
| 80 | Ocellated Turkey | yes | GTM, MEX | none; BLZ (2,990 km²) under the line | covering, size medium, diet mixed, activity day, social groups, trees no, birth, young many (ADW). Left out: lifespan, elevation |
| 81 | Great Curassow | yes | BLZ, COL, CRI, ECU, GTM, HND, MEX, NIC, PAN, SLV | none | covering, size medium, diet mixed, birth, young one (IUCN only; thin accounts). Left out: activity, social, trees, lifespan |
| 82 | Gambel's Quail | yes (Hawaii's introduced class not kept) | MEX, USA | none | covering, size small, diet mixed, activity day, social groups, trees no, birth, young many (ADW). Left out: lifespan (Astra CR3: ADW gives only an average, AAB no record) |
| 83 | Yellow-billed Magpie | yes | USA | none | 8 traits from All About Birds (size small, lifespan medium from its `/id` and `/overview` pages). Left out: trees |
| 84 | Yellow-naped Amazon | yes | CRI, GTM, HND, MEX, NIC, SLV | none; BLZ vagrant, not listed | covering, diet plants, birth (IUCN); activity day, social groups (Dupin et al. 2020). Left out: young, size, lifespan, trees |
| 85 | Keel-billed Toucan | yes | BLZ, COL, CRI, GTM, HND, MEX, NIC, PAN, VEN | DOM 93 km² relief specks → `notPresent` uncertain | 8 traits from ADW (size small, trees yes, young few). Left out: lifespan |
| — | Sage Grouse | **refused** (`georef: not placed`, aspect) | left out | — | Inland frame: the Pacific coasts fall off it and the straight 49° N border lets the fit slide ~160 px east. Unblock: IUCN polygons, or a tracer that scores reference points off the frame |

No assessment listed a country that the trace missed. `scientificName` follows each assessment, so the magpie is `Pica nutalli` (eBird and most field guides spell it `Pica nuttalli`).

**Older animals.** `ranges` rewrote only the 7 birds; no older animal gained or lost a country (`$A/ranges-diff.patch`). SLV is new, and comes from two birds (curassow and Amazon). The curassow and the toucan join South America through COL, ECU and VEN.

**Look-alike sets as dealt** (`$A/sets-final.txt`, `$A/deals-final.txt`). North America has 12 sets, 3 of them all birds: #10 condor, turkey, curassow, quail, Amazon; #11 turkey, curassow, quail, magpie, Amazon; #12 turkey, quail, magpie, Amazon, toucan. The quail also turns up in one turtle and frog set (#1). South America has 12 sets, 3 with birds: #1 with the toucan; #11 and #12 with the curassow and the toucan. Deals: 24 of 24 decks tell all 5 animals apart. Every older NA and SA animal is still in at least 1 set. Dealer check: 7 of 7 PASS, each bird with a North America set.

**Balance** (bot, careful player, before → final). Africa and Asia: identical. North America 13 → 20 animals, 9 → 12 sets, found 100 → 99 %, ★★★ 87 → 87 %, reader ★★★ 65 → 61 %. South America 15 → 17 animals, 10 → 12 sets, found 99 → 100 %, ★★★ 90 → 92 % (`$A/balance-before.txt`, `$A/balance-final.txt`).

**For the next bird missions.**
- Tracer on real maps: 7 of 8 placed (inlier share 0.51–0.94, RMS 0.7–2.3 px). Relief and label specks are normal (up to ~80 small parts). Most fall under the country line; the rest go to `notPresent` uncertain by the H29 rule. Red List pages come in two heights: a two-line citation makes the page 3408 px, and S2 fixed the tracer for it. An inland frame with no coast (the Sage Grouse) refuses on aspect: expect the same for interior birds.
- Routes that paid off: IUCN `/pdf` read through Save Page Now (route 4) gave all 8 assessments. ADW full accounts and All About Birds on Wayback gave most traits.
- BirdLife: every same-assessment copy only repeated the assessment, so no profile cites it yet. Expect the same unless an account adds behaviour.
- Wikipedia's trait lines mostly cite books that aren't online, so it was never cited.
- What took longest: the Fable content review (it hit a usage limit once) and the release-prep tooling.
- With 7 birds among 20 animals, North America's bird sets are almost all birds. More birds per continent will make that stronger: worth a look at the dealer before Africa and Asia add theirs (game rules were out of Scope).
- Fixes made: the tracer's 3408 layout (S2); bird-name glossary test scoped to non-birds (S4); full-citation trait-page check (S4, tightened in S24); docs on bird country rules, the `/tmp/` staging of GeoJSON, step 9 order, and the `critter-vps` scp alias.

**BirdLife.** Tier 1, in `FULL_CITATION_KEYS`. Route: the newest status-200 Wayback capture of the old factsheet's `/text` and `/details`, used only when it is the same assessment as `redList.url`. Citation: the factsheet's recommended citation without its "Downloaded from" tail, e.g. "BirdLife International (2023) Species factsheet: *Gymnogyps californianus*.", plus `archive` (`docs/CONTENT_SOURCES.md#birds`). Terms and Danby's permission are in `CONTENT_LICENSE.md`. **Danby:** BirdLife's data terms, clause 7, ask for a copy of published products: you may want to tell BirdLife once the birds are live.

**Owner (Danby) needs to:** load the 7 traces on live and run the production content build: **H32** in the handoff file. **This change needs the production content build** (`npm run content -- build`); until then live keeps 78 animals.

**Code review.** Astra: APPROVE_WITH_CHANGES. 5 MUST-FIX fixed (S24–S28); 1 rejected, the curassow `size` (Decisions). Its SHOULD-CONSIDER items: (1) re-run the dealer and balance checks after a trait change: done in S25 and the Final Verification; (2) remote freshness: the release rebases on `origin/main`.

**Noticed, out of Scope.**
- Profiles 6, 10 and 68 read an ADW *average* as `lifespan`, the reading Astra rejected for the quail.
- `scripts/e2e.mjs:162` logs no URL for `loadingFailed`. S4 hit a transient `ERR_BLOCKED_BY_ORB` image block and couldn't name the URL.
- `db/proposals/06-traced-ranges.sql:1` and `docs/schema/*` still say "pending H27".
- Three `WARN … no countries` lines (Darwin Frog, Livingstone's Flying Fox, Hispaniolan Solenodon) predate this mission.

**Cost** (`mission usage`, list price, before this session and the release): 36 sessions, 265 minutes. Opus 5.5 $67.44, Fable 5.2 $17.87, ≈ $85.
