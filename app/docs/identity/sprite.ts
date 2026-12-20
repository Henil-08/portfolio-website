// "Bit", the pixel mascot (/docs/identity): hand-drawn from Henil's portrait (assets/identity):
// side-swept black hair, thick brows, the big smile, a navy collared shirt. 24 x 28 cells.
// K ink · H hair light · S skin · D skin shadow · W white · N navy · L navy light · . clear
// Frames share the base and only swap the rows that change (blink, look, talk).
export const BASE = [
  "........KKKKKKK.........",
  "......KKKKKKKKKKK.......",
  ".....KKKKKKKKKKKKKK.....",
  "....KKKKKKKKKKKHHKKK....",
  "....KKKKKKKKKKKKKHHKK...",
  "...KKKKKKKKKKKKKKKKKK...",
  "...KKKKKKKSSSKKKKKKKK...",
  "...KKKKKSSSSSSSKKKKKKK..",
  "...KKKSSSSSSSSSSSKKKKK..",
  "...KKSSSSSSSSSSSSSKKKK..",
  "...KSSKKKKSSSSKKKKSSKK..",
  "...KSSSSSSSSSSSSSSSSSK..",
  "..DSSSSWKSSSSSSWKSSSSSD.",
  "..DSSSSKKSSSSSSKKSSSSSD.",
  "...SSSSSSSSSDSSSSSSSSS..",
  "...SSSSSSSSSDDSSSSSSSS..",
  "...SSSSSSSSSSSSSSSSSSS..",
  "....SSSKWWWWWWWKSSSSS...",
  "....SSSSKWWWWWKSSSSSS...",
  ".....DSSSKKKKKSSSSSD....",
  "......DDSSSSSSSSSDD.....",
  "........DDSSSSSDD.......",
  "......NNLNSSSSSNLNN.....",
  "....NNNNNLKSSSKLNNNNN...",
  "...NNNNNNNLKSKLNNNNNNN..",
  "..NNNNNNNNNLKLNNNNNNNNN.",
  "..NNNNNNNNNNKNNNNNNNNNN.",
  "..NNNNNNNNNNNNNNNNNNNNN.",
];

/** Row overrides per frame. */
export const FRAMES: Record<string, Record<number, string>> = {
  idle: {},
  blink: {
    12: "..DSSSSSSSSSSSSSSSSSSSD.",
    13: "..DSSSSKKSSSSSSKKSSSSSD.",
  },
  left: {
    12: "..DSSSSKWSSSSSSKWSSSSSD.",
    13: "..DSSSSKKSSSSSSKKSSSSSD.",
  },
  talk: {
    17: "....SSSKWWWWWWWKSSSSS...",
    18: "....SSSKKKKKKKKKSSSSS...",
    19: ".....DSSSKKKKKSSSSSD....",
  },
};

export const W = 24;
export const H = BASE.length;

export function frame(name: keyof typeof FRAMES | string) {
  const o = FRAMES[name] ?? {};
  return BASE.map((row, i) => o[i] ?? row);
}
