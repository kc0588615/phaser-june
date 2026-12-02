# IUCN range shapefiles

How an animal's range gets from the IUCN Red List shapefiles into the `iucn` table, and what the game builds from it. Learned importing plan 040 batches 1 and 2 (26 animals). Connection routes: `docs/DATABASE_ACCESS.md`. Writing the profile: `docs/CONTENT_SOURCES.md`.

## The files

The owner's Red List group downloads (Dec 2024, non-commercial terms, need a logged-in IUCN account) are unzipped to `~/data/iucn/shp/<GROUP>/` (42 GB, outside the repo; originals on `D:\ArcGIS\data\iucn`). Agents can read them but can't download new ones.

- One file per taxonomic group: `MAMMALS_TERRESTRIAL_ONLY`, `MAMMALS_FRESHWATER`, `ANURA` (split into `_PART1`/`_PART2`), `CAUDATA`, `TURTLES`, `SCALED_REPTILES`, and so on.
- A species can sit in two files: its group file and a habitat file like `FW_OTHER_PART3`. Import from the group file, as every existing row does.
- Water-loving mammals are in `MAMMALS_FRESHWATER`, not `TERRESTRIAL_ONLY`: tapirs, rhinos, hippos, otters.
- Files are big (`MAMMALS_TERRESTRIAL_ONLY.shp` is 1.2 GB). Import only the species being added, never a whole group file; the `iucn` table holds only game animals and measured candidates.

## Import: `npm run iucn`

```sh
npm run iucn -- find ~/data/iucn/shp "Lycaon pictus" "Tapirus bairdii"      # file, id_no, category, polygons, presence codes
npm run iucn -- import ~/data/iucn/shp/MAMMALS_TERRESTRIAL_ONLY/MAMMALS_TERRESTRIAL_ONLY.shp "Lycaon pictus"
```

`scripts/iucn.ts` reads the `.dbf` table, then only the matching shapes through the `.shx` offsets, and appends them with every IUCN attribute in one transaction (about a second per file). A species already in `iucn` (same `id_no`) is skipped; to replace a range, delete its rows first. It connects through `DATABASE_URL` as is (PgBouncer :6432, TLS), no tunnel needed; `CLUE_USE_TUNNEL=1` takes the WSL agent tunnel to the same database instead (docs/DATABASE_ACCESS.md#wsl-agentraw-tunnel).

Why not the standard tools: `shp2pgsql` and `ogr2ogr` aren't installed in WSL, and `shp2pgsql` can't filter rows, so it would push a whole group file through the connection. If the owner installs GDAL (`sudo apt install gdal-bin`), `ogr2ogr` can do the same filtered append:

```sh
ogr2ogr -append -f PostgreSQL "PG:..." FILE.shp -nln iucn -nlt PROMOTE_TO_MULTI \
  -lco GEOMETRY_NAME=wkb_geometry -where "sci_name IN ('Lycaon pictus')"
```

## The `iucn` table

- Source-owned: raw IUCN columns, lowercased (`id_no, sci_name, presence, origin, seasonal, category, citation, ...`; `order_` and `terrestria` are shapefile truncations; quote `"class"` in SQL). Never add app columns; game data lives on `species`.
- `wkb_geometry` is `MULTIPOLYGON`, SRID 4326. Check before any other kind of load: `SELECT Find_SRID('public','iucn','wkb_geometry'), GeometryType(wkb_geometry), count(*) FROM iucn GROUP BY 1,2`.
- Many rows per species (disjoint areas, presence and origin codes). Join on `species.iucn_id = iucn.id_no`, never on `ogc_fid`.
- `presence`: 1 extant, 2 probably extant, 3 possibly extant, 4 possibly extinct, 5 extinct, 6 uncertain. The views and `content -- ranges` use 1 and 2 and fall back to all polygons for any animal with no polygon of presence 1 or 2, so a hellbender's possibly-extinct rows or a tapir's extinct ones stay off its map.
- Some polygons are invalid (self-intersections). The views wrap them in `ST_MakeValid`; leave the raw rows as imported. Imported areas match the shapefile's `shape_area`.

## `id_no` and names

`id_no` is the IUCN taxon id and becomes the profile's `iucnId`. Check the shapefile's `sci_name` matches the profile: taxonomy moves on (*Andrias davidianus* is taxon 179010104 since *A. sligoi* was split off), and one old label pointed at a different tortoise. Other sources may use older names: ADW files Temminck's pangolin under `Manis_temminckii`, not *Smutsia*.

## Adding or changing an animal

One content build per change, after the app deploy. Each step says who runs it: the owner runs what needs his machine or writes content to the live database; agents can run the rest. Timings below are from the Klipspringer and Southern Tamandua trial (78 animals, 2026-12-02, `plans/2026-12-02-cc-add-animal-trial.md`).

A new animal:

1. **Owner, WSL:** a fresh dump, `ssh play.critterconnect.org /opt/critter-connect/deploy/backup/pg-backup.sh` (`AGENTS.md` asks for one before a bulk write).
2. **Owner, WSL:** `git checkout main && git pull --ff-only` (a stale checkout may run an old `scripts/iucn.ts`), then `npm run iucn -- find|import` (above; the shapefiles are on his machine only). Check `id_no` and the names first (above). A presence-3 polygon (possibly extant) imports with the rest; `ranges` and both views leave it out (the Klipspringer's 2,642 km² one) unless the animal has no presence-1 or -2 polygon, when they keep every polygon (`presence` above).

   **2b. Agent, Oracle VPS, before the PR:** copy the new `iucn` rows to the dev copy `phaser_june_dev`, which CI's e2e plays and step 4 reads. Export them from live under the read-only guard, load them under the dev-copy guard in one transaction that checks every row byte for byte, then run the inputs check under both guards and `diff` the outputs: they must be identical (SQL and guards in [Checks](#checks); seconds each). A range row with no `species` row is invisible to the game and both views, so this is safe before the merge. A failed check rolls the load back: record it; never delete dev rows by hand. A replaced map (the owner deleted its old rows on live and imported the new) uses the load's commented `DELETE` line, so the old dev rows go in the same transaction and come back if anything fails.

3. **Agent or owner:** the profile, `db/content/animals/<id>-<slug>.json`: a new animal takes the next id, ids never change, and `iucnId` is the import's `id_no`. Research routes: `docs/CONTENT_SOURCES.md#research-access`. Draft `redList.notPresent` from the overlap query ([Checks](#checks)) against the assessment's Country Occurrence list; step 4 finishes it. A clue or fact on a page not yet in `citations.json` gets its entry in the same commit (`docs/CONTENT_SOURCES.md#citations`). Then `npm run content -- preview [name]` until it prints no `PROBLEM` line (a `checkProfile` problem or a `checkCitations` error); aim for no `cite warn` line either (a page showing the fallback citation). `npm test` stays red on the new profile's "no Range clue" warnings until step 4 writes its `range` (preview doesn't run `validatePool`).
4. **Agent or owner:** `npm run content -- ranges`, once, off-peak. Agents run it on the dev copy under the dev-copy guard, once step 2b's inputs check matched; the owner may run it on live (it only reads). It reads each profile's `id` and `iucnId` and the `iucn`, One Earth and Natural Earth tables, never `species`, so it needs no build first. It rewrites every profile's realms and countries in one read-only query: 1 min 42 s on the dev copy, stopped at 15 min. It refuses and writes nothing while a profile has a `PROBLEM` or two profiles share an `id` or `iucnId`. "no range map" for the new animal means that database has no `iucn` rows for its `iucnId`: stop. Older animals can gain countries too, because a country needs two animals (batch 2 added eSwatini, Malawi, Rwanda and Algeria to the aardvark and cheetah; the trial added Djibouti, Somalia and Somaliland to the aardvark and Uruguay to the maned wolf). Commit every profile it rewrote. Then, for every country the diff adds to any profile (all of the new animal's, and each code an older animal gained), read that animal's Country Occurrence in its `redList.url` assessment and add `notPresent` as `docs/CONTENT_SOURCES.md` (Rules) says: the maned wolf's assessment lists Uruguay as possibly extinct, so without its entry its country clue would have named Uruguay. No check catches this.
5. **Agent or owner:** `npm run content -- photos` (fills each missing `photo`), and look at every photo.
6. **Agent or owner:** `npm test` (validates every profile), the balance bot (`node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,<the new animal's continent>`: rounds default to Africa and Asia only; seeded rounds from the profiles), the PR, its merge and the app deploy. The deploy goes out before the content build: the app bundles `citations.json` (`docs/CONTENT_SOURCES.md#citations`, Release order). critterconnect.org counts the profiles, so it shows the new total from the deploy on, before step 7 puts the animal in the game.
7. **Owner, WSL:** a fresh dump (step 1), then `git checkout main && git pull --ff-only` and `npm run content -- build`, once, on `main` with the merge pulled, never a branch, so the profiles it loads match the `citations.json` the deploy bundled. One transaction; it refuses before touching the database on any `checkProfile` problem or `checkCitations` error, or an `id` or `iucnId` two profiles share, and prints the citation warning count.
8. **Owner, WSL, straight after the build:** refresh both views (`./scripts/db "<statement>"`; 18 s and 34 s on the dev copy, fine through PgBouncer), then `npm run content -- check` (0 errors, 0 warnings; it errors on a fact or hand-written clue whose page has no citation) and play `/explore/?seed=1`.
   ```sql
   REFRESH MATERIALIZED VIEW CONCURRENTLY clue_match_ranges;
   REFRESH MATERIALIZED VIEW CONCURRENTLY clue_match_places;
   ```
9. **Agent, Oracle VPS, after step 8:** the same on the dev copy, under the dev-copy guard, from `main`: `npm run content -- build`, both refreshes, `npm run content -- check` (the same summary line as live). CI then plays what live plays. `critter_dev` stops a statement at 60 s: if a refresh hits it, run both from a `./scripts/db -1 -f` file that starts `SET LOCAL statement_timeout = 0;`.

Building a branch into the dev copy before the merge is a rehearsal, never a step: every other PR's CI plays that copy with `main`'s code. Do it only when `git diff --name-only origin/main -- src ':!src/site'` lists at most `src/clueGame/glossary.ts` and `speciesInfo.ts`, with a snapshot and a tested restore of the four tables `build` writes (`content_sources`, `species`, `species_deduction_clues`, `species_facts`) and both views ready, and say so in the PR. Rebuilding `main` doesn't undo it: `build` deletes clues and facts but only upserts species and sources. To play a new animal there, `E2E_PLACE=continent:<name> E2E_SEED=<n> npm run e2e:fresh`; its "a run sees …" coverage checks are tuned to CI's seed 7, so another place or seed can fail one with no bug: read each failure.

Changing an existing animal:

- Its text, traits, clues, facts, sources or photo: steps 3, 6, 7, 8 and 9, without the refreshes.
- The set of animals or a range: a removed profile, a changed `iucnId`, or a new map for the same `iucnId` (`iucn -- import` skips an id already in `iucn`, so the owner deletes its rows after step 1's dump, then imports). That's the new-animal order, with steps 1, 2 and 2b only for a map not yet in `iucn`: `ranges` over every profile, every profile it rewrote committed in the same PR (others' countries can change too), and both refreshes. A refresh alone leaves the committed realm and country clues stale beside the new map. No code checks this: a range changes only through these steps or an `iucnId` edit in a reviewed PR.

A range row with no profile is ignored by `ranges`; one with no `species` row is invisible to the game. When measuring candidates (import several, compare the places they fill, keep the best), delete the unpicked ones from `iucn` afterwards.

## Checks

Guards (load the settings so a failed load stops, then check user and database; never `.env.local` on the Oracle VPS, which is live as `postgres`): read-only live as `critter_reader/phaser_june` (`docs/DATABASE_ACCESS.md#read-only-work-critter_reader`), the dev copy as `critter_dev/phaser_june_dev` (`docs/DATABASE_ACCESS.md#runbook`, step 4). PgBouncer pools per transaction, so every file below runs in one transaction (`BEGIN … COMMIT`, or `./scripts/db -1 -f`), with `SET LOCAL` and `ON COMMIT DROP` only.

Step 2b runs export and load from one fresh directory per run, `cd "$(mktemp -d)"`, holding `export.sql` and `load.sql`, with the repo's `scripts/db` by its full path: psql resolves the relative `iucn-rows.csv` in `\g` and `\copy` against its own working directory, so no other run's CSV is read (`\copy` takes no psql variables, so the path can't be one). Delete the directory after.

Export (live, read-only guard; the new animals' `id_no`s): `<repo>/scripts/db -v ids=15485,21350 -f export.sql`
```sql
BEGIN TRANSACTION READ ONLY;
COPY (SELECT * FROM iucn WHERE id_no IN (:ids) ORDER BY ogc_fid) TO STDOUT WITH (FORMAT csv, HEADER) \g iucn-rows.csv
COMMIT;
```

Load and check (dev-copy guard, the same `ids`): `<repo>/scripts/db -v ids=15485,21350 -1 -f load.sql`. It copies every column, `ogc_fid` too, so a full-row md5 (byte-equal geometry) proves each row. It raises unless the CSV holds exactly the requested taxa (none missing, none extra). A rerun after a committed copy inserts nothing and checks again; a partial or different set, or an `ogc_fid` dev already uses, rolls everything back. The sequence moves last, only forward, after every check.
```sql
SELECT set_config('cc.ids', :'ids', true) IS NOT NULL AS ids_set;
CREATE TEMP TABLE live_rows ON COMMIT DROP AS SELECT * FROM iucn WITH NO DATA;
\copy live_rows FROM 'iucn-rows.csv' WITH (FORMAT csv, HEADER)
DO $$ BEGIN
  IF (SELECT array_agg(DISTINCT id_no ORDER BY id_no) FROM live_rows) IS DISTINCT FROM
     (SELECT array_agg(DISTINCT trim(x)::numeric ORDER BY trim(x)::numeric) FROM unnest(string_to_array(current_setting('cc.ids'), ',')) x)
  THEN RAISE EXCEPTION 'CSV taxa are not the requested ids %', current_setting('cc.ids'); END IF;
END $$;
-- A replaced map only (step 2b): DELETE FROM iucn WHERE id_no IN (SELECT id_no FROM live_rows);
INSERT INTO iucn SELECT * FROM live_rows   -- all or none
WHERE NOT EXISTS (SELECT 1 FROM iucn WHERE id_no IN (SELECT id_no FROM live_rows));
SELECT ogc_fid, d.id_no::bigint, d.presence::int, md5(d::text) = md5(l::text) AS same_row
FROM iucn d JOIN live_rows l USING (ogc_fid) ORDER BY 1;
DO $$ BEGIN
  IF (SELECT count(*) FROM iucn WHERE id_no IN (SELECT id_no FROM live_rows)) <> (SELECT count(*) FROM live_rows)
     OR (SELECT count(*) FROM iucn d JOIN live_rows l USING (ogc_fid) WHERE md5(d::text) = md5(l::text)) <> (SELECT count(*) FROM live_rows)
  THEN RAISE EXCEPTION 'dev iucn rows are not the live rows'; END IF;
END $$;
SELECT setval('iucn_ogc_fid_seq', GREATEST((SELECT max(ogc_fid) FROM iucn), (SELECT last_value FROM iucn_ogc_fid_seq)));
```

Step 2b, inputs check (under both guards; `diff` the two outputs, which must be identical): every `iucn` row, and the map tables on the columns `ranges` and both views read.
```sql
BEGIN TRANSACTION READ ONLY;
SELECT ogc_fid, id_no::bigint, presence::int, md5(i::text) FROM iucn i ORDER BY ogc_fid;
SELECT 'natural_earth.countries', count(*), md5(string_agg(h, '' ORDER BY h))
FROM (SELECT md5(row(adm0_a3, name, continent, ST_AsEWKB(geom))::text) AS h FROM natural_earth.countries) x;
SELECT 'oneearth.oneearth_bioregion', count(*), md5(string_agg(h, '' ORDER BY h))
FROM (SELECT md5(row(realm, ST_AsEWKB(wkb_geometry))::text) AS h FROM oneearth.oneearth_bioregion) x;
COMMIT;
```

Steps 3–4, overlap: the countries an animal's kept range (presence 1–2) overlaps, largest first, the `notPresent` checklist. `./scripts/db -v iucn=<iucnId> -f overlap.sql` (about a second; either database).
```sql
WITH r AS (SELECT wkb_geometry AS geom, presence FROM iucn WHERE id_no = :iucn),
k AS (SELECT ST_Union(ST_MakeValid(geom)) AS geom FROM r
      WHERE presence IN (1, 2) OR NOT EXISTS (SELECT 1 FROM r WHERE presence IN (1, 2)))
SELECT c.adm0_a3, c.name, round(ST_Area(ST_Intersection(ST_MakeValid(c.geom), k.geom)::geography) / 1e6) AS km2
FROM k JOIN natural_earth.countries c ON ST_Intersects(ST_MakeValid(c.geom), k.geom) ORDER BY km2 DESC;
```
It lists more than `ranges` keeps (a country's parts off its home continent, `FRA` for French Guiana, and small overlaps). Read each against the assessment.

After step 8:
```sql
-- every species has a range; no leftover ranges
SELECT s.id, s.common_name FROM species s LEFT JOIN iucn i ON i.id_no = s.iucn_id::numeric WHERE i.ogc_fid IS NULL;
SELECT DISTINCT i.id_no, i.sci_name FROM iucn i LEFT JOIN species s ON s.iucn_id::numeric = i.id_no WHERE s.id IS NULL;

-- places per kind, and thin ones (a continent opens at 12 animals, MIN_PLACE_ANIMALS)
SELECT kind, count(*) AS places, count(*) FILTER (WHERE cardinality(species_ids) <= 2) AS two_or_less,
       round(avg(cardinality(species_ids)), 1) AS avg_animals
FROM clue_match_places GROUP BY kind;
```
