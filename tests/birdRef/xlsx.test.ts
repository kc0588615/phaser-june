// The ref loader's xlsx reader (plan 2026-12-06-cc-birds-list; S2, failure modes X1–X10). Written before the code.
// `readSheet` reads two sheets of AVONET's workbook with Node built-ins only. Each of these must hold:
// X1. The sheet is chosen by position or by file name, not by its name through xl/workbook.xml and its .rels.
// X2. A missing sheet name, or a relationship whose target is missing, gives empty rows instead of throwing.
// X3. Shared strings go wrong: a rich string loses a run, xml:space="preserve" loses spaces, an index is off by one,
//     or an out-of-range index is accepted.
// X4. Entities (&amp; &lt; &gt; &quot; &apos;, &#38;, &#x2013;) aren't decoded, or are decoded twice (&amp;lt; → <).
// X5. A number cell (no t, or t="n") comes back wrong: an exponent, a negative, an integer.
// X6. Sparse cells shift columns instead of becoming '', or columns past Z (AA–AK) are misplaced.
// X7. A str, inlineStr, b or e cell is accepted instead of throwing with its cell reference.
// X8. The zip is accepted, instead of throwing with the entry's name, when it has no end-of-central-directory record,
//     zip64 markers (0xFFFF/0xFFFFFFFF fields or a zip64 locator), the encrypted flag, method 0 or any method other
//     than 8, or a CRC mismatch.
// X9. An entry the sheet doesn't need is inflated: a corrupt unneeded entry must not make readSheet throw.
// X10. A row is placed by list order instead of its r: a gap gives an empty row, never shifts later rows up.
// Rows come back padded to the sheet's widest row, so every row has the same length.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readSheet } from '../../scripts/birdRef/xlsx';
import { makeZip, workbookEntries, type Sheet, type ZipEntry, type ZipOptions } from './zip';

const one = (rows: string, strings: string[] | null = ['<t>zero</t>', '<t>one</t>', '<t>two</t>']) =>
  makeZip(workbookEntries([{ name: 'Data', file: 'worksheets/sheet1.xml', rows }], strings));

const row = (r: number, cells: string) => `<row r="${r}" spans="1:3">${cells}</row>`;
const s = (ref: string, i: number) => `<c r="${ref}" s="16" t="s"><v>${i}</v></c>`;

test('X1 sheets are found by name through workbook.xml and its rels', () => {
  const sheets: Sheet[] = [
    { name: 'Metadata', file: 'worksheets/sheet2.xml', rows: row(1, s('A1', 0)) },
    { name: 'BirdLife–eBird crosswalk', file: 'worksheets/sheet1.xml', rows: row(1, s('A1', 1)) },
    { name: 'A &amp; B', file: 'worksheets/sheet3.xml', rows: row(1, s('A1', 2)) },
  ];
  const zip = makeZip(workbookEntries(sheets, ['<t>meta</t>', '<t>cross</t>', '<t>amp</t>']));
  assert.deepEqual(readSheet(zip, 'BirdLife–eBird crosswalk'), [['cross']]);
  assert.deepEqual(readSheet(zip, 'Metadata'), [['meta']]);
  assert.deepEqual(readSheet(zip, 'A & B'), [['amp']]);
});

test('X1 an absolute rels target (/xl/...) resolves too', () => {
  const zip = makeZip(workbookEntries([{ name: 'Abs', file: 'worksheets/sheet1.xml', rows: row(1, s('A1', 0)) }], ['<t>x</t>']).map(
    (e): ZipEntry => (e.name === 'xl/_rels/workbook.xml.rels' ? { ...e, data: String(e.data).replace('Target="worksheets/', 'Target="/xl/worksheets/') } : e),
  ));
  assert.deepEqual(readSheet(zip, 'Abs'), [['x']]);
});

test('X2 a missing sheet name throws', () => {
  assert.throws(() => readSheet(one(row(1, s('A1', 0)), ['<t>a</t>']), 'Nope'), /no sheet named "Nope"/);
});

test("X2 a relationship whose target isn't in the zip throws, naming it", () => {
  const entries = workbookEntries([{ name: 'Data', file: 'worksheets/sheet9.xml', rows: '' }], ['<t>a</t>']).filter(
    (e) => e.name !== 'xl/worksheets/sheet9.xml',
  );
  assert.throws(() => readSheet(makeZip(entries), 'Data'), /xl\/worksheets\/sheet9\.xml/);
});

test('X3 shared strings: plain, rich runs, preserved spaces, exact indexes', () => {
  const strings = [
    '<t>plain</t>',
    '<r><rPr><b/><sz val="10"/></rPr><t>Bold</t></r><r><t xml:space="preserve"> tail</t></r>',
    '<t xml:space="preserve">  two  </t>',
    '<t/>',
  ];
  const zip = one(row(1, s('A1', 0) + s('B1', 1) + s('C1', 2) + s('D1', 3)), strings);
  assert.deepEqual(readSheet(zip, 'Data'), [['plain', 'Bold tail', '  two  ', '']]);
});

test('X3 an out-of-range shared-string index throws, naming the cell', () => {
  assert.throws(() => readSheet(one(row(1, s('A1', 0) + s('B1', 3)), ['<t>a</t>', '<t>b</t>', '<t>c</t>']), 'Data'), /B1.*shared string 3/);
  assert.throws(() => readSheet(one(row(1, s('A1', 0)), null), 'Data'), /A1.*shared string 0/);
});

test('X4 entities are decoded once, in strings and sheet names', () => {
  const zip = one(row(1, s('A1', 0) + s('B1', 1)), ['<t>&amp; &lt; &gt; &quot; &apos; &#38; &#x2013;</t>', '<t>&amp;lt;</t>']);
  assert.deepEqual(readSheet(zip, 'Data'), [['& < > " \' & –', '&lt;']]);
});

test('X5 number cells come back as their numbers', () => {
  const cells = '<c r="A1"><v>12</v></c><c r="B1" t="n"><v>-3.25</v></c><c r="C1" s="2"><v>1.5E-2</v></c><c r="D1"><v>2.5E+3</v></c><c r="E1" s="3"/>';
  assert.deepEqual(readSheet(one(row(1, cells)), 'Data'), [['12', '-3.25', '0.015', '2500', '']]);
});

test('X5 a number cell that is not a number throws, naming the cell', () => {
  assert.throws(() => readSheet(one(row(1, '<c r="A1"><v>12</v></c><c r="B1"><v>abc</v></c>')), 'Data'), /B1/);
});

test('X6 sparse cells become empty strings, and columns past Z land in place', () => {
  const cells = s('A1', 0) + s('C1', 1) + s('AA1', 2) + s('AK1', 0);
  const [r] = readSheet(one(row(1, cells)), 'Data');
  assert.equal(r.length, 37);
  assert.equal(r[0], 'zero');
  assert.equal(r[1], '');
  assert.equal(r[2], 'one');
  assert.equal(r[26], 'two');
  assert.equal(r[36], 'zero');
  assert.equal(r.filter((x) => x !== '').length, 4);
});

for (const t of ['str', 'inlineStr', 'b', 'e']) {
  test(`X7 a t="${t}" cell throws with its reference`, () => {
    const cell = t === 'inlineStr' ? '<c r="B2" t="inlineStr"><is><t>x</t></is></c>' : `<c r="B2" t="${t}"><v>1</v></c>`;
    assert.throws(() => readSheet(one(row(1, s('A1', 0)) + row(2, s('A2', 0) + cell)), 'Data'), new RegExp(`B2.*${t}`));
  });
}

const SHEET = 'xl/worksheets/sheet1.xml';
const broken = (change: Partial<ZipEntry>, opts: ZipOptions = {}) =>
  makeZip(workbookEntries([{ name: 'Data', file: 'worksheets/sheet1.xml', rows: row(1, s('A1', 0)) }], ['<t>a</t>']).map(
    (e): ZipEntry => (e.name === SHEET ? { ...e, ...change } : e),
  ), opts);

test('X8 a well-formed zip reads, as the baseline for the broken ones', () => {
  assert.deepEqual(readSheet(broken({}), 'Data'), [['a']]);
});

test('X8 no end-of-central-directory record throws', () => {
  assert.throws(() => readSheet(broken({}, { noEocd: true }), 'Data'), /end of central directory/);
  assert.throws(() => readSheet(Buffer.from('not a zip'), 'Data'), /end of central directory/);
});

test('X8 zip64 markers throw', () => {
  assert.throws(() => readSheet(broken({}, { zip64Eocd: true }), 'Data'), /zip64/);
  assert.throws(() => readSheet(broken({}, { zip64Locator: true }), 'Data'), /zip64/);
  assert.throws(() => readSheet(broken({ zip64Sizes: true }), 'Data'), new RegExp(`zip64.*${SHEET}`));
});

test('X8 an encrypted entry throws, naming it', () => {
  assert.throws(() => readSheet(broken({ flags: 1 }), 'Data'), new RegExp(`encrypted.*${SHEET}`));
});

test('X8 any method other than 8 throws, naming the entry', () => {
  assert.throws(() => readSheet(broken({ method: 0 }), 'Data'), new RegExp(`method 0.*${SHEET}`));
  assert.throws(() => readSheet(broken({ method: 12 }), 'Data'), new RegExp(`method 12.*${SHEET}`));
});

test('X8 a CRC mismatch throws, naming the entry', () => {
  assert.throws(() => readSheet(broken({ crc: 12345 }), 'Data'), new RegExp(`CRC.*${SHEET}`));
});

test('X9 a corrupt entry the sheet does not need is never inflated', () => {
  const garbage: ZipEntry = { name: 'xl/worksheets/sheet6.xml', data: 'x'.repeat(100), compressed: Buffer.from([0xff, 0xff, 0xff, 0xff]), crc: 1 };
  const zip = makeZip(
    workbookEntries(
      [{ name: 'Data', file: 'worksheets/sheet1.xml', rows: row(1, s('A1', 0)) }],
      ['<t>a</t>'],
      [garbage],
    ),
  );
  assert.deepEqual(readSheet(zip, 'Data'), [['a']]);
});

test('X10 rows are placed by r: a gap gives an empty row, list order does not matter', () => {
  const rows = row(1, s('A1', 0) + s('B1', 1)) + row(4, s('A4', 2)) + row(3, s('B3', 0));
  assert.deepEqual(readSheet(one(rows), 'Data'), [
    ['zero', 'one'],
    ['', ''],
    ['', 'zero'],
    ['two', ''],
  ]);
});

test("X10 a cell whose row doesn't match its row's r throws", () => {
  assert.throws(() => readSheet(one(row(2, s('A3', 0))), 'Data'), /A3/);
});
