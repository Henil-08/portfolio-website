"use client";

import { useState } from "react";
import { PALETTE } from "./data";
import { Page, Perch, type SpreadProps } from "./Spreads";

function SheenDemo() {
  const [hue, setHue] = useState(225);
  return (
    <div
      className="cw-sheendemo"
      style={{ "--cw-hue": hue } as React.CSSProperties}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
        setHue(Math.round(225 + 55 * Math.sin(a * 1.5)));
      }}
    >
      <svg viewBox="0 0 240 120" aria-hidden>
        <path d="M230 20 C200 10 140 16 100 40 C64 62 30 94 10 116 C40 108 80 96 120 84 C170 68 214 50 230 20 Z" className="cw-ink" />
        <path d="M220 26 C190 20 140 28 108 46 C80 62 56 82 40 100 C70 78 104 58 140 46 C170 36 196 30 220 26 Z" className="cw-sheen" />
        <path d="M150 70 C120 80 90 90 60 104 C92 96 122 88 156 76 Z" className="cw-sheen" />
      </svg>
      <span className="cw-cap">Move over the wing. The slick shifts blue, green, violet.</span>
    </div>
  );
}

export function InkSpread({ folio }: SpreadProps) {
  return (
    <>
      <Page side="l" ground="bone" folio={folio} scroll>
        <h2 className="cw-h2">
          <Perch>Ink and paper</Perch>
        </h2>
        <p className="cw-body">Picture-book grounds, crow ink on top, and brass only for things worth stealing.</p>
        <div className="cw-chips">
          {PALETTE.map((c, i) => (
            <div key={c.name} className={`cw-chip${c.dark ? " is-dark" : ""}${c.name === "Slick" ? " is-slick" : ""}`} style={{ "--chip": c.hex, "--tilt": `${((i * 7) % 5) - 2}deg` } as React.CSSProperties}>
              <b>{c.name}</b>
              <span className="cw-chiphex">{c.hex}</span>
              <span className="cw-chiprole">{c.role}</span>
            </div>
          ))}
        </div>
        <SheenDemo />
      </Page>
      <Page side="r" ground="sky" folio={folio + 1} scroll>
        <div className="cw-spec">
          <p className="cw-specbig">Gloock</p>
          <p className="cw-specline">The big words and every number. Sharp wedge serifs, like a beak. Never below 28px.</p>
          <p className="cw-specnum">17.3 → 44.9%</p>
        </div>
        <div className="cw-spec">
          <p className="cw-spectext">
            Newsreader for anything you read. Set at 19 to 21px, loose leading, short lines. <i>Its italic is Rook&apos;s voice: short, dry, a little pleased with itself.</i>
          </p>
        </div>
        <div className="cw-spec">
          <p className="cw-spechand">Just Another Hand, in non-photo blue. Only for an illustrator&apos;s notes in the margins.</p>
        </div>
        <h3 className="cw-h3">Texture</h3>
        <div className="cw-textures">
          <figure>
            <span className="cw-tex is-grain" />
            <figcaption>Paper grain on every ground, never on the ink.</figcaption>
          </figure>
          <figure>
            <span className="cw-tex is-cut" />
            <figcaption>Cuts, not outlines: detail in the page colour.</figcaption>
          </figure>
          <figure>
            <span className="cw-tex is-pencil" />
            <figcaption>Pencil construction stays visible on model sheets.</figcaption>
          </figure>
        </div>
      </Page>
    </>
  );
}
