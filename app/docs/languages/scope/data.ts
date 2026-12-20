// Content used by the components and templates. Facts only, all from content/*.ts.
export const LINE = "I build AI that works in the real world.";
export const ROLE = "AI/ML Software Engineer";

/** A trace drawn from a real number: a step for before → after, pulses for n of n, clock cycles for years. */
export type Trace = { kind: "step"; from: number; to: number } | { kind: "pulses"; n: number; of: number } | { kind: "clock"; n: number; open?: boolean };

export type Reading = { label: string; num: number; dec?: number; unit?: string; note: string; trace?: Trace };

export const STATS: Reading[] = [
  { label: "Industry", num: 4, unit: "+ yrs", note: "years in industry", trace: { kind: "clock", n: 4, open: true } },
  { label: "SAP migration", num: 11, unit: "h", note: "from 50h, with agents", trace: { kind: "step", from: 50, to: 11 } },
  { label: "Planted bugs", num: 10, unit: "/10", note: "caught in mutation tests", trace: { kind: "pulses", n: 10, of: 10 } },
  { label: "pass@1", num: 44.9, dec: 1, unit: "%", note: "from 17.3%", trace: { kind: "step", from: 17.3, to: 44.9 } },
];

export const WORK: { name: string; line: string; read: Reading; tags: string[]; area: string }[] = [
  {
    name: "AI in Verification",
    line: "Seven agents that write and run chip tests",
    read: { label: "Planted bugs", num: 10, unit: "/10", note: "caught", trace: { kind: "pulses", n: 10, of: 10 } },
    tags: ["LangGraph", "UVM", "MCP"],
    area: "AI for hardware",
  },
  {
    name: "Verilog Coder",
    line: "Small models that write better Verilog than big ones",
    read: { label: "pass@1", num: 44.9, dec: 1, unit: "%", note: "from 17.3%", trace: { kind: "step", from: 17.3, to: 44.9 } },
    tags: ["LoRA", "vLLM", "MLX"],
    area: "Fine-tuning",
  },
  {
    name: "Freemoji",
    line: "Apple's Genmoji, but for WhatsApp",
    read: { label: "Inference", num: 40, unit: "%", note: "faster", trace: { kind: "step", from: 100, to: 140 } },
    tags: ["Diffusion", "LoRA"],
    area: "Fine-tuning",
  },
];

/** Years on the timing diagram. `end` is exclusive; open means still running. */
export const ROLES_TIMELINE = [
  { when: "2022 — 23", from: 2022, to: 2024, what: "Founding ML Engineer", where: "Hyperlab", result: "Shark Tank India, funded" },
  { when: "2025", from: 2025, to: 2026, what: "GenAI and ML Intern", where: "Waters", result: "LLM eval framework, SME review time −50%" },
  { when: "2026 —", from: 2026, to: 2027, open: true, what: "AI/ML Software Engineer", where: "Waters", result: "SAP migration 50h → 11h with agents" },
];

export const CONTACT = { email: "henil.gajjar2102@gmail.com", linkedin: "linkedin.com/in/henilgajjar", github: "github.com/Henil-08" };
