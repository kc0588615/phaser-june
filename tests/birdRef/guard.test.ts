// The ref loader's guard (plan 2026-12-06-cc-birds-list; S3, D4, failure modes G1–G7). Written before the code.
// `refusal` runs on current_database() and current_user inside the load transaction; `preConnectRefusal` runs before
// anything calls connect(), which falls back to .env.local (live) when DATABASE_URL isn't exported. Each must hold:
// G1. refusal refuses the right pair (phaser_june_dev, critter_dev).
// G2–G4. It passes a wrong database (phaser_june), a wrong role (postgres, critter_reader), or both. Each refusal must
//     start "Refused:", name what it saw, and end "Nothing was written."
// G5. The pre-connect check passes when DATABASE_URL isn't in the env it's given.
// G6. It passes a --target that isn't exactly phaser_june_dev: missing, phaser_june, a trailing space, upper case.
// G7. A message includes the URL or its password.
// Row counts (S24, Astra code MF2). `countRefusal` runs on every input file's row count after parsing, before connect():
// R1. A file truncated at a record boundary (fewer rows than pinned) passes.
// R2. A file with extra rows passes.
// R3. The eBird versions are summed: 2021 one short and 2026 one over passes.
// R4. The message lacks the file, the expected or the actual count, or names only the first mismatch.
// R5. A file read with no pinned count, or a pinned file not read, passes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countRefusal, preConnectRefusal, refusal } from '../../scripts/birdRef/guard';

const URL = 'postgres://critter_dev:s3cretPw@db.example.org:6432/phaser_june_dev';
const shaped = (msg: string | null, ...saw: string[]) => {
  assert.ok(msg, 'expected a refusal');
  assert.match(msg, /^Refused: /);
  assert.match(msg, /Nothing was written\.$/);
  for (const s of saw) assert.ok(msg.includes(s), `message names ${JSON.stringify(s)}: ${msg}`);
};

test('G1 refusal passes only phaser_june_dev as critter_dev', () => {
  assert.equal(refusal({ db: 'phaser_june_dev', role: 'critter_dev' }), null);
});

test('G2 a wrong database is refused', () => {
  shaped(refusal({ db: 'phaser_june', role: 'critter_dev' }), 'phaser_june');
  shaped(refusal({ db: 'phaser_june_dev ', role: 'critter_dev' }), 'phaser_june_dev ');
});

test('G3 a wrong role is refused', () => {
  shaped(refusal({ db: 'phaser_june_dev', role: 'postgres' }), 'postgres');
  shaped(refusal({ db: 'phaser_june_dev', role: 'critter_reader' }), 'critter_reader');
});

test('G4 a wrong database and role are refused', () => {
  shaped(refusal({ db: 'phaser_june', role: 'postgres' }), 'phaser_june', 'postgres');
});

test('G5 the pre-connect check refuses when DATABASE_URL is not exported', () => {
  shaped(preConnectRefusal({}, 'phaser_june_dev'), 'DATABASE_URL');
  shaped(preConnectRefusal({ DATABASE_URL: '' }, 'phaser_june_dev'), 'DATABASE_URL');
  assert.equal(preConnectRefusal({ DATABASE_URL: URL }, 'phaser_june_dev'), null);
});

test('G6 the pre-connect check refuses any --target but phaser_june_dev', () => {
  shaped(preConnectRefusal({ DATABASE_URL: URL }, undefined), '--target');
  for (const bad of ['phaser_june', 'phaser_june_dev ', 'PHASER_JUNE_DEV', '']) {
    shaped(preConnectRefusal({ DATABASE_URL: URL }, bad), JSON.stringify(bad));
  }
});

test('G7 no message holds the URL or its password', () => {
  const msgs = [
    preConnectRefusal({ DATABASE_URL: URL }, 'phaser_june'),
    preConnectRefusal({ DATABASE_URL: URL }, undefined),
    preConnectRefusal({ DATABASE_URL: '' }, 'phaser_june'),
    refusal({ db: 'phaser_june', role: 'postgres' }),
  ];
  for (const m of msgs) {
    assert.ok(m);
    assert.ok(!m.includes('s3cretPw') && !m.includes('postgres://') && !m.includes('db.example.org'), m);
  }
});

const PINNED = { 'a.csv': 3, 'ebird-2021.csv': 10, 'ebird-2026.csv': 20 };

test('R0 the pinned counts pass', () => {
  assert.equal(countRefusal(PINNED, { ...PINNED }), null);
});

test('R1 a truncated file is refused', () => {
  shaped(countRefusal(PINNED, { ...PINNED, 'a.csv': 2 }), 'a.csv', '2 rows', 'expected 3');
});

test('R2 extra rows are refused', () => {
  shaped(countRefusal(PINNED, { ...PINNED, 'a.csv': 4 }), 'a.csv', '4 rows', 'expected 3');
});

test('R3 each eBird version is checked on its own', () => {
  shaped(countRefusal(PINNED, { ...PINNED, 'ebird-2021.csv': 9, 'ebird-2026.csv': 21 }),
    'ebird-2021.csv', '9 rows', 'expected 10', 'ebird-2026.csv', '21 rows', 'expected 20');
});

test('R4 every mismatch is named', () => {
  shaped(countRefusal(PINNED, { 'a.csv': 0, 'ebird-2021.csv': 11, 'ebird-2026.csv': 19 }),
    'a.csv', '0 rows', 'expected 3', 'ebird-2021.csv', '11 rows', 'expected 10', 'ebird-2026.csv', '19 rows', 'expected 20');
});

test('R5 an unpinned file or an unread pinned file is refused', () => {
  shaped(countRefusal(PINNED, { ...PINNED, 'b.csv': 5 }), 'b.csv', 'no pinned row count');
  const { 'a.csv': _, ...unread } = PINNED;
  shaped(countRefusal(PINNED, unread), 'a.csv', 'not read');
});
