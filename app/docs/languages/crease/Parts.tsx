"use client";

// The components. Every template is assembled from these, nothing is drawn twice.
// Shared behaviour: corners are cut at 45°, never rounded; anything that opens, unfolds along a
// crease; the inside of a fold is the only place Fold colour appears.
import { useEffect, useRef, useState } from "react";
import { Wordmark } from "./Logo";
import { ROLES_TIMELINE, WORK } from "./data";

export function Arrow({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" aria-hidden className="cr-arrow">
      <path d="M2 7h9.5M7 2.5 11.5 7 7 11.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="square" />
    </svg>
  );
}

type BtnKind = "primary" | "fold" | "secondary" | "ghost";
export function Button({
  kind = "primary",
  size = "md",
  children,
  icon,
  state,
  disabled,
  onClick,
}: {
  kind?: BtnKind;
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  icon?: React.ReactNode;
  state?: "hover" | "press" | "focus";
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button className={`cr-btn cr-btn-${kind} cr-btn-${size} ${state ? `is-${state}` : ""}`} disabled={disabled} onClick={onClick} type="button">
      <span className="cr-btn-label">{children}</span>
      {icon}
      <i className="cr-btn-flap" aria-hidden />
    </button>
  );
}

export function Tag({ children, tone }: { children: React.ReactNode; tone?: "fold" | "live" | "wait" | "ink" }) {
  return (
    <span className={`cr-tag ${tone ? `cr-tag-${tone}` : ""}`}>
      {(tone === "live" || tone === "wait") && <i />}
      {children}
    </span>
  );
}

export function Stat({ value, label, big }: { value: string; label: string; big?: boolean }) {
  return (
    <div className={`cr-stat ${big ? "cr-stat-big" : ""}`}>
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}

export function Nav({ active = "Work", dark }: { active?: string; dark?: boolean }) {
  const [on, setOn] = useState(active);
  return (
    <nav className="cr-nav">
      <Wordmark size={22} tone={dark ? "paper" : "auto"} />
      <div className="cr-nav-links">
        {["Work", "Research", "About"].map((l) => (
          <a key={l} className={l === on ? "on" : ""} onClick={() => setOn(l)}>
            {l}
          </a>
        ))}
      </div>
      <div className="cr-nav-end">
        <Button kind="ghost" size="sm">
          Résumé
        </Button>
        <Button kind="primary" size="sm" icon={<Arrow size={12} />}>
          Get in touch
        </Button>
      </div>
    </nav>
  );
}

/**
 * Project card: a folded leaflet. The cover shows the one number; open it and two more panels
 * unfold downward along their creases, Fold side up, with what's inside.
 */
export function WorkCard({ i = 0, open: forced, photo = true }: { i?: number; open?: boolean; photo?: boolean }) {
  const w = WORK[i];
  const [openS, setOpen] = useState(false);
  const open = forced ?? openS;
  return (
    <article className={`cr-card ${open ? "is-open" : ""}`}>
      <button className="cr-card-cover" onClick={() => setOpen(!open)} aria-expanded={open} type="button">
        {photo && <div className="cr-card-photo"><span>project image</span></div>}
        <div className="cr-card-body">
          <div className="cr-card-num">
            <b>{w.value}</b>
            <span>{w.label}</span>
          </div>
          <h4>{w.name}</h4>
          <p>{w.line}</p>
          <div className="cr-card-foot">
            <div className="cr-card-tags">
              {w.tags.map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
            <span className="cr-card-go">{open ? "Fold" : "Open"}</span>
          </div>
        </div>
        <i className="cr-card-corner" aria-hidden />
      </button>
      <div className="cr-card-panels" aria-hidden={!open}>
        <div className="cr-panel cr-panel-a">
          <div className="cr-panel-in">
            {w.inside.map(([k, v]) => (
              <div key={k} className="cr-spec">
                <span>{k}</span>
                <b>{v}</b>
              </div>
            ))}
          </div>
          <div className="cr-panel cr-panel-b">
            <div className="cr-panel-in">
              <span className="cr-panel-cta">
                Read the case study <Arrow />
              </span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/**
 * Experience as a pleated strip. Each role is one panel; the strip stays creased so you see the
 * whole run at a glance, and the role you point at pulls flat to be read.
 */
export function Timeline({ dense }: { dense?: boolean }) {
  const [on, setOn] = useState(0);
  return (
    <div className={`cr-tl ${dense ? "cr-tl-dense" : ""}`} onMouseLeave={() => setOn(0)}>
      {ROLES_TIMELINE.map((r, i) => {
        const open = i === on;
        return (
          <div key={r.what + r.when} className={`cr-tl-slot ${open ? "is-open" : ""}`} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} tabIndex={0}>
            <div className={`cr-tl-panel ${i % 2 ? "is-down" : "is-up"}`}>
              <span className="cr-tl-when">{r.when}</span>
              <span className="cr-tl-what">
                {r.what} <em>{r.where}</em>
              </span>
              <span className="cr-tl-res">{r.result}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const ANSWERS = [
  {
    q: "What did fine-tuning change?",
    k: /tun|verilog|model|pass/i,
    title: "Verilog Coder",
    a: "I fine-tuned Qwen2.5-Coder over 19 runs. pass@1 went from 17.3% to 44.9%, past a 14B base model nine times its size.",
  },
  {
    q: "What do your agents do at Waters?",
    k: /agent|waters|sql|work/i,
    title: "Waters",
    a: "I built the agentic framework for the company-wide S/4HANA migration. SQL updates and validation went from 50h to 11h, inside a 96h window.",
  },
  {
    q: "How do you check AI-written tests?",
    k: /test|bug|chip|verif/i,
    title: "AI in Verification",
    a: "Mutation testing. I plant stuck-at, inversion, swap and off-by-one bugs in the design. The agents' testbenches caught 10 of 10.",
  },
];

/** The ask field. Its folded corner is the send button; the question creases, the answer unfolds. */
export function Ask({ compact }: { compact?: boolean }) {
  const [q, setQ] = useState("");
  const [phase, setPhase] = useState<"idle" | "sent" | "answer">("idle");
  const [pick, setPick] = useState(0);
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const t = timers.current;
    return () => t.forEach((x) => window.clearTimeout(x));
  }, []);
  const send = (text: string) => {
    const i = ANSWERS.findIndex((x) => x.q === text || x.k.test(text));
    setPick(i < 0 ? 0 : i);
    setPhase("sent");
    timers.current.push(window.setTimeout(() => setPhase("answer"), 420));
  };
  const ans = ANSWERS[pick];
  return (
    <div className={`cr-ask-wrap ${compact ? "cr-ask-compact" : ""}`}>
      <form
        className={`cr-ask is-${phase}`}
        onSubmit={(e) => {
          e.preventDefault();
          send(q);
        }}
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about my work" aria-label="Ask about my work" />
        <button type="submit" className="cr-ask-go" aria-label="Send">
          <Arrow />
        </button>
      </form>
      {!compact && (
        <>
          <div className="cr-ask-sugg">
            {ANSWERS.map((x) => (
              <button
                key={x.q}
                type="button"
                onClick={() => {
                  setQ(x.q);
                  send(x.q);
                }}
              >
                {x.q}
              </button>
            ))}
          </div>
          <div className={`cr-ask-answer ${phase === "answer" ? "is-open" : ""}`} aria-live="polite">
            <div className="cr-ask-clip">
              <div className="cr-ask-answer-in" key={pick}>
                <span className="cr-label">{ans.title}</span>
                <p>{ans.a}</p>
                <button
                  type="button"
                  onClick={() => {
                    setPhase("idle");
                    setQ("");
                  }}
                >
                  Fold it away
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/** The switch: a square that flips over to show its other side. */
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button className={`cr-toggle ${on ? "on" : ""}`} role="switch" aria-checked={on} onClick={() => onChange(!on)} type="button">
      <span className="cr-toggle-track">
        <span className="cr-toggle-knob">
          <i />
          <i />
        </span>
      </span>
      {label}
    </button>
  );
}

/** Tooltip: unfolds out of its own pointer. */
export function Tip({ children, tip, show }: { children: React.ReactNode; tip: string; show?: boolean }) {
  return (
    <span className={`cr-tip ${show ? "is-on" : ""}`} tabIndex={0}>
      {children}
      <span className="cr-tip-box" role="tooltip">
        {tip}
      </span>
    </span>
  );
}

/** Toast: lands like a slip of paper, flap first. */
export function useToast() {
  const [n, setN] = useState(0);
  const [on, setOn] = useState(false);
  const t = useRef(0);
  useEffect(() => {
    const r = t;
    return () => window.clearTimeout(r.current);
  }, []);
  const fire = () => {
    setN((x) => x + 1);
    setOn(true);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setOn(false), 2600);
  };
  const node = (
    <div className={`cr-toast ${on ? "is-on" : ""}`} key={n} role="status">
      <i className="cr-toast-flap" />
      <b>Copied</b>
      <span>henil.gajjar2102@gmail.com</span>
    </div>
  );
  return [node, fire] as const;
}
