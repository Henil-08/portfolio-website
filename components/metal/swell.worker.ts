import { swell } from "./swell";

// Answers in the order it's asked
onmessage = (e: MessageEvent<{ alpha: Uint8Array; cut: number; R: number }>) => {
  const S = swell(e.data.alpha, e.data.cut, e.data.R);
  (postMessage as (data: unknown, transfer: Transferable[]) => void)(S, [S.buffer]);
};
