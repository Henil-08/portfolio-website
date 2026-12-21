"use client";

// The identity outside the site: banner, link preview, slide. The site's own screens, the résumé
// header included, are in Screens.tsx. Every template is built at its real pixel size and scaled
// to fit the page, so what you see is the true ratio and the true layout, just smaller.
import { useEffect, useRef, type ReactNode } from "react";
import { CutMark, PixelMark, Sprite } from "@/components/squared";
import { profile } from "@/content/profile";

// role, company and city, from content/profile.ts (the same lines scripts/brand/squared-assets.mjs draws)
const COMPANY = profile.company.replace(" Corporation", "");
const CITY = profile.location.split(",")[0];

function Board({ w, h, name, note, children, tone = "card" }: { w: number; h: number; name: string; note?: string; children: ReactNode; tone?: "card" | "iron" | "chip" | "squared" }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    const fit = () => el.style.setProperty("--k", String(el.clientWidth / w));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <figure className="tm-board">
      <div className="tm-board-box" ref={box} style={{ aspectRatio: `${w} / ${h}` }}>
        <div className={`tm-board-in tm-tone-${tone}`} style={{ width: w, height: h }}>
          {children}
        </div>
      </div>
      <figcaption className="sq-split">
        <b>{name}</b>
        <span>
          {w} × {h}
        </span>
        {note ? <span>{note}</span> : null}
      </figcaption>
    </figure>
  );
}

const Prints = ({ n = 8, gap = 26, style }: { n?: number; gap?: number; style?: React.CSSProperties }) => (
  <span className="tm-t-prints" style={style} aria-hidden>
    {Array.from({ length: n }, (_, i) => (
      <i key={i} style={{ left: i * gap, top: i % 2 ? 0 : 7, opacity: 0.15 + (i / n) * 0.7 }} />
    ))}
  </span>
);

export default function Templates() {
  return (
    <div className="tm-boards">
      <Board w={1584} h={396} name="LinkedIn banner" note="the photo covers the bottom left" tone="chip">
        <div className="tm-t-li">
          <div className="tm-t-li-sheet">
            <p className="tm-t-li-role">
              {profile.role} at {COMPANY}
            </p>
            <p className="tm-t-li-sub">Agents and the production parts that make them hold up. {CITY}.</p>
          </div>
          <div className="tm-t-li-strip" />
          <div className="tm-t-li-tuck">
            <Sprite anim="walk" scale={7} w={26} h={25} oy={2} label="Tuck walking the strip" />
          </div>
          <Prints n={8} gap={30} style={{ left: 940, top: 300 }} />
          <CutMark size={220} className="tm-t-li-mark" />
        </div>
      </Board>

      <Board w={1200} h={630} name="OG image" tone="squared">
        <div className="tm-t-og">
          <CutMark size={330} />
          <div>
            <h2>{profile.name}</h2>
            <p>{profile.oneLiner}</p>
            <p className="tm-t-og-url sq-split">
              <span>{profile.role}</span>
              <span>{COMPANY}</span>
              <span>{CITY}</span>
            </p>
          </div>
        </div>
      </Board>

      <Board w={1920} h={1080} name="Talk slide" tone="iron">
        <div className="tm-t-slide">
          <p className="tm-t-slide-kick sq-split">
            <span>Agents at Waters</span>
            <span>S/4HANA migration</span>
          </p>
          <div className="tm-t-slide-big">
            <span className="tm-t-slide-from">50h</span>
            <span className="tm-t-slide-arrow">→</span>
            <span className="tm-t-slide-to">11h</span>
          </div>
          <p className="tm-t-slide-what">SQL updates and validation, inside a 96 hour window.</p>
          <div className="tm-t-slide-tuck">
            <Sprite anim="read" scale={12} w={28} h={26} oy={2} label="Tuck reading" />
          </div>
          <div className="tm-t-slide-foot">
            <PixelMark size={56} blink={false} colourway="night" />
            <span>{profile.name}</span>
          </div>
        </div>
      </Board>

    </div>
  );
}
