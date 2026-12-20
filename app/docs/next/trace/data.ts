// Career spans derived from content/. Nothing here is typed by hand except which undated
// projects sit under which role, and each of those has its reason next to it.
import { education, experience, type Role } from "@/content/experience";
import { DOMAINS, projects, type Project } from "@/content/projects";
import { story } from "@/content/profile";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** "Jun 2019" -> months since year 0 (Jun 2019 = 2019 * 12 + 5). */
function parseMonth(s: string): number | null {
  const m = s
    .trim()
    .toLowerCase()
    .match(/^([a-z]{3})[a-z]*\s+(\d{4})$/);
  if (!m) return null;
  const i = MONTHS.indexOf(m[1]);
  return i < 0 ? null : Number(m[2]) * 12 + i;
}

/** "Jan 2026 – Present" -> [start, end | null] in months. */
export function parseRange(dates: string): [number, number | null] {
  const [a, b] = dates.split(/\s+[–-]\s+/);
  const start = parseMonth(a) ?? 0;
  const end = !b || /present/i.test(b) ? null : parseMonth(b);
  return [start, end];
}

export const monthOf = (d: Date) => d.getFullYear() * 12 + d.getMonth();
export const yearOf = (m: number) => Math.floor(m / 12);
export const fmtMonth = (m: number) => `${MONTHS[m % 12][0].toUpperCase()}${MONTHS[m % 12].slice(1)} ${yearOf(m)}`;

/** Inclusive length, e.g. Jan 2021 to Dec 2021 is 1y 0m. */
export function fmtDuration(start: number, end: number) {
  const n = end - start + 1;
  const y = Math.floor(n / 12);
  const mo = n % 12;
  if (!y) return `${mo}m`;
  return mo ? `${y}y ${mo}m` : `${y}y`;
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const roleId = (r: Role) => slug(`${r.company} ${r.title}`);

/** The short machine name of a span, from the company with the legal words dropped. */
function opName(company: string) {
  const drop = new Set(["corporation", "university", "pbc", "sportech", "collegiate", "club", "ai"]);
  return company
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, "")
    .split(/\s+/)
    .filter((w) => w && !drop.has(w))
    .join("_");
}

export type SpanKind = "role" | "edu" | "project";

export type Span = {
  id: string;
  kind: SpanKind;
  op: string; // machine name, e.g. waters.full_time
  title: string; // human line
  org: string;
  tag: string; // kind as the content names it
  start: number;
  end: number | null; // null = running
  points: string[];
  tags: string[];
  parent?: string;
  href?: string;
  placedBy?: string; // why an undated project sits here
};

/**
 * Undated projects placed under the role they came from. Each reason quotes content:
 * - self-driving: the story puts the solar car in 2021 with Team Stallions, and the Team Stallions
 *   role names the steering system behind the autonomous round.
 * - table-tennis: its first point says "for the Helios training device at Hyperlab".
 * - helios-timeout: it is a mode on that same Helios device.
 */
const PLACED: { slug: string; company: string }[] = [
  { slug: "self-driving", company: "Team Stallions" },
  { slug: "table-tennis", company: "Hyperlab Sportech" },
  { slug: "helios-timeout", company: "Hyperlab Sportech" },
];

export const placedSlugs = new Set(PLACED.map((p) => p.slug));

export function careerSpans(): Span[] {
  const roles: Span[] = experience.map((r) => {
    const [start, end] = parseRange(r.dates);
    const kind = r.kind.toLowerCase().replace(/\s+/g, "_");
    return {
      id: roleId(r),
      kind: "role",
      op: `${opName(r.company)}.${kind}`,
      title: r.title,
      org: r.company,
      tag: r.kind,
      start,
      end,
      points: r.points,
      tags: r.tags,
    };
  });
  const edu: Span[] = education.map((e) => {
    const [start, end] = parseRange(e.dates);
    const what = /minor/i.test(e.degree)
      ? "minor"
      : e.degree
          .split(",")[0]
          .toLowerCase()
          .replace(/[^a-z]/g, "");
    return {
      id: slug(`${e.school} ${e.degree}`),
      kind: "edu",
      op: `${opName(e.school)}.${what}`,
      title: e.degree,
      org: e.school,
      tag: "Education",
      start,
      end,
      points: [e.detail],
      tags: [],
    };
  });

  const all = [...roles, ...edu].sort((a, b) => a.start - b.start || (b.end ?? 1e9) - (a.end ?? 1e9));
  const out: Span[] = [];
  for (const s of all) {
    out.push(s);
    for (const p of PLACED) {
      const role = experience.find((r) => r.company === p.company);
      if (!role || s.id !== roleId(role)) continue;
      const proj = projects.find((x) => x.slug === p.slug);
      if (!proj) continue;
      out.push({
        id: `project-${proj.slug}`,
        kind: "project",
        op: `project.${proj.slug.replace(/-/g, "_")}`,
        title: proj.name,
        org: proj.tagline,
        tag: "Project",
        start: s.start,
        end: s.end,
        points: proj.points,
        tags: proj.stack,
        parent: s.id,
        href: `/docs/next/trace/${proj.slug}`,
        placedBy: p.company,
      });
    }
  }
  return out;
}

/** Story chapters on the same axis: "2021", "2022 to 2023", "2026 to now". */
export function chapters(now: number) {
  return story.map((c) => {
    const ys = c.years.match(/\d{4}/g) ?? [];
    const start = Number(ys[0]) * 12;
    const end = /now/i.test(c.years) ? now : ys[1] ? Number(ys[1]) * 12 + 11 : start + 11;
    return { lap: c.lap, place: c.place, years: c.years, title: c.title, start, end };
  });
}

export const domainLabel = (d: Project["domain"]) => DOMAINS.find((x) => x.id === d)?.label ?? d;
export const projectHref = (p: Project) => `/docs/next/trace/${p.slug}`;
