import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { experience } from "@/content/experience";
import { projects } from "@/content/projects";
import { careerSpans, domainLabel, fmtMonth, monthOf, projectHref } from "../data";
import { BASE, Nav, wrap } from "../Sections";

export const dynamicParams = false;
export const revalidate = 86400;

export function generateStaticParams() {
  return projects.map((p) => ({ project: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/docs/next/trace/[project]">): Promise<Metadata> {
  const { project } = await params;
  const p = projects.find((x) => x.slug === project);
  if (!p) return {};
  return { title: `${p.name} · Trace`, description: p.tagline, robots: { index: false, follow: false } };
}

export default async function ProjectPage({ params }: PageProps<"/docs/next/trace/[project]">) {
  const { project } = await params;
  const i = projects.findIndex((x) => x.slug === project);
  if (i < 0) notFound();
  const p = projects[i];
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const placed = careerSpans().find((s) => s.id === `project-${p.slug}`);
  const role = placed ? experience.find((r) => r.company === placed.placedBy) : undefined;
  const now = monthOf(new Date());
  const time = placed ? `${fmtMonth(placed.start)} → ${placed.end === null ? "now" : fmtMonth(placed.end ?? now)}` : "not dated";
  const specs = p.specs ?? [[p.headline.label, p.headline.value]];

  return (
    <>
      <Nav />
      <main className={`${wrap} pb-20 pt-10 md:pt-14`}>
        <nav aria-label="Breadcrumb" className="mono flex flex-wrap items-center gap-x-2 text-[12.5px] text-[var(--mute)]">
          <Link href={BASE} className="hover:text-[var(--live)]">
            henil.run()
          </Link>
          <span aria-hidden>/</span>
          <Link href={`${BASE}#work`} className="hover:text-[var(--live)]">
            work
          </Link>
          <span aria-hidden>/</span>
          <span className="text-[var(--ink)]" aria-current="page">
            {p.slug}
          </span>
        </nav>

        <header className="mt-10 grid grid-cols-12 gap-x-6 gap-y-12 border-b hair pb-14 md:mt-14">
          <div className="col-span-12 lg:col-span-7">
            <p className="label">
              {domainLabel(p.domain)}
              {p.featured ? " · selected" : ""}
            </p>
            <h1 className="serif rise mt-5 text-[46px] leading-[0.98] tracking-[-0.025em] sm:text-[64px] md:text-[88px]">{p.name}</h1>
            <p className="ink2 mt-6 max-w-[560px] text-[20px] leading-[1.35] md:text-[24px]">{p.tagline}</p>
            {p.links.length ? (
              <div className="mt-9 flex flex-wrap gap-3">
                {p.links.map((l, k) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={`btn ${k === 0 ? "btn-solid" : "btn-line"}`}>
                    {l.label} <span aria-hidden>↗</span>
                  </a>
                ))}
              </div>
            ) : null}
          </div>
          <div className="col-span-12 self-end border-t hair pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
            <p className="label">Headline</p>
            <p
              className={`serif tnum rise mt-4 leading-[0.92] tracking-[-0.035em] ${
                p.headline.value.length > 8 ? "text-[clamp(44px,5.4vw,76px)]" : "text-[clamp(52px,7.4vw,104px)]"
              }`}
            >
              {p.headline.value}
            </p>
            <p className="mono mt-4 text-[13px] text-[var(--ink2)]">{p.headline.label}</p>
          </div>
        </header>

        {/* the span header */}
        <dl className="grid grid-cols-2 border-b hair md:grid-cols-4">
          {[
            ["span", `project.${p.slug.replace(/-/g, "_")}`],
            ["events", `${p.points.length}`],
            ["time", time],
            ["parent", role ? role.company : "henil.run()"],
          ].map(([k, v]) => (
            <div key={k} className="border-r hair2 py-4 pr-4 last:border-r-0 [&:nth-child(2)]:border-r-0 md:[&:nth-child(2)]:border-r">
              <dt className="label">{k}</dt>
              <dd className="mono mt-1 truncate text-[13px]">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-14 grid grid-cols-12 gap-x-6 gap-y-14">
          <aside className="col-span-12 lg:col-span-4">
            <p className="label">Attributes</p>
            <dl className="mt-4 border-t hair">
              {specs.map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between gap-4 border-b hair2 py-3">
                  <dt className="ink2 text-[14.5px]">{k}</dt>
                  <dd className="mono tnum text-right text-[14px]">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="label mt-10">Stack</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {p.stack.map((s) => (
                <span key={s} className="chip">
                  {s}
                </span>
              ))}
            </div>
          </aside>

          <section className="col-span-12 lg:col-span-7 lg:col-start-6" aria-label="Events">
            <p className="label">Events</p>
            <ol className="relative mt-4 border-t hair">
              {p.points.map((pt, k) => (
                <li
                  key={k}
                  className="rise relative grid grid-cols-[48px_1fr] border-b hair2 py-5"
                  style={{ ["--delay" as string]: `${k * 70}ms` }}
                >
                  <span className="mono tnum flex items-start gap-2 pt-[5px] text-[11.5px] text-[var(--mute)]">
                    <span className="mt-[3px] inline-block h-[7px] w-[7px] rounded-full border border-[var(--ink)]" aria-hidden />
                    {String(k + 1).padStart(2, "0")}
                  </span>
                  <p className="text-[17px] leading-[1.55]">{pt}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <nav aria-label="More projects" className="mt-24 grid grid-cols-2 border-t hair">
          <Link href={projectHref(prev)} className="ix-row group border-r hair py-6 pr-4">
            <span className="label">← Previous</span>
            <span className="ix-name serif mt-2 block text-[20px] leading-[1.2] md:text-[24px]">{prev.name}</span>
          </Link>
          <Link href={projectHref(next)} className="ix-row group py-6 pl-4 text-right">
            <span className="label">Next →</span>
            <span className="ix-name serif mt-2 block text-[20px] leading-[1.2] md:text-[24px]">{next.name}</span>
          </Link>
        </nav>
      </main>
    </>
  );
}
