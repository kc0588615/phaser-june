// The drawing of each sign that has one: marks only, in a round of 36 units, which CluePicture.tsx frames. A drawing is of
// the sign, never of the mystery, and true of every animal that has it. SVG only, in literal colours on light paper.
import type { ReactNode } from 'react';
import type { DrawnSign } from '@/clueGame/roundPanel';
import { PAINT } from './RegionMap';

const { ink, soft, paper, water } = PAINT;
const SKIN = '#e9e5df';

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

export const SIGN_DRAWINGS: Record<DrawnSign, ReactNode> = {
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
    <path d="M0 10 q3 -3 6 0 t6 0 t6 0 t6 0 t6 0 t6 0 V36 H0Z" fill={water} />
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
