// What the questions' pictures draw: marks only, which CluePicture.tsx frames and colours by the camera's answer. SVG only,
// in literal colours on light paper.
import type { ReactNode } from 'react';
import type { DrawnTag, Ground } from '@/clueGame/roundPanel';
import { PAINT } from './RegionMap';

const { ink, paper, water } = PAINT;
/** A body, or a part of one, of no colour in particular. */
export const SKIN = '#e9e5df';

/** A question's card, in units. */
export const W = 120, H = 90;

/** The grounds' marks. `k`: how much larger than in the full-size card. Rows start where one whole mark lies in the round
 *  window that a "no" leaves, in the smallest panel too. */
export const GROUND_LINES: Record<Ground, { fill: string; line: string; d: (k: number) => string }> = {
  freshwater: { fill: water, line: '#2f7596', d: k => repeat(10 * k, H, 11 * k, y => waves(-4, y, Math.ceil(W / (12 * k)) + 1, k)) },
  grassland: { fill: '#a9c47a', line: '#40602f', d: k => repeat(14 * k, H, 13 * k, (y, row) => repeat((row % 2 ? 4 : 11) * k, W, 14 * k, x => tuft(x, y, k))) },
  // A few trees far apart, in grass.
  savanna: {
    fill: '#ecd78c', line: '#76591a',
    d: k => k > 1
      ? [[60, 68], [0, 74], [120, 74]].map(([x, y]) => wideTree(x, y, k)).join(' ') + [[32, 84], [88, 84]].map(([x, y]) => tuft(x, y, k)).join(' ')
      : [[82, 60], [28, 76], [108, 34]].map(([x, y]) => wideTree(x, y, k)).join(' ') + [[50, 24], [66, 20], [10, 56], [44, 50], [62, 66], [52, 82], [70, 82], [88, 80], [106, 66], [104, 84], [10, 84]].map(([x, y]) => tuft(x, y, k)).join(' '),
  },
  // Trees side by side, row on row.
  forest: { fill: '#8fb573', line: '#2b4a22', d: k => repeat(11 * k, H + 20 * k, 21 * k, (y, row) => repeat((row % 2 ? 0 : 7.5) * k, W + 8 * k, 15 * k, x => `M${x} ${y} v${-7 * k} M${x - 6.6 * k} ${y - 12 * k} a${6.6 * k} ${6.6 * k} 0 1 1 ${13.2 * k} 0 a${6.6 * k} ${6.6 * k} 0 1 1 ${-13.2 * k} 0`)) },
  // Bushes: branches from the ground, no trunk.
  shrubland: { fill: '#cfcf94', line: '#5a5c22', d: k => repeat(9 * k, H + 12 * k, 20 * k, (y, row) => repeat((row % 2 ? 0 : 14) * k, W + 12 * k, 29 * k, x => bush(x, y, k))) },
  // Low dunes behind bare, stony ground.
  desert: {
    fill: '#f1dca8', line: '#8d6224',
    d: k => k > 1
      ? `M-4 48 Q24 46 44 30 Q66 48 124 50 M44 30 Q36 40 50 49 M68 43 Q88 40 100 28 Q110 38 124 42 ${stone(60, 66, k)} ${stone(20, 72, k)} ${stone(102, 70, k)} M38 80 h.1 M82 80 h.1 M80 60 h.1`
      : `M-4 46 Q36 44 60 26 Q80 44 124 48 M60 26 Q50 36 66 46 M84 39 Q98 36 107 27 Q114 34 124 37 M-4 36 Q14 34 26 27 Q34 34 42 37 ${[[82, 59], [54, 68], [22, 60], [106, 70], [34, 80], [78, 78]].map(([x, y]) => stone(x, y, k)).join(' ')} M12 72 h.1 M42 58 h.1 M68 58 h.1 M94 80 h.1 M58 82 h.1 M106 58 h.1`,
  },
  // Open water with reeds here and there.
  wetlands: {
    fill: '#a8cdb4', line: '#255a4c',
    d: k => repeat(4 * k, H + 20 * k, 28 * k, (y, row) => `${waves(-4, y + 1.5 * k, Math.ceil(W / (12 * k)) + 1, k)} ${waves(-10, y + 7.5 * k, Math.ceil(W / (12 * k)) + 2, k)} ${repeat((k > 1 ? 3 : row % 2 ? 28 : 6) * k, W + 10 * k, (k > 1 ? 27 : 45) * k, x => reeds(x, y, k))}`),
  },
  rocky: {
    fill: '#cfcac0', line: '#4a463d',
    d: k => repeat(7 * k, H + 24 * k, 26 * k, (y, row) => repeat((row % 2 ? -3 : 13) * k, W + 16 * k, 33 * k, x => boulder(x, y, k))),
  },
};

const SUN = '#f2c230';
const WORM = 'M9.5 29 Q12 26 15 28.6 T21.5 28 T27 24.5 Q29 22.5 29.5 18.5';
const PATCH = 'M9 7.6 Q15 2.6 22 5.2 Q30.4 6 31.8 13.6 Q34 21 28.6 26.6 Q23.6 32.6 16.4 30.2 Q7.4 30.6 5.4 23 Q1.6 14.6 9 7.6Z';

/** An animal side on, no more than a body, a head and legs: which one stays open. */
const BODY = 'M2.6 18.4 Q2.6 9.6 12.4 9.6 Q18.6 9.6 22 10.6 Q24 6.6 28.2 6.6 Q33.6 7 33.6 12 Q33.4 16.6 29.8 17.8 Q30 22 28.4 24.4 Q28.6 29.4 25.6 29.4 Q22.8 29.4 22.8 26.6 Q17 27.6 11.6 26.6 Q11.6 29.4 8.8 29.4 Q5.8 29.4 6 24.8 Q2.6 22.4 2.6 18.4Z';
/** Dots of one size: the young of a parent, the animals of a group. */
const dots = (at: ReadonlyArray<readonly [number, number]>, r: number) => at.map(([cx, cy]) => <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r={r} fill={ink} />);

/** The drawing of each other tag that has one, in a round of 36 units, as the signs' (signDrawings.tsx). */
export const TAG_DRAWINGS: Record<DrawnTag, ReactNode> = {
  // A patch of coat, combed down, with its ragged edge. A coat, a skin and a shell have no colour in particular here: each is right for some only.
  'covering:fur': <>
    <path d="M-1 -1 H37 V24 L33 30 L31.5 25.5 L27.5 32.5 L25.5 27 L21.5 34 L19 28 L14.5 33.5 L13 27.5 L8.5 32 L7 26 L3 29.5 L-1 24Z" fill={SKIN} stroke={ink} strokeWidth="1.5" />
    <path d={[[7, 5], [14, 3], [21, 5], [28, 3], [4, 13], [11, 11], [18, 13], [25, 11], [32, 13], [8, 20], [15, 19], [22, 21], [29, 19]].map(([x, y]) => `M${x} ${y} q1.6 3 -0.6 6`).join(' ')} fill="none" stroke={ink} strokeWidth="1.4" />
  </>,
  // Row over row, the upper ones on top.
  'covering:feathers': <>
    <circle cx="18" cy="18" r="17.5" fill={SKIN} />
    {[[-1, 21], [18, 21], [37, 21], [8.5, 12], [27.5, 12], [-1, 3], [18, 3], [37, 3], [8.5, -6], [27.5, -6]].map(([x, y]) => <Feather key={`${x} ${y}`} x={x} y={y} turn={180} length={20} width={17} />)}
  </>,
  // An empty shell from below: the upper half's edge, the lower half with the seams of its bones, joined to it at the sides, and the
  // dark openings where the neck, the legs and the tail come out. From the side it would be high or flat, and both kinds have one.
  'covering:shell': <>
    <path d="M18 1.6 Q28 1.6 31.4 12 Q34 22 29.5 28.5 Q25 34.4 18 34.4 Q11 34.4 6.5 28.5 Q2 22 4.6 12 Q8 1.6 18 1.6Z" fill="#cfcac0" stroke={ink} strokeWidth="1.6" />
    <path d="M18 5 Q26 5 28.6 13.6 Q30.4 22 27 27 Q23.6 31.2 18 31.2 Q12.4 31.2 9 27 Q5.6 22 7.4 13.6 Q10 5 18 5Z" fill={ink} />
    <path d="M12 7.6 Q18 11 24 7.6 Q23 13 30 13.6 V22.8 Q23.6 23.4 24 28 Q18 25.4 12 28 Q12.4 23.4 6 22.8 V13.6 Q13 13 12 7.6Z M18 9.3 V26.7 M6 18.1 H30" fill={SKIN} stroke={ink} strokeWidth="1.4" />
  </>,
  // A few folds and nothing else: true of a frog and of an elephant.
  'covering:skin': <>
    <circle cx="18" cy="18" r="17.5" fill={SKIN} />
    <path d="M2 12 Q9 15.5 17 11 M5 16 Q11 18 16.5 14.5 M17 25.5 Q25 29 34 23 M20 21.5 Q26 23.5 31.5 19.5 M22 30 Q27 31 31 28.5" fill="none" stroke={ink} strokeWidth="1.4" />
  </>,
  // Bands across a back, each a row of plates.
  'covering:armor': <>
    <circle cx="18" cy="18" r="17.5" fill={ink} />
    {[4, 13.5, 23, 32.5].map((y, band) => <path key={y} d={[0, 1, 2, 3, 4, 5].map(i => plate(i * 6.8 - (band % 2 ? 0 : 2.6) + 1, y)).join(' ')} fill="#cfcac0" />)}
  </>,
  // Pointed at the tip, as a feather isn't, and grown in rings. No colour in particular: they are pale on one, dark on another.
  'covering:scales': <>
    <circle cx="18" cy="18" r="17.5" fill={ink} />
    {[[1, 28], [18, 28], [35, 28], [-7.5, 19], [9.5, 19], [26.5, 19], [43.5, 19], [1, 10], [18, 10], [35, 10], [-7.5, 1], [9.5, 1], [26.5, 1], [43.5, 1], [1, -8], [18, -8], [35, -8]].map(([x, y]) => (
      <g key={`${x} ${y}`} transform={`translate(${x} ${y})`} stroke={ink}>
        <path d="M-8.5 -6 V2 Q-7.6 7.4 0 12.4 Q7.6 7.4 8.5 2 V-6Z" fill="#cfcac0" strokeWidth="1.6" />
        <path d="M-5 5 Q-3 7 0 8.9 Q3 7 5 5" fill="none" strokeWidth="1.2" />
      </g>
    ))}
  </>,
  // Out of a coat, as both that have them say: straight and sharp, where hair bends. Pale with a dark edge: one's are white, in dark fur.
  'covering:spines': <>
    <path d="M-6 41 A24 24 0 0 1 42 41Z" fill="#a39b8b" stroke={ink} strokeWidth="1.5" />
    {[[-1.0, 29.1, -58, 11.5], [2.6, 24.8, -43.5, 11.5], [7.1, 21.4, -29.0, 11.5], [12.4, 19.3, -14.5, 11.5], [18.0, 18.6, 0.0, 11.5], [23.6, 19.3, 14.5, 11.5], [28.9, 21.4, 29.0, 11.5], [33.4, 24.8, 43.5, 11.5], [37.0, 29.1, 58.0, 11.5], [8.1, 30.8, -44, 7.6], [12.7, 27.8, -22, 7.6], [18.0, 26.8, 0, 7.6], [23.3, 27.8, 22, 7.6], [27.9, 30.8, 44, 7.6]].map(([x, y, turn, length]) => (
      <path key={`${x} ${y}`} transform={`translate(${x} ${y}) rotate(${turn})`} d={`M-2 0 L0 ${-length} L2 0Z`} fill={paper} stroke={ink} strokeWidth="1.3" />
    ))}
    <path d="M8.4 31.6 q1.2 1.6 -0.4 3 M13.4 30.6 q1.2 1.6 -0.4 3 M18.2 29.4 q1.2 1.6 -0.4 3 M23 30.6 q1.2 1.6 -0.4 3 M28 31.6 q1.2 1.6 -0.4 3 M15.8 33 q1.2 1.4 -0.4 2.6 M20.8 33 q1.2 1.4 -0.4 2.6" fill="none" stroke={ink} strokeWidth="1.3" />
  </>,
  'habitat:caves': <>
    <path d="M-2 31 L2.5 15 L9 6.5 L17 2.5 L27.5 5.5 L33.5 14 L38 31Z" fill="#cfcac0" stroke={ink} strokeWidth="1.5" />
    <path d="M8 31 L9 22 L12 15.5 L17 12.5 L23.5 14 L27 20 L28.5 31Z" fill={ink} />
    <path d="M13.6 13.6 L15 20 L16.8 12.2Z M20.6 12.8 L21.8 17 L23.2 13.6Z" fill="#cfcac0" />
    <path d="M7 14.5 L9.5 11.5 L9 9 M28 10 L30 15 M4.5 24 L6.2 21" fill="none" stroke={ink} strokeWidth="1.3" />
    <path d="M0 31 H36" stroke={ink} strokeWidth="1.5" />
  </>,
  // Where the land ends: sand, the line of surf, the sea beyond. Nothing that grows there and no shell: a coast has many kinds.
  'habitat:marine': <>
    <path d="M-1 8 H37 V37 H-1Z" fill={water} />
    <path d="M-1 8 H37" stroke={ink} strokeWidth="1.5" />
    <path d="M12 12.6 q2.2 -2.2 4.4 0 t4.4 0 M24 16.4 q2.2 -2.2 4.4 0 t4.4 0" fill="none" stroke="#1f5f7e" strokeWidth="1.4" />
    <path d="M-1 12.6 q4.4 -1.4 5 2.4 q4.6 -0.6 4.8 3.2 q4.6 -0.4 4.8 3 q4.8 -0.4 5.2 2.8 q5 -0.6 5.8 2.4 q5 -1 6.4 1.8 q4 -1 6 1 V37 H-1Z" fill={paper} stroke={ink} strokeWidth="1.3" />
    <path d="M-1 17.4 Q5.6 20 9.8 24 T22 30.4 T37 33 V37 H-1Z" fill="#ead9a8" stroke={ink} strokeWidth="1.3" />
    <path d="M3 23.6 h.1 M5.6 28.4 h.1 M10.6 28 h.1 M11.4 32.4 h.1 M16.4 31.4 h.1 M20.6 33.6 h.1" stroke="#76591a" strokeWidth="1.8" />
  </>,
  // The marker stands on the land: it is what is asked, not the shore. The water is on the left, clear of the answer's sign.
  'system:terrestrial': <g transform="matrix(-1 0 0 1 36 0)">
    <path d="M22 26 H37 V37 H20Z" fill="#d3e8f1" />
    <path d="M23.5 26 q2.2 -2.2 4.4 0 t4.4 0 t4.4 0 t4.4 0 M27.5 31 q2.2 -2.2 4.4 0 t4.4 0" fill="none" stroke="#2f7596" strokeWidth="1.3" />
    <path d="M-1 20.5 H18.5 Q22.5 20.5 24 26.5 Q25.5 32 31 37 H-1Z" fill="#8a6a45" stroke={ink} strokeWidth="1.6" />
    <Marker x={13} y={18.5} />
  </g>,
  // The same marker, by a wave that breaks: small waves alone are fresh water's. Not the open sea: the one that has it keeps to the coast.
  'system:marine': <>
    <path d="M-1 19 H37 V37 H-1Z" fill={water} />
    <path d="M23 19 H37" stroke={ink} strokeWidth="1.5" />
    <path d="M-1 12 Q6 3.4 14 4.6 Q22 6 22.4 12.6 Q22 16.4 18.4 16 Q15.6 15 17.2 12.4 Q12.4 11.4 11.6 17 Q11.4 24 23 27 H-1Z" fill={water} />
    <path d="M-1 12 Q6 3.4 14 4.6 Q22 6 22.4 12.6 Q22 16.4 18.4 16 Q15.6 15 17.2 12.4 Q12.4 11.4 11.6 17 Q11.4 24 23 27" fill="none" stroke={ink} strokeWidth="1.6" />
    <path d="M1.4 16.4 Q5.6 9.4 11.4 9 M2.4 23.4 Q4 16.6 7.4 14.4" fill="none" stroke="#1f5f7e" strokeWidth="1.4" />
    <path d="M-1 31.6 q3 -3.4 6 0 t6 0 t6 0 t6 0 t6 0 t6 0" fill="none" stroke="#1f5f7e" strokeWidth="1.6" />
    <Marker x={27.4} y={25} />
  </>,
  'diet:plants': <Sprig />,
  // Not only insects: "bugs and other small animals without backbones".
  'diet:insects': <>
    <path d="M8.5 9.5 L4.5 7 M7.5 14 H3 M8.5 18.5 L4.8 21.5 M17.5 9.5 L21.5 7 M18.5 14 H23 M17.5 18.5 L21.2 21.5 M11 5 L9 2.4 M15 5 L17 2.4" fill="none" stroke={ink} strokeWidth="1.5" />
    <circle cx="13" cy="6.5" r="3" fill={ink} />
    <path d="M13 8 Q19 8.5 19 15 Q18.5 22 13 22.5 Q7.5 22 7 15 Q7 8.5 13 8Z" fill="#cfcac0" stroke={ink} strokeWidth="1.6" />
    <path d="M13 8 V22.5 M8.2 11.2 H17.8" stroke={ink} strokeWidth="1.4" />
    <path d={WORM} fill="none" stroke={ink} strokeWidth="5.6" />
    <path d={WORM} fill="none" stroke="#dfa99a" strokeWidth="2.8" />
  </>,
  'diet:meat': <Meat />,
  // A bug too: it is what many of them eat besides plants.
  'diet:mixed': <>
    <g transform="translate(-4.6 3.6) scale(.8)"><Sprig line={1.7} /></g>
    <g transform="translate(13.4 2.2) scale(.5)"><Meat line={2.6} /></g>
    <path d="M20 22.5 L17.6 21 M19.6 25.5 H16.8 M20 28 L17.8 29.8 M26 22.5 L28.4 21 M26.4 25.5 H29.2 M26 28 L28.2 29.8" stroke={ink} strokeWidth="1.2" />
    <circle cx="23" cy="20.6" r="1.8" fill={ink} />
    <ellipse cx="23" cy="25.6" rx="3.6" ry="4.4" fill="#cfcac0" stroke={ink} strokeWidth="1.3" />
    <path d="M23 21.4 V30" stroke={ink} strokeWidth="1.2" />
  </>,
  'activity:day': <>
    <path d={rays(18, 13.5, 8.2, 11, 36, 0, 324)} stroke={ink} strokeWidth="1.6" />
    <circle cx="18" cy="13.5" r="5.8" fill={SUN} stroke={ink} strokeWidth="1.6" />
    <path d="M-2 28.5 H38 V38 H-2Z" fill="#cfcac0" stroke={ink} strokeWidth="1.6" />
  </>,
  'activity:night': <>
    <path d="M-1 -1 H37 V37 H-1Z" fill={ink} />
    <path d="M20.5 5.4 A8.4 8.4 0 1 0 25.6 18.6 A7.4 7.4 0 0 1 20.5 5.4Z" fill={paper} />
    <path d="M28 9 h.1 M31.4 16.4 h.1 M7 7.6 h.1 M5.4 18.6 h.1 M24.4 4.6 h.1" stroke={paper} strokeWidth="2" />
    <path d="M-2 28.5 H38 V38 H-2Z" fill="#cfcac0" stroke={ink} strokeWidth="1.6" />
  </>,
  'activity:twilight': <>
    <path d={rays(18, 24, 11.6, 15, 30, 180, 360)} stroke={ink} strokeWidth="1.6" />
    <path d="M9 24 A9 9 0 0 1 27 24Z" fill={SUN} />
    <path d="M9 24 A9 9 0 0 1 27 24" fill="none" stroke={ink} strokeWidth="1.6" />
    <path d="M-2 24 H38 V38 H-2Z" fill="#cfcac0" stroke={ink} strokeWidth="1.6" />
  </>,
  // One disc in a sky that is half day, half night.
  'activity:any': <>
    <path d="M18 -1 H37 V37 H18Z" fill={ink} />
    <path d={rays(18, 18, 11, 14.2, 36, 108, 252)} stroke={ink} strokeWidth="1.6" />
    <path d="M18 9.5 A8.5 8.5 0 0 0 18 26.5Z" fill={SUN} stroke={ink} strokeWidth="1.6" />
    <path d="M18 9.5 A8.5 8.5 0 0 1 18 26.5 Q23 18 18 9.5Z" fill={paper} />
    <path d="M28.5 10 h.1 M31.5 17 h.1 M26 28 h.1 M24 5.5 h.1" stroke={paper} strokeWidth="2" />
  </>,
  // A piece of ground, and a dot for each that lives there. Not a round one: with two dots it is a snout.
  'social:alone': <>
    <path d={PATCH} fill={SKIN} stroke={ink} strokeWidth="1.5" />
    <circle cx="19" cy="17.5" r="3.4" fill={ink} />
  </>,
  'social:pairs': <>
    <path d={PATCH} fill={SKIN} stroke={ink} strokeWidth="1.5" />
    <circle cx="16.2" cy="20.6" r="3.4" fill={ink} />
    <circle cx="21.4" cy="14.4" r="3.4" fill={ink} />
  </>,
  'social:groups': <>
    <path d={PATCH} fill={SKIN} stroke={ink} strokeWidth="1.5" />
    {dots([[11, 16.4], [16.6, 11.4], [17.6, 18], [23.4, 14], [12.8, 23], [25.4, 20.4], [20, 24.6]], 2.5)}
  </>,
  // The marker is up in the crown: it is where they live, not the tree, that is asked.
  'trees:yes': <>
    <path d="M15.5 36 V22 H20.5 V36Z" fill="#8a6a45" stroke={ink} strokeWidth="1.5" />
    <path d="M10 25.5 Q3 25 3.6 18.5 Q2.6 12.5 8.5 10.6 Q10.5 3 18 3.2 Q25.5 3 27.5 10.6 Q33.4 12.5 32.4 18.5 Q33 25 26 25.5Z" fill="#b5d19b" stroke={ink} strokeWidth="1.6" />
    <Marker x={18} y={21.5} />
  </>,
  // A parent and its young, beside it: under it they are a paw. The second of "1 or 2" is only an edge.
  'young:one': <>
    <circle cx="11.5" cy="18" r="7" fill={ink} />
    <circle cx="25.2" cy="12.6" r="3.5" fill={ink} />
    <circle cx="25.2" cy="23.4" r="3.4" fill="none" stroke={ink} strokeWidth="1.4" strokeDasharray="2.1 1.46" strokeLinecap="butt" />
  </>,
  'young:few': <>
    <circle cx="10" cy="18" r="6.6" fill={ink} />
    {dots([[21, 8.4], [28.6, 12.6], [21.6, 17.4], [29.4, 21.4], [21.4, 26.6]], 2.6)}
  </>,
  'young:many': <>
    <circle cx="9" cy="18" r="6" fill={ink} />
    {dots([[17.5, 6.5], [22.3, 5.2], [26.8, 8.2], [20.6, 10.2], [30.4, 12.4], [25, 12.8], [19.6, 14.8], [28.8, 17.2], [23.6, 17.8], [33, 17.6], [19.2, 20.4], [27.4, 22], [31.6, 23.2], [23, 24.2], [18.2, 26], [27.4, 27], [22.2, 29], [17.2, 30.8]], 1.6)}
  </>,
  'birth:eggs': <path d="M18 4.4 C24 4.4 28.4 13 28.4 20 C28.4 27 24 31.4 18 31.4 C12 31.4 7.6 27 7.6 20 C7.6 13 12 4.4 18 4.4Z" fill={SKIN} stroke={ink} strokeWidth="1.7" />,
  // Carried inside the parent, whose outline says no more than a head, a body and legs.
  'birth:live': <g transform="translate(1 1.2) scale(.92)">
    <path d={BODY} fill={SKIN} stroke={ink} strokeWidth="1.8" />
    <path transform="translate(8.8 11.4) scale(.38)" d={BODY} fill={ink} />
  </g>,
  // The sheets under it are the years gone by.
  'lifespan:medium': <Calendar years="5–20" under={1} />,
  'lifespan:long': <Calendar years="20+" under={2} />,
};

/** A calendar's sheet with the years on it. `under`: how many lie below. */
function Calendar({ years, under }: { years: string; under: 1 | 2 }) {
  return <>
    {under > 1 && <path d="M12 11.4 H30 V29 H12Z" fill={SKIN} stroke={ink} strokeWidth="1.3" />}
    <path d="M9.4 9.4 H27.6 V27 H9.4Z" fill={SKIN} stroke={ink} strokeWidth="1.3" />
    <path d="M5.8 7.4 H25.2 V25 H5.8Z" fill={paper} stroke={ink} strokeWidth="1.5" />
    <path d="M5.8 7.4 H25.2 V11.4 H5.8Z" fill={ink} />
    <path d="M10.6 5.2 V8.6 M20.4 5.2 V8.6" stroke={ink} strokeWidth="2.8" />
    <text x="15.5" y={years.length > 3 ? 21.2 : 21.8} textAnchor="middle" fontSize={years.length > 3 ? 7.4 : 9.8} fontWeight="700" fill={ink}>{years}</text>
  </>;
}

/** Where they live, its point at (x, y). */
function Marker({ x, y }: { x: number; y: number }) {
  return <>
    <path d={`M${x} ${y} L${x - 4.3} ${y - 7} A5 5 0 1 1 ${x + 4.3} ${y - 7}Z`} fill={ink} />
    <circle cx={x} cy={y - 9.5} r="1.9" fill={paper} />
  </>;
}

/** A stem with leaves on both sides. `line`: thicker where it is drawn smaller, as the meat's. */
function Sprig({ line = 1.5 }: { line?: number }) {
  const leaf = (x: number, y: number, turn: number) => <path key={`${x} ${y} ${turn}`} transform={`translate(${x} ${y}) rotate(${turn})`} d="M0 0 Q-5 -5 0 -12 Q5 -5 0 0Z M0 0 V-7" />;
  return (
    <g fill="#a3c585" stroke={ink} strokeWidth={line}>
      <path d="M18 34 Q17 24 18 13" fill="none" strokeWidth="1.8" />
      {[leaf(17.6, 28, -62), leaf(17.6, 25, 62), leaf(17.7, 20.5, -52), leaf(17.7, 17.5, 52), leaf(18, 14.5, 0)]}
    </g>
  );
}

/** Meat on a bone. */
function Meat({ line = 1.7 }: { line?: number }) {
  return (
    <g transform="translate(1.6 -.4) scale(.94)" stroke={ink} strokeWidth={line}>
      <path d="M15 17.5 L7.5 25 Q3.6 24 3.4 27.2 Q3.6 29.6 6.2 29.4 Q6.2 32.2 8.6 32.2 Q11.8 32 10.8 28.2 L18.3 20.8Z" fill={paper} />
      <path d="M12 24 Q9.4 14.6 16.6 8 Q24.4 1.8 30.4 6.6 Q35 13 28.4 20 Q21.6 26.6 12 24Z" fill="#dd8b78" />
      <path d="M17.6 13.4 Q20 9.8 24 8.8" fill="none" stroke={paper} />
    </g>
  );
}

/** Lines out from (x, y), one every `step` degrees between two angles: 0 is right, then clockwise. */
function rays(x: number, y: number, near: number, far: number, step: number, first: number, last: number): string {
  return Array.from({ length: (last - first) / step + 1 }, (_, i) => {
    const angle = (first + i * step) * Math.PI / 180, at = (r: number) => `${(x + r * Math.cos(angle)).toFixed(2)} ${(y + r * Math.sin(angle)).toFixed(2)}`;
    return `M${at(near)} L${at(far)}`;
  }).join(' ');
}

/** One feather, its quill at (x, y), pointing up and then turned: also a crest's. Round at the tip, as a leaf isn't. */
export function Feather({ x, y, turn, length, width }: { x: number; y: number; turn: number; length: number; width: number }) {
  const w = width / 2, up = (part: number) => (-length * part).toFixed(2), out = (part: number) => (w * part).toFixed(2);
  const barbs = [0.36, 0.53, 0.7].map(at => `M-${out(0.62)} ${up(at + 0.14)} L0 ${up(at)} L${out(0.62)} ${up(at + 0.14)}`).join(' ');
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} stroke={ink}>
      <path d={`M0 ${up(0.2)} C-${out(0.8)} ${up(0.25)} -${out(1)} ${up(0.45)} -${out(1)} ${up(0.68)} C-${out(1)} ${up(0.92)} -${out(0.5)} ${up(1)} 0 ${up(1)} C${out(0.5)} ${up(1)} ${out(1)} ${up(0.92)} ${out(1)} ${up(0.68)} C${out(1)} ${up(0.45)} ${out(0.8)} ${up(0.25)} 0 ${up(0.2)}Z`} fill={paper} strokeWidth="1.5" />
      <path d={`M0 0 V${up(0.86)} ${barbs}`} fill="none" strokeWidth="1.2" />
    </g>
  );
}

/** A bony plate, its middle at x, in a band that arches over y. */
function plate(x: number, y: number): string {
  const at = (dx: number, dy: number) => `${(x + dx).toFixed(2)} ${(y + dy + ((x + dx - 18) / 9) ** 2).toFixed(2)}`;
  return `M${at(-1.8, -3.8)} L${at(1.8, -3.8)} Q${at(2.7, -3.8)} ${at(2.7, -2.6)} L${at(2.7, 2.6)} Q${at(2.7, 3.8)} ${at(1.8, 3.8)} L${at(-1.8, 3.8)} Q${at(-2.7, 3.8)} ${at(-2.7, 2.6)} L${at(-2.7, -2.6)} Q${at(-2.7, -3.8)} ${at(-1.8, -3.8)}Z`;
}

function repeat(from: number, to: number, step: number, draw: (at: number, i: number) => string): string {
  return Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => draw(from + i * step, i)).join(' ');
}

// ---- One mark each, standing on (x, y) ----

const waves = (x: number, y: number, count: number, k: number) => `M${x} ${y} ${`q${3 * k} ${-3.6 * k} ${6 * k} 0 t${6 * k} 0 `.repeat(count)}`;
const tuft = (x: number, y: number, k: number) => `M${x} ${y} l${-3 * k} ${-6 * k} M${x} ${y} v${-8 * k} M${x} ${y} l${3 * k} ${-6 * k}`;
const wideTree = (x: number, y: number, k: number) => `M${x} ${y} v${-11 * k} M${x} ${y - 7 * k} l${-4 * k} ${-4 * k} M${x} ${y - 7 * k} l${4 * k} ${-4 * k} M${x - 6 * k} ${y - 10.5 * k} a${5 * k} ${5 * k} 0 0 1 ${-2.5 * k} ${-9 * k} a${7 * k} ${6 * k} 0 0 1 ${11 * k} ${-3.5 * k} a${6.5 * k} ${6.5 * k} 0 0 1 ${5 * k} ${12.5 * k}z`;
/** A dome of small leaves on several stems. */
const bush = (x: number, y: number, k: number) => `M${x - 9 * k} ${y - 3 * k} ${[[-1.5, -3.5], [1.5, -3.5], [4, -2.5], [5, -0.8], [5, 0.8], [4, 2.5], [1.5, 3.5], [-1.5, 3.5]].map(([dx, dy]) => `a${2.7 * k} ${2.7 * k} 0 0 1 ${dx * k} ${dy * k}`).join(' ')}z M${x} ${y} v${-8 * k} M${x} ${y} l${-5 * k} ${-6.5 * k} M${x} ${y} l${5 * k} ${-6.5 * k}`;
/** A pebble. */
const stone = (x: number, y: number, k: number) => `M${x - 3.2 * k} ${y} l${1.4 * k} ${-2.2 * k} l${3.2 * k} ${-0.4 * k} l${1.8 * k} ${2.2 * k} l${-2 * k} ${1.4 * k} l${-3.2 * k} ${0.1 * k}z`;
const reeds = (x: number, y: number, k: number) => [[-5, 11], [2, 15]].map(([dx, h]) => `M${x + dx * k} ${y} v${-h * k} m${-1.5 * k} 0 v${-4 * k} q${1.5 * k} ${-2 * k} ${3 * k} 0 v${4 * k}z`).join(' ') + ` M${x + 4 * k} ${y} q${1 * k} ${-9 * k} ${6 * k} ${-12 * k} M${x - 7 * k} ${y} q${-1 * k} ${-6 * k} ${-4 * k} ${-8 * k}`;
const boulder = (x: number, y: number, k: number) => `M${x - 15 * k} ${y} l${2 * k} ${-13 * k} l${9 * k} ${-9 * k} l${12 * k} ${3 * k} l${7 * k} ${12 * k} l${-3 * k} ${7 * k}z M${x - 4 * k} ${y - 22 * k} l${3 * k} ${10 * k} l${-6 * k} ${5 * k} M${x - 1 * k} ${y - 12 * k} l${9 * k} ${-1 * k}`;
