"use client";

// The deck. One stack of cards on a calm table: throw the top card away (it tucks under the
// bottom, so the deck never runs out), bring the bottom one back, flip a card to read its back,
// or spread the whole deck out and pick one. Pointer, touch, wheel and keyboard all drive the same
// three verbs: next, prev, flip (plus spread).
import { animate, motion, useDragControls, useMotionValue, useReducedMotion, useTransform, type AnimationPlaybackControls, type PanInfo } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { Back, Front, MATERIAL, Mark, Wordmark } from "./cards";
import { CARDS, cardTitle, profile } from "./data";
import Spec from "./Spec";

const N = CARDS.length;
const pad = (n: number) => String(n).padStart(2, "0");

// ---------- viewport (no setState in effects: an external store) ----------
const subscribe = (cb: () => void) => {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};
const getVp = () => window.innerWidth * 100000 + window.innerHeight;
const getServerVp = () => 1440 * 100000 + 900;

type Move = { type: "out" | "in"; ux: number; uy: number; n: number };
type Pose = { x: number; y: number; rotate: number; scale: number };

// The peek: how the cards behind sit. Alternating fan, each a little smaller and higher.
const STACK: Pose[] = [
  { x: 0, y: 0, rotate: 0, scale: 1 },
  { x: -6, y: -27, rotate: -2.4, scale: 0.95 },
  { x: 7, y: -51, rotate: 2, scale: 0.9 },
  { x: -3, y: -72, rotate: -1.1, scale: 0.85 },
];

// The motion language. Deal settles, Fling throws, Tuck slides a thrown card under the deck.
export const SPRING_DEAL = { type: "spring", stiffness: 380, damping: 34, mass: 0.9 } as const;
const SPRING_TUCK = { type: "spring", stiffness: 170, damping: 26 } as const;
const SPRING_BACK = { type: "spring", stiffness: 520, damping: 32 } as const;
const FLING = { type: "tween", duration: 0.34, ease: [0.22, 0.7, 0.3, 1] } as const;

let nonce = 0;

export default function Deck() {
  const vp = useSyncExternalStore(subscribe, getVp, getServerVp);
  const vw = Math.floor(vp / 100000);
  const vh = vp % 100000;
  const W = Math.round(Math.min(392, vw * 0.8, (vh - 250) / 1.4));
  const H = Math.round(W * 1.4);
  const narrow = vw < 760;
  const reduced = !!useReducedMotion();

  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [spread, setSpread] = useState(false);
  const [hover, setHover] = useState(-1);
  const [moves, setMoves] = useState<Record<string, Move>>({});
  const [dealt, setDealt] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDealt(true), 1600);
    return () => clearTimeout(t);
  }, []);

  const next = useCallback(
    (ux = -1, uy = -0.06) => {
      const id = CARDS[index].id;
      setMoves((m) => ({ ...m, [id]: { type: "out", ux, uy, n: ++nonce } }));
      setIndex((index + 1) % N);
      setFlipped(false);
    },
    [index],
  );
  const prev = useCallback(() => {
    const ni = (index - 1 + N) % N;
    setMoves((m) => ({ ...m, [CARDS[ni].id]: { type: "in", ux: -1, uy: 0, n: ++nonce } }));
    setIndex(ni);
    setFlipped(false);
  }, [index]);
  const jump = useCallback((i: number) => {
    setIndex(i);
    setFlipped(false);
    setSpread(false);
    setHover(-1);
  }, []);
  const settled = useCallback((id: string, n: number) => {
    setMoves((m) => {
      if (m[id]?.n !== n) return m;
      const rest = { ...m };
      delete rest[id];
      return rest;
    });
  }, []);

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target instanceof HTMLElement ? e.target : null;
      if (t?.closest("input, textarea, [data-dk-spec]")) return;
      const k = e.key;
      if (spread) {
        if (k === "Escape" || k === "s" || k === "S") {
          e.preventDefault();
          setSpread(false);
          setHover(-1);
        } else if (k === "Enter" || k === " ") {
          const i = Number(t?.dataset.dkIndex);
          if (!Number.isNaN(i) && t?.dataset.dkIndex) {
            e.preventDefault();
            jump(i);
          }
        }
        return;
      }
      if (t?.closest("a, button")) {
        if (k === "Enter" || k === " ") return;
      }
      if (k === "ArrowRight" || k === "ArrowDown" || k === "PageDown" || k === " ") {
        e.preventDefault();
        next();
      } else if (k === "ArrowLeft" || k === "ArrowUp" || k === "PageUp") {
        e.preventDefault();
        prev();
      } else if (k === "Enter") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (k === "s" || k === "S") {
        setSpread(true);
        setFlipped(false);
      } else if (k === "Escape") {
        setFlipped(false);
      } else if (k === "Home") {
        jump(0);
      } else if (/^[1-9]$/.test(k) && Number(k) <= N) {
        jump(Number(k) - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [spread, next, prev, jump]);

  // wheel and trackpad: one card per gesture, with a cooldown so momentum doesn't riffle the deck
  const wheel = useRef({ acc: 0, last: 0, lock: 0 });
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (spread) return;
      if (e.target instanceof Element && e.target.closest("[data-dk-spec]")) return;
      const w = wheel.current;
      const now = performance.now();
      if (now - w.last > 220) w.acc = 0;
      w.last = now;
      if (now < w.lock) return;
      w.acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(w.acc) > 42) {
        if (w.acc > 0) next();
        else prev();
        w.acc = 0;
        w.lock = now + 420;
      }
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, [spread, next, prev]);

  const top = CARDS[index];

  // spread layout: an arc on wide screens, a 3 x 3 grid on phones
  const spreadPose = (i: number): Pose => {
    if (narrow) {
      const cellW = (vw - 28) / 3;
      const s = Math.min((cellW - 10) / W, (vh - 250) / 3 / H);
      const cellH = H * s + 12;
      const col = i % 3;
      const row = Math.floor(i / 3);
      return { x: (col - 1) * cellW, y: (row - 1) * cellH - 6, rotate: 0, scale: s };
    }
    const s = Math.min(0.56, (vh - 260) / H);
    const cw = W * s;
    const spacing = Math.min(cw * 0.86, (vw - 140 - cw) / (N - 1));
    const c = i - (N - 1) / 2;
    const x = c * spacing;
    const edge = ((N - 1) / 2) * spacing;
    const lift = hover === i ? -30 : 0;
    return { x, y: -10 + (x * x * 56) / (edge * edge) + lift, rotate: c * 3.2, scale: hover === i ? s * 1.06 : s };
  };

  return (
    <main className="dk-stage" style={{ ["--dk-w" as string]: `${W}px` }} data-spread={spread || undefined} data-flipped={flipped || undefined}>
      <header className="dk-head">
        <a className="dk-brand" href="#" aria-label="Henil Gajjar, back to the first card" onClick={(e) => (e.preventDefault(), jump(0))}>
          <Mark size={26} />
          <Wordmark className="dk-word-sm" />
        </a>
        <nav className="dk-head-r">
          <a href={profile.resume} target="_blank" rel="noreferrer">
            Résumé
          </a>
          <a href={`mailto:${profile.email}`}>Email</a>
        </nav>
      </header>

      <div className="dk-table" aria-hidden="true" />

      <section className="dk-deck" aria-roledescription="deck" aria-label="Henil's work, one card at a time">
        {CARDS.map((card, i) => {
          const p = (i - index + N) % N;
          return (
            <Card
              key={card.id}
              card={card}
              i={i}
              p={p}
              W={W}
              H={H}
              vw={vw}
              vh={vh}
              spread={spread}
              pose={spread ? spreadPose(i) : STACK[Math.min(p, 3)]}
              flipped={flipped && p === 0 && !spread}
              move={moves[card.id]}
              dealt={dealt}
              reduced={reduced}
              onThrow={next}
              onTap={() => (spread ? jump(i) : setFlipped((f) => !f))}
              onHover={(on) => setHover((h) => (on ? i : h === i ? -1 : h))}
              onSettled={settled}
            />
          );
        })}
      </section>

      <p className="dk-pick" aria-hidden={!spread}>
        Pick a card
      </p>

      <nav className="dk-bar" aria-label="Deck controls">
        <button className="dk-btn dk-arrow" onClick={prev} aria-label="Previous card">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M10 3L5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
        <div className="dk-now">
          <span className="dk-ticks" aria-hidden="true">
            {CARDS.map((c, i) => (
              <i key={c.id} data-on={i === index || undefined} />
            ))}
          </span>
          <span className="dk-now-t">
            <b className="dk-mono">{pad(index + 1)}</b> {cardTitle(top)}
          </span>
        </div>
        <button className="dk-btn dk-arrow" onClick={() => next()} aria-label="Next card">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M6 3l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
        <button
          className="dk-btn dk-spread"
          aria-pressed={spread}
          onClick={() => {
            setSpread((s) => !s);
            setFlipped(false);
            setHover(-1);
          }}
        >
          <svg viewBox="0 0 18 16" aria-hidden="true">
            <rect x="1.5" y="3" width="6" height="9" rx="1.2" transform="rotate(-14 4.5 12)" fill="none" stroke="currentColor" strokeWidth="1.3" />
            <rect x="6" y="2.5" width="6" height="9" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
            <rect x="10.5" y="3" width="6" height="9" rx="1.2" transform="rotate(14 13.5 12)" fill="none" stroke="currentColor" strokeWidth="1.3" />
          </svg>
          <span>{spread ? "Stack" : "Spread"}</span>
          <kbd>S</kbd>
        </button>
      </nav>

      <p className="dk-hint">
        <span className="dk-hint-fine">Drag, scroll or use the arrow keys. Enter flips.</span>
        <span className="dk-hint-touch">Swipe to deal. Tap to flip.</span>
      </p>

      <p className="dk-sr" aria-live="polite">
        {spread ? "Spread out, pick a card" : `Card ${index + 1} of ${N}: ${cardTitle(top)}${flipped ? ", back" : ""}`}
      </p>

      <Spec />
    </main>
  );
}

type CardProps = {
  card: (typeof CARDS)[number];
  i: number;
  p: number;
  W: number;
  H: number;
  vw: number;
  vh: number;
  spread: boolean;
  pose: Pose;
  flipped: boolean;
  move?: Move;
  dealt: boolean;
  reduced: boolean;
  onThrow: (ux: number, uy: number) => void;
  onTap: () => void;
  onHover: (on: boolean) => void;
  onSettled: (id: string, n: number) => void;
};

function Card({ card, i, p, W, H, vw, vh, spread, pose, flipped, move, dealt, reduced, onThrow, onTap, onHover, onSettled }: CardProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-700, 0, 700], [-26, 0, 26]);
  const controls = useDragControls();
  const tilt = useRef<HTMLDivElement>(null);
  const dragged = useRef(false);
  const down = useRef({ x: 0, y: 0 });
  const running = useRef<AnimationPlaybackControls[]>([]);
  const isTop = p === 0 && !spread;
  const far = Math.max(vw, vh) * 0.75 + W;

  const stop = () => {
    running.current.forEach((a) => a.stop());
    running.current = [];
  };

  // throws and returns, driven by the deck's move for this card
  useLayoutEffect(() => {
    if (!move) return;
    stop();
    const id = card.id;
    const n = move.n;
    if (reduced) {
      x.set(0);
      y.set(0);
      onSettled(id, n);
      return;
    }
    if (move.type === "out") {
      const tx = x.get() + move.ux * far;
      const ty = y.get() + move.uy * far;
      const a = animate(x, tx, FLING);
      const b = animate(y, ty, FLING);
      running.current = [a, b];
      a.then(() => {
        onSettled(id, n);
        // tucked under the deck: slide back to the stack from the side it left by
        running.current = [animate(x, 0, SPRING_TUCK), animate(y, 0, SPRING_TUCK)];
      });
    } else {
      x.set(move.ux * far);
      y.set(-H * 0.08);
      const a = animate(x, 0, { ...SPRING_DEAL, stiffness: 300 });
      running.current = [a, animate(y, 0, SPRING_DEAL)];
      a.then(() => onSettled(id, n));
    }
    // move.n is the trigger; the rest is read at that moment on purpose
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [move?.n]);

  // a card that stops being the top one (a jump, a spread) settles back onto the stack
  useEffect(() => {
    if (p === 0 || move) return;
    if (x.get() === 0 && y.get() === 0) return;
    running.current = [animate(x, 0, SPRING_TUCK), animate(y, 0, SPRING_TUCK)];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p, spread]);

  // a one-time nudge on the top card so it reads as something you can move
  useEffect(() => {
    if (i !== 0 || reduced) return;
    const t = setTimeout(() => {
      if (dragged.current) return;
      running.current = [animate(x, [0, -34, 8, 0], { duration: 1.3, ease: "easeInOut" })];
    }, 2100);
    return () => clearTimeout(t);
  }, [i, reduced, x]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info;
    const dist = Math.hypot(offset.x, offset.y);
    const speed = Math.hypot(velocity.x, velocity.y);
    const tiltEl = tilt.current;
    if (tiltEl) tiltEl.dataset.lift = "";
    if (dist > W * 0.42 || (speed > 650 && dist > 24)) {
      const vx = speed > 650 ? velocity.x : offset.x;
      const vy = speed > 650 ? velocity.y : offset.y;
      const m = Math.hypot(vx, vy) || 1;
      onThrow(vx / m, vy / m);
    } else {
      running.current = [animate(x, 0, SPRING_BACK), animate(y, 0, SPRING_BACK)];
    }
  };

  // material light: the specular follows the pointer, the card tilts a few degrees toward it
  const onMove = (e: React.PointerEvent) => {
    const el = tilt.current;
    if (!el || reduced || e.pointerType !== "mouse" || (!isTop && !spread)) return;
    const r = el.getBoundingClientRect();
    const rx = (e.clientX - r.left) / r.width;
    const ry = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${(rx * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${(ry * 100).toFixed(1)}%`);
    el.style.setProperty("--rx", `${((0.5 - ry) * 7).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((rx - 0.5) * 9).toFixed(2)}deg`);
  };
  const onLeave = () => {
    const el = tilt.current;
    if (el) {
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    }
    if (spread) onHover(false);
  };

  const out = move?.type === "out";
  const z = out ? N + 2 : spread ? i + 1 : N - p;
  const delay = !dealt && !reduced ? 0.15 + (N - 1 - p) * 0.07 : spread ? i * 0.022 : 0;
  const title = cardTitle(card);

  return (
    <motion.div
      className="dk-slot"
      data-p={spread ? undefined : Math.min(p, 4)}
      style={{ zIndex: z }}
      initial={reduced ? false : { x: 0, y: vh * 0.5 + H * 0.6, rotate: i % 2 ? 9 : -7, scale: 1 }}
      animate={pose}
      transition={reduced ? { duration: 0 } : { ...SPRING_DEAL, delay }}
    >
      <motion.div
        className="dk-drag"
        style={{ x, y, rotate }}
        drag={isTop}
        dragListener={false}
        dragControls={controls}
        dragMomentum={false}
        onDragStart={() => {
          dragged.current = true;
          if (tilt.current) tilt.current.dataset.lift = "on";
        }}
        onDragEnd={onDragEnd}
        onPointerDown={(e) => {
          dragged.current = false;
          down.current = { x: e.clientX, y: e.clientY };
          if (!isTop || (e.target as Element).closest("a, button")) return;
          stop();
          controls.start(e);
        }}
        onClick={(e) => {
          if (dragged.current || (e.target as Element).closest("a, button")) return;
          if (Math.hypot(e.clientX - down.current.x, e.clientY - down.current.y) > 8) return;
          if (isTop || spread) onTap();
        }}
        onPointerMove={onMove}
        onPointerEnter={() => spread && onHover(true)}
        onPointerLeave={onLeave}
        role={spread ? "button" : "group"}
        tabIndex={spread || isTop ? 0 : -1}
        data-dk-index={spread ? i : undefined}
        inert={!spread && p !== 0}
        aria-label={spread ? `Open card ${i + 1}: ${title}` : `${title}, card ${i + 1} of ${N}. Press Enter to flip.`}
        onFocus={() => spread && onHover(true)}
        onBlur={() => spread && onHover(false)}
      >
        <div className="dk-tilt" ref={tilt}>
          <motion.div
            className="dk-flip"
            inert={spread}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 150, damping: 19, mass: 0.9 }}
          >
            <div className={`dk-face dk-m-${MATERIAL[card.kind]} dk-k-${card.kind}`} inert={flipped}>
              <Front card={card} n={i + 1} />
            </div>
            <div className={`dk-face dk-back dk-m-${MATERIAL[card.kind]} dk-k-${card.kind}`} inert={!flipped}>
              <Back card={card} />
            </div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
