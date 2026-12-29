// The picture of a question or a witness note. It is given a tag's or a sign's picture (roundPanel.ts) and the camera's
// answer, never an animal: every animal that has a sign gets the same drawing. The word stands beside it, in the panel.
// The drawings come from the round-screen research (cc-field-hud) and the design the owner chose. SVG only, in literal
// colours on its own light paper in both themes, as in RegionMap.tsx.
import { type ReactElement, type ReactNode, useId } from 'react';
import { type DrawnSign, type Ground, type NotePicture, type QuestionPicture, SIZE_BANDS, type SizeBand } from '@/clueGame/roundPanel';
import type { ChargeCategory } from '@/clueGame/questionMatch';
import { CATEGORY_ICON } from './CategoryMark';
import { Hatch, PAINT, type PictureState, RegionMap, signSize, StateSign } from './RegionMap';

const { ink, soft, paper } = PAINT;
const SKIN = '#e9e5df', WATER = '#8cc4dc', GRASS = '#a9c47a';

// ---- Witness notes: round, 36 units across ----

/** A turtle from above, 100 x 70 units, plain enough to fit all of them: no feet, no flippers, no height. */
function Turtle({ x, y, width, fill = SKIN, line = 1.5 }: { x: number; y: number; width: number; fill?: string; line?: number }) {
  const scale = width / 100;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill={fill} stroke={ink} strokeWidth={line / scale}>
      <path d="M66 16 L78 4 Q86 2 85 10 L76 25Z M66 54 L78 66 Q86 68 85 60 L76 45Z M28 17 L18 6 Q10 4 12 12 L20 26Z M28 53 L18 64 Q10 66 12 58 L20 44Z M72 28 L84 26 Q98 27 98 35 Q98 43 84 44 L72 42Z" />
      <ellipse cx="46" cy="35" rx="34" ry="27" />
    </g>
  );
}
const dots = (list: ReadonlyArray<readonly [number, number, number]>, look: { fill: string; stroke?: string }) => list.map(([cx, cy, r]) => <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r={r} {...look} />);
const STAR = Array.from({ length: 10 }, (_, i) => {
  const [x, y] = [Math.cos(0.31 + i * Math.PI / 5), Math.sin(0.31 + i * Math.PI / 5)];
  return `M${(18 + 2.6 * x).toFixed(2)} ${(18 + 2.6 * y).toFixed(2)} L${(18 + 11 * x).toFixed(2)} ${(18 + 11 * y).toFixed(2)}`;
}).join(' ');
const BLOTS = [[7, 9, 4, 2.6], [17, 6, 4.4, 2.4], [28, 10, 4, 3], [12, 17, 4.2, 2.8], [22, 15, 4, 2.4], [31, 20, 3, 3.4], [6, 23, 3.4, 3], [17, 24, 4.4, 2.6], [26, 26, 4, 2.6], [12, 31, 4, 2.2], [22, 32.5, 4, 2]];

const SIGN_DRAWINGS: Record<DrawnSign, ReactNode> = {
  camouflage: <>
    <circle cx="18" cy="18" r="17" fill="#d9cfae" />
    {BLOTS.map(([x, y, rx, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#b3a676" transform={`rotate(${i * 37 % 60 - 30} ${x} ${y})`} />)}
    <Turtle x={2.5} y={7} width={31} fill="none" line={1.2} />
  </>,
  flat_body: <>
    <path d="M8 20 L6 25 h4.5 L12 21Z M28 20 L30 25 h-4.5 L24 21Z" fill={SKIN} stroke={ink} strokeWidth="1.3" />
    <path d="M3.5 18.5 Q18 10.5 32.5 18.5 Q18 25 3.5 18.5Z" fill={SKIN} stroke={ink} strokeWidth="1.5" />
    <ellipse cx="18" cy="20" rx="3.6" ry="2.7" fill={SKIN} stroke={ink} strokeWidth="1.4" />
    {dots([[16.6, 19.6, 0.6], [19.4, 19.6, 0.6]], { fill: ink })}
    <path d="M5.5 29 L30.5 29 M27.7 27.1 L30.5 29 L27.7 30.9 M8.3 27.1 L5.5 29 L8.3 30.9" fill="none" stroke={ink} strokeWidth="1.4" />
  </>,
  star_pattern: <>
    <path d="M18 3.5 L30.5 10.75 V25.25 L18 32.5 L5.5 25.25 V10.75Z" fill={SKIN} stroke={ink} strokeWidth="1.5" />
    <path d={STAR} fill="none" stroke={ink} strokeWidth="2" />
    <circle cx="18" cy="18" r="2" fill={ink} />
  </>,
  flat_shell: <>
    <path d="M5 25 Q5 5 18 5 Q31 5 31 25" fill="none" stroke={soft} strokeWidth="1.3" strokeDasharray="1.5 2.6" />
    <path d="M18 8.5 L18 17 M16.1 14.2 L18 17 L19.9 14.2" fill="none" stroke={ink} strokeWidth="1.4" />
    <path d="M4 26 Q6 20.5 18 20.5 Q30 20.5 32 26Z" fill={SKIN} stroke={ink} strokeWidth="1.6" />
  </>,
  giant_tortoise: <>
    <Turtle x={2.5} y={4} width={31} />
    {[15, 20.5].map(x => <path key={x} d={`M${x} 25 q2.6 -0.6 2.8 2.4 q0 1.6 -0.5 2.9 h-3.6 q-1 -5 1.3 -5.3Z M${x - 1.1} 31.3 h3.2 q0.4 3 -1.6 3 q-2 0 -1.6 -3Z`} fill={ink} />)}
  </>,
  yellow_legs: <>
    <path d="M3 13 Q18 3 33 13 M3 13 Q18 17 33 13" fill="none" stroke={soft} strokeWidth="1.4" />
    {[7, 21].map(x => (
      <g key={x} stroke={ink}>
        <path d={`M${x} 14.5 L${x - 0.5} 30 h9 L${x + 8} 14.5Z`} fill="#f2c230" strokeWidth="1.5" />
        <path d={`M${x + 2} 19 q1.5 2 3 0 M${x + 4} 23 q1.5 2 3 0 M${x + 1} 26 q1.5 2 3 0`} fill="none" strokeWidth="1" />
      </g>
    ))}
  </>,
  spots: <>
    <circle cx="18" cy="18" r="17" fill={SKIN} />
    {dots([[10, 9, 2.4], [19, 7, 1.8], [27, 11, 2.4], [7, 18, 1.9], [15, 16, 2.5], [23, 19, 2], [30, 20, 1.7], [11, 25, 2.2], [19, 27, 2.5], [27, 27, 1.9]], { fill: ink })}
  </>,
  strong_bite: <>
    <path d="M2.5 9 Q12 5 19 9.5 Q24 12.5 24 16.5 L13 18 L23 20.5 Q22 25 15 26 Q8 27 2.5 26" fill={SKIN} stroke={ink} strokeWidth="1.5" />
    <circle cx="14.5" cy="12.5" r="1.2" fill={ink} />
    <path d="M21 3 L22 17 M21.5 20.5 L24.5 33" fill="none" stroke={ink} strokeWidth="3" />
    <path d="M27 15 L31 12.5 M28 18.5 h5 M27 22 L31 24.5" fill="none" stroke={ink} strokeWidth="1.5" />
  </>,
  underwater_breathing: <>
    <path d="M0 10 q3 -3 6 0 t6 0 t6 0 t6 0 t6 0 t6 0 V36 H0Z" fill={WATER} />
    <path d="M0 10 q3 -3 6 0 t6 0 t6 0 t6 0 t6 0 t6 0" fill="none" stroke={ink} strokeWidth="1.3" />
    <Turtle x={8.5} y={15.5} width={19} line={1.3} />
    {dots([[5, 17, 1.9], [31, 16, 1.9], [11, 32, 1.9], [25, 32, 1.9]], { fill: paper, stroke: ink })}
  </>,
  webbed_feet: <>
    <path d="M14.5 2 V10 H21.5 V2" fill={SKIN} stroke={ink} strokeWidth="1.5" />
    <path d="M18 9 L4 20 Q8.5 22 9.5 28 Q14.5 26.5 18 31 Q21.5 26.5 26.5 28 Q27.5 22 32 20 Z" fill="#cdbfa6" stroke={ink} strokeWidth="1.3" />
    <path d="M18 9 L4 20 M18 9 L9.5 28 M18 9 L18 31 M18 9 L26.5 28 M18 9 L32 20" fill="none" stroke={ink} strokeWidth="2.6" />
  </>,
};

function Icon({ category, x, y, size }: { category: ChargeCategory; x: number; y: number; size: number }) {
  const Mark = CATEGORY_ICON[category];
  return <Mark x={x - size / 2} y={y - size / 2} width={size} height={size} color={ink} strokeWidth={1.75} />;
}

/** `name`: null where a button around it already says it. */
function Note({ picture, name }: { picture: NotePicture; name: string | null }) {
  const clip = useId();
  return (
    <svg data-picture={picture.kind} viewBox="0 0 36 36" preserveAspectRatio="xMaxYMid" className="block h-full w-full" strokeLinecap="round" strokeLinejoin="round" {...spoken(name)}>
      <clipPath id={clip}><circle cx="18" cy="18" r="17" /></clipPath>
      <circle cx="18" cy="18" r="17" fill={paper} />
      <g clipPath={`url(#${clip})`}>{picture.kind === 'sign' ? SIGN_DRAWINGS[picture.sign] : <Icon category={picture.category} x={18} y={18} size={24} />}</g>
      <circle cx="18" cy="18" r="17" fill="none" stroke={soft} />
    </svg>
  );
}
const spoken = (name: string | null) => (name === null ? { 'aria-hidden': true } : { role: 'img', 'aria-label': name });

// ---- Questions: a 4:3 card, its marks fewer and larger in the smallest panel ----

const W = 120, H = 90;
/** The grounds' marks. `k`: how much larger than in the full-size card. */
const GROUND_LINES: Record<Ground, { fill: string; line: string; d: (k: number) => string }> = {
  freshwater: { fill: WATER, line: '#2f7596', d: k => repeat(10 * k, H, 11 * k, y => `M-4 ${y} ${`q${3 * k} ${-3.6 * k} ${6 * k} 0 t${6 * k} 0 `.repeat(Math.ceil(W / (12 * k)) + 1)}`) },
  grassland: { fill: GRASS, line: '#40602f', d: k => repeat(14 * k, H, 13 * k, (y, row) => repeat((row % 2 ? 4 : 11) * k, W, 14 * k, x => `M${x} ${y} l${-3 * k} ${-6 * k} M${x} ${y} v${-8 * k} M${x} ${y} l${3 * k} ${-6 * k}`)) },
};
/** What an answer's colour or hatching leaves white in the middle of a card, and where its sign then goes. */
const windowOf = (compact: boolean) => (compact ? { cx: W / 2, cy: H / 2, r: 30 } : { cx: 70, cy: 48, r: 30 }); // clear of the menu button, over a full-size card's top left
const cornerSign = (compact: boolean) => (compact ? { x: 96, y: 66 } : { x: 100, y: 72 });
function repeat(from: number, to: number, step: number, draw: (at: number, i: number) => string): string {
  return Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => draw(from + i * step, i)).join(' ');
}

function Card({ kind, state, compact, name, children }: { kind: string; state: PictureState; compact: boolean; name: string; children: (hatch: string) => ReactNode }) {
  const hatch = useId();
  return (
    <svg data-picture={kind} data-state={state} role="img" aria-label={name} viewBox={`0 0 ${W} ${H}`} className="block h-full w-full" strokeLinecap="round" strokeLinejoin="round">
      <defs><Hatch id={hatch} size={compact ? 13 : 5.4} /></defs>
      <rect width={W} height={H} rx="7" fill={paper} />
      {children(hatch)}
    </svg>
  );
}
/** The edge every asked thing has: dashed while open. */
const edge = (state: PictureState) => ({ stroke: ink, strokeWidth: 1.6, vectorEffect: 'non-scaling-stroke', strokeDasharray: state === 'open' ? '4 3' : undefined, strokeLinecap: 'butt' }) as const;

/** A patch of ground: its marks alone while open, coloured in for a yes. For a no it is hatched, and a round window keeps
 *  the marks in sight, so that it still says which ground (as the category's mark does). */
function GroundCard({ ground, state, compact, name }: { ground: Ground; state: PictureState; compact: boolean; name: string }) {
  const clip = useId(), { fill, line, d } = GROUND_LINES[ground], view = windowOf(compact), patch = { x: 3, y: 3, width: W - 6, height: H - 6, rx: 6 };
  return (
    <Card kind="ground" state={state} compact={compact} name={name}>{hatch => <>
      <clipPath id={clip}>{state === 'no' ? <circle {...view} /> : <rect {...patch} />}</clipPath>
      <rect {...patch} fill={state === 'open' ? paper : state === 'yes' ? fill : `url(#${hatch})`} />
      <g clipPath={`url(#${clip})`}>
        {state === 'no' && <circle {...view} fill={paper} />}
        <path d={d(compact ? 2 : 1)} fill="none" stroke={line} strokeWidth={compact ? 3.4 : 1.8} />
      </g>
      <rect {...patch} fill="none" {...edge(state)} />
      <StateSign state={state} {...(state === 'no' ? cornerSign(compact) : { x: W / 2, y: H / 2 })} r={signSize(W, compact)} />
    </>}</Card>
  );
}

/** The five weight bands as rising bars; the asked one carries the state, with the weights it lies between under it. */
const WEIGHTS = ['100 g', '2 kg', '30 kg', '300 kg'];
function WeightCard({ band, state, compact, name }: { band: SizeBand; state: PictureState; compact: boolean; name: string }) {
  const floor = compact ? 82 : 70, at = SIZE_BANDS.indexOf(band), middle = 17 + at * 21.5;
  const weight = (label: string | undefined, x: number, textAnchor: 'start' | 'end') => label && <text x={x} y="83" textAnchor={textAnchor} fontSize="10.5" fontWeight="700" fill={ink}>{label}</text>;
  return (
    <Card kind="weight" state={state} compact={compact} name={name}>{hatch => <>
      {SIZE_BANDS.map((each, i) => {
        const height = 16 + i * 11, asked = each === band;
        return <rect key={each} x={7.5 + i * 21.5} y={floor - height} width="19" height={height} rx="2.5" {...(asked ? { ...edge(state), fill: state === 'open' ? '#fff' : state === 'yes' ? PAINT.yes : `url(#${hatch})` } : { fill: '#d2ccbf' })} />;
      })}
      {!compact && weight(WEIGHTS[at - 1], middle - 2, 'end')}
      {!compact && weight(WEIGHTS[at], middle + 2, 'start')}
      <StateSign state={state} x={middle} y={floor - (16 + at * 11) / 2} r={compact ? 11 : 7.5} />
    </>}</Card>
  );
}

/** No true picture: the category's mark. */
function MarkCard({ category, state, compact, name }: { category: ChargeCategory; state: PictureState; compact: boolean; name: string }) {
  const view = windowOf(compact);
  return (
    <Card kind="mark" state={state} compact={compact} name={name}>{hatch => <>
      <rect x="3" y="3" width={W - 6} height={H - 6} rx="6" fill={state === 'open' ? paper : state === 'yes' ? PAINT.yes : `url(#${hatch})`} {...edge(state)} />
      <circle {...view} fill={paper} />
      <Icon category={category} x={view.cx} y={view.cy} size={42} />
      <StateSign state={state} {...cornerSign(compact)} r={signSize(W, compact)} />
    </>}</Card>
  );
}

type Props =
  | { /** A question's picture. */ picture: QuestionPicture; state: PictureState; earlier: ReadonlyArray<{ region: string; state: 'yes' | 'no' }>; compact: boolean; /** Spoken, with the state in it. */ name: string }
  | { /** A witness note's: never asked, so it has no state. */ picture: NotePicture; state?: undefined; name: string | null };

/** Fills the box it stands in: 4:3 for a question, square for a note. */
export function CluePicture(props: Props): ReactElement {
  if (props.state === undefined) return <Note picture={props.picture} name={props.name} />;
  const { picture, state, earlier, compact, name } = props, look = { state, compact, name };
  switch (picture.kind) {
    case 'map': return <RegionMap region={picture.region} earlier={earlier} {...look} />;
    case 'weight': return <WeightCard band={picture.band} {...look} />;
    case 'ground': return <GroundCard ground={picture.ground} {...look} />;
    case 'mark': return <MarkCard category={picture.category} {...look} />;
    default: throw new Error(`no picture for ${JSON.stringify(picture satisfies never)}`);
  }
}
