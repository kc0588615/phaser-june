// The drawing of each sign that has one: marks only, in a round of 36 units, which CluePicture.tsx frames. A drawing is of
// the sign, never of the mystery, and true of every animal that has it. SVG only, in literal colours on light paper.
import type { ReactNode } from 'react';
import type { DrawnSign } from '@/clueGame/roundPanel';
import { PAINT } from './RegionMap';
import { Feather, SKIN } from './tagDrawings';

const { ink, soft, paper, water } = PAINT;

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
    <path d="M-1 22.5 Q8 21 18 22.5 T37 22 V37 H-1Z" fill="#a98a62" stroke={ink} strokeWidth="1.6" />
    <path d="M7 27.5 h2.4 M15.5 30.5 h2.4 M23.5 27 h2.4 M27 31 h1.6" stroke={ink} strokeWidth="1.3" />
    {[[10.4, 17.4], [25.6, 17.6], [18, 18.4]].map(([cx, cy]) => <ellipse key={cx} cx={cx} cy={cy} rx="4.7" ry="5.3" fill={paper} stroke={ink} strokeWidth="1.5" />)}
  </>,
};
