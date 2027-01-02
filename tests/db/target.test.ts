// The write scripts' target guard (plan 2027-01-02-cc-turtle-ids, part 4; failures T1–T3 of part 8). Written before
// the code. tests/db/write-guards.sh runs the real commands on the dev copy; it has one login there, so only this file
// can show a right role on a wrong database, and the other way round.
// T1. parseTarget accepts no --target, an unknown one, two of them, or a name that isn't exactly one of the two.
// T2. targetRefusal accepts the right role on the wrong database (a guard that reads only the role).
// T3. It accepts the right database with the wrong role (a guard that reads only the database).
// Each refusal must name what was asked and what it saw, and say that nothing was written.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTarget, targetRefusal } from '../../scripts/target';

const refused = (message: string | null, ...saw: string[]) => {
  assert.ok(message, 'expected a refusal');
  assert.match(message, /^Refused: --target .* Nothing was written\.$/);
  for (const name of saw) assert.ok(message.includes(name), `names ${name}: ${message}`);
};

test('T1 parseTarget takes exactly one of the two names', () => {
  assert.equal(parseTarget(['phaser_june_dev']), 'phaser_june_dev');
  assert.equal(parseTarget(['phaser_june']), 'phaser_june');
});

test('T1 parseTarget refuses none, an unknown one and a near miss', () => {
  const bad = [undefined, [], [''], ['prod'], ['phaser_june '], ['PHASER_JUNE'], ['phaser_june_dev2'], ['toString']];
  for (const given of bad) assert.throws(() => parseTarget(given), /^Error: --target must be phaser_june_dev or phaser_june/, JSON.stringify(given));
});

test('T1 parseTarget refuses two, even the same twice', () => {
  for (const given of [['phaser_june_dev', 'phaser_june'], ['phaser_june', 'phaser_june_dev'], ['phaser_june_dev', 'phaser_june_dev']]) {
    assert.throws(() => parseTarget(given), /^Error: --target must be .*given once/, given.join());
  }
});

test('each target passes only as its owner', () => {
  assert.equal(targetRefusal('phaser_june_dev', { db: 'phaser_june_dev', role: 'critter_dev' }), null);
  assert.equal(targetRefusal('phaser_june', { db: 'phaser_june', role: 'postgres' }), null);
});

test('T2 the right role on the wrong database is refused', () => {
  refused(targetRefusal('phaser_june', { db: 'phaser_june_dev', role: 'postgres' }), '--target phaser_june ', 'connected to phaser_june_dev as postgres');
  refused(targetRefusal('phaser_june_dev', { db: 'phaser_june', role: 'critter_dev' }), '--target phaser_june_dev ', 'connected to phaser_june as critter_dev');
});

test('T3 the right database with the wrong role is refused', () => {
  refused(targetRefusal('phaser_june', { db: 'phaser_june', role: 'critter_reader' }), 'as postgres', 'connected to phaser_june as critter_reader');
  refused(targetRefusal('phaser_june_dev', { db: 'phaser_june_dev', role: 'postgres' }), 'as critter_dev', 'connected to phaser_june_dev as postgres');
});
