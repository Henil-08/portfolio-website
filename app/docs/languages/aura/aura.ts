// Aura: tokens and the colour maths behind the living field.
// The field is four moods that follow the clock. Every stop is a hex value; between moods the
// colours are blended in OKLab so the crossfade never goes muddy or grey.

export type MoodId = "night" | "morning" | "day" | "evening";

export type Mood = {
  id: MoodId;
  name: string;
  hours: string;
  /** The ground the light sits on. */
  base: string;
  /** Four lights, in order of strength. stops[0] is the lead light. */
  stops: [string, string, string, string];
  /** The glow colour components borrow when active. */
  key: string;
  /** Text that sits directly on the field. */
  on: string;
  names: [string, string, string, string, string];
  note: string;
};

export const MOODS: Mood[] = [
  {
    id: "morning",
    name: "Morning",
    hours: "05 – 10",
    base: "#efe7dc",
    stops: ["#f2a46f", "#f6d2a2", "#a7bcc6", "#e9c7b4"],
    key: "#e88c52",
    on: "#1d1a17",
    names: ["Oat", "Apricot", "Sand", "Fog", "Blush clay"],
    note: "Apricot through fog. Warm, low, still waking up.",
  },
  {
    id: "day",
    name: "Day",
    hours: "10 – 16",
    base: "#e8eeea",
    stops: ["#7fc2b4", "#e6dca4", "#b4d2df", "#4f9c90"],
    key: "#3f9585",
    on: "#13201d",
    names: ["Glacier", "Sea glass", "Straw", "Haze", "Lagoon"],
    note: "Sea glass and straw. Clear, cool, wide awake.",
  },
  {
    id: "evening",
    name: "Evening",
    hours: "16 – 21",
    base: "#2b1c18",
    stops: ["#d9612f", "#eea35a", "#56708a", "#8a3426"],
    key: "#f0884a",
    on: "#fbf1e8",
    names: ["Umber", "Ember", "Amber", "Slate", "Rust"],
    note: "Ember against slate. The warmest the system ever gets.",
  },
  {
    id: "night",
    name: "Night",
    hours: "21 – 05",
    base: "#081013",
    stops: ["#14514c", "#b9c99a", "#22385a", "#0f2f33"],
    key: "#b9c99a",
    on: "#e9efe6",
    names: ["Abyss", "Deep teal", "Lichen", "Midnight", "Petrol"],
    note: "Deep teal, with lichen for the one point of light.",
  },
];

export const MOOD = Object.fromEntries(MOODS.map((m) => [m.id, m])) as Record<MoodId, Mood>;

/** Where each mood peaks on the 24h clock. The field blends between neighbours. */
const PEAKS: [number, MoodId][] = [
  [2, "night"],
  [7.5, "morning"],
  [13, "day"],
  [19, "evening"],
  [26, "night"],
];

export function moodAt(h: number): MoodId {
  const x = ((h % 24) + 24) % 24;
  if (x >= 5 && x < 10) return "morning";
  if (x >= 10 && x < 16) return "day";
  if (x >= 16 && x < 21) return "evening";
  return "night";
}

export function clock(h: number) {
  const x = ((h % 24) + 24) % 24;
  const hh = Math.floor(x);
  const mm = Math.floor((x - hh) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

// ---------- colour maths ----------

export type RGB = [number, number, number];

export function hex(h: string): RGB {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function toHex([r, g, b]: RGB) {
  const c = (v: number) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

const lin = (v: number) => {
  const c = v / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
};
const gam = (v: number) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);

function toLab([r, g, b]: RGB): RGB {
  const R = lin(r), G = lin(g), B = lin(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function fromLab([L, a, b]: RGB): RGB {
  const l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3);
  return [
    gam(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    gam(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    gam(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

export function mix(a: string, b: string, t: number): string {
  const A = toLab(hex(a)), B = toLab(hex(b));
  return toHex(fromLab([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]));
}

export function luminance(h: string) {
  const [r, g, b] = hex(h).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** A resolved palette: what the field and the components actually paint with. */
export type Palette = { base: string; stops: [string, string, string, string]; key: string; on: string; mood: MoodId };

const ease = (t: number) => t * t * (3 - 2 * t);

export function paletteAt(h: number): Palette {
  let x = ((h % 24) + 24) % 24;
  if (x < PEAKS[0][0]) x += 24;
  let i = 0;
  while (i < PEAKS.length - 1 && x > PEAKS[i + 1][0]) i++;
  const [h0, m0] = PEAKS[i];
  const [h1, m1] = PEAKS[Math.min(i + 1, PEAKS.length - 1)];
  // Hold each mood near its peak, then blend: the day reads as four moods, not a rainbow.
  const raw = h1 === h0 ? 0 : (x - h0) / (h1 - h0);
  const t = ease(Math.max(0, Math.min(1, (raw - 0.3) / 0.4)));
  const A = MOOD[m0], B = MOOD[m1];
  const base = mix(A.base, B.base, t);
  const lightGround = luminance(base) > 0.22;
  const on = lightGround ? (luminance(A.base) > 0.22 ? A.on : B.on) : luminance(A.base) <= 0.22 ? A.on : B.on;
  return {
    base,
    stops: [0, 1, 2, 3].map((k) => mix(A.stops[k], B.stops[k], t)) as Palette["stops"],
    key: mix(A.key, B.key, t),
    on,
    mood: moodAt(h),
  };
}

export function paletteOf(id: MoodId): Palette {
  const m = MOOD[id];
  return { base: m.base, stops: m.stops, key: m.key, on: m.on, mood: id };
}

/** CSS custom properties for a palette, so every component can borrow the current light. */
export function paletteVars(p: Palette): React.CSSProperties {
  return {
    "--au-base": p.base,
    "--au-c1": p.stops[0],
    "--au-c2": p.stops[1],
    "--au-c3": p.stops[2],
    "--au-c4": p.stops[3],
    "--au-key": p.key,
    "--au-on": p.on,
  } as React.CSSProperties;
}

/** A still aura in pure CSS, for templates and first paint. Same layout as the live field. */
export function stillAura(p: Palette, seed = 0): string {
  const spots = [
    [22 + seed * 7, 78 - seed * 5, 70],
    [78 - seed * 6, 28 + seed * 4, 62],
    [62 + seed * 3, 86, 58],
    [12 + seed * 4, 18 + seed * 6, 52],
  ];
  const order = [0, 1, 2, 3];
  return [
    ...order.map((k) => {
      const [x, y, r] = spots[k];
      return `radial-gradient(${r}% ${r * 1.15}% at ${x}% ${y}%, ${p.stops[k]} 0%, ${p.stops[k]}b3 28%, ${p.stops[k]}00 72%)`;
    }),
    p.base,
  ].join(", ");
}

// ---------- the rest of the palette ----------

/** Stone: the neutral that carries 90% of every screen. Warm, low chroma, never pure grey. */
export const STONE = [
  ["0", "#ffffff"],
  ["25", "#f8f6f2"],
  ["50", "#f1eee8"],
  ["100", "#e4e0d8"],
  ["200", "#cdc8bd"],
  ["300", "#aaa59a"],
  ["400", "#89847a"],
  ["500", "#6b675e"],
  ["600", "#504d46"],
  ["700", "#383631"],
  ["800", "#252421"],
  ["900", "#171615"],
  ["950", "#0e0e0d"],
] as const;

/** Ember: the one fixed accent. Used for the flat logo on colour and for links in print. */
export const EMBER = [
  ["50", "#fdf2ea"],
  ["100", "#fadfcb"],
  ["200", "#f5bd97"],
  ["300", "#ef9a66"],
  ["400", "#e8804a"],
  ["500", "#d6652f"],
  ["600", "#b44f22"],
  ["700", "#8c3d1b"],
  ["800", "#622c15"],
  ["900", "#3d1c0e"],
] as const;

export const SIGNAL = [
  ["Success", "#3f9585", "Lagoon. Pulses once."],
  ["Info", "#56708a", "Slate."],
  ["Warning", "#c98a2c", "Amber, deepened."],
  ["Danger", "#c2452f", "Rust, brightened."],
] as const;

export const DATA = ["#3f9585", "#e8804a", "#56708a", "#b9c99a", "#aaa59a"];

/** Semantic roles, light and dark. Components only use these. */
export const ROLES: [string, string, string][] = [
  ["bg", "#f1eee8", "#0e0e0d"],
  ["surface", "#f8f6f2", "#171615"],
  ["surface-2", "#e9e5dd", "#1f1e1c"],
  ["line", "#dcd7cd", "#2a2926"],
  ["text", "#171615", "#f1eee8"],
  ["text-2", "#504d46", "#aaa59a"],
  ["text-3", "#6b675e", "#89847a"],
  ["primary", "#171615", "#f1eee8"],
  ["on-primary", "#f8f6f2", "#171615"],
  ["accent", "#8c3d1b", "#ef9a66"],
  ["glow", "mood key", "mood key"],
];

export const EASE = [
  { name: "breathe", css: "cubic-bezier(.45, 0, .55, 1)", p: [0.45, 0, 0.55, 1], use: "The idle in-and-out. 8s loop.", dur: "8000ms" },
  { name: "settle", css: "cubic-bezier(.16, 1, .3, 1)", p: [0.16, 1, 0.3, 1], use: "Anything arriving. Long tail, no bounce.", dur: "640ms" },
  { name: "gather", css: "cubic-bezier(.33, 0, .15, 1)", p: [0.33, 0, 0.15, 1], use: "Light moving toward the pointer.", dur: "900ms" },
  { name: "release", css: "cubic-bezier(.5, 0, .75, 0)", p: [0.5, 0, 0.75, 0], use: "Light leaving. Only on exit.", dur: "420ms" },
] as const;

export const DURATIONS = [
  ["instant", "120ms", "press, toggle knob"],
  ["quick", "240ms", "hover, focus ring"],
  ["settle", "640ms", "cards, toasts, panels"],
  ["pulse", "1400ms", "success ring, once"],
  ["mood", "2400ms", "crossfade between moods"],
  ["breath", "8000ms", "idle field, 3.2s in · 4.8s out"],
] as const;
