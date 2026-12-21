// Every fact here comes from content/*.ts. Rook's lines are his; the facts are mine.
import { profile } from "@/content/profile";
import type { ShinyKind } from "./Things";

export const EMAIL = profile.email;
export const LINKS = profile.links;

export const C = {
  ink: "#16141B",
  feather: "#2A2631",
  persimmon: "#EE5A34",
  sky: "#BBD5DF",
  bone: "#F2E8D6",
  roost: "#272035",
  lichen: "#C3C79A",
  brass: "#F4B731",
  slickBlue: "#3D5CFF",
  slickGreen: "#1FB58C",
  slickViolet: "#8A55FF",
  pencil: "#7DB7D6",
} as const;

export const PALETTE: { name: string; hex: string; role: string; dark?: boolean }[] = [
  { name: "Crow", hex: C.ink, role: "Rook, the type, every line. Never pure black.", dark: true },
  { name: "Persimmon", hex: C.persimmon, role: "Covers and loud pages. The colour you remember." },
  { name: "Winter sky", hex: C.sky, role: "Where Rook stands to be looked at." },
  { name: "Bone", hex: C.bone, role: "Pages you read. His eye is this colour too." },
  { name: "Lichen", hex: C.lichen, role: "Quiet pages. Rules, notes, the in-between." },
  { name: "Roost", hex: C.roost, role: "Night. The stash. The back cover.", dark: true },
  { name: "Brass", hex: C.brass, role: "Only for shiny things: the dot, the work, the one button that matters." },
  { name: "Slick", hex: C.slickBlue, role: "Oil-slick sheen on his feathers. Shifts blue, green, violet as you move. Never used flat.", dark: true },
];

export type Stash = {
  id: string;
  kind: ShinyKind;
  name: string;
  line: string;
  value: string;
  label: string;
  note: string;
  href?: string;
  rook: string;
};

export const STASH: Stash[] = [
  {
    id: "verification",
    kind: "key",
    name: "AI in Verification",
    line: "Seven agents that plan, write and run tests for chip designs.",
    value: "10/10",
    label: "planted bugs caught",
    note: "LangGraph, SystemVerilog, UVM, Verilator. Exposed as an MCP server, so Claude Code can verify RTL directly.",
    href: "https://github.com/Henil-08/rtl-coverage-agents",
    rook: "A key. Opens chips.",
  },
  {
    id: "verilog",
    kind: "ring",
    name: "Verilog Coder",
    line: "Small models that write better Verilog than big ones.",
    value: "17.3 → 44.9%",
    label: "pass@1",
    note: "Nineteen fine-tuning runs on Qwen2.5-Coder. Beat a base model nine times its size.",
    href: "https://github.com/Henil-08/verilog-coder-ft",
    rook: "Small. Beats big ones.",
  },
  {
    id: "freemoji",
    kind: "cap",
    name: "Freemoji",
    line: "Apple's Genmoji, but for WhatsApp.",
    value: "+40%",
    label: "inference speed",
    note: "Flux.1-dev fine-tuned on 1,646 WhatsApp emojis, with a prompt helper in front of it.",
    href: "https://github.com/Henil-08/freemoji",
    rook: "Fizzy. Fast.",
  },
  {
    id: "appsage",
    kind: "lock",
    name: "AppSageAI 2.0",
    line: "A resume analyzer that keeps your data yours.",
    value: "<1s",
    label: "p99 time to first token, 600+ daily users",
    note: "Gemini 2.5 Pro with RAG, AES-256 with rotating keys, on Cloud Run.",
    href: "https://github.com/Henil-08/AppSageAI",
    rook: "Locked. Good.",
  },
  {
    id: "waters",
    kind: "coin",
    name: "Agents at Waters",
    line: "An agentic framework for the company-wide S/4HANA migration.",
    value: "50h → 11h",
    label: "of SQL updates and validation",
    note: "Parallel sub-agents with self-healing retries across 50+ SQL workflows, inside a 96-hour window.",
    rook: "Old coin. Saves time.",
  },
];

export const PATH = [
  { year: "2021", place: "Ahmedabad", title: "Captain, Team Stallions", line: "A solar car that drove itself. 8 of 11 trophies. The steering got patented." },
  { year: "2022", place: "Hyperlab", title: "Founding ML engineer", line: "Shark Tank India, funded. 50K downloads, never enough compute." },
  { year: "2023", place: "Boston", title: "MS Data Science, Northeastern", line: "Moved countries. Finished with a 4.0. TA'd five courses." },
  { year: "2024", place: "Edlight", title: "ML intern", line: "A multi-agent chatbot at 180ms to first token." },
  { year: "2025", place: "Waters", title: "GenAI intern", line: "The evaluation system for an AI search engine." },
  { year: "2026", place: "Waters", title: "AI/ML Software Engineer", line: "Agents that do real work. 50 hours of SQL down to 11." },
];

export const TRAITS = [
  { t: "Sharp", d: "Notices everything. Will look at your cursor until it explains itself." },
  { t: "Calm", d: "Startles, briefly. Then acts like it never happened." },
  { t: "Smart", d: "Solves the problem, then the trick. Pebbles in a pitcher. Sticks for grubs." },
  { t: "Playful", d: "Hops for no reason. Slides down roofs in winter. Won't say why." },
  { t: "Collector", d: "Keeps anything that shines. Lends nothing. Mostly." },
];

export const QUIRKS = [
  "One crown feather that will not lie flat.",
  "Half-shut eyes are his resting face. He isn't tired. He's unimpressed.",
  "He took the dot off the i in Henil. Ask nicely and he lends it back.",
  "Sleeps when it's night where you are.",
];

export const LINES = {
  hello: "I remember faces. Yours is new.",
  back: "You again. Good.",
  caw: ["Caw. That's hello.", "Don't touch the brass.", "I was here first.", "Mine. All of it.", "Caw. Bored now.", "Hm."],
  fast: ["Easy.", "Whoa. Calm."],
  idle: ["I'll be over here. Judging.", "Watch this.", "Still here."],
  night: "It's late. Come back when it's light.",
  woke: "Fine. I'm up.",
  drop: "Fine. Borrow it.",
  take: "Mine.",
  pick: "Shiny. Mine now.",
  release: "Fine. Keep it.",
  pebble: "Watch.",
};

export const SAMPLE_LINES = [
  "I remember faces. Yours is new.",
  "Shiny. Mine now.",
  "Seven agents. Ten bugs. Not bad for a human.",
  "Nothing here. I checked. Twice.",
  "Watch.",
  "Fine. Borrow it.",
];
