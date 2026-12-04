"use client";
import { useEffect, useRef } from "react";
import sprites from "@/data/sprites.json";

/* Opening sequence, once per visit. Figures are sprite frames on a canvas; the text is live, and the last two
   scenes use the hero's own letters so the intro ends exactly on the page. Spec: design/v2/intro.html */
type Name = keyof typeof sprites;
const names = Object.keys(sprites) as Name[];
const ENDS = [1350, 2700, 4250, 5450, 6800]; // scene end times, ms
const LOAD_LIMIT = 3000; // slow network: go straight to the shop
const PHRASES = [["Born in", "static."], ["Raised in", "distortion."], ["Worn by the", "misunderstood."]];
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - (1 - clamp(x)) ** 4;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const skip = useRef<() => void>(() => {});

  useEffect(() => {
    const html = document.documentElement;
    const cv = canvas.current, ctx = cv?.getContext("2d");
    const slot = document.querySelector<HTMLElement>(".slot"), word = document.querySelector<HTMLElement>(".name");
    if (!html.classList.contains("intro-on")) return;
    if (!cv || !ctx || !slot || !word || !root.current) { html.classList.remove("intro-on"); return; }
    html.dataset.intro = "1";
    const phrases = [...root.current.querySelectorAll<HTMLElement>(".ph")];
    const ink = getComputedStyle(html).getPropertyValue("--color-text");
    const img = {} as Record<Name, HTMLImageElement>;
    let raf = 0, start = 0, over = false;
    let landing: ReturnType<typeof setTimeout> | undefined;

    const sprite = (n: Name, frame: number, x: number, y: number, h: number, alpha = 1) => {
      const s = sprites[n], i = Math.max(0, Math.min(s.n - 1, Math.floor(frame))), w = (h * s.w) / s.h;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img[n], (i % s.cols) * s.w + 1.5, Math.floor(i / s.cols) * s.h + 1, s.w - 3, s.h - 2, x - w / 2, y - h, w, h);
      ctx.globalAlpha = 1;
    };

    const draw = (t: number) => {
      const vw = innerWidth, vh = innerHeight, d = Math.min(2, devicePixelRatio || 1);
      if (cv.width !== Math.round(vw * d) || cv.height !== Math.round(vh * d)) { cv.width = Math.round(vw * d); cv.height = Math.round(vh * d); }
      ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, vw, vh);
      const k = ENDS.findIndex((e) => t < e), scene = k < 0 ? 4 : k, from = scene ? ENDS[scene - 1] : 0;
      const p = k < 0 ? 1 : (t - from) / (ENDS[scene] - from);
      phrases.forEach((el, i) => {
        el.classList.toggle("on", i === scene);
        if (i === scene) el.querySelectorAll("b").forEach((b, j) => { b.style.transform = `translateY(${(1 - easeOut((t - from - j * 70 + 60) / 420)) * 105}%)`; });
      });
      html.classList.toggle("brand", scene > 2);
      const need = scene < 3 ? names[scene] : scene === 3 ? "jump" as Name : "camera" as Name;
      if (!img[need]) return from; // freeze clock until this scene's sprite is ready

      if (scene < 3) { // designer, DJ, barber: medium shots, cut off by the bottom of the screen
        const n = names[scene], tall = vh > vw, h = Math.min(vh * (tall ? 0.63 : 0.96), vw * 1.4);
        sprite(n, p * sprites[n].n, vw / 2 + (p - 0.5) * h * (tall ? 0.2 : 0.55), vh + 2, h);
        return -1;
      }
      word.style.transform = "";
      const r = slot.getBoundingClientRect(), jump = Math.min(vh * 0.46, vw * 0.62);
      const drop = Math.max(0, jump + 14 - (r.top + r.height * 0.1)); // letters sit lower so the skater clears them
      word.style.transform = `translateY(${scene === 3 ? drop : drop * (1 - easeOut(p * 2.2))}px)`;
      if (scene === 3) {
        const floor = Math.min(vh * 0.97, r.bottom + drop + jump * 0.6), up = floor - (r.top + drop + r.height * 0.1);
        for (const [lag, alpha] of [[0.09, 0.14], [0.045, 0.3], [0, 1]]) {
          const q = p - lag;
          if (q >= 0) sprite("jump", Math.abs(2 * q - 1) * sprites.jump.n, lerp(-jump * 0.4, vw + jump * 0.4, q), floor - up * 4 * q * (1 - q), jump, alpha);
        }
      } else { // walks up and steps over the camera
        const z = clamp((p - 0.8) / 0.2), g = 1 + z * z * 4, h = vh * g, w = (h * sprites.camera.w) / sprites.camera.h;
        sprite("camera", Math.min(1, p / 0.94) * sprites.camera.n, lerp(r.left + r.width / 2, vw / 2, easeOut(p)) + (w * 0.15 * (g - 1)) / g, vh + (h - vh) * 0.5, h);
        ctx.globalAlpha = clamp((p - 0.88) / 0.12); ctx.fillStyle = ink; ctx.fillRect(0, 0, vw, vh); ctx.globalAlpha = 1;
      }
      return -1;
    };

    const finish = (land: boolean) => {
      if (over) return;
      over = true; cancelAnimationFrame(raf); word.style.transform = "";
      try { sessionStorage.dystrtIntro = "1"; } catch {}
      html.classList.remove("intro-on", "brand"); html.classList.add(land ? "landing" : "landed");
      if (land) landing = setTimeout(() => html.classList.replace("landing", "landed"), 1000);
    };
    skip.current = () => finish(false);
    const tick = (now: number) => {
      const t = now - start;
      if (t >= ENDS[4]) return finish(true);
      const hold = draw(t);
      if (hold >= 0) start = now - hold; // wait on this scene until its sprite lands
      raf = requestAnimationFrame(tick);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") finish(false); };
    addEventListener("keydown", onKey);

    scrollTo(0, 0);
    phrases[0]?.classList.add("on"); // cover the page immediately; walk starts when the first sprite is ready
    const decode = async (n: Name) => {
      const i = new Image();
      i.src = `/intro/${n}.webp`;
      await i.decode();
      img[n] = i;
    };
    names.slice(1).forEach((n) => { void decode(n).catch(() => {}); });
    void document.fonts.ready; // don't block the walk on webfonts
    const limit = setTimeout(() => { if (!start) finish(false); }, LOAD_LIMIT);
    decode(names[0]).then(() => {
      if (over) return;
      start = performance.now();
      raf = requestAnimationFrame(tick);
    }, () => finish(false));

    return () => { // StrictMode re-runs effects, so cleanup only stops timers and lets the next run begin again
      over = true; cancelAnimationFrame(raf); clearTimeout(limit); removeEventListener("keydown", onKey); word.style.transform = "";
      if (landing) { clearTimeout(landing); html.classList.replace("landing", "landed"); }
    };
  }, []);

  return (
    <div id="intro" data-motion="intro" ref={root}>
      {PHRASES.map((lines, i) => <div className={`ph ph${i + 1}`} aria-hidden="true" key={i}>{lines.map((l) => <span key={l}><b>{l}</b></span>)}</div>)}
      <canvas id="cv" ref={canvas} aria-hidden="true" />
      <button id="skip" data-interaction="skip-intro" onClick={() => skip.current()}>Skip intro</button>
    </div>
  );
}
