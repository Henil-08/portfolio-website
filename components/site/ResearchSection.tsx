"use client";

// Research (S04): the live citation total beside every paper, newest first, one tight row each
// (count, venue, date, title). The full venues, authors, DOIs and the patents open in place. The list itself is components/site/Research.tsx,
// the same rows the book shows. Counts come in as props (live from OpenAlex via research-data.ts).
import { useState } from "react";
import { Paper } from "@/components/squared";
import { CiteTotal, PaperList, PatentList, type Research } from "./Research";
import { Heading, NextUp, SectionHead } from "./Section";
import "./home.css";

export default function ResearchSection({ research, id, level = 2, next }: { research: Research; id?: string; level?: number; next?: { href: string; label: string } }) {
  const [open, setOpen] = useState(false);
  const { rows, total } = research;
  return (
    <Paper as="section" stock="card" className="site-sheet sec rsx" id={id} aria-label="Research">
      <div className="rsx-grid">
        <div className="rsx-side">
          <SectionHead level={level} title="Research" lede="Papers and patents." />
          <CiteTotal total={total} cell={8} />
        </div>
        <div className="rsx-main">
          <Heading level={level + 1} className="rsx-h">Papers</Heading>
          <PaperList rows={rows} compact={!open} />
          {open ? (
            <>
              <Heading level={level + 1} className="rsx-h">Patents</Heading>
              <PatentList />
            </>
          ) : null}
          <button type="button" className="sq-btn sq-btn-plain rsx-more" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <span>{open ? "Show less" : "Show authors, links and patents"}</span>
          </button>
        </div>
      </div>
      {next ? <NextUp href={next.href} label={next.label} /> : null}
    </Paper>
  );
}
