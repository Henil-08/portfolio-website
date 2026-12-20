import { profile, stats } from "@/content/profile";
import { experience, education } from "@/content/experience";
import { DOMAINS, projects } from "@/content/projects";

// Everything on the canvas, placed by hand in world units (1 unit = 1 css px at 100% zoom).
// Each object has a fixed face (what you see closed) and a detail column that unfolds to its
// right when you open it. Positions are face centres; x/y below are derived top-left corners.

export type ClusterId = "home" | "numbers" | "work" | "path" | "contact";
type Link = { label: string; href: string };

type Base = {
  id: string;
  cluster: ClusterId;
  x: number;
  y: number;
  w: number;
  h: number;
  /** detail column width when open */
  dw: number;
  title: string;
};

export type NameObj = Base & { kind: "name"; role: string; line: string; facts: [string, string][] };
export type ProjectObj = Base & {
  kind: "project";
  eyebrow: string;
  tagline: string;
  value: string;
  valueLabel: string;
  stack: string[];
  points: string[];
  specs: [string, string][];
  links: Link[];
};
export type NumberObj = Base & { kind: "number"; value: string; label: string; context: string; target: string; go: string };
export type RoleObj = Base & { kind: "role"; dates: string; company: string; role: string; points: string[]; tags: string[] };
export type ContactObj = Base & { kind: "contact"; email: string; place: string; links: Link[] };
export type Obj = NameObj | ProjectObj | NumberObj | RoleObj | ContactObj;

const at = <T extends { w: number; h: number }>(cx: number, cy: number, o: T) => ({
  ...o,
  x: cx - o.w / 2,
  y: cy - o.h / 2,
});

const domain = (id: string) => DOMAINS.find((d) => d.id === id)?.label ?? "";
const project = (slug: string) => {
  const p = projects.find((q) => q.slug === slug);
  if (!p) throw new Error(`missing project ${slug}`);
  return p;
};

const P = { w: 360, h: 320, dw: 420 };
const fromProject = (id: string, slug: string, cx: number, cy: number): ProjectObj => {
  const p = project(slug);
  return at(cx, cy, {
    ...P,
    id,
    kind: "project" as const,
    cluster: "work" as const,
    title: p.name,
    eyebrow: domain(p.domain),
    tagline: p.tagline,
    value: p.headline.value,
    valueLabel: p.headline.label,
    stack: p.stack,
    points: p.points.slice(0, 4),
    specs: (p.specs ?? []).slice(0, 4),
    links: p.links,
  });
};

const R = { w: 320, h: 168, dw: 400 };
const fromRole = (id: string, i: number, cx: number, cy: number): RoleObj => {
  const r = experience[i];
  return at(cx, cy, {
    ...R,
    id,
    kind: "role" as const,
    cluster: "path" as const,
    title: `${r.company}, ${r.title}`,
    dates: r.dates.replace("–", "to"),
    company: r.company,
    role: r.title,
    points: r.points.slice(0, 3),
    tags: r.tags,
  });
};

const N = { h: 200, dw: 330 };
const num = (o: Omit<NumberObj, "x" | "y" | "h" | "dw" | "kind" | "cluster">, cx: number, cy: number): NumberObj =>
  at(cx, cy, { ...N, ...o, kind: "number" as const, cluster: "numbers" as const });

const waters = experience[0];
const ms = education[0];

export const OBJECTS: Obj[] = [
  at(0, 0, {
    id: "name",
    kind: "name" as const,
    cluster: "home" as const,
    w: 860,
    h: 330,
    dw: 400,
    title: profile.name,
    role: `${profile.role} · ${profile.company} · ${profile.location}`,
    line: profile.oneLiner,
    facts: [
      [stats[0].value, stats[0].label],
      [stats[2].value, "papers"],
      [stats[4].value, stats[4].label],
      [ms.degree.replace("MS, ", "MS "), `${ms.school}, ${ms.detail.split(" · ")[0]}`],
    ],
  }),

  // Numbers: a loose arc above the name. Each one points at where it came from.
  num(
    {
      id: "n-sap",
      w: 470,
      title: "50 hours to 11",
      value: "50h → 11h",
      label: "SQL migration work, with agents",
      context:
        "Agents I built at Waters for our S/4HANA migration. SQL updates and validation went from 50 hours to 11, inside a 96-hour window.",
      target: "w-sap",
      go: "Open the migration agents",
    },
    -560,
    -600,
  ),
  num(
    {
      id: "n-bugs",
      w: 300,
      title: "10 of 10 bugs caught",
      value: "10/10",
      label: "planted bugs caught",
      context: "I planted ten bugs in a chip design. The testbenches my agents wrote caught every one.",
      target: "w-aiv",
      go: "Open AI in Verification",
    },
    -60,
    -730,
  ),
  num(
    {
      id: "n-pass",
      w: 580,
      title: "pass@1 from 17.3% to 44.9%",
      value: "17.3 → 44.9%",
      label: "pass@1 on Verilog",
      context:
        "Small Qwen2.5-Coder models, fine-tuned on Verilog I cleaned up myself. They beat a base model nine times their size.",
      target: "w-verilog",
      go: "Open Verilog Coder",
    },
    470,
    -620,
  ),
  num(
    {
      id: "n-speed",
      w: 270,
      title: "40% faster inference",
      value: "+40%",
      label: "inference speed",
      context: "Freemoji got 40% faster with GPU-accelerated inference and Int8 quantization.",
      target: "w-freemoji",
      go: "Open Freemoji",
    },
    1000,
    -560,
  ),
  num(
    {
      id: "n-years",
      w: 270,
      title: "4+ years in industry",
      value: "4+",
      label: "years in industry",
      context: "A startup, three co-ops, and now Waters full time. Most of it on models that real people use.",
      target: "r-waters",
      go: "Walk the path",
    },
    -1080,
    -560,
  ),

  // Work: two staggered columns to the east.
  at(900, -90, {
    ...P,
    id: "w-sap",
    kind: "project" as const,
    cluster: "work" as const,
    title: "S/4HANA migration agents",
    eyebrow: "Waters · 2026",
    tagline: "Agents that update and check SQL for a company-wide SAP migration",
    value: "50h → 11h",
    valueLabel: "SQL updates and validation",
    stack: waters.tags,
    points: waters.points.slice(0, 4),
    specs: [
      ["Before", "50h"],
      ["After", "11h"],
      ["Window", "96h"],
      ["SQL workflows", "50+"],
    ],
    links: [],
  }),
  fromProject("w-aiv", "rtl-coverage-agents", 1320, -200),
  fromProject("w-verilog", "verilog-coder", 1360, 165),
  fromProject("w-freemoji", "freemoji", 940, 290),
  fromProject("w-appsage", "appsage", 1340, 535),

  // Path: newest first, zig-zagging down to the west.
  fromRole("r-waters", 0, -880, -160),
  fromRole("r-waters-intern", 1, -1250, -40),
  fromRole("r-neu", 2, -880, 80),
  fromRole("r-edlight", 3, -1250, 200),
  fromRole("r-impacter", 4, -880, 320),
  fromRole("r-hyperlab", 5, -1250, 440),

  at(20, 590, {
    id: "contact",
    kind: "contact" as const,
    cluster: "contact" as const,
    w: 460,
    h: 220,
    dw: 330,
    title: "Contact",
    email: profile.email,
    place: profile.location,
    links: [
      { label: "GitHub", href: profile.links.github },
      { label: "LinkedIn", href: profile.links.linkedin },
      { label: "Google Scholar", href: profile.links.scholar },
      { label: "Hugging Face", href: profile.links.huggingface },
      { label: "Medium", href: profile.links.medium },
      { label: "Résumé", href: profile.resume },
    ],
  }),
];

export const BY_ID = Object.fromEntries(OBJECTS.map((o) => [o.id, o])) as Record<string, Obj>;

export const CLUSTERS: { id: Exclude<ClusterId, "home">; label: string; n: string; x: number; y: number }[] = [
  { id: "numbers", label: "Numbers", n: "01", x: -820, y: -900 },
  { id: "work", label: "Work", n: "02", x: 720, y: -420 },
  { id: "path", label: "Path", n: "03", x: -1410, y: -300 },
  { id: "contact", label: "Contact", n: "04", x: -210, y: 430 },
];

/** Where each cluster's "centre of mass" is, for the nav and the "you are here" readout. */
export const CLUSTER_CENTRES = (() => {
  const out: Record<string, { x: number; y: number; x0: number; y0: number; x1: number; y1: number }> = {};
  for (const o of OBJECTS) {
    const b = (out[o.cluster] ??= { x: 0, y: 0, x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity });
    b.x0 = Math.min(b.x0, o.x);
    b.y0 = Math.min(b.y0, o.y);
    b.x1 = Math.max(b.x1, o.x + o.w);
    b.y1 = Math.max(b.y1, o.y + o.h);
  }
  for (const b of Object.values(out)) {
    b.x = (b.x0 + b.x1) / 2;
    b.y = (b.y0 + b.y1) / 2;
  }
  return out;
})();

export const BOUNDS = (() => {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const o of OBJECTS) {
    x0 = Math.min(x0, o.x);
    y0 = Math.min(y0, o.y);
    x1 = Math.max(x1, o.x + o.w);
    y1 = Math.max(y1, o.y + o.h);
  }
  return { x0, y0, x1, y1 };
})();

/** The career path line, oldest last; drawn behind the role cards. */
export const PATH = OBJECTS.filter((o) => o.kind === "role").map((o) => [o.x + o.w / 2, o.y + o.h / 2] as const);

/** Faint links from each number to the work it came from; they light up on hover. */
export const RELATIONS = OBJECTS.filter((o): o is NumberObj => o.kind === "number").map((n) => {
  const t = BY_ID[n.target];
  const a = [n.x + n.w / 2, n.y + n.h] as const;
  const b = [t.x + t.w / 2, t.y] as const;
  return { from: n.id, a, b };
});

export const SPEC = {
  palette: [
    ["Field", "#ecebe6", "the space itself"],
    ["Surface", "#fbfbf9", "objects"],
    ["Ink", "#131417", "type"],
    ["Graphite", "#62646b", "secondary type"],
    ["Hairline", "#d9d8d2", "rules, grid"],
    ["Persimmon", "#f2542d", "focus, the one accent"],
  ],
  fonts: [
    ["Funnel Display", "wordmark, titles, figures"],
    ["Funnel Sans", "everything you read"],
    ["Fragment Mono", "coordinates, labels, dates"],
  ],
  rules: [
    ["Drag", "pan, with inertia"],
    ["Wheel, pinch, + −", "zoom toward the pointer"],
    ["Shift + wheel", "pan sideways"],
    ["Arrows", "pan"],
    ["Tab", "next object, camera follows"],
    ["Click · Enter", "glide to it, open in place"],
    ["Esc · background", "close, zoom back out"],
    ["0", "everything at once"],
  ],
  motion: [
    ["Glide", "600–1100 ms, ease in-out, the camera lifts a little on long trips"],
    ["Coast", "inertia fades over ~300 ms; thrown past the edge, it eases back"],
    ["Zoom", "eases to target, ~90 ms"],
    ["Focus", "four corners close in on what you look at"],
    ["Detail", "far shows names and figures; closer shows the rest"],
  ],
} as const;
