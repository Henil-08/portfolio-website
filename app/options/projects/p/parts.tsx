"use client";
/* eslint-disable @next/next/no-img-element */
import Loose from "@/components/home/Loose";
import type { Project } from "@/content/projects";
import { brandOf } from "../brands";
import { builtWith, linksOf, projects } from "../rig";
import { Mark, Open } from "../Brand";

/** Something only I can write. It shows what goes there. */
const ToWrite = ({ children }: { children: string }) => <p className="todo">{children}</p>;

export type Part = { id: string; title: string; body: React.ReactNode };

/** What a project's page says, in order. */
export function partsOf(p: Project): Part[] {
  const b = brandOf(p);
  const [first, ...rest] = p.points;
  return [
    { id: "overview", title: "Overview", body: <p>{first}.</p> },
    { id: "why", title: "Why I built it", body: <ToWrite>To write: what made you start this one, in two or three sentences.</ToWrite> },
    {
      id: "role",
      title: "My role",
      body: (
        <>
          {b.people === 1 ? <p>Every commit in the repo is mine.</p> : b.people ? <p>{`A team project: ${b.people} of us committed to the repo.`}</p> : null}
          <ToWrite>{b.people === 1 ? "To write: what you decided and did yourself." : "To write: who was on it, and which parts were yours."}</ToWrite>
        </>
      ),
    },
    {
      id: "does",
      title: "What it does",
      body: (
        <ul>
          {rest.map((x) => (
            <li key={x}>{x}.</li>
          ))}
        </ul>
      ),
    },
    {
      id: "results",
      title: "Results",
      body: (
        <dl className="nums">
          {p.kpis.map(([value, label]) => (
            <div key={label} data-long={value.length > 8 ? "" : undefined}>
              <dt>{label}</dt>
              <dd>
                <Loose text={value} />
              </dd>
            </div>
          ))}
        </dl>
      ),
    },
    {
      id: "timeline",
      title: "Timeline",
      body: (
        <>
          {b.began ? (
            <ol className="when">
              <li>
                <b>{b.began}</b> {b.latest ? "First commit." : "Built, first commit to last."}
              </li>
              {b.latest ? (
                <li>
                  <b>{b.latest}</b> Latest commit.
                </li>
              ) : null}
            </ol>
          ) : null}
          <ToWrite>{b.began ? "To write: the steps in between worth telling." : "To write: when it started, and the steps worth telling."}</ToWrite>
        </>
      ),
    },
    { id: "stack", title: "How it’s built", body: <p>{builtWith(p)}</p> },
  ];
}

export function Links({ p }: { p: Project }) {
  const links = linksOf(p);
  return links.length ? (
    <div className="row">
      {links.map((l, i) => (
        <a key={l.href} className={i ? "pill link" : "pill link on"} href={l.href} target="_blank" rel="noopener">
          {l.label}
        </a>
      ))}
    </div>
  ) : null;
}

export const Back = () => (
  <a
    className="pill link back"
    href="/options/projects/h"
    onClick={(e) => {
      e.currentTarget.href = `/options/projects/${sessionStorage.getItem("from") ?? "h"}`;
    }}
  >
    All projects
  </a>
);

export function Next({ p, page }: { p: Project; page: number }) {
  const next = projects[(projects.findIndex((q) => q.slug === p.slug) + 1) % projects.length];
  return (
    <Open p={next} page={page} className="next">
      <span>Next project</span>
      <b>
        <Mark p={next} />
        <Loose text={next.short} />
      </b>
    </Open>
  );
}

/** The pictures after the first one, each at its own shape. */
export const shotsAfter = (p: Project) => (p.shotStyle === "sticker" ? [] : (p.shots ?? []).slice(1));
export const Shot = ({ s }: { s: NonNullable<Project["shots"]>[number] }) => (
  <figure className="shot">
    <img src={s.src} alt="" width={s.w} height={s.h} loading="lazy" />
    <figcaption>{s.alt}.</figcaption>
  </figure>
);
