// The drawing of each sign that has one: marks only, in a round of 36 units, which CluePicture.tsx frames. A drawing is of
// the sign, never of the mystery, and true of every animal that has it. SVG only, in literal colours on light paper.
import type { ReactNode } from 'react';
import type { DrawnSign } from '@/clueGame/roundPanel';
import { PAINT } from './RegionMap';
import { Feather, SCENE_PAINT, SKIN } from './tagDrawings';

const { ink, soft, paper, water } = PAINT;
const EARTH = SCENE_PAINT.earth, FRUIT = '#e2a04a';

const dots = (list: ReadonlyArray<readonly [number, number, number]>, look: { fill: string; stroke?: string }) => list.map(([cx, cy, r]) => <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r={r} {...look} />);
const STAR = Array.from({ length: 10 }, (_, i) => {
  const [x, y] = [Math.cos(0.31 + i * Math.PI / 5), Math.sin(0.31 + i * Math.PI / 5)];
  return `M${(18 + 2.6 * x).toFixed(2)} ${(18 + 2.6 * y).toFixed(2)} L${(18 + 11 * x).toFixed(2)} ${(18 + 11 * y).toFixed(2)}`;
}).join(' ');
const BLOTS = [[7, 9, 4, 2.6], [17, 6, 4.4, 2.4], [28, 10, 4, 3], [12, 17, 4.2, 2.8], [22, 15, 4, 2.4], [31, 20, 3, 3.4], [6, 23, 3.4, 3], [17, 24, 4.4, 2.6], [26, 26, 4, 2.6], [12, 31, 4, 2.2], [22, 32.5, 4, 2]];

export const SIGN_DRAWINGS: Record<DrawnSign, ReactNode> = {
  camouflage: <>
    <circle cx="18" cy="18" r="17" fill="#d9cfae" />
    {BLOTS.map(([x, y, rx, ry], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill="#b3a676" transform={`rotate(${i * 37 % 60 - 30} ${x} ${y})`} />)}
    <path d="M7 20 Q6 11 15 10 Q24 7.5 28.5 14 Q32 21 25.5 25 Q18 29.5 11 26.5 Q7.5 25 7 20Z" fill="none" stroke={ink} strokeWidth="1.5" strokeDasharray="2.6 2.6" />
  </>,
  flat_body: <>
    <path d="M3.5 19.5 Q3.5 16 8 16 H23 Q27.5 16 27.5 19.5 Q27.5 21 26 21 H5 Q3.5 21 3.5 19.5Z" fill={SKIN} stroke={ink} strokeWidth="1.5" />
    <path d="M4 27 H27 M6.8 24.8 L4 27 L6.8 29.2 M24.2 24.8 L27 27 L24.2 29.2" fill="none" stroke={ink} strokeWidth="1.4" />
    <path d="M31 15.6 V21.4 M29.4 15.6 H32.6 M29.4 21.4 H32.6" fill="none" stroke={ink} strokeWidth="1.4" />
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
    <ellipse cx="14.2" cy="18" rx="11.2" ry="13.8" fill={SKIN} stroke={ink} strokeWidth="1.6" />
    <path d="M14.2 7.6 L18.2 10 V14 L14.2 16 L10.2 14 V10Z M10.2 14 L14.2 16 L18.2 14 M14.2 16 L18.2 18 V22.4 L14.2 24.6 L10.2 22.4 V18Z M14.2 24.6 V31.6 M14.2 7.6 V4.4 M18.2 10 L22 7.8 M10.2 10 L6.4 7.8 M18.2 16 H25.2 M10.2 16 H3.2 M18.2 22.4 L23.6 25.6 M10.2 22.4 L4.8 25.6" fill="none" stroke={ink} strokeWidth="1.2" />
    {[[27.2, 11.5], [31, 15.5]].map(([x, y]) => <path key={x} d={`M${x + 0.9} ${y} q1.9 0 1.7 3 q-0.2 1.8 -0.6 2.9 h-2.6 q-1.2 -5.9 1.5 -5.9Z M${x - 0.4} ${y + 7} h2.4 q0.3 2.9 -1.2 2.9 q-1.5 0 -1.2 -2.9Z`} fill={ink} />)}
  </>,
  yellow_legs: <>
    <path d="M2 29.5 H34" stroke={soft} strokeWidth="1.5" />
    {[7.2, 20.8].map(x => <path key={x} d={`M${x} -1 L${x + 1.2} 29.5 H${x + 6.8} L${x + 8} -1Z`} fill="#f2c230" stroke={ink} strokeWidth="1.5" />)}
  </>,
  spots: <>
    <circle cx="18" cy="18" r="17" fill={SKIN} />
    {dots([[10, 9, 2.4], [19, 7, 1.8], [27, 11, 2.4], [7, 18, 1.9], [15, 16, 2.5], [23, 19, 2], [30, 20, 1.7], [11, 25, 2.2], [19, 27, 2.5], [27, 27, 1.9]], { fill: ink })}
  </>,
  strong_bite: <>
    <path d="M-1 11 H7.5 A4.6 4.6 0 0 0 11 18.4 A4.6 4.6 0 0 0 18 21.4 A4.6 4.6 0 0 0 25 18.4 A4.6 4.6 0 0 0 28.5 11 H37 V30 H-1Z" fill="#c9c6bf" stroke={ink} strokeWidth="1.6" />
    <path d="M9 17 L5.5 19.5 L5.8 23 L2.6 25.4 M14.2 22 L12.4 24.6 L14 27 M21.8 22 L23.4 24.4 L21.6 27 M27 17 L30 19.8 L29.4 23 L32.6 25.2" fill="none" stroke={ink} strokeWidth="1.3" />
  </>,
  underwater_breathing: <>
    <path d="M0 8 q3 -3 6 0 t6 0 t6 0 t6 0 t6 0 t6 0 V36 H0Z" fill={water} />
    <path d="M0 8 q3 -3 6 0 t6 0 t6 0 t6 0 t6 0 t6 0" fill="none" stroke={ink} strokeWidth="1.3" />
    <circle cx="24" cy="21.5" r="7" fill={SKIN} stroke={ink} strokeWidth="1.5" />
    {dots([[5.5, 16, 2.2], [10.5, 19, 1.7], [5, 25.5, 1.9], [10, 24.5, 1.5]], { fill: paper, stroke: ink })}
    <path d="M13.5 21.5 H22 M19.4 19 L22 21.5 L19.4 24" fill="none" stroke={ink} strokeWidth="1.5" />
  </>,
  webbed_feet: <>
    <path d="M14.5 2 V10 H21.5 V2" fill={SKIN} stroke={ink} strokeWidth="1.5" />
    <path d="M18 9 L4 20 Q8.5 22 9.5 28 Q14.5 26.5 18 31 Q21.5 26.5 26.5 28 Q27.5 22 32 20 Z" fill="#cdbfa6" stroke={ink} strokeWidth="1.3" />
    <path d="M18 9 L4 20 M18 9 L9.5 28 M18 9 L18 31 M18 9 L26.5 28 M18 9 L32 20" fill="none" stroke={ink} strokeWidth="2.6" />
  </>,
  // The bar is the sign's own "no": an answer is a ✗ in a corner.
  toothless: <>
    <path d="M18 9.5 Q13.5 6 9.8 8.5 Q6 11.5 8.5 18 Q10 22 10.8 27 Q11.6 31 13.4 31 Q15.2 31 15.8 26.5 Q16.4 22.5 18 22.5 Q19.6 22.5 20.2 26.5 Q20.8 31 22.6 31 Q24.4 31 25.2 27 Q26 22 27.5 18 Q30 11.5 26.2 8.5 Q22.5 6 18 9.5Z" fill={SKIN} stroke={ink} strokeWidth="1.6" />
    <path d="M6.5 6.5 L29.5 29.5" stroke={paper} strokeWidth="6" />
    <path d="M6.5 6.5 L29.5 29.5" stroke={ink} strokeWidth="2.8" />
  </>,
  // Out of the dark of a mouth. Thin, and of no colour in particular: the Okapi's is nearly black.
  long_tongue: <>
    <path d="M37 -2 Q25.5 1 25.5 8.5 Q25.5 16 37 19Z" fill={ink} />
    <path d="M33 4.7 Q25.3 6 22.6 8.2 Q20 10.4 18.2 13 Q16.4 15.6 15 17.9 Q13.5 20.1 12.3 21.3 Q11 22.5 7.5 23.1 A1.7 1.7 0 0 0 7.5 26.5 Q12.6 26.1 14.7 24.6 Q16.9 23.1 18.7 20.8 Q20.6 18.4 22.3 16.2 Q24.1 14.1 25.9 12.8 Q27.7 11.6 33 11.3Z" fill="#cfcac0" stroke={ink} strokeWidth="1.5" />
  </>,
  // A tuft: how large, and how it lies, differs from bird to bird.
  feather_crest: <>
    {[-14, 44, 6, 25].map(turn => <Feather key={turn} x={17 + turn / 9} y={25} turn={turn} length={19} width={6} />)}
    <path d="M-1 37 Q3 22.5 18 22.5 Q33 22.5 37 37Z" fill={SKIN} stroke={ink} strokeWidth="1.6" />
  </>,
  town_dweller: <>
    <path d="M3 27 V17 L10 10.5 L17 17 V27Z M19 27 V14.5 L25.5 8 L32 14.5 V27Z" fill={SKIN} stroke={ink} strokeWidth="1.5" />
    <path d="M8 27 V21.5 H12 V27 M23 17 H28 V21 H23Z" fill="none" stroke={ink} strokeWidth="1.3" />
    <path d="M1 27 H35 M7 34 V29.5 M12.5 34 V29.5 M18 34 V29.5 M23.5 34 V29.5 M29 34 V29.5 M5 31.5 H31" fill="none" stroke={ink} strokeWidth="1.4" />
  </>,
  high_mountains: <>
    <path d="M-2 37 L10.5 11 L14.5 17.5 L21.5 3.5 L38 37Z" fill="#c9c6bf" stroke={ink} strokeWidth="1.6" />
    <path d="M4 28.5 Q0.5 28.5 0.8 25.3 Q1.5 22.3 5 22.8 Q6.5 19 10.8 20 Q13.5 17.6 17 20.3 Q21 17.8 24 21 Q28.5 19.3 30.3 22.8 Q34.8 22.3 35.2 25.5 Q35.3 28.5 32 28.5Z" fill={paper} stroke={ink} strokeWidth="1.5" />
  </>,
  snowy_winters: <>
    <path d="M18 3 V22 M9.8 7.8 L26.2 17.2 M26.2 7.8 L9.8 17.2 M15.5 5 L18 7.5 L20.5 5 M15.5 20 L18 17.5 L20.5 20 M9.5 11 L13 10 L12 6.5 M24 18.5 L23 15 L26.5 14 M26.5 11 L23 10 L24 6.5 M12 18.5 L13 15 L9.5 14" fill="none" stroke={ink} strokeWidth="1.5" />
    <path d="M-1 29 Q8 23.5 17 27.5 Q27 23 37 28 V37 H-1Z" fill="#dcebf2" stroke={ink} strokeWidth="1.5" />
  </>,
  one_island: <>
    <circle cx="18" cy="18" r="17.5" fill={water} />
    <path d="M10 14 Q13 9.5 18.5 11 Q24.5 9.5 26 15 Q28.5 20 24 23.5 Q20 27.5 15 25 Q8.5 24 9.5 19 Q8.5 16.5 10 14Z" fill="#ead9a8" stroke={ink} strokeWidth="1.6" />
    <path d="M3 9 q1.5 -1.6 3 0 t3 0 M26 7 q1.5 -1.6 3 0 t3 0 M2.5 27 q1.5 -1.6 3 0 t3 0 M27 28 q1.5 -1.6 3 0 t3 0 M15 31.5 q1.5 -1.6 3 0 t3 0 M15 5.5 q1.5 -1.6 3 0 t3 0" fill="none" stroke="#2f7596" strokeWidth="1.3" />
  </>,
  // On bare earth: a shore, a nest or sand would be true of the turtles only, and some that have it are frogs.
  eggs_on_land: <>
    <path d="M-1 22.5 Q8 21 18 22.5 T37 22 V37 H-1Z" fill={EARTH} stroke={ink} strokeWidth="1.6" />
    <path d="M7 27.5 h2.4 M15.5 30.5 h2.4 M23.5 27 h2.4 M27 31 h1.6" stroke={ink} strokeWidth="1.3" />
    {[[10.4, 17.4], [25.6, 17.6], [18, 18.4]].map(([cx, cy]) => <ellipse key={cx} cx={cx} cy={cy} rx="4.7" ry="5.3" fill={paper} stroke={ink} strokeWidth="1.5" />)}
  </>,
  // A spot on a stone, and its smell. No urine and no dung: some leave only the scent of a gland.
  scent_marks: <>
    <path d="M-1 32 H37" stroke={ink} strokeWidth="1.5" />
    <path d="M4 32 L6.5 24.5 L13 19 L24.5 18 L30.5 23.5 L32 32Z" fill="#c9c6bf" stroke={ink} strokeWidth="1.6" />
    <path d="M13 23.2 Q18 20.4 23.4 23 Q24.8 25.4 22 26.6 Q16 28 13 25.6 Q12 24.4 13 23.2Z" fill={ink} />
    <path d={[[10.5, 15.5], [18, 14], [25.5, 15.5]].map(([x, y]) => `M${x} ${y} q-3 -2.6 0 -5.2 t0 -5.2`).join(' ')} fill="none" stroke={ink} strokeWidth="1.8" />
  </>,
  // How far it carries: out over the hills.
  loud_calls: <>
    <path d="M-1 32 Q5 27 11 30 Q17 22.5 24 28 Q30 24.5 37 27 V37 H-1Z" fill="#cfcac0" stroke={ink} strokeWidth="1.5" />
    <circle cx="6.5" cy="17" r="2.8" fill={ink} />
    <path d="M11 11.6 A7 7 0 0 1 13.4 18.4 M14.2 7.8 A12 12 0 0 1 18.4 19.2 M17.4 3.9 A17 17 0 0 1 23.3 20.2 M20.6 0.1 A22 22 0 0 1 28.3 21" fill="none" stroke={ink} strokeWidth="1.8" />
  </>,
  fruit_eater: <>
    <path d="M17 10.5 Q17 6.5 19.5 3.5" fill="none" stroke={ink} strokeWidth="2" />
    <path d="M18 8 Q21.5 3 27.5 5.5 Q24.5 10.5 18 8Z" fill="#a3c585" stroke={ink} strokeWidth="1.4" />
    <path d="M28.3 14.5 A11.8 11.8 0 1 0 28 27.4 A3.6 3.6 0 0 1 23.6 23.4 A3.6 3.6 0 0 1 23.8 17.6 A3.6 3.6 0 0 1 28.3 14.5Z" fill={FRUIT} stroke={ink} strokeWidth="1.7" />
  </>,
  // Beside a tree, the way up with a bar through it: the sign's own "never".
  never_climbs: <>
    <path d="M8.6 31 V19 H13.4 V31Z" fill={EARTH} stroke={ink} strokeWidth="1.5" />
    <path d="M7.5 21.5 Q2.4 21 2.8 15.5 Q3 11 7 10 Q7.6 5.4 11.8 5.6 Q16 5.6 16.4 10.4 Q19.6 12 19.2 16 Q18.8 21 14.5 21.5Z" fill="#b5d19b" stroke={ink} strokeWidth="1.5" />
    <path d="M-1 31 H37" stroke={ink} strokeWidth="1.5" />
    <path d="M26 28 V7 M21.8 11.2 L26 7 L30.2 11.2" fill="none" stroke={ink} strokeWidth="2" />
    <path d="M21 22.6 L31 15.4" stroke={paper} strokeWidth="5.4" strokeLinecap="butt" />
    <path d="M20.6 22.9 L31.4 15.1" stroke={ink} strokeWidth="2.8" />
  </>,
  // Up a tree and up a rock: many that have it climb only one of the two.
  climber: <>
    <path d="M4 31 Q6.4 27 6.4 21 V-1 H15 V21 Q15 27 17 31Z" fill="#c9b190" stroke={ink} strokeWidth="1.5" />
    <path d="M19 31 L20 22.5 L23 19 L23.5 11.5 L27.5 6 L37 3 V31Z" fill="#cfcac0" stroke={ink} strokeWidth="1.5" />
    <path d="M-1 31 H37" stroke={ink} strokeWidth="1.5" />
    <path d="M10.7 27 V11 M25 27 L27 21.5 L28 14.5" fill="none" stroke={ink} strokeWidth="2.2" strokeDasharray="0.1 3.9" />
    <path d="M7.9 10.4 L10.7 7.2 L13.5 10.4 M26 13.4 L29.2 10.6 L31.4 14.2" fill="none" stroke={ink} strokeWidth="1.7" />
  </>,
  leaf_eater: <>
    <path d="M5 31.5 L12 24.5" stroke={ink} strokeWidth="2.4" />
    <path d="M9.6 26.6 Q4.5 13 14 7.5 Q20 4 30.6 4.8 Q31.4 9 30.8 13 A3.7 3.7 0 0 0 25.2 16.6 A3.7 3.7 0 0 0 21.6 21.4 A3.7 3.7 0 0 0 19.6 26.6 Q14.5 28.4 9.6 26.6Z" fill="#a3c585" stroke={ink} strokeWidth="1.7" />
    <path d="M9.6 26.6 L27.5 8 M14.5 21.4 L13.4 14 M20 15.8 L19.4 9.4 M14.5 21.4 L18.6 22" fill="none" stroke={ink} strokeWidth="1.4" />
  </>,
  // Cut open: the way down, and the earth that came out of it.
  burrower: <>
    <path d="M-1 17 H37 V37 H-1Z" fill={EARTH} stroke={ink} strokeWidth="1.5" />
    <path d="M10 17 Q11 27 20 29.5 Q25.5 31 27.5 27.5 Q28.5 23.5 24 22.5 Q19.5 21.5 18.5 17Z" fill={ink} />
    <path d="M19.8 17 Q22.5 9.5 26 8.4 Q30 9.5 34 17Z" fill={EARTH} stroke={ink} strokeWidth="1.5" />
    <path d="M17.6 10.8 h.1 M20.6 7.2 h.1 M15.4 6.6 h.1" stroke={ink} strokeWidth="2.4" />
  </>,
  // A head and a back, half out of the water, and moving: how much of it shows, and its shape, differ.
  swimmer: <>
    <ellipse cx="13.4" cy="19.4" rx="8.4" ry="4.6" fill={SKIN} stroke={ink} strokeWidth="1.6" />
    <circle cx="25.6" cy="15.6" r="4.6" fill={SKIN} stroke={ink} strokeWidth="1.6" />
    <path d="M-2 19.5 q2.5 -2.6 5 0 t5 0 t5 0 t5 0 t5 0 t5 0 t5 0 t5 0 V37 H-2Z" fill={water} />
    <path d="M-2 19.5 q2.5 -2.6 5 0 t5 0 t5 0 t5 0 t5 0 t5 0 t5 0 t5 0" fill="none" stroke={ink} strokeWidth="1.6" />
    <path d="M9 27.5 H26 M22.4 24 L26 27.5 L22.4 31" fill="none" stroke={ink} strokeWidth="1.8" />
  </>,
  // Clouded, not barred: most that have it see something.
  poor_eyesight: <>
    <path d="M2.5 18 Q9.5 7 18 7 Q26.5 7 33.5 18 Q26.5 29 18 29 Q9.5 29 2.5 18Z" fill={paper} stroke={ink} strokeWidth="1.8" />
    <circle cx="18" cy="18" r="8.6" fill="#8f9a9c" stroke={ink} strokeWidth="1.5" />
    <path d="M12.6 22.6 Q8.4 22 9.2 18.4 Q10.2 15.4 13.4 16 Q14.6 11.8 18.8 12.6 Q22 13.2 22.6 16 Q27.2 16 27 19.6 Q26.4 22.8 22.6 22.6Z" fill={paper} stroke={ink} strokeWidth="1.3" />
  </>,
  // From the fruit to where its seed comes up. Nothing of how it got there.
  seed_spreader: <>
    <path d="M-1 28 Q18 25.5 37 28 V37 H-1Z" fill={EARTH} stroke={ink} strokeWidth="1.5" />
    <path d="M8.6 17 Q8.4 14.6 6.8 13" fill="none" stroke={ink} strokeWidth="1.6" />
    <circle cx="9" cy="21.6" r="5" fill={FRUIT} stroke={ink} strokeWidth="1.6" />
    <path d="M12.6 14.2 Q19 1.6 26.4 10.4" fill="none" stroke={ink} strokeWidth="2.2" strokeDasharray="0.1 3.5" />
    <path d="M23.2 11.6 L27.4 14.4 L28.6 9.6" fill="none" stroke={ink} strokeWidth="1.8" />
    <path d="M27 27 V22" stroke={ink} strokeWidth="1.8" />
    <path d="M27 23.4 Q21 23.6 20.6 18.8 Q26.4 18 27 23.4Z M27 23.4 Q27.6 18 33.4 18.8 Q33 23.6 27 23.4Z" fill="#a3c585" stroke={ink} strokeWidth="1.4" />
  </>,
  // Two toes, and the foot goes on out of sight: how many there are differs.
  digging_claws: <>
    <path d="M-1 24 H37 V37 H-1Z" fill={EARTH} stroke={ink} strokeWidth="1.5" />
    {[5, 17.4].map(x => <path key={x} d={`M${x} 9 L${x + 7} 7 Q${x + 11.4} 13 ${x + 10.4} 20 Q${x + 9} 27 ${x + 3} 32 Q${x + 5.4} 25 ${x + 4.4} 20 Q${x + 3} 15 ${x} 12Z`} fill="#6f695e" stroke={ink} strokeWidth="1.6" />)}
    <path d="M-2 -2 H29 Q31 5 26.6 9.4 Q21 13.4 16.4 9 Q11 14 5 12.4 Q1 11.4 -2 9Z" fill={SKIN} stroke={ink} strokeWidth="1.6" />
    <path d="M16.4 9 Q17.4 6.6 16.8 4" fill="none" stroke={ink} strokeWidth="1.5" />
  </>,
  // Many small ones, heaped up: it comes back to it, and most that have it leave pellets or lumps. The flies say that these aren't stones.
  dung_piles: <>
    <path d="M-1 31 H37" stroke={ink} strokeWidth="1.5" />
    {[[17.4, 15.4, 20], [13.2, 18.4, -24], [21.6, 18.6, 30], [9.6, 22.8, 12], [17.4, 21.4, -14], [25.4, 22.8, -20], [6.6, 27.8, -10], [13.6, 26.2, 24], [21.6, 26, 8], [28.6, 27.8, 18], [10.4, 29, 4], [17.6, 29, -16], [25, 29, 6]].map(([x, y, turn]) => (
      <ellipse key={`${x} ${y}`} cx={x} cy={y} rx="3.7" ry="2.7" fill="#9c7a50" stroke={ink} strokeWidth="1.3" transform={`rotate(${turn} ${x} ${y})`} />
    ))}
    {[[8.6, 12.4, -24], [26.4, 10.6, 20]].map(([x, y, turn]) => (
      <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`} stroke={ink} strokeWidth="1.2">
        <path d="M0 -.6 L-3.4 2.8 Q-5 -.8 0 -.6Z M0 -.6 L3.4 2.8 Q5 -.8 0 -.6Z" fill={paper} />
        <ellipse rx="1.2" ry="2.4" fill={ink} />
      </g>
    ))}
  </>,
};
