// The written spec. Same content as docs/identity/squared.md, kept as data so the page can typeset it.
// The rules, interactions and screens come from data.ts, the same lists the sheets above render.
import { INTERACTIONS, RULES, SAY, SCREENS } from "./data";

/** wrap: the table's first column may wrap (it holds sentences, not token names) */
export type Block = { h: string; p?: string[]; li?: string[]; table?: string[][]; wrap?: boolean };

export const SPEC: Block[] = [
  {
    h: "Idea",
    p: [
      "Squared puts a pixel creature on real paper. The digital layer (Tuck, numbers before they're checked, anything live) is drawn in pixels. Everything settled is paper and print: cut, taped, stamped, pressed.",
      "The meeting point is the signature: things arrive as pixels and get printed. A number shows up as a 3 × 5 pixel figure; once it's true and on screen its cells drop out like punched chads and the printed figure is underneath.",
    ],
  },
  {
    h: "Principles",
    li: [
      "Pixels are live, paper is settled. A thing is one or the other at any moment; the change from one to the other is the show.",
      "Everything is a stock you could buy: card, squared, lined, sticker, chipboard, tape.",
      "Paper has weight. It lifts, lays down and casts a soft short shadow. Pixels don't; they jump whole cells.",
      "Three inks. Iron for words, patina for Tuck and the mark, rhodamine for the one thing to press.",
      "Few words. First person for Henil, deadpan pixels for Tuck.",
    ],
  },
  {
    h: "Logo",
    p: ["The logo is a mark: Tuck's hood, drawn on a 16 × 16 grid. It is not a name, not a letter h, not a lowercase wordmark."],
    li: [
      "Pixel version for screens: one rect per cell, crisp edges. Sizes are whole multiples of 16 (16, 32, 48, 64, 128...). Never below 16.",
      "Cut version for print, motion and big moments: four pieces of paper (iron face, patina hood with the face hole, rhodamine scarf and tassel, two paper chads for eyes) with real shadows.",
      "Printed version: one ink, rubber-stamp wear. Iron, patina deep or rhodamine.",
      "Clear space: two cells on every side. Minimum: 16px on screen, 8mm in print.",
      "On iron the face is the ground. On patina use one-colour sticker white; on rhodamine, one-colour iron.",
      "Secondary lockup: mark plus Henil Gajjar in Alegreya 800, name cap height equal to the hood's height. Only where the name must be said.",
      "Don't rotate, round off, stretch, outline, recolour the face, or add gradients or gloss.",
      "Motion: cells stamp in row by row, top to bottom, 55ms a row; the pixels lift away and the cut pieces settle as paper; then a blink every 4s.",
    ],
  },
  {
    h: "Palette tokens",
    table: [
      ["Token", "Hex", "Role"],
      ["--sq-card", "#F2EDE1", "Paper. The default page."],
      ["--sq-sticker", "#FFFDF8", "Top stock, stickers, Tuck's die-cut edge."],
      ["--sq-chip", "#D8CFBC", "Chipboard desk, backing boards."],
      ["--sq-iron", "#161D33", "Text, outlines, Tuck's face. Night paper."],
      ["--sq-iron-70", "#4A5068", "Second-level text (6.8:1 on card)."],
      ["--sq-patina", "#0B807A", "Tuck's cloak, the mark, done states."],
      ["--sq-patina-deep", "#075C58", "Patina for small text (6.7:1 on card)."],
      ["--sq-rhod", "#E5336B", "The one action, now, the scarf."],
      ["--sq-rhod-deep", "#AE1F4E", "Rhodamine for small text (5.8:1 on card)."],
      ["Night: --sq-carbon", "#222B45", "Sheets on the night desk."],
      ["Night: patina lit", "#3CC2B4", "7.6:1 on iron."],
      ["Night: rhodamine lit", "#FF6B93", "6.2:1 on iron."],
    ],
  },
  {
    h: "Type scale",
    p: ["Alegreya (Huerta Tipográfica) for everything printed. Pixelify Sans for Tuck's voice, live states and numbers before they print."],
    table: [
      ["Step", "Size / line", "Face"],
      ["Poster", "120 / 108", "Alegreya 900"],
      ["Title", "64 / 64", "Alegreya 800"],
      ["Head", "40 / 42", "Alegreya 800"],
      ["Sub", "24 / 30", "Alegreya 700"],
      ["Body", "19 / 28.5", "Alegreya 400"],
      ["Note", "15 / 22", "Alegreya 400 italic"],
      ["Pixel", "22 / 22", "Pixelify Sans 500"],
      ["Pixel small", "15 / 16.5", "Pixelify Sans 500"],
    ],
    li: ["Sentence case. No letter-spaced capitals.", "Pixelify never below 15px, never italic, never more than one line.", "Italic Alegreya is the pencil: notes and captions, never headings."],
  },
  {
    h: "Voice and rules",
    p: ["Henil writes in plain first person, sentence case, with real facts from content/*.ts. Tuck says a few deadpan words in Pixelify Sans and never speaks for Henil. No hype words, no AI tells, no em-dash flourishes, no exclamation marks."],
    li: RULES.map(([t, b], i) => `R${String(i + 1).padStart(2, "0")} ${t}. ${b}`),
    table: [["Write", "Not"], ...SAY.map(([y, n]) => [y, n])],
    wrap: true,
  },
  {
    h: "Spacing and layout",
    li: [
      "One square = 24px. Spacing tokens: hair 4, nib 8, pinch 12, square 24, two 48, three 72, five 120.",
      "Sheets are 49 squares (1176px) wide, 12 columns, one-square gutters.",
      "Sheets may overlap and tilt up to 2°. Content inside a sheet stays square to it.",
      "Heights: printed (no shadow), laid (0 1px 0 + 0 3px 6px at 18%), lifted (0 14px 22px -8px at 30%), held (0 26px 36px -10px at 28%).",
    ],
  },
  {
    h: "Motion tokens",
    table: [
      ["Token", "Value", "Use"],
      ["--sq-frame", "steps(1), 10 fps", "Tuck and anything made of pixels"],
      ["--sq-lay, --sq-lay-time", "320ms cubic-bezier(.3,1.5,.5,1)", "Paper put down"],
      ["--sq-lift, --sq-lift-time", "180ms cubic-bezier(.2,.8,.2,1)", "Paper picked up"],
      ["--sq-press-in, --sq-press-out", "90ms in, 260ms out", "Buttons"],
      ["--sq-punch-time, --sq-punch-stagger", "600ms cubic-bezier(.5,0,.9,.6), 0–260ms stagger", "Pixels dropping out as chads"],
      ["--sq-ink-time", "420ms ease-out", "Print spreading in"],
      ["--sq-dry-time", "7s linear", "Footprints fading"],
      ["--sq-blink-time, --sq-blink-every", "120ms every 4s", "The mark and Tuck"],
    ],
  },
  {
    h: "Interactions",
    p: ["Every interaction has a code, in the order the Interactions sheet shows them. Each is the real part from components/squared."],
    table: [["Code", "Interaction", "What happens"], ...INTERACTIONS.map((i) => [i.code, i.name, i.note])],
  },
  {
    h: "Character rules",
    li: [
      "Tuck is a pixel sprite, 22 × 24 cells, shown at whole multiples only. Never rotated, smoothed or scaled to a fraction.",
      "In this world he is a die-cut sticker: one cell of sticker white around his outline and one soft paper shadow. Lifted, the shadow moves out and softens.",
      "Inks: patina cloak (#0B807A, shade #075C58), rhodamine scarf (#E5336B, shade #AE1F4E), iron face and outline, sticker-white eyes.",
      "He stands on real edges (headings, cards, tape strips, buttons), falls when they end, climbs what he bumps into, can be picked up and thrown.",
      "He leaves iron footprints that dry in 7 seconds. He carries numbers to their projects and presses them into print. He can walk the timeline end to end.",
      "He speaks in Pixelify, a few words, deadpan. He never speaks for Henil, never covers what you're reading, never sparkles or blushes, never appears twice.",
      "House rule: he never stands, sits or lands on text, the floor included. If he ends up over words he walks to the nearest clear spot; if there is none he steps off, or leaves and comes back later.",
      "UI states: hello (wave), loading (carries a chip), empty (knocks on an empty box), error (looks at a torn sheet), success (cheers in falling chads), 404 (by a blank signpost).",
    ],
  },
  {
    h: "Component specs",
    li: [
      "All of these are built once in components/squared (import from @/components/squared); this book renders them.",
      "Button, press: rhodamine card, iron Alegreya 700 at 19px, 2px iron edge below. Pressed: moves 2px into the card and the edge disappears. One per view.",
      "Button, plain: sticker stock, iron outline, laid shadow. Line: text with a pixel underline.",
      "Nav: index tabs on a desk strip that stays at the top of the window: the pixel mark (back to the top), then one tab per section of the page. The section you're reading is the tab in front, shares the sheet's stock and carries aria-current=\"location\".",
      "Projects deck: one compact stage, one project sheet at a time, the pile peeking out underneath. Tabs name every project and mark the ones you've seen. Flip with the tabs, Previous and Next, the arrow keys or a swipe; a flip is 200ms of paper, none under reduced motion. Each sheet has the repo's screenshots and a GitHub button; \"Details\" opens the rest in place.",
      "Project card: lined index card with a ring hole, the number as a punch figure (pixels, then print), label in italic, name in Alegreya 700, tags in a plain line. Given a link, the name is the link and the whole card is its hit area.",
      "Ask: one line on lined paper, a press button, and Tuck thinking while you type. It opens mail to the real address.",
      "Toast: a receipt slip that slides up from the bottom edge with a torn top. 2.6s.",
      "Tooltip: a small sticker note, taped, above the term. Opens on hover and focus.",
      "Research list: one row per paper, newest first. The citation count sits in front of the paper, printed; \"under review\" and \"patent pending\" are pixel stickers, because they're still happening. The total is a punch number, counted by OpenAlex and refreshed daily, with a link to Google Scholar.",
      "Timeline: squared paper, one square per month, heavy line on each January, the story's chapters as index tabs, each role or degree a strip of tape cut to its months (patina for jobs, white label for degrees), a rhodamine pin for now. The long strip is a ledge Tuck walks end to end.",
    ],
  },
  {
    h: "Screens",
    p: [
      "The site is one page. S01 to S05 are its sections, top to bottom, each rendered in the book from the real component in components/site, so the blueprint and the page can't drift. S06 and S07 are the 404 and the résumé header. Every section has a skim layer a visitor in a hurry reads in seconds and opens its depth in place.",
      "The index tabs stay at the top of the window and follow the section you're reading. The old addresses redirect: /work to /#projects, /work/<slug> to /#<slug>, /research to /#research. A screen lays itself out for the width of its frame, so the book shows desktop and phone from the same code.",
    ],
    table: [["Code", "Screen", "What's on it"], ...SCREENS.map((s) => [s.code, `${s.name} (${s.path})`, s.note])],
  },
  {
    h: "Accessibility",
    li: [
      "Body text is iron on card, 14.3:1. Small coloured text uses the deep tints (all above 5.7:1).",
      "Rhodamine with iron is 4.0:1, so the press button's label is 19px bold (large text, AA).",
      "Patina on card is 4.1:1: fine for the mark and large type, not for small text.",
      "Everything Tuck does is decoration: the canvas is one labelled image, his lines are not announced, and every job he does has a plain button that works without him.",
      "Every control takes keyboard focus with a 3px rhodamine ring and answers to at least 44 × 44px.",
      "Reduced motion: Tuck sits on the title and stays (on a clear spot, or not at all), numbers arrive printed, nothing lifts, falls or stamps in.",
      "Pixel type is never used for anything you need to read twice.",
    ],
  },
];
