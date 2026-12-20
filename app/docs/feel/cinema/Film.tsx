"use client";

import Lenis from "lenis";
import { useEffect, useRef, useState, type CSSProperties } from "react";

export type Panel = {
  kicker: string;
  name: string;
  tagline: string;
  value: string;
  label: string;
  specs: [string, string][];
  stack: string[];
  link?: { label: string; href: string };
};
export type Place = { company: string; role: string; dates: string };
type Profile = {
  role: string;
  company: string;
  location: string;
  coords: string;
  email: string;
  lede: string;
  links: { label: string; href: string }[];
};

/* ------------------------------------------------------------------------------------------------
   The film. Scroll is the playhead: every style below is a pure function of u, the scroll position
   measured in viewport heights, so scrolling back plays the film backwards. One object, the cue,
   carries continuity through every cut: the tittle of the i in "henil", the full stop of the
   thesis, the bar under each result, the viewfinder over the work, the marker in the credits, and
   finally the whole screen.
   ---------------------------------------------------------------------------------------------- */

type Frame = {
  v: string;
  g: number;
  frac: number;
  ghost?: number;
  was?: string;
  gap?: number;
  text: string;
};
const FRAMES: Frame[] = [
  {
    v: "50h",
    g: 0,
    frac: 1,
    text: "Updating and validating SQL for our SAP S/4HANA migration at Waters, by hand.",
  },
  {
    v: "11h",
    g: 0,
    frac: 0.22,
    ghost: 1,
    was: "50h before",
    text: "The same job after I built agents for it, inside a 96-hour window.",
  },
  {
    v: "10/10",
    g: 1,
    frac: 1,
    gap: 1,
    text: "Planted bugs caught by the seven agents I built to write and run chip tests.",
  },
  {
    v: "17.3%",
    g: 2,
    frac: 0.173,
    text: "pass@1 on Verilog for a base Qwen2.5-Coder.",
  },
  {
    v: "44.9%",
    g: 2,
    frac: 0.449,
    ghost: 0.173,
    was: "17.3% base",
    text: "After my fine-tuning. It beat a base model 9x its size.",
  },
  {
    v: "+40%",
    g: 3,
    frac: 1,
    ghost: 1 / 1.4,
    was: "1x before",
    text: "Faster inference on Freemoji, my Flux fine-tune that draws WhatsApp-style emoji.",
  },
];
const GROUPS = [
  "SAP migration agents · Waters",
  "AI in Verification",
  "Verilog Coder",
  "Freemoji",
];
const RESULTS = [
  {
    value: "50h → 11h",
    text: "SQL updates and validation for our SAP S/4HANA migration at Waters, once agents did it.",
  },
  {
    value: "10/10",
    text: "Planted bugs caught by my chip verification agents.",
  },
  {
    value: "17.3% → 44.9%",
    text: "pass@1 on Verilog after fine-tuning, beating a base model 9x its size.",
  },
  { value: "+40%", text: "Inference speed on Freemoji, my Flux fine-tune." },
];

// The cut list, in viewport heights.
const F0 = 2.9;
const FSTEP = 0.62;
const P0 = 7.0;
const PSTEP = 0.75;
const R0 = 10.95;
const RSTEP = 0.36;
const END = 13.6;
const FILM_SECONDS = 96;

const SCENES = [
  { label: "Name", a: 0, b: 1, key: 0 },
  { label: "Thesis", a: 1, b: 2.5, key: 1.95 },
  { label: "Results", a: 2.5, b: 6.5, key: F0 },
  { label: "Work", a: 6.5, b: 10.4, key: P0 },
  { label: "Places", a: 10.4, b: 12.6, key: R0 },
  { label: "Contact", a: 12.6, b: END, key: END },
];

const THESIS = "I build AI that works in the real world";

// colour grade: bone for the person, carbon for the proof, Klein for the ending
type RGB = [number, number, number];
const BONE: RGB = [237, 233, 225];
const CARBON: RGB = [14, 14, 13];
const KLEIN: RGB = [35, 64, 255];
// cuts, not dissolves: each grade change is short and lands while the screen is nearly empty,
// and the last one waits until the cue has covered the frame
const BG: [number, RGB][] = [
  [0, BONE],
  [2.34, BONE],
  [2.42, CARBON],
  [10.28, CARBON],
  [10.36, BONE],
  [13.08, BONE],
  [13.1, KLEIN],
];
const FG: [number, RGB][] = [
  [0, CARBON],
  [2.34, CARBON],
  [2.42, BONE],
  [10.28, BONE],
  [10.36, CARBON],
  [12.98, CARBON],
  [13.06, BONE],
];

const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const c01 = (t: number) => clamp(t, 0, 1);
const seg = (u: number, a: number, b: number) => c01((u - a) / (b - a));
const io = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// integer positions hold still, the half in between moves: a shot, a cut, a shot
const hold = (pos: number) => {
  const k = Math.floor(pos);
  return k + io(c01((pos - k - 0.25) / 0.5));
};
const grade = (stops: [number, RGB][], u: number) => {
  let i = 0;
  while (i < stops.length - 2 && u > stops[i + 1][0]) i++;
  const [ua, ca] = stops[i];
  const [ub, cb] = stops[i + 1];
  const t = seg(u, ua, ub);
  return `rgb(${ca.map((c, j) => Math.round(lerp(c, cb[j], t))).join(",")})`;
};
const pad2 = (n: number) => String(n).padStart(2, "0");
const timecode = (u: number) => {
  const s = (u / END) * FILM_SECONDS;
  return `00:${pad2(Math.floor(s / 60))}:${pad2(Math.floor(s % 60))}:${pad2(Math.floor((s % 1) * 24))}`;
};

type Cue = {
  x: number;
  y: number;
  w: number;
  h: number;
  fill: number;
  stroke: number;
  gap: number;
};
const mix = (a: Cue, b: Cue, t: number): Cue => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  w: lerp(a.w, b.w, t),
  h: lerp(a.h, b.h, t),
  fill: lerp(a.fill, b.fill, t),
  stroke: lerp(a.stroke, b.stroke, t),
  gap: lerp(a.gap, b.gap, t),
});
const box = (r: DOMRect): Cue => ({
  x: r.left,
  y: r.top,
  w: r.width,
  h: r.height,
  fill: 1,
  stroke: 0,
  gap: 0,
});

const BEATS = [
  0,
  1.95,
  ...FRAMES.map((_, k) => F0 + k * FSTEP),
  ...Array.from({ length: 5 }, (_, i) => P0 + i * PSTEP),
  ...Array.from({ length: 5 }, (_, i) => R0 + i * RSTEP),
  END,
];

type Api = { go: (u: number, duration?: number) => void };

function runFilm(root: HTMLElement, api: { current: Api | null }) {
  const q = <T extends HTMLElement = HTMLElement>(
    s: string,
    from: ParentNode = root,
  ) => from.querySelector<T>(s)!;
  const qa = (s: string, from: ParentNode = root) =>
    Array.from(from.querySelectorAll<HTMLElement>(s));
  const touched = new Set<HTMLElement>();
  const st = (el: HTMLElement) => {
    touched.add(el);
    return el.style;
  };

  const spacer = q(".cn-spacer");
  const scenes = qa("[data-scene]");
  const nameEl = q(".cn-name");
  const l1 = q("[data-l1]");
  const l2 = q("[data-l2]");
  const dot = q(".cn-name .cn-dot");
  const meta = q(".cn-s1-meta");
  const words = qa(".cn-word");
  const sentence = q(".cn-sentence");
  const stopEl = q(".cn-stop");
  const lede = q(".cn-lede");
  const nums = qa(".cn-num");
  const numChars = nums.map((n) => qa(".cn-nc", n));
  const caps = qa(".cn-cap");
  const kicks = qa(".cn-kick");
  const s3fixed = qa(".cn-s3-fixed");
  const rail = q(".cn-rail");
  const ghost = q(".cn-ghost");
  const ghostLabel = q(".cn-ghost span");
  const track = q(".cn-track");
  const panels = qa(".cn-panel");
  const counter = q("[data-counter]");
  const list = q(".cn-list");
  const rows = qa(".cn-row");
  const s6in = q(".cn-s6-in");
  const cue = q(".cn-cue");
  const cueIn = q(".cn-cue-in");
  const hudMark = q(".cn-hud-mark");
  const hudScene = q("[data-hud-scene]");
  const hudTc = q("[data-hud-tc]");
  const segs = qa(".cn-seg");
  const fills = qa(".cn-seg-fill");

  let vw = 0;
  let vh = 0;
  let railL = 0;
  let railT = 0;
  let railW = 0;
  let barH = 0;
  let panelW = 0;
  let panelH = 0;
  let panelGap = 0;
  let trackTop = 0;
  let rowH = 0;
  let listL = 0;
  let markS = 0;
  let markDy = 0;

  const measure = () => {
    vw = document.documentElement.clientWidth;
    vh = window.innerHeight;
    st(spacer).height = `${END * vh + vh}px`;
    const rr = rail.getBoundingClientRect();
    railL = rr.left;
    railT = rr.top;
    railW = rr.width;
    barH = rr.height;
    panelW = panels[0].offsetWidth;
    panelH = panels[0].offsetHeight;
    panelGap = panels[1].offsetLeft - panels[0].offsetLeft - panelW;
    trackTop = track.getBoundingClientRect().top;
    rowH = rows[0].offsetHeight;
    listL = list.getBoundingClientRect().left;
    const fs = parseFloat(
      getComputedStyle(q(".cn-row-name", rows[0])).fontSize,
    );
    markS = Math.round(fs * 0.2);
    markDy = fs * 0.06;
  };

  const vis = (el: HTMLElement, o: number) => {
    const s = st(el);
    s.opacity = String(o);
    s.visibility = o < 0.002 ? "hidden" : "visible";
  };

  let lastScene = -1;
  const render = (u: number) => {
    st(root).setProperty("--bg", grade(BG, u));
    st(root).setProperty("--fg", grade(FG, u));
    st(root).setProperty("--dotc", u > 13.05 ? "var(--bone)" : "var(--klein)");

    // 1 · name: the width axis opens up as the camera pushes through it
    const e1 = io(seg(u, 0, 0.9));
    vis(scenes[0], 1 - seg(u, 0.35, 0.8));
    st(nameEl).fontStretch = `${100 + 25 * e1}%`;
    st(l1).transform = `translate3d(${-e1 * 7}vw, ${-e1 * 5}vh, 0)`;
    st(l2).transform = `translate3d(${e1 * 7}vw, ${-e1 * 5}vh, 0)`;
    st(meta).opacity = String(1 - seg(u, 0, 0.3));

    // 2 · thesis: words light up one by one
    vis(scenes[1], seg(u, 0.78, 1.1) * (1 - seg(u, 2.12, 2.42)));
    st(sentence).transform =
      `translate3d(0, ${(1 - io(seg(u, 0.7, 1.25))) * 8 - io(seg(u, 2.12, 2.5)) * 8}vh, 0)`;
    words.forEach((w, i) => {
      st(w).opacity = String(
        0.12 + 0.88 * seg(u, 1 + i * 0.07, 1.25 + i * 0.07),
      );
    });
    st(lede).opacity = String(seg(u, 1.72, 1.98));

    // 3 · results: one number at a time, each rolls into the next
    const o3 = seg(u, 2.35, 2.6) * (1 - seg(u, 6.25, 6.55));
    vis(scenes[2], u > 2.3 && u < 6.7 ? 1 : 0);
    s3fixed.forEach((el) => (st(el).opacity = String(o3)));
    const posRaw = (u - F0) / FSTEP;
    nums.forEach((n, k) => {
      const d = posRaw - k;
      vis(caps[k], c01(1 - (Math.abs(d) - 0.12) * 3.5) * o3);
      st(caps[k]).transform = `translate3d(0, ${clamp(-d, -1, 1) * 14}px, 0)`;
      if (d <= -1 || d >= 1) {
        st(n).visibility = "hidden";
        return;
      }
      st(n).visibility = "visible";
      const f = d < 0 ? d + 1 : d;
      const chars = numChars[k];
      const span = 0.18;
      chars.forEach((c, j) => {
        const a =
          0.25 + (chars.length > 1 ? (j / (chars.length - 1)) * span : 0);
        const t = io(c01((f - a) / (0.5 - span)));
        st(c).transform =
          `translate3d(0, ${d < 0 ? 108 * (1 - t) : -108 * t}%, 0)`;
      });
    });
    kicks.forEach((el, g) => {
      const ks = FRAMES.map((f, k) => (f.g === g ? k : -1)).filter(
        (k) => k >= 0,
      );
      const lo = ks[0];
      const hi = ks[ks.length - 1];
      const dist = posRaw < lo ? lo - posRaw : posRaw > hi ? posRaw - hi : 0;
      vis(el, c01(1 - (dist - 0.12) * 3.5) * o3);
    });
    const bp = clamp(posRaw, 0, FRAMES.length - 1);
    const bk = Math.min(Math.floor(bp), FRAMES.length - 2);
    const bt = io(c01((bp - bk - 0.25) / 0.5));
    const fa = FRAMES[bk];
    const fb = FRAMES[bk + 1];
    const barAt = (): Cue => ({
      x: railL,
      y: railT,
      w: Math.max(barH, lerp(fa.frac, fb.frac, bt) * railW),
      h: barH,
      fill: 1,
      stroke: 0,
      gap: lerp(fa.gap ?? 0, fb.gap ?? 0, bt),
    });
    const ga = fa.ghost;
    const gb = fb.ghost;
    const ghostFrac =
      ga !== undefined && gb !== undefined ? lerp(ga, gb, bt) : (gb ?? ga ?? 0);
    st(ghost).left = `${ghostFrac * 100}%`;
    st(ghost).opacity = String(
      lerp(ga !== undefined ? 1 : 0, gb !== undefined ? 1 : 0, bt),
    );
    const was = (bt < 0.5 ? fa.was : fb.was) ?? fb.was ?? fa.was ?? "";
    if (ghostLabel.textContent !== was) ghostLabel.textContent = was;

    // 4 · work: a pinned track slides under a fixed viewfinder
    vis(scenes[3], seg(u, 6.3, 6.7) * (1 - seg(u, 10.02, 10.28)));
    const p = hold(clamp((u - P0) / PSTEP, -1.6, panels.length - 1 + 1.6));
    st(track).transform =
      `translate3d(${(vw - panelW) / 2 - p * (panelW + panelGap)}px, 0, 0)`;
    panels.forEach((el, i) => {
      st(el).opacity = String(0.2 + 0.8 * (1 - Math.min(1, Math.abs(p - i))));
    });
    counter.textContent = `${pad2(clamp(Math.round(p), 0, panels.length - 1) + 1)} / ${pad2(panels.length)}`;

    // 5 · places: credits roll past a fixed reading head
    vis(scenes[4], seg(u, 10.4, 10.75) * (1 - seg(u, 12.45, 12.8)));
    const rp = hold(clamp((u - R0) / RSTEP, 0, rows.length - 1));
    const rise = (1 - io(seg(u, 10.4, 10.95))) * vh * 0.1;
    st(list).transform =
      `translate3d(0, ${vh / 2 - rowH * (rp + 0.5) + rise}px, 0)`;
    rows.forEach((r, i) => {
      st(r).opacity = String(0.14 + 0.86 * (1 - Math.min(1, Math.abs(rp - i))));
    });

    // 6 · contact
    vis(scenes[5], seg(u, 12.95, 13.3));
    st(s6in).transform =
      `translate3d(0, ${(1 - io(seg(u, 12.95, 13.5))) * 5}vh, 0)`;

    // the cue
    const A1 = (): Cue => box(dot.getBoundingClientRect());
    const A2 = (): Cue => box(stopEl.getBoundingClientRect());
    const fp = Math.max(10, Math.round(vw * 0.009));
    const frame: Cue = {
      x: (vw - panelW) / 2 - fp,
      y: trackTop - fp,
      w: panelW + fp * 2,
      h: panelH + fp * 2,
      fill: 0,
      stroke: 1,
      gap: 0,
    };
    const marker: Cue = {
      x: listL - markS * 2.4,
      y: vh / 2 - markS / 2 - markDy,
      w: markS,
      h: markS,
      fill: 1,
      stroke: 0,
      gap: 0,
    };
    let c: Cue;
    if (u <= 0.3) c = A1();
    else if (u < 1.85) {
      const t = io(seg(u, 0.3, 1.85));
      c = mix(A1(), A2(), t);
      c.y -= Math.sin(Math.PI * t) * vh * 0.12;
    } else if (u < 2.2) c = A2();
    else if (u < 2.85) {
      const a = A2();
      const b = barAt();
      const t1 = io(seg(u, 2.2, 2.55));
      const t2 = io(seg(u, 2.42, 2.85));
      c = {
        x: lerp(a.x, b.x, t2),
        w: lerp(a.w, b.w, t2),
        y: lerp(a.y, b.y, t1),
        h: lerp(a.h, b.h, t1),
        fill: 1,
        stroke: 0,
        gap: 0,
      };
    } else if (u < 6.2) c = barAt();
    else if (u < 6.95) {
      c = mix(barAt(), frame, io(seg(u, 6.2, 6.8)));
      c.fill = 1 - seg(u, 6.22, 6.42);
      c.stroke = seg(u, 6.25, 6.55);
    } else if (u < 10.1) c = frame;
    else if (u < 10.85) {
      c = mix(frame, marker, io(seg(u, 10.1, 10.75)));
      c.fill = seg(u, 10.5, 10.72);
      c.stroke = 1 - seg(u, 10.55, 10.75);
    } else if (u < 12.5) c = marker;
    else
      c = mix(
        marker,
        { x: 0, y: 0, w: vw, h: vh, fill: 1, stroke: 0, gap: 0 },
        io(seg(u, 12.5, 13.1)),
      );

    const cs = st(cue);
    cs.transform = `translate3d(${c.x}px, ${c.y}px, 0)`;
    cs.width = `${c.w}px`;
    cs.height = `${c.h}px`;
    const is = st(cueIn);
    is.backgroundColor = `rgba(35, 64, 255, ${c.fill})`;
    is.setProperty("--st", String(c.stroke));
    is.setProperty("--gap", `${c.gap * Math.max(3, barH * 0.5)}px`);

    // HUD
    st(hudMark).opacity = String(seg(u, 0.55, 1));
    const si = SCENES.findIndex((s) => u < s.b - 0.001);
    const scene = si < 0 ? SCENES.length - 1 : si;
    if (scene !== lastScene) {
      hudScene.textContent = `SC ${pad2(scene + 1)} · ${SCENES[scene].label}`;
      segs.forEach((s, i) => s.toggleAttribute("data-on", i === scene));
      lastScene = scene;
    }
    hudTc.textContent = timecode(u);
    fills.forEach(
      (f, i) =>
        (st(f).transform = `scaleX(${seg(u, SCENES[i].a, SCENES[i].b)})`),
    );
  };

  measure();
  const lenis = new Lenis({
    autoRaf: false,
    lerp: 0.09,
    wheelMultiplier: 0.85,
  });
  let goal: number | null = null;
  const current = () => clamp(window.scrollY / vh, 0, END);
  const go = (target: number, duration?: number) => {
    const from =
      lenis.isScrolling === "smooth" && goal !== null ? goal : current();
    goal = clamp(target, 0, END);
    lenis.scrollTo(goal * vh, {
      duration: duration ?? clamp(0.8 + Math.abs(goal - from) * 0.32, 0.8, 2.4),
      easing: io,
      onComplete: () => (goal = null),
    });
  };
  api.current = { go };

  const base = () =>
    lenis.isScrolling === "smooth" && goal !== null ? goal : current();
  const onKey = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target as HTMLElement | null;
    if (t?.closest("input, textarea, [contenteditable], .cn-spec")) return;
    const onControl = !!t?.closest("button, a[href]");
    const u = base();
    const next = () => go(BEATS.find((b) => b > u + 0.02) ?? END);
    const prev = () => go([...BEATS].reverse().find((b) => b < u - 0.02) ?? 0);
    // match on code as well as key, so layouts and synthetic events agree
    const k = e.code || e.key;
    const digit =
      /^(?:Digit|Numpad)?([1-6])$/.exec(k)?.[1] ?? /^[1-6]$/.exec(e.key)?.[0];
    if (k === "Space" || e.key === " ") {
      if (onControl) return;
      e.preventDefault();
      if (e.shiftKey) prev();
      else next();
    } else if (k === "ArrowDown" || k === "PageDown" || k === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (k === "ArrowUp" || k === "PageUp" || k === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (k === "Home") {
      e.preventDefault();
      go(0);
    } else if (k === "End") {
      e.preventDefault();
      go(END);
    } else if (digit) {
      go(SCENES[Number(digit) - 1].key);
    }
  };
  // tabbing into a panel or the contact block rolls the film to that shot
  const onFocus = (e: FocusEvent) => {
    const beat = (e.target as HTMLElement | null)?.closest<HTMLElement>(
      "[data-beat]",
    );
    if (beat) go(Number(beat.dataset.beat));
  };

  let dirty = true;
  let lastU = -1;
  let lastW = window.innerWidth;
  let lastH = window.innerHeight;
  const introEnd = performance.now() + 2600;
  const onResize = () => {
    // ignore mobile toolbar wobble; re-measure on real changes
    if (
      window.innerWidth === lastW &&
      Math.abs(window.innerHeight - lastH) < 120
    )
      return;
    lastW = window.innerWidth;
    lastH = window.innerHeight;
    measure();
    dirty = true;
  };
  let raf = 0;
  const tick = (t: number) => {
    lenis.raf(t);
    const u = current();
    if (dirty || u !== lastU || t < introEnd) {
      render(u);
      lastU = u;
      dirty = false;
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  document.fonts?.ready.then(() => {
    measure();
    dirty = true;
  });
  window.addEventListener("keydown", onKey);
  window.addEventListener("resize", onResize);
  root.addEventListener("focusin", onFocus);
  (window as unknown as { __cinema?: unknown }).__cinema = {
    go,
    beats: BEATS,
    end: END,
  };

  return () => {
    cancelAnimationFrame(raf);
    lenis.destroy();
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("resize", onResize);
    root.removeEventListener("focusin", onFocus);
    api.current = null;
    touched.forEach((el) => el.removeAttribute("style"));
  };
}

/* ---------------------------------------------------------------------------------------------- */

function Mark({ className = "" }: { className?: string }) {
  return (
    <span className={`cn-mark ${className}`} role="img" aria-label="henil">
      <span aria-hidden>
        hen
        <span className="cn-i">
          ı<span className="cn-dot" />
        </span>
        l
      </span>
    </span>
  );
}

const d = (i: number) => ({ "--d": `${i * 55 + 120}ms` }) as CSSProperties;
const chars = (s: string, from: number) =>
  [...s].map((c, i) => (
    <span className="cn-c" style={d(from + i)} key={i}>
      {c}
    </span>
  ));

function Spec() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  const swatches: [string, string, string][] = [
    ["Bone", "#EDE9E1", "people"],
    ["Carbon", "#0E0E0D", "proof"],
    ["Graphite", "#8C887F", "slate"],
    ["Klein", "#2340FF", "the cue"],
  ];
  return (
    <div className="cn-spec">
      <button
        className="cn-spec-btn"
        aria-expanded={open}
        aria-controls="cn-spec-panel"
        onClick={() => setOpen((o) => !o)}
      >
        <i aria-hidden /> Spec
      </button>
      {open && (
        <div
          className="cn-spec-panel"
          id="cn-spec-panel"
          role="dialog"
          aria-label="Design language"
        >
          <div className="cn-spec-head">
            <Mark className="cn-mark-lg" />
            <span>Cinema · v0.1</span>
          </div>
          <p className="cn-spec-h">Palette</p>
          <ul className="cn-swatches">
            {swatches.map(([n, hex, use]) => (
              <li key={n}>
                <span style={{ background: hex }} />
                <b>{n}</b>
                <code>{hex}</code>
                <em>{use}</em>
              </li>
            ))}
          </ul>
          <p className="cn-spec-h">Type</p>
          <div className="cn-type">
            <span className="cn-type-row">
              <span style={{ fontStretch: "62%" }}>Aa</span>
              <span style={{ fontStretch: "100%" }}>Aa</span>
              <span style={{ fontStretch: "125%" }}>Aa</span>
              <em>Archivo, width 62 to 125, scrubbed by scroll</em>
            </span>
            <span className="cn-type-mono">
              Fragment Mono · slate, timecode, labels
            </span>
          </div>
          <p className="cn-spec-h">Rules</p>
          <ol className="cn-rules">
            <li>
              Scroll is the playhead. Every frame is a function of position, so
              scrolling back rewinds.
            </li>
            <li>
              One idea per shot. Shots hold still; only the cut between them
              moves.
            </li>
            <li>
              One object, the cue, carries every cut: tittle, full stop, bar,
              viewfinder, marker, then the whole screen.
            </li>
            <li>
              Grade by meaning: bone for the person, carbon for the proof, Klein
              for the ending.
            </li>
            <li>
              In-out cubic for every move. Nothing bounces, nothing loops.
            </li>
            <li>Space or ↓ next shot · ↑ back · 1 to 6 jump to a scene.</li>
          </ol>
        </div>
      )}
    </div>
  );
}

export default function Film({
  panels,
  places,
  profile,
}: {
  panels: Panel[];
  places: Place[];
  profile: Profile;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const api = useRef<Api | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop = () => {};
    const start = () => {
      stop();
      stop = mq.matches ? () => {} : runFilm(root, api);
    };
    start();
    mq.addEventListener("change", start);
    return () => {
      mq.removeEventListener("change", start);
      stop();
    };
  }, []);

  const words = THESIS.split(" ");

  return (
    <div ref={rootRef} className="cn-film">
      <header className="cn-hud">
        <a
          className="cn-hud-mark"
          href="#top"
          onClick={(e) => {
            if (!api.current) return;
            e.preventDefault();
            api.current.go(0);
          }}
          aria-label="Henil Gajjar, back to the start"
        >
          <Mark />
        </a>
        <p className="cn-hud-slate" aria-hidden>
          <span data-hud-scene>SC 01 · Name</span>
          <span className="cn-hud-tc" data-hud-tc>
            00:00:00:00
          </span>
        </p>
      </header>

      <div className="cn-stage">
        {/* 1 · name */}
        <section
          className="cn-scene cn-s1"
          data-scene
          aria-label="Introduction"
        >
          <span id="top" />
          <ul className="cn-s1-meta">
            <li>{profile.role}</li>
            <li>{profile.company}</li>
            <li>{profile.location}</li>
          </ul>
          <h1 className="cn-name" aria-label="Henil Gajjar">
            <span className="cn-line" data-l1 aria-hidden>
              {chars("hen", 0)}
              <span className="cn-c cn-i" style={d(3)}>
                ı<span className="cn-dot" />
              </span>
              {chars("l", 4)}
            </span>
            <span className="cn-line cn-line2" data-l2 aria-hidden>
              {chars("gajjar", 5)}
            </span>
          </h1>
        </section>

        {/* 2 · thesis */}
        <section className="cn-scene cn-s2" data-scene aria-label="What I do">
          <div className="cn-sentence">
            <h2 className="cn-thesis">
              {words.map((w, i) => (
                <span className="cn-word" key={i}>
                  {w}
                  {i < words.length - 1 ? (
                    " "
                  ) : (
                    <span className="cn-stop" aria-hidden />
                  )}
                </span>
              ))}
              <span className="cn-sr">.</span>
            </h2>
            <p className="cn-lede">{profile.lede}</p>
          </div>
        </section>

        {/* 3 · results */}
        <section className="cn-scene cn-s3" data-scene aria-label="Results">
          <div className="cn-s3-kicks cn-s3-fixed">
            {GROUPS.map((g, i) => (
              <p className="cn-kick" key={g}>
                <b>Result {pad2(i + 1)}</b> <span>{g}</span>
              </p>
            ))}
          </div>
          <div className="cn-nums" aria-hidden>
            {FRAMES.map((f, k) => (
              <div className="cn-num" key={k}>
                {[...f.v].map((c, j) => (
                  <span className="cn-nc" key={j}>
                    {c}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <div className="cn-rail cn-s3-fixed" aria-hidden>
            <span className="cn-ghost">
              <span />
            </span>
          </div>
          <div className="cn-caps" aria-hidden>
            {FRAMES.map((f, k) => (
              <p className="cn-cap" key={k}>
                {f.text}
              </p>
            ))}
          </div>
          <ul className="cn-statlist">
            {RESULTS.map((r, i) => (
              <li key={r.value}>
                <span className="cn-kick-static">
                  Result {pad2(i + 1)} · {GROUPS[i]}
                </span>
                <strong>{r.value}</strong>
                <span>{r.text}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 4 · work */}
        <section
          className="cn-scene cn-s4"
          data-scene
          aria-label="Selected work"
        >
          <div className="cn-s4-head">
            <p>Selected work</p>
            <p data-counter aria-hidden>
              01 / {pad2(panels.length)}
            </p>
          </div>
          <div className="cn-track">
            {panels.map((p, i) => (
              <article
                className="cn-panel"
                key={p.name}
                data-beat={P0 + i * PSTEP}
                tabIndex={-1}
              >
                <div className="cn-p-top">
                  <span>{pad2(i + 1)}</span>
                  <span>{p.kicker}</span>
                </div>
                <div className="cn-p-main">
                  <h3>{p.name}</h3>
                  <p>{p.tagline}</p>
                </div>
                <dl className="cn-p-specs">
                  {p.specs.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="cn-p-value">
                  <strong>{p.value}</strong>
                  <span>{p.label}</span>
                </div>
                <div className="cn-p-stack">
                  <ul>
                    {p.stack.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                  {p.link && (
                    <a href={p.link.href} target="_blank" rel="noreferrer">
                      {p.link.label} ↗
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 5 · places */}
        <section
          className="cn-scene cn-s5"
          data-scene
          aria-label="Where I've worked"
        >
          <div className="cn-s5-head">
            <p>Where I&apos;ve worked</p>
            <p>4+ years in industry</p>
          </div>
          <div className="cn-s5-win">
            <ol className="cn-list">
              {places.map((p) => (
                <li className="cn-row" key={p.company}>
                  <span className="cn-row-name">{p.company}</span>
                  <span className="cn-row-meta">
                    <span>{p.role}</span>
                    <span>{p.dates}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <div className="cn-cue" aria-hidden>
          <div className="cn-cue-in" />
        </div>

        {/* 6 · contact */}
        <section
          className="cn-scene cn-s6"
          data-scene
          id="cn-contact"
          aria-label="Contact"
        >
          <div className="cn-s6-in" data-beat={END}>
            <p className="cn-s6-kick">Contact</p>
            <p className="cn-s6-line">
              If you&apos;re building something with AI, I&apos;d like to hear
              about it.
            </p>
            <a className="cn-email" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <ul className="cn-links">
              {profile.links.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noreferrer">
                    {l.label} ↗
                  </a>
                </li>
              ))}
            </ul>
            <div className="cn-s6-foot">
              <span>
                {profile.location} · {profile.coords}
              </span>
              <button
                className="cn-rewind"
                onClick={() =>
                  api.current
                    ? api.current.go(0, 3.2)
                    : window.scrollTo({ top: 0 })
                }
              >
                ↑ Rewind the film
              </button>
            </div>
          </div>
        </section>
      </div>

      <div className="cn-spacer" aria-hidden />

      <nav className="cn-strip" aria-label="Scenes">
        {SCENES.map((s, i) => (
          <button
            className="cn-seg"
            key={s.label}
            style={{ flexGrow: s.b - s.a }}
            onClick={(e) => {
              api.current?.go(s.key);
              if (e.detail > 0) e.currentTarget.blur();
            }}
          >
            <span className="cn-seg-track">
              <span className="cn-seg-fill" />
            </span>
            <span className="cn-seg-label">
              <b>{pad2(i + 1)}</b> {s.label}
            </span>
          </button>
        ))}
      </nav>

      <Spec />
    </div>
  );
}
