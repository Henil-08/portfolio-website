"use client";

// The components. Every template is assembled from these, nothing is drawn twice.
// Anything you can press has a solid edge a shade darker than itself, and sinks into it.
import { useState } from "react";
import Gir, { type Mood } from "./Gir";
import { Lockup, Photo, Sticker } from "./Logo";
import { ROLES_TIMELINE, WORK } from "./data";

export type ButtonKind = "primary" | "ink" | "secondary" | "ghost";

export function Button({ kind = "primary", size = "md", children, icon }: { kind?: ButtonKind; size?: "sm" | "md" | "lg"; children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <button className={`btn btn-${kind} btn-${size}`}>
      {icon}
      <span>{children}</span>
    </button>
  );
}

export function Arrow() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden className="arrow">
      <path d="M2.5 8h10M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Tag({ children, tone }: { children: React.ReactNode; tone?: "accent" | "live" | "wait" | "hot" }) {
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

export function Nav({ active = "Work", ask = true }: { active?: string; ask?: boolean }) {
  return (
    <nav className="nav">
      <Lockup size={26} />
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
        {ask && (
          <Button kind="primary" size="sm">
            Ask Gir
          </Button>
        )}
      </div>
    </nav>
  );
}

export function WorkCard({ i = 0, photo = true, tilt }: { i?: number; photo?: boolean; tilt?: number }) {
  const w = WORK[i];
  return (
    <article className="card">
      {photo && <Photo className="card-photo" label="project image" />}
      <div className="card-sticker">
        <Sticker value={w.value} size={photo ? 96 : 84} tilt={tilt ?? [-9, 7, -5][i]} />
      </div>
      <div className="card-body">
        <span className="card-label">{w.label}</span>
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
    <ol className="tl">
      {ROLES_TIMELINE.map((r, i) => (
        <li className={`tl-row ${i === 0 ? "now" : ""}`} key={r.what + r.when}>
          <span className="tl-mark" />
          <span className="tl-when">{r.when}</span>
          <span className="tl-what">
            {r.what} <em>{r.where}</em>
          </span>
          <span className="tl-res">{r.result}</span>
        </li>
      ))}
    </ol>
  );
}

/** The agent field. Focus: Gir listens. Enter: Gir works, then answers happy. Demo only. */
export function Ask({ compact, placeholder = "Ask Gir about my work" }: { compact?: boolean; placeholder?: string }) {
  const [mood, setMood] = useState<Mood>("idle");
  const [q, setQ] = useState("");
  return (
    <form
      className={`ask ${compact ? "ask-compact" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        setMood("think");
        setTimeout(() => setMood("happy"), 1500);
        setTimeout(() => setMood("idle"), 3400);
      }}
    >
      <span className="ask-gir">
        <Gir size={compact ? 38 : 50} mood={mood} />
      </span>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setMood("focus")}
        onBlur={() => setMood((m) => (m === "focus" ? "idle" : m))}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      <button type="submit" className="ask-go" aria-label="Send">
        <Arrow />
      </button>
    </form>
  );
}

/** Nothing here yet: Gir naps. */
export function Empty({ title, line }: { title: string; line: string }) {
  return (
    <div className="empty">
      <Gir size={96} mood="sleep" live={false} />
      <b>{title}</b>
      <span>{line}</span>
    </div>
  );
}

/** Working: Gir thinks, the bar fills. */
export function Loading({ line }: { line: string }) {
  return (
    <div className="loading">
      <Gir size={56} mood="think" live={false} />
      <div>
        <b>{line}</b>
        <span className="loading-bar">
          <i />
        </span>
      </div>
    </div>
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
