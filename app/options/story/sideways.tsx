"use client";

// What these stories share: you scroll down as always and the story goes by sideways. A piece of metal
// crosses the window from left to right meanwhile, so it's always at the same point of the story as you
// are: the start at the left edge, the end at the right one.
import { useEffect, useState } from "react";
import type { Metal } from "@/components/metal/engine";
import { clamp } from "./metal";
import Picture from "./Picture";
import { FULL, type Moment, moments } from "./tale";
import "./sideways.css";

export type Stop = Moment & { tab?: string };
export const stops: Stop[] = [
  ...moments.map((m) => ({ ...m, tab: { nirma: "2019", hyperlab: "2022", boston: "2023", interviews: "2024" }[m.id] })),
  { ...moments[0], id: "waters", tab: "2026", title: "Now I build agents at Waters", text: "Full time since January 2026.", stand: "Waters", night: true },
];
/** How wide each picture is, in heights. */
export const WIDE = [1.25, 1.5, 0.95, 1.5, 0.95, 1.25, 1.5];

export const Card = ({ m, i, children }: { m: Stop; i: number; children?: React.ReactNode }) => (
  <article style={{ "--w": WIDE[i] } as React.CSSProperties}>
    {children}
    <div className="hz-pic">
      <Picture m={m} />
    </div>
    <h3>{m.title}</h3>
    <p>{m.text}</p>
    {m.id === "waters" ? (
      <a className="skip" href={FULL}>
        See everything I did
      </a>
    ) : null}
  </article>
);

const $ = (q: string) => document.querySelector<HTMLElement>(q)!;
const edge = () => parseFloat(getComputedStyle($(".hz-row")).paddingLeft);
/** How far through the story each card starts, 0 to 1. */
export const starts = () => {
  const row = $(".hz-row");
  const e = edge();
  return [...row.children].map((c) => ((c as HTMLElement).offsetLeft - e) / (row.scrollWidth - 2 * e));
};

/** Scrolls to a point of the story, 0 to 1. */
export const goTo = (u: number) => {
  const s = $(".hz");
  scrollTo({
    top: s.getBoundingClientRect().top + scrollY + clamp(u) * (s.offsetHeight - innerHeight) + 2,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
};

/** The section is as tall as the story is long, or shorter when a pixel of scroll moves it by more than
 *  one (`rate`). Returns where each stop is, and a way to go to one. */
export function useSideways(rate = 1) {
  const [at, setAt] = useState<number[]>([]);
  useEffect(() => {
    const fit = () => {
      const row = $(".hz-row");
      $(".hz").style.height = `${innerHeight + (row.scrollWidth - innerWidth) / rate}px`;
      setAt(starts());
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe($(".hz-row"));
    addEventListener("resize", fit);
    return () => {
      watch.disconnect();
      removeEventListener("resize", fit);
    };
  }, [rate]);
  return { at, go: (i: number) => goTo(at[i]) };
}

/** Moves the row. Says how far along you are (0 to 1, and in pixels) and where the piece is. */
export function sideways(M: Metal) {
  const section = $(".hz");
  const row = $(".hz-row");
  let x: number | null = null;
  return (dt: number) => {
    const all = row.scrollWidth - innerWidth;
    const to = clamp(-section.getBoundingClientRect().top / (section.offsetHeight - innerHeight)) * all;
    x = x === null || M.still || Math.abs(to - x) > innerWidth * 1.5 ? to : x + (to - x) * (1 - Math.exp(-dt * 13));
    row.style.transform = `translate3d(${-x}px,0,0)`;
    const u = x / all;
    const e = edge();
    return { u, x, px: e + u * (innerWidth - 2 * e), edge: e };
  };
}

/** The years, as buttons. `at` is where in the story each one is, 0 to 1. */
export const Years = ({ all }: { all: { tab: string; at: () => number }[] }) => (
  <div className="hz-years">
    {all.map((y) => (
      <button key={y.tab} onClick={() => goTo(y.at())}>
        {y.tab}
      </button>
    ))}
  </div>
);
/** Lights the year you're in. */
export const light = (u: number, ats: number[]) => {
  const on = Math.max(0, ats.findLastIndex((a) => u >= a - 0.006));
  document.querySelectorAll(".hz-years button").forEach((b, i) => (i === on ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
};
