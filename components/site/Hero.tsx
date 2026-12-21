// The first view (S01). My name is the biggest thing on the site and Tuck stands on it. Under it,
// the role, then company and city as separate items. Then the pitch with the one press button, and
// beside it "What's below": every section of the page as a link, with a real count from content/
// that punches into print once it's seen. A visitor in a hurry gets who, what and where to look
// in one screen, and every row takes them there.
import { Button, Paper, PunchNumber } from "@/components/squared";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { papers } from "@/content/publications";
import type { SectionLinks } from "./nav";
import { Heading } from "./Section";
import "./home.css";

const places = [...new Set(experience.map((r) => r.company.replace(/ Corporation|, PBC/g, "")))];
const andList = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

type Row = { id: keyof SectionLinks; label: string; hint: string; count?: string; unit?: string };

export default function Hero({ links, total, level = 1, id, spawn = true }: { links: SectionLinks; total: number | null; level?: number; id?: string; spawn?: boolean }) {
  const rows: Row[] = [
    { id: "projects", label: "Projects", hint: "Agents, models and hardware I've built", count: String(projects.length), unit: projects.length === 1 ? "project" : "projects" },
    { id: "experience", label: "Experience", hint: andList(places), count: String(experience.length), unit: experience.length === 1 ? "role" : "roles" },
    { id: "research", label: "Research", hint: total === null ? "Papers and patents" : `Cited ${total} times, counted live`, count: String(papers.length), unit: papers.length === 1 ? "paper" : "papers" },
    { id: "contact", label: "Contact", hint: profile.email },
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
        <p className="hero-idea">My work is putting exact things in messy places. Pipelines over 20M+ records. Models inside a chip test.</p>
        <div className="site-ctas">
          <Button href={links.projects}>See my projects</Button>
        </div>
      </div>

      <nav className="hero-ix" aria-label="What's below">
        <Heading level={level + 1} className="hero-ix-h">What&apos;s below</Heading>
        <ul>
          {rows.map((r) => (
            <li key={r.id}>
              <a className="hero-ix-row" href={links[r.id]}>
                <span className="hero-ix-text">
                  <span className="hero-ix-name">{r.label}</span>
                  <span className="hero-ix-hint">{r.hint}</span>
                </span>
                {r.count ? (
                  <span className="hero-ix-count">
                    <PunchNumber value={r.count} cell={5} />
                    <span className="hero-ix-unit">{r.unit}</span>
                  </span>
                ) : null}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </Paper>
  );
}
