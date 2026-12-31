"use client";

// A project's screenshots, full size, on the page instead of in a new tab. The browser's own modal
// <dialog>: it keeps focus inside, closes on Esc and hands focus back to the picture that opened it.
// Arrows (keys or buttons) go through the pictures; a click off the picture closes it.
import Image from "next/image";
import { useEffect, useRef } from "react";
import type { Shot } from "@/content/projects";

export default function Lightbox({ shots, at, onAt, onClose }: { shots: Shot[]; at: number; onAt: (i: number) => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  const s = shots[at];
  const many = shots.length > 1;
  const step = (n: number) => onAt((at + n + shots.length) % shots.length);
  return (
    <dialog
      ref={ref}
      className="lb"
      aria-label={s.alt}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault(); // not the deck's flip
        if (many) step(e.key === "ArrowRight" ? 1 : -1);
      }}
    >
      <figure className="lb-in">
        <Image key={s.src} src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="94vw" loading="eager" />
        <figcaption className="lb-bar">
          <span className="lb-cap">{s.alt}</span>
          {many ? (
            <>
              <button type="button" className="sq-btn sq-btn-plain" onClick={() => step(-1)} aria-label="Previous screenshot">
                <span>←</span>
              </button>
              <button type="button" className="sq-btn sq-btn-plain" onClick={() => step(1)} aria-label="Next screenshot">
                <span>→</span>
              </button>
            </>
          ) : null}
          <button type="button" className="sq-btn sq-btn-plain" onClick={onClose}>
            <span>Close</span>
          </button>
        </figcaption>
      </figure>
    </dialog>
  );
}
