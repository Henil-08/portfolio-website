// Squared tokens, typed. The same values as tokens.css, for code that draws (canvas, SVG export,
// OG images) and for docs that print them. Change a value in both places or neither.

/** The inks and stocks. These never change with the theme. */
export const INK = {
  card: "#F2EDE1",
  cardShade: "#E9E2D2",
  sticker: "#FFFDF8",
  backing: "#F7F4EC",
  chip: "#D8CFBC",
  chipLight: "#EBE5D8",
  chipDeep: "#B8AD96",
  iron: "#161D33",
  iron70: "#4A5068",
  carbon: "#222B45",
  patina: "#0B807A",
  patinaDeep: "#075C58",
  patinaLit: "#3CC2B4",
  rhod: "#E5336B",
  rhodDeep: "#AE1F4E",
  rhodLit: "#FF6B93",
  eye: "#FBF8F1",
} as const;

export type InkName = keyof typeof INK;

/** What components read. Day and night assign different inks to the same role. */
export type Role = "desk" | "paper" | "stock" | "ink" | "ink2" | "accent" | "accentText" | "press" | "pressEdge" | "pressInk" | "nowText" | "focus";

export const ROLES: Record<"day" | "night", Record<Role, InkName>> = {
  day: {
    desk: "chip",
    paper: "card",
    stock: "sticker",
    ink: "iron",
    ink2: "iron70",
    accent: "patina",
    accentText: "patinaDeep",
    press: "rhod",
    pressEdge: "rhodDeep",
    pressInk: "iron",
    nowText: "rhodDeep",
    focus: "rhod",
  },
  night: {
    desk: "iron",
    paper: "carbon",
    stock: "carbon",
    ink: "card",
    ink2: "chip",
    accent: "patinaLit",
    accentText: "patinaLit",
    press: "rhodLit",
    pressEdge: "rhod",
    pressInk: "iron",
    nowText: "rhodLit",
    focus: "rhodLit",
  },
};

/** Type steps: size / line height in px, face and weight. */
export const TYPE = {
  poster: { size: 120, line: 108, face: "print", weight: 900 },
  title: { size: 64, line: 64, face: "print", weight: 800 },
  head: { size: 40, line: 42, face: "print", weight: 800 },
  sub: { size: 24, line: 30, face: "print", weight: 700 },
  body: { size: 19, line: 28.5, face: "print", weight: 400 },
  note: { size: 15, line: 22, face: "print", weight: 400, italic: true },
  pixel: { size: 22, line: 22, face: "pixel", weight: 500 },
  pixelSmall: { size: 15, line: 16.5, face: "pixel", weight: 500 },
} as const;

/** Spacing, counted in squares of the paper (one square = 24px). */
export const SPACE = { hair: 4, nib: 8, pinch: 12, square: 24, two: 48, three: 72, five: 120 } as const;
export const SHEET = { width: 1176, squares: 49, columns: 12, gutter: 24 } as const;

export const RADIUS = { slip: 3, button: 4, tab: 7, sticker: 10 } as const;

/** Heights: how far a piece of paper is off the one under it. */
export const SHADOW = {
  printed: "none",
  laid: "0 1px 0 rgba(22, 29, 51, 0.08), 0 3px 6px -1px rgba(22, 29, 51, 0.18)",
  lifted: "0 1px 0 rgba(22, 29, 51, 0.06), 0 14px 22px -8px rgba(22, 29, 51, 0.3)",
  held: "0 26px 36px -10px rgba(22, 29, 51, 0.28)",
} as const;

export const MOTION = {
  /** pixels: whole frames */
  frame: { easing: "steps(1, end)", fps: 10 },
  lay: { ms: 320, easing: "cubic-bezier(0.3, 1.5, 0.5, 1)" },
  lift: { ms: 180, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" },
  press: { inMs: 90, outMs: 260 },
  punch: { ms: 600, staggerMs: 260, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" },
  ink: { ms: 420, easing: "ease-out" },
  dry: { ms: 7000 },
  blink: { ms: 120, everyMs: 4000 },
  /** the mark builds in row by row */
  buildRowMs: 55,
} as const;

/* ------------------------------------------------------------ contrast */

const lin = (v: number) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * lin(((n >> 16) & 255) / 255) + 0.7152 * lin(((n >> 8) & 255) / 255) + 0.0722 * lin((n & 255) / 255);
};
/** WCAG contrast ratio between two hex colours, to one decimal. */
export const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return Math.round(((x + 0.05) / (y + 0.05)) * 10) / 10;
};

/**
 * Every text pairing the system uses, measured (WCAG 2, to two decimals). `use` says what the
 * pairing is allowed to carry: body (4.5:1 and up), large (bold 19px+ or 24px+, 3:1 and up) or
 * graphic (marks and pixel numerals, 3:1 and up).
 */
export const PAIRS: { fg: InkName; bg: InkName; ratio: number; use: "body" | "large" | "graphic"; where: string }[] = [
  { fg: "iron", bg: "card", ratio: 14.29, use: "body", where: "Body text on card" },
  { fg: "iron", bg: "sticker", ratio: 16.43, use: "body", where: "Slips, stickers, cards" },
  { fg: "iron", bg: "chipLight", ratio: 13.3, use: "body", where: "Chipboard sheets" },
  { fg: "iron", bg: "chip", ratio: 10.79, use: "body", where: "Tabs on the desk" },
  { fg: "iron", bg: "backing", ratio: 15.19, use: "body", where: "Sticker-sheet backing" },
  { fg: "iron", bg: "cardShade", ratio: 12.94, use: "body", where: "Back tabs" },
  { fg: "iron70", bg: "card", ratio: 6.81, use: "body", where: "Captions, ledes" },
  { fg: "iron70", bg: "sticker", ratio: 7.83, use: "body", where: "Notes on slips" },
  { fg: "iron70", bg: "chipLight", ratio: 6.34, use: "body", where: "Captions on chipboard sheets" },
  { fg: "iron70", bg: "chip", ratio: 5.14, use: "body", where: "Captions on the desk" },
  { fg: "patinaDeep", bg: "card", ratio: 6.71, use: "body", where: "Links, tags" },
  { fg: "patinaDeep", bg: "sticker", ratio: 7.71, use: "body", where: "Links on slips" },
  { fg: "rhodDeep", bg: "card", ratio: 5.79, use: "body", where: "Dates, now" },
  { fg: "rhodDeep", bg: "sticker", ratio: 6.65, use: "body", where: "Dates on slips" },
  { fg: "sticker", bg: "patinaDeep", ratio: 7.71, use: "body", where: "Timeline run strip" },
  { fg: "iron", bg: "rhod", ratio: 3.99, use: "large", where: "Press button label (19px bold only)" },
  { fg: "patina", bg: "card", ratio: 4.1, use: "graphic", where: "The mark, pixel numerals" },
  { fg: "patina", bg: "sticker", ratio: 4.71, use: "graphic", where: "Pixel numerals on slips" },
  { fg: "card", bg: "iron", ratio: 14.29, use: "body", where: "Night words, talk slides" },
  { fg: "patinaLit", bg: "iron", ratio: 7.61, use: "body", where: "Night links" },
  { fg: "rhodLit", bg: "iron", ratio: 6.18, use: "body", where: "Night press, now" },
  { fg: "card", bg: "carbon", ratio: 11.99, use: "body", where: "Night words on sheets" },
  { fg: "chip", bg: "carbon", ratio: 9.05, use: "body", where: "Night captions" },
  { fg: "patinaLit", bg: "carbon", ratio: 6.38, use: "body", where: "Night links on sheets" },
  { fg: "rhodLit", bg: "carbon", ratio: 5.19, use: "body", where: "Night dates on sheets" },
  { fg: "iron", bg: "rhodLit", ratio: 6.18, use: "body", where: "Night press label" },
];

/** Tuck's sprite inks (keys used in sprites.ts). */
export const TUCK_INK = {
  k: INK.iron,
  w: INK.patina,
  s: INK.patinaDeep,
  r: INK.rhod,
  d: INK.rhodDeep,
  e: INK.eye,
  y: INK.card,
  m: INK.rhodDeep,
  n: INK.iron,
} as const;
/** Tuck under a lamp: the night recolour. */
export const TUCK_NIGHT = { w: INK.patinaLit, s: "#23948A", r: INK.rhodLit, d: "#D8456F", m: "#D8456F" } as const;
