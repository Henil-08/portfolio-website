// Everything the figures and tables show is derived here from content/. Nothing is typed in by hand.
import { DOMAINS, projects, type Domain, type Project } from "@/content/projects";
import { education, experience } from "@/content/experience";
import { patents, publications } from "@/content/research";
import { profile } from "@/content/profile";

export type Row = Project & { id: string; n: number };

/** Projects in content order, with a stable report ID (P01…). */
export const ROWS: Row[] = projects.map((p, i) => ({ ...p, n: i + 1, id: `P${String(i + 1).padStart(2, "0")}` }));
export const BY_SLUG = new Map(ROWS.map((r) => [r.slug, r]));
export const DOMAIN_LABEL = Object.fromEntries(DOMAINS.map((d) => [d.id, d.label])) as Record<Domain, string>;
export const DOMAIN_COUNT = Object.fromEntries(
  DOMAINS.map((d) => [d.id, ROWS.filter((r) => r.domain === d.id).length]),
) as Record<Domain, number>;

/* ---------- stack ---------- */

const techCount = new Map<string, number>();
for (const r of ROWS) for (const s of r.stack) techCount.set(s, (techCount.get(s) ?? 0) + 1);
export const ALL_TECH = [...techCount.keys()];
export const TECH_COUNT = techCount;

/** Projects that list both a and b (or just a). */
export function projectsWith(a: string, b?: string, pool: Row[] = ROWS) {
  return pool.filter((r) => r.stack.includes(a) && (b === undefined || r.stack.includes(b)));
}

// Matrix axes: every tech that appears in two or more projects, ordered so neighbours co-occur.
const shared = ALL_TECH.filter((t) => techCount.get(t)! >= 2).sort(
  (a, b) => techCount.get(b)! - techCount.get(a)! || a.localeCompare(b),
);
function seriate(list: string[]) {
  const left = [...list];
  const out: string[] = [];
  while (left.length) {
    const last = out[out.length - 1];
    let best = 0;
    if (last) {
      let score = -1;
      left.forEach((t, i) => {
        const s = projectsWith(last, t).length;
        if (s > score) {
          score = s;
          best = i;
        }
      });
    }
    out.push(left.splice(best, 1)[0]);
  }
  return out;
}
export const MATRIX_TECH = seriate(shared);
/** Techs used once, grouped by the project that uses them. */
export const LONG_TAIL = ALL_TECH.filter((t) => techCount.get(t) === 1).sort((a, b) => a.localeCompare(b));

/** Case-insensitive match from a free tag (role tags) to the canonical stack name. */
const lower = new Map(ALL_TECH.map((t) => [t.toLowerCase(), t]));
export const canonTech = (tag: string) => lower.get(tag.toLowerCase());

/* ---------- training timeline ---------- */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "Jan 2024" → months since year 0. Returns null when there is no date. */
export function month(s: string): number | null {
  const m = s.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\s+(\d{4})/);
  if (!m) return null;
  return Number(m[2]) * 12 + MONTHS.indexOf(m[1]);
}
function span(dates: string, now: number) {
  const [a, b] = dates.split(/\s+[–-]\s+/);
  const start = month(a)!;
  const end = /present/i.test(b ?? "") ? now : (month(b ?? a) ?? start);
  return { start, end, open: /present/i.test(b ?? "") };
}

export type Bar = { key: string; label: string; sub: string; start: number; end: number; open: boolean; lane: number; role?: number };

function pack<T extends { start: number; end: number }>(items: T[]) {
  const lanes: number[] = [];
  return items
    .slice()
    .sort((a, b) => a.start - b.start || b.end - a.end)
    .map((it) => {
      let lane = lanes.findIndex((end) => end < it.start);
      if (lane === -1) lane = lanes.push(0) - 1;
      lanes[lane] = it.end;
      return { ...it, lane };
    });
}

export function timeline(now: number) {
  const roles = pack(
    experience.map((r, i) => ({
      key: `role-${i}`,
      label: r.company,
      sub: r.title,
      role: i,
      ...span(r.dates, now),
    })),
  ) as Bar[];
  const school = pack(
    education.map((e, i) => ({ key: `edu-${i}`, label: e.school, sub: e.degree, ...span(e.dates, now) })),
  ) as Bar[];
  const papers = publications
    .map((p, i) => ({ key: `pub-${i}`, label: p.title, sub: p.venue, at: month(p.date) }))
    .filter((p): p is { key: string; label: string; sub: string; at: number } => p.at !== null);
  const pats = patents
    .map((p, i) => ({ key: `pat-${i}`, label: p.title, sub: p.id, at: month(p.status) }))
    .filter((p): p is { key: string; label: string; sub: string; at: number } => p.at !== null);
  const starts = [...roles, ...school].map((b) => b.start);
  const from = Math.floor(Math.min(...starts) / 12) * 12;
  const to = Math.ceil((now + 1) / 12) * 12;
  return { roles, school, papers, pats, from, to };
}

/** Roles whose listed tags name a tech in the project stacks. */
export const ROLE_TECH = experience.map((r) => r.tags.map(canonTech).filter((t): t is string => !!t));

/* ---------- BibTeX, strictly from research.ts fields ---------- */

export function bibtex(i: number) {
  const p = publications[i];
  const at = month(p.date);
  const year = at === null ? null : Math.floor(at / 12);
  const mon = at === null ? null : MONTHS[at % 12].toLowerCase();
  const word = p.title.split(/[^A-Za-z0-9]+/).find((w) => w.length > 3 && !/^(comparative|analysis)$/i.test(w)) ?? "paper";
  const key = `${profile.name.split(" ").pop()!.toLowerCase()}${year ?? "review"}${word.toLowerCase()}`;
  const lines = [`  title = {${p.title}}`, `  howpublished = {${p.venue}}`];
  if (year !== null) lines.push(`  year = {${year}}`, `  month = ${mon}`);
  else lines.push(`  note = {${p.date}}`);
  return `@misc{${key},\n${lines.join(",\n")}\n}`;
}

/* ---------- per-project helpers ---------- */

/** Other projects ranked by how much of the stack they share (Jaccard), ties by ID. */
export function related(slug: string, k = 3) {
  const me = BY_SLUG.get(slug)!;
  return ROWS.filter((r) => r.slug !== slug)
    .map((r) => {
      const both = r.stack.filter((s) => me.stack.includes(s));
      const union = new Set([...r.stack, ...me.stack]).size;
      return { r, both, score: both.length / union };
    })
    .filter((x) => x.both.length > 0)
    .sort((a, b) => b.score - a.score || a.r.n - b.r.n)
    .slice(0, k);
}

/** Roles whose tags share a tool with this project. */
export function rolesFor(stack: string[]) {
  return ROLE_TECH.map((ts, i) => (ts.some((t) => stack.includes(t)) ? i : -1)).filter((i) => i >= 0);
}
