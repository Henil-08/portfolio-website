// Tuck's UI states (docs/identity/squared.md, section 9): hello, loading, empty, error, success and
// 404. Each is a little scene: what he does, what he says, and the props drawn around him, in cells.
// The book shows them all; the site's 404 and error pages use the signpost and the torn sheet.
import type { Step } from "./Sprite";
import type { Cell } from "./sprites";

export type TuckState = { id: string; name: string; say: string; steps: Step[]; props: (t: number) => Cell[]; over?: (t: number) => Cell[] };

const line = (): Cell[] => Array.from({ length: 32 }, (_, i) => ({ x: i - 3, y: 20, k: "k" }));
const grid = (rows: string[], dx: number, dy: number): Cell[] => rows.flatMap((r, y) => [...r].flatMap((k, x) => (k === "." ? [] : [{ x: x + dx, y: y + dy, k }])));
export const GROUND = (): Cell[] => line();
export const BOX = (): Cell[] => grid(["kk.......kk", ".kk.....kk.", "..kkkkkkk..", "..kyyyyyk..", "..kyyyyyk..", "..kyyyyyk..", "..kyyyyyk..", "..kkkkkkk.."], 16, 12).concat(line());
export const SIGN = (): Cell[] => grid(["kkkkkkkkk", "kyyyyyyyk", "kyrrryyyk", "kkkkkkkkk", "...kkk...", "...kyk...", "...kyk...", "...kyk...", "...kyk...", "...kyk...", "...kyk..."], 18, 9).concat(line());
export const TORN = (): Cell[] => grid(["kkkkk.......", "kyyyyk..kkk.", "kyyyyyk.kyk.", "kyyyyyykkyyk", "kkkkkkkkkkkk"], 16, 15).concat(line());
const DOTS = (t: number): Cell[] => {
  const off = Math.floor(t * 10) % 5;
  return Array.from({ length: 8 }, (_, i) => ({ x: i * 5 - off - 1, y: 22, k: "k" })).concat(line());
};
const CHIP = (): Cell[] => grid(["kkkkkkkk", "kyyyyyyk", "kyrryrrk", "kyyyyyyk", "kkkkkkkk"], 7, -7);
const CHADS = (t: number): Cell[] => Array.from({ length: 12 }, (_, i) => ({ x: ((i * 7 + 2) % 26) - 2, y: Math.floor((t * 12 + i * 9) % 30) - 8, k: ["r", "w", "y", "k"][i % 4] }));

export const TUCK_STATES: TuckState[] = [
  { id: "hello", name: "Hello", say: "Morning.", steps: [{ anim: "wave", expr: "happy", dur: 2.4 }, { anim: "idle", dur: 1.6 }], props: GROUND },
  { id: "loading", name: "Loading", say: "Fetching. Don't watch.", steps: [{ anim: "carry", dur: 4 }], props: DOTS, over: CHIP },
  { id: "empty", name: "Empty", say: "Nothing here yet. I looked twice.", steps: [{ anim: "knock", dur: 1.4 }, { anim: "idle", expr: "down", dur: 1.4 }, { anim: "idle", expr: "flat", dur: 1.8 }], props: BOX },
  { id: "error", name: "Error", say: "Something tore. Not me.", steps: [{ anim: "idle", expr: "back", dur: 1.2 }, { anim: "idle", expr: "flat", dur: 2.4 }, { anim: "idle", expr: "blink", dur: 0.15 }, { anim: "idle", expr: "flat", dur: 1 }], props: TORN },
  { id: "success", name: "Success", say: "Pressed. Done.", steps: [{ anim: "celebrate", dur: 2 }, { anim: "idle", expr: "happy", dur: 1.2 }], props: GROUND, over: CHADS },
  { id: "lost", name: "404", say: "I walked the whole page. Not here.", steps: [{ anim: "idle", expr: "back", dur: 1 }, { anim: "idle", expr: "right", dur: 1 }, { anim: "idle", expr: "up", dur: 1.2 }, { anim: "idle", expr: "flat", dur: 1.6 }], props: SIGN },
];

/** One state by id. */
export const tuckState = (id: string) => TUCK_STATES.find((s) => s.id === id)!;
