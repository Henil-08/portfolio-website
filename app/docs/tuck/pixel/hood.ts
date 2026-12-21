// The mark, on a 16 by 16 grid. It is drawn at 16px first and only ever scaled by whole numbers,
// so the favicon and the billboard are the same drawing. Key: I iris · S iris deep · K pitch (the
// hollow) · E chalk (eyes) · L lamp (scarf, tassel) · D lamp deep.

export type Grid = string[];

/** The primary: Tuck's hood, three-quarter, the tip flopped back with its tassel, scarf tied. */
export const HOOD: Grid = [
  "................",
  "...IIII.........",
  "..II..III.......",
  "..I....IIIIII...",
  "..L...SIIIIIIII.",
  ".....SIIIIIIIIII",
  "....SSIIKKKKKKII",
  "....SIIKKKKKKKKI",
  "....SIIKKKKKKKKI",
  "....SIIKKKKKKKKI",
  "....SIIKKKKKKKKI",
  "....SSIIKKKKKKII",
  ".....SSIIIIIIII.",
  ".....LLLLLLLLLL.",
  ".....LDLLLLLLLL.",
  "................",
];

/** Rows 0–4 swapped in when something happens: the tip stands up. */
export const TIP_UP: Grid = [
  "..L.............",
  "..II............",
  "...II...........",
  "....III.IIII....",
  "....SSIIIIIIIII.",
];

/** Eyes: the top pixel of each 1×2 eye, relative to the face. */
export const EYES = {
  calm: [[9, 8], [12, 8]],
  right: [[10, 8], [13, 8]],
  left: [[8, 8], [11, 8]],
  up: [[9, 7], [12, 7]],
  down: [[9, 9], [12, 9]],
} as const;
export type Look = keyof typeof EYES | "blink" | "happy";

/* ------------------------------------------------------------ explorations */

/** The curl alone: a hook and a tassel. Reads as a question mark first, Tuck second. */
export const CURL: Grid = [
  "................",
  ".....IIIIII.....",
  "....IIIIIIII....",
  "...III....III...",
  "...II......II...",
  "...II......II...",
  "...LL......II...",
  "...LL.....III...",
  ".........III....",
  "........III.....",
  ".......III......",
  ".......II.......",
  ".......II.......",
  "......SIIS......",
  "......SSSS......",
  "................",
];

/** The hollow, face on: a window with two eyes in it. Clean, and anybody's. */
export const PEEP: Grid = [
  "................",
  "................",
  "....IIIIIIII....",
  "...IIIIIIIIII...",
  "..IIIKKKKKKIII..",
  "..IIKKKKKKKKII..",
  "..IKKKKKKKKKKI..",
  "..IKKEKKKKEKKI..",
  "..IKKEKKKKEKKI..",
  "..IKKKKKKKKKKI..",
  "..IIKKKKKKKKII..",
  "..IIIIIIIIIIII..",
  "..LLLLLLLLLLLL..",
  "..LLLLLLLLLLLL..",
  "................",
  "................",
];

/** Someone sitting on the edge of this. Witty, but at 16px it is a line with two hairs. */
export const LEGS: Grid = [
  "................",
  "................",
  "................",
  "................",
  "................",
  "IIIIIIIIIIIIIIII",
  "IIIIIIIIIIIIIIII",
  "......K..K......",
  "......K..K......",
  ".....K....K.....",
  ".....K....K.....",
  "....KK....KK....",
  "................",
  "................",
  "................",
  "................",
];

/* ------------------------------------------------------------ paint */

export type MarkTheme = "chalk" | "pitch" | "iris" | "lamp" | "one" | "oneLight";

export const THEMES: Record<MarkTheme, { bg: string; paint: Record<string, string | null> }> = {
  chalk: { bg: "#ECEAE4", paint: { I: "#4B34F0", S: "#2C1EA8", K: "#131318", E: "#ECEAE4", L: "#FFE04A", D: "#D99A16" } },
  pitch: { bg: "#131318", paint: { I: "#4B34F0", S: "#2C1EA8", K: "#0A0A0D", E: "#ECEAE4", L: "#FFE04A", D: "#D99A16" } },
  iris: { bg: "#4B34F0", paint: { I: "#ECEAE4", S: "#D3D0C6", K: "#131318", E: "#ECEAE4", L: "#FFE04A", D: "#D99A16" } },
  lamp: { bg: "#FFE04A", paint: { I: "#4B34F0", S: "#2C1EA8", K: "#131318", E: "#ECEAE4", L: "#131318", D: "#131318" } },
  // one colour: the hollow is knocked out and the eyes are ink
  one: { bg: "#ECEAE4", paint: { I: "#131318", S: "#131318", K: null, E: "#131318", L: "#131318", D: "#131318" } },
  oneLight: { bg: "#131318", paint: { I: "#ECEAE4", S: "#ECEAE4", K: null, E: "#ECEAE4", L: "#ECEAE4", D: "#ECEAE4" } },
};

/** The grid for one moment: tip up or down, eyes looking somewhere. */
export function compose(grid: Grid, o: { look?: Look; tip?: boolean } = {}): Grid {
  const rows = grid.map((r) => r);
  if (grid !== HOOD) return rows;
  if (o.tip) TIP_UP.forEach((r, y) => (rows[y] = r));
  const put = (x: number, y: number, k: string) => (rows[y] = rows[y].slice(0, x) + k + rows[y].slice(x + 1));
  const look = o.look ?? "calm";
  if (look === "blink") {
    put(9, 9, "E");
    put(12, 9, "E");
    put(8, 9, "E");
    put(13, 9, "E");
  } else if (look === "happy") {
    [[8, 9], [9, 8], [10, 9], [11, 9], [12, 8], [13, 9]].forEach(([x, y]) => put(x, y, "E"));
  } else
    for (const [x, y] of EYES[look]) {
      put(x, y, "E");
      put(x, y + 1, "E");
    }
  return rows;
}
