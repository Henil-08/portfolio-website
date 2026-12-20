"use client";

import { useEffect, useRef, useState } from "react";
import { resolveElement } from "./engine";
import { Mark } from "./Mark";
import { isStill } from "./stage";
import { PALETTE } from "./visuals";

const SWATCHES: [string, string, string][] = [
  ["Bone", PALETTE.bone, "page"],
  ["Tile", PALETTE.tile, "pictures"],
  ["Haze", PALETTE.haze, "rules"],
  ["Ash", PALETTE.ash, "quiet text"],
  ["Graphite", PALETTE.graphite, "body"],
  ["Ink", PALETTE.ink, "type, ink"],
  ["Peak", PALETTE.peak, "the one accent"],
];

const RULES = [
  ["Arrive", "Everything arrives as blocks, then halves: 32, 16, 8, 4, 2, 1 px, 84 ms a step. No blur, no fades, no easing."],
  ["Lens", "Sharp near the pointer (96 px on the hero, 56 on a project), then the block size doubles every 30 or 22 px. The hero rests at 8 px, projects at 16 (8 on a phone)."],
  ["Focus", "Pointing at a project (or focusing it, or scrolling it to the middle on touch) steps it 16 → 1 while its number counts in eight even ticks."],
  ["Grid", "Blocks are powers of two on one grid. Dither is a 4×4 Bayer, between neighbouring tones only."],
  ["Accent", "Peak is never mixed into grey: a pixel is Peak or it isn't. It is the last square of the mark and the dot on the i."],
  ["Still", "With reduced motion, text arrives sharp and the lens rests on the sphere."],
];

export function Spec({ layer }: { layer: React.RefObject<HTMLDivElement | null> }) {
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const p = panel.current;
    if (!open || !p || !layer.current) return;
    const reduced = isStill();
    p.querySelectorAll<HTMLElement>("[data-rs]").forEach((el, i) => {
      delete el.dataset.rsState;
      if (reduced) el.dataset.rsState = "done";
      else resolveElement(el, layer.current!, { delay: i * 30, stepMs: 60 });
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, layer]);

  return (
    <div className="rs-spec">
      {open && (
        <div ref={panel} id="rs-spec-panel" className="rs-spec-panel" role="dialog" aria-label="Design language spec">
          <div className="rs-spec-head" data-rs data-rs-from="8">
            <Mark size={18} />
            <strong>Resolve</strong>
            <span>pixel to sharp</span>
          </div>

          <h4 data-rs>Palette</h4>
          <ul className="rs-sw">
            {SWATCHES.map(([n, hex, role]) => (
              <li key={n} data-rs>
                <i style={{ background: hex }} data-rs-box />
                <b>{n}</b>
                <code>{hex}</code>
                <em>{role}</em>
              </li>
            ))}
          </ul>

          <h4 data-rs>Type</h4>
          <div className="rs-type" data-rs>
            <p className="rs-type-a">Inter Tight 600, display and text</p>
            <p className="rs-type-b">Martian Mono 400, labels and figures</p>
          </div>

          <h4 data-rs>Interaction</h4>
          <dl className="rs-rules">
            {RULES.map(([k, v]) => (
              <div key={k} data-rs>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      <button
        ref={btn}
        type="button"
        className="rs-spec-btn"
        aria-expanded={open}
        aria-controls="rs-spec-panel"
        onClick={() => setOpen((o) => !o)}
      >
        <Mark size={12} />
        {open ? "Close" : "Spec"}
      </button>
    </div>
  );
}
