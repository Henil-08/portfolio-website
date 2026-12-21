"use client";

// Motion demos. Nothing in Glint moves on its own except the light; things answer when you come
// near. These are the playable versions of that rule.
import { useRef, useState } from "react";
import { EASE } from "./tokens";
import { Flare, Mark, Wordmark } from "./Logo";
import { Button, Stat, Toggle } from "./Parts";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Drag the lamp. Its height sets how far the light reaches and how long the shadows fall. */
export function LampStage() {
  const stage = useRef<HTMLDivElement>(null);
  const [p, setP] = useState({ x: 0.78, y: 0.16 });
  const [h, setH] = useState(45);
  const [on, setOn] = useState(true);
  const move = (e: React.PointerEvent) => {
    const r = stage.current?.getBoundingClientRect();
    if (!r) return;
    setP({ x: clamp((e.clientX - r.left) / r.width), y: clamp((e.clientY - r.top) / r.height) });
  };
  return (
    <div className="gl-stagewrap">
      <div
        className="gl-stage gl-dark"
        ref={stage}
        data-lamp=""
        data-lx={p.x}
        data-ly={p.y}
        style={{ "--slx": `${p.x * 100}%`, "--sly": `${p.y * 100}%`, "--reach": `${260 + h * 9}px`, "--sk": (1.9 - h / 75).toFixed(2) } as React.CSSProperties}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e);
        }}
        onPointerMove={(e) => e.buttons && move(e)}
      >
        <div className="gl-stage-glow" aria-hidden />
        <div className="gl-stage-objs">
          <Wordmark size={104} lit />
          <div className="gl-stage-row">
            <Stat value="10/10" label="planted bugs caught" />
            <div className="gl-stage-panel" data-lit="">
              <Mark size={64} lit />
              <span>
                <b>AI in Verification</b>
                <em>Seven agents that write and run chip tests.</em>
              </span>
            </div>
            <div className="gl-stage-ctl">
              <Button kind="primary">See the work</Button>
              <Toggle on={on} onChange={setOn} label="Lit" />
            </div>
          </div>
        </div>
        <span className="gl-stage-lamp" style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }} aria-hidden>
          <Flare size={56} />
        </span>
        <span className="gl-stage-hint">Drag anywhere to move the lamp</span>
      </div>
      <label className="gl-slider">
        <span>Lamp height</span>
        <input type="range" min={0} max={100} value={h} onChange={(e) => setH(Number(e.target.value))} aria-label="Lamp height" />
        <em>{h < 34 ? "low, raking" : h < 67 ? "desk" : "high, soft"}</em>
      </label>
    </div>
  );
}

/** Turn the object under the lamp. The highlight slides the other way, like a phone in your hand. */
export function Tilt() {
  const ref = useRef<HTMLDivElement>(null);
  const set = (nx: number, ny: number) => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", `${(-ny * 16).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(nx * 20).toFixed(2)}deg`);
    el.style.setProperty("--hx", `${((0.5 - nx) * 100).toFixed(1)}%`);
    el.style.setProperty("--hy", `${((0.5 - ny) * 100).toFixed(1)}%`);
  };
  return (
    <div
      className="gl-tiltwrap"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        ref.current?.classList.add("live");
        set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        ref.current?.classList.remove("live");
        set(0, 0);
      }}
    >
      <div className="gl-tilt" ref={ref}>
        <div className="gl-tilt-spec" aria-hidden />
        <Mark size={58} />
        <span className="gl-label">Verilog Coder</span>
        <b>44.9%</b>
        <em>pass@1, up from 17.3%</em>
      </div>
    </div>
  );
}

/** A glint crossing an edge, once. The arrival moment for a name, a number or a new panel. */
export function Sweep() {
  const [n, setN] = useState(0);
  return (
    <div className="gl-sweepdemo" key={n}>
      <div className="gl-sweep-line">
        <Wordmark size={76} />
      </div>
      <p className="gl-sweep-text">Every edge is exact.</p>
      <button className="gl-replay" onClick={() => setN((v) => v + 1)}>
        Replay
      </button>
    </div>
  );
}

/** Panels settle in: a short rise, blur to sharp. Calm, never bouncy. */
export function Settle() {
  const [n, setN] = useState(0);
  return (
    <div className="gl-settledemo">
      <div className="gl-settle" key={n}>
        {["Room", "Panel", "Raised"].map((t, i) => (
          <span key={t} style={{ animationDelay: `${i * 90}ms` }} data-lit="">
            {t}
          </span>
        ))}
      </div>
      <button className="gl-replay" onClick={() => setN((v) => v + 1)}>
        Replay
      </button>
    </div>
  );
}

export function Curves() {
  return (
    <div className="gl-curves">
      {EASE.map((e) => {
        const [a, b, c, d] = e.curve;
        return (
          <div className="gl-curve" key={e.name}>
            <svg viewBox="-6 -6 112 112" aria-hidden>
              <rect x="0" y="0" width="100" height="100" className="gl-curve-box" />
              <line x1="0" y1="100" x2="100" y2="0" className="gl-curve-diag" />
              <path d={`M0 100C${a * 100} ${100 - b * 100} ${c * 100} ${100 - d * 100} 100 0`} className="gl-curve-path" />
              <circle cx={a * 100} cy={100 - b * 100} r="2.4" className="gl-curve-h" />
              <circle cx={c * 100} cy={100 - d * 100} r="2.4" className="gl-curve-h" />
            </svg>
            <div className="gl-curve-run">
              <span style={{ animationTimingFunction: `cubic-bezier(${a}, ${b}, ${c}, ${d})` }} />
            </div>
            <b>{e.name}</b>
            <em>
              {e.ms === "lerp .12" ? "lerp 0.12 / frame" : `${e.ms}ms`} · ({a}, {b}, {c}, {d})
            </em>
            <p>{e.use}</p>
          </div>
        );
      })}
    </div>
  );
}
