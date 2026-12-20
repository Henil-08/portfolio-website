"use client";

// Papers, patents, stats and roles. Every row carries the query's attention too, so the whole page
// answers the question, not only the work list.
import { stats } from "@/content/profile";
import { education, experience } from "@/content/experience";
import { patents, publications } from "@/content/research";
import { indexOf, type Attention } from "./engine";
import { Cell } from "./ui";

function useRel(a: Attention) {
  const active = a.tokens.length > 0 && a.matched;
  const max = active ? Math.max(...a.weights) : 1;
  return (id: string) => {
    const i = indexOf(id);
    return { rel: active ? a.weights[i] / max : 0, best: active && i === a.best, active };
  };
}

export function Stats() {
  return (
    <dl className="grid grid-cols-3 gap-x-4 border-t border-[var(--ink)] sm:grid-cols-5">
      {stats.map((s) => (
        <div key={s.label} className="flex flex-col-reverse justify-end pt-3 pb-4">
          <dt className="mt-1.5 text-[12px] leading-snug text-[var(--graphite)]">{s.label}</dt>
          <dd className="att-display text-[34px] leading-none font-semibold tracking-[-0.03em]">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Research({ a }: { a: Attention }) {
  const rel = useRel(a);
  return (
    <div className="grid grid-cols-12 gap-x-6 gap-y-12">
      <div className="col-span-12 lg:col-span-7">
        <h3 className="att-label mb-3">Papers · {publications.length}</h3>
        <ul className="border-t border-[var(--ink)]">
          {publications.map((p, i) => {
            const r = rel(`pub:${i}`);
            return (
              <li key={p.title} id={`pub-${i}`} className="grid scroll-mt-24 grid-cols-[16px_minmax(0,1fr)] gap-x-3 border-b border-[var(--rule)] py-3 sm:grid-cols-[16px_minmax(0,1fr)_auto] sm:gap-x-6">
                <Cell w={r.active ? r.rel : 0.12} best={r.best} className="mt-1 h-4 w-4" />
                <span className="text-[15px] leading-snug">{p.title}</span>
                <span className="col-start-2 font-mono text-[12px] whitespace-nowrap text-[var(--graphite)] sm:col-start-3 sm:pt-0.5 sm:text-right">
                  {p.venue} · {p.date}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="col-span-12 lg:col-span-5">
        <h3 className="att-label mb-3">Patents · {patents.length}</h3>
        <ul className="border-t border-[var(--ink)]">
          {patents.map((p, i) => {
            const r = rel(`pat:${i}`);
            return (
              <li key={p.id} id={`pat-${i}`} className="grid scroll-mt-24 grid-cols-[16px_minmax(0,1fr)] gap-x-3 border-b border-[var(--rule)] py-3">
                <Cell w={r.active ? r.rel : 0.12} best={r.best} className="mt-1 h-4 w-4" />
                <span>
                  <span className="block text-[15px] leading-snug">{p.title}</span>
                  <span className="mt-1 block font-mono text-[12px] text-[var(--graphite)]">
                    {p.id} · {p.status}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
        <h3 className="att-label mt-12 mb-3">Education</h3>
        <ul className="border-t border-[var(--ink)]">
          {education.map((e) => (
            <li key={e.degree} className="border-b border-[var(--rule)] py-3">
              <span className="block text-[15px] leading-snug font-medium">{e.degree}</span>
              <span className="block text-[13px] text-[var(--graphite)]">
                {e.school} · {e.detail}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function Roles({ a }: { a: Attention }) {
  const rel = useRel(a);
  return (
    <ul className="border-t border-[var(--ink)]">
      {experience.map((r, i) => {
        const w = rel(`role:${i}`);
        return (
          <li key={`${r.company}-${r.title}`} id={`role-${i}`} className="scroll-mt-24 border-b border-[var(--rule)]">
            <details className="group">
              <summary className="grid cursor-pointer list-none grid-cols-[16px_minmax(0,1fr)_auto] items-start gap-x-3 py-4 transition-colors hover:bg-[#ebe9e2] md:grid-cols-[16px_minmax(0,1fr)_220px_170px_20px] md:gap-x-4 [&::-webkit-details-marker]:hidden">
                <Cell w={w.active ? w.rel : i === 0 ? 1 : 0.12} best={w.best} className="mt-1 h-4 w-4" />
                <span className="min-w-0">
                  <span className="block text-[16px] leading-tight font-semibold">{r.title}</span>
                  <span className="block text-[14px] text-[var(--graphite)]">{r.company}</span>
                  <span className="mt-1 block font-mono text-[12px] text-[var(--graphite)] md:hidden">{r.dates}</span>
                </span>
                <span className="hidden font-mono text-[12px] text-[var(--graphite)] md:block">{r.dates}</span>
                <span className="hidden text-[13px] text-[var(--graphite)] md:block">{r.kind}</span>
                <span aria-hidden className="font-mono text-[14px] transition-transform group-open:rotate-45">+</span>
              </summary>
              <div className="grid grid-cols-[16px_minmax(0,1fr)] gap-x-3 pb-5 md:grid-cols-[16px_minmax(0,1fr)_410px_20px] md:gap-x-4">
                <span />
                <ul className="max-w-[68ch] space-y-2 text-[15px] leading-relaxed">
                  {r.points.map((p) => (
                    <li key={p} className="grid grid-cols-[14px_1fr]">
                      <span aria-hidden className="text-[var(--graphite)]">–</span>
                      {p}
                    </li>
                  ))}
                </ul>
                <span className="col-start-2 mt-3 flex flex-wrap gap-1.5 md:col-start-3 md:mt-0 md:content-start">
                  {r.tags.map((t) => (
                    <span key={t} className="border border-[var(--rule)] px-2 py-0.5 font-mono text-[11px]">
                      {t}
                    </span>
                  ))}
                </span>
              </div>
            </details>
          </li>
        );
      })}
    </ul>
  );
}
