// The first view (S01). My name is the biggest thing on the site and Tuck stands on it. Under it,
// the role, then company and city. Then the pitch: what I build (one word that keeps changing),
// where I've built it, two ways on; and beside it three projects laid on the desk, real pictures
// and their numbers, each one a link to its sheet in the deck.
import Image from "next/image";
import { Button, Paper, PunchNumber } from "@/components/squared";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import Cycle from "./Cycle";
import type { SectionLinks } from "./nav";
import { Heading } from "./Section";
import "./home.css";

const WORDS = ["agents", "copilots", "models", "pipelines"];
const SHOW = ["freemoji", "coverage-agent", "shopping-copilot"].map((s) => projects.find((p) => p.slug === s)!);

export default function Hero({ links, level = 1, id, spawn = true }: { links: SectionLinks; level?: number; id?: string; spawn?: boolean }) {
  // "" on the home page, "/" anywhere else: a project's sheet is /#<slug>
  const base = links.projects.slice(0, links.projects.indexOf("#"));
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
        <p className="hero-line">
          <span>
            I build <Cycle words={WORDS} />
          </span>{" "}
          <span>that work in the real world.</span>
        </p>
        <p className="hero-idea">
          At Waters I build agents for SAP. Before that I was a founding ML engineer at Hyperlab, a sports startup funded on Shark Tank.
        </p>
        <div className="site-ctas">
          <Button href={links.projects}>See my projects</Button>
          <Button kind="plain" href={`mailto:${profile.email}`}>
            Email me
          </Button>
        </div>
      </div>

      <ul className="hero-show" aria-label="Three of my projects">
        {SHOW.map((p) => {
          const s = p.shots![p.shotStyle === "sticker" ? 1 : 0];
          return (
            <li key={p.slug} className="hs-item">
              <a className="hs-card" href={`${base}#${p.slug}`} data-sticker={p.shotStyle === "sticker" ? "1" : undefined}>
                <span className="hs-pic">
                  <Image src={s.src} alt="" width={s.w} height={s.h} sizes="300px" preload={p.slug === "coverage-agent"} />
                </span>
                <span className="hs-meta">
                  {p.headline ? <PunchNumber value={p.headline.value} cell={5} delay={700} /> : null}
                  <span className="hs-name">{p.short}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </Paper>
  );
}
