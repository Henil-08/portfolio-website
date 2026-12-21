// Content used by the components and templates. Facts only, all from content/*.ts.
export const LINE = "I build AI that works in the real world.";
export const ROLE = "AI/ML Software Engineer";

export const STATS = [
  { value: "4+", label: "years in industry" },
  { value: "50h→11h", label: "SQL updates and validation, with agents" },
  { value: "10/10", label: "planted bugs caught" },
  { value: "44.9%", label: "pass@1, up from 17.3%" },
];

export const WORK = [
  { name: "AI in Verification", line: "Seven agents that write and run chip tests", value: "10/10", label: "planted bugs caught", tags: ["LangGraph", "UVM", "MCP"], area: "AI for hardware" },
  { name: "Verilog Coder", line: "Small models that write better Verilog than big ones", value: "44.9%", label: "pass@1, from 17.3%", tags: ["LoRA", "vLLM", "MLX"], area: "Fine-tuning" },
  { name: "Freemoji", line: "Apple's Genmoji, but for WhatsApp", value: "+40%", label: "inference speed", tags: ["Flux.1", "LoRA"], area: "Generative" },
  { name: "AppSageAI 2.0", line: "A resume analyzer that keeps your data yours", value: "<1s", label: "p99 TTFT at 600+ DAU", tags: ["Gemini", "RAG"], area: "Agents" },
];

/** Roles with start and end as fractional years, for the pixel timeline. */
export const TIMELINE = [
  { what: "AI/ML Software Engineer", where: "Waters", from: 2026.0, to: null as number | null, result: "SQL updates and validation, 50h → 11h with agents" },
  { what: "GenAI and ML Intern", where: "Waters", from: 2025.42, to: 2025.67, result: "LLM eval framework, SME review time −50%" },
  { what: "Teaching Assistant", where: "Northeastern", from: 2024.0, to: 2026.0, result: "400+ students mentored across five courses" },
  { what: "Machine Learning Intern", where: "Edlight", from: 2024.67, to: 2025.0, result: "Multi-agent chatbot, 180ms p95 TTFT" },
  { what: "Founding ML Engineer", where: "Hyperlab", from: 2022.0, to: 2023.67, result: "Shark Tank India, funded" },
];

export const CONTACT = { email: "henil.gajjar2102@gmail.com", linkedin: "linkedin.com/in/henilgajjar", github: "github.com/Henil-08" };
