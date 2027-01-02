"use client";

import Link from "next/link";
import { nav } from "@/lib/places";

/** On the home page Hg goes up to the top. Anywhere else it's the way home. */
const top = (e: React.MouseEvent) => {
  if (location.pathname !== "/" || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  history.replaceState(history.state, "", "/");
  scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
};

export default function Nav() {
  return (
    <nav className="nav" id="nav" aria-label="Main">
      <Link href="/" aria-label="Henil Gajjar, home" className="f mark" onClick={top}>
        <b>H</b>
        <i>g</i>
      </Link>
      <div>
        {nav.map(({ label, href }) => (
          <a key={label} href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}
