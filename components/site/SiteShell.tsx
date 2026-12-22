"use client";

// The chrome every page of the site shares: a skip link, the index tabs on the chipboard desk, the
// page, the footer, and the one Tuck. The site is one page, so the tabs are its sections: on the
// home page they jump down it and the tab in front follows what you're reading; anywhere else (the
// 404) they lead back to the section on the home page. The book under /docs brings its own tabs and
// its own Tuck, so there the shell steps aside and renders the page alone.
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { PixelMark, Tabs, Tuck } from "@/components/squared";
import { SECTIONS, linksFrom } from "./nav";
import "./site.css";

/** The section crossing the reading line (a band 40% down the window), or "top" for the hero. */
function useReading(on: boolean) {
  const [id, setId] = useState("top");
  useEffect(() => {
    if (!on) return;
    // the story and my intro belong to the top of the page, not to tabs of their own
    const els = ["top", "story", "about", ...SECTIONS.map((s) => s.id)].map((x) => document.getElementById(x)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setId(e.target.id === "story" || e.target.id === "about" ? "top" : e.target.id);
      },
      { rootMargin: "-40% 0px -59% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [on]);
  return id;
}

export default function SiteShell({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  const path = usePathname() ?? "/";
  const book = path === "/docs" || path.startsWith("/docs/");
  const home = path === "/";
  const reading = useReading(home && !book);
  if (book) return <>{children}</>;
  const links = linksFrom(home ? "" : "/");
  const tabs = SECTIONS.map((s) => ({ id: s.id, label: s.label, href: links[s.id] }));
  return (
    <div className="site">
      <a className="site-skip" href="#main">
        Skip to content
      </a>
      <header className="site-top">
        <Tabs
          tabs={tabs}
          current={home ? reading : ""}
          currentAs="location"
          home={<PixelMark size={32} blink={false} />}
          homeHref={home ? links.top : "/"}
          homeCurrent={home && reading === "top"}
          homeLabel="Back to the top"
          label="Sections"
          ledge="the home tab"
        />
      </header>
      <main id="main" className="site-main" tabIndex={-1}>
        {children}
      </main>
      {footer}
      <Tuck />
    </div>
  );
}
