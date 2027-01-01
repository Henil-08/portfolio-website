"use client";
import { settingsFor } from "@/lib/loose";
import type { Moment } from "./tale";

/** A moment's picture. Until he sends a photo, its word, set as big as the picture allows. */
export default function Picture({ m }: { m: Moment }) {
  if (m.video) return <video className="pc" src={m.video.src} poster={m.video.poster} aria-label={m.video.alt} autoPlay muted loop playsInline />;
  const set = settingsFor(m.stand);
  return (
    <span className={m.night ? "pc stand night" : "pc stand"} aria-hidden="true">
      <span style={{ fontSize: `${Math.min(50, 150 / m.stand.length)}cqw` }}>
        {[...m.stand].map((c, i) => (
          <i key={i} style={{ fontVariationSettings: set[i] }}>
            {c}
          </i>
        ))}
      </span>
    </span>
  );
}
