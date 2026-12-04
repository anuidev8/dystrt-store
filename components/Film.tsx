"use client";
import Image from "next/image";
import { useRef, useState } from "react";

/** data-interaction: play-film. Press play -> the cover is cut away -> the film plays with sound -> "Watch again". Nothing downloads before that. */
export function Film() {
  const video = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const [seen, setSeen] = useState(false);
  function play() {
    setOn(true);
    video.current?.play().catch(() => setOn(false));
    video.current?.focus({ preventScroll: true });
  }
  return (
    <>
      <section className={on ? "film on" : "film"} data-interaction="play-film" aria-labelledby="film-title">
        <h2 className="vh" id="film-title">Stories from the misunderstood</h2>
        <video ref={video} src="/film/stories.mp4" playsInline preload="none" controls={on} tabIndex={on ? 0 : -1} onEnded={() => { setOn(false); setSeen(true); }} />
        <Image data-motion="cover-cut" src="/film/cover-stories.webp" alt="Three friends with a skateboard laughing on a street at dusk" width={1600} height={752} sizes="100vw" />
        <button className="btn" onClick={play}><svg viewBox="0 0 24 24" width="22" aria-hidden="true"><path d="M6 3l15 9-15 9z" fill="currentColor" /></svg><span>{seen ? "Watch again" : "Watch the film"}</span><small>1:07</small></button>
      </section>
      <p className="filmnote pad">Made with AI. Real member stories are coming.</p>
    </>
  );
}
