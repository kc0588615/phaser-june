// The ref loader's CSV reader (plan 2026-12-06-cc-birds-list; S2, failure modes C1–C9). Written before the code.
// `parseCsv` reads the BirdLife checklist (UTF-8 with BOM, CRLF, final newline) and the eBird taxonomy (LF, no final
// newline). Each of these must hold:
// C1. A leading BOM stays on the first header, so the header lookup fails.
// C2. A comma inside quotes splits the field.
// C3. A doubled quote ("") inside quotes isn't turned into one quote.
// C4. A newline inside quotes ends the row.
// C5. CRLF leaves \r on the last field, or LF-only files split wrongly.
// C6. Empty fields are dropped: a,,b, or a trailing a, that loses its last empty field.
// C7. A final newline adds an empty row, or a file without one loses its last row.
// C8. An unterminated quote at the end of the file is accepted.
// C9. A stray quote (ab"c, or "a"b) is accepted.
// C10. A last record ending in a comma, with no final newline, is dropped (Astra code review MF1).
// Each throw names the row and column.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv } from '../../scripts/birdRef/csv';

test('C1 a leading BOM is stripped from the first header', () => {
  assert.deepEqual(parseCsv('﻿SIS ID,Family\r\n1,Owls\r\n'), [['SIS ID', 'Family'], ['1', 'Owls']]);
});

test('C2 a comma inside quotes stays in the field', () => {
  assert.deepEqual(parseCsv('a,"Cassowaries, Emus",b\n'), [['a', 'Cassowaries, Emus', 'b']]);
});

test('C3 a doubled quote inside quotes becomes one quote', () => {
  assert.deepEqual(parseCsv('"say ""hi""",""""\n'), [['say "hi"', '"']]);
});

test('C4 a newline inside quotes stays in the field', () => {
  assert.deepEqual(parseCsv('"line one\r\nline two","x\ny"\nnext,row\n'), [['line one\r\nline two', 'x\ny'], ['next', 'row']]);
});

test('C5 CRLF and LF both end rows, leaving no \\r', () => {
  assert.deepEqual(parseCsv('a,b\r\nc,d\r\n'), [['a', 'b'], ['c', 'd']]);
  assert.deepEqual(parseCsv('a,b\nc,d\n'), [['a', 'b'], ['c', 'd']]);
  assert.deepEqual(parseCsv('"a","b"\r\n"c","d"'), [['a', 'b'], ['c', 'd']]);
});

test('C6 empty fields are kept, including a trailing one', () => {
  assert.deepEqual(parseCsv('a,,b\na,\n,\n""\n'), [['a', '', 'b'], ['a', ''], ['', ''], ['']]);
});

test('C7 a final newline adds no row, and a missing one loses none', () => {
  assert.deepEqual(parseCsv('h\n1\n'), [['h'], ['1']]);
  assert.deepEqual(parseCsv('h\n1'), [['h'], ['1']]);
  assert.deepEqual(parseCsv('h\r\n1\r\n'), [['h'], ['1']]);
  assert.deepEqual(parseCsv(''), []);
});

test('C8 an unterminated quote throws, naming row and column', () => {
  assert.throws(() => parseCsv('a,b\nc,"open\nmore'), /row 2, column 2.*unterminated quote/);
});

test('C9 a stray quote throws, naming row and column', () => {
  assert.throws(() => parseCsv('h1,h2\nx,ab"c\n'), /row 2, column 2.*stray quote/);
  assert.throws(() => parseCsv('"a"b,c\n'), /row 1, column 1.*stray quote/);
});

test('C10 a last record ending in a comma without a final newline is kept', () => {
  assert.deepEqual(parseCsv('a,b\nc,'), [['a', 'b'], ['c', '']]);
  assert.deepEqual(parseCsv('a,'), [['a', '']]);
});

test('errors carry the file name when given', () => {
  assert.throws(() => parseCsv('"open', 'birdlife.csv'), /^Error: birdlife\.csv: row 1, column 1/);
});
