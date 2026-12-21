"use client";

// Tuck as a reward for paying attention: small reactions to what the visitor does, never more than
// one line every few seconds, and nothing at all under reduced motion. He's decoration: his lines
// aren't announced, and nothing on the page depends on him.
import { reduced, tuck } from "@/components/squared";

let last = -1e9;

/** Let him say `text` if he hasn't said anything for `gap` ms. Returns whether he did. */
export function nudge(text: string, gap = 7000) {
  if (typeof window === "undefined" || reduced()) return false;
  const now = performance.now();
  if (now - last < gap) return false;
  last = now;
  tuck.say(text, 2200);
  return true;
}
