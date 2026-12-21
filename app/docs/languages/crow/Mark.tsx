// The mark: "Henil Gajjar" in Gloock outlines, with the i's dot missing. Rook stands on the l
// and holds it. The dot is the one brass thing in the logo; everything else is crow ink.
import Crow from "./Crow";
import { Shiny } from "./Things";
import { WORD } from "./wordmark";

// Rook in wordmark units: 0.52 of his drawing, feet near the right end of the l, so his beak
// (and the dot) hangs over the i.
const K = 0.52;
const FEET_X = WORD.perch.x1 + 0.9 * (WORD.perch.x2 - WORD.perch.x1);
const CROW_RIGHT = FEET_X + 132 * K; // he faces left, so his drawing is mirrored
const CROW_TOP = WORD.perch.y - 190 * K;
export const PERCH_FIT = (240 * K) / (WORD.perch.x2 - WORD.perch.x1);
/** Shiny size (in his drawing's units) that makes the dot in his beak the same size as a real tittle */
export const DOT_SIZE = (WORD.dot.r / K / 10) * 24;

/** viewBox with room for him above the name */
const VB_CROW = { x: -4, y: CROW_TOP - 6, w: WORD.box.w + 8, h: 22.4 - (CROW_TOP - 6) + 4 };
const VB_WORD = { x: -4, y: WORD.box.y - 4, w: WORD.box.w + 8, h: WORD.box.h + 8 };

type Props = {
  /** draw Rook into the mark (static artwork). Off when the live Rook stands here. */
  crow?: boolean;
  /** leave room above the name for a crow, even if he's not drawn */
  room?: boolean;
  /** where the dot is */
  dot?: "beak" | "home" | "ink" | "none" | "drop";
  /** put a [data-cw-perch] on the l for the live Rook */
  perch?: boolean;
  className?: string;
  title?: string;
  ink?: string;
};

export default function Wordmark({ crow = true, room = crow, dot = crow ? "beak" : "home", perch, className, title = "Henil Gajjar", ink }: Props) {
  const vb = room ? VB_CROW : VB_WORD;
  const pct = (v: number, o: number, w: number) => `${(((v - o) / w) * 100).toFixed(3)}%`;
  return (
    <div className={`cw-word${className ? ` ${className}` : ""}`} style={ink ? ({ "--cw-wordink": ink } as React.CSSProperties) : undefined}>
      <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} role="img" aria-label={title} overflow="visible">
        <path d={WORD.d} className="cw-wordpath" />
        {dot === "home" && (
          <g transform={`translate(${WORD.dot.cx} ${WORD.dot.cy})`}>
            <Shiny kind="dot" size={WORD.dot.r * 2.4} glint={false} />
          </g>
        )}
        {dot === "drop" && (
          <g transform={`translate(${WORD.dot.cx} ${WORD.dot.cy})`}>
            <g className="cw-dotdrop">
              <Shiny kind="dot" size={WORD.dot.r * 2.4} glint={false} />
            </g>
          </g>
        )}
        {dot === "ink" && <circle cx={WORD.dot.cx} cy={WORD.dot.cy} r={WORD.dot.r} className="cw-wordpath" />}
        {crow && (
          <g transform={`translate(${CROW_RIGHT} ${CROW_TOP}) scale(-1 1)`}>
            <svg width={240 * K} height={200 * K} viewBox="0 0 240 200" overflow="visible">
              <Crow carry={dot === "beak" ? "dot" : null} carrySize={DOT_SIZE} />
            </svg>
          </g>
        )}
      </svg>
      {perch && (
        <span
          className="cw-wordperch"
          data-cw-perch
          data-cw-fit={PERCH_FIT.toFixed(3)}
          data-cw-x="0.9"
          data-cw-pad="0"
          data-cw-face="-1"
          data-cw-stay
          data-cw-carry="dot"
          data-cw-carry-size={DOT_SIZE.toFixed(2)}
          style={{
            left: pct(WORD.perch.x1, vb.x, vb.w),
            width: pct(WORD.perch.x2, WORD.perch.x1, vb.w),
            top: pct(WORD.perch.y, vb.y, vb.h),
          }}
        />
      )}
    </div>
  );
}

/** The symbol: Rook holding the dot. */
export function MarkSymbol({ className, sil }: { className?: string; sil?: boolean }) {
  return (
    <div className={`cw-symbol${className ? ` ${className}` : ""}`}>
      <Crow carry="dot" carrySize={30} silhouette={sil} title="Rook holding the dot" />
    </div>
  );
}

/** Avatar: Rook's head and the dot, in a circle. */
export function Avatar({ ground = "var(--cw-persimmon)", size = 160 }: { ground?: string; size?: number }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} className="cw-avatar" role="img" aria-label="Rook avatar">
      <circle cx={50} cy={50} r={50} fill={ground} />
      <clipPath id="cw-avclip">
        <circle cx={50} cy={50} r={50} />
      </clipPath>
      <g clipPath="url(#cw-avclip)">
        <svg x={-70} y={8} width={150} height={125} viewBox="0 0 240 200" overflow="visible">
          <Crow carry="dot" carrySize={30} expr="smug" />
        </svg>
      </g>
    </svg>
  );
}
