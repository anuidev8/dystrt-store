import type { CartLine } from "./types";
import type { Cloth } from "./spin";

/** Tees with artwork in data/lab.json, by product handle. */
export const TEES: Record<string, string> = {
  "distort-the-expected-tee": "distort", "portrait-in-static-tee": "portrait", "thorn-and-bloom-tee": "thorn", "find-your-signal-tee": "signal",
  "gothic-wordmark-tee": "gothic", "still-here-tee": "still", "signature-wordmark-tee": "signature",
};
export const isWhite = (art: string) => ["portrait", "gothic", "signature"].includes(art);
/** Pieces with a cutout in public/lab/photo_<handle>.webp, made by design/v2/tools/store_photos.py. */
const CUTOUTS = ["time-orbit-tee", "club-zip-hoodie", "not-invisible-tee", "no-signal-bar-tee", "keep-your-signal-tee", "born-in-static-tee", "stay-underground-hoodie", "no-gods-no-signal-hoodie", "no-one-understands-the-signal-tee"];

/** Something the fitting room can show: a tee on a character (art) or a photo of the piece. */
export type Piece = { id: string; title: string; cloth: Cloth; art?: string; photo?: string };

export function toPiece(l: Pick<CartLine, "handle" | "title" | "variant" | "image">): Piece {
  const art = TEES[l.handle];
  const white = /white/i.test(l.variant) || (!/black/i.test(l.variant) && art !== undefined && isWhite(art));
  const cloth = white ? "w" : "k";
  return art ? { id: art + cloth, title: l.title, cloth, art } : { id: l.handle, title: l.title, cloth, photo: CUTOUTS.includes(l.handle) ? `/lab/photo_${l.handle}.webp` : l.image?.url };
}
/** One of each piece, whatever the sizes. */
export const toPieces = (lines: CartLine[]) => [...new Map(lines.map(toPiece).map((p) => [p.id, p])).values()];
