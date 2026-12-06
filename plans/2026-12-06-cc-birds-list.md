---
mission: cc-birds-list
project: critter-connect
branch: agent/cc-birds-list
status: active
started: 2026-12-06 07:19 UTC
---

# Mission: bird sources, reference data and the first bird list for Critter Connect

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


### Goal

1. **Source rules for birds** in `docs/CONTENT_SOURCES.md`:
   - which source supplies which trait, how to reach it from the VPS, and how to cite it;
   - what each trait value means for a bird. Size is the body mass against the existing bands (`profiles.ts:160–164`). `young` is clutch size. `birth` is always eggs. `social`, `activity` and `trees` keep their current definitions. In particular, `trees` stays line 69's rule: yes only when the bird spends most of its active life up in trees and rarely comes down, not merely when it nests or perches there.
   - Each route is tried on at least 3 birds from the list, and the doc records what came back.
2. **Reference data on the dev copy:**
   - the BirdLife list and AVONET in their own `ref` schema on `phaser_june_dev` (for example `ref.birdlife_checklist`, `ref.avonet_birdlife`, `ref.avonet_ebird`, and the BirdLife↔eBird crosswalk);
   - loaded by a TypeScript script in the repo that can run again from the files in `/srv/critter-ai/agent-state/data/birds/`;
   - documented in `docs/DATABASE_ACCESS.md`, because a dev-copy refresh from a live dump wipes `ref`, and the doc must say how to reload it.
   The content build, the app and the tests never read `ref`: it's for choosing birds and drafting profiles.
3. **The bird list:** `docs/research/birds-candidates.md` in the repo, plus a full table in the mission folder.
   - **How many:** for each continent the game opens, 6 resident birds (Danby, 2026-12-05), in look-alike sets for the next missions to profile.
   - **Each row:** the SIS ID (= `iucnId`) and its Red List URL; the eBird species code; the BirdLife and eBird names; the Latin order and family (from AVONET; BirdLife's `Family` column is in English); AVONET mass and the size band it gives; diet and lifestyle; the Red List category; a Commons photo candidate; and which existing questions or new signs split it from its set.
   - **The sets make players compare:** 3 or more birds that share a size band or diet, split by one or two traits, across several orders per continent (not 6 birds from one family).
   - **A download list for Danby:** the Red List URL of every bird on the list, as a handoff item. He downloads each distribution-map PNG into `/srv/critter-ai/agent-state/data/birds/iucn-maps/` for the first bird mission.
4. **What the list needs from the game:**
   - plain names and glossary entries for every bird order and family on the list (`speciesInfo.ts`, `glossary.ts`);
   - the bird signs its sets need (for example crest, hooked bill, webbed feet, casque, long tail plumes), with every field `signs.ts` and the sign rules require.
5. **The size-band finding:** AVONET masses put most birds in `tiny` or `small`. Using the real list, the Summary says how many sets the existing bands split, which other traits and signs carry the deduction, and whether a band change is worth putting to Danby, with evidence. Don't change the bands (Out).

### Why

Danby wants birds in the game. `cc-birds-foundations` built the game side, the tracer and the range storage. This mission picks the birds and sets the source rules, so each later bird mission only researches, traces and adds one continent's birds.

### Scope

In:
- `docs/CONTENT_SOURCES.md`, `docs/DATABASE_ACCESS.md`, `docs/research/`, `AGENTS.md`, `CONTEXT.md`, `db/content/sources.json` (new bird sources), `CONTENT_LICENSE.md` (new sources' terms only)
- `src/clueGame/signs.ts`, `glossary.ts`, `speciesInfo.ts`, and the tests for them
- A new `ref` loader under `scripts/`, `package.json` if it needs a dependency, `tests/`
- The dev copy `phaser_june_dev`: the `ref` schema. Tracing a bird's PNG on the dev copy with the foundations tracer is fine, if Danby has already put PNGs in the folder.
- Reading live through `critter-connect.env.local.read-only`

Out:
- Any bird profile in `db/content/animals/`, and any write to the traced-range table except dev-copy tests
- Any write to live `phaser_june`
- The 78 animals' content, and game rules: size bands, questions, the dealer, suspect picking, balance settings
- Migratory birds: any `Migratory status` except `Not a migrant` (Danby, 2026-12-01), including altitudinal migrants and nomads. Also seabirds, and birds that are EX, EW or PE.
- Getting past bot checks or logins: eBird species pages (Anubis), All About Birds and IUCN (403 directly; use Wayback), Birds of the World beyond its free introduction. Use the eBird API, Wayback copies and open data instead.
- Committing the BirdLife CSV, AVONET files, or a copy of their rows. The repo is public, and IUCN and BirdLife terms forbid redistribution (`CONTENT_LICENSE.md`). The list in `docs/research/` names the birds and gives the reasoning; the full table stays in the mission folder.

### Definition of done

- Baseline and final: `npm run typecheck`, `npm run lint`, `npm test`, `npm run e2e:fresh` against the dev copy (`CHROME_PATH=$HOME/.local/bin/chrome-nosandbox`), and the balance bot. The bot's output for the 78 animals is identical before and after.
- Every database command uses the dev-copy guard from the 2026-12-01 trial brief: load `critter-connect.env.local.dev-copy`, then check that `current_database()` is `phaser_june_dev`. Never `.env.local`. Never print a connection string or password.
- Tests written before the code (`AGENTS.md`) for new signs, names and the loader's parsing.
- `git diff --stat origin/main` touches only files Scope lists.
- Artifacts in `/srv/critter-ai/agent-state/missions/cc-birds-list/`: the full bird table (CSV), the source-route trials (per bird: URL, what came back, which traits it filled), the `ref` load output with row counts, and the licence check for each new source.
- Reviews: the usual Fable, Astra and Gemini architecture reviews.
- The Summary contains:
  - the source table (trait → source → route → citation form) and each route's trial result;
  - the sets per continent and the size-band finding;
  - the handoff item with the PNG download list;
  - a recommended order for the bird missions (which continents first, and why);
  - the mission's cost (`mission usage`).
- Release: critter-connect's release rules (merge, `deploy`, live smoke). No content build, because no animal content changes.

### Decision rules

- **Sourcing:** `docs/CONTENT_SOURCES.md` rules stay final. IUCN and BirdLife pages may be read and cited (Danby, 2026-11-06). AVONET and other datasets: check and record the licence before using them. Non-commercial is fine, because the game takes no money. Leave a trait out rather than guess.
- **Taxonomy:** the BirdLife SIS ID is the bird's identity (`iucnId`). The eBird code and the Latin order and family come from AVONET's crosswalk, or the eBird taxonomy API. Don't pick a bird that doesn't join cleanly, or that eBird splits or lumps differently from BirdLife.
- **Picking birds:** prefer birds with a free-to-read account (a Wayback copy of an All About Birds or BirdLife factsheet, Wikipedia with sources, ADW) and a Commons photo of a live bird. Skip a bird that would need a paywalled source for a trait. If PNGs are already in the folder, a bird whose map the foundations tracer refuses is swapped for another.
- **New signs:** add a sign only with every field the sign rules require, and only if a set on the list needs it. Never stretch an existing sign's meaning.

### Notes

- **BirdLife list:** `/srv/critter-ai/agent-state/data/birds/birdlife-datazone-2026-12-05.csv`, with its readme (terms). It holds 11,185 species: 8,743 are `Not a migrant`, 8,579 of those aren't extinct, and 247 families. UTF-8 with BOM; no blank `SIS ID`; 17 blank `Migratory status`. It has no order column, and `Family` is in English ("Cassowaries, Emus").
- **Source reachability from the VPS (control room, 2026-12-05):**
  - BirdLife factsheets: 200, but the tables load by script. Render with headless Chrome, or find the JSON they load.
  - eBird species pages: Anubis bot wall; don't get around it.
  - eBird taxonomy API (`api.ebird.org/v2/ref/taxonomy/ebird?fmt=csv`): 200, no key needed.
  - All About Birds and IUCN: 403 directly; Wayback works.
  - Birds of the World: free introduction only.
  - AVONET (figshare article 16586228): `AVONET Supplementary dataset 1.xlsx` (21 MB) and `ELEData.zip`, with BirdLife, eBird and BirdTree taxonomies. The licence isn't in the figshare metadata; check the paper (Tobias et al. 2022, Ecology Letters).
  - Commons: 200.
- Read the foundations mission's Summary first (branch `agent/cc-birds-foundations`): its tracer accuracy, how flight is marked, the credit route, and what a bird profile still can't express.
- `classColor` (`places.ts`) and `speciesInfo.ts` already know `AVES`.

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

From `836b82eb` (branch cut from `origin/main` `5ae77d43`), 2026-12-06 ~07:25 UTC, Node v24.21.0. `node_modules` installed by the runner; no migrations (schema baseline `db/schema.sql`). Worktree `.env.local` is NOT the dev copy, so every DB command uses the brief's guard (dev-copy env file + `current_database() = phaser_june_dev`). Outputs in `A=/srv/critter-ai/agent-state/missions/cc-birds-list/`.

| Check | Command | Result | Output |
|---|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 | `baseline-typecheck.txt` |
| Lint | `npm run lint` | exit 0 (eslint + theme check) | `baseline-lint.txt` |
| Unit | `npm test` | exit 0, 248/248 pass, 64.7 s wall | `baseline-test.txt` |
| Balance bot | `node scripts/run-typescript.mjs scripts/balance-044.ts` | exit 0; africa (27, 21 sets) careful 99% / 91% ★★★, asia (17, 15 sets) careful 99% / 82%; byte-identical to foundations' `balance-after.txt` | `balance-before.txt` (final must match byte for byte) |
| E2E | guard + `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:fresh` | exit 0, 1566/1566 checks, seed 7 | `baseline-e2e.txt`, artifact `e2e-baseline/` |

State (read-only queries):
- Dev copy `phaser_june_dev` (as `critter_dev`, database owner, has CREATE, so it can create schema `ref`): 78 species, 207 `iucn`, 0 `range_traced`, `clue_match_ranges` 78, `clue_match_places` 5. No `ref` schema yet. Extensions: plpgsql, pg_stat_statements, postgis.
- Live `phaser_june` (read-only file, `critter_reader`): 78 species, 207 `iucn`; `range_traced` and `range_polygons` already exist (0 traced rows), so H27's schema change looks applied though the item still says `waiting on you`.
- Continents the game opens (`clue_match_places`): Africa, Asia, North America, Oceania, South America → 5 × 6 = 30 birds.
- Bird data folder: BirdLife CSV + readme; `iucn-maps/` holds the foundations' 6 PNGs (none are list birds yet). AVONET is not downloaded yet.
- Disk: 1.6 GB free of 45 GB (97%). Keep artifacts small; E2E runs need ≥1 GB free.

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

- 2026-12-06 07:35 UTC · Baseline: typecheck, lint exit 0; `npm test` 248/248 (64.7 s); bot exit 0 (`balance-before.txt`); E2E 1566/1566 (`e2e-baseline/`). Dev copy has no `ref`; 5 continents open.

## Summary
