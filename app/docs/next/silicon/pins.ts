// A project's pinout, as on page one of a datasheet. Left side: the stack, drawn as interfaces.
// Right side: the links, plus one pin back into this site. Pin 1 is top left, numbered
// counter-clockwise like a real package.
import type { Project } from "@/content/projects";
import type { Rect } from "./floorplan";
import { netByTech } from "./floorplan";

export type Pin = {
  n: number;
  side: "L" | "R";
  label: string;
  href?: string;
  external?: boolean;
  shared: boolean;
  x: number; // where the pin meets the body
  y: number;
};

export function pinsFor(p: Project, body: Rect, home: { label: string; href: string }): Pin[] {
  const left = p.stack.slice(0, 8);
  const right = [...p.links.map((l) => ({ label: l.label, href: l.href, external: true })), { ...home, external: false }];
  const at = (i: number, n: number) => body.y + (body.h * (i + 1)) / (n + 1);
  const pins: Pin[] = left.map((t, i) => ({
    n: i + 1,
    side: "L",
    label: t,
    shared: !!netByTech[t],
    x: body.x,
    y: at(i, left.length),
  }));
  // Counter-clockwise: the right side counts up from the bottom.
  right.forEach((l, i) => {
    const k = right.length - 1 - i;
    pins.push({
      n: left.length + k + 1,
      side: "R",
      label: l.label,
      href: l.href,
      external: l.external,
      shared: false,
      x: body.x + body.w,
      y: at(i, right.length),
    });
  });
  return pins;
}

export const pinCount = (p: Project) => Math.max(Math.min(p.stack.length, 8), p.links.length + 1);

export const clip = (s: string, max: number) => (s.length > max ? s.slice(0, max - 1) + "…" : s);
