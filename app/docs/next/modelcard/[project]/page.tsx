import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { profile } from "@/content/profile";
import { experience } from "@/content/experience";
import { BY_SLUG, DOMAIN_LABEL, projectsWith, related, rolesFor, ROWS } from "../data";
import { PrintButton } from "../Parts";

export const dynamicParams = false;

export function generateStaticParams() {
  return ROWS.map((r) => ({ project: r.slug }));
}

export async function generateMetadata({ params }: PageProps<"/docs/next/modelcard/[project]">): Promise<Metadata> {
  const { project } = await params;
  const r = BY_SLUG.get(project);
  return {
    title: r ? `${r.id} ${r.name} · ${profile.name}` : profile.name,
    robots: { index: false, follow: false },
  };
}

const href = (slug: string) => `/docs/next/modelcard/${slug}`;

export default async function ProjectReport({ params }: PageProps<"/docs/next/modelcard/[project]">) {
  const { project } = await params;
  const r = BY_SLUG.get(project);
  if (!r) notFound();
  const prev = ROWS[(r.n - 2 + ROWS.length) % ROWS.length];
  const next = ROWS[r.n % ROWS.length];
  const near = related(r.slug);
  const roles = rolesFor(r.stack);

  return (
    <>
      <header className="mc-mast">
        <div className="mc-mast-in">
          <Link href="/docs/next/modelcard#evaluations" className="mc-mast-name">
            ← {profile.name}
            <span>Model card</span>
          </Link>
          <nav aria-label="Projects" className="mc-mast-nav mc-mast-pn">
            <Link href={href(prev.slug)}>
              <span>←</span>
              {prev.id}
            </Link>
            <Link href={href(next.slug)}>
              {next.id}
              <span>→</span>
            </Link>
          </nav>
          <PrintButton />
        </div>
      </header>

      <main className="mc-page mc-report">
        <div className="mc-title">
          <p className="mc-eyebrow">
            Project report {r.id} · {DOMAIN_LABEL[r.domain]}
            {r.featured ? " · Featured" : ""}
          </p>
          <h1>{r.name}</h1>
          <p className="mc-sub">{r.tagline}</p>
          <div className="mc-hero-metric">
            <p className="mc-label">Headline result</p>
            <p className="mc-hero-v">{r.headline.value}</p>
            <p className="mc-hero-l">{r.headline.label}</p>
          </div>
        </div>

        <section className="mc-sec" aria-labelledby="m-h">
          <header className="mc-sec-h">
            <span className="mc-sec-n">A</span>
            <h2 id="m-h">Reported metrics</h2>
          </header>
          <div className="mc-sec-body">
            {r.specs?.length ? (
              <table className="mc-ptable mc-spec">
                <caption className="mc-tcap">
                  <b>Table A.</b> Every figure comes from the points in section B.
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Metric</th>
                    <th scope="col">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {r.specs.map(([k, v]) => (
                    <tr key={k}>
                      <td>{k}</td>
                      <td className="mc-spec-v">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="mc-none">No quantitative metrics reported for this project.</p>
            )}
          </div>
        </section>

        <section className="mc-sec" aria-labelledby="b-h">
          <header className="mc-sec-h">
            <span className="mc-sec-n">B</span>
            <h2 id="b-h">What I did</h2>
          </header>
          <div className="mc-sec-body">
            <ol className="mc-method">
              {r.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ol>
            {r.links.length > 0 && (
              <p className="mc-links mc-links-l">
                {r.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                    {l.label} ↗
                  </a>
                ))}
              </p>
            )}
          </div>
        </section>

        <section className="mc-sec" aria-labelledby="c-h">
          <header className="mc-sec-h">
            <span className="mc-sec-n">C</span>
            <h2 id="c-h">Stack</h2>
          </header>
          <div className="mc-sec-body">
            <table className="mc-ptable mc-stack">
              <thead>
                <tr>
                  <th scope="col">Tool</th>
                  <th scope="col">Also in</th>
                </tr>
              </thead>
              <tbody>
                {r.stack.map((t) => {
                  const others = projectsWith(t).filter((o) => o.slug !== r.slug);
                  return (
                    <tr key={t}>
                      <td>{t}</td>
                      <td>
                        {others.length ? (
                          others.map((o, i) => (
                            <span key={o.slug}>
                              {i > 0 && ", "}
                              <Link href={href(o.slug)}>
                                <span className="mc-mono-s">{o.id}</span> {o.name}
                              </Link>
                            </span>
                          ))
                        ) : (
                          <span className="mc-none">Only here</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {(near.length > 0 || roles.length > 0) && (
          <section className="mc-sec" aria-labelledby="d-h">
            <header className="mc-sec-h">
              <span className="mc-sec-n">D</span>
              <h2 id="d-h">Related</h2>
            </header>
            <div className="mc-sec-body">
              {near.length > 0 && (
                <>
                  <p className="mc-label">Projects with the most shared tools</p>
                  <ul className="mc-near">
                    {near.map(({ r: o, both }) => (
                      <li key={o.slug}>
                        <Link href={href(o.slug)}>
                          <span className="mc-mono-s">{o.id}</span> {o.name}
                        </Link>
                        <span className="mc-near-s">{both.join(", ")}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {roles.length > 0 && (
                <>
                  <p className="mc-label">Roles that list the same tools</p>
                  <ul className="mc-near">
                    {roles.map((i) => (
                      <li key={i}>
                        <span>
                          {experience[i].title}, <em>{experience[i].company}</em>
                        </span>
                        <span className="mc-near-s">{experience[i].dates}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </section>
        )}

        <nav className="mc-pn" aria-label="More projects">
          <Link href={href(prev.slug)}>
            <span className="mc-label">Previous · {prev.id}</span>
            <span className="mc-pn-t">{prev.name}</span>
          </Link>
          <Link href={href(next.slug)} className="mc-pn-next">
            <span className="mc-label">Next · {next.id}</span>
            <span className="mc-pn-t">{next.name}</span>
          </Link>
        </nav>

        <footer className="mc-foot">
          <span>{profile.name}</span>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <Link href="/docs/next/modelcard">Back to the model card</Link>
        </footer>
      </main>
    </>
  );
}
