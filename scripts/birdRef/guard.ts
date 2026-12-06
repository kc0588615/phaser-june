// The ref loader's guard (plan 2026-12-06-cc-birds-list, D4). The loader writes only to the dev copy, as its owner.
// Messages never hold the connection string.
export const TARGET_DB = 'phaser_june_dev';
export const TARGET_ROLE = 'critter_dev';
const refused = (why: string) => `Refused: ${why}. Nothing was written.`;

// Inside the load transaction, on current_database() and current_user: null only for the dev copy as its owner.
export function refusal({ db, role }: { db: string; role: string }): string | null {
  if (db === TARGET_DB && role === TARGET_ROLE) return null;
  return refused(`connected to database ${JSON.stringify(db)} as ${JSON.stringify(role)}; the loader writes only to ${TARGET_DB} as ${TARGET_ROLE}`);
}

// Before anything calls connect(): connect() falls back to .env.local (live) when DATABASE_URL isn't exported.
export function preConnectRefusal(env: Record<string, string | undefined>, target: string | undefined): string | null {
  if (!env.DATABASE_URL) return refused('DATABASE_URL is not exported, so connect() would read .env.local (live); run inside the dev-copy guard');
  if (target !== TARGET_DB) return refused(`--target is ${target === undefined ? 'missing' : JSON.stringify(target)}; it must be ${TARGET_DB}`);
  return null;
}

// After parsing, before connect(): each input file's row count against its pinned count, so a file cut short at a
// record boundary can't replace a complete table. Names every mismatch; null when all match.
export function countRefusal(expected: Record<string, number>, actual: Record<string, number>): string | null {
  const files = [...new Set([...Object.keys(expected), ...Object.keys(actual)])];
  const problems = files.flatMap((file) => {
    if (!(file in expected)) return [`${file} has no pinned row count`];
    if (!(file in actual)) return [`${file} was not read`];
    return actual[file] === expected[file] ? [] : [`${file} has ${actual[file]} rows, expected ${expected[file]}`];
  });
  return problems.length ? refused(`${problems.join('; ')}; a new download means updating its pinned count`) : null;
}
