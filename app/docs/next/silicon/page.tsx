import Link from "next/link";
import { education, experience } from "@/content/experience";
import { profile, stats } from "@/content/profile";
import { patents, publications } from "@/content/research";
import { BASE, HUE, blockByDomain, cells, hashFor } from "./floorplan";
import Mcp from "./Mcp";
import Workbench from "./Workbench";

const featured = cells.filter((c) => c.project.featured).sort((a, b) => a.des.localeCompare(b.des));

function Section({ id, n, title, children }: { id: string; n: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="si-section si-wrap" aria-labelledby={`${id}-h`}>
      <header className="si-section-head">
        <span className="si-mono si-section-n">{n}</span>
        <h2 id={`${id}-h`} className="si-h2">
          {title}
        </h2>
      </header>
      {children}
    </section>
  );
}

export default function Page() {
  const links = [
    { label: "GitHub", href: profile.links.github },
    { label: "LinkedIn", href: profile.links.linkedin },
    { label: "Google Scholar", href: profile.links.scholar },
    { label: "Hugging Face", href: profile.links.huggingface },
    { label: "Medium", href: profile.links.medium },
  ];

  return (
    <main className="si-page">
      <a href="#work" className="si-skip">
        Skip to selected work
      </a>
      <header className="si-top si-wrap">
        <Link href={BASE} className="si-mark" aria-label={`${profile.name}, home`}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
            <rect x="3" y="3" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <rect x="6.5" y="6.5" width="5" height="5" fill="var(--si-copper)" />
            {[5, 9, 13].map((v) => (
              <g key={v} stroke="currentColor" strokeWidth="1.2">
                <line x1={v} y1="0" x2={v} y2="3" />
                <line x1={v} y1="15" x2={v} y2="18" />
                <line x1="0" y1={v} x2="3" y2={v} />
                <line x1="15" y1={v} x2="18" y2={v} />
              </g>
            ))}
          </svg>
          <span>{profile.name}</span>
        </Link>
        <nav className="si-nav" aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#proof">Research</a>
          <a href="#experience">Experience</a>
          <a href="#mcp">MCP</a>
          <a href="#contact">Contact</a>
          <a href={profile.resume} target="_blank" rel="noreferrer">
            Resume ↗
          </a>
        </nav>
      </header>

      <Workbench
        hero={
          <div className="si-hero">
            <h1 className="si-h1">{profile.name}</h1>
            <p className="si-role">
              {profile.role} at {profile.company}
              <span className="si-role-loc">{profile.location}</span>
            </p>
            <p className="si-lead">{profile.oneLiner}</p>
            <p className="si-sub">I studied electronics before I moved into AI, so my work is laid out here like a chip.</p>
            <div className="si-cta">
              <a className="si-btn si-btn-ink" href={`mailto:${profile.email}`}>
                Email me
              </a>
              <a className="si-btn" href={profile.resume} target="_blank" rel="noreferrer">
                Resume ↗
              </a>
            </div>
          </div>
        }
      />

      <Section id="work" n="02" title="Selected work">
        <ol className="si-work">
          {featured.map((c) => (
            <li key={c.slug} className="si-work-row">
              <div className="si-work-id">
                <span className="si-mono si-work-des">{c.des}</span>
                <span className="si-cap">
                  <i className="si-dot" style={{ background: HUE[c.domain] }} aria-hidden /> {blockByDomain[c.domain].label}
                </span>
              </div>
              <div className="si-work-main">
                <h3 className="si-work-name">
                  <Link href={`${BASE}/${c.slug}`}>{c.project.name}</Link>
                </h3>
                <p className="si-work-tag">{c.project.tagline}</p>
                <ul className="si-work-stack si-mono" aria-label="Stack">
                  {c.project.stack.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
              <div className="si-work-metric">
                <span className="si-work-v si-mono">{c.project.headline.value}</span>
                <span className="si-work-l">{c.project.headline.label}</span>
              </div>
              <div className="si-work-act">
                <a className="si-link" href={hashFor(c)}>
                  Show on die
                </a>
                <Link className="si-link" href={`${BASE}/${c.slug}`}>
                  Datasheet →
                </Link>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="proof" n="03" title="Research and numbers">
        <dl className="si-stats">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="si-stat-l">{s.label}</dt>
              <dd className="si-stat-v si-mono">{s.value}</dd>
            </div>
          ))}
        </dl>
        <div className="si-proof">
          <div>
            <h3 className="si-cap si-table-h">Publications</h3>
            <table className="si-table si-table-lg">
              <thead>
                <tr>
                  <th scope="col">Venue</th>
                  <th scope="col">Title</th>
                  <th scope="col" className="si-r">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {publications.map((p) => (
                  <tr key={p.title}>
                    <td className="si-mono si-nowrap">{p.venue}</td>
                    <td>{p.title}</td>
                    <td className="si-mono si-r si-nowrap si-mute">{p.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="si-more">
              <a className="si-link" href={profile.links.scholar} target="_blank" rel="noreferrer">
                Google Scholar ↗
              </a>
            </p>
          </div>
          <div>
            <h3 className="si-cap si-table-h">Patents</h3>
            <ul className="si-patents">
              {patents.map((p) => (
                <li key={p.id}>
                  <span className="si-mono si-patent-id">{p.id}</span>
                  <span className="si-patent-t">{p.title}</span>
                  <span className="si-mono si-patent-s">{p.status}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section id="experience" n="04" title="Experience">
        <table className="si-table si-table-lg si-xp">
          <thead>
            <tr>
              <th scope="col">Dates</th>
              <th scope="col">Role</th>
              <th scope="col">Highlight</th>
            </tr>
          </thead>
          <tbody>
            {experience.map((r) => (
              <tr key={r.company + r.title}>
                <td className="si-mono si-nowrap si-mute">{r.dates}</td>
                <td>
                  <strong>{r.title}</strong>
                  <span className="si-xp-co">{r.company}</span>
                </td>
                <td className="si-xp-pt">{r.points[0]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h3 className="si-cap si-table-h">Education</h3>
        <ul className="si-edu">
          {education.map((e) => (
            <li key={e.degree}>
              <strong>{e.degree}</strong>
              <span>{e.school}</span>
              <span className="si-mono si-mute">{e.detail}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="mcp" n="05" title="Connect your AI to me">
        <p className="si-intro">
          This site runs an MCP server. Add it to Claude Code, Cursor or any MCP client and ask it about me. The live panel is
          the real server answering.
        </p>
        <Mcp />
      </Section>

      <Section id="contact" n="06" title="Contact">
        <div className="si-contact">
          <a className="si-email" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <ul className="si-contact-links">
            {links.map((l) => (
              <li key={l.label}>
                <a className="si-link" href={l.href} target="_blank" rel="noreferrer">
                  {l.label} ↗
                </a>
              </li>
            ))}
            <li>
              <a className="si-link" href={profile.resume} target="_blank" rel="noreferrer">
                Resume ↗
              </a>
            </li>
          </ul>
        </div>
      </Section>

      <footer className="si-foot si-wrap">
        <span>{profile.name}</span>
        <span className="si-mono si-mute">{profile.coords}</span>
      </footer>
    </main>
  );
}
