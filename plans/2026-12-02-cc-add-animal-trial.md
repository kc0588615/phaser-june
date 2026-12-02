---
mission: cc-add-animal-trial
project: critter-connect
branch: agent/cc-add-animal-trial
status: done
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
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
- [x] Steps: `planner` writes Steps and Verification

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

Read on `agent/cc-add-animal-trial` @ `1f01e463` (`origin/main` `4c554567` + Baseline, fetched 2026-12-02); revised @ `131d4ba7` after the three reviews (see `## Revision notes`). Database facts come from read-only queries run 2026-12-02 inside the guards below: live as `critter_reader` (no INSERT or TEMP on it, `transaction_read_only = on`, 30 s cap), the dev copy as `critter_dev` (60 s cap).

**Guards (every database command).** The repo's documented form (`docs/DATABASE_ACCESS.md:208-211`, `:293-297`): the settings load stops on failure, then `./scripts/db` checks user and database. `scripts/db` passes the password as `PGPASSWORD`, never in argv. This is the brief's guard plus the user check; no bare `psql "$DATABASE_URL"` anywhere.
```
( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy || exit 1; set +a
  [ "$(./scripts/db -tA -F/ -c 'select current_user, current_database()')" = critter_dev/phaser_june_dev ] || exit 1
  <command> )
```
Live reads use the same form with `critter-connect.env.local.read-only` and `critter_reader/phaser_june`. Their query files start `BEGIN TRANSACTION READ ONLY`. SQL lives in files run with `./scripts/db -f` (`-1` for writes). PgBouncer (:6432) pools per transaction (`docker-compose.yml:51`, `DATABASE_ACCESS.md:41-44`), so no session `SET` and no temp object outliving its transaction: use `SET LOCAL` and `ON COMMIT DROP` only.

### Findings (ranked by impact)

1. **IUCN pages can't be read from a mission session the way the docs say; the old site's Wayback captures can.** `docs/CONTENT_SOURCES.md:121-122` routes IUCN through the `parallel-search` MCP, which mission sessions lack (not in `~/.claude.json` or `.mcp.json`). `curl` gets 403 from `www.`, `staging-www.` and `api.iucnredlist.org`. New-site Wayback captures are hit or miss: the Tamandua's `/species/21350/210445394` capture `20261121231713` is rendered (category, published 2025, trend Unknown, Country Occurrence, 0–2,000 m, habitat classes, citation with DOI). Every Klipspringer capture of `/species/15485/50191264` is a shell (2 KB, or status 520 from 2026-02-28 on). The old site was server-rendered (Fable). Read 2026-12-02 with `id_`:
   - 15485 `20180916035543` cites `e.T15485A50191264`: LC, published 2016, trend Stable, Terrestrial, upper limit 4,380 m, Native ×21, Possibly extinct: Burundi.
   - 41504 `20180916035147` cites `e.T41504A21286437`; 4819 `20180919134947` cites `e.T4819A88135664`. Both are the assessments in the profiles' `redList.url`.
   - The habitat table: `details/classify/15485/0` captures `20170528100729` and `20180512145902`.
   - CDX lists only 4650367 (older) and 50191264 for 15485, so 50191264 is the latest.

   The documented route silently doesn't exist here, which breaks fail fast. **Fix (in Scope, doc `#research-access`):** a VPS route, in this order:
   1. The session's own web-fetch tool on `staging-www`, if it has one.
   2. New-site Wayback: CDX `url=iucnredlist.org/species/<taxon>/<assessment>&filter=statuscode:200`; take the newest capture whose text has "Geographic Range" (skip shells).
   3. Old-site Wayback: CDX `url=iucnredlist.org/details/<taxon>/0&filter=statuscode:200` (habitats: `details/classify/<taxon>/0`). Read the raw page at `https://web.archive.org/web/<ts>id_/<original>`. Use it only when its citation's `e.T<taxon>A<assessment>` equals the assessment id in `redList.url`; otherwise it is an older version.
   4. Save Page Now once, then route 2 again.
   5. The `cite` line from the assessment's Crossref DOI record (precedent `plans/2026-11-07-fact-sources.md`, Decisions step 12).

   Latest-assessment check: CDX `url=iucnredlist.org/species/<taxon>/&matchType=prefix&filter=original:.*/species/<taxon>/.*`. CDX drops the trailing slash, so without the filter `15485/` also returns taxa 154858 and 154859. `archive` is the viewer URL (without `id_`). `cite` also drops "Downloaded on ..." (`checkCitations` only catches "Accessed"). Level-2 habitat kinds come only from a readable table or text; otherwise use classes only, since questions ask classes only (`PREFIX_CATEGORY`, `src/clueGame/questionMatch.ts:18-24`). Expected outcome: both animals finish, 77 by route 3 and 78 by route 2. The decision rule still applies to a real failure. If no route reads an older animal's page, record it as open with a handoff item.

2. **`notPresent` was only checked for countries visible at the time; this trial unhides four, and one entry is due.** The 2026-11-20 back-fill checked codes "in today's `range.countries`" (`plans/2026-11-20-clue-data-dealer.md:533`). `CONTENT_SOURCES.md:25` asks for "every country ... overlapping the animal's range polygons" but gives no query. The doc also writes `notPresent` at step 3 (`SHAPEFILE_BEST_PRACTICES.md:50`), before step 4 (`:51`) produces any country, and asks for no check after step 4. Measured (section 4): the Klipspringer unhides **DJI, SOL and SOM for the Aardvark (57)**; the Tamandua unhides **URY for the Maned Wolf (72)**. The captures from finding 1 answer all four:
   - 41504/21286437 lists Djibouti and Somalia as Native, so no entry; SOL takes Somalia's status.
   - **4819/88135664 lists Uruguay as "Possibly extinct".** Without an entry the Maned Wolf's country clue would name Uruguay. `checkProfile` can't catch this, because it has no assessment.

   **Fix (in Scope):**
   - (a) Content: 72 gains `{ "code": "URY", "status": "possibly-extinct" }`, its first entry. Each of the four answers goes in `## Content evidence`.
   - (b) Doc, step 3: `notPresent` comes from the overlap list and is finished at step 4. Step 4: after `ranges`, for every country the diff adds to any profile (all of the new animal's, and each code an older animal gained), check that animal's Country Occurrence (the assessment in its `redList.url`) and add `notPresent`.
   - (c) The overlap query goes in the doc's Checks (section 2); its output is an artifact.
   - (d) `CONTENT_SOURCES.md:25` gains two sentences. Somaliland (`SOL`, Natural Earth's own code, no IUCN entry) takes Somalia's status. A country the map counts but the list doesn't name stays, because no status fits it (precedent: the Giant Pangolin's AGO, `plans/2026-11-20-clue-data-dealer.md:1416`), and the PR lists it as "map vs page". For 77 these are CMR, LSO and SDN. SDN is 77's only North Africa country, so keeping it adds that region; its Range Description says "from north-eastern Sudan". This goes in Content evidence and in the Summary for the owner.

   **Record only:** the same hole for the other 74 animals' hidden countries.

3. **The steps never update the dev copy, and making pre-merge dev builds the norm would break CI.** Steps 1–8 (`SHAPEFILE_BEST_PRACTICES.md:46-59`) write to live only, and step 4 targets "the live one" (`:51`). Yet CI's e2e plays the dev copy (`.github/workflows/ci.yml:62-75`), which "must keep up with live" (`docs/DATABASE_SCHEMA.md:338`), and no step gives an agent a writable target. Gemini: building a branch's content into the shared dev copy before the merge makes every other PR's CI play content `main`'s code may not read (a bird's `covering:feathers` has no question text or face on `main`). `main`'s `content -- check` there also errors on uncited pages (`src/clueGame/validatePool.ts:55`) until `citations.json` merges. **Fix (in Scope, doc), from this trial's evidence:**
   - New step **2b, agent, VPS, before the PR:** copy the new `iucn` rows to the dev copy and check them (section 2: one restartable transaction, then the inputs check on both sides). This is safe before the merge, because a range row with no `species` row is invisible to the game and both views (`:66`).
   - Step **4:** agents run it on the dev copy once 2b's inputs check matches. The owner may still run it on live.
   - New step **9, agent, VPS, after step 8:** on the dev copy, `content -- build` from `main`, both refreshes, then `content -- check` (same summary line as live). CI then plays what live plays.
   - A **pre-merge dev build** is a rehearsal, not a step. It is allowed only when the branch changes no game code `main` lacks: `git diff --name-only origin/main -- src ':!src/site'` lists at most `src/clueGame/glossary.ts` and `speciesInfo.ts`. Then `main` plays that copy as the branch's own e2e did, except that it shows new pages uncited (name and link, `src/clueGame/pool.ts:86-91`). The snapshot and restore of section 2 must be ready, and the PR says so.

   This trial is such a rehearsal (unit 8), so the brief's steps 7–8 run on dev before the release. After the merge the dev copy already holds `main`'s content; the release unit rebuilds it only if the rebase brought `db/content` changes.

4. **A prehensile tail has no active sign, so the note stays untagged.** `climbing_tail` is retired (`src/clueGame/signs.ts:75`) and `signProblems` rejects it (`:412`). A new sign held by the Tamandua alone could never deal as a witness note, because a sign must fit 2 or more suspects (`fits >= 2`, `src/clueGame/animalBoard.ts:250`). The Sunda Pangolin's note is out of Scope, and `CONTENT_SOURCES.md:107` says "never invent one". So there is no `signs.ts` or `signs.test.ts` change. Every other candidate sign in section 3 exists and is active (checked). **Record only (birds):** a shared `grasping_tail` sign (Tamandua, plus the Sunda Pangolin's note at `24-sunda-pangolin.json:92`) would need its own sign-off (`plans/2026-11-23-sign-audit.md`). The brief's "add a sign" rule conflicts with `:107`.

5. **Step 8 on the dev copy can hit `critter_dev`'s 60 s cap.** `clue_match_places` took 45 s there at 76 animals (`deploy/db/dev-role.sql:38`), the Tamandua's main polygon has 15,201 points, and `scripts/db` sets no timeout. **Containment:** run the step as written and time it. A statement timeout rolls back and changes nothing; on one, rerun as `dev-role.sql:39` says, as a `./scripts/db -1 -f` file: `SET LOCAL statement_timeout = 0; REFRESH ...;`. This is dev only (the owner's role has no cap). The measured time goes into the doc.

6. **Danby's step 2 findings (a)–(c).** Doc fixes (in Scope) at step 2 (`SHAPEFILE_BEST_PRACTICES.md:49`) and Import (`:21`):
   - (a) `import` runs over `DATABASE_URL` (PgBouncer :6432, TLS) as is, with no tunnel; `CLUE_USE_TUNNEL=1` is only the alternative route.
   - (b) `:35` already says the ranges and views keep presence 1–2. Add that a presence-3 polygon imports with the rest and stays out. The proof: after step 8, `clue_match_ranges.area_km2` for 77 equals the presence-1–2 union from section 2's area query (`ogc_fid` 269, 2,642 km², left out).
   - (c) Steps 2 and 7 start with `git pull --ff-only` on `main`.

7. **Preview hides the warnings that `npm test` and `check` fail on.** `content -- preview` (`scripts/content.ts:145-158`) runs `checkProfile`, `witnessNameProblems` and `checkCitations`, but not `validatePool`. `validatePool`'s "every profile needs one" warnings (`src/clueGame/validatePool.ts:83-91`) fail `tests/clueGame/content.test.ts:19`, and a new profile can't clear the Range one before step 4. Not a bug, since the doc runs `npm test` at step 6. Consequence: units 3–4 commit with `npm test` red on exactly those warnings, so their gate is preview, typecheck and lint, and the Log says so. `npm test` is green again from unit 5. Record only.

8. **The bot's defaults don't show the Tamandua or list sets.** Rounds default to `--places africa,asia` (`scripts/balance-044.ts:355`). The before and after runs pass `--places africa,asia,south-america,north-america`, with Asia and North America as controls. `--deals` lists members only for multi-region decks (`:299-305`), so the set list comes from a helper kept outside the repo (section 6). `balance-044.ts` is not a Scope file. In Scope: one doc clause at step 6 ("add the new animal's continent to `--places`").

9. **Nits.**
   - `SHAPEFILE_BEST_PRACTICES.md:33` calls `wkb_geometry` `MULTIPOLYGON`; the column is `geometry(Geometry,4326)` and its rows are MULTIPOLYGON. Fix only if the line is touched.
   - `src/site/shots.ts:56`'s alt text "2 of 76 animals found" describes a screenshot taken at 76: leave it.
   - `docs/DATABASE_SCHEMA.md:19,46,59,160,193,271` count 76 species and 202 polygons. Live has held 207 polygons since step 2, and no step mentions the file. It is not a Scope file: record it in the trial log and the Summary.

10. **The deploy announces 78 animals before live has them.** `src/site/render.tsx:41-50` counts the profiles (`Home.tsx:79`, "{n} real animals"). Step 6's deploy therefore shows 78 on critterconnect.org while play. keeps 76 until step 7. It is harmless and short-lived, but undocumented. **Fix (in Scope, doc):** a clause at step 6 and a note in the handoff item. The final Verification adds `npm run site:build` and `npm run e2e:site`, which CI's `check` job runs (`ci.yml:36-47`). No count text needs editing.

Checked and fine:
- `ranges` keys on the profiles, only reads, and is bounded (`scripts/content.ts:186-193`). `writeProfile` keeps every other field (`:198-199`).
- Adding animals only adds countries: `HAVING` is monotone in animals, and realms are per animal. A `notPresent` code may be absent from `range.countries` (`src/clueGame/profiles.ts:337-348`), so no entry can fail `checkProfile`.
- `build` refuses before touching the database (`content.ts:205-207`).
- Clue and fact ids are `id × 100 + position` (`profiles.ts:430,442`).
- `connect()` loads `.env.local` without override (`scripts/connect.ts:8`), and so does `scripts/db` (`:15`), so the guard's `DATABASE_URL` wins.
- `speciesInfo.ts:116-144` already names PILOSA, MYRMECOPHAGIDAE, ARTIODACTYLA and BOVIDAE. The glossary has Pilosa, Artiodactyla, Kopje, Prehensile, Arboreal and Territory.
- Every country the new ranges count in has a region (`regions.ts`).
- Wikipedia's lead images for both animals are photos named for the species, and ADW answers `curl` with 200.
- Measured 2026-12-02: dev and live hold the same 202 older `iucn` rows, byte for byte (full-row md5 by `ogc_fid`). Both map tables match on the columns `ranges` and the views read. Each statement took 1.3 s or less on either side, well under `critter_reader`'s 30 s cap.

### 1. The doc on trial, step by step

| Step | Who | Code that runs | Prediction and failure points for 77/78 |
|---|---|---|---|
| 1 dump | Danby, WSL | `deploy/backup/pg-backup.sh` | Done 02:48 UTC (Notes). |
| 2 find, import | Danby, WSL | `scripts/iucn.ts` via `connect.ts` | Done: 15485 ×3 (presence 3, 1, 1), 21350 ×2, `ogc_fid` 269–273, all `ST_IsValid` (re-checked). Findings (a)–(c): finding 6. |
| 2b copy to dev (new, written by this trial) | agent, VPS | section 2's files through `./scripts/db`; no new script | Rows 269–273 identical to live. The inputs check is identical over all 207 rows and both map tables. A failed check rolls everything back. |
| 3 profile, citations, preview | agent | `content -- preview <name>`: `checkProfile` (fields, habitats, `notPresent` codes, source pages, then `signProblems`), `witnessNameProblems`, `checkCitations` | IUCN by finding 1's route (77 by the old site, 78 by its new-site capture); `notPresent` drafted from the overlap list. A witness sentence naming a holder (giveaway words in section 3). The tail note stays untagged (finding 4). `cite warn` for IUCN, SDZWA or `ngo` pages without a `cite`. No range yet, so `npm test` stays red on the Range warnings (finding 7). |
| 4 ranges | agent, on the dev copy after 2b | `assertProfilesReady`, then `RANGES_SQL` (read only, 15 min cap) | Rewrites 77 (21 countries), 78 (11), 57 (+DJI +SOL +SOM) and 72 (+URY); every other file stays byte-identical. Trinidad holds 4,751 km² of the Tamandua's range, under 5,000, so the Tamandua gets no Caribbean country and isn't in North America. Then finding 2's checks: 72 gains `notPresent` URY; 57 gains nothing. |
| 5 photos | agent | `content -- photos` → `findPhoto` (`scripts/photos.ts`) | Klipspringer: `Maasai_klipspringer_(Oreotragus_oreotragus_schillingsi)_male_Serengeti.jpg`. Tamandua: `T_tetradactyla_1.jpg`, kept only if Commons' description or categories name the species. Look at both. |
| 6 test, bot, PR, deploy | agent | `npm test`, `balance-044.ts`, release | Bot `--places` (finding 8). The site shows 78 at deploy (finding 10). |
| 7 build | Danby on live after the release; agent rehearses on dev (gated, finding 3) | `content -- build` | The rehearsal runs from the branch, after section 2's snapshot. The doc's "main, never a branch" rule is about live. Expect `0 citation warnings`. |
| 8 refresh, check, play | same | `./scripts/db` REFRESH ×2, `content -- check`, play | The places refresh may pass 60 s on dev (finding 5). Expect `Pool: 78 playable of 78 species, ...` and `0 errors, 0 warnings.`. Play = two `e2e:fresh` runs whose seeds deal 77 and 78 (section 4). |
| 9 dev copy after live (new) | agent, after the owner's build | build from `main`, refreshes, `check` | Covered here by the rehearsal and by the final Verification's rebuild from the final commit, which is `main` after the merge. Not run separately. |

### 2. Dev copy: row copy, inputs check, snapshot and restore

Facts:
- Both `iucn` tables have the same 30 columns in the same order. `id_no`, `origin`, `presence`, `seasonal`, `yrcompiled`, `generalisd`, `shape_leng` and `shape_area` are `numeric(65,30)`; `wkb_geometry` is `geometry(Geometry,4326)`.
- Live: 207 rows. The new rows `ogc_fid` 269–273 hold about 620 KB of row text; the largest has 15,201 points.
- Dev: 202 rows, max `ogc_fid` 268, `iucn_ogc_fid_seq` at 268. `critter_dev` owns the table and its sequence.

**Copy (restartable, one transaction).** Copy every column, `ogc_fid` included. Dev's 269–273 are free, and a fixed id keeps a rolled-back try from shifting the ids. CSV round-trips exactly: geometry as hex EWKB, numerics with all 30 decimals, NULL distinct from empty text.
- **Export** (live guard, `iucn-export.sql`): `BEGIN TRANSACTION READ ONLY;` then `\copy (SELECT * FROM iucn WHERE id_no IN (15485, 21350) ORDER BY ogc_fid) TO '<state>/iucn-rows.csv' WITH (FORMAT csv, HEADER)`, then `COMMIT;`. Log the row count and sha256.
- **Load and verify** (dev guard, `./scripts/db -1 -f iucn-copy-dev.sql`, one transaction):
  ```sql
  CREATE TEMP TABLE live_rows ON COMMIT DROP AS SELECT * FROM iucn WITH NO DATA;
  \copy live_rows FROM '<state>/iucn-rows.csv' WITH (FORMAT csv, HEADER)
  INSERT INTO iucn SELECT * FROM live_rows   -- all or nothing: a rerun after a committed copy inserts none
  WHERE NOT EXISTS (SELECT 1 FROM iucn WHERE id_no IN (15485, 21350));
  SELECT setval('iucn_ogc_fid_seq', (SELECT max(ogc_fid) FROM iucn));
  SELECT ogc_fid, d.id_no::bigint, d.presence::int, md5(d::text) = md5(l::text) AS same_row,
         ST_Equals(d.wkb_geometry, l.wkb_geometry) AS st_equals
  FROM iucn d JOIN live_rows l USING (ogc_fid) ORDER BY 1;          -- the evidence lines
  DO $$ BEGIN
    IF (SELECT count(*) FROM live_rows) <> 5
       OR (SELECT count(*) FROM iucn WHERE id_no IN (15485, 21350)) <> 5
       OR (SELECT count(*) FROM iucn d JOIN live_rows l USING (ogc_fid)
           WHERE md5(d::text) = md5(l::text) AND ST_Equals(d.wkb_geometry, l.wkb_geometry)) <> 5
    THEN RAISE EXCEPTION 'dev rows for 15485/21350 are not the 5 live rows'; END IF;
  END $$;
  ```
  - The first run inserts and verifies. A rerun inserts nothing and verifies, so it accepts an already verified copy.
  - A partial or different set raises, which rolls everything back and stops the unit. Record it; never delete dev rows by hand.
  - `ST_Equals` is the brief's literal check, and it is safe here because all 5 rows are valid. It throws on invalid geometry, and raw polygons can be invalid (`SHAPEFILE_BEST_PRACTICES.md:36`), so the doc's step 2b uses only the full-row md5 (byte-equal EWKB).
- Delete the CSV once the check passes. Its sha256 is in the log.

**Inputs check** (`iucn-inputs-check.sql`, run under both guards, outputs diffed, must be identical):
- Every `iucn` row: `SELECT ogc_fid, id_no::bigint, presence::int, md5(i::text) FROM iucn i ORDER BY ogc_fid`. That is 207 lines, so it covers every polygon of all 78 profiles.
- `natural_earth.countries` on `(adm0_a3, name, continent, ST_AsEWKB(geom))` and `oneearth.oneearth_bioregion` on `(realm, ST_AsEWKB(wkb_geometry))`. Each prints one line: `count(*), md5(string_agg(h, '' ORDER BY h))` over per-row md5s. These are exactly the columns `RANGES_SQL` and both views read; `docs/DATABASE_SCHEMA.md:349-353` never proved the other columns equal.
- One statement per table, each 1.3 s or less (measured before the copy: identical except the 5 new rows). If one ever nears 30 s on live, add `SET LOCAL statement_timeout` inside the transaction.

**Area** (dev, after the copy; finding 6b): `SELECT id_no::bigint, round(ST_Area(ST_Union(ST_MakeValid(wkb_geometry)) FILTER (WHERE presence IN (1, 2))::geography) / 1e6) AS kept_km2, round(ST_Area(ST_Union(ST_MakeValid(wkb_geometry))::geography) / 1e6) AS all_km2 FROM iucn WHERE id_no IN (15485, 21350) GROUP BY 1`. After step 8, `clue_match_ranges.area_km2` for 77 and 78 must equal `kept_km2`.

**Overlap** (`overlap.sql`, dev after the copy; this also becomes the doc's Checks query, finding 2):
```sql
-- countries an animal's kept range overlaps, largest first: the notPresent checklist (docs/CONTENT_SOURCES.md, Rules)
WITH r AS (SELECT wkb_geometry AS geom, presence FROM iucn WHERE id_no = <iucnId>),
k AS (SELECT ST_Union(ST_MakeValid(geom)) AS geom FROM r
      WHERE presence IN (1, 2) OR NOT EXISTS (SELECT 1 FROM r WHERE presence IN (1, 2)))
SELECT c.adm0_a3, c.name, round(ST_Area(ST_Intersection(ST_MakeValid(c.geom), k.geom)::geography) / 1e6) AS km2
FROM k JOIN natural_earth.countries c ON ST_Intersects(ST_MakeValid(c.geom), k.geom) ORDER BY km2 DESC;
```
Measured on live, 0.7 s for both animals: 77 gives 26 codes and 78 gives 14 (section 3). 78's list is section 3's 13 plus FRA, which is French Guiana. `ranges` drops it because `country_shapes` keeps only a country's home-continent parts, so it needs no check. Run it for 77, 78, 57 and 72. Outputs: `overlap-*.txt`.

**Dev snapshot and restore.** `content -- build` deletes every clue and fact but only upserts species and sources (`scripts/content.ts:210-216`). Building `main` again would therefore leave 77 and 78 behind and both views stale. So, once, before the first dev build (unit 8):
- **Snapshot** (dev guard, read-only, `dev-snapshot.sql`): `\copy (SELECT * FROM <t> ORDER BY id) TO '<state>/dev-before-<t>.csv' WITH (FORMAT csv, HEADER)` for `content_sources`, `species`, `species_deduction_clues` and `species_facts` (under 1 MB). Then save `dev-content-hash.sql`'s output to `dev-content-before.txt`.
- **`dev-content-hash.sql`** (read-only): per content table, `count(*), md5(string_agg(md5(t::text), '' ORDER BY id))`. `clue_match_ranges` is hashed on `(species_id, area_km2)` and `clue_match_places` on `(key, species_ids)`. Only non-geometry columns, because a union can reorder vertices.
- **Restore** (`dev-restore.sql`, dev guard, `./scripts/db -1 -f`):
  1. One transaction, so the content and both views change together: `DELETE FROM species_facts; DELETE FROM species_deduction_clues; DELETE FROM species; DELETE FROM content_sources;`.
  2. `\copy` the four CSVs back: sources, species, clues, facts.
  3. `setval` each `id` sequence to its `max(id)`, as `load` does.
  4. `SET LOCAL statement_timeout = 0;` and both `REFRESH MATERIALIZED VIEW CONCURRENTLY`.
  5. Run `dev-content-hash.sql` again; its output must match `dev-content-before.txt`.

  The `iucn` rows stay: they match live and are invisible without a `species` row.
- **When to restore:** any session that ends the mission while the dev copy holds content `main` doesn't (`MISSION_BLOCKED` before the merge, or a release failure whose merge is reverted) runs the restore first and logs it. Unit 8 writes both files and their paths into the Log before it builds, so the owner or a later session can restore if the mission is stopped from outside. After the merge the snapshot is moot: the release unit deletes the CSVs.

### 3. The content work

Model files: `50-addax.json`, `68-hirola.json`, `69-dama-gazelle.json` (African bovids), `52-giant-anteater.json`. Type: `AnimalProfile` (`src/clueGame/profiles.ts:32-71`). The pattern in every profile is short narrative notes, then one note per sign; facts have no tags.

| Field | How it's produced | 77 Klipspringer | 78 Southern Tamandua |
|---|---|---|---|
| ids, names, `taxonomy`, `iucnId` | by hand; `iucnId` = the import's `id_no` (the shapefile's `sci_name` matches) | `Oreotragus oreotragus`, Mammalia/Artiodactyla/Bovidae/Oreotragus, 15485 | `Tamandua tetradactyla`, Mammalia/Pilosa/Myrmecophagidae/Tamandua, 21350 |
| `redList` | the latest assessment (finding 1): category, year published, trend if given, url | 50191264 (the only current id); old-site capture `20180916035543`: LC, 2016, Stable | 210445394: 2025, trend `unknown` (capture) |
| `notPresent` | every country the polygons overlap that Country Occurrence marks extinct, possibly extinct or uncertain (`CONTENT_SOURCES.md:25`); finished at step 4 (finding 2) | overlaps 26: AGO BDI BWA CAF CMR COD DJI ERI ETH KEN LSO MOZ MWI NAM NGA RWA SDN SDS SOL SOM SWZ TZA UGA ZAF ZMB ZWE. Capture: Burundi possibly extinct, so `{ BDI, possibly-extinct }`. CMR, LSO and SDN are map vs page (kept); SOL takes Somalia's status (Native) | overlaps 13: ARG BOL BRA BRI COL ECU GUY PER PRY SUR TTO URY VEN (plus FRA, dropped by `ranges`). The capture lists the named ones as extant (confirm) |
| `systems`, `habitats`, `elevation` | IUCN; kinds only from a readable source (finding 1) | Terrestrial; upper limit 4,380 m; classes and kinds from `details/classify/15485/0`; must include `rocky` if `kopjes` is used | terrestrial; forest, savanna, shrubland; [0, 2000] |
| `traits` | the highest tier that states it; leave it out when unsourced or sources disagree (`trees`: `CONTENT_SOURCES.md:28,68`) | vault starting values to verify: size medium (8–18 kg), fur, plants, social pairs, birth live, young one, lifespan medium, trees no (needs a quote); activity only if sources agree | size medium (3.5–8.4 kg), fur, insects, activity any, alone, live, one, lifespan (check the longest record against the 20-year line); `trees` left out (13–64 % of time in trees) |
| `clues` | hand-written; tags only from `SIGNS` whose `meaning` the words state; never generated tags (`profiles.ts:364-365`) | candidates to check (all active): `kopjes`, `climbs_boulders`, `big_leaper`, `hooves`, `horns`, `eye_glands`, `dung_piles` or `scent_marks`, `territorial`, `whistle_calls`, `rarely_drinks`, `stands_on_hind_legs`, `leaf_eater`, `high_mountains` | `long_tongue`, `toothless`, `pointed_snout`, `digging_claws`, `raids_termite_mounds`, `walks_on_knuckles`, `climber`, `often_in_trees` (implies no trait), `stands_on_hind_legs`, `poor_eyesight`, `long_tail` (check the ratio); the grasping-tail note untagged (finding 4) |
| `facts` | at least one `key_fact` (`profiles.ts:373`) | | |
| `citations.json` | one entry per cited page (`CONTENT_SOURCES.md:136-160`): ADW "To cite this page"; IUCN the citation line minus "Accessed on…"/"Downloaded on…", or the DOI form, with `archive` set to the Wayback viewer URL; SDZWA "How to cite"; Smithsonian needs none; `xenarthrans.org` (key `ngo`) answers 406 to plain `curl`, so try browser headers or Wayback, and it needs a `cite` | | |
| `range` | never by hand: step 4 | | |
| `photo` | step 5, then by eye (download the 500 px thumb and view it) | | |

Giveaway words the witness sentences of every held sign must avoid (`giveawaysOf`, `src/clueGame/questionMatchContent.ts:71-82`):
- 77: klipspringer, oreotragus, mammal(s), antelope(s), goat(s), cattle, its 21 country names, and its region names (East, Central, North, Southern, West Africa).
- 78: tamandua, tetradactyla, myrmecophagidae, pilosa, mammal(s), sloth(s), anteater(s), its 11 country names, and South America.

Existing sentences pass for their current holders. No `speciesInfo` change is needed. Add glossary entries only if a note keeps a science word ("preorbital", "midden"); plain words are preferred. No new `sources.json` key is expected.

**Content evidence (for reviewers).** Units 3 and 4 each end by adding rows to a `## Content evidence` section of this plan, placed above `## Decisions`, in the form `| Animal | Field | Value | Page (the archive URL when read from Wayback) | The page's words (≤ 25) |`. There is one row per trait, `redList` field, `notPresent` entry, habitat, elevation and tagged note. Unit 5 adds the four finding-2 rows (57: DJI, SOL, SOM; 72: URY) and the map-vs-page rows (77: CMR, LSO, SDN). A claim with no quote stays out of the profile, as the source rules say. Reviewers sample against these rows.

### 4. Impact on the other 76 animals

**Mechanism.** `country_animals` (`scripts/content.ts:105-112`) keeps a country only when at least two profiles' kept ranges each cover `LEAST(5 % of the range, 5,000 km²)` of it. `ranges` rewrites every profile from one query, so a new animal can lift a country from one holder to two and add it to the older holder. It never removes one, and realms don't depend on other animals. `notPresent` entries can't break ("Checked and fine"); the real risk was finding 2.

**Measured prediction** (new rows on live, the 76 ranges on dev, the same rule; the full run confirms):

| Country | Holders today above the line | New holder | Effect |
|---|---|---|---|
| DJI | Aardvark 21,727 km² | Klipspringer 5,366 | Aardvark gains Djibouti (Native in 41504/21286437) |
| SOL | Aardvark 166,686 | Klipspringer 77,347 | Aardvark gains Somaliland (takes Somalia's status: Native) |
| SOM | Aardvark 471,141 (Cheetah, Savanna Elephant, Wild Dog and Black Rhino under the line) | Klipspringer 18,619 | Aardvark gains Somalia (Native) |
| URY | Maned Wolf 15,617 (the Giant Anteater's Uruguay polygon is presence 4, so out) | Tamandua 66,599 | Maned Wolf's `range.countries` gains URY, and so does its `notPresent` (Possibly extinct in 4819/88135664), so its clue stays as it is |

Every other country the two animals count in is already listed by some profile, so no other file changes. No region or continent changes, because both animals already hold East Africa and South America. Older animals' records, sets and rounds therefore stay the same; only the Aardvark's country clue text and tags change.

**Look-alike sets.** `pickSuspectSet` (`src/clueGame/animalBoard.ts:214-227`) takes the place's pool (continents from the regions of `presentCountries`). It sorts the other animals by shared class, order and family, then `likeness` (`questionMatch.ts:167`), then id. It keeps a candidate only while the full table still tells the set apart, and returns null unless `dealClues` (`:165`) finds a 4-question deck. Predictions (vault research, to verify):
- Africa, seed Klipspringer: Addax, Hirola, Dama Gazelle (Bovidae) and Okapi (Artiodactyla), all `size:large`, so `size:large` is the expected 1-against-4 split.
- South America, seed Tamandua: Giant Anteater (family), Brown-throated Sloth (order), then mammals by likeness (vault: Giant Armadillo, Andean Bear). `size:large` splits the Giant Anteater and Andean Bear from the three medium animals.

The Summary reports, for each set holding 77 or 78: members, the seeds that make it, the dealt deck, and whether the size split is in the set and in the deck.

**E2E seeds.** The sets helper also replays `useAnimalSession`'s `deal` (`src/components/animalBoard/useAnimalSession.ts:73-84`: `mulberry32(seed)`, sets in pool order, the 8-recent rule). It lists seeds where 77 (Africa) or 78 (South America) is the mystery within `E2E_ROUNDS` 4. Unit 8 runs one such seed per place. The reports' `rounds[].mysteryId` (`scripts/e2e.mjs:2162`) prove which animal each round dealt; a miss means the replay is wrong: try the next seed and record the miss.

**Balance bot.** It reads only the profile files (`scripts/balance-044.ts:336-340` → `animalsFromProfiles`), never the database. Asia and North America are controls: their round lines and `--deals` sets must not change.

### 5. Readiness for birds (findings and recommendation only)

- **Where a range is read:** three joins on `iucn.id_no`: `RANGES_SQL` (`scripts/content.ts:52-55`), `clue_match_ranges` and `clue_match_places` (`db/schema.sql:110`, `:170`). They keep presence 1–2 with a fallback. `seasonal` and `origin` are not filtered, so a migrant's breeding and wintering polygons would both count.
- **Option A, rows in `iucn`:** needs no code change, but breaks "source-owned: raw IUCN columns" (`SHAPEFILE_BEST_PRACTICES.md:32`) and mixes provenance. A later real import of that id would be skipped (`iucn.ts` skips present ids).
- **Option B (recommended):** a sibling table (for example `range_manual`: `id_no numeric`, `presence numeric`, `wkb_geometry geometry(MultiPolygon,4326)`, plus source and permission text) and one plain view `range_polygons` (`iucn` UNION ALL the sibling, those three columns) that all three joins read. That gives one definition of "a range polygon" (DRY) and leaves the raw IUCN rows untouched. Add a Checks query that no `id_no` sits in both tables. Load from hand-drawn GeoJSON with `ST_GeomFromGeoJSON`, `presence = 1`, valid, SRID 4326. Option B also needs:
  - `GRANT SELECT` on both new objects to `critter_reader` (there are no default privileges, `docs/DATABASE_SCHEMA.md:309`), and `critter_dev` ownership on the dev copy.
  - The practice SQL (`db/analysis/clue-match/04_realm_shares.sql:16`, `06_ranges_for_qgis.sql:16`) and `tests/clueGame/content.test.ts:47-52` (counts of `presence IN (1, 2)`) moved to the view.
  - Step 2b's copy extended to the sibling table.
- **`iucnId`:** the bird's real IUCN Red List taxon id (BirdLife assesses every bird). It becomes `species.iucn_id` (`bigint NOT NULL UNIQUE`, `db/schema.sql:39`) and matches `redList.url`. A made-up id could collide with a real taxon.
- **What else a bird hits:**
  - No `feathers` value (`Covering`, `profiles.ts:23`), so no question for it.
  - `travelOf` flies only gliders and bats (`animalBoard.ts:321-328`).
  - No bird orders or families in `ORDER_NAMES`/`FAMILY_NAMES` or the glossary (text falls back to "Its order is ...").
  - Generated range clues are sourced `iucn_range` (`profiles.ts:271,276`) and the map credit names IUCN (`CONTENT_SOURCES.md:164-168`); both are wrong for ranges drawn from eBird.
  - The owner's shapefile groups have no birds, so `iucn -- find|import` can't help.
  - Finding 1 (IUCN access) applies as is.
  - Country Occurrence adds statuses like vagrant and passage that `notPresent` doesn't model.
  - Finding 2's checks of step 4's added countries apply to every bird added.
  - The globe's continents (`clue_match_places`, `db/schema.sql:207-220`, per continent, ignoring `notPresent`) and the game's (`presentCountries`) can disagree for wide-ranging or vagrant birds.
  - A bird's tail or wing note may need signs that don't exist yet (finding 4's sign-off).
  - A pre-merge dev build of bird content would break CI until `main` reads `feathers` (finding 3's rule): build the dev copy after the merge.

### 6. Target design

No component boundary changes. Profiles in git stay the source. `ranges` (a database read) writes `range`, and `build` writes rows. The two views derive from those rows and from `iucn`. The app reads views and rows; the bot reads profiles. The dev copy gets range rows before the PR (step 2b) and content after the merge (step 9), or earlier only in a gated rehearsal with a restore ready (finding 3). This mission adds content, one `notPresent` entry for an older animal, and doc steps. It adds no sign and no code, unless the trial breaks something.

**Work units, in order** (one session each):

1. **Before-snapshot and golden run** (no database write):
   - Bot `--places africa,asia,south-america,north-america` and `--deals`; the sets helper (sets plus seed replay).
   - `content -- ranges` on the dev copy with the 76 profiles, then `git diff --quiet -- db/content/animals`. This times step 4 and shows whether the committed profiles match today's data.
   - A diff is drift in the committed profiles, because dev's older inputs equal live's (measured). Keep it as `ranges-golden.patch`, restore the files, record it, and go on; unit 5's diff is read against it.
2. **Step 2b:**
   - Export, then the copy transaction (section 2).
   - The inputs check under both guards, outputs diffed.
   - The area query and the overlap query for 77, 78, 57 and 72.
   - Log steps 1–2 as Danby reported them.
3. **Klipspringer profile (step 3):**
   - Research by finding 1's route (old-site capture for 50191264), then profile and citations; glossary only if a note keeps a science word.
   - Preview clean; `## Content evidence` rows.
   - Gate: preview, typecheck, lint. `npm test` is red only on the new profile's Range and geography warnings (finding 7); the Log says so.
4. **Tamandua profile (step 3):** the same, by route 2.
5. **Step 4 on the dev copy, as written:**
   - Commit every rewritten file; `ranges-diff.patch`.
   - Finding 2: Country Occurrence for every added code (expected: 72 gains URY `possibly-extinct`, 57 gains nothing), with Content evidence rows.
   - `npm test` green.
6. **Step 5:** photos, checked by eye.
7. **Step 6, agent part:**
   - Typecheck, lint, `npm test`.
   - Bot, `--deals` and the helper, after the changes.
   - Before/after comparison, set list, and the e2e seeds for unit 8.
8. **Steps 7–8, gated rehearsal on dev:**
   - Check the gate (finding 3). Write the snapshot, `dev-restore.sql` and their paths into the Log first.
   - Build, then both refreshes, timed. Then `check`.
   - `/api/places` from a dev server under the guard: 77 under `continent:africa`, 78 under `continent:south-america`.
   - `clue_match_ranges.area_km2` against the area query.
   - Two `e2e:fresh` runs (`E2E_PLACE=continent:africa` and `continent:south-america`, seeds from unit 7). Their reports must show 77 and 78 as a round's mystery.
   - If the gate fails, add one `e2e:fresh` from a detached `origin/main` worktree against the rehearsed copy. If that run fails, restore.
9. **Docs:**
   - `SHAPEFILE_BEST_PRACTICES.md`: steps 2b and 9; the rehearsal rule; step 3/4 `notPresent` (finding 2b); the Checks overlap, copy and inputs queries; findings 6, 8 and 10; measured timings.
   - `CONTENT_SOURCES.md`: finding 1's route; finding 2's two sentences.
   - `AGENTS.md`: PR #88's two lines, verbatim: "`deploy/check.sh` checks play., apex and www." and "on the Oracle VPS set `CHROME_PATH=~/.local/bin/chrome-nosandbox` (only `deploy/check.sh` picks it unset)". The Summary says #88 can close.
   - A fix that changes how a step works lands with its doc line (decision rule).
10. **Handoff item for the live build,** with numbers from unit 8:
    - First, `curl -s https://play.critterconnect.org/version.txt` must show the merge commit or a later one, and `git diff --stat <stamp> HEAD -- db/content` must be empty, so the profiles built match the deployed `citations.json`.
    - A note that the site already shows 78 (finding 10).

**Final Verification (for the planner):** typecheck, lint, `npm test`, the bot, `site:build` + `e2e:site`. Then the dev copy rebuilt from the final commit (refreshes only if ranges changed), then `e2e:fresh`.

**Release:** after the merge the dev copy holds `main`'s content; rebuild it only if the rebase changed `db/content`. Delete `dev-before-*.csv`. A failed release whose merge is reverted runs the restore.

**Artifacts** (`/srv/critter-ai/agent-state/missions/cc-add-animal-trial/`; all text except the e2e folders, well under 100 MB):
- `trial-log.md` (step, who, command, result, verdict).
- Ranges: `ranges-golden.txt`, `ranges-golden.patch` (if any), `ranges-run.txt`, `ranges-diff.patch`.
- Bot and sets: `balance-before-4places.txt`, `balance-after.txt`, `deals-before.txt`, `deals-after.txt`, `sets-before.txt`, `sets-after.txt` (with e2e seeds).
- `tools/sets.ts`: bundled with the worktree's `node_modules/.bin/esbuild --bundle --platform=node --tsconfig=<worktree>/tsconfig.json` and run from the worktree. It calls `animalsFromProfiles`, `pickSuspectSet`, `dealClues` and the seed replay. Never committed.
- Copy and checks: `iucn-export.sql`, `iucn-copy-dev.sql` and its output; `iucn-inputs-check.sql` with `inputs-live.txt` and `inputs-dev.txt`; `overlap.sql` and `overlap-*.txt`; `iucn-areas.txt`.
- Snapshot and restore: `dev-snapshot.sql`, `dev-content-hash.sql`, `dev-content-before.txt`, `dev-before-*.csv` (deleted at release), `dev-restore.sql`; `dev-rehearsal.txt` (build, timings, check, places excerpt).
- `research/`: capture URLs and extracted text only.
- e2e: `e2e-baseline/`, the latest intermediate run, `e2e-final/`. Unit 8 keeps both runs' `report.json` and only the latest run's screenshots.

**Risks and containment**

| Risk | Containment |
|---|---|
| A write reaches live | Every database command runs inside a guard that checks user and database through `./scripts/db`. Live only as `critter_reader` (no INSERT, no TEMP). Never `/srv/critter-ai/critter-connect/.env.local` |
| A secret printed or in argv | `./scripts/db` only (password via `PGPASSWORD`); no `cat`, `env`, `set -x` or echo of URLs; SQL in files |
| Temp objects or settings leak across pooled transactions | `-1`, `ON COMMIT DROP`, `SET LOCAL` only |
| Copy interrupted or retried | One transaction with an all-or-nothing insert; the verify accepts a verified copy; a raise rolls everything back |
| Dev inputs differ from live | The inputs check runs before step 4. On a difference: record it, and run step 4 through the read-only file instead (`ranges` only reads, and `SET LOCAL statement_timeout` works for any role) |
| IUCN unreadable (finding 1) | All four pages were already read once by the route; the decision rule covers a real failure |
| Golden run differs | Record it, attribute it, go on |
| Places refresh times out (finding 5) | Rerun with `SET LOCAL statement_timeout = 0` |
| The dev copy holds the branch's content before the merge (other PRs' CI) | The gate: no game code `main` lacks, so `main` plays the copy as the branch's e2e did (uncited pages show as name and link). Build late (unit 8); the PR says so |
| The mission stops with the branch's content on dev | Snapshot first; `dev-restore.sql` (one transaction: content and both views); hashes identical |
| Content errors | Highest-tier sources only, unsourced traits left out, and `## Content evidence` quotes for reviewers' samples |
| Content changes after unit 8 | The final Verification rebuilds dev from the final commit |
| The site shows 78 before live has them | Doc clause and handoff note (finding 10) |
| Disk | e2e folders: baseline, latest intermediate, final; CSVs deleted |

**In Scope vs record only**

| In Scope (fix here) | Record only (Summary) |
|---|---|
| Profiles 77 and 78; `citations.json`; the Aardvark and Maned Wolf range rewrites; the Maned Wolf's `notPresent` URY | `notPresent` audit of the other animals' hidden countries |
| No sign change (tail note untagged); glossary only if used | A shared grasping-tail sign; `CONTENT_SOURCES.md:107` vs the brief's sign rule (4) |
| Doc: finding 1's route; finding 2 (step 3/4, Checks overlap, Somaliland and map-vs-page sentences); finding 3 (steps 2b and 9, the rehearsal rule, the copy and inputs queries); findings 6, 8 and 10; `AGENTS.md` PR #88 lines | Preview not running `validatePool` (7); bot set listing (8); `shots.ts` alt and `DATABASE_SCHEMA.md` counts (9) |

### Rejected alternatives

- Run `ranges` on live through the read-only file as the agents' standard. It works, since it only reads, but the brief rehearses on dev and the dev copy needs the rows anyway. Kept as the fallback if the inputs check differs.
- Danby imports the shapefile into the dev copy too: owner work for what one `\copy` and one transaction do, provably identically.
- Binary `COPY` or `pg_dump` for the rows: binary can't be inspected, and `pg_dump` can't filter rows.
- Leave out `ogc_fid` (the first design): a rolled-back try uses up sequence values, so the ids could drift from live and every full-row check would need an exception. Copying it costs one `setval`.
- A session temp table, or a verify separate from the load: PgBouncer pools per transaction, and a separate verify can't roll back a bad load.
- `ST_Equals` in the doc's copy check: it throws on invalid raw polygons; byte-equal rows prove more.
- Restore by rebuilding `main`: `build` only upserts species, so 77 and 78 would stay, it needs a second worktree, and it isn't exact if dev wasn't at `main`. The CSV snapshot is exact and restores in one transaction.
- A pre-merge dev build as the documented standard step: it breaks other PRs' CI for content `main` can't read (birds).
- A new `iucn -- copy` script: two documented SQL files are simpler (KISS).
- Extend `balance-044.ts --deals` to list sets: not a Scope file; a helper outside the repo reuses the same functions.
- A new `grasping_tail` sign for the Tamandua alone: a witness note needs 2 holders, and the doc says never invent one.
- Reuse the retired `climbing_tail`: retired tags are rejected by design (`signs.ts:27-28`).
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

2026-12-02, `architect`, the single revision round. Evidence came from read-only queries inside the documented guards and from public Wayback pages; nothing was written to either database.

**MUST-FIX (all resolved; none rejected)**
- **Fable 1** (old-site Wayback). Finding 1 gains route 3 (CDX `details/<taxon>/0`, raw `id_` page), the `e.T<taxon>A<assessment>` match rule, the CDX `original` filter, and the `archive` and "Downloaded on" notes. All three captures were read and their ids match `redList.url`; 50191264 is confirmed as the latest assessment. "Finish the Tamandua" is gone as the expected outcome. Updated: section 3's `redList`/`notPresent`/habitat rows and the risks.
- **Fable 2** (step 3/4 order, overlap query, map vs page). Finding 2 (b)–(d): the doc's step 3/4 sentences, the overlap query for Checks (section 2, measured: 26 codes for 77; 14 for 78, FRA explained), and the Somaliland and map-vs-page sentences for `CONTENT_SOURCES.md:25`, with 77's CMR, LSO and SDN as examples. The captures settle the four codes, and the Maned Wolf's URY entry is due. Updated: section 1 rows 3–4, unit 5, In Scope.
- **Fable 3** (evidence for reviewers). Section 3 adds "Content evidence": a `## Content evidence` table, filled by units 3, 4 and 5.
- **Astra 1** (restartable verify). Section 2's Copy now copies all columns including `ogc_fid`, in one transaction with an all-or-nothing insert, `setval`, and a verify that accepts an already verified copy and raises (rolling back) otherwise. This reverses the first design's "omit `ogc_fid`" (Rejected alternatives). It also settles Fable SC1's `LIKE iucn` failure.
- **Astra 2** (all range inputs). Section 2's inputs check covers every `iucn` row (207, so all polygons of the 78 profiles) plus both map tables on the columns `RANGES_SQL` and the views read, under both guards, outputs diffed. Measured now: identical except the 5 new rows, each statement 1.3 s or less. Added to unit 2, with a fallback in Risks.
- **Astra 3** (recovery after a dev build). Section 2's "Dev snapshot and restore": a CSV snapshot of the four tables `build` writes, plus a content and view hash, taken before the first dev build. The restore runs in one transaction (deletes, reload, `setval`, both refreshes) and the hashes must match. It also says when to run it. A rebuild of `main` was rejected (it only upserts species; Rejected alternatives). Dev's FKs were checked: only clues and facts reference `species` and `content_sources`. Updated: unit 8, Release, Risks.
- **Astra 4** (`./scripts/db`). The "Guards" paragraph uses the repo's guard form (`DATABASE_ACCESS.md:208-211`, `:293-297`), which checks user and database through `./scripts/db`; every SQL file runs through it, with no `psql "$DATABASE_URL"`. This deviates from the brief's literal guard, on purpose: same intent, stricter, no password in argv. Record it under Decisions.
- **Gemini 1** (PgBouncer transaction pooling). The "Guards" paragraph and section 2 use `-1`, `ON COMMIT DROP` and `SET LOCAL` only; the doc's step 2b carries the same rule (finding 3).
- **Gemini 2** (no pre-merge dev build as the standard). Finding 3 now splits the doc: 2b copies rows before the PR (invisible without `species`), step 4 runs on dev after the inputs check, and step 9 builds the dev copy after the merge. A pre-merge dev build is only a gated rehearsal: the `git diff --name-only origin/main -- src ':!src/site'` gate, with the snapshot and restore ready. This trial's unit 8 is that rehearsal, which keeps the brief's pre-release steps 7–8.
- **Overlaps and conflicts:** Astra 1 and Gemini 1 make one design (a single transaction). Astra 2 and Fable SC2 make one check. Gemini 2 against the brief's pre-merge rehearsal: the brief keeps the rehearsal (gated, with a restore), and the doc's standard is post-merge.

**SHOULD-CONSIDER**
- Taken:
  - Fable 1: CTAS staging, `ogc_fid` compared, `./scripts/db -f`.
  - Fable 2: all rows; map tables on the read columns only.
  - Fable 3: units 3–4 gate on preview, typecheck and lint (finding 7).
  - Fable 4 and Astra 2: two e2e runs with seeds where 77 and 78 are the mystery, proven by `rounds[].mysteryId` (section 4).
  - Fable 5, in part: a golden-run diff is recorded and the mission goes on; `north-america` added to `--places`; the Summary items stay the planner's.
  - Fable's MISSED item: the `DATABASE_SCHEMA.md` counts, record only (finding 9).
  - Astra 1: same as Fable 2.
  - Astra 3: the `version.txt` and `db/content` diff check in the handoff (unit 10).
  - Gemini 1: md5 in the doc, `ST_Equals` only here.
  - Gemini 2: measured; one statement per table; `SET LOCAL` if ever needed.
  - Gemini 3: finding 10, plus `site:build`/`e2e:site` in the final Verification.
  - Gemini 4: finding 4, the tail note untagged; no sign or test change.
  - Gemini 5: section 5's Option B needs, plus the globe-vs-game drift.
- Declined:
  - Fable 5's handoff item for a golden-run diff: the decision rule adds a handoff item only when Danby must act, and the committed rewrite fixes the drift.
  - Gemini 4's reconciling of `CONTENT_SOURCES.md:107` with `:72`: no sign is added, so it isn't exercised; recorded for birds (finding 4).

## Steps

Standing rules for every step (on top of "In a mission session"):
- `S=/srv/critter-ai/agent-state/missions/cc-add-animal-trial`. Run from the worktree root. One heavy job at a time.
- Database commands only through `$S/dev.sh <cmd>` or `$S/live-ro.sh <cmd>` (S1 writes them: the Architecture "Guards" block as scripts). Never `.env.local`, never another checkout's env file. `content -- preview|photos`, `npm test`, the bot, typecheck and lint don't connect.
- Each step adds its rows to `$S/trial-log.md` (`| doc step | who | command | result | verdict: as doc / broke / doc wrong | fix or open |`), one Log line, and Decisions for significant calls. Problems seen in other animals' content go to `$S/noticed.md` (for the Summary). Commit code and plan together; push.
- Checks: typecheck and lint at least; each step names more.
- A fix to code, a check or a script lands with its doc line in the same commit (decision rule). A step that outgrows one session is split into new items; do the first.
- From S10 until the merge: a session that ends the mission (`MISSION_BLOCKED`) while dev holds the branch's content first runs `$S/dev.sh ./scripts/db -1 -f $S/dev-restore.sql` and logs it (section 2).
- Disk (3 GB free): at most two e2e folders (`e2e-rehearsal/`, `e2e-final/`). Delete CSVs, thumbs, `.next-places` and each moved `e2e-artifacts/<run>/` when the step says.
- Planner's additions to the architecture: the guard as two wrapper scripts (same check, one copy); the sets helper's replay self-check against the baseline report (S1); a restore dry run, with the hash compared inside the restore's own transaction, before the first dev build (S10); `e2e-baseline/` cut to its `report.json` (two-folder rule, S11); the final Verification always refreshes both views and runs e2e three times (plain + two seeded).

- [x] S1 · **Guards, before-snapshot, golden `ranges` (unit 1).** Doc steps: 4 (golden, 76 profiles, on dev) and 6 (bot, before).
  - Write `$S/dev.sh` and `$S/live-ro.sh` against Failure modes F1/F10: `set -eu`; load the env file (`critter-connect.env.local.dev-copy` / `.read-only`) or exit 1; `./scripts/db -tA -F/ -c 'select current_user, current_database()'` must equal `critter_dev/phaser_june_dev` / `critter_reader/phaser_june`, else exit 1; `exec "$@"`. No echo of the URL. Prove each: through its own wrapper it prints its pair; a copy of `dev.sh` pointed at the read-only file exits 1 on `true`.
  - Bot before: `node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,south-america,north-america > $S/balance-before-4places.txt`; the same with `--deals` (default places) `> $S/deals-before.txt`.
  - Sets helper `$S/tools/sets.ts` (section 6, Artifacts; never committed), against H1–H2: `sets <place>…` (every distinct suspect set: members, dealt deck, whether `size` splits the set and the deck), `seeds <place> <id> [n]` (first n seeds in 1–2000 where `<id>` is a round's mystery within 4 rounds), `replay <place> <seed>` (the 4 mystery ids). Self-check: `replay continent:africa 7` prints `7 68 46 41`, as `e2e-baseline/report.json`. Run `sets` for africa, south-america, asia, north-america `> $S/sets-before.txt`.
  - Golden: `time $S/dev.sh npm run content -- ranges > $S/ranges-golden.txt 2>&1`, then `git diff --quiet -- db/content/animals`. On a diff: `git diff -- db/content/animals > $S/ranges-golden.patch`, `git checkout -- db/content/animals`, a Decisions line, go on.
  - Record: create `$S/trial-log.md`; rows "4 golden" (time, diff or none) and "6 bot before".
  - Checks: `git status` shows only the plan; typecheck, lint.

- [x] S2 · **Step 2b: copy the range rows to dev; inputs check, areas, overlaps (unit 2).** Doc steps: 1 and 2 (logged as Danby reported), 2b (new).
  - Write `iucn-export.sql`, `iucn-copy-dev.sql` (section 2, verbatim), `iucn-inputs-check.sql`, `overlap.sql` (`:iucn` variable) in `$S/`, against F1–F12.
  - Export: `$S/live-ro.sh ./scripts/db -f $S/iucn-export.sql` → `$S/iucn-rows.csv`. Not 5 data rows: stop (brief's Notes), handoff item, `MISSION_BLOCKED`. Log the count and `sha256sum`.
  - Copy: `$S/dev.sh ./scripts/db -1 -f $S/iucn-copy-dev.sql > $S/iucn-copy-dev.txt`: five lines, `same_row` and `st_equals` all `t`; `last_value` of `iucn_ogc_fid_seq` is 273. Delete the CSV.
  - Inputs: run `iucn-inputs-check.sql` under both wrappers → `inputs-live.txt`, `inputs-dev.txt`; `diff` empty (207 row lines + 2 map lines). A difference: record it; S7 then runs `ranges` through `live-ro.sh` (Risks).
  - `$S/dev.sh ./scripts/db -f` the area query → `iucn-areas.txt` (15485 kept ≈ all − 2,642 km²). `overlap.sql` with `-v iucn=` 15485, 21350, 41504, 4819 → `overlap-77.txt`, `-78`, `-57`, `-72` (expect 26 and 14 codes for 77 and 78).
  - Record: trial-log rows 1, 2 (Notes, findings a–c) and 2b (commands, times, result).
  - Checks: typecheck, lint; `$S/live-ro.sh ./scripts/db -tA -c 'select (select count(*) from species), (select count(*) from iucn)'` prints `76|207`.

- [x] S3 · **Klipspringer research (unit 3, part 1).** Doc step: 3, research (`docs/CONTENT_SOURCES.md#research-access`).
  - Try the documented route first (`parallel-search` MCP); record whether the session has it. Then finding 1's route: old-site capture `20180916035543` of `details/15485/0` (citation must read `e.T15485A50191264`), habitats `details/classify/15485/0` (`20170528100729`, `20180512145902`), the latest-assessment CDX check; ADW `Oreotragus_oreotragus`; other tiers per `CONTENT_SOURCES.md`; the vault's `clue-design.md` as leads only.
  - Save capture URLs and extracted text in `$S/research/77/`.
  - Create `## Content evidence` above `## Decisions` (form: section 3) with 77's rows: each trait in section 3's list, `redList` fields, `notPresent` BDI, systems, habitats, elevation, and each candidate tagged note (sign + the page's words). A claim with no quote gets no row and stays out of the profile.
  - Record: trial-log row "3 research (77)": the route that worked, the doc gap.
  - Checks: only the plan changed; typecheck, lint.

- [x] S4 · **Klipspringer profile and citations (unit 3, part 2).** Doc step: 3.
  - `db/content/animals/77-klipspringer.json` (models `50-addax`, `68-hirola`, `69-dama-gazelle`; type `AnimalProfile`), values only from Content evidence rows: ids, taxonomy, `iucnId` 15485, `redList` (50191264, LC, 2016, stable), `notPresent` drafted from `overlap-77.txt` (BDI `possibly-extinct`; CMR, LSO, SDN map vs page, kept), systems, habitats, elevation, traits, clues (narrative notes, then one per sign; tags only from active `SIGNS` whose `meaning` the words state; avoid section 3's giveaway words), at least one `key_fact`. No `range`, no `photo`.
  - `db/content/citations.json`: one entry per cited page (section 3, `citations.json` row). Glossary only if a note keeps a science word.
  - `npm run content -- preview klipspringer` until no `PROBLEM` and no `cite warn` line. A witness-name problem on a held sign: leave that note untagged and record it (no edits to existing signs).
  - Mark Content evidence rows for claims left out as "left out".
  - Record: trial-log row "3 (77)" (preview problems hit, fixes). The Log line says `npm test` is red only on 77's Range/geography warnings (finding 7), quoting the failing lines.
  - Checks (finding 7's gate): preview clean, typecheck, lint.

- [x] S5 · **Southern Tamandua research (unit 4, part 1).** Doc step: 3, research.
  - Documented route first, then route 2: new-site capture `20261121231713` of `/species/21350/210445394` (category, 2025, trend, Country Occurrence, 0–2,000 m, habitats, DOI citation); the latest-assessment CDX check; ADW `Tamandua_tetradactyla`; `xenarthrans.org` (`ngo`; browser headers or Wayback; needs a `cite`); the longest lifespan record against the 20-year line; the tail-to-body ratio for `long_tail`; `trees` left out (section 3).
  - `$S/research/78/`; Content evidence rows for 78, including Country Occurrence for the 13 overlap codes.
  - Record: trial-log row "3 research (78)".
  - Checks: only the plan changed; typecheck, lint.

- [x] S6 · **Southern Tamandua profile and citations (unit 4, part 2).** Doc step: 3.
  - `db/content/animals/78-southern-tamandua.json` (model `52-giant-anteater.json`), as S4: `iucnId` 21350, `redList` 210445394, `notPresent` from `overlap-78.txt` and the capture; the grasping-tail note untagged (finding 4).
  - Citations; preview `tamandua` clean (no `PROBLEM`, no `cite warn`); left-out rows marked.
  - Record: trial-log row "3 (78)"; Log line: `npm test` red only on 77's and 78's Range warnings.
  - Checks: preview, typecheck, lint.

- [x] S7 · **Step 4 on the dev copy, then the Country Occurrence check (unit 5).** Doc step: 4.
  - As written, once: `time $S/dev.sh npm run content -- ranges > $S/ranges-run.txt 2>&1` (through `live-ro.sh` instead if S2's inputs differed). A refusal or "no range map": stop and record (the doc's own rule).
  - `git diff -- db/content/animals > $S/ranges-diff.patch`. Expected (section 1, step 4): 77 21 countries, 78 11, 57 +DJI +SOL +SOM, 72 +URY; every other file unchanged, or exactly `ranges-golden.patch`. Other changes are kept and handled the same way (decision rule).
  - Finding 2: for every code the diff added (all of 77's and 78's, each older animal's new code), read that animal's Country Occurrence in its `redList.url` assessment (77/78: `research/`; 57: `details/41504/0` `20180916035147`; 72: `details/4819/0` `20180919134947`; the `e.T` id must match). Expected: 72 gains `{ "code": "URY", "status": "possibly-extinct" }`, 57 nothing; 77's and 78's `notPresent` final.
  - Content evidence rows: 57 DJI, SOL (Somalia's status), SOM; 72 URY; 77 CMR, LSO, SDN (map vs page; SDN adds North Africa).
  - `npm run content -- preview` for 57, 72, 77, 78: clean.
  - Record: trial-log row 4 (time, output, the live-only target and missing `notPresent` check as doc findings).
  - Checks: typecheck, lint, `npm test` exit 0 (finding 7 cleared).

- [x] S8 · **Photos (unit 6).** Doc step: 5.
  - `npm run content -- photos`; `git diff --name-only` lists only 77 and 78.
  - Download each 500 px thumb to `$S/research/photo-7x.jpg` and look at it. Keep only a live animal of the species (`T_tetradactyla_1.jpg` only if Commons' description or categories name *T. tetradactyla*). A drawing, mount or other species: choose a Commons photo by hand per `CONTENT_SOURCES.md` Photos and record it. Delete the thumbs.
  - Record: trial-log row 5.
  - Checks: preview both clean, typecheck, lint, `npm test`.

- [x] S9 · **Step 6, agent part: tests, bot after, sets and e2e seeds (unit 7).** Doc step: 6 (PR, merge and deploy are the release unit's).
  - Typecheck, lint, `npm test` exit 0. `npm run site:build`; `grep -Eq '78(<!-- -->)? real animals' out/site/index.html` (finding 10).
  - Bot: S1's two commands → `balance-after.txt`, `deals-after.txt`. Helper: `sets` → `sets-after.txt`, plus `seeds continent:africa 77 5` and `seeds continent:south-america 78 5`.
  - `$S/balance-compare.md`: Asia and North America round lines and sets unchanged (controls; a change is a finding); Africa and South America before/after; each set holding 77 or 78 (members, seeds, dealt deck, size split in set and deck) against the vault's expectation (section 4).
  - Record: trial-log row "6 test + bot"; rows "6 PR, merge, deploy" say "release unit".
  - Checks: as above.

- [x] S10 · **Steps 7–8 rehearsal on dev, part 1: gate, snapshot, proven restore, build, refresh, check (unit 8).** Doc steps: 7, 8 (finding 3's rehearsal).
  - Gate: `git fetch origin --prune; git diff --name-only origin/main -- src ':!src/site'` lists at most `src/clueGame/glossary.ts` and `speciesInfo.ts`. Record it. A failed gate adds S11's `origin/main` run; the rehearsal goes on.
  - Write `dev-snapshot.sql`, `dev-content-hash.sql`, `dev-restore.sql` (section 2) and `refresh.sql` (`SET LOCAL statement_timeout = 0;` + both refreshes), against R1–R9.
  - Snapshot: `$S/dev.sh ./scripts/db -f $S/dev-snapshot.sql` (4 CSVs); hash → `dev-content-before.txt`.
  - Restore dry run on the unchanged copy: `$S/dev.sh ./scripts/db -1 -f $S/dev-restore.sql` commits (its in-transaction hash check passes), and a fresh hash equals `dev-content-before.txt`. No build until it does.
  - Log line naming the snapshot files and the restore command; commit and push before the build (R9).
  - Step 7 as written, but on dev from the branch: `time $S/dev.sh npm run content -- build` (expect `0 citation warnings`).
  - Step 8 as written: `time $S/dev.sh ./scripts/db "REFRESH MATERIALIZED VIEW CONCURRENTLY clue_match_ranges;"`, then `clue_match_places`. On a statement timeout: `$S/dev.sh ./scripts/db -1 -f $S/refresh.sql` (finding 5). Then `$S/dev.sh npm run content -- check`: `Pool: 78 playable of 78 species, ...` and `0 errors, 0 warnings.`
  - The doc's `## Checks` queries under `dev.sh`; `clue_match_ranges.area_km2` for 77 and 78 equals `iucn-areas.txt`'s kept (finding 6b).
  - `/api/places`: port 3102 free (`ss -ltn`); in the background `NEXT_DIST_DIR=.next-places $S/dev.sh node_modules/.bin/next dev -p 3102`; `curl -s localhost:3102/api/places`: 77 in `continent:africa`'s `speciesIds`, 78 in `continent:south-america`'s. Stop it; `rm -rf .next-places`.
  - Record: `$S/dev-rehearsal.txt` (built commit, outputs, timings, places excerpt); trial-log rows 7 and 8 (build, refresh, check).
  - Checks: typecheck, lint.

- [x] S11 · **Step 8 "play" on dev: two seeded e2e runs (unit 8, part 2).** Doc step: 8 (play).
  - With S9's first seeds: `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox E2E_PLACE=continent:africa E2E_SEED=<s77> $S/dev.sh npm run e2e:fresh`, then `continent:south-america` with `<s78>`. Each exits 0 with `N/N checks passed`, and its `report.json` `rounds[].mysteryId` includes 77 (resp. 78). A miss: the next seed, and the replay miss recorded (H1).
  - Artifacts: `$S/e2e-rehearsal/africa-77/report.json` and `$S/e2e-rehearsal/south-america-78/` (report + screenshots). Move `e2e-baseline/report.json` to `$S/baseline-e2e-report.json`; delete `e2e-baseline/` and the moved `e2e-artifacts/<run>/`.
  - Only if S10's gate failed: one `e2e:fresh` from `git worktree add --detach /tmp/cc-main origin/main` (`node_modules` symlinked; Scope never touches the lockfile) against the rehearsed copy. If it fails, run the restore and record; then `git worktree remove --force /tmp/cc-main`.
  - Record: trial-log row "8 play" (rounds, mystery ids).
  - Checks: typecheck, lint.

- [x] S12 · **Docs (unit 9).** Doc steps: the fixes to 2–9.
  - `docs/SHAPEFILE_BEST_PRACTICES.md#adding-or-changing-an-animal`:
    - step 2: `git pull --ff-only` first; `import` runs over `DATABASE_URL`, no tunnel; a presence-3 polygon imports and stays out (77's 2,642 km²) (finding 6).
    - new step 2b (agent, VPS, before the PR): export, the one-transaction copy (md5 only, `-1`, `ON COMMIT DROP`), the inputs check on both sides (finding 3).
    - step 3: `notPresent` from the overlap list, finished at step 4. Step 4: on the dev copy once 2b matches (owner may still use live), measured time, Country Occurrence for every added country (finding 2b).
    - step 6: the new continent in `--places` (8); the site shows the new count at the deploy (10).
    - step 7: `git pull --ff-only` first (6c). Step 8: measured refresh times (5).
    - new step 9 (agent, VPS, after step 8): dev build from `main`, refreshes, `check`; the pre-merge rehearsal rule (gate, snapshot and restore ready, the PR says so) (3).
    - `## Checks`: the overlap, copy and inputs queries. `:33`'s `MULTIPOLYGON` only if touched (9).
  - `docs/CONTENT_SOURCES.md`: `#research-access` routes 1–5 with the CDX filter and the `e.T` match rule (1); `:25`'s Somaliland and map-vs-page sentences (2d).
  - `AGENTS.md`: PR #88's two lines, verbatim from `gh pr diff 88`, on this branch's file. `CONTEXT.md` only if a term changed.
  - Prove the doc's SQL as written: copy its overlap, inputs-check and 2b blocks into files and run them under the wrappers. 2b's rerun inserts nothing and verifies; delete its CSV. Outputs equal S2's.
  - Record: trial-log "fix or open" filled per doc step; `DATABASE_SCHEMA.md` counts (finding 9) as open. Log line: PR #88 can close.
  - Checks: typecheck, lint, `npm test`.

- [x] S13 · **Handoff item, trial table, PR body (unit 10).** Doc steps: 7–8 for the owner.
  - `/srv/critter-ai/handoff/critter-connect.md`: the next free `H<n>` (H24 is the highest today), handoff format, `From: cc-add-animal-trial`, `Blocks: nothing yet (run after the release deploy)`. Steps, ready to copy (WSL, repo root): 1. `curl -s https://play.critterconnect.org/version.txt` shows the merge commit or later; 2. the fresh dump (step 1's command); 3. `git checkout main && git pull --ff-only`; 4. `git diff --stat <stamp> HEAD -- db/content` prints nothing (else stop: deploy first); 5. `npm run content -- build` (expect `0 citation warnings`); 6. the two `./scripts/db "REFRESH MATERIALIZED VIEW CONCURRENTLY ...;"` (S10's dev times); 7. `npm run content -- check` with S10's exact summary line; 8. play `https://play.critterconnect.org/explore/?seed=1`. Note that critterconnect.org shows 78 from the deploy on (finding 10). Reply: "done", or the failing step's output.
  - `$S/trial-log.md`: the final table, doc steps 1–9 and 2b (who, command, worked / broke / doc wrong, fixed, open); live 6–8 say "release unit" / "owner, H<n>".
  - `$S/pr-body.md` for the release unit: what changed; the dev rehearsal (gate result, built commit, snapshot and restore paths); critterconnect.org shows 78 before the live build; PR #88 can close; H<n>.
  - Checks: typecheck, lint.

- [x] S14 · **Klipspringer fixes from Astra's code review (MF1, SC2).**
  - `lifespan`: `long`, note "One lived almost 26 years in a zoo." (or as the cited page words it), `source` `literature`, `url` the AnAge entry `https://genomics.senescence.info/species/entry.php?species=Oreotragus_oreotragus` (cites Weigl 2005, *Longevity of Mammals in Captivity*). Save the page to `$S/research/77/anage.html`. Add its `citations.json` entry. If a tier-2 page states the record with a DOI (a Mammalian Species account), prefer it; record the choice under Decisions. ADW's "almost 18 years" doesn't contradict: the band takes the longest known.
  - The "rock jumper" fact: IUCN (tier 1) wording, e.g. "Its name means \"cliff-jumper\" in Afrikaans.", `source` `iucn` (the profile's `redList.url` page; no new citation entry if one exists). Add Content evidence rows for both changes (form in `## Content evidence`).
  - Checks: `npm run content -- preview klipspringer` and full preview: no `PROBLEM`, no `cite warn`; typecheck, lint; `npm test`. Clue and fact counts unchanged (H25's expected `check` line holds; say so in the Log).
  - Record: trial-log row "review fix MF1/SC2".
- [x] S15 · **Southern Tamandua `long_tail` source (MF6).** Read Hayssen 2011, *Tamandua tetradactyla*, Mammalian Species 43(875):64–74 (DOI `10.1644/875.1`; Astra's link `https://academic.oup.com/mspecies/article-pdf/43/875/64/8269137/43-875-64.pdf#page=3`; else Smithsonian or Wayback copies). Save to `$S/research/78/`. If its paired measurements show every adult's tail ≥ ⅔ of head and body: re-cite the clue to `literature` (tier 2, beats XEN's tier 3) with the DOI `url`, reword its text to what the paper states, keep `long_tail`, add the `citations.json` entry and a Content evidence row. If the paper can't be read: keep the current clue, record it as unverified under Decisions and in the Summary (no guess).
  - Checks: preview tamandua + full: no `PROBLEM`, no `cite warn`; typecheck, lint; `npm test`; clue count unchanged.
- [x] S16 · **Step-2b SQL and presence-3 wording (MF2, MF3, MF4, SC1).** Failure modes first (owner's rule), added to `## Failure modes` before the SQL changes: F13 a replaced map's old dev rows deleted, then the load fails (MF2); F14 a requested taxon missing from the export, or a CSV from another run (MF3); F15 `setval` lowers the sequence or runs before the check (MF4). Then in `docs/SHAPEFILE_BEST_PRACTICES.md`:
  - MF3: export and load run from a fresh `cd "$(mktemp -d)"` with a relative `iucn-rows.csv` (both `\g` and `\copy` resolve against psql's cwd: test it); the load also takes `-v ids=` and the `DO` block raises unless the CSV's distinct `id_no` set equals the requested ids (pass them with `SELECT set_config('cc.ids', :'ids', true)`, read with `current_setting`).
  - MF2: a replaced map's delete moves into the load's transaction (`DELETE FROM iucn WHERE id_no IN (SELECT id_no FROM live_rows);` before the INSERT, for that case only); step 2b's "delete that `id_no` on the dev copy first" sentence goes.
  - MF4: `setval` after the `DO` check, never lower: `GREATEST(max(ogc_fid), last_value)`.
  - SC1: read `scripts/content.ts`'s `ranges` SQL and both views' definitions (`db/schema.sql`); if presence 3 is kept when a species has no presence-1/2 rows, say so in step 2's sentence.
  - Prove as written under `$S/dev.sh` (copy to `$S/doc-proof/`): the rerun inserts 0 and verifies, sequence unchanged; negative tests raise and roll back: ids with an extra taxon (`15485,21350,99999999`), the replaced-map form in a transaction forced to fail after the DELETE (rows still there after). Delete the CSVs.
  - Checks: typecheck, lint; dev `iucn` count for 15485/21350 still 5; live untouched (`76|207`).
- [x] S17 · **IUCN currency check (MF5).** `docs/CONTENT_SOURCES.md` (latest-assessment check, `#research-access`): Crossref lists every published assessment DOI, `https://api.crossref.org/works?query.bibliographic=<Genus+species>&filter=prefix:10.2305&rows=20&select=DOI,issued,title` (take the species' own `T<taxon>A…`, not subspecies); the newest DOI is the latest; Wayback CDX stays a second check; if neither settles it, the PR says "currency unverified". Run it for 77 and 78; save to `$S/research/<id>/crossref.json`. 77: expect only `T15485A4650367` (2008) and `T15485A50191264` (2016). If 78 shows a newer assessment than `210445394`, update its `redList` from that assessment and re-run S7's Country Occurrence read.
  - Checks: typecheck, lint; preview 77/78 if a profile changed.

After S17 the runner's rules take over: the code review(s) (rule 6), then the Verification below, the Summary and the release (rules 7–8).

## Verification

The final run (rule 7), and again at release after the rebase (rule 8). From the worktree root, `S=/srv/critter-ai/agent-state/missions/cc-add-animal-trial`, one job at a time. Artifact: `$S/e2e-final/` (replaced on a rerun).

1. **Dev copy at the final commit** (doc steps 7–8, on dev):
   ```
   $S/dev.sh npm run content -- build                # "0 citation warnings"
   $S/dev.sh ./scripts/db -1 -f $S/refresh.sql       # both views; always (cheap, no judgment call)
   $S/dev.sh npm run content -- check                # "Pool: 78 playable of 78 species, ..." and "0 errors, 0 warnings."
   $S/dev.sh ./scripts/db -tA -c "select species_id, round(area_km2) from clue_match_ranges where species_id in (77, 78) order by 1"   # = iucn-areas.txt kept
   ```
   Outputs → `$S/dev-final.txt`.
2. **E2E, game** (seeds from S11; rerun the helper's `seeds` if profiles changed after S9):
   ```
   export CHROME_PATH=$HOME/.local/bin/chrome-nosandbox
   $S/dev.sh npm run e2e:fresh                                                       # CI's form, seed 7
   E2E_PLACE=continent:africa E2E_SEED=<s77> $S/dev.sh npm run e2e:fresh
   E2E_PLACE=continent:south-america E2E_SEED=<s78> $S/dev.sh npm run e2e:fresh
   ```
   Seeds (S11): `<s77>` = 36, `<s78>` = 12. The default run and South America exit 0 with `N/N checks passed`; Africa seed 36 passes all but the coverage check `field guide: a sign group that fits … no break comes early` (`moves: 0`, `bad: 0`; S11 Decision): any other failure, or a break with `ok: false`, fails the step. `rounds[].mysteryId` includes 77 in the Africa run and 78 in the South America run. Move each `e2e-artifacts/<run>/` to `$S/e2e-final/default/`, `africa-77/`, `south-america-78/`.
3. **E2E, site:** `npm run site:build` (`out/site/index.html` says 78 real animals); port 3101 free; `npm run site:serve` in the background; `npm run e2e:site` exits 0; stop the server. Keep `report.json` and the home screenshots in `$S/e2e-final/site/`; delete the rest.
4. **Static:** `npm run typecheck`, `npm run lint`, `npm test` exit 0; `npm run content -- preview` for klipspringer, tamandua, aardvark, maned wolf: no `PROBLEM`, no `cite warn`. Outputs → `$S/final-checks.txt`.
5. **Bot:** S1's two commands → `balance-final.txt`, `deals-final.txt`. `diff` against `balance-after.txt` / `deals-after.txt` is empty, or every difference is explained in `balance-compare.md` (profiles changed after S9). Before/after: `balance-compare.md`.
6. **Live untouched:** `$S/live-ro.sh ./scripts/db -tA -c 'select (select count(*) from species), (select count(*) from iucn)'` prints `76|207` (until the owner's build).
7. **Scope:** `git fetch origin --prune; git diff --stat origin/main > $S/final-diffstat.txt`, and this prints nothing:
   ```
   git diff --name-only origin/main | grep -Ev '^(db/content/(animals/[0-9]{2}-[a-z-]+\.json|citations\.json|sources\.json)|src/clueGame/(signs|glossary|speciesInfo|profiles)\.ts|scripts/(content|iucn|photos)\.ts|tests/.+|src/site/.+|docs/(SHAPEFILE_BEST_PRACTICES|CONTENT_SOURCES)\.md|AGENTS\.md|CONTEXT\.md|plans/2026-12-02-cc-add-animal-trial\.md)$'
   ```
   Also: every older profile in the diff is in `ranges-diff.patch` (72 also for `notPresent`); code, check, script and test files only with a trial-log fix row; `sources.json` only with a new key a fact cites. `git status --porcelain` is empty.

**Artifact:** `$S/e2e-final/` (three game runs, each `report.json` + screenshots; `site/report.json`), plus `dev-final.txt`, `final-checks.txt`, `final-diffstat.txt`, `balance-final.txt`, `deals-final.txt`. Reproduce: the commands above against a dev copy built from the same commit; the same seed gives the same run. `e2e-rehearsal/` stays as the latest intermediate; nothing older.

**Summary inputs** (rule 7): trial table ← `trial-log.md`; other animals' countries ← `ranges-diff.patch` + Content evidence; sets and balance ← `balance-compare.md`; birds ← section 5 + the trial's findings; problems in other animals ← `noticed.md`; PR #88 can close; production build needed (H<n>); `mission usage`.

## Failure modes

Written before the SQL files and the helper exist (owner's rule for parts tested in isolation). Each must fail loud.

Row copy and inputs check (S1, S2):
- F1 Wrong database or user (env file missing or wrong): the wrapper exits 1 before the command; S1 proves it.
- F2 Live has not 5 rows for 15485/21350: export count → stop.
- F3 The CSV changes a value (numeric scale, NULL vs empty, EWKB): full-row md5 differs → `RAISE`, rollback.
- F4 PgBouncer sends statements to different backends, or the temp table outlives the transaction: `-1` and `ON COMMIT DROP`.
- F5 A rerun after a committed copy duplicates rows: the `NOT EXISTS` insert and the count-5 check.
- F6 A partial or different earlier set on dev: `RAISE`; never delete dev rows by hand.
- F7 `ogc_fid` 269–273 taken on dev: key violation, rollback; record.
- F8 The sequence stays behind the copied ids: `setval`; `last_value` = 273.
- F9 `ST_Equals` throws: rollback; all 5 rows are valid, so a throw means the rows differ.
- F10 A secret in output or argv: no `cat`, `env`, `set -x` or echo of a URL; SQL in files; `scripts/db` passes the password as `PGPASSWORD`.
- F11 Dev's inputs differ from live's: `diff` not empty → S7 runs `ranges` through `live-ro.sh`.
- F12 A live hash statement hits the 30 s cap: `SET LOCAL statement_timeout` inside the read-only transaction.

Step-2b SQL after Astra's code review (S16; written before the SQL changed):
- F13 A replaced map's old dev rows are deleted, then the load fails (MF2): the delete runs inside the load's one transaction, after the CSV and ids checks, so any failure after it rolls the delete back. Proof: the replaced-map form with a forced error after the `DELETE`; the old rows are still there after.
- F14 A requested taxon is missing from the export, the CSV holds an extra taxon, or the CSV is another run's (MF3): each run exports and loads in its own `mktemp -d` with a relative `iucn-rows.csv`; the load takes the same `-v ids=` and raises unless the CSV's distinct `id_no` set equals the requested set. Proof: ids `15485,21350,99999999` and ids `15485` both raise and roll back; a relative `\g`/`\copy` path lands in psql's cwd, not the repo or `/tmp`.
- F15 `setval` lowers the sequence (rewinding past an id a concurrent import took) or runs before the check, surviving a rollback (MF4): it runs last, after the `DO` check, as `GREATEST(max(ogc_fid), last_value)`. Proof: the rerun leaves `last_value` at 273.

Dev snapshot and restore (S10):
- R1 `build` writes a table the snapshot lacks: read `scripts/content.ts`'s build first (today: `content_sources`, `species`, `species_deduction_clues`, `species_facts`).
- R2 FK order: delete facts, clues, species, sources; load sources, species, clues, facts.
- R3 Columns reordered or added since the snapshot: `\copy ... WITH (FORMAT csv, HEADER MATCH)` (PostgreSQL 17) fails.
- R4 Sequences behind `max(id)`: `setval` each.
- R5 The places refresh hits the 60 s cap: `SET LOCAL statement_timeout = 0` in the same transaction.
- R6 A restore commits a different state: it compares the content hash with `dev-content-before` inside its transaction and raises unless equal; the S10 dry run proves it.
- R7 The CSVs are gone when a restore is needed: only the release unit deletes them, after the merge.
- R8 CI reads half a restore: one transaction.
- R9 A session dies mid-build with no record: the Log names the files and the restore command, pushed before the build.

Sets helper (S1, S9, S11):
- H1 The replay differs from the game's deal (pool source, rng order, the 8-recent rule): S1's self-check against `e2e-baseline/report.json`; S11 checks `mysteryId` and takes the next seed on a miss.
- H2 The bundle pulls in browser-only code: esbuild or the run fails; import only the pure `src/clueGame/` modules.

## Code review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. `db/content/animals/77-klipspringer.json:80` — `lifespan:medium` makes the game answer “Can it live more than 20 years?” incorrectly. A Klipspringer lived 25.9 years at Frankfurt Zoo. Set the trait to `long`, update its source, and rerun the affected balance and seeded checks. [AnAge record](https://genomics.senescence.info/species/entry.php?species=Oreotragus_oreotragus)
2. `docs/SHAPEFILE_BEST_PRACTICES.md:51` — Deleting an existing dev range before loading its replacement loses the original if verification fails. Stage the replacement, then delete, insert and verify in one transaction.
3. `docs/SHAPEFILE_BEST_PRACTICES.md:88` — The loader derives the expected taxa from a shared `/tmp` CSV. A missing requested taxon or another worktree’s export can pass verification. Use a per-run file and compare its taxon set with the requested IDs before inserting.
4. `docs/SHAPEFILE_BEST_PRACTICES.md:91` — `setval(max(ogc_fid))` runs before verification, survives rollback and can rewind past an ID reserved by a concurrent import. Serialize writers and advance the sequence only when needed after validation. [PostgreSQL sequence semantics](https://www.postgresql.org/docs/16/functions-sequence.html)
5. `docs/CONTENT_SOURCES.md:129` — The highest assessment ID in Wayback can miss a newer, uncaptured IUCN assessment. Verify currency against IUCN or record it as unverified.
6. `db/content/animals/78-southern-tamandua.json:192` — Dividing the midpoints of separate tail and body length ranges does not establish the `long_tail` sign’s two-thirds threshold. Keep the sign and cite paired measurements. All 22 adults in the published sample exceeded the threshold. [Mammalian Species, p. 66](https://academic.oup.com/mspecies/article-pdf/43/875/64/8269137/43-875-64.pdf#page=3)

SHOULD-CONSIDER:

- `docs/SHAPEFILE_BEST_PRACTICES.md:49` — Qualify the presence-3 exclusion. Both views and `ranges` retain those polygons when the species has no presence-1 or presence-2 rows.
- `db/content/animals/77-klipspringer.json:246` — Use the Afrikaans attribution given by the profile’s higher-tier sources for “rock jumper.” [Animal Diversity Web](https://animaldiversity.org/accounts/Oreotragus_oreotragus/)

**Disposition (2026-12-02, mission session):** all 6 MUST-FIX accepted, checked against sources and code first; both SHOULD-CONSIDER folded in (each is a doc or tier-rule error). Steps S14–S17 below.
- MF1 real: AnAge entry read, "One specimen lived 25.9 years at Frankfurt Zoo" (Weigl 2005); band rule `long > 20 (longest known, zoo records included)` (`CONTENT_SOURCES.md:59`). → S14.
- MF2–4 real, small: the step-2b load SQL (`SHAPEFILE_BEST_PRACTICES.md#checks`). → S16, one step (same 15 lines; see Decisions).
- MF5 real: Wayback CDX can miss an uncaptured assessment. Crossref DOI listing (prefix 10.2305) is an independent check; for 77 it lists 2008 and 2016 only, so `T15485A50191264` is current. → S17.
- MF6 real as a sourcing gap (midpoint ratios don't prove the ⅔ line); the sign stays. → S15.
- SC1 (presence-3 wording) → S16, after reading `ranges` and both views' SQL.
- SC2: IUCN (tier 1) says "Klipspringer means 'cliff-jumper' in Afrikaans" (`$S/research/77/iucn-details.txt`); the fact cites SDZWA (tier 3) "Dutch for rock jumper". Higher tier wins (`CONTENT_SOURCES.md` Rules). → S14.


## Release

- Rebase: no-op (`origin/main` `4c554567` already in the branch; the verified commit `f3bbd4c8` sits on it, only the plan changed since), so no dev rebuild. Re-run at release: typecheck, lint, `npm test` 186/186, scope grep clean, live `76|207` (`$S/release-checks.txt`).
- PR #92: CI `check` pass (3m28s), `e2e` pass (10m24s). Merged: `38c67a63` (Merge pull request #92).
- Deploy (`deploy critter-connect`, log `$S/deploy.log`), last line: `deploy critter-connect: live at https://critterconnect.org`.
- Smoke (`$S/release-smoke.txt`): `version.txt` = `38c67a63`; 200 for critterconnect.org/, /teachers/, play./, /explore/?seed=1, /api/places, /api/clue-game/pool/; home "78 real animals, all sourced", teachers "All 78 animals"; live pool 76 species (expected until H25); deploy's own checks all OK (board drawn, 5 animals).
- Dev `dev-before-*.csv` deleted (snapshot moot after the merge).
Result: done

## Content evidence

Form (section 3): `| Animal | Field | Value | Page | The page's words (≤ 25) |`. Pages read 2026-12-02; copies and extracts in `$S/research/<id>/` (`sources.md` lists every URL). Short names for the archive pages:
- **IUCN-D 77** = https://web.archive.org/web/20180916035543/http://www.iucnredlist.org/details/15485/0 (old site; its citation reads `e.T15485A50191264`, the assessment in 77's `redList.url`; CDX and Crossref list no newer assessment than 50191264).
- **IUCN-C 77** = https://web.archive.org/web/20180512145902/http://www.iucnredlist.org/details/classify/15485/0 (same citation; capture 20170528100729 lists the same 7 rows).
- **ADW 77** = https://animaldiversity.org/accounts/Oreotragus_oreotragus/ · **SDZWA 77** = https://animals.sandiegozoo.org/animals/klipspringer · **WP 77** = https://en.wikipedia.org/wiki/Klipspringer (revid 1378834555).

| Animal | Field | Value | Page | The page's words (≤ 25) |
|---|---|---|---|---|
| 77 | trait size | medium | ADW 77 | "small antelope weighing between 8 and 18 kg" (8–18 kg: over 2 up to 30) |
| 77 | trait covering | fur | ADW 77 | "the hairs of the klipspringer are hollow and smoothed flat" |
| 77 | trait diet | plants | ADW 77 | "Primary Diet herbivore folivore frugivore … Plant Foods leaves fruit flowers" (no animal food in ADW, SDZWA or WP) |
| 77 | trait activity | twilight | ADW 77 | "active both during the day and the night, but are considered most active early morning and late afternoon". SDZWA: "active mostly during the early morning and late afternoon hours". WP (tier 4) "Typically nocturnal" loses to the higher tiers |
| 77 | trait social | pairs | ADW 77 | "found solitary, in monogamous pairs, or as a family group … The average group size is 2.6". WP: "form pairs that might last until one dies" |
| 77 | trait trees | no | ADW 77 | "restricted to rocky habitat including rocky hills or outcrops, koppies, and gorges with rocky sides". WP: some climbed trees "up to 5.4 m" (climbs, lives on rock: a no) |
| 77 | trait birth | live | ADW 77 | "viviparous … A single young is born (weight approximately 1 kg)" |
| 77 | trait young | one | ADW 77 | "Female klipspringers will give birth to a single offspring every 16 months" |
| 77 | trait lifespan | medium | ADW 77 | "A klipspringer in captivity was recorded to live up to 17 years and 10 months" (5 to 20) |
| 77 | trait lifespan (S14, Astra MF1; replaces the row above) | long | AnAge `Oreotragus_oreotragus` (`$S/research/77/anage.html`; Weigl 2005) | "Maximum longevity 25.9 years (captivity) … One specimen lived 25.9 years at Frankfurt Zoo" (> 20, zoo records count) |
| 77 | fact key_fact name (S14, Astra SC2; replaces SDZWA "Dutch for rock jumper") | "Its name means \"cliff-jumper\" in Afrikaans." | IUCN-D 77 | "Klipspringer means 'cliff-jumper' in Afrikaans" |
| 77 | redList category | LC | IUCN-D 77 | "Red List Category & Criteria: Least Concern ver 3.1" |
| 77 | redList year | 2016 | IUCN-D 77 | "Year Published: 2016" |
| 77 | redList trend | stable | IUCN-D 77 | "Current Population Trend: Stable" |
| 77 | redList url | /species/15485/50191264 | IUCN-D 77 | "The IUCN Red List of Threatened Species 2016: e.T15485A50191264" |
| 77 | notPresent | BDI possibly-extinct | IUCN-D 77 | "Possibly extinct: Burundi" |
| 77 | Country Occurrence (no entry) | AGO BWA CAF COD DJI ERI ETH KEN MWI MOZ NAM NGA RWA SOM ZAF SDS SWZ TZA UGA ZMB ZWE | IUCN-D 77 | "Native: Angola; Botswana; Central African Republic; Congo, The Democratic Republic of the; Djibouti; Eritrea; Ethiopia; Kenya; Malawi; …" (21 Native, full list in `iucn-details.txt`) |
| 77 | Country Occurrence (no entry) | SOL | IUCN-D 77 | takes Somalia's status: "Native: … Somalia" |
| 77 | map vs page (kept) | CMR, LSO, SDN | IUCN-D 77 | not named in Country Occurrence; overlaps 239, 18, 32,068 km². SDN: "wide distribution from north-eastern Sudan, Eritrea, northern Somalia and the Ethiopian Highlands" |
| 77 | systems | terrestrial | IUCN-D 77 | "Systems: Terrestrial" |
| 77 | habitat | savanna, savanna:dry | IUCN-C 77 | "2. Savanna -> 2.1. Savanna - Dry suitability: Suitable" |
| 77 | habitat | shrubland, shrubland:tropical_dry, :tropical_moist, :tropical_high_altitude, :mediterranean | IUCN-C 77 | "3.5. Shrubland - Subtropical/Tropical Dry … 3.6. … Moist … 3.7. … High Altitude … 3.8. Shrubland - Mediterranean-type Shrubby Vegetation" (all Suitable) |
| 77 | habitat | rocky | IUCN-C 77 | "6. Rocky areas (eg. inland cliffs, mountain peaks) suitability: Marginal" |
| 77 | habitat | desert, desert:hot | IUCN-C 77 | "8. Desert -> 8.1. Desert - Hot suitability: Suitable" |
| 77 | elevation | upper 4,380 m only; **left out** (S4: no lower bound found; 4,380 m goes in the `high_mountains` note) | IUCN-D 77 | "Upper elevation limit (metres): 4380". No source gives a lower limit; `elevation` is `[low, high]` and its clue reads "from 0 to …", so 0 would be unsourced |
| 77 | note: `kopjes` | rocky hills/rock piles on African plains | ADW 77 | "restricted to rocky habitat including rocky hills or outcrops, koppies, and gorges with rocky sides". SDZWA: "lives among rock formations in Africa called kopjes" |
| 77 | note: `climbs_boulders` | climbs cliffs and rocks | ADW 77 | "describes the mammal's ability to jump from rock to rock or its capability to climb up steep rock faces". WP: "deftly climb and jump over rocky surfaces" |
| 77 | note: `big_leaper` (borderline) | **left out** (S4): SDZWA's 3–3.6 m is height ("jump 25 feet … straight up"), not distance; kept as a fact | SDZWA 77 | "10 to 12 feet (3 to 3.6 meters) is more accurate". Body length: ADW "between 75 and 115 cm". The note must state both; S4 drops it if it can't |
| 77 | note: `hooves` | walks on hoof tips | ADW 77 | "the last joints of the digits are rotated so klipspringers can walk on the tips of their hooves" |
| 77 | note: `horns` | males' short spikes | ADW 77 | "Within South Africa, only the males have horns … the horns are short, straight spikes that are only ringed near the base" |
| 77 | note: `eye_glands` | glands in front of the eyes | WP 77 | "prominent preorbital glands near the eyes". ADW: "preorbital glands, which are narrow black slits found in the corner of their eyes" |
| 77 | note: `dung_piles` | dung heaps at borders | WP 77 | "Klipspringer form large dung heaps, nearly 1 m (3 ft 3 in) across and 10 cm (4 in) deep, at the borders of territories". SDZWA: "dung middens" |
| 77 | note: `scent_marks` (gland marks, separate note) | marks twigs with gland scent | ADW 77 | "scent mark by inserting bare twigs or grass pieces into their preorbital cavities, which leaves behind 4 to 6 mm smears" |
| 77 | note: `territorial` | defends territory | ADW 77 | "When a klipspringer invades another klipspringer's territory, the male chases the intruder away" |
| 77 | note: `whistle_calls` | shrill whistle | SDZWA 77 | "When alarmed, the sentinel lets out a shrill whistle to alert others". ADW: "a trumpet-like whistle that is exhaled through the nostrils"; WP: "a shrill whistle" |
| 77 | note: `loud_calls` | alarm heard 0.7 km | ADW 77 | "a single klipspringer will emit a loud alarm call, which can be heard from 0.7 km away" |
| 77 | note: `rarely_drinks` (borderline) | **left out** (S4): no "days"; note kept untagged | ADW 77 | "Klipspringers consume very little water … They attain most of their water from their food or from the dew". "Days or longer" not stated; ADW adds "When water is available, they will drink" |
| 77 | note: `stands_on_hind_legs` | stands to reach food | ADW 77 | "In some cases, klipspringers will stand on their back legs to reach specific fruits or flowers" |
| 77 | note: `fruit_eater` | fruit and flowers ~⅔ | ADW 77 | "fruits and flowers make up approximately two thirds of klipspringer diets" |
| 77 | note: `leaf_eater` | leaves a main food | ADW 77 | "Klipspringers are frugivores and folivores" ; "when it is winter or conditions are dry, klipspringers will eat more leaves". IUCN-D: "primarily browsers" |
| 77 | note: `high_mountains` | up to 4,380 m | IUCN-D 77 | "dependent on rocky and mountainous terrain … occurring up to 4,380 m in the Ethiopian Highlands". ADW: "rocky mountains as high as 4000 meters" |
| 77 | note: `white_belly` | white underside | WP 77 | "the underbelly is white". ADW: "The underside of their body, their chin, and the area surrounding their lips are white" |
| 77 | note: `camouflage` | coat blends with rocks | WP 77 | "The coat … yellowish gray to reddish brown, acts as an efficient camouflage in its rocky habitat" (WP only; higher tiers silent) |
| 77 | note: `stubby_tail` | tiny tail | ADW 77 | "their tails are small and rudimentary". WP: "The tail measures 6.5–10.5 cm" |
| 77 | left out | `big_ears` | ADW 77 / WP 77 | ADW "Their ears are rounded and large" vs WP "short ears marked with black": sources disagree |
| 77 | left out | `never_climbs`, `crevice_hider`, `fast_runner`, `climber` | WP 77 / SDZWA 77 / ADW 77 | WP: climbed trees "up to 5.4 m"; SDZWA: only "Youngsters are hidden in rock crevices"; ADW "can outrun many of their predators" gives no speed; `climber` is implied by `climbs_boulders` |

Fact leads for S4 (facts need no evidence row): ADW "The name klipspringer comes from the Afrikaans language and describes the mammal's ability to jump from rock to rock"; SDZWA hooves "each about the diameter of a dime … can jump onto a landing pad the size of a silver dollar"; ADW "In the past, settlers used klipspringer hair to stuff and cushion saddles"; ADW alarm calls "in duet with the male's call shortly followed by the female's"; ADW ticks wait on scent-marked twigs; WP pairs stay "within 5 m" of each other; SDZWA the 25-foot jump "is now thought that is an exaggeration".

Short names for 78's pages (read 2026-12-02; `$S/research/78/sources.md`):
- **IUCN-S 78** = https://web.archive.org/web/20261121231713/https://www.iucnredlist.org/species/21350/210445394 (new site, rendered; citation `e.T21350A210445394`; CDX lists only 47442916 (older) and 210445394).
- **IUCN-P 78** = https://web.archive.org/web/20261121231715/https://www.iucnredlist.org/species/21350/210445394/pdf (the same assessment's PDF view: text, Appendix habitat table, elevation fields).
- **ADW 78** = https://animaldiversity.org/accounts/Tamandua_tetradactyla/ · **NZP 78** = https://nationalzoo.si.edu/animals/southern-tamandua · **XEN 78** = https://xenarthrans.org/species/anteaters/southern-tamandua/ (IUCN SSC Anteater, Sloth and Armadillo Specialist Group, key `ngo`) · **WP 78** = https://en.wikipedia.org/wiki/Southern_tamandua (revid 1387277891) · AnAge (check only, not a source key).

| Animal | Field | Value | Page | The page's words (≤ 25) |
|---|---|---|---|---|
| 78 | trait size | medium | XEN 78 | "It weighs between 3.5 and 8.4 kg". NZP: "typically weighs around 10 pounds (4.5 kilograms)" (over 2 up to 30) |
| 78 | trait covering | fur | NZP 78 | "Southern tamanduas have short dense fur" |
| 78 | trait diet | insects | IUCN-P 78 | "It mainly feeds on ants and termites, but also attacks bee nests to eat honey". XEN: "feed primarily on ants and termites" |
| 78 | trait activity | night | ADW 78 | "mainly nocturnal but is occasionally active during the day". NZP: "primarily nocturnal". XEN (tier 3) "nocturnal, diurnal, or crepuscular depending on … prey" loses to ADW (tier 2) |
| 78 | trait social | alone | IUCN-P 78 | "Typically, this solitary species has pale tan or golden fur". ADW: "These animals are solitary" |
| 78 | trait trees | **left out** | ADW 78 | "spends 13 to 64 percent of its time in trees" (not "most of its active life"); ADW also tags it "arboreal": no clear yes or no |
| 78 | trait birth | live | ADW 78 | "Gestation ranges from 130 to 150 days and one young is born in the spring" |
| 78 | trait young | one | NZP 78 | "a single offspring is born. Twin births can occur, but are uncommon" |
| 78 | trait lifespan | medium | ADW 78 | "The maximum captive lifespan recorded is 9 years 6 months". Longest record found: AnAge "19 years (captivity)" (Weigl 2005): still under 20 |
| 78 | redList category | LC | IUCN-S 78 | "IUCN Red List Category and Criteria - Global Assessment Least Concern ver 3.1" |
| 78 | redList year | 2025 | IUCN-S 78 | "Date assessed 10 May 2024 Year published 2025" (year = published) |
| 78 | redList trend | unknown | IUCN-S 78 | "Current population trend Unknown" |
| 78 | redList url | /species/21350/210445394 | IUCN-S 78 | "The IUCN Red List of Threatened Species 2025: e.T21350A210445394" |
| 78 | notPresent | none | IUCN-S 78 | Country Occurrence lists only "Native Extant (resident)": every overlap code named (FRA via "French Guiana"); no extinct, possibly extinct or uncertain entry |
| 78 | Country Occurrence (no entry) | ARG BOL BRA COL ECU GUY PER PRY SUR TTO URY VEN, FRA (French Guiana) | IUCN-S 78 | "Extant (resident) Argentina (…); Bolivia …; Brazil (…); Colombia …; Ecuador …; French Guiana; Guyana; Paraguay; Peru; Suriname; Trinidad and Tobago; Uruguay; Venezuela" |
| 78 | map vs page | BRI (Brazilian I., 3 km²) | IUCN-S 78 | not a Country Occurrence entry; a disputed islet on the Brazil–Uruguay border, both Native. Below any threshold; S7 confirms `ranges` drops it |
| 78 | systems | terrestrial | IUCN-S 78 | "System Terrestrial" |
| 78 | habitat | forest, forest:tropical_dry, :tropical_moist_lowland, :mangrove, :tropical_swamp, :tropical_moist_montane | IUCN-P 78 | "1.5. Forest - Subtropical/Tropical Dry … 1.6. … Moist Lowland … 1.7. … Mangrove Vegetation Above High Tide Level … 1.8. … Swamp … 1.9. … Moist Montane" (all Suitable) |
| 78 | habitat | savanna, savanna:dry, savanna:moist | IUCN-P 78 | "2. Savanna -> 2.1. Savanna - Dry … 2.2. Savanna - Moist" (Suitable) |
| 78 | habitat | shrubland, shrubland:tropical_dry, shrubland:tropical_moist | IUCN-P 78 | "3.5. Shrubland - Subtropical/Tropical Dry … 3.6. Shrubland - Subtropical/Tropical Moist" (Suitable) |
| 78 | elevation | [0, 2000] | IUCN-S 78 | "Upper elevation limit 2,000 metres Lower elevation limit 0 metres". WP (tier 4) "up to 1,600 m" loses |
| 78 | note: `long_tongue` | tongue up to 40 cm | XEN 78 | "it has a small, toothless mouth, a long tongue (of up to 40 cm)". ADW: "rounded tongues (up to 40 cm in length) to lick up the insects" |
| 78 | note: `toothless` | no teeth | NZP 78 | "Tamanduas are toothless species, but have a muscular gizzard". XEN: "small, toothless mouth" |
| 78 | note: `pointed_snout` | long snout | ADW 78 | "The snout is long and decurved with an opening only as wide as the diameter of a pencil" |
| 78 | note: `digging_claws` | claws open nests | XEN 78 | "the third one bearing a prominent claw that they use to open ant and termite nests". NZP: "use their forelimbs and claws to excavate insect nests" |
| 78 | note: `raids_termite_mounds` | rips open nests | ADW 78 | "use their extremely strong forelibs to rip open nests". XEN: "claw that they use to open ant and termite nests" |
| 78 | note: `walks_on_knuckles` | walks on hand sides | ADW 78 | "To avoid puncturing their palms with their sharp claws, they walk on the outsides of their hands" |
| 78 | note: `climber` | moves easily in trees | NZP 78 | "They move easily in and through trees, but are awkward on the ground" |
| 78 | note: `often_in_trees` | feeds and shelters in trees | ADW 78 | "spends much of its time foraging arboreally". NZP: "When they are not active, tamanduas commonly shelter in tree hollows" |
| 78 | note: `stands_on_hind_legs` | stands to fight | NZP 78 | "tamanduas stand on their hind legs balancing themselves with their tail, and reach out with their claws" |
| 78 | note: `poor_eyesight` | small eyes, finds food by smell | ADW 78 | "This animal has small eyes and poor vision". ADW: ants and termites "which they locate by scent" |
| 78 | note: `long_tail` | tail ≥ ⅔ head-body | XEN 78 | "head-body length of 47–77 cm and a prehensile tail of 40–67 cm" (midpoints 53.5 / 62 = 0.86; ADW 400–590 vs 535–880 mm, 0.70; NZP 0.74) |
| 78 | note: `black_coat` | some all black | IUCN-P 78 | "uniformly tan to black colouration also occurs". ADW: "solid blonde, brown, or black". XEN: "can be golden, brownish or black" |
| 78 | note: `carries_young_on_back` | young ride on back | NZP 78 | "mothers carry young tamanduas on their backs throughout the first months of life". ADW: "It rides on the mother's back" |
| 78 | note: `town_dweller` | lives near towns | IUCN-P 78 | "It also occurs in degraded or disturbed forests, forest fragments, periurban forests and even urban settings" |
| 78 | note: untagged | grasping tail | NZP 78 | "The underside of their tails is fur-less; this allows them to grip tree branches". ADW: "prehensile tail". No active sign (finding 4) |
| 78 | left out | `hisses`, `super_hearing` | ADW 78 / NZP 78 | `hisses` needs "loud": ADW "communicate when aggravated by hissing" (note untagged). `super_hearing` needs "exceptionally sharp": ADW only "hearing is an important sense" |
| 78 | left out | `scent_marks`, `five_front_claws`, `four_toes` | ADW 78 | anal-gland scent is a defense, not marking ("releasing an unpleasant scent from the anal gland"); "four clawed digits on the forefeet and five on the hindfeet" fits neither |

Step 4 rows (S7, Country Occurrence of each code `ranges` added to an older animal; also the final word on 77's map-vs-page codes). Pages:
- **IUCN-D 57** = https://web.archive.org/web/20180916035147/http://www.iucnredlist.org/details/41504/0 (citation `e.T41504A21286437`, = 57's `redList.url`). **IUCN-D 72** = https://web.archive.org/web/20180919134947/http://www.iucnredlist.org/details/4819/0 (citation `e.T4819A88135664`, = 72's `redList.url`). Copies: `$S/research/57/`, `$S/research/72/`.

| Animal | Field | Value | Page | The page's words (≤ 25) |
|---|---|---|---|---|
| 57 | range DJI (added by step 4) | present, no `notPresent` | IUCN-D 57 | "Native: … Côte d'Ivoire; Djibouti; Equatorial Guinea …" |
| 57 | range SOM (added) | present, no `notPresent` | IUCN-D 57 | "Native: … Sierra Leone; Somalia; South Africa …" |
| 57 | range SOL (added) | present, no `notPresent` (takes Somalia's status) | IUCN-D 57 | no IUCN entry for Somaliland; Somalia "Native" |
| 72 | range URY (added) | `notPresent` `{ URY, possibly-extinct }` (added) | IUCN-D 72 | "Native: Argentina; Bolivia …; Brazil; Paraguay; Peru Possibly extinct: Uruguay" |
| 77 | range after step 4 | SDN in `range.countries` (kept, map vs page); CMR, LSO not in it (one holder only); BDI not in it (`notPresent` stays) | IUCN-D 77 | "Native: Angola; Botswana; … Zimbabwe Possibly extinct: Burundi" |
| 78 | range after step 4 | 11 countries, all Native Extant; no `notPresent` | IUCN-S 78 | "Extant (resident)" for every country (row above); BRI (3 km²) not kept by `ranges` |

Fact leads for S6: XEN "The name Tamandua comes from the language of the Tupi … and means ant-catcher"; NZP mouth opening "about the width of a pencil eraser—a mere 0.25 inches (6 millimeters)"; NZP "muscular gizzard in the stomach"; ADW used by Amazonian people "to rid their homes of ants and termites"; ADW in a tree "grasps a branch with its hindfeet and tail, leaving its arms and long, curved claws free"; ADW "surrounded during the day by a cloud of flies and mosquitoes"; IUCN-P "vest" coat ("pale tan or golden fur with a black vest"); XEN young "of about 390 grams"; ADW young's "coat varies from white to black".

## Decisions

- 2026-12-02 · Guards use the repo's `./scripts/db` form (checks database and user; password stays out of argv) instead of the brief's literal `psql "$DATABASE_URL"` guard (Astra MUST-FIX 4). Same intent, stricter.
- 2026-12-02 · Klipspringer keeps Sudan (map counts it, Country Occurrence doesn't name it), per the map-vs-page precedent (`plans/2026-11-20-clue-data-dealer.md:1416`); this adds North Africa to its regions. Listed for the owner in the Summary.
- 2026-12-02 · Pre-merge dev build stays only as this trial's gated rehearsal with snapshot + restore ready; the doc's standard dev build is post-merge (Gemini MUST-FIX 2).
- 2026-12-02 · Tamandua's grasping-tail note stays untagged; no new sign (Gemini SC4).
- 2026-12-02 · Planner's additions to the architecture accepted: guard as two wrapper scripts (`$S/dev.sh`, `$S/live-ro.sh`); sets-helper self-check vs baseline report (S1); restore dry run before first dev build (S10); `e2e-baseline/` cut to `report.json` (two-folder disk rule); final Verification always refreshes both views and runs e2e 3× (plain + 2 seeded).
- 2026-12-02 · S1 golden `ranges` on dev showed no diff, so no `ranges-golden.patch`: S7's diff is read against the committed profiles directly. Sets helper is bundled fresh each run (`$S/tools/sets.sh`) so S9/S11 see the new profiles without a manual rebuild.
- 2026-12-02 · S3 (77): `activity` = twilight: ADW (tier 2) and SDZWA (tier 3) say most active early morning and late afternoon; WP (tier 4) "typically nocturnal" loses (`CONTENT_SOURCES.md` higher-tier rule). `elevation` proposed left out: IUCN gives only an upper limit (4,380 m), and a `[0, 4380]` would show an unsourced "from 0". `big_ears` left out (ADW large vs WP short). `big_leaper` and `rarely_drinks` marked borderline for S4.
- 2026-12-02 · S4 (77): `elevation` left out (IUCN gives only an upper limit; `[0, 4380]` would be unsourced); 4,380 m stated in the `high_mountains` note instead. `big_leaper` and `rarely_drinks` dropped (quotes don't state the sign's meaning: 3–3.6 m is jump height; no "days" without drinking). `eye_glands`, `dung_piles`, `camouflage` cite Wikipedia (tier 4) because ADW/SDZWA don't say "large", "heaps at borders" or "camouflage". 17 tagged notes, all existing signs.
- 2026-12-02 · S5 (78): `activity` = night: ADW (tier 2) "mainly nocturnal but … occasionally active during the day" and Smithsonian "primarily nocturnal" beat XEN's (tier 3) "nocturnal, diurnal, or crepuscular" (vault's `any` not used). `trees` left out (13–64 % in trees). `lifespan` medium: longest record found is AnAge's 19 years (captivity), under the 20-year line. No `notPresent`: Country Occurrence is all Native Extant. `long_tail` kept: tail/head-body midpoints 0.70–0.86 in all three sources (≥ ⅔). `hisses`, `super_hearing` left out (no "loud", no "exceptionally sharp").
- 2026-12-02 · S6 (78): values only from Content evidence rows; no row left out beyond S5's. 14 tagged notes, all existing signs; grasping-tail and hissing notes untagged (no active sign; `hisses` needs "loud"). xenarthrans.org cited as `ngo` with a per-item `url` (precedent: 54). Trait notes for activity, social and diet reworded or dropped because preview showed them repeating the generated sentence. No `elevation` issue: IUCN gives both limits (0, 2,000 m).
- 2026-12-02 · S7: Maned Wolf gains `notPresent` `{ URY, possibly-extinct }` (its own assessment's Country Occurrence), the one `notPresent` change step 4 forced. The URY gap predates this trial (URY always overlapped its polygons); other older profiles' overlap-only gaps go to `noticed.md`, not swept (Scope). Aardvark's SDN/LSO `uncertain` not on the 2018 capture: noted, not changed.
- 2026-12-02 · S9: Africa's four hoofed animals (Okapi, Addax, Hirola, Dama Gazelle) now all deal the Klipspringer's set (Africa 23 → 21 distinct sets), and South America's ★★★ drops a few points (reader 73 → 65%). Both are the expected look-alike effect of a medium hoofed animal and a second anteater; no balance setting is in Scope, so recorded for the Summary, not changed.
- 2026-12-02 · S10: restore compares the content hash inside its own transaction via `\gexec`-built `DO` (raises → rollback); negative test proved the raise. Hash covers the 4 build tables (full rows) and both views on `(species_id, area_km2)` / `(key, species_ids)`. The places check used `/api/places/` (trailing slash; plain path 308s). `next dev` with `NEXT_DIST_DIR` rewrites `tsconfig.json`; reverted, not committed.
- 2026-12-02 · S11: seeded e2e runs on other places can fail e2e's coverage checks ("a run sees X", `count(...) >= 1`), which are tuned to CI's seed 7, with no bug. Africa seeds 10, 24, 36 (77 in round 1 on each) all miss a field-guide "move" break (`bad: 0`); seed 36 misses only that, so it is the Africa seed for the final Verification, with that one check accepted. South America seed 12 passes 1450/1450. Seed 10's clipped "DWGM" initials (De Winton's Golden Mole, 320 px) are pre-existing UI, out of Scope: `noticed.md`, Summary.
- 2026-12-02 · S12: doc's step-2b SQL is generic, not the trial's files: export takes ids as `-v ids=` via `COPY … TO STDOUT \g /tmp/iucn-rows.csv` (`\copy` doesn't interpolate psql variables; tested), and the load derives ids and counts from the CSV, so its `DO` check needs no variables. Doc copy check uses md5 only (no `ST_Equals`, per architecture). 2b written as a sub-paragraph of step 2, so steps 3–8 keep their numbers (other docs cite them). Trait-note authoring line not added (optional; preview shows it). A replaced map is the one exception to "never delete dev rows".

- 2026-12-02 · Astra code review: all 6 MUST-FIX accepted (see `## Code review (Astra)`), none rejected; SC1 and SC2 folded in (a doc error and a tier-rule error). MF2–4 are one step (S16), not three: they edit the same 15-line SQL block and are proven by one run; splitting would cost three sessions for one test.
- 2026-12-02 · S14: Klipspringer `lifespan` cites AnAge as `literature` with a per-item `url` (precedent: 58 Cheetah), not a DOI: Crossref lists no Mammalian Species account for *Oreotragus* (only IUCN, CABI, books). No `citations.json` entry for AnAge: it backs a trait, and traits show no citation and need none (`CONTENT_SOURCES.md#citations`; the cheetah's AnAge has none); the step's "add its entry" was wrong. The name fact moves to IUCN, whose entry exists; SDZWA stays cited by 4 clues and 2 facts.
- 2026-12-02 · S15: Hayssen 2011 (DOI `10.1644/875.1`) not readable from the VPS: OUP (Cloudflare 403, headless Chrome hangs), BioOne (Incapsula), Wayback (bot-check page or abstract only), no repository copy (OpenAlex, Semantic Scholar, search). Per S15's rule the Tamandua `long_tail` clue stays as is (XEN `ngo`, ranges 40–67 vs 47–77 cm) and its ⅔ line is **unverified** by paired measurements; Astra's "all 22 adults" claim not checked, so not used. Attempts: `$S/research/78/hayssen2011-access.txt`. For the Summary.
- 2026-12-02 · S16: the empty-CSV check (`count(*) = 0`) dropped: the new taxa-set check raises on an empty CSV (NULL ≠ requested). No `LOCK TABLE` to serialize writers: dev has one writer (missions), `GREATEST` never rewinds, and an `ogc_fid` clash is a key violation that rolls back. Replaced-map `DELETE` is a commented line in the one load file rather than a second file (one copy of the SQL).
- 2026-12-02 · S17: Crossref query uses `rows=100`, not the step's `rows=20`: Tamandua's query has 27 hits (Edentata notes, other `tetradactyla` taxa), so 20 could drop an assessment. Doc keeps only DOIs with `.t<taxon>a` and notes `issued` is the assessment date, not the `year` field's publication year (78: issued 2024-05-10, DOI `2025-1`, `year` 2025 stays).

- 2026-12-02 · Final: no Gemini code review. The brief's "the usual Fable, Astra and Gemini reviews" names the pipeline's architecture reviews (all three ran); a Gemini code review runs only when a brief asks for one, and this brief asks only for the usual set. Astra's code review covered the content sample (it checked traits against sources: MF1, MF6).
- 2026-12-02 · Final Verification: the default e2e (seed 7) failed 1/1566 on its first run (`no row moves until the move has settled`, round 1 move 8, a row change 1 s after settle while gems flew; load avg 2.3 on 2 CPUs). The branch changes no game code, and a rerun with the same seed and rounds passed 1566/1566, so this is the known timing flake (the owner calls the e2e timing steps advisory, 2026-11-14). Both reports kept.

- 2026-12-02 · Release: rebase was a no-op and the tree equals the verified `f3bbd4c8` plus plan edits, so the release re-ran the static checks, scope and live checks only, not the three dev e2e runs; CI's e2e on PR #92 covered the game again (pass).

## Log

- 2026-12-02 03:05 UTC · Baseline: typecheck, lint, test (186/186), balance bot, e2e:fresh on dev copy (1563/1563) all pass; live has the 5 new `iucn` rows, dev copy none.
- 2026-12-02 03:32 UTC · Architecture: `architect` wrote findings + target design (10 work units); read-only DB queries only. Key risks: Klipspringer IUCN page unreachable from VPS (fallback order set); 4 countries appear on older animals (Aardvark DJ/Somaliland/SO, Maned Wolf UY) need `notPresent` check; dev copy never updated by doc steps. No code, so no checks to run.
- 2026-12-02 03:45 UTC · Fable review: APPROVE WITH CHANGES, 3 MUST-FIX (old-site Wayback IUCN route for 77; doc step 3/4 `notPresent` order + map-vs-list rule; `## Content evidence` table for reviewers). Read-only DB checks only; no code, no checks to run.
- 2026-12-02 03:50 UTC · Astra review: skipped, `astra-review` exit 4 (Codex login expired); handoff H24 asks owner to run `codex login --device-auth`. No code, no checks to run.
- 2026-12-02 04:31 UTC · Astra review (after H24 login renewal): APPROVE WITH CHANGES, 4 MUST-FIX (restartable polygon verify; check all range inputs, not just 5 new; recovery if trial stops after shared CI DB build; `./scripts/db` for guards). No code, no checks to run.
- 2026-12-02 04:38 UTC · Gemini review: APPROVE WITH CHANGES, 2 MUST-FIX (staging verify in one transaction w/ `ON COMMIT DROP` under PgBouncer transaction pooling; don't make pre-merge `content -- build` on `phaser_june_dev` the standard doc step). No code, no checks to run.
- 2026-12-02 05:00 UTC · Revision: `architect` resolved all 9 MUST-FIX (Fable 3, Astra 4, Gemini 2), none rejected; read-only DB queries + Wayback reads only. New facts: Klipspringer IUCN page readable via old-site Wayback (both animals expected to finish); Maned Wolf needs `notPresent` URY possibly-extinct; dev = live except 5 new rows. No code, no checks to run.
- 2026-12-02 05:06 UTC · Steps: `planner` wrote S1–S13 (architect units 1–10; animals split research/profile), Verification (E2E first, artifact `e2e-final/`) and Failure modes (row copy, restore, sets helper). No code, no checks to run.
- 2026-12-02 05:16 UTC · S1: wrappers `$S/dev.sh`, `$S/live-ro.sh` written and proven (each prints its user/db; dev.sh pointed at the read-only file exits 1). Bot before (4 places, 6 m 16 s; africa/asia rows = Baseline) and `--deals` (105 sets, fingerprint aa2e8a0f). Sets helper `$S/tools/sets.ts` (+ `sets.sh` bundler); self-check `replay continent:africa 7` = `7 68 46 41` = baseline report; `sets-before.txt` (africa 23, south-america 9, asia 15, north-america 9 sets). Golden `ranges` on dev: 1 m 40 s, no diff. Typecheck, lint exit 0.
- 2026-12-02 05:20 UTC · S2: live export 5 rows (sha256 7f7aa6a9…); one-transaction copy to dev `INSERT 0 5`, all 5 rows md5 + `ST_Equals` equal, seq 273; rerun inserts 0 and verifies; CSV deleted. Inputs check live = dev (207 iucn rows + both map tables). Areas: 77 kept 5,218,050 km² (all − 2,642 presence-3), 78 12,732,832. Overlaps 77: 26 codes, 78: 14, 57: 45, 72: 7 (as predicted). Live still 76|207. Typecheck, lint exit 0.
- 2026-12-02 05:23 UTC · S3: Klipspringer research. `parallel-search` MCP absent in mission session (doc gap, S12); old-site Wayback IUCN captures (details + classify) readable, citation e.T15485A50191264, CDX confirms latest; ADW, SDZWA, WP read. 44 `## Content evidence` rows (9 traits, redList, notPresent BDI, habitats, 19 candidate signs; left-outs). Typecheck, lint exit 0.
- 2026-12-02 05:27 UTC · S4: `77-klipspringer.json` (9 traits, BDI `notPresent`, 10 habitats, 21 clues of which 17 tagged with existing signs, 7 facts incl. 3 key_fact) + 4 `citations.json` entries. `content -- preview klipspringer` and full preview: no `PROBLEM`, no `cite warn`. Typecheck, lint exit 0. `npm test` 185/186, red only on finding 7: "Klipspringer: no tagged Range clue (every profile needs one)", "Klipspringer: no Range clue or fact (every profile needs one)" (clears at S7).
- 2026-12-02 05:52 UTC · S5: Southern Tamandua research. MCP absent again; new-site Wayback capture `20261121231713` rendered (LC, 2025, trend unknown, all 13 countries Native Extant, 0–2,000 m) and its PDF view `20261121231715` (habitat table: 9 kinds over forest/savanna/shrubland); CDX: 210445394 latest. ADW, Smithsonian, XEN (200 with browser headers), WP, AnAge (19 yr) read. 38 Content evidence rows (9 traits incl. `trees` left out, redList, no `notPresent`, habitats, elevation, 14 tagged notes, 1 untagged grasping-tail). Typecheck, lint exit 0.
- 2026-12-02 05:34 UTC · S6: `78-southern-tamandua.json` (8 traits, `trees` left out, no `notPresent`, 12 habitats, elevation 0–2,000 m, 19 clues of which 14 tagged with existing signs, 8 facts incl. 3 key_fact) + 4 `citations.json` entries. `content -- preview tamandua` and full preview: no `PROBLEM`, no `cite warn`. Typecheck, lint exit 0. `npm test` 185/186, red only on finding 7: "Klipspringer: no tagged Range clue (every profile needs one)", "Klipspringer: no Range clue or fact (every profile needs one)", "Southern Tamandua: no tagged Range clue (every profile needs one)", "Southern Tamandua: no Range clue or fact (every profile needs one)" (clears at S7).

- 2026-12-02 05:38 UTC · S7: `ranges` on dev (1 m 42 s, exit 0) rewrote exactly 57 (+DJI +SOM +SOL), 72 (+URY), 77 (21 countries), 78 (11), as predicted; `ranges-diff.patch`. Country Occurrence: 57's adds Native; 72 "Possibly extinct: Uruguay" → `notPresent` URY added. Preview 57/72/77/78 + full: 0 PROBLEM, 0 cite warn. Typecheck, lint exit 0; `npm test` 186/186 (finding 7 cleared).
- 2026-12-02 05:40 UTC · S8: `content -- photos` (1 s) wrote `photo` to only 77 (Charles J. Sharp, CC BY-SA 4.0, live male Maasai klipspringer, Serengeti) and 78 (`T_tetradactyla_1.jpg`, Sinara Conessa, CC BY 2.0; Commons description + category name *T. tetradactyla*; live animal). Both checked by eye; no hand pick. Thumbs deleted. Preview 77/78: no PROBLEM, no cite warn; typecheck, lint exit 0; `npm test` 186/186.
- 2026-12-02 05:49 UTC · S9: typecheck, lint exit 0; `npm test` 186/186; `site:build` says 78 real animals. Bot after (6 m 19 s) + `--deals` + sets helper: controls Asia/North America identical; Africa 27 animals/21 sets (careful ★★★ 87→91%), South America 15/10 sets (careful ★★★ 92→90%, reader 73→65%); 106/106 decks tell 5 apart. Klipspringer and Tamandua sets match the vault (size:large in both decks). E2E seeds: africa 10 (77), south-america 12 (78). `$S/balance-compare.md`.
- 2026-12-02 06:05 UTC · S10 (pre-build, R9): gate passed (`git diff --name-only origin/main -- src ':!src/site'` empty; origin/main 4c554567). Dev snapshot `$S/dev-before-{content_sources,species,species_deduction_clues,species_facts}.csv` (16/76/3653/491 rows) + `$S/dev-content-before.txt`. Restore: `$S/dev.sh ./scripts/db -1 -f $S/dev-restore.sql` (one transaction; refreshes both views; raises unless hash = before). Negative test (bogus hash) raised and rolled back; dry run committed in 51 s, fresh hash = before. Building next.
- 2026-12-02 06:20 UTC · S10: doc steps 7–8 rehearsed on dev from the branch (`b551abe4`): build 1.5 s, `0 citation warnings`, 78 species; refresh as doc 17.5 s + 34.3 s (no timeout); `check` `Pool: 78 playable of 78 species, 3751 clues (3125 deductive), 506 facts.` / `0 errors, 0 warnings.`; 77/78 `area_km2` = kept areas; doc Checks clean; `/api/places/` 77 in Africa (28), 78 in South America (16). Dev now holds the branch's content; restore ready (`$S/dev-restore.sql`). `$S/dev-rehearsal.txt`, trial-log rows 7–8. Typecheck, lint exit 0.
- 2026-12-02 06:50 UTC · S11: doc step 8 "play" on dev (branch content): helper replays right on 4 seeds. Africa seed 10 1597/1600, 24 1423/1425, 36 1566/1567 (Klipspringer found in round 1 each; failures are seed-coverage checks + pre-existing DWGM 320 px initials); South America seed 12 1450/1450 exit 0 (Tamandua round-2 mystery). Artifacts `$S/e2e-rehearsal/{africa-77,africa-77-seed10,africa-77-seed24,south-america-78}/`; baseline cut to `$S/baseline-e2e-report.json`. S10 gate passed, so no `origin/main` run. Typecheck, lint exit 0.
- 2026-12-02 07:10 UTC · S12: docs. `SHAPEFILE_BEST_PRACTICES.md`: step 2 pull + presence-3 + no tunnel, new 2b (dev copy rows), step 3 `notPresent` draft + `npm test` red until 4, step 4 on dev + Country Occurrence of added codes + 1 m 42 s, step 6 `--places` + site count, step 7 pull, step 8 times, new step 9 + pre-merge rehearsal rule, Checks: guards, export/load/inputs/overlap SQL. `CONTENT_SOURCES.md`: VPS IUCN routes 1–5, Somaliland + map-vs-page, upper-only elevation. `AGENTS.md`: PR #88's two lines (PR #88 can close). Doc SQL proven as written (`$S/doc-proof/`): export sha256 = S2, rerun inserts 0 + verifies, 2 negative tests raise + roll back, inputs live = dev = S2, overlaps 77/78/57/72 = S2. Trial-log fixes table; `DATABASE_SCHEMA.md` counts open. Typecheck, lint exit 0; `npm test` 186/186; live 76|207.
- 2026-12-02 07:25 UTC · S13: handoff H25 (owner's live build after the deploy: version check, dump, pull, `db/content` diff vs stamp, build, both refreshes, `check` expecting `Pool: 78 playable of 78 species, 3751 clues (3125 deductive), 506 facts.` / 0/0, play `?seed=1`; content unchanged since S10's built `b551abe4`, so the line holds). `$S/trial-log.md` final table (steps 1–9 + 2b; live 7–8 = owner H25, 6 PR/merge/deploy = release unit). `$S/pr-body.md` for the release. Typecheck, lint exit 0.
- 2026-12-02 07:11 UTC · Astra code review (`astra-review --code origin/main`, exit 0): APPROVE_WITH_CHANGES, 6 MUST-FIX (Klipspringer lifespan `long`: 25.9 yr zoo record; step-2b SQL: delete in-transaction, per-run CSV + requested-ids check, `setval` after check; IUCN currency beyond Wayback; Tamandua `long_tail` paired source), 2 SC. All checked (AnAge, IUCN text, Crossref) and accepted; steps S14–S17 added. Output `$S/astra-code-review.md`. No code changed, no checks to run.
- 2026-12-02 07:13 UTC · S14: Klipspringer `lifespan` medium → long ("One lived almost 26 years in a zoo.", `literature`, AnAge url; page saved `$S/research/77/anage.html`); name fact → IUCN "cliff-jumper in Afrikaans". Preview klipspringer + full: 0 PROBLEM, 0 cite warn. Typecheck, lint exit 0; `npm test` 186/186. Clue and fact counts unchanged (21/7), so H25's `check` line holds. The lifespan change can move the bot and seeded deals: Verification 5 diffs them (`balance-compare.md`).
- 2026-12-02 07:23 UTC · S15: Hayssen 2011 unreadable (OUP 403/Cloudflare, BioOne Incapsula, Wayback abstract only); `long_tail` clue kept unchanged, recorded unverified (Decisions, Summary draft). No profile change; typecheck, lint exit 0.
- 2026-12-02 07:30 UTC · S16: F13–F15 written first; step-2b export/load rewritten (per-run `mktemp -d` + relative CSV, `-v ids=` taxa-set check, replaced-map `DELETE` inside the load, `setval` last with `GREATEST`); presence-3 sentence qualified (fallback when no presence 1–2, read in `scripts/content.ts:59` and both views in `db/schema.sql`). Proved on dev (`$S/doc-proof/s16/proof.txt`, doc SQL = proven files byte for byte): rerun INSERT 0 0, 5/5 same_row, `last_value` 273; ids +99999999 and ids 15485 alone raise; replaced map with forced error after DELETE and the full delete+reinsert+verify then forced rollback both leave dev's 5 rows identical (md5 unchanged); load from a dir without the CSV fails; CSV never in `/tmp` root or repo. CSV and temp dirs deleted. Dev 15485/21350 = 5; live `76|207`. Typecheck, lint exit 0.
- 2026-12-02 07:28 UTC · S17: IUCN currency via Crossref (prefix 10.2305, `$S/research/{77,78}/crossref.json`): 77 latest `A50191264` (2016-1), 78 latest `A210445394` (2025-1); both `redList` current, CDX agrees; no profile change. `CONTENT_SOURCES.md` latest-assessment check now Crossref first, CDX second, else "currency unverified". Typecheck, lint exit 0.

- 2026-12-02 08:45 UTC · Final Verification at `f3bbd4c8`: dev build + refresh (52 s) + check 78 playable 0/0, areas = kept; e2e default 1566/1566 (first run 1 timing flake, rerun clean), Africa s36 1566/1567 (accepted coverage check), South America s12 1450/1450, site 444/444; typecheck, lint, test 186/186, previews clean; bot/sets: only Africa moved (S14's lifespan; `balance-compare.md`); live 76|207; scope 9 files clean. Summary written, `status: done`; `pr-body.md` updated. Artifact `$S/e2e-final/`.
- 2026-12-02 08:49 UTC · Release: PR #92 (CI check + e2e pass) merged `38c67a63`, `deploy critter-connect` OK, smoke 200s + `version.txt` = merge, site 78, live pool 76 until H25. Dev CSVs deleted.

## Summary

Two animals added as a trial of `docs/SHAPEFILE_BEST_PRACTICES.md#adding-or-changing-an-animal`: **77 Klipspringer** (IUCN 15485, Africa) and **78 Southern Tamandua** (21350, South America), both finished. The doc was fixed wherever the trial broke it. No code, check or sign change was needed. Final commit `f3bbd4c8`, on `origin/main` 4c554567 (unchanged since the start).

**Step-by-step table** (detail: `$S/trial-log.md`, `$S` = `/srv/critter-ai/agent-state/missions/cc-add-animal-trial`):

| doc step | who | worked / broke | fixed (doc) | still open |
|---|---|---|---|---|
| 1 dump | Danby, WSL | worked | - | - |
| 2 find, import | Danby, WSL | worked; doc unclear | no tunnel needed (`DATABASE_URL`); presence-3 polygon imports but stays out (unless a species has no presence 1–2); pull `main` first | - |
| 2b copy rows to dev (new) | agent | new step, worked | step 2b + SQL in Checks: per-run dir, taxa-set check, one transaction, md5 per row, `setval` last; proven on dev with negative tests | - |
| 3 research | agent | doc wrong: its MCP route doesn't exist in missions, `curl` to IUCN is 403 | VPS routes 1–5 (Wayback old/new site, `--compressed`); latest-assessment check via Crossref DOIs, then CDX | - |
| 3 profile + citations | agent | worked, with gaps | `notPresent` drafted from an overlap query; `npm test` red until step 4; upper-only elevation rule | `content -- preview` doesn't run `validatePool`; trait notes that repeat the generated sentence (no check) |
| 4 ranges | agent, dev copy | worked; doc wrong twice | run on dev after 2b; check each added country against that animal's Country Occurrence | no code check catches a missing `notPresent` |
| 5 photos | agent | worked | - | - |
| 6 test + bot | agent | worked | bot `--places` must name the new continent; site shows the new count from the deploy | - |
| 6 PR, merge, deploy | release unit | (next unit) | - | - |
| 7 build | rehearsal on dev (gated, snapshot + proven restore); live: owner H25 | worked on dev | pull `main`; pre-merge rehearsal rule | live: H25 |
| 8 refresh, check, play | rehearsal on dev; live: owner H25 | worked: 78 playable, 0/0; refresh 18 s + 34 s | measured times; how to read seeded e2e failures | live: H25 |
| 9 dev build from `main` (new) | agent | new step | step 9 | dev already holds the final content (Verification 1 built `f3bbd4c8`), so nothing to do after the merge |

Also open, outside Scope: `docs/DATABASE_SCHEMA.md` counts (76 species, 202 polygons) are stale; a `MULTIPOLYGON` nit at `SHAPEFILE_BEST_PRACTICES.md:33`.

**Other animals' countries** (`content -- ranges`, `$S/ranges-diff.patch`; a country needs ≥ 2 animals' polygons):
- 57 Aardvark gains Djibouti, Somalia and Somaliland (the Klipspringer's range brings each to two animals). Its Country Occurrence lists all three as Native, so no `notPresent`.
- 72 Maned Wolf gains Uruguay (the Tamandua's range). Its own assessment says "Possibly extinct: Uruguay", so it gets `notPresent` `{ URY, possibly-extinct }`. The gap predates the trial: URY already overlapped its polygons.
- The other 74 profiles are byte-identical. `notPresent` didn't break: 77's BDI isn't in its `range.countries`, which the rule allows.
- The Klipspringer keeps Sudan, which the map counts but Country Occurrence doesn't name (map-vs-page precedent). That adds North Africa to its regions.

**Look-alike sets and balance** (`$S/balance-compare.md`):
- Africa 26 → 27 animals, 23 → 21 sets. The Klipspringer joins Okapi, Addax, Hirola and Dama Gazelle; that deck asks size, as the vault expected. After MF1 (`lifespan` long) it also replaces the Okapi in the Black Rhinoceros's set (elephants, zebra, rhino). Careful ★★★ 87 → 91%; final rows within ±1 point of S9.
- South America 14 → 15, 9 → 10 sets; the Tamandua is in 6 of 10. Its own set (Giant Anteater, Brown-throated Sloth, Giant Armadillo, Andean Bear) asks size, which splits the two anteaters, as the vault expected. Careful ★★★ 92 → 90%, reader 73 → 65%: the expected look-alike effect; no balance setting is in Scope.
- Asia and North America (controls): identical. `--deals`: 106/106 decks tell all 5 apart.

**Content caveats for the owner:**
- Tamandua `long_tail`: the ⅔ tail-to-body line isn't verified by paired measurements. Hayssen 2011 (DOI `10.1644/875.1`) couldn't be read from the VPS (OUP/BioOne bot walls). The clue stays on xenarthrans.org's ranges (midpoint ratios 0.70–0.86). The owner may check p. 66 of the paper.
- Aardvark's `notPresent` SDN/LSO `uncertain` isn't on the 2018 capture of its assessment (not changed). Other older profiles may lack `notPresent` for overlap-only countries, as the Maned Wolf did; a sweep with `overlap.sql` would find them.
- At 320 px, De Winton's Golden Mole's initials "DWGM" clip to "DWG" (an older UI issue, seen in a seeded e2e run). The places view and the bot differ by one animal per continent (a pre-existing difference between geometry and countries).

**Readiness for birds** (Architecture section 5 + the trial):
- **Range entry, recommended: Option B.** A sibling table `range_manual` (`id_no`, `presence`, `wkb_geometry MultiPolygon 4326`, source and permission text), loaded from hand-drawn GeoJSON (`ST_GeomFromGeoJSON`, `presence = 1`, valid). One plain view `range_polygons` (`iucn` UNION ALL `range_manual`) that `RANGES_SQL`, `clue_match_ranges` and `clue_match_places` all read. It needs: `GRANT SELECT` to `critter_reader`, `critter_dev` ownership on dev, the practice SQL and `content.test.ts` counts moved to the view, step 2b extended to the table, and a Checks query that no `id_no` sits in both tables. Option A (rows in `iucn`) needs no code, but it mixes provenance, and a later real IUCN import of that id would be skipped.
- **`iucnId`:** the bird's real IUCN Red List taxon id (BirdLife assesses every bird). It becomes `species.iucn_id` (unique) and matches `redList.url`; a made-up id could collide with a real taxon.
- **What a bird still hits:** no `feathers` covering (no question or face); `travelOf` flies only gliders and bats; no bird orders or families in the names or glossary; generated range clues and the map credit say IUCN, which is wrong for eBird-drawn ranges; `iucn -- find|import` can't help (no bird shapefiles); the views don't filter `seasonal`, so breeding and wintering polygons would both count; vagrant and passage statuses aren't modelled by `notPresent`; the globe's continents and the game's can disagree for wide-ranging birds; wing or tail notes may need new signs (needs a sign-off).
- **From the trial:** IUCN pages are reachable from the VPS only through Wayback (step 3 routes); step 4's Country Occurrence check will matter more for birds; build bird content into the dev copy only after the merge, because a pre-merge build breaks other PRs' CI until `main` reads `feathers`.

**Production content build: yes, owner.** Handoff **H25** has the dump, pull, build, both refreshes, `check` expecting `Pool: 78 playable of 78 species, 3751 clues (3125 deductive), 506 facts.` and 0/0, then play. Verification 1 confirmed that line at the final commit. The release deploy ships first; until H25, live keeps 76 animals and nothing breaks.

**PR #88 can close:** its two `AGENTS.md` lines are applied here.

**Reviews:** architecture: Fable, Astra and Gemini each APPROVE WITH CHANGES; all 9 MUST-FIX resolved. Code: Astra APPROVE_WITH_CHANGES, 6 MUST-FIX all accepted and fixed (S14–S17), 2 SHOULD-CONSIDER folded in. No Gemini code review (see Decisions).

**Final Verification** (`f3bbd4c8`; artifact `$S/e2e-final/`):
- Dev build `0 citation warnings`; check 78 playable, 0/0; areas = `iucn-areas.txt` (`dev-final.txt`).
- E2E default seed 7: 1566/1566 on the rerun. The first run failed 1 timing check (`no row moves until the move has settled`, round 1 move 8, load avg 2.3; report kept in `default-flaky-1st/`).
- Africa seed 36: 1566/1567. The only failure is the accepted field-guide coverage check (`moves: 0, bad: 0`); mysteries `77 15 69 63`.
- South America seed 12: 1450/1450; mysteries `36 78 19 72`. Site: 444/444.
- Typecheck, lint, `npm test` 186/186, previews clean (`final-checks.txt`). Bot: only Africa moved, explained above. Live untouched: `76|207`. Scope: 9 files, all allowed (`final-diffstat.txt`).
- Reproduce: Verification's commands against a dev copy built from `f3bbd4c8`; the same seed gives the same run.

**Cost** (`mission usage`, before this session): 26 sessions, 217 min; list price Opus $42.83, Fable $3.85, Haiku $0.01 (≈ $46.7).

**Release:** PR #92 merged (`38c67a63`, CI check + e2e pass), deployed; live `version.txt` = `38c67a63`, site shows 78, game keeps 76 until the owner's H25 build. `src/site/shots.ts:56` alt text says "2 of 76 animals" (describes the screenshot; refresh with the next shots update).
