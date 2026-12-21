// The first view (S01), built for someone deciding in seconds whether to read on. My name is the
// biggest thing on the site and Tuck stands on it. Under it: what I am and where, then the pitch
// (one word that keeps changing, by pixels) and the ways to reach me. Beside it, a taped sheet of
// proof: four numbers from my work, each with what it counts.
import { Button, Paper, PunchNumber, Tape } from "@/components/squared";
import { profile } from "@/content/profile";
import { papers } from "@/content/publications";
import Cycle from "./Cycle";
import type { SectionLinks } from "./nav";
import { Heading } from "./Section";
import "./home.css";

const WORDS = ["agents", "copilots", "models", "pipelines"];

type Proof = { value: string; what: string; where: string };

export default function Hero({ links, total, level = 1, id, spawn = true }: { links: SectionLinks; total: number | null; level?: number; id?: string; spawn?: boolean }) {
  // every figure is a résumé line (content/experience.ts) or the live citation count
  const proof: Proof[] = [
    { value: "50h→11h", what: "SQL validation in a company-wide SAP migration", where: "Waters" },
    { value: "500+", what: "days of customer onboarding saved a year", where: "Waters" },
    { value: "50K+", what: "downloads of an app backed on Shark Tank", where: "Hyperlab" },
    total === null
      ? { value: String(papers.length), what: "papers published", where: "Research" }
      : { value: String(total), what: `citations across ${papers.length} papers`, where: "Research" },
  ];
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

      <Paper as="aside" stock="sticker" tilt={-1} className="hero-proof" aria-label="My work in numbers">
        <Tape kind="clear" className="hero-proof-tape" />
        <dl>
          {proof.map((p) => (
            <div key={p.what} className="hp-row">
              <dt className="hp-what">
                {p.what}
                <span className="hp-where">{p.where}</span>
              </dt>
              <dd className="hp-num">
                <PunchNumber value={p.value} cell={5} delay={500} />
              </dd>
            </div>
          ))}
        </dl>
      </Paper>
    </Paper>
  );
}
