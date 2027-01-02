# IUCN range shapefiles

How an animal's range gets from the IUCN Red List shapefiles into the `iucn` table, and what the game builds from it. Learned importing plan 040 batches 1 and 2 (26 animals). Birds have no shapefiles: their ranges are traced into `range_traced` from the Red List's map pictures ([Bird ranges](#bird-ranges-traced-from-red-list-maps)), or, where a page can't be traced, from a screenshot of BirdLife's own map ([From a DataZone screenshot](#from-a-datazone-screenshot)). Connection routes: `docs/DATABASE_ACCESS.md`. Writing the profile: `docs/CONTENT_SOURCES.md`.

## The files

The owner's Red List group downloads (Dec 2024, non-commercial terms, need a logged-in IUCN account) are unzipped to `~/data/iucn/shp/<GROUP>/` (42 GB, outside the repo; originals on `D:\ArcGIS\data\iucn`). Agents can read them but can't download new ones.

- One file per taxonomic group: `MAMMALS_TERRESTRIAL_ONLY`, `MAMMALS_FRESHWATER`, `ANURA` (split into `_PART1`/`_PART2`), `CAUDATA`, `TURTLES`, `SCALED_REPTILES`, and so on.
- A species can sit in two files: its group file and a habitat file like `FW_OTHER_PART3`. Import from the group file, as every existing row does.
- Water-loving mammals are in `MAMMALS_FRESHWATER`, not `TERRESTRIAL_ONLY`: tapirs, rhinos, hippos, otters.
- Files are big (`MAMMALS_TERRESTRIAL_ONLY.shp` is 1.2 GB). Import only the species being added, never a whole group file; the `iucn` table holds only game animals and measured candidates.

## Import: `npm run iucn`

```sh
npm run iucn -- find ~/data/iucn/shp "Lycaon pictus" "Tapirus bairdii"      # file, id_no, category, polygons, presence codes
npm run iucn -- import ~/data/iucn/shp/MAMMALS_TERRESTRIAL_ONLY/MAMMALS_TERRESTRIAL_ONLY.shp "Lycaon pictus" --target phaser_june
```

`scripts/iucn.ts` reads the `.dbf` table, then only the matching shapes through the `.shx` offsets, and appends them with every IUCN attribute in one transaction (about a second per file). A species already in `iucn` (same `id_no`) is skipped; to replace a range, delete its rows first. A species with traced rows (`range_traced`) stops the whole import with "id_no … would have range rows in both iucn and range_traced" (the one-source trigger); delete the traced rows first ([Changing an existing animal](#adding-or-changing-an-animal)). It connects through `DATABASE_URL` as is (PgBouncer :6432, TLS), no tunnel needed; `CLUE_USE_TUNNEL=1` takes the WSL agent tunnel to the same database instead (docs/DATABASE_ACCESS.md#wsl-agentraw-tunnel).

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
- The trigger `iucn_one_source` refuses an insert, or an `id_no` change, for an id that has `range_traced` rows. It also refuses any write to either table outside `READ COMMITTED` (the default), because a snapshot can miss the other table's commit. It's a guard on the source table, not an app column: the columns stay IUCN's. `docs/DATABASE_SCHEMA.md#the-one-source-trigger`.
- The game's readers (`content -- ranges` and `build`, both views) and the checks below read `range_polygons`: `iucn` plus `range_traced`, with `iucn`'s column names and a `traced` flag. `iucn` itself is read only by `iucn -- import`, the one-source trigger, `trace -- measure` (its truth) and step 2b's copy.

## `id_no` and names

`id_no` is the IUCN taxon id and becomes the profile's `iucnId`. Check the shapefile's `sci_name` matches the profile: taxonomy moves on (*Andrias davidianus* is taxon 179010104 since *A. sligoi* was split off), and one old label pointed at a different tortoise. Other sources may use older names: ADW files Temminck's pangolin under `Manis_temminckii`, not *Smutsia*.

## Adding or changing an animal

One content build per change, after the app deploy. Each step says who runs it: the owner runs what needs his machine or writes content to the live database; agents can run the rest. Timings below are from the Klipspringer and Southern Tamandua trial (78 animals, 2026-12-02, `plans/2026-12-02-cc-add-animal-trial.md`).

A new animal:

1. **Owner, WSL:** a fresh dump, `ssh play.critterconnect.org /opt/critter-connect/deploy/backup/pg-backup.sh` (`AGENTS.md` asks for one before a bulk write).
2. **Owner, WSL:** `git checkout main && git pull --ff-only` (a stale checkout may run an old `scripts/iucn.ts`), then `npm run iucn -- find|import` (above; the shapefiles are on his machine only). Check `id_no` and the names first (above). A presence-3 polygon (possibly extant) imports with the rest; `ranges` and both views leave it out (the Klipspringer's 2,642 km² one) unless the animal has no presence-1 or -2 polygon, when they keep every polygon (`presence` above).

   **2b. Agent, Oracle VPS, before the PR:** copy the new `iucn` rows to the dev copy `phaser_june_dev`, which CI's e2e plays and step 4 reads. Export them from live under the read-only guard, load them under the dev-copy guard in one transaction that checks every row byte for byte, then run the inputs check under both guards and `diff` the outputs: they must be identical (SQL and guards in [Checks](#checks); seconds each). A range row with no `species` row is invisible to the game and both views, so this is safe before the merge. A failed check rolls the load back: record it; never delete dev rows by hand. A replaced map (the owner deleted its old rows on live and imported the new) uses the load's commented `DELETE` line, so the old dev rows go in the same transaction and come back if anything fails.

3. **Agent or owner:** the profile, `db/content/animals/<id>-<slug>.json`: a new animal takes the next id, ids never change, and `iucnId` is the import's `id_no`. Research routes: `docs/CONTENT_SOURCES.md#research-access`. Draft `redList.notPresent` from the overlap query ([Checks](#checks)) against the assessment's Country Occurrence list; step 4 finishes it. A clue or fact on a page not yet in `citations.json` gets its entry in the same commit (`docs/CONTENT_SOURCES.md#citations`). Then `npm run content -- preview [name]` until it prints no `PROBLEM` line (a `checkProfile` problem or a `checkCitations` error); aim for no `cite warn` line either (a page showing the fallback citation). `npm test` stays red on the new profile's "no Range clue" warnings until step 4 writes its `range` (preview doesn't run `validatePool`).
4. **Agent or owner:** `npm run content -- ranges`, once, off-peak. Agents run it on the dev copy under the dev-copy guard, once step 2b's inputs check matched; the owner may run it on live (it only reads). It reads each profile's `id` and `iucnId` and the `iucn`, One Earth and Natural Earth tables, never `species`, so it needs no build first. It rewrites every profile's realms and countries in one read-only query: 1 min 42 s on the dev copy, stopped at 15 min. It refuses and writes nothing while a profile has a `PROBLEM` or two profiles share an `id` or `iucnId`. It also refuses, before it changes a file, while an animal has no polygon to draw ("No range map in this database", each one named): that database has no usable range rows for its `iucnId`. Stop. Older animals can gain countries too, because a country needs two animals, unless the animal would be left with none (batch 2 added eSwatini, Malawi, Rwanda and Algeria to the aardvark and cheetah; the trial added Djibouti, Somalia and Somaliland to the aardvark and Uruguay to the maned wolf). Commit every profile it rewrote. Then, for every country the diff adds to any profile (all of the new animal's, and each code an older animal gained), read that animal's Country Occurrence in its `redList.url` assessment and add `notPresent` as `docs/CONTENT_SOURCES.md` (Rules) says: the maned wolf's assessment lists Uruguay as possibly extinct, so without its entry its country clue would have named Uruguay. No check catches this.
5. **Agent or owner:** `npm run content -- photos` (fills each missing `photo`), and look at every photo.
6. **Agent or owner:** `npm test` (validates every profile), the balance bot (`node scripts/run-typescript.mjs scripts/balance-044.ts --places africa,asia,<the new animal's continent>`: rounds default to Africa and Asia only; seeded rounds from the profiles), the PR, its merge and the app deploy. The deploy goes out before the content build: the app bundles `citations.json` (`docs/CONTENT_SOURCES.md#citations`, Release order). critterconnect.org counts the profiles, so it shows the new total from the deploy on, before step 7 puts the animal in the game.
7. **Owner, WSL:** a fresh dump (step 1), then `git checkout main && git pull --ff-only` and `npm run content -- build --target phaser_june`, once, on `main` with the merge pulled, never a branch, so the profiles it loads match the `citations.json` the deploy bundled. One transaction; it refuses before touching the database on any `checkProfile` problem or `checkCitations` error, or an `id` or `iucnId` two profiles share, and prints the citation warning count. Once connected, it refuses before its first delete on another database or role than the target's, an animal with no range map, or a playable animal that would leave the game without `--remove <id>`.
8. **Owner, WSL, straight after the build:** refresh both views (`./scripts/db "<statement>"`; 18 s and 34 s on the dev copy, fine through PgBouncer), then `npm run content -- check` (0 errors, 0 warnings; it errors on a fact or hand-written clue whose page has no citation) and play `/explore/?seed=1`.
   ```sql
   REFRESH MATERIALIZED VIEW CONCURRENTLY clue_match_ranges;
   REFRESH MATERIALIZED VIEW CONCURRENTLY clue_match_places;
   ```
9. **Agent, Oracle VPS, straight after step 6's deploy, before or after the owner's steps 7–8** (numbered 9 because plans and handoff items cite these numbers): steps 7–8 on the dev copy, under the dev-copy guard, from the deployed commit (`curl -s https://play.critterconnect.org/version.txt`), once `main`'s CI run on the merge has finished (its e2e plays the dev copy): `npm run content -- build --target phaser_june_dev`, both refreshes, `npm run content -- check`. Dev already holds every range the build needs (step 2b's copies, the bird step 3 loads), so it needn't wait for live, and its `check` line is the one step 8 must match. Dev may run ahead of live until the owner builds; CI then plays what live will play. `critter_dev` stops a statement at 60 s: if a refresh hits it, run both from a `./scripts/db -1 -f` file that starts `SET LOCAL statement_timeout = 0;`.

Building a branch into the dev copy before the merge is a rehearsal, never a step: every other PR's CI plays that copy with `main`'s code. Do it only when `git diff --name-only origin/main -- src ':!src/site'` lists at most `src/clueGame/glossary.ts` and `speciesInfo.ts`, with a snapshot and a tested restore of the four tables `build` writes (`content_sources`, `species`, `species_deduction_clues`, `species_facts`) and both views ready, and say so in the PR. Rebuilding `main` doesn't undo it: `build` deletes clues and facts but only upserts species and sources. To play a new animal there, `E2E_PLACE=continent:<name> E2E_SEED=<n> npm run e2e:fresh`; its "a run sees …" coverage checks are tuned to CI's seed 7, so another place or seed can fail one with no bug: read each failure.

Changing an existing animal:

- Its text, traits, clues, facts, sources or photo: steps 3, 6, 7, 8 and 9, without the refreshes.
- The set of animals or a range: a removed profile (the first build on each database needs `--remove <id>`; later ones refuse it), a changed `iucnId`, or a new map for the same `iucnId` (`iucn -- import` skips an id already in `iucn`, so the owner deletes its rows after step 1's dump, then imports). That's the new-animal order, with steps 1, 2 and 2b only for a map not yet in `iucn`: `ranges` over every profile, every profile it rewrote committed in the same PR (others' countries can change too), and both refreshes. A refresh alone leaves the committed realm and country clues stale beside the new map. No code checks this: a range changes only through these steps or an `iucnId` edit in a reviewed PR.

- A traced range replaced by real IUCN polygons (IUCN publishes the species' spatial data): the same order, but delete the traced rows first, on live after step 1's dump and on dev in step 2b's load transaction: `DELETE FROM range_traced WHERE id_no = <id>;`. The one-source trigger refuses the import while they're there. In the same PR, drop the profile's `sources.iucn_range_traced` (or `sources.birdlife_range`) and its `citations.json` entry: once the rows are gone, `ranges` and `build` refuse a profile that still credits a trace (`tracedRangeProblems`). The reverse, real polygons replaced by a trace, deletes the `iucn` rows first.

A range row with no profile is ignored by `ranges`; one with no `species` row is invisible to the game. When measuring candidates (import several, compare the places they fill, keep the best), delete the unpicked ones from `iucn` afterwards.

## Bird ranges, traced from Red List maps

IUCN's spatial downloads have no birds, so a bird's range is traced from the picture its Red List page offers ("Download distribution map"): `npm run trace` (`scripts/trace-range.ts`, core in `scripts/trace/`) places the map on the globe by fitting its coasts and borders to Natural Earth, keeps the resident legend classes and writes MultiPolygon 4326 GeoJSON. Its rows go into `range_traced`, never `iucn`; `range_polygons` shows both to every reader (on live since H27, 2026-12-06). It refuses rather than guesses; a refusal is recorded, never hand-edited to pass. Design, thresholds and the accuracy run: `plans/2026-12-05-cc-birds-foundations.md`.

Nothing traced is committed: the PNGs, sidecars, GeoJSON and overlays stay in `/srv/critter-ai/agent-state/data/birds/` (IUCN's terms forbid redistribution, `CONTENT_LICENSE.md`; the repo is public).

```sh
npm run trace -- legend <png>                                        # ids, Red List URL, swatch colours (no database)
npm run trace -- trace <png> --out <dir> [--center lon,lat]          # trace (reads Natural Earth, writes nothing)
npm run trace -- screenshot <png|jpg> --out <dir>                    # trace a DataZone screenshot (below)
npm run trace -- load <geojson> --target phaser_june_dev|phaser_june  # replace that id's range_traced rows
npm run trace -- measure <geojson> --png <png>                       # a trace against the id's real iucn polygons (tracer testing only)
npm run trace -- credit <geojson> --png <png>                        # a DataZone trace credited to its Red List map: 115–117 only (below)
```

1. **Owner, browser:** download the map from the species' Red List page (iucnredlist.org answers 403 to the VPS), keep its name, `distribution-map-T<id_no>A<assessment id>.png` (the tracer reads both ids from it), and copy it to the VPS: `scp <png> critter-vps:/srv/critter-ai/agent-state/data/birds/iucn-maps/`.
2. **Agent, Oracle VPS:** trace it.
   - `npm run trace -- legend <png>` prints the ids and each swatch's colour (and `hatched`).
   - Write the sidecar `<png base>.json` beside the PNG, reading the legend labels, the citation line and the scale bar off the picture (its text is near-white; the VPS has no OCR, so crop and look):
     ```json
     { "legend": [ { "label": "Extant (resident)", "color": "#D48D00" },
                   { "label": "Possibly Extinct", "color": "#A61919", "hatched": true } ],
       "citation": "BirdLife International and Handbook of the Birds of the World 2013",
       "scaleBarKm": 200 }
     ```
     One row per swatch, top to bottom, with `legend`'s colour; labels exactly as printed (`VOCABULARY` in `scripts/trace/legend.ts`; a new label refuses until it's added there with its IUCN codes). Unknown keys refuse.
   - Under the dev-copy guard ([Checks](#checks)): `npm run trace -- trace <png> --out /srv/critter-ai/agent-state/data/birds/traces`. It writes `<base>.geojson`, `<base>.overlay.jpg` and `<base>.report.txt`, or `<base>.refused.txt` and exits 1. Pass `--center lon,lat` only when it refuses `georef: no inset box`: it replaces the inset's red box as the first guess and loosens no check.
   - Read the overlay: the magenta outline must follow the fill, labels inside the range stay in, and nothing sits on bold label lettering outside it (the Klipspringer's map had five such specks, 1,022 km² in all).
3. **Agent, Oracle VPS:** load it on the dev copy, under the guard: `npm run trace -- load <dir>/<base>.geojson --target phaser_june_dev`. One transaction: it asserts the database and the role (`critter_dev`), deletes the id's traced rows and inserts one row per kept class, then prints each row's legend, km² and points. Then run the overlap query ([Checks](#checks)) on the id: it reads `range_polygons`, so it now lists the trace's countries. Then the profile:
   - `iucnId` is the map's `id_no`, and `redList.url` is the map's assessment, `https://www.iucnredlist.org/species/<id_no>/<assessment id>` (the PNG name): `tracedRangeProblems` refuses any other.
   - `sources.iucn_range_traced` is `<redList.url>#geographic-range`, and its `citations.json` entry is `{ accessed: <the PNG's download date>, cite: <the sidecar's citation, verbatim> }` (`docs/CONTENT_SOURCES.md#citations`).
   - Then [A new animal](#adding-or-changing-an-animal)'s steps 3–9, skipping 2 and 2b: the loader already put the rows on dev, and the owner loads live (step 4 below). Step 4's `ranges` and step 3's overlap read the trace, and `ranges` also checks every traced profile against `range_traced` (`tracedRangeProblems`). Step 4's Country Occurrence reading matters more here (below).
4. **Owner, WSL, before the new-animal step 7's build:** load the same file on live. The handoff item gives its VPS path. After step 1's dump and on `main`: `scp critter-vps:/srv/critter-ai/agent-state/data/birds/traces/<base>.geojson /tmp/`, then `npm run trace -- load /tmp/<base>.geojson --target phaser_june` (it asserts `phaser_june` as `postgres`), then `rm /tmp/<base>.geojson`. Never copy it into the checkout: `.gitignore` doesn't cover `*.geojson`, and the polygons can't go into the public repo. The build refuses a profile that credits a trace with no matching `range_traced` rows, so the load must come first. Then the agent runs the inputs check under both guards ([Checks](#checks)): live and dev must hold byte-equal `range_traced` rows, since both came from the one file.

What the accuracy run (S12, four mammals with real polygons, frozen thresholds) means for traced `country:` clues:
- A map the tracer places is good enough: area overlap 0.978–0.985 against the real polygons, and the only wrong country was a borderline miss (Djibouti on the Africa map, 25 km² under the 5,000 km² line). At continent scale (~3 km per pixel) expect borderline border countries; small islets under ~12 px are lost.
- So every traced country still goes through step 4's Country Occurrence reading, and the overlay is read for specks (step 2). A country the trace gives but the assessment doesn't list goes into `notPresent`.
- It refuses, by design: a map whose coasts Natural Earth and Esri draw too differently (the Southern Tamandua's South America at 2.8 km per pixel), an inland frame with no coast or country border in it (the Ili Pika's Tian Shan), and any map crossing the antimeridian. These are limits, not bugs; such a bird waits for another reference or is left out.

### From a DataZone screenshot

For a bird whose Red List map the tracer refuses. Its BirdLife DataZone factsheet (https://datazone.birdlife.org) draws BirdLife's own polygons (BirdLife supplies the Red List's bird maps too, though the page names no version) on a plain Web Mercator basemap. The credit is `birdlife_range` (except 115–117: step 5), and when such a map counts for an assessment is `docs/CONTENT_SOURCES.md#research-access` (BirdLife DataZone). Tool: `scripts/trace/datazone.ts` (plan `2026-12-12-cc-birds-listed-ranges`); the Red List reader isn't involved.

1. **Owner, browser:** open the factsheet's range map, zoom until the range fills the map but stays clear of its edges and panels, and take the whole window at 2560 × 1440 as `datazone-<SIS id>-<name>.png` or `.jpg`, into `/srv/critter-ai/agent-state/data/birds/birdlife-ranges/screenshots/`. Closer is better: at about 13 km per pixel the cleaning loses parts under about 65 km wide.
2. **Agent, Oracle VPS:** write the sidecar `<base>.json` beside it, before computing any area:
   ```json
   { "assessmentId": 277362011,
     "citation": "BirdLife International (2026) Species factsheet: Centrocercus urophasianus",
     "points": [ { "name": "Calgary", "lon": -114.0625, "lat": 51.0475, "x": 1009.8, "y": 363.9 } ] }
   ```
   At least 8 control points (10 or 11 used so far) that bracket the range: city dots labelled on the basemap, coordinates from Wikipedia. Read each dot by eye on a tile enlarged at least 16×, centred on the ring's outer edge (an automatic finder locked onto inner arcs, 3 px off). Pixels are the full image's, from its top left corner.
3. Under the dev-copy guard: `npm run trace -- screenshot <image> --out /srv/critter-ai/agent-state/data/birds/birdlife-ranges/built`. It fits one scale and an offset by least squares, keeps the Resident fill (undoing its known blend, so forest, water, Extinct pink and the hatched Possibly extant drop out) and writes `.geojson`, `.overlay.jpg` and `.report.txt`, or `.refused.txt` and exits 1. `built/` holds exactly one trace per id. 115–117 also have its `<base>-redlist.geojson` copy there (step 5), the one to load; a new trace into the folder deletes that copy, so run `credit` again.
4. Look at the overlay (crosses on their dots, outline on the fill), read each point's miss in the report, and compare the trace with the refused Red List map's fill: area, overlap (IoU), countries. That comparison is information, not a gate, but the assessment rule needs it recorded; under 0.90, stop and explain it.
5. Load it, run the overlap query and write the profile as in steps 3 and 4 above, with `sources.birdlife_range` (`docs/CONTENT_SOURCES.md#citations`) in place of `sources.iucn_range_traced`. **115–117 only** (the owner's decision, 2026-12-12; another bird needs his word first): `npm run trace -- credit <base>.geojson --png <its Red List map PNG>` writes `<base>-redlist.geojson` beside the trace, the same polygons with the Red List sidecar's legend label and citation. Load that file, and write `sources.iucn_range_traced` and its entry as in step 3 above, `accessed` the day the Red List map was downloaded. The country rule below (H29) is the same. On live the file comes from `birdlife-ranges/built/`, not `traces/`. The app deploy must come before the build: an app without the credit's entry shows the map with no credit, which BirdLife's terms don't allow.

A refusal means the input can't be used, not that the bird has no range:

| It refuses | Next |
|---|---|
| File name or sidecar; under 8 points; points spanning under half the map's width or height | Fix the sidecar; add points |
| A point over 0.5° off the fit (named) | Read that dot and its coordinates again |
| Another image size, or no Resident swatch where the legend should be | Another screenshot; or measure that window's layout and add it, tests first |
| Fill touching the map's edge or a panel | A screenshot that shows it clear |
| No fill, or fill past ±180° or ±85° | Another screenshot |

Leave the bird out only when its placed range is clearly wrong: the wrong countries, a realm the Red List map's fill doesn't reach, or an overlay visibly off.

| | Sage Grouse | Kori Bustard | Great Slaty Woodpecker |
|---|---|---|---|
| km per pixel | 1.74 | 4.81 | 3.81 |
| Worst point, px / ° | 1.21 / 0.023 | 1.20 / 0.044 | 1.20 / 0.039 |
| Area, km² (parts) | 773,390 (11) | 3,524,912 (5) | 2,534,038 (17) |
| Against the Red List fill: area, IoU | 0.960, 0.953 | 0.982, 0.976 | 0.981, 0.947 |

- **Areas run 2–4 % under** the Red List fill: edge pixels, and narrow strips: the step that removes hatching drops anything up to 4 px across, at any slant, real fill too. So a country near the line can fall under it: the woodpecker's Philippines is 3,302 km² (Red List fill 7,984).
- **Held-out check:** three wider screenshots, used for no threshold, gave the same countries and areas within 2.1 % for the first two (5.23 and 6.39 km per pixel). The woodpecker's, at 13.17, lost 8.7 % of its area, with Brunei, the Philippines and Bhutan falling out or under.

### Bird-specific notes

- Only resident classes are kept: `Extant (resident)`, `Probably Extant (resident)`, `Extant & Reintroduced (resident)` (presence 1–2, origin 1–2, seasonal 1, as the views keep for `iucn`). A migrant's map, with breeding, non-breeding or passage classes and no resident one, refuses (`legend: no kept class`); the game has no way to show a seasonal range yet. A kept class drawn hatched refuses too.
- Countries (owner decision H29 = a, 2026-12-06): the profile's countries are the trace's minus `notPresent`, as for every animal, but on a traced range the assessment wins a disagreement:
  - "The trace gives" a country when the overlap query (step 3) finds any overlap, not only when `range.countries` keeps it (that also drops countries by the two-animal rule, for an animal that shares another country, and the 5 % / 5,000 km² line).
  - "The assessment lists" a country when its Country Occurrence row is extant or probably extant, native or reintroduced, and resident (the kept classes). A vagrant, introduced or passage row counts as not listed. Extinct, possibly extinct and presence-uncertain rows keep their own `notPresent` status, as for any animal.
  - A country the trace gives and the assessment doesn't list goes into `notPresent` as `uncertain`, and the PR lists it as "trace vs page" with its km² (the California Condor's Canada, 211 km² of relief specks; the Keel-billed Toucan's Dominican Republic, 93 km²). A country the assessment lists and the trace misses is recorded in the PR; `range.countries` is never hand-edited. Rules: `docs/CONTENT_SOURCES.md` (Rules, countries).
- Two page layouts, both 2208 px wide: 3360 px tall with a one-line citation, 3408 with a citation that wraps to two lines ("… World (2016)" / "2000"; the condor, turkey and curassow). The wrap moves only the category bar and the world inset 48 px down; the frame, swatches and scale bar stay put. `PAGE.heights` and `insetOf` (`scripts/trace/template.ts`) hold both, and the inset's dark top border is checked at the height's place. Any other size refuses `unknown layout: page size`: measure a new layout and add it there, tests first, never guess. The sidecar's `citation` keeps both lines, joined by a space.
- Same-hue classes: the Shoebill's `Extant (non-breeding)` (#E8BD61, a patch in the Central African Republic) is a paler tint of `Extant (resident)` (#D48D00), the first such pair on a real map. Settling two claims by the smaller residual alone painted the pale patch resident (partial cover of the darker fill fit it better); `scripts/trace/classify.ts` now gives the pixel to a class whose fill's inside it is (it unblends at that class's own α, in an `AREA_R` area). Every earlier map re-traced identically (plan `2026-12-07-cc-birds-africa`, S6b). Known limit (S24): a pale patch narrower than the opening (≤ 4 px) has no inside, so the smaller residual can still paint it resident; check such a map's overlay by eye (test C9 is a todo for it). The assessment lists the Central African Republic as resident, but the map draws it non-breeding only, so CAF is "listed, not traced": recorded in the PR, never hand-added.
- Africa (plan `2026-12-07-cc-birds-africa`, 2026-12-07), measured km per pixel: placed 7 of 8: Grey Crowned Crane 2.35, Southern Ground-hornbill 2.15, Shoebill 1.38, Southern Yellow-billed Hornbill 1.33, Pale Chanting-goshawk 1.11, Cuckoo Roller 0.85, Ground Woodpecker 0.77. Refused: Kori Bustard (2.75, `georef: not placed`, inlierFraction 0.177 < 0.45). The fit was right by eye, but its page draws borders in a paler mauve than `isBorder` accepts (`scripts/trace/georef.ts`), so only coasts gave features; a per-map border-tint calibration is a later mission's call. In the game since `cc-birds-listed-ranges`, from its DataZone map (above). Continent-scale fills cross borders the assessment doesn't list (the Shoebill's Kenya, 104,087 km²): the country rule above puts them in `notPresent`. Inland frames with many borders (the Shoebill's) place well.
- Oceania (plan `2026-12-08-cc-birds-oceania`, 2026-12-08), measured km per pixel (inlier fraction): placed 8 of 8: Papuan Hornbill 2.05 (0.69), Malleefowl 1.92 (0.62), Palm Cockatoo 1.25 (0.60), Pesquet's Parrot 1.08 (0.72), Plains-wanderer 1.06 (0.47), Superb Lyrebird 1.02 (0.52), Raggiana Bird-of-paradise 0.58 (0.83), Tasmanian Native-hen 0.19 (0.995, the finest yet; RMS 2.6 px, still inside the 1 km tolerance). The Plains-wanderer's frame is mostly hatched Possibly Extinct with two small kept patches, the Sage Grouse's refusal as it was read then, but its south and east coasts fit (RMS 0.99 px): a low fraction on a map whose hatching hides the inland borders is read on the overlay, not refused by hand. Hatched Possibly Extinct and introduced classes (the Malleefowl's, the native-hen's Maria Island) aren't kept. A speck under the line that the assessment doesn't list still goes into `notPresent` `uncertain` (H29 counts any overlap; `range.countries` never holds it, so present countries don't change): the parrot's AUS (15 km², a Cape York park symbol), the cockatoo's IDN (38 km², Seram); a range on several islands loses `one_island` (the native-hen).
- South America (plan `2026-12-08-cc-birds-south-america`, 2026-12-08), measured km per pixel (inlier fraction): placed 8 of 8: Andean Guan 1.76 (0.67), Andean Cock-of-the-rock 1.56 (0.83), Hyacinth Macaw 1.45 (0.58), Grey-breasted Mountain-toucan 1.16 (0.73), Giant Coot 0.98 (0.90), Salvin's Curassow 0.51 (0.85), Long-wattled Umbrellabird 0.49 (0.68), Northern Screamer 0.38 (0.87). The long, thin Andean strips and the coot's scattered altiplano lakes placed well; the inland frame (Salvin's) didn't refuse, since it has borders. The macaw's low fraction is the Plains-wanderer's case (hatched Possibly Extinct hides inland borders; coasts and the BOL/PRY borders fit). Known limit: pale grey-green **park lettering** (national-park names east of the Andes) unblends as faint fill, so the cock-of-the-rock (64 specks, about 12,800 km², 4.7 %) and the mountain-toucan (about 50, 12,700 km², 14.5 %) carry specks outside their range; most fall under the view's 0.05 deg² floor, but a few show as dots on the range map. Each speck country the assessment doesn't list went into `notPresent` `uncertain` by the country rule (the cock-of-the-rock's BRA, 5,872 km², and CRI; the toucan's BRA, BOL, VEN). No tracer fix yet: an ink rule for park lettering would change shipped maps (up to 83 parts, never checked for lettering), so it needs a mission that re-traces every shipped map and compares.
- Asia (plan `2026-12-08-cc-birds-asia`, 2026-12-09), measured km per pixel (inlier fraction): placed 6 of 8: Red-headed Trogon 2.38 (0.56), Great Hornbill 2.19 (0.57), Blue-bearded Bee-eater 2.13 (0.53), Green Peafowl 2.11 (0.64), Sirkeer Malkoha 1.68 (0.57), Great Indian Bustard 1.23 (0.68). Refused: the Great Slaty Woodpecker (2.46, `georef: not placed`, inlierFraction 0.353 < 0.45; RMS 1.09 px and the scale bar agree, so the fit looks right): the Kori Bustard's case, borders paler than `isBorder` accepts (R−G ≈ 4–5 against the 8 it needs; 81 border pixels on a stretch where the Green Peafowl's page gives 496), on a sea-heavy frame whose inland borders lie under continent-scale fill. A border-tint calibration would change every shipped map's features, so it waits for a mission that re-traces them all; the bird is in the game from its DataZone map (above). The bustard's and the Green Peafowl's hatched Possibly Extinct blocks hid inland borders without stopping the fit (the Plains-wanderer's case). The Himalayan relief and the NEPAL and BHUTAN labels left specks on five maps (up to 48 parts, each under 450 km²); by the country rule they put BTN, NPL and the like into `notPresent` `uncertain` where the assessment doesn't list them.
- **Non-breeding strips:** the Red-headed Trogon's `Extant (non-breeding)` (#E8BD61, the Shoebill's pale tint) along the Chittagong–Arakan edge is wider than the opening, so `classify.ts` kept it apart (74,603 px) and it stayed outside the trace. The page's Bangladesh fill is mostly that strip, so BGD (listed as resident) traced only 971 km², under the line: "listed, under the line", recorded in the PR, never hand-added.
- **World-extent pages:** a bird with introduced populations far from its native range gets a world map, which the template refuses by design (`unknown layout: frame left edge`, in `checkTemplate`, before any colour is read). The Indian Peafowl's page (2208 × 3360) draws the whole world in a frame at x 89–2116 (2,028 px; columns 80–88 and 2117–2127 pure white), about 19.8 km per pixel with a 2,000 km scale bar, seven times coarser than anything placed. `trace` reads the sidecar before the template, so write a well-formed sidecar (sample the swatches from the PNG's pixels, since `legend` refuses too) and the refusal is recorded in `<base>.refused.txt`. Not a bug: such a bird needs a closer DataZone screenshot of its native range (above; the introduced classes must drop out, which no screenshot has tested yet), real polygons, or a world-page mode with its own accuracy run.
- **A ranking bug, not fixed** (`scripts/trace/georef.ts:636`, plan `2026-12-12-cc-birds-listed-ranges` finding 7): placements are sorted by mean distance alone, so one that slides hard-to-match coasts off the frame can beat the true one. It refused the Sage Grouse: the winner, about 1.8° off, failed the aspect check, while the true placement passes the aspect, inlier and rms checks. A fix must rank by support too, with the thresholds unchanged and every placed map re-traced and compared.
- **Retracing a shipped bird on a newer map** (the Ground Woodpecker's 2026 map, the same mission): trace it, then load it on the dev copy without a refresh (the loader replaces the id's `range_traced` rows). In the same commit, move the profile's `redList` (year, url) and its `sources.iucn_range_traced` credit to the new assessment, re-read its countries by the country rule, and re-run `ranges`. Keep the old page's `citations.json` entries until the owner's content build: live still cites them until then. A release that snapshots the dev copy first reloads the old trace, and its snapshot covers `range_traced`, so a restore puts back the old trace, credit and views together. The live load list names each Red List trace by the profile's `redList.url` (`distribution-map-T<id_no>A<assessment id>.geojson`), so the newer file replaces the older on live too. Not 115–117: they credit `iucn_range_traced` too, but load from `birdlife-ranges/built/datazone-…-redlist.geojson`.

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

Step 2b, inputs check (under both guards; `diff` the two outputs, which must be identical): every `iucn` and `range_traced` row, and the map tables on the columns `ranges` and both views read. Also after a traced range's live load ([Bird ranges](#bird-ranges-traced-from-red-list-maps), step 4). It covers both kinds of trace, Red List and DataZone: the load list is one file per id, by the profile's credit: `iucn_range_traced` from `traces/`, `birdlife_range` from `birdlife-ranges/built/`; except 115–117, which credit `iucn_range_traced` but load `birdlife-ranges/built/datazone-…-redlist.geojson`. Until the owner has loaded every trace dev holds, the `range_traced` lines differ: compare the shipped ids only, and list dev's extra ids (a bird traced on dev but left out) as expected.
```sql
BEGIN TRANSACTION READ ONLY;
SELECT ogc_fid, id_no::bigint, presence::int, md5(i::text) FROM iucn i ORDER BY ogc_fid;
SELECT id_no, presence, origin, seasonal, md5(t::text) FROM range_traced t ORDER BY 1, 2, 3, 4;
SELECT 'natural_earth.countries', count(*), md5(string_agg(h, '' ORDER BY h))
FROM (SELECT md5(row(adm0_a3, name, continent, ST_AsEWKB(geom))::text) AS h FROM natural_earth.countries) x;
SELECT 'oneearth.oneearth_bioregion', count(*), md5(string_agg(h, '' ORDER BY h))
FROM (SELECT md5(row(realm, ST_AsEWKB(wkb_geometry))::text) AS h FROM oneearth.oneearth_bioregion) x;
COMMIT;
```

Steps 3–4, overlap: the countries an animal's kept range (presence 1–2) overlaps, largest first, the `notPresent` checklist. It reads `range_polygons`, so a traced range counts once loaded. `./scripts/db -v iucn=<iucnId> -f overlap.sql` (about a second; either database).
```sql
WITH r AS (SELECT wkb_geometry AS geom, presence FROM range_polygons WHERE id_no = :iucn),
k AS (SELECT ST_Union(ST_MakeValid(geom)) AS geom FROM r
      WHERE presence IN (1, 2) OR NOT EXISTS (SELECT 1 FROM r WHERE presence IN (1, 2)))
SELECT c.adm0_a3, c.name, round(ST_Area(ST_Intersection(ST_MakeValid(c.geom), k.geom)::geography) / 1e6) AS km2
FROM k JOIN natural_earth.countries c ON ST_Intersects(ST_MakeValid(c.geom), k.geom) ORDER BY km2 DESC;
```
It lists more than `ranges` keeps (a country's parts off its home continent, `FRA` for French Guiana, and small overlaps). Read each against the assessment. It reads `natural_earth.countries`, so it shows Indonesia as `IDN` only: whether a part is `IDN` (Asia) or `IDP` (Indonesian New Guinea, Oceania) comes from the game's shapes, `COUNTRY_SHAPES_CTE` in `scripts/countryShapes.ts`, which `ranges` uses (the Indonesia rule: `docs/CONTENT_SOURCES.md`, Rules).

Audit, any time (either database): no `id_no` has rows in both tables. 0 rows; the one-source trigger keeps it so.
```sql
SELECT id_no FROM iucn INTERSECT SELECT id_no FROM range_traced;
```

After step 8:
```sql
-- every species has a range, IUCN's or traced; no leftover ranges (a trace loaded for a bird left out shows here)
SELECT s.id, s.common_name FROM species s LEFT JOIN range_polygons i ON i.id_no = s.iucn_id::numeric WHERE i.id_no IS NULL;
SELECT DISTINCT i.id_no, i.traced FROM range_polygons i LEFT JOIN species s ON s.iucn_id::numeric = i.id_no WHERE s.id IS NULL;

-- places per kind, and thin ones (a continent opens at 12 animals, MIN_PLACE_ANIMALS)
SELECT kind, count(*) AS places, count(*) FILTER (WHERE cardinality(species_ids) <= 2) AS two_or_less,
       round(avg(cardinality(species_ids)), 1) AS avg_animals
FROM clue_match_places GROUP BY kind;
```
