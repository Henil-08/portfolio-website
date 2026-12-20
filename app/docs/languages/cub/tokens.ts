// Colour tokens. Cream and cocoa carry most of every screen. Marigold is the warm spot: fills,
// stickers, Gir. It is never body text on cream (1.6:1); its text shade is Marigold 700.
export const CREAM = [
  ["0", "#fffcf6"],
  ["25", "#fbf4e8"],
  ["50", "#f4e8d4"],
  ["100", "#eadcc5"],
  ["200", "#d9c4a3"],
  ["300", "#bfa383"],
  ["400", "#9c8670"],
  ["500", "#806651"],
  ["600", "#5e4636"],
  ["700", "#46332a"],
  ["800", "#34261d"],
  ["900", "#2b1d14"],
  ["950", "#1e140e"],
] as const;

export const MARIGOLD = [
  ["50", "#fff6e3"],
  ["100", "#ffeabf"],
  ["200", "#ffd98a"],
  ["300", "#ffc65c"],
  ["400", "#ffb23f"],
  ["500", "#f29a1f"],
  ["600", "#d17c0c"],
  ["700", "#9a5507"],
  ["800", "#6e3d06"],
  ["900", "#4d2b06"],
] as const;

export const TOMATO = [
  ["100", "#fde0d6"],
  ["300", "#f7967a"],
  ["400", "#f2542d"],
  ["600", "#c23a17"],
  ["800", "#7a240e"],
] as const;

export const SAGE = [
  ["100", "#e6eee3"],
  ["300", "#9db89a"],
  ["400", "#7f9e7b"],
  ["600", "#4f6b4c"],
  ["800", "#2f412d"],
] as const;

export const SIGNAL = [
  ["Success", "#4f6b4c", "Sage 600"],
  ["Working", "#d17c0c", "Marigold 600"],
  ["Danger", "#c23a17", "Tomato 600"],
  ["Info", "#5e4636", "Cream 600"],
] as const;

export const DATA = ["#ffb23f", "#9db89a", "#f2542d", "#bfa383"];

/** Semantic roles, light and dark (cocoa night). Components only ever use these names. */
export const ROLES: [string, string, string][] = [
  ["bg", "#fbf4e8", "#1e140e"],
  ["surface", "#fffcf6", "#2a1d15"],
  ["surface-2", "#f4e8d4", "#36271d"],
  ["border", "#eadcc5", "#46332a"],
  ["edge", "#d9c4a3", "#0f0907"],
  ["text", "#2b1d14", "#fbf4e8"],
  ["text-2", "#5e4636", "#d9c7ae"],
  ["text-3", "#806651", "#a8917a"],
  ["accent", "#ffb23f", "#ffb23f"],
  ["on-accent", "#2b1d14", "#2b1d14"],
  ["accent-text", "#9a5507", "#ffc65c"],
];

/** Text pairs that pass, and the one that never ships. */
export const CONTRAST: [string, string, string, string][] = [
  ["Cocoa on cream", "#2b1d14", "#fbf4e8", "14.9"],
  ["Text 2 on cream", "#5e4636", "#fbf4e8", "8.0"],
  ["Marigold 700 on cream", "#9a5507", "#fbf4e8", "5.2"],
  ["Cocoa on marigold", "#2b1d14", "#ffb23f", "9.1"],
  ["Marigold on cocoa night", "#ffb23f", "#1e140e", "10.1"],
  ["Marigold on cream", "#ffb23f", "#fbf4e8", "1.6"],
];
