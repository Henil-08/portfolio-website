/** Only the number, never a sentence about it and never where it's from. */
export const cited = (n: number) => `${n} ${n === 1 ? "citation" : "citations"}`;
