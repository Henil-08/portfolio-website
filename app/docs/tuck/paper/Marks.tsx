// The marks. The primary is the Hood: Tuck's hood cut from one sheet of Baltic, the dark window
// of his face laid on top, two punched eyes, the tip curling off the back with a Gum tassel. It is
// a symbol, not a name: it reads at 16px as a blue shape with a dark window and two lights.
// The other three were cut on the way there and are kept as explorations.

import type { CSSProperties } from "react";

export type Tone = "color" | "onBaltic" | "onCarbon" | "onGum" | "carbon" | "bond";

const TONES: Record<Tone, { hood: string; face: string; eye: string; tassel: string }> = {
  color: { hood: "var(--tp-baltic)", face: "var(--tp-carbon)", eye: "var(--tp-bond)", tassel: "var(--tp-gum)" },
  onBaltic: { hood: "var(--tp-bond)", face: "var(--tp-carbon)", eye: "var(--tp-bond)", tassel: "var(--tp-gum)" },
  onCarbon: { hood: "var(--tp-baltic)", face: "#0d0c10", eye: "var(--tp-bond)", tassel: "var(--tp-gum)" },
  onGum: { hood: "var(--tp-baltic)", face: "var(--tp-carbon)", eye: "var(--tp-bond)", tassel: "var(--tp-bond)" },
  carbon: { hood: "var(--tp-carbon)", face: "var(--tp-bond)", eye: "var(--tp-carbon)", tassel: "var(--tp-carbon)" },
  bond: { hood: "var(--tp-bond)", face: "var(--tp-carbon)", eye: "var(--tp-bond)", tassel: "var(--tp-bond)" },
};

// Geometry on a 100-unit square. Hood: a dome on circle C (57,55) r33, its back pulled in and its
// brim pushed out. Tip: one tapered strip cut from the same sheet, rising off the back of the dome
// on circle T (19,21) r10 and hooking down, 15 units wide at the root and 8 at the tassel.
// Face: a 34-unit window, r13, laid on 2° off true, because it was laid by hand.
type P = [number, number];
const bz = (a: P, b: P, c: P, d: P, n: number): P[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]] as P;
  });
function taper(line: P[], w0: number, w1: number) {
  const L: P[] = [];
  const R: P[] = [];
  line.forEach((p, i) => {
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(line.length - 1, i + 1)];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const w = (w0 + (w1 - w0) * Math.pow(i / (line.length - 1), 0.8)) / 2;
    L.push([p[0] - ((b[1] - a[1]) / len) * w, p[1] + ((b[0] - a[0]) / len) * w]);
    R.push([p[0] + ((b[1] - a[1]) / len) * w, p[1] - ((b[0] - a[0]) / len) * w]);
  });
  const f = (n: number) => Math.round(n * 10) / 10;
  return "M" + [...L, ...R.reverse()].map(([x, y]) => `${f(x)},${f(y)}`).join(" L") + "Z";
}
const tipLine = (k: number): P[] => [
  ...bz([38, 36], [34, 20], [26, 10], [17, 12], 10),
  ...bz([17, 12], [9, 13.5], [7, 22], [12, 27 - k], 8).slice(1),
];
export const HOOD = "M22,88 C16,74 15,54 24,40 C32,28 44,22 57,22 C75,22 89,35 90,54 C91,66 89,79 85,88 Z";
export const TIP = taper(tipLine(0), 15, 8);
const TASSEL: P = tipLine(0).at(-1)!;
export const HOOD_S = "M20,90 C14,74 13,52 23,38 C31,26 44,20 57,20 C76,20 91,34 92,54 C93,67 91,80 87,90 Z";
export const TIP_S = taper([...bz([38, 34], [33, 16], [22, 8], [14, 12], 8), ...bz([14, 12], [8, 15], [8, 22], [12, 24], 5).slice(1)], 18, 12);

export function Hood({
  size = 120,
  tone = "color",
  small,
  live,
  grid,
  rough,
  className = "",
  style,
  label = "Henil Gajjar's mark: Tuck's hood",
}: {
  size?: number | string;
  tone?: Tone;
  /** the 16–32px cut: thicker tip, bigger window, no tassel */
  small?: boolean;
  /** tip curls and eyes blink */
  live?: boolean;
  grid?: boolean;
  /** scissor-rough edges (big sizes only) */
  rough?: boolean;
  className?: string;
  style?: CSSProperties;
  label?: string;
}) {
  const t = TONES[tone];
  const sm = small ?? (typeof size === "number" && size <= 32);
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={`tp-hood ${live ? "is-live" : ""} ${className}`}
      style={style}
      role={label ? "img" : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      <g filter={rough ? "url(#tp-rough)" : undefined}>
        <g className="tp-hood-tip">
          <path d={sm ? TIP_S : TIP} fill={t.hood} />
          {!sm ? <circle cx={TASSEL[0]} cy={TASSEL[1]} r="5.4" fill={t.tassel} /> : null}
        </g>
        <path d={sm ? HOOD_S : HOOD} fill={t.hood} />
        <g transform={sm ? undefined : "rotate(-2 67 57)"}>
          {sm ? <rect x="47" y="40" width="39" height="37" rx="13" fill={t.face} /> : <rect x="50" y="41" width="34" height="33" rx="13" fill={t.face} />}
          <g className="tp-hood-eyes">
            {sm ? (
              <>
                <rect x="55" y="49" width="8.5" height="17" rx="4.25" fill={t.eye} />
                <rect x="70" y="49" width="8.5" height="17" rx="4.25" fill={t.eye} />
              </>
            ) : (
              <>
                <rect x="59.5" y="50" width="6.5" height="14" rx="3.25" fill={t.eye} />
                <rect x="72" y="50" width="6.5" height="14" rx="3.25" fill={t.eye} />
              </>
            )}
          </g>
        </g>
      </g>
      {grid ? <Construction /> : null}
    </svg>
  );
}

function Construction() {
  const lines = Array.from({ length: 11 }, (_, i) => i * 10);
  return (
    <g className="tp-grid-ov" fill="none" aria-hidden>
      {lines.map((v) => (
        <g key={v}>
          <line x1={v} y1="0" x2={v} y2="100" />
          <line x1="0" y1={v} x2="100" y2={v} />
        </g>
      ))}
      <circle cx="57" cy="55" r="33" className="k" />
      <circle cx="19" cy="21" r="10" className="k" />
      <rect x="50" y="41" width="34" height="33" rx="13" className="k" />
      <line x1="0" y1="88" x2="100" y2="88" className="k" />
      <line x1="0" y1="22" x2="100" y2="22" className="k" />
      <line x1="62.75" y1="36" x2="62.75" y2="80" className="k2" />
      <line x1="75.25" y1="36" x2="75.25" y2="80" className="k2" />
      <circle cx="57" cy="55" r="1.2" className="dot" />
      <circle cx="19" cy="21" r="1.2" className="dot" />
    </g>
  );
}

// The spiral the tip would make if it never stopped curling.
const SPIRAL = taper(
  Array.from({ length: 40 }, (_, i) => {
    const t = i / 39;
    const a = -Math.PI * 0.55 - t * Math.PI * 2.7;
    const r = 36 - t * 27;
    return [50 + Math.cos(a) * r, 54 + Math.sin(a) * r] as P;
  }),
  18,
  9,
);

/** Exploration: the tip alone, curling forever, the tassel at its heart. */
export function Curl({ size = 120, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label="Exploration: the curl">
      <g filter="url(#tp-rough)">
        <path d={SPIRAL} fill="var(--tp-baltic)" />
        <circle cx="49" cy="55" r="7" fill="var(--tp-gum)" />
      </g>
    </svg>
  );
}

/** Exploration: the punch. His face as a carbon tab, two punched slots, a scarf misprinted under it. */
export function Punch({ size = 120, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label="Exploration: the punch">
      <g filter="url(#tp-rough)">
        <rect x="16" y="70" width="70" height="15" rx="2" fill="var(--tp-gum)" transform="rotate(-2 50 77)" style={{ mixBlendMode: "multiply" }} />
        <rect x="14" y="14" width="72" height="64" rx="24" fill="var(--tp-carbon)" />
        <rect x="36" y="32" width="10" height="26" rx="5" fill="var(--tp-bond)" />
        <rect x="56" y="32" width="10" height="26" rx="5" fill="var(--tp-bond)" />
      </g>
    </svg>
  );
}

/** Exploration: the overprint. Two inks, one pin. Abstract: layers held by something you can see. */
export function Overprint({ size = 120, className = "" }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className={className} role="img" aria-label="Exploration: the overprint">
      <g filter="url(#tp-rough)" style={{ isolation: "isolate" }}>
        <rect x="12" y="18" width="50" height="58" fill="var(--tp-baltic)" transform="rotate(-7 37 47)" />
        <rect x="38" y="26" width="50" height="58" fill="var(--tp-gum)" transform="rotate(6 63 55)" style={{ mixBlendMode: "multiply" }} />
      </g>
      <g transform="translate(51 50)">
        <circle r="5.6" fill="rgba(22,18,40,.3)" cx="0.8" cy="1.2" />
        <circle r="5.2" fill="#c49a3e" />
        <path d="M-3,1 L3,-1" stroke="#5b4314" strokeWidth="1.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Secondary only: the mark with the name set small beside it. */
export function Lockup({ tone = "color", size = 56, className = "" }: { tone?: Tone; size?: number; className?: string }) {
  return (
    <span className={`tp-lockup ${className}`} style={{ ["--m" as string]: `${size}px` }}>
      <Hood size={size} tone={tone} label="" />
      <span className="tp-lockup-name">
        Henil Gajjar
        <small>AI/ML Software Engineer</small>
      </span>
    </span>
  );
}
