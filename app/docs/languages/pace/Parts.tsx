"use client";

// The components. Templates are assembled from these; nothing is drawn twice.
import { useEffect, useRef, useState } from "react";
import { Wordmark, Photo } from "./Logo";
import { Count, reduced, useSeen } from "./Momentum";
import { EMAIL, SPLITS, WORK } from "./data";

export type BtnKind = "primary" | "accent" | "secondary" | "ghost";
export type BtnState = "hover" | "press" | "focus" | "disabled" | "loading";

export function Button({ kind = "primary", size = "md", children, arrow, state, onClick }: { kind?: BtnKind; size?: "sm" | "md" | "lg"; children: React.ReactNode; arrow?: boolean; state?: BtnState; onClick?: () => void }) {
  return (
    <button
      className={`pc-btn pc-btn-${kind} pc-btn-${size} ${state ? `is-${state}` : ""}`}
      disabled={state === "disabled"}
      aria-busy={state === "loading" || undefined}
      onClick={onClick}
      type="button"
    >
      <span>{children}</span>
      {arrow && <Arrow />}
      {state === "loading" && <i className="pc-btn-run" aria-hidden />}
    </button>
  );
}

/** The pace arrow: a line with a cut head. Its tail stretches when the button is hovered. */
export function Arrow() {
  return (
    <span className="pc-arrow" aria-hidden>
      <i />
      <svg width="10" height="12" viewBox="0 0 10 12">
        <path d="M1 1 L8.5 6 L1 11" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" />
      </svg>
    </span>
  );
}

export function Tag({ children, tone }: { children: React.ReactNode; tone?: "accent" | "live" | "wait" | "solid" }) {
  return (
    <span className={`pc-tag ${tone ? `pc-tag-${tone}` : ""}`}>
      {tone === "live" && <i className="pc-tag-i-run" aria-hidden />}
      {tone === "wait" && <i className="pc-tag-i-wait" aria-hidden />}
      {children}
    </span>
  );
}

/** Nav. The Surge marker under the active link snaps across when you pick another. */
export function Nav({ initial = "Work", demo = true }: { initial?: string; demo?: boolean }) {
  const links = ["Work", "Research", "About"];
  const [active, setActive] = useState(initial);
  const i = links.indexOf(active);
  return (
    <nav className="pc-nav">
      <Wordmark size={30} />
      <div className="pc-nav-links" style={{ "--i": i } as React.CSSProperties}>
        {links.map((l) => (
          <a
            key={l}
            href={demo ? undefined : `#${l.toLowerCase()}`}
            className={l === active ? "on" : ""}
            onClick={() => setActive(l)}
            role="link"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && setActive(l)}
          >
            {l}
          </a>
        ))}
        <i className="pc-nav-mark" aria-hidden />
      </div>
      <div className="pc-nav-end">
        <Button kind="ghost" size="sm">
          Résumé
        </Button>
        <Button kind="accent" size="sm" arrow>
          Ask
        </Button>
      </div>
    </nav>
  );
}

export function Stat({ value, label, note, accent, children }: { value: React.ReactNode; label: string; note?: string; accent?: boolean; children?: React.ReactNode }) {
  return (
    <div className={`pc-stat ${accent ? "pc-stat-accent" : ""}`}>
      {children}
      <b className="pc-stat-v">{value}</b>
      <span className="pc-stat-l">{label}</span>
      {note && <em className="pc-stat-n">{note}</em>}
    </div>
  );
}

export function WorkCard({ i = 0, photo = true, n }: { i?: number; photo?: boolean; n?: number }) {
  const w = WORK[i];
  return (
    <article className={`pc-card ${photo ? "" : "pc-card-text"}`} tabIndex={0}>
      {photo && <Photo className="pc-card-photo" label="project image" />}
      <i className="pc-card-streak" aria-hidden />
      <div className="pc-card-body">
        <div className="pc-card-top">
          <span>{String(n ?? i + 1).padStart(2, "0")}</span>
          <span>{w.area}</span>
        </div>
        <h4 className="pc-card-name">{w.name}</h4>
        <p>{w.line}</p>
        <div className="pc-card-num">
          <b>{w.value}</b>
          <span>{w.label}</span>
        </div>
        <div className="pc-card-foot">
          <div className="pc-card-tags">
            {w.tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
          <Arrow />
        </div>
      </div>
    </article>
  );
}

/** Splits: experience as a race board. Each bar is the role's length on one shared clock. */
export function Splits({ compact }: { compact?: boolean }) {
  const [ref, on] = useSeen<HTMLDivElement>();
  const max = Math.max(...SPLITS.map((s) => s.months));
  const rows = compact ? SPLITS.slice(0, 3) : SPLITS;
  return (
    <div ref={ref} className={`pc-splits ${on ? "is-on" : ""} ${compact ? "pc-splits-compact" : ""}`}>
      <div className="pc-splits-head">
        <span>Lap</span>
        <span>When</span>
        <span>Role</span>
        <span>Split</span>
        <span>Result</span>
      </div>
      {rows.map((s, i) => (
        <div className={`pc-split ${s.live ? "is-live" : ""}`} key={s.lap} tabIndex={0}>
          <span className="pc-split-lap">{s.lap}</span>
          <span className="pc-split-when">{s.when}</span>
          <span className="pc-split-what">
            <b>{s.what}</b>
            <em>{s.where}</em>
          </span>
          <span className="pc-split-bar">
            <i style={{ width: `${(s.months / max) * 100}%`, transitionDelay: `${i * 90}ms` }} />
            <small>{s.live ? "now" : `${s.months} mo`}</small>
          </span>
          <span className="pc-split-res">{s.result}</span>
        </div>
      ))}
    </div>
  );
}

/** The ask field. A pace bar under it reads your typing speed. Demo only. */
export function Ask({ compact, onSend }: { compact?: boolean; onSend?: (q: string) => void }) {
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const last = useRef(0);
  const rate = useRef(0);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const decay = () => {
    rate.current *= 0.94;
    if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, rate.current / 12)})`;
    raf.current = rate.current > 0.05 ? requestAnimationFrame(decay) : 0;
  };
  return (
    <form
      className={`pc-ask ${compact ? "pc-ask-compact" : ""} ${busy ? "is-busy" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (!q.trim()) return;
        setBusy(true);
        setTimeout(() => {
          setBusy(false);
          onSend?.(q);
          setQ("");
        }, 1100);
      }}
    >
      <span className="pc-ask-k" aria-hidden>
        Ask
      </span>
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          const now = performance.now();
          const dt = Math.max(30, now - last.current);
          last.current = now;
          rate.current = rate.current * 0.6 + (1000 / dt) * 0.4; // keys per second
          if (!raf.current && !reduced()) raf.current = requestAnimationFrame(decay);
        }}
        placeholder="What did the agents at Waters do?"
        aria-label="Ask about my work"
      />
      <button type="submit" className="pc-ask-go" aria-label="Send">
        <Arrow />
      </button>
      <i className="pc-ask-pace" ref={bar} aria-hidden />
      <i className="pc-ask-run" aria-hidden />
    </form>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" className={`pc-toggle ${on ? "on" : ""}`} role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span className="pc-toggle-track">
        <span className="pc-toggle-knob" />
      </span>
      {label}
    </button>
  );
}

/** Hover or focus a child to see the tip. Snaps in, leaves fast. */
export function Tip({ tip, children }: { tip: string; children: React.ReactNode }) {
  return (
    <span className="pc-tip" tabIndex={0}>
      {children}
      <span className="pc-tip-bubble" role="tooltip">
        {tip}
      </span>
    </span>
  );
}

/** A toast with its own clock: the bar drains, then it leaves. */
export function Toast({ title, line, onDone }: { title: string; line: string; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="pc-toast" role="status">
      <span className="pc-toast-mark" aria-hidden>
        <svg width="14" height="14" viewBox="0 0 14 14">
          <path d="M2 7.5 L5.5 11 L12 3" fill="none" stroke="currentColor" strokeWidth="2.2" />
        </svg>
      </span>
      <div>
        <b>{title}</b>
        <span>{line}</span>
      </div>
      <i className="pc-toast-clock" aria-hidden />
    </div>
  );
}

/** Hold to commit. A ring fills while you hold; let go early and it rewinds. */
export function HoldButton({ onDone, label = "Hold to copy email" }: { onDone: () => void; label?: string }) {
  const [hold, setHold] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const start = () => {
    setHold(true);
    timer.current = setTimeout(() => {
      setHold(false);
      navigator.clipboard?.writeText(EMAIL).catch(() => {});
      onDone();
    }, 800);
  };
  const stop = () => {
    setHold(false);
    if (timer.current) clearTimeout(timer.current);
  };
  return (
    <button
      type="button"
      className={`pc-hold ${hold ? "is-holding" : ""}`}
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && start()}
      onKeyUp={stop}
    >
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
        <circle cx="11" cy="11" r="9" className="pc-hold-track" />
        <circle cx="11" cy="11" r="9" className="pc-hold-fill" transform="rotate(-90 11 11)" />
      </svg>
      {label}
    </button>
  );
}

export { Count };
