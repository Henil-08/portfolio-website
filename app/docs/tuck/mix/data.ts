// The book's copy. Facts only, from content/*.ts. Henil's lines are plain first person; Tuck's are
// his own. Timeline data lives with the Timeline in components/squared/timeline-data.ts.
import { profile } from "@/content/profile";

export const EMAIL = profile.email;
export const ROLE = "AI/ML Software Engineer at Waters";

export const WORK = [
  { id: "verif", name: "AI in Verification", line: "Seven agents that plan, write and run chip tests.", value: "10/10", label: "planted bugs caught", tags: ["LangGraph", "UVM", "MCP"] },
  { id: "verilog", name: "Verilog Coder", line: "Small models that write better Verilog than big ones.", value: "44.9%", label: "pass@1, up from 17.3%", tags: ["LoRA", "vLLM", "MLX"] },
  { id: "freemoji", name: "Freemoji", line: "Apple's Genmoji, but for WhatsApp.", value: "+40%", label: "inference speed", tags: ["Flux.1", "LoRA"] },
  { id: "waters", name: "Agents at Waters", line: "An agentic framework for a company-wide SAP migration.", value: "50h→11h", label: "SQL updates and validation", tags: ["LangGraph", "Claude", "MCP"] },
  { id: "appsage", name: "AppSageAI 2.0", line: "A resume analyzer that keeps your data yours.", value: "<1s", label: "p99 TTFT at 600+ daily users", tags: ["Gemini", "RAG"] },
];

export const LINES = [
  "Oh. You scrolled.",
  "Put me down. Politely.",
  "That number's real. I checked.",
  "I wasn't asleep.",
  "Mind the ink. It's wet.",
  "Nothing here yet. I looked twice.",
];

export const DOES = [
  "Stands on real things: headings, strips of tape, cards, the bottom of your window.",
  "Leaves inky footprints on the paper. They dry in a few seconds.",
  "Carries a number to the work it came from, then presses it into print.",
  "Falls when the floor ends. Climbs what he bumps into.",
  "Talks in a few words, in pixels. Never paragraphs.",
  "Naps if you leave him alone for half a minute.",
];
export const NEVER = [
  "Covers text you're reading, or a button you're about to press.",
  "Talks for Henil. He has his own opinions.",
  "Sparkles, blushes, or does a little heart.",
  "Gets rotated, smoothed or scaled to a fraction of a pixel.",
  "Shows up on a page twice.",
];

export const TRAITS = [
  { t: "Tidy", q: "Puts numbers back where they belong. Presses them flat." },
  { t: "Curious", q: "Knocks on cards to check they aren't hollow." },
  { t: "Deadpan", q: "Unimpressed by hype. Impressed by things that work." },
  { t: "Stubborn", q: "Kicks when picked up. Never actually leaves." },
];

/* ------------------------------------------------------------ colour */

export const INKS = [
  { id: "card", name: "Card", hex: "#F2EDE1", role: "The paper. Every page starts here.", on: "#161D33" },
  { id: "sticker", name: "Sticker", hex: "#FFFDF8", role: "The top stock: stickers, slips, the cut edge around Tuck.", on: "#161D33" },
  { id: "chip", name: "Chipboard", hex: "#D8CFBC", role: "The desk under the paper. Backing boards.", on: "#161D33" },
  { id: "iron", name: "Iron", hex: "#161D33", role: "Iron-gall ink, blue-black. Words, outlines, his face. Night mode's paper.", on: "#F2EDE1" },
  { id: "patina", name: "Patina", hex: "#0B807A", role: "Tuck's cloak and the mark. Links. Things that are done.", on: "#FFFDF8" },
  { id: "rhodamine", name: "Rhodamine", hex: "#E5336B", role: "His scarf. The one thing to press. Now.", on: "#161D33" },
];
export const DEEP = [
  { name: "Patina deep", hex: "#075C58", role: "Patina for small text on paper." },
  { name: "Rhodamine deep", hex: "#AE1F4E", role: "Rhodamine for small text on paper." },
  { name: "Iron 70", hex: "#4A5068", role: "Second-level text. Captions." },
];
export const NIGHT = [
  { name: "Iron", hex: "#161D33", role: "Paper, at night." },
  { name: "Carbon", hex: "#222B45", role: "Sheets on the night desk." },
  { name: "Card", hex: "#F2EDE1", role: "Words." },
  { name: "Patina lit", hex: "#3CC2B4", role: "Links, Tuck's cloak under a lamp." },
  { name: "Rhodamine lit", hex: "#FF6B93", role: "Press. Now." },
];
