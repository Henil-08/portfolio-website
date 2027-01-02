// One body of liquid metal for the whole page, drawn on a canvas over it. It reads every
// [data-metal] element as a word: letters melt from one width and weight to another, drops join and
// part, and the pointer drags the surface. The scene that uses it moves the drops and the sheet.
//   data-metal="Henil/Gajjar"  the word, "/" starts a new line
//   data-set="4,5,0"           fixed settings from LOOSE, so it never changes by itself
//   data-deep                  leave room under the baseline (g, j)
//   data-chars="0123"          more characters the page will need, on any element. The ones in shapes.ts
//                              are pictures: a car, a plane. The scene puts them in M.pieces.
import { LOOSE } from "@/lib/loose";
import { buildAtlas, fontOf } from "./atlas";
import { DF, DV, HF, LF, LV, RF, SF, VS, WF } from "./shaders";

export type Rect = { x: number; y: number; w: number; h: number };
export type Letter = {
  ch: string;
  /** the character it's turning into, when that isn't the same one */
  cb?: string;
  space: boolean;
  line: number;
  /** settings it goes between, and how far along it is */
  a: number;
  b: number;
  t: number;
  /** seconds a change takes */
  dur: number;
  /** 0 isn't there, 1 is full size */
  grow: number;
  /** share of its width it takes up */
  k: number;
  /** vertical offset, in ems */
  oy: number;
  x: number;
  y: number;
  w: number;
  /** the dot of an i or a j (r is 0 on other letters); `free` means the scene moves it as a drop of its own */
  dot: { x: number; y: number; r: number; free: boolean } | null;
  under: boolean;
};
export type Word = { el: HTMLElement; letters: Letter[]; fixed: number[] | null; hero: boolean; r: Rect; em: number };
export type Drop = { x: number; y: number; r: number; vx: number; vy: number };
/** A shape (or letter) the scene moves and turns itself: where its middle is, in page coordinates, its
 *  size in pixels per em, its turn in radians, and how far it has melted from `ch` into `cb`. */
export type Piece = { ch: string; cb: string; t: number; x: number; y: number; em: number; turn: number };
/** A sheet of metal over the page: it floods out from (x, y), tears at the holes and pulls back to the box. */
export type Sheet = {
  x: number;
  y: number;
  r: number;
  /** centre and half size */
  box: [number, number, number, number];
  /** sixteen of x, y, radius */
  holes: Float32Array;
  /** an opening in it with round corners: centre and half size */
  cut?: [number, number, number, number];
  /** a pool of it that stays inside the opening, or stands alone: centre and half size */
  pool?: [number, number, number, number];
  /** how much has been eaten from the edge */
  er: number;
  t: number;
  /** how far the word stands out of it, and how dark the room it reflects is */
  emb: number;
  dk: number;
  key: { x: number; y: number; w: number; h: number; press: number; hover: number } | null;
  bar: { x: number; y: number; w: number; h: number; on: number } | null;
};

type Program = { P: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type Target = { x: WebGLTexture; b: WebGLFramebuffer; w: number; h: number };

const ease = (u: number) => (u < 0 ? 0 : u > 1 ? 1 : u * u * u * (u * (u * 6 - 15) + 10));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const PRISM = 0.085;

export type Metal = NonNullable<Awaited<ReturnType<typeof createMetal>>>;

/** Null when the browser can't draw it: the page then shows plain letters (.nometal). */
export async function createMetal({ hero, signal, onStep }: { hero: HTMLElement; signal: AbortSignal; onStep: (dt: number, t: number) => void }) {
  const family = getComputedStyle(document.body).fontFamily.split(",")[0];
  await Promise.all(LOOSE.map((s) => document.fonts.load(fontOf(s, 100, family), "HenilGajrg")));
  if (signal.aborted) return null;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const els = [...document.querySelectorAll<HTMLElement>("[data-metal]")];
  const more = [...document.querySelectorAll<HTMLElement>("[data-chars]")].map((e) => e.dataset.chars!);
  const chars = [...new Set([...els.map((e) => e.dataset.metal!.replace(/[ /]/g, "")), ...more].join(""))];

  const cv = document.createElement("canvas");
  cv.className = "metal";
  cv.setAttribute("aria-hidden", "true");
  const gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });
  if (!gl || (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float"))) return null;
  const at = await buildAtlas(chars, family, signal);
  if (!at || signal.aborted) return null;
  document.body.append(cv);

  // ---- WebGL helpers
  const program = (v: string, f: string): Program => {
    const P = gl.createProgram();
    for (const [kind, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
      const s = gl.createShader(kind)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(P, s);
    }
    gl.linkProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS) && !gl.isContextLost()) console.error("metal:", gl.getProgramInfoLog(P));
    const u: Program["u"] = {};
    for (let i = gl.getProgramParameter(P, gl.ACTIVE_UNIFORMS); i--; ) {
      const n = gl.getActiveUniform(P, i)!.name;
      u[n] = gl.getUniformLocation(P, n);
    }
    return { P, u };
  };
  const PL = program(LV, LF);
  const PD = program(DV, DF);
  const PR = program(VS, RF);
  const PW = program(VS, WF);
  const PH = program(VS, HF);
  const PS = program(VS, SF);
  const texture = (w: number, h: number, inner: number, format: number, type: number, data: ArrayBufferView | null = null) => {
    const x = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, format, type, data);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    return x;
  };
  const target = (w: number, h: number, inner: number, format: number): Target => {
    const x = texture(w, h, inner, format, gl.HALF_FLOAT);
    const b = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, b);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { x, b, w, h };
  };
  const bind = (u: WebGLUniformLocation | null, x: WebGLTexture, unit: number) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.uniform1i(u, unit);
  };
  const instances = (sizes: number[]) => {
    const a = gl.createVertexArray();
    const b = gl.createBuffer();
    const stride = sizes.reduce((p, q) => p + q) * 4;
    gl.bindVertexArray(a);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    let o = 0;
    sizes.forEach((s, i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, s, gl.FLOAT, false, stride, o);
      gl.vertexAttribDivisor(i, 1);
      o += s * 4;
    });
    return { a, b };
  };
  const ATLAS = texture(at.w, at.h, gl.R16F, gl.RED, gl.FLOAT, at.data);
  const LETTERS = instances([4, 4, 3]);
  const DROPS = instances([4, 2]);
  const NONE = gl.createVertexArray();

  // ---- the words
  const pickNot = (not: number) => {
    let v: number;
    do v = (Math.random() * LOOSE.length) | 0;
    while (v === not);
    return v;
  };
  const words: Word[] = els.map((el) => {
    const fixed = el.dataset.set?.split(",").map(Number) ?? null;
    const isHero = el === hero;
    const letters: Letter[] = [];
    let k = 0;
    let prev = -1;
    el.dataset.metal!.split("/").forEach((text, line) => {
      for (const ch of text) {
        const space = ch === " ";
        const v = space ? 0 : fixed ? fixed[k % fixed.length] : pickNot(prev);
        if (!space) {
          prev = v;
          k++;
        }
        const dot = space ? null : { x: 0, y: 0, r: 0, free: false };
        letters.push({ ch, space, line, a: v, b: v, t: 1, dur: 1.05, grow: isHero && !still ? 0 : 1, k: 1, oy: 0, x: 0, y: 0, w: 0, dot, under: false });
      }
    });
    return { el, letters, fixed, hero: isHero, r: { x: 0, y: 0, w: 0, h: 0 }, em: 0 };
  });
  const main = words.find((g) => g.hero)!;

  /** Melt a letter into another setting, or another character. */
  const redraw = (l: Letter, ch?: string) => {
    if (l.space || l.t < 1) return;
    l.ch = l.cb ?? l.ch;
    l.cb = ch ?? l.ch;
    l.a = l.b;
    l.b = pickNot(l.b);
    l.t = 0;
  };
  const measure = () => {
    for (const g of words) {
      const r = g.el.getBoundingClientRect();
      g.r = { x: r.left, y: r.top + scrollY, w: r.width, h: r.height };
    }
  };
  const advance = (l: Letter) => (l.space ? 0.2 : (mix(at.glyphs[l.ch][l.a].adv, at.glyphs[l.cb ?? l.ch][l.b].adv, ease(l.t)) - 0.012) * l.k);
  const LEAD = 0.92;
  /** Fits a word into its element. */
  const layout = (g: Word) => {
    const lines = Math.max(...g.letters.map((l) => l.line)) + 1;
    const widths = Array<number>(lines).fill(0);
    for (const l of g.letters) widths[l.line] += l.w = advance(l);
    const deep = g.el.dataset.deep === undefined ? 0 : 0.2;
    const { x, y, w, h } = g.r;
    const em = Math.min(...widths.map((q) => w / q), h / (0.72 + (lines - 1) * LEAD + deep));
    g.em = em;
    const top = y + (h - em * (0.7 + (lines - 1) * LEAD + deep)) / 2;
    const pen = widths.map((q) => x + (w - q * em) / 2);
    for (const l of g.letters) {
      l.x = pen[l.line];
      l.y = top + em * (0.7 + l.line * LEAD + l.oy);
      pen[l.line] += l.w * em;
      if (!l.dot) continue;
      // turning into or out of an i, its dot grows or goes
      const from = at.glyphs[l.ch][l.a].dot;
      const to = at.glyphs[l.cb ?? l.ch][l.b].dot;
      const A = from ?? (to && { ...to, r: 0 });
      const B = to ?? (from && { ...from, r: 0 });
      if (!A || !B) {
        l.dot.r = 0;
        continue;
      }
      const t = ease(l.t);
      l.dot.x = l.x + mix(A.x, B.x, t) * em;
      l.dot.y = l.y + mix(A.y, B.y, t) * em - em * 0.012;
      l.dot.r = mix(A.r, B.r, t) * em;
    }
  };

  // ---- size
  let W = 0;
  let H = 0;
  let dpr = Math.min(devicePixelRatio || 1, 1.75);
  let F!: Target; // the field
  let U: Target[] = []; // the height, twice
  let X: Target[] = []; // the ripples, twice
  let sy = scrollY;
  const M = {
    still,
    words,
    /** drops the scene is free to move, in page coordinates */
    drops: [] as Drop[],
    pieces: [] as Piece[],
    sheet: null as Sheet | null,
    /** the words are fixed to the window for now, so scrolling doesn't carry the liquid along */
    pinned: false,
    pointer: { x: -999, y: -999 },
    get em() {
      return main.em;
    },
    get sy() {
      return sy;
    },
    layout,
    redraw,
    /** a ripple, in window coordinates */
    hit: (x: number, y: number, r: number, force: number) => void hits.push([x, y, r, force]),
    onSize: null as (() => void) | null,
    onPress: null as ((x: number, y: number, g: Word) => void) | null,
    start: () => {},
  };
  const size = () => {
    W = innerWidth;
    H = innerHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    measure();
    layout(main);
    const s = Math.max(0.5, Math.min(1, 165 / main.em));
    for (const o of [F, ...U, ...X])
      if (o) {
        gl.deleteTexture(o.x);
        gl.deleteFramebuffer(o.b);
      }
    F = target(W, H, gl.RGBA16F, gl.RGBA);
    U = [0, 1].map(() => target(Math.round(W * s), Math.round(H * s), gl.R16F, gl.RED));
    const q = Math.max(0.16, s * 0.45);
    X = [0, 1].map(() => target(Math.round(W * q), Math.round(H * q), gl.RG16F, gl.RG));
    M.onSize?.();
    if (still) settle();
  };

  // ---- pointer: the metal is dragged a little and swings back
  const P = { lx: -999, ly: -999, vx: 0, vy: 0, stir: 0 };
  const hits: [number, number, number, number][] = [];
  const over = (l: Letter, g: Word, x: number, y: number) => x > l.x && x < l.x + l.w * g.em && y > l.y - g.em * 0.8 && y < l.y + g.em * 0.2;
  addEventListener(
    "pointermove",
    (e) => {
      const p = M.pointer;
      if (p.x < -900) {
        P.lx = e.clientX;
        P.ly = e.clientY;
      }
      P.stir = Math.min(0.5, P.stir + Math.hypot(e.clientX - p.x, e.clientY - p.y) * 0.004);
      p.x = e.clientX;
      p.y = e.clientY;
      if (still) return;
      for (const g of words)
        if (!g.fixed)
          for (const l of g.letters) {
            if (l.space || l.grow < 1) continue;
            const on = over(l, g, p.x, p.y + sy);
            if (on && !l.under) redraw(l);
            l.under = on;
          }
    },
    { passive: true, signal },
  );
  addEventListener(
    "pointerdown",
    (e) => {
      if (still || M.sheet) return;
      const x = e.clientX;
      const y = e.clientY + sy;
      for (const g of words) {
        if (x < g.r.x || x > g.r.x + g.r.w || y < g.r.y || y > g.r.y + g.r.h) continue;
        M.hit(x, e.clientY, main.em * 0.2, 1.6);
        if (!g.fixed) for (const l of g.letters) setTimeout(() => redraw(l), Math.abs(l.x + (l.w * g.em) / 2 - x) * 0.45);
        M.onPress?.(x, y, g);
      }
    },
    { signal },
  );

  // ---- one frame
  const pass = (p: Program, to: Target | null) => {
    gl.useProgram(p.P);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.b : null);
    gl.viewport(0, 0, to ? to.w : cv.width, to ? to.h : cv.height);
    return p.u;
  };
  const dragged = (u: Program["u"]) => {
    const dx = M.pointer.x - P.lx;
    const dy = M.pointer.y - P.ly;
    const q = still ? 0 : Math.min(1, (main.em * 0.16) / (Math.hypot(dx, dy) + 1e-3)) * 0.62;
    gl.uniform4f(u.poke, P.lx, P.ly, main.em * 0.42, still ? 0 : main.em * 0.05);
    gl.uniform2f(u.pv, dx * q, dy * q);
    bind(u.wv, X[0].x, 1);
    gl.uniform2f(u.V, W, H);
  };
  const upload = (to: { a: WebGLVertexArrayObject; b: WebGLBuffer }, data: number[], each: number) => {
    gl.bindVertexArray(to.a);
    gl.bindBuffer(gl.ARRAY_BUFFER, to.b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, data.length / each);
  };
  const field = () => {
    const L: number[] = [];
    const D: number[] = [];
    for (const g of words) {
      if (g.r.y > sy + H + 60 || g.r.y + g.r.h < sy - 60) continue;
      if (!g.hero) layout(g);
      for (const l of g.letters) {
        if (l.space || l.grow <= 0) continue;
        const A = at.glyphs[l.ch][l.a];
        const B = at.glyphs[l.cb ?? l.ch][l.b];
        L.push(l.x, l.y - sy, g.em, l.w + 0.012, A.id, B.id, A.adv, B.adv, ease(l.t), -(1 - l.grow) * 0.2 * g.em, 0);
        if (l.dot?.r && !l.dot.free && l.grow > 0.02) D.push(l.dot.x, l.dot.y - sy, l.dot.r * Math.min(1, l.grow * 1.6), 0, 0, 0);
      }
    }
    for (const p of M.pieces) {
      if (p.em < 2) continue;
      const A = at.glyphs[p.ch][0];
      const B = at.glyphs[p.cb][0];
      const w = mix(A.adv, B.adv, p.t);
      L.push(p.x - (w / 2) * p.em, p.y + 0.36 * p.em - sy, p.em, w, A.id, B.id, A.adv, B.adv, p.t, 0, p.turn);
    }
    for (const d of M.drops)
      if (d.r > 0.3) {
        const v = Math.hypot(d.vx, d.vy);
        const k = still ? 0 : Math.min(0.42, v / 3600) / (v + 1e-3);
        D.push(d.x, d.y - sy, d.r, 0, d.vx * k, d.vy * k);
      }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const K = Math.max(2.6, main.em * 0.024);
    pass(PL, F);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const q = M.sheet;
    if (q) {
      const u = pass(PH, F);
      gl.bindVertexArray(NONE);
      gl.uniform2f(u.V, W, H);
      gl.uniform2f(u.R, F.w, F.h);
      gl.uniform4f(u.fl, q.x, q.y, q.r, 1.12);
      gl.uniform4fv(u.bx, q.box);
      gl.uniform4fv(u.ct, q.cut ?? [0, 0, 0, 0]);
      gl.uniform4fv(u.pl, q.pool ?? [0, 0, 0, 0]);
      gl.uniform3fv(u["ho[0]"], q.holes);
      gl.uniform1f(u.er, q.er);
      gl.uniform1f(u.t, q.t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (L.length) {
      const u = pass(PL, F);
      dragged(u);
      gl.uniform2f(u.AS, at.w, at.h);
      bind(u.at, ATLAS, 0);
      upload(LETTERS, L, 11);
    }
    if (D.length) {
      const u = pass(PD, F);
      dragged(u);
      gl.uniform1f(u.K, K);
      upload(DROPS, D, 6);
    }
    gl.disable(gl.BLEND);
    return K;
  };
  const shape = (u: Program["u"], K: number) => {
    bind(u.F, F.x, 0);
    gl.uniform1f(u.K, K);
    gl.uniform1f(u.G, main.em * 0.045);
  };
  const relax = (n: number, K: number, scrolled: number) => {
    gl.bindVertexArray(NONE);
    const u = pass(PR, U[1]);
    shape(u, K);
    gl.uniform2f(u.S, U[0].w, U[0].h);
    gl.uniform1f(u.h, W / U[0].w);
    for (let i = 0; i < n; i++) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, U[1].b);
      bind(u.U, U[0].x, 1);
      gl.uniform1f(u.sc, i ? 0 : scrolled);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      U.reverse();
    }
  };
  const ripple = (scrolled: number) => {
    gl.bindVertexArray(NONE);
    hits.push([M.pointer.x, M.pointer.y, main.em * 0.11, P.stir * 0.5]);
    P.stir = 0;
    const u = pass(PW, X[1]);
    gl.uniform2f(u.S, X[0].w, X[0].h);
    gl.uniform2f(u.V, W, H);
    // the last one is still: it gives the ripples a second step, so they travel fast enough
    const now: typeof hits = [...hits.splice(0, 5), [0, 0, 1, 0]];
    now.slice(0, 5).forEach((h, i) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, X[1].b);
      bind(u.U, X[0].x, 0);
      gl.uniform1f(u.sc, i ? 0 : scrolled);
      gl.uniform4f(u.hit, ...h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      X.reverse();
    });
  };
  const shade = (t: number, K: number) => {
    gl.bindVertexArray(NONE);
    const u = pass(PS, null);
    shape(u, K);
    bind(u.U, U[0].x, 1);
    bind(u.wv, X[0].x, 2);
    gl.uniform2f(u.S, U[0].w, U[0].h);
    gl.uniform2f(u.WS, X[0].w, X[0].h);
    gl.uniform2f(u.V, W, H);
    gl.uniform2f(u.R, cv.width, cv.height);
    gl.uniform1f(u.t, t);
    gl.uniform1f(u.h, W / U[0].w);
    gl.uniform1f(u.pr, PRISM);
    const q = M.sheet;
    const k = q?.key;
    const b = q?.bar;
    gl.uniform1f(u.emb, q?.emb ?? 0);
    gl.uniform1f(u.dk, q?.dk ?? 0);
    gl.uniform4f(u.ky, k?.x ?? 0, k?.y ?? 0, k?.w ?? 0, k?.h ?? 0);
    gl.uniform4f(u.br, b?.x ?? 0, b?.y ?? 0, b?.w ?? 0, b?.h ?? 0);
    gl.uniform3f(u.kp, k?.press ?? 0, k?.hover ?? 0, b?.on ?? 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /** One finished, still picture: what reduced motion shows. */
  const settle = () => {
    sy = scrollY;
    onStep(0, 0);
    const K = field();
    relax(500, K, 0);
    shade(3, K);
  };

  let raf = 0;
  let last = 0;
  let slow = 0;
  let nextChange = 5200;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const raw = now - last;
    const dt = Math.min(0.033, raw / 1000);
    last = now;
    const before = sy;
    sy = scrollY;
    const scrolled = M.pinned ? 0 : (sy - before) / H;
    // a slower machine gets fewer pixels, not fewer frames
    if (raw < 200) {
      slow += raw > 22 ? 1 : slow > 0 ? -0.5 : 0;
      if (slow > 40 && dpr > 0.9) {
        dpr = Math.max(0.85, dpr * 0.78);
        slow = -60;
        size();
      }
    }
    P.vx += ((M.pointer.x - P.lx) * 120 - P.vx * 11) * dt;
    P.vy += ((M.pointer.y - P.ly) * 120 - P.vy * 11) * dt;
    P.lx += P.vx * dt;
    P.ly += P.vy * dt;
    // now and then a letter changes its mind
    if (now > nextChange) {
      nextChange = now + 1500 + Math.random() * 900;
      for (const g of words) {
        if (g.fixed || g.r.y > sy + H || g.r.y + g.r.h < sy) continue;
        const l = g.letters[(Math.random() * g.letters.length) | 0];
        if (l.grow >= 1) redraw(l);
      }
    }
    for (const g of words) for (const l of g.letters) if (!l.space && l.t < 1) l.t = Math.min(1, l.t + dt / l.dur);
    layout(main);
    onStep(dt, now / 1000);
    ripple(-scrolled);
    const K = field();
    relax(44, K, -scrolled);
    shade(now / 1000, K);
  };

  let later = 0;
  addEventListener("resize", () => (clearTimeout(later), (later = window.setTimeout(size, 60))), { signal });
  const watch = new ResizeObserver(() => {
    if (!W) return;
    measure();
    M.onSize?.();
    if (still) settle();
  });
  const stop = () => {
    cancelAnimationFrame(raf);
    clearTimeout(later);
    watch.disconnect();
    cv.remove();
  };
  cv.addEventListener("webglcontextlost", () => {
    stop();
    if (!signal.aborted) document.documentElement.classList.add("nometal");
  });
  signal.addEventListener("abort", () => {
    stop();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  });
  M.start = () => {
    size();
    watch.observe(document.body);
    if (still) {
      addEventListener("scroll", () => requestAnimationFrame(settle), { passive: true, signal });
      // nothing moves by itself, so draw again once what someone did has changed the page
      let soon = 0;
      const again = () => (clearTimeout(soon), (soon = window.setTimeout(() => !signal.aborted && settle(), 60)));
      for (const e of ["click", "keyup", "pointerover", "focusin", "focusout"]) addEventListener(e, again, { passive: true, signal });
      return;
    }
    raf = requestAnimationFrame((now) => {
      last = now;
      nextChange = now + 5200;
      tick(now);
    });
  };
  return M;
}
