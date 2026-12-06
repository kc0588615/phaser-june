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
- [x] Architecture: `architect` writes findings and the target design
- [x] Fable review: `architecture-reviewer`
- [x] Astra review: `astra-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Gemini review: `gemini-review` (write "Skipped: <reason>" if it's unavailable)
- [x] Revision: `architect` resolves MUST-FIX items (check off as "none needed" if there are none)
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

Read 2026-12-06 from `7a13e1f6`; revised from `ad6bd6c1` after the three reviews (Revision notes). The AVONET facts below were checked without keeping any file: figshare API metadata, the xlsx and zip central directories read by HTTP range, and a throwaway parse in `/tmp`, since deleted; Fable re-checked the xlsx and the eBird API the same way. The pool counts come from that throwaway join before D5's mass and reverse-genus rules, so they're approximate and high; the real ones come from `ref`.

### Findings (by impact)

1. **No clean identity join exists, and the only BirdLife↔eBird crosswalk is in an xlsx.**
   - The BirdLife CSV has the SIS ID and an English family, but no order.
   - AVONET has no SIS ID. It uses the 2019 BirdLife names and gives the Latin `Order1`/`Family1`.
   - In figshare 16586228 v7, `AVONET Supplementary dataset 1.xlsx` (21.5 MB, md5 `1445afdcfb6df784010c2ca034544bc8`) holds:
     - sheet `AVONET1_BirdLife`: 11,009 rows, the same 37 columns as the CSV;
     - sheet `BirdLife-eBird crosswalk`: 11,352 rows of `Species1, Species2, Match.type, …`. Match types: `1BL to 1eBird` 9,633; `Many BL to 1eBird` 1,129; `1BL to many eBird` 512 (one spelled `1BL to many ebird`); `1BL to 1eBird*` (imperfect) 62; newly described 12; many-to-many 4. The 12 newly described rows have one `NA` name each, and columns G–I carry stray cells.
   - `ELEData.zip` has `AVONET1_BirdLife.csv`, but its eBird data is xlsx only and it has no crosswalk.
   - The crosswalk's eBird side is eBird **2021**: all 9,633 1:1 names exist in taxonomy `version=2021`. By 2026, 223 of them kept their name but got a new species code (eBird re-codes a changed concept), and about 500 are gone.
   - eBird's taxonomy CSV (2021 and 2026): `ORDER` is the Latin order, while `TAXON_ORDER` is a sort number ("2.0"); `EXTINCT` is `true` or blank.
   - Matching on names alone is unsafe: it accepts the 1,129 BirdLife daughters that eBird lumps.
2. **A bird reaches a continent's rounds only through a country it shares with another animal.**
   - `RANGES_SQL` keeps a country only when 2 or more profiles hold it (`HAVING count(*) >= 2`, `scripts/content.ts:67–74`), and `buildAnimal` takes continents only from those countries' regions (`questionMatchContent.ts:130–138`).
   - The globe's `clue_match_places` counts ranges per continent with no such filter (`db/schema.sql:261–274`). A bird whose countries no other animal holds counts on the globe (a continent opens at 12, `places.ts:36`), yet has no continent in `/explore`, which then quietly falls back to world play (`useAnimalSession.ts:95–97`).
   - The 78's `range.countries` hold 80 codes: North America 9 (no Caribbean country), Asia 14 (no Philippines, Japan or Taiwan), Africa 43, South America 11, Oceania 3 (`AUS`, `PNG`, `IDP`: no New Zealand or New Caledonia). D6.
3. **AVONET's mass isn't always the bird's own** (Fable's check). `Mass.Source` is measured for 9,258 rows (`Dunning` 8,543, `Updated_literature` 670, `Updated_live.sample` 45). The other 1,751 are a parent's mass from before a split (`DataFromSplit` 917), `Inferred` (353), a genus average (`EltonTraits_GenAvg` 293), modelled (`EltonTraits_Model` 179) or `EltonTraits_Other` (9). `Traits.inferred` names body mass on at least 335 rows. `Mass` is never `NA`. D3, D5, D9.
4. **The repo has no CSV, zip or xlsx reader.** There is precedent for writing one: `scripts/iucn.ts:16–39` hand-reads dBASE "without ogr2ogr". `AGENTS.md` says to avoid network installs. Node 24 has `zlib.inflateRawSync` and `zlib.crc32`.
5. **Size is compressed.** In the rough pool of about 5,126 birds, AVONET mass puts 74.5% in `tiny`, 23.8% in `small`, 1.6% in `medium` and 0.1% in `large`. The size question will rarely split birds (Goal 5).
6. **Orders disagree across taxonomies for about 9% of the pool.** Against eBird 2026, AVONET (BirdLife 2019) has:
   - Caprimulgiformes where eBird has Apodiformes (221 birds);
   - Struthioniformes where eBird has Tinamiformes, Casuariiformes or Rheiformes (49);
   - Caprimulgiformes where eBird has Podargiformes, Aegotheliformes or Nyctibiiformes (23).

   A profile's `taxonomy` is the Red List's (source `iucn`), so names keyed on AVONET alone can miss (D10).
7. **The game has no bird names.**
   - `ORDER_NAMES`/`FAMILY_NAMES` (`speciesInfo.ts:8–36`) hold no bird group.
   - The glossary has `Mammalia`/`Amphibia`/`Reptilia` but no `Aves` (`glossary.ts:102–104`), although `CLASS_TEXT.aves` (`profiles.ts:80`) prints "(class Aves)".
   - The same maps feed `giveawaysOf` (`questionMatchContent.ts:71–82`). Until a bird's order and family have plain names, `witnessNameProblems` can't catch a witness sentence that says "parrot". So names come before signs (D11, D12).
8. **Signs.** There are 202 active signs (A1, `signs.test.ts:101`).
   - A sign helps only as a witness note, and `witnessNotes` deals one only when 2 or more suspects of the dealt set hold it, but not all (`animalBoard.ts:245–256`). A sign that only one bird of its set holds never shows.
   - Reusable for birds as written, `meaning`, `witness`, `implies` and `denies` alike: `flightless`, `webbed_feet`, `soars`, `loud_calls`, `whistle_calls`, `screecher`, `fruit_eater`, `nectar_drinker`, `fish_eater`, `seed_spreader`, `often_in_trees`, `feeds_on_ground`, `forest_floor`, `face_markings`, `spectacles`, `throat_patch`, `red_eyes`, `yellow_legs`, `territorial`, `uses_tools`.
   - Not for birds as written (Gemini): `long_legs` (witness "at least the hind pair", `signs.ts:139`), `roosts_in_trees` (implies `trees:yes`, against line 69's rule, `:184`), `strong_bite` ("chew", `:229`), `purple_gray` ("Its skin", `:168`), `wings` ("broad limbs" is false for swifts and hummingbirds, and `flightless` already carries that split, `:261`), `mane` (implies `covering:fur`), `neck_hump` (a hump, not a feather crest), `long_tail` (measured against head-and-body length, which bird sources rarely give).
   - None names a feather or bill feature.
9. **Filters.**
   - The BirdLife CSV has `Seabird` (373 true), `Migratory status` (8,743 "Not a migrant", 17 blank), `PE`, `PEW` and `RL Category`.
   - AVONET's `Migration` (1 sedentary, 2 partial or altitudinal or nomadic, 3 migratory) disagrees with "Not a migrant" for 448 birds.
10. **No bird ranges are in the database.** The only continent signal is AVONET's `Centroid.Latitude/Longitude`, taken from the breeding and resident range of the BirdLife 2019 maps. The game's own continents are `clue_match_places.outline` (5 rows on dev); its countries are `COUNTRY_SHAPES_CTE` (`scripts/countryShapes.ts`).
11. **Database risks.**
    - `connect()` (`scripts/connect.ts:7–9`) loads `.env.local`, which is live as `postgres`, unless `DATABASE_URL` is already exported (dotenv doesn't override it).
    - PgBouncer runs in transaction mode (no session state). `critter_dev` has `statement_timeout = 60s` (`deploy/db/dev-role.sql`), and the dev copy shares its Postgres with the live game, so long reads take a bound (`content -- ranges` uses 15 min, `scripts/content.ts:158–160`), never 0.
    - Runbook step 1 drops `phaser_june_dev`, which wipes `ref`.
    - The established guard is `trace -- load --target`, which asserts the database and role inside the transaction (`trace-range.ts:256–268`).
12. **Licences.**
    - The AVONET paper (10.1111/ele.13898) is CC BY 4.0 (Crossref, `vor`), but that covers the article. The figshare item's `license` is null, so the workbook's own terms are unverified (Astra).
    - The BirdLife readme links its terms, which forbid redistribution. The eBird API terms aren't checked yet. The repo is public, so no rows are committed.
    - No screen shows a trait's source, and traits need no `citations.json` entry (`docs/CONTENT_SOURCES.md:145`, `CONTEXT.md` "Source"). The game credits data that isn't content on the Journal's credit line (`JournalSheet.tsx:102`) and the site's Terms page (`src/site/pages/Terms.tsx:24–25`), both out of Scope here.
13. **BirdLife factsheet.** It returns 200: a 564 KB Next.js page. Its RSC payload (`self.__next_f`) already holds the "Habitat and ecology" text; the tables load later by script. Chrome on this VPS runs `--no-sandbox` (`~/.local/bin/chrome-nosandbox`) as a user with sudo and live credentials, so remote pages are never rendered (D9).
14. **Carried over from the foundations mission** (`SHAPEFILE_BEST_PRACTICES.md`, "Bird-specific notes"): when a traced map and the Red List page disagree on countries, which wins is Danby's decision, "for `cc-birds-list` to put to him before the first bird" (D14).
15. **Fine as is, no change needed.** `schema-check.sql` covers only `public`, `oneearth` and `natural_earth`, so `ref` adds no drift. `db/schema.sql` lists only the app's objects, so `ref` stays out of it. `content_sources` is joined only by key (`cluePool.ts:19–22`), so new `sources.json` keys need no content build. Tests already import `scripts/` (`tests/trace/*`). `AVES` is handled by `places.ts`, `speciesInfo.ts` and `travelOf`. The live Postgres is 17.5 (`docs/DATABASE_SCHEMA.md`), so `UNIQUE NULLS NOT DISTINCT` is available.
16. **Disk:** 1.3 GB free at 07:45 UTC. The downloads below come to about 25 MB.

### Target design

**D1 · Data files** (outside git, under `/srv/critter-ai/agent-state/data/birds/`). Each download goes in its own new folder with a `README.txt` (URL, UTC date, md5 and size, licence link). Downloaded files are data only and are never executed.
- `birdlife-datazone-2026-12-05.csv`: already there.
- `avonet/avonet-supplementary-1.xlsx`, from `https://ndownloader.figshare.com/files/34480856`. Its md5 must equal the one above.
- `ebird/ebird-taxonomy-2021.csv` and `ebird/ebird-taxonomy-2026.csv`, from `https://api.ebird.org/v2/ref/taxonomy/ebird?fmt=csv&cat=species&version=<v>`. Version 2021 is the crosswalk's eBird; 2026 is pinned rather than "latest", so the load can be repeated.
- `ELEData.zip` isn't downloaded: the one xlsx holds both sheets the loader needs.
- `$A/licences.md` is written before the load (D9).

**D2 · Loader.** `scripts/bird-ref.ts` does the I/O; the pure code is in `scripts/birdRef/`, as with `trace-range.ts` and `scripts/trace/`.
- Run, inside the D4 subshell: `node scripts/run-typescript.mjs scripts/bird-ref.ts load <data dir> --target phaser_june_dev`.
- No npm script and no dependency. `package.json` is in Scope only for a dependency, and the balance bot runs the same way.
- File names inside `<data dir>` are constants in the script; a newer BirdLife file means changing one line.
- Pure modules (queries only; each throws with file, row and column):
  - `csv.ts` · `parseCsv(text): string[][]`: RFC 4180. Strips a leading BOM, handles quoted commas, quotes and newlines, CRLF or LF, keeps empty fields, ignores a final newline. Throws on an unterminated quote or a stray quote.
  - `xlsx.ts` · `readSheet(file: Buffer, sheet: string): string[][]`, only what this file holds (Fable checked):
    - Zip: the end-of-central-directory record, the central directory, then each entry's local header. Method 8 only (`inflateRawSync`), each entry's CRC checked with `zlib.crc32`. Refuses zip64, encrypted entries and any other method. Inflates only the entries it needs: the 91 MB raw-data sheet is never touched.
    - Sheet: found by **name** through `xl/workbook.xml` and its `.rels`. Shared strings, plain `<t>` and rich `<r><t>`. Cells are shared strings (`t="s"`) or numbers (no `t`, or `t="n"`), each placed by its `r` column (sparse cells are `''`); any other cell type throws, naming the cell. Decodes the five XML entities and numeric character references.
  - `tables.ts` · `birdlifeRows`, `avonetRows`, `crosswalkRows`, `ebirdRows(rows, version)`:
    - Required headers are found by name; extra columns are ignored.
    - `'NA'` and `''` become `null`.
    - eBird: `taxon_order` ← `ORDER` (never `TAXON_ORDER`, a sort number); `extinct` ← `true` → true, blank → false.
    - Match types are kept verbatim.
    - It throws on a non-number in a numeric column, a BirdLife boolean other than `True`/`False`, an eBird `EXTINCT` other than `true` or blank, an unknown RL category, a duplicate key, a crosswalk row with both names null, or an eBird category other than `species`.
  - `guard.ts` · `refusal({ db, role }): string | null`: null only for `phaser_june_dev` as `critter_dev`; otherwise the message `Refused: … Nothing was written.`
- `load`:
  1. Before anything else it refuses unless `DATABASE_URL` is exported, so `connect()` can't fall back to `.env.local`, and unless `--target` is `phaser_june_dev`.
  2. Parse all four files before connecting, so a bad file fails before any database work.
  3. One transaction:
     - first, `refusal()` on `current_database()` and `current_user` (D4);
     - `CREATE SCHEMA IF NOT EXISTS ref`;
     - for each of the loader's four tables: `DROP TABLE IF EXISTS ref.<t>` with no `CASCADE`, so an object anywhere that depends on it aborts the whole load; `CREATE TABLE`; `COMMENT` (its file, source, licence and "loaded by scripts/bird-ref.ts; never read by the app, build or tests"); then one `INSERT INTO ref.<t> SELECT * FROM json_populate_recordset(NULL::ref.<t>, $1::json)`, the shape `scripts/content.ts:33–36` uses. Each statement stays well under 60 s.
  4. Print the database, the role and one count per table.
- It is idempotent: a second run rebuilds the same four tables with the same counts. It touches nothing else in `ref` or elsewhere.

**D3 · Schema `ref`.** Tables only, with only the columns that choosing birds needs. There are no views, because a `ref` view over `public` objects would block the build-then-swap view rebuilds (proposal 06).

| Table | Columns | Keys |
|---|---|---|
| `birdlife_checklist` | sis_id int, scientific_name, common_name, family_en, rl_category, pe, pew, seabird bool, migratory_status (null when blank) | PK sis_id; UNIQUE scientific_name |
| `avonet_birdlife` | species, family, taxon_order, mass_g, mass_source, inference, traits_inferred, beak_culmen_mm, tarsus_mm, tail_mm, habitat, habitat_density, migration smallint, trophic_level, trophic_niche, primary_lifestyle, centroid_lat, centroid_lon, range_km2 (numbers `real`, null for NA) | PK species |
| `avonet_crosswalk` | birdlife_name, ebird_name (each null for NA), match_type | UNIQUE NULLS NOT DISTINCT (birdlife_name, ebird_name); CHECK one not null |
| `ebird_taxonomy` | version text, species_code, scientific_name, common_name, taxon_order (from `ORDER`), family_sci_name, extinct bool | PK (version, species_code); UNIQUE (version, scientific_name) |

Expected rows: 11,185 / 11,009 / 11,352 / 10,824 (2021) + 11,201 (2026). The three bill, leg and tail lengths only suggest candidate signs; a sign still needs a source's words. AVONET's eBird-taxonomy sheet (`ref.avonet_ebird` in the brief's example) isn't loaded: nothing in D5–D13 reads it (Decisions).

**D4 · Guard.**
- **Shell:** the brief's dev-copy subshell. Load `critter-connect.env.local.dev-copy` with `|| exit 1`, then `[ "$(./scripts/db -tA -F/ -c 'select current_user, current_database()')" = critter_dev/phaser_june_dev ]`. Every database command of this mission runs inside it.
- **Loader:** D2 step 1 (exported `DATABASE_URL`, `--target phaser_june_dev`) before connecting, then `refusal()` as the transaction's first statement. This is the real guard, since `connect()` falls back to live.
- **Refusal proof, on dev only:**
  - test G (`tests/birdRef/`): `refusal` for the right pair, a wrong database, a wrong role and both;
  - two runs inside the guard that refuse before connecting and write nothing: `--target phaser_june`, and `env -u DATABASE_URL`.
  - No run with the live read-only file (Decisions).
- Never `.env.local`.

**D5 · Clean pool.** One read-only SQL file, `docs/research/birds-candidates.sql` (`BEGIN TRANSACTION READ ONLY` with `SET LOCAL statement_timeout = '15min'`), is the single place the rule lives. A bird is in the pool when all of the following hold:
- **Joins:** BirdLife name = AVONET `species` = crosswalk `birdlife_name`, with `match_type = '1BL to 1eBird'` exactly. Neither name appears on any other crosswalk row.
- **eBird code unchanged:** the crosswalk's eBird name → the 2021 code → the same code in 2026 with the same scientific name.
- **Genus unchanged since 2019, both ways:** no non-EX BirdLife-2026 species in the genus is missing from AVONET (a split, rename or new species), and no AVONET species in the genus is missing from BirdLife 2026 (a lump or move). Either way AVONET's row may describe another concept. The first half alone drops 201 genera.
- **Resident:** `migratory_status = 'Not a migrant'` and AVONET `migration = 1`.
- **Not seabirds:** not `seabird` (BirdLife's own definition) and AVONET `habitat <> 'Marine'`.
- **Status:** not EX, EW or DD (DD accounts are too thin); not `pe` or `pew`.
- **Measured mass:** `mass_source` is `Dunning`, `Updated_literature` or `Updated_live.sample`, and `traits_inferred` doesn't name body mass. Centroid not null.

The rough pool was about 5,126 birds across 31 AVONET orders and 201 families, before the last two rules; the real count comes from `ref`.

**D6 · Continent and anchor country.**
- **Pool (a shortlist aid):** a bird belongs to the continent whose `clue_match_places.outline` covers its AVONET centroid; else to the nearest outline within 2° (coastal and island centroids can fall in the sea); else to none. The pool CSV also gives `centroid_country`, the `natural_earth.countries` code that holds the centroid (null at sea). Rough pool sizes: South America ~1,900, Africa ~1,000, Asia ~1,000, Oceania ~640, North America ~500.
- **Anchors:** the codes in the 78's `range.countries` (finding 2), grouped by continent through `regions.ts`. Each is already held by 2 or more profiles, so a bird holding one keeps it. The dealer check (D7) prints them.
- **Rule for every pick and alternate:**
  - its Country Occurrence list (extant, native, resident), read through D9's IUCN or BirdLife route, else an account that names its countries (quoted), is mapped to the game's country codes (`regions.ts`; Indonesia east of Lydekker's Line is `IDP`, as in `COUNTRY_SHAPES_CTE`);
  - it must include an anchor of the bird's continent where the bird's core range lies: the centroid falls in it, or the account names it as the main range;
  - failing that, a country shared by two picks of that continent, recorded as a linked pair, so swapping one re-checks the other;
  - the bird's continent is its anchor's. Its other countries go in the CSV, since a bird with an anchor on two continents plays on both; birds of one continent are preferred;
  - a pick without a readable list or an anchor is swapped.
- The game's share rule (≥5% of the range or ≥5,000 km²) is confirmed only once a range is traced (D7 step 7, and the bird missions' `content -- ranges`).

**D7 · Picking and sets** (5 continents × 2 sets of 3 = 30, plus 1 alternate per set).
1. **Shortlist** about 12 per continent from the pool, spanning at least 4 orders, preferring an anchor `centroid_country`. Prefer an AVONET range of 10,000–3,000,000 km², because the foundations tracer refused an inland frame and a continent-scale South American map. Avoid centroids with |lon| > 170°, because antimeridian maps are refused by design. North America: at least 3 of its 6 with an All About Birds capture (that route covers the USA and Canada only), unless the anchors or the dealer check rule them out; then the doc says why.
2. **Check each shortlisted bird** and record what came back:
   - a free account: Wikipedia API (article with references), ADW (`curl` 200), All About Birds via Wayback CDX, the BirdLife factsheet (static, D9);
   - a Commons photo: the search API, licence in {PD, CC0, CC BY, CC BY-SA}, and the 500 px thumbnail looked at to confirm a live bird of that species;
   - its Country Occurrence and anchor (D6).

   Skip any bird whose question traits would need a paywalled source.
3. **Sets:** 3 birds that share a size band (AVONET mass, the bands of D13), or failing that a diet hint, and differ on 1 or 2 question traits stated in their accounts, or on a sign. At least one set per continent shares both band and diet hint.
   - Diet hints (from AVONET `trophic_niche`, never a source): invertivore → insects; vertivore, aquatic predator or scavenger → meat; frugivore, granivore, nectarivore or herbivore → plants or mixed; omnivore → mixed.
   - Trees hint: `primary_lifestyle`, never evidence.
4. **Continent checks**, on D10's Red List order and family: at least 3 orders among the 6, and at most 2 birds of one family.
5. **Dealer check** (`$A/tools/dealer-check.ts`, output `$A/dealer-check.txt`). A round deals mostly the continent's other animals: `pickSuspectSet` puts relatives first and needs a clue deck that tells the set apart (`animalBoard.ts:214–226`). Pairwise differences don't prove that, so the dealer decides.
   - Input: the 78's profiles (`readProfiles`), plus `$A/birds-draft.json`, one synthetic `AnimalProfile` per pick and alternate. Each holds only what its accounts document (traits, signs on hand-written clues), D10's taxonomy, and its anchors as `range.countries`.
   - Through `animalsFromProfiles`, `makeBook` and `poolFor`, for each bird on its continent and in world play: `pickSuspectSet(book, pool, bird, ANIMAL_RULES, place)`, `dealClues` for that set, and `witnessNotes` with the bird as mystery. It prints the anchors, then each bird's set, deck and notes.
   - Pass: every pick deals a set on its continent; a pick that can't is swapped for its alternate.
   - The doc's split column cites only questions in a dealt deck and signs in dealt witness notes.
   - Run: bundled with the repo's esbuild (`node_modules/.bin/esbuild <tool> --bundle --platform=node --outfile=<tmp>.cjs`) and run with `node` from the repo root. It reads no database. It's mission research, so it stays in `$A/tools/`, out of the repo.
6. **Each bird's Red List URL:** the latest assessment id from Crossref (the existing route) gives `https://www.iucnredlist.org/species/<SIS>/<assessment>`.
7. **Tracer check:** if Danby has put any list bird's PNG in `iucn-maps/` by then, trace it on dev and swap the bird if the tracer refuses it. Every pick and alternate gets a tracer-risk note in the CSV (small inland range, continent-scale range, near the antimeridian).

**D8 · Outputs.**
- `$A/birds-pool.csv`: the D5/D6 pool, from `--csv` on the SQL file.
- `$A/birds-candidates.csv`: the brief's full row plus the alternates, set id, continent, mass source, AVONET and eBird order and family beside the Red List's, account routes found, Country Occurrence route and countries, anchor or linked pair, tracer risk, the dealer result, and the split.
- `$A/dealer-check.txt` (D7 step 5).
- `docs/research/birds-candidates.md` (committed) holds:
  - the method and criteria, pointing to the SQL file;
  - per continent and set: BirdLife and eBird common names, Latin name, SIS ID, Red List URL, eBird code, order and family, size band, anchor country, Commons file URL, and in words what the set shares and what splits each bird (dealt questions or signs);
  - the size-band finding (aggregates only).

  No mass, trophic, lifestyle, category or other BirdLife or AVONET cell values: those stay in the CSV.

**D9 · Source rules and trials** (`docs/CONTENT_SOURCES.md`, a new `## Birds` section).
- **Table 1, what each trait means for a bird:**
  - **size:** a measured mean mass against the bands. AVONET's only when its `mass_source` is measured (D5) and `$A/licences.md` found terms for the workbook's data that allow it; otherwise a tier-2 account's stated mass. Within ±10% of an edge (90–110 g, 1.8–2.2 kg, 27–33 kg), a second tier-2 source must agree on the band; otherwise leave size out.
  - **young:** the clutch. Use the usual clutch the source names; else the midpoint of its range; a midpoint of exactly 2.5 is left out. Bands: 1–2 `one`, 3–10 `few`, >10 `many`, as the 78 do (tiger "1 to 7" → few).
  - **birth:** always `eggs`; **covering:** always `feathers`. Both cite the account used for `young`.
  - **lifespan:** the longest known, banding and zoo records included.
  - **diet:** the existing order. A fruit-, seed- or nectar-eater that any source says also takes insects is `mixed`. AVONET's trophic niche is never a source: its 60%/70% thresholds don't match the rule.
  - **activity, social and trees:** unchanged. `trees` keeps line 69, and AVONET's "Insessorial" isn't evidence.
  - **Signs:** finding 8's two lists (reusable as written; not for birds, with the reason). Existing signs are never reworded here: their witness sentences are the 78's text (Out).
- **Table 2, trait → source key (tier) → route from the VPS → citation form → trial result.** Candidate routes to try:

  | Trait(s) | Key (tier) | Route |
  |---|---|---|
  | size | `literature` (2), AVONET | `ref.avonet_birdlife.mass_g`, measured rows only, if its data terms allow; the trait's `url` `https://doi.org/10.1111/ele.13898`. A trait needs no `citations.json` entry |
  | Red List items, taxonomy, Country Occurrence | `iucn` (1) | the existing Wayback and Crossref routes |
  | the same plus ecology text | new `birdlife` (1, the Red List Authority for birds) | static only: `curl` the factsheet and read its RSC payload; a JSON endpoint only when its URL is in that static text, fetched with `curl`. Never rendered: no headless Chrome or `scripts/cdp.mjs` on remote pages. What only the script-loaded tables hold is "not reachable" on this route |
  | diet, activity, social, trees, young, lifespan | `adw` (2) | existing route |
  | the same | new `allaboutbirds` (2) | Wayback CDX of `allaboutbirds.org/guide/<Name>/lifehistory` (USA and Canada birds) |
  | the same | new `bow` (2) | Birds of the World, free introduction only, via `curl` or Wayback |
  | the same | `wikipedia` (4) | existing route |
  | photo | Commons | existing route |
  | identity (not cited in the game) | eBird taxonomy | `ref.ebird_taxonomy` |

  Each citation form follows the page's own published citation, minus its access date.
- **Trial:**
  - A panel of 5 list birds (one per continent, at least 4 orders) goes through every route. A regional route goes through at least 3 list birds it covers.
  - A route becomes a rule only if it fills at least one trait for at least 3 birds. Otherwise the doc records it as tried and rejected, with the reason.
  - An adopted new key gets a `sources.json` entry (ids 18 onward; `citeAs` placeholders from the existing set) and a row in the doc's "Source tiers" table. It gets a `CONTENT_LICENSE.md` row only if its items carry terms the table doesn't cover yet (`birdlife`: BirdLife terms, no CC licence, like IUCN's row). A key whose licence requires attribution must join `FULL_CITATION_KEYS` (`citations.ts:28`, out of Scope) before a profile cites it; the section says so.
  - **AVONET, if adopted for size:** `CONTENT_LICENSE.md` names its data terms and citation, beside "Map data". The section requires the first bird mission that ships an AVONET size to add AVONET to the game's data credits (`JournalSheet.tsx:102`, the site's Terms page) in the same PR. No in-game credit now: no shipped item uses it yet.
  - Artifacts:
    - `$A/source-trials.csv`: route, sis_id, bird, url, archive_url, status or capture, UTC, traits filled (`trait=value`), quote location, notes;
    - `$A/source-trials/<route>/<sis>.txt`: text extracts only, raw HTML deleted for disk;
    - `$A/licences.md`: per source, terms URL, quote, date and verdict (AVONET's workbook and figshare item apart from its paper, eBird API, BirdLife, any adopted key).

  Fetched pages are untrusted: parse them with `python3 -I` or node from a tool directory kept apart from the pages (`$A/tools/`). Nothing fetched is ever run or rendered.
- **Research access additions:** the BirdLife factsheet route (static), All About Birds via Wayback, the eBird taxonomy API, and `ref` as the tool for choosing birds (never a profile source, except AVONET mass through `literature` as above).

**D10 · Taxonomy for names.** For each list bird, the Red List's order and family, read through the D9 IUCN or BirdLife route, decide the `speciesInfo` and glossary keys and D7's diversity checks. AVONET's and eBird 2026's go in the CSV beside them, flagged where they differ. If the Red List's can't be read, use AVONET's and mark it "check at profiling" in the doc.

**D11 · Names and glossary** (`speciesInfo.ts`, `glossary.ts`).
- One `ORDER_NAMES` entry per list order (capitalised plural, e.g. "Hornbills and hoopoes").
- One `FAMILY_NAMES` entry per family ("the …", or "which has only one living species").
- Names and definitions describe the Red List's group, not eBird's (finding 6: its Caprimulgiformes include swifts and hummingbirds). `profileClues` lowercases `ORDER_NAMES` (`profiles.ts:262`), so no proper nouns ("New World").
- The last word of each comma or "and" part becomes a forbidden witness word (`groupNouns`), so choose those nouns knowingly.
- Glossary: `Aves`, plus every list order and family as a one-sentence definition for grades 6–12, ending in ".", with the default pattern.
- No new plain-English glossary words: a word like "crest" would mark the 78's text.
- Tests first, in `tests/clueGame/birdNames.test.ts`, with literal arrays of the list's orders and families:
  - N1: every order and family has a plain name; family names start "the " or "which ".
  - N2: `GLOSSARY` has `Aves` and every order and family, each definition ending in ".".
  - N3: `profileClues` for a synthetic bird gives "It belongs to the <plain> (order X)." and "Its family is X, <plain>.".
  - N4: `taxonomyLine` gives "Bird · <Plain order> · <Family> family".
  - N5: no new glossary pattern matches any of the 78's clue or fact text (`contentPool` clues and facts: `GlossaryText` renders both).

**D12 · Signs** (`signs.ts`).
- **Reuse** an existing sign only when its `meaning`, `witness`, `implies` and `denies` all hold for every list bird that would hold it (finding 8 lists today's verdicts). Never reword one.
- **Add** one only when the dealer check deals it as a witness note (2 or more holders in a dealt set, not all) for at least one list bird. A set that needs a "not for birds" sign uses another splitter or another bird.
- Every new entry has:
  - `category`;
  - `meaning`: what counts and what doesn't;
  - `witness`: true of every holder, other words than the label, and no group or place noun (not "bird", nor any D11 noun). `null` only with a comment saying why;
  - `implies`/`denies`: only what the meaning entails. A feather feature implies `covering:feathers`. Use `class:aves` only when the meaning is bird-only, as `flightless` is. A bill feature implies nothing, since turtles and the platypus have beaks.
- Tests first, in `tests/clueGame/birdSigns.test.ts` plus A1:
  - S1: A1's active count updated (202 + n), and `signTableProblems` clean.
  - S2: every sign the candidates doc gives a list bird, new or reused, on a synthetic profile of that bird (its name, Latin name, order and family, Aves, feathers, eggs, its anchor countries) gives `signProblems` `[]` and `witnessNameProblems` `[]`.
  - S3: each feather sign on a fur-covered mammal is flagged.
  - S4: each new `implies` edge closes through `heldSigns`.
- Order: D11 lands first, so S2 checks against the real bird nouns. The dealer check runs again once the new signs are in `signs.ts` (an unknown sign throws at load, `questionMatchContent.ts:160`); a new sign it never deals is taken out again.

**D13 · Size-band finding** (`$A/size-bands.sql`, run read-only with `SET LOCAL statement_timeout = '15min'`, output `$A/size-bands.txt`, aggregates only). The bands: `<100` tiny, `≤2000` small, `≤30000` medium, `≤300000` large, else huge (`profiles.ts:160–164`).
- For the list: how many of the 10 sets size splits (two or more bands among the 3); each continent's distinct bands; the share of the 15 pairs per continent that differ in band.
- For the pool (measured masses, D5), per continent: the band counts, and the chance that two random birds differ in band (`1 − Σp²`). Compare with the 78 (their `size:` tags per place on dev).
- The list's sets were chosen to share a band (D7), so the list understates how often size splits; the Summary says so and leans on the pool figure.
- One comparison scheme, extra edges at 30 g and 500 g, shown only as evidence. The bands don't change.
- From the dealt decks and notes: which traits and signs carry the deduction (counts).
- The Summary states the verdict. If it recommends a band change, a handoff decision item carries the evidence.

**D14 · Handoff** (next free numbers; H27 is the last now).
- **H28 · Download the list's Red List range maps.**
  - Blocks: the first bird mission's tracing.
  - Steps: open each Red List URL (the 30 picks and 10 alternates, grouped by continent, alternates marked); "Download distribution map"; keep the name `distribution-map-T<SIS>A<assessment>.png`; then `scp distribution-map-T*.png critter-ai@170.9.239.99:/srv/critter-ai/agent-state/data/birds/iucn-maps/`.
  - Reply: "done", or the URLs that failed.
- **H29 · Traced bird ranges: map or Red List page, which wins on countries?**
  - Blocks: the bird missions' country clues.
  - Options: map minus `notPresent` (as for mammals), page only, or their intersection.
- **H30**, only if D13 recommends a band change.
- Titles carry no values. The Summary's continent order weighs each continent's tracer risks.

**D15 · Docs.**
- `docs/DATABASE_ACCESS.md`:
  - a "Reference data (`ref`)" subsection under "The dev copy": what it is, the files, the guarded reload command (dev-copy `DATABASE_URL` exported), "a refresh (Runbook 1) wipes it: reload after step 2", dev only, nothing reads it;
  - a row in "Choose the route".
- `AGENTS.md`: one line under Where Things Live → Content (the loader and the candidates doc).
- `CONTEXT.md` unchanged: no new domain term.

### Step outline (for the planner) and verification

1. Downloads (D1) and licence checks (`$A/licences.md`, AVONET's data terms apart from the paper's).
2. Loader tests (C, X, F, G below), then the loader; then typecheck, lint and test.
3. Load on dev twice under the guard (`$A/ref-load.txt`: counts equal), and the two refusal runs (D4).
4. `DATABASE_ACCESS.md` and `AGENTS.md`.
5. Pool SQL (`$A/birds-pool.csv`), shortlist, account, photo and Country Occurrence checks, anchors.
6. Route trials and per-bird Red List URL and taxonomy.
7. Draft sets and alternates; dealer check (existing signs); swaps.
8. `CONTENT_SOURCES.md` birds section and Source tiers rows, `sources.json` and `CONTENT_LICENSE.md`.
9. Names (N tests first).
10. Signs (S tests first); dealer check again; drop any new sign it doesn't deal.
11. Candidates doc and full CSV.
12. Size-band finding.
13. Handoff items.
14. Final verification.

Loader tests (`tests/birdRef/`, written first, failure modes listed at the top as in `tests/trace/load.test.ts`):
- **C (csv):** BOM; quoted comma, quote and newline; CRLF and LF; empty fields; a final newline; an unterminated or stray quote throws.
- **X (xlsx, from a zip the test builds with `deflateRawSync` + `crc32`):** sheet chosen by name, not by order (a name with a space and an en dash); plain and rich shared strings; entities; `s` and number cells; sparse cells up to column AK; it refuses a missing sheet, a stored or other non-8 method, the encrypted flag, zip64 markers, a bad CRC, a missing EOCD, and a `str`, `inlineStr` or `b` cell.
- **F (tables):** a missing required header is named; duplicate SIS ID or species; a bad BirdLife boolean or category; `'NA'` → null; non-numeric mass; crosswalk `NA`/`NA`; an eBird non-species row; a duplicate code per version; eBird `taxon_order` read from `ORDER`, not `TAXON_ORDER`; `EXTINCT` `true` and blank, and any other value throws.
- **G (guard):** `refusal` for the right pair, a wrong database, a wrong role, both.

**Verification:**
- `npm run typecheck`, `npm run lint`, `npm test`.
- `npm run e2e:fresh` under the guard with `CHROME_PATH=$HOME/.local/bin/chrome-nosandbox`.
- The bot output `cmp` byte-identical to `balance-before.txt`.
- `git diff --stat origin/main` limited to: `AGENTS.md`, `CONTENT_LICENSE.md`, `db/content/sources.json`, `docs/CONTENT_SOURCES.md`, `docs/DATABASE_ACCESS.md`, `docs/research/birds-candidates.{md,sql}`, `src/clueGame/{signs,glossary,speciesInfo}.ts`, `scripts/bird-ref.ts`, `scripts/birdRef/*`, `tests/**`, `plans/2026-12-06-cc-birds-list.md`.
- `rg -n '\bref\.' src scripts tests` hits only `scripts/bird-ref.ts` and `docs/`.
- `ref-load.txt` shows two equal runs and the two refusals.
- `dealer-check.txt`: every pick deals a set on its continent.
- Every artifact listed in the Definition of done exists in `$A`.

### Rejected alternatives

- **xlsx dependency** (SheetJS on npm is stuck at 0.18.5 with known advisories; exceljs pulls in a large tree): a network install, for two sheets of one file. The repo already reads dBASE by hand.
- **`ELEData.zip` CSVs:** they have no crosswalk, so the xlsx is still needed. That's two files and two provenances for nothing.
- **A name-equality join without the crosswalk:** it accepts eBird lumps (1,129 many-to-1 rows).
- **eBird region lists for continents:** they need an API key. BirdLife country lists exist only per bird, so they confirm picks (D6), not build the pool.
- **Natural Earth countries through `COUNTRY_SHAPES_CTE` for the pool's continents:** heavier, and it includes continents the game doesn't open. `clue_match_places` is the game's own answer; countries matter only per pick (D6).
- **`DROP SCHEMA ref CASCADE`:** it would also drop dependents outside `ref`. Dropping the four owned tables without `CASCADE` fails loud instead.
- **`ref` views, or an upsert loader:** views would make `public` view rebuilds depend on `ref`; dropping and recreating the four tables is simpler and exact.
- **Bind-parameter batches:** the repo's `json_populate_recordset` shape is one statement per table.
- **A refusal run with the live read-only file:** every database command must use the dev-copy guard; test G and the dev refusals cover it.
- **Rendering BirdLife pages in headless Chrome:** Chrome here runs without a sandbox as a user with sudo and live credentials.
- **A hand-made 6×6 "differs on" matrix:** it shows pairs differ, not that a deck deals (`pickSuspectSet` decides).
- **Rewording existing signs' witness sentences for birds:** it changes the 78's notes (Out).
- **An in-game AVONET credit now:** no shipped item uses AVONET yet, and the credit surfaces are out of Scope; the first bird mission that ships one adds it.
- **Loading `ref.avonet_ebird`:** nothing reads it; the crosswalk and the eBird API give the eBird side.
- **A `candidates` command in the loader, or committing the pool CSV:** the selection is SQL plus judgment, and the rows can't be committed.
- **AVONET trophic level or lifestyle as the `diet`/`trees` source:** their thresholds and classes don't match the game's rules.
- **Glossary terms for families derived automatically from `FAMILY_NAMES`:** that would change the 78's display.
- **Bird emoji per order:** not asked; `CLASS_EMOJI.AVES` 🐦 already covers it.

## Architecture review (Fable)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **AVONET mass isn't always that bird's own (D3, D5, D9).** Checked in the xlsx (md5 as D1; temp copy deleted), sheet `AVONET1_BirdLife`:
   - `Mass.Source` is measured for 9,258 rows (`Dunning` 8,543, `Updated_literature` 670, `Updated_live.sample` 45). The other 1,751 (16%) are `DataFromSplit` 917 (the parent's mass from before a split), `Inferred` 353, `EltonTraits_GenAvg` 293 (genus average), `EltonTraits_Model` 179 and `EltonTraits_Other` 9. `Traits.inferred` names Body Mass on at least 335 rows.
   - `Mass` is never `NA`, so D5's "mass not null" filters nothing.
   - D3 drops these columns, and D9 makes AVONET mass the cited tier-2 source of a profile's `size`. A genus average or modelled mass cited as the bird's own breaks "Leave a trait out rather than guess".
   - Fix: load `mass_source`, `inference` and `traits_inferred`. D5 keeps only the three measured sources. D9 lets `size` cite AVONET only for those. The CSV shows the mass source.
2. **`ref.ebird_taxonomy` is mapped from wrong facts (D2, D3).** Checked on the API, versions 2021 and 2026:
   - The CSV has both `TAXON_ORDER`, a sort number ("2.0"), and `ORDER`, the Latin order. "Headers found by name" into a column `taxon_order` stores the sort number as the order that finding 4 and D10 compare.
   - `EXTINCT` is `true` or blank, never `True`/`False`. As written, live birds load as null and the load throws on the first `true`.
   - Fix: `taxon_order` ← `ORDER` (ignore `TAXON_ORDER`); `extinct` ← `true` / blank = false; test F covers both.

MISSED:
1. D5 and D13 set `statement_timeout = 0`. The dev copy is on the Postgres that serves the live game (`scripts/content.ts:158`), and D6 joins about 5,000 points to 5 continent multipolygons plus a nearest search. Set a bound (`content -- ranges` uses 15 min), not 0.
2. The "Source tiers" table in `docs/CONTENT_SOURCES.md` (lines 13–18) lists every key. Adopted keys go there too, not only under `## Birds`.
3. The brief names `ref.avonet_ebird` as an example. The design doesn't load it, and nothing needs it: record that under Decisions.
4. Small facts, no design effect: the crosswalk has 12 rows with one `NA` name (the "Newly described species"), not 3, and one `1BL to many ebird` in lower case. The heading says D1–D14; there are 15.

SHOULD-CONSIDER:
1. H28: add the 10 alternates' URLs, and give each bird a tracer-risk note in the CSV (small inland range, continent-scale range). The foundations tracer placed 4 of 6 maps, so one alternate per set may not cover refusals. The Summary's "which continents first" needs the same note.
2. All About Birds covers US and Canada birds only. Make "at least 3 of North America's 6 have an All About Birds capture" a shortlist rule. Otherwise D9's 3-bird rule rejects the brief's named route because of the list's makeup.
3. D11: the plain order name and glossary line must describe the Red List's group, not eBird's (per finding 4, Caprimulgiformes with swifts and hummingbirds; Struthioniformes with tinamous, cassowaries and rheas). `profileClues` lowercases `ORDER_NAMES` (`profiles.ts:262`), so avoid proper nouns ("New World").
4. S2: also run `witnessNameProblems` on the existing signs the candidates doc gives each list bird. No bird profile exists yet, so nothing else checks their sentences against the new D11 nouns.
5. Loader, simpler:
   - The two sheets hold only `s` and numeric cells, in deflated entries (checked). Read those and throw on any other cell type, rather than build and test `inlineStr`, `str` and `b`.
   - Insert with the repo's `json_populate_recordset` shape (`scripts/content.ts:33–36`), one statement per table, rather than bind-parameter batches.
   - Test the guard's decision as a pure function. The refusal run against live then isn't needed. If it's kept, record it under Decisions, because the Definition of done says every database command uses the dev-copy guard.

## Architecture review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. **D2–D3 — Correct the eBird import contract.** Read the Latin order from `ORDER`. `TAXON_ORDER` is a sort number. Parse `EXTINCT` as lowercase `true` or blank. The proposed parser would reject the pinned input.
2. **D3/D5/D9 — Preserve mass provenance.** AVONET includes genus averages, model estimates, and masses inherited after taxonomic splits. Keep the provenance fields and require a species-level measurement or independent source before assigning a size band. Verify the workbook’s licence separately from the paper’s before recording CC BY 4.0 for the data.
3. **D6 — Require evidence of residence for every final pick.** A centroid near a simplified outline can assign an island bird to the wrong continent. Confirm residency from a locality-specific source, apply the game’s territory splits, and replace unresolved picks.
4. **D7/D12 — Validate proposed sets with the existing dealer.** Pairwise differences can all be documented while no playable deck exists. The dealer needs questions every suspect can answer and distinct clue faces. Run `pickSuspectSet` for each proposed bird using the documented traits. Count a sign as a witness clue only when `witnessNotes` can deal it.
5. **D2/D4 — Confine reloads to the four owned tables.** `DROP SCHEMA ref CASCADE` can delete dependent objects outside `ref`. Replace only the loader’s tables in one transaction and let unexpected dependencies abort it. Require an exported dev-copy connection before connecting. Exercise guard refusal on dev to honor the brief’s database rule.

SHOULD-CONSIDER:

1. D5’s genus check catches additions but misses a lump that removes a former species while retaining the survivor’s name. Check taxonomic history for the final picks.
2. D7 prefers same-band sets, which biases D13’s estimate of how often size helps. Report that selection effect alongside the pool comparison.
3. Review basis was `agent/cc-birds-list` at `cdb7d395`. Remote freshness is unverified because the read-only checkout blocked fetch.

## Architecture review (Gemini)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:
1. **D6/D7 — Require shared-country coverage (`HAVING count(*) >= 2`) so picks actually enter continent rounds and open Oceania.** `RANGES_SQL` ([scripts/content.ts:67-74](file:///srv/critter-ai/worktrees/cc-birds-list/scripts/content.ts#L67-L74)) drops any country held by fewer than 2 profiles, and `buildAnimal` ([src/clueGame/questionMatchContent.ts:130-138](file:///srv/critter-ai/worktrees/cc-birds-list/src/clueGame/questionMatchContent.ts#L130-L138)) derives `animal.continents` solely from `presentCountries` (`03-darwins-frog.json`, `45-livingstones-flying-fox.json`, `49-hispaniolan-solenodon.json` already have `countries: []`). In contrast, `clue_match_places` ([db/schema.sql:261-274](file:///srv/critter-ai/worktrees/cc-birds-list/db/schema.sql#L261-L274)) groups by continent without a per-country `>= 2` filter. Because D6/D7 ([plans/2026-12-06-cc-birds-list.md:223-242](file:///srv/critter-ai/worktrees/cc-birds-list/plans/2026-12-06-cc-birds-list.md#L223-L242)) screen only by continent outline, any single-country endemic whose country has no second game animal (e.g., `NZL`, `NCL`, `FJI`, `CUB`, `JAM`, all currently at 0 in the 78) will get `continents: []` and be excluded from `poolFor` ([src/clueGame/questionMatch.ts:165-167](file:///srv/critter-ai/worktrees/cc-birds-list/src/clueGame/questionMatch.ts#L165-L167)). For Oceania (currently 7 animals across `AUS`, `PNG`, `IDP` only), even two such picks cause the globe to open Oceania at 13 ([src/components/globe/PlaceCard.tsx:16](file:///srv/critter-ai/worktrees/cc-birds-list/src/components/globe/PlaceCard.tsx#L16)) while `/explore` sees `< MIN_PLACE_ANIMALS` (`12`, [src/clueGame/places.ts:36](file:///srv/critter-ai/worktrees/cc-birds-list/src/clueGame/places.ts#L36)) and silently falls back to world play ([src/components/animalBoard/useAnimalSession.ts:95-97](file:///srv/critter-ai/worktrees/cc-birds-list/src/components/animalBoard/useAnimalSession.ts#L95-L97)). Fix: require every pick and alternate to hold at least one extant country already present in the 78 or shared by ≥2 picks within that same continent's bird mission.
2. **D9 — Do not render untrusted remote BirdLife pages in `--no-sandbox` headless Chromium.** D9 ([plans/2026-12-06-cc-birds-list.md:268](file:///srv/critter-ai/worktrees/cc-birds-list/plans/2026-12-06-cc-birds-list.md#L268)) falls back to rendering `datazone.birdlife.org` via [scripts/cdp.mjs:9,41-45](file:///srv/critter-ai/worktrees/cc-birds-list/scripts/cdp.mjs#L9-L45) and `CHROME_PATH`, which on this VPS is `~/.local/bin/chrome-nosandbox` (Chromium with `--no-sandbox`) running under `critter-ai` (passwordless `sudo`, live prod superuser `.env.local`, deploy SSH key). This breaks D9's own untrusted-page boundary ([plans/2026-12-06-cc-birds-list.md:286](file:///srv/critter-ai/worktrees/cc-birds-list/plans/2026-12-06-cc-birds-list.md#L286)). Fix: restrict `birdlife` to static HTTP fetches (`curl` of the Next.js RSC payload already noted at [plans/2026-12-06-cc-birds-list.md:160](file:///srv/critter-ai/worktrees/cc-birds-list/plans/2026-12-06-cc-birds-list.md#L160) or its underlying JSON API per [plans/2026-12-06-cc-birds-list.md:85](file:///srv/critter-ai/worktrees/cc-birds-list/plans/2026-12-06-cc-birds-list.md#L85)); reject any sub-route that requires executing remote JS.
3. **D9 — Reconcile AVONET `literature` attribution with the trait-citation pipeline.** D9 ([plans/2026-12-06-cc-birds-list.md:266,287](file:///srv/critter-ai/worktrees/cc-birds-list/plans/2026-12-06-cc-birds-list.md#L266)) uses AVONET (`literature`, DOI `10.1111/ele.13898`) only for `traits.size` and prescribes a `cite` and `CC BY 4.0` `license` entry. However, `checkCitations` ([src/clueGame/profiles.ts:392-393,400-404](file:///srv/critter-ai/worktrees/cc-birds-list/src/clueGame/profiles.ts#L392-L404)) never checks `traits`, [docs/CONTENT_SOURCES.md:145](file:///srv/critter-ai/worktrees/cc-birds-list/docs/CONTENT_SOURCES.md#L145) states traits need no `citations.json` entry, generated trait clues drop their source in `buildAnimal` ([src/clueGame/questionMatchContent.ts:120-128,151-153](file:///srv/critter-ai/worktrees/cc-birds-list/src/clueGame/questionMatchContent.ts#L120-L153)), and [CONTEXT.md:148](file:///srv/critter-ai/worktrees/cc-birds-list/CONTEXT.md#L148) confirms no screen shows a trait's source. If AVONET's verified workbook licence requires visible attribution, this design silently omits it from the UI and leaves it unchecked; fix D9 and `docs/CONTENT_SOURCES.md` to define a real attribution surface (or confirm whether coarse size bands need none and drop the unrendered `citations.json` claim).
4. **Finding 6 / D12 — Gate existing-sign reuse on `witness` wording and rules, not `meaning` alone.** Finding 6 ([plans/2026-12-06-cc-birds-list.md:152](file:///srv/critter-ai/worktrees/cc-birds-list/plans/2026-12-06-cc-birds-list.md#L152)) lists `long_legs` as fitting birds "as written", and D12 ([plans/2026-12-06-cc-birds-list.md:304](file:///srv/critter-ai/worktrees/cc-birds-list/plans/2026-12-06-cc-birds-list.md#L304)) checks only whether `meaning` holds. Yet `long_legs`'s `witness` sentence says `"Its legs, at least the hind pair, stretch out unusually far for its body."` ([src/clueGame/signs.ts:139](file:///srv/critter-ai/worktrees/cc-birds-list/src/clueGame/signs.ts#L139)) — false for two-legged birds (same pattern on `purple_gray` `"Its skin"` at [src/clueGame/signs.ts:168](file:///srv/critter-ai/worktrees/cc-birds-list/src/clueGame/signs.ts#L168), `strong_bite` `"chew"` at [src/clueGame/signs.ts:229](file:///srv/critter-ai/worktrees/cc-birds-list/src/clueGame/signs.ts#L229); also note `roosts_in_trees` implies `trees:yes` + `habitat:forest` at [src/clueGame/signs.ts:184](file:///srv/critter-ai/worktrees/cc-birds-list/src/clueGame/signs.ts#L184)). Reusing them violates [docs/CONTENT_SOURCES.md:76](file:///srv/critter-ai/worktrees/cc-birds-list/docs/CONTENT_SOURCES.md#L76) ("true of every holder under the `meaning`"). Fix: check `meaning`, `witness`, and `implies`/`denies` for every reused sign, and either exclude quadruped/skin-worded signs or reword their witness sentences in `src/clueGame/signs.ts`.

SHOULD-CONSIDER:
1. **D3 (`avonet_crosswalk`):** Use `UNIQUE NULLS NOT DISTINCT (birdlife_name, ebird_name)` ([plans/2026-12-06-cc-birds-list.md:199](file:///srv/critter-ai/worktrees/cc-birds-list/plans/2026-12-06-cc-birds-list.md#L199)); plain `UNIQUE` allows duplicate `(name, NULL)` rows for single-sided crosswalk entries.
2. **D11 (`N5`):** Run the glossary regression check against `contentPool.facts` as well as `contentPool.clues`, since `GlossaryText` renders on both ([src/components/clueGame/JournalSheet.tsx:75](file:///srv/critter-ai/worktrees/cc-birds-list/src/components/clueGame/JournalSheet.tsx#L75), [src/components/animalBoard/AnimalSheets.tsx:450](file:///srv/critter-ai/worktrees/cc-birds-list/src/components/animalBoard/AnimalSheets.tsx#L450)).
3. **D9 (`FULL_CITATION_KEYS`):** If an adopted bird source carries a CC licence requiring attribution, note that [src/clueGame/citations.ts:28](file:///srv/critter-ai/worktrees/cc-birds-list/src/clueGame/citations.ts#L28) is out of Scope here and will need a follow-up update before bird profiles cite it.
4. **D7/D10 (taxonomic diversity):** Re-check D7's per-continent order/family diversity limits (`>= 3` orders, `<= 2` per family) against the D10 Red List taxonomy, not only AVONET 2019.
5. **D12 (`S2`):** Include each bird's expected countries/regions on the `S2` synthetic profiles so `witnessNameProblems` ([src/clueGame/questionMatchContent.ts:91](file:///srv/critter-ai/worktrees/cc-birds-list/src/clueGame/questionMatchContent.ts#L91)) exercises place-name giveaway checks too. (Reviewed from `agent/cc-birds-list` at `48c5e459`; remote freshness unverified with network disabled.)

## Revision notes

One round, from `ad6bd6c1`. Every MUST-FIX is taken; none rejected.

| MUST-FIX | Change |
|---|---|
| Fable 1, Astra 2, Gemini 3 · AVONET mass provenance, workbook licence, attribution | Finding 3 (mass sources), finding 12 (paper ≠ data licence; traits show no source). D3 loads `mass_source`, `inference`, `traits_inferred`. D5 keeps measured masses only. D9: AVONET size only for measured rows and only if `licences.md` finds data terms that allow it, else a tier-2 account's mass; no `citations.json` claim (traits need none); `CONTENT_LICENSE.md` names AVONET's terms; the first bird mission that ships an AVONET size adds the in-game credit (Journal line, Terms page). |
| Fable 2, Astra 1 · eBird `ORDER`/`EXTINCT` | Finding 1; D2 `tables.ts` (`taxon_order` ← `ORDER`, `extinct` ← `true`/blank, else throws); D3; test F. |
| Astra 3 · residence evidence per pick | D6: each pick's Country Occurrence (extant, native, resident) mapped with the game's codes (`IDP` east of Lydekker's Line), anchor in its core range, else swapped; D7 step 2. |
| Astra 4 · validate with the dealer | D7 step 5: dealer check (`pickSuspectSet`, `dealClues`, `witnessNotes` over the 78 plus synthetic picks), replaces the 6×6 matrix; split column cites dealt questions and notes only. Finding 8: a sign only shows as a witness note with 2+ holders, so D12 adds a sign only if the dealer deals it, and re-runs after the signs land. |
| Astra 5 · scoped reload, exported env, refusal on dev | D2: `CREATE SCHEMA IF NOT EXISTS`, `DROP TABLE` of the four owned tables without `CASCADE`, one transaction; refuses unless `DATABASE_URL` is exported. D4: pure `refusal()` + test G, and two refusal runs on dev; no live run. |
| Gemini 1 · shared-country coverage | Finding 2 (verified: `scripts/content.ts:67–74`, `questionMatchContent.ts:130–138`; the 78 hold 80 codes, Oceania only `AUS`, `PNG`, `IDP`). D6: every pick and alternate needs an anchor (a code in the 78's `range.countries` on its continent) or a linked pair of picks sharing a country; dealer check builds continents the game's way. |
| Gemini 2 · no no-sandbox render | Finding 13; D9 `birdlife` route static `curl` only (RSC payload, or a JSON URL found in the static text); never rendered. |
| Gemini 4 · sign reuse checks witness and rules | Finding 8 re-checked against `signs.ts`: `long_legs`, `roosts_in_trees`, `strong_bite`, `purple_gray`, `wings` (plus `mane`, `neck_hump`, `long_tail`) not for birds as written; D12 reuse needs meaning, witness, implies and denies; no rewording (the 78's text); S2 covers reused signs. |

Fable MISSED, all taken: statement timeout `'15min'` in D5 and D13 (1); Source tiers rows in D9 (2); `ref.avonet_ebird` not loaded, D3 and Decisions (3); crosswalk facts in finding 1 (4). "D1–D14" appears only in the Log's 08:10 line (history, left as is); the section has D1–D15.

SHOULD-CONSIDER taken: Fable 1 (alternates in H28, tracer-risk note, D7/D14), 2 (All About Birds ≥3 for North America, D7), 3 (Red List group, no proper nouns, D11), 4 (S2 on reused signs), 5 (`s`/number cells and method 8 only; `json_populate_recordset`; pure guard test). Astra 1 (as a reverse genus rule in D5, not per-pick history reading), 2 (selection effect, D13). Gemini 1 (`NULLS NOT DISTINCT`, PG 17.5), 2 (N5 over facts too), 3 (`FULL_CITATION_KEYS` note, D9), 4 (diversity on Red List taxonomy, D7/D10), 5 (S2 profiles carry anchor countries).

Declined: Astra 3 (freshness note): informational, no design change.

## Steps

## Verification

## Code review (Astra)


## Release

## Decisions

- 2026-12-06 · Revision: `ref.avonet_ebird` (the brief's example) isn't loaded: nothing in D5–D13 reads AVONET's eBird-taxonomy traits; the crosswalk and the eBird API give the eBird side.
- 2026-12-06 · Revision: BirdLife factsheets are read statically only (`curl`, RSC payload or a JSON URL in the static text). The brief allowed rendering with headless Chrome; declined because Chrome here runs `--no-sandbox` as a user with sudo and live credentials (Gemini MF2).
- 2026-12-06 · Revision: the loader's refusal is proven on dev (test G on `refusal()`, plus `--target phaser_june` and unset `DATABASE_URL` runs), not with the live read-only file, so every database command keeps the dev-copy guard (Astra MF5, Fable SC5).
- 2026-12-06 · Revision: AVONET may source `size` only for measured masses and only if its data terms (not just the paper's CC BY 4.0) allow it; its in-game credit comes with the first bird mission that ships one (Gemini MF3, Astra MF2).
- 2026-12-06 · Revision: existing signs whose witness or rules don't fit birds are neither reused nor reworded (rewording changes the 78's notes, Out) (Gemini MF4).

## Log

- 2026-12-06 07:35 UTC · Baseline: typecheck, lint exit 0; `npm test` 248/248 (64.7 s); bot exit 0 (`balance-before.txt`); E2E 1566/1566 (`e2e-baseline/`). Dev copy has no `ref`; 5 continents open.
- 2026-12-06 08:10 UTC · Architecture: `architect` wrote findings (no clean BirdLife↔eBird join; crosswalk xlsx-only; size 74.5% tiny; no bird names in game) and target design D1–D14 (xlsx/CSV readers on Node built-ins, `scripts/bird-ref.ts` drop+rebuild `ref` with in-transaction db/role guard, centroid-in-outline continents, names before signs). Plan-only change; no DB writes.
- 2026-12-06 08:25 UTC · Fable review: APPROVE_WITH_CHANGES, 2 MUST-FIX (AVONET mass source filter; eBird ORDER/EXTINCT mapping), 4 missed, 5 should-consider; reviewer checked xlsx/CSV facts in a temp dir. Plan-only change.
- 2026-12-06 08:55 UTC · Astra review: APPROVE_WITH_CHANGES, 5 MUST-FIX (eBird ORDER/EXTINCT; AVONET mass provenance + workbook licence; per-pick residence evidence; validate sets with `pickSuspectSet`; reload only the 4 owned tables, no `DROP SCHEMA CASCADE`), 3 should-consider. Plan-only change.
- 2026-12-06 08:18 UTC · Gemini review: APPROVE_WITH_CHANGES, 4 MUST-FIX (shared-country coverage so picks enter continent rounds; no no-sandbox Chromium on BirdLife pages; AVONET attribution vs trait-citation pipeline; sign reuse must check witness/implies, not meaning only), 5 should-consider. Plan-only change.
- 2026-12-06 08:30 UTC · Revision: `architect` resolved all 12 MUST-FIX (eBird ORDER/EXTINCT; AVONET measured mass + data licence, no trait citation; residence per pick; dealer check replaces 6×6 matrix; scoped 4-table reload, exported-env guard, refusal on dev; anchor-country rule; BirdLife curl only; sign reuse checks witness/rules), Fable MISSED, most should-consider; 5 Decisions. Plan-only change.

## Summary
