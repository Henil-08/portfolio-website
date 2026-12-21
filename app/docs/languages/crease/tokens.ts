// Colour tokens. Paper carries the screen, Ink carries the words, and Fold is the colour on the
// inside of the sheet: it only shows where something has been folded or opened.
export const PAPER = [
  ["0", "#ffffff"],
  ["25", "#faf8f3"],
  ["50", "#f3f0e9"],
  ["100", "#e8e4da"],
  ["200", "#d6d0c3"],
  ["300", "#bab3a4"],
  ["400", "#999284"],
  ["500", "#787266"],
  ["600", "#59544c"],
  ["700", "#3d3a35"],
  ["800", "#282623"],
  ["900", "#191816"],
  ["950", "#111110"],
] as const;

export const FOLD = [
  ["50", "#e5f8f1"],
  ["100", "#c0eedd"],
  ["200", "#8de0c4"],
  ["300", "#4fcda6"],
  ["400", "#19b98b"],
  ["500", "#00a67c"],
  ["600", "#008a68"],
  ["700", "#006d53"],
  ["800", "#00513e"],
  ["900", "#00362a"],
] as const;

/** The four faces of a fold under one light. Every folded surface uses exactly these. */
export const FACETS = [
  ["Lit", "#4fcda6", "fold 300 · facing the light"],
  ["Face", "#00a67c", "fold 500 · the brand colour"],
  ["Shade", "#006d53", "fold 700 · turned away"],
  ["Crease", "#00362a", "fold 900 · inside the valley"],
] as const;

export const PAPER_FACETS = [
  ["Lit", "#ffffff"],
  ["Face", "#f3f0e9"],
  ["Shade", "#d6d0c3"],
  ["Crease", "#999284"],
] as const;

export const SIGNAL = [
  ["Info", "#3d6bf2"],
  ["Done", "#00a67c"],
  ["Warning", "#e3a21a"],
  ["Danger", "#e0483f"],
] as const;

export const DATA = ["#00a67c", "#191816", "#3d6bf2", "#bab3a4", "#8de0c4"];

/** Semantic roles, light and dark. Components only ever use these names. */
export const ROLES: [string, string, string][] = [
  ["bg", "#f3f0e9", "#111110"],
  ["surface", "#faf8f3", "#191816"],
  ["surface-2", "#e8e4da", "#232220"],
  ["line", "#d6d0c3", "#2f2d29"],
  ["text", "#191816", "#f3f0e9"],
  ["text-2", "#59544c", "#bab3a4"],
  ["text-3", "#787266", "#787266"],
  ["fold", "#00a67c", "#19b98b"],
  ["on-fold", "#111110", "#111110"],
  ["fold-text", "#006d53", "#4fcda6"],
];

/** Motion tokens. A fold has weight: slow out of rest, decisive into place. */
export const MOTION = [
  ["crease", "120ms", "cubic-bezier(.3, 0, .2, 1)", "press: the surface takes a crease", [0.3, 0, 0.2, 1]],
  ["fold", "560ms", "cubic-bezier(.65, 0, .25, 1)", "a panel turns over its crease", [0.65, 0, 0.25, 1]],
  ["unfold", "720ms", "cubic-bezier(.2, .75, .15, 1)", "content opens out flat", [0.2, 0.75, 0.15, 1]],
  ["land", "220ms", "cubic-bezier(.3, 1.5, .5, 1)", "a flap settles on the sheet", [0.3, 1.5, 0.5, 1]],
] as const;
