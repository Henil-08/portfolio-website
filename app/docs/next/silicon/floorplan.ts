// The floorplan: every number on the die is computed here from content/projects.ts.
// Blocks are the five domains, area proportional to project count (squarified treemap).
// Cells are projects; featured ones weigh double inside their block. Nets are the tools that
// appear in two or more projects' stacks, routed as Manhattan combs between the cells.
import { DOMAINS, projects, type Domain, type Project } from "@/content/projects";

export type Rect = { x: number; y: number; w: number; h: number };
export type Pt = { x: number; y: number };

export const DIE: Rect = { x: 0, y: 0, w: 1000, h: 1000 };
const CORE: Rect = { x: 72, y: 72, w: 856, h: 856 };
const BLOCK_GAP = 18;
const CELL_GAP = 7;
const HEADER = 44;
const PAD = 10;

export const LETTER: Record<Domain, string> = { agents: "A", genai: "G", hardware: "H", vision: "V", ml: "M" };

// Die colours come from real die photomicrographs: thin-film interference blues and violets on the
// metal layers, gold bond pads, copper interconnect. Copper is the only warm signal on the die.
export const HUE: Record<Domain, string> = {
  agents: "#7d9cf4",
  genai: "#a78df0",
  hardware: "#e2bd62",
  vision: "#5fc1ad",
  ml: "#9eb2c9",
};
export const COPPER = "#e8844a";

export type Cell = {
  slug: string;
  project: Project;
  domain: Domain;
  rect: Rect;
  des: string;
  lines: string[];
  tag: string[];
  narrow: string[];
  pins: { net: string; at: Pt }[];
};

export type Block = { domain: Domain; label: string; rect: Rect; cells: Cell[] };
export type Net = { tech: string; slugs: string[]; d: string; vias: Pt[] };

function squarify(values: number[], r: Rect): Rect[] {
  const total = values.reduce((a, b) => a + b, 0);
  const order = values.map((v, i) => ({ i, a: (v / total) * r.w * r.h })).sort((p, q) => q.a - p.a || p.i - q.i);
  const out: Rect[] = new Array(values.length);
  let free = { ...r };
  type It = (typeof order)[number];
  const worst = (row: It[], side: number) => {
    const s = row.reduce((a, b) => a + b.a, 0);
    const mx = Math.max(...row.map((x) => x.a));
    const mn = Math.min(...row.map((x) => x.a));
    return Math.max((side * side * mx) / (s * s), (s * s) / (side * side * mn));
  };
  const place = (row: It[]) => {
    const s = row.reduce((a, b) => a + b.a, 0);
    if (free.w >= free.h) {
      const w = s / free.h;
      let y = free.y;
      for (const it of row) {
        const h = it.a / w;
        out[it.i] = { x: free.x, y, w, h };
        y += h;
      }
      free = { x: free.x + w, y: free.y, w: free.w - w, h: free.h };
    } else {
      const h = s / free.w;
      let x = free.x;
      for (const it of row) {
        const w = it.a / h;
        out[it.i] = { x, y: free.y, w, h };
        x += w;
      }
      free = { x: free.x, y: free.y + h, w: free.w, h: free.h - h };
    }
  };
  let row: It[] = [];
  for (const it of order) {
    const side = Math.min(free.w, free.h);
    if (!row.length || worst([...row, it], side) <= worst(row, side)) row.push(it);
    else {
      place(row);
      row = [it];
    }
  }
  if (row.length) place(row);
  return out;
}

const grow = (r: Rect, g: number): Rect => ({ x: r.x - g / 2, y: r.y - g / 2, w: r.w + g, h: r.h + g });
const shrink = (r: Rect, g: number): Rect => grow(r, -g);

/** Greedy word wrap for SVG labels, which cannot wrap themselves. */
export function wrap(text: string, max: number): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && (line + " " + word).length > max) {
      out.push(line);
      line = word;
    } else line = line ? line + " " + word : word;
  }
  if (line) out.push(line);
  return out;
}

// --- nets: tools shared by two or more projects ---
const usage = new Map<string, string[]>();
for (const p of projects) for (const t of p.stack) usage.set(t, [...(usage.get(t) ?? []), p.slug]);
const sharedTechs = [...usage.entries()]
  .filter(([, s]) => s.length > 1)
  .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));

// --- blocks and cells ---
const domains = DOMAINS.map((d) => ({ ...d, items: projects.filter((p) => p.domain === d.id) }))
  .filter((d) => d.items.length)
  .sort((a, b) => b.items.length - a.items.length);

const blockRects = squarify(
  domains.map((d) => d.items.length),
  grow(CORE, BLOCK_GAP),
).map((r) => shrink(r, BLOCK_GAP));

export const blocks: Block[] = domains.map((d, bi) => {
  const rect = blockRects[bi];
  const inner: Rect = { x: rect.x + PAD, y: rect.y + HEADER, w: rect.w - PAD * 2, h: rect.h - HEADER - PAD };
  const items = [...d.items].sort((a, b) => Number(!!b.featured) - Number(!!a.featured));
  const rects = squarify(
    items.map((p) => (p.featured ? 2 : 1)),
    grow(inner, CELL_GAP),
  ).map((r) => shrink(r, CELL_GAP));
  const cells = items.map((p, i): Cell => {
    const r = rects[i];
    const mine = sharedTechs.filter(([t]) => p.stack.includes(t)).map(([t]) => t);
    const pins = mine.map((net, k) => ({
      net,
      at: {
        x: r.x + 14 + ((r.w - 28) * (k + 0.5)) / mine.length,
        y: r.y + r.h * (0.6 + (0.28 * (k + 0.5)) / mine.length),
      },
    }));
    return { slug: p.slug, project: p, domain: d.id, rect: r, des: `${LETTER[d.id]}${i + 1}`, lines: wrap(p.name, 14), narrow: wrap(p.name, 8), tag: wrap(p.tagline, 26), pins };
  });
  return { domain: d.id, label: d.label, rect, cells };
});

export const cells: Cell[] = blocks.flatMap((b) => b.cells);
export const cellBySlug: Record<string, Cell> = Object.fromEntries(cells.map((c) => [c.slug, c]));
export const blockByDomain = Object.fromEntries(blocks.map((b) => [b.domain, b])) as Record<Domain, Block>;

const median = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b);
  return s[Math.floor((s.length - 1) / 2)];
};

export const nets: Net[] = sharedTechs.map(([tech, slugs], idx) => {
  const vias = slugs.map((s) => cellBySlug[s].pins.find((p) => p.net === tech)!.at);
  const xs = vias.map((v) => v.x);
  const ys = vias.map((v) => v.y);
  const spanX = Math.max(...xs) - Math.min(...xs);
  const spanY = Math.max(...ys) - Math.min(...ys);
  const jog = ((idx % 7) - 3) * 5;
  let d = "";
  if (spanX >= spanY) {
    const yt = median(ys) + jog;
    d = `M${Math.min(...xs)} ${yt}H${Math.max(...xs)}` + vias.map((v) => `M${v.x} ${v.y}V${yt}`).join("");
  } else {
    const xt = median(xs) + jog;
    d = `M${xt} ${Math.min(...ys)}V${Math.max(...ys)}` + vias.map((v) => `M${v.x} ${v.y}H${xt}`).join("");
  }
  return { tech, slugs, d, vias };
});

export const netByTech: Record<string, Net> = Object.fromEntries(nets.map((n) => [n.tech, n]));

/** For a project: each tool in its stack, and the other projects that share it. */
export function sharedWith(slug: string) {
  const p = cellBySlug[slug].project;
  return p.stack.map((tech) => ({ tech, others: (netByTech[tech]?.slugs ?? []).filter((s) => s !== slug) }));
}

export const hashFor = (c: Cell) => `#${c.domain}/${c.slug}`;
export const BASE = "/docs/next/silicon";
