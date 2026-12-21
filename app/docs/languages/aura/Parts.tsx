"use client";

// Components. Quiet by default: stone surfaces, hairlines, light type. When something is active it
// borrows the field's light (var(--au-key)); when something succeeds it pulses once.
import { useEffect, useRef, useState } from "react";
import AuraField from "./Field";
import { Halo, Lockup } from "./Logo";
import { clock, MOOD, mix, paletteOf, type Palette } from "./aura";
import { JOURNEY, WORK } from "./data";

/** Track the pointer inside an element as --mx / --my, for light that sits under the finger. */
function trackPointer(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - r.left}px`);
  el.style.setProperty("--my", `${e.clientY - r.top}px`);
}

export function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path d="M2.5 7h9M7.5 3l4 4-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type BtnKind = "primary" | "secondary" | "ghost" | "light";
export function Button({
  kind = "primary",
  size = "md",
  icon,
  state,
  loading,
  disabled,
  onClick,
  children,
}: {
  kind?: BtnKind;
  size?: "sm" | "md" | "lg";
  icon?: React.ReactNode;
  /** Force a state, for the specimen rows. */
  state?: "hover" | "focus" | "press";
  loading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      className={`au-btn b-${kind} s-${size} ${state ? `is-${state}` : ""} ${loading ? "is-loading" : ""}`}
      onPointerMove={trackPointer}
      onClick={onClick}
      disabled={disabled}
      aria-busy={loading || undefined}
    >
      {loading ? <Halo size={size === "sm" ? 14 : 16} className="au-spin" /> : null}
      <span>{children}</span>
      {icon && !loading ? <i>{icon}</i> : null}
    </button>
  );
}

export function Tag({ tone = "plain", children }: { tone?: "plain" | "light" | "live" | "quiet"; children: React.ReactNode }) {
  return (
    <span className={`au-tag t-${tone}`}>
      {tone === "live" && <Halo size={11} className="au-tag-halo" />}
      {children}
    </span>
  );
}

export function MoodChip({ hour, palette }: { hour: number; palette: Palette }) {
  return (
    <span className="au-moodchip">
      <span className="au-moodchip-swatch" style={{ background: `radial-gradient(circle at 65% 70%, ${palette.stops[0]}, ${palette.stops[2]} 70%, ${palette.base})` }} />
      <b>{clock(hour)}</b>
      <em>{MOOD[palette.mood].name}</em>
    </span>
  );
}

export function Nav({ hour, palette, active = "Work", tone = "flat" }: { hour: number; palette: Palette; active?: string; tone?: "flat" | "light" }) {
  const [on, setOn] = useState(active);
  return (
    <nav className="au-nav">
      <Lockup size={26} tone={tone} palette={palette} />
      <div className="au-nav-links" onPointerMove={trackPointer}>
        {["Work", "About", "Writing", "Contact"].map((l) => (
          <button key={l} className={on === l ? "on" : ""} onClick={() => setOn(l)}>
            {l}
          </button>
        ))}
      </div>
      <MoodChip hour={hour} palette={palette} />
    </nav>
  );
}

export function Stat({ value, label, big }: { value: string; label: string; big?: boolean }) {
  return (
    <div className={`au-stat ${big ? "is-big" : ""}`} onPointerMove={trackPointer}>
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}

export function WorkCard({ i, live = true }: { i: number; live?: boolean }) {
  const w = WORK[i];
  return (
    <article className="au-card" onPointerMove={trackPointer}>
      <AuraField palette={paletteOf(w.mood)} seed={w.seed} live={live} className="au-card-field">
        <div className="au-card-top" style={{ color: MOOD[w.mood].on }}>
          <span>0{i + 1}</span>
          <span>{MOOD[w.mood].name.toLowerCase()} light</span>
        </div>
        <h3 style={{ color: MOOD[w.mood].on }}>{w.name}</h3>
      </AuraField>
      <div className="au-card-body">
        <p>{w.line}</p>
        <div className="au-card-metric">
          <b>{w.value}</b>
          <span>{w.label}</span>
        </div>
        <div className="au-card-foot">
          <div className="au-row">
            {w.tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
          <span className="au-card-go">
            <Arrow />
          </span>
        </div>
      </div>
    </article>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className={`au-toggle ${on ? "on" : ""}`}>
      <button role="switch" aria-checked={on} onClick={() => onChange(!on)}>
        <span />
      </button>
      {label}
    </label>
  );
}

/** Ask field. The light behind it wakes on focus and quickens while you type; sending pulses once. */
export function Ask({ onSent }: { onSent?: () => void }) {
  const [v, setV] = useState("");
  const [sent, setSent] = useState(false);
  const [pulse, setPulse] = useState(0);
  const box = useRef<HTMLFormElement>(null);
  const energy = useRef(0);
  useEffect(() => {
    let raf = 0;
    const loop = () => {
      energy.current *= 0.95;
      box.current?.style.setProperty("--au-energy", energy.current.toFixed(3));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <form
      ref={box}
      className={`au-ask ${sent ? "is-sent" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (!v.trim()) return;
        setSent(true);
        setPulse((p) => p + 1);
        setV("");
        onSent?.();
        setTimeout(() => setSent(false), 2600);
      }}
    >
      <span className="au-ask-glow" aria-hidden />
      <span key={pulse} className={pulse ? "au-ask-pulse" : ""} aria-hidden />
      <Halo size={18} className="au-ask-halo" />
      <input
        value={v}
        onChange={(e) => {
          setV(e.target.value);
          energy.current = Math.min(1, energy.current + 0.28);
        }}
        placeholder={sent ? "Sent. The agent answers from my work." : "Ask about my work"}
        aria-label="Ask about my work"
      />
      <button type="submit" aria-label="Send" disabled={!v.trim()}>
        <Arrow />
      </button>
    </form>
  );
}

/**
 * Daylight: my work as one long day. Morning is where it started, evening is now. Pick a point
 * and the light gathers there.
 */
export function Daylight() {
  const [sel, setSel] = useState(JOURNEY.length - 1);
  const x = (h: number) => ((h - 4) / 19) * 100;
  const j = JOURNEY[sel];
  const p = paletteOf(j.hour < 10 ? "morning" : j.hour < 16 ? "day" : j.hour < 21 ? "evening" : "night");
  return (
    <div className="au-daylight" style={{ "--x": `${x(j.hour)}%`, "--au-key": p.key } as React.CSSProperties}>
      <div className="au-daylight-band">
        <span className="au-daylight-gather" />
        {["05:00", "10:00", "16:00", "21:00"].map((t) => (
          <i key={t} style={{ left: `${x(Number(t.slice(0, 2)))}%` }}>
            {t}
          </i>
        ))}
        {JOURNEY.map((s, i) => (
          <button key={s.when} className={i === sel ? "on" : ""} style={{ left: `${x(s.hour)}%` }} onClick={() => setSel(i)} onPointerEnter={() => setSel(i)} aria-label={`${s.when} ${s.what}`}>
            <Halo size={i === sel ? 22 : 14} lean={90} />
          </button>
        ))}
      </div>
      <div className="au-daylight-list">
        {JOURNEY.map((s, i) => (
          <button key={s.when} className={i === sel ? "on" : ""} onClick={() => setSel(i)} onPointerEnter={() => setSel(i)}>
            <em>{s.when}</em>
            <b>{s.what}</b>
            <span>{s.where}</span>
          </button>
        ))}
      </div>
      <div className="au-daylight-detail" key={sel}>
        <em>{j.when}</em>
        <p>
          <b>{j.what}</b>, {j.where}
        </p>
        <span>{j.result}</span>
      </div>
    </div>
  );
}

export function Toast({ title, body, show }: { title: string; body: string; show: boolean }) {
  return (
    <div className={`au-toast ${show ? "on" : ""}`} role="status" aria-live="polite">
      <span className="au-toast-ring" aria-hidden>
        <Halo size={20} />
      </span>
      <div>
        <b>{title}</b>
        <span>{body}</span>
      </div>
    </div>
  );
}

export function Tip({ tip, children }: { tip: string; children: React.ReactNode }) {
  return (
    <span className="au-tip" tabIndex={0}>
      {children}
      <span className="au-tip-box" role="tooltip">
        {tip}
      </span>
    </span>
  );
}

/** A palette swatch that shows a mood as light, with its stops underneath. */
export function MoodSwatch({ id, active, onPick }: { id: keyof typeof MOOD; active?: boolean; onPick?: () => void }) {
  const m = MOOD[id];
  return (
    <figure className={`au-mood ${active ? "on" : ""}`}>
      <button
        className="au-mood-light"
        onClick={onPick}
        style={{
          background: `radial-gradient(70% 90% at 28% 80%, ${m.stops[0]} 0%, ${m.stops[0]}00 70%), radial-gradient(60% 80% at 80% 24%, ${m.stops[1]} 0%, ${m.stops[1]}00 70%), radial-gradient(60% 70% at 70% 95%, ${m.stops[2]} 0%, ${m.stops[2]}00 70%), radial-gradient(50% 60% at 8% 10%, ${m.stops[3]} 0%, ${m.stops[3]}00 70%), ${m.base}`,
          color: m.on,
        }}
      >
        <span>{m.name}</span>
        <em>{m.hours}</em>
      </button>
      <div className="au-mood-stops">
        {[m.base, ...m.stops].map((c, k) => (
          <div key={k}>
            <i style={{ background: c }} />
            <b>{m.names[k]}</b>
            <span>{c}</span>
          </div>
        ))}
        <div>
          <i style={{ background: m.key, boxShadow: `0 0 0 3px ${mix(m.key, m.base, 0.6)}` }} />
          <b>Glow</b>
          <span>{m.key}</span>
        </div>
      </div>
      <figcaption>{m.note}</figcaption>
    </figure>
  );
}
