import { BOUNDS, CLUSTER_CENTRES } from "./data";

// The camera. One plain object, one rAF loop that only runs while something moves, and direct
// DOM writes (no React renders per frame). The camera is the world point at the centre of the
// safe area plus a zoom; everything on screen is derived from those three numbers.

export type Cam = { x: number; y: number; z: number };
export type Rect = { x: number; y: number; w: number; h: number };

export type Els = {
  root: HTMLElement;
  vp: HTMLElement;
  world: HTMLElement;
  minor: HTMLElement;
  major: HTMLElement;
  miniView: HTMLElement | null;
  readout: HTMLElement | null;
  zoomText: HTMLElement | null;
};

export type Callbacks = {
  /** a click on empty space (not a drag) */
  background: () => void;
  escape: () => void;
  /** close whatever is open without gliding back */
  closeQuiet: () => void;
};

const Z_MAX = 2;
const LOD_FAR = 0.5;
const LOD_NEAR = 0.85;
const TAU_COAST = 300;
const V_MAX = 2.4;
const TAU_ZOOM = 85;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function createEngine(els: Els, cb: { current: Callbacks }) {
  const { root, vp, world, minor, major } = els;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let W = 0;
  let H = 0;
  const safe = { t: 80, b: 40, l: 24, r: 24 };
  const cam: Cam = { x: 0, y: 0, z: 0.5 };
  let zMin = 0.2;
  const vel = { x: 0, y: 0 };
  let anim: { from: Cam; to: Cam; t0: number; dur: number; dip: number } | null = null;
  let zoomTo: { z: number; ax: number; ay: number } | null = null;
  let raf = 0;
  let last = 0;
  let settleTimer = 0;
  let lod = "";
  let here = "";
  let iz = 0;
  let touched = false;

  // pointer state
  const pts = new Map<number, { x: number; y: number }>();
  let drag: { id: number; sx: number; sy: number; lx: number; ly: number; lt: number; moved: boolean } | null = null;
  let pinch: { d0: number; z0: number; wx: number; wy: number } | null = null;
  let suppressClick = false;

  // screen position of the camera point: the middle of the safe area, not of the window
  const cx = () => safe.l + (W - safe.l - safe.r) / 2;
  const cy = () => safe.t + (H - safe.t - safe.b) / 2;
  const toWorld = (sx: number, sy: number) => ({ x: cam.x + (sx - cx()) / cam.z, y: cam.y + (sy - cy()) / cam.z });

  function measure() {
    const r = root.getBoundingClientRect();
    W = r.width;
    H = r.height;
    const narrow = W < 720;
    safe.t = narrow ? 112 : 80;
    safe.b = narrow ? 84 : 40;
    safe.l = safe.r = narrow ? 16 : 24;
    root.toggleAttribute("data-narrow", narrow);
    zMin = Math.min(0.2, fit(boundsRect(), 1).z * 0.9);
  }

  const boundsRect = (): Rect => ({ x: BOUNDS.x0, y: BOUNDS.y0, w: BOUNDS.x1 - BOUNDS.x0, h: BOUNDS.y1 - BOUNDS.y0 });

  /** camera that frames a world rect inside the safe area */
  function fit(r: Rect, pad = 0.88, zCap = 1.15): Cam {
    const aw = W - safe.l - safe.r;
    const ah = H - safe.t - safe.b;
    const z = Math.min(zCap, (aw * pad) / r.w, (ah * pad) / r.h);
    return { x: r.x + r.w / 2, y: r.y + r.h / 2, z };
  }

  const overview = () => {
    const c = fit(boundsRect(), 0.94);
    return { ...c, z: clamp(c.z, 0.08, 0.62) };
  };
  /** the landing view: everything on desktop; the name and its neighbours on a phone */
  const home = (): Cam => (W < 720 ? fit({ x: -430, y: -165, w: 860, h: 330 }, 0.92) : overview());

  function apply() {
    const z = cam.z;
    const tx = cx() - cam.x * z;
    const ty = cy() - cam.y * z;
    world.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${z})`;

    // labels, focus corners and hairlines keep a readable screen size when zoomed out
    const nz = Math.max(1, 1 / z);
    if (Math.abs(nz - iz) > 0.004) {
      iz = nz;
      world.style.setProperty("--iz", nz.toFixed(3));
    }

    // two grids: fine dots fade in as you get closer, the coarse crosses stay
    const sMinor = 48 * z;
    const sMajor = 384 * z;
    minor.style.backgroundSize = `${sMinor}px ${sMinor}px`;
    minor.style.backgroundPosition = `${tx - sMinor / 2}px ${ty - sMinor / 2}px`;
    minor.style.opacity = String(clamp((z - 0.32) / 0.5, 0, 1));
    major.style.backgroundSize = `${sMajor}px ${sMajor}px`;
    major.style.backgroundPosition = `${tx - sMajor / 2}px ${ty - sMajor / 2}px`;

    const nextLod = z < LOD_FAR ? "far" : z < LOD_NEAR ? "mid" : "near";
    if (nextLod !== lod) {
      lod = nextLod;
      root.dataset.lod = lod;
    }

    // you are here: the cluster nearest the middle of the screen
    let best = "home";
    let bd = Infinity;
    for (const [id, c] of Object.entries(CLUSTER_CENTRES)) {
      const d = Math.hypot(c.x - cam.x, c.y - cam.y) * (id === "home" ? 1.25 : 1);
      if (d < bd) {
        bd = d;
        best = id;
      }
    }
    if (best !== here) {
      here = best;
      root.dataset.here = here;
    }

    if (els.miniView) {
      const b = boundsRect();
      const pad = 0.18;
      const bx = b.x - b.w * pad;
      const by = b.y - b.h * pad;
      const bw = b.w * (1 + pad * 2);
      const bh = b.h * (1 + pad * 2);
      const v = { x: cam.x - cx() / z, y: cam.y - cy() / z, w: W / z, h: H / z };
      const l = clamp((v.x - bx) / bw, -0.05, 1.05);
      const t = clamp((v.y - by) / bh, -0.05, 1.05);
      const r = clamp((v.x + v.w - bx) / bw, -0.05, 1.05);
      const btm = clamp((v.y + v.h - by) / bh, -0.05, 1.05);
      const s = els.miniView.style;
      s.left = `${l * 100}%`;
      s.top = `${t * 100}%`;
      s.width = `${Math.max(0.02, r - l) * 100}%`;
      s.height = `${Math.max(0.02, btm - t) * 100}%`;
    }
    if (els.readout) {
      const txt = `${Math.round(cam.x)}, ${Math.round(cam.y)}`.replace(/-/g, "−");
      if (els.readout.textContent !== txt) els.readout.textContent = txt;
    }
    if (els.zoomText) {
      const txt = `${Math.round(z * 100)}%`;
      if (els.zoomText.textContent !== txt) els.zoomText.textContent = txt;
    }
  }

  function moving(on: boolean) {
    if (on) {
      clearTimeout(settleTimer);
      if (!root.hasAttribute("data-moving")) root.setAttribute("data-moving", "");
    } else {
      // drop the composited layer once still, so text re-rasterises sharp at the new zoom
      clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => root.removeAttribute("data-moving"), 140);
    }
  }

  function tick(t: number) {
    const dt = Math.min(48, last ? t - last : 16);
    last = t;
    let live = false;

    if (anim) {
      const p = anim.dur <= 0 ? 1 : clamp((t - anim.t0) / anim.dur, 0, 1);
      const e = ease(p);
      const { from: a, to: b } = anim;
      const lz = Math.log(a.z) + (Math.log(b.z) - Math.log(a.z)) * e;
      cam.z = Math.exp(lz) * (1 - anim.dip * Math.sin(Math.PI * e));
      cam.x = a.x + (b.x - a.x) * e;
      cam.y = a.y + (b.y - a.y) * e;
      if (p >= 1) {
        Object.assign(cam, b);
        anim = null;
      } else live = true;
    } else {
      if (zoomTo) {
        const w = { x: cam.x + (zoomTo.ax - cx()) / cam.z, y: cam.y + (zoomTo.ay - cy()) / cam.z };
        const k = reduced ? 1 : 1 - Math.exp(-dt / TAU_ZOOM);
        cam.z += (zoomTo.z - cam.z) * k;
        if (Math.abs(zoomTo.z - cam.z) < 0.0005) cam.z = zoomTo.z;
        cam.x = w.x - (zoomTo.ax - cx()) / cam.z;
        cam.y = w.y - (zoomTo.ay - cy()) / cam.z;
        if (cam.z === zoomTo.z) zoomTo = null;
        else live = true;
      }
      if (!drag && !pinch && (Math.abs(vel.x) > 0.004 || Math.abs(vel.y) > 0.004)) {
        cam.x -= (vel.x * dt) / cam.z;
        cam.y -= (vel.y * dt) / cam.z;
        const f = Math.exp(-dt / TAU_COAST);
        vel.x *= f;
        vel.y *= f;
        live = true;
      } else if (!drag && !pinch) {
        vel.x = vel.y = 0;
      }
    }
    if (drag?.moved || pinch) live = true;

    // the space is infinite, but the camera eases back if you throw it past the work
    if (!anim && !drag && !pinch) {
      const m = 90;
      const lx = clamp(cam.x, BOUNDS.x0 - m, BOUNDS.x1 + m);
      const ly = clamp(cam.y, BOUNDS.y0 - m, BOUNDS.y1 + m);
      if (lx !== cam.x || ly !== cam.y) {
        const k = reduced ? 1 : 1 - Math.exp(-dt / 140);
        if (lx !== cam.x) vel.x *= 0.7;
        if (ly !== cam.y) vel.y *= 0.7;
        cam.x += (lx - cam.x) * k;
        cam.y += (ly - cam.y) * k;
        if (Math.abs(lx - cam.x) < 0.5) cam.x = lx;
        if (Math.abs(ly - cam.y) < 0.5) cam.y = ly;
        live = true;
      }
    }

    apply();
    if (live) raf = requestAnimationFrame(tick);
    else {
      raf = 0;
      last = 0;
      moving(false);
    }
  }

  function kick() {
    moving(true);
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function stop() {
    anim = null;
    zoomTo = null;
    vel.x = vel.y = 0;
  }

  function firstTouch() {
    if (touched) return;
    touched = true;
    root.setAttribute("data-touched", "");
  }

  function flyTo(to: Cam, dur?: number) {
    stop();
    const from = { ...cam };
    const zs = Math.min(from.z, to.z);
    const dist = Math.hypot(to.x - from.x, to.y - from.y) * zs;
    const zr = Math.abs(Math.log(to.z / from.z));
    const d = reduced ? 0 : (dur ?? clamp(560 + dist * 0.32 + zr * 160, 600, 1100));
    const dip = clamp(dist / (W * 1.4), 0, 1) * 0.3;
    anim = { from, to: { ...to, z: clamp(to.z, zMin, Z_MAX) }, t0: performance.now(), dur: d, dip };
    kick();
  }

  function zoomBy(f: number, ax = cx(), ay = cy()) {
    anim = null;
    const base = zoomTo ? zoomTo.z : cam.z;
    zoomTo = { z: clamp(base * f, zMin, Z_MAX), ax, ay };
    kick();
  }

  // ---- input -------------------------------------------------------------------------------

  const isUi = (t: EventTarget | null) => t instanceof Element && !!t.closest(".cv-obj, .cv-label, a, button");

  function onDown(e: PointerEvent) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    firstTouch();
    stop();
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) {
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, lt: e.timeStamp, moved: false };
    } else if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const w = toWorld(mid.x, mid.y);
      pinch = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: cam.z, wx: w.x, wy: w.y };
      if (drag) drag.moved = true;
      suppressClick = true;
      for (const id of pts.keys()) {
        try {
          vp.setPointerCapture(id);
        } catch {}
      }
    }
  }

  function onMove(e: PointerEvent) {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size >= 2) {
      const [a, b] = [...pts.values()];
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      cam.z = clamp((pinch.z0 * d) / pinch.d0, zMin, Z_MAX);
      cam.x = pinch.wx - (mid.x - cx()) / cam.z;
      cam.y = pinch.wy - (mid.y - cy()) / cam.z;
      kick();
      return;
    }
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.lx;
    const dy = e.clientY - drag.ly;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 5) {
      drag.moved = true;
      root.setAttribute("data-dragging", "");
      try {
        vp.setPointerCapture(e.pointerId);
      } catch {}
    }
    if (!drag.moved) return;
    cam.x -= dx / cam.z;
    cam.y -= dy / cam.z;
    const dt = Math.max(1, e.timeStamp - drag.lt);
    // a light low-pass on velocity keeps the throw honest without jitter
    vel.x = clamp(vel.x * 0.6 + (dx / dt) * 0.4, -V_MAX, V_MAX);
    vel.y = clamp(vel.y * 0.6 + (dy / dt) * 0.4, -V_MAX, V_MAX);
    drag.lx = e.clientX;
    drag.ly = e.clientY;
    drag.lt = e.timeStamp;
    kick();
  }

  function onUp(e: PointerEvent) {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pinch) {
      if (pts.size < 2) pinch = null;
      if (pts.size === 1) {
        const [[id, p]] = [...pts.entries()];
        drag = { id, sx: p.x, sy: p.y, lx: p.x, ly: p.y, lt: e.timeStamp, moved: true };
      } else drag = null;
      vel.x = vel.y = 0;
      kick();
      return;
    }
    if (drag && drag.id === e.pointerId) {
      if (drag.moved) {
        suppressClick = true;
        // a pause before letting go means no throw
        if (e.timeStamp - drag.lt > 70) vel.x = vel.y = 0;
        if (reduced) vel.x = vel.y = 0;
      }
      drag = null;
      root.removeAttribute("data-dragging");
      kick();
    }
  }

  function onClickCapture(e: MouseEvent) {
    if (suppressClick) {
      suppressClick = false;
      e.stopPropagation();
      e.preventDefault();
      return;
    }
    if (!isUi(e.target)) cb.current.background();
  }

  function onDbl(e: MouseEvent) {
    if (isUi(e.target)) return;
    zoomBy(1.8, e.clientX, e.clientY);
  }

  function onWheel(e: WheelEvent) {
    e.preventDefault();
    firstTouch();
    anim = null;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H : 1;
    const dx = e.deltaX * unit;
    const dy = e.deltaY * unit;
    if (!e.ctrlKey && (e.shiftKey || Math.abs(dx) > Math.abs(dy) * 1.2)) {
      const sx = e.shiftKey && !dx ? dy : dx;
      cam.x += sx / cam.z;
      if (!e.shiftKey) cam.y += dy / cam.z;
      vel.x = vel.y = 0;
      kick();
      return;
    }
    const k = e.ctrlKey ? 0.011 : 0.0021;
    zoomBy(Math.exp(-clamp(dy, -120, 120) * k), e.clientX, e.clientY);
  }

  // Safari trackpad pinch
  let gScale = 1;
  const onGStart = (e: Event) => {
    e.preventDefault();
    gScale = 1;
  };
  const onGChange = (e: Event) => {
    e.preventDefault();
    const s = (e as unknown as { scale: number; clientX: number; clientY: number }).scale;
    const ge = e as unknown as { clientX: number; clientY: number };
    zoomBy(s / gScale, ge.clientX, ge.clientY);
    gScale = s;
  };

  function onKey(e: KeyboardEvent) {
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const push = 1.05;
    switch (e.key) {
      case "ArrowLeft":
        vel.x = push;
        break;
      case "ArrowRight":
        vel.x = -push;
        break;
      case "ArrowUp":
        vel.y = push;
        break;
      case "ArrowDown":
        vel.y = -push;
        break;
      case "+":
      case "=":
        zoomBy(1.4);
        break;
      case "-":
      case "_":
        zoomBy(1 / 1.4);
        break;
      case "0":
        cb.current.closeQuiet();
        flyTo(overview());
        break;
      case "Escape":
        cb.current.escape();
        return;
      default:
        return;
    }
    e.preventDefault();
    firstTouch();
    anim = null;
    kick();
  }

  // focus can scroll an overflow:hidden box behind our back; undo it
  const unscroll = (el: HTMLElement) => () => {
    if (el.scrollLeft || el.scrollTop) {
      el.scrollLeft = 0;
      el.scrollTop = 0;
    }
  };
  const unscrollVp = unscroll(vp);
  const unscrollRoot = unscroll(root);

  const ro = new ResizeObserver(() => {
    measure();
    apply();
  });

  vp.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  vp.addEventListener("click", onClickCapture, true);
  vp.addEventListener("dblclick", onDbl);
  vp.addEventListener("wheel", onWheel, { passive: false });
  vp.addEventListener("gesturestart", onGStart);
  vp.addEventListener("gesturechange", onGChange);
  window.addEventListener("keydown", onKey);
  vp.addEventListener("scroll", unscrollVp);
  root.addEventListener("scroll", unscrollRoot);
  ro.observe(root);

  measure();

  return {
    reduced,
    get cam() {
      return { ...cam };
    },
    get narrow() {
      return W < 720;
    },
    set(c: Cam) {
      stop();
      Object.assign(cam, c);
      apply();
    },
    fit,
    flyTo,
    zoomBy,
    overview,
    home,
    /** pan the minimap's fraction (0..1 of its padded bounds) to the middle */
    miniTo(fx: number, fy: number, glide: boolean) {
      const b = boundsRect();
      const pad = 0.18;
      const x = b.x - b.w * pad + fx * b.w * (1 + pad * 2);
      const y = b.y - b.h * pad + fy * b.h * (1 + pad * 2);
      if (glide) flyTo({ x, y, z: cam.z });
      else {
        stop();
        cam.x = x;
        cam.y = y;
        kick();
      }
    },
    touch: firstTouch,
    destroy() {
      cancelAnimationFrame(raf);
      clearTimeout(settleTimer);
      ro.disconnect();
      vp.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      vp.removeEventListener("click", onClickCapture, true);
      vp.removeEventListener("dblclick", onDbl);
      vp.removeEventListener("wheel", onWheel);
      vp.removeEventListener("gesturestart", onGStart);
      vp.removeEventListener("gesturechange", onGChange);
      window.removeEventListener("keydown", onKey);
      vp.removeEventListener("scroll", unscrollVp);
      root.removeEventListener("scroll", unscrollRoot);
    },
  };
}

export type Engine = ReturnType<typeof createEngine>;
