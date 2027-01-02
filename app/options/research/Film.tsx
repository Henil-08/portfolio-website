"use client";

// The film in the top right corner of a paper's box (scripts/films/ makes them). It blurs and fades into
// the box at its left and bottom, loads when it's near, and only plays while you can see it.
import { useEffect, useRef, useState } from "react";

export default function Film({ id }: { id: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const v = ref.current!;
    const load = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "500px" });
    const play = new IntersectionObserver(([e]) => void (e.isIntersecting ? v.play().catch(() => {}) : v.pause()));
    load.observe(v);
    if (near) play.observe(v);
    return () => {
      load.disconnect();
      play.disconnect();
    };
  }, [near]);
  return (
    <div className="film" aria-hidden="true">
      <video ref={ref} key={String(near)} poster={`/research/${id}.webp`} muted loop playsInline preload={near ? "auto" : "none"}>
        {near ? (
          <>
            <source src={`/research/${id}.av1.mp4`} type='video/mp4; codecs="av01.0.05M.10"' />
            <source src={`/research/${id}.mp4`} type="video/mp4" />
          </>
        ) : null}
      </video>
      <i />
    </div>
  );
}
