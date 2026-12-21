import type { CSSProperties } from "react";

export type TapeProps = {
  /** clear holds things down; washi (rhodamine) marks what matters; patina for done */
  kind?: "clear" | "washi" | "patina";
  style?: CSSProperties;
  className?: string;
};

/** A torn strip of tape, absolutely positioned: place it with className or style. Decorative. */
export function Tape({ kind = "clear", style, className = "" }: TapeProps) {
  return <span className={`sq-tape sq-tape-${kind} ${className}`} style={style} aria-hidden />;
}
