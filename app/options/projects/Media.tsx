/* eslint-disable @next/next/no-img-element */
import type { Project } from "@/content/projects";
import { settingsFor } from "@/lib/loose";

/** What a project shows for itself: its screenshot, its stickers, or, with neither, its result. */
export default function Media({ p, at = 0, id }: { p: Project; at?: number; id?: string }) {
  if (p.shotStyle === "sticker")
    return (
      <div className="media stickers" id={id}>
        {p.shots!.map((s) => (
          <img key={s.src} src={s.src} alt={s.alt} />
        ))}
      </div>
    );
  const shot = p.shots?.[at];
  if (shot)
    return (
      <div className="media" id={id} style={{ aspectRatio: `${shot.w}/${Math.min(shot.h, shot.w * 0.8)}` }}>
        <img src={shot.src} alt={shot.alt} />
      </div>
    );
  const value = p.headline?.value ?? "RTL";
  const s = settingsFor(value);
  return (
    <div className="media result" id={id} data-dark="">
      <b>
        {[...value].map((c, i) => (
          <span key={i} style={{ fontVariationSettings: s[i] }}>
            {c}
          </span>
        ))}
      </b>
      <span>{p.headline?.label ?? "checked pixel by pixel"}</span>
    </div>
  );
}
