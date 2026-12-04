"use client";
/* eslint-disable @next/next/no-img-element -- pre-sized cutouts that must line up and swap instantly */
import { useCallback, useEffect, useRef, useState } from "react";
import lab from "@/data/lab.json";
import { canSpin, drawAngle, drawFrame, isReady, lookFrame, lookFrames, preload, url, type Cloth, type Print } from "@/lib/spin";
import type { Piece } from "@/lib/pieces";
import { setShop, useShop, type Person } from "@/lib/shop";
import { Thumb } from "./Thumb";

type Side = "b" | "f";
type Body = { cx: number; top: number; u: number; sx: number };
const prints = lab.prints as Record<string, Record<Side, Print[]>>;
const bodies = lab.bodies as Record<string, Body>;
export const PEOPLE: Record<Person, string> = { skater: "skater", designer: "designer", dj: "DJ", barber: "barber" };
/** Where a print sits on a 896 x 1200 photo, in percent. */
function spot(l: Print, b: Body) {
  const w = l.w * b.u * b.sx;
  return { left: (b.cx + l.x * b.u * b.sx - w / 2) / 8.96, top: (b.top + l.y * b.u) / 12, width: w / 8.96, height: (l.w * b.u * l.r) / 12 };
}
function Shirt({ art, cloth, who, side, style, first }: { art: string; cloth: Cloth; who: Person; side: Side; style?: React.CSSProperties; first?: boolean }) {
  const fetchPriority = first ? "high" : "auto";
  return (
    <div className="tee" style={style}>
      <img src={url(`tee_${who}_${side}${cloth}`)} alt="" fetchPriority={fetchPriority} />
      {prints[art][side].map((l) => {
        const s = spot(l, bodies[`${who}_${side}`]);
        return <img key={l.src} fetchPriority={fetchPriority} className={cloth} src={url((cloth === "k" && l.k) || l.src)} alt="" style={{ left: `${s.left}%`, top: `${s.top}%`, width: `${s.width}%`, height: `${s.height}%` }} />;
      })}
    </div>
  );
}
const Arrow = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="2" /></svg>;

const SLIDE = 650;
const STILL: Piece = { id: "stillk", title: "Still Here Tee", art: "still", cloth: "k" };

type Props = {
  page: "lab" | "checkout" | "login" | "account" | "order";
  pieces: Piece[];
  loading?: boolean;
  start?: Side;
  /** Headline and text on the left. */
  say: (i: number) => React.ReactNode;
  /** Label above the characters. Without it the characters are not offered. */
  faces?: (who: string) => React.ReactNode;
  panel: (i: number) => React.ReactNode;
  /** The panel slides in again when this changes. */
  panelKey?: string;
};

/** The character, the rail and a panel. The Tee Lab, checkout, order and account pages are all this room. */
export function FittingRoom({ page, pieces, loading, start = "b", say, faces, panel, panelKey }: Props) {
  const { who } = useShop();
  const [at0, setCur] = useState(0);
  const [worn, setWorn] = useState(0); // the piece the body photo matches; follows cur once the slide lands
  const [side, setSide] = useState<Side>(start);
  const [motion, setMotion] = useState("");
  const [zoom, setZoom] = useState(false);
  const [calm, setCalm] = useState(false); // true once the tee on screen has loaded; then the others and the 360 turn load
  const [spinning, setSpinning] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; angle: number; moved: boolean } | null>(null);
  const angle = useRef(180);
  const run = useRef(0); // each spin gets a number, so an older one stops when a new one starts

  const shown = pieces.length ? pieces : [STILL], n = shown.length, cur = Math.min(at0, n - 1);
  const piece = shown[cur], { art, cloth } = piece, dressed = shown[Math.min(worn, n - 1)];
  const at = art ? spot(prints[art][side][0], bodies[`${who}_${side}`]) : null;
  const cx = at ? at.left + at.width / 2 : 0, cy = at ? at.top + at.height / 2 : 0;
  const can = art !== undefined && canSpin(who, cloth), asks = page === "checkout" || page === "login";

  useEffect(() => { scrollTo(0, 0); }, []);
  useEffect(() => {
    const go = () => { t = setTimeout(() => setCalm(true), 100); };
    let t: ReturnType<typeof setTimeout> | undefined;
    if (document.readyState === "complete") go(); else addEventListener("load", go, { once: true });
    return () => { clearTimeout(t); removeEventListener("load", go); };
  }, []);
  useEffect(() => {
    // Phones show checkout and login without the character, so nothing to load there.
    if (!can || !calm || loading || (asks && matchMedia("(max-width:760px)").matches)) return;
    const t = setTimeout(() => preload(who, cloth, art).catch(() => {}), 600);
    return () => clearTimeout(t);
  }, [can, calm, loading, asks, who, cloth, art]);

  const stop = useCallback(() => { run.current++; drag.current = null; setSpinning(false); }, []);
  const draw = (a: number) => { angle.current = a; if (canvas.current) drawAngle(canvas.current, who, cloth, art!, a); };
  function begin() {
    run.current++;
    setZoom(false);
    if (!spinning) { draw(side === "b" ? 180 : 0); setSpinning(true); }
  }
  /** Turns on to the front or back, then hands over to the still photo. */
  function settle(to: number) {
    const id = ++run.current, from = angle.current, t0 = performance.now(), ms = Math.max(180, Math.abs(to - from) * 4.2);
    const end: Side = ((to % 360) + 360) % 360 === 180 ? "b" : "f";
    const land = async () => {
      const still = new Image();
      still.src = url(`fig_${who}_${end}${cloth}`);
      await still.decode().catch(() => {});
      if (id !== run.current) return;
      setSide(end);
      setTimeout(() => id === run.current && setSpinning(false), 60);
    };
    const look = (n: number) => {
      if (id !== run.current || !canvas.current) return;
      if (n >= lookFrames(who, cloth)) return void land();
      drawFrame(canvas.current, who, cloth, art!, lookFrame(n));
      setTimeout(() => look(n + 1), 55);
    };
    const step = (now: number) => {
      if (id !== run.current) return;
      const q = Math.min(1, Math.max(0, (now - t0) / ms));
      draw(from + (to - from) * (1 - Math.pow(1 - q, 2.4)));
      if (q < 1) requestAnimationFrame(step);
      else if (end === "b") look(0);
      else void land();
    };
    requestAnimationFrame(step);
  }

  const pick = (i: number) => { stop(); setZoom(false); setCur((i + n) % n); };
  useEffect(() => {
    const l = rail.current, b = l?.children[cur] as HTMLElement | undefined;
    if (l && b) l.scrollTo({ left: b.offsetLeft - l.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" });
    const t = setTimeout(() => setWorn(cur), SLIDE);
    return () => clearTimeout(t);
  }, [cur]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, dialog")) return;
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (step) { stop(); setZoom(false); setCur((cur + step + n) % n); }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [cur, n, stop]);
  function turn() {
    if (motion || spinning) return;
    if (can && isReady(who, cloth, art!) && !matchMedia("(prefers-reduced-motion: reduce)").matches) { begin(); settle(angle.current + 180); return; }
    setZoom(false); setMotion("turning");
    setTimeout(() => setSide((s) => (s === "b" ? "f" : "b")), 150);
  }

  return (
    <main id="content" className={`fit p-${page} ${page === "lab" ? "" : "wide"} ${asks ? "ask" : "look"}`}>
      <div className="say2">
        {say(cur)}
        {faces && <div className="who2">
          <p>{faces(PEOPLE[who])}</p>
          <div role="group" aria-label="Choose your character" data-interaction="change-person">
            {(Object.keys(PEOPLE) as Person[]).map((p) => <button key={p} aria-label={PEOPLE[p]} aria-pressed={p === who} onClick={() => { if (p !== who) { stop(); setZoom(false); setShop({ who: p }); setMotion("arrive"); } }}><img src={url(`face_${p}`)} alt="" width={128} height={128} /></button>)}
          </div>
        </div>}
      </div>
      <div className={can ? "room can" : "room"} data-interaction={can ? "drag-to-turn" : "swipe"}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          if (spinning) run.current++;
          drag.current = { x: e.clientX, angle: spinning ? angle.current : side === "b" ? 180 : 0, moved: false };
          if (can) e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || !can || (!d.moved && Math.abs(e.clientX - d.x) < 4) || !isReady(who, cloth, art!)) return;
          if (!d.moved) { d.moved = true; d.x = e.clientX; begin(); }
          draw(d.angle - (e.clientX - d.x) * 0.62);
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          drag.current = null;
          if (!d) return;
          const by = e.clientX - d.x;
          if (spinning || d.moved) settle(Math.round(angle.current / 180) * 180);
          else if (!can && n > 1 && Math.abs(by) > 45) pick(cur + (by < 0 ? 1 : -1));
        }}
        onPointerCancel={() => { drag.current = null; if (spinning) settle(Math.round(angle.current / 180) * 180); }}>
        <div style={loading ? { visibility: "hidden" } : undefined} className={`rack ${motion} ${spinning ? "spinning" : ""}`} data-motion="tee-slides-on" onAnimationEnd={(e) => e.target === e.currentTarget && setMotion("")}>
          <div className="figure" style={{ opacity: piece.art ? 1 : 0 }}><img src={url(`fig_${who}_${side}${dressed.cloth}`)} alt={`${PEOPLE[who]} wearing the ${piece.title}, seen from the ${side === "b" ? "back" : "front"}`} draggable={false} /></div>
          {shown.map((t, i) => {
            let d = (((i - cur) % n) + n) % n;
            if (d > n / 2) d -= n;
            const style = { transform: `translateX(${d * 76}%) scale(${d ? 0.9 : 1})`, opacity: d ? (Math.abs(d) === 1 && n > 2 && t.art ? 0.2 : 0) : 1, zIndex: d ? 1 : 3 };
            if (!t.art) return <div className="photo" key={t.id} style={style}><img src={t.photo} alt={d ? "" : t.title} draggable={false} /></div>;
            return d && !calm ? <div className="tee" key={t.id} style={style} /> : <Shirt key={t.id} first={!d && !calm} art={t.art} cloth={t.cloth} who={who} side={side} style={style} />;
          })}
          <canvas ref={canvas} className="spin" width={720} height={960} aria-hidden="true" data-motion="spin-360" />
          {at && page === "lab" && <button className="spot" aria-label="Zoom in on the print" aria-pressed={zoom} data-interaction="zoom-print" style={{ left: `${at.left + at.width + 3}%`, top: `${cy}%` }}
            onClick={() => setZoom(!zoom)} onPointerEnter={(e) => e.pointerType === "mouse" && setZoom(true)} onPointerLeave={(e) => e.pointerType === "mouse" && setZoom(false)} />}
        </div>
        {can && (page === "lab" || page === "account") && <p className="drag" style={{ opacity: spinning ? 0 : 1 }}>Drag to turn 360°</p>}
        {n > 1 && <><button className="arr prev" aria-label="Previous piece" onClick={() => pick(cur - 1)}><Arrow d="M15 5l-7 7 7 7" /></button>
        <button className="arr next" aria-label="Next piece" onClick={() => pick(cur + 1)}><Arrow d="M9 5l7 7-7 7" /></button></>}
        {art && page === "lab" && <div className={zoom ? "lens on" : "lens"} aria-hidden="true"><Shirt art={art} cloth={cloth} who={who} side={side} style={{ transform: `translate(${-cx}%, ${-cy}%)`, width: side === "b" ? "500%" : "1150%" }} /></div>}
        {art && <button className="turn" data-interaction="turn-around" onClick={turn}><Arrow d="M5 13a7 7 0 1 0 2-6M7 2v5h5" /><span>{side === "b" ? "See the front" : "See the back"}</span></button>}
      </div>
      <section className="wear in" key={panelKey} tabIndex={-1} data-motion="panel-slides-in">{panel(cur)}</section>
      <div className="rail" role="group" aria-label="On the rail" data-interaction="pick-from-rail" ref={rail}>
        {!loading && (pieces.length ? pieces.map((p, i) => <button key={p.id} aria-label={p.title} aria-pressed={i === cur} onClick={() => pick(i)}><Thumb piece={p} /></button>) : <p className="empty">Your wardrobe is empty. The first piece you buy hangs here.</p>)}
      </div>
    </main>
  );
}
