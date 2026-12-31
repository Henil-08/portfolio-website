"use client";

// The first thing on a first visit, and it becomes the page: my name builds itself out of pixel
// cells on squared paper while Tuck walks along the top of it laying them, as soon as
// the fonts are in (never quicker than MIN_MS; pictures further down never hold it up). Complete, the cells punch out and
// the printed name is underneath; then the paper fades and the name flies to its place as the
// hero's headline, where the real one takes over. Once per visit (sessionStorage), never under
// reduced motion; a click or a key skips to the end. The inline script (loader-script.ts) hides it
// before first paint when it isn't wanted, and without scripts it gets out of the way by itself.
import { useEffect, useRef, useState } from "react";
import { PixelMark, PixelNumber, Sprite } from "@/components/squared";
import { crisp, fontOf, sampleText, seeded, type PxCell } from "@/components/squared/pixel-text";
import { profile } from "@/content/profile";
import { LOADER_KEY as KEY } from "./loader-script";
import "./loader.css";

const MIN_MS = 650;
const PRINT_MS = 380;
const FLY_MS = 460;

type Phase = "build" | "print" | "fly" | "gone";

const unwanted = () => {
  try {
    return !!sessionStorage.getItem(KEY) || matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
};

export default function Loader() {
  const ref = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<Phase>("build");
  const [p, setP] = useState(0);
  const walker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const timers: number[] = [];
    const root = document.documentElement;
    const release = () => root.style.removeProperty("overflow");
    if (el.hasAttribute("data-skip") || unwanted()) {
      timers.push(window.setTimeout(() => setPhase("gone")));
      return () => timers.forEach(clearTimeout);
    }
    root.style.overflow = "hidden";
    // the hero's own name waits until this one lands on it
    const heroName = document.querySelector<HTMLElement>(".hero .hero-name");
    heroName?.style.setProperty("visibility", "hidden");
    const reveal = () => heroName?.style.removeProperty("visibility");

    let target = 0.15;
    let shown = 0;
    let raf = 0;
    let ended = false;
    let px: { cells: (PxCell & { k: number })[]; w: number; h: number; cell: number; color: string } | null = null;
    const t0 = performance.now();
    const bump = (v: number) => (target = Math.max(target, v));

    const sample = () => {
      const n = name.current!;
      const r = n.getBoundingClientRect();
      const cs = getComputedStyle(n);
      const size = parseFloat(cs.fontSize);
      const cell = Math.max(3, Math.round(size / 17));
      const t = sampleText(profile.name, fontOf(n), cell, r.height);
      const rand = seeded(7);
      // built roughly left to right, behind Tuck
      const cells = t.cells.map((c) => ({ ...c, k: c.x / t.w + rand() * 0.18 })).sort((a, b) => a.k - b.k);
      px = { cells, w: t.w, h: t.h, cell, color: cs.color };
      crisp(cv.current!, t.w, t.h);
    };
    document.fonts.ready.then(() => {
      if (ended) return;
      sample();
      bump(1);
    });

    const drawBuild = (q: number) => {
      if (!px) return;
      const ctx = cv.current!.getContext("2d")!;
      const dpr = cv.current!.width / px.w;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, px.w, px.h);
      ctx.fillStyle = px.color;
      const len = px.cells.length;
      const n = Math.max(0, Math.min(len, Math.floor(q * len) || 0));
      for (let i = 0; i < n; i++) {
        const c = px.cells[i];
        const fresh = n - i < 24 ? (24 - (n - i)) / 24 : 0; // the newest cells are still dropping in
        ctx.fillRect(c.x, c.y - fresh * px.cell * 3, px.cell, px.cell);
      }
      // straight to the element: a React render per frame would be the slow way
      if (walker.current) walker.current.style.translate = `${Math.round(n ? px.cells[n - 1].x : 0)}px 0`;
    };

    // the cells punch out (fall away like chads) and the printed name is underneath
    const punch = () => {
      if (!px) return;
      const ctx = cv.current!.getContext("2d")!;
      const rand = seeded(11);
      const bits = px.cells.map((c) => ({ ...c, d: rand() * 130, vx: (rand() - 0.5) * 90, vy: -30 - rand() * 50 }));
      const p0 = performance.now();
      const { w, h, cell, color } = px;
      const step = (now: number) => {
        const t = now - p0;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = color;
        for (const b of bits) {
          const k = (t - b.d) / 250;
          if (k >= 1) continue;
          if (k <= 0) {
            ctx.fillRect(b.x, b.y, cell, cell);
            continue;
          }
          const s = k * 0.25;
          ctx.globalAlpha = 1 - k;
          ctx.fillRect(b.x + b.vx * s, b.y + b.vy * s + 1400 * s * s, cell, cell);
          ctx.globalAlpha = 1;
        }
        if (t < 400) requestAnimationFrame(step);
        else ctx.clearRect(0, 0, w, h);
      };
      requestAnimationFrame(step);
    };

    // the printed name flies to the hero's headline; the real one takes over when it lands
    const fly = () => {
      setPhase("fly");
      release();
      const n = name.current!;
      const hero = heroName;
      const a = n.getBoundingClientRect();
      const b = hero?.getBoundingClientRect();
      if (b && b.bottom > 0 && b.top < innerHeight) {
        const s = b.width / a.width;
        n.animate([{ transform: "none" }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${s})` }], {
          duration: FLY_MS,
          easing: "cubic-bezier(.2,.75,.2,1)",
          fill: "forwards",
        });
      }
      timers.push(
        window.setTimeout(() => {
          try {
            sessionStorage.setItem(KEY, "1");
          } catch {}
          reveal();
          setPhase("gone");
        }, FLY_MS + 40),
      );
    };

    const end = (skip: boolean) => {
      if (ended) return;
      ended = true;
      cancelAnimationFrame(raf);
      setP(1);
      if (skip) {
        cv.current?.getContext("2d")?.clearRect(0, 0, 4000, 4000);
        setPhase("print");
        timers.push(window.setTimeout(fly, 60));
        return;
      }
      drawBuild(1);
      setPhase("print");
      punch();
      timers.push(window.setTimeout(fly, PRINT_MS));
    };

    const loop = (now: number) => {
      const goal = Math.min(target, (now - t0) / MIN_MS);
      shown += (goal - shown) * 0.3;
      if (goal >= 1 && shown > 0.98 && px) return end(false);
      setP(Math.round(shown * 20) / 20); // steps of 5%, so most frames render nothing
      drawBuild(shown);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const skip = () => end(true);
    addEventListener("pointerdown", skip, { once: true });
    addEventListener("keydown", skip, { once: true });
    return () => {
      ended = true;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      removeEventListener("pointerdown", skip);
      removeEventListener("keydown", skip);
      release();
      reveal();
    };
  }, []);

  if (phase === "gone") return null;
  return (
    <div ref={ref} id="ld" className="ld" data-phase={phase} aria-hidden suppressHydrationWarning>
      <div className="ld-bg sq-paper sq-paper-squared" />
      <div className="ld-mid">
        <div className="ld-stage">
          <span ref={name} className="ld-name">
            {profile.name}
          </span>
          <canvas ref={cv} className="ld-px" />
          <span ref={walker} className="ld-tuck">
            <Sprite anim={phase === "build" ? "carry" : "celebrate"} scale={4} />
          </span>
        </div>
        <PixelNumber value={`${Math.round(p * 100)}%`} cell={4} className="ld-pct" />
      </div>
      <p className="ld-foot">
        <PixelMark size={28} />
      </p>
    </div>
  );
}
