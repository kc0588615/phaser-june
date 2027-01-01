// The home globe (MapLibre, globe projection). Shows land, a dot per place in
// the current list, the picked place's outline, and for each animal the player
// found its range, tinted by animal group, with an emoji marker inside it. Ranges
// stack, so the more found somewhere, the brighter it gets. Tapping a dot picks
// that place; picking flies there. On the groups tab it shows the whole world.
// It spins slowly when idle (`globeSpin.ts`).
import { useCallback, useEffect, useRef, useState } from 'react';
import type { GeoJSONSource, Map as MapLibreMap, StyleSpecification } from 'maplibre-gl';
import type { Place } from '@/clueGame/places';
import { RANGES_URL, WORLD_LAND_GEOJSON_URL, type SpeciesRanges } from '@/clueGame/worldMap';
import { getJson } from '@/lib/getJson';
import { createGlobeSpin, type GlobeSpin } from './globeSpin';

export interface GlobeAnimal {
  id: number;
  /** Emoji (or initials) on the marker. */
  badge: string;
  color: string;
}

const EMPTY: GeoJSON.FeatureCollection = { type: 'FeatureCollection', features: [] };
const START: [number, number] = [20, 12];
const cosOf = (lat: number) => Math.cos((lat * Math.PI) / 180);

/**
 * The zoom at which the globe's disc spans 90% of the box's shorter side, clamped to [1.1, 4]:
 * never smaller than the old fixed 1.1 (short phone boxes), and under the spin's max zoom.
 * Camera distance f = 1.5·h is MapLibre's for its 36.87° fov; R is the sphere radius whose
 * silhouette has radius r on screen; globe radius at zoom z is 512·2^z / (2π·cos lat).
 */
export function fitZoom(width: number, height: number, lat: number): number {
  if (!(width > 0 && height > 0)) return 1.1;
  const f = 1.5 * height;
  const r = 0.45 * Math.min(width, height);
  const R = (r * r + r * Math.sqrt(r * r + f * f)) / f;
  const fit = Math.log2((R * 2 * Math.PI * cosOf(lat)) / 512);
  return Math.min(4, Math.max(1.1, fit));
}

/** How far past the whole world the zoom may be before it is worth flying back. */
const WORLD_SLACK = 0.05;
/** The zoom that shows the globe over `lat` as big as it starts: nearer a pole, MapLibre gives the same disc a lower zoom. */
const worldZoom = (box: HTMLElement, lat: number) => fitZoom(box.clientWidth, box.clientHeight, START[1]) + Math.log2(cosOf(lat) / cosOf(START[1]));

// The logo's map grid on the globe: meridians and parallels every 30°.
const steps = (from: number, to: number, by: number) => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => from + i * by);
const line = (coordinates: [number, number][]): GeoJSON.Feature => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } });
const GRATICULE: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    ...steps(-180, 150, 30).map(lon => line(steps(-90, 90, 5).map(lat => [lon, lat]))),
    ...steps(-60, 60, 30).map(lat => line(steps(-180, 180, 5).map(lon => [lon, lat]))),
  ],
};

const STYLE: StyleSpecification = {
  version: 8,
  projection: { type: 'globe' },
  sources: {
    land: { type: 'geojson', data: WORLD_LAND_GEOJSON_URL, attribution: 'Natural Earth' },
    graticule: { type: 'geojson', data: GRATICULE },
    selected: { type: 'geojson', data: EMPTY },
    places: { type: 'geojson', data: EMPTY },
    ranges: { type: 'geojson', data: EMPTY },
  },
  layers: [
    { id: 'ocean', type: 'background', paint: { 'background-color': '#0b1a1f' } },
    { id: 'land', type: 'fill', source: 'land', paint: { 'fill-color': '#1f3d47' } },
    { id: 'graticule', type: 'line', source: 'graticule', paint: { 'line-color': '#47788a', 'line-width': 0.6, 'line-opacity': 0.45 } },
    { id: 'land-edge', type: 'line', source: 'land', paint: { 'line-color': '#47788a', 'line-width': 0.6 } },
    { id: 'ranges', type: 'fill', source: 'ranges', paint: { 'fill-color': ['get', 'color'], 'fill-opacity': 0.25 } },
    // Small ranges are slivers at globe zoom; the edge keeps them readable.
    { id: 'ranges-edge', type: 'line', source: 'ranges', paint: { 'line-color': ['get', 'color'], 'line-width': 0.8, 'line-opacity': 0.6 } },
    { id: 'selected-fill', type: 'fill', source: 'selected', paint: { 'fill-color': '#6fa8bc', 'fill-opacity': 0.2 } },
    { id: 'selected-line', type: 'line', source: 'selected', paint: { 'line-color': '#a9cfdc', 'line-width': 1.6 } },
    {
      id: 'places', type: 'circle', source: 'places',
      paint: {
        'circle-radius': ['case', ['get', 'selected'], 7, 4.5],
        'circle-color': ['case', ['get', 'selected'], '#f3f1e8', '#6fa8bc'],
        'circle-opacity': 0.9,
        'circle-stroke-color': '#08110d',
        'circle-stroke-width': 1.5,
      },
    },
  ],
  sky: {
    'sky-color': '#08110d',
    'horizon-color': '#1d3a44',
    'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0],
  },
};

function markerElement(animal: GlobeAnimal): HTMLElement {
  const element = document.createElement('div');
  element.className = 'pointer-events-none grid h-7 w-7 place-items-center rounded-full border-2 bg-neutral-1 text-s leading-none';
  element.style.borderColor = animal.color;
  element.textContent = animal.badge;
  element.setAttribute('aria-hidden', 'true');
  return element;
}

export function Globe({ places, selected, found, isWorldView, onPick }: {
  places: Place[];
  selected: Place | null;
  found: GlobeAnimal[];
  /** The list holds no places (the groups tab), so the whole world is what to see. */
  isWorldView: boolean;
  onPick: (key: string) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const libRef = useRef<typeof import('maplibre-gl') | null>(null);
  const spinRef = useRef<GlobeSpin | null>(null);
  const onPickRef = useRef(onPick);
  useEffect(() => { onPickRef.current = onPick; }, [onPick]);
  // True once the style has loaded, so the data effects below can draw.
  const [ready, setReady] = useState(false);
  const markReady = useCallback(() => setReady(true), []);
  const [ranges, setRanges] = useState<SpeciesRanges | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const maplibregl = await import('maplibre-gl');
      if (cancelled || !container.current) return;
      libRef.current = maplibregl;
      // v6 finds its worker from import.meta.url, which the bundler rewrites; point at the emitted file.
      maplibregl.setWorkerUrl(new URL('maplibre-gl/dist/maplibre-gl-worker.mjs', import.meta.url).href);
      const map = new maplibregl.Map({
        container: container.current,
        style: STYLE,
        center: START,
        zoom: fitZoom(container.current.clientWidth, container.current.clientHeight, START[1]),
        attributionControl: { compact: true },
        renderWorldCopies: false,
      });
      mapRef.current = map;
      // Dev-only test hook for e2e (dropped from production bundles, like debugBridge).
      if (process.env.NODE_ENV !== 'production') (window as unknown as { __globe?: MapLibreMap }).__globe = map;
      const spin = createGlobeSpin(map);
      spinRef.current = spin;
      spin.start(); // input counts from now, so a finger put down while the map loads keeps it still
      map.on('load', markReady);
      map.on('click', 'places', event => {
        const key = event.features?.[0]?.properties?.key;
        if (typeof key === 'string') onPickRef.current(key);
      });
      map.on('mouseenter', 'places', () => { map.getCanvas().style.cursor = 'pointer'; });
      map.on('mouseleave', 'places', () => { map.getCanvas().style.cursor = ''; });
    })();
    return () => {
      cancelled = true;
      spinRef.current?.stop();
      spinRef.current = null;
      if (process.env.NODE_ENV !== 'production') {
        const devWindow = window as unknown as { __globe?: MapLibreMap };
        if (devWindow.__globe === mapRef.current) delete devWindow.__globe;
      }
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [markReady]);

  useEffect(() => {
    const source = mapRef.current?.getSource<GeoJSONSource>('places');
    source?.setData({
      type: 'FeatureCollection',
      features: places.map(place => ({
        type: 'Feature',
        properties: { key: place.key, name: place.name, selected: place.key === selected?.key },
        geometry: { type: 'Point', coordinates: place.center },
      })),
    });
  }, [places, selected, ready]);

  // Every animal's range, whatever was found: a request must not tell which (the next effect draws the found ones).
  useEffect(() => {
    if (!ready) return;
    let current = true;
    getJson<SpeciesRanges>(RANGES_URL)
      .then(loaded => { if (current) setRanges(loaded); })
      .catch(error => console.error('[Globe] Failed to load ranges:', error));
    return () => { current = false; };
  }, [ready]);

  useEffect(() => {
    const map = mapRef.current;
    const maplibregl = libRef.current;
    if (!map || !maplibregl || !ranges) return;
    const byId = new Map(found.map(animal => [animal.id, animal]));
    const drawn = ranges.features.flatMap(feature => {
      const animal = byId.get(feature.properties.speciesId);
      return animal ? [{ feature, animal }] : [];
    });
    map.getSource<GeoJSONSource>('ranges')?.setData({
      type: 'FeatureCollection',
      features: drawn.map(({ feature, animal }) => ({ ...feature, properties: { ...feature.properties, color: animal.color } })),
    });
    // Hidden, not dimmed, on the far side of the globe. Subpixel: each step of the spin ends a move, where a marker is
    // otherwise put on whole pixels, so the icons wobbled against the land.
    const markers = drawn.map(({ feature: { properties }, animal }) =>
      new maplibregl.Marker({ element: markerElement(animal), opacityWhenCovered: '0', subpixelPositioning: true }).setLngLat([properties.lon, properties.lat]).addTo(map));
    return () => markers.forEach(marker => marker.remove());
  }, [found, ranges]);

  // A picked place holds the globe still so its outline stays in view.
  useEffect(() => { spinRef.current?.hold(selected !== null); }, [selected, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    const source = map.getSource<GeoJSONSource>('selected');
    if (!selected) {
      source?.setData(EMPTY);
      return;
    }
    const [west, south, east, north] = selected.bbox;
    map.fitBounds([[west, south], [east, north]], { padding: 40, maxZoom: 5, duration: 1600 });
    let current = true;
    getJson<GeoJSON.Feature>(`/api/places/outline/?key=${encodeURIComponent(selected.key)}`)
      .catch(error => {
        console.error('[Globe] Failed to load an outline:', error);
        return EMPTY;
      })
      .then(outline => { if (current) source?.setData(outline); });
    return () => { current = false; };
  }, [selected, ready]);

  // From close to a continent, or on the way to one, back to the whole world: finds elsewhere would be out of sight.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !isWorldView) return;
    const zoom = worldZoom(map.getContainer(), map.getCenter().lat);
    if (!map.isMoving() && map.getZoom() <= zoom + WORLD_SLACK) return;
    map.easeTo({ zoom, duration: 1600 });
    spinRef.current?.resumeLater();
  }, [isWorldView, ready]);

  const label = isWorldView ? 'Globe. It shows where the animals you found live.' : 'Globe. Pick a place from the list, or tap a dot.';
  return <div ref={container} className="h-full w-full" role="region" aria-label={label} />;
}
