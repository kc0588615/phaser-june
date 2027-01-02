# Database schema

The live `phaser_june` as it was on 2026-11-26, plus cc-schema-apply's five changes (2026-11-28, `db/proposals/`; see [Findings](#findings)): PostgreSQL 17.5, PostGIS 3.5.2. The cc-schema-map mission mapped it read-only. Every fact here comes from one of three places:

- a query in cc-schema-map's log (`/srv/critter-ai/agent-state/missions/cc-schema-map/queries/`), cited by its number, e.g. [08];
- a query in cc-schema-apply's log (`/srv/critter-ai/agent-state/missions/cc-schema-apply/queries/`), cited with an `a`, e.g. [a25];
- the code at `file:line` on `origin/main` `62c63c32`, except `deploy/db/`, whose lines are as cc-schema-apply left them, and `scripts/content.ts` and `src/clueGame/profiles.ts`, whose lines are as cc-birds-listed-ranges left them, and `scripts/trace-range.ts`, as cc-birds-iucn-credit left it (both 2026-12-12).

**Traced ranges (proposal 06).** cc-birds-foundations' `db/proposals/06-traced-ranges.sql` adds the table `range_traced`, the view `range_polygons`, the function `range_id_in_one_table()` with two triggers, and moves both materialized views onto `range_polygons`. It ran on the dev copy and, as H27, on live on 2026-12-06. Their facts come from the dev copy's schema check (`db/analysis/schema-check.sql`, 2026-12-06) and the code on branch `agent/cc-birds-foundations`. `range_traced` holds what each database's `trace -- load` put there: on 2026-12-12, the same 39 birds on both, all credited to Red List maps (on live from H44's loads on), 3 of them traced from BirdLife DataZone screenshots (22679503, 22691928, 22681585).

`db/schema.sql` is the hand-kept baseline of the objects the app defines. This page maps everything the game and its scripts depend on. `db/analysis/schema-check.sql` reprints the live definitions so both can be checked (see [Schema check](#schema-check)). Connection routes and credentials: `docs/DATABASE_ACCESS.md`.

No table here holds data about people. M13 dropped the last player tables on 2026-11-15.

## At a glance

Three schemas: `public`, `oneearth` and `natural_earth`. They hold 11 tables and materialized views and 5 sequences, plus PostGIS's own objects; proposal 06 adds `range_traced` and `range_polygons` (13 relations). There are no functions, triggers, rules, policies, enum or domain types, publications or foreign tables of the project's own [06]; proposal 06 adds one function and two triggers ([Traced ranges](#traced-ranges-public)). Row counts are exact [08]; sizes (2026-11-26, before P02 and P03) include indexes and TOAST [02].

| Relation | Kind | Rows | Size | Written by | Read by |
|---|---|---|---|---|---|
| `species` | table | 76 | 168 kB | content build | the game's pool and places, both views, scripts, practice SQL |
| `species_deduction_clues` | table | 3,653 | 2.3 MB | content build | the game's pool, both views (which animals are playable), practice SQL |
| `species_facts` | table | 491 | 384 kB | content build | the game's pool, practice SQL |
| `content_sources` | table | 16 | 96 kB | content build | the game's pool |
| `habitat_colormap` | table | 82 | 32 kB | nothing (kept by the owner) | nothing |
| `iucn` | table | 207 | 71 MB | `npm run iucn -- import` | `range_polygons` (which both views, `content -- ranges` and `build` and the practice SQL read), `trace -- measure` |
| `range_traced` | table | 39 on live and dev (2026-12-12) | small | `npm run trace -- load` | `range_polygons`, `content -- ranges` and `build` (`tracedRangeProblems`) |
| `range_polygons` | view | `iucn` + `range_traced` (246 on live and dev, 2026-12-12) | none (a view) | nothing (a view) | both materialized views, `content -- ranges` and `build`, practice SQL `04` and `06` |
| `clue_match_ranges` | materialized view | 76 | 296 kB | `REFRESH` by hand | `/api/clue-game/ranges` |
| `clue_match_places` | materialized view | 5 | 432 kB | `REFRESH` by hand | `/api/places`, `/api/places/outline` |
| `natural_earth.countries` | table | 258 | 7.9 MB | `scripts/import-natural-earth.mjs` | `clue_match_places`, `content -- ranges`, `clue:world-map`, `trace -- trace` and `measure` |
| `oneearth.oneearth_bioregion` | table | 827 | 66 MB | an import outside the repo | `content -- ranges`, practice SQL |
| `oneearth.eco_sym_colors` | table | 118 | 24 kB | nothing (kept by the owner) | nothing |

The whole database is 167 MB [01]. Each serial column owns its sequence: `species_id_seq`, `species_deduction_clues_id_seq`, `species_facts_id_seq`, `content_sources_id_seq` and `iucn_ogc_fid_seq`. Each sequence's `last_value` equals its table's `max(id)` (`max(ogc_fid)` for `iucn`) [08]. The content build resets the four content tables' sequences after loading them (`scripts/content.ts:38`, called at 189-192). `iucn_ogc_fid_seq` advances through its column default: `npm run iucn -- import` inserts without `ogc_fid` (`scripts/iucn.ts:135`).

The nightly backup, `pg_dump` (`deploy/backup/pg-backup.sh:20`), reads every table once a night at 03:15 UTC. The two kept tables' latest scans are that dump's. `oneearth.eco_sym_colors` was last read through its index on 2026-09-25, and `habitat_colormap` never has been [02].

## Content tables (`public`)

`npm run content -- build --target <database>` writes these from `db/content/` in one transaction (`build` in `scripts/content.ts`). Before it deletes anything, it checks the database and role, the traced ranges' credits, that every animal has a range map, and that no playable animal leaves without `--remove <id>`. Then:

1. It deletes every clue and fact.
2. It upserts `content_sources`, `species`, the clues and the facts by `id` (`load`).

Ids are stable: a clue's or fact's id is its species id × 100 plus its position in the profile (`src/clueGame/profiles.ts:504`, `:516`). Every row follows that rule today [22].

### `species`

One row per animal. 76 rows, and every one is playable: each has clues and a range row [08].

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | integer | not null | `nextval('species_id_seq')` |
| `iucn_id` | bigint | not null | |
| `scientific_name`, `common_name` | text | not null | |
| `class`, `taxon_order`, `family`, `genus` | text | null (none are) | |
| `conservation_code` | text | null (none are) | |
| `redlist_url` | text | null (none are) | |
| `photo_url`, `photo_credit`, `photo_license`, `photo_page` | text | null (2 rows have no photo) | |

- **Keys:** `species_pkey` PRIMARY KEY (`id`); `species_iucn_id_key` UNIQUE (`iucn_id`).
- **Links:** `iucn_id` joins `iucn.id_no`, with no foreign key, because one animal has several polygons. All 76 ids have polygons and every polygon belongs to a species [08].
- **Read by:**
  - `src/lib/cluePool.ts:13-16` (`GET /api/clue-game/pool`);
  - `src/lib/places.ts:21-23` (the place card's names);
  - the `ranges` step of both views in `db/schema.sql`;
  - practice SQL `db/analysis/clue-match/01`–`06`.
- **Written by:** `scripts/content.ts:190`. Its two timestamp columns, which the build never set and nothing read, were dropped by P03 [a44] (finding F3, done 2026-11-28).

### `species_deduction_clues`

The clues: one row per clue, 3,653 rows.

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | integer | not null | `nextval(...)` |
| `category` | text | not null | |
| `label` | text | not null | |
| `compare_tags` | text[] | null (none are; 612 are empty) | |
| `reveal_order` | smallint | not null | `1` |
| `is_filtering` | boolean | not null | `true` |
| `species_id` | integer | not null | |
| `source_key`, `source_url` | text | null (no `source_key` is) | |

That is the table's physical column order [03], and `db/schema.sql` lists the columns in the same order.

- **Keys:**
  - `species_deduction_clues_pkey` PRIMARY KEY (`id`);
  - `species_deduction_clues_species_id_fkey` FOREIGN KEY (`species_id`) REFERENCES `species(id)` ON DELETE CASCADE;
  - `species_deduction_clues_source_key_fkey` FOREIGN KEY (`source_key`) REFERENCES `content_sources(key)`;
  - `species_deduction_clues_category_check`: `category` is one of `habitat`, `morphology`, `diet`, `behavior`, `reproduction`, `taxonomy`, `key_fact`, `geography`, `conservation` (`src/clueGame/categories.ts:5`).
- **Indexes:**
  - `uq_deduction_clues_species_cat_order` UNIQUE (`species_id, category, reveal_order`). It also serves per-species lookups [a39] and the cascade from `species`, in place of the two prefix indexes P02 dropped (finding F4, done 2026-11-28);
  - `ix_deduction_clues_compare` GIN (`compare_tags`), used by practice SQL.
- **Read by:**
  - `src/lib/cluePool.ts:17-19`;
  - the `playable` step of both views in `db/schema.sql`;
  - practice SQL `01`–`06`.
- **Written by:** `scripts/content.ts:187` (delete) and `:191` (insert). The most clues one animal has is 79 [22]: the id rule allows 100 (finding F2, open).

### `species_facts`

The fun facts among the field notes on an animal's page: 491 rows.

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | integer | not null | `nextval(...)` |
| `species_id` | integer | not null | |
| `category` | text | not null | |
| `fact_text` | text | not null | |
| `sort_order` | smallint | not null | `1` |
| `source_key`, `source_url` | text | null (no `source_key` is) | |

- **Keys:**
  - `species_facts_pkey` PRIMARY KEY (`id`);
  - `species_facts_species_id_category_sort_order_key` UNIQUE (`species_id, category, sort_order`);
  - `species_facts_species_id_fkey` FOREIGN KEY (`species_id`) REFERENCES `species(id)` ON DELETE CASCADE;
  - `species_facts_source_key_fkey` FOREIGN KEY (`source_key`) REFERENCES `content_sources(key)`.
- **`category`:** no CHECK. The build only accepts `key_fact`, `behavior`, `diet_prey`, `diet_flora`, `life_description` and `threat` (`src/clueGame/profiles.ts:341`), and those six are the only values [08].
- **Indexes:** the keys' only. The unique key also serves per-species lookups [a39] and the cascade from `species`, in place of the two prefix indexes P02 dropped (finding F4, done 2026-11-28).
- **Read by:** `src/lib/cluePool.ts:20-22`; practice SQL `01` and `05`.
- **Written by:** `scripts/content.ts:186` and `:192`. The most facts one animal has is 14 [22].

### `content_sources`

Where facts come from, tier 1 (the IUCN Red List) first. 16 rows: 2 in tier 1, 7 in tier 2, 5 in tier 3 and 2 in tier 4 [08].

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | integer | not null | `nextval(...)` |
| `key` | text | not null | |
| `tier` | smallint | not null | |
| `name`, `url` | text | not null | |
| `notes` | text | not null | `''` |

- **Keys:** `content_sources_pkey` PRIMARY KEY (`id`); `content_sources_key_key` UNIQUE (`key`), which the clues' and facts' foreign keys reference; `content_sources_tier_check` CHECK (`tier` between 1 and 4).
- **References:** 13 keys are referenced. `asw`, `mdd` and `reptile_db` are in the registry (`db/content/sources.json`) but no clue or fact cites them yet [08].
- **Read by:** `src/lib/cluePool.ts:18-22` (LEFT JOIN, for the source link).
- **Written by:** `scripts/content.ts:189`.

### `habitat_colormap`

Legend of the habitat raster: pixel value -> IUCN habitat class and kind (e.g. 106 = Forest - Subtropical-tropical moist lowland). 82 rows, values 0–1700, 82 distinct labels [08].

| Column | Type | Null |
|---|---|---|
| `value` | integer | not null |
| `label` | text | not null |

- **Keys:** `habitat_colormap_pkey` PRIMARY KEY (`value`) [04], as `db/schema.sql`'s `CREATE TABLE habitat_colormap` has it, with both NOT NULLs.
- **Read by:** nothing reads it, and no view depends on it [22]; the owner keeps it for map legends (audit Q18).

## Range and place views (`public`)

Both are materialized views owned by `postgres`. Their definitions match `db/schema.sql`'s two `CREATE MATERIALIZED VIEW` [05] [25]. They are refreshed by hand after a range, clue or animal change (`docs/SHAPEFILE_BEST_PRACTICES.md#adding-or-changing-an-animal`). They are fresh today:

- no range row lacks a playable species;
- no playable species with polygons lacks a range row;
- no place lists an unknown species id [08].

### `clue_match_ranges`

One row per playable species: its range (IUCN's polygons, or with proposal 06 a range traced from a Red List or BirdLife DataZone map) as an SVG path and GeoJSON, a marker point and its area. 76 rows.

- **Columns:**
  - `species_id` integer;
  - `svg_path`, `geojson` text;
  - `lon`, `lat` double precision;
  - `area_km2` bigint.
- **Key:** `clue_match_ranges_species_id` UNIQUE (`species_id`). It lets the view refresh `CONCURRENTLY`, and it served the lookups by species (index scans [10]) until 2026-12-25; the route now reads every row.
- **Reads:** `species`, `species_deduction_clues`, `iucn` [05]. With proposal 06, `range_polygons` in place of `iucn` (dev and live since 2026-12-06, H27).
- **Read by:**
  - `src/app/api/clue-game/ranges/route.ts:16-17` (every row; no species list, so a request never tells what a player has found).
- **No reader:** `svg_path`, since 2026-12-25 (cc-chapter-turtles). The journal draws its maps from `geojson`; the column stays until the view is next changed.

### `clue_match_places`

One row per continent where at least two playable animals live. 5 rows: Africa, Asia, North America, Oceania and South America, with 27, 19, 14, 7 and 15 animals [08].

- **Columns:**
  - `kind`, `key`, `name`, `grp` text;
  - `species_ids` integer[];
  - `west`, `south`, `east`, `north`, `lon`, `lat` double precision;
  - `outline` geometry.
- **`outline`:** the column has no type modifier, so PostGIS's `geometry_columns` reports SRID 0 [03]. Every value is a 4326 MultiPolygon [08].
- **Key:** `clue_match_places_key` UNIQUE (`key`). It exists for `REFRESH ... CONCURRENTLY`; with 5 rows every read is a sequential scan [02][10].
- **Reads:** `species`, `species_deduction_clues`, `iucn`, `natural_earth.countries` [05]. With proposal 06, `range_polygons` in place of `iucn` (dev and live since 2026-12-06, H27).
- **Read by:** `src/lib/places.ts:13-15` (`GET /api/places`, continents) and `:35-36` (`GET /api/places/outline`).

## Traced ranges (`public`)

Proposal 06's objects: on the dev copy and live since 2026-12-06 (live as H27). Bird ranges are traced from IUCN Red List distribution-map PNGs or BirdLife DataZone map screenshots (`npm run trace`; how to: `docs/SHAPEFILE_BEST_PRACTICES.md`), because IUCN publishes no polygons for birds. `range_polygons` puts them beside `iucn`'s, so every range reader reads one relation.

### `range_traced`

One row per kept legend class of a traced map; today one row per bird.

| Column | Type | Null | Default |
|---|---|---|---|
| `id_no` | bigint | not null | |
| `presence`, `origin`, `seasonal` | smallint | not null | |
| `legend` | text | not null | |
| `assessment_id` | bigint | not null | |
| `redlist_url` | text | | generated, stored: `https://www.iucnredlist.org/species/<id_no>/<assessment_id>` |
| `citation` | text | not null | |
| `traced_on` | date | not null | |
| `wkb_geometry` | geometry(MultiPolygon,4326) | not null | |

- **`legend` says which kind of map the row is credited to**, and so which source key its profile uses (`rangeKeyOf`, `scripts/trace/traceFile.ts`). That's the map it was traced from, except on 22679503, 22691928 and 22681585 (species 115–117): traced from DataZone screenshots, credited to their Red List maps (`trace -- credit`; the owner's decision, 2026-12-12). One id's rows are all one kind: the loader refuses a mixed file, and replaces all of an id's rows.

  | `legend` | Credited map | Source key |
  |---|---|---|
  | a Red List label (`VOCABULARY`, `scripts/trace/legend.ts`); every row so far `Extant (resident)` | Red List distribution map | `iucn_range_traced` |
  | `BirdLife DataZone map (resident)`, codes 1/1/1; no row today (on live from H44's loads on) | BirdLife DataZone map, from a screenshot | `birdlife_range` |

- **`assessment_id`:** on a Red List trace, the assessment whose map was traced (it's in the PNG's name). A DataZone map prints none, so there it is the assessment the profile cites, current when the screenshot was taken (the rule: `docs/CONTENT_SOURCES.md#research-access`). `redlist_url` follows it: the assessment's page, not the traced map's. `citation` is the credited map's own.
- **Keys:** `range_traced_pkey` PRIMARY KEY (`id_no, presence, origin, seasonal`).
- **Checks:** `presence` in 1, 2 and `origin` in 1, 2 (kept classes only); `seasonal = 1` (resident); `citation <> ''`; `wkb_geometry` valid and not empty.
- **Indexes:** the key's only. No GiST: every reader takes an id's few rows by `id_no`.
- **Links:** `id_no` joins `species.iucn_id`, with no foreign key, as `iucn.id_no` does. An id is never in both `range_traced` and `iucn` (the triggers below).
- **Read by:**
  - `range_polygons`;
  - `assertTracedRangesTrue` in `scripts/content.ts` (`tracedRangeProblems`' rows: `content -- ranges` and `build`, always).
- **Written by:** `scripts/trace-range.ts:368` (DELETE an id's rows) and `:345` (INSERT one row per class), in one transaction that first asserts the database and role (`npm run trace -- load`).

### `range_polygons`

A plain view: every row of `iucn` and of `range_traced`, with `iucn`'s column names and types, so the readers changed only their relation name.

- **Columns:** `id_no` numeric, `presence` numeric, `wkb_geometry` geometry(Geometry,4326), `traced` boolean (true for `range_traced` rows).
- **Definition:** `SELECT id_no, presence, wkb_geometry, false AS traced FROM iucn UNION ALL SELECT id_no::numeric, presence::numeric, wkb_geometry::geometry(Geometry, 4326), true FROM range_traced`. The cast keeps the geometry column typed, so `geometry_columns` reports SRID 4326.
- **Read by:**
  - both materialized views (their `ranges` step in `db/schema.sql`);
  - `scripts/keptRanges.ts` (`KEPT_POLYGONS_CTE`: the first step of `RANGES_SQL`, and the check in `content -- ranges` and `build` that every animal has a map);
  - practice SQL `04` and `06`.

### The one-source trigger

`range_id_in_one_table()`, a plpgsql trigger function (`SET search_path = pg_catalog, public`), runs on both tables: `range_traced_one_source` on `range_traced` and `iucn_one_source` on `iucn`, each `BEFORE INSERT OR UPDATE OF id_no … FOR EACH ROW`.

- It takes `pg_advisory_xact_lock(id_no)`, so two writers of one id wait for each other across the tables, then raises if the other table has the id: "id_no … would have range rows in both iucn and range_traced; delete the other first". It holds for every writer: the loader, `npm run iucn -- import` and hand SQL.
- It refuses a writer in `REPEATABLE READ` or `SERIALIZABLE` ("… needs READ COMMITTED"): after waiting on the lock, such a writer still reads its older snapshot, so it could miss the other table's commit. Every writer here (postgres.js, psql) uses the default `READ COMMITTED`.
- Its ACL is owner-only (`REVOKE EXECUTE … FROM PUBLIC`): nobody calls it directly, and the triggers still fire for everyone.
- Tests: `tests/db/range-traced.sql` and `tests/db/range-traced-race.sh` (dev only).
- Audit: `SELECT id_no FROM iucn INTERSECT SELECT id_no FROM range_traced` returns no rows.

## Imported spatial sources

All three are typed geometry columns in SRID 4326, each with a GiST index [03][04].

### `iucn` (`public`)

The IUCN Red List range polygons of the game's animals only: 202 polygons for 76 species ids, all MultiPolygon 4326 [08]. Presence values: 159 rows of 1, 1 of 2, and 42 of 3–6. The views keep presence 1–2, or a species' other polygons when it has none [08]. How to import: `docs/SHAPEFILE_BEST_PRACTICES.md`.

- **Columns** (ogr2ogr's shapefile types, kept because `scripts/iucn.ts` copies them by name):
  - `ogc_fid` integer, not null, `nextval('iucn_ogc_fid_seq')`;
  - `id_no` numeric(65,30): the species' IUCN id, joined to `species.iucn_id`;
  - `sci_name`, `tax_comm`, `kingdom`, `phylum`, `class`, `order_`, `family`, `genus`, `category` text;
  - `marine`, `terrestria`, `freshwater` boolean;
  - `island` text;
  - `origin`, `presence`, `seasonal` numeric(65,30);
  - `compiler` text, `yrcompiled` numeric(65,30);
  - `citation`, `source`, `subspecies`, `subpop`, `legend` text;
  - `generalisd`, `shape_leng`, `shape_area` numeric(65,30);
  - `wkb_geometry` geometry(Geometry,4326);
  - `dist_comm` text.
- **Keys:** `iucn_pkey` PRIMARY KEY (`ogc_fid`).
- **Indexes:** `ix_iucn_wkb_geometry` GiST (`wkb_geometry`). There is no index on `id_no`. The views' join compares `id_no` with `species.iucn_id::numeric`, a hash join over 202 rows [10].
- **Read by:**
  - both views;
  - `scripts/keptRanges.ts` (`content -- ranges` and `build`, through `range_polygons`);
  - `scripts/iucn.ts:133-138`, which reads `information_schema.columns` and the ids already present;
  - practice SQL `04` and `06`.

  Since proposal 06, the views, `content -- ranges` and `build` and the practice SQL read it through `range_polygons` instead, and `npm run trace -- measure` reads an id's polygons as the truth a trace is measured against (`scripts/trace-range.ts:393`).
- **Written by:** `scripts/iucn.ts:144-147` (`ST_Multi(ST_SetSRID(..., 4326))`).
- **Trigger** (proposal 06): `iucn_one_source` refuses an `id_no` that `range_traced` has ([The one-source trigger](#the-one-source-trigger)). It guards the table; it adds no column.

### `natural_earth.countries`

Natural Earth countries: 258 rows, every `adm0_a3` distinct and none null [08].

- **Columns:**
  - `gid` integer, not null;
  - `name`, `name_long`, `admin` text;
  - `adm0_a3` varchar(3), `iso_a2` varchar(2), `iso_a3` varchar(3);
  - `continent`, `region_un`, `subregion` text;
  - `pop_est` double precision;
  - `geom` geometry(MultiPolygon,4326), not null.
- **Keys:** `countries_pkey` PRIMARY KEY (`gid`).
- **Indexes:** `natural_earth_countries_geom_idx` GiST (`geom`).
- **Read by:**
  - `clue_match_places` (its `country_parts` step in `db/schema.sql`);
  - `scripts/countryShapes.ts` (`COUNTRY_SHAPES_CTE`: the same country parts, by rule), shared by `content -- ranges` and `trace -- measure`;
  - `scripts/trace-range.ts:87` (reference coasts and borders: `trace -- trace`'s fit, and the yellow lines on every overlay);
  - `scripts/clue-world-map.ts:19-23` and `:31-35`;
  - the query in the comment at `src/clueGame/regions.ts:5`.
- **Written by:** `scripts/import-natural-earth.mjs:62` (TRUNCATE) and `:70-89`.

### `oneearth.oneearth_bioregion`

One Earth bioregions: 827 rows in 8 realms (Palearctic 197, Neotropics 181, Nearctic 118, Afrotropics 114, IndoMalay 106, Australasia 83, Oceania 24, Antarctic 4) [08].

- **Columns:**
  - `ogc_fid` integer, not null;
  - `objectid_1`, `objectid_2` numeric;
  - `bioregions`, `bioregion`, `realm`, `sub_realm`, `biome` varchar;
  - `shape_length` double precision, `shape_length_alt` numeric, `shape_area` double precision;
  - `wkb_geometry` geometry(MultiPolygon,4326);
  - `eco_id`, `eco_sym` integer;
  - `eco_code` text.
- **Keys:** `oneearth_bioregion_pkey` PRIMARY KEY (`ogc_fid`); `uq_oneearth_bioregion_bioregion` UNIQUE (`bioregion`).
- **Indexes:** `ix_oneearth_bioregion_wkb_geometry` GiST, which also serves the `<->` nearest-realm search; `ix_oneearth_bioregion_eco_sym` (`eco_sym`).
- **Links:** `eco_sym` matches `oneearth.eco_sym_colors.eco_sym` for every row, with no foreign key [08].
- **Read by:** `scripts/content.ts:61` and `:66` (`realm`, `wkb_geometry`); practice SQL `04`.

### `oneearth.eco_sym_colors`

The bioregion map's legend colors: 118 rows.

- **Columns:** `eco_sym` integer, not null; `hex_color` varchar(7), not null.
- **Keys:** `eco_sym_colors_pkey` PRIMARY KEY (`eco_sym`); `eco_sym_colors_hex_color_check` CHECK (`hex_color ~ '^#[0-9A-Fa-f]{6}$'`).
- **Read by:** nothing in the repo, and nothing depends on it [22]. The owner keeps it (audit Q18), and `db/schema.sql`'s header names it as kept.

## Relationships

For the diagrams. "Enforced" means a foreign key. "Logical" means a join the code makes, with integrity checked by [08] rather than by the database. Cardinality is what the schema allows; the notes say what the data holds today.

| From | To | Cardinality | Enforced | Notes |
|---|---|---|---|---|
| `species_deduction_clues.species_id` | `species.id` | many to one | FK, ON DELETE CASCADE | every species has clues |
| `species_facts.species_id` | `species.id` | many to one | FK, ON DELETE CASCADE | |
| `species_deduction_clues.source_key` | `content_sources.key` | many to one, optional | FK | |
| `species_facts.source_key` | `content_sources.key` | many to one, optional | FK | |
| `iucn.id_no` | `species.iucn_id` | many to one, optional | logical | `id_no` is nullable and has no FK. No NULLs today: 202 polygons, 76 species, no orphans either way [08] |
| `range_traced.id_no` | `species.iucn_id` | many to one, optional | logical | proposal 06. Not null, no FK; the same 39 ids on live and dev (2026-12-12). `tracedRangeProblems` checks each traced id against its profile's credit |
| `range_polygons` | `iucn` | one to zero or one | logical (view, UNION ALL) | proposal 06. Every `iucn` row is one `range_polygons` row |
| `range_polygons` | `range_traced` | one to zero or one | logical (view, UNION ALL) | proposal 06. Every `range_traced` row is one `range_polygons` row |
| `clue_match_ranges.species_id` | `species.id` | zero or one to one | logical (view) | built from `species`, clues, `iucn` (`range_polygons` with proposal 06); every species has a row today |
| `clue_match_places.species_ids[]` | `species.id` | many to many | logical (view, array) | built from `species`, clues, `iucn` (`range_polygons` with proposal 06), `natural_earth.countries` |
| `oneearth.oneearth_bioregion.eco_sym` | `oneearth.eco_sym_colors.eco_sym` | many to one, optional | logical | `eco_sym` is nullable and has no FK. No NULLs and no orphans today [08] |

There are also spatial joins, which have no key: `content -- ranges` intersects `iucn` with `oneearth.oneearth_bioregion` and `natural_earth.countries`, and `clue_match_places` intersects `iucn` with `natural_earth.countries` (both read `range_polygons` with proposal 06). `habitat_colormap` stands alone. `iucn` and `range_traced` never share an `id_no` (the one-source trigger), so each `range_polygons` id comes from one table.

## Extensions, functions, triggers

- **Extensions** [01][a49]:
  - `postgis` 3.5.2: 776 functions and 24 types, all in `public` [24];
  - `pg_stat_statements` 1.11: installed, not loaded. `shared_preload_libraries` is empty, so it records nothing (N1) [a05][a11];
  - `plpgsql`.

  `pgcrypto` and `uuid-ossp`, which nothing used, were dropped by P04 [a49] (finding F5, done 2026-11-28). `init/01-extensions.sql` installs postgis and pg_stat_statements on a fresh container.
- **The project's own objects:** no functions, procedures, triggers or event triggers, and no rules beyond PostGIS's three on `geometry_columns`. No row-level security, policies, enum or domain types, publications or foreign servers [06].
- **Proposal 06** (dev and live since 2026-12-06, H27): the function `range_id_in_one_table()` and its triggers `range_traced_one_source` and `iucn_one_source` ([The one-source trigger](#the-one-source-trigger)). Still no procedures, event triggers, rules or the rest.

## Roles and grants

Roles come from `pg_roles` [07][a18][a21]. Every login role other than `postgres` has a `statement_timeout`.

| Role | Login | Superuser | Settings | Used by |
|---|---|---|---|---|
| `postgres` | yes | yes | `search_path=postgres, public` | writes by agents and scripts (`.env.local`), PgBouncer's `auth_user`, backups, QGIS |
| `critter_app` | yes | no | `statement_timeout=15s` | the live app, straight to the db container (`deploy/app.env.example:6`) |
| `critter_reader` | yes | no | `default_transaction_read_only=on`, `statement_timeout=30s` | agents' read-only work on live, through PgBouncer ([read-only settings file](DATABASE_ACCESS.md#read-only-work-critter_reader)); since 2026-11-28 (P01) |
| `critter_dev` | yes | no | `statement_timeout=60s` | the dev copy's owner; CI's e2e (`E2E_DATABASE_URL`, `.github/workflows/ci.yml:74`) |

Grants come from `aclexplode`, which also covers materialized views and sequences [07]:

- **`critter_app`:** `SELECT` on exactly `species`, `species_deduction_clues`, `species_facts`, `content_sources`, `clue_match_places` and `clue_match_ranges`. That is `deploy/db/app-role.sql:28`, plus `db/schema.sql`'s closing grant `DO` block for the two views. It also has `USAGE` on `public` and `CONNECT` on `phaser_june`.
  - Its effective privileges, PUBLIC's included, on the 16 relations in `public`, `natural_earth` and `oneearth` [07]: `SELECT` on 11, its 6 plus PUBLIC's 5 extension relations (PostGIS's 3, `pg_stat_statements`' 2), and nothing on the other 5. No relation gives it `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, `REFERENCES`, `TRIGGER` or `MAINTAIN` [a05]. Outside those schemas it reads only what PUBLIC reads by default (the `pg_catalog` system catalogs; [07] doesn't list them).
  - It has nothing on the sequences, `iucn`, `habitat_colormap`, `oneearth` or `natural_earth`, and it can't `CREATE` in `public`.
  - Proposal 06 gives it nothing new: it gets nothing on `range_traced` or `range_polygons` (the app reads only the two materialized views), and the proposal's after-check asserts it. Then it reads 11 of the 18 relations.
  - It can't create temporary tables since P05 [a25] (finding F6, done 2026-11-28).
- **`critter_reader`** (P01 [a18]; login [a21]): `SELECT` on the 11 mapped relations (13 with proposal 06's `range_traced` and `range_polygons`, which it grants) and the 5 sequences, `USAGE` on the 3 schemas, `CONNECT` on `phaser_june`. A dump holds neither its `CONNECT` nor its settings: [Rebuild from nothing](DEPLOY.md#rebuild-from-nothing), step 6, restores them.
  - Effective, PUBLIC's included [a18][a27]: it reads all 21 relations and sequences in the three schemas (its 16 plus PUBLIC's 5 extension relations; 23 and 18 with proposal 06) and writes none, `MAINTAIN` included; it can't `CREATE` in them, nor create temporary tables. A write fails with 25006 in a default transaction and 42501 in `BEGIN READ WRITE`.
  - The dev copy refuses it [a18][a27]. PUBLIC's default still lets it into the catalog-only `postgres` and `template1`, which PgBouncer doesn't route.
  - Still open: large objects. PUBLIC's `EXECUTE` on `lo_create`, `lo_from_bytea` and the rest lets a session that turns off `default_transaction_read_only` create them (P01's header; 0 exist [a05]).
  - No default privileges: a table added later stays closed to it until granted.
- **PUBLIC:** nothing on `phaser_june` (`deploy/db/dev-role.sql:22-23` revoked `CONNECT`; P05 revoked `TEMPORARY` on 2026-11-28 [a25], and `deploy/db/app-role.sql:16-17` repeats it); `USAGE` on `public`; `SELECT` on PostGIS's `spatial_ref_sys`, `geometry_columns` and `geography_columns`, and on `pg_stat_statements` (which shows another role's query text only to privileged roles).
- **Not granted:** there are no default privileges [07], and no role memberships or column grants [25].
- **Functions:** none carries an explicit grant. The project has no functions of its own [06]. Proposal 06's `range_id_in_one_table()` is the exception: `REVOKE EXECUTE … FROM PUBLIC` leaves only its owner on its ACL, so the schema check prints no grant line for it, and its triggers still fire for every writer. Every extension function keeps its default ACL, so PUBLIC, and with it `critter_app` and `critter_reader`, can execute all of them. That includes PostGIS's 776. The one exception is a `pg_stat_statements` function whose ACL is owner-only [27]. The schema check sums extension members' grants, one line per extension and kind ([25], less the two extensions P04 dropped [a49]):

  ```
  grant extension pg_stat_statements functions to PUBLIC EXECUTE 2 of 3
  grant extension pg_stat_statements relations to PUBLIC SELECT 2 of 2
  grant extension plpgsql functions to PUBLIC EXECUTE 3 of 3
  grant extension postgis functions to PUBLIC EXECUTE 776 of 776
  grant extension postgis relations to PUBLIC SELECT 3 of 3
  ```

## Findings

cc-schema-map's findings (`plans/2026-11-26-cc-schema-map.md`, Data model) and what became of them. cc-schema-apply ran P02–P04 on both databases and P01 and P05 on live; line 1 of each `db/proposals/` file gives its UTC commit time and dump.

| | Finding | Status |
|---|---|---|
| F1 | Every agent and script logged in as `postgres`, a superuser: only a query file's READ ONLY wrapper kept read-only work read-only | done 2026-11-28: P01 (`critter_reader`, with its login) and P05 |
| F2 | A clue's or fact's id is its species id × 100 plus its position, so a profile's 101st clue would take the next species' first id (the top is 79 [22]) | open, a code change; the owner said `later` (H23) |
| F3 | `species`' two timestamps and the clues' one: the build never set them and nothing read them | done 2026-11-28: P03 dropped them |
| F4 | 4 btree indexes on the clues and facts, each a leading part of a unique index | done 2026-11-28: P02 dropped them |
| F5 | Extensions `pgcrypto` and `uuid-ossp`: 46 functions PUBLIC could execute, used by nothing | done 2026-11-28: P04 dropped them |
| F6 | PUBLIC's `TEMPORARY` on `phaser_june`: the SELECT-only `critter_app` could create temporary tables | done 2026-11-28: P05 revoked it |
| N1 | `pg_stat_statements` is installed, but `shared_preload_libraries` doesn't load it, so it records nothing [a05][a11] | noted; the server's config is out of scope |

## Dev copy (`phaser_june_dev`)

CI's e2e job reads the dev copy, so it must keep up with live. The same queries ran on it as `critter_dev`: [11]–[19], [21], [23]. Its schema check differs from live's only in owners, the database grants, and `critter_reader`'s grants and role line ([25] vs [26]; the reader's since 2026-11-28, as [a10] expects).

- **Proposal 06** (2026-12-06, dev first, then live as H27 the same day): both have `range_traced`, `range_polygons`, `range_id_in_one_table()` and both triggers, and both materialized views read `range_polygons`, so the schema-check diff no longer shows those objects. `range_traced`'s rows differ until the owner loads on live what dev holds (2026-12-12: both hold the same 39 ids; 22679503's, 22691928's and 22681585's `legend` and `citation` differ until H44's loads; the inputs check in `docs/SHAPEFILE_BEST_PRACTICES.md#checks` compares them). The proposal granted `critter_reader` `SELECT` on the two materialized views, `range_traced` and `range_polygons` on the copy too, so the copy now has those 4 reader grant lines; the reader still can't connect there. `docs/SHAPEFILE_BEST_PRACTICES.md`'s inputs check, which diffs the copy against live as `critter_reader`, works on live since H27.
- **Same as live** (P02–P04 ran on both [a50][a52]; less proposal 06's objects, above):
  - every table, view, column (name, type, order, nullability, default), constraint, index and sequence;
  - both view definitions (`md5(pg_get_viewdef)` is equal) [13]–[15];
  - the grants to `critter_app` [17];
  - the extensions [11].
- **Same content, on the columns hashed:** per table, an md5 over the listed columns of every row matches live's [09][19]. Row counts match too.
  - Every column: `content_sources`, `species`, `species_deduction_clues`, `species_facts`, `habitat_colormap`, `oneearth.eco_sym_colors`. The clues' hash left out one column, which P03 dropped on 2026-11-28.
  - `iucn`: 10 of 30: 8 attributes (`id_no`, `sci_name`, `presence`, `origin`, `seasonal`, `subspecies`, `subpop`, `legend`), the set of `ogc_fid`s and the set of geometries. The geometries are hashed apart from their rows, so a shape on a different row would not show.
  - `natural_earth.countries`: 5 of 12 (`gid`, `adm0_a3`, `name`, `continent`, `geom`); not `iso_a2`, `iso_a3`, `subregion` and the rest.
  - `oneearth.oneearth_bioregion`: 5 of 15 (`ogc_fid`, `bioregion`, `realm`, `eco_sym`, geometry).
  - So the content tables are the same, and the imported tables agree on every column the views and the content build read (`iucn` `id_no`, `presence`, geometry; countries `name`, `adm0_a3`, `continent`, `geom`; bioregions `realm`, geometry), except that `iucn`'s shapes aren't checked row by row. The hashes don't prove the imported tables' other columns equal.
- **Owners:** `critter_dev` owns every app object and the `oneearth` and `natural_earth` schemas, by design (`deploy/db/dev-role.sql:40-66`). Live, `postgres` owns them.
- **Database grants:** live's ACL is `{postgres=CTc/postgres,critter_app=c/postgres,critter_reader=c/postgres}` [a25]. The copy's is `{=T/critter_dev,critter_dev=CTc/critter_dev}` since P01 closed its PUBLIC `CONNECT` (2026-11-28 [a18]), so only `critter_dev` and `postgres` connect to it. PUBLIC keeps `TEMPORARY` there (P05 ran on live only), which no other role can reach.
- **`critter_reader`'s grants and role line:** live only; the copy hasn't been refreshed since P01. A refresh's `pg_dump` brings the reader's relation and schema grants, and with them its role line, into the copy. That is harmless, since the reader can't connect there: the [runbook](DATABASE_ACCESS.md#runbook)'s step 1 creates the copy closed to PUBLIC, and `deploy/db/dev-role.sql:25-27` repeats the close. Its database `CONNECT` then stays the only reader line live alone has.
- **Column numbers:** the restore renumbered the copy's columns, so the numbers differ, and both databases now have gaps: live's from older drops and P03's (`species` goes 1–4, 7–11, 49–53), the copy's from P03's. Order and names are the same [03][13], less the three columns P03 dropped on both [a32][a44].
- **View output:** attributes are equal (ids, names, bounding boxes, marker points, areas). The shapes differ slightly in vertices [09][19]: in `clue_match_ranges`, 10 of 76 species, with 7 SVG paths and 9 GeoJSON values different; in `clue_match_places`, 4 of 5 continent outlines. The two databases refreshed the views at different times from differently ordered rows, and `ST_Union` follows input order, so the vertex differences are expected. The e2e doesn't compare vertices.
- **Statistics:** live's activity counters show 0 live rows for `natural_earth.countries`, both `oneearth` tables and `habitat_colormap`, which were never written since the counters began. Their planner statistics exist [08]. The copy's counters are complete [12].

## Schema check

`db/analysis/schema-check.sql` prints the live definitions in a fixed order, one line per item. It covers:

- the database, extensions and schemas;
- each relation's kind and owner;
- each column (position, name, type, NOT NULL, default);
- constraints (`pg_get_constraintdef`) and indexes (`pg_get_indexdef`);
- sequences and their owning columns;
- views (`md5` and `pg_get_viewdef`);
- functions and triggers;
- grants (relations, schemas, the database, default ACLs), role memberships, column grants, and extension members' grants (summed per extension as `k of n`); a privilege held with grant option is marked `*`, as in an ACL (none today [32]);
- the settings of roles that hold a grant.

It runs read-only:

```bash
rm -f /tmp/schema-check-live.out /tmp/schema-check-dev.out   # no stale output from an earlier run
# Live as critter_reader (docs/DATABASE_ACCESS.md#read-only-work-critter_reader). WSL has no reader file: there run ./scripts/db (.env.local's postgres; the query only reads).
( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.read-only || exit 1; set +a
  : "${DATABASE_URL:?read-only settings not loaded}"
  [ "$(./scripts/db -tA -F/ -c 'select current_user, current_database()')" = critter_reader/phaser_june ] ||
    { echo 'FAIL: not critter_reader on phaser_june'; exit 1; }
  ./scripts/db -qAt -f db/analysis/schema-check.sql > /tmp/schema-check-live.out )
( set -a; . /srv/critter-ai/agent-state/secrets/critter-connect.env.local.dev-copy || exit 1; set +a
  : "${DATABASE_URL:?dev-copy settings not loaded}"
  ./scripts/db -qAt -f db/analysis/schema-check.sql > /tmp/schema-check-dev.out )
# Line 1 names the database each run reached. Diff only if both are right: settings pointing at live would diff live with itself, clean.
# Exit status, as diff's: 0 same, 1 differ, 2 stopped.
if head -1 /tmp/schema-check-live.out | grep -q '^database phaser_june ' &&
   head -1 /tmp/schema-check-dev.out | grep -q '^database phaser_june_dev '; then
  diff /tmp/schema-check-live.out /tmp/schema-check-dev.out   # they differ only in the ways Dev copy (above) lists; anything else is drift
else
  echo 'stopped: an output is not from the database it should be' >&2; head -1 /tmp/schema-check-*.out >&2
  (exit 2)
fi
```

Compare its output with `db/schema.sql` by reading both, object by object. There is no parser: `db/schema.sql`'s view SQL is hand-written, and `tests/clueGame/content.test.ts:27-52` pins literals in it. The 2026-11-26 comparison is in `plans/2026-11-26-cc-schema-map.md` ("Schema check result").

## Diagrams

One entity-relationship diagram covers the whole map. It shows the 13 relations above in 4 zones (with proposal 06's `range_traced` and `range_polygons`, still marked "pending H27": the labels predate H27's live run on 2026-12-06, and both objects are live now) and the 11 links in [Relationships](#relationships): 4 foreign keys (solid) and 7 logical joins (dashed). Materialized views have dashed borders, the plain view `range_polygons` a dotted one.

- **Source of truth:** [`schema/phaser-june.mmd`](schema/phaser-june.mmd), a Mermaid `erDiagram`. It has every column, with its type and key (129 columns: [03] [04], less the three P03 dropped on 2026-11-28, plus proposal 06's 14 from the dev copy's schema check). When the schema changes, update it first, then the renders. Mermaid 12.2.0 parses it to 13 entities, 129 columns and 11 relationships, with the cardinalities above (checked 2026-12-06). Mermaid drops a `%%` comment line only if it has text after the `%%`, so a bare `%%` line breaks the parse.
- **Renders:** [`phaser-june.html`](schema/phaser-june.html) and [`phaser-june-dark.html`](schema/phaser-june-dark.html), exported to [`phaser-june.svg`](schema/phaser-june.svg) and [`phaser-june-dark.svg`](schema/phaser-june-dark.svg).
  - They were drawn with diagram-design's ER type (detail `faithful`), using the `critter-connect` profile, which the repo's `.diagram-design` names.
  - They are a redraw, not a Mermaid render. To change one, edit its HTML, then run the skill's `scripts/export_svg.py <html> <svg> --system-fonts`.
  - Proposal 06's boxes and links were hand-edited into all four files on 2026-12-06, because `export_svg.py` isn't on the Oracle VPS. Each HTML file's inline SVG equals its `.svg` less what the export adds or rewrites: the root `id`, the `<defs><style>` block, and `rgba()` colours written as hex plus an opacity.
- **What each box shows:** its keys, join columns, geometry and CHECK columns. It counts the other columns ("+ N more columns").
- **Not drawn:** the spatial joins, which have no key (see [Relationships](#relationships)).

![phaser_june entity-relationship diagram: 13 tables and views in four schema zones, species at the centre, 4 foreign keys and 7 logical joins; range_traced and range_polygons labelled pending H27, which predates their live run](schema/phaser-june.svg)
