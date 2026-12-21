// The mark in its three crafts. Pixel: one rect per cell, crisp, and at 16px the drawing is the
// favicon. Cut: each colour is one piece of paper traced from the same cells, laid on the page
// with a real shadow (iron face behind the patina hood, two paper chads for eyes, the scarf strip
// laid on top a little crooked). Printed: one ink, rubber-stamp wear.
import type { CSSProperties } from "react";
import { HOOD, INK, cellsOf, trace, type Grid } from "./grid";

type Props = {
  grid?: Grid;
  size?: number;
  /** draw the construction grid over it */
  lines?: boolean;
  /** cells stamp in one by one */
  build?: boolean;
  blink?: boolean;
  title?: string;
  className?: string;
  style?: CSSProperties;
  /** override inks, e.g. a one-colour reversal */
  paint?: Partial<Record<string, string>>;
};

export function PixelMark({ grid = HOOD, size = 128, lines, build, blink = true, title = "Tuck's hood, the mark", className = "", style, paint }: Props) {
  const cs = cellsOf(grid);
  const W = grid[0].length;
  const H = grid.length;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={size} height={size} shapeRendering="crispEdges" className={`tm-pmark ${build ? "tm-build" : ""} ${blink ? "tm-blinky" : ""} ${className}`} style={style} role="img" aria-label={title}>
      {cs.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x}
          y={c.y}
          width={1}
          height={1}
          fill={paint?.[c.k] ?? INK[c.k]}
          className={c.k === "E" && grid[c.y - 1]?.[c.x] !== "E" ? "tm-eye-top" : undefined}
          style={build ? ({ ["--x" as string]: c.x, ["--y" as string]: c.y } as CSSProperties) : undefined}
        />
      ))}
      {lines ? (
        <g className="tm-cgrid" shapeRendering="crispEdges">
          {Array.from({ length: W + 1 }, (_, i) => (
            <line key={`v${i}`} x1={i} y1={0} x2={i} y2={H} className={i % 4 === 0 ? "tm-cgrid-major" : undefined} />
          ))}
          {Array.from({ length: H + 1 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={i} x2={W} y2={i} className={i % 4 === 0 ? "tm-cgrid-major" : undefined} />
          ))}
        </g>
      ) : null}
    </svg>
  );
}

const HOOD_PATH = trace(HOOD, "H");
const FACE_PATH = trace(HOOD, "FE");
const SCARF_PATH = trace(HOOD, "S");
const TASSEL_PATH = trace(HOOD, "T");
const STAMP_PATH = trace(HOOD, "HSTE");
const EYES = cellsOf(HOOD).filter((c) => c.k === "E");

/** Cut paper. Pieces, not pixels; the steps of the grid are the scissor line. */
export function CutMark({ size = 320, title = "Tuck's hood, cut from paper", className = "", style, lift }: { size?: number; title?: string; className?: string; style?: CSSProperties; lift?: boolean }) {
  return (
    <svg viewBox="-1 -1 18 18" width={size} height={size} className={`tm-cmark ${lift ? "tm-cmark-lift" : ""} ${className}`} style={style} role="img" aria-label={title}>
      <g filter="url(#tm-piece)">
        <path d={FACE_PATH} fill="var(--tm-iron)" stroke="var(--tm-iron)" strokeWidth={0.5} strokeLinejoin="miter" className="tm-piece tm-piece-face" />
      </g>
      <g filter="url(#tm-piece)">
        <path d={HOOD_PATH} fill="var(--tm-patina)" fillRule="evenodd" className="tm-piece tm-piece-hood" />
      </g>
      <g filter="url(#tm-piece-sm)" className="tm-chads">
        {EYES.filter((e) => e.y === 8).map((e) => (
          <rect key={e.x} x={e.x + 0.06} y={e.y + 0.04} width={0.88} height={1.9} fill="var(--tm-sticker)" className="tm-chad" />
        ))}
      </g>
      <g filter="url(#tm-piece)" className="tm-piece-scarf-g">
        <path d={SCARF_PATH} fill="var(--tm-rhod)" className="tm-piece tm-piece-scarf" />
      </g>
      <g filter="url(#tm-piece-sm)">
        <path d={TASSEL_PATH} fill="var(--tm-rhod)" className="tm-piece tm-piece-tassel" />
      </g>
    </svg>
  );
}

/** The pixel mark as one traced path per colour: no seams when it has to be transformed. */
export function PathMark({ size = 88, className = "", style }: { size?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-1 -1 18 18" width={size} height={size} className={className} style={style} aria-hidden>
      <path d={HOOD_PATH} fill="var(--tm-patina)" fillRule="evenodd" />
      <path d={trace(HOOD, "F")} fill="var(--tm-iron)" fillRule="evenodd" />
      <path d={trace(HOOD, "E")} fill="var(--tm-sticker)" />
      <path d={SCARF_PATH} fill="var(--tm-rhod)" />
      <path d={TASSEL_PATH} fill="var(--tm-rhod)" />
    </svg>
  );
}

/** One ink, rubber stamp. The face is the cut, the eyes are what's left standing. */
export function StampMark({ size = 160, ink = "var(--tm-iron)", title = "Tuck's hood, stamped", className = "", style }: { size?: number; ink?: string; title?: string; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-1 -1 18 18" width={size} height={size} className={`tm-smark ${className}`} style={style} role="img" aria-label={title}>
      <path d={STAMP_PATH} fill={ink} fillRule="evenodd" />
    </svg>
  );
}

/** Filters shared by every mark and surface. Rendered once at the root. */
export function Defs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <defs>
        {/* a piece of paper lying on paper: a little grain, a short soft shadow */}
        <filter id="tm-piece" x="-15%" y="-15%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="9" numOctaves="2" seed="5" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.09  0 0 0 0 0.11  0 0 0 0 0.2  0 0 0 -0.9 0.42" result="g" />
          <feComposite in="g" in2="SourceGraphic" operator="in" result="grain" />
          <feMerge result="tex">
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="grain" />
          </feMerge>
          <feDropShadow in="tex" dx="0.16" dy="0.28" stdDeviation="0.2" floodColor="#161D33" floodOpacity="0.34" />
        </filter>
        <filter id="tm-piece-sm" x="-30%" y="-30%" width="180%" height="180%">
          <feDropShadow dx="0.08" dy="0.14" stdDeviation="0.08" floodColor="#161D33" floodOpacity="0.4" />
        </filter>
      </defs>
    </svg>
  );
}
