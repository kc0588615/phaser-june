// How a question's face (clueFaces.ts) is drawn: its parts, its ink, and where it sits on each gem's 128 px icon (the middle
// of the shape, lower on the triangle). Shared by the board (faceTextures.ts), the gems on the screen (FaceIcon, the flying
// gem) and a face inside text (Face), so all of them match.
import type { GemType } from './constants';

export const FACE_Y: Partial<Record<GemType, number>> = { orange: 62, yellow: 77, green: 60, blue: 60, black: 63 };

export const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
/** The emoji font draws its own digits, too wide for a gem. */
export const LETTER_FONT = 'sans-serif';

/** On a gem: letters in this ink, and a thin edge in this one round an emoji. The e2e checks the ink on every gem's colours (drawings.mjs) and the edge as drawn (gemFaces.mjs). */
export const FACE_INK = '#000000';
export const FACE_EDGE = '#383329';
/** The edge: the emoji's shadow, moved by each of these, in em of the emoji. Solid, because a blurred one is too faint at 19 px. */
const EDGE_WIDTH = 0.07;
export const FACE_EDGE_SHADOWS = Array.from({ length: 8 }, (_, i) => ({ x: EDGE_WIDTH * Math.cos(i * Math.PI / 4), y: EDGE_WIDTH * Math.sin(i * Math.PI / 4) }));

/** The side of a face's square, in em of a lone emoji: as wide as the emoji. */
export const FACE_SQUARE = 1.25;

export interface FaceMark {
  text: string;
  letters: boolean;
  /** Of a lone emoji's font size. */
  size: number;
  /** Its middle, from the middle of the face's square, in parts of the square. */
  x: number;
  y: number;
}

/** A face's marks, back to front. Two emoji overlap in the room of one, clear of a row toy's arrows. */
export function faceMarks(face: string): FaceMark[] {
  const emoji = face.match(/\p{Extended_Pictographic}\uFE0F?/gu) ?? [];
  if (emoji.length === 2) return [
    { text: emoji[0], letters: false, size: 0.7, x: -0.14, y: -0.11 },
    { text: emoji[1], letters: false, size: 0.66, x: 0.14, y: 0.11 },
  ];
  const letters = emoji.length === 0;
  return [{ text: face, letters, size: letters ? 0.85 : 1, x: 0, y: 0 }];
}
