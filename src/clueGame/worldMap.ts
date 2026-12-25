// The world basemaps (drawn from natural_earth.countries by
// scripts/clue-world-map.ts) and the range maps drawn on them. Range map
// coordinates are lon/lat degrees with y flipped, as SVG's y points down;
// latitudes 84N to 60S are shown.
export const WORLD_VIEWBOX = { x: -180, y: -84, width: 360, height: 144 } as const;

/** Land under the range maps. */
export const WORLD_LAND_URL = '/assets/clue-match/world-land.svg';
/** Land on the home globe. */
export const WORLD_LAND_GEOJSON_URL = '/assets/clue-match/world-land.geojson';

/** Every animal's range. Without a parameter, so no request tells which animals a player has found. */
export const RANGES_URL = '/api/clue-game/ranges/';

/** One species' range from the clue_match_ranges view. */
export type SpeciesRange = GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon, {
  speciesId: number;
  /** A point inside the largest part of the range, for a marker. */
  lon: number;
  lat: number;
  areaKm2: number;
}>;

/** GET RANGES_URL. Species without a range are left out. */
export type SpeciesRanges = GeoJSON.FeatureCollection<SpeciesRange['geometry'], SpeciesRange['properties']>;

/** A range as SVG path data in WORLD_VIEWBOX coordinates. */
export function rangePath(geometry: SpeciesRange['geometry']): string {
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  // A GeoJSON ring ends on its first point; Z closes the path there.
  return polygons.flat().map(ring => `M${ring.slice(0, -1).map(([lon, lat]) => `${lon} ${-lat}`).join('L')}Z`).join('');
}
