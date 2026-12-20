"use client";

import { Mark } from "./Logo";

const SWATCHES = [
  { name: "Bone", hex: "#E9E7E1", use: "the room" },
  { name: "Paper", hex: "#FAF9F6", use: "most pieces" },
  { name: "Ink", hex: "#111110", use: "type, heavy pieces" },
  { name: "Graphite", hex: "#2B2B29", use: "second weight" },
  { name: "Blaze", hex: "#FF5A1F", use: "one thing at a time" },
];

const RULES: [string, string][] = [
  ["Scale", "100 px = 1 m, gravity 30 m/s²"],
  ["Mass", "grows with area, kept within 4× so stacks hold"],
  ["Solver", "boxes, SAT + clipping, 12 impulse passes at 120 Hz"],
  ["Rest", "a pile sleeps after 0.45 s still: no jitter"],
  ["Grab", "a damped spring at 4.2 Hz; let go to throw"],
  ["Cursor", "passing through a piece nudges it"],
  ["Open", "double-click or tap a project: it lifts, flips, grows"],
  ["Tidy · T", "pieces spring into a wall that really stands"],
  ["Shake · S", "everything goes up, comes down"],
  ["Motion", "nothing fades in; things fall, land and rest"],
];

export default function Spec({ onClose }: { onClose: () => void }) {
  return (
    <aside className="ph-spec" aria-label="Design language">
      <header>
        <Mark size={22} />
        <b>Physical</b>
        <button type="button" onClick={onClose} aria-label="Close spec">
          <svg viewBox="0 0 12 12" aria-hidden>
            <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
      </header>
      <section>
        <h3>Colour</h3>
        <ul className="ph-sw">
          {SWATCHES.map((s) => (
            <li key={s.name}>
              <i style={{ background: s.hex }} />
              <b>{s.name}</b>
              <code>{s.hex}</code>
              <span>{s.use}</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h3>Type</h3>
        <p className="ph-spec-type">
          <span className="ph-st-a">Archivo</span> variable, width 62 to 125. Wide and heavy for the name, narrow for numbers.
        </p>
        <p className="ph-spec-type">
          <span className="ph-st-b">JetBrains Mono</span> for indexes and small print only.
        </p>
      </section>
      <section>
        <h3>Interaction</h3>
        <dl className="ph-rules">
          {RULES.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>
    </aside>
  );
}
