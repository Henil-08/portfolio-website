"use client";

// The career, Trace's way: every role and degree as a span on one month axis, the story's
// chapters along the same axis, years printed along the top. Here the axis is a printed paper
// rule, chapters are torn bands, and each span is a strip cut to length and pinned where it began.
// Every strip is something Tuck can stand on; he can walk you through the chapters.
import { useRef, useState, type CSSProperties } from "react";
import { tell } from "./Roam";
import { chapters, fmtDuration, fmtMonth, spans, yearOf, type Span } from "./data";
import { tornClip, tilt } from "./craft";

const NOW = (() => {
  const d = new Date();
  return d.getFullYear() * 12 + d.getMonth();
})();

export default function Timeline() {
  const all = spans();
  const start = Math.min(...all.map((s) => s.start));
  const x0 = yearOf(start) * 12;
  const x1 = NOW + 4;
  const W = x1 - x0;
  const pct = (m: number) => `${((m - x0) / W) * 100}%`;
  const wid = (a: number, b: number) => `${((b - a) / W) * 100}%`;
  const years: number[] = [];
  for (let y = yearOf(x0); y * 12 <= x1 - 8; y++) years.push(y);
  const caps = chapters(NOW);
  const [open, setOpen] = useState<string | null>(null);
  const [touring, setTouring] = useState(false);
  const rule = useRef<HTMLDivElement>(null);

  const tour = () => {
    const el = rule.current;
    if (!el || touring) return;
    setTouring(true);
    const box = el.getBoundingClientRect();
    const at = (m: number) => box.left + scrollX + ((m - x0) / W) * box.width;
    let i = 0;
    const next = () => {
      if (i >= caps.length) {
        tell({ type: "say", text: "That's all of it. So far.", ms: 2400 });
        setTouring(false);
        return;
      }
      const c = caps[i++];
      tell({
        type: "goto",
        el,
        x: Math.min(at(c.start) + 34, at(c.end) - 20),
        then: "point",
        done: () => {
          tell({ type: "say", text: `${c.years}. ${c.title}.`, ms: 2600 });
          window.setTimeout(next, 2700);
        },
      });
    };
    next();
  };

  const grid: CSSProperties = { ["--year" as string]: `${(12 / W) * 100}%` };

  return (
    <div className="tp-tl">
      <div className="tp-tl-head">
        <p className="tp-tl-deck">Every role and degree on one month axis, from content/experience.ts. Click a strip to read it.</p>
        <button type="button" className="tp-btn tp-btn-gum" onClick={tour} disabled={touring}>
          {touring ? "He's walking it" : "Walk Tuck through it"}
        </button>
      </div>

      <div className="tp-tl-board" style={grid}>
        {/* the printed rule */}
        <div className="tp-tl-row tp-tl-axis">
          <span className="tp-tl-label">Years</span>
          <div className="tp-tl-track tp-tl-rule" ref={rule} data-ledge="the timeline's rule">
            {years.map((y) => (
              <span key={y} className="tp-tl-year" style={{ left: pct(y * 12) }}>
                <b>{y}</b>
              </span>
            ))}
            <span className="tp-tl-now" style={{ left: pct(NOW) }}>
              now
            </span>
          </div>
        </div>

        {/* chapters: torn bands */}
        <div className="tp-tl-row tp-tl-caps">
          <span className="tp-tl-label">Story</span>
          <div className="tp-tl-track">
            {caps.map((c, i) => {
              const end = caps[i + 1]?.start ?? x1;
              return (
                <span
                  key={c.lap}
                  className={`tp-tl-cap tp-tl-cap-${i % 2}`}
                  style={{ left: pct(c.start), width: `calc(${wid(c.start, end)} - 3px)`, clipPath: tornClip(300 + i, [true, true, true, true], 2.4, 16) }}
                  title={`${c.years}: ${c.title}`}
                  data-ledge={`chapter ${c.lap}`}
                >
                  <b>{String(c.lap).padStart(2, "0")}</b> {c.place}
                </span>
              );
            })}
          </div>
        </div>

        {all.map((s, i) => (
          <Strip key={s.id} s={s} i={i} pct={pct} wid={wid} open={open === s.id} onToggle={() => setOpen(open === s.id ? null : s.id)} />
        ))}
        <span className="tp-tl-nowline" style={{ left: `calc(var(--tl-label) + (100% - var(--tl-label)) * ${(NOW - x0) / W})` }} aria-hidden />
      </div>
    </div>
  );
}

function Strip({ s, i, pct, wid, open, onToggle }: { s: Span; i: number; pct: (m: number) => string; wid: (a: number, b: number) => string; open: boolean; onToggle: () => void }) {
  const end = s.end ?? NOW;
  const live = s.end === null;
  const cls = live ? "is-live" : s.kind === "edu" ? "is-edu" : s.kind === "lead" ? "is-lead" : "is-role";
  return (
    <div className={`tp-tl-row tp-tl-span ${open ? "is-open" : ""}`}>
      <button type="button" className="tp-tl-label tp-tl-who" onClick={onToggle} aria-expanded={open}>
        <b>{s.org}</b>
        <span>
          {s.title} · {fmtDuration(s.start, end)}
        </span>
      </button>
      <div className="tp-tl-track">
        <button
          type="button"
          className={`tp-tl-strip ${cls}`}
          style={{ left: pct(s.start), width: wid(s.start, end + 1), rotate: `${tilt(500 + i, 0.6)}deg`, ["--d" as string]: `${i * 60}ms` }}
          onClick={onToggle}
          aria-label={`${s.org}, ${s.title}, ${fmtMonth(s.start)} to ${live ? "now" : fmtMonth(end)}`}
          data-ledge={s.org}
        >
          <span className="tp-tl-pin" aria-hidden />
          <span className="tp-tl-strip-t">{s.title}</span>
        </button>
      </div>
      {open ? (
        <div className="tp-tl-note">
          <p className="tp-tl-note-when">
            {fmtMonth(s.start)} to {live ? "now" : fmtMonth(end)}
          </p>
          <ul>
            {s.points.slice(0, 3).map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
