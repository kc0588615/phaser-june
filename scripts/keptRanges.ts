// Which range polygons draw an animal's map, as SQL to splice into a WITH list, and the check that every animal has
// one. Read by RANGES_SQL and both writing modes of scripts/content.ts. The views in db/schema.sql keep the same rule
// in their own `kept`: change them together.
// tests/db/kept-ranges.mjs imports this file as it is, so keep to types Node can strip and no import but types.
import type postgres from 'postgres';
import type { AnimalProfile } from '../src/clueGame/profiles';

type Animal = Pick<AnimalProfile, 'id' | 'iucnId' | 'commonName'>;

/** The $1 of KEPT_POLYGONS_CTE: the animals by the number their profile holds, which may differ from species.iucn_id. */
export const rangeAnimals = (profiles: readonly Animal[]) => profiles.map(({ id, iucnId }) => ({ id, iucn_id: iucnId }));

/** The polygons drawn for each animal in $1: IUCN presence 1-2 (extant, probably extant), or all of an animal's when it has none of those. */
export const KEPT_POLYGONS_CTE = `
ranges AS (
  SELECT p.id AS species_id, i.wkb_geometry AS geom, i.presence
  FROM json_to_recordset($1::json) AS p(id integer, iucn_id bigint)
  JOIN range_polygons i ON i.id_no = p.iucn_id
), kept_polygons AS (
  SELECT r.species_id, r.geom
  FROM ranges r
  WHERE r.presence IN (1, 2)
     OR NOT EXISTS (SELECT 1 FROM ranges x WHERE x.species_id = r.species_id AND x.presence IN (1, 2))
)`;

/** Refuses unless every animal has a real polygon among them, naming each that doesn't. One of no area is real: a tiny range. */
export async function assertEveryAnimalMapped(tx: postgres.TransactionSql, profiles: readonly Animal[]): Promise<void> {
  const rows = await tx.unsafe<{ id: number }[]>(
    `WITH ${KEPT_POLYGONS_CTE} SELECT DISTINCT species_id AS id FROM kept_polygons WHERE ST_Dimension(geom) = 2 AND NOT ST_IsEmpty(geom)`,
    [tx.json(rangeAnimals(profiles))],
  );
  const mapped = new Set(rows.map(row => row.id));
  const missing = profiles.filter(profile => !mapped.has(profile.id));
  if (missing.length) throw new Error(`No range map in this database, so nothing was written: ${missing.map(profile => `${profile.commonName} (iucnId ${profile.iucnId})`).join(', ')}.`);
}
