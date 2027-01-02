// Which database a script may write to. Every command that writes the game's data names it, with --target, and
// writeTo checks it inside the transaction before anything is written: DATABASE_URL falls back to .env.local, the
// live game, so a wrong setting must stop here.
// import-natural-earth.mjs imports this file as it is, so keep to types Node can strip and no import but types. Node
// prints a MODULE_TYPELESS_PACKAGE_JSON warning there; it's harmless.
import type postgres from 'postgres';

/** Each database that takes writes, and the role that owns its tables. */
const OWNERS = { phaser_june_dev: 'critter_dev', phaser_june: 'postgres' } as const;
export type Target = keyof typeof OWNERS;

const isTarget = (name: string): name is Target => Object.hasOwn(OWNERS, name);

/** The one --target given, from a flag read as a list: parseArgs alone lets a second one win without a word. */
export function parseTarget(given: readonly string[] | undefined): Target {
  const [name, ...more] = given ?? [];
  if (name === undefined || more.length > 0 || !isTarget(name)) {
    throw new Error(`--target must be ${Object.keys(OWNERS).join(' or ')}, given once (got ${given?.join(', ') || 'none'}).`);
  }
  return name;
}

/** Why this connection isn't the target as its owner, or null when it is. */
export function targetRefusal(target: Target, seen: { db: string; role: string }): string | null {
  if (seen.db === target && seen.role === OWNERS[target]) return null;
  return `Refused: --target ${target} needs database ${target} as ${OWNERS[target]}; connected to ${seen.db} as ${seen.role}. Nothing was written.`;
}

/** The one way a script opens a write: a transaction that gives up on a lock after 5 s and is on the target, or throws. */
export async function writeTo<T>(sql: postgres.Sql, target: Target, work: (tx: postgres.TransactionSql) => Promise<T>) {
  return sql.begin(async tx => {
    await tx.unsafe("SET LOCAL lock_timeout = '5s'");
    const [seen] = await tx.unsafe<{ db: string; role: string }[]>('SELECT current_database() AS db, current_user AS role');
    const refused = targetRefusal(target, seen);
    if (refused) throw new Error(refused);
    return work(tx);
  });
}
