// The attention engine behind direction A. Everything runs in the browser, no model and no network:
// every project, paper, patent and role becomes a small weighted document, the query is tokenised
// the same way, each query token scores every item with BM25, and a softmax with a temperature
// turns those scores into attention weights. Rows of the matrix are query tokens, columns are items.
import { DOMAINS, projects, type Project } from "@/content/projects";
import { experience } from "@/content/experience";
import { patents, publications } from "@/content/research";

export const BASE = "/docs/next/attention";

export type Kind = "project" | "paper" | "patent" | "role";

export type Item = {
  id: string;
  kind: Kind;
  title: string;
  /** short column label */
  label: string;
  group: string;
  href: string;
  project?: Project;
};

type Doc = {
  tf: Map<string, number>;
  len: number;
  /** stem -> surface words as they appear in the item's text */
  forms: Map<string, Map<string, number>>;
};

// ---------------------------------------------------------------- tokens

const STOP = new Set(
  "a an and are as at be by for from has have i in into is it its of on or that the this to with via what who how my me you your can do did does build built built made make using use used over per than then them they their was were will just also all any about which while where when been more most other some such only own same so too very ive i've show tell find".split(
    " ",
  ),
);

export function stem(w: string) {
  if (w.length > 4 && w.endsWith("ies")) return `${w.slice(0, -3)}y`;
  if (w.length > 5 && w.endsWith("ing")) return w.slice(0, -3);
  if (w.length > 4 && /(ches|shes|xes|sses)$/.test(w)) return w.slice(0, -2);
  if (w.length > 3 && w.endsWith("s") && !/(ss|us|is)$/.test(w)) return w.slice(0, -1);
  if (w.length > 4 && w.endsWith("ed")) return w.slice(0, -2);
  return w;
}

const WORD = /[A-Za-z0-9][A-Za-z0-9+#]*/g;

/** surface words of a text, in order */
export function words(text: string) {
  return text.match(WORD) ?? [];
}

export type QToken = { raw: string; key: string; partial: boolean };

/** Query tokens. The last token counts as partial while the user is still typing it. */
export function tokenize(q: string): QToken[] {
  const raw = words(q).filter((w) => !STOP.has(w.toLowerCase()));
  const typing = !/\s$/.test(q);
  const out: QToken[] = [];
  const seen = new Set<string>();
  raw.forEach((w, i) => {
    const key = stem(w.toLowerCase());
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ raw: w, key, partial: typing && i === raw.length - 1 });
  });
  return out.slice(0, 8);
}

// A small hand thesaurus so plain words reach the jargon in the write-ups. Keys and values are stems.
const ALIASES: Record<string, string[]> = {
  chip: ["rtl", "verilog", "systemverilog", "uvm", "verilator", "hardware", "dut"],
  hardware: ["rtl", "verilog", "systemverilog", "embedded", "stm32", "jetson"],
  silicon: ["rtl", "verilog", "systemverilog", "uvm"],
  vision: ["opencv", "cnn", "image", "camera", "detection", "track"],
  cv: ["opencv", "cnn", "image", "detection"],
  image: ["vision", "cnn", "opencv", "diffuser"],
  llm: ["gemini", "gemma", "llama", "qwen", "gpt", "claude", "language"],
  finetun: ["lora", "qlora", "fine", "tun"],
  finetune: ["lora", "qlora", "fine", "tun"],
  agent: ["agentic", "langgraph", "crewai"],
  agentic: ["agent", "langgraph"],
  rag: ["retrieval", "faiss", "embedding", "chromadb", "opensearch", "vector"],
  retrieval: ["rag", "faiss", "embedding"],
  search: ["retrieval", "rag", "semantic", "opensearch"],
  diffusion: ["flux", "diffuser"],
  eval: ["evaluation", "deepeval", "raga", "judge"],
  evaluation: ["eval", "deepeval", "raga", "judge"],
  serv: ["vllm", "mlx", "ollama", "ttft", "latency", "inference"],
  inference: ["vllm", "mlx", "ollama", "ttft", "latency"],
  latency: ["ttft", "p95", "p99"],
  robot: ["autonomous", "steering", "driving", "vehicle"],
  car: ["vehicle", "driving", "steering", "autonomous"],
  self: ["autonomous"],
  sql: ["database", "postgresql", "mysql", "sqlite"],
  database: ["sql", "postgresql", "mysql", "sqlite"],
  paper: ["ieee", "elsevier", "mlsys", "eai"],
  research: ["ieee", "elsevier", "mlsys", "eai", "researcher"],
  sport: ["athlete", "cricket", "ipl", "frisbee", "tennis"],
  gpu: ["h100", "h200", "a100", "cuda", "deepspeed"],
  edge: ["jetson", "embedded", "stm32", "raspberry"],
  speech: ["audio", "transcribe", "transcript"],
  recommend: ["recommender", "collaborative", "svd"],
  chatbot: ["chat", "conversational"],
  chat: ["chatbot", "conversational"],
};

// ---------------------------------------------------------------- corpus

const domainLabel = (id: string) => DOMAINS.find((d) => d.id === id)?.label ?? id;

function doc(fields: [string, number][]): Doc {
  const tf = new Map<string, number>();
  const forms = new Map<string, Map<string, number>>();
  let len = 0;
  for (const [text, w] of fields) {
    for (const surface of words(text)) {
      const lower = surface.toLowerCase();
      if (STOP.has(lower)) continue;
      const key = stem(lower);
      tf.set(key, (tf.get(key) ?? 0) + w);
      len += w;
      let f = forms.get(key);
      if (!f) forms.set(key, (f = new Map()));
      f.set(surface, (f.get(surface) ?? 0) + 1);
    }
  }
  return { tf, len, forms };
}

const DOMAIN_ORDER = DOMAINS.map((d) => d.id);

/** Items in matrix order: projects grouped by domain, then papers, patents and roles. */
export const items: Item[] = [];
const docs: Doc[] = [];

function add(item: Item, fields: [string, number][]) {
  items.push(item);
  docs.push(doc(fields));
}

for (const d of DOMAIN_ORDER) {
  for (const p of projects.filter((x) => x.domain === d)) {
    add(
      { id: `p:${p.slug}`, kind: "project", title: p.name, label: p.name, group: domainLabel(d), href: `${BASE}/${p.slug}`, project: p },
      [
        [p.name, 3],
        [p.tagline, 2],
        [p.stack.join(" "), 2],
        [p.points.join(" "), 1],
        [domainLabel(d), 1],
        [(p.specs ?? []).map(([k]) => k).join(" "), 1],
      ],
    );
  }
}
publications.forEach((p, i) =>
  add({ id: `pub:${i}`, kind: "paper", title: p.title, label: p.title, group: "Papers", href: `#pub-${i}` }, [
    [p.title, 3],
    [`${p.venue} paper publication research`, 1],
  ]),
);
patents.forEach((p, i) =>
  add({ id: `pat:${i}`, kind: "patent", title: p.title, label: p.title, group: "Patents", href: `#pat-${i}` }, [
    [p.title, 3],
    ["patent", 2],
  ]),
);
experience.forEach((r, i) =>
  add(
    { id: `role:${i}`, kind: "role", title: `${r.title}, ${r.company}`, label: `${r.company} · ${r.title}`, group: "Roles", href: `#role-${i}` },
    [
      [r.title, 2],
      [r.company, 2],
      [r.tags.join(" "), 2],
      [r.points.join(" "), 1],
    ],
  ),
);

const N = docs.length;
const avgLen = docs.reduce((s, d) => s + d.len, 0) / N;
const df = new Map<string, number>();
for (const d of docs) for (const k of d.tf.keys()) df.set(k, (df.get(k) ?? 0) + 1);
const vocab = [...df.keys()];
const idf = (k: string) => {
  const n = df.get(k) ?? 0;
  return Math.log(1 + (N - n + 0.5) / (n + 0.5));
};

const K1 = 1.2;
const B = 0.75;
function bm25(k: string, d: Doc) {
  const f = d.tf.get(k);
  if (!f) return 0;
  return (idf(k) * f * (K1 + 1)) / (f + K1 * (1 - B + (B * d.len) / avgLen));
}

// ---------------------------------------------------------------- scoring

export type Match = { term: string; via: "exact" | "alias" | "prefix"; forms: [string, number][] };

/** The terms a query token reaches, each with a weight. */
function expand(t: QToken): [string, number, Match["via"]][] {
  const out: [string, number, Match["via"]][] = [];
  if (df.has(t.key)) out.push([t.key, 1, "exact"]);
  if (t.partial && t.key.length >= 2) {
    const lower = t.raw.toLowerCase();
    for (const v of vocab) if (v !== t.key && v.startsWith(lower) && out.length < 24) out.push([v, 0.8, "prefix"]);
  }
  for (const a of ALIASES[t.key] ?? []) if (df.has(a) && a !== t.key) out.push([a, 0.5, "alias"]);
  return out;
}

/** score of one query token on one item: the exact hit plus the best partial and alias hits */
function scoreToken(terms: [string, number, Match["via"]][], d: Doc) {
  let exact = 0;
  let best = 0;
  for (const [k, w, via] of terms) {
    const s = w * bm25(k, d);
    if (via === "exact") exact = s;
    else best = Math.max(best, s);
  }
  return exact + best;
}

export function softmax(xs: number[], temp: number) {
  const t = Math.max(temp, 0.05);
  const m = Math.max(...xs);
  const e = xs.map((x) => Math.exp((x - m) / t));
  const z = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / z);
}

export type Attention = {
  tokens: QToken[];
  /** raw BM25 per token per item */
  scores: number[][];
  /** row softmax: attention of each token over every item */
  rows: number[][];
  /** softmax of the summed scores: one weight per item */
  weights: number[];
  /** index of the best item, or -1 when nothing matched */
  best: number;
  /** token row that carries the best item most */
  bestRow: number;
  matched: boolean;
};

export function attend(q: string, temp: number, subset?: number[]): Attention {
  const tokens = tokenize(q);
  const idx = subset ?? items.map((_, i) => i);
  const scores = tokens.map((t) => {
    const terms = expand(t);
    return idx.map((i) => scoreToken(terms, docs[i]));
  });
  const rows = scores.map((s) => softmax(s, temp));
  // the summed row uses the mean score per token, so the temperature means the same for short and long queries
  const sum = idx.map((_, j) => scores.reduce((a, s) => a + s[j], 0) / Math.max(1, tokens.length));
  const matched = sum.some((s) => s > 0);
  const weights = matched ? softmax(sum, temp) : idx.map(() => 0);
  let best = -1;
  if (matched) best = weights.indexOf(Math.max(...weights));
  let bestRow = -1;
  if (best >= 0) {
    let top = -1;
    scores.forEach((s, r) => {
      if (s[best] > top) {
        top = s[best];
        bestRow = r;
      }
    });
  }
  return { tokens, scores, rows, weights, best, bestRow, matched };
}

/** Which words in an item a query token hit, for the cell inspector. */
export function explain(t: QToken, itemIndex: number): Match[] {
  const d = docs[itemIndex];
  const out: Match[] = [];
  for (const [k, , via] of expand(t)) {
    const f = d.forms.get(k);
    if (f) out.push({ term: k, via, forms: [...f.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4) });
  }
  return out.slice(0, 5);
}

export const indexOf = (id: string) => items.findIndex((x) => x.id === id);

/** item indexes of the projects, in matrix order */
export const projectIdx = items.flatMap((x, i) => (x.kind === "project" ? [i] : []));

/** The work list's weights: the same summed scores, softmaxed over projects only. */
export function projectWeights(a: Attention, temp: number) {
  const n = Math.max(1, a.tokens.length);
  const sums = projectIdx.map((i) => a.scores.reduce((acc, s) => acc + s[i], 0) / n);
  const w = sums.some((x) => x > 0) ? softmax(sums, temp) : sums.map(() => 0);
  return new Map(projectIdx.map((i, j) => [i, w[j]]));
}

/** The other items one project attends to most: its own text as the query, itself left out. */
export function related(slug: string, n = 5) {
  const me = indexOf(`p:${slug}`);
  const p = projects.find((x) => x.slug === slug);
  if (me < 0 || !p) return [];
  const others = items.map((_, i) => i).filter((i) => i !== me && items[i].kind === "project");
  const q = `${p.stack.join(" ")} ${domainLabel(p.domain)} `;
  const a = attend(q, 0.7, others);
  return others
    .map((i, j) => ({ item: items[i], w: a.weights[j] }))
    .sort((x, y) => y.w - x.w)
    .slice(0, n);
}
