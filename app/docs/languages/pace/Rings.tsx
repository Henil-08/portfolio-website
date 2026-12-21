"use client";

// Meters: the ring family for headline numbers. Each one fills once when it comes into view, on
// the snap curve, so it runs a touch past its value and locks. Track in line colour, value in
// Surge, any "before" value as a ghost arc so the jump is visible.
import { useSeen } from "./Momentum";

type RingProps = { size?: number; stroke?: number; children?: React.ReactNode; className?: string };

function geo(size: number, stroke: number) {
  const r = (size - stroke) / 2;
  return { r, c: 2 * Math.PI * r, mid: size / 2 };
}

/** One value on a 0–1 track. Ghost is an earlier value, drawn thin underneath. */
export function Ring({ value, ghost, size = 160, stroke = 12, children, className, delay = 0 }: RingProps & { value: number; ghost?: number; delay?: number }) {
  const [ref, on] = useSeen<HTMLDivElement>();
  const { r, c, mid } = geo(size, stroke);
  return (
    <div ref={ref} className={`pc-ring ${on ? "is-on" : ""} ${className ?? ""}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={mid} cy={mid} r={r} className="pc-ring-track" strokeWidth={stroke} />
        {ghost !== undefined && (
          <circle cx={mid} cy={mid} r={r} className="pc-ring-ghost" strokeWidth={stroke} strokeDasharray={`${c * ghost} ${c}`} transform={`rotate(-90 ${mid} ${mid})`} />
        )}
        <circle
          cx={mid}
          cy={mid}
          r={r}
          className="pc-ring-val"
          strokeWidth={stroke}
          strokeDasharray={c}
          style={{ strokeDashoffset: on ? c * (1 - value) : c, transitionDelay: `${delay}ms` }}
          transform={`rotate(-90 ${mid} ${mid})`}
        />
      </svg>
      <div className="pc-ring-in">{children}</div>
    </div>
  );
}

/** k of n, each segment closing in turn. For counts that are whole, like 10 of 10. */
export function SegRing({ n, k, size = 160, stroke = 12, children, className }: RingProps & { n: number; k: number }) {
  const [ref, on] = useSeen<HTMLDivElement>();
  const { r, c, mid } = geo(size, stroke);
  const gap = 5;
  const seg = c / n - gap;
  return (
    <div ref={ref} className={`pc-ring ${on ? "is-on" : ""} ${className ?? ""}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        {Array.from({ length: n }, (_, i) => (
          <g key={i} transform={`rotate(${-90 + (360 / n) * i + (gap / 2 / c) * 360} ${mid} ${mid})`}>
            <circle cx={mid} cy={mid} r={r} className="pc-ring-track" strokeWidth={stroke} strokeDasharray={`${seg} ${c}`} strokeLinecap="butt" />
            {i < k && (
              <circle
                cx={mid}
                cy={mid}
                r={r}
                className="pc-ring-val pc-ring-seg"
                strokeWidth={stroke}
                strokeDasharray={`${seg} ${c}`}
                style={{ strokeDashoffset: on ? 0 : seg, transitionDelay: `${i * 70}ms` }}
              />
            )}
          </g>
        ))}
      </svg>
      <div className="pc-ring-in">{children}</div>
    </div>
  );
}

/** Time taken against time it used to take. The cut part stays as a dashed ghost. */
export function TimeRing({ from, to, size = 160, stroke = 12, children, className }: RingProps & { from: number; to: number }) {
  const [ref, on] = useSeen<HTMLDivElement>();
  const { r, c, mid } = geo(size, stroke);
  const k = to / from;
  return (
    <div ref={ref} className={`pc-ring ${on ? "is-on" : ""} ${className ?? ""}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        <circle cx={mid} cy={mid} r={r} className="pc-ring-cut" strokeWidth={stroke} />
        <circle
          cx={mid}
          cy={mid}
          r={r}
          className="pc-ring-val"
          strokeWidth={stroke}
          strokeDasharray={c}
          style={{ strokeDashoffset: on ? c * (1 - k) : c }}
          transform={`rotate(-90 ${mid} ${mid})`}
        />
      </svg>
      <div className="pc-ring-in">{children}</div>
    </div>
  );
}

/** Laps: one full ring per year, outside in, then the lap I'm on now in Surge. */
export function Laps({ n, current = 0.75, size = 160, stroke = 7, children, className }: RingProps & { n: number; current?: number }) {
  const [ref, on] = useSeen<HTMLDivElement>();
  const mid = size / 2;
  const step = stroke + 4;
  return (
    <div ref={ref} className={`pc-ring ${on ? "is-on" : ""} ${className ?? ""}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
        {Array.from({ length: n + 1 }, (_, i) => {
          const r = mid - stroke / 2 - i * step;
          const c = 2 * Math.PI * r;
          const live = i === n;
          return (
            <g key={i} transform={`rotate(-90 ${mid} ${mid})`}>
              {live && <circle cx={mid} cy={mid} r={r} className="pc-ring-track" strokeWidth={stroke} />}
              <circle
                cx={mid}
                cy={mid}
                r={r}
                className={live ? "pc-ring-val" : "pc-ring-lap"}
                strokeWidth={live ? stroke : Math.max(1.5, stroke * 0.45)}
                strokeDasharray={c}
                style={{ strokeDashoffset: on ? c * (1 - (live ? current : 1)) : c, transitionDelay: `${i * 120}ms` }}
              />
            </g>
          );
        })}
      </svg>
      <div className="pc-ring-in pc-ring-in-laps">{children}</div>
    </div>
  );
}

/** A gain over a baseline: the baseline in line colour, the gain in Surge past the 1.0 mark. */
export function Delta({ gain, base = 1, className }: { gain: number; base?: number; className?: string }) {
  const [ref, on] = useSeen<HTMLDivElement>();
  const total = base + gain;
  const max = total * 1.12;
  return (
    <div ref={ref} className={`pc-delta ${on ? "is-on" : ""} ${className ?? ""}`}>
      <div className="pc-delta-bar">
        <span className="pc-delta-base" style={{ width: `${(base / max) * 100}%` }} />
        <span className="pc-delta-gain" style={{ left: `${(base / max) * 100}%`, width: `${(gain / max) * 100}%` }} />
        <i style={{ left: `${(base / max) * 100}%` }} />
      </div>
      <div className="pc-delta-scale">
        <span>0</span>
        <span style={{ left: `${(base / max) * 100}%` }}>{base.toFixed(1)}×</span>
        <span style={{ left: `${(total / max) * 100}%` }}>{total.toFixed(1)}×</span>
      </div>
    </div>
  );
}
