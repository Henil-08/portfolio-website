// Content used by the components and templates. Facts only, all from content/*.ts.
export const LINE = "I build AI that works in the real world.";
export const ROLE = "AI/ML Software Engineer";
export const EMAIL = "henil.gajjar2102@gmail.com";

export const STATS = [
  { value: "4+", label: "years in industry" },
  { value: "50h→11h", label: "SQL updates and validation, with agents" },
  { value: "10/10", label: "planted bugs caught" },
  { value: "44.9%", label: "pass@1, up from 17.3%" },
];

export const WORK = [
  {
    name: "AI in Verification",
    line: "Seven agents that write and run chip tests",
    value: "10/10",
    label: "planted bugs caught",
    tags: ["LangGraph", "UVM", "MCP"],
    inside: [
      ["Agents", "7"],
      ["Functional coverage", "100%"],
      ["Cycles to close", "43"],
    ],
  },
  {
    name: "Verilog Coder",
    line: "Small models that write better Verilog than big ones",
    value: "44.9%",
    label: "pass@1, from 17.3%",
    tags: ["LoRA", "vLLM", "MLX"],
    inside: [
      ["Training runs", "19"],
      ["Modules cleaned", "131K"],
      ["4-bit decode", "3.5x faster"],
    ],
  },
  {
    name: "Freemoji",
    line: "Apple's Genmoji, but for WhatsApp",
    value: "+40%",
    label: "inference speed",
    tags: ["Flux", "LoRA", "vLLM"],
    inside: [
      ["Training emojis", "1,646"],
      ["GPUs", "2x A100"],
      ["Final loss", "0.245"],
    ],
  },
  {
    name: "AppSageAI 2.0",
    line: "A resume analyzer that keeps your data yours",
    value: "<1s",
    label: "p99 TTFT at 600+ DAU",
    tags: ["Gemini", "FAISS", "FastAPI"],
    inside: [
      ["Daily chats", "20K+"],
      ["Daily users", "600+"],
      ["Encryption", "AES-256"],
    ],
  },
] as const;

export const ROLES_TIMELINE = [
  { when: "2026 →", what: "AI/ML Software Engineer", where: "Waters", result: "SQL updates and validation, 50h → 11h with agents" },
  { when: "2025", what: "GenAI and ML Intern", where: "Waters", result: "LLM eval framework, SME review time −50%" },
  { when: "2024", what: "Machine Learning Intern", where: "Edlight", result: "Multi-agent chatbot, 180ms p95 TTFT" },
  { when: "2022–23", what: "Founding ML Engineer", where: "Hyperlab", result: "Shark Tank India, funded" },
];

export const CONTACT = { email: EMAIL, linkedin: "linkedin.com/in/henilgajjar", github: "github.com/Henil-08" };
