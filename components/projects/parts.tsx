"use client";
/* eslint-disable @next/next/no-img-element */
import Loose from "@/components/home/Loose";
import { projects, type Project } from "@/content/projects";
import { PROJECTS } from "@/lib/places";
import { Mark, Open } from "./Cover";

export type Part = { id: string; title: string; body: React.ReactNode };

/** Marks the place of something only I can write. Visitors never see it. */
const toWrite = (what: string) => (process.env.NODE_ENV === "development" ? <p className="todo">To write: {what}</p> : null);

/** What a project's page says, in order. A part with nothing in it yet is left out. */
export function partsOf(p: Project): Part[] {
  const [first, ...rest] = p.points;
  const { commits, tags } = p;
  const when = p.timeline ?? (commits ? (commits.latest ? [[commits.began, "First commit."], [commits.latest, "Latest commit."]] : [[commits.began, "Built, first commit to last."]]) : []);
  const team = commits ? (commits.people === 1 ? "Every commit in the repo is mine." : `A team project: ${commits.people} of us committed to the repo.`) : null;
  const role = p.role ? null : toWrite(commits?.people === 1 ? "what you decided and did yourself." : "who was on it, and which parts were yours.");
  const steps = p.timeline ? null : toWrite(commits ? "the steps in between worth telling." : "when it started, and the steps worth telling.");
  const parts: (Part | false)[] = [
    { id: "overview", title: "Overview", body: <p>{first}.</p> },
    { id: "why", title: "Why I built it", body: p.why ? <p>{p.why}</p> : toWrite("what made you start this one, in two or three sentences.") },
    (team || p.role || role) !== null && {
      id: "role",
      title: "My role",
      body: (
        <>
          {p.role ? <p>{p.role}</p> : null}
          {team ? <p>{team}</p> : null}
          {role}
        </>
      ),
    },
    rest.length > 0 && {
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
    (when.length > 0 || steps !== null) && {
      id: "timeline",
      title: "Timeline",
      body: (
        <>
          {when.length ? (
            <ol className="when">
              {when.map(([date, what]) => (
                <li key={date}>
                  <b>{date}</b> {what}
                </li>
              ))}
            </ol>
          ) : null}
          {steps}
        </>
      ),
    },
    { id: "stack", title: "How it’s built", body: <p>{`Built with ${tags.slice(0, -1).join(", ")} and ${tags[tags.length - 1]}.`}</p> },
  ];
  return parts.filter((x): x is Part => x !== false && x.body !== null);
}

export function Links({ p }: { p: Project }) {
  const links = [...(p.repo ? [{ label: "GitHub", href: p.repo }] : []), ...p.links];
  return links.length ? (
    <div className="row">
      {links.map((l, i) => (
        <a key={l.href} className={i ? "pill" : "pill on"} href={l.href} target="_blank" rel="noopener">
          {l.label}
        </a>
      ))}
    </div>
  ) : null;
}

export const Back = () => (
  <a className="pill back" href={PROJECTS}>
    All projects
  </a>
);

export function Next({ p }: { p: Project }) {
  const next = projects[(projects.findIndex((q) => q.slug === p.slug) + 1) % projects.length];
  return (
    <Open p={next} className="next">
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
