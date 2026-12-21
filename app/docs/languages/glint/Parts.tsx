"use client";

// The components. Every template is assembled from these. Anything with data-lit takes its rim
// light and shadow from the one lamp, so a whole screen reads as lit from the same place.
import { motion } from "framer-motion";
import { useId, useRef, useState } from "react";
import { EMAIL, ROLES, WORK } from "./data";
import { Flare, Hatch, Mark } from "./Logo";

type Kind = "primary" | "lamp" | "quiet" | "ghost";
type State = "hover" | "press" | "focus" | "disabled";

export function Button({
  kind = "primary",
  size = "md",
  state,
  icon,
  children,
  onClick,
  tip,
}: {
  kind?: Kind;
  size?: "sm" | "md" | "lg";
  state?: State;
  icon?: React.ReactNode;
  children: React.ReactNode;
  onClick?: () => void;
  tip?: string;
}) {
  return (
    <button
      className={`gl-btn gl-btn-${kind} gl-btn-${size} ${state ? `is-${state}` : ""}`}
      disabled={state === "disabled"}
      data-lit={kind === "ghost" ? undefined : ""}
      data-tip={tip}
      onClick={onClick}
    >
      <span>{children}</span>
      {icon}
    </button>
  );
}

export function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden className="gl-arrow">
      <path d="M2.5 7h8.5M7.5 3.2 11.3 7l-3.8 3.8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Tag({ children, tone }: { children: React.ReactNode; tone?: "lamp" | "live" | "quiet" }) {
  return (
    <span className={`gl-tag ${tone ? `gl-tag-${tone}` : ""}`}>
      {tone === "lamp" && <Flare size={14} />}
      {tone === "live" && <i />}
      {children}
    </span>
  );
}

export function Stat({ value, label, from, to, big }: { value: string; label: string; from?: number; to?: number; big?: boolean }) {
  return (
    <div className={`gl-stat ${big ? "gl-stat-big" : ""}`} data-lit="">
      <b className="gl-sheen">{value}</b>
      <span>{label}</span>
      {from !== undefined && to !== undefined && (
        <div className="gl-meter" aria-hidden>
          <i style={{ width: `${from}%` }} />
          <em style={{ left: `${from}%`, width: `${to - from}%` }} />
        </div>
      )}
    </div>
  );
}

const LINKS = ["Work", "Research", "About"];

export function Nav({ initial = "Work", compact }: { initial?: string; compact?: boolean }) {
  const [on, setOn] = useState(initial);
  const lid = useId();
  return (
    <nav className={`gl-nav ${compact ? "gl-nav-compact" : ""}`} data-lit="">
      <span className="gl-nav-brand">
        <Mark size={30} />
        <b>Henil Gajjar</b>
      </span>
      <div className="gl-nav-links">
        {LINKS.map((l) => (
          <a key={l} className={l === on ? "on" : ""} onClick={() => setOn(l)} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && setOn(l)}>
            {l === on && <motion.span layoutId={`nav-${lid}`} className="gl-nav-ind" data-lit="" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
            <span>{l}</span>
          </a>
        ))}
      </div>
      <div className="gl-nav-end">
        <Button kind="quiet" size="sm">
          Résumé
        </Button>
        <Button kind="primary" size="sm" icon={<Arrow />}>
          Ask
        </Button>
      </div>
    </nav>
  );
}

export function WorkCard({ i = 0, image = true }: { i?: number; image?: boolean }) {
  const w = WORK[i];
  return (
    <article className="gl-card" data-lit="" tabIndex={0}>
      {image && <Hatch className="gl-card-img" label="project image" />}
      <div className="gl-card-body">
        <span className="gl-card-area">{w.area}</span>
        <h4>{w.name}</h4>
        <p>{w.line}</p>
        <div className="gl-card-num">
          <b className="gl-sheen">{w.value}</b>
          <span>{w.label}</span>
        </div>
        <div className="gl-card-foot">
          <div className="gl-card-tags">
            {w.tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
          <span className="gl-card-go" data-lit="">
            <Arrow />
          </span>
        </div>
      </div>
    </article>
  );
}

const ANSWERS: [RegExp, string][] = [
  [/verilog|pass|fine|lora/i, "I fine-tuned Qwen2.5-Coder over 19 runs. pass@1 went from 17.3% to 44.9%, past a 14B base model nine times the size."],
  [/bug|verif|chip|uvm|agent/i, "Seven agents plan, write and run UVM tests from a spec sheet. Mutation testing: they caught 10 of 10 planted bugs."],
  [/waters|sql|sap|job|work/i, "At Waters I build agents for an SAP migration. SQL updates and validation went from 50 hours to 11."],
];

/** The ask field. While it thinks, a glint runs around its edge. Demo answers, facts only. */
export function Ask({ compact, thinking }: { compact?: boolean; thinking?: boolean }) {
  const [q, setQ] = useState(thinking ? "How did the verification agents do?" : "");
  const [state, setState] = useState<"idle" | "think" | "done">(thinking ? "think" : "idle");
  const [answer, setAnswer] = useState("");
  return (
    <div className={`gl-askwrap ${compact ? "gl-ask-compact" : ""}`}>
      <form
        className={`gl-ask is-${state}`}
        data-lit=""
        onSubmit={(e) => {
          e.preventDefault();
          const text = q.trim() || "What do you work on?";
          setState("think");
          setAnswer("");
          window.setTimeout(() => {
            setAnswer(ANSWERS.find(([re]) => re.test(text))?.[1] ?? ANSWERS[2][1]);
            setState("done");
          }, 1500);
        }}
      >
        <Flare size={22} className="gl-ask-flare" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about my work" aria-label="Ask about my work" />
        <button type="submit" className="gl-ask-go" aria-label="Send" data-lit="">
          <Arrow />
        </button>
      </form>
      {!compact && (
        <p className={`gl-ask-out ${state === "done" ? "on" : ""}`} aria-live="polite">
          {state === "think" ? <span className="gl-ask-wait">Looking through my work…</span> : answer || <span className="gl-ask-hint">Try “verilog”, “bugs” or “Waters”.</span>}
        </p>
      )}
    </div>
  );
}

/** A switch whose bead is polished: its highlight sits on the side facing the lamp. */
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button className={`gl-toggle ${on ? "on" : ""}`} role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span className="gl-toggle-track" data-lit="">
        <span className="gl-toggle-bead" data-lit="" />
      </span>
      {label}
    </button>
  );
}

const T0 = 2022;
const T1 = 2027;
const pct = (y: number) => ((y - T0) / (T1 - T0)) * 100;

/** Experience, lit by a beam you drag through time. Rows under the light come up; the rest rest. */
export function Timeline() {
  const [pos, setPos] = useState(2026.4);
  const area = useRef<HTMLDivElement>(null);
  const at = (x: number) => {
    const r = area.current?.getBoundingClientRect();
    if (!r) return pos;
    return T0 + Math.min(1, Math.max(0, (x - r.left) / r.width)) * (T1 - T0);
  };
  const dist = (r: (typeof ROLES)[number]) => (pos < r.year ? r.year - pos : pos > r.end ? pos - r.end : 0);
  const focus = [...ROLES].sort((a, b) => dist(a) - dist(b))[0];
  return (
    <div className="gl-tl">
      <div className="gl-tl-grid">
        <div className="gl-tl-years" aria-hidden>
          <span />
          <div>
            {[2022, 2023, 2024, 2025, 2026].map((y) => (
              <em key={y} style={{ left: `${pct(y)}%` }}>
                {y}
              </em>
            ))}
          </div>
        </div>
        {ROLES.map((r) => {
          const lit = Math.max(0, 1 - dist(r) / 0.9);
          return (
            <div className={`gl-tl-row ${r === focus ? "on" : ""}`} key={r.what + r.when} style={{ "--lit": lit.toFixed(2) } as React.CSSProperties}>
              <span className="gl-tl-label">
                <b>{r.what}</b>
                <em>{r.where}</em>
              </span>
              <div className="gl-tl-lane">
                <i style={{ left: `${pct(r.year)}%`, width: `${Math.max(1.2, pct(r.end) - pct(r.year))}%` }} />
              </div>
            </div>
          );
        })}
        <div
          className="gl-tl-hit"
          ref={area}
          role="slider"
          tabIndex={0}
          aria-label="Move the light through my experience"
          aria-valuemin={T0}
          aria-valuemax={T1}
          aria-valuenow={Number(pos.toFixed(1))}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setPos(at(e.clientX));
          }}
          onPointerMove={(e) => e.buttons && setPos(at(e.clientX))}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setPos((p) => Math.max(T0, p - 0.25));
            if (e.key === "ArrowRight") setPos((p) => Math.min(T1, p + 0.25));
          }}
        >
          <span className="gl-tl-beam" style={{ left: `${pct(pos)}%` }}>
            <Flare size={30} />
          </span>
        </div>
      </div>
      <div className="gl-tl-detail" data-lit="">
        <span>{focus.when}</span>
        <b>
          {focus.what} <em>{focus.where}</em>
        </b>
        <p>{focus.result}</p>
      </div>
    </div>
  );
}

/** Toast and tooltip, together: copy the email, the toast slides up and a glint crosses it once. */
export function ToastDemo() {
  const [n, setN] = useState(0);
  const [show, setShow] = useState(true);
  const timer = useRef(0);
  return (
    <div className="gl-toastdemo">
      <div className="gl-row">
        <Button
          kind="quiet"
          tip={EMAIL}
          onClick={() => {
            navigator.clipboard?.writeText(EMAIL).catch(() => {});
            setN((v) => v + 1);
            setShow(true);
            window.clearTimeout(timer.current);
            timer.current = window.setTimeout(() => setShow(false), 2600);
          }}
        >
          Copy my email
        </Button>
        <span className="gl-tipdemo" data-lit="">
          Tooltip
          <span className="gl-tip-static">{EMAIL}</span>
        </span>
      </div>
      <div className={`gl-toast ${show ? "on" : ""}`} key={n} data-lit="" role="status">
        <Flare size={20} />
        <span>
          <b>Email copied</b>
          <em>{EMAIL}</em>
        </span>
      </div>
    </div>
  );
}
