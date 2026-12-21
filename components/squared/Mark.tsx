// The mark in its three crafts. Pixel: one rect per cell, crisp, and at 16px the drawing is the
// favicon. Cut: each colour is one piece of paper traced from the same cells, laid on the page
// with a real shadow (iron face behind the patina hood, two paper chads for eyes, the scarf strip
// laid on top a little crooked). Printed: one ink, rubber-stamp wear.
// Cut marks need <MarkDefs /> once on the page (SquaredRoot renders it).
import type { CSSProperties } from "react";
import { HOOD, MARK_INK, cellsOf, trace, type Grid } from "./grid";

/**
 * The approved colourways. `full` is the mark on card, chipboard or iron (on iron the face is the
 * ground). `patina` is one colour, sticker white, on patina. `rhodamine` is one colour, iron, on
 * rhodamine. `night` reverses the face for iron slides: card face, iron eyes.
 */
export type Colourway = "full" | "patina" | "rhodamine" | "night";

export const COLOURWAYS: Record<Colourway, Partial<Record<string, string>>> = {
  full: {},
  patina: { H: "var(--sq-sticker)", S: "var(--sq-sticker)", T: "var(--sq-sticker)", F: "var(--sq-patina)", E: "var(--sq-sticker)" },
  rhodamine: { H: "var(--sq-iron)", S: "var(--sq-iron)", T: "var(--sq-iron)", F: "var(--sq-rhod)", E: "var(--sq-iron)" },
  night: { E: "var(--sq-iron)", F: "var(--sq-card)" },
};

/** Stamp inks: one ink only, and only these. */
export type StampInk = "iron" | "patina-deep" | "rhodamine";
const STAMP_INK: Record<StampInk, string> = { iron: "var(--sq-iron)", "patina-deep": "var(--sq-patina-deep)", rhodamine: "var(--sq-rhod)" };

const px = (n: number) => Math.max(1, Math.round(n));

export type PixelMarkProps = {
  /** cells to draw; the hood by default (the explorations pass their own) */
  grid?: Grid;
  /** rendered size in CSS px, whole pixels. Use multiples of 16 so each cell lands on whole pixels. */
  size?: number;
  /** draw the construction grid over it (heavy line every 4 cells) */
  lines?: boolean;
  /** cells stamp in row by row, 55ms a row */
  build?: boolean;
  /** blink every 4s (the eye cells drop to one row) */
  blink?: boolean;
  colourway?: Colourway;
  /** per-cell-key ink override, for specimens (e.g. the forbidden recoloured face) */
  paint?: Partial<Record<string, string>>;
  /** accessible name; the mark is an image */
  title?: string;
  className?: string;
  style?: CSSProperties;
};

/** The mark on screens: one rect per cell, crisp edges, never smoothed. */
export function PixelMark({ grid = HOOD, size = 128, lines, build, blink = true, colourway = "full", paint, title = "Tuck's hood, the mark", className = "", style }: PixelMarkProps) {
  const cs = cellsOf(grid);
  const W = grid[0].length;
  const H = grid.length;
  const ink = { ...COLOURWAYS[colourway], ...paint };
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={px(size)} height={px(size)} shapeRendering="crispEdges" className={`sq-pmark ${build ? "sq-build" : ""} ${blink ? "sq-blinky" : ""} ${className}`} style={style} role="img" aria-label={title}>
      {cs.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x}
          y={c.y}
          width={1}
          height={1}
          fill={ink[c.k] ?? MARK_INK[c.k]}
          className={c.k === "E" && grid[c.y - 1]?.[c.x] !== "E" ? "sq-eye-top" : undefined}
          style={build ? ({ ["--x" as string]: c.x, ["--y" as string]: c.y } as CSSProperties) : undefined}
        />
      ))}
      {lines ? (
        <g className="sq-cgrid" shapeRendering="crispEdges">
          {Array.from({ length: W + 1 }, (_, i) => (
            <line key={`v${i}`} x1={i} y1={0} x2={i} y2={H} className={i % 4 === 0 ? "sq-cgrid-major" : undefined} />
          ))}
          {Array.from({ length: H + 1 }, (_, i) => (
            <line key={`h${i}`} x1={0} y1={i} x2={W} y2={i} className={i % 4 === 0 ? "sq-cgrid-major" : undefined} />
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

export type CutMarkProps = {
  size?: number;
  title?: string;
  className?: string;
  style?: CSSProperties;
  /** on hover the scarf and tassel lift a little, like loose paper */
  lift?: boolean;
};

/** Cut paper. Pieces, not pixels; the steps of the grid are the scissor line. */
export function CutMark({ size = 320, title = "Tuck's hood, cut from paper", className = "", style, lift }: CutMarkProps) {
  return (
    <svg viewBox="-1 -1 18 18" width={px(size)} height={px(size)} className={`sq-cmark ${lift ? "sq-cmark-lift" : ""} ${className}`} style={style} role="img" aria-label={title}>
      {/* the face is the darkest piece: its grain is a third of the others', or it reads as speckle when big */}
      <g filter="url(#sq-piece-dark)">
        <path d={FACE_PATH} fill="var(--sq-iron)" stroke="var(--sq-iron)" strokeWidth={0.5} strokeLinejoin="miter" className="sq-piece sq-piece-face" />
      </g>
      <g filter="url(#sq-piece)">
        <path d={HOOD_PATH} fill="var(--sq-patina)" fillRule="evenodd" className="sq-piece sq-piece-hood" />
      </g>
      <g filter="url(#sq-piece-sm)" className="sq-chads">
        {EYES.filter((e) => e.y === 8).map((e) => (
          <rect key={e.x} x={e.x + 0.06} y={e.y + 0.04} width={0.88} height={1.9} fill="var(--sq-sticker)" className="sq-chad" />
        ))}
      </g>
      <g filter="url(#sq-piece)" className="sq-piece-scarf-g">
        <path d={SCARF_PATH} fill="var(--sq-rhod)" className="sq-piece sq-piece-scarf" />
      </g>
      <g filter="url(#sq-piece-sm)">
        <path d={TASSEL_PATH} fill="var(--sq-rhod)" className="sq-piece sq-piece-tassel" />
      </g>
    </svg>
  );
}

/** The pixel mark as one traced path per colour: no seams when it has to be transformed. */
export function PathMark({ size = 88, className = "", style }: { size?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-1 -1 18 18" width={px(size)} height={px(size)} className={className} style={style} aria-hidden>
      <path d={HOOD_PATH} fill="var(--sq-patina)" fillRule="evenodd" />
      <path d={trace(HOOD, "F")} fill="var(--sq-iron)" fillRule="evenodd" />
      <path d={trace(HOOD, "E")} fill="var(--sq-sticker)" />
      <path d={SCARF_PATH} fill="var(--sq-rhod)" />
      <path d={TASSEL_PATH} fill="var(--sq-rhod)" />
    </svg>
  );
}

export type StampMarkProps = {
  size?: number;
  /** one ink: iron, patina deep or rhodamine */
  ink?: StampInk;
  title?: string;
  className?: string;
  style?: CSSProperties;
};

/** One ink, rubber stamp. The face is the cut, the eyes are what's left standing. */
export function StampMark({ size = 160, ink = "iron", title = "Tuck's hood, stamped", className = "", style }: StampMarkProps) {
  return (
    <svg viewBox="-1 -1 18 18" width={px(size)} height={px(size)} className={`sq-smark ${className}`} style={style} role="img" aria-label={title}>
      <path d={STAMP_PATH} fill={STAMP_INK[ink]} fillRule="evenodd" />
    </svg>
  );
}

export type MarkProps =
  | ({ variant?: "pixel" } & PixelMarkProps)
  | ({ variant: "cut" } & CutMarkProps)
  | ({ variant: "stamp" } & StampMarkProps);

/**
 * The logo. One drawing, three crafts: `pixel` for screens, `cut` for paper, motion and big
 * moments, `stamp` for one-ink print. It is a mark, never a name: pair it with "Henil Gajjar" only
 * in the secondary lockup.
 */
export function Mark(props: MarkProps) {
  if (props.variant === "cut") {
    const { variant: _v, ...rest } = props;
    void _v;
    return <CutMark {...rest} />;
  }
  if (props.variant === "stamp") {
    const { variant: _v, ...rest } = props;
    void _v;
    return <StampMark {...rest} />;
  }
  const { variant: _v, ...rest } = props;
  void _v;
  return <PixelMark {...rest} />;
}

/** Filters shared by every cut mark. Render once per page (SquaredRoot does). */
export function MarkDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <defs>
        {/* a piece of paper lying on paper: a little grain, a short soft shadow */}
        <filter id="sq-piece" x="-15%" y="-15%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="9" numOctaves="2" seed="5" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.09  0 0 0 0 0.11  0 0 0 0 0.2  0 0 0 -0.9 0.42" result="g" />
          <feComposite in="g" in2="SourceGraphic" operator="in" result="grain" />
          <feMerge result="tex">
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="grain" />
          </feMerge>
          <feDropShadow in="tex" dx="0.16" dy="0.28" stdDeviation="0.2" floodColor="#161D33" floodOpacity="0.34" />
        </filter>
        {/* the same paper for the iron face, with the grain toned down to a third */}
        <filter id="sq-piece-dark" x="-15%" y="-15%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="9" numOctaves="2" seed="5" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.09  0 0 0 0 0.11  0 0 0 0 0.2  0 0 0 -0.3 0.14" result="g" />
          <feComposite in="g" in2="SourceGraphic" operator="in" result="grain" />
          <feMerge result="tex">
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="grain" />
          </feMerge>
          <feDropShadow in="tex" dx="0.16" dy="0.28" stdDeviation="0.2" floodColor="#161D33" floodOpacity="0.34" />
        </filter>
        <filter id="sq-piece-sm" x="-30%" y="-30%" width="180%" height="180%">
          <feDropShadow dx="0.08" dy="0.14" stdDeviation="0.08" floodColor="#161D33" floodOpacity="0.4" />
        </filter>
      </defs>
    </svg>
  );
}
