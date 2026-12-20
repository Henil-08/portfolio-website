// The deck: every card is built from content/*.ts, nothing is typed twice and nothing is invented.
import { experience, education } from "@/content/experience";
import { profile, stats } from "@/content/profile";
import { projects, type Project } from "@/content/projects";
import { patents } from "@/content/research";

export type Link = { label: string; href: string };

export type WorkCard = {
  kind: "work";
  id: string;
  name: string;
  tagline: string;
  area: string;
  figure: string;
  figureLabel: string;
  summary: string;
  specs: [string, string][];
  stack: string[];
  links: Link[];
  seed: number;
};

export type DeckCard =
  | { kind: "intro"; id: "intro" }
  | WorkCard
  | { kind: "numbers"; id: "numbers" }
  | { kind: "career"; id: "career" }
  | { kind: "contact"; id: "contact" };

const AREA: Record<Project["domain"], string> = {
  agents: "Agents",
  genai: "Generative AI",
  hardware: "AI for hardware",
  vision: "Vision",
  ml: "ML",
};

const pick = (slug: string) => {
  const p = projects.find((x) => x.slug === slug);
  if (!p) throw new Error(`deck: no project ${slug}`);
  return p;
};

const fromProject = (slug: string, seed: number): WorkCard => {
  const p = pick(slug);
  return {
    kind: "work",
    id: p.slug,
    name: p.name,
    tagline: p.tagline,
    area: AREA[p.domain],
    figure: p.headline.value,
    figureLabel: p.headline.label,
    summary: p.points[0],
    specs: (p.specs ?? []).slice(0, 5),
    stack: p.stack,
    links: p.links,
    seed,
  };
};

const watersRole = experience[0];

// Waters is a job, not a repo, so its card is built from the role's own points.
const waters: WorkCard = {
  kind: "work",
  id: "waters",
  name: "Agents at Waters",
  tagline: "Agents that do real work inside a big company",
  area: "Agents",
  figure: "50h → 11h",
  figureLabel: "SQL validation in the S/4HANA migration",
  summary: watersRole.points[0],
  specs: [
    ["Migration window", "96h"],
    ["SQL workflows", "50+"],
    ["Onboarding, per customer", "5+ days saved"],
    ["B2B records", "20M+"],
  ],
  stack: watersRole.tags,
  links: [],
  seed: 2,
};

export const CARDS: DeckCard[] = [
  { kind: "intro", id: "intro" },
  waters,
  fromProject("rtl-coverage-agents", 3),
  fromProject("verilog-coder", 4),
  fromProject("appsage", 5),
  fromProject("freemoji", 6),
  { kind: "numbers", id: "numbers" },
  { kind: "career", id: "career" },
  { kind: "contact", id: "contact" },
];

export const LABEL: Record<DeckCard["kind"], string> = {
  intro: "Hello",
  work: "Work",
  numbers: "Numbers",
  career: "Career",
  contact: "Contact",
};

export const cardTitle = (c: DeckCard) =>
  c.kind === "work" ? c.name : c.kind === "intro" ? profile.name : LABEL[c.kind];

export const NUMBERS = [
  { value: "50h→11h", label: "SAP migration, with agents" },
  { value: "10/10", label: "planted bugs caught" },
  { value: "17.3→44.9%", label: "pass@1 on Verilog" },
  { value: "+40%", label: "inference speed" },
  { value: "4+", label: "years in industry" },
];

const stat = (label: string) => stats.find((s) => s.label.includes(label))?.value ?? "";

export const ALSO = [
  { value: stat("papers"), label: "papers", note: "MLSys, IEEE, Elsevier" },
  { value: stat("citations"), label: "citations", note: "Google Scholar" },
  { value: String(patents.length), label: "patents", note: "one granted, one pending" },
  { value: "400+", label: "students mentored", note: "TA at Northeastern" },
];

const short = (d: string) => {
  const [a, b] = d.split(" – ").map((x) => (x === "Present" ? "now" : x.slice(-4)));
  return a === b ? a : `${a}–${b}`;
};

export const ROLES = [0, 1, 2, 3, 4, 5].map((i) => ({
  company: experience[i].company.replace(", PBC", "").replace(" Corporation", "").replace(" University", "").replace(" Sportech", ""),
  title: experience[i].title.replace(", Khoury College", ""),
  dates: short(experience[i].dates),
}));

export const SCHOOLS = education.slice(0, 2);

export const LINKS: Link[] = [
  { label: "GitHub", href: profile.links.github },
  { label: "LinkedIn", href: profile.links.linkedin },
  { label: "Scholar", href: profile.links.scholar },
  { label: "Hugging Face", href: profile.links.huggingface },
  { label: "Medium", href: profile.links.medium },
];

export { profile };
