"use client";

// "I build ... that work in the real world." The word changes by itself: eight things from my
// projects and jobs, in a random order, never the same one twice in a row.
import { useEffect, useRef } from "react";
import { anySetting, settingsFor } from "@/lib/loose";

const BUILD = ["agents", "copilots", "chatbots", "MCP servers", "RAG systems", "evals", "models", "pipelines"];
const THIN = '"wdth" 62,"wght" 100';
const EVERY = 2600;

export default function Build() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let word = BUILD[0];
    let bag: string[] = [];
    const timers = new Set<number>();
    const wait = (ms: number, f: () => void) => {
      const id = window.setTimeout(() => (timers.delete(id), f()), ms);
      timers.add(id);
    };
    const letters = (text: string, settings: string[]) =>
      [...text].map((c, i) => {
        const s = document.createElement("span");
        s.textContent = c === " " ? "\u00a0" : c;
        s.style.fontVariationSettings = settings[i];
        return s;
      });
    const put = () => {
      const end = [...word].map(anySetting);
      // how wide it will be once every letter has opened up
      const ruler = document.createElement("span");
      ruler.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
      ruler.append(...letters(word, end));
      for (const s of ruler.children) (s as HTMLElement).style.transition = "none";
      el.replaceChildren(ruler);
      el.style.width = `${ruler.getBoundingClientRect().width}px`;
      const next = letters(word, Array(word.length).fill(THIN));
      for (const s of next) s.style.opacity = "0";
      el.replaceChildren(...next);
      next.forEach((s, i) =>
        wait(30 + i * 30, () => {
          s.style.fontVariationSettings = end[i];
          s.style.opacity = "1";
        }),
      );
    };
    const change = () => {
      if (document.hidden || scrollY > innerHeight || document.documentElement.matches(".pre,.dip")) return;
      if (!bag.length) {
        bag = [...BUILD].sort(() => Math.random() - 0.5);
        if (bag[bag.length - 1] === word) bag.reverse();
      }
      word = bag.pop()!;
      const old = [...el.children] as HTMLElement[];
      el.style.width = `${el.getBoundingClientRect().width}px`;
      old.forEach((s, i) =>
        wait(i * 16, () => {
          s.style.fontVariationSettings = THIN;
          s.style.opacity = "0";
        }),
      );
      wait(old.length * 16 + 200, put);
    };
    const id = window.setInterval(change, EVERY);
    return () => {
      clearInterval(id);
      timers.forEach(clearTimeout);
    };
  }, []);

  const settings = settingsFor(BUILD[0]);
  return (
    <span className="w" ref={ref}>
      {[...BUILD[0]].map((c, i) => (
        <span key={i} style={{ fontVariationSettings: settings[i] }}>
          {c}
        </span>
      ))}
    </span>
  );
}
