"use client";
import Link from "next/link";
import { useRef, useState } from "react";

/** data-interaction: see-the-back. The figure turns around so shoppers see the print. */
export function Hero() {
  const [back, setBack] = useState(false);
  const [turning, setTurning] = useState(false);
  const busy = useRef(false);
  function turn() {
    if (busy.current) return;
    busy.current = true; setTurning(true);
    setTimeout(() => { setBack((b) => !b); setTurning(false); busy.current = false; }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 180);
  }
  /* eslint-disable @next/next/no-img-element -- cutouts are pre-sized and must swap instantly mid-turn */
  return (
    <section className="hero">
      <p className="say s1">Streetwear for<br />the misunderstood.</p>
      <div className="name">
        <h1 className="vh">DY{"//"}STRT</h1>
        <span aria-hidden="true">DY</span>
        <span className="slot">
          <svg className="slash" data-motion="slash-cut" viewBox="0 0 122 122" preserveAspectRatio="none" aria-hidden="true"><path d="M0 122L38 0H66L28 122zM56 122L94 0H122L84 122z" /></svg>
          <span className={`fig${turning ? " turning" : ""}`} data-motion="walk-in">
            <img src="/home/hero_a.webp" alt="Model in a black tee and cap, walking" width={567} height={1300} fetchPriority="high" hidden={back} />
            <img src="/home/hero_print.webp" alt="Model from behind, showing the Distort the Expected print" width={458} height={1300} hidden={!back} />
          </span>
        </span>
        <span aria-hidden="true">STRT</span>
      </div>
      <button className="link back" data-interaction="see-the-back" onClick={turn}>{back ? "See the front" : "See the back"}</button>
      <div className="cta"><Link className="btn" href="/shop">Shop the tees</Link><Link className="link" href="/club">Join the club, free</Link></div>
      <p className="say s2">Born in static.<br />Raised in distortion.</p>
    </section>
  );
}
