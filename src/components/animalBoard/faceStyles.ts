// Where a face's marks (faceMarks) stand in CSS, in a positioned box whose font size is a lone emoji's. Plain styles, because
// the flying gem (useShownOrders.ts) is made without React.
import type { CSSProperties } from 'react';
import { EMOJI_FONT, FACE_EDGE, FACE_EDGE_SHADOWS, FACE_INK, FACE_SQUARE, FACE_Y, LETTER_FONT, faceMarks, type FaceMark } from '@/game/faceGlyphs';
import type { GemType } from '@/game/constants';

interface PlacedMark { text: string; style: CSSProperties }

/** The face's middle at half the box's width and `middle` of its height. */
function placed({ size, x, y }: FaceMark, middle: string): CSSProperties {
  const from = (at: string, part: number) => `calc(${at} + ${(part * FACE_SQUARE) / size}em)`;
  return { position: 'absolute', left: from('50%', x), top: from(middle, y), transform: 'translate(-50%, -50%)', fontSize: `${size}em`, lineHeight: '1', whiteSpace: 'nowrap' };
}

const EDGE = FACE_EDGE_SHADOWS.map(({ x, y }) => `${x.toFixed(3)}em ${y.toFixed(3)}em ${FACE_EDGE}`).join(', ');
const LETTERS: CSSProperties = { fontFamily: LETTER_FONT, fontWeight: 'bold', color: FACE_INK };
const EMOJI: CSSProperties = { fontFamily: EMOJI_FONT, textShadow: EDGE };

/** In the text's own ink, in a square box. */
export const marksInText = (face: string): PlacedMark[] => faceMarks(face).map(mark => ({ text: mark.text, style: placed(mark, '50%') }));

/** Over the gem that fills the box, as the board draws it (src/game/faceTextures.ts). */
export const marksOnGem = (gem: GemType, face: string): PlacedMark[] => faceMarks(face).map(mark => ({
  text: mark.text,
  style: { ...placed(mark, `${((FACE_Y[gem] ?? 64) / 128) * 100}%`), ...(mark.letters ? LETTERS : EMOJI) },
}));
