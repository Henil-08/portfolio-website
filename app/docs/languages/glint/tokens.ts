// Colour tokens. Graphite carries the surfaces; Lamp is the only colour, and it is always light:
// a rim, a catchlight, the one number that matters. Never a fill for large areas.
export const GRAPHITE = [
  ["0", "#FFFFFF"],
  ["25", "#F9F9F7"],
  ["50", "#F4F4F1"],
  ["100", "#E8E8E4"],
  ["200", "#D3D4D1"],
  ["300", "#B3B5B9"],
  ["400", "#8E9198"],
  ["500", "#6E717A"],
  ["600", "#4F525A"],
  ["700", "#36383F"],
  ["800", "#24262B"],
  ["850", "#1A1B1F"],
  ["900", "#131417"],
  ["950", "#0D0E11"],
] as const;

export const LAMP = [
  ["50", "#FFF8EC"],
  ["100", "#FFEED0"],
  ["200", "#FFDFA6"],
  ["300", "#FFCF7D"],
  ["400", "#FFBF57"],
  ["500", "#F0A53A"],
  ["600", "#CF8622"],
  ["700", "#A9670E"],
  ["800", "#8A5408"],
  ["900", "#5A3605"],
] as const;

/** Signals are lights too: each one has a lamp hue for dark and a deeper ink for light. */
export const SIGNAL = [
  ["Info", "Ice", "#8CCBFF", "#1F6FB5"],
  ["Success", "Moss", "#6FD3A0", "#1E7F52"],
  ["Warning", "Lamp", "#FFBF57", "#8A5408"],
  ["Danger", "Ember", "#FF7466", "#C2372A"],
] as const;

export const DATA = [
  ["Lamp", "#FFBF57"],
  ["Ice", "#8CCBFF"],
  ["Porcelain", "#D3D4D1"],
  ["Ember", "#FF7466"],
  ["Slate", "#6E717A"],
] as const;

/** Semantic roles: [token, light, dark, what it is for]. Components only use these names. */
export const ROLES: [string, string, string, string][] = [
  ["bg", "#F4F4F1", "#0D0E11", "the room"],
  ["surface", "#FFFFFF", "#131417", "panels"],
  ["surface-2", "#F9F9F7", "#1A1B1F", "inset, fields"],
  ["border", "#E3E3DF", "#24262B", "hairlines"],
  ["text", "#131417", "#E8E8E4", "reading"],
  ["text-2", "#4F525A", "#9A9CA3", "secondary"],
  ["text-3", "#7A7D85", "#6E717A", "labels only"],
  ["lamp", "#F0A53A", "#FFBF57", "light: rims, glints"],
  ["lamp-text", "#8A5408", "#FFBF57", "accent as text"],
  ["on-lamp", "#131417", "#131417", "text on lamp"],
];

/** Contrast of the pairs that carry text, measured (WCAG 2.x). */
export const CONTRAST: [string, string, string][] = [
  ["text on bg", "16.7", "15.7"],
  ["text-2 on bg", "7.1", "7.0"],
  ["text-3 on bg", "3.7", "4.0"],
  ["lamp-text on bg", "5.7", "11.8"],
  ["on-lamp on lamp", "8.9", "11.3"],
];

export const EASE = [
  { name: "settle", curve: [0.22, 1, 0.36, 1] as const, ms: "480", use: "things arriving, panels, cards" },
  { name: "glide", curve: [0.65, 0, 0.35, 1] as const, ms: "1400", use: "a glint sweeping an edge" },
  { name: "press", curve: [0.3, 0, 0.2, 1] as const, ms: "120", use: "buttons going down" },
  { name: "follow", curve: [0.12, 0.6, 0.2, 1] as const, ms: "lerp .12", use: "the lamp trailing the pointer" },
];

export const DURATIONS = [
  ["instant", "80"],
  ["press", "120"],
  ["quick", "220"],
  ["settle", "480"],
  ["sweep", "1400"],
] as const;
