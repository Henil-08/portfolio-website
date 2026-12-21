// Colour and motion tokens. Carbon and Bone carry the page; Surge is the one electric colour and
// is spent on the thing that is moving or the number that matters.
export const CARBON = [
  ["0", "#ffffff"],
  ["25", "#f7f5f0"],
  ["50", "#eeebe4"],
  ["100", "#e2ded5"],
  ["200", "#cbc6bc"],
  ["300", "#a8a49b"],
  ["400", "#86837c"],
  ["500", "#67655f"],
  ["600", "#4a4945"],
  ["700", "#333230"],
  ["800", "#222221"],
  ["850", "#19191a"],
  ["900", "#111112"],
  ["950", "#0a0a0b"],
] as const;

export const SURGE = [
  ["50", "#fff0f4"],
  ["100", "#ffd7e2"],
  ["200", "#ffaec5"],
  ["300", "#ff80a3"],
  ["400", "#ff5285"],
  ["500", "#ff2d6b"],
  ["600", "#e0134f"],
  ["700", "#b20c3e"],
  ["800", "#7e082c"],
  ["900", "#4a051a"],
] as const;

export const SIGNAL = [
  ["Info", "#4cc3ff"],
  ["Success", "#2fd69a"],
  ["Warning", "#ffc53d"],
  ["Danger", "#ff6a3d"],
] as const;

/** Data series in order. Surge is always the series that matters; the rest step back. */
export const DATA = [
  ["Surge", "#ff2d6b"],
  ["Ice", "#4cc3ff"],
  ["Bone", "#cbc6bc"],
  ["Ash", "#67655f"],
] as const;

/** Semantic roles, dark and light. Components only use these names. */
export const ROLES: [string, string, string][] = [
  ["bg", "#0a0a0b", "#eeebe4"],
  ["surface", "#111112", "#f7f5f0"],
  ["surface-2", "#19191a", "#e2ded5"],
  ["line", "#222221", "#cbc6bc"],
  ["text", "#eeebe4", "#0a0a0b"],
  ["text-2", "#a8a49b", "#4a4945"],
  ["text-3", "#67655f", "#86837c"],
  ["accent", "#ff2d6b", "#ff2d6b"],
  ["on-accent", "#0a0a0b", "#0a0a0b"],
  ["accent-text", "#ff5285", "#b20c3e"],
];

/** Easing and duration tokens. Things leave fast and land with a snap. */
export const EASES = [
  { name: "sprint", curve: [0.12, 0.9, 0.18, 1] as const, use: "Numbers counting, bars filling. Fast off the line, long lean to the finish." },
  { name: "snap", curve: [0.3, 1.5, 0.5, 1] as const, use: "Rings closing, toggles, the nav marker. Overshoots once and locks." },
  { name: "stride", curve: [0.6, 0, 0.2, 1] as const, use: "Panels and page moves. Even, confident, no float." },
  { name: "brake", curve: [0.5, 0, 0.9, 0.4] as const, use: "Exits only. Gone before you miss it." },
];

export const DURATIONS = [
  ["tick", 90, "hover, press"],
  ["snap", 280, "toggles, markers"],
  ["stride", 480, "panels, reveals"],
  ["sprint", 900, "counts, fills"],
  ["lap", 1400, "hero count, rings"],
] as const;
