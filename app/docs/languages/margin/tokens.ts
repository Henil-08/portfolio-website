// Colour tokens. Paper and graphite carry the page; red pencil only ever marks something
// (a circled number, an underline, a note). Blue pencil is the quiet second voice: links and info.
export const PAPER = [
  ["0", "#fbf9f4"],
  ["50", "#f3efe6"],
  ["100", "#eae5da"],
  ["200", "#dad4c6"],
  ["300", "#bfb8a9"],
  ["400", "#9e968a"],
  ["500", "#81796e"],
  ["600", "#5e5850"],
  ["700", "#3e3a35"],
  ["800", "#2a2724"],
  ["850", "#23211e"],
  ["900", "#1b1916"],
  ["950", "#131210"],
] as const;

export const RED = [
  ["50", "#fbeae4"],
  ["100", "#f5d0c6"],
  ["200", "#eda898"],
  ["300", "#e8826b"],
  ["400", "#e3614a"],
  ["500", "#d9412b"],
  ["600", "#b5321f"],
  ["700", "#8e2717"],
  ["800", "#661c11"],
  ["900", "#3f120b"],
] as const;

export const SIGNAL = [
  ["Info · blue pencil", "#2f5da8"],
  ["Done · green ink", "#3d7a4e"],
  ["Check · ochre", "#b7791f"],
  ["Wrong · oxblood", "#9e2a2b"],
] as const;

/** Chart series, in order: ink first, red for the one that matters. */
export const DATA = ["#1b1916", "#d9412b", "#2f5da8", "#bfb8a9"];

/** Semantic roles, light and dark. Components only ever use these names. */
export const ROLES: [string, string, string][] = [
  ["bg", "#f3efe6", "#1b1916"],
  ["surface", "#fbf9f4", "#23211e"],
  ["surface-2", "#eae5da", "#2a2724"],
  ["rule", "#dad4c6", "#3e3a35"],
  ["text", "#1b1916", "#f3efe6"],
  ["text-2", "#5e5850", "#bfb8a9"],
  ["text-3", "#81796e", "#81796e"],
  ["pencil", "#d9412b", "#e3614a"],
  ["on-pencil", "#fbf9f4", "#1b1916"],
  ["link", "#2f5da8", "#8fb0e8"],
  ["primary", "#1b1916", "#f3efe6"],
];
