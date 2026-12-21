"use client";

// The career on squared paper. One square is one month, a heavy line is a January, and every role
// or degree is a strip of tape laid across the months it took (dates from content/experience.ts).
// The story chapters are index tabs on top. The long strip is the whole run so far: Tuck can walk
// it end to end and read the chapters out as he passes them.
import { useRef, useState, type CSSProperties } from "react";
import { tell } from "./Tuck";
import { chapters, fmtDuration, fmtMonth, spans, yearOf, type Span } from "./data";

const M = 10; // px per month: one square of the paper

export default function Timeline({ now }: { now: number }) {
  const all = spans();
  const first = Math.min(...all.map((s) => s.start));
  const x0 = yearOf(first) * 12;
  const x1 = now + 3;
  const W = x1 - x0;
  const px = (m: number) => (m - x0) * M;
  const years: number[] = [];
  for (let y = yearOf(x0); y * 12 <= x1; y++) years.push(y);
  const caps = chapters(now);
  const [open, setOpen] = useState<string | null>("r0");
  const [walking, setWalking] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const sel = all.find((s) => s.id === open) ?? null;

  const walk = () => {
    const el = root.current;
    if (!el || walking) return;
    const r = el.getBoundingClientRect();
    if (r.top < 60 || r.bottom > innerHeight - 40) el.scrollIntoView({ block: "center", behavior: "smooth" });
    setWalking(true);
    setTimeout(() => {
      const rr = el.getBoundingClientRect();
      const left = rr.left + scrollX;
      tell({
        type: "tour",
        el,
        stops: caps.map((c) => ({ x: left + px(Math.max(c.start, first)), text: `${c.years}. ${c.place}.` })),
        done: () => setWalking(false),
      });
    }, 500);
  };

  return (
    <div className="tm-tl">
      <div className="tm-tl-scroll">
        <div className="tm-tl-sheet" style={{ width: W * M, ["--m" as string]: `${M}px` } as CSSProperties}>
          <div className="tm-tl-years" aria-hidden>
            {years.map((y) => (
              <span key={y} style={{ left: px(y * 12) }}>
                {y}
              </span>
            ))}
          </div>
          <div className="tm-tl-caps">
            {caps.map((c, i) => {
              const a = Math.max(c.start, x0);
              const end = caps[i + 1]?.start ?? x1;
              return (
                <span key={c.lap} className={`tm-tl-cap tm-tl-cap-${i % 2}`} style={{ left: px(a), width: px(end) - px(a) - 2 }} title={c.title}>
                  <b>{c.lap}</b> {c.place}
                </span>
              );
            })}
          </div>
          <div className="tm-tl-root" ref={root} data-ledge="the whole run" style={{ left: px(first), width: px(now + 1) - px(first) }}>
            <span>So far · {fmtDuration(first, now)}</span>
          </div>
          <ol className="tm-tl-rows">
            {all.map((s, i) => (
              <Row key={s.id} s={s} i={i} now={now} px={px} right={px(x0 + W * 0.7)} open={open === s.id} onPick={() => setOpen(open === s.id ? null : s.id)} />
            ))}
          </ol>
          <span className="tm-tl-now" style={{ left: px(now) + M / 2 }} aria-hidden>
            <i>now</i>
          </span>
        </div>
      </div>

      <div className="tm-tl-foot">
        <div className="tm-tl-slip" aria-live="polite">
          {sel ? (
            <>
              <p className="tm-tl-slip-when">
                {fmtMonth(sel.start)} to {sel.end === null ? "now" : fmtMonth(sel.end)} · {fmtDuration(sel.start, sel.end ?? now)}
              </p>
              <h4>{sel.title}</h4>
              <p className="tm-tl-slip-org">{sel.org}</p>
              <ul>
                {sel.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </>
          ) : (
            <p className="tm-tl-slip-when">Pick a strip to read it.</p>
          )}
        </div>
        <div className="tm-tl-act">
          <button type="button" className="tm-btn tm-btn-press" onClick={walk} disabled={walking}>
            <span>{walking ? "He's walking it" : "Walk it with Tuck"}</span>
          </button>
          <p>Each square is a month. Each strip is a job or a degree, cut to length.</p>
        </div>
      </div>
    </div>
  );
}

function Row({ s, i, now, px, right, open, onPick }: { s: Span; i: number; now: number; px: (m: number) => number; right: number; open: boolean; onPick: () => void }) {
  const end = s.end ?? now;
  const left = px(s.start);
  const width = px(end + 1) - left;
  const flip = left + width > right;
  return (
    <li className="tm-tl-row" style={{ ["--i" as string]: i } as CSSProperties}>
      <button
        type="button"
        className={`tm-tl-strip tm-tl-${s.kind} ${s.end === null ? "tm-tl-live" : ""}`}
        style={{ left, width }}
        aria-pressed={open}
        onClick={onPick}
        data-ledge={width > 60 ? `${s.org}` : undefined}
        aria-label={`${s.title}, ${s.org}, ${fmtMonth(s.start)} to ${s.end === null ? "now" : fmtMonth(end)}`}
      />
      <span className="tm-tl-label" style={flip ? { right: `calc(100% - ${left}px + 8px)` } : { left: left + width + 8 }} aria-hidden>
        <b>{s.org.replace(/ Corporation| University|, PBC| Collegiate Club/g, "")}</b> {s.title}
      </span>
    </li>
  );
}
