// Every surface is a stock you could buy. Paper paints its stock on itself; a sheet (`sheet`, or any
// `tilt`) paints it on a layer behind the content, so it can sit a degree off while what's on it
// stays square.
import type { CSSProperties, ElementType, HTMLAttributes, ReactNode } from "react";

export type Stock = "card" | "squared" | "lined" | "sticker" | "chip";
export type Height = "flat" | "laid" | "lifted" | "held";

export type PaperProps = HTMLAttributes<HTMLElement> & {
  /** card (default page), squared (where things get built), lined (reading and writing), sticker (the sticker sheet), chip (chipboard boards) */
  stock?: Stock;
  /** shadow: flat (printed), laid (default), lifted (chip's default), held */
  height?: Height;
  /** degrees the sheet sits off square; keep within ±2. Implies `sheet`. */
  tilt?: number;
  /** paint the stock on its own layer behind the content (and isolate the stacking) */
  sheet?: boolean;
  as?: ElementType;
  children?: ReactNode;
};

/** A sheet of paper. Pass `as="section"` for page sections. */
export function Paper({ stock = "card", height, tilt, sheet, as: Tag = "div", className = "", style, children, ...rest }: PaperProps) {
  const st = tilt ? ({ ...style, ["--sq-tilt" as string]: `${tilt}deg` } as CSSProperties) : style;
  return (
    <Tag className={`sq-paper sq-paper-${stock} ${sheet || tilt !== undefined ? "sq-paper-sheet" : ""} ${className}`} data-height={height} style={st} {...rest}>
      {children}
    </Tag>
  );
}
