"use client";

// Components on paper. Anything digital arrives as pixels; anything settled is printed. Most
// surfaces here are ledges Tuck can stand on, and a few give him a job: the press, the ask slip,
// the timeline.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { PixelMark } from "./Mark";
import { pixelText } from "./grid";
import { LOG, tell } from "./Tuck";
import { EMAIL, WORK } from "./data";

/* ------------------------------------------------------------ small craft */

/** A strip of tape. Clear by default; washi is rhodamine. */
export function Tape({ kind = "clear", style, className = "" }: { kind?: "clear" | "washi" | "patina"; style?: CSSProperties; className?: string }) {
  return <span className={`tm-tape tm-tape-${kind} ${className}`} style={style} aria-hidden />;
}

const hash = (n: number) => {
  let t = (n + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/** A number in the 3 × 5 pixel face. When `punched`, its cells fall out of the paper like chads. */
export function PixelNum({ value, cell = 5, punched = false, className = "" }: { value: string; cell?: number; punched?: boolean; className?: string }) {
  const t = pixelText(value);
  return (
    <span className={`tm-pxnum ${className}`} data-punched={punched ? "1" : undefined} style={{ width: t.w * cell, height: t.h * cell, ["--c" as string]: `${cell}px` }} aria-label={value} role="img">
      {t.cells.map((c, i) => (
        <span
          key={i}
          className="tm-px"
          style={{
            ["--x" as string]: c.x,
            ["--y" as string]: c.y,
            ["--d" as string]: `${Math.round(hash(i * 7 + value.length) * 260)}ms`,
            ["--dx" as string]: `${Math.round((hash(i * 13) - 0.5) * 40)}px`,
            ["--r" as string]: `${Math.round((hash(i * 31) - 0.5) * 140)}deg`,
          }}
        />
      ))}
    </span>
  );
}

/** Pixels until it's been seen, then printed: the chads drop out and the ink goes down. */
export function PunchNum({ value, cell = 5, className = "" }: { value: string; cell?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [printed, setPrinted] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio > 0.9) {
          setTimeout(() => setPrinted(true), 450);
          io.disconnect();
        }
      },
      { threshold: [0, 0.9, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <span ref={ref} className={`tm-punch ${className}`} data-printed={printed ? "1" : undefined}>
      <PixelNum value={value} cell={cell} punched={printed} className="tm-punch-px" />
      <span className="tm-punch-ink" aria-hidden>
        {value}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------ buttons */

export function Btn({ children, kind = "press", onClick, href, ledge, className = "" }: { children: ReactNode; kind?: "press" | "plain" | "line"; onClick?: () => void; href?: string; ledge?: string; className?: string }) {
  const cls = `tm-btn tm-btn-${kind} ${className}`;
  if (href)
    return (
      <a className={cls} href={href} data-ledge={ledge}>
        <span>{children}</span>
      </a>
    );
  return (
    <button type="button" className={cls} onClick={onClick} data-ledge={ledge}>
      <span>{children}</span>
    </button>
  );
}

/* ------------------------------------------------------------ nav */

export function SiteNav() {
  const [on, setOn] = useState("Work");
  return (
    <nav className="tm-nav" aria-label="Example navigation">
      <span className="tm-nav-home" data-ledge="the nav">
        <PixelMark size={32} blink={false} title="Home" />
      </span>
      <ul className="tm-nav-tabs">
        {["Work", "Timeline", "About", "Ask"].map((l) => (
          <li key={l}>
            <button type="button" aria-current={on === l ? "page" : undefined} onClick={() => setOn(l)}>
              {l}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* ------------------------------------------------------------ project card */

export function Card({ w, tilt = 0 }: { w: (typeof WORK)[number]; tilt?: number }) {
  return (
    <article className="tm-card" data-ledge={w.name} style={{ rotate: `${tilt}deg` }}>
      <span className="tm-card-hole" aria-hidden />
      <PunchNum value={w.value} cell={6} className="tm-card-num" />
      <p className="tm-card-label">{w.label}</p>
      <h3>{w.name}</h3>
      <p className="tm-card-line">{w.line}</p>
      <p className="tm-card-tags">{w.tags.join(" · ")}</p>
    </article>
  );
}

/* ------------------------------------------------------------ the press */

const PRESS = WORK.filter((w) => w.id !== "appsage");

/** Loose pixel numbers on a plank. Click one: Tuck carries it to its project and presses it. */
export function Press() {
  const plank = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const send = (id: string) => {
    if (busy || done.includes(id)) return;
    const item = row.current!.querySelector<HTMLElement>(`[data-token="${id}"]`)!;
    const slot = row.current!.querySelector<HTMLElement>(`[data-slot="${id}"]`)!;
    setBusy(true);
    tell({
      type: "fetch",
      item,
      slot,
      ledge: plank.current!,
      done: () => {
        setBusy(false);
        setDone((d) => [...d, id]);
      },
    });
  };
  const reset = () => {
    row.current!.querySelectorAll<HTMLElement>("[data-token]").forEach((t) => {
      t.style.transform = "";
      t.dataset.filed = "";
      t.dataset.carried = "";
    });
    row.current!.querySelectorAll<HTMLElement>("[data-slot]").forEach((t) => (t.dataset.filled = ""));
    setDone([]);
    setBusy(false);
  };
  return (
    <div className="tm-press">
      <div className="tm-press-row" ref={row}>
        <div className="tm-press-tokens">
          {PRESS.map((w) => (
            <button key={w.id} type="button" className="tm-token" data-token={w.id} data-label={w.value} disabled={done.includes(w.id)} onClick={() => send(w.id)} aria-label={`Send ${w.value} to ${w.name}`}>
              <PixelNum value={w.value} cell={3} punched={done.includes(w.id)} />
            </button>
          ))}
        </div>
        <div className="tm-press-slots">
          {PRESS.map((w) => (
            <div key={w.id} className="tm-slot" data-slot={w.id} data-label={w.name}>
              <span className="tm-slot-bed">{done.includes(w.id) ? <span className="tm-slot-ink">{w.value}</span> : null}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="tm-plank" ref={plank} data-ledge="the press">
        <span className="tm-plank-left">Loose pixels</span>
        <span className="tm-plank-names">
          {PRESS.map((w) => (
            <span key={w.id}>{w.name}</span>
          ))}
        </span>
      </div>
      <div className="tm-press-foot">
        <p>{done.length === PRESS.length ? "All four printed. He'd like that noted." : busy ? "He's on it." : "Click a number. He carries it to the work it came from and presses it into print."}</p>
        {done.length > 0 ? (
          <Btn kind="line" onClick={reset}>
            Put them back
          </Btn>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ ask */

export function Ask() {
  const [q, setQ] = useState("");
  const [sent, setSent] = useState(false);
  const box = useRef<HTMLFormElement>(null);
  const timer = useRef<number | null>(null);
  const onType = (v: string) => {
    setQ(v);
    setSent(false);
    tell({ type: "think", on: true, el: box.current });
    if (timer.current) clearTimeout(timer.current);
    timer.current = window.setTimeout(() => tell({ type: "think", on: false }), 1600);
  };
  return (
    <form
      ref={box}
      className="tm-ask"
      data-ledge="the ask slip"
      onSubmit={(e) => {
        e.preventDefault();
        if (!q.trim()) return;
        setSent(true);
        tell({ type: "think", on: false });
        tell({ type: "say", text: "Sent. He reads these.", ms: 2200 });
        window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("From your site")}&body=${encodeURIComponent(q)}`;
      }}
    >
      <label htmlFor="tm-ask-q">Ask me something</label>
      <div className="tm-ask-line">
        <input id="tm-ask-q" value={q} onChange={(e) => onType(e.target.value)} placeholder="What are you building at Waters?" autoComplete="off" />
        <button type="submit" className="tm-btn tm-btn-press tm-ask-go" disabled={!q.trim()}>
          <span>Send</span>
        </button>
      </div>
      <p className="tm-ask-note">{sent ? "Opening your mail app." : q ? "Tuck is thinking about it. He won't answer; I will." : `Goes straight to ${EMAIL}.`}</p>
    </form>
  );
}

/* ------------------------------------------------------------ toast + tooltip */

export function CopyEmail() {
  const [toast, setToast] = useState(0);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(0), 2600);
    return () => clearTimeout(t);
  }, [toast]);
  return (
    <>
      <Btn
        kind="plain"
        onClick={() => {
          navigator.clipboard?.writeText(EMAIL).catch(() => {});
          setToast(Date.now());
          window.dispatchEvent(new CustomEvent(LOG, { detail: "Copied the email." }));
        }}
      >
        Copy my email
      </Btn>
      <div className="tm-toast" data-on={toast ? "1" : undefined} role="status" aria-live="polite">
        {toast ? (
          <>
            <b>Copied.</b> {EMAIL}
          </>
        ) : null}
      </div>
    </>
  );
}

export function ToastSample() {
  return (
    <div className="tm-toast tm-toast-still" data-on="1">
      <b>Copied.</b> {EMAIL}
    </div>
  );
}

export function Tip({ term, children }: { term: string; children: ReactNode }) {
  return (
    <span className="tm-tip" tabIndex={0}>
      {term}
      <span className="tm-tip-note" role="tooltip">
        {children}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------ log */

/** What Tuck is up to, typed out on a receipt roll. */
export function Log() {
  const [lines, setLines] = useState<string[]>(["Waiting for Tuck."]);
  useEffect(() => {
    const on = (e: Event) => setLines((l) => [(e as CustomEvent<string>).detail, ...l].slice(0, 4));
    window.addEventListener(LOG, on);
    return () => window.removeEventListener(LOG, on);
  }, []);
  return (
    <div className="tm-log" aria-live="off">
      {lines.map((l, i) => (
        <p key={`${i}-${l}`} style={{ opacity: 1 - i * 0.22 }}>
          {l}
        </p>
      ))}
    </div>
  );
}

/** Buttons that ask Tuck to do things. */
export function Commands() {
  return (
    <div className="tm-cmds">
      <Btn kind="plain" onClick={() => tell({ type: "call" })}>
        Call him here
      </Btn>
      <Btn kind="plain" onClick={() => tell({ type: "act", name: "wave" })}>
        Wave
      </Btn>
      <Btn kind="plain" onClick={() => tell({ type: "act", name: "read" })}>
        Read
      </Btn>
      <Btn kind="plain" onClick={() => tell({ type: "act", name: "sleep" })}>
        Nap
      </Btn>
      <Btn kind="plain" onClick={() => tell({ type: "act", name: "celebrate" })}>
        Cheer
      </Btn>
    </div>
  );
}
