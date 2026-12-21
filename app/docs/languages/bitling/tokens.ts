// Colour tokens. Paper and ink carry almost every pixel. Cobalt is the one brand colour: actions,
// selection, the thing you can press. Flare is not a colour you design with. It is one pixel: Bit's
// eye, or the single live thing on a screen.
export const PAPER = [
  ["0", "#ffffff"],
  ["25", "#f7f6f2"],
  ["50", "#efeee9"],
  ["100", "#e3e2dc"],
  ["200", "#cdccc5"],
  ["300", "#aaa9a2"],
  ["400", "#858479"],
  ["500", "#6f6e68"],
  ["600", "#4d4c48"],
  ["700", "#363532"],
  ["800", "#242422"],
  ["900", "#171716"],
  ["950", "#0e0e0d"],
] as const;

export const COBALT = [
  ["50", "#eef0ff"],
  ["100", "#dde1ff"],
  ["200", "#bac3ff"],
  ["300", "#919eff"],
  ["400", "#6474ff"],
  ["500", "#2f45ff"],
  ["600", "#2335d9"],
  ["700", "#1b29ab"],
  ["800", "#151f7d"],
  ["900", "#0f1652"],
] as const;

export const FLARE = [
  ["300", "#ffa27d"],
  ["400", "#ff7b48"],
  ["500", "#ff5a1f"],
  ["600", "#e2440c"],
  ["700", "#b03509"],
] as const;

export const SIGNAL = [
  ["Info", "#2f45ff"],
  ["Success", "#12895a"],
  ["Warning", "#c98a06"],
  ["Danger", "#d92d3a"],
] as const;

/** Data series, in order. Cobalt leads; ink and its tints follow; flare only for the one outlier. */
export const DATA = ["#2f45ff", "#363532", "#919eff", "#aaa9a2", "#ff5a1f"];

/** Semantic roles, light and dark. Components only ever use these names. */
export const ROLES: [string, string, string][] = [
  ["bg", "#f7f6f2", "#0e0e0d"],
  ["surface", "#ffffff", "#171716"],
  ["surface-2", "#efeee9", "#1f1f1d"],
  ["line", "#e3e2dc", "#2a2a27"],
  ["line-2", "#cdccc5", "#3a3a36"],
  ["text", "#0e0e0d", "#efeee9"],
  ["text-2", "#4d4c48", "#aaa9a2"],
  ["text-3", "#6f6e68", "#858479"],
  ["accent", "#2f45ff", "#6474ff"],
  ["on-accent", "#ffffff", "#0e0e0d"],
  ["accent-text", "#2335d9", "#919eff"],
  ["bit", "#0e0e0d", "#efeee9"],
  ["hot", "#ff5a1f", "#ff6a33"],
];

/** Measured contrast (WCAG 2.x) of the pairs that carry text. */
export const CONTRAST: [string, string, string][] = [
  ["text on bg", "17.9", "AAA"],
  ["text-2 on bg", "7.95", "AAA"],
  ["text-3 on bg", "4.73", "AA"],
  ["cobalt on bg", "5.68", "AA"],
  ["white on cobalt", "6.15", "AA"],
  ["ink on cobalt 400 (dark)", "5.04", "AA"],
  ["flare on bg", "2.88", "pixels only"],
];
