// The agent's brain: a small local intent matcher over content/*.ts. No API, no model. Every
// answer is a template filled with facts that already live in the content files; when nothing
// matches, it says so and offers prompts instead of guessing.
import { profile, stats, story, offTrack } from "@/content/profile";
import { projects, type Project } from "@/content/projects";
import { experience, education } from "@/content/experience";
import { publications, patents, toolbox } from "@/content/research";

export type Card = {
  key: string;
  name: string;
  tagline: string;
  value: string;
  label: string;
  stack: string[];
  ask: string;
};
export type Num = { value: string; label: string; ask?: string };
export type Row = { a: string; b: string; c?: string; more?: string[] };
export type LinkItem = { label: string; href: string; note: string };

export type Block =
  | { kind: "cards"; items: Card[] }
  | { kind: "numbers"; items: Num[] }
  | { kind: "focus"; items: { title: string; body: string; ask: string }[] }
  | { kind: "rows"; title?: string; items: Row[] }
  | { kind: "links"; items: LinkItem[] }
  | { kind: "specs"; rows: [string, string][] }
  | { kind: "points"; items: string[] }
  | { kind: "tags"; groups: { group: string; items: string[] }[] };

export type Answer = {
  intent: string;
  /** short label for the contents rail */
  topic: string;
  /** which content files the answer was read from (shown as the agent's trace) */
  sources: string[];
  lead: string;
  blocks: Block[];
  follow: string[];
};

export const PROMPTS = ["What do you build?", "Show me your best project", "Numbers?", "Where have you worked?", "Résumé"];

const bySlug = (slug: string) => projects.find((p) => p.slug === slug) as Project;
const FLAGSHIP = ["rtl-coverage-agents", "verilog-coder", "freemoji", "appsage"].map(bySlug);
const waters = experience[0];
const watersIntern = experience[1];

const card = (p: Project): Card => ({
  key: p.slug,
  name: p.name,
  tagline: p.tagline,
  value: p.headline.value,
  label: p.headline.label,
  stack: p.stack.slice(0, 4),
  ask: `Tell me about ${p.name}`,
});

const WATERS_CARD: Card = {
  key: "waters",
  name: "Migration agents at Waters",
  tagline: "An agentic framework for the company-wide S/4HANA migration",
  value: "50h → 11h",
  label: "SQL updates and validation",
  stack: waters.tags.slice(0, 4),
  ask: "Tell me about your work at Waters",
};

const HEADLINE: Num[] = [
  { value: "50h → 11h", label: "SQL validation in our SAP migration, done with agents", ask: "Tell me about your work at Waters" },
  { value: "10/10", label: "planted bugs caught by AI-written chip tests", ask: "Tell me about AI in Verification" },
  { value: "17.3 → 44.9%", label: "pass@1 on Verilog after fine-tuning", ask: "Tell me about Verilog Coder" },
  { value: "+40%", label: "inference speed on Freemoji", ask: "Tell me about Freemoji" },
  { value: "4+", label: "years in industry", ask: "Where have you worked?" },
];

const LINKS = {
  resume: { label: "Résumé", href: profile.resume, note: "Google Drive · PDF" },
  email: { label: "Email", href: `mailto:${profile.email}`, note: profile.email },
  linkedin: { label: "LinkedIn", href: profile.links.linkedin, note: "linkedin.com/in/henilgajjar" },
  github: { label: "GitHub", href: profile.links.github, note: "github.com/Henil-08" },
  scholar: { label: "Google Scholar", href: profile.links.scholar, note: "Papers and citations" },
  huggingface: { label: "Hugging Face", href: profile.links.huggingface, note: "Models" },
  medium: { label: "Medium", href: profile.links.medium, note: "Write-ups" },
};

type Intent = { id: string; words: [string, number][]; answer: () => Answer };

const projectAnswer = (p: Project): Answer => {
  const blocks: Block[] = [];
  if (p.specs?.length) blocks.push({ kind: "specs", rows: p.specs });
  else blocks.push({ kind: "numbers", items: [{ value: p.headline.value, label: p.headline.label }] });
  blocks.push({ kind: "points", items: p.points });
  blocks.push({ kind: "tags", groups: [{ group: "Built with", items: p.stack }] });
  if (p.links.length) blocks.push({ kind: "links", items: p.links.map((l) => ({ label: l.label, href: l.href, note: l.href.replace(/^https?:\/\//, "").slice(0, 42) })) });
  const others = FLAGSHIP.filter((f) => f.slug !== p.slug).slice(0, 2);
  return {
    intent: `project:${p.slug}`,
    topic: p.name,
    sources: ["projects.ts"],
    lead: `${p.name}. ${p.tagline}.`,
    blocks,
    follow: [...others.map((o) => `Tell me about ${o.name}`), "Numbers?"],
  };
};

// Extra words people use for a project beyond its name.
const ALIASES: Record<string, string[]> = {
  "rtl-coverage-agents": ["verification", "uvm", "rtl", "chip", "chips", "systemverilog", "testbench", "coverage"],
  "verilog-coder": ["verilog", "coder", "fine tune", "fine tuned", "fine tuning", "finetune", "qwen", "pass 1", "pass at 1"],
  freemoji: ["freemoji", "emoji", "emojis", "genmoji", "flux", "whatsapp", "diffusion", "image model"],
  appsage: ["appsage", "appsageai", "gemini", "resume analyzer"],
  verta: ["verta", "shopping"],
  "self-driving": ["solar", "self driving", "autonomous", "jetson", "cones"],
  "ipl-fantasy": ["ipl", "fantasy", "gemma"],
};

const INTENTS: Intent[] = [
  {
    id: "build",
    words: [["build", 3], ["do you do", 3], ["what do you do", 4], ["work on", 2], ["focus", 2], ["specialty", 2], ["specialize", 2], ["good at", 2], ["ai engineer", 2], ["agents", 1], ["pitch", 2]],
    answer: () => ({
      intent: "build",
      topic: "What I build",
      sources: ["profile.ts", "experience.ts", "projects.ts"],
      lead: "These days it mostly means giving models the context and tools they need to actually be useful. Here's where that shows up.",
      blocks: [
        {
          kind: "focus",
          items: [
            { title: "Agents in production", body: "At Waters I build agents that do real work, like the SQL side of our S/4HANA migration.", ask: "Tell me about your work at Waters" },
            { title: "Fine-tuned models", body: "Small models trained hard on one job. My Verilog model beats a base model nine times its size.", ask: "Tell me about Verilog Coder" },
            { title: "LLM evaluation", body: "I built the evaluation framework for an AI search engine at Waters, with RAGAS and LLM-as-a-judge.", ask: "Where have you worked?" },
            { title: "AI for chip verification", body: "Seven agents that plan, write and run tests for chip designs.", ask: "Tell me about AI in Verification" },
          ],
        },
      ],
      follow: ["Show me your best project", "Numbers?", "Where have you worked?"],
    }),
  },
  {
    id: "projects",
    words: [["project", 3], ["projects", 3], ["best", 2], ["portfolio", 2], ["built", 2], ["show me", 1], ["work samples", 2], ["favorite", 2], ["favourite", 2], ["proud", 2]],
    answer: () => ({
      intent: "projects",
      topic: "Best projects",
      sources: ["projects.ts", "experience.ts"],
      lead: "These are the ones I'd show first. Tap any of them for the details.",
      blocks: [{ kind: "cards", items: [card(FLAGSHIP[0]), WATERS_CARD, card(FLAGSHIP[1]), card(FLAGSHIP[2]), card(FLAGSHIP[3])] }],
      follow: ["Numbers?", "What else have you built?", "Where have you worked?"],
    }),
  },
  {
    id: "more",
    words: [["else", 3], ["other projects", 4], ["all projects", 4], ["more projects", 4], ["side projects", 4]],
    answer: () => ({
      intent: "more",
      topic: "Everything else",
      sources: ["projects.ts"],
      lead: "The rest of what I've built, from agents to a car that steers itself.",
      blocks: [
        {
          kind: "rows",
          items: projects
            .filter((p) => !FLAGSHIP.includes(p))
            .slice(0, 9)
            .map((p) => ({ a: p.headline.value, b: p.name, c: p.tagline, more: p.points.slice(0, 2) })),
        },
      ],
      follow: ["Show me your best project", "What do you use?"],
    }),
  },
  {
    id: "numbers",
    words: [["number", 3], ["numbers", 3], ["stats", 3], ["metrics", 3], ["impact", 3], ["results", 2], ["results?", 2], ["how good", 2]],
    answer: () => ({
      intent: "numbers",
      topic: "The numbers",
      sources: ["experience.ts", "projects.ts", "profile.ts"],
      lead: "The numbers I'd point to first. Tap one to see where it came from.",
      blocks: [{ kind: "numbers", items: HEADLINE }],
      follow: ["Papers and patents?", "Show me your best project"],
    }),
  },
  {
    id: "experience",
    words: [["worked", 3], ["work history", 4], ["experience", 3], ["career", 3], ["jobs", 3], ["job", 2], ["companies", 3], ["employer", 2], ["internship", 2], ["internships", 2]],
    answer: () => ({
      intent: "experience",
      topic: "Where I've worked",
      sources: ["experience.ts"],
      lead: `${stats[0].value} ${stats[0].label}, from a founding team on Shark Tank India to agents inside a big company. Tap a role to open it.`,
      blocks: [
        {
          kind: "rows",
          items: experience.slice(0, 6).map((r) => ({ a: r.dates.replace(" – ", " to "), b: r.company, c: r.title, more: r.points.slice(0, 3) })),
        },
      ],
      follow: ["Tell me about your work at Waters", "Where did you study?", "Résumé"],
    }),
  },
  {
    id: "waters",
    words: [["waters", 5], ["sap", 3], ["s 4hana", 4], ["migration", 3], ["current job", 4], ["right now", 2], ["currently", 2], ["day job", 4]],
    answer: () => ({
      intent: "waters",
      topic: "Waters",
      sources: ["profile.ts", "experience.ts"],
      lead: "Waters brought me back full time in January 2026. I build agents that do real work there.",
      blocks: [
        {
          kind: "numbers",
          items: [
            { value: "50h → 11h", label: "SQL updates and validation in the S/4HANA migration" },
            { value: "5+ days", label: "saved per customer by the onboarding agents" },
            { value: "50+", label: "SQL workflows with self-healing retries" },
            { value: "20M+", label: "B2B records behind real-time dashboards" },
          ],
        },
        { kind: "points", items: waters.points.slice(1, 4) },
        { kind: "rows", title: "Before full time", items: [{ a: watersIntern.dates.replace(" – ", " to "), b: watersIntern.title, c: "Built the LLM evaluation framework for an AI search engine", more: watersIntern.points.slice(1, 4) }] },
      ],
      follow: ["Show me your best project", "What do you use?"],
    }),
  },
  {
    id: "resume",
    words: [["resume", 5], ["cv", 5], ["pdf", 2], ["download", 2]],
    answer: () => ({
      intent: "resume",
      topic: "Résumé",
      sources: ["profile.ts"],
      lead: "Here's my résumé. It opens in Google Drive in a new tab.",
      blocks: [{ kind: "links", items: [LINKS.resume, LINKS.email, LINKS.linkedin, LINKS.github] }],
      follow: ["Where have you worked?", "Numbers?"],
    }),
  },
  {
    id: "contact",
    words: [["contact", 4], ["email", 4], ["mail", 3], ["reach", 3], ["hire", 3], ["hiring", 3], ["talk to you", 3], ["linkedin", 4], ["github", 4], ["socials", 3], ["links", 3]],
    answer: () => ({
      intent: "contact",
      topic: "Contact",
      sources: ["profile.ts"],
      lead: "Email is the best way to reach me. Everything else is below.",
      blocks: [{ kind: "links", items: [LINKS.email, LINKS.linkedin, LINKS.github, LINKS.scholar, LINKS.huggingface, LINKS.medium] }],
      follow: ["Résumé", "Show me your best project"],
    }),
  },
  {
    id: "research",
    words: [["research", 4], ["paper", 4], ["papers", 4], ["publication", 4], ["publications", 4], ["patent", 4], ["patents", 4], ["citations", 3], ["mlsys", 4], ["ieee", 3]],
    answer: () => ({
      intent: "research",
      topic: "Papers and patents",
      sources: ["research.ts", "profile.ts"],
      lead: "I write things up when they're worth it. Here are my papers and patents.",
      blocks: [
        { kind: "numbers", items: stats.slice(2).map((s) => ({ value: s.value, label: s.label })) },
        { kind: "rows", title: "Patents", items: patents.map((p) => ({ a: p.status, b: p.title, c: p.id })) },
        { kind: "rows", title: "Papers", items: publications.map((p) => ({ a: p.date, b: p.title, c: p.venue })) },
      ],
      follow: ["What do you build?", "Contact"],
    }),
  },
  {
    id: "stack",
    words: [["stack", 4], ["tools", 4], ["toolbox", 4], ["skills", 4], ["languages", 3], ["frameworks", 3], ["tech", 2], ["use", 2], ["python", 3], ["langgraph", 3], ["claude code", 3]],
    answer: () => ({
      intent: "stack",
      topic: "Toolbox",
      sources: ["research.ts"],
      lead: `Claude Code, Cursor and MCP every day. The rest depends on the job.`,
      blocks: [{ kind: "tags", groups: toolbox.map((g) => ({ group: g.group, items: [...g.items] })) }],
      follow: ["Show me your best project", "Where have you worked?"],
    }),
  },
  {
    id: "education",
    words: [["study", 4], ["studied", 4], ["school", 4], ["education", 4], ["degree", 4], ["university", 4], ["college", 3], ["northeastern", 4], ["nirma", 4], ["gpa", 4], ["masters", 4]],
    answer: () => ({
      intent: "education",
      topic: "Education",
      sources: ["experience.ts"],
      lead: "An MS in Data Science at Northeastern, and before that Electronics and Communication at Nirma.",
      blocks: [{ kind: "rows", items: education.map((e) => ({ a: e.dates.replace(" – ", " to "), b: e.school, c: `${e.degree} · ${e.detail}` })) }],
      follow: ["Where have you worked?", "Papers and patents?"],
    }),
  },
  {
    id: "about",
    words: [["about you", 4], ["who are you", 4], ["who is henil", 5], ["yourself", 4], ["story", 4], ["background", 4], ["journey", 3], ["how did you start", 4], ["start", 1]],
    answer: () => ({
      intent: "about",
      topic: "My story",
      sources: ["profile.ts"],
      lead: "I'm the first in my family to get a college degree. ML found me by accident, through a solar car that had to drive itself.",
      blocks: [{ kind: "rows", items: story.map((s) => ({ a: s.years, b: s.place, c: s.title, more: [s.body[0]] })) }],
      follow: ["What do you build?", "Outside work?"],
    }),
  },
  {
    id: "offtrack",
    words: [["hobbies", 4], ["hobby", 4], ["outside work", 5], ["fun", 3], ["free time", 4], ["f1", 4], ["formula", 4], ["cricket", 4], ["football", 4], ["gadgets", 3]],
    answer: () => ({
      intent: "offtrack",
      topic: "Outside work",
      sources: ["profile.ts"],
      lead: "Sunday mornings are for race starts. The rest of the week, a lot of sport and new tech.",
      blocks: [{ kind: "rows", items: offTrack.map((o) => ({ a: "", b: o.title, c: o.body })) }],
      follow: ["What do you build?", "Contact"],
    }),
  },
  {
    id: "hello",
    words: [["hi", 3], ["hello", 3], ["hey", 3], ["yo", 2], ["sup", 2]],
    answer: () => ({
      intent: "hello",
      topic: "Hello",
      sources: [],
      lead: "Hi, I'm Henil. Ask me about what I build, my projects or the numbers behind them.",
      blocks: [],
      follow: PROMPTS.slice(0, 3),
    }),
  },
];

const norm = (s: string) =>
  ` ${s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()} `;

const has = (q: string, w: string) => q.includes(` ${norm(w).trim()} `);

const projectHit = (q: string): Project | null => {
  let best: Project | null = null;
  let score = 0;
  for (const p of projects) {
    let s = 0;
    if (has(q, p.name)) s += 6;
    if (has(q, p.slug.replace(/-/g, " "))) s += 5;
    for (const a of ALIASES[p.slug] ?? []) if (has(q, a)) s += 4;
    if (s > score) {
      score = s;
      best = p;
    }
  }
  return best;
};

/** Which intent a question would hit, for the live hint in the composer. */
export function peek(raw: string): string | null {
  const q = norm(raw);
  if (q.trim().length < 2) return null;
  const p = projectHit(q);
  if (p) return p.name;
  const hit = best(q);
  return hit ? hit.answer().topic : null;
}

function best(q: string): Intent | null {
  let top: Intent | null = null;
  let score = 0;
  for (const it of INTENTS) {
    let s = 0;
    for (const [w, n] of it.words) if (has(q, w)) s += n;
    if (s > score) {
      score = s;
      top = it;
    }
  }
  return top;
}

export function answer(raw: string): Answer {
  const q = norm(raw);
  const p = projectHit(q);
  // A project name beats a generic word ("Tell me about your best project, Freemoji").
  if (p) return projectAnswer(p);
  const hit = best(q);
  if (hit) return hit.answer();
  return {
    intent: "none",
    topic: "No match",
    sources: [],
    lead: "I don't have anything written about that, and I'd rather not guess. Try one of these.",
    blocks: [],
    follow: PROMPTS,
  };
}
