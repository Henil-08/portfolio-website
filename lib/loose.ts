// Loose letters: every letter in a name or headline has its own width and weight, one of six.
export const LOOSE: readonly (readonly [width: number, weight: number])[] = [
  [62, 860],
  [75, 540],
  [100, 620],
  [112, 440],
  [125, 880],
  [100, 800],
];

const css = (i: number) => `"wdth" ${LOOSE[i][0]},"wght" ${LOOSE[i][1]}`;

/** A setting at random. */
export const anySetting = () => css((Math.random() * LOOSE.length) | 0);

/** The settings a text starts with: the same on the server and in the browser, no two neighbours alike. */
export function settingsFor(text: string) {
  let h = 7;
  let last = -1;
  return [...text].map((c) => {
    h = (h * 31 + c.charCodeAt(0)) % 9973;
    let i = h % LOOSE.length;
    if (i === last) i = (i + 1 + (h % (LOOSE.length - 1))) % LOOSE.length;
    last = i;
    return css(i);
  });
}
