import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { profile } from "@/content/profile";
import { BASE, HUE, blockByDomain, cellBySlug, cells, hashFor, sharedWith } from "../floorplan";
import Pinout from "../Pinout";
import { pinsFor } from "../pins";

export const dynamicParams = false;

export function generateStaticParams() {
  return cells.map((c) => ({ project: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/docs/next/silicon/[project]">): Promise<Metadata> {
  const { project } = await params;
  const c = cellBySlug[project];
  return {
    title: c ? `${c.project.name} · ${profile.name}` : profile.name,
    description: c?.project.tagline,
    robots: { index: false, follow: false },
  };
}

export default async function Datasheet({ params }: PageProps<"/docs/next/silicon/[project]">) {
  const { project } = await params;
  const c = cellBySlug[project];
  if (!c) notFound();
  const p = c.project;
  const i = cells.indexOf(c);
  const prev = cells[(i - 1 + cells.length) % cells.length];
  const next = cells[(i + 1) % cells.length];
  const specs = p.specs?.length ? p.specs : [[p.headline.label, p.headline.value] as [string, string]];
  const shared = sharedWith(c.slug);
  const home = { label: "Floorplan", href: `${BASE}${hashFor(c)}` };
  const pinRows = pinsFor(p, { x: 0, y: 0, w: 1, h: 1 }, home).sort((a, b) => a.n - b.n);

  return (
    <main className="si-page si-sheet">
      <header className="si-top si-wrap">
        <Link href={BASE} className="si-mark">
          <span>{profile.name}</span>
        </Link>
        <nav className="si-nav" aria-label="Datasheet">
          <Link href={`${BASE}${hashFor(c)}`}>← Back to the floorplan</Link>
        </nav>
      </header>

      <div className="si-wrap">
        <div className="si-sheet-band">
          <span className="si-mono">Project datasheet</span>
          <span className="si-mono">
            {c.des}
            <span className="si-band-long"> · {blockByDomain[c.domain].label}</span>
          </span>
        </div>

        <div className="si-sheet-title">
          <div>
            <p className="si-cap">
              <i className="si-dot" style={{ background: HUE[c.domain] }} aria-hidden /> {c.des}
            </p>
            <h1 className="si-h1 si-sheet-h1">{p.name}</h1>
            <p className="si-lead">{p.tagline}</p>
          </div>
          <div className="si-sheet-metric">
            <span className="si-headline-v">{p.headline.value}</span>
            <span className="si-headline-l">{p.headline.label}</span>
          </div>
        </div>

        <section className="si-sheet-sec" aria-labelledby="s1">
          <h2 id="s1" className="si-sheet-h">
            <span className="si-mono">1</span> Pinout
          </h2>
          <figure className="si-fig">
            <div className="si-fig-plate">
              <Pinout cell={c} home={home} />
              <Pinout cell={c} home={home} compact />
            </div>
            <figcaption className="si-caption">
              <span className="si-mono">Fig. 1</span> Left: the stack, drawn as interfaces. Right: links.
            </figcaption>
          </figure>
        </section>

        <div className="si-sheet-grid">
          <section className="si-sheet-sec" aria-labelledby="s2">
            <h2 id="s2" className="si-sheet-h">
              <span className="si-mono">2</span> Electrical characteristics
            </h2>
            <table className="si-table si-table-lg">
              <thead>
                <tr>
                  <th scope="col">Parameter</th>
                  <th scope="col" className="si-r">
                    Value
                  </th>
                </tr>
              </thead>
              <tbody>
                {specs.map(([k, v]) => (
                  <tr key={k}>
                    <td>{k}</td>
                    <td className="si-mono si-r">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="si-sheet-sec" aria-labelledby="s3">
            <h2 id="s3" className="si-sheet-h">
              <span className="si-mono">3</span> Functional description
            </h2>
            <ol className="si-points si-points-n">
              {p.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ol>
          </section>
        </div>

        <div className="si-sheet-grid">
          <section className="si-sheet-sec" aria-labelledby="s4">
            <h2 id="s4" className="si-sheet-h">
              <span className="si-mono">4</span> Interfaces
            </h2>
            <table className="si-table si-table-lg">
              <thead>
                <tr>
                  <th scope="col">Interface</th>
                  <th scope="col">Also used in</th>
                </tr>
              </thead>
              <tbody>
                {shared.map((s) => (
                  <tr key={s.tech}>
                    <td className="si-mono si-nowrap">{s.tech}</td>
                    <td>
                      {s.others.length ? (
                        s.others.map((o, k) => (
                          <span key={o}>
                            {k ? ", " : ""}
                            <Link className="si-link" href={`${BASE}/${o}`}>
                              {cellBySlug[o].project.name}
                            </Link>
                          </span>
                        ))
                      ) : (
                        <span className="si-mute">Only here</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="si-sheet-sec" aria-labelledby="s5">
            <h2 id="s5" className="si-sheet-h">
              <span className="si-mono">5</span> Pin descriptions
            </h2>
            <table className="si-table si-table-lg">
              <thead>
                <tr>
                  <th scope="col">Pin</th>
                  <th scope="col">Name</th>
                  <th scope="col">Type</th>
                </tr>
              </thead>
              <tbody>
                {pinRows.map((r) => (
                  <tr key={r.n}>
                    <td className="si-mono">{r.n}</td>
                    <td>
                      {r.href && r.external ? (
                        <a className="si-link" href={r.href} target="_blank" rel="noreferrer">
                          {r.label} ↗
                        </a>
                      ) : r.href ? (
                        <Link className="si-link" href={r.href}>
                          {r.label}
                        </Link>
                      ) : (
                        r.label
                      )}
                    </td>
                    <td className="si-mute">{r.href ? (r.external ? "Link" : "Page") : "Interface"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        <nav className="si-sheet-nav" aria-label="More datasheets">
          <Link href={`${BASE}/${prev.slug}`} className="si-sheet-step">
            <span className="si-cap">← {prev.des}</span>
            <span>{prev.project.name}</span>
          </Link>
          <Link href={`${BASE}${hashFor(c)}`} className="si-btn">
            Floorplan
          </Link>
          <Link href={`${BASE}/${next.slug}`} className="si-sheet-step si-r">
            <span className="si-cap">{next.des} →</span>
            <span>{next.project.name}</span>
          </Link>
        </nav>
      </div>
    </main>
  );
}
