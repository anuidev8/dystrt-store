/* eslint-disable @next/next/no-img-element -- small pre-sized cutouts */
import type { Piece } from "@/lib/pieces";

/** Small picture of a piece, for the rail, the bag and the order summary. */
export function Thumb({ piece }: { piece: Piece }) {
  return <div className={piece.art ? "tee" : "photo"}><img src={piece.art ? `/lab/rail_${piece.art}_${piece.cloth}.webp` : piece.photo} alt="" /></div>;
}
