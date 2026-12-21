import type { Metadata } from "next";
import { Paper, ProjectCard, TextLink } from "@/components/squared";
import { projects } from "@/content/projects";

// Work (S02 in the book). The projects with a headline number are lined index cards with punch
// numbers; each card opens its project page and the whole card is the hit area. The projects
// without a number follow as a plain list. Order is content/projects.ts's.
export const metadata: Metadata = {
  title: "Work",
  description: "Things I've built, each card with the number I measured it by.",
  alternates: { canonical: "/work" },
};

const numbered = projects.filter((p) => p.headline);
const rest = projects.filter((p) => !p.headline);
// a card sits a little off square, never the same way twice in a row (within ±1°)
const TILT = [-0.6, 0.5, -0.3, 0.7, -0.4];

export default function WorkPage() {
  return (
    <Paper as="section" stock="card" className="site-sheet work">
      <h1 className="site-h1" data-ledge="Work" data-spawn>
        Work
      </h1>
      <p className="site-lede">Things I&apos;ve built. Each card leads with the number I measured it by.</p>

      <ul className="work-cards" aria-label="Projects">
        {numbered.map((p, i) => (
          <li key={p.slug}>
            <ProjectCard name={p.name} line={p.line} value={p.headline!.value} label={p.headline!.label} tags={p.tags} href={`/work/${p.slug}`} heading="h2" tilt={TILT[i % TILT.length]} />
          </li>
        ))}
      </ul>

      {rest.length ? (
        <>
          <h2 className="site-h2" data-ledge="Everything else">
            Everything else
          </h2>
          <ul className="work-list">
            {rest.map((p) => (
              <li key={p.slug}>
                <TextLink href={`/work/${p.slug}`} className="work-list-name">
                  {p.name}
                </TextLink>
                <span className="work-list-line">{p.line}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </Paper>
  );
}
