import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button, Paper, TextLink } from "@/components/squared";
import ProjectNumber from "@/components/site/ProjectNumber";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

// A project page (S03 in the book), one per project in content/projects.ts, built at build time.
// The name is the largest type on the sheet, with its number above it when the project has one.
// "What I did" is the project's points; the side sheet holds the specs, the stack and the links.
// Slots with nothing in content/ (no number, no links) are left out, never filled.
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

const find = (slug: string) => projects.find((p) => p.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = find((await params).slug);
  if (!p) return {};
  return {
    title: p.name,
    description: p.line,
    alternates: { canonical: `/work/${p.slug}` },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const i = projects.findIndex((p) => p.slug === slug);
  if (i < 0) notFound();
  const p = projects[i];
  const prev = projects[i - 1];
  const next = projects[i + 1];
  const mail = `mailto:${profile.email}?subject=${encodeURIComponent(p.name)}`;

  return (
    <Paper as="article" stock="squared" className="site-sheet project">
      <p className="project-back">
        <TextLink href="/work">Back to Work</TextLink>
      </p>

      <header className="project-head">
        {p.headline ? <ProjectNumber value={p.headline.value} label={p.headline.label} /> : null}
        <h1 className="site-h1 project-name">
          {/* inline, so Tuck's ledge is the first line of the name, not the heading's whole box */}
          <span data-ledge={p.name} data-spawn>
            {p.name}
          </span>
        </h1>
        <p className="site-lede project-line">{p.line}</p>
      </header>

      <div className="project-grid">
        <div className="project-main">
          <h2 className="site-h2" data-ledge="What I did">
            What I did
          </h2>
          <ul className="project-points">
            {p.points.map((x) => (
              <li key={x}>{x}.</li>
            ))}
          </ul>
          <div className="site-ctas project-cta">
            <Button href={mail}>Write to me about this</Button>
          </div>
        </div>

        <Paper as="aside" stock="sticker" className="project-side" aria-label="Specs, stack and links">
          <h2 className="project-side-h">Specs</h2>
          <table className="project-specs">
            <tbody>
              {p.specs.map(([k, v]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2 className="project-side-h">Stack</h2>
          <ul className="sq-tags project-stack">
            {p.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>

          {p.links.length ? (
            <>
              <h2 className="project-side-h">Links</h2>
              <ul className="sq-tags project-links">
                {p.links.map((l) => (
                  <li key={l.href}>
                    <TextLink href={l.href}>{l.label}</TextLink>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </Paper>
      </div>

      {prev || next ? (
        <nav className="project-pager" aria-label="More projects">
          {prev ? (
            <p className="project-pager-prev">
              <span>Previous project</span>
              <TextLink href={`/work/${prev.slug}`}>{prev.name}</TextLink>
            </p>
          ) : null}
          {next ? (
            <p className="project-pager-next">
              <span>Next project</span>
              <TextLink href={`/work/${next.slug}`}>{next.name}</TextLink>
            </p>
          ) : null}
        </nav>
      ) : null}
    </Paper>
  );
}
