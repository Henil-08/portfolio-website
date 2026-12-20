import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DOMAINS, projects } from "@/content/projects";
import { BASE, related } from "../engine";
import { Cell, Footer, Header, WRAP } from "../ui";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((p) => ({ project: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/docs/next/attention/[project]">): Promise<Metadata> {
  const { project } = await params;
  const p = projects.find((x) => x.slug === project);
  return { title: p ? p.name : "Not found", description: p?.tagline, robots: { index: false, follow: false } };
}

export default async function ProjectPage({ params }: PageProps<"/docs/next/attention/[project]">) {
  const { project } = await params;
  const at = projects.findIndex((x) => x.slug === project);
  if (at < 0) notFound();
  const p = projects[at];
  const domain = DOMAINS.find((d) => d.id === p.domain)?.label ?? p.domain;
  const near = related(p.slug, 5);
  const top = Math.max(...near.map((n) => n.w), 1e-9);
  const prev = projects[(at - 1 + projects.length) % projects.length];
  const next = projects[(at + 1) % projects.length];

  return (
    <>
      <Header />
      <main className={`${WRAP} pt-8 md:pt-12`}>
        <Link href={`${BASE}#work`} className="att-link font-mono text-[12px] text-[var(--graphite)]">
          ← All work
        </Link>

        {/* title and the headline metric */}
        <section className="mt-8 grid grid-cols-12 gap-x-6 gap-y-10 border-t border-[var(--ink)] pt-5">
          <div className="col-span-12 lg:col-span-7">
            <p className="att-label att-rise">
              {domain}
              {p.featured ? " · featured" : ""}
            </p>
            <h1 className="att-display att-rise mt-5 text-[52px] leading-[0.92] font-semibold tracking-[-0.04em] sm:text-[80px] lg:text-[96px]" style={{ "--d": "60ms" } as React.CSSProperties}>
              {p.name}
            </h1>
            <p className="att-rise mt-6 max-w-[36ch] text-[20px] leading-snug text-[var(--graphite)] md:text-[24px]" style={{ "--d": "120ms" } as React.CSSProperties}>
              {p.tagline}
            </p>
          </div>
          <div className="col-span-12 lg:col-span-5">
            <div className="att-rise grid grid-cols-[auto_1fr] gap-x-5 bg-[var(--ink)] p-6 text-[var(--paper)] md:p-8" style={{ "--d": "180ms" } as React.CSSProperties}>
              <Cell w={1} best className="mt-2 h-5 w-5" />
              <div className="min-w-0">
                <p className="font-mono text-[11px] tracking-[0.06em] text-[#b9b8b1] uppercase">Headline</p>
                <p className="att-display mt-3 text-[48px] leading-[0.95] font-semibold tracking-[-0.03em] break-words md:text-[64px]">{p.headline.value}</p>
                <p className="mt-3 text-[16px] text-[#d9d8d1]">{p.headline.label}</p>
              </div>
            </div>
          </div>
        </section>

        {/* specs, points, stack, links */}
        <section className="mt-16 grid grid-cols-12 gap-x-6 gap-y-12">
          <div className="col-span-12 lg:col-span-5">
            {p.specs && p.specs.length > 0 && (
              <>
                <h2 className="att-label mb-3">Specs</h2>
                <dl className="border-t border-[var(--ink)]">
                  {p.specs.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-b border-[var(--rule)] py-2.5">
                      <dt className="text-[15px] text-[var(--graphite)]">{k}</dt>
                      <dd className="font-mono text-[15px]">{v}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
            <h2 className="att-label mt-10 mb-3">Stack</h2>
            <ul className="flex flex-wrap gap-1.5">
              {p.stack.map((s) => (
                <li key={s} className="border border-[var(--ink)] px-2.5 py-1 font-mono text-[12px]">
                  {s}
                </li>
              ))}
            </ul>
            {p.links.length > 0 && (
              <>
                <h2 className="att-label mt-10 mb-3">Links</h2>
                <ul className="border-t border-[var(--ink)]">
                  {p.links.map((l) => (
                    <li key={l.href} className="border-b border-[var(--rule)]">
                      <a href={l.href} target="_blank" rel="noreferrer" className="flex items-center justify-between py-3 text-[16px] font-medium hover:underline">
                        {l.label}
                        <span aria-hidden className="font-mono text-[12px] text-[var(--graphite)]">
                          ↗
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <div className="col-span-12 lg:col-span-7">
            <h2 className="att-label mb-3">What I did</h2>
            <ol className="border-t border-[var(--ink)]">
              {p.points.map((pt, i) => (
                <li key={pt} className="grid grid-cols-[36px_minmax(0,1fr)] border-b border-[var(--rule)] py-4">
                  <span className="font-mono text-[12px] text-[var(--graphite)]">{String(i + 1).padStart(2, "0")}</span>
                  <span className="max-w-[62ch] text-[17px] leading-relaxed">{pt}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* what this project attends to */}
        <section className="mt-20 grid grid-cols-12 gap-x-6 gap-y-4 border-t border-[var(--ink)] pt-4">
          <div className="col-span-12 md:col-span-3">
            <h2 className="att-label">Attends to</h2>
            <p className="mt-2 max-w-[28ch] text-[13px] leading-snug text-[var(--graphite)]">Its stack and domain as the query, over my other projects.</p>
          </div>
          <ul className="col-span-12 md:col-span-9">
            {near.map((n) => (
              <li key={n.item.id} className="border-b border-[var(--rule)]">
                <Link href={n.item.href} className="grid grid-cols-[18px_minmax(0,1fr)_auto] items-center gap-x-3 py-3 transition-colors hover:bg-[#ebe9e2]">
                  <Cell w={n.w / top} className="h-[18px] w-[18px]" />
                  <span className="min-w-0">
                    <span className="block truncate text-[16px] font-medium">{n.item.title}</span>
                    <span className="block truncate text-[13px] text-[var(--graphite)]">{n.item.project?.tagline}</span>
                  </span>
                  <span className="font-mono text-[12px] text-[var(--graphite)]">{n.w.toFixed(2)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <nav aria-label="More projects" className="mt-16 grid grid-cols-2 gap-x-6 border-t border-[var(--rule)] pt-4">
          <Link href={`${BASE}/${prev.slug}`} className="group">
            <span className="att-label">← Previous</span>
            <span className="mt-1 block text-[16px] font-medium group-hover:underline">{prev.name}</span>
          </Link>
          <Link href={`${BASE}/${next.slug}`} className="group text-right">
            <span className="att-label">Next →</span>
            <span className="mt-1 block text-[16px] font-medium group-hover:underline">{next.name}</span>
          </Link>
        </nav>
      </main>
      <Footer />
    </>
  );
}
