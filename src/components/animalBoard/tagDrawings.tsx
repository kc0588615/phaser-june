// What the questions' pictures draw: marks only, which CluePicture.tsx frames and colours by the camera's answer. SVG only,
// in literal colours on light paper.
import type { ReactNode } from 'react';
import type { DrawnTag, Ground } from '@/clueGame/roundPanel';
import { PAINT } from './RegionMap';

const { ink, paper, water } = PAINT;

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

/** The drawing of each other tag that has one, in a round of 36 units, as the signs' (signDrawings.tsx). */
export const TAG_DRAWINGS: Record<DrawnTag, ReactNode> = {
  'habitat:caves': <>
    <path d="M-2 31 L2.5 15 L9 6.5 L17 2.5 L27.5 5.5 L33.5 14 L38 31Z" fill="#cfcac0" stroke={ink} strokeWidth="1.5" />
    <path d="M8 31 L9 22 L12 15.5 L17 12.5 L23.5 14 L27 20 L28.5 31Z" fill={ink} />
    <path d="M13.6 13.6 L15 20 L16.8 12.2Z M20.6 12.8 L21.8 17 L23.2 13.6Z" fill="#cfcac0" />
    <path d="M7 14.5 L9.5 11.5 L9 9 M28 10 L30 15 M4.5 24 L6.2 21" fill="none" stroke={ink} strokeWidth="1.3" />
    <path d="M0 31 H36" stroke={ink} strokeWidth="1.5" />
  </>,
  // The marker stands on the land: it is what is asked, not the shore. The water is on the left, clear of the answer's sign.
  'system:terrestrial': <g transform="matrix(-1 0 0 1 36 0)">
    <path d="M22 26 H37 V37 H20Z" fill="#d3e8f1" />
    <path d="M23.5 26 q2.2 -2.2 4.4 0 t4.4 0 t4.4 0 t4.4 0 M27.5 31 q2.2 -2.2 4.4 0 t4.4 0" fill="none" stroke="#2f7596" strokeWidth="1.3" />
    <path d="M-1 20.5 H18.5 Q22.5 20.5 24 26.5 Q25.5 32 31 37 H-1Z" fill="#8a6a45" stroke={ink} strokeWidth="1.6" />
    <path d="M13 18.5 L8.7 11.5 A5 5 0 1 1 17.3 11.5Z" fill={ink} />
    <circle cx="13" cy="9" r="1.9" fill={paper} />
  </g>,
};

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
