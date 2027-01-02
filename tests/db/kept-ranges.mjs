// Which shapes count as an animal's map: the real assertEveryAnimalMapped (scripts/keptRanges.ts) on made-up ranges
// (plan 2027-01-02-cc-turtle-ids, part 8, M4). The ways it could fail, written before the code:
//   - a null, an empty or a non-polygon shape counts as a map, or no row at all does;
//   - a good polygon that the views' presence rule drops counts;
//   - a polygon of no area doesn't count (a tiny range is real), or an extinct animal's only range doesn't;
//   - the message leaves one out, or names one that has a map.
// A temporary table named range_polygons hides the view inside one transaction that always rolls back, so nothing stays.
// Dev copy only (writeTo checks), under the dev-copy guard; write-guards.sh runs it:
//   node tests/db/kept-ranges.mjs
import assert from 'node:assert/strict';
import postgres from 'postgres';
import { run } from '../../scripts/connect.ts';
import { assertEveryAnimalMapped } from '../../scripts/keptRanges.ts';
import { writeTo } from '../../scripts/target.ts';

const SQUARE = 'POLYGON((0 0, 1 0, 1 1, 0 1, 0 0))';
const ANIMALS = [
  { name: 'A whole range', mapped: true, rows: [[1, SQUARE]] },
  { name: 'A range of no area', mapped: true, rows: [[1, 'POLYGON((0 0, 0 0, 0 0, 0 0))']] },
  { name: 'An extinct one', mapped: true, rows: [[5, SQUARE]] },
  { name: 'A null shape', mapped: false, rows: [[1, null]] },
  { name: 'An empty shape', mapped: false, rows: [[1, 'MULTIPOLYGON EMPTY']] },
  { name: 'A point', mapped: false, rows: [[1, 'POINT(0 0)']] },
  { name: 'Its polygon is dropped', mapped: false, rows: [[1, null], [5, SQUARE]] },
  { name: 'No row', mapped: false, rows: [] },
].map((animal, i) => ({ ...animal, id: i + 1, iucnId: 900000001 + i, commonName: animal.name }));

const ROLLBACK = new Error('rolled back on purpose');

run(async () => {
  if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL: run this under the dev-copy guard.');
  const sql = postgres(process.env.DATABASE_URL, { max: 1, connect_timeout: 10 });
  try {
    await writeTo(sql, 'phaser_june_dev', async tx => {
      await tx`CREATE TEMP TABLE range_polygons (id_no bigint, presence integer, wkb_geometry geometry) ON COMMIT DROP`;
      for (const { iucnId, rows } of ANIMALS) {
        for (const [presence, wkt] of rows) await tx`INSERT INTO range_polygons VALUES (${iucnId}, ${presence}, ST_GeomFromText(${wkt}, 4326))`;
      }
      await assertEveryAnimalMapped(tx, ANIMALS.filter(animal => animal.mapped));
      const error = await assertEveryAnimalMapped(tx, ANIMALS).then(() => assert.fail('accepted animals with no map'), refused => refused);
      for (const { mapped, commonName, iucnId } of ANIMALS) {
        assert.equal(error.message.includes(`${commonName} (iucnId ${iucnId})`), !mapped, `${commonName}: ${error.message}`);
      }
      throw ROLLBACK;
    }).catch(error => { if (error !== ROLLBACK) throw error; });
    console.log(`kept-ranges.mjs: ${ANIMALS.length} animals, each judged right`);
  } finally {
    await sql.end({ timeout: 5 });
  }
});
