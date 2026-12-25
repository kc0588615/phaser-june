import { NextResponse } from 'next/server';
import { sql } from 'drizzle-orm';
import { db } from '@/db';
import type { SpeciesRanges } from '@/clueGame/worldMap';

type RangeRow = { species_id: number; geojson: string; lon: number; lat: number; area_km2: string | number };

/**
 * GET /api/clue-game/ranges
 * Every playable species' range, for the globe and the journal, as one GeoJSON
 * FeatureCollection from the clue_match_ranges view (db/schema.sql). It takes no
 * species list on purpose: a list would tell the server what a player has found.
 */
export async function GET() {
  try {
    const rows = await db.execute<RangeRow>(sql`
      SELECT species_id, geojson, lon, lat, area_km2 FROM clue_match_ranges ORDER BY species_id`);
    const ranges: SpeciesRanges = {
      type: 'FeatureCollection',
      features: [...rows].map(row => ({
        type: 'Feature',
        properties: { speciesId: row.species_id, lon: Number(row.lon), lat: Number(row.lat), areaKm2: Number(row.area_km2) },
        geometry: JSON.parse(row.geojson),
      })),
    };
    return NextResponse.json(ranges, { headers: { 'Cache-Control': 'public, max-age=3600' } });
  } catch (error) {
    console.error('[API /clue-game/ranges] Error:', error);
    return NextResponse.json({ error: 'Failed to load the ranges' }, { status: 500 });
  }
}
