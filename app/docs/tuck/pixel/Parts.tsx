"use client";

// Components in this world. Each one is drawn on the same pixel as Tuck (--u), each one is
// something he can stand on, and a few give him a job.
import { useEffect, useRef, useState } from "react";
import Mark from "./Mark";
import { LOG, tell } from "./Tuck";
import { EMAIL, WORK } from "./data";

/* ------------------------------------------------------------ button */

export function Btn({ children, kind = "go", onClick, href, ledge, disabled }: { children: React.ReactNode; kind?: "go" | "plain" | "quiet"; onClick?: () => void; href?: string; ledge?: string; disabled?: boolean }) {
  const cls = `tx-btn tx-btn-${kind}`;
  if (href)
    return (
      <a className={cls} href={href} data-ledge={ledge}>
        <span>{children}</span>
      </a>
    );
  return (
    <button type="button" className={cls} onClick={onClick} data-ledge={ledge} disabled={disabled}>
      <span>{children}</span>
    </button>
  );
}

/* ------------------------------------------------------------ nav */

export function Nav({ items = ["Work", "Path", "Writing", "Ask"] }: { items?: string[] }) {
  const [on, setOn] = useState(items[0]);
  return (
    <nav className="tx-nav" data-ledge="the nav" aria-label="Example navigation">
      <Mark cell={2} theme="chalk" label="" />
      <ul>
        {items.map((l) => (
          <li key={l}>
            <button type="button" aria-current={on === l ? "page" : undefined} onClick={() => setOn(l)}>
              {l}
            </button>
          </li>
        ))}
      </ul>
      <a className="tx-nav-mail" href={`mailto:${EMAIL}`}>
        Say hello
      </a>
    </nav>
  );
}

/* ------------------------------------------------------------ project card */

export function Card({ w, legs = false }: { w: (typeof WORK)[number]; legs?: boolean }) {
  return (
    <article className="tx-card" data-ledge={w.name}>
      <p className="tx-card-num">{w.value}</p>
      <p className="tx-card-label">{w.label}</p>
      <h3>{w.name}</h3>
      <p className="tx-card-line">{w.line}</p>
      <ul className="tx-tags">
        {w.tags.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      {legs ? <span className="tx-legs" aria-hidden /> : null}
    </article>
  );
}

/* ------------------------------------------------------------ tooltip + toast */

export function Tip({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <span className="tx-tip" tabIndex={0}>
      {term}
      <span className="tx-tip-bubble" role="tooltip">
        {children}
      </span>
    </span>
  );
}

export function CopyEmail() {
  const [toast, setToast] = useState(0);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(0), 2800);
    return () => clearTimeout(id);
  }, [toast]);
  return (
    <div className="tx-copy">
      <Btn
        kind="plain"
        onClick={() => {
          navigator.clipboard?.writeText(EMAIL).catch(() => {});
          setToast(Date.now());
          tell({ type: "act", name: "celebrate" });
        }}
      >
        Copy my email
      </Btn>
      <div className="tx-toast" data-on={toast ? "1" : undefined} role="status">
        <Mark cell={2} theme="pitch" look="happy" label="" />
        <p>
          <b>Copied.</b> I watched it happen.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ ask */

export function Ask() {
  const [v, setV] = useState("");
  const [err, setErr] = useState(false);
  return (
    <form
      className="tx-ask"
      data-err={err ? "1" : undefined}
      onSubmit={(e) => {
        e.preventDefault();
        if (!v.trim()) {
          setErr(true);
          tell({ type: "say", text: "Ask something first." });
          return;
        }
        tell({ type: "think", on: false });
        tell({ type: "act", name: "celebrate" });
        tell({ type: "say", text: "Opening your mail app." });
        window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Hello from your site")}&body=${encodeURIComponent(v)}`;
      }}
    >
      <label htmlFor="tx-ask-input">Ask me something</label>
      <div className="tx-ask-row" data-ledge="the ask box">
        <input
          id="tx-ask-input"
          value={v}
          placeholder="What are you building at Waters?"
          onChange={(e) => {
            setV(e.target.value);
            setErr(false);
          }}
          onFocus={(e) => tell({ type: "think", on: true, el: e.currentTarget.parentElement })}
          onBlur={() => tell({ type: "think", on: false })}
          autoComplete="off"
          aria-invalid={err || undefined}
          aria-describedby="tx-ask-note"
        />
        <button type="submit" className="tx-btn tx-btn-go">
          <span>Send</span>
        </button>
      </div>
      <p className="tx-ask-note" id="tx-ask-note">
        {err ? "Empty. Tuck checked." : "Goes to my inbox. Tuck thinks while you type; he doesn't read it."}
      </p>
    </form>
  );
}

/* ------------------------------------------------------------ the shelf: errands */

const TOKENS = [WORK[1], WORK[0], WORK[3], WORK[2]];
const SLOTS = [WORK[0], WORK[1], WORK[2], WORK[3]];

export function Shelf() {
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
    });
    row.current!.querySelectorAll<HTMLElement>("[data-slot]").forEach((t) => (t.dataset.filled = ""));
    setDone([]);
    setBusy(false);
  };
  return (
    <div className="tx-shelf">
      <div className="tx-shelf-row" ref={row}>
        <div className="tx-shelf-tokens">
          {TOKENS.map((w) => (
            <button key={w.id} type="button" className="tx-token" data-token={w.id} data-label={w.value} disabled={done.includes(w.id)} onClick={() => send(w.id)}>
              {w.value}
            </button>
          ))}
        </div>
        <div className="tx-shelf-slots">
          {SLOTS.map((w) => (
            <div key={w.id} className="tx-slot" data-slot={w.id} data-label={w.name}>
              <span className="tx-slot-hole" />
              <span className="tx-slot-name">{w.name}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="tx-plank" ref={plank} data-ledge="the shelf" />
      <div className="tx-shelf-foot">
        <p>{done.length === 4 ? "All four filed. He'd like that noted." : busy ? "He's on it." : "Click a number. He carries it to the work it came from."}</p>
        {done.length > 0 && (
          <Btn kind="quiet" onClick={reset}>
            Put them back
          </Btn>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ the log */

export function Log() {
  const [lines, setLines] = useState<{ t: string; s: string; k: number }[]>([]);
  useEffect(() => {
    const t0 = performance.now();
    let k = 0;
    const on = (e: Event) => {
      const s = (e as CustomEvent<string>).detail;
      const secs = Math.floor((performance.now() - t0) / 1000);
      const t = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
      k += 1;
      const key = k;
      setLines((l) => (l[0]?.s === s ? l : [{ t, s, k: key }, ...l].slice(0, 6)));
    };
    window.addEventListener(LOG, on);
    return () => window.removeEventListener(LOG, on);
  }, []);
  return (
    <div className="tx-log" aria-live="off">
      <p className="tx-log-head">What he&apos;s up to</p>
      <ol>
        {lines.length === 0 && <li>Nothing yet. Give him a second.</li>}
        {lines.map((l) => (
          <li key={l.k}>
            <span>{l.t}</span> {l.s}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------ commands */

export function Commands() {
  const here = useRef<HTMLDivElement>(null);
  return (
    <div className="tx-cmds" ref={here}>
      <Btn kind="go" onClick={() => tell({ type: "call", el: here.current?.closest("section")?.querySelector("[data-ledge]") })} ledge="the call button">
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
