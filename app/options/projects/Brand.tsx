"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef } from "react";
import type { Project } from "@/content/projects";
import { settingsFor } from "@/lib/loose";
import { brandOf } from "./brands";
import { calm } from "./rig";

/** A project's logo. For now its stand-in. */
export function Mark({ p }: { p: Project }) {
  const { mark, bg, fg } = brandOf(p);
  const s = settingsFor(mark + p.slug);
  return (
    <span className="mk" style={{ background: bg, color: fg }} aria-hidden="true">
      <span>
        {[...mark].map((c, i) => (
          <i key={i} style={{ fontVariationSettings: s[i] }}>
            {c}
          </i>
        ))}
      </span>
    </span>
  );
}

/** A project's video or picture, filling whatever it's put in. Without one, its logo on its colour. */
export function Cover({ p, at = 0, id }: { p: Project; at?: number; id?: string }) {
  const shot = p.shots?.[at];
  if (p.shotStyle === "sticker")
    return (
      <span className="cv stickers" id={id}>
        {p.shots!.map((s) => (
          <img key={s.src} src={s.src} alt={s.alt} draggable={false} />
        ))}
      </span>
    );
  if (!shot)
    return (
      <span className="cv bare" id={id} style={{ background: brandOf(p).bg }}>
        <Mark p={p} />
      </span>
    );
  return (
    <span className="cv" id={id} style={{ background: shot.bg }} data-whole={shot.bg ? "" : undefined}>
      {shot.video ? <Loop src={shot.video} poster={shot.src} alt={shot.alt} /> : <img src={shot.src} alt={shot.alt} draggable={false} />}
    </span>
  );
}

/** A silent loop that only runs while it can be seen. With reduced motion it stays on its first frame. */
function Loop({ src, poster, alt }: { src: string; poster: string; alt: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current!;
    if (calm()) return;
    const see = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()));
    see.observe(v);
    return () => see.disconnect();
  }, []);
  return <video ref={ref} src={src} poster={poster} aria-label={alt} muted loop playsInline preload="metadata" />;
}

/** Opens a project's page. What was pressed grows into the picture at the top of it. */
export function Open({ p, from, page, children, ...rest }: { p: Project; from?: string; page: number } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      {...rest}
      href={`/options/projects/p/${page}/${p.slug}`}
      onClick={(e) => {
        rest.onClick?.(e);
        if (e.defaultPrevented || !from) return;
        sessionStorage.setItem("from", from);
        const cover = document.getElementById("cover");
        const el = (cover?.offsetWidth ? cover : null) ?? e.currentTarget.querySelector<HTMLElement>(".cv, .mk");
        el?.style.setProperty("view-transition-name", "cover");
      }}
    >
      {children}
    </a>
  );
}
