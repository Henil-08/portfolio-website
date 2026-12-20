// Content used by the components and templates. Facts only, all from content/*.ts.
export const LINE = "I build AI that works in the real world.";
export const ROLE = "AI/ML Software Engineer";

/** Figures with their sources. `src` becomes a footnote. */
export const STATS = [
  { value: "4+", label: "years in industry" },
  { value: "50h→11h", label: "SAP migration, with agents", src: "S/4HANA migration at Waters, inside a 96h window" },
  { value: "10/10", label: "planted bugs caught", src: "Mutation testing: stuck-at, inversion, swap, off-by-one" },
  { value: "44.9%", label: "pass@1, from 17.3%", src: "VerilogEval, after 19 fine-tuning runs" },
];

export const WORK = [
  { name: "AI in Verification", area: "AI for hardware", line: "Seven agents that write and run chip tests", value: "10/10", label: "planted bugs caught", note: "mutation tested", tags: ["LangGraph", "UVM", "MCP"] },
  { name: "Verilog Coder", area: "Fine-tuning", line: "Small models that write better Verilog than big ones", value: "44.9%", label: "pass@1, from 17.3%", note: "beat a 9× larger model", tags: ["LoRA", "vLLM", "MLX"] },
  { name: "Freemoji", area: "Generative AI", line: "Apple's Genmoji, but for WhatsApp", value: "+40%", label: "inference speed", note: "1,646 training emojis", tags: ["Diffusion", "LoRA"] },
];

export const ROLES_TIMELINE = [
  { when: "2026 —", what: "AI/ML Software Engineer", where: "Waters", result: "SAP migration 50h → 11h with agents" },
  { when: "2025", what: "GenAI and ML Intern", where: "Waters", result: "LLM eval framework, SME review time −50%" },
  { when: "2022 — 23", what: "Founding ML Engineer", where: "Hyperlab", result: "Shark Tank India, funded" },
];

export const CONTACT = { email: "henil.gajjar2102@gmail.com", linkedin: "linkedin.com/in/henilgajjar", github: "github.com/Henil-08" };
