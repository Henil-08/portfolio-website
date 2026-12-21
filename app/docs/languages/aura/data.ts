// Content used by specimens, components and templates. Facts only, all from content/*.ts.
export const NAME = "Henil Gajjar";
export const ROLE = "AI/ML Software Engineer";
export const PLACE = "Boston";
export const LINE = "I build AI that works in the real world.";
export const EMAIL = "henil.gajjar2102@gmail.com";
export const LINKS = { linkedin: "linkedin.com/in/henilgajjar", github: "github.com/Henil-08", hf: "huggingface.co/henil08" };

export const STATS = [
  { value: "50h→11h", label: "SQL updates and validation, with agents" },
  { value: "10/10", label: "planted bugs caught" },
  { value: "44.9%", label: "pass@1, up from 17.3%" },
  { value: "+40%", label: "inference speed" },
  { value: "4+", label: "years in industry" },
];

export const WORK = [
  { name: "AI in Verification", line: "Seven agents that write and run chip tests", value: "10/10", label: "planted bugs caught", tags: ["LangGraph", "UVM", "MCP"], mood: "night" as const, seed: 0 },
  { name: "Verilog Coder", line: "Small models that write better Verilog than big ones", value: "44.9%", label: "pass@1, from 17.3%", tags: ["LoRA", "vLLM", "MLX"], mood: "day" as const, seed: 1 },
  { name: "Freemoji", line: "Apple's Genmoji, but for WhatsApp", value: "+40%", label: "inference speed", tags: ["Flux.1", "LoRA"], mood: "evening" as const, seed: 2 },
  { name: "AppSageAI 2.0", line: "A resume analyzer that keeps your data yours", value: "<1s", label: "p99 TTFT at 600+ DAU", tags: ["Gemini 2.5", "FAISS"], mood: "morning" as const, seed: 3 },
];

export const JOURNEY = [
  { when: "2021", what: "Team Stallions", where: "Solar car, self-driving round", result: "8 of 11 trophies, steering patented", hour: 6 },
  { when: "2022–23", what: "Founding ML Engineer", where: "Hyperlab", result: "Shark Tank India, funded · 50K+ downloads", hour: 9.5 },
  { when: "2024", what: "Machine Learning Intern", where: "Edlight", result: "180ms p95 TTFT, multi-agent chatbot", hour: 13 },
  { when: "2025", what: "GenAI and ML Intern", where: "Waters", result: "LLM eval framework, SME review time −50%", hour: 16.5 },
  { when: "2026 —", what: "AI/ML Software Engineer", where: "Waters", result: "SQL updates and validation 50h → 11h, with agents", hour: 20.5 },
];
