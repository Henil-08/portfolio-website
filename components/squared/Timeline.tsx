"use client";

// The career on squared paper. One square is one month, a heavy line is a January, and every role
// or degree is a strip of tape laid across the months it took (dates from content/experience.ts).
// The story chapters are index tabs on top. The long strip is the whole run so far: Tuck can walk
// it end to end and read the chapters out as he passes them.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { tuck } from "./tuck/control";
import { chapters as storyChapters, fmtDuration, fmtMonth, spans as careerSpans, yearOf, type Chapter, type Span } from "./timeline-data";

export type TimelineProps = {
  /** this month as year * 12 + month (see monthNow); pass it from the server */
  now: number;
  /** strips to lay; default: every role and degree in content/experience.ts */
  spans?: Span[];
  /** index tabs; default: the story's chapters from content/profile.ts */
  chapters?: Chapter[];
  /** px per month: one square of the paper. Default 10. */
  month?: number;
  /** at least this many months of paper, so the sheet can fill its section */
  minMonths?: number;
  /** the strip open on first render; default the first role */
  initial?: string | null;
};

/** Squared-paper career timeline with a "walk it with Tuck" tour. Works without Tuck: every strip is a button. */
export default function Timeline({ now, spans, chapters, month: M = 10, minMonths = 0, initial = "r0" }: TimelineProps) {
  const all = spans ?? careerSpans();
  const first = Math.min(...all.map((s) => s.start));
  const x0 = yearOf(first) * 12;
  const x1 = Math.max(now + 3, x0 + minMonths);
  const W = x1 - x0;
  const px = (m: number) => (m - x0) * M;
  const years: number[] = [];
  for (let y = yearOf(x0); y * 12 <= x1; y++) years.push(y);
  const caps = chapters ?? storyChapters(now);
  const [open, setOpen] = useState<string | null>(initial);
  const [walking, setWalking] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  // on a narrow screen the paper scrolls sideways: start at the right-hand end, at now
  useEffect(() => {
    const p = pane.current;
    if (p && p.scrollWidth > p.clientWidth) p.scrollLeft = (now + 6 - x0) * M - p.clientWidth;
  }, [now, x0, M]);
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
      tuck.tour(
        el,
        caps.map((c) => ({ x: left + px(Math.max(c.start, first)), text: `${c.years}. ${c.place}.` })),
        () => setWalking(false),
      );
    }, 500);
  };

  return (
    <div className="sq-tl">
      <div className="sq-tl-scroll" ref={pane}>
        <div className="sq-tl-sheet" style={{ width: W * M, ["--m" as string]: `${M}px` } as CSSProperties}>
          <div className="sq-tl-years" aria-hidden>
            {years.map((y) => (
              <span key={y} style={{ left: px(y * 12) }}>
                {y}
              </span>
            ))}
          </div>
          <div className="sq-tl-caps">
            {caps.map((c, i) => {
              const a = Math.max(c.start, x0);
              const end = caps[i + 1]?.start ?? x1;
              return (
                <span key={c.lap} className={`sq-tl-cap sq-tl-cap-${i % 2}`} style={{ left: px(a), width: px(end) - px(a) - 2 }} title={c.title}>
                  <b>{c.lap}</b> {c.place}
                </span>
              );
            })}
          </div>
          <div className="sq-tl-root" ref={root} data-ledge="the whole run" style={{ left: px(first), width: px(now + 1) - px(first) }}>
            <span className="sq-split">
              <span>So far</span>
              <span>{fmtDuration(first, now)}</span>
            </span>
          </div>
          <ol className="sq-tl-rows">
            {all.map((s, i) => (
              <Row key={s.id} s={s} i={i} now={now} px={px} right={px(x0 + W * 0.7)} open={open === s.id} onPick={() => setOpen(open === s.id ? null : s.id)} />
            ))}
          </ol>
          <span className="sq-tl-now" style={{ left: px(now) + M / 2 }} aria-hidden>
            <i>now</i>
          </span>
        </div>
      </div>

      <div className="sq-tl-foot">
        <div className="sq-tl-slip" aria-live="polite">
          {sel ? (
            <>
              <p className="sq-tl-slip-when sq-split">
                <span>
                  {fmtMonth(sel.start)} to {sel.end === null ? "now" : fmtMonth(sel.end)}
                </span>
                <span>{fmtDuration(sel.start, sel.end ?? now)}</span>
              </p>
              <h4>{sel.title}</h4>
              <p className="sq-tl-slip-org">{sel.org}</p>
              <ul>
                {sel.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </>
          ) : (
            <p className="sq-tl-slip-when">Pick a strip to read it.</p>
          )}
        </div>
        <div className="sq-tl-act">
          <button type="button" className="sq-btn sq-btn-press" onClick={walk} disabled={walking}>
            <span>{walking ? "He's walking it" : "Walk it with Tuck"}</span>
          </button>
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
  // the strip is drawn at its true length; the button around it is at least 44px each way
  const hitW = Math.max(width, 44);
  const hitL = left - (hitW - width) / 2;
  return (
    <li className="sq-tl-row" style={{ ["--i" as string]: i } as CSSProperties}>
      <button
        type="button"
        className="sq-tl-hit"
        style={{ left: hitL, width: hitW, ["--sx" as string]: `${left - hitL}px`, ["--sw" as string]: `${width}px` } as CSSProperties}
        aria-pressed={open}
        onClick={onPick}
        aria-label={`${s.title}, ${s.org}, ${fmtMonth(s.start)} to ${s.end === null ? "now" : fmtMonth(end)}`}
      >
        <span className={`sq-tl-strip sq-tl-${s.kind} ${s.end === null ? "sq-tl-live" : ""}`} style={{ left: left - hitL, width }} data-ledge={width > 60 ? `${s.org}` : undefined} />
      </button>
      <span className="sq-tl-label" style={flip ? { right: `calc(100% - ${left}px + 8px)` } : { left: left + width + 8 }} aria-hidden>
        <b>{s.org.replace(/ Corporation| University|, PBC| Collegiate Club/g, "")}</b> {s.title}
      </span>
    </li>
  );
}
