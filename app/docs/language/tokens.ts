// Colour tokens. Neutrals carry 95% of every screen; Volt is the one signature colour and is
// spent on a single thing per view (Dot's eyes, the primary action, the key number).
export const INK = [
  ["0", "#ffffff"],
  ["25", "#fafaf8"],
  ["50", "#f2f2ef"],
  ["100", "#e4e4e0"],
  ["200", "#cfcfca"],
  ["300", "#a9abaf"],
  ["400", "#8a8f9a"],
  ["500", "#6c717d"],
  ["600", "#4a4e58"],
  ["700", "#353843"],
  ["800", "#24262d"],
  ["900", "#131419"],
  ["950", "#0b0c0f"],
] as const;

export const VOLT = [
  ["50", "#f7fde4"],
  ["100", "#edfbc2"],
  ["200", "#dff88f"],
  ["300", "#d2f65f"],
  ["400", "#c6f432"],
  ["500", "#a9d61a"],
  ["600", "#84a912"],
  ["700", "#5f7c0c"],
  ["800", "#3f5308"],
  ["900", "#243005"],
] as const;

export const SIGNAL = [
  ["Info", "#3a7bff"],
  ["Success", "#84a912"],
  ["Warning", "#f5a524"],
  ["Danger", "#f04438"],
] as const;

export const DATA = ["#c6f432", "#3a7bff", "#ff7a59", "#a9abaf"];

/** Semantic roles, light and dark. Components only ever use these names. */
export const ROLES: [string, string, string][] = [
  ["bg", "#fafaf8", "#0b0c0f"],
  ["surface", "#ffffff", "#131419"],
  ["surface-2", "#f2f2ef", "#1b1d23"],
  ["border", "#e4e4e0", "#24262d"],
  ["text", "#0b0c0f", "#f2f2ef"],
  ["text-2", "#4a4e58", "#a9abaf"],
  ["text-3", "#8a8f9a", "#6c717d"],
  ["accent", "#c6f432", "#c6f432"],
  ["on-accent", "#0b0c0f", "#0b0c0f"],
  ["accent-text", "#5f7c0c", "#c6f432"],
];
