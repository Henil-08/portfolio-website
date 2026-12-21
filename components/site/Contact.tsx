"use client";

// Contact (S05), where the page ends: my email large, the one press button that opens mail, a
// copy control, and my profiles. When a visitor gets here, Tuck drops onto the heading and waves.
import { useEffect, useRef } from "react";
import { Button, Paper, reduced, tuck } from "@/components/squared";
import { profile } from "@/content/profile";
import CopyEmail from "./CopyEmail";
import { nudge } from "./nudge";
import { NextUp, SectionHead } from "./Section";
import "./home.css";

const LINKS: [string, string][] = [
  ["GitHub", profile.links.github],
  ["LinkedIn", profile.links.linkedin],
  ["Google Scholar", profile.links.scholar],
];

export default function Contact({ id, level = 2, top }: { id?: string; level?: number; top?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const head = el.closest("section")?.querySelector(".sec-h");
        tuck.call(head);
        timer = window.setTimeout(() => {
          tuck.wave();
          nudge("Oh. You scrolled.", 0);
        }, 1400);
      },
      { threshold: 1 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, []);
  const mail = `mailto:${profile.email}`;
  return (
    <Paper as="section" stock="lined" className="site-sheet sec ct" id={id} aria-label="Contact">
      <SectionHead level={level} title="Contact" lede="Email works best." />
      <p className="ct-mail" ref={ref}>
        <a className="sq-link" href={mail}>
          {profile.email}
        </a>
      </p>
      <div className="site-ctas ct-ctas">
        <Button href={mail}>Email me</Button>
        <CopyEmail />
      </div>
      <ul className="ct-links" aria-label="Elsewhere">
        {LINKS.map(([label, href]) => (
          <li key={label}>
            <a className="sq-btn sq-btn-plain" href={href} target="_blank" rel="noopener noreferrer">
              <span>{label} ↗</span>
            </a>
          </li>
        ))}
      </ul>
      {top ? <NextUp href={top} label="Back to the top" /> : null}
    </Paper>
  );
}
