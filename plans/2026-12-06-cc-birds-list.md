---
mission: cc-birds-list
project: critter-connect
branch: agent/cc-birds-list
status: done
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
- [x] Steps: `planner` writes Steps and Verification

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

**Conventions (every step).**
- Start as `~/.claude/CLAUDE.md` "In a mission session" says (`git fetch origin --prune`, `git status`, handoff pick-ups). One step per session, run from the repo root `/srv/critter-ai/worktrees/cc-birds-list`. `A=/srv/critter-ai/agent-state/missions/cc-birds-list`, `DATA=/srv/critter-ai/agent-state/data/birds`.
- **`G <cmd>`** = the dev-copy guard (D4). Every database command runs in it (`./scripts/db`, the loader, `trace`, `e2e:fresh`). Redirections go after the closing `)`:
  ```
  ( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy || exit 1; set +a
    [ "$(./scripts/db -tA -F/ -c 'select current_user, current_database()')" = critter_dev/phaser_june_dev ] || exit 1
    <cmd> )
  ```
  - Never `.env.local`. No step reads live, so the read-only file isn't used. Never `cat` an env file, `set -x`, `env`, or echo a URL.
  - Long reads: `BEGIN TRANSACTION READ ONLY; SET LOCAL statement_timeout = '15min'`, never 0: the dev copy shares the live game's Postgres.
- **`B <tool> [args]`** = run a research tool from `$A/tools/`, which stays out of the repo (D7 step 5): `node_modules/.bin/esbuild $A/tools/<tool>.ts --bundle --platform=node --log-level=warning --outfile=/tmp/cc-birds-<tool>.cjs && node /tmp/cc-birds-<tool>.cjs [args]`, from the repo root (`readProfiles` reads `db/content` from the cwd). Tools import repo modules by absolute path and never connect to a database.
- **Fetched data is untrusted** (D1, D9):
  - Each download goes in its own new folder: `mkdir` without `-p`, so an existing folder fails. Our scripts stay in `$A/tools/`, apart from fetched pages.
  - Parse with `python3 -I`, or with node from `$A/tools/`. Never run or render anything fetched: no headless Chrome, no `scripts/cdp.mjs` on remote pages.
  - Keep text extracts only. Delete raw HTML, PDFs and thumbnails once read.
  - Requests carry a generic User-Agent (no project or owner name), about 1 s apart for Wayback, Crossref and Wikipedia; back off on 429.
- **Disk** (1.3 GB free at 07:45 UTC): `df -h /` at the start of each step; at least 1 GB free before any E2E run. Delete `/tmp/cc-birds-*` at the end.
- **Tests first** (Failure modes below): write the step's tests with their failure-mode header, run `npm test` and see each new test fail for the stated reason, then write the code.
- **Base checks:** `npm run typecheck`, `npm run lint` and `npm test` exit 0. Log `npm test`'s count and wall time (baseline: 248 in 64.7 s).
- **Bot check** (any change under `src/clueGame/` or `db/content/`): `node scripts/run-typescript.mjs scripts/balance-044.ts > /tmp/cc-birds-balance.txt 2>&1 && cmp $A/balance-before.txt /tmp/cc-birds-balance.txt` prints nothing and exits 0.
- **E2E check:** `G CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:fresh > $A/sN-e2e.txt 2>&1` exits 0 with `1566/1566 checks passed`. Then delete the repo's `e2e-artifacts/<run>/` and any older `$A/s*-e2e.txt`. Only `$A/e2e-baseline/` and `$A/e2e-final/` are kept as folders.
- **No data in git:** nothing from the BirdLife, AVONET or eBird files beyond bird names, SIS IDs, eBird codes and order and family names. No `.csv`, `.xlsx` or `.zip` in the repo.
- **Close:** check the item off, add one **Log** line (UTC, what was done, the check results), commit code and plan together, push.

**P1 · Shortlist one continent** (D6, D7 steps 1, 2 and 6, D10):
1. From `$A/birds-pool.csv`, take about 12 of the continent's birds: at least 4 orders, preferring a `centroid_country` among the continent's anchors (`$A/anchors.txt`), `range_km2` 10,000–3,000,000, and |centroid lon| ≤ 170.
2. Run `node $A/tools/fetch-routes.mjs <sis>…` (S6) on them.
3. One row per bird in `$A/shortlist.csv`:
   - the accounts found (Wikipedia with references, ADW, an All About Birds capture, BirdLife static text);
   - Commons candidates with an allowed licence;
   - the Red List URL;
   - the Red List order and family beside AVONET's and eBird 2026's, with differences flagged. If the Red List's can't be read, AVONET's, marked "check at profiling";
   - the Country Occurrence list (extant, native, resident) and its route, mapped to game codes (`regions.ts`; Indonesia east of Lydekker's Line is `IDP`);
   - an anchor in the core range, or a candidate linked pair;
   - a tracer-risk note.
4. Drop a bird with no free account for its question traits, a trait only a paywall states, no readable country list, no anchor or linked pair, or no licensed Commons candidate. Keep at least 8 survivors (6 picks + 2 alternates). If fewer, widen step 1 and repeat.

**P2 · Sets for one continent** (D6, D7 steps 2–5, D9 Table 1, D12 reuse):
1. From P1's survivors, draft 2 sets of 3 plus 1 alternate per set (D7 step 3). A set shares a size band (AVONET mass, D13's bands) or a diet hint, and its birds differ on 1–2 question traits their accounts state, or on a sign. At least one set shares both. At least 3 Red List orders among the 6, at most 2 birds of one family.
2. For each of the 8, fill the traits by D9 Table 1 from its account extracts, each with its source key and quote location; leave out what no account states.
   - `size`: AVONET's measured mass only if `$A/licences.md` allows it, else an account's mass. Within ±10% of a band edge, a second tier-2 source must agree.
   - Fill `traits_filled` and `quote_location` on the bird's rows in `$A/source-trials.csv`.
3. Signs: existing signs only where meaning, witness, implies and denies all hold (finding 8's reusable list). A candidate new sign, with its quote and holders, goes in the CSV's split column for S17.
4. View the chosen Commons file's 500 px thumbnail: download it into a new `/tmp/cc-birds-thumbs-*` folder, look at it, delete it. It must show a live bird of that species; otherwise take the next candidate, or swap the bird.
5. Add each bird to `$A/birds-draft.json`, from `$A/tools/draft-template.json`: D10's taxonomy, its anchors as `range.countries`, and `alternateOf` on alternates. Then `B dealer-check > $A/dealer-check.txt`.
   - Pass: every pick and alternate deals a set on its continent.
   - A failed pick is swapped for its alternate, and a failed alternate for another survivor; then run it again.
6. Write the 8 rows to `$A/birds-candidates.csv` (D8's columns). The split cites only dealt questions and dealt witness notes.

Every P1 and P2 step: base checks (the repo is unchanged), and the continent's dealer `PASS` lines in the Log.

- [x] S1 · **Downloads and licence checks** (D1; D9's `licences.md`; the Sourcing decision rule).
  - `mkdir $DATA/avonet $DATA/ebird` (both new).
  - `curl -fsSL -o $DATA/avonet/avonet-supplementary-1.xlsx https://ndownloader.figshare.com/files/34480856`. `md5sum` must give `1445afdcfb6df784010c2ca034544bc8`; otherwise delete the file and record it under **Decisions**.
  - For `v` in 2021 and 2026: `curl -fsS -o $DATA/ebird/ebird-taxonomy-$v.csv "https://api.ebird.org/v2/ref/taxonomy/ebird?fmt=csv&cat=species&version=$v"`. The headers include `ORDER`, `TAXON_ORDER`, `EXTINCT`, `CATEGORY` and `FAMILY_SCI_NAME`. The data rows are 10,824 and 11,201 (count them with `python3 -I` and the `csv` module).
  - A `README.txt` in each folder: URL, UTC date, md5, size, licence link.
  - `$A/licences.md`, per source (terms URL, quote, date, verdict):
    - AVONET's workbook, apart from its paper: the figshare item page and the API's `license`, any terms sheet inside the workbook, and the paper's data-availability statement (through Crossref, Europe PMC or Wayback; no paywalled route);
    - the paper (10.1111/ele.13898, CC BY 4.0);
    - the eBird API terms, and BirdLife's terms (the readme's link).
  - AVONET's verdict answers two questions. May `ref` hold it for choosing birds (private, never redistributed)? May a profile cite its mass for `size` (D9)? Record both under **Decisions**. If the first answer is no, add a handoff decision item and do only work that doesn't need AVONET.
  - Checks: the md5 and row counts above; `df -h /`; base.

- [x] S2 · **Loader readers `csv.ts` and `xlsx.ts`, tests first** (D2; C1–C9, X1–X10).
  - Tests first: `tests/birdRef/csv.test.ts` and `tests/birdRef/xlsx.test.ts`. The xlsx test builds its zips in code (`deflateRawSync` + `crc32`), with no fixture files.
  - Then `scripts/birdRef/csv.ts` (`parseCsv`) and `scripts/birdRef/xlsx.ts` (`readSheet`), using Node built-ins only.
  - Real-file smoke test, not committed: `$A/tools/parse-smoke.ts`, run as `B parse-smoke $DATA > $A/parse-smoke.txt`. It prints the row count, column count and header of:
    - sheet `AVONET1_BirdLife`: 11,009 data rows, 37 columns;
    - sheet `BirdLife-eBird crosswalk`: 11,352 rows;
    - the BirdLife CSV: 11,185 rows;
    - both eBird files.

    It also prints wall time and peak RSS.
  - Checks: base. The new tests failed first, then passed.

- [x] S3 · **Loader tables and guard, tests first** (D2's `tables.ts` and `guard.ts`; D4; F1–F9, G1–G7).
  - First, extend `parse-smoke.ts` to print the distinct values of each checked column in the real files: RL category, `Seabird`/`PE`/`PEW`, `Migratory status`, eBird `CATEGORY` and `EXTINCT`, the match types, `Mass.Source`, `Migration`. The tests' accepted sets come from that output.
  - Tests first: `tests/birdRef/tables.test.ts` and `tests/birdRef/guard.test.ts`.
  - Then `scripts/birdRef/tables.ts`, and `scripts/birdRef/guard.ts` with two pure functions: `refusal({ db, role })`, and D2 step 1's pre-connect check (`DATABASE_URL` exported, `--target phaser_june_dev`).
  - Smoke: all four files go through `tables.ts` without a throw, giving 11,185 / 11,009 / 11,352 / 10,824 + 11,201 rows; appended to `$A/parse-smoke.txt`.
  - Checks: base.

- [x] S4 · **Load `ref` on dev; refusal runs; `DATABASE_ACCESS.md`** (D2 `load`, D3, D4, D15).
  - `scripts/bird-ref.ts`, I/O only, with a usage comment at the top as in `trace-range.ts`:
    - the pre-connect check comes first, before anything calls `connect()`;
    - it parses all four files;
    - then D2 step 3's single transaction, with D3's columns and keys and a `COMMENT` per table;
    - it prints the database, the role and one count per table.

    No npm script, no dependency.
  - Runs, each appended to `$A/ref-load.txt` and followed by `echo "exit=$?"`:
    1. `G node scripts/run-typescript.mjs scripts/bird-ref.ts load $DATA --target phaser_june` is refused, with no database or count line.
    2. `G env -u DATABASE_URL node scripts/run-typescript.mjs scripts/bird-ref.ts load $DATA --target phaser_june_dev` is refused before connecting. Run it only after run 1 was refused, and after re-reading that the pre-connect check comes before `connect()`. Otherwise `connect()` would load `.env.local`, which is live.
    3. and 4. `G node scripts/run-typescript.mjs scripts/bird-ref.ts load $DATA --target phaser_june_dev`, twice. Each prints `phaser_june_dev`, `critter_dev`, `birdlife_checklist 11185`, `avonet_birdlife 11009`, `avonet_crosswalk 11352`, `ebird_taxonomy 22025`, the same both times.
    5. `G ./scripts/db -c "select c.relname, obj_description(c.oid) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'ref' and c.relkind = 'r' order by 1"` lists exactly the four tables, each with its comment.
  - `docs/DATABASE_ACCESS.md` (D15): a "Reference data (`ref`)" subsection under "The dev copy", with the guarded reload command exactly as run and "a refresh (Runbook step 1) wipes it: reload after step 2"; and a row in "Choose the route".
  - Checks: base, and the runs above.

- [x] S5 · **Pool SQL** (D5; D6's pool).
  - `docs/research/birds-candidates.sql`: a read-only transaction with `SET LOCAL statement_timeout = '15min'`; D5's rules; D6's continent (the outline, else the nearest within 2°) and `centroid_country`; a deterministic `ORDER BY`. Columns are what P1 and D13 need: SIS ID, names, AVONET's and eBird 2026's order and family, eBird code, mass, mass source, band, trophic niche, primary lifestyle, habitat, range km², centroid, continent, centroid country, RL category.
  - Run `G ./scripts/db -q --csv -f docs/research/birds-candidates.sql > $A/birds-pool.csv` (`-q` keeps BEGIN, SET and COMMIT out of the CSV).
  - Checks:
    - one row per SIS ID;
    - the per-continent counts, orders and families in the Log (expected below the rough ~1,900 / 1,000 / 1,000 / 640 / 500);
    - an ad-hoc read-only query shows 3 pool birds passing every rule, and 5 excluded birds each failing one rule: a migrant, a seabird, a many-to-1 lump, an unmeasured mass, a genus changed since 2019;
    - base.

- [x] S6 · **Research tools** (D7 steps 2, 5 and 6; D9's trial artifacts). All in `$A/tools/`, none in the repo.
  - `fetch-routes.mjs <sis>…` reads names from `$A/birds-pool.csv` and runs D9 Table 2's routes except Birds of the World:
    - the Wikipedia API extract and reference count;
    - ADW;
    - the Wayback CDX for All About Birds' `lifehistory` page;
    - the BirdLife factsheet's static RSC text, plus any JSON URL found in it, by `curl` only;
    - Crossref's latest assessment, giving the Red List URL;
    - the IUCN Wayback CDX, new and old site, for Country Occurrence and taxonomy;
    - a Commons search with the allowed licences.

    It writes `$A/source-trials/<route>/<sis>.txt` (text only) and one row per route and bird in `$A/source-trials.csv` (route, sis_id, bird, url, archive_url, status, utc, traits_filled, quote_location, notes). It prints a one-line summary per bird.
  - `dealer-check.ts` (D7 step 5):
    - It reads `readProfiles` and `$A/birds-draft.json` into `animalsFromProfiles`. The registry is `sources.json` plus placeholder entries for keys not adopted yet (`birdlife`, `allaboutbirds`, `bow`). Then `makeBook` and `poolFor`.
    - It prints the anchors per continent.
    - For each draft bird, on its continent and in world play, it runs `pickSuspectSet`, `dealClues` and `witnessNotes`, and prints the set's names, the deck's questions, the notes, and `PASS` or `FAIL`.
    - The pool is the 78 plus the picks. Each alternate is checked with its `alternateOf` pick taken out.
  - `draft-template.json`: the smallest bird `AnimalProfile` that `animalsFromProfiles` accepts without warnings.
  - Smoke:
    - With `[]` in `$A/birds-draft.json`, `B dealer-check > $A/anchors.txt` lists 80 codes: North America 9, Asia 14, Africa 43, South America 11, Oceania 3 (finding 2).
    - `fetch-routes.mjs` on 2 pool birds writes a row for every route, and `find $A/source-trials -name '*.htm*'` finds nothing.
  - Checks: base (the repo is unchanged).

- [x] S7 · **Shortlist Africa and Asia** (P1). Asia has no anchor in the Philippines, Japan or Taiwan, so an endemic there needs a linked pair.
- [x] S8 · **Shortlist North America and South America** (P1).
  - North America: at least 5 USA or Canada residents with an All About Birds capture (D7 step 1). It has no Caribbean anchor.
  - South America: prefer ranges far below continent scale, because the foundations tracer refused a continent-scale map.
- [x] S9 · **Shortlist Oceania** (P1). The only anchors are `AUS`, `PNG` and `IDP`, so no New Zealand, New Caledonia or Pacific-island birds. Widen to about 16 if accounts are thin.
- [x] S10 · **Sets: Africa** (P2).
- [x] S11 · **Sets: Asia** (P2).
- [x] S12 · **Sets: North America** (P2). At least 3 of the 6 have an All About Birds capture, or the CSV says why not (D7 step 1).
- [x] S13 · **Sets: South America** (P2).
- [x] S14 · **Sets: Oceania** (P2). Each bird's anchor is `AUS`, `PNG` or `IDP`, or its linked pair is recorded.

- [x] S15 · **List check and handoff** (D6, D7 steps 4–6, D10, D14).
  - `B dealer-check > $A/dealer-check.txt` over all continents, with the 78 and the 30 picks in the pool: every pick and alternate gets `PASS` on its continent.
  - Per continent: at least 3 Red List orders and at most 2 birds per family; linked pairs re-checked. Every row of `$A/birds-candidates.csv` has the brief's fields (Goal 3) and D8's extras.
  - Handoff items under `## Open` in `/srv/critter-ai/handoff/critter-connect.md`, numbered after the file's highest H. That's H27 now, so H28 and H29, but re-read the file first. Use the formats below; titles hold no values.
  - Checks: base; the H28 block holds 40 distinct `iucnredlist.org/species/` URLs.

  ```
  ### H28 · Download the bird list's Red List range maps
  Status: waiting on you
  From: cc-birds-list · <YYYY-MM-DD>
  Blocks: the first bird mission's tracing (cc-birds-list doesn't wait for it)

  **Why:** each bird's range will be traced from its Red List distribution map, and iucnredlist.org blocks the VPS. The list has 30 birds (6 per continent) plus 10 alternates, which replace a bird whose map the tracer refuses.

  **Steps:**
  1. Open each URL below in your browser.
  2. On the map, click "Download distribution map". Keep the file's name (`distribution-map-T<SIS>A<assessment>.png`).
  3. Copy them all to the VPS: `scp distribution-map-T*.png critter-ai@170.9.239.99:/srv/critter-ai/agent-state/data/birds/iucn-maps/`
  4. Set `Status: done`.

  <Continent>
  - <BirdLife common name> (<Latin name>): https://www.iucnredlist.org/species/<SIS>/<assessment>
  - alt: <BirdLife common name> (<Latin name>): https://www.iucnredlist.org/species/<SIS>/<assessment>
  (all 5 continents)

  **Your reply:**
  - `done`, or the URLs that failed:
  ```
  ```
  ### H29 · Traced bird ranges: map or Red List page, which wins on countries?
  Status: waiting on you
  From: cc-birds-list · <YYYY-MM-DD>
  Blocks: the bird missions' country clues (not cc-birds-list)

  **Why:** a traced map and the Red List page's Country Occurrence list can disagree on a bird's countries (`docs/SHAPEFILE_BEST_PRACTICES.md`, "Bird-specific notes"). Mammals use the map minus `redList.notPresent`.

  **Steps:**
  1. Pick one: (a) the map minus `notPresent`, as for mammals; (b) the page's list only; (c) only the countries both name.

  **Your reply:**
  - a, b or c:
  ```

- [x] S16 · **Bird names and glossary, tests first** (D11; N1–N5).
  - Tests first: `tests/clueGame/birdNames.test.ts`, with literal arrays of every Red List order and family among the 30 picks **and the 10 alternates**, so a swap never needs a new name.
  - Then `src/clueGame/speciesInfo.ts` (`ORDER_NAMES`, `FAMILY_NAMES`) and `src/clueGame/glossary.ts` (`Aves`, and each order and family).
  - Checks: base; bot check.

- [x] S17 · **Bird signs, tests first; dealer check again** (D12; sign tests S1–S5 and A1).
  - Candidates: the new signs named in the CSV's split column (S10–S14), only where a dealt set has 2 or more holders but not all, each with its quotes.
  - Tests first: `tests/clueGame/birdSigns.test.ts`, and A1's count in `tests/clueGame/signs.test.ts` (202 + n). S2 covers every sign the list gives a bird, new or reused, picks and alternates alike.
  - Then `src/clueGame/signs.ts`. Add the signs to `$A/birds-draft.json` and run `B dealer-check > $A/dealer-check.txt` again (re-bundled, so it sees the new signs). A new sign that no witness note deals is taken out again (code, tests, A1), and the CSV's splits are updated.
  - If no set needs a new sign, A1 stays at 202, S2 still runs on the reused signs, and **Decisions** records it.
  - Checks: base; bot check; E2E check (`$A/s17-e2e.txt`, covering S16 and S17).

- [x] S18 · **Route trials** (D9's Trial; Goal 1: each route on at least 3 list birds).
  - A panel of 5 list birds, one per continent and at least 4 orders, goes through every route in D9 Table 2: the S6 routes, plus the IUCN `/pdf` capture and Birds of the World's free introduction (`curl` or Wayback). All About Birds goes through at least 3 North America list birds. eBird identity comes from `ref.ebird_taxonomy` (one guarded read-only query).
  - Every panel row in `$A/source-trials.csv` is complete: URL, archive URL, status or capture, UTC, `traits_filled` (`trait=value`), quote location, notes. Extracts go under `$A/source-trials/<route>/<sis>.txt`.
  - `$A/source-trials-tally.txt`: per route, the list birds with at least one trait filled. A route with 3 or more is adopted; otherwise it's rejected, with the reason.
  - Append each adopted new key's terms to `$A/licences.md`: URL, quote, date, verdict, and whether it requires attribution.
  - Checks: base (the repo is unchanged).

- [x] S19 · **`CONTENT_SOURCES.md` birds section, `sources.json`, `CONTENT_LICENSE.md`** (D9; Goal 1).
  - `docs/CONTENT_SOURCES.md`:
    - a `## Birds` section: Table 1; finding 8's two sign lists, with the reasons; Table 2 with each route's trial result from the tally; the AVONET `size` rule per `licences.md`; the rule for the first AVONET size's in-game credit; the `FULL_CITATION_KEYS` note;
    - a "Source tiers" row per adopted key;
    - "Research access" additions: BirdLife static, All About Birds via Wayback, the eBird taxonomy API, and `ref` for choosing birds only.
  - `db/content/sources.json`: adopted keys only, ids 18 onward, `citeAs` from the existing placeholders.
  - S18 outcome: `allaboutbirds` adopted; `bow` rejected (robots.txt); `birdlife` held on H30 (robots.txt): document it as held, with no `sources.json` key, unless H30 is answered `b` by then. The Research access additions say "robots.txt checked; ADW ≥ 8 s apart".
  - `CONTENT_LICENSE.md`: a `birdlife` row if it's adopted (BirdLife terms, no CC licence, like IUCN's row); AVONET's data terms and citation beside "Map data" if it's adopted for `size`.
  - Checks: base (the content tests read `sources.json`); bot check.

- [x] S20 · **Tracer check and size-band finding** (D7 step 7, D13, D14's H30, now H31: S18 took H30).
  - Tracer: H28 may be answered by now. For each list bird's PNG in `$DATA/iucn-maps/`, write its sidecar per `docs/SHAPEFILE_BEST_PRACTICES.md`, then run `G npm run trace -- trace <png> --out $A/traces`. Never `trace -- load`.
    - A refused map swaps the bird for its alternate (S16 and S17 already cover it). Run the dealer check again and update the CSV and H28's list.
    - No PNG yet: say so in the Log, with the UTC time.
  - Size bands: write `$A/size-bands.sql` (read-only, `'15min'`, aggregates only) and run `G ./scripts/db -q -f $A/size-bands.sql > $A/size-bands.txt`. It holds:
    - D13's figures for the list;
    - the pool's figures per continent (band counts, 1 − Σp²);
    - the 78's figures per place;
    - the 30 g / 500 g comparison.

    Add the counts of the traits and signs that carry the deduction, from `dealer-check.txt`.
  - Put the verdict and the selection-effect note in the Log, for the Summary. If the verdict recommends a band change, add H31 (H30 is S18's BirdLife item), a decision item with the evidence, in the handoff format.
  - Checks: base.

- [x] S21 · **Candidates doc, final CSV, `AGENTS.md`** (D8, D15).
  - `$A/birds-candidates.csv`: all 40 rows, with every D8 column.
  - `docs/research/birds-candidates.md` per D8:
    - the method and criteria, pointing to the SQL;
    - per continent and set: names, ids, URLs, codes, order and family, band, anchor, Commons file, and the split in words;
    - the size-band finding, as aggregates;
    - the North America All About Birds note, if fewer than 3 of its birds have one.

    No mass, trophic, lifestyle, category or other BirdLife or AVONET cell values.
  - `AGENTS.md`: one line under Where Things Live → Content, naming the loader and the candidates doc. `CONTEXT.md` stays unchanged.
  - Checks: base; Verification 7.

- [x] S22 · **Scope and artifact check.** Run Verification 7–9 on the branch. Delete intermediates: `$A/s*-e2e.txt`, `/tmp/cc-birds-*`, and any raw page left. Checks: base.

- [x] S23 · **CSV: last record ending in a comma** (Astra code MF1). Test first: add C10 to the CSV tests, `parseCsv('a,b\nc,')` → `[['a','b'],['c','']]`; watch it fail, then fix `scripts/birdRef/csv.ts` (the end-of-file comma branch must also push the row). Checks: base.
- [x] S24 · **Loader: expected row counts per input** (Astra code MF2). Write the failure list first (truncated file at a record boundary, extra rows, each eBird version short), then add a pinned expected count per input file (each eBird version separately) to `scripts/bird-ref.ts`, checked after `readTables` and before `connect()`, failing loud with file, expected and actual. Re-run the dev load to prove the real files pass. Checks: base.
- [x] S25 · **Pool SQL `<> 'Marine'`** (Astra code MF3, plan D5). Change `docs/research/birds-candidates.sql` from `IS DISTINCT FROM` to `<>`; re-run it read-only on dev; update the pool totals in `docs/research/birds-candidates.md` (3,911 → the new total, per continent) and confirm all 40 list birds remain eligible. Checks: base.
- [x] S26 · **Credits and public numbers** (Astra code MF4, MF5; SC1–SC3). `birds-candidates.md`: add the versioned BirdLife checklist acknowledgement and the Tobias et al. 2022 AVONET citation, worded from `$A/licences.md`; replace the duplicate Pesquet's Parrot in the companion list with Papuan Hornbill, as the dealer output has it. Plan Decisions (S12 line): drop the numeric AVONET mass and keep only the band comparison. `CONTENT_SOURCES.md`: fix the *Pica nuttalli* note (the difference is between BirdLife and eBird, not between the eBird versions) and align the mass-source rule with D5 (exclude `EltonTraits_Other`). Checks: base; Verification 7.
- [x] S27 · **Dealer result without BirdLife evidence** (Astra code MF6, H30). Copy the drafts and drop every trait, sign and habitat list whose source or route is BirdLife (live or Wayback), keeping countries/anchors; run `B dealer-check` on the copy (write it to `$A/dealer-check-no-birdlife.txt`; never overwrite `birds-draft.json`). In `birds-candidates.md`, mark the 40/40 result conditional on H30 and name the birds that would lose their continent round, as needing Red List replacement evidence. Add the list to H30's **Why** so the owner sees the cost of option (a). Checks: base.

## Verification

The final full run, after S22 and any steps the code review adds. From the repo root, with `A`, `DATA` and `G` as in Steps.

0. `git fetch origin --prune`. `git status --short` is empty, and `df -h /` shows at least 1 GB free.
1. Static checks and unit tests:
   ```
   npm run typecheck > $A/final-typecheck.txt 2>&1; echo "exit=$?"
   npm run lint      > $A/final-lint.txt 2>&1;      echo "exit=$?"
   npm test          > $A/final-test.txt 2>&1;      echo "exit=$?"
   ```
   Each exits 0. `npm test` passes the 248 plus the new birdRef, birdNames and birdSigns tests, with 0 failed.
2. The balance bot, byte-identical:
   ```
   node scripts/run-typescript.mjs scripts/balance-044.ts > $A/balance-after.txt 2>&1 && cmp $A/balance-before.txt $A/balance-after.txt && echo identical
   ```
3. E2E against the dev copy, which leaves the artifact:
   ```
   G CHROME_PATH=$HOME/.local/bin/chrome-nosandbox npm run e2e:fresh > $A/final-e2e.txt 2>&1; echo "exit=$?"
   diff <(grep -E '^  round|checks passed' $A/baseline-e2e.txt | sed 's/ Artifact:.*//') \
        <(grep -E '^  round|checks passed' $A/final-e2e.txt | sed 's/ Artifact:.*//')
   run=$(sed -n 's|.*Artifact: e2e-artifacts/\([^/]*\)/.*|\1|p' $A/final-e2e.txt); mv "e2e-artifacts/$run" $A/e2e-final
   ```
   It must exit 0 with `1566/1566 checks passed` and the same four rounds as the baseline (seed 7: the same seed gives the same run), so the `diff` prints nothing. The artifact is `$A/e2e-final/` (`report.json` and screenshots) plus `$A/final-e2e.txt`. To reproduce it, run the same command.
4. The `ref` reload, with row counts:
   ```
   G node scripts/run-typescript.mjs scripts/bird-ref.ts load $DATA --target phaser_june_dev > $A/ref-load-final.txt 2>&1; echo "exit=$?" >> $A/ref-load-final.txt
   ```
   It shows `phaser_june_dev`, `critter_dev` and 11185 / 11009 / 11352 / 22025, as in `$A/ref-load.txt`.
5. The loader's refusals. Each exits non-zero with `Refused: … Nothing was written.` and no database or count line:
   ```
   G node scripts/run-typescript.mjs scripts/bird-ref.ts load $DATA --target phaser_june >> $A/ref-load-final.txt 2>&1; echo "exit=$?" >> $A/ref-load-final.txt
   G env -u DATABASE_URL node scripts/run-typescript.mjs scripts/bird-ref.ts load $DATA --target phaser_june_dev >> $A/ref-load-final.txt 2>&1; echo "exit=$?" >> $A/ref-load-final.txt
   ```
6. The pool SQL still reproduces: `G ./scripts/db -q --csv -f docs/research/birds-candidates.sql > /tmp/cc-birds-pool.csv && cmp /tmp/cc-birds-pool.csv $A/birds-pool.csv`. Then delete the copy.
7. Nothing reads `ref`, and no data is committed:
   - `rg -ln '\bref\.(birdlife|avonet|ebird)' src scripts tests db` lists only files in `scripts/bird-ref.ts`, `scripts/birdRef/` or `tests/birdRef/`.
   - `git diff --name-only origin/main...HEAD | grep -E '\.(csv|xlsx|zip)$'` prints nothing.
   - In `rg -n 'Dunning|Invertivore|Frugivore|Granivore|Nectarivore|Omnivore|Vertivore|Insessorial|\b(LC|NT|VU|EN|CR|DD)\b|[0-9] ?k?g\b' docs/research/birds-candidates.md`, every hit is method prose, never one bird's value.
8. Scope:
   ```
   git diff --stat origin/main...HEAD > $A/final-scope.txt
   git diff --name-only origin/main...HEAD | grep -vxE 'AGENTS\.md|CONTENT_LICENSE\.md|db/content/sources\.json|docs/(CONTENT_SOURCES|DATABASE_ACCESS)\.md|docs/research/birds-candidates\.(md|sql)|src/clueGame/(signs|glossary|speciesInfo)\.ts|scripts/bird-ref\.ts|scripts/birdRef/[A-Za-z]+\.ts|tests/.+|plans/2026-12-06-cc-birds-list\.md'
   ```
   The second command prints nothing.
9. Artifacts in `$A`:
   - `birds-candidates.csv` (40 rows), `birds-pool.csv`;
   - `source-trials.csv`, `source-trials/`, `source-trials-tally.txt`, `licences.md`;
   - `ref-load.txt`, `ref-load-final.txt`;
   - `dealer-check.txt`: every listed bird `PASS` on its continent;
   - `size-bands.txt`, `balance-before.txt`, `balance-after.txt`, `final-*.txt`, `e2e-baseline/`, `e2e-final/`.

   `grep -nE '^### H(2[89]|30) ' /srv/critter-ai/handoff/critter-connect.md` shows H28, H29 and H30.

**The Summary** is written by the final session, not a step. It holds:
- the source table (trait → key → route → citation form) with each route's trial result (S19, `source-trials-tally.txt`);
- the sets per continent (the candidates doc);
- the size-band finding and its verdict (S20);
- the handoff items: H28 with the PNG list, H29, H30 (BirdLife and AI agents), and H31 if there is one;
- the recommended order of the bird missions, weighing each continent's tracer risks, anchors and accounts (from the CSV);
- the E2E artifact's path;
- `mission usage cc-birds-list`.

## Failure modes

Written before the code. Each test file's header lists its IDs, as `tests/trace/load.test.ts` does.

**C · `parseCsv`** (`tests/birdRef/csv.test.ts`). Each throw names the row and column.
- C1 A leading BOM stays on the first header, so the header lookup fails.
- C2 A comma inside quotes splits the field.
- C3 A doubled quote (`""`) inside quotes isn't turned into one quote.
- C4 A newline inside quotes ends the row.
- C5 CRLF leaves `\r` on the last field, or LF-only files split wrongly.
- C6 Empty fields are dropped: `a,,b`, or a trailing `a,` that loses its last empty field.
- C7 A final newline adds an empty row, or a file without one loses its last row.
- C8 An unterminated quote at the end of the file is accepted.
- C9 A stray quote (`ab"c`, or `"a"b`) is accepted.

**X · `readSheet`** (`tests/birdRef/xlsx.test.ts`; zips built in the test)
- X1 The sheet is chosen by position or by file name, not by its name through `xl/workbook.xml` and its `.rels`. Test: two sheets whose order and `sheetN.xml` numbers disagree with their names, one name holding a space and an en dash.
- X2 A missing sheet name, or a relationship whose target is missing, gives empty rows instead of throwing.
- X3 Shared strings go wrong: a rich string (`<r><t>` runs) loses a run, `xml:space="preserve"` loses spaces, an index is off by one, or an out-of-range index is accepted.
- X4 Entities (`&amp; &lt; &gt; &quot; &apos;`, `&#38;`, `&#x2013;`) aren't decoded, or are decoded twice (`&amp;lt;` becomes `<`).
- X5 A number cell (no `t`, or `t="n"`) comes back wrong: an exponent, a negative, an integer.
- X6 Sparse cells shift columns instead of becoming `''`, or columns past Z (AA–AK) are misplaced.
- X7 A `str`, `inlineStr`, `b` or `e` cell is accepted instead of throwing with its cell reference.
- X8 The zip is accepted, instead of throwing with the entry's name, when it has no end-of-central-directory record, zip64 markers (`0xFFFF`/`0xFFFFFFFF` fields or a zip64 locator), the encrypted flag, method 0 or any method other than 8, or a CRC mismatch.
- X9 An entry the sheet doesn't need is inflated. Test: a corrupt unneeded entry doesn't make `readSheet` throw.
- X10 A row is placed by list order instead of its `r`: a gap must give an empty row, never shift later rows up.

**F · `tables.ts`** (`tests/birdRef/tables.test.ts`). Each throw names the file, row and column.
- F1 A missing required header isn't named. Columns are read by position, not header. Extra columns, and cells under no header (the crosswalk's G–I), aren't ignored.
- F2 `'NA'` or `''` doesn't become null.
- F3 A non-number in a numeric column (mass, lengths, centroid, range) is accepted or becomes NaN; `migration` outside 1–3 is accepted; a SIS ID that isn't an integer is accepted.
- F4 A BirdLife boolean (`Seabird`, `PE`, `PEW`) other than `True`/`False` is accepted, or a blank `Migratory status` isn't null.
- F5 An RL category outside the file's set (S3's distinct values) is accepted.
- F6 A duplicate or null key is accepted: SIS ID, BirdLife scientific name, AVONET species, the crosswalk pair (nulls equal), eBird (version, code), eBird (version, scientific name).
- F7 Crosswalk: a row with both names null is accepted; a row with one `NA` name (the newly described species) doesn't keep that side null; a match type is trimmed, re-cased or mapped (`1BL to many ebird` must stay verbatim).
- F8 eBird: `taxon_order` is read from `TAXON_ORDER` instead of `ORDER`. `EXTINCT` must give `true` → true and blank → false, and anything else (`True`, `false`, `1`) must throw. A `CATEGORY` other than `species` must throw. Each row must carry its version.
- F9 An error message lacks the file, row or column.

**G · `guard.ts`** (`tests/birdRef/guard.test.ts`)
- G1 `refusal` refuses the right pair (`phaser_june_dev`, `critter_dev`).
- G2–G4 It passes a wrong database (`phaser_june`), a wrong role (`postgres`, `critter_reader`), or both. Each refusal must start `Refused:`, name what it saw, and end `Nothing was written.`
- G5 The pre-connect check passes when `DATABASE_URL` isn't in the env it's given. That's the case where `connect()` would load `.env.local`, which is live.
- G6 It passes a `--target` that isn't exactly `phaser_june_dev`: missing, `phaser_june`, a trailing space, upper case.
- G7 A message includes the URL or its password. Test with a URL that holds a password.

**R · row counts** (`tests/birdRef/guard.test.ts`; S24, Astra code MF2). `countRefusal` runs on each input's row count after parsing, before `connect()`.
- R1 A file truncated at a record boundary (fewer rows than pinned) passes.
- R2 A file with extra rows passes.
- R3 The eBird versions are summed: 2021 one short and 2026 one over passes.
- R4 The message lacks the file, the expected or the actual count, or names only the first mismatch.
- R5 A file read with no pinned count, or a pinned file not read, passes.

**N · names** (`tests/clueGame/birdNames.test.ts`; D11)
- N1 An order or family on the list has no plain name, so clues fall back to the Latin; or a family's name doesn't start with "the " or "which ".
- N2 `GLOSSARY` lacks `Aves` or a list order or family, or a definition doesn't end in ".".
- N3 `profileClues` for a synthetic bird doesn't give "It belongs to the <plain> (order X)." and "Its family is X, <plain>." (for example, a lowercased proper noun).
- N4 `taxonomyLine` doesn't give "Bird · <Plain order> · <Family> family".
- N5 A new glossary pattern matches any of the 78's clue or fact text (`contentPool`).
- The 78's own output staying unchanged is the bot check's job.

**S · signs** (`tests/clueGame/birdSigns.test.ts`, plus A1 in `signs.test.ts`; D12). These IDs are D12's test names, not step numbers.
- S1 A1's active count isn't 202 + n, or `signTableProblems` flags a new entry: a missing field; a witness equal to the label or untrimmed; a `null` witness without a comment.
- S2 A sign the list gives a bird, new or reused, gets a `signProblems` or `witnessNameProblems` complaint on a synthetic profile of that bird (its name, Latin name, order, family, Aves, feathers, eggs, anchor countries). For example, a witness that says "bird", uses a D11 noun, or names a place.
- S3 A feather sign on a fur-covered mammal isn't flagged.
- S4 A new `implies` edge doesn't close through `heldSigns`.
- S5 (only if a bill sign is added) It implies a covering or a class, so it's flagged on a turtle or the platypus.

## Risks

- **Oceania** has only 3 anchors (`AUS`, `PNG`, `IDP`) and thin New Guinea accounts, so P1 may find fewer than 8 survivors. Widen the shortlist first. If it's still short, drop alternates before picks and record it under **Decisions**. Never relax D6.
- **Country lists:** IUCN Wayback captures of bird pages may be sparse, and BirdLife's static text may lack the country table and taxonomy ("not reachable" on that route). D6 and D10's fallbacks then apply (a quoted account; AVONET's taxonomy marked "check at profiling"), and more birds get swapped.
- **AVONET's data terms** may be unclear. `size` then comes from accounts only, and birds near a band edge lose it more often. Choosing birds is unaffected.
- **S4 run 2:** a wrong pre-connect check would let `connect()` load `.env.local` (live, as `postgres`). Guards: G5 and G6 are written first, run 1 goes first, and `refusal()` is the transaction's first statement, so nothing would be written.
- **Real files may hold values the tests didn't foresee.** S3 reads the distinct values first. A duplicate crosswalk pair stops the load: inspect it, record it under **Decisions**, and never dedupe silently.
- **Handoff numbers:** another mission may take H28 first, so S15 re-reads the file.
- **Disk:** 1.3 GB free, and an E2E run needs 1 GB. Keep text extracts only and delete intermediates.
- **Session size:** P1 and P2 are the heaviest steps. A session that runs long splits its continent into new checklist items (the mission rule).

## Code review (Astra)

VERDICT: APPROVE_WITH_CHANGES

MUST-FIX:

1. `scripts/birdRef/csv.ts:44` drops the entire last record when it ends with a comma and no newline. Reproduced with `parseCsv('a,b\nc,')`, which returns only the header. Preserve the row and add this case to the CSV tests.
2. `scripts/bird-ref.ts:94` only prints row counts. A pinned CSV truncated at a record boundary passes validation and can replace a complete reference table with partial data. Check the expected counts for each input, including each eBird version, before committing the reload.
3. `docs/research/birds-candidates.sql:73` admits 14 birds with unknown habitat because `IS DISTINCT FROM 'Marine'` accepts `NULL`. Plan D5 requires `<> 'Marine'`. Applying it gives 3,897 eligible birds. Regenerate the pool statistics. All 40 candidates remain eligible.
4. `docs/research/birds-candidates.md:7` credits only eBird. Add the versioned BirdLife checklist acknowledgement and the Tobias et al. AVONET citation identified in the mission’s licence review before publishing the derived list.
5. `plans/2026-12-06-cc-birds-list.md:930` publishes a species-specific AVONET mass that D8 reserves for the private CSV. Keep the band comparison and remove the numeric AVONET value from the public plan.
6. `docs/research/birds-candidates.md:20` omits a material condition on the 40/40 dealer result. The drafts use BirdLife evidence held pending H30. Removing its habitats, traits and signs while retaining all country anchors leaves four picks and one alternate without a continent round. Mark the result conditional and identify the birds needing replacement evidence.

SHOULD-CONSIDER:

- `docs/CONTENT_SOURCES.md:153` — Both eBird versions use *Pica nuttalli*. The spelling difference is between BirdLife and eBird.
- `docs/CONTENT_SOURCES.md:155` — Align the future mass-source rule with D5. The SQL excludes `EltonTraits_Other`.
- `docs/research/birds-candidates.md:197` — Replace the duplicate Pesquet’s Parrot in its companion list with Papuan Hornbill, as recorded in the dealer output.
- `plans/2026-12-06-cc-birds-list.md:973` — Complete the required Summary and retain the final E2E and balance-comparison artifacts before release.
- Review covered `agent/cc-birds-list` at `68167a87` against cached `origin/main` at `5ae77d43`. The read-only checkout blocked fetch, so remote freshness is unverified.

## Release

- Base `origin/main` still `5ae77d43` (branch cut point), so no rebase; code identical to the final Verification's `6d6dc52d` (only this plan changed since). Re-ran static checks: typecheck 0, lint 0, `npm test` 325/325 (`$A/release-*.txt`).
- PR #94 (https://github.com/kc0588615/phaser-june/pull/94). CI run 47655515241: `check` pass (4m24s), `e2e` pass (11m53s).
- Merge commit `0777938d` (`gh pr merge 94 --merge`).
- `deploy critter-connect`: exit 0, last line `deploy critter-connect: live at https://critterconnect.org`. Log: `/srv/critter-ai/agent-state/missions/cc-birds-list/release-deploy.log` (its check drew the /explore board).
- Smoke: `version.txt` = `0777938d7f6ff678257a951a8c354866bf335658`; play.critterconnect.org/, /explore and critterconnect.org/ return 200; new glossary/order text ("Hornbills", absent before this branch) is in live chunk `0rt9y3up7hp36.js`.
- No content build needed (no animal content changed).
Result: done

## Decisions

- 2026-12-06 · Astra code review: all 6 MUST-FIX accepted (S23–S27). SC1–SC3 are factual or doc fixes, so S26 takes them too; SC4 (Summary and final artifacts) is the final Verification's job anyway.
- 2026-12-06 · Revision: `ref.avonet_ebird` (the brief's example) isn't loaded: nothing in D5–D13 reads AVONET's eBird-taxonomy traits; the crosswalk and the eBird API give the eBird side.
- 2026-12-06 · Revision: BirdLife factsheets are read statically only (`curl`, RSC payload or a JSON URL in the static text). The brief allowed rendering with headless Chrome; declined because Chrome here runs `--no-sandbox` as a user with sudo and live credentials (Gemini MF2).
- 2026-12-06 · Revision: the loader's refusal is proven on dev (test G on `refusal()`, plus `--target phaser_june` and unset `DATABASE_URL` runs), not with the live read-only file, so every database command keeps the dev-copy guard (Astra MF5, Fable SC5).
- 2026-12-06 · Revision: AVONET may source `size` only for measured masses and only if its data terms (not just the paper's CC BY 4.0) allow it; its in-game credit comes with the first bird mission that ships one (Gemini MF3, Astra MF2).
- 2026-12-06 · Revision: existing signs whose witness or rules don't fit birds are neither reused nor reworded (rewording changes the 78's notes, Out) (Gemini MF4).
- 2026-12-06 · S1: AVONET may sit in `ref` for choosing birds (private, never redistributed): the authors posted it publicly with an Open Data badge, the paper is CC BY 4.0, and no terms restrict private research use.
- 2026-12-06 · S1: AVONET's mass may NOT source a profile's `size` for now: figshare's `license` is null on all 7 versions, the workbook has no terms sheet, the paper's data statement names no licence, and the masses are compiled from works with their own terms (Dunning, HBW/BoW). `size` comes from a tier-2 account's stated mass (D9's fallback); AVONET mass still ranks and filters birds and drives S20's finding. No handoff: nothing is blocked.
- 2026-12-06 · S1: eBird API terms allow non-commercial use and require attributing eBird.org wherever its data appear, so the candidates doc (S21) and any profile taxonomy note credit eBird.org with a link. BirdLife clause 7 (send published products) is noted for S19's docs.
- 2026-12-06 · S3: kept as the files have them, no extra checks: the crosswalk's match type (only non-empty; D5 filters on exactly `1BL to 1eBird`, so the 62 `1BL to 1eBird*` rows drop out), AVONET `Inference` (text, `YES`/`NO`), BirdLife `Migratory status` `Unknown` (23 rows, excluded by D5). Integer columns (SIS ID, `Migration`, `Habitat.Density`) must be plain digits, so `1e3` is refused. `common_name` and `family_en` may be null, though none are in today's files.
- 2026-12-06 · S4: the loader sets `SET LOCAL client_min_messages = warning` inside its transaction, so a reload doesn't print postgres.js's default NOTICE objects ("schema ref already exists, skipping"); `connect()` stays shared and unchanged. The `ref` section in `DATABASE_ACCESS.md` is a `####` under "The dev copy", before the Runbook it points to.
- 2026-12-06 · S5: pool SQL details. `centroid_country` applies the IDP rule (Lydekker's Line) to the centroid point itself, not to Natural Earth part centroids; Russia stays `RUS` on both continents (as `country_shapes`). Outlines in `clue_match_places` are invalid polygons on dev (4 of 5), so the SQL wraps them in `ST_MakeValid` and sets `client_min_messages = warning` to hide its "Nested shells" notices. `traits_inferred` is NULL on 10,140 rows, so the mass rule uses `coalesce`. Birds with no continent (39: Europe, Seychelles, Mascarenes, Bay of Bengal centroids) stay in the CSV, sorted last.
- 2026-12-06 · S6: the live BirdLife factsheet's static payload holds no species data: `habitatAndEcology`, `rangeDescription` and `populationInformation` are null, the "Habitat and ecology" text finding 13 saw is the glossary tooltip, and no JSON URL is in the static text (Wayback's `?_rsc=` captures are the same). So `fetch-routes.mjs` adds route `birdlife-wayback`: the old server-rendered factsheet's `/text` (text account, recommended citation) and `/details` (country/territory table, generation length) through Wayback CDX, newest status-200 capture, which D9's "Wayback copies" rule allows. S18 trials it like any route.
- 2026-12-06 · S6: tool details. ADW stub pages (200 but only a cookie banner) report `200 stub`; Wikipedia's ref count counts distinct `<ref>` openings plus `{{sfn}}`, not reused `<ref name=… />`; Commons drops files named as maps, eggs, skulls, museum or specimens before P2's thumbnail check; IUCN PDFs go through `pdftotext` in a throwaway `/tmp` folder, deleted at once.
- 2026-12-06 · S7: a bird's Country Occurrence comes from, in order: the Red List new-site page, its PDF, BirdLife's old factsheet table (extant, native, resident = yes; both the 2023+ and the older layout), then the old Red List site's "Native" list (2018 assessment, not split by season). Most Africa and Asia birds have only Wayback shells of the new site, so BirdLife's table (2022–2025 captures) is the usual route. Red List order and family come from the old site for most (2018); the CSV marks them "confirm at profiling". Tools: `$A/tools/shortlist-summary.py` (extracts → TSV, country names mapped to `regions.ts` codes) and `shortlist-write.py` (adds tracer risk and the hand verdicts, from `$A/shortlist-decisions-<continent>.tsv`).
- 2026-12-06 · S7: P1 step 4's "no free account" is judged from the extracts: BirdLife's text account has no ecology for LC birds and most ADW pages are stubs, so a bird whose Wikipedia article is short (≤ ~2.5k chars or ≤ 2 refs) and covers ≤ 3 of the 6 trait word groups (diet, clutch, social, activity, lifespan, trees; `trait_cover`, a screen, not evidence) is dropped. Dropped: Heuglin's Bustard, Silvery-cheeked Hornbill, Livingstone's Turaco, Giant Coua, Red-and-yellow Barbet, White-backed Mousebird (1 ref), Brown-headed Barbet, Painted Sandgrouse, Collared Falconet. Kept but weak (P2 must find each quote): Vulturine Guineafowl, Double-banded Sandgrouse, Red-breasted Parakeet. Africa's medium band had no alternate after the first pass, so 5 more were fetched (Grey Crowned Crane, Southern Ground-hornbill, Arabian Bustard, Red-billed Buffalo-Weaver, Double-banded Sandgrouse); the first two exceed the 3,000,000 km² preference and carry a continent-scale tracer note.
- 2026-12-06 · S8: a bird with no native Country Occurrence but IUCN "Extant & Reintroduced (resident)" (California Condor, extinct in the wild 1987, released back into its former range) counts as resident there; `shortlist-summary.py` falls back to that list and names the route. The extant-native-resident rule otherwise stands: California Thrasher is dropped because the Red List codes the USA "Extant (breeding)" and only Mexico resident, so its only anchor (MEX, Baja) isn't its core range. Aliases added for BirdLife's `USA` and the Red List's "Bolivia, Plurinational States of".
- 2026-12-06 · S9: Oceania widened to 16 because most accounts are thin (ADW stubs on 13). Indonesian residence of every keeper but Papuan Hornbill is Papua (IDP); the hornbill also lives in Maluku, west of Lydekker's Line, so its IDN/IDP split is left for profiling (its anchor is PNG). Malleefowl's centroid falls in the Great Australian Bight (continent by nearest, no centroid country); its anchor is AUS from the Red List list. Laughing Kookaburra isn't in the pool; Tawny Frogmouth and Galah exceed 3,000,000 km² and weren't fetched.
- 2026-12-06 · S10: P2 tooling and rules. Per continent a hand-written `$A/sets-<continent>.json` (sets, picks, alternate, per bird: traits with source, quote and line, habitats, signs, candidate signs, Commons file, split); `$A/tools/draft-write.py draft` builds `birds-draft.json` from all of them (ids 9101+ per continent block, `range.countries` = the anchors held, sign clues categorised as the 78 do), and `csv` rewrites `birds-candidates.csv` and fills `traits_filled`/`quote_location` in `source-trials.csv`. Trait reading was split across two read-only subagents under `$A/s10-trait-brief.md` (the Table 1 rules, the reusable-sign list); I checked their calls. Habitats come from the Red List page when it has the classification, else BirdLife's old factsheet table, which is the same IUCN scheme (suitable or major; artificial ignored). Size only from a tier 1–2 mass, so the three ADW-stub birds (Ground Woodpecker, Southern Yellow-billed Hornbill, Cuckoo Roller) have no `size`. Red List year/category is the latest assessment an extract shows; where Crossref has a newer one the row says "confirm at profiling". An alternate stands in for its set's first pick in the dealer check.
- 2026-12-06 · S10: the dealer fills a 5-suspect set relatives-first, so on its continent each draft bird is dealt with the other draft birds (class Aves), not only its own designed set of 3. The designed sets stay the unit for the list (shared band and diet hint, splits); the CSV's split column records what the dealt deck and notes actually were.
- 2026-12-06 · S11: a bird whose IUCN habitat classification is artificial only (Sri Lanka Frogmouth: BirdLife table lists just "Heavily Degraded Former Forest") gets no game habitats, and `questionGroups` asks only what every suspect has a record for, so it removed every habitat question from any set it joined: all 6 Asia picks dealt "no set". Wikipedia's "tropical forest" isn't IUCN text (CONTENT_SOURCES habitats rule), so the frogmouth was dropped rather than given a habitat; Sirkeer Malkoha moved up to pick and Great Slaty Woodpecker (traits read by hand from the iucn and birdlife-wayback extracts) became AS2's alternate. AS2 now shares the invertivore hint only (two tiny, two small); AS1 shares both band and diet. `$A/tools/dealer-debug.ts` replays the greedy set fill and prints the splits, for any later "no set".
- 2026-12-06 · S11: sign calls kept strict: `loud_calls` needs the account to say the call carries far ("extremely loud" or "vocalizes very loudly" alone isn't enough: Indian Peafowl takes `screecher` instead, Great Hornbill and Blue-bearded Bee-eater get none); `territorial` not for display fights between males (Great Indian Bustard, mate competition) or "groups occupy large territories" (woodpecker); `face_markings` not for a "thin line" (malkoha). Social left out for all four AS1 birds: their accounts conflict (solitary vs flocks).
- 2026-12-06 · S11: with thin Asia accounts, the trogon and bee-eater share every asked trait, so the dealer fills Asia sets with 4 draft birds plus one of the 78 (Big-headed Turtle, Wallace's Flying Frog, Golden Snub-nosed Monkey) and deals `covering:feathers`. A legal deck, but a weak one: S17's signs (red head, beard/curved bill, casque, crest) are what will split the Asia birds.

- 2026-12-06 · S12: Sage Grouse's `size` is medium from ADW's stated "Average mass 2.4 kg" (the typical value, outside the 1.8–2.2 kg edge window), though AVONET's mass falls in the small band and ADW's 1–3 kg range has a 2.0 kg midpoint; no second tier-2 mass exists, so confirm at profiling. Social is left out where tier-2 accounts conflict (condor: ADW "not flocking birds" vs All About Birds "usually feed in groups"; amazon: communal roosts vs breeding pairs), as in S11. Gambel's Quail keeps `young: many` from ADW's usual 10–12 (AnAge average 11) over All About Birds' 5–15 range; confirm at profiling. Galliformes holds 3 of the 6 picks (3 different families), within D7's limits.
- 2026-12-06 · S13: Plumbeous Ibis (shortlist keeper) isn't used: no extract has its IUCN habitat classification (BirdLife's capture is the text page only, IUCN the 2018 old site), and S11 showed a bird with no game habitats blanks every set it joins. Stricter calls on the readers' output: Giant Coot gets no `flightless` (adults are too heavy to fly but the young fly, so the sign's "can't fly" would stretch; it's a candidate `too_heavy_to_fly`) and no `diet` (adults eat mostly water plants; animal prey is named only for chicks fed by parents); Hyacinth Macaw no `social` (ADW says both "usually seen in pairs" and "travel in large groups", and IUCN says Congregatory); Grey-breasted Mountain-toucan no `diet` (animal food is only "assumed" or "may"; 14 stomachs held only fruit) and no `social` ("singly, in pairs, or in small groups"). The coot's `systems` is freshwater, from its only IUCN habitat (inland wetlands), because the extract lacks the IUCN systems field: confirm at profiling. SA2 shares the medium band by AVONET only, since none of the three has a tier 1–2 mass, so the profiles carry no `size` yet.
- 2026-12-06 · S14: Australian Brushturkey and Satin Bowerbird (shortlist keepers) aren't used: neither has an IUCN habitat classification in any extract (no BirdLife details capture; IUCN old site only), and S11 showed a bird with no game habitats blanks every set it joins. Stricter calls on the readers' output: Papuan Hornbill no `trees` (only Wikipedia's "inhabiting the forest canopy"; it keeps the `often_in_trees` sign, which implies nothing); Pesquet's Parrot no `lifespan` (BirdLife's hedged "may have a lifespan of 20-40 years" sits on the 20-year edge); Malleefowl no `social` (called solitary, but pairs share a territory and mate for life) and no `loud_calls` (male booming, "carries far" not stated); Tasmanian Native-hen no `activity` (grazes by day, also calls at night); Superb Lyrebird no `forest_floor` (it glides down from trees and "rarely climbs" isn't stated) and no `loud_calls`. Tasmanian Native-hen fits the existing `one_island` sign (Tasmania counts), which isn't on the S10 reusable list, so it goes to S17 as a candidate. Raggiana, the hornbill's clutch and the OC2 birds' traits rest on Wikipedia (tier 4) because their ADW pages are stubs and BirdLife's text has no ecology: profiling needs a tier 1-2 account for each.
- 2026-12-06 · S16: bird names. 16 Red List orders and 24 families (picks + alternates), keyed on the CSV's `rl_order`/`rl_family`. Order names have no capital past the first letter (N3 checks it), so Cathartiformes is "Condors and vultures" (the family name and both glossary lines say "of the Americas"; "New World" would lowercase). One-species families (Shoebill, Cuckoo Roller, Plains-wanderer) use "which has only one living species", as for the 78. Pesquet's Parrot: Red List and AVONET say Psittacidae, eBird Psittaculidae; only Psittacidae is named, so if profiling finds Psittaculidae on the Red List page, that mission adds it. Witness nouns this adds via `groupNouns` (S17's S2 checks them): e.g. hawks, eagles, ducks, geese, swans, screamers, hornbills, hoopoes, condors, vultures, shorebirds, gulls, kingfishers, bee-eaters, rollers, cuckoos, coucals, roadrunners, chickens, pheasants, cranes, rails, bustards, birds, pelicans, herons, ibises, woodpeckers, toucans, parrots, cockatoos, trogons, quetzals, crows, jays, magpies, cotingas, curassows, guans, chachalacas, megapodes, lyrebirds, quails, grouse, turkeys, partridges, coots, gallinules.
- 2026-12-06 · S17: bird signs. Four new body signs, each dealt as a witness note on its continent (2+ holders in the dealt set, not all): `feather_crest` (13 holders; a note in 11 of the 40 continent deals, 11 world), `bare_face` (15; 14 continent, 13 world), `casque` (4 hornbills; 2 continent, both Africa, 4 world), `breast_band` (Great Indian Bustard, Red-headed Trogon; 2 continent, Asia). The feather signs imply `covering:feathers` (witness says "feathers", so a furred or bare-faced mammal in the deal can't read as a holder); `casque` implies nothing (D12: turtles and the platypus have beaks). Not added: `throat_sac`/`throat_balloon_display` (a frog's vocal sac reads the same, and the Kori's is an inflated gullet, not bare skin), `eyelashes` (most mammals have them), `hooked_bill` (every parrot and raptor plus the Big-headed Turtle would need it, and the 78 stay untouched), `lek_display`/`dust_bathing`/`sexes_differ` (too few dealt holders, or too many unquoted ones), `long_tail` (not for birds, finding 8). Reused existing signs where meaning, witness, implies and denies hold: `face_markings` (Cuckoo Roller's black eye-stripe, its first note), `leg_spurs` (Indian Peafowl, Ocellated Turkey), `white_tail_tip` (Great Hornbill, Sirkeer Malkoha, Salvin's Curassow), `fast_runner` (Tasmanian Native-hen, 52 km/h), `stores_food` (Yellow-billed Magpie's caching). `one_island` is not reused for the Native-hen: the Red List adds an introduced population on Maria Island, a second island, so it needs a ruling at profiling. S2 caught a giveaway: `feeds_on_ground`'s witness says "ground", which the Southern Ground-hornbill's name gives away, so that bird loses the sign (existing witnesses are never reworded). S16 had missed Ramphastidae (Keel-billed Toucan, Grey-breasted Mountain-toucan): added "the toucans" and its glossary line, with N1–N2 failing first. Every new holder carries a verbatim quote and line (`sets-*.json` `signs[].where`). Still no witness note: Blue-bearded Bee-eater (pick), Andean Guan and Plains-wanderer (alternates); their decks still split them.
- 2026-12-06 · S18: robots.txt checked for every route (it hadn't been before). Birds of the World disallows AI agents by name (`Claude-User`, `ClaudeBot`, `anthropic-ai`) and marks pages `noarchive`: rejected, live and Wayback; one probe fetch of the Kori Bustard introduction came before robots.txt was read, its text discarded. datazone.birdlife.org disallows `anthropic-ai`, `ClaudeBot`, `Claude-Web`, `ChatGPT-User`: the S6–S14 BirdLife fetches (live + Wayback, 88 birds) predate this. BirdLife supplied 27/40 country lists, 30/40 habitat lists and traits for 10 list birds, so dropping it is the owner's call: H30 (recommends (a), Red List copies plus the owner saving assessment PDFs with H28's maps). Until he answers, agents make no BirdLife fetches and S19 documents `birdlife` as held, with no `sources.json` key. The existing extracts stay private in `$A`, unused for new work.
- 2026-12-06 · S18: ADW's robots.txt asks `Crawl-delay: 8`; S6's tool used 1.1 s per host. S19's doc says ≥ 8 s for ADW. All About Birds (Wayback), IUCN (Wayback), Wikipedia, Commons, Crossref: no AI-agent rule.
- 2026-12-06 · S18: panel Kori Bustard, Indian Peafowl, California Condor, Hyacinth Macaw, Superb Lyrebird (5 continents, 5 orders), chosen for full accounts on several routes; their existing S7–S9 rows were complete, so no re-fetch (which would have hit BirdLife again). What each route states on its own was read from the extracts by a read-only subagent under `s10-trait-brief.md`, recorded in the rows' `notes` (`states: …`), so `traits_filled` keeps its meaning (traits the draft took from the route). `allaboutbirds` adopted on 3 North America list birds (Sage Grouse, Gambel's Quail, Yellow-billed Magpie); the Condor's capture also states young, diet and social. eBird: 39/40 identical in 2021 and 2026; Yellow-billed Magpie is `Pica nutalli` at BirdLife, `Pica nuttalli` at eBird (spelling only; the crosswalk joins it).
- 2026-12-06 · S19: `CONTENT_LICENSE.md` unchanged: neither condition applies (`birdlife` held on H30, so no key or row; AVONET not adopted for `size`). `allaboutbirds` items are facts in our own words, which the default row covers; Cornell's terms forbid copying text, not stating facts. Its `citeAs` is `{cite} Accessed {accessed}.` with the `ngo` fallback form (`Cornell Lab of Ornithology. n.d. <page title>. All About Birds.`), because Life History pages carry no citation line (checked on the 8 captures). The `## Birds` section names the 4 S17 reuses (`leg_spurs`, `white_tail_tip`, `fast_runner`, `stores_food`) beside finding 8's list, and the S17 signs not added, so later missions don't re-decide them.
- 2026-12-06 · S20: no band change recommended, so no H31. The game bands split birds about half as often as the 78 (pool `1 − Σp²` 0.32–0.48 per continent vs the 78's 0.50–0.75), and 30 g / 500 g edges would lift the pool to 0.61–0.73. But the dealer never needed size for the list: 0 size questions in 40 continent rounds, 1 in 40 world rounds; habitat, region, diet, young and covering plus 14 signs carry them. Size is also often unaskable for birds: only 16 of the 40 have an account-stated `size` (AVONET isn't a `size` source, `licences.md`), and the dealer deals only questions every suspect answers. New edges would re-band the 78's 18 tiny/small animals and move balance (Out). Revisit after the first bird mission's bot run, if its continent's birds are mostly tiny or small.
- 2026-12-06 · S26: the eBird identity note was wrong twice over (S18's "39/40, magpie spelling"): all 40 keep code and scientific name across 2021→2026 (the pool requires it); the one row that differs is Southern Ground-hornbill's family (Bucorvidae → Bucerotidae), and the magpie's `nutalli`/`nuttalli` is BirdLife vs eBird. BirdLife's "versioned" acknowledgement is its readme line, whose download date is the version (the checklist file carries no version number). `$A/licences.md` aligned with D5 (`EltonTraits_Other` not measured).

## Log

- 2026-12-06 07:35 UTC · Baseline: typecheck, lint exit 0; `npm test` 248/248 (64.7 s); bot exit 0 (`balance-before.txt`); E2E 1566/1566 (`e2e-baseline/`). Dev copy has no `ref`; 5 continents open.
- 2026-12-06 08:10 UTC · Architecture: `architect` wrote findings (no clean BirdLife↔eBird join; crosswalk xlsx-only; size 74.5% tiny; no bird names in game) and target design D1–D14 (xlsx/CSV readers on Node built-ins, `scripts/bird-ref.ts` drop+rebuild `ref` with in-transaction db/role guard, centroid-in-outline continents, names before signs). Plan-only change; no DB writes.
- 2026-12-06 08:25 UTC · Fable review: APPROVE_WITH_CHANGES, 2 MUST-FIX (AVONET mass source filter; eBird ORDER/EXTINCT mapping), 4 missed, 5 should-consider; reviewer checked xlsx/CSV facts in a temp dir. Plan-only change.
- 2026-12-06 08:55 UTC · Astra review: APPROVE_WITH_CHANGES, 5 MUST-FIX (eBird ORDER/EXTINCT; AVONET mass provenance + workbook licence; per-pick residence evidence; validate sets with `pickSuspectSet`; reload only the 4 owned tables, no `DROP SCHEMA CASCADE`), 3 should-consider. Plan-only change.
- 2026-12-06 08:18 UTC · Gemini review: APPROVE_WITH_CHANGES, 4 MUST-FIX (shared-country coverage so picks enter continent rounds; no no-sandbox Chromium on BirdLife pages; AVONET attribution vs trait-citation pipeline; sign reuse must check witness/implies, not meaning only), 5 should-consider. Plan-only change.
- 2026-12-06 08:30 UTC · Revision: `architect` resolved all 12 MUST-FIX (eBird ORDER/EXTINCT; AVONET measured mass + data licence, no trait citation; residence per pick; dealer check replaces 6×6 matrix; scoped 4-table reload, exported-env guard, refusal on dev; anchor-country rule; BirdLife curl only; sign reuse checks witness/rules), Fable MISSED, most should-consider; 5 Decisions. Plan-only change.
- 2026-12-06 08:44 UTC · Steps: `planner` wrote S1–S22 (downloads+licences, loader tests-first, ref load on dev, pool SQL, research tools, per-continent shortlists+sets with dealer check, H28/H29 at S15, names, signs, route trials, source docs, tracer+size-band, candidates doc, scope check), Verification, Failure modes, Risks. Plan-only change.
- 2026-12-06 08:50 UTC · S1: AVONET workbook (md5 1445afdc… ok) and eBird taxonomy 2021/2026 (10,824 / 11,201 species rows, headers incl. ORDER, TAXON_ORDER, EXTINCT, CATEGORY, FAMILY_SCI_NAME) downloaded with READMEs; `$A/licences.md`: AVONET ok in `ref`, not as `size` source (no data licence found); eBird non-commercial + attribute; BirdLife no redistribution + cite. Base: typecheck, lint exit 0; `npm test` 248/248 (65 s). Disk 1.3 GB free.
- 2026-12-06 09:20 UTC · S2: tests first (`tests/birdRef/csv.test.ts` C1–C9, `xlsx.test.ts` X1–X10, zips built in code by `tests/birdRef/zip.ts`): 33 new tests failed on the stubs, then passed with `scripts/birdRef/csv.ts` + `xlsx.ts` (Node built-ins; xlsx rows padded to sheet width, styled empty `<c/>` cells read as ''). Smoke `$A/parse-smoke.txt`: AVONET1_BirdLife 11,009×37, crosswalk 11,352 (9 cols, G–I blank headers), BirdLife 11,185, eBird 10,824 / 11,201; 1.5 s, 304 MB peak RSS. Base: typecheck, lint exit 0; `npm test` 281/281 (66 s).
- 2026-12-06 09:50 UTC · S3: distinct values of the checked columns read first (`$A/distinct-smoke.txt`: 8 RL categories, True/False booleans, 7 match types incl. `1BL to 1eBird*` ×62, `Migration` NA ×23, eBird CATEGORY species only, EXTINCT `true`/blank). Tests first (`tests/birdRef/tables.test.ts` F1–F9, `guard.test.ts` G1–G7): 27 new tests failed on stubs, then passed with `scripts/birdRef/tables.ts` (header lookup, typed cell readers, duplicate/null key checks) and `guard.ts` (`refusal`, `preConnectRefusal`). Smoke appended to `$A/parse-smoke.txt`: 11,185 / 11,009 / 11,352 / 10,824 + 11,201 rows, no duplicate keys, 1.6 s. Base: typecheck, lint exit 0; `npm test` 308/308 (65 s).
- 2026-12-06 09:12 UTC · S4: `scripts/bird-ref.ts` (pre-connect check, all four files parsed, then one transaction: `refusal()` on db/role, `CREATE SCHEMA IF NOT EXISTS ref`, per table DROP (no CASCADE)/CREATE with D3 keys/COMMENT/`json_populate_recordset` insert). `$A/ref-load.txt`: run 1 `--target phaser_june` refused exit 1, run 2 no `DATABASE_URL` refused exit 1 (no db/count lines), runs 3 and 4 `phaser_june_dev`/`critter_dev` 11185 / 11009 / 11352 / 22025 both times (3.8 s, 370 MB RSS), run 5 lists the 4 tables with comments; join spot check (ostrich → `ostric2`) ok. `DATABASE_ACCESS.md`: `ref` subsection + route row. Base: typecheck, lint exit 0; `npm test` 308/308 (65 s). Disk 1.3 GB free.
- 2026-12-06 09:40 UTC · S5: `docs/research/birds-candidates.sql` (read-only, 15 min timeout, D5 rules, D6 continent inside/nearest ≤2°, `centroid_country` with IDP, band, deterministic order); `$A/birds-pool.csv` 3,911 rows, one per SIS ID, 31 AVONET orders, 192 families, 28 s. Per continent (birds / orders / families): South America 1,459 / 24 / 68; Africa 804 / 27 / 83; Asia 636 / 21 / 73; Oceania 500 / 20 / 72; North America 473 / 16 / 62; none 39. Bands: tiny 2,902, small 930, medium 75, large 4. Centroid at sea (`centroid_country` empty): 395, mostly Asia/Oceania islands; IDP 72. AVONET vs eBird 2026 differ on order for 192 (Caprimulgiformes→Apodiformes 153, Struthioniformes→Tinamiformes 23…) and family for 158 (Psittacidae→Psittaculidae 70…). Rule check `$A/pool-rules-check.txt` (`$A/tools/pool-rules-check.sql`, per-bird flags, independent count 3,911 = CSV): pass Casuarius casuarius/bennetti/unappendiculatus (in CSV); one-rule fails, absent from CSV: Tetraogallus caucasicus (altitudinal migrant), Larus leucophthalmus (seabird), Trachyphonus usambiro (Many BL to 1eBird), Nothoprocta taczanowskii (mass Inferred), Rhea americana (genus changed). Base: typecheck, lint exit 0; `npm test` 308/308 (65 s). Disk 1.3 GB free.
- 2026-12-06 09:25 UTC · S6: `$A/tools/` `fetch-routes.mjs` (wikipedia, adw, allaboutbirds Wayback, birdlife static, birdlife-wayback, crossref, iucn Wayback new/pdf/old, commons), `dealer-check.ts`, `draft-template.json`; `$A/birds-draft.json` = `[]`. Smoke: `$A/anchors.txt` 80 codes (NA 9, Asia 14, Africa 43, SA 11, Oceania 3), 0 draft birds; template + synthetic alternate deal on africa with no warning, alternate's pool drops its pick; `fetch-routes` on Greater Roadrunner + African Hawk-eagle wrote 16 rows (8 routes each, re-run replaced not duplicated), no `*.htm*` (232 KB text). Roadrunner: wiki 47 refs, ADW 17 sections, AAB capture 2026-09, IUCN new+pdf (Cuculiformes/Cuculidae, country list), Commons 28; hawk-eagle: ADW stub, no AAB, IUCN old-site only (older assessment). Base: typecheck, lint exit 0; `npm test` 308/308 (65.8 s). Disk 1.3 GB free.
- 2026-12-06 10:15 UTC · S7: `fetch-routes` on 21 Africa + 18 Asia pool birds (`$A/s7-fetch-summary.txt`, `source-trials.csv` +39 birds, no `*.htm*`, 3.0 MB). `$A/shortlist.csv` (39 rows, P1 columns: RL vs AVONET vs eBird taxonomy, countries mapped to game codes + route, anchors held, trait screen, accounts, Commons, Red List URL, tracer risk): Africa 15 kept of 21, 11 RL orders, bands medium 6 / small 7 / tiny 2, every keeper anchored by its centroid country; Asia 15 kept of 18, 12 orders, medium 7 / small 4 / tiny 4, all anchored (no PHL/JPN/TWN endemics, so no linked pair needed). Every keeper has ≥6 licensed Commons candidates and a Red List URL. Base: typecheck, lint exit 0; `npm test` 308/308 (64 s). Disk 1.3 GB free.
- 2026-12-06 10:35 UTC · S8: `fetch-routes` on 15 North America + 17 South America pool birds (`$A/s8-fetch-summary.txt`, `source-trials.csv` +31 birds, no `*.htm*`, 5.2 MB total). `$A/shortlist.csv` now 71 rows: North America 13 kept of 15, 7 RL orders (≤3 per family), medium 3 / small 9 / tiny 1, all anchored (USA, CAN, MEX, BLZ, GTM, HND), 7 USA/CAN residents with an All About Birds capture (condor, roadrunner, sage grouse, prairie-chicken, Gambel's quail, yellow-billed magpie, Nuttall's woodpecker); dropped Bare-throated Tiger-heron (thin) and California Thrasher (not resident in its core country). South America 15 kept of 17, 11 orders, medium 3 / small 12, ranges 28k–1.75M km² (none continent-scale), all anchored; dropped Horned Coot and Chaco Owl (thin). Taxonomy flags: Northern Potoo (eBird Nyctibiiformes), Patagonian Tinamou (eBird Tinamiformes). Base: typecheck, lint exit 0; `npm test` 308/308 (65 s). Disk 1.2 GB free.
- 2026-12-06 10:50 UTC · S9: `fetch-routes` on 16 Oceania pool birds (`$A/s9-fetch-summary.txt`, `source-trials.csv` +16 birds, no `*.htm*`, 6.3 MB). `$A/shortlist.csv` now 87 rows: Oceania 15 kept of 16, 9 RL orders (Struthioniformes, Galliformes, Columbiformes, Passeriformes, Psittaciformes, Bucerotiformes, Gruiformes, Charadriiformes, Caprimulgiformes; ≤2 per family), large 2 / medium 2 / small 10 / tiny 1, all anchored (AUS 9, PNG 8; no linked pair needed). Dropped Gurney's Eagle (thin, 4 Commons). Weak (P2 needs a second account): Victoria Crowned-pigeon, Raggiana Bird-of-paradise, Papuan Frogmouth. Taxonomy flags: cassowaries (eBird Casuariiformes), Papuan Frogmouth (eBird Podargiformes), Pesquet's Parrot (eBird Psittaculidae). Tracer: Tasmanian Native-hen and Plains-wanderer one-country ranges. Base: typecheck, lint exit 0; `npm test` 308/308 (66 s). Disk 1.3 GB free.
- 2026-12-06 11:05 UTC · S10: Africa sets in `$A/sets-africa.json` → `birds-draft.json` (8) → `$A/dealer-check.txt` → `$A/birds-candidates.csv` (8 rows, D8 columns; eBird names from the 2026 taxonomy). AF1 (medium + omnivore hint): Kori Bustard, Grey Crowned Crane, Southern Ground-hornbill; alt Shoebill. AF2 (small + invertivore hint): Ground Woodpecker, Southern Yellow-billed Hornbill, Cuckoo Roller; alt Pale Chanting-goshawk. 5 RL orders among the 6 picks, Bucerotidae ×2 (max). Dealer: `[africa] PASS` all 8, 0 FAIL; decks deal diet, young, region, habitat, system, lifespan; notes dealt: feeds_on_ground, loud_calls, territorial, throat_patch, face_markings. Cuckoo Roller gets no witness note (thin account). Commons: 8 thumbnails viewed, all live birds of the species after one swap (Ground Woodpecker's first file is a painting → `Geocolaptes olivaceus -South Africa-8.jpg`). S17 sign candidates with 2+ holders in a dealt set: casque (both hornbills), crest (Kori, crane, shoebill), bare red face skin (ground-hornbill, goshawk), throat sac (crane, ground-hornbill), eyelashes (both hornbills). Base: typecheck, lint exit 0; `npm test` 308/308 (66 s); repo unchanged. Disk 1.2 GB free.
- 2026-12-06 11:03 UTC · S11: Asia sets in `$A/sets-asia.json` (traits by two read-only subagents under `s10-trait-brief.md`, checked; woodpecker by hand) → `birds-draft.json` (16) → `$A/dealer-check.txt` → `birds-candidates.csv` (16 rows). AS1 (medium + mixed diet): Indian Peafowl, Great Hornbill, Great Indian Bustard; alt Green Peafowl. AS2 (invertivore hint): Red-headed Trogon, Blue-bearded Bee-eater, Sirkeer Malkoha; alt Great Slaty Woodpecker. 6 RL orders among the 6 picks, ≤2 per family. First run: 6 Asia FAIL ("no set": Sri Lanka Frogmouth has no game habitats), frogmouth dropped; final dealer `[asia] PASS` all 8, Africa still 8/8, 0 FAIL. Asia decks deal covering, diet, habitat, region, young; notes dealt: fruit_eater, seed_spreader, often_in_trees, loud_calls. Trogon, bee-eater, malkoha, peafowl and bustard get no witness note on asia. Commons: 9 thumbnails viewed, all live birds of the species (frogmouth's first file swapped for a clearer one). Base: typecheck, lint exit 0; `npm test` exit 0 (66 s); repo unchanged; no `*.htm*`. Disk 1.2 GB free.
- 2026-12-06 11:10 UTC · S12: North America sets in `$A/sets-north-america.json` (traits from two read-only subagents under `s10-trait-brief.md`, checked: condor and amazon social left out because their accounts conflict; amazon habitats from BirdLife's 2021 table) → `birds-draft.json` (24) → `$A/dealer-check.txt` → `birds-candidates.csv` (24 rows). NA1 (medium band): California Condor, Ocellated Turkey, Great Curassow; alternate Sage Grouse (ADW 2.4 kg). NA2 (small band and omnivore hint): Gambel's Quail, Yellow-billed Magpie, Yellow-naped Amazon; alternate Keel-billed Toucan. Picks span 4 Red List orders (Cathartiformes, Galliformes ×3 in 3 families, Passeriformes, Psittaciformes), at most 1 per family; 3 picks have an All About Birds capture (condor, quail, magpie). Dealer: `[north-america] PASS` for all 8, Africa 8/8 and Asia 8/8 still pass, 0 FAIL. North America decks deal diet, habitat, region, young and trees; notes dealt: territorial, feeds_on_ground, forest_floor, face_markings, fruit_eater. Commons: 10 thumbnails viewed, all live birds of the species after 2 swaps (the condor's first file was a blurry juvenile in flight, and the amazon's showed no nape patch). Base: typecheck and lint exit 0; `npm test` 308/308 (67 s); repo unchanged; no `*.htm*`. Disk 1.2 GB free.
- 2026-12-06 11:25 UTC · S13: South America sets in `$A/sets-south-america.json`. Traits come from two read-only subagents working under `s10-trait-brief.md`; I checked them and made 6 calls stricter (Decisions). Then `birds-draft.json` (32) → `$A/dealer-check.txt` → `birds-candidates.csv` (32 rows). SA1 (small band, fruit diet hint): Hyacinth Macaw, Andean Cock-of-the-rock, Grey-breasted Mountain-toucan; alternate Long-wattled Umbrellabird. SA2 (medium band by AVONET, plants-or-mixed hint): Northern Screamer, Giant Coot, Salvin's Curassow; alternate Andean Guan. The 6 picks are in 6 Red List orders (Psittaciformes, Passeriformes, Piciformes, Anseriformes, Gruiformes, Galliformes), 1 per family. Dealer: `[south-america] PASS` for all 8; Africa, Asia and North America still 8/8 each; 0 FAIL. Each South America set is dealt with one of the 78 (Floreana Giant Tortoise, Andean Bear, Suriname Toad, Dyeing Poison Dart Frog). Decks deal covering, system, habitat, young and birth; notes dealt: fruit_eater, seed_spreader, feeds_on_ground, face_markings, territorial. The guan gets no witness note. As in Asia the decks are weak, and S17's signs are what will split these birds: crest on 4 of them, and bare face skin. Commons: 8 thumbnails viewed, all live birds of the species after 1 swap (the toucan's first file was a watercolour). Base: typecheck and lint exit 0; `npm test` 308/308 (66 s); repo unchanged; no `*.htm*`. Disk 1.2 GB free.
- 2026-12-06 11:55 UTC · S14: Oceania sets in `$A/sets-oceania.json`. Traits come from two read-only subagents working under `s10-trait-brief.md`; I checked them and made 8 calls stricter (Decisions). Then `birds-draft.json` (40) → `$A/dealer-check.txt` → `birds-candidates.csv` (40 rows). OC1 (small band, plants-or-mixed diet hint, New Guinea forest): Papuan Hornbill, Pesquet's Parrot, Raggiana Bird-of-paradise; alternate Palm Cockatoo. OC2 (small band, Australian ground birds; diets mixed ×2, insects ×1): Malleefowl, Tasmanian Native-hen, Superb Lyrebird; alternate Plains-wanderer. The 6 picks are in 5 Red List orders (Bucerotiformes, Psittaciformes, Passeriformes ×2 in 2 families, Galliformes, Gruiformes), 1 per family; anchors AUS or PNG for all 8, no linked pair needed. Dealer: `[oceania] PASS` for all 8; Africa, Asia, North America and South America still 8/8 each; 0 FAIL. Oceania decks deal diet, young, habitat:savanna and region (melanesia / australia-nz); notes dealt: fruit_eater, seed_spreader, throat_patch, territorial, feeds_on_ground. The Plains-wanderer gets no witness note. Commons: 10 thumbnails viewed, all live birds of the species after 2 swaps (the hornbill's first file was a distant silhouette, the lyrebird's hidden behind ferns). Base: typecheck and lint exit 0; `npm test` 308/308 (66 s); repo unchanged; no `*.htm*`. Disk 1.2 GB free.
- 2026-12-06 12:10 UTC · S15: `B dealer-check` over all continents (78 + 40 draft birds, alternates swapped in for their pick): `[africa]`, `[asia]`, `[north-america]`, `[south-america]`, `[oceania]` PASS 8/8 each, 40 PASS, 0 FAIL (output identical to S14's; the 3 WARNs are existing animals with no countries). Continent checks on `birds-candidates.csv` (Red List taxonomy): picks' orders Africa 5, Asia 6, North America 4, South America 6, Oceania 5; max per family 2 (Africa, Bucerotidae) else 1; each alternate swapped for its pick still meets ≥3 orders and ≤2 per family. No linked pairs: all 40 anchored, every anchor in its continent's `anchors.txt` set and in the bird's country list. All 40 rows have the brief's fields and D8's extras (no blank required cell; 40 distinct SIS IDs, eBird codes and Red List URLs; alternates name their pick). Handoff: H28 (Red List map downloads, 40 distinct `iucnredlist.org/species/` URLs grouped by continent, alternates marked) and H29 (map vs page countries) added under Open in `/srv/critter-ai/handoff/critter-connect.md`. Base: typecheck, lint exit 0; `npm test` 308/308 (65.5 s). Repo unchanged except this plan. Disk 1.2 GB free.
- 2026-12-06 11:38 UTC · S16: `tests/clueGame/birdNames.test.ts` (N1–N5, 16 orders + 24 families from the 40 rows) written first: N1–N4 failed (no names/entries), N5 passed as a guard. Then `ORDER_NAMES`/`FAMILY_NAMES` (`speciesInfo.ts`) and 41 glossary entries (`Aves` + orders + families, `glossary.ts`): N1–N5 pass. Base: typecheck, lint exit 0; `npm test` 313/313, 65.7 s. Bot: `cmp` identical. Disk 1.2 GB free.
- 2026-12-06 12:21 UTC · S17: tests first: `tests/clueGame/birdSigns.test.ts` (S1–S5; 40 list birds with real country names), A1 202→206, `Ramphastidae` added to birdNames N-lists; all failed for the stated reasons (unknown signs, count, missing name). Then 4 signs in `signs.ts` (`feather_crest`, `bare_face`, `breast_band`, `casque`) and Ramphastidae name + glossary. S2 caught `feeds_on_ground` naming the Southern Ground-hornbill: dropped from that bird. Sign holders added to `$A/sets-*.json` by `$A/tools/s17-sets.py` (verbatim quotes, line refs) → `draft-write.py draft` → `B dealer-check` (40 PASS, 0 FAIL, dealt sets unchanged, all 4 new signs dealt on a continent; 6 birds gained their first note) → `s17-sets.py notes` → `draft-write.py csv`; `B sign-check` (new tool: sign rules + witness names on the full drafts) 40/40 clean. Base: typecheck, lint exit 0; `npm test` 318/318, 66 s. Bot: `cmp` identical. E2E: run 1 1565/1566 (round 1 move 8 "no row moves until settled", a board-timing check this change doesn't touch); run 2 exit 0, 1566/1566 (`$A/s17-e2e.txt`).
- 2026-12-06 13:10 UTC · S18: route trials. Panel of 5 (one per continent, 5 orders) through all 10 routes: 50 complete rows in `source-trials.csv` (+5 `bow`, +40 `ebird` from one guarded read-only query, `$A/ebird-identity.csv`). `$A/source-trials-tally.txt` (`$A/tools/s18-trials.py`): list birds with ≥1 trait used: wikipedia 24, adw 15, birdlife 10, iucn 7, allaboutbirds 3 (all 3 North America) → wikipedia, adw, iucn, allaboutbirds adopted; crossref (40/40 Red List URLs), commons (40/40), ebird (39/40 identical, 1 spelling) adopted for non-trait use; bow rejected (robots.txt blocks AI agents; paywall); birdlife live rejected (no species data statically), `birdlife` held: robots.txt disallows AI agents → handoff H30. `licences.md`: All About Birds terms (Cornell, cite facts, no copying; no attribution clause), BoW, BirdLife robots, ADW crawl-delay 8. Base: typecheck, lint exit 0; `npm test` exit 0, 66 s (repo unchanged). Disk 1.2 GB free.
- 2026-12-06 13:35 UTC · S19: `docs/CONTENT_SOURCES.md` `## Birds` (identity, trait table, sign lists incl. S17's 4 signs and reuses, routes table with S18 tally per route, AVONET `size` rule + first-credit rule, `FULL_CITATION_KEYS` note), Source tiers row, `allaboutbirds` citation row, Research access (Birds: All About Birds Wayback, eBird API, `ref`, BirdLife held H30, BoW never; ADW ≥ 8 s). `sources.json` id 18 `allaboutbirds` (tier 2). `CONTENT_LICENSE.md` unchanged (Decisions). Base: typecheck, lint exit 0; `npm test` 318/318, 66 s. Bot: `cmp` identical. Disk 1.2 GB free.
- 2026-12-06 12:50 UTC · S20: tracer: no list bird's PNG in `iucn-maps/` yet (12:37 UTC; only the foundations' 6), so nothing traced and no swap; H28 still waiting. Size bands: `$A/size-bands.sql` (read-only, 15 min, list and pool fed from the mission CSVs via `tools/csv-json.py`, AVONET mass from `ref`) → `$A/size-bands.txt`, plus deduction counts (`tools/s20-carriers.py` on `dealer-check.txt`). List (picks, AVONET): 1 of 10 sets spans 2 bands (AS2), 3 of 10 with 30 g / 500 g edges; 38/75 continent pairs differ (45/75); Oceania's 6 all small. Pool per continent `1 − Σp²`: Africa 0.399, Asia 0.481, North America 0.351, Oceania 0.468, South America 0.317 (0.61–0.73 with the edges); the 78 per place 0.50–0.75. Selection effect: sets were picked to share a band, and the list skews large (12 of 30 picks medium vs 2–5% of the pool), so the pool figure is the fair one. Verdict: no band change (Decisions), no H31. Base: typecheck, lint exit 0; `npm test` 318/318, 65 s. Disk 1.2 GB free.
- 2026-12-06 12:46 UTC · S21: `$A/birds-candidates.csv` already complete (40 rows × 38 D8 columns; blanks only `alternate_of` on picks, `taxonomy_differs` where none, `signs`/`candidate_signs` where none). `docs/research/birds-candidates.md` (239 lines): method (pool SQL rules, shortlist, anchors, sets, dealer check, signs), 10 sets × 4 birds (BirdLife/eBird names, Latin, SIS ID → Red List URL, eBird code, RL order · family, band, anchor, Commons link, dealt splits; shares written from account diets, no AVONET/BirdLife cells), eBird.org credit, NA All About Birds note (3 picks, minimum met), size-band finding as aggregates, next steps (H28). Tables from `$A/tools/s21-tables.py`. `AGENTS.md`: one Birds line under Where Things Live (candidates doc, `scripts/bird-ref.ts`, `ref`). Base: typecheck, lint exit 0; `npm test` 318/318. V7: `rg` on `ref.` tables lists nothing outside the loader; no csv/xlsx/zip in the diff; mass/trophic/category grep hits are method prose only. Disk 1.2 GB free.
- 2026-12-06 12:48 UTC · S22: scope and artifact check. V7: nothing outside the loader reads `ref` (rg empty), no csv/xlsx/zip in the diff, candidates-doc hits are method prose only (criteria line, band edges, split table headers). V8: `$A/final-scope.txt` (23 files, +2808/−3); allowlist filter prints nothing. V9: all named artifacts present (candidates 40 rows, dealer 40 PASS 0 FAIL, source-trials/, e2e-baseline/); `final-*`, `ref-load-final.txt`, `e2e-final/` come from the final Verification. H28, H29, H30 in handoff. Deleted `$A/s17-e2e.txt`; no `/tmp/cc-birds-*`, raw pages or repo `e2e-artifacts/` left. Base: typecheck, lint exit 0; `npm test` 318/318 (66 s). Disk 1.2 GB free.
- 2026-12-06 12:52 UTC · Astra code review (`astra-review --code origin/main`, exit 0): APPROVE_WITH_CHANGES, 6 MUST-FIX (CSV last-record drop, loader row counts, pool `<> 'Marine'`, BirdLife/AVONET credits, AVONET mass in plan, dealer result conditional on H30), 5 SHOULD-CONSIDER. All accepted → S23–S27.
- 2026-12-06 12:55 UTC · S23: C10 added to `tests/birdRef/csv.test.ts` (`'a,b\nc,'` → `[['a','b'],['c','']]`, plus `'a,'`); failed first (only the header row came back), then fixed `scripts/birdRef/csv.ts`: the end-of-file comma branch now pushes the row with its empty last field. Base: typecheck, lint exit 0; `npm test` 319/319 (65.5 s).
- 2026-12-06 12:58 UTC · S24: failure modes R1–R5 written first (plan, `guard.test.ts` header); R tests failed on a stub (no refusal), then `countRefusal` in `scripts/birdRef/guard.ts` (names every mismatch, unpinned and unread files) and `EXPECTED_ROWS` in `scripts/bird-ref.ts` (BirdLife 11185, AVONET 11009, crosswalk 11352, eBird 2021 10824, 2026 11201), checked after `readTables`, before `connect()`. `$A/s24-ref-load.txt`: a copy with the BirdLife CSV one record short refused before connecting (exit 1); the real files load 11185 / 11009 / 11352 / 22025 (exit 0). Base: typecheck, lint exit 0; `npm test` 325/325 (66.4 s). Disk 1.2 GB free.
- 2026-12-06 13:01 UTC · S25: pool SQL now `av.habitat <> 'Marine'` (D5; header comment says habitat known); re-run read-only on dev in G: 3,897 rows (was 3,911; the 14 dropped all had blank AVONET habitat: South America 9, Asia 4, Oceania 1), other rows identical, all 40 list birds still in; `$A/birds-pool.csv` replaced. `$A/size-bands.sql` re-run on it: pool counts Asia 632, Oceania 499, South America 1,450, splits unchanged at 2 dp; `$A/size-bands.txt` refreshed (carriers block kept). `birds-candidates.md` totals, method line and size-band table updated. Base: typecheck 0, lint 0, npm test 325/325 in 67.1 s.
- 2026-12-06 13:05 UTC · S26: candidates doc gets BirdLife (download-dated) and Tobias et al. 2022 AVONET credits, Pesquet's companion list fixed (Papuan Hornbill, per `dealer-check.txt`); plan S12 Decision drops AVONET's numeric mass; CONTENT_SOURCES eBird identity row corrected (40/40 code+name, 1 family move; BirdLife vs eBird magpie spelling), mass-source rule drops `EltonTraits_Other` (D5). V7 checks clean. Base: typecheck, lint exit 0; `npm test` 325/325, 67 s. Disk 1.2 GB free.
- 2026-12-06 13:20 UTC · S27: `$A/tools/no-birdlife.py` copies the drafts to `$A/birds-draft-no-birdlife.json` without BirdLife evidence (35 birds changed: 30 habitat lists by `habitats_route`, 27 traits, 16 signs; countries kept; `birds-draft.json` untouched, changes in `$A/no-birdlife-changes.txt`). `B dealer-check` on it → `$A/dealer-check-no-birdlife.txt`: 40 draft birds, 5 FAIL, as Astra found: picks Great Curassow, Northern Screamer, Salvin's Curassow, Tasmanian Native-hen and alternate Sage Grouse, each 'no set' on its continent after losing its habitats. `birds-candidates.md` step 5 marks 40/40 conditional on H30 and names the 5; Next gets the option (a) work; H30's Why gets the cost. Base: typecheck, lint exit 0; `npm test` 325 pass in 66.3 s.
- 2026-12-06 13:40 UTC · Final Verification: typecheck, lint exit 0; `npm test` 325/325; bot `cmp` identical; E2E 1566/1566, rounds same as baseline (`$A/e2e-final/`); `ref` reload 11185/11009/11352/22025, both refusals exit 1 with nothing written; pool SQL `cmp` identical (3,897); V7 empty, V8 allowlist empty (23 files), V9 all artifacts present, dealer 40 PASS 0 FAIL, H28–H30 present. Summary written, `status: done`.
- 2026-12-06 14:34 UTC · Release: no rebase (base unchanged); typecheck/lint 0, test 325/325; PR #94 CI check+e2e pass; merged `0777938d`; deployed, version.txt matches, smoke 200s + new text live.

## Summary

Branch `agent/cc-birds-list` (23 files, +2924/−3 against `origin/main` `5ae77d43`). Everything the Definition of done asks for is done, except what waits on the owner: H28 (maps), H29 (which wins on countries) and H30 (BirdLife). No animal content changed, so no content build is needed.

**What changed.**
- **`ref` on the dev copy:** `scripts/bird-ref.ts` (with `scripts/birdRef/` CSV and xlsx readers on Node built-ins, tables and a guard) loads `ref.birdlife_checklist` 11,185, `ref.avonet_birdlife` 11,009, `ref.avonet_crosswalk` 11,352 and `ref.ebird_taxonomy` 22,025 (the 2021 and 2026 versions). It refuses anything but `phaser_june_dev` as `critter_dev`, refuses to run without an exported `DATABASE_URL`, and refuses inputs whose row counts differ from the pinned ones. How to reload it after a refresh from a live dump: `docs/DATABASE_ACCESS.md#reference-data-ref`. Nothing in the app, the content build or the tests reads `ref`.
- **The bird list:** `docs/research/birds-candidates.md` and the pool SQL `birds-candidates.sql` (3,897 eligible residents). The full 40-row table is `$A/birds-candidates.csv`, kept out of the repo because of the licences.
- **Source rules:** `docs/CONTENT_SOURCES.md#birds`, plus `allaboutbirds` in `sources.json` and its terms in `CONTENT_LICENSE.md`.
- **The game:** 16 orders and 25 families get plain names (`speciesInfo.ts`) and glossary entries (`glossary.ts`, plus `Aves`). 4 bird signs (`feather_crest`, `bare_face`, `breast_band`, `casque`). The tests were written first (birdRef, birdNames, birdSigns).

**Source table** (trait → key → route → citation; trials on the 40 list birds, with a 5-bird panel run through every route):

| Trait(s) | Key | Route from the VPS | Citation | Trial |
|---|---|---|---|---|
| Red List items, order and family, countries, habitats | `iucn` (tier 1) | Wayback: new site (readable 14/40), `/pdf` (10), old site (40/40, 2018–19); Crossref for the latest assessment | assessment's Citation line | Adopted. Traits for 7, countries for 13, habitats for 10; panel 3/5 |
| diet, activity, social, trees, young, lifespan, size | `adw` (2) | `curl`, ≥ 8 s apart | "To cite this page:" | Adopted. Used for 15; panel 4/5; many bird pages are stubs |
| same | `allaboutbirds` (2, new) | Wayback of `/guide/<Name>/lifehistory`; USA and Canada only | `sources.json` template | Adopted. 4/8 North American birds have a capture; used for 3; panel 1/5 |
| same | `wikipedia` (4) | API | none | Adopted. Used for 24; panel 5/5 |
| countries, habitats | BirdLife | none (held) | — | **Held, H30:** Wayback copies gave 27 country lists, 30 habitat lists and traits for 10, but robots.txt disallows AI agents. The live static page has no species data |
| — | Birds of the World | none | — | **Rejected:** robots.txt disallows AI agents, pages are `noarchive`, paywall |
| size | AVONET | `ref` only | — | Not a profile source (no data licence). Used only to rank and filter |
| photo | Commons | API | `photo.license`, `photo.credit` | 40/40 have a checked photo of a live bird |
| identity | eBird taxonomy | `ref.ebird_taxonomy` / API | not shown in the game | 40/40 have the same code and species in 2021 and 2026 |

**Sets per continent** (3 picks + 1 alternate each; the dealer check passes 40/40 on its continent, conditional on H30):

| Set | Picks | Alternate | Shared trait, and what splits them |
|---|---|---|---|
| AF1 | Kori Bustard, Grey Crowned Crane, Southern Ground-hornbill | Shoebill | medium; diet |
| AF2 | Ground Woodpecker, Southern Yellow-billed Hornbill, Cuckoo Roller | Pale Chanting-goshawk | small, insect-eaters |
| AS1 | Indian Peafowl, Great Hornbill, Great Indian Bustard | Green Peafowl | medium, mixed diet |
| AS2 | Red-headed Trogon, Blue-bearded Bee-eater, Sirkeer Malkoha | Great Slaty Woodpecker | forest insect-eaters; band |
| NA1 | California Condor, Ocellated Turkey, Great Curassow | Sage Grouse | medium; diet |
| NA2 | Gambel's Quail, Yellow-billed Magpie, Yellow-naped Amazon | Keel-billed Toucan | small; diet |
| SA1 | Hyacinth Macaw, Andean Cock-of-the-rock, Grey-breasted Mountain-toucan | Long-wattled Umbrellabird | small, `fruit_eater` |
| SA2 | Northern Screamer, Giant Coot, Salvin's Curassow | Andean Guan | medium (pool mass), plant-leaning |
| OC1 | Papuan Hornbill, Pesquet's Parrot, Raggiana Bird-of-paradise | Palm Cockatoo | small, New Guinea fruit-eaters |
| OC2 | Malleefowl, Tasmanian Native-hen, Superb Lyrebird | Plains-wanderer | small, Australian ground birds |

The deals and witness notes for each bird are in the candidates doc. Without any BirdLife evidence (H30 option a), 35 of the 40 still deal. Five lose their continent round until the Red List gives them habitats: Great Curassow, Sage Grouse (alternate), Northern Screamer, Salvin's Curassow and Tasmanian Native-hen.

**Size-band finding:** don't change the bands.
- On every continent, the bands split pool birds less often than they split the 78. The chance that two random birds differ in band is 0.32–0.48 per continent, against 0.50–0.75 for the 78. Adding 30 g and 500 g edges would raise the birds' figure to 0.61–0.73.
- In the 40 continent rounds, the dealer dealt no size question at all (1 in 40 world rounds). The deduction comes from habitat (52), region (30), diet (26), young (25), covering (16) and witness signs, led by `bare_face` 14, `territorial` 13, `feather_crest` 11 and `fruit_eater` 11.
- Only 16 of the 40 have a `size` stated by an account. The dealer deals only questions every suspect answers, so size is often unaskable for birds anyway.
- New edges would re-band the 78's 18 tiny and small animals and shift the game's balance. Revisit this after the first bird mission's balance-bot run.

**Handoff items** (`/srv/critter-ai/handoff/critter-connect.md`):
- **H28:** download the 40 Red List distribution maps (all 30 picks and 10 alternates, by continent) into `/srv/critter-ai/agent-state/data/birds/iucn-maps/`.
- **H29:** for countries, does the traced map or the Red List page win?
- **H30:** BirdLife's robots.txt disallows AI agents. Option (a), recommended: no BirdLife at all, and the Red List supplies countries and habitats (the 5 birds above need them).

There is no H31: S20's tracer check had no list-bird PNGs to trace yet.

**Recommended order of the bird missions** (all of them need H28 first, and H30 decides where countries and habitats come from):
1. **North America:** all 8 have a low tracer risk. It has the deepest accounts (5 of 8 have a full ADW account, 4 an All About Birds capture) and USA/CAN/MEX anchors. Under H30(a) it needs Red List habitats for Great Curassow (and Sage Grouse, the alternate).
2. **Africa:** no losses under H30(a). AF2 has a low tracer risk, though its ADW accounts are stubs. AF1's three picks have continent-scale ranges, which the tracer may fit poorly at the borders, but the Shoebill (low risk) can stand in.
3. **Oceania:** every bird is in the small band, and the accounts are thin (only the alternate has a full ADW account). In OC2, both the Tasmanian Native-hen and its alternate have small one-country ranges (tracer risk), and the Native-hen needs Red List habitats under H30(a).
4. **South America:** thin accounts (Wikipedia with 5–7 references, mostly ADW stubs), and two of SA2's three picks need Red List habitats under H30(a).
5. **Asia** last: 5 of its 6 picks, and the AS2 alternate, have continent-scale ranges, the tracer's weakest case. Run it after the first missions have tested the tracer on real bird maps.

**Final Verification** (13:40 UTC, from `6d6dc52d`):
- typecheck and lint exit 0; `npm test` passes 325/325.
- The balance bot's output is byte-identical to the baseline (`balance-before.txt` = `balance-after.txt`).
- E2E passes 1566/1566 checks, with the same rounds as the baseline (seed 7). Artifact: `/srv/critter-ai/agent-state/missions/cc-birds-list/e2e-final/` (`report.json` and screenshots) plus `final-e2e.txt`. To reproduce it, run Verification 3.
- The `ref` reload and its refusals: `ref-load-final.txt`.
- The pool SQL reproduces byte for byte.
- The scope and no-data checks pass (`final-scope.txt`).

**Cost** (`mission usage cc-birds-list`, before this session): 35 sessions, 287 minutes, list price about $84 (Opus 5.5 $79.26, Fable 5.2 $4.72). The list price is a relative weight across models, not a bill.

**Release:** PR #94 merged (`0777938d`) and deployed; live `version.txt` matches, smoke passes. No content build needed.
