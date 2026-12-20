import Link from "next/link";
import { DOMAINS } from "@/content/projects";
import { profile, stats } from "@/content/profile";
import { education, experience } from "@/content/experience";
import { patents, toolbox } from "@/content/research";
import { ALL_TECH, canonTech, DOMAIN_COUNT, LONG_TAIL, MATRIX_TECH, ROLE_TECH, ROWS } from "./data";
import { Linked, Readout, Ref } from "./Linked";
import { Domains, LongTail, Matrix, Timeline } from "./Figures";
import { EvalTable } from "./EvalTable";
import { CiteSelf, Mcp, PrintButton, Publications } from "./Parts";

const SECTIONS = [
  { id: "details", n: "1", label: "Model details", short: "Details" },
  { id: "results", n: "2", label: "Highlighted results", short: "Results" },
  { id: "evaluations", n: "3", label: "Evaluations", short: "Evaluations" },
  { id: "training", n: "4", label: "Training", short: "Training" },
  { id: "publications", n: "5", label: "Publications and patents", short: "Papers" },
  { id: "use", n: "6", label: "Intended use", short: "Use" },
  { id: "api", n: "7", label: "API access", short: "API" },
  { id: "contact", n: "8", label: "Contact", short: "Contact" },
];

const LINKS = [
  ["GitHub", profile.links.github],
  ["LinkedIn", profile.links.linkedin],
  ["Google Scholar", profile.links.scholar],
  ["Hugging Face", profile.links.huggingface],
  ["Medium", profile.links.medium],
  ["Résumé", profile.resume],
] as const;

function Sec({ id, wide, children }: { id: string; wide?: boolean; children: React.ReactNode }) {
  const s = SECTIONS.find((x) => x.id === id)!;
  return (
    <section id={id} className={`mc-sec${wide ? " mc-sec-wide" : ""}`} aria-labelledby={`${id}-h`}>
      <header className="mc-sec-h">
        <span className="mc-sec-n">{s.n}</span>
        <h2 id={`${id}-h`}>{s.label}</h2>
      </header>
      <div className="mc-sec-body">{children}</div>
    </section>
  );
}

function techRef(tag: string) {
  const t = canonTech(tag);
  return t ? (
    <Ref key={tag} f={{ t: "tech", a: t }}>
      {tag}
    </Ref>
  ) : (
    <span key={tag} className="mc-tag">
      {tag}
    </span>
  );
}

export default function ModelCard() {
  const d = new Date();
  const now = d.getFullYear() * 12 + d.getMonth();
  const featured = ROWS.filter((r) => r.featured);
  const current = experience[0];
  const evaluated = ROWS.filter((r) => r.specs?.length).length;
  const metricCount = ROWS.reduce((n, r) => n + (r.specs?.length ?? 0), 0);
  const papers = stats.find((s) => /papers/.test(s.label));
  const citations = stats.find((s) => /citations/.test(s.label));

  return (
    <Linked>
      <a href="#details" className="mc-skip">
        Skip to the report
      </a>
      <header className="mc-mast">
        <div className="mc-mast-in">
          <a href="#top" className="mc-mast-name">
            {profile.name}
            <span>Model card</span>
          </a>
          <nav aria-label="Sections" className="mc-mast-nav">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`}>
                <span>{s.n}</span>
                {s.short}
              </a>
            ))}
          </nav>
          <PrintButton />
        </div>
      </header>

      <main className="mc-page" id="top">
        {/* ---------- title block ---------- */}
        <div className="mc-title">
          <p className="mc-eyebrow">Model card and technical report</p>
          <h1>{profile.name}</h1>
          <p className="mc-sub">
            {profile.role}, {profile.company}
          </p>
          <p className="mc-byline">
            <span>{profile.location}</span>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
            {LINKS.slice(0, 3).map(([l, h]) => (
              <a key={l} href={h} target="_blank" rel="noreferrer">
                {l}
              </a>
            ))}
          </p>
          <div className="mc-abstract">
            <p className="mc-label">Abstract</p>
            <p className="mc-abstract-t">{profile.oneLiner}</p>
          </div>
          <dl className="mc-stats">
            {stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* ---------- 1 ---------- */}
        <Sec id="details">
          <dl className="mc-details">
            <dt>Model</dt>
            <dd>{profile.name}</dd>
            <dt>Type</dt>
            <dd>{profile.role}</dd>
            <dt>Current deployment</dt>
            <dd>
              {current.company}, {current.dates}
            </dd>
            <dt>Location</dt>
            <dd>
              {profile.location} <span className="mc-mono-s">{profile.coords}</span>
            </dd>
            <dt>Version</dt>
            <dd>
              {stats[0].value} {stats[0].label}
            </dd>
            <dt>Specialisation</dt>
            <dd>
              {stats[1].value} {stats[1].label}
            </dd>
            <dt>Training</dt>
            <dd>
              {education[0].degree}, {education[0].school}. {education[0].detail}
            </dd>
            <dt>Daily drivers</dt>
            <dd>{toolbox[0].items.join(", ")}</dd>
            <dt>Contact</dt>
            <dd>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </dd>
            <dt>Links</dt>
            <dd className="mc-links">
              {LINKS.map(([l, h]) => (
                <a key={l} href={h} target="_blank" rel="noreferrer">
                  {l}
                </a>
              ))}
            </dd>
          </dl>
        </Sec>

        {/* ---------- 2 ---------- */}
        <Sec id="results">
          <ol className="mc-results">
            {featured.map((r, i) => (
              <li key={r.slug}>
                <Link href={`/docs/next/modelcard/${r.slug}`} className="mc-result">
                  <span className="mc-result-n">
                    {r.id} · Result {i + 1}
                  </span>
                  <span className="mc-result-v">{r.headline.value}</span>
                  <span className="mc-result-l">{r.headline.label}</span>
                  <span className="mc-result-name">{r.name}</span>
                  <span className="mc-result-tag">{r.tagline}</span>
                  <span className="mc-result-go">Open report →</span>
                </Link>
              </li>
            ))}
          </ol>
        </Sec>

        {/* ---------- 3 ---------- */}
        <Sec id="evaluations" wide>
          <p className="mc-lead">
            {ROWS.length} projects, {evaluated} with reported metrics ({metricCount} numbers in all).
            <span className="mc-screen">
              {" "}
              Hover or tap anything in a figure, the table or the text, and the rest of the page follows. Click to pin, Esc to
              clear.
            </span>
          </p>

          <figure className="mc-fig">
            <div className="mc-fig-panels">
              <div>
                <p className="mc-panel">(a)</p>
                <Timeline now={now} />
              </div>
              <div>
                <p className="mc-panel">(b)</p>
                <Domains />
                <p className="mc-legend">
                  <span className="mc-key mc-key-q" /> reports metrics <span className="mc-key" /> qualitative
                  <span className="mc-key mc-key-f" /> featured
                </p>
              </div>
            </div>
            <figcaption>
              <b>Figure 1.</b> (a) Education, roles and publications over time; a role lights up when it shares a listed tool
              with the selection. (b) The {ROWS.length} projects by domain, numbered as in Table 1.
            </figcaption>
          </figure>

          <div className="mc-lab">
            <div className="mc-lab-main">
              <p className="mc-tcap">
                <b>Table 1.</b> Evaluations.
                <span className="mc-screen"> Sort by any column; filtering also recomputes Figure 2.</span>
              </p>
              <EvalTable />
            </div>
            <figure className="mc-fig mc-lab-side">
              <Matrix />
              <figcaption>
                <b>Figure 2.</b> Stack co-occurrence. A square counts the projects that list both tools; the diagonal counts
                projects per tool. Shown: the {MATRIX_TECH.length} of {ALL_TECH.length} tools that appear in two or more
                projects.
              </figcaption>
            </figure>
          </div>
          <div className="mc-tail-wrap">
            <p className="mc-label">Used in one project ({LONG_TAIL.length})</p>
            <LongTail />
          </div>
        </Sec>

        {/* ---------- 4 ---------- */}
        <Sec id="training">
          <h3 className="mc-h3">
            <span>4.1</span> Pre-training: education
          </h3>
          <ul className="mc-rows">
            {education.map((e) => (
              <li key={e.degree}>
                <span className="mc-when">{e.dates}</span>
                <div>
                  <p className="mc-row-t">
                    {e.degree}, <em>{e.school}</em>
                  </p>
                  <p className="mc-row-s">{e.detail}</p>
                </div>
              </li>
            ))}
          </ul>
          <h3 className="mc-h3">
            <span>4.2</span> Fine-tuning: experience
          </h3>
          <ul className="mc-rows">
            {experience.map((r, i) => (
              <li key={`${r.company}-${r.title}`}>
                <span className="mc-when">{r.dates}</span>
                <div>
                  <p className="mc-row-t">
                    {ROLE_TECH[i].length ? <Ref f={{ t: "role", i }}>{r.title}</Ref> : r.title}, <em>{r.company}</em>
                    <span className="mc-kind">{r.kind}</span>
                  </p>
                  <ul className="mc-points">
                    {r.points.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                  <p className="mc-tags">{r.tags.map(techRef)}</p>
                </div>
              </li>
            ))}
          </ul>
          <h3 className="mc-h3">
            <span>4.3</span> Toolbox
          </h3>
          <dl className="mc-details mc-toolbox">
            {toolbox.map((g) => (
              <div key={g.group} className="mc-contents">
                <dt>{g.group}</dt>
                <dd className="mc-tags">{g.items.map(techRef)}</dd>
              </div>
            ))}
          </dl>
        </Sec>

        {/* ---------- 5 ---------- */}
        <Sec id="publications">
          <p className="mc-lead mc-lead-s">
            {papers && `${papers.value} ${papers.label}`}
            {citations && `, ${citations.value} ${citations.label}`}.{" "}
            <a href={profile.links.scholar} target="_blank" rel="noreferrer">
              Google Scholar
            </a>
          </p>
          <Publications />
          <h3 className="mc-h3">
            <span>5.1</span> Patents
          </h3>
          <table className="mc-ptable">
            <thead>
              <tr>
                <th scope="col">Number</th>
                <th scope="col">Title</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {patents.map((p) => (
                <tr key={p.id}>
                  <td className="mc-mono-s">{p.id}</td>
                  <td>{p.title}</td>
                  <td className="mc-mono-s">{p.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Sec>

        {/* ---------- 6 ---------- */}
        <Sec id="use">
          <p className="mc-lead mc-lead-s">What to hire me for, ranked by how much of my work falls in each area.</p>
          <ol className="mc-use">
            {[...DOMAINS]
              .sort((a, b) => DOMAIN_COUNT[b.id] - DOMAIN_COUNT[a.id])
              .map((dm) => {
                const ps = ROWS.filter((r) => r.domain === dm.id).sort(
                  (a, b) => Number(!!b.featured) - Number(!!a.featured) || (b.specs?.length ?? 0) - (a.specs?.length ?? 0),
                );
                const tech = new Set(ps.flatMap((p) => p.stack));
                const roles = experience.filter((_, i) => ROLE_TECH[i].some((t) => tech.has(t)));
                const cos = [...new Set(roles.map((r) => r.company))];
                return (
                  <li key={dm.id}>
                    <p className="mc-use-h">
                      <Ref f={{ t: "domain", d: dm.id }}>{dm.label}</Ref>
                      <span className="mc-mono-s">
                        {DOMAIN_COUNT[dm.id]} project{DOMAIN_COUNT[dm.id] === 1 ? "" : "s"}
                      </span>
                    </p>
                    <p className="mc-use-b">
                      {ps.slice(0, 3).map((p, i) => (
                        <span key={p.slug}>
                          {i > 0 && ", "}
                          <Link href={`/docs/next/modelcard/${p.slug}`}>{p.name}</Link> ({p.headline.value} {p.headline.label})
                        </span>
                      ))}
                      .{cos.length > 0 && <span className="mc-use-r"> Related roles: {cos.join(" · ")}.</span>}
                    </p>
                  </li>
                );
              })}
          </ol>
        </Sec>

        {/* ---------- 7 ---------- */}
        <Sec id="api" wide>
          <p className="mc-lead">This site runs an MCP server. Add it to your AI client and ask it about me directly.</p>
          <Mcp />
        </Sec>

        {/* ---------- 8 ---------- */}
        <Sec id="contact">
          <a className="mc-email" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <p className="mc-links mc-links-l">
            {LINKS.map(([l, h]) => (
              <a key={l} href={h} target="_blank" rel="noreferrer">
                {l} ↗
              </a>
            ))}
          </p>
          <p className="mc-label">Cite this page</p>
          <CiteSelf name={profile.name} />
        </Sec>

        <footer className="mc-foot">
          <span>{profile.name}</span>
          <span>{profile.location}</span>
          <span className="mc-mono-s">{profile.coords}</span>
        </footer>
      </main>
      <Readout />
    </Linked>
  );
}
