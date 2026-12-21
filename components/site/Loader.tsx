"use client";

// The first thing on a first visit: squared paper, and Tuck carrying the page in, one cell at a
// time. The cells follow real progress (fonts, then the page's load) but never rush faster than
// about a second; when they're full he cheers and the sheet lifts away to show the page. Once per
// visit (sessionStorage), never under reduced motion, and a click or a key skips it. The inline
// script hides it before first paint when it isn't wanted, and if scripts never run it lifts
// itself after a few seconds (CSS).
import { useEffect, useRef, useState } from "react";
import { PixelMark, PixelNumber, Sprite } from "@/components/squared";
import { profile } from "@/content/profile";
import { LOADER_KEY as KEY } from "./loader-script";
import "./loader.css";

const CELLS = 16;
const MIN_MS = 1100;

const unwanted = () => {
  try {
    return !!sessionStorage.getItem(KEY) || matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
};

export default function Loader() {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"run" | "cheer" | "lift" | "gone">("run");
  const [p, setP] = useState(0);

  useEffect(() => {
    const el = ref.current!;
    const timers: number[] = [];
    const root = document.documentElement;
    const finish = () => {
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {}
      root.style.removeProperty("overflow");
    };
    if (el.hasAttribute("data-skip") || unwanted()) {
      timers.push(window.setTimeout(() => setState("gone")));
      return () => timers.forEach(clearTimeout);
    }
    root.style.overflow = "hidden";
    let target = 0.2;
    let shown = 0;
    let raf = 0;
    let ended = false;
    const t0 = performance.now();
    const bump = (v: number) => (target = Math.max(target, v));
    document.fonts?.ready.then(() => bump(0.65));
    if (document.readyState === "complete") bump(1);
    else addEventListener("load", () => bump(1), { once: true });
    timers.push(window.setTimeout(() => bump(1), 3000));

    const end = (skip: boolean) => {
      if (ended) return;
      ended = true;
      cancelAnimationFrame(raf);
      setP(1);
      setState(skip ? "lift" : "cheer");
      timers.push(window.setTimeout(() => setState("lift"), skip ? 0 : 700));
      timers.push(
        window.setTimeout(() => {
          setState("gone");
          finish();
        }, skip ? 600 : 1300),
      );
    };
    const step = (now: number) => {
      const goal = Math.min(target, (now - t0) / MIN_MS);
      shown += (goal - shown) * 0.16;
      if (goal >= 1 && shown > 0.985) return end(false);
      setP(shown);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const skip = () => end(true);
    addEventListener("pointerdown", skip, { once: true });
    addEventListener("keydown", skip, { once: true });
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      removeEventListener("pointerdown", skip);
      removeEventListener("keydown", skip);
      finish();
    };
  }, []);

  if (state === "gone") return null;
  const on = Math.round(p * CELLS);
  return (
    <div ref={ref} id="ld" className="ld sq-paper sq-paper-squared" data-state={state} aria-hidden suppressHydrationWarning>
      <div className="ld-mid" style={{ ["--p" as string]: on / CELLS }}>
        <div className="ld-track">
          <span className="ld-tuck">
            <Sprite anim={state === "run" ? "carry" : "celebrate"} scale={5} />
          </span>
          <ol className="ld-cells">
            {Array.from({ length: CELLS }, (_, i) => (
              <li key={i} data-on={i < on ? "1" : undefined} />
            ))}
          </ol>
        </div>
        <PixelNumber value={`${Math.round(p * 100)}%`} cell={5} className="ld-pct" />
      </div>
      <p className="ld-foot">
        <PixelMark size={28} />
        <span>{profile.name}</span>
      </p>
    </div>
  );
}
