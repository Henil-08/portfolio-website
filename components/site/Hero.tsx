// The first view (S01), built for someone deciding in seconds whether to read on. My name is the
// biggest thing on the site and Tuck stands on it. Under it: what I am and where, then the pitch
// (one word that keeps changing, by pixels) and the ways to reach me. Beside it, four numbers about
// me as a whole (years, projects, papers, patents). Results of single projects or jobs never go
// here: those live in Projects and Experience, once.
import { Button, Paper, PunchNumber } from "@/components/squared";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { papers, patents } from "@/content/publications";
import Cycle from "./Cycle";
import type { SectionLinks } from "./nav";
import { Heading } from "./Section";
import "./home.css";

const WORDS = ["agents", "copilots", "models", "pipelines"];

// years from my own site (henilgajjar.framer.ai); the rest are counted from content/
const STATS = [
  { value: "4+", label: "years shipping ML" },
  { value: String(projects.length), label: "projects" },
  { value: String(papers.length), label: "papers" },
  { value: String(patents.length), label: "patents" },
];

export default function Hero({ links, level = 1, id, spawn = true }: { links: SectionLinks; level?: number; id?: string; spawn?: boolean }) {
  return (
    <Paper as="section" stock="squared" className="site-sheet hero" id={id} aria-label="Introduction">
      <header className="hero-id">
        <Heading level={level} className="hero-name" data-ledge="his name" data-spawn={spawn ? "" : undefined}>
          {profile.name}
        </Heading>
        <p className="hero-role">
          {profile.role} at {profile.company.replace(" Corporation", "")}
        </p>
        <ul className="sq-tags hero-where" aria-label="Where">
          <li>{profile.location}</li>
          <li>{profile.relocation}</li>
        </ul>
      </header>

      <div className="hero-pitch">
        <p className="hero-line">
          <span>
            I build <Cycle words={WORDS} />
          </span>{" "}
          <span>that work in the real world.</span>
        </p>
        <div className="site-ctas">
          <Button href={links.projects}>See my projects</Button>
          <Button kind="plain" href={`mailto:${profile.email}`}>
            Email me
          </Button>
        </div>
        <ul className="hero-links" aria-label="Profiles">
          <li>
            <a className="sq-btn sq-btn-plain hero-link" href={profile.links.github} target="_blank" rel="noopener noreferrer">
              <span>GitHub ↗</span>
            </a>
          </li>
          <li>
            <a className="sq-btn sq-btn-plain hero-link" href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">
              <span>LinkedIn ↗</span>
            </a>
          </li>
          <li>
            <a className="sq-btn sq-btn-plain hero-link" href={profile.links.scholar} target="_blank" rel="noopener noreferrer">
              <span>Google Scholar ↗</span>
            </a>
          </li>
        </ul>
      </div>

      <dl className="hero-stats" aria-label="In numbers">
        {STATS.map((m) => (
          <div key={m.label} className="hero-stat">
            <dt>{m.label}</dt>
            <dd>
              <PunchNumber value={m.value} cell={9} delay={300} />
            </dd>
          </div>
        ))}
      </dl>
    </Paper>
  );
}
