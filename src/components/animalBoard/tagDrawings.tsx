// What the questions' pictures draw: marks only, which CluePicture.tsx frames and colours by the camera's answer. SVG only,
// in literal colours on light paper.
import type { Ground } from '@/clueGame/roundPanel';
import { PAINT } from './RegionMap';

/** A question's card, in units. */
export const W = 120, H = 90;

/** The grounds' marks. `k`: how much larger than in the full-size card. */
export const GROUND_LINES: Record<Ground, { fill: string; line: string; d: (k: number) => string }> = {
  freshwater: { fill: PAINT.water, line: '#2f7596', d: k => repeat(10 * k, H, 11 * k, y => `M-4 ${y} ${`q${3 * k} ${-3.6 * k} ${6 * k} 0 t${6 * k} 0 `.repeat(Math.ceil(W / (12 * k)) + 1)}`) },
  grassland: { fill: '#a9c47a', line: '#40602f', d: k => repeat(14 * k, H, 13 * k, (y, row) => repeat((row % 2 ? 4 : 11) * k, W, 14 * k, x => `M${x} ${y} l${-3 * k} ${-6 * k} M${x} ${y} v${-8 * k} M${x} ${y} l${3 * k} ${-6 * k}`)) },
};

function repeat(from: number, to: number, step: number, draw: (at: number, i: number) => string): string {
  return Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => draw(from + i * step, i)).join(' ');
}
