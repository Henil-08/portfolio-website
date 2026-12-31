"use client";

// Experience (S03). The timeline on squared paper first, with "walk it with Tuck": the whole run at
// a glance. Under it, three index tabs: the roles (default), education and skills. Each role shows
// company, title, place and dates, and its first point; "All of it" opens the rest in place.
// Dates read "Jan 2026 to now", the way the timeline says them.
import { useState } from "react";
import { Paper, Timeline } from "@/components/squared";
import { education, experience } from "@/content/experience";
import { skills } from "@/content/skills";
import { Heading, NextUp, SectionHead } from "./Section";
import "./home.css";

const when = (dates: string) => dates.replace(/\s+[–-]\s+/, " to ").replace(/\bPresent\b/i, "now");
const PANES = [
  { id: "roles", label: "Roles" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
] as const;
type Pane = (typeof PANES)[number]["id"];

export default function Experience({ now, id, level = 2, next }: { now: number; id?: string; level?: number; next?: { href: string; label: string } }) {
  const [pane, setPane] = useState<Pane>("roles");
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const toggle = (i: number) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  return (
    <Paper as="section" stock="card" className="site-sheet sec exp" id={id} aria-label="Experience">
      <SectionHead level={level} title="Experience" lede="Where I've worked and studied." />
      {/* 103 months at 10px: the full width of the sheet */}
      <Timeline now={now} initial={null} minMonths={103} />

      <div className="exp-tabs" role="tablist" aria-label="Experience in detail">
        {PANES.map((p) => (
          <button key={p.id} type="button" role="tab" id={`exp-tab-${p.id}`} aria-selected={pane === p.id} aria-controls={`exp-pane-${p.id}`} tabIndex={pane === p.id ? 0 : -1} onClick={() => setPane(p.id)} onKeyDown={(e) => {
            const i = PANES.findIndex((x) => x.id === pane);
            const to = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -9;
            if (to === -9) return;
            e.preventDefault();
            const n = PANES[(to + PANES.length) % PANES.length].id;
            setPane(n);
            document.getElementById(`exp-tab-${n}`)?.focus();
          }}>
            {p.label}
          </button>
        ))}
      </div>

      <div className="exp-pane" role="tabpanel" id={`exp-pane-${pane}`} aria-labelledby={`exp-tab-${pane}`}>
        {pane === "roles" ? (
          <ol className="exp-roles">
            {experience.map((r, i) => {
              const more = open.has(i);
              return (
                <li key={`${r.company}-${r.title}`} className="exp-role">
                  <Heading level={level + 1} className="exp-co">{r.company}</Heading>
                  <p className="exp-title">{r.title}</p>
                  <p className="exp-when sq-split">
                    <span>{r.place}</span>
                    <span>{when(r.dates)}</span>
                  </p>
                  <ul className="exp-points" id={`exp-points-${i}`}>
                    {(more ? r.points : r.points.slice(0, 1)).map((x) => (
                      <li key={x}>{x}.</li>
                    ))}
                  </ul>
                  {r.points.length > 1 ? (
                    <button type="button" className="sq-btn sq-btn-line exp-more" aria-expanded={more} aria-controls={`exp-points-${i}`} onClick={() => toggle(i)}>
                      <span>{more ? "Less" : "All of it"}</span>
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ol>
        ) : pane === "education" ? (
          <ol className="exp-roles">
            {education.map((e) => (
              <li key={e.school} className="exp-role">
                <Heading level={level + 1} className="exp-co">{e.school}</Heading>
                <p className="exp-title">{e.degree}</p>
                <p className="exp-when sq-split">
                  <span>{e.place}</span>
                  <span>{when(e.dates)}</span>
                  <span>{e.detail}</span>
                </p>
                <ul className="sq-tags exp-courses" aria-label="Courses">
                  {e.courses.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        ) : (
          <dl className="exp-skills">
            {skills.map((g) => (
              <div key={g.group}>
                <dt>{g.group}</dt>
                <dd>
                  <ul className="sq-tags">
                    {g.items.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {next ? <NextUp href={next.href} label={next.label} /> : null}
    </Paper>
  );
}
