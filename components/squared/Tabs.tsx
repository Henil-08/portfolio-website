"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { isInternalHref } from "./Button";

export type Tab = { id: string; label: string; href?: string };

export type TabsProps = {
  tabs: Tab[];
  /** id of the open page: its tab comes to the front, same stock as the sheet */
  current: string;
  /** what the front tab is: the open page (default), or the section you're reading on a one-page site */
  currentAs?: "page" | "location";
  /** for button tabs (no href) */
  onSelect?: (id: string) => void;
  /** the home slot at the left, usually <PixelMark size={32} blink={false} /> */
  home?: ReactNode;
  /** a link for the home slot */
  homeHref?: string;
  /** the home page is the open one (the home slot gets aria-current) */
  homeCurrent?: boolean;
  /** accessible name for the home link, when the home slot has no text of its own */
  homeLabel?: string;
  label?: string;
  /** name the home slot as a ledge Tuck can stand on */
  ledge?: string;
  className?: string;
};

/** Next's Link inside the site, a plain anchor for anything else. */
function Anchor({ href, ...rest }: { href: string; className?: string; children: ReactNode; "aria-current"?: "page" | "location"; "aria-label"?: string; "data-ledge"?: string }) {
  return isInternalHref(href) ? <Link href={href} {...rest} /> : <a href={href} {...rest} />;
}

/** Navigation as index tabs on the chipboard desk. Tabs with `href` are links; others are buttons. */
export function Tabs({ tabs, current, currentAs = "page", onSelect, home, homeHref, homeCurrent, homeLabel, label = "Main", ledge, className = "" }: TabsProps) {
  return (
    <nav className={`sq-tabs ${className}`} aria-label={label}>
      {home ? (
        homeHref ? (
          <Anchor className="sq-tabs-home" href={homeHref} data-ledge={ledge} aria-current={homeCurrent ? currentAs : undefined} aria-label={homeLabel}>
            {home}
          </Anchor>
        ) : (
          <span className="sq-tabs-home" data-ledge={ledge}>
            {home}
          </span>
        )
      ) : null}
      <ul className="sq-tabs-list">
        {tabs.map((t) => (
          <li key={t.id}>
            {t.href ? (
              <Anchor href={t.href} aria-current={current === t.id ? currentAs : undefined}>
                {t.label}
              </Anchor>
            ) : (
              <button type="button" aria-current={current === t.id ? currentAs : undefined} onClick={() => onSelect?.(t.id)}>
                {t.label}
              </button>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
