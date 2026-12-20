"use client";

// The spec corner: the language on one small card, out of the way until asked for.
import { useEffect, useState } from "react";
import { Mark, Wordmark } from "./cards";

const SWATCHES = [
  { name: "Table", hex: "#E6E4DF", role: "the stage" },
  { name: "Bone", hex: "#F6F5F1", role: "ceramic card" },
  { name: "Alu", hex: "#D9DADB", role: "brushed card" },
  { name: "Graphite", hex: "#141417", role: "anodised card, type" },
  { name: "Mute", hex: "#6E6D68", role: "secondary type" },
  { name: "Cobalt", hex: "#2A3CFF", role: "the one accent" },
];

const RULES = [
  ["Next", "Drag or fling the top card off · → ↓ space · scroll down"],
  ["Back", "← ↑ · scroll up: the bottom card comes back on top"],
  ["Flip", "Click, tap or Enter"],
  ["Spread", "S · pick any card · Esc to stack"],
  ["Jump", "1 to 9 · Home"],
];

const MOTION = [
  ["Deal", "spring 380 / 34, 70 ms stagger"],
  ["Fling", "keeps your throw's direction, 340 ms"],
  ["Tuck", "spring 170 / 26, under the deck"],
  ["Flip", "spring 150 / 19, a touch of overshoot"],
  ["Light", "specular and 7° tilt follow the pointer"],
];

export default function Spec() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open]);

  return (
    <div className="dk-spec" data-dk-spec="">
      {open && (
        <div className="dk-spec-panel" role="dialog" aria-label="Design spec">
          <div className="dk-spec-head">
            <Mark size={34} />
            <Wordmark className="dk-word-spec" />
            <span className="dk-mono dk-mute">Deck · v1</span>
          </div>

          <p className="dk-spec-h">Palette</p>
          <ul className="dk-sw">
            {SWATCHES.map((s) => (
              <li key={s.name}>
                <i style={{ background: s.hex }} />
                <b>{s.name}</b>
                <span className="dk-mono">{s.hex}</span>
              </li>
            ))}
          </ul>

          <p className="dk-spec-h">Type</p>
          <div className="dk-type">
            <p className="dk-type-a">Bricolage Grotesque</p>
            <p className="dk-mute dk-small">Names, lines, everything you read. Tight, 600 for display.</p>
            <p className="dk-type-b dk-mono">Martian Mono 17.3→44.9%</p>
            <p className="dk-mute dk-small">Figures and card indices, like embossed digits.</p>
          </div>

          <p className="dk-spec-h">Interaction</p>
          <dl className="dk-rules">
            {RULES.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          <p className="dk-spec-h">Motion</p>
          <dl className="dk-rules">
            {MOTION.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <p className="dk-mute dk-small">Reduced motion: cards swap in place, no tilt, no fling.</p>
        </div>
      )}
      <button className="dk-spec-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="dk-spec-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        Spec
      </button>
    </div>
  );
}
