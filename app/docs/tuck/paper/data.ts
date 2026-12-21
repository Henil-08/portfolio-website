// Everything this book says about Henil comes from content/. Spans for the timeline are parsed
// from content/experience.ts the way Trace does it; nothing here is typed by hand except the
// short names on the paper strips.
import { education, experience } from "@/content/experience";
import { profile, story } from "@/content/profile";

export { profile };

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function parseMonth(s: string): number | null {
  const m = s
    .trim()
    .toLowerCase()
    .match(/^([a-z]{3})[a-z]*\s+(\d{4})$/);
  if (!m) return null;
  const i = MONTHS.indexOf(m[1]);
  return i < 0 ? null : Number(m[2]) * 12 + i;
}

export function parseRange(dates: string): [number, number | null] {
  const [a, b] = dates.split(/\s+[–-]\s+/);
  return [parseMonth(a) ?? 0, !b || /present/i.test(b) ? null : parseMonth(b)];
}

export const yearOf = (m: number) => Math.floor(m / 12);
export const fmtMonth = (m: number) => `${MONTHS[m % 12][0].toUpperCase()}${MONTHS[m % 12].slice(1)} ${yearOf(m)}`;
export function fmtDuration(start: number, end: number) {
  const n = end - start + 1;
  const y = Math.floor(n / 12);
  const mo = n % 12;
  if (!y) return `${mo} mo`;
  return mo ? `${y} yr ${mo} mo` : `${y} yr`;
}

export type Span = {
  id: string;
  kind: "role" | "edu" | "lead";
  org: string;
  title: string;
  start: number;
  end: number | null;
  points: string[];
};

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function spans(): Span[] {
  const roles: Span[] = experience.map((r) => {
    const [start, end] = parseRange(r.dates);
    return {
      id: slug(`${r.company} ${r.title}`),
      kind: r.kind === "Team lead" || r.kind === "Teaching" || r.kind === "Research" ? "lead" : "role",
      org: r.company.replace(/ Corporation| Sportech|, PBC| Collegiate Club/g, ""),
      title: r.title,
      start,
      end,
      points: r.points,
    };
  });
  const edu: Span[] = education.map((e) => {
    const [start, end] = parseRange(e.dates);
    return { id: slug(`${e.school} ${e.degree}`), kind: "edu", org: e.school, title: e.degree, start, end, points: [e.detail] };
  });
  return [...roles, ...edu].sort((a, b) => a.start - b.start || (b.end ?? 1e9) - (a.end ?? 1e9));
}

/** Story chapters on the same axis. */
export function chapters(now: number) {
  return story.map((c) => {
    const ys = c.years.match(/\d{4}/g) ?? [];
    const start = Number(ys[0]) * 12;
    const end = /now/i.test(c.years) ? now : ys[1] ? Number(ys[1]) * 12 + 11 : start + 11;
    return { lap: c.lap, place: c.place, years: c.years, title: c.title, start, end };
  });
}

/** The five numbers Tuck files. Each figure is quoted from content/projects.ts or experience.ts. */
export const WORK = [
  { id: "verif", name: "AI in Verification", value: "10/10", unit: "planted bugs caught", note: "7 agents that write and run chip tests" },
  { id: "verilog", name: "Verilog Coder", value: "17.3→44.9%", unit: "pass@1", note: "small models, better Verilog" },
  { id: "freemoji", name: "Freemoji", value: "+40%", unit: "inference speed", note: "Genmoji, but for WhatsApp" },
  { id: "appsage", name: "AppSageAI 2.0", value: "<1s", unit: "p99 TTFT at 600+ DAU", note: "a résumé analyzer that keeps your data yours" },
  { id: "waters", name: "Agents at Waters", value: "50h→11h", unit: "SQL updates and validation", note: "an agentic framework for the S/4HANA migration" },
] as const;
