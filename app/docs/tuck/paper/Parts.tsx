"use client";

// Components in this world. Everything is a piece of paper that does something when touched:
// buttons are chips that press flat, cards are pinned, the toast is label tape, the tooltip is a
// note taped on. Tuck is wired into a few of them.
import { useEffect, useRef, useState } from "react";
import { tell } from "./Roam";
import { Label, Pin, Tape } from "./Paper";
import { Hood } from "./Marks";
import { WORK, profile } from "./data";
import { chipClip, tilt, tornClip } from "./craft";

/* ------------------------------------------------------------ buttons */

export function Buttons() {
  const [pressed, setPressed] = useState(0);
  return (
    <div className="tp-btns">
      <button type="button" className="tp-btn tp-btn-baltic" style={{ ["--clip" as string]: chipClip(11, 2) }} onClick={() => { setPressed((n) => n + 1); tell({ type: "act", name: "celebrate" }); }}>
        Read the work
      </button>
      <button type="button" className="tp-btn tp-btn-bond" style={{ ["--clip" as string]: chipClip(12, 2) }} onClick={() => tell({ type: "act", name: "wave" })}>
        Say hello
      </button>
      <button type="button" className="tp-btn tp-btn-gum" style={{ ["--clip" as string]: chipClip(13, 2) }} onClick={() => tell({ type: "act", name: "knock" })}>
        Knock
      </button>
      <a className="tp-link" href="#tp-spec">
        Read the spec
      </a>
      <button type="button" className="tp-btn tp-btn-bond" disabled style={{ ["--clip" as string]: chipClip(14, 2) }}>
        Not yet
      </button>
      <p className="tp-caption">{pressed ? `Pressed ${pressed} time${pressed > 1 ? "s" : ""}. The chip goes flat, the shadow goes away, it springs back on the next frame.` : "Chips press flat: the shadow goes away for exactly one frame."}</p>
    </div>
  );
}

/* ------------------------------------------------------------ nav */

const NAV = ["Work", "Timeline", "Writing", "About", "Contact"];
export function Nav() {
  const [on, setOn] = useState("Work");
  return (
    <nav className="tp-nav" aria-label="Example navigation" data-ledge="the nav">
      <Hood size={40} label="" />
      <ul>
        {NAV.map((n, i) => (
          <li key={n}>
            <button type="button" className={`tp-tab ${on === n ? "is-on" : ""}`} style={{ clipPath: tornClip(700 + i, [true, true, false, true], 3, 10) }} onClick={() => setOn(n)} aria-current={on === n ? "page" : undefined}>
              {n}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* ------------------------------------------------------------ project cards, and the errand */

const ORDER = [WORK[2], WORK[0], WORK[4], WORK[1], WORK[3]];

export function Cards() {
  const shelf = useRef<HTMLDivElement>(null);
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
      ledge: shelf.current!,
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
    <div className="tp-cards-wrap" ref={row}>
      <div className="tp-cards">
        {WORK.map((w, i) => (
          <article key={w.id} className="tp-card" style={{ rotate: `${tilt(800 + i, 1.4)}deg` }} data-ledge={w.name}>
            <Pin className="tp-card-pin" size={16} />
            <div className="tp-card-in" style={{ clipPath: tornClip(810 + i, [false, false, true, false], 1.6) }}>
              <div className="tp-card-slot" data-slot={w.id} data-label={w.name}>
                <span>number goes here</span>
              </div>
              <h4>{w.name}</h4>
              <p>{w.note}</p>
              <span className="tp-card-unit">{w.unit}</span>
            </div>
          </article>
        ))}
      </div>
      <div className="tp-shelf" ref={shelf} data-ledge="the loose numbers">
        <span className="tp-shelf-say">Loose numbers. Click one and he carries it to its card.</span>
        <div className="tp-shelf-tokens">
          {ORDER.map((w, i) => (
            <button key={w.id} type="button" className="tp-token" data-token={w.id} data-label={w.value} disabled={done.includes(w.id)} onClick={() => send(w.id)} style={{ ["--clip" as string]: chipClip(900 + i, 4), rotate: `${tilt(900 + i, 3)}deg` }}>
              {w.value}
            </button>
          ))}
        </div>
        {done.length ? (
          <button type="button" className="tp-link tp-shelf-reset" onClick={reset}>
            {done.length === WORK.length ? "All five filed. Put them back" : "Put them back"}
          </button>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ ask */

export function Ask() {
  const [q, setQ] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const send = () => {
    if (!q.trim()) {
      tell({ type: "say", text: "Ask something first." });
      return;
    }
    tell({ type: "think", on: false });
    tell({ type: "act", name: "celebrate" });
    tell({ type: "say", text: "Opening your mail app." });
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent("Hello from your site")}&body=${encodeURIComponent(q)}`;
  };
  return (
    <div className="tp-ask" ref={box} data-ledge="the ask box">
      <label htmlFor="tp-ask-in" className="tp-ask-label">
        Ask me something
      </label>
      <div className="tp-ask-row">
        <input
          id="tp-ask-in"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => tell({ type: "think", on: true, el: box.current })}
          onBlur={() => tell({ type: "think", on: false })}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="How did the Verilog numbers move?"
        />
        <button type="button" className="tp-btn tp-btn-baltic" onClick={send} style={{ ["--clip" as string]: chipClip(21, 2) }}>
          Send
        </button>
      </div>
      <p className="tp-caption">Goes to {profile.email}. Tuck thinks while you type; he is not reading it.</p>
    </div>
  );
}

/* ------------------------------------------------------------ toast and tooltip */

export function ToastDemo() {
  const [n, setN] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const t = window.setTimeout(() => setOn(false), 2600);
    return () => window.clearTimeout(t);
  }, [on, n]);
  const lines = ["COPIED. IT'S YOURS NOW.", "SAVED. I CHECKED TWICE.", "SENT. TUCK WATCHED."];
  return (
    <div className="tp-toast-demo">
      <button
        type="button"
        className="tp-btn tp-btn-bond"
        style={{ ["--clip" as string]: chipClip(31, 2) }}
        onClick={() => {
          setN((k) => k + 1);
          setOn(true);
        }}
      >
        Copy email
      </button>
      <div className="tp-toast-slot" aria-live="polite">
        {on ? (
          <Label key={n} className="tp-toast" tone={n % 3 === 2 ? "gum" : "carbon"}>
            {lines[n % 3]}
          </Label>
        ) : null}
      </div>
    </div>
  );
}

export function TooltipDemo() {
  return (
    <p className="tp-tip-demo">
      Verilog Coder moved pass@1 from{" "}
      <span className="tp-tip" tabIndex={0}>
        17.3% to 44.9%
        <span className="tp-tip-note" role="tooltip">
          <Tape style={{ top: -7, left: "38%", width: 38, height: 13, rotate: "-4deg" }} />
          Qwen2.5-Coder after 19 fine-tuning runs, measured with VerilogEval. It beat a 9x larger base model.
        </span>
      </span>
      .
    </p>
  );
}
