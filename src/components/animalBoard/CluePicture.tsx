// The picture of a question or a witness note. It is given a tag's or a sign's picture (roundPanel.ts) and the camera's
// answer, never an animal: every animal that has a sign gets the same drawing. The word stands beside it, in the panel.
// Here are the frames: a note's round, a question's card, and how a card tells the answer. The drawings in them are in
// signDrawings.tsx and tagDrawings.tsx; both come from the round-screen research (cc-field-hud) and the design the owner
// chose. SVG only, in literal colours on its own light paper in both themes, as in RegionMap.tsx.
import { type ReactElement, type ReactNode, useId } from 'react';
import { type Ground, type NotePicture, type QuestionPicture, SIZE_BANDS, type SizeBand } from '@/clueGame/roundPanel';
import type { ChargeCategory } from '@/clueGame/questionMatch';
import { useUnits } from '@/components/clueGame/useUnits';
import { CATEGORY_ICON } from './CategoryMark';
import { Hatch, PAINT, type PictureState, RegionMap, signSize, StateSign } from './RegionMap';
import { SIGN_DRAWINGS } from './signDrawings';
import { GROUND_LINES, H, TAG_DRAWINGS, W } from './tagDrawings';

const { ink, soft, paper } = PAINT;

// ---- Witness notes: round, 36 units across ----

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

/** What an answer's colour or hatching leaves white in the middle of a card, and where its sign then goes. */
const windowOf = (compact: boolean) => (compact ? { cx: W / 2, cy: H / 2, r: 30 } : { cx: 70, cy: 48, r: 30 }); // clear of the menu button, over a full-size card's top left
const cornerSign = (compact: boolean) => (compact ? { x: 96, y: 66 } : { x: 100, y: 72 });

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
  const inUnits = useUnits();
  const floor = compact ? 82 : 70, at = SIZE_BANDS.indexOf(band), middle = 17 + at * 21.5;
  const weight = (label: string | undefined, x: number, textAnchor: 'start' | 'end') => label && <text x={x} y="83" textAnchor={textAnchor} fontSize="10.5" fontWeight="700" fill={ink}>{inUnits(label)}</text>;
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

/** A tag's drawing in a white window, which the answer's colour or hatching goes round; without one, its category's mark. */
function WindowCard({ picture, state, compact, name }: { picture: Extract<QuestionPicture, { kind: 'tag' | 'mark' }>; state: PictureState; compact: boolean; name: string }) {
  const clip = useId(), view = windowOf(compact);
  return (
    <Card kind={picture.kind} state={state} compact={compact} name={name}>{hatch => <>
      <rect x="3" y="3" width={W - 6} height={H - 6} rx="6" fill={state === 'open' ? paper : state === 'yes' ? PAINT.yes : `url(#${hatch})`} {...edge(state)} />
      <circle {...view} fill={paper} />
      {picture.kind === 'mark' ? <Icon category={picture.category} x={view.cx} y={view.cy} size={42} /> : <>
        <clipPath id={clip}><circle {...view} /></clipPath>
        {/* A drawing's round, 17 units in radius, fills the window. */}
        <g clipPath={`url(#${clip})`}><g transform={`translate(${view.cx} ${view.cy}) scale(${view.r / 17}) translate(-18 -18)`}>{TAG_DRAWINGS[picture.tag]}</g></g>
      </>}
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
    case 'tag':
    case 'mark': return <WindowCard picture={picture} {...look} />;
    default: throw new Error(`no picture for ${JSON.stringify(picture satisfies never)}`);
  }
}
