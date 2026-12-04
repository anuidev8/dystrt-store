import lab from "@/data/lab.json";

/** 360 turn. Frames 0-24 run from the front (0°) to the back (180°); the other half is the same frames mirrored.
 *  The frames after those are the look over the shoulder that leads into the still photo. */
export type Cloth = "k" | "w";
export type Print = { src: string; k?: string; x: number; y: number; w: number; r: number };
type Frame = [deg: number, centre: number, half: number, top: number];
const turns = (lab as unknown as { spin: Record<string, Frame[]> }).spin;
const prints = lab.prints as Record<string, Record<"b" | "f", Print[]>>;
const bodies = lab.bodies as Record<string, { cx: number; top: number; u: number; sx: number }>;

const W = 720, H = 960, BACK = 24, STRIPS = 32;
const SCALE = W / 896; // frame pixels per photo pixel
const LIFT = 4; // the frames are cut 4px lower than the photos
export const url = (n: string) => `/lab/${n}.webp`;
export const canSpin = (who: string, cloth: Cloth) => `${who}_${cloth}` in turns;
export const lookFrames = (who: string, cloth: Cloth) => turns[`${who}_${cloth}`].length - BACK - 1;

const cache = new Map<string, Promise<HTMLImageElement>>();
const done = new Map<string, HTMLImageElement>();
function load(name: string) {
  let p = cache.get(name);
  if (!p) {
    const im = new Image();
    im.fetchPriority = "low";
    im.src = url(name);
    p = im.decode().then(() => { done.set(name, im); return im; });
    p.catch(() => cache.delete(name));
    cache.set(name, p);
  }
  return p;
}
const frameName = (who: string, cloth: Cloth, i: number) => `spin/${who}_${cloth}${String(i).padStart(2, "0")}`;
const printName = (l: Print, cloth: Cloth) => (cloth === "k" && l.k) || l.src;
function names(who: string, cloth: Cloth, art: string) {
  return [`spin/${who}_${cloth}_m`, ...turns[`${who}_${cloth}`].map((_, i) => frameName(who, cloth, i)), ...[...prints[art].b, ...prints[art].f].map((l) => printName(l, cloth))];
}
export const preload = (who: string, cloth: Cloth, art: string) => Promise.all(names(who, cloth, art).map(load));
export const isReady = (who: string, cloth: Cloth, art: string) => names(who, cloth, art).every((n) => done.has(n));

let layer: HTMLCanvasElement | undefined;

/** Draws frame `i`, with the real prints wrapped around the torso one narrow strip at a time. */
export function drawFrame(canvas: HTMLCanvasElement, who: string, cloth: Cloth, art: string, i: number, flip = false) {
  const ctx = canvas.getContext("2d"), body = done.get(frameName(who, cloth, i)), mask = done.get(`spin/${who}_${cloth}_m`);
  if (!layer) { layer = document.createElement("canvas"); layer.width = W; layer.height = H; }
  const ink = layer.getContext("2d");
  if (!ctx || !ink || !body || !mask) return;

  const turn = turns[`${who}_${cloth}`], [deg, centre, , top] = turn[i];
  const sin = Math.sin((deg * Math.PI) / 180), cos = Math.cos((deg * Math.PI) / 180);
  const side = cos >= 0 ? "f" : "b", at = bodies[`${who}_${side}`], rest = turn[side === "f" ? 0 : turn.length - 1];
  // Line the print up with where it sits on the still photo, then follow the torso.
  const u = at.u * SCALE, half = u * 0.56, depth = u * 0.28, toward = side === "f" ? -1 : 1;
  const cx = centre + (at.cx * SCALE - rest[1]) * Math.abs(cos), y0 = at.top * SCALE - LIFT + top - rest[3];
  const across = (q: number) => q * Math.abs(cos) + toward * depth * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(q) / half), 2.8)), 1 / 2.8) * sin;

  ink.globalCompositeOperation = "source-over";
  ink.clearRect(0, 0, W, H);
  if (Math.abs(cos) > 0.06) for (const l of prints[art][side]) {
    const im = done.get(printName(l, cloth));
    if (!im) continue;
    // Edges of the strips on screen, left to right, with where each one reads from the artwork.
    const w = l.w * u, edges: { x: number; from: number }[] = [];
    for (let j = 0; j <= STRIPS; j++) {
      const q = l.x * u - w / 2 + (w * j) / STRIPS;
      edges.push({ x: cx + across(flip ? -q : q), from: (j / STRIPS) * im.naturalWidth });
    }
    if (flip) edges.reverse();
    // One whole pixel column at a time, so the strips never overlap or leave gaps.
    for (let j = 0; j < STRIPS; j++) {
      const a = edges[j], b = edges[j + 1];
      if (b.x <= a.x) continue;
      for (let x = Math.ceil(a.x); x < b.x; x++) {
        const per = (b.from - a.from) / (b.x - a.x), from = a.from + (x - a.x) * per, wide = Math.max(1, Math.abs(per));
        ink.drawImage(im, Math.min(im.naturalWidth - wide, Math.max(0, per < 0 ? from - wide : from)), 0, wide, im.naturalHeight, x, y0 + l.y * u, 1, w * l.r);
      }
    }
  }
  ink.globalCompositeOperation = "destination-in";
  ink.drawImage(mask, (i % 8) * 270, Math.floor(i / 8) * 360, 270, 360, 0, 0, W, H);

  ctx.setTransform(flip ? -1 : 1, 0, 0, 1, flip ? W : 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(body, 0, 0, W, H);
  ctx.globalCompositeOperation = cloth === "k" ? "screen" : "multiply";
  ctx.drawImage(layer, 0, 0);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(body, 0, 0, W, H);
}

/** Draws any angle: 0 is the front, 180 the back. */
export function drawAngle(canvas: HTMLCanvasElement, who: string, cloth: Cloth, art: string, angle: number) {
  const a = ((angle % 360) + 360) % 360, flip = a > 180;
  drawFrame(canvas, who, cloth, art, Math.min(BACK, Math.round((flip ? 360 - a : a) / 7.5)), flip);
}
export const lookFrame = (n: number) => BACK + 1 + n;
