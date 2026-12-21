// Everything the zine says. Facts come from content/*.ts; Brad's lines are his own.
import { profile } from "@/content/profile";

export const EMAIL = profile.email;
export const NAME = profile.name;

export const INK = [
  { name: "Flare", hex: "#FF5B2E", role: "The one thing to look at. Brad's nose, ear linings, the stamp, a number that matters." },
  { name: "Press Blue", hex: "#2B3D8F", role: "The workhorse. Every word you read, Brad's coat." },
  { name: "Overprint", hex: "#2F1619", role: "Flare over Press Blue. Our black, for headlines. Never mixed, only printed twice." },
  { name: "Soot", hex: "#24201D", role: "Ear tips, pupils, the odd rule. Pencil grey is soot at half strength." },
];
export const STOCK = [
  { name: "Newsprint", hex: "#F0E4C8", role: "Most pages." },
  { name: "Pool", hex: "#CFE2D8", role: "Pages about Brad." },
  { name: "Butter", hex: "#F5D98A", role: "Pages you should play with." },
  { name: "Kraft", hex: "#B4916A", role: "The desk. Never a page." },
  { name: "Brass", hex: "#CFA54A", role: "Split pins only." },
];

export const TRAITS = [
  ["Deadpan.", "Says less than he means. Means all of it."],
  ["Exact.", "Notices anything a degree off and will tell you which degree."],
  ["Restless ears.", "His face can stay still. His ears can't."],
  ["Unbothered by falling apart.", "Pull a piece off and he waits for it to come back. It always does."],
  ["A hare.", "Not a bunny. He's been clear about this."],
];
export const QUIRKS = [
  "Polishes his brads when he thinks nobody's looking.",
  "Has opinions about scissors. Owes them everything, forgives them nothing.",
  "Falls asleep sitting up if you stop moving.",
];

export const DOES = [
  "Points at the thing that matters, then gets out of the way.",
  "Reacts inside a frame or two. Hares don't deliberate.",
  "Moves on twelves. Every move is a pose, never a slide.",
  "Keeps a straight face. The ears do the feeling.",
];
export const NEVER = [
  "Talks over Henil's work or covers a number.",
  "Sparkles, blushes or grows big wet eyes.",
  "Uses an exclamation mark.",
  "Appears twice on one screen. This book is the exception.",
];

export const LINES = [
  "Hi. I'm Brad. Thirteen brads, no glue.",
  "Cut from leftovers. Pinned on purpose.",
  "Crooked. On purpose. I checked.",
  "That's a hare thing. You wouldn't get it.",
  "I'll need that ear back.",
];

export const UI_STATES = [
  { k: "hello", t: "Hello", line: "Hi. Henil's in here somewhere. I'll show you round.", face: "pleased", pose: "wave" },
  { k: "loading", t: "Loading", line: "Cutting it to size.", face: "focused", pose: "think" },
  { k: "empty", t: "Empty", line: "Nothing here yet. I looked twice.", face: "deadpan", pose: "shrug" },
  { k: "error", t: "Error", line: "Something came unpinned. Give me a second.", face: "worried", pose: "stand" },
  { k: "success", t: "Sent", line: "Sent. I stamped it myself.", face: "pleased", pose: "stamp" },
  { k: "404", t: "404", line: "This page got cut. Not by me.", face: "annoyed", pose: "akimbo" },
] as const;

// What Brad says when you turn to each spread, and what he points at.
export const SPREAD_LINES = [
  "Hi. I'm Brad. Thirteen brads, no glue.",
  "He's right. You can see every cut.",
  "All true. Except the polishing.",
  "My good side is all of them.",
  "Nine faces. Ears do most of the work.",
  "I also do error messages. Calmly.",
  "That's me on the L.",
  "Two inks. Print one over the other, you get a third free.",
  "Twelve frames a second. Smooth is for soap.",
  "Everything here presses like paper. Try one.",
  "2021 to now. He moved countries. I moved pages.",
  "Seven agents, ten bugs. I counted.",
  "That's the issue. Write to him. I'll stamp it.",
];

export const PATH = [
  { y: "2021", place: "Ahmedabad", what: "Captained Team Stallions. Taught a solar car to steer itself at 24 FPS.", tag: "8 of 11 trophies" },
  { y: "2022", place: "Hyperlab", what: "Founding ML engineer. Sports app, 50K downloads, Shark Tank India.", tag: "Funded" },
  { y: "2023", place: "Boston", what: "MS in Data Science at Northeastern. Finished with a 4.0.", tag: "Moved countries" },
  { y: "2024", place: "Edlight, Impacter AI", what: "Multi-agent chatbots and sales agents. 180ms TTFT.", tag: "Co-ops" },
  { y: "2025", place: "Waters", what: "Built the evaluation system for their AI search engine.", tag: "Intern" },
  { y: "2026", place: "Waters", what: "Agents that do real work. SQL validation from 50 hours to 11.", tag: "Now" },
];

export const WORK = [
  { name: "AI in Verification", stat: "10/10", what: "planted bugs caught by seven agents that write and run chip tests" },
  { name: "Verilog Coder", stat: "17.3→44.9%", what: "pass@1 from a small model that beat a 9x larger one" },
  { name: "Freemoji", stat: "+40%", what: "inference speed for Genmoji, but for WhatsApp" },
  { name: "Waters agents", stat: "50h→11h", what: "of SQL updates and validation in a migration window" },
];

export const VERIFY = {
  name: "AI in Verification",
  line: "Seven agents that plan, write and run SystemVerilog tests for chip designs, end to end.",
  specs: [
    ["Agents", "7"],
    ["Functional coverage", "100%"],
    ["Cycles to close", "43"],
    ["Iterations", "3"],
    ["Planted bugs caught", "10 / 10"],
  ],
  stack: ["LangGraph", "SystemVerilog", "UVM", "Verilator", "RAG", "MCP"],
  points: [
    "Retrieves cited passages from the spec sheet with hybrid RAG, so the test plan is grounded.",
    "Closed 100% functional coverage on a dual-port RAM in 43 cycles over 3 iterations.",
    "Checked its own tests with mutation testing: 10 of 10 planted bugs caught.",
    "The whole toolchain is an MCP server, so Claude Code can verify RTL directly.",
  ],
};
