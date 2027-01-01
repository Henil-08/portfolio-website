"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from "react";
import Loose from "@/components/home/Loose";
import type { Project } from "@/content/projects";
import { calm } from "./rig";

const pictures = (p: Project) => (p.shotStyle === "sticker" ? 1 : (p.shots?.length ?? 0));
/** With no picture yet, the first result stands in the slot and the boxes carry the rest. */
export const boxesOf = (p: Project) => (pictures(p) ? p.kpis : p.kpis.slice(1));
export const nextPicture = (p: Project, at: number) => (pictures(p) > 1 ? (at + 1) % pictures(p) : null);

/** The place for a project's video or picture. */
export default function Slot({ p, at = 0, id }: { p: Project; at?: number; id?: string }) {
  const shot = p.shots?.[at];
  if (p.shotStyle === "sticker")
    return (
      <div className="slot stickers" id={id}>
        {p.shots!.map((s) => (
          <img key={s.src} src={s.src} alt={s.alt} />
        ))}
      </div>
    );
  if (shot)
    return (
      <div className="slot" id={id} data-whole={shot.bg ? "" : undefined} style={{ background: shot.bg }}>
        {shot.video ? <Loop src={shot.video} poster={shot.src} alt={shot.alt} /> : <img src={shot.src} alt={shot.alt} />}
      </div>
    );
  const [value, label] = p.kpis[0];
  return (
    <div className="slot lead" id={id} data-dark="" data-long={value.length > 6 ? "" : undefined}>
      <b>
        <Loose text={value} />
      </b>
      <span>{label}</span>
    </div>
  );
}

/** A silent loop that only runs while it can be seen. With reduced motion it waits for its play button. */
function Loop({ src, poster, alt }: { src: string; poster: string; alt: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!;
    if (calm()) {
      v.controls = true;
      return;
    }
    const see = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()));
    see.observe(v);
    return () => see.disconnect();
  }, []);
  return <video ref={ref} src={src} poster={poster} aria-label={alt} muted loop playsInline preload="metadata" />;
}

export function Boxes({ p }: { p: Project }) {
  return (
    <ul className="boxes">
      {boxesOf(p).map(([value, label]) => (
        <li key={label}>
          <b>
            <Loose text={value} />
          </b>
          <span>{label}</span>
        </li>
      ))}
    </ul>
  );
}
