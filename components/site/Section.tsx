// The pieces every section of the one-page site shares: its heading (a ledge for Tuck), one line
// from me, and the quiet link at the end that leads on to the next section. `level` is the
// heading's rank: 2 on the site, deeper inside the book's blueprint frames.
import { createElement, type HTMLAttributes, type ReactNode } from "react";
import { TextLink } from "@/components/squared";

/** A heading at a rank: h2, h3… never past h6. */
export function Heading({ level, ...rest }: HTMLAttributes<HTMLHeadingElement> & { level: number; "data-ledge"?: string; "data-spawn"?: string }) {
  return createElement(`h${Math.min(6, Math.max(1, level))}`, rest);
}

export function SectionHead({ level = 2, title, lede, children }: { level?: number; title: string; lede?: ReactNode; children?: ReactNode }) {
  return (
    <header className="sec-head">
      <Heading level={level} className="sec-h" data-ledge={title}>
        {title}
      </Heading>
      {lede ? <p className="sec-lede">{lede}</p> : null}
      {children}
    </header>
  );
}

/** The way on, at the bottom of a section. */
export function NextUp({ href, label }: { href: string; label: string }) {
  return (
    <p className="sec-next">
      <TextLink href={href}>{label}</TextLink>
    </p>
  );
}
