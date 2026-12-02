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
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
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

Read on `agent/cc-add-animal-trial` @ `1f01e463` (`origin/main` `4c554567` + Baseline, fetched 2026-12-02). Database facts below come from read-only queries run 2026-12-02 inside the brief's guard: live through the read-only file as `critter_reader` (no INSERT on `iucn`, `transaction_read_only = on`, 30 s cap), the dev copy as `critter_dev` (60 s cap).

### Findings (ranked by impact)

1. **IUCN assessment pages can't be read from a mission session the way the docs say.** `docs/CONTENT_SOURCES.md:121-122` routes IUCN through the `parallel-search` MCP; mission sessions have no such server (`~/.claude.json` has none, `.mcp.json` lists only context7 and playwright). `curl` gets 403 from `www.`, `staging-www.` (`/details/15485/0`, `/species/.../pdf`) and `api.iucnredlist.org`, browser User-Agent or not. Wayback works only sometimes: the Tamandua's capture `20261121231713` of `/species/21350/210445394` is fully rendered (category, published year 2025, trend Unknown, Country Occurrence with statuses, elevation 0–2,000 m, habitat classes Forest, Savanna, Shrubland, the citation line with its DOI), but all three Klipspringer captures of `/species/15485/50191264` (2025-06-10, 2025-07-08, 2026-01-11) are 2 KB script shells. Neither has the level-2 habitat table or the narrative. Impact: the Klipspringer's `redList`, `notPresent`, habitats and elevation; the Country Occurrence checks of finding 2; every IUCN-cited note's `cite`. Breaks fail fast (the documented route silently doesn't exist here). **Fix (in Scope, doc):** a VPS route in `#research-access`, in this order: (1) the session's own web-fetch tool on `staging-www`, if it has one; (2) Wayback CDX, newest status-200 capture whose text contains "Geographic Range" (skip shells); (3) Save Page Now once (`https://web.archive.org/save/<url>`), then CDX again; (4) the `cite` line rebuilt from the assessment's Crossref DOI record (precedent `plans/2026-11-07-fact-sources.md`, Decisions step 12). Level-2 habitat kinds only from a readable source; otherwise classes only: questions ask classes only (`PREFIX_CATEGORY`, `src/clueGame/questionMatch.ts:18-24`), so a missing kind is "no record", never a wrong answer. Also confirm 50191264 is still the Klipspringer's latest assessment (CDX prefix `iucnredlist.org/species/15485/`). If no route yields its Country Occurrence, the decision rule applies: finish the Tamandua, handoff item for the page, record.

2. **`notPresent` was only checked for countries visible at the time, and this trial unhides four.** The 2026-11-20 back-fill listed codes "in today's `range.countries`" (`plans/2026-11-20-clue-data-dealer.md:533`) plus three review fixes; a country that `HAVING count(*) >= 2` (`scripts/content.ts:111`) hid was never checked, though `CONTENT_SOURCES.md:25` asks for "every country ... overlapping the animal's range polygons". Measured (section 4): the Klipspringer unhides **DJI, SOL and SOM for the Aardvark (57)**; the Tamandua unhides **URY for the Maned Wolf (72)**, which has no `notPresent` at all. If those assessments mark one of them not extant, the country clue names it; `checkProfile` can't know (it has no assessment). Whether any entry is due is still open. **Fix (in Scope, forced by the rewrite):** check the four codes against assessments 41504/21286437 and 4819/88135664, add the entries the lists call for, record each answer. Somaliland (`SOL`) is Natural Earth's own code with no IUCN entry: it takes Somalia's status (one sentence in `CONTENT_SOURCES.md:25`). **Record only:** the same hole for the other 74 animals' hidden countries.

3. **The add-an-animal steps never update the dev copy.** Steps 1–8 (`docs/SHAPEFILE_BEST_PRACTICES.md:46-59`) write rows and content to live only, and step 4 targets "the live one" (`:51`), yet CI's e2e plays the dev copy, which "must keep up with live" (`docs/DATABASE_SCHEMA.md:338`). An agent on the VPS has no documented, writable rehearsal target. Breaks separation of environments (CI and live drift) and leaves step 4 without a target agents may use. **Fix (in Scope, doc, from this trial's evidence):** a new agent step after step 2: copy the new `iucn` rows to the dev copy (section 2's commands), run step 4 there, and rehearse steps 7–8 there before the PR. The dev copy then already matches live after the owner's build.

4. **A prehensile tail has no active sign.** `climbing_tail` is retired (`src/clueGame/signs.ts:75`) and `signProblems` rejects it (`signs.ts:412`). The tamandua's grasping tail is its clearest body difference from the Giant Anteater. **Fix (in Scope):** leave that note untagged, or add one sign (for example `grasping_tail`, `body`) with a `meaning`, a `witness` that avoids the label and the holder's giveaway words (section 3), and only rules that pass entailment; in the same commit bump the pinned active count at `tests/clueGame/signs.test.ts:101` (201). **Record only:** the Sunda Pangolin's untagged note "Its long tail can grip branches..." (`24-sunda-pangolin.json:92`) could take it.

5. **Step 8 on the dev copy can hit `critter_dev`'s 60 s cap.** `clue_match_places` took 45 s there at 76 animals (`deploy/db/dev-role.sql:38`); the Tamandua's main polygon has 15,201 points; `scripts/db` sets no timeout. **Containment:** run as written and time it; on a statement timeout (rolls back, no change) rerun as `dev-role.sql:39` says: `BEGIN; SET LOCAL statement_timeout = 0; REFRESH ...; COMMIT;`. Dev only (the owner's role has no cap); the measured time goes into the doc.

6. **Danby's step 2 findings (a)–(c).** Doc fixes (in Scope) at step 2 (`SHAPEFILE_BEST_PRACTICES.md:49`) and Import (`:21`): (a) `import` runs over `DATABASE_URL` (PgBouncer :6432, TLS) as is; no tunnel; `CLUE_USE_TUNNEL=1` is only the alternative route. (b) `:35` already says ranges and views keep presence 1–2; add that a presence-3 polygon imports with the rest and stays out, proven here (section 2) by `clue_match_ranges.area_km2` for 77 equal to the presence-1–2 union measured on live (row `ogc_fid` 269, 2,642 km², left out). (c) steps 2 and 7: `git pull --ff-only` on `main` first.

7. **Preview hides the warnings `npm test` and `check` fail on.** `content -- preview` (`scripts/content.ts:145-158`) runs `checkProfile`, `witnessNameProblems`, `checkCitations`, not `validatePool`, whose "every profile needs one" warnings (`src/clueGame/validatePool.ts:83-91`) fail `tests/clueGame/content.test.ts:19`. A new profile can't clear the Range one before step 4. Not a bug (the doc runs `npm test` at step 6). Record only.

8. **The bot's defaults don't show the Tamandua or list sets.** Rounds default to `--places africa,asia` (`scripts/balance-044.ts:355`); `--deals` prints members only for multi-region decks (`:299-305`). Before/after runs pass `--places africa,asia,south-america`; the set list comes from a helper kept outside the repo (section 6). `balance-044.ts` is not a Scope file. In Scope: one doc clause at step 6 ("add the new animal's continent to `--places`").

9. **Nits.** `SHAPEFILE_BEST_PRACTICES.md:33` calls `wkb_geometry` `MULTIPOLYGON`; the column is `geometry(Geometry,4326)` and the rows are MULTIPOLYGON (fix only if the line is touched). `src/site/shots.ts:56` alt "2 of 76 animals found" describes a screenshot taken at 76: leave it (a new count would misdescribe the image). Other "76" mentions are dated records.

Checked and fine: `ranges` keys on the profiles, reads only, and is bounded (`scripts/content.ts:186-193`); `writeProfile` keeps every other field (`:198-199`); adding animals only adds countries (`HAVING` is monotone in animals; realms are per animal), and a `notPresent` code may be absent from `range.countries` (`src/clueGame/profiles.ts:337-348`), so no entry can fail `checkProfile`; `build` refuses before touching the database (`content.ts:205-207`); clue and fact ids `id × 100 + position` (`profiles.ts:430,442`); `connect()` loads `.env.local` without override (`scripts/connect.ts:8`), and so does `scripts/db` (`:15`), so the guard's `DATABASE_URL` wins; `speciesInfo.ts:116-144` already names PILOSA, MYRMECOPHAGIDAE, ARTIODACTYLA and BOVIDAE, and the glossary has Pilosa, Artiodactyla, Kopje, Prehensile, Arboreal, Territory; every country the new ranges count in has a region (`regions.ts`); Wikipedia's lead images for both are photos named for the species, and ADW answers `curl` (200).

### 1. The doc on trial, step by step

| Step | Who | Code that runs | Prediction and failure points for 77/78 |
|---|---|---|---|
| 1 dump | Danby, WSL | `deploy/backup/pg-backup.sh` | Done 02:48 UTC (Notes). |
| 2 find, import | Danby, WSL | `scripts/iucn.ts` via `connect.ts` | Done: 15485 ×3 (presence 1, 1, 3), 21350 ×2, `ogc_fid` 269–273, all `ST_IsValid` (re-checked). Findings (a)–(c): finding 6. |
| 3 profile, citations, preview | agent | `content -- preview <name>`: `checkProfile` (fields, habitats, `notPresent` codes, source pages, then `signProblems`), `witnessNameProblems`, `checkCitations` | IUCN access (finding 1); a witness sentence naming a holder (giveaway words in section 3); a sign the notes need that doesn't exist (finding 4); `cite warn` for IUCN, SDZWA or `ngo` pages without a `cite`. No range yet, so no geography clue (expected). |
| 4 ranges | agent, on the dev copy (brief) | `assertProfilesReady`, then `RANGES_SQL` read only, 15 min cap | Rewrites 77 (21 countries), 78 (11), 57 (+DJI +SOL +SOM), 72 (+URY); every other file byte-identical. Trinidad holds 4,751 km² of the Tamandua's range, under 5,000: no Caribbean, so not in North America. Then finding 2. |
| 5 photos | agent | `content -- photos` → `findPhoto` (`scripts/photos.ts`) | Klipspringer: `Maasai_klipspringer_(Oreotragus_oreotragus_schillingsi)_male_Serengeti.jpg`; Tamandua: `T_tetradactyla_1.jpg` (kept only if Commons' description or categories name the species). Look at both. |
| 6 test, bot, PR, deploy | agent | `npm test`, `balance-044.ts`, release | `signs.test.ts:101` if a sign is added; bot `--places` (finding 8). |
| 7 build | Danby on live after release; agent rehearses on dev | `content -- build` | Rehearsal runs from the branch (the doc's "main, never a branch" rule is about live). Expect `0 citation warnings`. |
| 8 refresh, check, play | same | `scripts/db` REFRESH ×2, `content -- check`, `/explore/?seed=1` | Places refresh may pass 60 s on dev (finding 5). Expect `Pool: 78 playable of 78 species, ...` and `0 errors, 0 warnings.`; play = `e2e:fresh` with `E2E_SEED=1`. |

### 2. Dev-copy rehearsal: the row copy

Facts: both `iucn` tables have the same 30 columns in the same order; `id_no`, `origin`, `presence`, `seasonal`, `yrcompiled`, `generalisd`, `shape_leng`, `shape_area` are `numeric(65,30)`; `wkb_geometry` is `geometry(Geometry,4326)`. Live: 207 rows, new rows `ogc_fid` 269–273. Dev: 202 rows, max `ogc_fid` 268, sequence at 268; `critter_dev` has INSERT and sequence USAGE.

**Method:** `psql \copy` of a query to CSV, then `\copy` into the dev table, with every column but `ogc_fid` (a surrogate key; dev's sequence assigns 269–273, the same numbers, and stays right). CSV round-trips exactly: geometry as hex EWKB, numerics with all 30 decimals, NULL apart from empty text. No new script; the file is about 1 MB. Put the commands in `.sql` files (one `\copy` per line; `"class"` quoted, `docs/SHAPEFILE_BEST_PRACTICES.md:32`) and run them with `psql -v ON_ERROR_STOP=1 -f`.

- **Export (live):** the read-only file's guard, asserting both `current_database() = phaser_june` and `current_user = critter_reader`; then `\copy (SELECT <cols> FROM iucn WHERE id_no IN (15485, 21350) ORDER BY ogc_fid) TO '<state>/iucn-rows.csv' WITH (FORMAT csv, HEADER)`.
- **Import (dev):** the brief's guard; refuse unless `count(*) FROM iucn WHERE id_no IN (15485, 21350)` is 0; then `psql -1 ... -f`: `\copy iucn (<cols>) FROM '<state>/iucn-rows.csv' WITH (FORMAT csv, HEADER)`.
- **Check (`iucn-copy-check.sql`, the same file on both sides, outputs diffed, must be identical):** the row count; per row `id_no::bigint, presence::int, md5(ST_AsEWKB(wkb_geometry))` and `md5` of `row(<every column but ogc_fid and the geometry>)::text`, ordered; and one `count(*), md5(string_agg(md5(t::text), '' ORDER BY md5(t::text)))` line each for `natural_earth.countries` and `oneearth.oneearth_bioregion` (8 MB and 65 MB, a few seconds). Byte-equal EWKB implies `ST_Equals`; for the brief's literal check, on dev in the same session load the CSV into `CREATE TEMP TABLE live_rows (LIKE iucn)` and count `ST_Equals(d.wkb_geometry, l.wkb_geometry)` over pairs joined on `(id_no, presence, shape_area)`: 5 of 5. The two map tables prove `ranges` on dev reads the same inputs live would.
- **Area (live, for finding 6b):** `SELECT id_no::bigint, round(ST_Area(ST_Union(ST_MakeValid(wkb_geometry)) FILTER (WHERE presence IN (1, 2))::geography) / 1e6) AS kept_km2, round(ST_Area(ST_Union(ST_MakeValid(wkb_geometry))::geography) / 1e6) AS all_km2 FROM iucn WHERE id_no IN (15485, 21350) GROUP BY 1`. After step 8, `clue_match_ranges.area_km2` for 77 and 78 must equal `kept_km2`.
- Delete the CSV once the check passes (log its sha256): IUCN data, tight disk.

### 3. The content work

Model files: `50-addax.json`, `68-hirola.json`, `69-dama-gazelle.json` (African bovids), `52-giant-anteater.json`. Type: `AnimalProfile` (`src/clueGame/profiles.ts:32-71`). Pattern in every profile: short narrative notes, then one note per sign; facts have no tags.

| Field | How it's produced | 77 Klipspringer | 78 Southern Tamandua |
|---|---|---|---|
| ids, names, `taxonomy`, `iucnId` | by hand; `iucnId` = the import's `id_no` (shapefile `sci_name` matches) | `Oreotragus oreotragus`, Mammalia/Artiodactyla/Bovidae/Oreotragus, 15485 | `Tamandua tetradactyla`, Mammalia/Pilosa/Myrmecophagidae/Tamandua, 21350 |
| `redList` | latest assessment (finding 1): category, year published, trend if given, url | 50191264 unless newer; no rendered capture yet | 210445394: 2025, trend `unknown` (capture) |
| `notPresent` | every country the polygons overlap that Country Occurrence marks extinct, possibly extinct or uncertain (`CONTENT_SOURCES.md:25`) | overlaps 26: AGO BDI BWA CAF CMR COD DJI ERI ETH KEN LSO MOZ MWI NAM NGA RWA SDN SDS SOL SOM SWZ TZA UGA ZAF ZMB ZWE. SDN is its only North African country | overlaps 13: ARG BOL BRA BRI COL ECU GUY PER PRY SUR TTO URY VEN; the capture lists the named ones extant (confirm) |
| `systems`, `habitats`, `elevation` | IUCN; kinds only from a readable source (finding 1) | must include `rocky` if `kopjes` is used | terrestrial; forest, savanna, shrubland; [0, 2000] |
| `traits` | highest tier that states it; leave out when unsourced or sources disagree (`trees`: `CONTENT_SOURCES.md:28,68`) | vault starting values to verify: size medium (8–18 kg), fur, plants, social pairs, birth live, young one, lifespan medium, trees no (needs a quote); activity only if sources agree | size medium (3.5–8.4 kg), fur, insects, activity any, alone, live, one, lifespan (check the longest record against the 20-year line); `trees` left out (13–64 % of time in trees) |
| `clues` | hand-written; tags only from `SIGNS` whose `meaning` the words state; never generated tags (`profiles.ts:364-365`) | candidates to check: `kopjes`, `climbs_boulders`, `big_leaper`, `hooves`, `horns`, `eye_glands`, `dung_piles` or `scent_marks`, `territorial`, `whistle_calls`, `rarely_drinks`, `stands_on_hind_legs`, `leaf_eater`, `high_mountains` | `long_tongue`, `toothless`, `pointed_snout`, `digging_claws`, `raids_termite_mounds`, `walks_on_knuckles`, `climber`, `often_in_trees` (implies no trait), `stands_on_hind_legs`, `poor_eyesight`, `long_tail` (check the ratio), the tail sign (finding 4) |
| `facts` | at least one `key_fact` (`profiles.ts:373`) | | |
| `citations.json` | one entry per cited page (`CONTENT_SOURCES.md:136-160`): ADW "To cite this page"; IUCN the citation line minus "Accessed on…" or the DOI form; SDZWA "How to cite"; Smithsonian none needed; `xenarthrans.org` (key `ngo`) answers 406 to plain `curl`: try browser headers or Wayback, and it needs a `cite` | | |
| `range` | never by hand: step 4 | | |
| `photo` | step 5, then by eye (download the 500 px thumb, view it) | | |

Giveaway words the witness sentences of every held sign must avoid (`giveawaysOf`, `src/clueGame/questionMatchContent.ts:71-82`): 77: klipspringer, oreotragus, mammal(s), antelope(s), goat(s), cattle, its 21 country names and its region names (East, Central, North, Southern, West Africa); 78: tamandua, tetradactyla, myrmecophagidae, pilosa, mammal(s), sloth(s), anteater(s), its 11 country names, South America. Existing sentences pass for the current holders; a new sign's sentence must too. No `speciesInfo` change is needed; glossary entries only if a note keeps a science word ("preorbital", "midden"), and plain words are preferred. No new `sources.json` key expected.

### 4. Impact on the other 76 animals

**Mechanism.** `country_animals` (`scripts/content.ts:105-112`) keeps a country only when at least two profiles' kept ranges cover `LEAST(5 % of the range, 5,000 km²)` of it, and `ranges` rewrites every profile from one query, so a new animal can lift a country from one holder to two and add it to the older holder. It never removes one; realms don't depend on other animals. `notPresent` can't break (finding list, "fine"); the real risk is finding 2.

**Measured prediction** (new rows on live, the 76 ranges on dev, the same rule; the full run confirms):

| Country | Holders today above the line | New holder | Effect |
|---|---|---|---|
| DJI | Aardvark 21,727 km² | Klipspringer 5,366 | Aardvark + Djibouti |
| SOL | Aardvark 166,686 | Klipspringer 77,347 | Aardvark + Somaliland |
| SOM | Aardvark 471,141 (Cheetah, Savanna Elephant, Wild Dog, Black Rhino under the line) | Klipspringer 18,619 | Aardvark + Somalia |
| URY | Maned Wolf 15,617 (the Giant Anteater's Uruguay polygon is presence 4: out) | Tamandua 66,599 | Maned Wolf + Uruguay |

Every other country the two count in is already listed by some profile (two or more holders), so no other file changes. No region or continent changes (both animals already hold East Africa and South America), so older animals' records, sets and rounds stay the same; only the Aardvark's and Maned Wolf's country clue text and tags change.

**Look-alike sets.** `pickSuspectSet` (`src/clueGame/animalBoard.ts:214-227`) takes the place's pool (continents from the regions of `presentCountries`), sorts the others by shared class, order and family, then `likeness` (`questionMatch.ts:167`), then id, keeps a candidate only while the full table still tells the set apart, and returns null unless `dealClues` (`:165`) finds a 4-question deck. Prediction (vault research, to verify): Africa, seed Klipspringer → Addax, Hirola, Dama Gazelle (Bovidae), Okapi (Artiodactyla), all `size:large`, so `size:large` is a 1-against-4 split: the expected contrast. South America, seed Tamandua → Giant Anteater (family), Brown-throated Sloth (order), then mammals by likeness (vault: Giant Armadillo, Andean Bear); `size:large` splits Giant Anteater and Andean Bear from the three medium ones. The Summary reports, per set holding 77 or 78: members, seeds that make it, the dealt deck, and whether the size split is in the set and in the deck.

**Balance bot.** It reads only the profile files (`scripts/balance-044.ts:336-340` → `animalsFromProfiles`), never the database. Asia and North America are controls: their lines and `--deals` sets must not change.

### 5. Readiness for birds (findings and recommendation only)

- **Where a range is read:** three joins on `iucn.id_no`: `RANGES_SQL` (`scripts/content.ts:52-55`), `clue_match_ranges` and `clue_match_places` (`db/schema.sql:110`, `:170`). Presence 1–2 with fallback; `seasonal` and `origin` are not filtered, so a migrant's breeding and wintering polygons would both count.
- **Option A, rows in `iucn`:** no code change, but breaks "source-owned: raw IUCN columns" (`SHAPEFILE_BEST_PRACTICES.md:32`), mixes provenance, and a later real import of that id would be skipped (`iucn.ts` skips present ids).
- **Option B (recommended):** a sibling table (for example `range_manual`: `id_no numeric`, `presence numeric`, `wkb_geometry geometry(MultiPolygon,4326)`, plus source and permission text) and one plain view `range_polygons` (`iucn` UNION ALL the sibling, the three columns) that all three joins read: one definition of "a range polygon" (DRY), raw IUCN rows untouched, a Checks query that no `id_no` sits in both. Load with `ST_GeomFromGeoJSON` from a hand-drawn GeoJSON, `presence = 1`, valid, SRID 4326.
- **`iucnId`:** the bird's real IUCN Red List taxon id (BirdLife assesses every bird): it is `species.iucn_id` (`bigint NOT NULL UNIQUE`, `db/schema.sql:39`) and matches `redList.url`. A made-up id could collide with a real taxon.
- **What else a bird hits:** no `feathers` value (`Covering`, `profiles.ts:23`; questions); `travelOf` flies only gliders and bats (`animalBoard.ts:321-328`); no bird orders or families in `ORDER_NAMES`/`FAMILY_NAMES` or the glossary (text falls back to "Its order is ..."); generated range clues are sourced `iucn_range` (`profiles.ts:271,276`) and the map credit names IUCN (`CONTENT_SOURCES.md:164-168`), both wrong for eBird-drawn ranges; the owner's shapefile groups have no birds, so `iucn -- find|import` can't help; finding 1 (IUCN access) applies as is; Country Occurrence adds statuses like vagrant and passage that `notPresent` doesn't model; finding 2's hidden-country check applies to every bird added.

### 6. Target design

No component or boundary changes: profiles in git stay the source; `ranges` (database read) writes `range`; `build` writes rows; the two views derive from rows and `iucn`; the app reads views and rows; the bot reads profiles. This mission adds content, at most one sign, and doc steps.

**Work units, in order** (one session each):

1. **Before-snapshot and golden run** (no database write): bot `--places africa,asia,south-america` and `--deals`; the sets helper; then `content -- ranges` on the dev copy with the 76 profiles and `git diff --quiet -- db/content/animals` (proves dev data and query reproduce the committed profiles; times step 4). A diff means pre-existing drift: stop and record before the copy.
2. **Row copy and checks** (section 2), plus the live area query. Log steps 1–2 as Danby reported.
3. **Klipspringer profile** (step 3): research by finding 1's route, profile, citations, sign or glossary additions with the test bump, preview clean.
4. **Tamandua profile** (step 3), same.
5. **Step 4** on the dev copy, as written; commit every rewritten file; diff artifact; then finding 2's four checks and entries, with the Somaliland sentence.
6. **Step 5** photos, by eye.
7. **Step 6, agent part:** typecheck, lint, `npm test`, bot and `--deals` and helper after; before/after comparison and set list for the Summary.
8. **Steps 7–8 rehearsal on dev:** build, both refreshes timed, `check`, `/api/places` from a dev server under the guard (77 under `continent:africa`, 78 under `continent:south-america`), `clue_match_ranges.area_km2` against section 2, `e2e:fresh` with `E2E_SEED=1`, plus runs with `E2E_PLACE=continent:africa` and `continent:south-america`.
9. **Docs:** `SHAPEFILE_BEST_PRACTICES.md` (findings 3, 6, 8, measured timings), `CONTENT_SOURCES.md` (finding 1's route; finding 2's sentence if not already in unit 5), `AGENTS.md` (PR #88's two lines, verbatim: "`deploy/check.sh` checks play., apex and www." and "on the Oracle VPS set `CHROME_PATH=~/.local/bin/chrome-nosandbox` (only `deploy/check.sh` picks it unset)"; the Summary says #88 can close). A fix that changes how a step works lands with its doc line (decision rule).
10. **Handoff item** for the live build, numbers from unit 8.

**Artifacts** (`/srv/critter-ai/agent-state/missions/cc-add-animal-trial/`, all text but the e2e folders, well under 100 MB): `trial-log.md` (step, who, command, result, verdict); `ranges-golden.txt`, `ranges-run.txt`, `ranges-diff.patch`; `balance-before-3places.txt`, `balance-after.txt`, `deals-before.txt`, `deals-after.txt`, `sets-before.txt`, `sets-after.txt`; `tools/sets.ts` (bundled with the worktree's `node_modules/.bin/esbuild --bundle --platform=node --tsconfig=<worktree>/tsconfig.json`, run from the worktree; it calls `animalsFromProfiles`, `pickSuspectSet` and `dealClues` per seed and prints members and deck; never committed); `iucn-copy-*.sql` and their live and dev outputs, `iucn-areas-live.txt`; `dev-rehearsal.txt` (build, timings, check, places excerpt); `research/` (capture URLs and extracted text only); e2e: `e2e-baseline/`, the latest intermediate, `e2e-final/`.

**Risks and containment**

| Risk | Containment |
|---|---|
| A write reaches live | Every database command inside a guard; live only through the read-only file, asserting database and user; never `/srv/critter-ai/critter-connect/.env.local` |
| A secret printed | No `cat`, `env`, `set -x` or echo of URLs; commands in `.sql` files |
| IUCN unreadable (finding 1) | The route; the Klipspringer can wait (decision rule) |
| Golden run differs | Stop before the copy; record as pre-existing drift |
| Places refresh times out (finding 5) | `dev-role.sql:39`'s rerun |
| Other PRs' CI e2e meet 78 animals on the dev copy before the merge | Main's pool door skips an unknown sign with a warning (`questionMatchContent.ts:180-184`) and shows an uncited page as name and link (`src/clueGame/pool.ts:86-91`), so it still plays; build dev late (unit 8); say so in the PR |
| Content errors | Highest-tier sources only, unsourced traits left out, reviewers sample traits against pages |
| Content changes after unit 8 | The final Verification rebuilds dev from the final commit (refreshes only if ranges changed) before the e2e |
| Disk | At most two e2e folders besides the baseline; CSV deleted |

**In Scope vs record only**

| In Scope (fix here) | Record only (Summary) |
|---|---|
| Profiles 77, 78; `citations.json`; Aardvark and Maned Wolf range rewrites and any `notPresent` they force | `notPresent` audit of the other animals' hidden countries |
| At most the signs the notes need, with `signs.test.ts:101`; glossary only if used | Sunda Pangolin's note could take a tail sign |
| Doc: findings 1, 2 (Somaliland), 3, 6, 8; AGENTS.md PR #88 lines | Preview not running `validatePool` (7); bot `--deals` set listing (8); `shots.ts` alt (9) |

### Rejected alternatives

- Run `ranges` on live through the read-only file (the doc's literal target): same inputs, but the brief rehearses on dev and the dev copy needs the rows anyway (finding 3).
- Danby imports the shapefile into the dev copy too: owner work for what two `\copy` commands do, provably identically.
- Binary `COPY`, or `pg_dump`: binary can't be inspected; `pg_dump` can't filter rows.
- Copy `ogc_fid` as well: needs a `setval` after; the sequence gives the same ids.
- A new `iucn -- copy` script: two documented `psql` commands are simpler (KISS).
- Extend `balance-044.ts --deals` to list sets: not a Scope file; a helper outside the repo reuses the same functions.
- Reuse retired `climbing_tail`: retired tags are rejected by design (`signs.ts:27-28`).
- Birds in `iucn` itself: breaks source ownership (section 5).

## Architecture review (Fable)

Verdict: APPROVE WITH CHANGES

Confirmed (2026-12-02, read-only, inside the guards): the findings match the code and both databases. Live as `critter_reader`: `transaction_read_only = on`, no INSERT on `iucn`, no TEMP or CREATE, 207 rows, `ogc_fid` 269–273 with presence 3, 1, 1, 1, 1. Dev as `critter_dev`: owns every table and both views, 202 rows, max `ogc_fid` 268, 0 rows for 15485/21350, 30 columns on both sides, South America open at 15 animals. No design step writes to live: every write runs under the dev guard, `connect()` and `scripts/db` let the environment's `DATABASE_URL` win, and the worktree's `.env.local` is the dev copy. DJI, SOL, SOM and URY are in no profile today; the Aardvark already has two `uncertain` entries, so finding 2 is a real risk. PR #88's two lines match its diff and `deploy/check.sh:12-14,111`. An uncited page still gets a numbered Sources entry (`FactsWithSources.tsx:57-68`), so other PRs' e2e keeps passing on a 78-animal dev copy.

MUST-FIX

1. **Finding 1's route misses the one that works, and would drop the Klipspringer for nothing.**
   - Evidence: `curl` still gets 403 from `staging-www` and `www`. CDX for `/species/15485/50191264`: every capture from 2026-02-28 to 2026-09-16 is status 520, about 690 bytes, so Save Page Now (route 3) will most likely store the same.
   - The old site is archived and server-rendered: `https://web.archive.org/web/20180916035543/http://www.iucnredlist.org:80/details/15485/0` (42 KB raw, read with `id_`). It cites `e.T15485A50191264`, the same assessment: Least Concern, published 2016, trend Stable, Systems Terrestrial, upper elevation limit 4,380 m, Country Occurrence Native ×21 (Djibouti, Somalia and South Sudan among them) and Possibly extinct: Burundi. The habitat table has captures too: `details/classify/15485/0` (20170528100729, 20180512145902).
   - The same route exists for finding 2's checks: `details/41504/0` (20180916035147) and `details/4819/0` (20180919134947). Not opened.
   - Fix: add to the route, before Save Page Now: for an assessment published before the 2018 redesign, CDX `url=iucnredlist.org/details/<taxon>/0&filter=statuscode:200`, then the raw page. Use it only when its citation's `e.T<taxon>A<assessment>` equals the assessment id in `redList.url`; otherwise it is an older version. `archive` is the viewer URL. `cite` drops "Downloaded on ..." (`checkCitations` only catches "Accessed").
   - Remove "finish the Tamandua" as the expected outcome for 77; the decision rule stays for a real failure. If the Aardvark's or Maned Wolf's id doesn't match and no route reads the page, record it open and add a handoff item.
   - CDX drops the trailing slash, so the prefix `species/15485/` returns taxa 154858 and 154859. Add `filter=original:.*/species/15485/.*`.

2. **Finding 2 fixes four cases but not the doc step that causes them.**
   - Evidence: step 3 (`docs/SHAPEFILE_BEST_PRACTICES.md:50`) writes the profile, `notPresent` included, before step 4 (`:51`) produces any country. Step 4 says "Commit every profile it rewrote" with no Country Occurrence check. `docs/CONTENT_SOURCES.md:25` asks for countries "overlapping the animal's range polygons" and gives no query. The In Scope table lists only the Somaliland sentence for finding 2. The bird mission would repeat the hole.
   - Fix (a), doc, in Scope: step 4 gains one sentence: after `ranges`, for every country the diff adds to any profile (all of the new animal's, and each code an older animal gained), check that animal's Country Occurrence and add `notPresent`. Step 3 says `notPresent` is finished there. Put the overlap query that produced section 3's "overlaps 26 / 13" lists in the doc's Checks, and its output in the artifacts.
   - Fix (b), state the rule for a country the map counts but the list doesn't name. For 77 the overlap list has CMR, LSO and SDN, and the capture's list names none of them; its Range Description says "from north-eastern Sudan". `notPresent` has no status for that. The precedent keeps such a country (`plans/2026-11-20-clue-data-dealer.md:1416`, "no region flip"), but SDN is 77's only North Africa country, so here it adds a region. Keep it by the precedent, record each such country as "map vs page" in the evidence table (item 3), and list them in the Summary for the owner.

3. **Reviewers can't check content claims as designed.**
   - Evidence: the only record of what the pages say is `research/` in the state folder, "capture URLs and extracted text only" (section 6, Artifacts). The code reviews read the diff and the plan. IUCN answers 403 from here, and traits have no `citations.json` entry (`docs/CONTENT_SOURCES.md:136`). The brief asks that "a reviewer checks a sample of traits against their cited pages".
   - Fix: units 3 and 4 each end by adding a compact table to this plan, under `## Content evidence`. One row per trait, `redList` field, `notPresent` entry, habitat, elevation and tagged note: the value, the page URL (the archive URL when read from Wayback), and the page's own words, 25 words at most. Leave out a claim with no quote, as the source rules already say.

MISSED

- The old-site Wayback captures (item 1).
- The step 3 / step 4 order for `notPresent`, and countries the Country Occurrence list doesn't name (item 2).
- `docs/DATABASE_SCHEMA.md:19,46,59,160,193,271` count 76 species and 202 polygons. Live has held 207 since step 2, and the steps never mention this file. It isn't a Scope file: record it in the trial log and the Summary.

SHOULD-CONSIDER

1. Row copy: `CREATE TEMP TABLE live_rows (LIKE iucn)` copies `ogc_fid NOT NULL`, so the `\copy` without `ogc_fid` fails. Use `CREATE TEMP TABLE live_rows AS SELECT <cols> FROM iucn WITH NO DATA`. Also compare `ogc_fid` (269–273 on both sides): a rolled-back import still uses up sequence values. Run the files with `./scripts/db -f`, as `docs/DATABASE_ACCESS.md` does: it keeps the URL out of argv.
2. "Same inputs as live": run the per-row check over all 207 `iucn` rows, not 5. Hash the two map tables on the columns `ranges` reads only; `docs/DATABASE_SCHEMA.md:349-353` never proved the other columns equal, so a full-row hash can differ for no reason.
3. Units 3 and 4 commit with `npm test` red until unit 5 (the Range warning, `validatePool.ts:89-90` into `content.test.ts:20`). Steps should name preview, typecheck and lint as their gate and say so in the Log.
4. Unit 8's e2e: pick seeds that deal 77 and 78 (the sets helper lists them) for the two place runs, and name the rounds in the report. Otherwise "playable" rests on `check` and `/api/places`. Two runs are enough.
5. Steps: add `mission usage` and the list of problems noticed in other animals to the Summary. A golden-run diff should be recorded with a handoff item and the mission should go on, not stop. The North America control needs `north-america` in `--places`, or it rests on `--deals` alone.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. Make polygon verification restartable. The import commits before verification, the proposed staging table requires the omitted `ogc_fid`, and a retry refuses existing rows. Stage the exported columns, require five one-to-one matches with `ST_Equals = true`, and accept an already verified copy.
2. Verify all range inputs used by the 78 profiles. Checking the five new polygons and the two map tables leaves the existing polygons unchecked. A difference in an older animal’s geometry can change which countries meet the two-animal threshold and produce incorrect live clues.
3. Define recovery if the trial stops after building the shared CI database. `content -- build` replaces all clues and facts but only upserts species. Rebuilding the previous revision would leave trial species behind. Record how to restore the previous content and both views together.
4. Use `./scripts/db` for the database guards. Passing `"$DATABASE_URL"` to `psql` puts credentials in process arguments. The repository wrapper already keeps them out.

SHOULD-CONSIDER:

1. Make Country Occurrence review part of step 4 for every country added by the range diff, including older animals.
2. Choose E2E seeds that deal each new animal as the mystery and record both IDs in the reports.
3. Have the owner verify that the content revision matches the deployed revision before the live build. `main` can advance between deployment and handoff.


## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **Session-scoped `CREATE TEMP TABLE` violates PgBouncer transaction pooling** (`plans/2026-12-02-cc-add-animal-trial.md:162, 166`; `docker-compose.yml:51`; `docs/DATABASE_ACCESS.md:41-44`). PgBouncer on `:6432` runs `POOL_MODE: transaction`, which forbids session-scoped temporary objects across transactions. Running `CREATE TEMP TABLE live_rows`, `\copy`, and `SELECT ... ST_Equals` via `-f` without an explicit single transaction lets PgBouncer route statements to different backends (`relation "live_rows" does not exist`), and omitting `ON COMMIT DROP` leaks `live_rows` onto the pooled backend session after `COMMIT` (breaking retries or later clients with `already exists`). Wrap the staging verify in one transaction (`BEGIN; ... COMMIT;` / `-1`) with `ON COMMIT DROP`, and carry that constraint into any reusable doc step.
2. **Finding 3 codifies pre-merge `content -- build` on shared CI DB `phaser_june_dev` as the permanent doc workflow** (`plans/2026-12-02-cc-add-animal-trial.md:129, 230, 244`; `.github/workflows/ci.yml:62-75`; `docs/SHAPEFILE_BEST_PRACTICES.md:66`; `docs/CONTENT_SOURCES.md:177-183`; `src/clueGame/questionMatch.ts:58-59, 122`; `src/clueGame/clueFaces.ts:6`; `scripts/e2e.mjs:98-111`). Copying `iucn` rows and running read-only `ranges` on `phaser_june_dev` pre-PR is safe (rows without `species` are invisible to the game/views). Building content and refreshing views on `phaser_june_dev` *before* merge is only tolerable here because 77–78 add no new trait values or schema; making it the documented standard step will break CI `e2e` on `main` and unrelated PRs for the very next mission (birds' `covering:feathers` has no `QUESTION_TEXT`/`COLUMN_LABEL`/`FACES` on `main`, rendering raw tags/`❓` and risking header-fit failures) and breaks `main`'s `content -- check` against `phaser_june_dev` until `citations.json` merges. Split Finding 3's doc step: pre-PR copy `iucn` + `ranges` on dev; gate pre-merge dev builds to backward-compatible content-only PRs (or require restoring dev after rehearsal) and run the standard dev build/refresh after merge.

SHOULD-CONSIDER:
1. **Don't generalize raw `ST_Equals` into `docs/SHAPEFILE_BEST_PRACTICES.md`:** `docs/SHAPEFILE_BEST_PRACTICES.md:36` notes raw IUCN polygons can self-intersect; PostGIS `ST_Equals` throws GEOS `TopologyException` on invalid geometries. Keep `ST_Equals` for the brief's valid-row check here, but document byte-equal `ST_AsEWKB` (or `ST_OrderingEquals`) for future animals.
2. **Guard `iucn-copy-check.sql` against `critter_reader`'s 30 s `statement_timeout`** (`db/proposals/01-read-only-agent-role.sql:88`; `docs/DATABASE_SCHEMA.md:24, 28`): hashing ~145 MB of TOASTed geometries (`iucn` + `oneearth_bioregion` + `countries`) in one statement can time out on live; hash per table and use `SET LOCAL statement_timeout` inside `BEGIN TRANSACTION READ ONLY` (`docs/DATABASE_ACCESS.md:215-216`) if needed.
3. **Account for automatic website count bump on deploy:** `src/site/render.tsx:41-50, 72-74` and `Dockerfile:17-23` compute the count from `db/content/animals/`, so step 6's deploy immediately publishes "78 real animals" on `critterconnect.org` (`Home.tsx:79`, `Teachers.tsx:124`) while `play.critterconnect.org` still serves 76 until Danby runs step 7. Note this window in the doc/handoff and include `npm run site:build` + `e2e:site` (`.github/workflows/ci.yml:36-47`) in verification.
4. **Prefer leaving Tamandua's prehensile-tail note untagged (Finding 4):** with Sunda Pangolin out of Scope, a 1-holder `grasping_tail` sign can never deal as a witness note (`src/clueGame/animalBoard.ts:250`, `fits >= 2`), and adding a new sign conflicts with `docs/CONTENT_SOURCES.md:107` ("never invent one"). If adding new signs is intended for future animals, reconcile `:107` with `:72` in the same PR.
5. **Tighten Section 5 (bird readiness):** Option B (`range_manual` + `range_polygons`) also requires explicit `GRANT SELECT` to `critter_reader` (`docs/DATABASE_SCHEMA.md:309`, no default privileges), `critter_dev` ownership, and updates to `db/analysis/clue-match/04_realm_shares.sql:16`, `06_ranges_for_qgis.sql:16`, and `tests/clueGame/content.test.ts:47-52`; also flag globe-vs-game continent drift (`clue_match_places` at `db/schema.sql:208-220` aggregates by continent and ignores `notPresent`, whereas `scripts/content.ts:105-111` + `src/clueGame/profiles.ts:233-236` filter per-country `HAVING count(*) >= 2` minus `notPresent`), which wide-ranging or vagrant birds will hit.

## Revision notes

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

## Log

- 2026-12-02 03:05 UTC · Baseline: typecheck, lint, test (186/186), balance bot, e2e:fresh on dev copy (1563/1563) all pass; live has the 5 new `iucn` rows, dev copy none.
- 2026-12-02 03:32 UTC · Architecture: `architect` wrote findings + target design (10 work units); read-only DB queries only. Key risks: Klipspringer IUCN page unreachable from VPS (fallback order set); 4 countries appear on older animals (Aardvark DJ/Somaliland/SO, Maned Wolf UY) need `notPresent` check; dev copy never updated by doc steps. No code, so no checks to run.
- 2026-12-02 03:45 UTC · Fable review: APPROVE WITH CHANGES, 3 MUST-FIX (old-site Wayback IUCN route for 77; doc step 3/4 `notPresent` order + map-vs-list rule; `## Content evidence` table for reviewers). Read-only DB checks only; no code, no checks to run.
- 2026-12-02 03:50 UTC · Astra review: skipped, `astra-review` exit 4 (Codex login expired); handoff H24 asks owner to run `codex login --device-auth`. No code, no checks to run.
- 2026-12-02 04:31 UTC · Astra review (after H24 login renewal): APPROVE WITH CHANGES, 4 MUST-FIX (restartable polygon verify; check all range inputs, not just 5 new; recovery if trial stops after shared CI DB build; `./scripts/db` for guards). No code, no checks to run.
- 2026-12-02 04:38 UTC · Gemini review: APPROVE WITH CHANGES, 2 MUST-FIX (staging verify in one transaction w/ `ON COMMIT DROP` under PgBouncer transaction pooling; don't make pre-merge `content -- build` on `phaser_june_dev` the standard doc step). No code, no checks to run.

## Summary
