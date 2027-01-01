// You scroll down as always and the section goes by sideways. The piece of metal crosses the window from
// left to right meanwhile, so it's always at the same point of the story as you are: the start at the
// left edge, the end at the right one.
import { useEffect } from "react";
import { clamp } from "@/components/home/math";

const $ = (q: string) => document.querySelector<HTMLElement>(q)!;

/** Scrolls to a point of the story, 0 to 1. */
export const goTo = (u: number) => {
  const s = $(".hz");
  scrollTo({
    top: s.getBoundingClientRect().top + scrollY + clamp(u) * (s.offsetHeight - innerHeight) + 2,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
  });
};

/** Makes the section as tall as the story is long. A pixel of scroll moves it by `rate` pixels. */
export function useSideways(rate: number) {
  useEffect(() => {
    const fit = () => {
      $(".hz").style.height = `${innerHeight + ($(".hz-row").scrollWidth - innerWidth) / rate}px`;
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
}

/** Moves the row. Says how far along you are (0 to 1, and in pixels) and where the piece is. */
export function sideways() {
  const section = $(".hz");
  const row = $(".hz-row");
  let x: number | null = null;
  return (dt: number, still: boolean) => {
    const all = row.scrollWidth - innerWidth;
    const to = clamp(-section.getBoundingClientRect().top / (section.offsetHeight - innerHeight)) * all;
    x = x === null || still || Math.abs(to - x) > innerWidth * 1.5 ? to : x + (to - x) * (1 - Math.exp(-dt * 13));
    row.style.transform = `translate3d(${-x}px,0,0)`;
    const u = x / all;
    const edge = parseFloat(getComputedStyle(row).paddingLeft);
    return { u, x, px: edge + u * (innerWidth - 2 * edge), edge };
  };
}

/** Lights the year you're in. */
export const light = (u: number, ats: number[]) => {
  const on = Math.max(0, ats.findLastIndex((a) => u >= a - 0.006));
  document.querySelectorAll(".hz-years button").forEach((b, i) => (i === on ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
};
