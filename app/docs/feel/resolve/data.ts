// Everything on the page comes from content/*.ts. Only the picture keys and count ranges are local.
import { experience } from "@/content/experience";
import { profile, stats, story } from "@/content/profile";
import { projects } from "@/content/projects";

const bySlug = (slug: string) => projects.find((p) => p.slug === slug)!;

export type Work = {
  id: string;
  look: string;
  name: string;
  line: string;
  /** The number counts from `from` to `to` when the card comes into focus. */
  count: { from: number; to: number; decimals: number; pre: string; post: string };
  final: string;
  label: string;
  link?: { label: string; href: string };
  wide?: boolean;
};

const vc = bySlug("verilog-coder");
const rtl = bySlug("rtl-coverage-agents");
const fm = bySlug("freemoji");
const as = bySlug("appsage");

export const WORK: Work[] = [
  {
    id: "waters",
    look: "waters",
    name: "Migration agents at Waters",
    line: "An agentic framework for the company-wide S/4HANA migration.",
    count: { from: 50, to: 11, decimals: 0, pre: "50h → ", post: "h" },
    final: "50h → 11h",
    label: "SQL updates and validation",
    wide: true,
  },
  {
    id: rtl.slug,
    look: "verify",
    name: rtl.name,
    line: `${rtl.tagline}.`,
    count: { from: 0, to: 10, decimals: 0, pre: "", post: "/10" },
    final: rtl.headline.value.replace(/\s/g, ""),
    label: rtl.headline.label,
    link: rtl.links[0],
    wide: true,
  },
  {
    id: vc.slug,
    look: "verilog",
    name: vc.name,
    line: `${vc.tagline}.`,
    count: { from: 17.3, to: 44.9, decimals: 1, pre: "", post: "%" },
    final: "44.9%",
    label: "pass@1, up from 17.3%",
    link: vc.links[0],
  },
  {
    id: fm.slug,
    look: "freemoji",
    name: fm.name,
    line: `${fm.tagline}.`,
    count: { from: 0, to: 40, decimals: 0, pre: "+", post: "%" },
    final: fm.headline.value,
    label: fm.headline.label,
    link: fm.links[0],
  },
  {
    id: as.slug,
    look: "appsage",
    name: as.name,
    line: `${as.tagline}.`,
    count: { from: 0, to: 600, decimals: 0, pre: "", post: "+" },
    final: "600+",
    label: "daily users at <1s p99 TTFT",
    link: as.links[0],
  },
];

const years = stats.find((s) => s.label === "years in industry")!;
const papers = stats.find((s) => s.label.startsWith("papers"))!;
const patents = stats.find((s) => s.label === "patents")!;

export const HERO = {
  name: profile.name,
  line: profile.oneLiner.split(". ")[0] + ".",
  role: `${profile.role} at Waters`,
  place: profile.location,
  facts: [
    `${years.value} ${years.label}`,
    `${papers.value} papers`,
    `${patents.value} patents`,
  ],
};

export const BELIEF = story[3].body[1].split(". ").slice(0, 2).join(". ") + ".";

const pick = (company: string, title?: string) =>
  experience.find((e) => e.company === company && (!title || e.title.startsWith(title)))!;

const yearsOf = (dates: string) => {
  const ys = dates.match(/\d{4}/g) ?? [];
  const now = /present/i.test(dates);
  if (now) return `${ys[0]} –`;
  return ys[0] === ys[ys.length - 1] ? ys[0] : `${ys[0]} – ${ys[ys.length - 1].slice(2)}`;
};

export const PATH = [
  pick("Waters Corporation", "AI/ML"),
  pick("Waters Corporation", "GenAI"),
  pick("Edlight, PBC"),
  pick("Northeastern University"),
  pick("Hyperlab Sportech"),
].map((e) => ({ years: yearsOf(e.dates), company: e.company.replace(", PBC", ""), title: e.title }));

export const PROFILE = profile;
