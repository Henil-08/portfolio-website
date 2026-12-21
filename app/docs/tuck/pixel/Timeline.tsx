"use client";

// The career on one month axis (the Trace idea), laid as a pixel track. Years along the top,
// story chapters under them, a bar per role or degree. The rail on top is a ledge: send Tuck
// down it and a lamp line follows his feet through every row, lighting what was going on then.
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { POS, tell, type Pos } from "./Tuck";
import { chapters, fmtDur, fmtMonth, spans, yearOf, type Span } from "./data";

const noop = () => () => {};
const monthNow = () => {
  const d = new Date();
  return d.getFullYear() * 12 + d.getMonth();
};

const KIND: Record<string, { cls: string; name: string }> = {
  "Full time": { cls: "solid", name: "Full time" },
  "Founding team": { cls: "solid", name: "Founding team" },
  Internship: { cls: "dither", name: "Internship" },
  "Team lead": { cls: "ink", name: "Led a team" },
  Research: { cls: "inkdither", name: "Research" },
  Teaching: { cls: "putty", name: "Teaching" },
  Education: { cls: "hollow", name: "Study" },
};

export default function Timeline() {
  const now = useSyncExternalStore(noop, monthNow, monthNow);
  const all = spans();
  const caps = chapters(now);
  const x0 = yearOf(Math.min(...all.map((s) => s.start))) * 12;
  const x1 = now + 4;
  const W = x1 - x0;
  const pct = (m: number) => `${((m - x0) / W) * 100}%`;
  const wid = (a: number, b: number) => `${((b - a) / W) * 100}%`;
  const years: number[] = [];
  for (let y = yearOf(x0); y * 12 <= x1 - 6; y++) years.push(y);

  const rail = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  const [walking, setWalking] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  // who is moving the lamp line: Tuck's feet or the pointer
  const src = useRef<"tuck" | "pointer" | null>(null);

  // follow Tuck's feet while he is on the rail
  useEffect(() => {
    const on = (e: Event) => {
      const p = (e as CustomEvent<Pos>).detail;
      const r = rail.current?.getBoundingClientRect();
      if (!r) return;
      if (p.on !== "the timeline") {
        if (src.current === "tuck") {
          src.current = null;
          setCursor(null);
        }
        return;
      }
      src.current = "tuck";
      const f = (p.x - (r.left + scrollX)) / r.width;
      const m = Math.round(x0 + Math.max(0, Math.min(1, f)) * W);
      setCursor((c) => (c === m ? c : m));
    };
    window.addEventListener(POS, on);
    return () => window.removeEventListener(POS, on);
  }, [x0, W]);

  const walk = () => {
    const r = rail.current!.getBoundingClientRect();
    const left = r.left + scrollX;
    setWalking(true);
    tell({
      type: "goto",
      el: rail.current!,
      x: left + 8,
      then: "look",
      done: () =>
        tell({
          type: "goto",
          el: rail.current!,
          x: left + ((now - x0) / W) * r.width,
          speed: 2.2,
          then: "wave",
          done: () => {
            setWalking(false);
            tell({ type: "say", text: "That's all of it. So far.", ms: 2600 });
          },
        }),
    });
  };

  const at = cursor;
  const live = (s: Span) => at != null && at >= s.start && at <= (s.end ?? now);
  const cap = at != null ? caps.find((c) => at >= c.start && at <= c.end) : null;
  const here = at != null ? all.filter(live) : [];
  const style = { ["--year" as string]: `${(12 / W) * 100}%` } as CSSProperties;

  return (
    <div className="tx-tl" style={style}>
      <div className="tx-tl-top">
        <div className="tx-tl-ctrl">
          <button type="button" className="tx-btn tx-btn-go" onClick={walk} disabled={walking}>
            <span>{walking ? "Walking…" : "Walk me through it"}</span>
          </button>
          <p className="tx-tl-read" aria-live="polite">
            {at == null ? (
              <>Every role and degree on one month axis. Send Tuck down the rail, or point at the track.</>
            ) : (
              <>
                <b>{fmtMonth(at)}</b>
                {cap ? <em> · {cap.title}</em> : null}
                <span className="tx-tl-here">{here.length ? here.map((s) => (s.kind === "edu" ? s.title : `${s.org.replace(" Corporation", "")}, ${s.title}`)).join(" / ") : "Between things."}</span>
              </>
            )}
          </p>
        </div>
        <div className="tx-tl-railwrap">
          <div className="tx-tl-rail" ref={rail} data-ledge="the timeline" />
        </div>
      </div>

      <div
        className="tx-tl-body"
        onPointerMove={(e) => {
          if (walking) return;
          const r = rail.current!.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right) return setCursor(null);
          src.current = "pointer";
          setCursor(Math.round(x0 + ((e.clientX - r.left) / r.width) * W));
        }}
        onPointerLeave={() => {
          if (walking || src.current === "tuck") return;
          src.current = null;
          setCursor(null);
        }}
      >
        <div className="tx-tl-row tx-tl-years" aria-hidden>
          <span />
          <div className="tx-tl-track">
            {years.map((y) => (
              <span key={y} className="tx-tl-year" style={{ left: pct(y * 12) }}>
                <span className="tx-tl-year-long">{y}</span>
                <span className="tx-tl-year-short">{y % 2 ? "" : `’${String(y).slice(2)}`}</span>
              </span>
            ))}
            <span className="tx-tl-nowtag" style={{ left: pct(now) }}>
              now
            </span>
          </div>
        </div>

        <div className="tx-tl-row tx-tl-caps">
          <span className="tx-tl-lab">Chapters</span>
          <div className="tx-tl-track">
            {caps.map((c) => (
              <span key={c.lap} className="tx-tl-cap" data-on={cap?.lap === c.lap ? "1" : undefined} style={{ left: pct(c.start), width: `calc(${wid(c.start, c.end + 1)} - 4px)` }} title={`${c.years}: ${c.title}`}>
                <b>{c.place}</b>
              </span>
            ))}
          </div>
        </div>

        <ol className="tx-tl-rows" aria-label="Career spans, oldest first">
          {all.map((s) => {
            const end = s.end ?? now;
            const k = KIND[s.tag] ?? KIND.Education;
            const isOpen = open === s.id;
            return (
              <li key={s.id} className="tx-tl-span" data-on={live(s) ? "1" : undefined} data-open={isOpen ? "1" : undefined}>
                <button type="button" className="tx-tl-row" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : s.id)}>
                  <span className="tx-tl-lab">
                    <span className="tx-tl-org">{s.kind === "edu" ? s.title : s.org.replace(" Corporation", "")}</span>
                    <span className="tx-tl-sub">
                      {s.kind === "edu" ? s.org : s.title} · {fmtDur(s.start, end)}
                    </span>
                  </span>
                  <span className="tx-tl-track">
                    <span className={`tx-tl-bar tx-bar-${k.cls}`} style={{ left: pct(s.start), width: wid(s.start, end + 1) }} />
                    {s.end === null ? <span className="tx-tl-head" style={{ left: pct(now) }} /> : null}
                  </span>
                </button>
                {isOpen ? (
                  <div className="tx-tl-open">
                    <p className="tx-tl-when">
                      {fmtMonth(s.start)} → {s.end === null ? "now" : fmtMonth(end)} · {k.name}
                    </p>
                    <ul>
                      {s.points.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>

        {at != null ? (
          <div className="tx-tl-cursor" aria-hidden>
            <span style={{ left: pct(at) }} />
          </div>
        ) : null}
      </div>

      <ul className="tx-tl-key" aria-label="Key">
        {["Full time", "Internship", "Team lead", "Research", "Teaching", "Education"].map((t) => (
          <li key={t}>
            <span className={`tx-tl-swatch tx-bar-${KIND[t].cls}`} />
            {KIND[t].name}
          </li>
        ))}
        <li>
          <span className="tx-tl-swatch tx-tl-swatch-now" />
          Still going
        </li>
      </ul>
    </div>
  );
}
