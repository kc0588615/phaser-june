// The picture of a question or a witness note. It is given a tag's or a sign's picture (roundPanel.ts) and the camera's
// answer, never an animal: every animal that has a sign gets the same drawing. The word stands beside it, in the panel.
// Here are the frames: a note's round, a question's card, and how a card tells the answer. The drawings in them are in
// signDrawings.tsx and tagDrawings.tsx; both come from the round-screen research (cc-field-hud) and the design the owner
// chose. SVG only, in literal colours on its own light paper in both themes, as in RegionMap.tsx.
import { type ReactElement, type ReactNode, useId } from 'react';
import { type NotePicture, type QuestionPicture, SIZE_BANDS, type SizeBand } from '@/clueGame/roundPanel';
import type { ChargeCategory } from '@/clueGame/questionMatch';
import { useUnits } from '@/components/clueGame/useUnits';
import { CATEGORY_ICON } from './CategoryMark';
import { Hatch, PAINT, type PictureState, RegionMap, signSize, StateSign } from './RegionMap';
import { SIGN_DRAWINGS } from './signDrawings';
import { GROUND_LINES, H, SCENES, TAG_DRAWINGS, W } from './tagDrawings';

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

type Drawn = Extract<QuestionPicture, { kind: 'ground' | 'scene' | 'tag' | 'mark' }>;
/** A card's patch inside its rim, and what an answer's band of 9 leaves of it. */
const PATCH = { x: 3, y: 3, width: W - 6, height: H - 6, rx: 6 }, FRAME = { x: 12, y: 12, width: W - 24, height: H - 24, rx: 4 };
/** Where a drawing's round stands: clear of the answer's sign, and of the menu button over a full-size card's top left. */
const roundOf = (compact: boolean) => (compact ? { cx: 48, cy: H / 2, r: 30 } : { cx: 70, cy: 46, r: 30 });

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

/** A question's drawing, the same open and answered: the answer is a band round it, green for a yes and hatched for a no. A place
 *  fills the card, and steps back inside the band with it; anything else stands in a round on white, which never moves. */
function DrawnCard({ picture, state, compact, name }: { picture: Drawn; state: PictureState; compact: boolean; name: string }) {
  const clip = useId(), round = roundOf(compact), answered = state !== 'open', fills = picture.kind === 'ground' || picture.kind === 'scene';
  return (
    <Card kind={picture.kind} state={state} compact={compact} name={name}>{hatch => <>
      <rect {...PATCH} fill={state === 'open' ? paper : state === 'yes' ? PAINT.yes : `url(#${hatch})`} />
      {answered && <rect {...FRAME} fill={paper} />}
      <clipPath id={clip}>{fills ? <rect {...(answered ? FRAME : PATCH)} /> : <circle {...round} />}</clipPath>
      {/* The clip stays outside the scaled group, or the frame would shrink too. */}
      <g clipPath={`url(#${clip})`}>
        <g transform={fills && answered ? `translate(${W / 2} ${H / 2}) scale(${FRAME.width / PATCH.width}) translate(${-W / 2} ${-H / 2})` : undefined}><Drawing picture={picture} compact={compact} /></g>
      </g>
      {answered && <rect {...FRAME} fill="none" stroke={ink} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />}
      <rect {...PATCH} fill="none" {...edge(state)} />
      <StateSign state={state} {...(compact ? { x: 96, y: 66 } : { x: 100, y: 72 })} r={signSize(W, compact)} />
    </>}</Card>
  );
}
function Drawing({ picture, compact }: { picture: Drawn; compact: boolean }) {
  const { cx, cy, r } = roundOf(compact);
  if (picture.kind === 'mark') return <Icon category={picture.category} x={cx} y={cy} size={42} />;
  if (picture.kind === 'ground') {
    const { fill, line, d } = GROUND_LINES[picture.ground];
    return <>
      <rect width={W} height={H} fill={fill} />
      <path d={d(compact ? 2 : 1)} fill="none" stroke={line} strokeWidth={compact ? 3.4 : 1.8} />
    </>;
  }
  // A drawing's round, 17 units in radius, is the card's.
  return <g transform={`translate(${cx} ${cy}) scale(${r / 17}) translate(-18 -18)`}>{picture.kind === 'scene' ? SCENES[picture.scene] : TAG_DRAWINGS[picture.tag]}</g>;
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
    case 'ground':
    case 'scene':
    case 'tag':
    case 'mark': return <DrawnCard picture={picture} {...look} />;
    default: throw new Error(`no picture for ${JSON.stringify(picture satisfies never)}`);
  }
}
