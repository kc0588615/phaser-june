// A question's face (clueFaces.ts) on the screen: on its gem, as the board draws it, or inside text.
import { FACE_SQUARE, faceMarks } from '@/game/faceGlyphs';
import type { GemType } from '@/game/constants';
import { GemIcon } from '@/components/clueGame/GemIcon';
import { marksInText, marksOnGem } from './faceStyles';

/** An empty face: the gem alone. */
export function FaceIcon({ gem, face, className = 'h-7 w-7' }: { gem: GemType; face: string; className?: string }) {
  return (
    <span className={`relative inline-block shrink-0 ${className}`} aria-hidden="true">
      <GemIcon gem={gem} className="h-full w-full" />
      {face && <span className="absolute inset-0 text-[0.95em]">{marksOnGem(gem, face).map(({ text, style }, i) => <span key={i} style={style}>{text}</span>)}</span>}
    </span>
  );
}

/** In the text's own ink, as wide as one emoji at most, and never on two lines. */
export function Face({ face }: { face: string }) {
  const [first, second] = faceMarks(face);
  if (!second) return <span className={`whitespace-nowrap ${first.letters ? 'font-heavy' : ''}`}>{face}</span>;
  return (
    <span className="relative inline-block align-[-0.3em]" style={{ width: `${FACE_SQUARE}em`, height: `${FACE_SQUARE}em` }}>
      {marksInText(face).map(({ text, style }, i) => <span key={i} style={style}>{text}</span>)}
    </span>
  );
}
