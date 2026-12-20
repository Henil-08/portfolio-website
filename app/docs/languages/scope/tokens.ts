// Colour tokens. Graphite carries almost every pixel; Phosphor amber is the one loud colour and is
// spent on a single thing per screen (the live trace, the key number or the primary action).
export const GRAPHITE = [
  ["0", "#ffffff"],
  ["25", "#f7f5f0"],
  ["50", "#f0ede6"],
  ["100", "#e3dfd6"],
  ["200", "#c9c5bb"],
  ["300", "#a3a7b0"],
  ["400", "#7c828f"],
  ["500", "#5c6270"],
  ["600", "#3e434f"],
  ["700", "#2a2e39"],
  ["800", "#1d202a"],
  ["850", "#151821"],
  ["900", "#0e1015"],
  ["950", "#07080b"],
] as const;

export const PHOSPHOR = [
  ["50", "#fff8e6"],
  ["100", "#ffecb8"],
  ["200", "#ffdc85"],
  ["300", "#ffcb52"],
  ["400", "#ffbd29"],
  ["500", "#ffb000"],
  ["600", "#d99300"],
  ["700", "#b07400"],
  ["800", "#8a5600"],
  ["900", "#5c3900"],
] as const;

/** Data channels, in order. CH1 is amber and only ever the series that matters. */
export const CHANNELS = [
  ["CH1", "#ffb000", "#b07400"],
  ["CH2", "#5fb6c8", "#2f7f91"],
  ["CH3", "#9cb77e", "#5e7a43"],
  ["CH4", "#8c93a3", "#5f6677"],
] as const;

export const SIGNAL = [
  ["Pass", "#5cc28a"],
  ["Warn", "#f0883e"],
  ["Fail", "#f2564b"],
  ["Info", "#5fb6c8"],
] as const;

/** Semantic roles: dark (the default) and bench (light). Components only ever use these names. */
export const ROLES: [string, string, string][] = [
  ["bg", "#07080b", "#f0ede6"],
  ["surface", "#0e1015", "#f7f5f0"],
  ["surface-2", "#151821", "#e3dfd6"],
  ["border", "#1d202a", "#d6d1c6"],
  ["grid", "#ffffff0d", "#0e10150f"],
  ["text", "#eceae4", "#0e1015"],
  ["text-2", "#a3a7b0", "#3e434f"],
  ["text-3", "#7c828f", "#5c6270"],
  ["accent", "#ffb000", "#ffb000"],
  ["on-accent", "#07080b", "#07080b"],
  ["accent-text", "#ffb000", "#8a5600"],
  ["trace", "#ffb000", "#b07400"],
];
