import Link from "next/link";
import type { ReactNode } from "react";

/** Links inside the site go through Next's Link (client navigation, so Tuck stays where he is);
 * anything else (mailto:, other sites, #anchors) is a plain anchor. */
const internal = (href: string) => href.startsWith("/") && !href.startsWith("//");

export type ButtonProps = {
  children: ReactNode;
  /** press: rhodamine, the one thing to press (one per view; its label stays 19px bold for contrast). plain: sticker stock. line: text with a pixel underline. */
  kind?: "press" | "plain" | "line";
  onClick?: () => void;
  /** renders a link instead of a button */
  href?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  /** name it as a ledge Tuck can stand on */
  ledge?: string;
  className?: string;
  "aria-label"?: string;
};

/** A button pressed into the card: it goes in 3px on press and comes back with a small overshoot. */
export function Button({ children, kind = "press", onClick, href, type = "button", disabled, ledge, className = "", "aria-label": label }: ButtonProps) {
  const cls = `sq-btn sq-btn-${kind} ${className}`;
  if (href) {
    const A = internal(href) ? Link : "a";
    return (
      <A className={cls} href={href} data-ledge={ledge} aria-label={label}>
        <span>{children}</span>
      </A>
    );
  }
  return (
    <button type={type} className={cls} onClick={onClick} disabled={disabled} data-ledge={ledge} aria-label={label}>
      <span>{children}</span>
    </button>
  );
}

/** An inline link, underlined in pixels. */
export function TextLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  const A = internal(href) ? Link : "a";
  return (
    <A className={`sq-link ${className}`} href={href}>
      {children}
    </A>
  );
}

export { internal as isInternalHref };
