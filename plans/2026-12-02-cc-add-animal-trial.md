---
mission: cc-add-animal-trial
project: critter-connect
branch: agent/cc-add-animal-trial
status: active
started: 2026-12-02 02:52 UTC
---

# Mission: add two animals as a trial of the add-an-animal steps

This file is the mission's state. Agents: follow "In a mission session" in `~/.claude/CLAUDE.md`, and keep this file current.

## Brief


### Goal

1. **Two new animals, playable:** the Klipspringer (*Oreotragus oreotragus*, id 77) and the Southern Tamandua (*Tamandua tetradactyla*, id 78). Each has a full profile in `db/content/animals/` that meets `docs/CONTENT_SOURCES.md`: sourced traits (a trait no source documents is left out), its own clues and facts, a `citations.json` entry for every cited page, `redList` (with `notPresent` where the assessment's Country Occurrence list calls for it), and a photo checked by eye. `npm run content -- preview` prints no `PROBLEM` line and no `cite warn` line for either.
2. **Every step of `docs/SHAPEFILE_BEST_PRACTICES.md#adding-or-changing-an-animal` tried as written,** with steps 7–8 rehearsed on the dev copy (not live). For each step, the plan records: who ran it, the command, what happened, and whether it worked as the doc says, broke, or the doc is wrong. Anything that broke is fixed (code, checks or docs) when the fix is in Scope; otherwise it is recorded with evidence.
3. **The other 76 animals checked:** every profile `ranges` rewrote is reviewed and committed (a country can appear or disappear for older animals through the two-animal rule); any `notPresent` entry that breaks is fixed as `docs/CONTENT_SOURCES.md` says; the balance bot's results before and after are compared; the look-alike sets the two new animals join are listed, with whether they create the contrasts the vault research expected (Klipspringer: medium size among large hoofed animals in Africa; Tamandua: medium size beside the Giant Anteater in South America).
4. **A readiness list for birds** in the Summary (below), so the bird mission starts from what this trial learned.

### Why

No animal has been added since batch 2 (2026-09-29). Since then the signs, witness sentences, citations, `notPresent`, regions and the new dealer have all been added, and none of them has run on a new animal. Danby wants birds next; this trial finds what's broken in the pipeline on two well-researched mammals first, so the bird mission only has bird problems to solve.

### Scope

In:
- `db/content/animals/77-klipspringer.json`, `db/content/animals/78-southern-tamandua.json`, `db/content/citations.json`, `db/content/sources.json` (only a new source a fact needs)
- Other profiles: only what `npm run content -- ranges` rewrites, and `notPresent` fixes those rewrites force
- `src/clueGame/signs.ts` (new signs the notes need, with every field the sign rules require), `src/clueGame/glossary.ts`, `src/clueGame/speciesInfo.ts` (plain names for new orders or families)
- Code, checks and scripts in the pipeline (`scripts/content.ts`, `scripts/iucn.ts`, `scripts/photos.ts`, `src/clueGame/profiles.ts` checks, `tests/`) only to fix what the trial shows is broken
- Docs that describe the steps: `docs/SHAPEFILE_BEST_PRACTICES.md`, `docs/CONTENT_SOURCES.md`, `AGENTS.md`, `CONTEXT.md`; and counts like "76 animals" in `src/site/` text
- The dev copy `phaser_june_dev`: copy the two new animals' `iucn` rows from live, run `ranges`, `content -- build`, both view refreshes and `content -- check` there

Out:
- **Any write to the live database (`phaser_june`).** Reading live is fine, through the read-only file `critter-connect.env.local.read-only`. Never run `content -- build`, `iucn -- import` or `ranges` with `.env.local`. Danby does the live content build after the release.
- Bird work of any kind (no `feathers`, no `fly` exit, no seasonal or origin filters, no new range source); birds get their own mission.
- Changes to the game rules: questions, trait values and bands, the dealer, suspect picking, balance settings
- Other animals' traits, clues, facts or photos (list problems you notice in the Summary instead)
- Other vault candidates (the koala, platypus and the rest)

### Definition of done

- **Baseline first:** `npm run typecheck`, `npm run lint`, `npm test`, the balance bot (`node scripts/run-typescript.mjs scripts/balance-044.ts`) and one `npm run e2e:fresh` against the dev copy (block below), each with its result recorded in the plan.
- **Range rows on the dev copy:** copy the `iucn` rows for `id_no` 15485 and 21350 from live (read-only file) into the dev copy as `critter_dev`, unchanged (same columns, same geometry; compare `ST_Equals` and row counts after). Stop if live doesn't have them (Notes).
- **Dev-copy rehearsal of steps 4, 7 and 8,** with every command's target checked first. Any database command starts with the guard below, never with `.env.local`:
  ```
  ( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy || exit 1; set +a
    [ "$(psql "$DATABASE_URL" -tAc 'select current_database()')" = phaser_june_dev ] || exit 1
    <command> )
  ```
  `npm run e2e:fresh` runs the same way, with `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox`. **Never print a connection string or password:** don't `cat` an env file, and use no `set -x`, `env` or `echo` of a URL.
  After the build and both refreshes, `content -- check` reports 0 errors and 0 warnings, with 78 playable species; `/api/places` on a dev server shows each new animal under its continent.
- **On the final commit:** typecheck, lint and `npm test` exit 0; `npm run e2e:fresh` passes against the dev copy; the balance bot runs; `git diff --stat origin/main` touches only files Scope lists.
- **Artifacts** in `/srv/critter-ai/agent-state/missions/cc-add-animal-trial/`: the step-by-step log (step, who, command, result), the `ranges` diff over all profiles, balance bot output before and after, e2e reports, and the copied rows' check queries.
- **Reviews:** the usual Fable, Astra and Gemini reviews. Content claims get the same scrutiny as code: a reviewer checks a sample of traits against their cited pages.
- **Handoff:** one item in `/srv/critter-ai/handoff/critter-connect.md` for the live content build after the deploy: the fresh dump, `git pull --ff-only` on `main`, `npm run content -- build`, the two `REFRESH MATERIALIZED VIEW CONCURRENTLY` statements, `npm run content -- check` with the expected summary line, and `/explore/?seed=1` to play. In the steps' own order, ready to copy.
- **The Summary contains:**
  - the step-by-step table: each doc step, worked or broke, what was fixed, what's still open;
  - which other animals' countries changed, and why;
  - the look-alike sets the two animals join, and the balance before and after;
  - **Readiness for birds:** what in the pipeline a bird will still hit, from what this trial saw. Include how a hand-made range (Danby will make bird ranges from screenshots of eBird's maps, which eBird gave him permission to use) could enter the `iucn` table or a sibling table and pass through `ranges` and both views, and what `iucnId` it would use. Findings and a recommendation only; no bird code;
  - whether the owner needs the production content build (expected: yes, the handoff item);
  - the mission's cost (`mission usage`).
- **Release:** critter-connect's release rules (merge, `deploy`, live smoke test). The deploy ships before the owner's content build, as the doc's step 6 says; until then live keeps 76 animals, and nothing breaks because `citations.json` only gains entries.

### Decision rules

- **The doc is what's on trial.** Follow each step as written first, even if a better way is obvious; record what happened, then fix. A fix that changes how a step works also updates the doc in the same commit.
- **Fix it here when it's small and in Scope;** otherwise record it with evidence in the Summary, and add a handoff item only if Danby must act.
- **Sourcing:** the source rules in `docs/CONTENT_SOURCES.md` are final. IUCN pages and data may be read and cited for this game (Danby, 2026-11-06). Leave a trait out rather than guess. If a note needs a sign that doesn't exist, add it with every field the sign rules ask for, or leave the note untagged; never stretch an existing sign's `meaning`.
- **If `ranges` adds or drops countries on other animals,** keep its output (never hand-edit `range.countries`), commit every rewritten profile, and if a `notPresent` entry still breaks, fix it as the docs say and record it as a pipeline finding.
- **If one of the two animals can't be finished** (for example, no usable photo or a range problem), finish the other, record why, and say what would unblock it. Don't swap in another candidate.

### Notes

- **Doc steps 1–2 are done (Danby, WSL, 2026-12-02 02:48 UTC).** Put them in the step-by-step table as reported:
  - Step 1: dump `/var/backups/critter-connect/daily/phaser_june-2026-12-02T024821Z.dump` (117 MB, read back OK).
  - Step 2: `find` gave the expected ids, both in `MAMMALS_TERRESTRIAL_ONLY.shp`; `import` added Klipspringer 15485 ×3 polygons and Southern Tamandua 21350 ×2 to live `iucn`, all `ST_IsValid` (control room re-checked from the read-only file: main parts about 5.19M and 12.73M km²).
  - Findings: (a) the import ran over `DATABASE_URL` (PgBouncer :6432); the SSH tunnel on :55432 is used only with `CLUE_USE_TUNNEL=1`, and the doc doesn't say whether one is needed: make that clear. (b) One Klipspringer polygon is presence 3 (possibly extant, 2,642 km²); `ranges` and both views keep presence 1–2, so it's left out: confirm that in the trial and say so in the doc if useful. (c) Danby's WSL checkout was 69 commits behind `main`; `scripts/iucn.ts`, `scripts/connect.ts` and the backup script were the same on both, so it didn't matter, but the doc could say to pull first.
  - The dev copy doesn't have these rows yet; `critter_dev` can insert into `iucn` and `species` there (checked 2026-12-01).
- **PR #88** (`agent/agents-md-verify`, 2 stale `AGENTS.md` lines: `deploy/check.sh` checks play., apex and www; on the Oracle VPS set `CHROME_PATH=~/.local/bin/chrome-nosandbox`, only `deploy/check.sh` picks it unset) is open and conflicts with `main`. Apply those two lines in this mission's `AGENTS.md` changes and say so in the Summary, so #88 can be closed.
- Research already done: the vault's `research/critter-connect/clue-design.md`, block CANDIDATES and §"Klipspringer assumptions for the deal" (also the Southern Tamandua entries), with key facts, ADW, IUCN and xenarthrans.org links. Use it as a starting point, not as checked data: verify every trait against its source.
- IUCN pages: `docs/CONTENT_SOURCES.md#research-access` (staging pages, Wayback for cite lines). ADW works with plain `curl`.
- Photos: Commons only; `content -- photos` may pick a drawing or a museum mount, so look at it (`docs/CONTENT_SOURCES.md`, Photos).
- Clue and fact ids are `species id × 100 + position`, so ids 77 and 78 are safe (F2 in the handoff stays `later`).
- Adding animals can add a country to an older profile through `HAVING count(*) >= 2`. The clue-data-dealer review warned this would break `notPresent`; `docs/CONTENT_SOURCES.md` now says a `notPresent` code may be missing from `range.countries`, so it shouldn't. This trial is the first real test of that: record what happens.
- No mission is running (2026-12-02).

## Stages

- [x] Baseline: install, migrate, run typecheck, lint, unit and E2E tests; record the results under Baseline
- [ ] Architecture: `architect` writes findings and the target design
- [ ] Fable review: `architecture-reviewer`
- [ ] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [ ] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [ ] Steps: `planner` writes Steps and Verification

## Baseline

From `bdfec8ae` (branch cut from `origin/main` `4c554567`), 2026-12-02 ~02:55 UTC, Node v24.21.0. `node_modules` already installed by the runner; no migrations (schema baseline `db/schema.sql`, nothing to apply). Worktree `.env.local` is the dev copy (`phaser_june_dev`, header checked; values not printed). Outputs in `/srv/critter-ai/agent-state/missions/cc-add-animal-trial/`.

| Check | Command | Result | Output |
|---|---|---|---|
| Typecheck | `npm run typecheck` | exit 0 | `baseline-typecheck.txt` |
| Lint | `npm run lint` | exit 0 (eslint + theme check) | `baseline-lint.txt` |
| Unit | `npm test` | exit 0, 186/186 pass | `baseline-test.txt` |
| Balance bot | `node scripts/run-typescript.mjs scripts/balance-044.ts` | exit 0; africa (26 animals, 23 sets) careful 99% found / 87% ★★★, asia (17, 15 sets) careful 99% / 82% | `balance-before.txt` |
| E2E | guard (dev copy) + `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:fresh` | exit 0, 1563/1563 checks, seed 7 | `baseline-e2e.txt`, artifact moved to `e2e-baseline/` (`report.json` + screenshots) |

Database state (read-only queries):
- Dev copy `phaser_june_dev`: 76 species; 0 `iucn` rows for `id_no` 15485/21350 (copy still to do).
- Live `phaser_june` (read-only file): 76 species; 5 `iucn` rows: 15485 presence 1 ×2, presence 3 ×1; 21350 presence 1 ×2. Matches Danby's step 2 (3 + 2 polygons). `id_no` and `presence` are `numeric` (print as `15485.0000…`): note for the row copy.
- Disk: 3.0 GB free of 45 GB (94%); keep artifacts small.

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

- 2026-12-02 03:05 UTC · Baseline: typecheck, lint, test (186/186), balance bot, e2e:fresh on dev copy (1563/1563) all pass; live has the 5 new `iucn` rows, dev copy none.

## Summary
