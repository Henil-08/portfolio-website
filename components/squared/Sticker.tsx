import type { ElementType, ReactNode } from "react";

export type StickerProps = {
  children: ReactNode;
  /** Tuck's voice: Pixelify Sans. Off for printed labels. Default on. */
  voice?: boolean;
  /** degrees off square, e.g. -1.2 */
  tilt?: number;
  as?: ElementType;
  className?: string;
};

/** A slip of sticker stock with a laid shadow: what Tuck says, small labels. One line, a few words. */
export function Sticker({ children, voice = true, tilt, as: Tag = "span", className = "" }: StickerProps) {
  return (
    <Tag className={`sq-sticker ${voice ? "sq-sticker-voice" : ""} ${className}`} style={tilt ? { rotate: `${tilt}deg` } : undefined}>
      {children}
    </Tag>
  );
}
