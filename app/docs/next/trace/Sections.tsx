import Link from "next/link";
import type { ReactNode } from "react";
import { education } from "@/content/experience";
import { profile, stats } from "@/content/profile";
import { DOMAINS, projects } from "@/content/projects";
import { patents, publications, toolbox } from "@/content/research";
import { domainLabel, fmtMonth, parseRange, placedSlugs, projectHref } from "./data";

export const BASE = "/docs/next/trace";
export const wrap = "mx-auto w-full max-w-[1240px] px-5 md:px-10";

const firstStart = Math.min(...education.map((e) => parseRange(e.dates)[0]));

/* ------------------------------------------------------------------ nav */

const NAV = [
  ["Career", "career"],
  ["Query", "query"],
  ["Work", "work"],
  ["Proof", "proof"],
  ["MCP", "mcp"],
  ["Contact", "contact"],
] as const;

export function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b hair bg-[color-mix(in_srgb,var(--paper)_88%,transparent)] backdrop-blur-md">
      <div className={`${wrap} flex h-14 items-center justify-between gap-6`}>
        <Link href={BASE} className="flex items-baseline gap-2 whitespace-nowrap">
          <span className="serif text-[19px] leading-none">{profile.name}</span>
          <span className="mono hidden text-[12px] text-[var(--mute)] sm:inline">henil.run()</span>
        </Link>
        <nav aria-label="Sections" className="no-scrollbar -mr-2 overflow-x-auto">
          <ul className="flex items-center">
            {NAV.map(([label, id], i) => (
              <li key={id} className={i === 0 || i === 2 || i === 3 ? "hidden md:block" : ""}>
                <Link href={`${BASE}#${id}`} className="block px-2.5 py-2 text-[14px] text-[var(--ink2)] hover:text-[var(--live)]">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ section head */

export function SectionHead({
  n,
  label,
  title,
  deck,
  aside,
  mono,
}: {
  n: string;
  label: string;
  title: ReactNode;
  deck?: ReactNode;
  aside?: ReactNode;
  mono?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center gap-4">
        <span className="label tnum">{n}</span>
        <span className="label">{label}</span>
        <span className="h-px flex-1 bg-[var(--rule)]" />
        {aside ? <span className="label hidden sm:inline">{aside}</span> : null}
      </div>
      <div className="mt-8 grid grid-cols-12 gap-x-6 gap-y-4">
        <h2
          className={`col-span-12 lg:col-span-6 ${
            mono ? "mono text-[30px] md:text-[40px] tracking-[-0.02em]" : "serif text-[38px] md:text-[52px] tracking-[-0.015em]"
          } leading-[1.02]`}
        >
          {title}
        </h2>
        {deck ? <p className="ink2 col-span-12 max-w-[520px] self-end text-[16px] lg:col-span-5 lg:col-start-8">{deck}</p> : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ hero */

export function Hero() {
  return (
    <section className={`${wrap} pt-14 md:pt-24`}>
      <div className="grid grid-cols-12 gap-x-6">
        <div className="col-span-12 lg:col-span-8">
          <p className="label flex items-center gap-2.5">
            <span className="dot dot-live" aria-hidden />
            henil.run() · running since {fmtMonth(firstStart)}
          </p>
          <h1 className="serif rise mt-6 text-[60px] leading-[0.92] tracking-[-0.03em] sm:text-[88px] md:text-[120px]">{profile.name}</h1>
          <p className="mt-8 max-w-[640px] text-[21px] leading-[1.3] md:text-[26px]">
            {profile.role} at {profile.company}. <span className="mute">{profile.location}</span>
          </p>
          <p className="ink2 mt-4 max-w-[560px] text-[17px] leading-[1.55] md:text-[18px]">{profile.oneLiner}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a href="#query" className="btn btn-solid">
              Run a query{" "}
              <span className="arr" aria-hidden>
                ↓
              </span>
            </a>
            <a href="#mcp" className="btn btn-line">
              Connect your AI
            </a>
            <a href={`mailto:${profile.email}`} className="btn btn-line">
              Email me
            </a>
          </div>
        </div>
        <dl className="col-span-12 mt-14 self-end border-t hair lg:col-span-4 lg:mt-0">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className="rise flex items-baseline justify-between gap-4 border-b hair py-3"
              style={{ ["--delay" as string]: `${120 + i * 60}ms` }}
            >
              <dt className="ink2 text-[14px]">{s.label}</dt>
              <dd className="serif tnum text-[34px] leading-none tracking-[-0.02em]">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ work */

export function Work() {
  const featured = projects.filter((p) => p.featured);
  return (
    <section id="work" className={`${wrap} scroll-mt-16 pt-24 md:pt-32`}>
      <SectionHead
        n="03"
        label="Work"
        title="Selected work"
        aside={`${projects.length} projects`}
        deck="Four I'd start with, then everything else by domain. Each one opens as its own span."
      />
      <div className="mt-12 grid grid-cols-1 border-l border-t hair md:grid-cols-2">
        {featured.map((p, i) => (
          <Link key={p.slug} href={projectHref(p)} className="card group flex flex-col border-b border-r hair p-6 md:p-9">
            <div className="flex items-center justify-between">
              <span className="label">{domainLabel(p.domain)}</span>
              <span className="label tnum">{String(i + 1).padStart(2, "0")}</span>
            </div>
            <div className="serif tnum mt-12 text-[clamp(46px,6vw,76px)] leading-[0.95] tracking-[-0.03em]">{p.headline.value}</div>
            <div className="mono mt-3 text-[12.5px] text-[var(--mute)]">{p.headline.label}</div>
            <h3 className="card-name serif mt-12 text-[28px] leading-[1.1] transition-colors md:text-[32px]">{p.name}</h3>
            <p className="ink2 mt-2 text-[16px]">{p.tagline}</p>
            <div className="mt-6 flex flex-wrap gap-1.5">
              {p.stack.slice(0, 5).map((s) => (
                <span key={s} className="chip">
                  {s}
                </span>
              ))}
            </div>
            <span className="mono mt-8 text-[12.5px] text-[var(--ink2)] group-hover:text-[var(--live)]">
              Open span <span className="arr-r inline-block transition-transform group-hover:translate-x-1">→</span>
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-20">
        <div className="flex items-baseline justify-between border-b hair pb-3">
          <h3 className="serif text-[26px]">Index</h3>
          <span className="label">by domain</span>
        </div>
        {DOMAINS.map((d) => {
          const list = projects.filter((p) => p.domain === d.id);
          return (
            <div key={d.id} className="grid grid-cols-12 gap-x-6 border-b hair">
              <div className="col-span-12 pb-2 pt-6 md:col-span-3 md:py-5">
                <p className="label">{d.label}</p>
                <p className="mono tnum mt-1 text-[12px] text-[var(--mute)]">{list.length} spans</p>
              </div>
              <ul className="col-span-12 md:col-span-9">
                {list.map((p) => (
                  <li key={p.slug} className="border-t hair2 first:border-t-0 md:first:border-t-0">
                    <Link
                      href={projectHref(p)}
                      className="ix-row grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-0.5 px-1 py-3.5 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_minmax(0,1fr)_16px]"
                    >
                      <span className="ix-name serif text-[19px] leading-[1.25] transition-colors">
                        {p.name}
                        {placedSlugs.has(p.slug) ? (
                          <span className="mono ml-2 align-middle text-[10.5px] text-[var(--live)]">on axis</span>
                        ) : null}
                      </span>
                      <span className="ink2 hidden text-[14.5px] md:block">{p.tagline}</span>
                      <span className="mono tnum text-right text-[12.5px] text-[var(--ink2)] md:text-left">
                        {p.headline.value} <span className="mute hidden lg:inline">{p.headline.label}</span>
                      </span>
                      <span className="arr-r hidden text-[var(--mute)] md:block" aria-hidden>
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ proof */

export function Proof() {
  const drivers = toolbox.find((t) => t.group === "Daily drivers");
  return (
    <section id="proof" className={`${wrap} scroll-mt-16 pt-24 md:pt-32`}>
      <SectionHead
        n="04"
        label="Proof"
        title="Papers and patents"
        aside={`${publications.length} papers listed · ${patents.length} patents`}
      />
      <div className="mt-12 grid grid-cols-12 gap-x-6 gap-y-14">
        <ol className="col-span-12 border-t hair lg:col-span-7">
          {publications.map((p, i) => (
            <li key={p.title} className="grid grid-cols-[36px_1fr] gap-x-3 border-b hair py-5">
              <span className="mono tnum pt-1 text-[12px] text-[var(--mute)]">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <p className="serif text-[20px] leading-[1.3]">{p.title}</p>
                <p className="mono mt-2 text-[12px] text-[var(--mute)]">
                  {p.venue} · {p.date}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div className="col-span-12 lg:col-span-5">
          <p className="label">Patents</p>
          <div className="mt-4 space-y-4">
            {patents.map((p) => (
              <div key={p.id} className="border hair bg-[var(--sheet)] p-6">
                <div className="flex items-center justify-between gap-4">
                  <span className="mono text-[13px]">{p.id}</span>
                  <span className={`mono text-[12px] ${/pending/i.test(p.status) ? "live" : "mute"}`}>{p.status}</span>
                </div>
                <p className="serif mt-5 text-[21px] leading-[1.3]">{p.title}</p>
              </div>
            ))}
          </div>
          {drivers ? (
            <div className="mt-10">
              <p className="label">{drivers.group}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {drivers.items.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
          <a href={profile.links.scholar} className="ul mono mt-10 inline-block text-[13px]" target="_blank" rel="noreferrer">
            Google Scholar ↗
          </a>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ contact */

const LINKS: [string, string][] = [
  ["GitHub", profile.links.github],
  ["LinkedIn", profile.links.linkedin],
  ["Scholar", profile.links.scholar],
  ["Hugging Face", profile.links.huggingface],
  ["Medium", profile.links.medium],
  ["Resume", profile.resume],
];

export function Contact() {
  return (
    <section id="contact" className={`${wrap} scroll-mt-16 pb-16 pt-24 md:pt-32`}>
      <SectionHead n="06" label="Contact" title="Get in touch" />
      <div className="mt-10 border-t hair pt-10">
        <a
          href={`mailto:${profile.email}`}
          className="serif block break-all text-[clamp(30px,5.6vw,76px)] leading-[1] tracking-[-0.025em] hover:text-[var(--live)]"
        >
          {profile.email}
        </a>
        <ul className="mt-10 flex flex-wrap gap-x-7 gap-y-3">
          {LINKS.map(([k, href]) => (
            <li key={k}>
              <a href={href} target="_blank" rel="noreferrer" className="ul text-[16px]">
                {k} ↗
              </a>
            </li>
          ))}
        </ul>
        <p className="mono mt-10 text-[12.5px] text-[var(--mute)]">
          {profile.location} · {profile.coords}
        </p>
      </div>
      <footer className="mt-24 flex flex-wrap items-center justify-between gap-4 border-t hair pt-6">
        <span className="mono flex items-center gap-2 text-[12px] text-[var(--mute)]">
          <span className="dot dot-live" aria-hidden /> henil.run() · {fmtMonth(firstStart)} → now
        </span>
        <a href="#top" className="mono text-[12px] text-[var(--mute)] hover:text-[var(--live)]">
          Back to top ↑
        </a>
      </footer>
    </section>
  );
}
