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
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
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

- 2026-12-06 18:00 UTC · Baseline: typecheck/lint 0, test 325/325, E2E 1566/1566 (seed 7), bot 4 places + deals + sets recorded; H29/H30 closed; freed 2.4 GB disk (finished missions' node_modules/test-results).

## Summary
