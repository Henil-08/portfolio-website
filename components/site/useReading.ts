import { useEffect, useRef, useState } from "react";

/**
 * Which of these elements you're reading, by id: the last one whose top is above `line` (0 to 1 of the
 * window). Near the end of the page the line slides down, so the last short ones get their turn too.
 * `pick` sets it by hand and holds it until you scroll yourself. Keep `ids` the same array between renders.
 */
export function useReading(ids: string[], line: number): [at: string, pick: (id: string) => void] {
  const [at, setAt] = useState(ids[0]);
  const held = useRef(false);
  useEffect(() => {
    const see = () => {
      if (held.current) return;
      const H = innerHeight;
      const left = document.documentElement.scrollHeight - H - scrollY;
      const y = H * line + Math.max(0, H * (1 - line) * (1 - left / (H * 0.5)));
      setAt(ids.findLast((id) => document.getElementById(id)!.getBoundingClientRect().top < y) ?? ids[0]);
    };
    const free = () => {
      held.current = false;
    };
    see();
    const stop = new AbortController();
    const on = { passive: true, signal: stop.signal };
    for (const e of ["scroll", "resize"]) addEventListener(e, see, on);
    for (const e of ["wheel", "touchmove", "keydown", "pointerdown"]) addEventListener(e, free, on);
    return () => stop.abort();
  }, [ids, line]);
  const pick = (id: string) => {
    held.current = true;
    setAt(id);
  };
  return [at, pick];
}
