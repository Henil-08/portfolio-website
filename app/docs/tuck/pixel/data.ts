// Facts only, all from content/*.ts. Henil speaks in plain first person; Tuck speaks for himself.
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

/* ------------------------------------------------------------ palette */

export type Swatch = { name: string; hex: string; role: string; on: string; group: "ground" | "ink" | "signal" | "art" };

export const PALETTE: Swatch[] = [
  { name: "Chalk", hex: "#ECEAE4", role: "The ground. Paper on light, Tuck's eyes everywhere.", on: "#131318", group: "ground" },
  { name: "Putty", hex: "#D3D0C6", role: "Rules, dither partner, things that are switched off.", on: "#131318", group: "ground" },
  { name: "Pitch", hex: "#131318", role: "Words, outlines, the hollow of the hood, the dark ground.", on: "#ECEAE4", group: "ink" },
  { name: "Lead", hex: "#22222A", role: "Raised surfaces on the dark ground.", on: "#ECEAE4", group: "ink" },
  { name: "Pewter", hex: "#5E5E68", role: "Quiet words on Chalk. Never for anything you must read twice.", on: "#ECEAE4", group: "ink" },
  { name: "Fog", hex: "#A2A2AB", role: "Quiet words on Pitch.", on: "#131318", group: "ink" },
  { name: "Iris", hex: "#4B34F0", role: "The decisive colour. Tuck, the mark, the next thing to press.", on: "#ECEAE4", group: "signal" },
  { name: "Iris Deep", hex: "#2C1EA8", role: "Iris in shade. Pressed buttons, visited links.", on: "#ECEAE4", group: "signal" },
  { name: "Iris Light", hex: "#8E80FF", role: "Iris for words on the dark ground.", on: "#131318", group: "signal" },
  { name: "Lamp", hex: "#FFE04A", role: "The second colour, used like salt. The scarf, the now, a number worth stopping for.", on: "#131318", group: "signal" },
  { name: "Lamp Deep", hex: "#D99A16", role: "Pixel art only: the scarf in shade.", on: "#131318", group: "art" },
];

const lum = (hex: string) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const contrast = (a: string, b: string) => {
  const x = lum(a);
  const y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

export const PAIRS: [string, string, string][] = [
  ["Pitch", "Chalk", "Body text"],
  ["Pewter", "Chalk", "Quiet text"],
  ["Iris", "Chalk", "Links, buttons"],
  ["Chalk", "Iris", "Button label"],
  ["Pitch", "Lamp", "Highlight"],
  ["Chalk", "Pitch", "Text on dark"],
  ["Fog", "Pitch", "Quiet on dark"],
  ["Iris Light", "Pitch", "Links on dark"],
  ["Lamp", "Pitch", "The now, on dark"],
  ["Iris", "Pitch", "Tuck on dark (art)"],
];
export const hexOf = (name: string) => PALETTE.find((p) => p.name === name)!.hex;

/* ------------------------------------------------------------ motion */

export const MOTION = [
  { name: "step", value: "steps(1) · 100ms", use: "Anything pixel: sprites, the mark, notches. Never eased, never tweened between cells." },
  { name: "press", value: "60ms · steps(1)", use: "Buttons drop one pixel into their shadow and stay down while held." },
  { name: "snap", value: "140ms · cubic-bezier(.3,1.4,.5,1)", use: "Panels, toasts and tooltips arriving. A small overshoot, then still." },
  { name: "settle", value: "240ms · cubic-bezier(.2,.8,.1,1)", use: "Layout that moves: the timeline opening, a card lifting." },
  { name: "walk", value: "10 fps · 46 px/s at 3×", use: "Tuck's walk. His feet set the speed; nothing on the page outruns him." },
  { name: "blink", value: "120ms every 3.7–6.7s", use: "The mark and Tuck blink on their own clocks, never in sync." },
];

/* ------------------------------------------------------------ Tuck */

export const LINES = [
  "Oh. You scrolled.",
  "Put me down. Politely.",
  "That number's real. I checked.",
  "I wasn't asleep.",
  "Rude.",
  "Nothing here yet. I looked twice.",
];

export const DOES = [
  "Stands on real things: headings, cards, buttons, the timeline, the bottom of your window.",
  "Falls when the floor ends. Climbs what he bumps into.",
  "Carries numbers back to the work they came from.",
  "Talks in four words or fewer when he can. Never paragraphs.",
  "Naps if you leave him alone for half a minute.",
];
export const NEVER = [
  "Covers text you're reading or a button you're about to press.",
  "Speaks for Henil. He has his own opinions.",
  "Sparkles, blushes or does a little heart.",
  "Gets rotated, smoothed or scaled by a fraction of a pixel.",
  "Shows up twice on one page.",
];

/* ------------------------------------------------------------ the timeline (Trace's idea, pixel track) */

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const parseMonth = (s: string) => {
  const m = s.trim().toLowerCase().match(/^([a-z]{3})[a-z]*\s+(\d{4})$/);
  if (!m) return 0;
  return Number(m[2]) * 12 + MONTHS.indexOf(m[1]);
};
const parseRange = (d: string): [number, number | null] => {
  const [a, b] = d.split(/\s+[–-]\s+/);
  return [parseMonth(a), !b || /present/i.test(b) ? null : parseMonth(b)];
};
export const yearOf = (m: number) => Math.floor(m / 12);
export const fmtMonth = (m: number) => `${MONTHS[m % 12][0].toUpperCase()}${MONTHS[m % 12].slice(1)} ${yearOf(m)}`;
export const fmtDur = (a: number, b: number) => {
  const n = b - a + 1;
  const y = Math.floor(n / 12);
  const mo = n % 12;
  return y ? (mo ? `${y}y ${mo}m` : `${y}y`) : `${mo}m`;
};

export type Span = { id: string; kind: "role" | "edu"; org: string; title: string; tag: string; start: number; end: number | null; points: string[] };

export function spans(): Span[] {
  const roles: Span[] = experience.map((r) => {
    const [start, end] = parseRange(r.dates);
    return { id: `${r.company}-${r.title}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"), kind: "role", org: r.company, title: r.title, tag: r.kind, start, end, points: r.points.slice(0, 2) };
  });
  const edu: Span[] = education.map((e) => {
    const [start, end] = parseRange(e.dates);
    return { id: `${e.school}-${e.degree}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"), kind: "edu", org: e.school, title: e.degree, tag: "Education", start, end, points: [e.detail] };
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
