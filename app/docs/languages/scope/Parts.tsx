"use client";

// The components. Every template is assembled from these, nothing is drawn twice.
import { useState } from "react";
import { Mark, Photo, Wordmark } from "./Logo";
import { Settle, Spark } from "./Trace";
import { ROLES_TIMELINE, WORK, type Reading } from "./data";

export function Button({ kind = "primary", size = "md", children, icon, kbd }: { kind?: "primary" | "solid" | "secondary" | "ghost"; size?: "sm" | "md" | "lg"; children: React.ReactNode; icon?: React.ReactNode; kbd?: string }) {
  return (
    <button className={`btn btn-${kind} btn-${size}`}>
      {icon}
      <span>{children}</span>
      {kbd && <kbd>{kbd}</kbd>}
    </button>
  );
}

export function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden className="arrow">
      <path d="M1.5 7h10M8 3.5 11.5 7 8 10.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

/** A tag reads like a channel label on a scope: a colour bar and a mono name. */
export function Tag({ children, ch, tone }: { children: React.ReactNode; ch?: 1 | 2 | 3 | 4; tone?: "pass" | "wait" | "on" }) {
  return (
    <span className={`tag ${ch ? `ch${ch}` : ""} ${tone ? `tag-${tone}` : ""}`}>
      {tone === "pass" || tone === "wait" ? <i className="tag-led" /> : <i className="tag-bar" />}
      {children}
    </span>
  );
}

/** A readout: label, value with its unit, the trace the value comes from, and a one-line note. */
export function Readout({ r, accent, size = "md" }: { r: Reading; accent?: boolean; size?: "md" | "lg" }) {
  return (
    <div className={`ro ro-${size} ${accent ? "ro-key" : ""}`}>
      <span className="ro-label">{r.label}</span>
      <b className="ro-val">
        <Settle to={r.num} dec={r.dec} />
        {r.unit && <small>{r.unit}</small>}
      </b>
      {r.trace ? <Spark trace={r.trace} tone={accent ? "accent" : "muted"} h={size === "lg" ? 44 : 32} /> : <span className="ro-flat" />}
      <span className="ro-note">{r.note}</span>
    </div>
  );
}

export function Nav({ active = "Work" }: { active?: string }) {
  return (
    <nav className="nav">
      <Wordmark size={24} tone="mono" />
      <div className="nav-links">
        {["Work", "Research", "About"].map((l) => (
          <a key={l} className={l === active ? "on" : ""}>
            {l}
          </a>
        ))}
      </div>
      <div className="nav-end">
        <Button kind="ghost" size="sm">
          Résumé
        </Button>
        <Button kind="secondary" size="sm" icon={<Mark size={11} tone="mono" />} kbd="/">
          Ask
        </Button>
      </div>
    </nav>
  );
}

/** Project card: a small screen with the trace behind the headline number, then the name. */
export function WorkCard({ i = 0, photo = false, accent = false }: { i?: number; photo?: boolean; accent?: boolean }) {
  const w = WORK[i];
  return (
    <article className="card">
      {photo ? (
        <Photo className="card-photo" label="project image" />
      ) : (
        <div className="card-screen grat">
          <div className="card-top">
            <span>{w.area}</span>
            <span>{String(i + 1).padStart(2, "0")}</span>
          </div>
          <div className="card-read">
            <b>
              <Settle to={w.read.num} dec={w.read.dec} />
              <small>{w.read.unit}</small>
            </b>
            <span>
              {w.read.label} · {w.read.note}
            </span>
          </div>
          <Spark trace={w.read.trace!} tone={accent ? "accent" : "muted"} h={40} className="card-spark" />
        </div>
      )}
      <div className="card-body">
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

const Y0 = 2022;
const Y1 = 2027;

/** Experience as a timing diagram: years run left to right, each role is a bus that is high while it ran. */
export function Timeline() {
  const pct = (y: number) => ((y - Y0) / (Y1 - Y0)) * 100;
  return (
    <div className="td">
      <div className="td-row td-clock">
        <span className="td-name">Year</span>
        <div className="td-lane">
          {Array.from({ length: Y1 - Y0 }, (_, i) => (
            <span key={i} className="td-tick" style={{ left: `${pct(Y0 + i)}%`, width: `${100 / (Y1 - Y0)}%` }}>
              {Y0 + i}
            </span>
          ))}
        </div>
        <span />
      </div>
      {ROLES_TIMELINE.map((r) => (
        <div className="td-row" key={r.what + r.when}>
          <span className="td-name">
            <b>{r.what}</b>
            <em>
              {r.where} · {r.when}
            </em>
          </span>
          <div className="td-lane">
            <span className="td-low" />
            <span className={`td-bus ${r.open ? "open" : ""}`} style={{ left: `${pct(r.from)}%`, width: `${pct(r.to) - pct(r.from)}%` }}>
              {r.where}
            </span>
          </div>
          <span className="td-res">{r.result}</span>
        </div>
      ))}
    </div>
  );
}

type AskState = "idle" | "focus" | "think" | "done";

/** The ask field, as a command line. Focus: the mark lights. Enter: the beam runs while it works. Demo only. */
export function Ask({ compact }: { compact?: boolean }) {
  const [st, setSt] = useState<AskState>("idle");
  const [q, setQ] = useState("");
  return (
    <form
      className={`ask ask-${st} ${compact ? "ask-compact" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        setSt("think");
        setTimeout(() => setSt("done"), 1600);
        setTimeout(() => setSt("idle"), 3400);
      }}
    >
      <span className="ask-scope" key={st === "done" ? "done" : "x"}>
        <Mark size={compact ? 13 : 15} tone={st === "idle" ? "mono" : "accent"} draw={st === "done"} />
      </span>
      <span className="ask-prompt">›</span>
      <span className="ask-field">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => setSt("focus")}
          onBlur={() => setSt((s) => (s === "focus" ? "idle" : s))}
          placeholder={st === "think" ? "working" : "Ask about my work"}
          aria-label="Ask about my work"
          spellCheck={false}
        />
      </span>
      <span className="ask-state">{st === "think" ? "RUN" : st === "done" ? "DONE" : st === "focus" ? "LISTEN" : "READY"}</span>
      <button type="submit" className="ask-go" aria-label="Send">
        ↵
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
      <em>{on ? "ON" : "OFF"}</em>
    </button>
  );
}
