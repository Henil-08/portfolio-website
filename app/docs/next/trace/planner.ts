// A deterministic planner over content/. No model and no network: the question is matched to
// intents by keyword, each intent adds tool calls, the tools search the real content, and the
// answer is made only of lines quoted from what the tools returned.
import { experience } from "@/content/experience";
import { profile, stats, story } from "@/content/profile";
import { projects } from "@/content/projects";
import { patents, publications } from "@/content/research";
import { projectHref, roleId } from "./data";

export type Source = {
  id: string;
  quote: string; // verbatim from content/
  from: string; // where it came from, e.g. "Verilog Coder" or "Waters Corporation"
  meta?: string;
  href: string;
};

export type Line = { text: string; meta?: string; href?: string; sourceId?: string };

export type Step = {
  id: string;
  name: string;
  args: string; // shown as the input
  lines: Line[]; // shown as the output, streamed one by one
  sources: Source[];
  computeMs: number;
  start: number; // playback time, ms
  dur: number;
};

export type Quote = { n: number; source: Source; stepId: string };

export type Run = {
  question: string;
  steps: Step[]; // plan, tools, answer
  quotes: Quote[];
  total: number;
  computeMs: number;
};

/* ------------------------------------------------------------------ matching */

const STOP = new Set(
  "a an and any are as at be been but by can could did do does done for from has have he her him his how i if in into is it its me my of on or our out over she so than that the their them then there these they this to too up us was we were what when where which who whom why will with would you your about tell show give know get got much many most some use used using uses work worked working works built build building make made done ever any anything experience experienced henil gajjar he's his's really kind sort like want need please".split(
    " ",
  ),
);

export function tokenize(q: string) {
  const seen = new Set<string>();
  for (const w of q.toLowerCase().split(/[^a-z0-9+#.\-/]+/)) {
    const t = w.replace(/^[.\-/]+|[.\-/?]+$/g, "");
    if (t.length > 1 && !STOP.has(t)) seen.add(t);
  }
  return [...seen];
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function hits(text: string, terms: string[]) {
  const low = text.toLowerCase();
  let n = 0;
  for (const t of terms) if (new RegExp(`(^|[^a-z0-9])${esc(t)}`).test(low)) n++;
  return n;
}

/* ------------------------------------------------------------------ tools */

type Out = { lines: Line[]; sources: Source[]; found?: string[] };
type ToolName = "search_projects" | "get_experience" | "check_metrics" | "read_paper" | "read_story" | "get_contact";
type Args = { query?: string; projects?: string[] | "$prev"; current?: boolean; stats?: boolean };

function searchProjects({ query = "" }: Args): Out {
  const terms = tokenize(query);
  const ranked = projects
    .map((p, i) => {
      const hay = [p.name, p.tagline, p.stack.join(" "), p.points.join(" "), p.headline.label].join(" ");
      return { p, i, score: hits(hay, terms) };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || Number(!!b.p.featured) - Number(!!a.p.featured) || a.i - b.i)
    .slice(0, 4);
  const sources: Source[] = [];
  const lines: Line[] = ranked.map(({ p }) => {
    const best = [...p.points].sort((a, b) => hits(b, terms) - hits(a, terms))[0] ?? p.tagline;
    const src: Source = { id: `p:${p.slug}:${p.points.indexOf(best)}`, quote: best, from: p.name, href: projectHref(p) };
    sources.push(src);
    return { text: best, meta: `${p.name}  ·  ${p.headline.value} ${p.headline.label}`, href: projectHref(p), sourceId: src.id };
  });
  return { lines, sources, found: ranked.map((x) => x.p.slug) };
}

function getExperience({ query = "", current }: Args): Out {
  const terms = tokenize(query);
  const rows = experience.flatMap((r, ri) =>
    r.points.map((pt, pi) => ({ r, ri, pi, pt, score: current ? 1 : hits(`${pt} ${r.tags.join(" ")}`, terms) })),
  );
  const pick = rows
    .filter((x) => (current ? /present/i.test(x.r.dates) : x.score > 0))
    .sort((a, b) => b.score - a.score || a.ri - b.ri || a.pi - b.pi)
    .slice(0, 4);
  const sources: Source[] = [];
  const lines = pick.map(({ r, pi, pt }) => {
    const href = `/docs/next/trace#span-${roleId(r)}`;
    const src: Source = { id: `r:${roleId(r)}:${pi}`, quote: pt, from: r.company, meta: `${r.title}, ${r.dates}`, href };
    sources.push(src);
    return { text: pt, meta: `${r.company}  ·  ${r.title}  ·  ${r.dates}`, href, sourceId: src.id };
  });
  return { lines, sources };
}

function checkMetrics({ projects: slugs, stats: withStats }: Args, prev: string[]): Out {
  const lines: Line[] = [];
  const sources: Source[] = [];
  if (withStats) {
    for (const s of stats) {
      const src: Source = { id: `s:${s.label}`, quote: `${s.value} ${s.label}`, from: "Profile", href: "/docs/next/trace#proof" };
      sources.push(src);
      lines.push({ text: `${s.value} ${s.label}`, meta: "profile.stats", sourceId: src.id });
    }
  }
  const list = slugs === "$prev" ? prev : (slugs ?? []);
  for (const slug of list.slice(0, 4)) {
    const p = projects.find((x) => x.slug === slug);
    if (!p) continue;
    const src: Source = { id: `m:${p.slug}`, quote: `${p.headline.value} ${p.headline.label}`, from: p.name, href: projectHref(p) };
    sources.push(src);
    const specs = (p.specs ?? []).map(([k, v]) => `${k} ${v}`).join("  ·  ");
    lines.push({
      text: `${p.headline.value} ${p.headline.label}`,
      meta: specs ? `${p.name}  ·  ${specs}` : p.name,
      href: projectHref(p),
      sourceId: src.id,
    });
  }
  return { lines, sources };
}

function readPaper({ query = "" }: Args): Out {
  const terms = tokenize(query);
  const items = [
    ...publications.map((p, i) => ({ id: `pub:${i}`, quote: p.title, from: p.venue, meta: `${p.venue}  ·  ${p.date}` })),
    ...patents.map((p) => ({ id: `pat:${p.id}`, quote: p.title, from: `Patent ${p.id}`, meta: `Patent ${p.id}  ·  ${p.status}` })),
  ];
  const scored = terms.length ? items.filter((x) => hits(`${x.quote} ${x.meta}`, terms) > 0) : items;
  const pick = (scored.length ? scored : items).slice(0, 8);
  const sources = pick.map((x) => ({ id: x.id, quote: x.quote, from: x.from, meta: x.meta, href: "/docs/next/trace#proof" }));
  return { lines: pick.map((x) => ({ text: x.quote, meta: x.meta, href: "/docs/next/trace#proof", sourceId: x.id })), sources };
}

function readStory({ query = "" }: Args): Out {
  const terms = tokenize(query);
  const rows = story.flatMap((c) =>
    c.body.flatMap((para, pi) =>
      para
        .replace(/([.!?])\s+/g, "$1\u0000")
        .split("\u0000")
        .map((s, si) => ({ c, s, id: `st:${c.lap}:${pi}:${si}`, score: hits(s, terms) })),
    ),
  );
  const pick = rows
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  const sources = pick.map((x) => ({ id: x.id, quote: x.s, from: `${x.c.place}, ${x.c.years}`, href: "/docs/next/trace#career" }));
  return {
    lines: pick.map((x) => ({
      text: x.s,
      meta: `story  ·  ${x.c.place}  ·  ${x.c.years}`,
      href: "/docs/next/trace#career",
      sourceId: x.id,
    })),
    sources,
  };
}

function getContact(): Out {
  const items: [string, string, string][] = [
    ["Email", profile.email, `mailto:${profile.email}`],
    ["LinkedIn", profile.links.linkedin, profile.links.linkedin],
    ["GitHub", profile.links.github, profile.links.github],
    ["Resume", profile.resume, profile.resume],
  ];
  const sources = items.map(([k, v, href]) => ({ id: `c:${k}`, quote: v, from: k, href }));
  return { lines: items.map(([k, v, href]) => ({ text: v, meta: k, href, sourceId: `c:${k}` })), sources };
}

const TOOLS: Record<ToolName, (a: Args, prev: string[]) => Out> = {
  search_projects: (a) => searchProjects(a),
  get_experience: (a) => getExperience(a),
  check_metrics: checkMetrics,
  read_paper: (a) => readPaper(a),
  read_story: (a) => readStory(a),
  get_contact: () => getContact(),
};

/* ------------------------------------------------------------------ intents */

type Call = { tool: ToolName; args: Args };
type Intent = { id: string; match: RegExp; calls: Call[] };

const INTENTS: Intent[] = [
  {
    id: "agents",
    match: /\b(agents?|agentic|langgraph|mcp|crewai|tool use|multi-agent|production|shipped)\b/,
    calls: [
      { tool: "get_experience", args: { query: "agentic agent MCP LangGraph sub-agent" } },
      { tool: "search_projects", args: { query: "agents agent LangGraph MCP" } },
      { tool: "check_metrics", args: { projects: "$prev" } },
    ],
  },
  {
    id: "rag",
    match: /\b(rag|retrieval|retriev\w*|vector|embeddings?|search engine|chunks?)\b/,
    calls: [
      { tool: "get_experience", args: { query: "RAG retrieval OpenSearch ChromaDB vector chunks" } },
      { tool: "search_projects", args: { query: "RAG FAISS retrieval hybrid" } },
      { tool: "check_metrics", args: { projects: "$prev" } },
    ],
  },
  {
    id: "finetune",
    match: /\b(fine[- ]?tun\w*|lora|qlora|train\w*|finetun\w*|quantiz\w*|deepspeed|gpus?)\b/,
    calls: [
      { tool: "search_projects", args: { query: "fine-tuned LoRA QLoRA DeepSpeed" } },
      { tool: "check_metrics", args: { projects: "$prev" } },
      { tool: "get_experience", args: { query: "fine-tuned distributed training GPUs" } },
    ],
  },
  {
    id: "eval",
    match: /\b(eval\w*|ragas|deepeval|judge|hallucinat\w*|faithful\w*|test\w*|quality|benchmark\w*)\b/,
    calls: [
      { tool: "get_experience", args: { query: "evaluation RAGAS LLM-as-a-judge faithfulness hallucinations synthetic" } },
      { tool: "search_projects", args: { query: "evaluated DeepEval mutation pass@1 VerilogEval" } },
    ],
  },
  {
    id: "latency",
    match: /\b(fast\w*|latency|ttft|speed\w*|perf\w*|scale|scal\w*|throughput|p95|p99|quick)\b/,
    calls: [
      { tool: "get_experience", args: { query: "TTFT latency p95 cut" } },
      { tool: "search_projects", args: { query: "TTFT latency p95 p99 faster" } },
      { tool: "check_metrics", args: { projects: "$prev" } },
    ],
  },
  {
    id: "research",
    match: /\b(papers?|publish\w*|publication\w*|research\w*|patents?|cit\w*|mlsys|ieee|academic)\b/,
    calls: [
      { tool: "read_paper", args: {} },
      { tool: "check_metrics", args: { stats: true } },
    ],
  },
  {
    id: "hardware",
    match: /\b(hardware|verilog|rtl|chips?|silicon|fpga|embedded|jetson|edge|electronics|circuits?)\b/,
    calls: [
      { tool: "search_projects", args: { query: "Verilog SystemVerilog RTL Jetson STM32 embedded" } },
      { tool: "check_metrics", args: { projects: "$prev" } },
      { tool: "read_paper", args: { query: "electric low voltage home automation" } },
    ],
  },
  {
    id: "vision",
    match: /\b(vision|images?|cnn|cameras?|opencv|detect\w*|self-driving|autonomous|imaging)\b/,
    calls: [
      { tool: "search_projects", args: { query: "OpenCV CNN vision detection image" } },
      { tool: "check_metrics", args: { projects: "$prev" } },
    ],
  },
  {
    id: "lead",
    match: /\b(lead\w*|led|team\w*|mentor\w*|teach\w*|manag\w*|captain\w*|ta)\b/,
    calls: [
      { tool: "get_experience", args: { query: "led mentored TA team students" } },
      { tool: "read_story", args: { query: "captaining mentor team students" } },
    ],
  },
  {
    id: "current",
    match: /\b(now|current\w*|today|waters|these days|right now|job)\b/,
    calls: [{ tool: "get_experience", args: { current: true } }],
  },
  {
    id: "origin",
    match: /\b(start\w*|began|begin|hooked|why|story|background|journey|first)\b/,
    calls: [{ tool: "read_story", args: { query: "hooked learned trained found accident first" } }],
  },
  {
    id: "contact",
    match: /\b(contact|email|reach|hire|hiring|resume|cv|linkedin|available|talk)\b/,
    calls: [{ tool: "get_contact", args: {} }],
  },
];

/* ------------------------------------------------------------------ run */

const ms = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

function fmtArgs(a: Args, resolved?: string[] | string) {
  const parts: string[] = [];
  if (a.query) parts.push(`query: "${a.query}"`);
  if (a.current) parts.push("current: true");
  if (a.stats) parts.push("source: profile.stats");
  if (a.projects === "$prev")
    parts.push(typeof resolved === "string" ? `projects: ${resolved}` : `projects: [${(resolved ?? []).map((s) => `"${s}"`).join(", ")}]`);
  else if (a.projects) parts.push(`projects: [${a.projects.map((s) => `"${s}"`).join(", ")}]`);
  return parts.length ? `{ ${parts.join(", ")} }` : "{}";
}

export function plan(question: string): Run {
  const t0 = ms();
  const low = ` ${question.toLowerCase()} `;
  const matched = INTENTS.map((it) => ({ it, m: low.match(it.match)?.[0] })).filter((x) => x.m);

  const calls: Call[] = [];
  const key = (c: Call) => `${c.tool}:${JSON.stringify(c.args)}`;
  for (const { it } of matched) for (const c of it.calls) if (!calls.some((x) => key(x) === key(c))) calls.push(c);
  const fallback = !calls.length;
  if (fallback) {
    const q = tokenize(question).join(" ");
    calls.push(
      { tool: "search_projects", args: { query: q } },
      { tool: "get_experience", args: { query: q } },
      { tool: "read_story", args: { query: q } },
    );
  }
  const chosen = calls.slice(0, 4);

  const planLines: Line[] = [
    fallback
      ? { text: `no intent matched, searching the words: ${tokenize(question).join(", ") || "none"}`, meta: "route" }
      : { text: matched.map((x) => `${x.it.id} ← "${x.m!.trim()}"`).join("   "), meta: "intents" },
    ...chosen.map((c, i) => {
      const from = chosen
        .slice(0, i)
        .map((x) => x.tool)
        .lastIndexOf("search_projects");
      const ref = from >= 0 ? `found by call ${from + 1}` : "[]";
      return { text: `${c.tool} ${fmtArgs(c.args, ref)}`, meta: `call ${i + 1}` };
    }),
    { text: "answer: quote only, cite every line", meta: `call ${chosen.length + 1}` },
  ];
  const planMs = ms() - t0;

  const steps: Step[] = [];
  let t = 0;
  const GAP = 140;
  const push = (s: Omit<Step, "start" | "dur">, dur: number) => {
    steps.push({ ...s, start: t, dur });
    t += dur + GAP;
  };
  push({ id: "s0", name: "plan", args: `{ question: "${question}" }`, lines: planLines, sources: [], computeMs: planMs }, 760);

  let prev: string[] = [];
  chosen.forEach((c, i) => {
    const a = ms();
    const out = TOOLS[c.tool](c.args, prev);
    const took = ms() - a;
    const args = fmtArgs(c.args, prev);
    if (out.found) prev = out.found;
    const lines = out.lines.length ? out.lines : [{ text: "no records matched", meta: "empty" }];
    push({ id: `s${i + 1}`, name: c.tool, args, lines, sources: out.sources, computeMs: took }, Math.min(520 + lines.length * 170, 1500));
  });

  // Answer: take quotes round-robin from each tool so one tool can't drown the rest, max 6.
  const pools = steps.slice(1).map((s) => s.sources.map((src) => ({ src, stepId: s.id })));
  const quotes: Quote[] = [];
  const seen = new Set<string>();
  for (let round = 0; quotes.length < 6 && pools.some((p) => p.length > round); round++) {
    for (const p of pools) {
      const x = p[round];
      if (!x || quotes.length >= 6) continue;
      const k = x.src.quote.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      quotes.push({ n: quotes.length + 1, source: x.src, stepId: x.stepId });
    }
  }
  const ansId = `s${steps.length}`;
  push(
    {
      id: ansId,
      name: "answer",
      args: `{ sources: ${steps.slice(1).reduce((n, s) => n + s.sources.length, 0)}, quote_only: true }`,
      lines: quotes.map((q) => ({ text: q.source.quote, meta: `[${q.n}] ${q.source.from}`, sourceId: q.source.id })),
      sources: [],
      computeMs: 0,
    },
    Math.max(500, 320 + quotes.length * 300),
  );

  return {
    question,
    steps,
    quotes,
    total: t - GAP,
    computeMs: steps.reduce((n, s) => n + s.computeMs, 0),
  };
}

/** The playback schedule: when each span starts, each output line lands and each span ends. */
export type Ev = { t: number; step: number; type: "start" | "line" | "end" };
export function schedule(run: Run): Ev[] {
  const ev: Ev[] = [];
  run.steps.forEach((s, i) => {
    ev.push({ t: s.start, step: i, type: "start" });
    const n = s.lines.length;
    const lead = Math.min(240, s.dur * 0.25);
    s.lines.forEach((_, k) => ev.push({ t: s.start + lead + ((s.dur - lead - 60) * (k + 1)) / (n + 1), step: i, type: "line" }));
    ev.push({ t: s.start + s.dur, step: i, type: "end" });
  });
  return ev.sort((a, b) => a.t - b.t);
}
