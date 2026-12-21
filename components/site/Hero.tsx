// The first view (S01). My name is the biggest thing on the site and Tuck stands on it. Under it,
// the role, then company and city as separate items. Then the pitch with the one press button, and
// beside it the numbers: years at it, papers, and citations counted live.
import { Button, Paper, PunchNumber } from "@/components/squared";
import { metrics, profile } from "@/content/profile";
import { papers, patents } from "@/content/publications";
import type { SectionLinks } from "./nav";
import { Heading } from "./Section";
import "./home.css";

export default function Hero({ links, total, level = 1, id, spawn = true }: { links: SectionLinks; total: number | null; level?: number; id?: string; spawn?: boolean }) {
  const nums = [
    ...metrics,
    { value: String(papers.length), label: "papers" },
    total === null ? { value: String(patents.length), label: "patents" } : { value: String(total), label: "citations, counted live" },
  ];
  return (
    <Paper as="section" stock="squared" className="site-sheet hero" id={id} aria-label="Introduction">
      <header className="hero-id">
        <Heading level={level} className="hero-name" data-ledge="his name" data-spawn={spawn ? "" : undefined}>
          {profile.name}
        </Heading>
        <p className="hero-role">{profile.role}</p>
        <ul className="hero-where" aria-label="Where">
          <li>{profile.company}</li>
          <li>{profile.location}</li>
        </ul>
      </header>

      <div className="hero-pitch">
        <p className="hero-line">{profile.oneLiner}</p>
        <p className="hero-idea">At Waters I build agents that took a 50-hour SQL job down to 11.</p>
        <div className="site-ctas">
          <Button href={links.projects}>See my projects</Button>
        </div>
      </div>

      <dl className="hero-nums" aria-label="In numbers">
        {nums.map((m) => (
          <div key={m.label} className="hero-num">
            <dt className="hero-num-label">{m.label}</dt>
            <dd>
              <PunchNumber value={m.value} cell={6} />
            </dd>
          </div>
        ))}
      </dl>
    </Paper>
  );
}
