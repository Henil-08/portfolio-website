"use client";

// A sheet with words cut out of it. The letters are holes: you see the paper underneath, and the
// sheet's own shadow falls into them along their top-left edges, the way a stencil plate does.
import { useId } from "react";
import { paperPath } from "./craft";

export function CutSheet({
  lines,
  w = 1200,
  h = 560,
  size = 250,
  fill = "var(--tp-baltic)",
  seed = 5,
  className = "",
  label,
  lengths,
}: {
  lines: string[];
  w?: number;
  h?: number;
  size?: number;
  fill?: string;
  seed?: number;
  className?: string;
  label?: string;
  /** text length per line, in viewBox units (forces an exact fit) */
  lengths?: number[];
}) {
  const id = useId().replace(/:/g, "");
  const sheet = paperPath(
    [
      [6, 10],
      [w - 8, 4],
      [w - 4, h - 22],
      [10, h - 8],
    ],
    [false, true, true, false],
    seed,
    7,
    9,
  );
  const lh = (h - 40) / lines.length;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={`tp-cutsheet ${className}`} role="img" aria-label={label ?? lines.join(" ")}>
      <defs>
        <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}>
          <rect width={w} height={h} fill="#fff" />
          {lines.map((t, i) => (
            <text
              key={t}
              x={size * 0.2}
              y={20 + lh * (i + 1) - lh * 0.13}
              className="tp-cut-letters"
              fontSize={size}
              fill="#000"
              textLength={lengths?.[i]}
              lengthAdjust={lengths?.[i] ? "spacingAndGlyphs" : undefined}
            >
              {t}
            </text>
          ))}
        </mask>
        <filter id={`f${id}`} x="-4%" y="-4%" width="110%" height="112%">
          <feDropShadow dx="3" dy="5" stdDeviation="4" floodColor="#16122a" floodOpacity="0.38" />
        </filter>
      </defs>
      <g filter={`url(#f${id})`}>
        <path d={sheet} fill={fill} mask={`url(#m${id})`} />
      </g>
    </svg>
  );
}
