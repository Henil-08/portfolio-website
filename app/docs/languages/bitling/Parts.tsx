"use client";

// The components. Every template is assembled from these, nothing is drawn twice.
import { useEffect, useRef, useState } from "react";
import Bit, { type BitState } from "./Bit";
import { Lockup, Photo, Px } from "./Logo";
import { Flap } from "./Resolve";
import { CONTACT, TIMELINE, WORK } from "./data";

const ARROW = ["...#...", "....#..", ".....#.", "#######", ".....#.", "....#..", "...#..."];
const NE = ["..#####", "....###", "...#.##", "..#...#", ".#.....", "#......", "......."];

export const Arrow = ({ ne }: { ne?: boolean }) => <Px rows={ne ? NE : ARROW} cell={2} className="bt-arrow" />;

export function Button({
  kind = "primary",
  size = "md",
  children,
  icon,
  busy,
  disabled,
  onClick,
}: {
  kind?: "primary" | "accent" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  icon?: React.ReactNode;
  busy?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <button className={`bt-btn bt-btn-${kind} bt-btn-${size} ${busy ? "is-busy" : ""}`} disabled={disabled} onClick={onClick} aria-busy={busy || undefined}>
      {busy ? <Bit state="load" cell={1} label="Loading" className="bt-btn-bit" /> : null}
      <span>{children}</span>
      {!busy && icon}
    </button>
  );
}

export function Tag({ children, tone }: { children: React.ReactNode; tone?: "accent" | "live" | "wait" }) {
  return (
    <span className={`bt-tag ${tone ? `bt-tag-${tone}` : ""}`}>
      {(tone === "live" || tone === "wait") && <i />}
      {children}
    </span>
  );
}

export function Stat({ value, label, big }: { value: string; label: string; big?: boolean }) {
  return (
    <div className={`bt-stat ${big ? "bt-stat-big" : ""}`}>
      <Flap value={value} />
      <span>{label}</span>
    </div>
  );
}

export function Nav({ active = "Work", cell = 2 }: { active?: string; cell?: number }) {
  return (
    <nav className="bt-nav">
      <Lockup cell={cell} />
      <div className="bt-nav-links">
        {["Work", "Research", "About"].map((l) => (
          <a key={l} className={l === active ? "on" : ""}>
            {l}
          </a>
        ))}
      </div>
      <div className="bt-nav-end">
        <Button kind="ghost" size="sm">
          Résumé
        </Button>
        <Button kind="primary" size="sm" icon={<Arrow />}>
          Ask
        </Button>
      </div>
    </nav>
  );
}

export function WorkCard({ i = 0, photo = true }: { i?: number; photo?: boolean }) {
  const w = WORK[i];
  return (
    <article className="bt-card" tabIndex={0}>
      {photo && <Photo className="bt-card-photo" label="project image" />}
      <div className="bt-card-body">
        <span className="bt-card-area">{w.area}</span>
        <h4>{w.name}</h4>
        <p>{w.line}</p>
        <div className="bt-card-foot">
          <div className="bt-card-num">
            <Flap value={w.value} auto={false} />
            <span className="bt-card-lbl">{w.label}</span>
          </div>
          <span className="bt-card-go">
            <Arrow />
          </span>
        </div>
      </div>
    </article>
  );
}

const T0 = 2022;
const T1 = 2027;
const MONTHS = (T1 - T0) * 12;
const NOW = 2026.92;

/** Experience as rows of month-cells. The role that is still running ends on the hot pixel. */
export function Timeline() {
  const [on, setOn] = useState(0);
  return (
    <div className="bt-tl" style={{ ["--m" as string]: MONTHS }}>
      <div className="bt-tl-years" aria-hidden>
        <span />
        <div>
          {Array.from({ length: T1 - T0 }, (_, k) => (
            <em key={k}>{T0 + k}</em>
          ))}
        </div>
      </div>
      {TIMELINE.map((r, i) => {
        const a = Math.round((r.from - T0) * 12);
        const b = Math.round(((r.to ?? NOW) - T0) * 12);
        return (
          <div key={r.what} className={`bt-tl-row ${i === on ? "on" : ""}`} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} tabIndex={0}>
            <div className="bt-tl-what">
              <b>{r.what}</b>
              <span>{r.where}</span>
            </div>
            <div className="bt-tl-track" aria-hidden>
              {Array.from({ length: MONTHS }, (_, m) => (
                <i key={m} className={m >= a && m < b ? (r.to === null && m === b - 1 ? "hot" : "f") : m % 12 === 0 ? "y" : ""} style={{ ["--d" as string]: `${(m - a) * 8}ms` }} />
              ))}
            </div>
            <p className="bt-tl-res">{r.result}</p>
          </div>
        );
      })}
    </div>
  );
}

/** The ask field. Focus: Bit looks. Enter: Bit thinks, then answers. Demo only. */
export function Ask({ compact }: { compact?: boolean }) {
  const [state, setState] = useState<BitState>("idle");
  const [q, setQ] = useState("");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  return (
    <form
      className={`bt-ask ${compact ? "bt-ask-compact" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        setState("think");
        timers.current.push(window.setTimeout(() => setState("done"), 1600));
        timers.current.push(window.setTimeout(() => setState("idle"), 3400));
      }}
    >
      <span className="bt-ask-bit">
        <Bit state={state} cell={compact ? 2 : 3} label="Bit" />
      </span>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setState((s) => (s === "idle" ? "wave" : s))}
        onBlur={() => setState((s) => (s === "wave" ? "idle" : s))}
        placeholder="Ask Bit about my work"
        aria-label="Ask about my work"
      />
      <button type="submit" className="bt-ask-go" aria-label="Send">
        <Arrow />
      </button>
    </form>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button className={`bt-toggle ${on ? "on" : ""}`} role="switch" aria-checked={on} onClick={() => onChange(!on)}>
      <span className="bt-toggle-track">
        <span className="bt-toggle-knob" />
      </span>
      {label}
    </button>
  );
}

export function Tooltip({ tip, children }: { tip: string; children: React.ReactNode }) {
  return (
    <span className="bt-tip" tabIndex={0}>
      {children}
      <span className="bt-tip-box" role="tooltip">
        {tip}
      </span>
    </span>
  );
}

/** Toast with Bit. Click "Copy email": it slides in on four steps, Bit rebuilds into a check. */
export function ToastDemo() {
  const [shown, setShown] = useState(1);
  const [state, setState] = useState<BitState>("done");
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const fire = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    setState("load");
    setShown((n) => n + 1);
    timers.current = [window.setTimeout(() => setState("done"), 650), window.setTimeout(() => setShown(0), 4200)];
  };
  return (
    <div className="bt-toast-demo">
      <div className="bt-row">
        <Button kind="secondary" onClick={fire}>
          Copy email
        </Button>
        <Tooltip tip={CONTACT.email}>
          <span className="bt-tip-target">Hover for the address</span>
        </Tooltip>
      </div>
      <div className="bt-toast-slot">
        {shown > 0 && (
          <div className="bt-toast" key={shown} role="status">
            <Bit state={state} cell={2} label="" />
            <div>
              <b>{state === "done" ? "Copied" : "Copying"}</b>
              <span>{CONTACT.email}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Empty state: Bit as an empty frame, one line, one action. */
export function EmptyState() {
  return (
    <div className="bt-empty">
      <Bit state="empty" cell={4} label="Empty" />
      <div>
        <b>No talks here yet</b>
        <p>I&apos;ll post slides and recordings when there are some.</p>
        <Button kind="secondary" size="sm" icon={<Arrow />}>
          See the work instead
        </Button>
      </div>
    </div>
  );
}
