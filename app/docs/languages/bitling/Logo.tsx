"use client";

// The logo, drawn cell by cell as SVG. It only ever renders at whole-pixel cell sizes, so it is
// sharp at 16px and at 1600px. Plus a scaler for fixed-size artboards and the photo placeholder.
import { useLayoutEffect, useRef, useState } from "react";
import { BIT, BIT_H, BIT_W, LOCKUP, STACK, WORD_H, word } from "./sprites";

/** Any pixel art as crisp SVG. Runs of cells are merged into one rect per row. */
export function Px({ rows, cell = 4, className, title, ink = "currentColor", hot = "var(--bt-hot)" }: { rows: string[]; cell?: number; className?: string; title?: string; ink?: string; hot?: string }) {
  const w = Math.max(...rows.map((r) => r.length));
  const h = rows.length;
  const rects: React.ReactNode[] = [];
  rows.forEach((r, y) => {
    let x = 0;
    while (x < r.length) {
      const ch = r[x];
      if (ch === "#" || ch === "@") {
        let e = x;
        while (e < r.length && r[e] === ch) e++;
        rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={e - x} height={1} fill={ch === "@" ? hot : ink} />);
        x = e;
      } else x++;
    }
  });
  return (
    <svg className={`bt-px ${className ?? ""}`} width={w * cell} height={h * cell} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {rects}
    </svg>
  );
}

export const Mark = ({ cell = 4, className, ink, hot }: { cell?: number; className?: string; ink?: string; hot?: string }) => <Px rows={BIT} cell={cell} className={className} title="Bit" ink={ink} hot={hot} />;

export const Wordmark = ({ cell = 4, className, ink }: { cell?: number; className?: string; ink?: string }) => <Px rows={word().rows} cell={cell} className={className} title="henil" ink={ink} />;

/** Bit + henil. Bit's tail drops below the baseline like a descender. */
export const Lockup = ({ cell = 4, className, ink, hot }: { cell?: number; className?: string; ink?: string; hot?: string }) => <Px rows={LOCKUP.rows} cell={cell} className={className} title="henil" ink={ink} hot={hot} />;

export const Stacked = ({ cell = 4, className, ink }: { cell?: number; className?: string; ink?: string }) => <Px rows={STACK.rows} cell={cell} className={className} title="henil" ink={ink} />;

/** Lockup with the full name set in the reading face, aligned to the pixel word's x-height. */
export function NameLockup({ cell = 3 }: { cell?: number }) {
  return (
    <span className="bt-namelock" style={{ ["--c" as string]: `${cell}px` }}>
      <Mark cell={cell} />
      <span>
        <b>Henil Gajjar</b>
        <em>AI/ML Software Engineer</em>
      </span>
    </span>
  );
}

/** App icon: Bit on a stepped tile. The cell size is always a whole pixel. */
export function AppIcon({ size = 96, tone = "cobalt" }: { size?: number; tone?: "cobalt" | "ink" | "paper" }) {
  const cell = Math.max(1, Math.floor((size * 0.62) / BIT_H));
  const ink = tone === "paper" ? "var(--bt-ink-0)" : "var(--bt-paper-0)";
  return (
    <span className={`bt-appicon bt-appicon-${tone}`} style={{ width: size, height: size, ["--n" as string]: `${Math.max(1, Math.round(size / 16))}px` }}>
      <span style={{ transform: `translate(${Math.round(cell * 0.5)}px, ${Math.round(cell * 0.5)}px)` }}>
        <Mark cell={cell} ink={ink} />
      </span>
    </span>
  );
}

export const SIZES = { bitW: BIT_W, bitH: BIT_H, wordH: WORD_H, lockW: LOCKUP.w, lockH: LOCKUP.h };

export function Scaled({ w, h, children, className }: { w: number; h: number; children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(0.5);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setS(el.clientWidth / w));
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div ref={ref} className={`bt-scaled ${className ?? ""}`} style={{ height: h * s }}>
      <div style={{ width: w, height: h, transform: `scale(${s})`, transformOrigin: "0 0", position: "absolute", inset: 0 }}>{children}</div>
    </div>
  );
}

/** Where a real photo or diagram goes later: stepped hatching, never a face. */
export function Photo({ label = "photo", className, style }: { label?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <div className={`bt-photo ${className ?? ""}`} style={style}>
      <span>{label}</span>
    </div>
  );
}
