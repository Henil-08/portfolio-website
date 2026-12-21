"use client";

// Components in Tuck's world. Every surface here is something he can stand on, and several of
// them give him a job: the shelf, the path, the ask box, the copy button.
import { useEffect, useRef, useState } from "react";
import { LOG, tell } from "./Pal";
import Sprite from "./Sprite";
import { Lockup } from "./Logo";
import { EMAIL, PATH, WORK } from "./data";

/* ------------------------------------------------------------ buttons */

export function Btn({ children, kind = "go", onClick, href, ledge }: { children: React.ReactNode; kind?: "go" | "plain" | "ghost"; onClick?: () => void; href?: string; ledge?: string }) {
  const cls = `pl-btn pl-btn-${kind}`;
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

export function Nav() {
  const [on, setOn] = useState("Work");
  return (
    <nav className="pl-nav" data-ledge="the nav" aria-label="Example navigation">
      <Lockup kind="symbol" theme="bone" cell={2} live={false} label="Tuck" />
      <span className="pl-nav-name">Henil Gajjar</span>
      <ul>
        {["Work", "Path", "Writing", "Ask"].map((l) => (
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

export function Card({ w, tone = "bone" }: { w: (typeof WORK)[number]; tone?: "bone" | "mustard" | "indigo" }) {
  return (
    <article className={`pl-card pl-card-${tone}`} data-ledge={w.name}>
      <p className="pl-card-num">{w.value}</p>
      <p className="pl-card-label">{w.label}</p>
      <h3>{w.name}</h3>
      <p className="pl-card-line">{w.line}</p>
      <ul className="pl-tags">
        {w.tags.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </article>
  );
}

/* ------------------------------------------------------------ tooltip + toast */

export function Tip({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <span className="pl-tip" tabIndex={0}>
      {term}
      <span className="pl-tip-bubble" role="tooltip">
        {children}
      </span>
    </span>
  );
}

export function CopyEmail() {
  const [toast, setToast] = useState(0);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(0), 2600);
    return () => clearTimeout(id);
  }, [toast]);
  return (
    <div className="pl-copy">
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
      <div className="pl-toast" data-on={toast ? "1" : undefined} role="status">
        <Lockup kind="symbol" theme="bone" cell={2} live={false} label="" />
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
  return (
    <form
      className="pl-ask"
      onSubmit={(e) => {
        e.preventDefault();
        if (!v.trim()) {
          tell({ type: "say", text: "Ask something first." });
          return;
        }
        tell({ type: "think", on: false });
        tell({ type: "act", name: "celebrate" });
        tell({ type: "say", text: "Opening your mail app." });
        window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Hello from your site")}&body=${encodeURIComponent(v)}`;
      }}
    >
      <label htmlFor="pl-ask-input">Ask me something</label>
      <div className="pl-ask-row" data-ledge="the ask box">
        <input
          id="pl-ask-input"
          value={v}
          placeholder="What are you building at Waters?"
          onChange={(e) => setV(e.target.value)}
          onFocus={(e) => tell({ type: "think", on: true, el: e.currentTarget.parentElement })}
          onBlur={() => tell({ type: "think", on: false })}
          autoComplete="off"
        />
        <Btn kind="go">Send</Btn>
      </div>
      <p className="pl-ask-note">Goes to my inbox. Tuck thinks while you type; he doesn&apos;t read it.</p>
    </form>
  );
}

/* ------------------------------------------------------------ the path */

export function Path() {
  const [open, setOpen] = useState(PATH.length - 1);
  const ground = useRef<HTMLDivElement>(null);
  const go = (i: number, el: HTMLElement) => {
    setOpen(i);
    const r = el.getBoundingClientRect();
    if (ground.current) tell({ type: "goto", el: ground.current, x: r.left + scrollX + r.width / 2, then: "knock" });
  };
  const p = PATH[open];
  return (
    <div className="pl-path">
      <ol className="pl-path-posts">
        {PATH.map((s, i) => (
          <li key={s.year + s.where} data-on={i === open ? "1" : undefined}>
            <button type="button" onClick={(e) => go(i, e.currentTarget)} aria-expanded={i === open}>
              <span className="pl-post-year">{s.year}</span>
              <span className="pl-post-where">{s.where}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="pl-path-ground" ref={ground} data-ledge="the path" />
      <div className="pl-path-note" aria-live="polite">
        <p className="pl-path-what">
          {p.what}, {p.where}
        </p>
        <p>{p.note}</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ the shelf (errands) */

// shuffled so nothing starts above its own slot; on phones only the first two of each show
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
    <div className="pl-shelf">
      <div className="pl-shelf-row" ref={row}>
        <div className="pl-shelf-tokens">
          {TOKENS.map((w) => (
            <button key={w.id} type="button" className="pl-token" data-token={w.id} data-label={w.value} disabled={done.includes(w.id)} onClick={() => send(w.id)}>
              {w.value}
            </button>
          ))}
        </div>
        <div className="pl-shelf-slots">
          {SLOTS.map((w) => (
            <div key={w.id} className="pl-slot" data-slot={w.id} data-label={w.name}>
              <span className="pl-slot-hole" />
            </div>
          ))}
        </div>
      </div>
      <div className="pl-plank" ref={plank} data-ledge="the shelf">
        <span className="pl-plank-left">Loose numbers</span>
        <span className="pl-plank-names">
          {SLOTS.map((w) => (
            <span key={w.id}>{w.name}</span>
          ))}
        </span>
      </div>
      <div className="pl-shelf-foot">
        <p>{done.length === 4 ? "All four filed. He'll want that noted." : busy ? "He's on it." : "Click a number. He'll carry it to the work it came from."}</p>
        {done.length > 0 && (
          <Btn kind="ghost" onClick={reset}>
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
      setLines((l) => (l[0]?.s === s ? l : [{ t, s, k: key }, ...l].slice(0, 7)));
    };
    window.addEventListener(LOG, on);
    return () => window.removeEventListener(LOG, on);
  }, []);
  return (
    <div className="pl-log" aria-live="off">
      <p className="pl-log-head">What Tuck is doing</p>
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
    <div className="pl-cmds" ref={here}>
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

export { Sprite };
