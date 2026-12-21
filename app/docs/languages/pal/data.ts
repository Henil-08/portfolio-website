// Facts only, all from content/*.ts. Tuck's lines are his; Henil's lines are plain first person.
export const EMAIL = "henil.gajjar2102@gmail.com";
export const ROLE = "AI/ML Software Engineer at Waters";

export const WORK = [
  { id: "verif", name: "AI in Verification", line: "Seven agents that plan, write and run chip tests.", value: "10/10", label: "planted bugs caught", tags: ["LangGraph", "UVM", "MCP"] },
  { id: "verilog", name: "Verilog Coder", line: "Small models that write better Verilog than big ones.", value: "44.9%", label: "pass@1, up from 17.3%", tags: ["LoRA", "vLLM", "MLX"] },
  { id: "freemoji", name: "Freemoji", line: "Apple's Genmoji, but for WhatsApp.", value: "+40%", label: "inference speed", tags: ["Flux.1", "LoRA"] },
  { id: "waters", name: "Agents at Waters", line: "An agentic framework for a company-wide SAP migration.", value: "50h→11h", label: "SQL updates and validation", tags: ["LangGraph", "Claude", "MCP"] },
  { id: "appsage", name: "AppSageAI 2.0", line: "A resume analyzer that keeps your data yours.", value: "<1s", label: "p99 TTFT at 600+ daily users", tags: ["Gemini", "RAG"] },
];

// The path so far, oldest first. Places and outcomes only.
export const PATH = [
  { year: "2021", where: "Team Stallions", what: "Captain", note: "A solar car that steered itself at 24 FPS. 8 of 11 trophies." },
  { year: "2022", where: "Hyperlab", what: "Founding ML engineer", note: "Took it to Shark Tank India and got funded. 50K downloads." },
  { year: "2023", where: "Northeastern", what: "MS, Data Science", note: "Moved to Boston. Finished with a 4.0, TA'd five courses." },
  { year: "2024", where: "Edlight", what: "ML intern", note: "A multi-agent chatbot at 180ms p95 TTFT." },
  { year: "2025", where: "Waters", what: "GenAI and ML intern", note: "Built the eval system for their AI search engine." },
  { year: "2026", where: "Waters", what: "AI/ML Software Engineer", note: "Agents that took SQL updates and validation from 50h to 11h." },
];

export const TRAITS = [
  { t: "Curious", q: "Inspects everything. Knocks on cards to see if they're hollow." },
  { t: "Tidy", q: "Puts numbers back where they belong. Can't help it." },
  { t: "Deadpan", q: "Unimpressed by hype. Impressed by things that work." },
  { t: "Stubborn", q: "Kicks when picked up. Never actually leaves." },
  { t: "Lazy, correctly", q: "Naps the moment nobody needs him." },
];

export const QUIRKS = [
  "His scarf is too long. He knows.",
  "The tip of his hood is a question mark when he's thinking and stands up straight when something happens.",
  "Sits on the edge of anything with a drop under it.",
  "Reads whatever page he's on. Literally.",
];

export const LINES = [
  "Oh. You scrolled.",
  "Put me down. Politely.",
  "That number's real. I checked.",
  "I wasn't asleep.",
  "Rude.",
  "Nothing here yet. I looked twice.",
];

export const DOES = [
  "Stands on real things: headings, cards, buttons, the bottom of your window.",
  "Falls when the floor ends. Climbs what he bumps into.",
  "Follows you down the page, eventually.",
  "Talks in a few words. Never paragraphs.",
  "Goes to sleep if you leave him alone for half a minute.",
];
export const NEVER = [
  "Covers text you're reading, or a button you're about to press.",
  "Talks for Henil. He has his own opinions.",
  "Sparkles, blushes, or does a little heart.",
  "Gets rotated, smoothed or scaled to a fraction of a pixel.",
  "Shows up on a page twice.",
];
