// Where the animal lives: its range on a small world map. It only draws: `useRanges` asks for the ranges and the land.
import { WORLD_LAND_URL, WORLD_VIEWBOX, rangePath, type SpeciesRange } from '@/clueGame/worldMap';
import { usePicture } from '@/lib/pictures';

/** The credit of every map and realm; a traced range has its own besides (`rangeCredit`). */
export const RANGE_MAPS_CREDIT = 'Range maps: IUCN Red List and BirdLife International. Realms: One Earth Bioregions Framework, One Earth. 2023. Los Angeles, CA. oneearth.org';

/** Ranges smaller than this get a ring so they show up on a world map. */
const SMALL_RANGE_KM2 = 200_000;

/** `range`: undefined while loading; null when there's no map for this species. */
export function RangeMap({ range, name }: { range: SpeciesRange | null | undefined; name: string }) {
  const land = usePicture(WORLD_LAND_URL);
  if (range === null) return null;
  const { x, y, width, height } = WORLD_VIEWBOX;
  return (
    <figure className="m-0">
      <svg
        viewBox={`${x} ${y} ${width} ${height}`}
        className="block w-full rounded-xs bg-neutral-3"
        role="img"
        aria-label={range ? `Map of where the ${name} lives` : 'Loading map'}
      >
        {land && <image href={land} x={x} y={y} width={width} height={height} />}
        {range && (
          <>
            <path d={rangePath(range.geometry)} fill="#6fa8bc" fillOpacity={0.9} stroke="#a9cfdc" strokeWidth={0.4} strokeLinejoin="round" />
            {range.properties.areaKm2 < SMALL_RANGE_KM2 && (
              <>
                <circle cx={range.properties.lon} cy={-range.properties.lat} r={2} fill="#6fa8bc" />
                <circle cx={range.properties.lon} cy={-range.properties.lat} r={7} fill="none" stroke="#6fa8bc" strokeWidth={2} className="cm-range-ping" />
              </>
            )}
          </>
        )}
      </svg>
    </figure>
  );
}
