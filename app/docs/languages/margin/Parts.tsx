"use client";

// The components. Every template is assembled from these, nothing is drawn twice.
import { useState } from "react";
import { Lockup, Mark, Photo } from "./Logo";
import { Circled, Fn, Note, Tick, Under } from "./Pencil";
import { ROLES_TIMELINE, WORK } from "./data";

export function Button({ kind = "primary", size = "md", children, icon, hover }: { kind?: "primary" | "secondary" | "link"; size?: "sm" | "md" | "lg"; children: React.ReactNode; icon?: React.ReactNode; hover?: boolean }) {
  return (
    <button className={`btn btn-${kind} btn-${size} ${hover ? "is-hover" : ""}`}>
      <span>{children}</span>
      {icon}
    </button>
  );
}

export function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden className="arrow">
      <path d="M1.5 7h10.5M8 3l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  );
}

export function Tag({ children, tone }: { children: React.ReactNode; tone?: "key" | "done" | "open" }) {
  const body = (
    <span className={`tag ${tone ? `tag-${tone}` : ""}`}>
      {tone === "done" && <Tick size={13} seed={9} />}
      {children}
    </span>
  );
  return tone === "key" ? (
    <Circled seed={21} className="tag-ring">
      {body}
    </Circled>
  ) : (
    body
  );
}

/** A result, set like a figure in a paper. `mark` circles it; `fn` links it to a source. */
export function Stat({ value, label, mark, fn, n }: { value: string; label: string; mark?: boolean; fn?: number; n?: number }) {
  return (
    <div className={`stat ${mark ? "stat-key" : ""}`}>
      {n !== undefined && <span className="stat-n">Fig. {n}</span>}
      <b>
        {mark ? <Circled seed={12 + (n ?? 0)}>{value}</Circled> : value}
        {fn !== undefined && <Fn n={fn} />}
      </b>
      <span className="stat-l">{label}</span>
    </div>
  );
}

export function Nav({ active = "Work" }: { active?: string }) {
  return (
    <nav className="nav">
      <Lockup size={22} />
      <div className="nav-links">
        {["Work", "Research", "About"].map((l) =>
          l === active ? (
            <a key={l} className="on">
              <Under seed={l.length}>{l}</Under>
            </a>
          ) : (
            <a key={l}>{l}</a>
          ),
        )}
      </div>
      <div className="nav-end">
        <Button kind="link" size="sm">
          Résumé
        </Button>
        <Button kind="primary" size="sm">
          Ask about my work
        </Button>
      </div>
    </nav>
  );
}

/** A project as an index card: number, red header rule, the result circled, a note in the margin. */
export function WorkCard({ i = 0, photo = true }: { i?: number; photo?: boolean }) {
  const w = WORK[i];
  return (
    <article className="card">
      <div className="card-top">
        <span>No. {String(i + 1).padStart(2, "0")}</span>
        <span>{w.area}</span>
      </div>
      {photo && <Photo className="card-photo" label="project image" />}
      <div className="card-body">
        <h3 className="card-title">{w.name}</h3>
        <p>{w.line}</p>
        <div className="card-num">
          <b>
            <Circled seed={30 + i}>{w.value}</Circled>
          </b>
          <span>{w.label}</span>
        </div>
        <Note arrow="up" seed={40 + i} className="card-note">
          {w.note}
        </Note>
        <div className="card-foot">
          <div className="card-tags">
            {w.tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
          <span className="card-go">
            Read <Arrow />
          </span>
        </div>
      </div>
    </article>
  );
}

/** Experience as a ledger: when, what, and the result in the right-hand column. */
export function Timeline() {
  return (
    <div className="tl">
      <div className="tl-row tl-head">
        <span>Year</span>
        <span>Role</span>
        <span>Result</span>
      </div>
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

type AskState = "idle" | "focus" | "think" | "done";

/** The question line. Focus: the rule darkens. Enter: the loop goes round while it works, then a tick. Demo only. */
export function Ask({ compact }: { compact?: boolean }) {
  const [state, setState] = useState<AskState>("idle");
  const [q, setQ] = useState("");
  return (
    <form
      className={`ask ask-${state} ${compact ? "ask-compact" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        setState("think");
        setTimeout(() => setState("done"), 1600);
        setTimeout(() => setState("idle"), 3600);
      }}
    >
      <span className="ask-mark">{state === "done" ? <Tick size={compact ? 18 : 22} seed={6} /> : <Mark size={compact ? 30 : 38} seed={8} />}</span>
      <span className="ask-q">Q.</span>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setState("focus")}
        onBlur={() => setState((m) => (m === "focus" ? "idle" : m))}
        placeholder="Ask about my work"
        aria-label="Ask about my work"
      />
      <button type="submit" className="ask-go" aria-label="Send">
        <Arrow />
      </button>
    </form>
  );
}

/** A notebook checkbox: a ruled square, ticked in red pencil when on. */
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button className={`toggle ${on ? "on" : ""}`} role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span className="toggle-box">{on && <Tick size={20} seed={label.length} />}</span>
      {label}
    </button>
  );
}
