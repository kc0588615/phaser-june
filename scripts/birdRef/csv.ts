// RFC 4180 CSV reader for the bird reference files (plan 2026-12-06-cc-birds-list, D2).
// Strips a leading BOM; quoted fields may hold commas, doubled quotes and newlines; rows end at CRLF or LF; empty
// fields are kept, even a trailing one at end of file; a final newline adds no row. Throws, naming the row and column, on an unterminated or stray quote.
export function parseCsv(text: string, name = 'csv'): string[][] {
  const rows: string[][] = [];
  const src = text.startsWith('﻿') ? text.slice(1) : text;
  const fail = (row: number, col: number, why: string): never => {
    throw new Error(`${name}: row ${row}, column ${col}: ${why}`);
  };
  let row: string[] = [];
  let i = 0;
  while (i < src.length) {
    const rowNo = rows.length + 1;
    const colNo = row.length + 1;
    let field: string;
    if (src[i] === '"') {
      let end = i + 1;
      field = '';
      for (;;) {
        const q = src.indexOf('"', end);
        if (q === -1) fail(rowNo, colNo, 'unterminated quote');
        field += src.slice(end, q);
        if (src[q + 1] === '"') {
          field += '"';
          end = q + 2;
        } else {
          i = q + 1;
          break;
        }
      }
      if (i < src.length && src[i] !== ',' && src[i] !== '\n' && !src.startsWith('\r\n', i)) {
        fail(rowNo, colNo, 'stray quote after a closing quote');
      }
    } else {
      let end = i;
      while (end < src.length && src[end] !== ',' && src[end] !== '\n' && !src.startsWith('\r\n', end)) end++;
      field = src.slice(i, end);
      if (field.includes('"')) fail(rowNo, colNo, 'stray quote in an unquoted field');
      i = end;
    }
    row.push(field);
    if (src[i] === ',') {
      i++;
      if (i === src.length) rows.push([...row, '']); // "a," at end of file: the last field is empty, the row ends
    } else {
      i += src[i] === '\n' ? 1 : src.startsWith('\r\n', i) ? 2 : 0;
      rows.push(row);
      row = [];
    }
  }
  return rows;
}
