// Content for specimens and templates. Facts only, all from content/*.ts.
export const NAME = "Henil Gajjar";
export const ROLE = "AI/ML Software Engineer";
export const LINE = "I build AI that works in the real world.";
export const EMAIL = "henil.gajjar2102@gmail.com";

export const HEADLINES = {
  pass: { big: "44.9%", from: "17.3%", label: "pass@1", note: "Verilog Coder, from 17.3%" },
  bugs: { big: "10/10", label: "planted bugs caught", note: "AI in Verification" },
  sql: { big: "50h→11h", label: "SQL updates and validation", note: "with agents, at Waters" },
  speed: { big: "+40%", label: "inference speed", note: "Freemoji" },
  years: { big: "4+", label: "years in industry", note: "since 2022" },
};

export const WORK = [
  { name: "AI in Verification", line: "Seven agents that write and run chip tests", value: "10/10", label: "planted bugs caught", tags: ["LangGraph", "UVM", "MCP"], area: "AI for hardware" },
  { name: "Verilog Coder", line: "Small models that write better Verilog than big ones", value: "44.9%", label: "pass@1, from 17.3%", tags: ["LoRA", "vLLM", "MLX"], area: "Fine-tuning" },
  { name: "Freemoji", line: "Apple's Genmoji, but for WhatsApp", value: "+40%", label: "inference speed", tags: ["Flux.1-dev", "LoRA"], area: "Generative AI" },
  { name: "AppSageAI 2.0", line: "A resume analyzer that keeps your data yours", value: "<1s", label: "p99 TTFT at 600+ DAU", tags: ["Gemini 2.5", "FAISS"], area: "Agents" },
  { name: "Agents at Waters", line: "An agentic framework for a company-wide S/4HANA migration", value: "50h→11h", label: "SQL updates and validation", tags: ["LangGraph", "Claude", "MCP"], area: "Agents" },
];

/** Experience as splits: each role is a lap, its bar is its length in months on one shared clock. */
export const SPLITS = [
  { lap: "L6", when: "Jan 2026 —", months: 12, live: true, what: "AI/ML Software Engineer", where: "Waters", result: "SQL validation 50h → 11h with agents" },
  { lap: "L5", when: "Jun — Aug 2025", months: 3, what: "GenAI and ML Intern", where: "Waters", result: "LLM eval framework, SME review time −50%" },
  { lap: "L4", when: "Sep — Dec 2024", months: 4, what: "Machine Learning Intern", where: "Edlight", result: "Multi-agent chatbot at 180ms p95 TTFT" },
  { lap: "L3", when: "2023 — 2025", months: 28, what: "MS, Data Science", where: "Northeastern", result: "4.0 GPA, TA for five courses" },
  { lap: "L2", when: "2022 — 2023", months: 20, what: "Founding ML Engineer", where: "Hyperlab", result: "50K+ downloads, funded on Shark Tank India" },
];

export const CASE = {
  name: "AI in Verification",
  line: "Seven agents that plan, write and run chip tests, end to end.",
  specs: [
    ["Agents", "7"],
    ["Functional coverage", "100%"],
    ["Cycles to close", "43"],
    ["Iterations", "3"],
  ],
  stack: ["LangGraph", "SystemVerilog", "UVM", "Verilator", "RAG", "MCP"],
};
