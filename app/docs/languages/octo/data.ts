// Every fact here comes from content/*.ts. Mox's own lines are his, not Henil's.
export const EMAIL = "henil.gajjar2102@gmail.com";

export const TRAITS = [
  ["Curious", "Has to touch it before he believes it."],
  ["Patient", "Will wait in a corner all afternoon for the right moment."],
  ["Sly", "Anything with a lid is a puzzle, and he likes puzzles."],
  ["Calm", "Until you rush him. Then you get ink."],
  ["A bit of a show-off", "Juggles when nobody asked."],
] as const;

export const QUIRKS = [
  "Arm seven does its own thing. The others have stopped arguing.",
  "Changes colour mid-sentence and pretends he didn't.",
  "Keeps the best thing in the arm furthest from you.",
  "Naps where you can't see him. Usually right in front of you.",
];

export const DOES = [
  "Moves in pulses, never slides.",
  "Looks at you before he looks at anything else.",
  "Shows how he feels in colour first, then in his arms.",
  "Keeps one arm busy at all times.",
  "Lets go when you pull away fast.",
];
export const NEVER = [
  "Smiles. He has no mouth, and doesn't miss it.",
  "Gets big sparkly eyes. Slot pupils only.",
  "Covers the thing you came to read.",
  "Speaks for Henil. He introduces, then gets out of the way.",
  "Wears a hat, a costume, or a laptop.",
];

export const LINES = [
  ["hello", "Henil's out. I'm Mox. I'll show you around."],
  ["grabbed", "Eight arms, and you grab the head."],
  ["ink", "That was a warning."],
  ["jar", "Jars are a suggestion."],
  ["ignored", "Still there? I'll just blend in, then."],
  ["late", "Up late? Me too."],
] as const;

export const PROJECTS = [
  { name: "AI in Verification", what: "Seven agents that write and run chip tests", num: "10/10", unit: "planted bugs caught", object: "the jar" },
  { name: "Verilog Coder", what: "Small models that write better Verilog than big ones", num: "17.3 → 44.9%", unit: "pass@1", object: "the pearl" },
  { name: "Agents at Waters", what: "SQL updates and validation for the S/4HANA migration", num: "50h → 11h", unit: "per run", object: "the hourglass" },
  { name: "Freemoji", what: "Apple's Genmoji, but for WhatsApp", num: "+40%", unit: "inference speed", object: "the bottle" },
  { name: "AppSageAI 2.0", what: "A resume analyzer that keeps your data yours", num: "<1s", unit: "p99 TTFT at 600+ DAU", object: "the lantern" },
] as const;

export const PATH = [
  { year: "2021", place: "Ahmedabad", line: "Captained a solar car team. Taught it to steer itself at 24 FPS." },
  { year: "2022", place: "Hyperlab", line: "Founding ML engineer. Shark Tank India, and funding." },
  { year: "2023", place: "Boston", line: "MS in Data Science at Northeastern. Then GenAI happened." },
  { year: "2025", place: "Waters, intern", line: "Built the evaluation system for their AI search." },
  { year: "2026", place: "Waters", line: "AI/ML Software Engineer. Agents that do real work." },
] as const;

export const PALETTE = [
  { name: "Tyrian", hex: "#2B0D2C", role: "The water. Every page starts here.", from: "Dyed from murex sea snails. Once worth more than gold." },
  { name: "Abyss", hex: "#14070F", role: "Deep water, footers, his ink.", from: "Where the light gives up." },
  { name: "Coral", hex: "#B23A2E", role: "Mox at rest.", from: "Red coral, ground for paint since Rome." },
  { name: "Flush", hex: "#F26B3A", role: "Mox curious. The one action on a screen.", from: "The colour he goes when he's interested." },
  { name: "Nacre", hex: "#F2E6D8", role: "Text, paper, the pale flash.", from: "Mother of pearl." },
  { name: "Sepia", hex: "#3B2318", role: "Ink on paper. Text on Nacre.", from: "Cuttlefish ink, the original brown." },
  { name: "Ambergris", hex: "#DCBB72", role: "His eyes. Numbers that matter.", from: "Grey gold from the deep. Perfumers pay a fortune." },
  { name: "Noctiluca", hex: "#9FF0D2", role: "Focus, links, things that glow. Sparingly.", from: "Plankton that lights up when disturbed." },
] as const;
