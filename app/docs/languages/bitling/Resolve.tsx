"use client";

// The signature: everything arrives as pixels and sharpens when you look at it.
// Resolve rasterises real text onto the grid, dithers it in, then steps it to vector on hover
// (12 → 6 → 3 → vector) or under a marquee lens. Flap is a split-flap number. Assemble shows the
// three ways cells arrive. CursorZone makes Bit the pointer.
import { useEffect, useRef, useState } from "react";
import Bit, { type BitState } from "./Bit";
import { BIT_W, LOCKUP } from "./sprites";

/** Ordered dither: the order cells appear in. */
const BAYER8 = (() => {
  const m = [
    [0, 2],
    [3, 1],
  ];
  let b = m;
  for (let n = 2; n < 8; n *= 2) {
    const nb: number[][] = Array.from({ length: n * 2 }, () => Array(n * 2).fill(0));
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const v = b[y][x] * 4;
        nb[y][x] = v;
        nb[y][x + n] = v + 2;
        nb[y + n][x] = v + 3;
        nb[y + n][x + n] = v + 1;
      }
    b = nb;
  }
  return (x: number, y: number) => b[y & 7][x & 7] / 64;
})();

type Bitmap = { c: number; cols: number; rows: number; on: Uint8Array };

function rasterise(vec: HTMLElement, W: number, H: number, sizes: number[]): Bitmap[] {
  const S = 2;
  const off = document.createElement("canvas");
  off.width = Math.ceil(W * S);
  off.height = Math.ceil(H * S);
  const g = off.getContext("2d", { willReadFrequently: true });
  if (!g) return [];
  g.scale(S, S);
  g.fillStyle = "#000";
  const base = vec.getBoundingClientRect();
  vec.querySelectorAll<HTMLElement>("[data-line]").forEach((el) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
    g.textBaseline = "alphabetic";
    const m = g.measureText(el.textContent ?? "");
    const asc = m.fontBoundingBoxAscent;
    const desc = m.fontBoundingBoxDescent;
    const y = r.top - base.top + (r.height - (asc + desc)) / 2 + asc;
    g.fillText(el.textContent ?? "", r.left - base.left, y);
  });
  const data = g.getImageData(0, 0, off.width, off.height).data;
  const alpha = (x: number, y: number) => (x < 0 || y < 0 || x >= off.width || y >= off.height ? 0 : data[(y * off.width + x) * 4 + 3] / 255);
  return sizes.map((c) => {
    const cols = Math.ceil(W / c);
    const rows = Math.ceil(H / c);
    const on = new Uint8Array(cols * rows);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        let s = 0;
        for (let v = 0; v < 3; v++) for (let u = 0; u < 3; u++) s += alpha(Math.floor((i + (u + 0.5) / 3) * c * S), Math.floor((j + (v + 0.5) / 3) * c * S));
        on[j * cols + i] = s / 9 > 0.5 ? 1 : 0;
      }
    return { c, cols, rows, on };
  });
}

export function Resolve({
  lines,
  className,
  ratio = 14,
  mode = "hover",
  assemble = true,
}: {
  lines: string[];
  className?: string;
  /** Coarse cell = font size / ratio, so the pixel version stays legible at every size. */
  ratio?: number;
  mode?: "hover" | "lens" | "still";
  assemble?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const vec = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const mq = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    const v = vec.current;
    const canvas = cv.current;
    if (!el || !v || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let sizes = [8, 4, 2];
    let maps: Bitmap[] = [];
    let W = 0;
    let H = 0;
    let level = 0; // 0..2 pixel sizes, 3 = vector
    let reveal = assemble && !reduce ? 0 : 1; // dither-in progress
    let lens: { x: number; y: number } | null = null;
    let raf = 0;
    let stepT = 0;
    let target = 0;
    let dead = false;

    const paint = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = getComputedStyle(el).color;
      const show = level >= 3 && !lens;
      v.style.opacity = show || lens ? "1" : "0";
      if (lens && mq.current) {
        const m = maps[0];
        const lw = Math.round(Math.min(W * 0.42, 560) / m.c) * m.c;
        const lh = Math.round(Math.min(H, m.c * 15) / m.c) * m.c;
        const lx = Math.max(0, Math.min(W - lw, Math.round((lens.x - lw / 2) / m.c) * m.c));
        const ly = Math.max(0, Math.min(H - lh, Math.round((lens.y - lh / 2) / m.c) * m.c));
        v.style.clipPath = `inset(${ly}px ${W - lx - lw}px ${H - ly - lh}px ${lx}px)`;
        Object.assign(mq.current.style, { opacity: "1", transform: `translate(${lx}px, ${ly}px)`, width: `${lw}px`, height: `${lh}px` });
        const ring = m.c * 2;
        // Outside: coarse cells. A ring around the lens: half-size cells. Inside: vector.
        for (let j = 0; j < m.rows; j++)
          for (let i = 0; i < m.cols; i++) {
            const x = i * m.c;
            const y = j * m.c;
            const inRing = x + m.c > lx - ring && x < lx + lw + ring && y + m.c > ly - ring && y < ly + lh + ring;
            if (!inRing && m.on[j * m.cols + i]) ctx.fillRect(x, y, m.c, m.c);
          }
        const h = maps[1];
        for (let j = 0; j < h.rows; j++)
          for (let i = 0; i < h.cols; i++) {
            const x = i * h.c;
            const y = j * h.c;
            const inRing = x + h.c > lx - ring && x < lx + lw + ring && y + h.c > ly - ring && y < ly + lh + ring;
            const inLens = x >= lx && x < lx + lw && y >= ly && y < ly + lh;
            if (inRing && !inLens && h.on[j * h.cols + i]) ctx.fillRect(x, y, h.c, h.c);
          }
        return;
      }
      v.style.clipPath = "";
      if (mq.current) mq.current.style.opacity = "0";
      if (show) return;
      const m = maps[Math.min(2, level)];
      if (!m) return;
      for (let j = 0; j < m.rows; j++)
        for (let i = 0; i < m.cols; i++) if (m.on[j * m.cols + i] && BAYER8(i, j) < reveal) ctx.fillRect(i * m.c, j * m.c, m.c, m.c);
    };

    const build = () => {
      const r = v.getBoundingClientRect();
      W = Math.ceil(r.width);
      H = Math.ceil(r.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      const cell = Math.max(2, Math.round(parseFloat(getComputedStyle(v).fontSize) / ratio));
      sizes = [cell, Math.max(2, Math.round(cell / 2)), Math.max(1, Math.round(cell / 4))];
      maps = rasterise(v, W, H, sizes);
      paint();
    };

    const loop = (now: number) => {
      if (dead) return;
      let busy = false;
      if (reveal < 1) {
        reveal = Math.min(1, reveal + 1 / 36);
        busy = true;
      }
      if (level !== target) {
        busy = true;
        if (now - stepT > 70) {
          stepT = now;
          level += level < target ? 1 : -1;
        }
      }
      paint();
      raf = busy ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    let built = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !built) {
        built = true;
        document.fonts.ready.then(() => {
          if (dead) return;
          build();
          kick();
        });
      }
    });
    io.observe(el);
    const ro = new ResizeObserver(() => built && build());
    ro.observe(v);

    const enter = () => {
      if (mode !== "hover") return;
      target = reduce ? 3 : 3;
      if (reduce) level = 3;
      kick();
    };
    const leave = () => {
      if (mode === "lens") {
        lens = null;
        paint();
        return;
      }
      if (mode !== "hover") return;
      target = 0;
      if (reduce) level = 0;
      kick();
    };
    const move = (e: PointerEvent) => {
      if (mode !== "lens" || !maps.length) return;
      const r = el.getBoundingClientRect();
      lens = { x: e.clientX - r.left, y: e.clientY - r.top };
      paint();
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointermove", move);
    const mo = new MutationObserver(() => maps.length && paint());
    const themed = el.closest("[data-theme]");
    if (themed) mo.observe(themed, { attributes: true, attributeFilter: ["data-theme"] });

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointermove", move);
    };
  }, [ratio, mode, assemble]);

  return (
    <div ref={root} className={`bt-rs bt-rs-${mode} ${className ?? ""}`}>
      <div ref={vec} className="bt-rs-vec">
        {lines.map((l) => (
          <span key={l} data-line>
            {l}
          </span>
        ))}
      </div>
      <canvas ref={cv} className="bt-rs-px" aria-hidden />
      {mode === "lens" && <div ref={mq} className="bt-rs-mq" aria-hidden />}
    </div>
  );
}

/** Split-flap number: digits shuffle, then land left to right. */
export function Flap({ value, className, auto = true }: { value: string; className?: string; auto?: boolean }) {
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const spans = [...el.querySelectorAll<HTMLSpanElement>("[data-ch]")];
    let timer = 0;
    const run = () => {
      if (reduce) return;
      window.clearInterval(timer);
      let f = 0;
      timer = window.setInterval(() => {
        f++;
        let done = true;
        spans.forEach((s, i) => {
          const real = s.dataset.ch ?? "";
          if (!/[0-9]/.test(real)) return;
          if (f < 5 + i * 3) {
            done = false;
            s.textContent = String(Math.floor(Math.random() * 10));
            s.dataset.flip = String(f % 2);
          } else {
            s.textContent = real;
            s.dataset.flip = "";
          }
        });
        if (done) window.clearInterval(timer);
      }, 1000 / 24);
    };
    let seen = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !seen && auto) {
        seen = true;
        run();
      }
    });
    io.observe(el);
    el.addEventListener("pointerenter", run);
    return () => {
      window.clearInterval(timer);
      io.disconnect();
      el.removeEventListener("pointerenter", run);
    };
  }, [value, auto]);
  return (
    <span ref={root} className={`bt-flap ${className ?? ""}`} aria-label={value}>
      {[...value].map((ch, i) => (
        <span key={i} data-ch={ch} aria-hidden>
          {ch}
        </span>
      ))}
    </span>
  );
}

type Way = "dither" | "flip" | "travel";

/** The three ways cells arrive, played on the lockup. */
export function Assemble({ way, run, cell = 8, onDone }: { way: Way; run: number; cell?: number; onDone?: (done: boolean) => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = cv.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cells: { x: number; y: number; hot: boolean }[] = [];
    LOCKUP.rows.forEach((r, y) => [...r].forEach((ch, x) => ch !== "." && cells.push({ x, y, hot: ch === "@" })));
    const W = LOCKUP.w * cell;
    const H = LOCKUP.h * cell;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Where each cell starts when it travels: a seeded scatter below the art.
    const seed = cells.map((_, i) => ({ x: (i * 37) % LOCKUP.w, y: LOCKUP.h + 2 + ((i * 13) % 6) }));
    const dur = way === "travel" ? 1100 : 900;
    const t0 = performance.now();
    let raf = 0;
    onDone?.(false);
    const draw = (now: number) => {
      const cs = getComputedStyle(canvas);
      const ink = cs.getPropertyValue("--bt-bit").trim();
      const hot = cs.getPropertyValue("--bt-hot").trim();
      const back = cs.getPropertyValue("--bt-accent").trim();
      const k = reduce ? 1 : Math.min(1, (now - t0) / dur);
      const kq = Math.floor(k * 24) / 24; // on 24s
      ctx.clearRect(0, 0, W, H);
      cells.forEach((c, i) => {
        if (way === "dither") {
          if (BAYER8(c.x, c.y) < kq * 1.02) {
            ctx.fillStyle = c.hot ? hot : ink;
            ctx.fillRect(c.x * cell, c.y * cell, cell, cell);
          }
        } else if (way === "flip") {
          // A split-flap sweep from the top left: each cell folds down, showing its blue back first.
          const d = (c.x + c.y) / (LOCKUP.w + LOCKUP.h);
          const p = Math.max(0, Math.min(1, (k - d * 0.6) / 0.4));
          if (p <= 0) return;
          const steps = Math.ceil(p * 4) / 4;
          const h = steps < 0.5 ? cell * (1 - steps * 2) : cell * (steps - 0.5) * 2;
          ctx.fillStyle = steps < 0.5 ? back : c.hot ? hot : ink;
          ctx.fillRect(c.x * cell, c.y * cell + (cell - Math.max(1, h)) / 2, cell, Math.max(1, Math.round(h)));
        } else {
          const d = (i % 9) / 9;
          const p = Math.max(0, Math.min(1, (kq - d * 0.45) / 0.55));
          const e = 1 - Math.pow(1 - p, 3);
          const s = seed[i];
          const x = Math.round(s.x + (c.x - s.x) * e);
          const y = Math.round(s.y + (c.y - s.y) * e);
          ctx.fillStyle = c.hot ? hot : ink;
          if (y < LOCKUP.h) ctx.fillRect(x * cell, y * cell, cell, cell);
        }
      });
      if (k < 1) raf = requestAnimationFrame(draw);
      else if (onDone) {
        // Hand Bit over to the live sprite: clear its cells, keep the word.
        ctx.clearRect(0, 0, BIT_W * cell + cell, H);
        onDone(true);
      }
    };
    raf = requestAnimationFrame(draw);
    // A theme flip repaints the finished frame in the new colours.
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => draw(t0 + dur * 2));
    });
    const themed = canvas.closest("[data-theme]");
    if (themed) mo.observe(themed, { attributes: true, attributeFilter: ["data-theme"] });
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
    };
  }, [way, run, cell, onDone]);
  return <canvas ref={cv} className="bt-assemble" aria-label="henil, assembling" role="img" />;
}

/** Bit is the pointer. Move around: it rebuilds into whatever the thing under it means. */
export function CursorZone() {
  const zone = useRef<HTMLDivElement>(null);
  const cur = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<BitState>("idle");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const cell = 3;

  const move = (e: React.PointerEvent) => {
    const z = zone.current;
    const c = cur.current;
    if (!z || !c) return;
    const r = z.getBoundingClientRect();
    // The pointer snaps to the cell grid: Bit never sits between pixels.
    const x = Math.round((e.clientX - r.left) / cell) * cell - 3 * cell;
    const y = Math.round((e.clientY - r.top) / cell) * cell - 1 * cell;
    c.style.transform = `translate(${x}px, ${y}px)`;
    c.style.opacity = "1";
  };
  const over = (s: BitState) => () => !busy && setState(s);

  return (
    <div ref={zone} className="bt-zone" onPointerMove={move} onPointerLeave={() => cur.current && (cur.current.style.opacity = "0")}>
      <div className="bt-zone-grid">
        <a className="bt-zone-link" onPointerEnter={over("wave")} onPointerLeave={over("idle")}>
          Say hello <span aria-hidden>↗</span>
        </a>
        <button
          className={`bt-btn bt-btn-primary ${busy ? "is-busy" : ""}`}
          onPointerEnter={over(done ? "done" : "think")}
          onPointerLeave={over("idle")}
          onClick={() => {
            if (busy) return;
            setBusy(true);
            setState("load");
            window.setTimeout(() => {
              setBusy(false);
              setDone(true);
              setState("done");
            }, 1600);
          }}
        >
          {busy ? "Running 7 agents" : done ? "10/10 caught" : "Run the tests"}
        </button>
        <button className="bt-btn bt-btn-secondary" aria-disabled onPointerEnter={over("error")} onPointerLeave={over("idle")}>
          Deploy on Friday
        </button>
        <div className="bt-zone-drop" onPointerEnter={over("empty")} onPointerLeave={over("idle")}>
          Drop a PDF
        </div>
        <div className="bt-zone-404" onPointerEnter={over("lost")} onPointerLeave={over("idle")}>
          /old-portfolio
        </div>
      </div>
      <div ref={cur} className="bt-zone-cur" aria-hidden>
        <Bit state={state} cell={cell} label="" outline />
      </div>
    </div>
  );
}
