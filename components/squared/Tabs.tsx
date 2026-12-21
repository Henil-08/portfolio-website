"use client";

import type { ReactNode } from "react";

export type Tab = { id: string; label: string; href?: string };

export type TabsProps = {
  tabs: Tab[];
  /** id of the open page: its tab comes to the front, same stock as the sheet */
  current: string;
  /** for button tabs (no href) */
  onSelect?: (id: string) => void;
  /** the home slot at the left, usually <PixelMark size={32} blink={false} /> */
  home?: ReactNode;
  /** a link for the home slot */
  homeHref?: string;
  label?: string;
  /** name the home slot as a ledge Tuck can stand on */
  ledge?: string;
  className?: string;
};

/** Navigation as index tabs on the chipboard desk. Tabs with `href` are links; others are buttons. */
export function Tabs({ tabs, current, onSelect, home, homeHref, label = "Main", ledge, className = "" }: TabsProps) {
  return (
    <nav className={`sq-tabs ${className}`} aria-label={label}>
      {home ? (
        homeHref ? (
          <a className="sq-tabs-home" href={homeHref} data-ledge={ledge}>
            {home}
          </a>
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
              <a href={t.href} aria-current={current === t.id ? "page" : undefined}>
                {t.label}
              </a>
            ) : (
              <button type="button" aria-current={current === t.id ? "page" : undefined} onClick={() => onSelect?.(t.id)}>
                {t.label}
              </button>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
