// The stage: lays the pieces out, runs the physics, draws the DOM, and handles grab, throw,
// nudge, tidy, shake and the lift-out of project tiles. React only renders the pieces once.
import { PX, World, type Body } from "./physics";

export type Callbacks = {
  onAwake: (n: number, total: number) => void;
  onLift: (id: string, from: { w: number; h: number }) => void;
};

type Slot = { id: string; x: number; y: number; w: number; h: number; row: number; col: number };

type Tween = { x0: number; y0: number; a0: number; x1: number; y1: number; t0: number; dur: number };

type Piece = {
  id: string;
  el: HTMLElement;
  kind: string;
  body: Body | null;
  w: number;
  h: number;
  tween: Tween | null;
  slot: Slot | null;
};

const GAP_WIDE = 12;
const DT = 1 / 120;

const easeOut = (t: number) => 1 - Math.pow(1 - t, 4);
const normAngle = (a: number) => {
  let r = a % (Math.PI * 2);
  if (r > Math.PI) r -= Math.PI * 2;
  if (r < -Math.PI) r += Math.PI * 2;
  return r;
};

export type Mode = "wide" | "mid" | "narrow";

export function modeFor(w: number): Mode {
  if (w >= 1080) return "wide";
  if (w >= 700) return "mid";
  return "narrow";
}

// Rows from the floor up. Every row spans the full width, so each piece above always has support.
const PLANS: Record<Mode, { rows: { ids: string[]; flex?: number[]; h: number }[]; chips: number; chipH: number; margin: number; gap: number }> = {
  wide: {
    rows: [
      { ids: ["waters", "rtl-coverage-agents", "verilog-coder", "freemoji", "appsage"], h: 226 },
      { ids: ["word", "n-sap", "n-bugs", "n-pass"], flex: [2.75, 1, 1, 1], h: 196 },
      { ids: ["line", "n-speed", "n-years", "mail"], flex: [2.1, 1, 1, 1.15], h: 128 },
    ],
    chips: 16,
    chipH: 48,
    margin: 40,
    gap: GAP_WIDE,
  },
  mid: {
    rows: [
      { ids: ["waters", "rtl-coverage-agents", "verilog-coder"], h: 176 },
      { ids: ["freemoji", "appsage", "mail"], h: 176 },
      { ids: ["word", "n-sap"], flex: [2.3, 1], h: 150 },
      { ids: ["n-bugs", "n-pass", "n-speed", "n-years"], h: 108 },
    ],
    chips: 10,
    chipH: 40,
    margin: 28,
    gap: 10,
  },
  narrow: {
    rows: [
      { ids: ["waters", "rtl-coverage-agents"], h: 124 },
      { ids: ["verilog-coder", "freemoji"], h: 124 },
      { ids: ["appsage", "mail"], h: 124 },
      { ids: ["n-sap", "n-bugs", "n-pass"], h: 92 },
      { ids: ["word"], h: 92 },
    ],
    chips: 6,
    chipH: 34,
    margin: 14,
    gap: 8,
  },
};

export class Stage {
  private root: HTMLElement;
  private cb: Callbacks;
  private world = new World({ gravity: 30, iterations: 12 });
  private pieces = new Map<string, Piece>();
  private statics: Body[] = [];
  private raf = 0;
  private last = 0;
  private acc = 0;
  private W = 0;
  private H = 0;
  private floorY = 0;
  private mode: Mode = "wide";
  readonly still: boolean;
  private pointer: { id: number; x: number; y: number; t: number; vx: number; vy: number; type: string; down: { x: number; y: number; t: number; piece: string | null } | null } = {
    id: -1,
    x: 0,
    y: 0,
    t: 0,
    vx: 0,
    vy: 0,
    type: "mouse",
    down: null,
  };
  private lastAwake = -1;
  private lastReport = 0;
  private lastHop = 0;
  private spawnQueue: { piece: Piece; at: number; x: number; y: number; a: number }[] = [];
  private lifted: string | null = null;
  private liftedFrom: { x: number } | null = null;
  private disposers: (() => void)[] = [];

  constructor(root: HTMLElement, cb: Callbacks, still: boolean) {
    this.root = root;
    this.cb = cb;
    this.still = still;
    root.querySelectorAll<HTMLElement>("[data-piece]").forEach((el) => {
      const id = el.dataset.piece!;
      this.pieces.set(id, { id, el, kind: el.dataset.kind ?? "", body: null, w: 0, h: 0, tween: null, slot: null });
    });
  }

  start() {
    this.measure();
    const slots = this.layout();
    if (this.still) {
      for (const s of slots) {
        const p = this.pieces.get(s.id)!;
        this.place(p, s.x, s.y, 0);
        p.el.dataset.live = "1";
      }
      this.root.dataset.ready = "1";
      this.bind();
      return;
    }
    this.buildStatics();
    // Drop in: bottom rows first, each piece starts just above the top edge over its slot.
    const now = performance.now();
    let i = 0;
    for (const s of slots) {
      const p = this.pieces.get(s.id)!;
      const chip = p.kind === "chip";
      const jitter = (((i * 73) % 29) - 14) * (chip ? 1 : 0.5);
      const delay = 100 + s.row * 300 + s.col * (chip ? 14 : 26);
      this.spawnQueue.push({
        piece: p,
        at: now + delay,
        x: s.x + jitter,
        y: -s.h / 2 - 20 - ((i * 37) % 60),
        a: (((i * 53) % 21) - 10) * (chip ? 0.012 : 0.005),
      });
      i++;
    }
    this.root.dataset.ready = "1";
    this.bind();
    this.last = now;
    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    for (const d of this.disposers) d();
  }

  // --- layout ---------------------------------------------------------------------------------

  private measure() {
    this.W = this.root.clientWidth;
    this.H = this.root.clientHeight;
    this.mode = modeFor(this.W);
    const bottom = this.mode === "narrow" ? 48 : 56;
    this.floorY = this.H - bottom;
  }

  private layout(): Slot[] {
    const plan = PLANS[this.mode];
    const avail = this.W - plan.margin * 2;
    const g = plan.gap;
    const rows: { items: { id: string; w: number }[]; h: number; chip: boolean }[] = [];

    for (const r of plan.rows) {
      const flex = r.flex ?? r.ids.map(() => 1);
      const total = flex.reduce((a, b) => a + b, 0);
      const free = avail - g * (r.ids.length - 1);
      rows.push({ items: r.ids.map((id, i) => ({ id, w: (free * flex[i]) / total })), h: r.h, chip: false });
    }

    // Chips: pack by measured width; every row but the top one is justified to full width.
    this.root.style.setProperty("--chip-h", `${plan.chipH}px`);
    const chips = [...this.pieces.values()].filter((p) => p.kind === "chip").slice(0, plan.chips);
    const chipRows: { id: string; w: number }[][] = [[]];
    let used = 0;
    for (const c of chips) {
      const label = c.el.querySelector<HTMLElement>("[data-label]");
      const w = Math.ceil((label?.getBoundingClientRect().width ?? 60) + plan.chipH * 0.9);
      if (used + w > avail && chipRows[chipRows.length - 1].length) {
        chipRows.push([]);
        used = 0;
      }
      chipRows[chipRows.length - 1].push({ id: c.id, w });
      used += w + g;
    }
    for (const r of chipRows) if (r.length) rows.push({ items: r, h: plan.chipH, chip: true });

    // Fit the stack between the top bar and the floor.
    const top = this.mode === "narrow" ? 76 : 96;
    const totalH = rows.reduce((a, r) => a + r.h, 0);
    const room = this.floorY - top;
    const k = totalH > room ? room / totalH : 1;

    const slots: Slot[] = [];
    let y = this.floorY;
    rows.forEach((r, ri) => {
      const h = Math.round(r.h * (r.chip ? Math.max(k, 0.82) : k));
      const isTop = ri === rows.length - 1;
      let gap = g;
      if (r.chip && !isTop) {
        const sum = r.items.reduce((a, it) => a + it.w, 0);
        gap = r.items.length > 1 ? (avail - sum) / (r.items.length - 1) : 0;
      }
      let x = plan.margin;
      r.items.forEach((it, ci) => {
        slots.push({ id: it.id, x: x + it.w / 2, y: y - h / 2, w: it.w, h, row: ri, col: ci });
        x += it.w + gap;
      });
      y -= h;
    });

    // Size the elements; pieces the plan leaves out are hidden.
    const inPlan = new Set(slots.map((s) => s.id));
    for (const p of this.pieces.values()) {
      p.el.hidden = !inPlan.has(p.id);
      p.slot = null;
    }
    for (const s of slots) {
      const p = this.pieces.get(s.id)!;
      p.w = s.w;
      p.h = s.h;
      p.slot = s;
      p.el.style.width = `${s.w}px`;
      p.el.style.height = `${s.h}px`;
    }
    return slots;
  }

  private buildStatics() {
    for (const b of this.statics) this.world.remove(b);
    const W = this.W / PX;
    const fy = this.floorY / PX;
    const t = 4;
    this.statics = [
      this.world.add(W / 2, fy + t / 2, W + 2 * t, t, 0, 0.7),
      this.world.add(-t / 2, fy - 30, t, 80, 0, 0.3),
      this.world.add(W + t / 2, fy - 30, t, 80, 0, 0.3),
    ];
  }

  private makeBody(p: Piece, x: number, y: number, a: number) {
    const w = p.w / PX;
    const h = p.h / PX;
    const mass = 0.5 + 0.12 * w * h;
    const b = this.world.add(x / PX, y / PX, w, h, mass, p.kind === "chip" ? 0.55 : 0.6);
    b.a = a;
    p.body = b;
    return b;
  }

  private place(p: Piece, x: number, y: number, a: number, extra = "") {
    p.el.style.transform = `translate3d(${(x - p.w / 2).toFixed(2)}px, ${(y - p.h / 2).toFixed(2)}px, 0) rotate(${a.toFixed(4)}rad)${extra}`;
  }

  /** Re-measure and spring into the layout for the new size. */
  resize() {
    this.measure();
    if (this.still) {
      const slots = this.layout();
      for (const s of slots) this.place(this.pieces.get(s.id)!, s.x, s.y, 0);
      return;
    }
    this.buildStatics();
    this.world.grab = null;
    // Sizes change with the layout: rebuild each body where it is now, then tidy.
    const was = new Map<string, { x: number; y: number; a: number }>();
    for (const q of this.spawnQueue) was.set(q.piece.id, { x: q.x / PX, y: q.y / PX, a: q.a });
    this.spawnQueue = [];
    for (const p of this.pieces.values()) {
      if (!p.body) continue;
      was.set(p.id, { x: p.body.x, y: p.body.y, a: p.body.a });
      this.world.remove(p.body);
      p.body = null;
      p.tween = null;
    }
    const slots = this.layout();
    for (const s of slots) {
      const p = this.pieces.get(s.id)!;
      const o = was.get(s.id);
      const x = o ? Math.min(Math.max(o.x * PX, s.w / 2), this.W - s.w / 2) : s.x;
      const y = o ? Math.min(o.y * PX, this.floorY - s.h / 2) : -s.h;
      this.makeBody(p, x, y, o?.a ?? 0);
      p.el.dataset.live = "1";
      if (p.id === this.lifted) p.body!.ghost = true;
    }
    this.tidy();
  }

  // --- actions --------------------------------------------------------------------------------

  tidy() {
    if (this.still) return;
    this.flushSpawns();
    const slots = this.layout();
    const now = performance.now();
    this.world.grab = null;
    for (const s of slots) {
      const p = this.pieces.get(s.id)!;
      if (!p.body || p.id === this.lifted) continue;
      const b = p.body;
      b.ghost = true;
      b.asleep = false;
      // a hair above the slot, so each piece lands the last two pixels by itself
      p.tween = {
        x0: b.x,
        y0: b.y,
        a0: normAngle(b.a),
        x1: s.x / PX,
        y1: (s.y - 1.5) / PX,
        t0: now + s.row * 80 + s.col * 9,
        dur: 620,
      };
      b.a = p.tween.a0;
    }
    this.root.classList.remove("is-shaking");
  }

  private flushSpawns() {
    for (const q of this.spawnQueue) {
      this.makeBody(q.piece, q.x, q.y, q.a);
      q.piece.el.dataset.live = "1";
    }
    this.spawnQueue = [];
  }

  shake() {
    if (this.still) return;
    this.flushSpawns();
    for (const p of this.pieces.values()) {
      const b = p.body;
      if (!b || p.id === this.lifted) continue;
      if (p.tween) {
        p.tween = null;
        b.ghost = false;
      }
      this.world.wake(b);
      // higher pieces leave faster, so the pile comes apart in the air instead of lifting as a block
      const up = Math.min(1, Math.max(0, (this.floorY / PX - b.y) / 7));
      b.vx += (Math.random() - 0.5) * 14;
      b.vy -= (5 + Math.random() * 5) * (0.55 + up);
      b.w += (Math.random() - 0.5) * 14;
    }
    this.root.classList.remove("is-shaking");
    void this.root.offsetWidth;
    this.root.classList.add("is-shaking");
  }

  /** Arrow keys on a focused piece. */
  push(id: string, dir: "left" | "right" | "up") {
    const p = this.pieces.get(id);
    if (!p?.body || this.still) return;
    const b = p.body;
    this.world.wake(b);
    if (dir === "up") {
      b.vy -= 7;
      b.w += (Math.random() - 0.5) * 3;
    } else {
      const s = dir === "left" ? -1 : 1;
      b.vx += 3.2 * s;
      b.w += 1.2 * s;
    }
  }

  /** Lift a project tile out of the pile; it flips edge-on, then the card takes over. */
  lift(id: string) {
    const p = this.pieces.get(id);
    if (!p || this.lifted) return;
    this.lifted = id;
    const cx = this.W / 2;
    const cy = this.H / 2;
    const from = { w: p.w, h: p.h };
    if (this.still || !p.body) {
      p.el.style.visibility = "hidden";
      this.cb.onLift(id, from);
      return;
    }
    const b = p.body;
    if (this.world.grab?.body === b) this.world.grab = null;
    p.tween = null;
    b.ghost = true;
    this.liftedFrom = { x: b.x * PX };
    const start = p.el.style.transform;
    p.el.classList.add("is-lifted");
    const anim = p.el.animate(
      [
        { transform: start },
        {
          transform: `translate3d(${(cx - p.w / 2).toFixed(1)}px, ${(cy - p.h / 2 - 30).toFixed(1)}px, 0) rotate(0rad) perspective(900px) rotateY(0deg) scale(1.12)`,
          offset: 0.55,
        },
        {
          transform: `translate3d(${(cx - p.w / 2).toFixed(1)}px, ${(cy - p.h / 2).toFixed(1)}px, 0) rotate(0rad) perspective(900px) rotateY(90deg) scale(1.3)`,
        },
      ],
      { duration: 420, easing: "cubic-bezier(.3,.7,.2,1)", fill: "forwards" },
    );
    anim.onfinish = () => {
      p.el.style.visibility = "hidden";
      anim.cancel();
      this.cb.onLift(id, from);
    };
  }

  /** The card has flipped away: the tile flips back in and drops onto the pile. */
  drop() {
    const id = this.lifted;
    if (!id) return;
    const p = this.pieces.get(id)!;
    this.lifted = null;
    p.el.style.visibility = "";
    p.el.classList.remove("is-lifted");
    if (this.still || !p.body) return;
    const b = p.body;
    const cx = this.W / 2;
    const cy = this.H / 2;
    // Fall back in over where it came from, just above whatever is there now.
    const x = Math.min(Math.max(this.liftedFrom?.x ?? cx, p.w / 2 + 8), this.W - p.w / 2 - 8);
    let top = this.floorY;
    for (const o of this.world.bodies) {
      if (o === b || o.invM === 0 || o.ghost) continue;
      const r = Math.abs(Math.cos(o.a)) * o.hw + Math.abs(Math.sin(o.a)) * o.hh;
      const ry = Math.abs(Math.sin(o.a)) * o.hw + Math.abs(Math.cos(o.a)) * o.hh;
      if (Math.abs(o.x * PX - x) < r * PX + p.w / 2) top = Math.min(top, (o.y - ry) * PX);
    }
    const y = Math.max(top - p.h / 2 - 40, p.h / 2 + 8);
    const anim = p.el.animate(
      [
        { transform: `translate3d(${(cx - p.w / 2).toFixed(1)}px, ${(cy - p.h / 2).toFixed(1)}px, 0) rotate(0rad) perspective(900px) rotateY(-90deg) scale(1.3)` },
        { transform: `translate3d(${(x - p.w / 2).toFixed(1)}px, ${(y - p.h / 2).toFixed(1)}px, 0) rotate(0rad) perspective(900px) rotateY(0deg) scale(1)` },
      ],
      { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
    this.place(p, x, y, 0);
    anim.onfinish = () => {
      b.x = x / PX;
      b.y = y / PX;
      b.a = 0;
      b.vx = 0;
      b.vy = 0.5;
      b.w = 0.6;
      b.ghost = false;
      this.world.wake(b);
    };
  }

  // --- input ----------------------------------------------------------------------------------

  private bind() {
    const el = this.root;
    const toLocal = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || this.lifted) return;
      const target = e.target as HTMLElement;
      if (target.closest("[data-nodrag]")) return;
      const pieceEl = target.closest<HTMLElement>("[data-piece]");
      const { x, y } = toLocal(e);
      const b = this.world.bodyAt(x / PX, y / PX, 0.04);
      this.pointer.down = { x, y, t: performance.now(), piece: pieceEl?.dataset.piece ?? null };
      this.pointer.type = e.pointerType;
      if (!b || this.still) return;
      const p = this.pieceOf(b);
      if (!p) return;
      if (p.tween) {
        p.tween = null;
        b.ghost = false;
      }
      e.preventDefault();
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* synthetic pointers can't be captured */
      }
      this.pointer.id = e.pointerId;
      this.world.pick(b, x / PX, y / PX);
      p.el.classList.add("is-held");
      el.classList.add("is-dragging");
    };
    const move = (e: PointerEvent) => {
      const { x, y } = toLocal(e);
      const now = performance.now();
      const dt = Math.max(8, now - this.pointer.t) / 1000;
      const vx = (x - this.pointer.x) / dt;
      const vy = (y - this.pointer.y) / dt;
      this.pointer.vx = this.pointer.vx * 0.5 + vx * 0.5;
      this.pointer.vy = this.pointer.vy * 0.5 + vy * 0.5;
      this.pointer.x = x;
      this.pointer.y = y;
      this.pointer.t = now;
      const g = this.world.grab;
      if (g && e.pointerId === this.pointer.id) {
        g.tx = x / PX;
        g.ty = Math.min(y, this.floorY - 4) / PX;
        return;
      }
      // The cursor nudges what it passes through (mouse only; on touch a drag is a grab).
      if (e.pointerType !== "mouse" || this.lifted) return;
      const b = this.world.bodyAt(x / PX, y / PX);
      if (!b) return;
      const sp = Math.hypot(this.pointer.vx, this.pointer.vy) / PX;
      if (sp < 1.2) return;
      const k = Math.min(sp, 12) * 0.05;
      const jx = (this.pointer.vx / PX / sp) * k;
      const jy = (this.pointer.vy / PX / sp) * k * 0.7;
      this.world.wake(b);
      b.vx += jx;
      b.vy += jy;
      const rx = x / PX - b.x;
      const ry = y / PX - b.y;
      b.w += (rx * jy - ry * jx) * b.invI * (1 / b.invM) * 0.6;
    };
    const up = (e: PointerEvent) => {
      const d = this.pointer.down;
      this.pointer.down = null;
      if (this.world.grab && e.pointerId === this.pointer.id) {
        const p = this.pieceOf(this.world.grab.body);
        p?.el.classList.remove("is-held");
        this.world.grab = null;
        this.pointer.id = -1;
        el.classList.remove("is-dragging");
      }
      // A tap on a project tile opens it (touch). Mouse uses double-click.
      if (d && d.piece && e.pointerType !== "mouse") {
        const { x, y } = toLocal(e);
        const p = this.pieces.get(d.piece);
        if (p?.kind === "work" && performance.now() - d.t < 280 && Math.hypot(x - d.x, y - d.y) < 10) this.lift(p.id);
      }
    };
    const dbl = (e: MouseEvent) => {
      const pieceEl = (e.target as HTMLElement).closest<HTMLElement>("[data-piece]");
      if (pieceEl?.dataset.kind === "work") this.lift(pieceEl.dataset.piece!);
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    const click = (e: MouseEvent) => {
      const o = (e.target as HTMLElement).closest<HTMLElement>("[data-open]");
      const pieceEl = o?.closest<HTMLElement>("[data-piece]");
      if (pieceEl) this.lift(pieceEl.dataset.piece!);
    };
    el.addEventListener("dblclick", dbl);
    el.addEventListener("click", click);
    this.disposers.push(() => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.removeEventListener("dblclick", dbl);
      el.removeEventListener("click", click);
    });
  }

  private pieceOf(b: Body) {
    for (const p of this.pieces.values()) if (p.body === b) return p;
    return null;
  }

  // --- loop -----------------------------------------------------------------------------------

  private loop = (now: number) => {
    this.raf = requestAnimationFrame(this.loop);
    const frame = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;

    for (let i = this.spawnQueue.length - 1; i >= 0; i--) {
      const q = this.spawnQueue[i];
      if (now >= q.at) {
        const b = this.makeBody(q.piece, q.x, q.y, q.a);
        b.vy = 4;
        q.piece.el.dataset.live = "1";
        this.spawnQueue.splice(i, 1);
      }
    }

    // tweens (tidy)
    for (const p of this.pieces.values()) {
      const t = p.tween;
      if (!t || !p.body) continue;
      const k = Math.max(0, Math.min(1, (now - t.t0) / t.dur));
      const e = easeOut(k);
      const b = p.body;
      b.x = t.x0 + (t.x1 - t.x0) * e;
      b.y = t.y0 + (t.y1 - t.y0) * e;
      b.a = t.a0 * (1 - e);
      if (k >= 1) {
        p.tween = null;
        b.ghost = false;
        b.vx = 0;
        b.vy = 0;
        b.w = 0;
        b.a = 0;
        b.still = 0;
        this.world.wake(b);
      }
    }

    this.acc += frame;
    let steps = 0;
    while (this.acc >= DT && steps < 5) {
      this.world.step(DT);
      this.acc -= DT;
      steps++;
    }
    if (steps === 5) this.acc = 0;

    // draw
    for (const p of this.pieces.values()) {
      const b = p.body;
      if (!b || p.id === this.lifted) continue;
      if (b.asleep && !p.tween && p.el.dataset.drawn === "1") continue;
      const held = this.world.grab?.body === b;
      this.place(p, b.x * PX, b.y * PX, b.a, held ? " scale(1.03)" : "");
      p.el.dataset.drawn = b.asleep ? "1" : "0";
      if (p.kind === "word" && b.bounce > 1.1 && now - this.lastHop > 500) {
        this.lastHop = now;
        p.el.querySelector<HTMLElement>("[data-tittle]")?.animate(
          [
            { transform: "translateY(0) rotate(0deg)" },
            { transform: "translateY(-0.42em) rotate(-32deg)", offset: 0.4 },
            { transform: "translateY(0) rotate(0deg)", offset: 0.8 },
            { transform: "translateY(-0.06em) rotate(-4deg)", offset: 0.9 },
            { transform: "translateY(0) rotate(0deg)" },
          ],
          { duration: 520, easing: "cubic-bezier(.3,.6,.4,1)" },
        );
      }
    }

    if (now - this.lastReport > 200) {
      this.lastReport = now;
      const n = this.world.awakeCount();
      if (n !== this.lastAwake) {
        this.lastAwake = n;
        const total = [...this.pieces.values()].filter((p) => p.body).length;
        this.cb.onAwake(n, total);
      }
    }
  };
}
