"use client";

// The chrome every page of the site shares (S01–S08 in the book): a skip link, the index tabs on the
// chipboard desk, the page's sheet, the footer, and the one Tuck. The book under /docs brings its
// own tabs and its own Tuck, so there the shell steps aside and renders the page alone.
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { PixelMark, Tabs, Tuck } from "@/components/squared";
import { NAV } from "./nav";
import "./site.css";

export default function SiteShell({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const path = usePathname() ?? "/";
  if (path === "/docs" || path.startsWith("/docs/")) return <>{children}</>;
  const current = NAV.find((t) => path === t.href || path.startsWith(`${t.href}/`))?.id ?? "";
  return (
    <div className="site">
      <a className="site-skip" href="#main">
        Skip to content
      </a>
      <header className="site-top">
        <Tabs tabs={NAV} current={current} home={<PixelMark size={32} blink={false} />} homeHref="/" homeCurrent={path === "/"} homeLabel="Home" label="Site" ledge="the home tab" />
      </header>
      <main id="main" className="site-main" tabIndex={-1}>
        {children}
      </main>
      {footer}
      <Tuck />
    </div>
  );
}
