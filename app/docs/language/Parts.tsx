"use client";

// The components. Every template is assembled from these, nothing is drawn twice.
import { useState } from "react";
import Dot, { type Mood } from "./Dot";
import { Photo, Pip, Wordmark, useMascot } from "./Logo";
import { ROLES_TIMELINE, WORK } from "./data";

export function Button({ kind = "primary", size = "md", children, icon }: { kind?: "primary" | "accent" | "secondary" | "ghost"; size?: "sm" | "md" | "lg"; children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <button className={`btn btn-${kind} btn-${size}`}>
      {icon}
      <span>{children}</span>
    </button>
  );
}

export function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden className="arrow">
      <path d="M2 7h9M7.5 3.5 11 7l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Tag({ children, tone }: { children: React.ReactNode; tone?: "accent" | "live" | "wait" }) {
  return (
    <span className={`tag ${tone ? `tag-${tone}` : ""}`}>
      {(tone === "live" || tone === "wait") && <i />}
      {children}
    </span>
  );
}

export function Stat({ value, label, big }: { value: string; label: string; big?: boolean }) {
  return (
    <div className={`stat ${big ? "stat-big" : ""}`}>
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}

export function Nav({ active = "Work" }: { active?: string }) {
  const on = useMascot();
  return (
    <nav className="nav">
      <Wordmark size={26} live={false} />
      <div className="nav-links">
        {["Work", "Research", "About"].map((l) => (
          <a key={l} className={l === active ? "on" : ""}>
            {l}
          </a>
        ))}
      </div>
      <div className="nav-end">
        <Button kind="secondary" size="sm">
          Résumé
        </Button>
        <Button kind="primary" size="sm" icon={on ? <Dot size={18} tone="ink" live={false} /> : <Pip tone="volt" size={8} />}>
          Ask
        </Button>
      </div>
    </nav>
  );
}

export function WorkCard({ i = 0, photo = true }: { i?: number; photo?: boolean }) {
  const w = WORK[i];
  return (
    <article className="card">
      {photo && <Photo className="card-photo" label="project image" />}
      <div className="card-body">
        <div className="card-num">
          <b>{w.value}</b>
          <span>{w.label}</span>
        </div>
        <h4>{w.name}</h4>
        <p>{w.line}</p>
        <div className="card-foot">
          <div className="card-tags">
            {w.tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
          <span className="card-go">
            <Arrow />
          </span>
        </div>
      </div>
    </article>
  );
}

export function Timeline() {
  return (
    <div className="tl">
      {ROLES_TIMELINE.map((r) => (
        <div className="tl-row" key={r.what + r.when}>
          <span className="tl-when">{r.when}</span>
          <span className="tl-what">
            {r.what} <em>{r.where}</em>
          </span>
          <span className="tl-res">{r.result}</span>
        </div>
      ))}
    </div>
  );
}

/** The agent field. Focus: Dot listens. Enter: Dot thinks, then answers happy. Demo only. */
export function Ask({ compact }: { compact?: boolean }) {
  const [mood, setMood] = useState<Mood>("idle");
  const [q, setQ] = useState("");
  const on = useMascot();
  return (
    <form
      className={`ask ${compact ? "ask-compact" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        setMood("think");
        setTimeout(() => setMood("happy"), 1400);
        setTimeout(() => setMood("idle"), 3200);
      }}
    >
      {on ? <Dot size={compact ? 26 : 34} mood={mood} /> : <span className={`ask-pip ${mood}`}><Pip tone="volt" size={10} /></span>}
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setMood("focus")}
        onBlur={() => setMood((m) => (m === "focus" ? "idle" : m))}
        placeholder="Ask about my work"
        aria-label="Ask about my work"
      />
      <button type="submit" className="ask-go" aria-label="Send">
        <Arrow />
      </button>
    </form>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button className={`toggle ${on ? "on" : ""}`} role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span className="toggle-track">
        <span className="toggle-knob" />
      </span>
      {label}
    </button>
  );
}
