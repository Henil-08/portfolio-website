// The book's copy. Facts only, from content/*.ts. Henil's lines are plain first person; Tuck's are
// his own. Timeline data lives with the Timeline in components/squared/timeline-data.ts.
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

export const EMAIL = profile.email;

/** The projects as the book's cards show them, straight from content/projects.ts. A project with no
 * headline number has no value or label, and its card goes without a punch number. */
export const WORK = projects.map((p) => ({ id: p.slug, name: p.name, line: p.line, value: p.headline?.value, label: p.headline?.label, tags: p.tags }));
/** The cards that do have a number. */
export const NUMBERED = WORK.filter((w): w is (typeof WORK)[number] & { value: string; label: string } => !!w.value && !!w.label);
/** A project by slug, for the specimens that quote one number. */
export const project = (slug: string) => projects.find((p) => p.slug === slug)!;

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

/* ------------------------------------------------------------ the book's sections */

// The tabs and the section numbers come from this one list, so reordering renumbers everything.
export const SECTIONS = [
  ["idea", "Idea"],
  ["mark", "Mark"],
  ["tuck", "Tuck"],
  ["colour", "Colour"],
  ["type", "Type"],
  ["voice", "Voice"],
  ["surface", "Surface"],
  ["motion", "Motion"],
  ["interactions", "Interactions"],
  ["parts", "Parts"],
  ["portfolio", "Portfolio"],
  ["templates", "Templates"],
  ["spec", "Spec"],
] as const;
export type SectionId = (typeof SECTIONS)[number][0];
/** "01", "02"… for a section, from its place in SECTIONS. */
export const num = (id: SectionId) => String(SECTIONS.findIndex(([s]) => s === id) + 1).padStart(2, "0");

/* ------------------------------------------------------------ voice and rules */

export const VOICES: [string, string, string][] = [
  ["Who", "Me. Headings, body, captions.", "Tuck. Speech, UI states, the log."],
  ["Face", "Alegreya. Italic only for notes and captions.", "Pixelify Sans, one line, never below 15px."],
  ["Person", "First person, sentence case.", "His own. He never speaks for me."],
  ["Length", "Short sentences I'd say out loud.", "A few words. Never a paragraph."],
  ["Tone", "Plain, with the real number.", "Deadpan. No exclamation marks."],
  ["Sounds like", "I took SQL validation from 50 hours to 11.", "That number's real. I checked."],
  ["Never", "Hype words, AI tells, em-dash flourishes, lines that explain the page to the reader.", "Sparkles, hearts, pep talks."],
];

/** Write this, not that. Every figure on the left is in content/*.ts. */
export const SAY: [string, string][] = [
  ["SQL updates and validation, 50h to 11h.", "Massively faster migrations."],
  ["10 of 10 planted bugs caught.", "Catches every bug."],
  ["Things I've built.", "Things I've built, one sheet each. Open any of them for the whole story."],
  ["180ms p95 TTFT.", "Blazing-fast responses."],
  ["Mentored 3+ ML/AI interns.", "Passionate about mentoring."],
  ["Waters brought me back full time in January 2026.", "Excited to announce my next chapter!"],
  ["Nothing here yet. I looked twice.", "Oops! Nothing to see here!"],
];

export const RULES: [string, string][] = [
  ["Pixels are live, paper is settled", "A thing is one or the other at any moment. The change from one to the other is the show."],
  ["One rhodamine per view", "If two things on screen are pink, one of them is wrong."],
  ["Units on claims", "Every figure carries its unit and its label: 180ms p95 TTFT, never \"fast\"."],
  ["Real numbers only", "Every figure comes from content/*.ts. Nothing rounded up, nothing typed in by hand."],
  ["Tuck never rests on text", "He lands where the space above is clear and steps off when words slide under him."],
  ["Tuck is optional", "Every job he does has a plain button that works without him."],
  ["Whole cells", "Pixel things sit at whole multiples and jump a cell at a time. Paper eases."],
  ["Nothing fades in from nothing", "It's printed, laid down, stamped or punched."],
  ["Sentence case", "No letter-spaced capitals, no tiny mono labels."],
  ["Reachable", "44px targets, a visible focus ring, and no sideways scroll at 390."],
  ["Space, not separators", "Items that sit together are separate elements with a gap between them. Never a · or a | as a spacer."],
];

export const DO = [
  "Put the number first, then what it counts.",
  "Say where it happened: Waters, Edlight, Hyperlab.",
  "Leave paper showing. Most of a page is card.",
  "Use the deep tints for small coloured text.",
  "Let Tuck react. Let me explain.",
];
export const DONT = [
  "Gradients, glow, glass or rounded blobs.",
  "Two pink things in one view.",
  "Availability, opinions or numbers I haven't given.",
  "My photo, or my phone number.",
  "Résumé facts turned into a theme.",
];

/* ------------------------------------------------------------ interactions */

// The micro-interactions catalogue. Codes run in the order the book shows them.
export const INTERACTIONS: { code: string; name: string; note: string }[] = [
  { code: "I01", name: "Press button", note: "The one rhodamine thing in a view. Pressed, it sinks into the card and its edge disappears; let go and it comes back with a small overshoot." },
  { code: "I02", name: "Plain button", note: "Sticker stock with an iron outline. Hover lifts it a pixel, pressing lays it flat. These two ask Tuck to do things." },
  { code: "I03", name: "Line link", note: "Text with a pixel underline: dashes at rest, solid on hover. The line button tightens its dashes instead." },
  { code: "I04", name: "Index tabs", note: "The nav. Hover pulls a tab up; the section you're reading is the tab in front, in the same stock as the sheet." },
  { code: "I05", name: "Punch number", note: "Arrives as a 3 × 5 pixel figure. Once it's fully on screen, the cells fall out like chads and the print is underneath." },
  { code: "I06", name: "Sticker, lift and drop", note: "Hover lifts it, holding lifts it higher and tilts it, letting go lays it down on the nearest square. Space picks it up, arrows move it." },
  { code: "I07", name: "Footprints", note: "Tuck's boots print in iron. Each print is wet for a moment, then dries into the paper over 7 seconds." },
  { code: "I08", name: "Receipt toast", note: "Slides up from the bottom edge as a slip with a torn top, stays 2.6 seconds, and goes back down. Screen readers hear it once." },
  { code: "I09", name: "Taped tooltip", note: "A sticker note taped above the term. Opens on hover and on keyboard focus." },
  { code: "I10", name: "Ask field", note: "One line on lined paper. Tuck sits on the slip and thinks while you type. He never answers. Send opens your mail app; on the site an AI answers from my résumés." },
  { code: "I11", name: "Pick him up", note: "Drag Tuck by the hood. He kicks, then drops onto the nearest clear floor. The button brings him here if he's wandered off." },
  { code: "I12", name: "The mark, live", note: "The pixel mark blinks every 4 seconds. Hover the cut mark and the scarf lifts off the card." },
  { code: "I13", name: "Focus ring", note: "A 3px rhodamine ring, 3px off the edge, on everything Tab can reach. The Ask line thickens instead." },
  { code: "I14", name: "Cursor", note: "The system cursor, always. A hand on things you can press, an I-beam in fields, an open hand over Tuck. Nothing follows the mouse." },
  { code: "I15", name: "Timeline strip", note: "Every strip of tape is a button. Pick one and it rises; its dates and what I did there open on the slip below." },
  { code: "I16", name: "Walk it", note: "Tuck walks the long strip end to end, leaving prints and reading each chapter out as he passes it." },
];
export const ix = (code: string) => INTERACTIONS.find((i) => i.code === code)!;

/* ------------------------------------------------------------ screens */

// The portfolio's screens. The site is one page: S01 to S05 are its sections, in order, and the book
// renders each from the real component in components/site. S06 and S07 are the 404 and the résumé.
export const SCREENS: { code: string; name: string; path: string; note: string }[] = [
  { code: "S01", name: "Home", path: "/", note: "A first visit opens with my name building itself out of pixels while Tuck walks along it; the cells punch out and the printed name flies up to become the headline. Then the role, chips for where, the pitch (\"I build agents\", the noun breaking into pixels and the next gathering), the buttons, and a card for recruiters with Tuck living on it (he waves, knocks on its tabs, sits on its edge, reacts to a click): Hiring for and Ask me (an AI answers from my résumés and says where it looked). Everything on the squares of the paper. My GitHub, live, along the fold. Then \"I build what's missing, fix what's broken, and ship what works.\" told as you scroll, my intro (India, USA, Next), and the apps I use every day." },
  { code: "S02", name: "Projects", path: "/#projects", note: "A deck of ten on one stage, one sheet at a time: the number, the name, one line, the stack, the GitHub button and the repo's own screenshots. Flip with the tabs, Previous and Next, the arrow keys or a swipe. \"Details\" opens the rest in place." },
  { code: "S03", name: "Experience", path: "/#experience", note: "The timeline with \"walk it with Tuck\", then the roles on index tabs with education and skills. Each role shows its first point; \"All of it\" opens the rest." },
  { code: "S04", name: "Research", path: "/#research", note: "The citation total, live from OpenAlex, beside every paper in one tight row. Authors, links and the patents open in place." },
  { code: "S05", name: "Contact", path: "/#contact", note: "Where the page ends: my email large, a press button that opens mail, a copy control and my profiles." },
  { code: "S06", name: "404", path: "/somewhere-old", note: "Tuck by a blank signpost, one line from each of us, and the way back to the start or the projects." },
  { code: "S07", name: "Résumé header", path: "résumé, A4", note: "The secondary lockup, my role and one contact line. Email only, never the phone." },
];
