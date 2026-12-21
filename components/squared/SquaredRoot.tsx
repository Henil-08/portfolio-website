// The root every Squared page sits in: the .sq scope (tokens, type, the parts' CSS), both fonts'
// variables, and the shared SVG filters the cut mark needs. Nothing outside it changes.
import type { CSSProperties, ElementType, ReactNode } from "react";
import "./tokens.css";
import "./squared.css";
import { fontVariables } from "./fonts";
import { MarkDefs } from "./Mark";

export type SquaredRootProps = {
  children: ReactNode;
  /** day (card paper, iron ink) or night (iron desk, carbon sheets, card ink) */
  theme?: "day" | "night";
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  /** extra attributes for the root, e.g. data-cursor */
  [data: `data-${string}`]: string | undefined;
};

export function SquaredRoot({ children, theme = "day", as: Tag = "div", className = "", style, ...data }: SquaredRootProps) {
  return (
    <Tag className={`sq ${fontVariables} ${className}`} data-sq-theme={theme === "night" ? "night" : undefined} style={style} {...data}>
      <MarkDefs />
      {children}
    </Tag>
  );
}
