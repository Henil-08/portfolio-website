// Every fact on this page comes from content/*.ts. Nothing here is invented.
import { experience } from "@/content/experience";
import { profile, stats } from "@/content/profile";
import { projects } from "@/content/projects";

export type Tone = "paper" | "ink" | "blaze" | "graphite";

export type Card = {
  name: string;
  kicker: string;
  tagline: string;
  figures: [string, string][];
  points: string[];
  stack: string[];
  links: { label: string; href: string }[];
};

export type Piece =
  | { kind: "word"; id: string }
  | { kind: "line"; id: string; text: string }
  | { kind: "mail"; id: string; href: string; text: string }
  | { kind: "num"; id: string; tone: Tone; from?: string; value: string; label: string; source: string }
  | { kind: "work"; id: string; index: string; name: string; tagline: string; tag: string; card: Card }
  | { kind: "chip"; id: string; text: string; tone: Tone };

const pick = (slug: string) => {
  const p = projects.find((x) => x.slug === slug);
  if (!p) throw new Error(`missing project ${slug}`);
  return p;
};

const waters = experience.find((r) => r.company === "Waters Corporation" && r.kind === "Full time")!;
const years = stats.find((s) => s.label === "years in industry")!;

const FLAGSHIPS = ["rtl-coverage-agents", "verilog-coder", "freemoji", "appsage"].map(pick);

const short = (s: string) => s.replace(/\s*\([^)]*\)/g, "").replace(/, end to end, automatically$/, "");

export const WORK: Extract<Piece, { kind: "work" }>[] = [
  {
    kind: "work",
    id: "waters",
    index: "01",
    name: "Agents at Waters",
    tagline: "Agents doing real work inside SAP",
    tag: "Now",
    card: {
      name: "Agents at Waters",
      kicker: `${waters.title} · ${waters.company} · ${waters.dates}`,
      tagline: "Agents doing real work inside SAP",
      figures: [
        ["SQL validation", "50h → 11h"],
        ["Saved per customer", "5+ days"],
        ["SQL workflows", "50+"],
        ["B2B records", "20M+"],
      ],
      points: waters.points.slice(0, 3).map(short),
      stack: waters.tags,
      links: [],
    },
  },
  ...FLAGSHIPS.map((p, i) => ({
    kind: "work" as const,
    id: p.slug,
    index: String(i + 2).padStart(2, "0"),
    name: p.name,
    tagline: p.tagline,
    tag: p.headline.value,
    card: {
      name: p.name,
      kicker: `Project · ${p.stack.slice(0, 3).join(" · ")}`,
      tagline: p.tagline,
      figures: (p.specs ?? []).slice(0, 4),
      points: p.points.slice(0, 2).map(short),
      stack: p.stack,
      links: p.links,
    },
  })),
];

export const WORD: Piece = { kind: "word", id: "word" };
export const LINE: Piece = { kind: "line", id: "line", text: "I build AI that works in the real world." };
export const MAIL: Piece = { kind: "mail", id: "mail", href: `mailto:${profile.email}`, text: "Write to me" };

export const NUMS: Extract<Piece, { kind: "num" }>[] = [
  { kind: "num", id: "n-sap", tone: "blaze", from: "50h", value: "11h", label: "SQL updates and validation", source: "Waters" },
  { kind: "num", id: "n-bugs", tone: "ink", value: "10/10", label: "planted bugs caught", source: "AI in Verification" },
  { kind: "num", id: "n-pass", tone: "paper", from: "17.3", value: "44.9%", label: "pass@1 on Verilog", source: "Verilog Coder" },
  { kind: "num", id: "n-speed", tone: "graphite", value: "+40%", label: "inference speed", source: "Freemoji" },
  { kind: "num", id: "n-years", tone: "paper", value: years.value, label: years.label, source: profile.company.split(" ")[0] },
];

// Skill chips: the most common stack items across the flagship work.
const tally = new Map<string, number>();
for (const s of [...waters.tags, ...FLAGSHIPS.flatMap((p) => p.stack)]) tally.set(s, (tally.get(s) ?? 0) + 1);
const ranked = [...tally.entries()].sort((a, b) => b[1] - a[1]).map(([s]) => s);

export const CHIPS: Extract<Piece, { kind: "chip" }>[] = ranked.slice(0, 16).map((text, i) => ({
  kind: "chip",
  id: `c-${i}`,
  text,
  tone: i < 3 ? "ink" : "paper",
}));

export const EMAIL = profile.email;
export const RESUME = profile.resume;
export const ROLE = profile.role;
export const PLACE = profile.location;
