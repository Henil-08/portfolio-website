"use client";

// The film of a paper, in the top right corner of its box, or of a patent (scripts/films/ makes them). It blurs and fades into
// the box at its left and bottom, loads when it's near, and only plays while you can see it.
import { useEffect, useRef, useState } from "react";

/** `at` is told how far the film is, from 0 to 1, a few times a second. */
export default function Film({ id, at }: { id: string; at?: (u: number) => void }) {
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
    <div className={`film film-${id}`} aria-hidden="true">
      <video ref={ref} key={String(near)} poster={`/research/${id}.webp`} muted loop playsInline preload={near ? "auto" : "none"} onTimeUpdate={at && ((e) => at(e.currentTarget.currentTime / e.currentTarget.duration))}>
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
