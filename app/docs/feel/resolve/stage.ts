// One render loop for every picture on the page. It tracks the pointer, moves each picture's
// lens (smoothed), steps base levels by powers of two, and redraws only what changed.
import { Field, type FieldLook } from "./engine";

export const STEP_MS = 84;

/** Reduced motion, or ?still in the URL to preview the still version. */
export const isStill = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches || new URLSearchParams(location.search).has("still");

export type Item = {
  field: Field;
  el: HTMLElement;
  kind: "hero" | "card";
  base: number;
  target: number;
  r0: number;
  r0Target: number;
  rw: number;
  lens: { x: number; y: number };
  manual: { x: number; y: number } | null;
  visible: boolean;
  lastStep: number;
  key: string;
  dirty: boolean;
  /** Called whenever the base level steps. */
  onLevel?: (level: number) => void;
};

export class Stage {
  items: Item[] = [];
  reduced = false;
  private pointer = { x: -9999, y: -9999, at: -1e9, touch: false };
  private raf = 0;
  private io: IntersectionObserver;
  private ro: ResizeObserver;
  private sizeTimers = new Map<Element, number>();

  constructor() {
    this.io = new IntersectionObserver((es) => {
      for (const e of es) {
        const it = this.items.find((i) => i.el === e.target);
        if (it) {
          it.visible = e.isIntersecting;
          it.dirty = true;
        }
      }
    });
    this.ro = new ResizeObserver((es) => {
      for (const e of es) {
        const it = this.items.find((i) => i.el === e.target);
        if (!it) continue;
        window.clearTimeout(this.sizeTimers.get(e.target));
        this.sizeTimers.set(
          e.target,
          window.setTimeout(() => this.build(it), it.field.ready ? 120 : 0),
        );
      }
    });
    window.addEventListener("pointermove", this.onMove, { passive: true });
    window.addEventListener("pointerdown", this.onMove, { passive: true });
    document.addEventListener("pointerleave", this.onLeave);
  }

  private onMove = (e: PointerEvent) => {
    this.pointer.x = e.clientX;
    this.pointer.y = e.clientY;
    this.pointer.at = performance.now();
    this.pointer.touch = e.pointerType !== "mouse";
    for (const it of this.items) it.manual = null;
  };

  private onLeave = () => {
    this.pointer.at = -1e9;
    this.pointer.x = -9999;
    this.pointer.y = -9999;
  };

  private build(it: Item) {
    const r = it.el.getBoundingClientRect();
    it.field.build(r.width, r.height);
    it.key = "";
    it.dirty = true;
  }

  add(el: HTMLElement, canvas: HTMLCanvasElement, look: FieldLook, kind: Item["kind"], init: Partial<Item>) {
    const it: Item = {
      field: new Field(canvas, look),
      el,
      kind,
      base: 8,
      target: 8,
      r0: 0,
      r0Target: 0,
      rw: 26,
      lens: { x: -9999, y: -9999 },
      manual: null,
      visible: false,
      lastStep: 0,
      key: "",
      dirty: true,
      ...init,
    };
    this.items.push(it);
    this.io.observe(el);
    this.ro.observe(el);
    return it;
  }

  remove(it: Item) {
    this.items = this.items.filter((i) => i !== it);
    this.io.unobserve(it.el);
    this.ro.unobserve(it.el);
  }

  start() {
    const tick = (t: number) => {
      this.frame(t);
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.io.disconnect();
    this.ro.disconnect();
    window.removeEventListener("pointermove", this.onMove);
    window.removeEventListener("pointerdown", this.onMove);
    document.removeEventListener("pointerleave", this.onLeave);
  }

  private frame(t: number) {
    const p = this.pointer;
    const live = t - p.at < 2600 && !(p.touch && t - p.at > 900);
    for (const it of this.items) {
      if (!it.visible || !it.field.ready) continue;

      // Quantised steps: block size halves or doubles, the lens radius moves in quarters.
      if (it.base !== it.target || it.r0 !== it.r0Target) {
        if (this.reduced) {
          it.base = it.target;
          it.r0 = it.r0Target;
          it.onLevel?.(it.base);
        } else if (t - it.lastStep >= STEP_MS) {
          const was = it.base;
          if (it.base > it.target) it.base /= 2;
          else if (it.base < it.target) it.base *= 2;
          if (it.base !== was) it.onLevel?.(it.base);
          if (it.r0 !== it.r0Target) {
            const q = Math.max(it.r0Target, 1) / 4;
            it.r0 = Math.abs(it.r0Target - it.r0) <= q ? it.r0Target : it.r0 + Math.sign(it.r0Target - it.r0) * q;
          }
          it.lastStep = t;
        }
      }

      const rect = it.el.getBoundingClientRect();
      let tx: number;
      let ty: number;
      if (it.manual) {
        tx = it.manual.x;
        ty = it.manual.y;
      } else if (live || it.kind === "card") {
        tx = p.x - rect.left;
        ty = p.y - rect.top;
      } else if (this.reduced) {
        tx = rect.width * 0.4;
        ty = rect.height * 0.38;
      } else {
        // Idle drift: a slow figure across the picture, so it is never fully at rest.
        const s = t / 1000;
        tx = rect.width * (0.5 + 0.3 * Math.sin(s * 0.37));
        ty = rect.height * (0.46 + 0.24 * Math.sin(s * 0.53 + 1.1));
      }
      const k = this.reduced || it.kind === "card" ? 1 : 0.12;
      it.lens.x += (tx - it.lens.x) * k;
      it.lens.y += (ty - it.lens.y) * k;
      if (Math.abs(tx - it.lens.x) > 4000) {
        it.lens.x = tx;
        it.lens.y = ty;
      }

      const key = `${it.base}|${Math.round(it.lens.x)}|${Math.round(it.lens.y)}|${it.r0}|${rect.width}`;
      if (key === it.key && !it.dirty) continue;
      it.key = key;
      it.dirty = false;
      it.field.draw(it.base, { x: it.lens.x, y: it.lens.y, r0: it.r0, rw: it.rw });
    }
  }
}
