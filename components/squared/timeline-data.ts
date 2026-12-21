// The career, as months. Facts come from content/experience.ts and content/profile.ts (the story's
// chapters); nothing here is typed by hand. A month is year * 12 + month index (Jan = 0).
import { education, experience } from "@/content/experience";
import { story } from "@/content/profile";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const parseMonth = (s: string): number | null => {
  const m = s.trim().toLowerCase().match(/^([a-z]{3})[a-z]*\s+(\d{4})$/);
  if (!m) return null;
  const i = MONTHS.indexOf(m[1]);
  return i < 0 ? null : Number(m[2]) * 12 + i;
};
const parseRange = (dates: string): [number, number | null] => {
  const [a, b] = dates.split(/\s+[–-]\s+/);
  return [parseMonth(a) ?? 0, !b || /present/i.test(b) ? null : parseMonth(b)];
};

/** This month, as a month index. Compute it on the server and pass it down, so it can't drift on hydration. */
export const monthNow = (d = new Date()) => d.getFullYear() * 12 + d.getMonth();
export const yearOf = (m: number) => Math.floor(m / 12);
export const fmtMonth = (m: number) => `${MONTHS[m % 12][0].toUpperCase()}${MONTHS[m % 12].slice(1)} ${yearOf(m)}`;
/** Inclusive length, e.g. "1 yr 3 mo". */
export function fmtDuration(start: number, end: number) {
  const n = end - start + 1;
  const y = Math.floor(n / 12);
  const mo = n % 12;
  if (!y) return `${mo} mo`;
  return mo ? `${y} yr ${mo} mo` : `${y} yr`;
}

/** One strip of tape: a role, a degree, or leading/teaching/research. `end: null` is ongoing. */
export type Span = { id: string; kind: "role" | "edu" | "lead"; org: string; title: string; start: number; end: number | null; points: string[] };
/** One index tab: a chapter of the story. */
export type Chapter = { lap: number; place: string; years: string; title: string; start: number; end: number };

export function spans(): Span[] {
  const roles: Span[] = experience.map((r, i) => {
    const [start, end] = parseRange(r.dates);
    return { id: `r${i}`, kind: r.kind === "Team lead" || r.kind === "Research" || r.kind === "Teaching" ? "lead" : "role", org: r.company, title: r.title, start, end, points: r.points.slice(0, 2) };
  });
  const edu: Span[] = education.map((e, i) => {
    const [start, end] = parseRange(e.dates);
    return { id: `e${i}`, kind: "edu", org: e.school, title: e.degree, start, end, points: [e.detail] };
  });
  return [...roles, ...edu].sort((a, b) => a.start - b.start || (b.end ?? 1e9) - (a.end ?? 1e9));
}

export function chapters(now: number): Chapter[] {
  return story.map((c) => {
    const ys = c.years.match(/\d{4}/g) ?? [];
    const start = Number(ys[0]) * 12;
    const end = /now/i.test(c.years) ? now : ys[1] ? Number(ys[1]) * 12 + 11 : start + 11;
    return { lap: c.lap, place: c.place, years: c.years, title: c.title, start, end };
  });
}
