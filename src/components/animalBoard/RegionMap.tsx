// The small map of a region question, and what every question's picture shares: its paint, its hatch, its ✓ and ✗.
// SVG only, in literal colours on a light ground in both themes (scripts/check-theme.mjs lets this file have them): words,
// stamps and buttons stay in the panel, on theme tokens.
import { useId } from 'react';
import { GALAPAGOS, GREENLAND, REGION_SHAPES, regionsInView, viewOf } from '@/clueGame/regionMap';

/** The part of a full-size picture's width and height that the menu button covers, at the picture's top left (RoundPanel):
 *  what is asked stays clear of it. A compact one has no button. */
const MENU_CORNER = [0.3, 0.4] as const;

/** `open`: the camera hasn't answered. Told apart without colour: a dashed edge; filled with ✓; hatched with ✗. */
export type PictureState = 'open' | 'yes' | 'no';
export const PAINT = { ink: '#383329', soft: '#8f897c', paper: '#fcfbfa', ground: '#f3efe5', yes: '#4fae8f', water: '#8cc4dc' } as const;
const SEA = '#dcebf2', COAST = '#cfc7b4';

/** The fill of a "no". `size`: one stripe and its gap, in the picture's own units. */
export function Hatch({ id, size }: { id: string; size: number }) {
  return (
    <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width={size} height={size} fill={PAINT.ground} />
      <rect width={size * 0.28} height={size} fill="#8b8576" />
    </pattern>
  );
}

/** ✓ or ✗ on a disc of radius `r`; nothing while the question is open. */
export function StateSign({ state, x, y, r }: { state: PictureState; x: number; y: number; r: number }) {
  if (state === 'open') return null;
  return (
    <g data-sign={state} transform={`translate(${x} ${y}) scale(${r / 8})`} strokeLinecap="round" strokeLinejoin="round">
      <circle r="8" fill="#fff" stroke={PAINT.ink} strokeWidth="1.6" />
      <path d={state === 'yes' ? 'M-4.4 .4 L-1.4 3.6 L4.6 -3.4' : 'M-3.6 -3.6 L3.6 3.6 M3.6 -3.6 L-3.6 3.6'} fill="none" stroke="#1c1a15" strokeWidth="2.6" />
    </g>
  );
}

/** The disc's radius, as a part of the picture's width. */
export const signSize = (width: number, compact: boolean) => width * (compact ? 0.16 : 0.07);

export function RegionMap({ region, state, earlier, compact, name }: {
  region: string;
  state: PictureState;
  /** The other regions already answered, in question order: those that still fit are on the map too (`regionsInView`). */
  earlier: ReadonlyArray<{ region: string; state: 'yes' | 'no' }>;
  compact: boolean;
  /** Spoken, with the state in it. */
  name: string;
}) {
  const hatch = useId();
  const states = new Map<string, PictureState>([...earlier.map(other => [other.region, other.state] as const), [region, state]]);
  const { regions, box } = regionsInView(region, earlier.map(other => other.region), compact);
  const view = viewOf(box, compact ? undefined : MENU_CORNER), width = view[2];
  const looks = (now: PictureState) => ({
    fill: now === 'open' ? '#fff' : now === 'yes' ? PAINT.yes : `url(#${hatch})`,
    stroke: PAINT.ink, strokeWidth: 2.4, strokeDasharray: now === 'open' ? '4 3' : undefined, vectorEffect: 'non-scaling-stroke',
    paintOrder: 'stroke', // the outline goes under the fill, or it would paint small islands black
  }) as const;
  return (
    <svg data-picture="map" data-state={state} role="img" aria-label={name} viewBox={view.join(' ')} preserveAspectRatio="xMaxYMid" className="block h-full w-full rounded-xs" style={{ background: SEA }}>
      <defs><Hatch id={hatch} size={width * (compact ? 0.11 : 0.045)} /></defs>
      {/* A new key draws a new view, which fades in. */}
      <g key={view.join(' ')} className="motion-safe:transition-opacity motion-safe:duration-300 motion-safe:starting:opacity-0">
        <g fill={PAINT.ground} stroke={COAST} strokeWidth="0.5">
          {[GREENLAND, ...Object.values(REGION_SHAPES).map(shape => shape.d)].map(d => <path key={d.slice(0, 40)} d={d} fillRule="evenodd" vectorEffect="non-scaling-stroke" />)}
        </g>
        {regions.map(key => <path key={key} data-region={key} data-state={states.get(key)} d={REGION_SHAPES[key].d} fillRule="evenodd" strokeLinejoin="round" {...looks(states.get(key)!)} />)}
        {/* The Galápagos are smaller than their own outline: a ring in the region's look stands for them. */}
        {regions.includes('south-america') && <circle data-galapagos cx={GALAPAGOS[0]} cy={GALAPAGOS[1]} r={width * (compact ? 0.08 : 0.04)} {...looks(states.get('south-america')!)} />}
        {regions.map(key => <StateSign key={key} state={states.get(key)!} x={REGION_SHAPES[key].at[0]} y={REGION_SHAPES[key].at[1]} r={signSize(width, compact)} />)}
      </g>
    </svg>
  );
}
