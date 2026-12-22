// The first view (S01), built for someone deciding in seconds whether to read on. My name is the
// biggest thing on the site and Tuck stands on it. Under it, on the left: what I am and where, the
// pitch (one word that keeps changing, by pixels) and the ways to reach me. On the right, a card
// for recruiters with two tabs, "Hiring for" and "Ask me" (HeroLive). At the fold, my GitHub, live.
// Results of single projects or jobs never go here: those live in Projects and Experience, once.
import { Paper } from "@/components/squared";
import { profile } from "@/content/profile";
import type { GitHubLive } from "@/lib/github";
import GitHubStrip from "./GitHubStrip";
import HeroLive from "./HeroLive";
import type { SectionLinks } from "./nav";
import { Heading } from "./Section";
import "./home.css";

export default function Hero({
  links,
  level = 1,
  id,
  spawn = true,
  github = null,
}: {
  links: SectionLinks;
  level?: number;
  id?: string;
  spawn?: boolean;
  github?: GitHubLive | null;
}) {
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

      <HeroLive links={links} />

      {github ? <GitHubStrip gh={github} /> : null}
    </Paper>
  );
}
