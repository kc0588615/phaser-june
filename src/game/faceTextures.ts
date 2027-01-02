// Each round, a clue gem's color shows its question's face (clueFaces.ts) on the gem's own shape, so a match reads as the
// clue it fills. The gem icons are blank shapes.
import Phaser from 'phaser';
import { gemTexture, type GemType } from './constants';
import { EMOJI_FONT, FACE_EDGE, FACE_EDGE_SHADOWS, FACE_INK, FACE_SQUARE, FACE_Y, LETTER_FONT, faceMarks, type FaceMark } from './faceGlyphs';

/** A lone emoji's font size on the 128 px icon. */
const FACE_PX = 56;

export const faceTexture = (gem: GemType, face: string): string => `face_${gem}_${[...face].map(c => c.codePointAt(0)!.toString(16)).join('-') || 'plain'}`;

/** A mark as the gem shows it: letters in ink, an emoji with room round it for its edge. */
function markText(scene: Phaser.Scene, { text, letters, size }: FaceMark): Phaser.GameObjects.Text {
    const fontSize = FACE_PX * size, room = Math.ceil(Math.max(...FACE_EDGE_SHADOWS.map(({ x }) => x)) * fontSize) + 1;
    return scene.make.text({
        text,
        style: letters
            ? { fontFamily: LETTER_FONT, fontStyle: 'bold', fontSize, color: FACE_INK }
            : { fontFamily: EMOJI_FONT, fontSize, color: FACE_EDGE, padding: { x: room, y: room } },
    }, false);
}

/** Draws a mark with its middle at (x, y); an emoji once for each shadow of its edge. */
function drawMark(scene: Phaser.Scene, texture: Phaser.Textures.DynamicTexture, mark: FaceMark, x: number, y: number): void {
    const text = markText(scene, mark), left = Math.round(x - text.width / 2), top = Math.round(y - text.height / 2);
    const fontSize = FACE_PX * mark.size;
    for (const shadow of mark.letters ? [null] : FACE_EDGE_SHADOWS) {
        if (shadow) text.setShadow(shadow.x * fontSize, shadow.y * fontSize, FACE_EDGE, 0, false, true);
        texture.draw(text, left, top);
        texture.render(); // now: the next shadow changes the text
    }
    text.destroy();
}

/** Textures for this round's faces (an empty face: the shape alone); returns gem color -> texture key. */
export function makeFaceTextures(scene: Phaser.Scene, faces: Partial<Record<GemType, string>>): Map<GemType, string> {
    const keys = new Map<GemType, string>();
    for (const [gem, face] of Object.entries(faces) as Array<[GemType, string]>) {
        const key = faceTexture(gem, face);
        keys.set(gem, key);
        if (scene.textures.exists(key) || !scene.textures.exists(gemTexture(gem))) continue;
        const texture = scene.textures.addDynamicTexture(key, 128, 128);
        if (!texture) continue;
        texture.stamp(gemTexture(gem), undefined, 64, 64);
        if (face) {
            const square = FACE_PX * FACE_SQUARE;
            for (const mark of faceMarks(face)) drawMark(scene, texture, mark, 64 + mark.x * square, (FACE_Y[gem] ?? 64) + mark.y * square);
        } else texture.render();
    }
    return keys;
}
