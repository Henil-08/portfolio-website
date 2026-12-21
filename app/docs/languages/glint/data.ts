// Content for specimens, components and templates. Facts only, all from content/*.ts.
export const NAME = "Henil Gajjar";
export const ROLE = "AI/ML Software Engineer";
export const LINE = "I build AI that works in the real world.";
export const PLACE = "Boston";
export const EMAIL = "henil.gajjar2102@gmail.com";

export const STATS = [
  { value: "50h→11h", label: "SQL updates and validation, with agents" },
  { value: "10/10", label: "planted bugs caught" },
  { value: "44.9%", label: "pass@1, up from 17.3%" },
  { value: "+40%", label: "inference speed" },
  { value: "4+", label: "years in industry" },
];

export type Work = { name: string; line: string; value: string; label: string; tags: string[]; area: string };

export const WORK: Work[] = [
  { name: "AI in Verification", line: "Seven agents that write and run chip tests.", value: "10/10", label: "planted bugs caught", tags: ["LangGraph", "UVM", "MCP"], area: "AI for hardware" },
  { name: "Verilog Coder", line: "Small models that write better Verilog than big ones.", value: "44.9%", label: "pass@1, up from 17.3%", tags: ["LoRA", "vLLM", "MLX"], area: "Fine-tuning" },
  { name: "Freemoji", line: "Apple's Genmoji, but for WhatsApp.", value: "+40%", label: "inference speed", tags: ["Flux.1", "LoRA"], area: "Generative AI" },
  { name: "AppSageAI 2.0", line: "A resume analyzer that keeps your data yours.", value: "<1s", label: "p99 TTFT at 600+ daily users", tags: ["Gemini", "RAG"], area: "Agents" },
  { name: "Agents at Waters", line: "An agentic framework for a company-wide SAP migration.", value: "50h→11h", label: "SQL updates and validation", tags: ["LangGraph", "Claude", "MCP"], area: "Agents" },
];

export const ROLES = [
  { year: 2022, end: 2023.6, when: "2022 – 23", what: "Founding ML Engineer", where: "Hyperlab", result: "iOS app, 50K+ downloads. Raised $100K on Shark Tank India." },
  { year: 2024, end: 2025.9, when: "2024 – 25", what: "Teaching Assistant", where: "Northeastern", result: "Head TA, then TA for five AI and data courses. 400+ students." },
  { year: 2024.7, end: 2024.95, when: "2024", what: "Machine Learning Intern", where: "Edlight", result: "Multi-agent chatbot at 180ms p95 TTFT." },
  { year: 2025.45, end: 2025.65, when: "2025", what: "GenAI and ML Intern", where: "Waters", result: "LLM evaluation framework. SME review time cut by half." },
  { year: 2026, end: 2026.95, when: "2026 –", what: "AI/ML Software Engineer", where: "Waters", result: "SQL updates and validation, 50h → 11h, with agents." },
];

export const CASE = {
  name: "AI in Verification",
  line: "Seven agents that write and run chip tests.",
  metrics: [
    { value: "7", label: "agents" },
    { value: "100%", label: "functional coverage" },
    { value: "43", label: "cycles to close" },
    { value: "10/10", label: "planted bugs caught" },
  ],
  points: [
    "A LangGraph system that plans, writes and runs SystemVerilog/UVM tests for RTL designs, end to end.",
    "Grounded in the spec sheet: hybrid retrieval returns cited passages for every test plan.",
    "Checked with mutation testing. It caught all ten bugs I planted.",
  ],
  stack: ["LangGraph", "SystemVerilog", "UVM", "Verilator", "RAG", "MCP"],
};
