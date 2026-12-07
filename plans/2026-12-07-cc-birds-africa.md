---
mission: cc-birds-africa
project: critter-connect
branch: agent/cc-birds-africa
status: active
started: 2026-12-07 04:44 UTC
---

# Mission: birds for Critter Connect, Africa

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


### Goal

1. **Eight African birds, playable**, as profiles in `db/content/animals/` with ids from 86, from the two Africa sets in `docs/research/birds-candidates.md`, each set with its alternate as a fourth bird (Danby's rule since North America, 2026-12-06):
   - AF1: Kori Bustard (*Ardeotis kori*, 22691928), Grey Crowned Crane (*Balearica regulorum*, 22692046), Southern Ground-hornbill (*Bucorvus leadbeateri*, 22682638), Shoebill (*Balaeniceps rex*, 22697583).
   - AF2: Ground Woodpecker (*Geocolaptes olivaceus*, 22680945), Southern Yellow-billed Hornbill (*Tockus leucomelas*, 22682384), Cuckoo Roller (*Leptosomus discolor*, 22682975), Pale Chanting-goshawk (*Melierax canorus*, 22695438).

   Each profile meets `docs/CONTENT_SOURCES.md`, its `## Birds` section included, as the North America birds did: sourced traits (a trait no source states is left out), its own clues and facts, a `citations.json` entry for every cited page, `redList` (with `notPresent` by the country rule), a traced range credited as `sources.iucn_range_traced`, and a photo checked by eye. `npm run content -- preview` prints no `PROBLEM` and no `cite warn` line for any of them. Re-run the dealer check on the real profiles, with four birds per set, and record the decks dealt.
2. **Each bird's range traced and loaded on the dev copy:** the 8 maps in `/srv/critter-ai/agent-state/data/birds/iucn-maps/` (Danby, 2026-12-07; every file's assessment matches its link in `birds-candidates.md`) go through `docs/SHAPEFILE_BEST_PRACTICES.md#bird-ranges-traced-from-red-list-maps` steps 2–3. Every traced country is checked against the assessment's Country Occurrence list by the country rule (docs, "Bird-specific notes": H29 = a).
3. **The game with the new birds, played on the dev copy before Danby builds live,** in the order `cc-birds-north-america` used and the docs now give (`docs/SHAPEFILE_BEST_PRACTICES.md`, step 9 after the deploy):
   - Before the PR: `ranges` once over every profile, every rewritten profile committed and its `notPresent` checked (older African animals can gain countries through the two-animal rule).
   - After the merge, deploy and live smoke, in the release session: a snapshot of the dev copy, `main` built into it, both refreshes, `content -- check` (the new total playable, 0 errors, 0 warnings), a plain `npm run e2e:fresh` (seed 7), and an Africa round that deals a bird (`E2E_PLACE=continent:africa`). If any of it fails, restore the snapshot and add a handoff item with the output. Reuse `cc-birds-north-america`'s release scripts (snapshot, restore, release-state file) from `/srv/critter-ai/agent-state/missions/cc-birds-north-america/`.
   - **Seeds for the Africa round (Danby, H31 = a+b, 2026-12-07):** prefer seeds whose round 1 deals a non-bird deck (so the field guide's paging checks have a sheet that pages) and that deal a bird in a later round; every check stays strict. If no such seed is found among a reasonable search, a bird round may miss only those field-guide paging coverage checks when every other check passes. Seed 7 always runs strictly.
4. **The live steps for Danby, ready to copy,** as one handoff item in H32's form (Definition of done).

### Why

Birds are live for North America (7 birds, ids 79–85, 2026-12-07). Africa is next in `cc-birds-list`'s suggested order: no bird there depends on missing Red List habitats, and Africa already holds most of the 78, so the birds join a full continent. The pipeline is proven end to end; this mission should be routine, and what it finds feeds Oceania, South America and Asia.

### Scope

In:
- New profiles `db/content/animals/86-…` onward, `db/content/citations.json`, `db/content/sources.json` (a new source only if a fact needs it)
- Other profiles: only what `npm run content -- ranges` rewrites, and the `notPresent` entries those rewrites force
- `src/clueGame/signs.ts`, `glossary.ts`, `speciesInfo.ts`, and their tests: only a sign, name or glossary entry these birds need, with every field the sign rules require
- `docs/CONTENT_SOURCES.md`, `docs/SHAPEFILE_BEST_PRACTICES.md`, `docs/research/birds-candidates.md`, `AGENTS.md`, `CONTEXT.md`
- The tracer (`scripts/trace-range.ts`, `scripts/trace/`) and the pipeline (`scripts/content.ts`, `src/clueGame/profiles.ts` checks, `tests/`): only to fix what these birds show is broken, tests first. The accuracy thresholds stay frozen.
- The dev copy `phaser_june_dev`: `range_traced` loads, `ranges`, snapshots and restores, the post-merge build of `main`, both refreshes, `content -- check`
- Traces, sidecars and overlays in `/srv/critter-ai/agent-state/data/birds/traces/` and beside the PNGs
- Reading live through `critter-connect.env.local.read-only`

Out:
- **Any write to live `phaser_june`.** The live trace loads and the content build are Danby's (handoff item).
- Other continents' birds, and the Sage Grouse (refused); H28 stays open for the remaining maps
- Game rules: size bands, questions, the dealer, suspect picking, balance settings
- The 85 animals' traits, clues, facts and photos, except what `ranges` and `notPresent` require (list other problems in the Summary, including the ADW-average lifespans on profiles 6, 10 and 68)
- The owner decisions still open: swimming flightless birds, migrants, and making the views draw the same shape on every refresh
- Committing PNGs, sidecars, GeoJSON, overlays, or rows of the BirdLife or AVONET data (the repo is public)
- Getting past bot walls or logins: eBird species pages, Birds of the World

### Definition of done

- **Baseline and final:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run e2e:fresh` against the dev copy (`CHROME_PATH=$HOME/.local/bin/chrome-nosandbox`), and the balance bot with `--places africa,asia,north-america,south-america`, plus the deals and sets checks `cc-birds-north-america` used, each result recorded in the plan.
  - The Asia, North America and South America rows must equal the baseline, unless a bird's range reaches one of them (then say which, and compare).
  - Africa's rows change; the Summary compares before and after.
  - Every older African animal is still in at least one suspect set, and every deck tells its animals apart.
- **Every database command** uses the dev-copy guard: load `critter-connect.env.local.dev-copy`, then check that `current_database()` is `phaser_june_dev`. Never `.env.local`. Never print a connection string or password.
- **Each traced bird:** its overlay looked at, its report kept, its countries matched against the Country Occurrence list by the country rule. A refused map is recorded with its refusal, never hand-edited to pass.
- **On the final commit before the PR:**
  - typecheck, lint and `npm test` exit 0;
  - `npm run e2e:fresh` passes against the dev copy;
  - `npm run content -- preview` gives no `PROBLEM` and no `cite warn` for the new birds;
  - `git diff --stat origin/main` touches only files Scope lists.
- **Artifacts** in `/srv/critter-ai/agent-state/missions/cc-birds-africa/`: for each bird, its sources and what each gave, its trace report and overlay path, and its country check; the `ranges` diff; balance, deals and sets before and after; e2e reports; the post-merge dev build's snapshot, build, check and e2e output.
- **Reviews:** the usual Fable, Astra and Gemini reviews. A reviewer checks a sample of every bird's traits against their cited pages.
- **Handoff:** one item for after the deploy, in H32's form (`/srv/critter-ai/handoff/critter-connect.md`, under `## Closed`): a fresh dump; `git checkout main && git pull --ff-only && npm ci` and the empty `git diff --stat <merge> HEAD -- db/content src/clueGame scripts/content.ts`; a loop that loads each bird's GeoJSON from `critter-vps` through `/tmp` only; `npm run content -- build`; both refreshes in one `-1` transaction with `SET LOCAL statement_timeout = 0`; `content -- check` with the exact line the post-merge dev build gave; and an Africa seed (from the dev run) to play, naming the birds it deals. Stop at the first refusal and paste the output. Under "After your reply (agents)": the inputs check comparing live and dev `range_traced` for the shipped ids, and the read-only counts on live.
- **The Summary contains:**
  - per bird: traced (yes or refused, and why), countries (with any "trace vs page" difference), traits and their sources, and any bird left out;
  - which older animals' countries changed, and why;
  - the look-alike sets as dealt, and the balance before and after. **Say how many of Africa's sets are all birds,** as North America's Summary did (3 of its 12), and whether Africa's larger pool keeps birds mixed with mammals: the evidence for Danby's call on whether the dealer needs a look before Asia;
  - what the next bird missions should know;
  - that the owner needs the live loads and the production content build (the handoff item);
  - the mission's cost (`mission usage`).
- **Release:** critter-connect's release rules (merge, `deploy`, live smoke), then the post-merge dev build (Goal 3). Until Danby's loads and build, live keeps 85 animals, and nothing breaks.

### Decision rules

- **Sourcing:** `docs/CONTENT_SOURCES.md` stays final. IUCN and BirdLife may be read and cited (BirdLife by Danby's email permission, 2026-12-06; its route and same-assessment rule are in the doc). Leave a trait out rather than guess. `size` from the highest-tier source that states a mass (`cc-birds-north-america` S11: a tier-1 assessment quoting a measured mass counts), never AVONET.
- **Assessments:** each bird's assessment is the one in its PNG's name. Read it as North America did (route 4: Save Page Now on `/pdf`). If one can't be read, add a handoff item asking Danby to save its `/pdf` into `iucn-maps/`, carry on with the others, and leave that bird out if the PDF isn't there when the profiles are finished.
- **A bird left out:** only when its map is refused, its overlay is visibly wrong, `notPresent` would remove every country, it loses its anchor country, or too few traits can be sourced for it to deal an Africa round. Finish the others; record why and what would unblock it. No spares; no birds off the list. The expected counts drop in every check; if `ranges` already ran with it, run it again without it.
- **Order:** the six picks (bustard, crane, ground-hornbill, woodpecker, yellow-billed hornbill, cuckoo roller) first, the Shoebill and the goshawk last. Ids in the order the profiles are finished.
- **Tracer problems:** a refusal stands. A bug these maps expose (not a threshold) may be fixed in Scope, tests first; every earlier map (the 6 test maps and the 8 North America maps) is re-run and must give the same result.
- **Signs:** add a sign only with every field the sign rules require, and only if one of these birds needs it to split its set. Never stretch an existing sign's meaning. A witness sentence must not name its holder (`witnessNameProblems`): `feeds_on_ground` can't go on the Southern Ground-hornbill or the Ground Woodpecker.

### Notes

- **What North America learned** (`plans/2026-12-06-cc-birds-north-america.md`, Summary, "For the next bird missions"): the tracer placed 7 of 8 (relief and label specks are normal; the 3408 px page is handled); inland frames with no coast refuse on aspect. IUCN `/pdf` through Save Page Now gave every assessment; ADW full accounts and All About Birds gave most traits (All About Birds covers no African bird). BirdLife's same-assessment copies only repeated the assessment, so no profile cites it yet. Wikipedia's trait lines mostly cite offline books, so it was never cited.
- **Tracer risk:** AF1's three picks have continent-scale ranges, the case the tracer handles worst at the borders; the Klipspringer's Africa map placed at 3.4 km per pixel with IoU 0.985, so Africa-scale maps can work. The Shoebill (low risk) is the fourth bird either way. AF2 is low risk. The Cuckoo Roller lives in Madagascar and the Comoros: island maps place well when the coasts are in frame.
- **Drafts:** `/srv/critter-ai/agent-state/missions/cc-birds-list/` has `birds-candidates.csv`, `birds-draft.json` and the dealer-check tool (`tools/dealer-check.ts`); `cc-birds-north-america`'s folder has the repointed copy and its release scripts. Starting points, not checked data.
- **Accounts:** the candidates doc notes AF2's ADW accounts are stubs. Expect thin traits there; the dealer check decides whether each bird still deals.
- **Live:** 85 animals since 2026-12-07 (H32); `range_traced` holds the 7 North America birds on live and dev, byte-equal.
- **Ids:** the last profile is 85; clue and fact ids are `species id × 100 + position`.
- No mission is running (2026-12-07).

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

From `4a1ee867` (= `origin/main` `23a55153` + mission start), 2026-12-07 ~04:50 UTC, Node v24.21.0. `node_modules` installed by the runner; no migrations (schema baseline `db/schema.sql`). Every DB command runs through the guard `$A/dev.sh` (`critter_dev/phaser_june_dev`); live reads through `$A/live-ro.sh` (`critter_reader/phaser_june`); both copied from `cc-birds-north-america` and checked. `A=/srv/critter-ai/agent-state/missions/cc-birds-africa/`. NA's tools copied to `$A/tools/`, paths repointed to this mission (`dealer-check.ts` still says `north-america`; repoint when it runs).

| Check | Command | Result | Output |
|---|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 | `baseline-typecheck.txt` |
| Lint | `npm run lint` | exit 0 (eslint + theme check) | `baseline-lint.txt` |
| Unit | `npm test` | exit 0, 337/337 pass, 68 s | `baseline-test.txt` |
| Balance bot | `node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,north-america,south-america` | exit 0, 6 m 16 s; careful found / ★★★: africa (27, 21 sets) 99% / 91%, asia (17, 15 sets) 99% / 82%, north-america (20, 12 sets) 99% / 87%, south-america (17, 12 sets) 100% / 92% | `balance-before.txt` (final asia, NA, SA rows must match it) |
| Deals | `balance-044.ts --deals --places africa,asia,north-america,south-america` | 60 sets (AF 21, AS 15, NA 12, SA 12), 60/60 decks tell all 5 apart, fingerprint `95181f8a` | `deals-before.txt` |
| Sets check | `$A/tools/sets.sh sets africa asia north-america south-america` | every animal is a seed with a set: AF 27/27, 21 sets; AS 17/17, 15; NA 20/20, 12; SA 17/17, 12 | `sets-before.txt` |
| E2E | `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox $A/dev.sh npm run e2e:fresh` | exit 0, 1566/1566 checks, seed 7, 13 m 55 s (Hairy Frog, Dama Gazelle escaped, Hirola, African Forest Elephant) | `baseline-e2e-full.txt`, artifact `e2e-baseline/` |

State (read-only queries):
- Dev `phaser_june_dev` and live `phaser_june` agree: 85 species, 207 `iucn`, 7 `range_traced` (the NA birds), 214 `range_polygons`, `clue_match_ranges` 85, `clue_match_places` 5.
- `iucn-maps/` holds all 8 Africa PNGs, each named with the assessment in `birds-candidates.md`. No assessment PDFs yet.
- Handoff: nothing `done` to pick up; H28 stays open (Asia, South America, Oceania maps).
- Disk 4.4 GB free (91%).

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

- 2026-12-07 05:10 UTC · Baseline: typecheck, lint, 337/337 unit, balance (4 continents), deals 60/60 (`95181f8a`), sets, e2e seed 7 1566/1566 all green; dev = live counts (85 species, 7 traced). Artifacts in `$A`.

## Summary
