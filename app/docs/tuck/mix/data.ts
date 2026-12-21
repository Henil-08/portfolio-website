// Facts only, from content/*.ts. Henil's lines are plain first person; Tuck's are his own.
import { education, experience } from "@/content/experience";
import { profile, story } from "@/content/profile";

export const EMAIL = profile.email;
export const ROLE = "AI/ML Software Engineer at Waters";

export const WORK = [
  { id: "verif", name: "AI in Verification", line: "Seven agents that plan, write and run chip tests.", value: "10/10", label: "planted bugs caught", tags: ["LangGraph", "UVM", "MCP"] },
  { id: "verilog", name: "Verilog Coder", line: "Small models that write better Verilog than big ones.", value: "44.9%", label: "pass@1, up from 17.3%", tags: ["LoRA", "vLLM", "MLX"] },
  { id: "freemoji", name: "Freemoji", line: "Apple's Genmoji, but for WhatsApp.", value: "+40%", label: "inference speed", tags: ["Flux.1", "LoRA"] },
  { id: "waters", name: "Agents at Waters", line: "An agentic framework for a company-wide SAP migration.", value: "50h→11h", label: "SQL updates and validation", tags: ["LangGraph", "Claude", "MCP"] },
  { id: "appsage", name: "AppSageAI 2.0", line: "A resume analyzer that keeps your data yours.", value: "<1s", label: "p99 TTFT at 600+ daily users", tags: ["Gemini", "RAG"] },
];

export const LINES = [
  "Oh. You scrolled.",
  "Put me down. Politely.",
  "That number's real. I checked.",
  "I wasn't asleep.",
  "Mind the ink. It's wet.",
  "Nothing here yet. I looked twice.",
];

export const DOES = [
  "Stands on real things: headings, strips of tape, cards, the bottom of your window.",
  "Leaves inky footprints on the paper. They dry in a few seconds.",
  "Carries a number to the work it came from, then presses it into print.",
  "Falls when the floor ends. Climbs what he bumps into.",
  "Talks in a few words, in pixels. Never paragraphs.",
  "Naps if you leave him alone for half a minute.",
];
export const NEVER = [
  "Covers text you're reading, or a button you're about to press.",
  "Talks for Henil. He has his own opinions.",
  "Sparkles, blushes, or does a little heart.",
  "Gets rotated, smoothed or scaled to a fraction of a pixel.",
  "Shows up on a page twice.",
];

export const TRAITS = [
  { t: "Tidy", q: "Puts numbers back where they belong. Presses them flat." },
  { t: "Curious", q: "Knocks on cards to check they aren't hollow." },
  { t: "Deadpan", q: "Unimpressed by hype. Impressed by things that work." },
  { t: "Stubborn", q: "Kicks when picked up. Never actually leaves." },
];

/* ------------------------------------------------------------ timeline */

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
export const yearOf = (m: number) => Math.floor(m / 12);
export const fmtMonth = (m: number) => `${MONTHS[m % 12][0].toUpperCase()}${MONTHS[m % 12].slice(1)} ${yearOf(m)}`;
export function fmtDuration(start: number, end: number) {
  const n = end - start + 1;
  const y = Math.floor(n / 12);
  const mo = n % 12;
  if (!y) return `${mo} mo`;
  return mo ? `${y} yr ${mo} mo` : `${y} yr`;
}

export type Span = { id: string; kind: "role" | "edu" | "lead"; org: string; title: string; start: number; end: number | null; points: string[] };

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

export function chapters(now: number) {
  return story.map((c) => {
    const ys = c.years.match(/\d{4}/g) ?? [];
    const start = Number(ys[0]) * 12;
    const end = /now/i.test(c.years) ? now : ys[1] ? Number(ys[1]) * 12 + 11 : start + 11;
    return { lap: c.lap, place: c.place, years: c.years, title: c.title, start, end };
  });
}

/* ------------------------------------------------------------ colour */

const lin = (v: number) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin(((n >> 16) & 255) / 255) + 0.7152 * lin(((n >> 8) & 255) / 255) + 0.0722 * lin((n & 255) / 255);
};
/** WCAG contrast ratio between two hex colours, to one decimal. */
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return Math.round(((x + 0.05) / (y + 0.05)) * 10) / 10;
};

export const INKS = [
  { id: "card", name: "Card", hex: "#F2EDE1", role: "The paper. Every page starts here.", on: "#161D33" },
  { id: "sticker", name: "Sticker", hex: "#FFFDF8", role: "The top stock: stickers, slips, the cut edge around Tuck.", on: "#161D33" },
  { id: "chip", name: "Chipboard", hex: "#D8CFBC", role: "The desk under the paper. Backing boards.", on: "#161D33" },
  { id: "iron", name: "Iron", hex: "#161D33", role: "Iron-gall ink, blue-black. Words, outlines, his face. Night mode's paper.", on: "#F2EDE1" },
  { id: "patina", name: "Patina", hex: "#0B807A", role: "Tuck's cloak and the mark. Links. Things that are done.", on: "#FFFDF8" },
  { id: "rhodamine", name: "Rhodamine", hex: "#E5336B", role: "His scarf. The one thing to press. Now.", on: "#161D33" },
];
export const DEEP = [
  { name: "Patina deep", hex: "#075C58", role: "Patina for small text on paper." },
  { name: "Rhodamine deep", hex: "#AE1F4E", role: "Rhodamine for small text on paper." },
  { name: "Iron 70", hex: "#4A5068", role: "Second-level text. Captions." },
];
export const NIGHT = [
  { name: "Iron", hex: "#161D33", role: "Paper, at night." },
  { name: "Carbon", hex: "#222B45", role: "Sheets on the night desk." },
  { name: "Card", hex: "#F2EDE1", role: "Words." },
  { name: "Patina lit", hex: "#3CC2B4", role: "Links, Tuck's cloak under a lamp." },
  { name: "Rhodamine lit", hex: "#FF6B93", role: "Press. Now." },
];
