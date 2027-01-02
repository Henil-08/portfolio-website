// The opening: a drop lands and becomes a slab of metal with a terminal on it. It waits there until
// return is pressed, or Run. Then the slab floods the page into a mirror, the name rises in it, and
// the metal tears and pulls back into the letters. Escape skips it without a word.
import type { Drop, Metal, Word } from "@/components/metal/engine";
import { RETURN } from "@/components/metal/key";
import { clamp, mix, smooth } from "@/lib/math";

const COMMAND = 'claude "build me a portfolio website. make no mistakes."';
const REPLIES = ["You're absolutely right!", "Deleting the purple gradients", "Making no mistakes"];
const REPLY_AT = [0.12, 0.55, 0.85];
/** seconds after the key: when the sheet tears, and when it's over */
const TEAR = 2.35;
const END = 3.75;
/** when each letter lands: quick, a little uneven, and a breath before the last sentence */
const AT = (() => {
  let t = 1;
  return [...COMMAND].map((_, i) => (t += COMMAND.slice(0, i).endsWith(". ") ? 0.55 : 0.026 + 0.026 * Math.abs(Math.sin(i * 7.3))));
})();
const TYPED = AT[AT.length - 1];

const ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${RETURN}"/></svg>`;

type Options = { M: Metal; hero: Word; pair: Drop[]; tail: Drop[]; signal: AbortSignal; onDone: () => void };

/** Returns the step to call every frame: true once it's over. */
export function opening({ M, hero, pair, tail, signal, onDone }: Options) {
  const root = document.documentElement;
  const wide = innerWidth > 820;
  const touch = !wide || matchMedia("(pointer:coarse)").matches;
  const jots = hero.letters.filter((l) => l.ch === "j");

  const term = document.createElement("div");
  term.className = "term";
  term.innerHTML = `<div class="dots" aria-hidden="true"><i></i><i></i><i></i></div>
    <p class="dim">henil ~/portfolio</p>
    <p aria-hidden="true">$ <span></span><span class="cur"></span></p>
    <div class="out">${REPLIES.map((l) => `<p>${l}</p>`).join("")}</div>
    <div class="bar"><span>${touch ? "Tap to run" : `Press <kbd>return ${ICON}</kbd> to run`}</span><button class="key" type="button">Run ${ICON}</button></div>`;
  document.body.append(term);
  const command = term.querySelector<HTMLElement>("p span")!;
  const bar = term.querySelector<HTMLElement>(".bar")!;
  const key = term.querySelector<HTMLButtonElement>(".key")!;
  const replies = [...term.querySelectorAll(".out p")];

  let t0 = 0;
  let runAt = 0;
  let ready = false;
  let want: "" | "run" | "skip" = "";
  let landed = false;
  let over = false;
  let shown = 0;
  let nudge = 0;
  let revealed = false;
  let down = 0; // held?
  let hover = 0;
  let press = 0; // how far it has sunk, on a spring
  let pressing = 0;
  let glow = 0;
  let tears: number[][] | null = null;
  const big: Drop = { x: -500, y: -500, r: 0, vx: 0, vy: 0 };
  M.drops.push(big);

  // ---- the key: down when it's held, runs when it's let go
  const middle = (): [number, number] => {
    const r = key.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  const hold = () => {
    if (runAt || !ready || down) return;
    down = 1;
    key.classList.add("down");
    bar.classList.add("down");
    M.hit(...middle(), 110, 0.7);
  };
  const release = (go: boolean) => {
    if (!down) return;
    down = 0;
    key.classList.remove("down");
    bar.classList.remove("down");
    if (go) setTimeout(() => (want ||= "run"), 60);
  };
  key.onpointerdown = (e) => {
    key.setPointerCapture(e.pointerId);
    hold();
  };
  key.onpointerup = (e) => {
    const r = key.getBoundingClientRect();
    release(e.clientX > r.left - 12 && e.clientX < r.right + 12 && e.clientY > r.top - 12 && e.clientY < r.bottom + 12);
  };
  key.onpointercancel = () => release(false);
  key.onpointerenter = () => (hover = 1);
  key.onpointerleave = () => (hover = 0);
  // assistive tech clicks without a pointer
  key.onclick = (e) => {
    if (e.detail === 0 && !runAt && ready) {
      hold();
      release(true);
    }
  };
  const keys = new AbortController();
  signal.addEventListener("abort", () => {
    keys.abort();
    term.remove();
  });
  addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") want = "skip";
      if (e.key !== "Enter") return;
      e.preventDefault();
      if (!e.repeat) hold();
    },
    { signal: keys.signal },
  );
  addEventListener("keyup", (e) => e.key === "Enter" && release(true), { signal: keys.signal });
  root.classList.add("dip");

  const reveal = () => {
    if (revealed) return;
    revealed = true;
    for (const l of hero.letters) l.grow = 1;
    root.classList.remove("pre");
  };
  const finish = () => {
    over = true;
    M.drops.splice(M.drops.indexOf(big), 1);
    M.sheet = null;
    reveal();
    root.classList.remove("dip");
    term.remove();
    keys.abort();
    onDone();
    return true;
  };

  return function step(t: number, dt: number) {
    if (over) return true;
    if (!t0) t0 = t;
    const a = t - t0;
    const W = innerWidth;
    const H = innerHeight;
    const cx = W / 2;
    const cy = H / 2;
    const r0 = M.em * 0.3;
    const fall = 0.4;
    const pw = (term.offsetWidth || Math.min(740, W - 32)) / 2 - (wide ? 26 : 51);
    const ph = (term.offsetHeight || (wide ? 460 : 440)) / 2 - 22;

    // a drop falls
    if (a < fall && want !== "skip") {
      const u = a / fall;
      Object.assign(big, { x: cx, y: -r0 * 1.5 + (cy + r0 * 1.5) * u * u + M.sy, vy: 1500 * u, r: r0 });
      return false;
    }
    if (!landed) {
      landed = true;
      M.hit(cx, cy, M.em * 0.4, 2.2);
    }
    big.r = 0;

    // it types, then waits for as long as it takes
    if (a > 0.8) term.classList.add("on");
    const typed = AT.filter((x) => x <= a).length;
    if (!runAt && typed > shown) {
      shown = typed;
      command.textContent = COMMAND.slice(0, shown);
      const c = command.getBoundingClientRect();
      M.hit(c.right, c.top + c.height / 2, 26, 0.35);
      if (shown === COMMAND.length) {
        ready = true;
        bar.classList.add("on");
        nudge = t + 3;
      }
    }
    // a small ripple now and then: press me
    if (ready && !runAt && !down && t > nudge) {
      nudge = t + 4;
      M.hit(...middle(), 100, 0.3);
    }
    if (want && !runAt) {
      runAt = want === "skip" ? t - 1.14 : t;
      bar.classList.remove("on");
      bar.classList.add("gone");
      if (want === "skip") term.classList.add("off");
    }
    let q = runAt ? t - runAt : -1;
    if (want === "skip" && q > 1.85 && q < TEAR) {
      runAt = t - TEAR;
      q = TEAR;
    }
    if (q > END) return finish();
    replies.forEach((e, i) => e.classList.toggle("on", q > REPLY_AT[i]));
    if (q > 1.24) term.classList.add("off");

    pressing += ((down - press) * 520 - pressing * 24) * dt;
    press += pressing * dt;
    glow += (hover - glow) * (1 - Math.exp(-dt * 10));

    // the slab draws in a little, lets go, then tears
    const b = clamp((q - TEAR) / 1.15);
    const back = b * b * (3 - 2 * b);
    const born = Math.min(1, (a - fall) / 0.6);
    const flood = clamp((q - 1.26) / 0.62) ** 2.4;
    const dip = Math.sin(clamp((q - 1.1) / 0.3) * Math.PI) * 0.05;
    if (!tears) {
      const solid = hero.letters.filter((l) => !l.space);
      const under = hero.r.y + hero.r.h;
      tears = [];
      for (let i = 0; i < 9; i++)
        tears.push([(W * ((i % 5) + 0.5 + (Math.random() - 0.5) * 0.5)) / 5 + (i > 4 ? W * 0.1 : 0), i > 4 ? H * 0.93 : under + H * 0.13 + Math.random() * H * 0.08, Math.random() * 0.2, 0.26]);
      for (let i = 0; i < 7; i++) {
        const l = solid[Math.min(solid.length - 1, Math.floor(((i + 0.6) * solid.length) / 7))];
        tears.push([l.x + l.w * hero.em, i % 2 ? hero.r.y - H * 0.02 : l.y + hero.em * 0.24, 0.12 + Math.random() * 0.25, 0.15]);
      }
    }
    const holes = new Float32Array(48);
    tears.forEach(([x, y, wait, share], i) => {
      const z = clamp((q - TEAR - wait) / 0.95);
      holes.set([x, y, z > 0 ? Math.max(W, H) * share * (1 - (1 - z) ** 2.2) : 0], i * 3);
    });
    const bw = mix(pw * (1 - dip), W / 2 + 220, flood);
    const bh = mix(ph * (1 - dip), H / 2 + 220, flood);
    const barOn = smooth(TYPED, TYPED + 0.4, a) * (1 - smooth(0.02, 0.3, q));
    const kr = key.getBoundingClientRect();
    const br = bar.getBoundingClientRect();
    M.sheet = {
      x: cx,
      y: cy,
      r: mix(r0, Math.hypot(pw, ph * 1.12) + 120, 1 - (1 - born) ** 2.6) + flood * Math.hypot(W, H),
      box: [mix(cx, hero.r.x + hero.r.w / 2, back), mix(cy, hero.r.y + hero.r.h / 2, back), mix(bw, hero.r.w / 2 - 40, back), mix(bh, hero.r.h / 2 - 50, back)],
      holes,
      er: 150 * smooth(TEAR + 0.45, END - 0.05, q),
      t: a,
      emb: 1.15 * smooth(1.8, 2.2, q),
      dk: 1 - smooth(1.3, 1.8, q),
      key:
        barOn > 0.02 && kr.width
          ? { x: kr.left + kr.width / 2, y: kr.top + kr.height / 2, w: (kr.width / 2) * barOn * (1 + 0.02 * glow), h: (kr.height / 2) * barOn * (1 + 0.03 * glow), press: Math.max(0, press), hover: glow }
          : null,
      bar: br.width ? { x: br.left + br.width / 2, y: br.top + br.height / 2, w: br.width / 2, h: br.height / 2, on: barOn } : null,
    };
    if (q > 1.86) reveal();
    // the two drops are born out of the last of the sheet
    if (q > TEAR + 0.5) {
      pair.forEach((d, k) => {
        const dot = jots[k].dot!;
        Object.assign(d, { x: dot.x, y: dot.y, vx: 0, vy: 0 });
        d.r += (dot.r - d.r) * (1 - Math.exp(-dt * 9));
      });
      tail.forEach((d, k) => Object.assign(d, { x: pair[k >> 1].x, y: pair[k >> 1].y }));
    }
    return false;
  };
}
