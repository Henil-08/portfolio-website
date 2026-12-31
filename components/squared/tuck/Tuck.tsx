"use client";

// Tuck, loose on the paper. He lives in document space and stands on real things: any element
// marked data-ledge is a surface (its top edge, read from getBoundingClientRect). The bottom of
// the window is the floor, its sides are walls. He walks, sits on edges with his legs out, drops
// when the floor ends, climbs whatever he bumps into, can be picked up by the hood and thrown,
// carries numbers, reads, naps, wanders off and comes back.
// What this world adds: he is a die-cut sticker with a real paper shadow that grows when he is
// lifted off the sheet, his boots leave iron-ink footprints that dry in a few seconds, and he
// can walk the career timeline end to end, reading out the chapters as he passes them.
// House rule: he never stands on or over text. Every landing spot, the window-bottom floor
// included, is checked against the page's text lines; ledges with words above them are passed
// through, and if words end up under him (you scrolled, he landed hard) he walks to the nearest
// clear spot, or steps off, or leaves for a bit.
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";
import { fit, frameAt, reduced, tuck as drawTuck } from "./draw";
import { ANIM } from "./sprites";
import { TUCK_CMD, logTuck, publishTuckPosition, tuck, type TuckCommand, type TuckControls } from "./control";

type Cmd = TuckCommand;

export type TuckProps = {
  /** which elements are surfaces; their top edge is the ledge. Default `[data-ledge]`. */
  ledgeSelector?: string;
  /** extra surfaces, e.g. elements outside the root, read on every scan */
  ledges?: () => Element[];
  /** accessible name for his canvas */
  label?: string;
  /** every log line ("Landed on the title.") */
  onLog?: (line: string) => void;
  /** the same controls as `tuck` / `useTuck()`, through a ref */
  ref?: Ref<TuckControls>;
};

type Ledge = { el: Element; name: string; l: number; r: number; t: number; b: number };
type Support = { kind: "ledge"; el: Element } | { kind: "floor" } | null;
type Mode =
  | "idle" | "walk" | "sit" | "read" | "fall" | "land" | "climb" | "carried" | "sleep" | "wave" | "think"
  | "celebrate" | "yawn" | "knock" | "peek" | "off" | "pick" | "look";
type Job =
  | { kind: "fetch"; item: HTMLElement; slot: HTMLElement; ledge: Element; stage: "reach" | "toItem" | "toSlot"; done?: () => void }
  | { kind: "goto"; el: Element; x: number; then?: string; done?: () => void }
  | { kind: "think"; el: Element | null }
  | { kind: "tour"; el: Element; stops: { x: number; text: string; said?: boolean }[]; stage: "start" | "run"; done?: () => void };

const G = 1900; // gravity, CSS px/s²
const WALK = 46;
const CLIMB = 34;
const GREET = () => {
  const h = new Date().getHours();
  if (h < 5) return "It's late. I was asleep.";
  if (h < 12) return "Morning.";
  if (h < 18) return "Afternoon.";
  return "Evening.";
};
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
// modes where he's settled somewhere (as opposed to walking, falling, being carried)
const REST = new Set<string>(["idle", "sit", "read", "look", "sleep", "think", "wave", "yawn", "knock", "celebrate"]);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/**
 * Tuck, loose on the page: the desktop-pet engine. Render one per page, inside the `.sq` root;
 * he stands on anything matching `ledgeSelector` (or returned by `ledges`), the bottom of the
 * window is the floor. Drive him with `tuck` / `useTuck()` or a ref; read `useTuckPosition()` and
 * `useTuckLog()` to follow him. Under reduced motion he sits on the `data-spawn` ledge and stays.
 */
export default function Tuck({ ledgeSelector = "[data-ledge]", ledges: extraLedges, label = "Tuck, a small pixel character in a hood who wanders around this page", onLog, ref }: TuckProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sayRef = useRef<HTMLDivElement>(null);
  const opts = useRef({ ledgeSelector, extraLedges, onLog });
  useEffect(() => {
    opts.current = { ledgeSelector, extraLedges, onLog };
  });
  useImperativeHandle(ref, () => tuck, []);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const bubble = sayRef.current!;
    const root = (canvas.closest(".sq") as HTMLElement | null) ?? document.body;
    const still = reduced();
    const S = () => (innerWidth < 640 ? 2 : innerWidth < 1100 ? 3 : 4);

    /* ------------------------------------------------ world */
    let ledges: Ledge[] = [];
    const scan = () => {
      ledges = [];
      const els = new Set<Element>(root.querySelectorAll(opts.current.ledgeSelector));
      opts.current.extraLedges?.().forEach((e) => els.add(e));
      els.forEach((el) => {
        const box = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        // an inline ledge (a heading's words, wrapped over lines) is its first line, so he stands on
        // the letters and never on the air beside a shorter first line
        const r = (cs.display === "inline" && el.getClientRects()[0]) || box;
        if (r.width < 40 || r.height < 2) return;
        // big pixel type sits lower than its box: stand on the letters, not the line box
        const dy = (parseFloat(cs.getPropertyValue("--ledge-dy")) || 0) * parseFloat(cs.fontSize);
        ledges.push({ el, name: (el as HTMLElement).dataset.ledge || "a ledge", l: r.left + scrollX, r: r.right + scrollX, t: r.top + scrollY + dy, b: box.bottom + scrollY });
      });
      scanText();
    };

    /* ------------------------------------------------ text he must not cover */
    // Every visible line of text near the window, in document px. Read from the text nodes
    // themselves (a Range per node), so a paragraph's empty right side is still room to stand.
    type TextLine = { l: number; r: number; t: number; b: number; el: Element };
    let text: TextLine[] = [];
    const range = document.createRange();
    const scanText = () => {
      const top = scrollY - innerHeight * 0.5;
      const bottom = scrollY + innerHeight * 1.5;
      const out: TextLine[] = [];
      const seen = new Map<Element, boolean>();
      // whole sections away from the window, and anything inert or drawn, are skipped unread
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, (n) => {
        if (n.nodeType === Node.TEXT_NODE) return NodeFilter.FILTER_ACCEPT;
        const e = n as Element;
        if (e.hasAttribute("inert") || e.hasAttribute("hidden") || e.getAttribute("role") === "img" || e.tagName === "SCRIPT") return NodeFilter.FILTER_REJECT;
        if (e.tagName === "SECTION") {
          const r = e.getBoundingClientRect();
          if (r.bottom + scrollY < top || r.top + scrollY > bottom) return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_SKIP;
      });
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (!n.nodeValue || !n.nodeValue.trim()) continue;
        const p = n.parentElement;
        if (!p) continue;
        let ok = seen.get(p);
        if (ok === undefined) {
          const pr = p.getBoundingClientRect();
          ok =
            pr.width > 0 &&
            pr.bottom + scrollY > top &&
            pr.top + scrollY < bottom &&
            !p.closest("[data-tuck-ignore]") &&
            (typeof p.checkVisibility !== "function" || p.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
          seen.set(p, ok);
        }
        if (!ok) continue;
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) if (r.width > 1 && r.height > 1) out.push({ l: r.left + scrollX, r: r.right + scrollX, t: r.top + scrollY, b: r.bottom + scrollY, el: p });
      }
      text = out;
    };
    // his body, standing with his feet at (x, y): 22 cells wide plus the sticker edge, 24 tall
    const body = (x: number, y: number) => {
      const s = S();
      return { l: x - 12 * s, r: x + 12 * s, t: y - 25 * s, b: y - s };
    };
    /** would he cover text standing at (x, y)? Text inside `own` (the ledge itself) doesn't count. */
    const covers = (x: number, y: number, own: Element | null = null) => {
      const b = body(x, y);
      for (const t of text) {
        if (t.r <= b.l + 2 || t.l >= b.r - 2 || t.b <= b.t + 2 || t.t >= b.b) continue;
        if (own && own.contains(t.el)) continue;
        return true;
      }
      return false;
    };
    /** the stretches of [a, b] where he can stand at height y without covering text */
    const clearSpans = (a: number, b: number, y: number, own: Element | null = null): [number, number][] => {
      const s = S();
      const band = { t: y - 25 * s, b: y - s };
      const blocked: [number, number][] = [];
      for (const t of text) {
        if (t.b <= band.t + 2 || t.t >= band.b) continue;
        if (own && own.contains(t.el)) continue;
        blocked.push([t.l - 12 * s + 2, t.r + 12 * s - 2]);
      }
      blocked.sort((p, q) => p[0] - q[0]);
      const spans: [number, number][] = [];
      let from = a;
      for (const [l, r] of blocked) {
        if (r < from) continue;
        if (l > b) break;
        if (l > from) spans.push([from, Math.min(l, b)]);
        from = Math.max(from, r);
      }
      if (from < b) spans.push([from, b]);
      return spans;
    };
    /** the nearest x to `x` in [a, b] where he can stand, or null if there's nowhere */
    const nearestClear = (a: number, b: number, y: number, own: Element | null, x: number) => {
      let best: number | null = null;
      for (const [l, r] of clearSpans(a, b, y, own)) {
        const c = Math.max(l, Math.min(r, x));
        if (best === null || Math.abs(c - x) < Math.abs(best - x)) best = c;
      }
      return best;
    };
    const ownOf = (sup: Support) => (sup?.kind === "ledge" ? sup.el : null);
    const ledgeOf = (el: Element) => ledges.find((l) => l.el === el);
    const floorY = () => scrollY + innerHeight;

    /* ------------------------------------------------ state */
    const st = {
      x: 0, y: 0, vx: 0, vy: 0, dir: 1 as 1 | -1,
      mode: "fall" as Mode, t: 0, until: Infinity,
      support: null as Support, target: null as number | null, then: "" as string,
      wall: 0, wallEl: null as Element | null,
      expr: "", exprUntil: 0, blinkAt: 2, look: "", lookUntil: 0,
      job: null as Job | null, carrying: null as null | { el: HTMLElement; base: DOMRect },
      grab: null as null | { px: number; py: number; vx: number; vy: number; since: number; still: number },
      offSince: -1, lastInput: 0, lastScroll: 0, scrollV: 0, throws: 0,
      sayUntil: 0, parts: [] as { x: number; y: number; vx: number; vy: number; life: number; k: string }[],
      clock: 0, lift: 0, stepAcc: 0, foot: 1 as 1 | -1, coverT: 0, hurry: false,
      prints: [] as { x: number; y: number; at: number; dir: 1 | -1 }[],
    };
    const pointer = { x: -999, y: -999, at: -10, vx: 0, vy: 0 };

    const log = (text: string) => {
      logTuck(text);
      opts.current.onLog?.(text);
    };
    const say = (text: string, ms = 2200) => {
      bubble.textContent = text;
      st.sayUntil = st.clock + ms / 1000;
      bubble.dataset.on = "1";
    };
    const where = () => (st.support?.kind === "ledge" ? ledgeOf(st.support.el)?.name ?? "something" : "the floor");
    const set = (mode: Mode, dur = Infinity) => {
      if (mode !== "walk") st.hurry = false;
      st.mode = mode;
      st.t = 0;
      st.until = dur;
    };
    const flash = (expr: string, s = 0.8) => {
      st.expr = expr;
      st.exprUntil = st.clock + s;
    };

    // the whole of what he's standing on, ends included
    const fullBounds = (): [number, number] => {
      const s = S();
      if (st.support?.kind === "ledge") {
        const L = ledgeOf(st.support.el);
        if (L) return [L.l + 5 * s, L.r - 5 * s];
      }
      return [scrollX + 9 * s, scrollX + innerWidth - 9 * s];
    };
    // where he may wander: the clear stretch he's on (jobs may cross words; idling may not)
    const bounds = (): [number, number] => {
      const full = fullBounds();
      if (st.job || !st.support) return full;
      const sp = clearSpans(full[0], full[1], st.y, ownOf(st.support)).find(([l, r]) => st.x >= l - 1 && st.x <= r + 1);
      return sp ?? full;
    };
    const coversHere = () => !!st.support && covers(st.x, st.y, ownOf(st.support));
    // a real end of the surface (not just the end of a clear stretch): where he can sit or step off
    const realEdges = (): number[] => {
      const [A, B] = fullBounds();
      const [a, b] = bounds();
      return [...(Math.abs(a - A) < 2 ? [a] : []), ...(Math.abs(b - B) < 2 ? [b] : [])];
    };
    // somewhere clear to drop in near x: the floor below, or failing that a visible ledge
    const clearDrop = (x: number): { x: number; L: Ledge | null } | null => {
      const s = S();
      const fx = nearestClear(scrollX + 10 * s, scrollX + innerWidth - 10 * s, floorY(), null, x);
      if (fx !== null) return { x: fx, L: null };
      const vis = ledges.filter((l) => l.t > scrollY + 80 && l.t < scrollY + innerHeight - 40);
      let best: { x: number; L: Ledge | null } | null = null;
      for (const L of vis) {
        const lx = nearestClear(L.l + 5 * s, L.r - 5 * s, L.t, L.el, x);
        if (lx !== null && (!best || Math.abs(lx - x) < Math.abs(best.x - x))) best = { x: lx, L };
      }
      return best;
    };
    const onScreen = () => {
      const s = S();
      return st.y > scrollY + 4 * s && st.y - 22 * s < scrollY + innerHeight && st.x > scrollX - 6 * s && st.x < scrollX + innerWidth + 6 * s;
    };

    const walkTo = (x: number, then = "") => {
      const [a, b] = bounds();
      st.target = Math.max(a, Math.min(b, x));
      st.then = then;
      if (Math.abs(st.target - st.x) < 3) return arrive();
      st.dir = st.target > st.x ? 1 : -1;
      set("walk");
    };
    // Drop in from the top of the window. With a target ledge, start below anything in the
    // way, so he lands where he was asked to and not on the first card he passes.
    const dropIn = (x: number, target?: Ledge | null) => {
      const s = S();
      st.support = null;
      // land on a clear stretch of the target, not on its words
      if (target) x = nearestClear(target.l + 5 * s, target.r - 5 * s, target.t, target.el, x) ?? x;
      st.x = Math.max(scrollX + 10 * s, Math.min(scrollX + innerWidth - 10 * s, x));
      st.y = scrollY - 4 * s;
      if (target)
        for (const L of ledges)
          if (L !== target && L.t < target.t && L.t + 1 > st.y && st.x >= L.l && st.x <= L.r) st.y = L.t + 1;
      st.vx = 0;
      st.vy = 60;
      set("fall");
      log("Dropping in.");
    };
    const fall = (vx = 0, vy = 0) => {
      st.support = null;
      st.vx = vx;
      st.vy = vy;
      set("fall");
    };

    /* ------------------------------------------------ jobs */
    const ledgeAbove = (el: Element) => el.closest(opts.current.ledgeSelector) ?? el;
    // the surface his current job is about: he may land on it even where there are words
    const jobLedge = (): Element | null => {
      const j = st.job;
      if (!j) return null;
      if (j.kind === "fetch") return j.ledge;
      if (j.kind === "think") return j.el ? ledgeAbove(j.el) : null;
      return j.el;
    };
    const startJob = () => {
      const j = st.job;
      if (!j) return;
      if (j.kind === "think") {
        const L = j.el ? ledgeOf(ledgeAbove(j.el)) : null;
        if (L && st.support?.kind === "ledge" && st.support.el === L.el) return walkTo(nearestClear(L.l + 5 * S(), L.r - 5 * S(), L.t, L.el, L.r - 14 * S()) ?? L.r - 14 * S(), "think");
        if (L && L.t > scrollY && L.t < scrollY + innerHeight) return dropIn(L.r - 14 * S(), L);
        set("think");
        return;
      }
      if (j.kind === "tour") {
        const L = ledgeOf(j.el);
        if (!L) return;
        if (st.support?.kind === "ledge" && st.support.el === L.el) {
          if (j.stage === "start") return walkTo(L.l, "tour");
          return walkTo(L.r, "tour");
        }
        j.stage = "start";
        dropIn(L.l + 40, L);
        return;
      }
      const shelf = j.kind === "fetch" ? j.ledge : j.el;
      const L = ledgeOf(shelf);
      if (!L) return;
      const tx = j.kind === "fetch" ? (j.stage === "toSlot" ? center(j.slot) : center(j.item)) : j.x;
      if (st.support?.kind === "ledge" && st.support.el === L.el) {
        if (j.kind === "fetch" && j.stage === "reach") j.stage = "toItem";
        return walkTo(tx);
      }
      dropIn(tx + (Math.random() < 0.5 ? -1 : 1) * 30, L);
    };
    const center = (el: Element) => {
      const r = el.getBoundingClientRect();
      return r.left + scrollX + r.width / 2;
    };

    const arrive = () => {
      st.target = null;
      const j = st.job;
      const then = st.then;
      st.then = "";
      if (j?.kind === "fetch" && j.stage === "toItem") {
        st.dir = 1;
        set("pick", 0.35);
        return;
      }
      if (j?.kind === "fetch" && j.stage === "toSlot") {
        const c = st.carrying!;
        const slot = j.slot.getBoundingClientRect();
        const dx = slot.left + slot.width / 2 - (c.base.left + c.base.width / 2);
        const dy = slot.bottom - c.base.bottom;
        c.el.style.transform = `translate(${Math.round(dx)}px, ${Math.round(dy)}px)`;
        c.el.dataset.filed = "1";
        j.slot.dataset.filled = "1";
        st.carrying = null;
        st.job = null;
        log(`Filed ${c.el.dataset.label ?? "it"} under ${j.slot.dataset.label ?? "its project"}.`);
        say(pick(["Pressed. It's real.", "Filed. Ink's wet.", "Back where it belongs."]));
        j.done?.();
        set("celebrate", 1);
        return;
      }
      if (j?.kind === "tour") {
        if (j.stage === "start") {
          j.stage = "run";
          st.dir = 1;
          set("look", 0.6);
          st.then = "tour";
          return;
        }
        st.job = null;
        say("Now. That's everything.", 2400);
        log("Walked the whole timeline. Ended at now.");
        j.done?.();
        return set("celebrate", 1.2);
      }
      if (j?.kind === "goto") {
        st.job = null;
        j.done?.();
        if (j.then === "wave") return set("wave", 1.4);
        if (j.then === "knock") return set("knock", 1.2);
        return set("look", 1.6);
      }
      if (then === "think") return set("think");
      if (then === "sit") return sitEdge();
      if (then === "read") return sitEdge(true);
      if (then === "drop") return stepOff();
      if (then === "wall") {
        const [a] = bounds();
        st.dir = st.x <= a + 2 ? -1 : 1;
        st.wall = st.dir > 0 ? scrollX + innerWidth : scrollX;
        st.wallEl = null;
        set("climb");
        log("Climbing the window.");
        return;
      }
      set("idle", rand(1, 3));
    };

    const atEdge = (): -1 | 0 | 1 => {
      const [a, b] = bounds();
      if (st.x <= a + 2) return -1;
      if (st.x >= b - 2) return 1;
      return 0;
    };
    const sitEdge = (read = false) => {
      const e = atEdge();
      if (e !== 0) st.dir = e;
      set(read ? "read" : "sit", read ? rand(7, 12) : rand(5, 10));
      log(read ? `Reading on ${where()}. Do not disturb.` : `Sitting on the edge of ${where()}, legs out.`);
    };
    const stepOff = () => {
      if (st.support?.kind !== "ledge") return set("idle", 1);
      st.x += st.dir * 6 * S();
      fall(st.dir * 40, -80);
      log(`Stepped off ${where()}.`);
    };

    /* ------------------------------------------------ deciding */
    const decide = () => {
      if (st.job) return startJob();
      if (coversHere()) return seekClear();
      const quiet = st.clock - st.lastInput;
      if (quiet > 28) {
        set("yawn", 1.7);
        st.then = "sleep";
        return;
      }
      const r = Math.random();
      const [a, b] = bounds();
      if (r < 0.42) {
        let x = rand(a, b);
        if (Math.abs(x - st.x) < 50) x = st.x + (Math.random() < 0.5 ? -1 : 1) * 90;
        walkTo(x);
        log(`Walking ${x > st.x ? "right" : "left"} along ${where()}.`);
      } else if (r < 0.56 && realEdges().length) {
        walkTo(pick(realEdges()), "sit");
      } else if (r < 0.64 && realEdges().length) {
        walkTo(pick(realEdges()), "read");
      } else if (r < 0.72 && st.support?.kind === "ledge" && realEdges().length) {
        walkTo(pick(realEdges()), "drop");
      } else if (r < 0.72 && st.support?.kind === "floor") {
        walkTo(Math.random() < 0.5 ? a : b, "wall");
      } else if (r < 0.77 && st.support?.kind === "floor") {
        st.dir = Math.random() < 0.5 ? -1 : 1;
        st.target = st.dir > 0 ? scrollX + innerWidth + 20 * S() : scrollX - 20 * S();
        st.then = "off";
        set("walk");
        log("Bored. Leaving.");
      } else if (r < 0.88) {
        set("look", rand(1.8, 3));
      } else if (r < 0.92) {
        set("yawn", 1.7);
      } else {
        set("idle", rand(1.5, 3.5));
      }
    };

    // words under him: walk to the nearest clear spot; if there's none, step off (a ledge) or
    // leave by the nearer side for a while (the floor)
    const seekClear = () => {
      const sup = st.support;
      if (!sup) return;
      const s = S();
      const [A, B] = fullBounds();
      const x = nearestClear(A, B, st.y, ownOf(sup), st.x);
      if (x !== null) {
        walkTo(x);
        st.hurry = st.mode === "walk";
        log("Shuffled off the words.");
        return;
      }
      if (sup.kind === "ledge") {
        walkTo(st.x - A < B - st.x ? A : B, "drop");
        log(`No room on ${where()}. Stepping off.`);
        return;
      }
      st.dir = st.x - scrollX < innerWidth / 2 ? -1 : 1;
      st.target = st.dir > 0 ? scrollX + innerWidth + 20 * s : scrollX - 20 * s;
      st.then = "off";
      set("walk");
      log("All words down here. Back in a bit.");
    };

    /* ------------------------------------------------ commands */
    const onCmd = (e: Event) => {
      if (still) {
        const c = (e as CustomEvent<Cmd>).detail;
        // jobs still finish (the page's buttons work without him); he just doesn't move
        if (c.type === "fetch" || c.type === "tour" || c.type === "goto") c.done?.();
        if (c.type !== "think" && c.type !== "say") log("Reduced motion is on, so he stays put.");
        return;
      }
      const c = (e as CustomEvent<Cmd>).detail;
      st.lastInput = st.clock;
      if (st.mode === "carried") return;
      if (c.type === "say") return say(c.text, c.ms);
      if (c.type === "act") {
        if (st.mode === "sleep" && c.name !== "sleep") flash("shock", 0.6);
        if (c.name === "read") {
          const e = realEdges();
          return e.length ? walkTo(e.length > 1 ? (st.dir > 0 ? e[1] : e[0]) : e[0], "read") : set("read", rand(7, 12));
        }
        if (c.name === "sleep") {
          set("yawn", 1.7);
          st.then = "sleep";
          return;
        }
        return set(c.name, c.name === "wave" ? 1.4 : c.name === "celebrate" ? 1.2 : c.name === "knock" ? 1.2 : 1.7);
      }
      if (c.type === "call") {
        const L = c.el ? ledgeOf(ledgeAbove(c.el)) : null;
        st.job = null;
        if (L) return dropIn(rand(L.l + 40, L.r - 40), L);
        const d = clearDrop(scrollX + innerWidth * rand(0.3, 0.7));
        return d ? dropIn(d.x, d.L) : say("No room. Too many words.", 1800);
      }
      if (c.type === "fetch") {
        if (st.carrying) return;
        st.job = { kind: "fetch", item: c.item, slot: c.slot, ledge: c.ledge, stage: "reach", done: c.done };
        log(`Fetching ${c.item.dataset.label ?? "a thing"}.`);
        return startJob();
      }
      if (c.type === "goto") {
        st.job = { kind: "goto", el: c.el, x: c.x, then: c.then, done: c.done };
        return startJob();
      }
      if (c.type === "tour") {
        if (st.carrying) dropCarry();
        st.job = { kind: "tour", el: c.el, stops: c.stops.map((x) => ({ ...x })), stage: "start", done: c.done };
        log("Walking the timeline, oldest first.");
        return startJob();
      }
      if (c.type === "think") {
        if (c.on) {
          if (st.job?.kind === "think") return;
          st.job = { kind: "think", el: c.el ?? null };
          log("Thinking about what you're typing.");
          return startJob();
        }
        if (st.job?.kind === "think") st.job = null;
        if (st.mode === "think") set("idle", 1);
      }
    };

    /* ------------------------------------------------ pointer */
    const hit = (cx: number, cy: number) => {
      if (st.mode === "off") return false;
      const s = S();
      const x = st.x - scrollX;
      const y = st.y - scrollY;
      return cx > x - 9 * s && cx < x + 9 * s && cy > y - 24 * s && cy < y + 2 * s;
    };
    const wake = () => {
      if (st.mode !== "sleep") return;
      flash("shock", 0.7);
      set("idle", 1.2);
      say("I wasn't asleep.");
      log("Woke up. Denies it.");
    };
    const onMove = (e: PointerEvent) => {
      const now = performance.now() / 1000;
      const dt = Math.max(0.008, now - pointer.at);
      if (pointer.at > 0 && dt < 0.2) {
        pointer.vx = pointer.vx * 0.6 + ((e.clientX - pointer.x) / dt) * 0.4;
        pointer.vy = pointer.vy * 0.6 + ((e.clientY - pointer.y) / dt) * 0.4;
      }
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.at = now;
      st.lastInput = st.clock;
      if (still) return;
      const d = Math.hypot(e.clientX - (st.x - scrollX), e.clientY - (st.y - scrollY - 10 * S()));
      root.classList.toggle("sq-grab", !st.grab && hit(e.clientX, e.clientY));
      if (st.grab) return;
      if (d < 160) wake();
      if (d < 90 && Math.hypot(pointer.vx, pointer.vy) > 1800 && st.support && ["idle", "walk", "look", "sit"].includes(st.mode)) {
        flash("shock", 0.7);
        if (st.mode !== "sit") st.vy = -1;
      }
    };
    const onDown = (e: PointerEvent) => {
      st.lastInput = st.clock;
      if (still || e.button !== 0) return;
      if (hit(e.clientX, e.clientY)) {
        e.preventDefault();
        wake();
        st.grab = { px: e.clientX, py: e.clientY, vx: 0, vy: 0, since: st.clock, still: st.clock };
        st.support = null;
        if (st.carrying) dropCarry();
        st.job = null;
        set("carried");
        root.classList.add("sq-held");
        log("Picked up by the hood. Objecting.");
        if (Math.random() < 0.6) say(pick(["Put me down. Politely.", "Hey.", "I can walk."]), 1600);
        return;
      }
      const d = Math.hypot(e.clientX - (st.x - scrollX), e.clientY - (st.y - scrollY));
      if (d < 320 && ["idle", "look", "sit"].includes(st.mode)) {
        const tx = e.clientX + scrollX;
        st.dir = tx > st.x ? 1 : -1;
        flash("curious", 0.9);
        if (st.mode !== "sit" && Math.abs(e.clientY + scrollY - st.y) < 90 && Math.random() < 0.6) walkTo(tx);
      }
    };
    const onUp = () => {
      if (!st.grab) return;
      st.grab = null;
      root.classList.remove("sq-held");
      const vx = Math.max(-1600, Math.min(1600, pointer.vx * 0.9));
      const vy = Math.max(-1800, Math.min(1400, pointer.vy * 0.9));
      const thrown = Math.hypot(vx, vy) > 700;
      if (thrown) {
        st.throws += 1;
        log(`Thrown. That's ${st.throws}.`);
      } else log("Put down.");
      fall(thrown ? vx : 0, thrown ? vy : 0);
    };
    const dropCarry = () => {
      if (!st.carrying) return;
      st.carrying.el.style.transform = "";
      st.carrying.el.dataset.carried = "";
      st.carrying = null;
    };

    /* ------------------------------------------------ loop */
    const resize = () => {
      fit(canvas, innerWidth, innerHeight);
      scan();
    };
    resize();

    // Arrive: drop onto the title, or sit on it if motion is off.
    const spawn = () => {
      scan();
      const title = ledges.find((l) => l.el.hasAttribute("data-spawn"));
      if (still) {
        // reduced motion: he is simply there, sitting somewhere clear, and stays
        const s = S();
        const spot = title ? { x: nearestClear(title.l + 5 * s, title.r - 5 * s, title.t, title.el, title.r - 10 * s), L: title } : null;
        const d = spot && spot.x !== null ? { x: spot.x, L: spot.L } : clearDrop(scrollX + innerWidth * 0.6);
        if (!d) return set("off");
        st.support = d.L ? { kind: "ledge", el: d.L.el } : { kind: "floor" };
        st.x = d.x;
        st.y = d.L ? d.L.t : floorY();
        st.dir = -1;
        set("sit");
        return;
      }
      if (title) dropIn(title.r - 12 * S(), title);
      else {
        const d = clearDrop(scrollX + innerWidth * 0.6);
        if (d) dropIn(d.x, d.L);
        else dropIn(scrollX + innerWidth * 0.6);
      }
      st.then = "greet";
    };
    // wait for fonts and the title canvases to settle so he lands where the title really is
    let spawned = false;
    const spawnOnce = () => {
      if (spawned) return;
      spawned = true;
      spawn();
    };
    st.mode = "off";
    st.until = Infinity;
    document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(spawnOnce)));
    const spawnTimer = setTimeout(spawnOnce, 1500);

    let raf = 0;
    let last = performance.now();
    let scanT = 0;
    let lastScrollY = scrollY;

    // a section with its own Tuck is on screen and this one is faded out (home.css, story.css)
    const html = document.documentElement;
    const away = () => html.hasAttribute("data-hero") || html.hasAttribute("data-story") || html.hasAttribute("data-intro");

    const tick = (now: number) => {
      if (away()) {
        // nobody sees him: no scanning, no drawing, and a fresh look around when he's back
        last = now;
        lastScrollY = scrollY;
        scanT = 0;
        raf = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      st.clock += dt;
      st.t += dt;
      const s = S();

      // scroll speed
      const sv = (scrollY - lastScrollY) / Math.max(dt, 0.001);
      lastScrollY = scrollY;
      st.scrollV = st.scrollV * 0.8 + sv * 0.2;
      if (Math.abs(sv) > 1) {
        st.lastScroll = st.clock;
        st.lastInput = st.clock;
      }

      scanT -= dt;
      if (scanT <= 0) {
        scan();
        scanT = 0.4;
      }

      // keep him on what he's standing on
      if (st.support?.kind === "floor") st.y = floorY();
      if (st.support?.kind === "ledge") {
        const L = ledgeOf(st.support.el);
        // his ledge is gone (a new page): he falls, or under reduced motion he is simply on the new one
        if (!L) {
          if (still) spawn();
          else fall();
        } else {
          st.y = L.t;
          if (st.x < L.l - 2 * s || st.x > L.r + 2 * s) fall(0, 0);
        }
      }

      if (!still) step(dt, s);

      // reduced motion on the floor: the page scrolls under him, so if words arrive he is simply
      // somewhere else (no walking), or out of sight until there's room
      if (still && spawned && scanT === 0.4 && (st.mode === "off" || (st.support?.kind === "floor" && coversHere()))) {
        const d = clearDrop(st.mode === "off" ? scrollX + innerWidth * 0.6 : st.x);
        if (d && !d.L) {
          st.support = { kind: "floor" };
          st.x = d.x;
          st.y = floorY();
          set("sit");
        } else if (st.mode !== "off") set("off");
      }

      // never settle on words: if he's resting over text for a moment, move
      if (!still && !st.job && st.support && REST.has(st.mode) && coversHere()) {
        st.coverT += dt;
        if (st.coverT > 0.35) {
          st.coverT = 0;
          if (st.mode === "sleep") flash("shock", 0.5);
          seekClear();
        }
      } else st.coverT = 0;

      // offscreen? come back
      if (!still && st.mode !== "off" && st.mode !== "carried") {
        if (!onScreen()) {
          if (st.offSince < 0) st.offSince = st.clock;
          if (st.clock - st.offSince > 1.6 && st.clock - st.lastScroll > 0.45) {
            st.offSince = -1;
            if (st.carrying) dropCarry();
            if (st.job?.kind === "fetch") st.job.stage = "reach";
            if (Math.random() < 0.55 || st.job) {
              const vis = ledges.filter((l) => l.t > scrollY + 80 && l.t < scrollY + innerHeight - 40 && l.r - l.l > 120 && clearSpans(l.l + 5 * s, l.r - 5 * s, l.t, l.el).length);
              const L = vis.length ? pick(vis) : null;
              const d = L ? { x: rand(L.l + 30, L.r - 30), L } : clearDrop(scrollX + rand(0.2, 0.8) * innerWidth);
              if (d) {
                dropIn(d.x, d.L);
                if (!st.job) log("Followed you down the page.");
              } else set("off", rand(3, 6));
            } else peekIn();
          }
        } else st.offSince = -1;
      }

      draw(s);
      publish();
      raf = requestAnimationFrame(tick);
    };

    let lastPos = "";
    const publish = () => {
      const p = {
        x: Math.round(st.x),
        y: Math.round(st.y),
        clientX: Math.round(st.x - scrollX),
        clientY: Math.round(st.y - scrollY),
        mode: st.mode as string,
        dir: st.dir,
        on: st.support?.kind === "ledge" ? (ledgeOf(st.support.el)?.name ?? null) : st.support ? "floor" : null,
        visible: st.mode !== "off" && onScreen(),
      };
      const key = `${p.x},${p.y},${p.clientX},${p.clientY},${p.mode},${p.dir},${p.on},${p.visible}`;
      if (key === lastPos) return;
      lastPos = key;
      publishTuckPosition(p);
    };

    const peekIn = () => {
      const s = S();
      const dirs: (1 | -1)[] = Math.random() < 0.5 ? [1, -1] : [-1, 1];
      const dir = dirs.find((d) => !covers(d > 0 ? scrollX + 6 * s : scrollX + innerWidth - 6 * s, floorY()));
      if (!dir) {
        // words all along the bottom: come back from the top onto something clear, or wait
        const d = clearDrop(scrollX + rand(0.2, 0.8) * innerWidth);
        if (d) return dropIn(d.x, d.L);
        return set("off", rand(3, 6));
      }
      st.support = { kind: "floor" };
      st.dir = dir;
      st.x = st.dir > 0 ? scrollX - 2 * s : scrollX + innerWidth + 2 * s;
      st.y = floorY();
      set("peek", 1.8);
      log("Peeking back in.");
    };

    const step = (dt: number, s: number) => {
      // scroll too hard and he loses his grip
      if (st.support?.kind === "ledge" && Math.abs(st.scrollV) > 2600 && ["idle", "walk", "look", "sit", "read"].includes(st.mode)) {
        flash("shock", 0.8);
        if (Math.abs(st.scrollV) > 5200) {
          fall(0, -200);
          log("Scrolled off. Rude.");
          say("Whoa.", 1200);
        }
      }

      switch (st.mode) {
        case "fall": {
          const prev = st.y;
          st.vy += G * dt;
          st.vx *= 1 - 0.6 * dt;
          st.x += st.vx * dt;
          st.y += st.vy * dt;
          const lw = scrollX + 9 * s;
          const rw = scrollX + innerWidth - 9 * s;
          if (st.x < lw || st.x > rw) {
            st.x = st.x < lw ? lw : rw;
            if (Math.abs(st.vx) > 500) {
              st.vx *= -0.35;
              flash("struggle", 0.5);
            } else st.vx = 0;
          }
          if (st.vy > 0) {
            let best: Ledge | null = null;
            const mine = jobLedge();
            for (const L of ledges) {
              if (st.x < L.l + 3 * s || st.x > L.r - 3 * s) continue;
              if (!(prev <= L.t + 0.5 && st.y >= L.t)) continue;
              if (L.el !== mine && covers(st.x, L.t, L.el)) continue;
              if (!best || L.t < best.t) best = L;
            }
            if (best) return land({ kind: "ledge", el: best.el }, best.t);
            if (st.y >= floorY()) return land({ kind: "floor" }, floorY());
          }
          return;
        }
        case "land":
          if (st.t >= st.until) after();
          return;
        case "carried": {
          const g = st.grab!;
          const gx = pointer.x + scrollX;
          const gy = pointer.y + scrollY;
          // hang from the tassel; the body swings behind the pointer
          const tx = gx + st.dir * 3.5 * s;
          st.vx += ((tx - st.x) * 60 - st.vx * 9) * dt;
          st.x += st.vx * dt;
          st.y = gy + 22.5 * s;
          if (Math.hypot(pointer.vx, pointer.vy) > 60) g.still = st.clock;
          if (Math.abs(pointer.vx) > 200) st.dir = pointer.vx > 0 ? -1 : 1;
          return;
        }
        case "walk": {
          if (st.support?.kind === "floor") {
            // bump into something standing on the floor line and climb it
            for (const L of ledges) {
              if (L.t > st.y - 14 * s || L.b < st.y - 2 * s || L.t < scrollY + 30) continue;
              const edge = st.dir > 0 ? L.l : L.r;
              const front = st.x + st.dir * 7 * s;
              if ((st.dir > 0 && st.x < edge && front >= edge) || (st.dir < 0 && st.x > edge && front <= edge)) {
                if (st.then === "off" || Math.random() < 0.35) break;
                st.wall = edge;
                st.wallEl = L.el;
                st.target = null;
                set("climb");
                log(`Climbing ${L.name}.`);
                return;
              }
            }
          }
          const touring = st.job?.kind === "tour" && st.job.stage === "run";
          const speed = (st.carrying ? 0.8 : touring || st.hurry ? 2.2 : 1) * WALK * (s / 3);
          // a boot comes down every few pixels: leave a print
          st.stepAcc += speed * dt;
          if (st.stepAcc > 5 * s && st.support) {
            st.stepAcc = 0;
            st.foot = st.foot > 0 ? -1 : 1;
            st.prints.push({ x: st.x + st.foot * 1.5 * s, y: st.y, at: st.clock, dir: st.dir });
            if (st.prints.length > 90) st.prints.shift();
          }
          if (touring && st.job?.kind === "tour")
            for (const p of st.job.stops)
              if (!p.said && st.x >= p.x) {
                p.said = true;
                say(p.text, 1900);
              }
          if (st.then === "off") {
            st.x += st.dir * speed * dt;
            if (st.x < scrollX - 14 * s || st.x > scrollX + innerWidth + 14 * s) {
              set("off", rand(3, 6));
              log("Off screen.");
            }
            return;
          }
          if (st.target == null) return set("idle", 1);
          st.dir = st.target > st.x ? 1 : -1;
          st.x += st.dir * speed * dt;
          if ((st.dir > 0 && st.x >= st.target) || (st.dir < 0 && st.x <= st.target)) {
            st.x = st.target;
            return arrive();
          }
          return;
        }
        case "climb": {
          st.support = null;
          st.y -= CLIMB * (s / 3) * dt;
          st.x = st.wall - st.dir * 11 * s + st.dir * 0;
          if (st.wallEl) {
            const L = ledgeOf(st.wallEl);
            if (!L) return fall();
            st.wall = st.dir > 0 ? L.l : L.r;
            if (st.y <= L.t) {
              st.y = L.t;
              st.x = st.dir > 0 ? L.l + 7 * s : L.r - 7 * s;
              st.support = { kind: "ledge", el: L.el };
              set("idle", 0.8);
              flash("happy", 0.8);
              log(`Made it onto ${L.name}.`);
            }
          } else {
            st.wall = st.dir > 0 ? scrollX + innerWidth : scrollX;
            if (st.t > rand(2.5, 5) || st.y < scrollY + innerHeight * 0.25) {
              fall(-st.dir * 140, -260);
              log("Let go of the window.");
            }
          }
          return;
        }
        case "pick": {
          if (st.t >= st.until) {
            const j = st.job;
            if (j?.kind !== "fetch") return set("idle", 1);
            j.item.style.transform = "";
            const base = j.item.getBoundingClientRect();
            st.carrying = { el: j.item, base: new DOMRect(base.left + scrollX, base.top + scrollY, base.width, base.height) };
            j.item.dataset.carried = "1";
            j.stage = "toSlot";
            walkTo(center(j.slot));
            log(`Carrying ${j.item.dataset.label ?? "it"} to ${j.slot.dataset.label ?? "where it goes"}.`);
          }
          return;
        }
        case "peek":
          if (st.t >= st.until) {
            const want = st.dir > 0 ? scrollX + rand(80, innerWidth * 0.5) : scrollX + innerWidth - rand(80, innerWidth * 0.5);
            st.target = nearestClear(scrollX + 9 * s, scrollX + innerWidth - 9 * s, floorY(), null, want) ?? want;
            set("walk");
          }
          return;
        case "off":
          if (spawned && st.t >= st.until) peekIn();
          return;
        case "think":
          return;
        case "sleep":
          if (Math.random() < dt * 0.9) puff(st.x + st.dir * 4 * s, st.y - 22 * s, "z");
          return;
        default:
          if (st.t >= st.until) after();
      }
    };

    const after = () => {
      const m = st.mode;
      const then = st.then;
      if (m === "land" && then === "greet") {
        st.then = "";
        st.dir = -1;
        set("wave", 1.6);
        say(GREET(), 2600);
        return;
      }
      if (m === "land" && st.job) return startJob();
      if (m === "look" && then === "tour" && st.job?.kind === "tour") {
        st.then = "";
        return startJob();
      }
      if (m === "yawn" && then === "sleep") {
        st.then = "";
        set("sleep");
        log("Asleep. Move the pointer to find out what happens.");
        return;
      }
      if (st.job) return startJob();
      if (m === "sit" || m === "read") {
        if (Math.random() < 0.35 && st.support?.kind === "ledge") return stepOff();
        return set("idle", rand(0.8, 2));
      }
      decide();
    };

    const land = (sup: Support, y: number) => {
      const hard = st.vy > 1150;
      st.y = y;
      st.support = sup;
      st.vx = 0;
      st.vy = 0;
      set("land", hard ? 0.7 : 0.24);
      if (hard) {
        flash("struggle", 0.9);
        if (Math.random() < 0.7) say(pick(["Rude.", "I'll allow it.", "Ow. Fine."]), 1500);
      }
      for (let i = 0; i < 6; i++) puff(st.x + (i - 2.5) * 5, st.y - 2, "dust");
      log(`Landed on ${where()}.`);
    };

    const puff = (x: number, y: number, k: string) => {
      st.parts.push({ x, y, vx: k === "z" ? rand(4, 12) * st.dir : (x - st.x) * rand(3, 6), vy: k === "z" ? -18 : rand(-50, -20), life: k === "z" ? 2.4 : 0.45, k });
    };

    /* ------------------------------------------------ drawing */
    const Z = ["eeee", "..ek", ".ek.", "eeee"];
    // Tuck is drawn once per frame into his own small canvas, then stamped onto the world with a
    // canvas shadow. One shadow for the whole sticker, so it reads as one piece of paper.
    const off = document.createElement("canvas");
    const INK = "22,29,51";
    const draw = (s: number) => {
      const ctx = fit(canvas, innerWidth, innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.clearRect(0, 0, innerWidth, innerHeight);

      // footprints: wet iron ink that dries back into the paper
      st.prints = st.prints.filter((p) => st.clock - p.at < 7);
      for (const p of st.prints) {
        const age = st.clock - p.at;
        const a = age < 0.6 ? 0.78 : 0.78 * Math.max(0, 1 - (age - 0.6) / 6.4);
        const sx = Math.round(p.x - scrollX);
        const sy = Math.round(p.y - scrollY);
        if (sy < -10 || sy > innerHeight + 10) continue;
        ctx.fillStyle = `rgba(${INK},${a.toFixed(3)})`;
        const u = Math.max(2, s - 1);
        ctx.fillRect(sx - u, sy - u, u * 2, u);
        ctx.fillRect(sx + (p.dir > 0 ? u : -u * 2), sy - u, u, u);
      }

      // particles
      st.parts = st.parts.filter((p) => (p.life -= 1 / 60) > 0);
      for (const p of st.parts) {
        p.x += p.vx / 60;
        p.y += p.vy / 60;
        const sx = Math.round(p.x - scrollX);
        const sy = Math.round(p.y - scrollY);
        if (p.k === "z") {
          const zs = Math.max(1, s - 1);
          Z.forEach((row, yy) => [...row].forEach((c, xx) => {
            if (c === ".") return;
            ctx.fillStyle = c === "e" ? "#FFFDF8" : "#161D33";
            ctx.fillRect(sx + xx * zs, sy + yy * zs, zs, zs);
          }));
        } else {
          ctx.fillStyle = "rgba(255,253,248,.95)";
          ctx.fillRect(sx, sy, s, s);
          ctx.fillStyle = `rgba(${INK},.25)`;
          ctx.fillRect(sx + 1, sy + s, s, 1);
        }
      }

      if (st.mode === "off") return;
      const { anim, expr, flip } = look();
      const f = frameAt(anim, st.t);
      const ox = Math.round(st.x - scrollX - 11 * s);
      const oy = Math.round(st.y - scrollY - 20 * s);

      // how far off the paper he is: held by the hood, or in the air
      const want = st.mode === "carried" ? 1 : st.mode === "fall" ? 0.55 : 0;
      st.lift += (want - st.lift) * (want > st.lift ? 0.35 : 0.25);
      const l = st.lift;
      const PW = 32 * s;
      const PH = 36 * s;
      if (off.width !== Math.round(PW * dpr)) {
        off.width = Math.round(PW * dpr);
        off.height = Math.round(PH * dpr);
      }
      const o = off.getContext("2d")!;
      o.setTransform(1, 0, 0, 1, 0, 0);
      o.clearRect(0, 0, off.width, off.height);
      o.setTransform(dpr, 0, 0, dpr, 0, 0);
      o.imageSmoothingEnabled = false;
      drawTuck(o, f, 5 * s, 8 * s, s, { flip, expr, sticker: true });
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.shadowColor = `rgba(${INK},${(0.32 - 0.14 * l).toFixed(3)})`;
      ctx.shadowBlur = (2 + 16 * l) * dpr;
      ctx.shadowOffsetX = (1.5 + 10 * l) * dpr;
      ctx.shadowOffsetY = (2.5 + 20 * l) * dpr;
      ctx.drawImage(off, ox - 5 * s, oy - 8 * s, PW, PH);
      ctx.restore();

      // carried thing rides on his head
      if (st.carrying) {
        const c = st.carrying;
        const lift = anim === "carry" && Math.floor(st.t * ANIM.carry.fps) % 3 === 2 ? -s : 0;
        const dx = st.x - (c.base.left + c.base.width / 2);
        const dy = st.y - 23 * s + lift - c.base.bottom;
        c.el.style.transform = `translate(${Math.round(dx)}px, ${Math.round(dy)}px)`;
      }

      // think dots: three paper squares
      if (st.mode === "think") {
        const n = Math.floor(st.t * 2) % 4;
        for (let i = 0; i < n; i++) {
          const x = ox + (flip ? 2 - i * 3 : 20 + i * 3) * s - s;
          const y = oy - 3 * s;
          ctx.fillStyle = "#161D33";
          ctx.fillRect(x, y, s * 2 + 2, s * 2 + 2);
          ctx.fillStyle = "#FFFDF8";
          ctx.fillRect(x + 1, y + 1, s * 2, s * 2);
        }
      }

      // speech
      if (bubble.dataset.on === "1") {
        if (st.clock > st.sayUntil || !onScreen()) bubble.dataset.on = "";
        const bx = Math.max(110, Math.min(innerWidth - 110, st.x - scrollX));
        bubble.style.transform = `translate(${Math.round(bx)}px, ${Math.round(oy - 6 * s)}px) translate(-50%, -100%)`;
      }
    };

    // which animation and which eyes, right now
    const look = (): { anim: string; expr?: string; flip: boolean } => {
      const flip = st.dir < 0;
      let expr: string | undefined;
      if (st.clock < st.exprUntil) expr = st.expr;
      const m = st.mode;
      // no blinking under reduced motion: he sits still
      const blink = !still && ((st.clock % 4.1) < 0.12 || (st.clock % 6.7) < 0.1);
      switch (m) {
        case "walk":
          return { anim: st.carrying ? "carry" : "walk", expr: expr ?? (st.carrying ? "up" : blink ? "blink" : undefined), flip };
        case "fall":
          return { anim: "fall", expr: expr ?? "shock", flip };
        case "land":
          return { anim: "land", expr: expr ?? "shut", flip };
        case "carried": {
          const g = st.grab;
          const held = g ? st.clock - g.since : 0;
          const quiet = g ? st.clock - g.still : 0;
          if (held < 0.6) return { anim: "carried", expr: "shock", flip };
          if (quiet > 2.2) return { anim: "carried", expr: blink ? "blink" : "flat", flip };
          return { anim: "struggle", flip };
        }
        case "pick":
          return { anim: "land", expr: "down", flip };
        case "peek":
          return { anim: "peek", flip };
        case "climb":
          return { anim: "climb", flip };
        case "sit":
          return { anim: "sit", expr: expr ?? eyes(blink), flip };
        case "look": {
          const e = Math.floor(st.t / 0.7) % 3 === 1 ? "back" : Math.floor(st.t / 0.7) % 3 === 2 ? "up" : "right";
          return { anim: "idle", expr: expr ?? e, flip };
        }
        case "idle":
          return { anim: "idle", expr: expr ?? eyes(blink), flip };
        default:
          return { anim: m, expr, flip };
      }
    };
    // eyes follow the pointer when it has moved recently
    const eyes = (blink: boolean) => {
      if (blink) return "blink";
      if (still) return undefined;
      if (st.clock - st.lastInput > 4 || pointer.at < 0) return undefined;
      const s = S();
      const dx = pointer.x - (st.x - scrollX);
      const dy = pointer.y - (st.y - scrollY - 14 * s);
      if (Math.hypot(dx, dy) < 40) return "curious";
      if (dy < -Math.abs(dx) * 0.8) return "up";
      if (dy > Math.abs(dx) * 1.2) return "down";
      if (Math.abs(dx) < 30) return undefined;
      const ahead = Math.sign(dx) === st.dir;
      if (!ahead && st.mode === "idle" && Math.abs(dx) > 120) st.dir = st.dir > 0 ? -1 : 1;
      return ahead ? "right" : "back";
    };

    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    window.addEventListener(TUCK_CMD, onCmd);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { capture: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    const onKey = () => {
      st.lastInput = st.clock;
      wake();
    };
    window.addEventListener("keydown", onKey);
    // test hook for screenshots: lets a script inspect or nudge him
    (window as unknown as { __tuck?: unknown }).__tuck = { st, say, set, dropIn, fall, scan, ledges: () => ledges };
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(spawnTimer);
      spawned = true;
      window.removeEventListener("resize", resize);
      window.removeEventListener(TUCK_CMD, onCmd);
      root.classList.remove("sq-grab", "sq-held");
      publishTuckPosition(null);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown, { capture: true });
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <>
      {/* one labelled image; his chatter is decoration and is not announced */}
      <canvas ref={canvasRef} className="sq-world" role="img" aria-label={label} />
      <div ref={sayRef} className="sq-say" aria-hidden data-tuck-ignore />
    </>
  );
}
