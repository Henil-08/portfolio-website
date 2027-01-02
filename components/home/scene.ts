// The home page, choreographed. The metal draws; this says where everything goes on each frame:
// the two drops (the dots of the j's in Gajjar) that leave the name and become whatever is needed,
// the GitHub number, the story, which follows the scroll, and the project that is open in the list.
import { createMetal, type Drop, type Letter, type Metal, type Rect, type Word } from "@/components/metal/engine";
import { sideBySide, slab } from "@/components/metal/rig";
import { anySetting } from "@/lib/loose";
import { clamp, mix, smooth } from "@/lib/math";
import { opening } from "./opening";

const $ = (id: string) => document.getElementById(id)!;
const pageRect = (e: Element): Rect => {
  const r = e.getBoundingClientRect();
  return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height };
};
/** The middle of a letter. */
const middle = (l: Letter, g: Word): [number, number] => [l.x + (l.w * g.em) / 2, l.y - g.em * 0.27];
const drop = (): Drop => ({ x: -500, y: -500, r: 0, vx: 0, vy: 0 });
const drops = (n: number) => Array.from({ length: n }, drop);
const rgb = (a: number[], b: number[], u: number) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], u)))})`;
const follow = (dt: number, speed: number) => 1 - Math.exp(-dt * speed);

type Place = { x: number; y: number; o: number };
type Phrase = { word: string; part: number; metal: boolean; el: HTMLElement; at: Place[]; w: number; h: number };
type Bead = Drop & { hx: number; hy: number; k: number; phase: number; full: number };

/** A section with a step of its own. It runs on every frame and says where it wants the two drops,
 *  or null when it isn't the one on screen. */
export type More = (M: Metal) => (dt: number, t: number) => [number, number, number][] | null;

/** Runs until `signal` aborts. Resolves once the page is alive (or can't be: then letters stay plain). */
export async function start(signal: AbortSignal, sections: More[]) {
  const root = document.documentElement;
  const wide = innerWidth > 820;
  const name = $("name");
  name.dataset.metal = wide ? "Henil Gajjar" : "Henil/Gajjar";

  const M = await createMetal({ hero: name, signal, onStep: step });
  if (signal.aborted) return;
  if (!M) {
    root.classList.add("nometal");
    root.classList.remove("pre");
    return;
  }
  const wordIn = (id: string) => M.words.find((g) => g.el.id === id);
  const hero = wordIn("name")!;
  const missing = wordIn("w1")!;
  const broken = wordIn("w2")!;
  const works = wordIn("w3")!;
  const num = wordIn("num");
  const jots = hero.letters.filter((l) => l.ch === "j");
  for (const l of [...jots, ...missing.letters]) if (l.dot) l.dot.free = true;
  for (const g of [missing, broken, works]) for (const l of g.letters) l.grow = 0;

  const pair = drops(2); // the two drops
  const tail = drops(4); // what trails behind them
  const carry = drops(7); // metal on its way from one word to the next
  const bits = drops(11); // crumbs of the broken word
  const pour = num ? drops(10) : []; // from the busy months into the number
  const spots = wide
    ? [[0.16, -0.04, 0.036], [0.3, -0.1, 0.022], [0.503, -0.1, 0.05], [0.9, -0.03, 0.03], [0.07, 1.02, 0.036], [0.93, 0.98, 0.022]]
    : [[0.2, -0.13, 0.05], [0.9, -0.07, 0.04]];
  const beads: Bead[] = spots.map(([hx, hy, k], i) => ({ ...drop(), hx, hy, k, phase: i * 2.1, full: 0 }));
  M.drops = [...pair, ...tail, ...beads, ...carry, ...bits, ...pour];
  const steps = sections.map((begin) => begin(M));
  for (const l of num?.letters ?? []) Object.assign(l, { grow: 0, dur: 0.5 });

  // ---- the story's words, and where each one rests in the three parts
  const pin = $("pin");
  const dark = $("dark");
  const live = $("live");
  const plans = $("plans");
  const spell = (word: string, settings: string[]) => {
    const o = document.createElement("span");
    [...word].forEach((c, i) => {
      const s = document.createElement("span");
      s.textContent = c;
      s.style.fontVariationSettings = settings[i];
      o.append(s);
    });
    return o;
  };
  const say: [string, number, boolean?][] = [["I", 0], ["build", 0], ["what's", 0], ["missing,", 0, true], ["fix", 1], ["what's", 1], ["broken,", 1, true], ["and", 2], ["ship", 2], ["what", 2], ["works.", 2, true]];
  const settings = say.map(([word]) => [...word].map(anySetting));
  const phrases: Phrase[] = say.map(([word, part, metal = false], k) => {
    const el = spell(word, settings[k]);
    live.append(el);
    return { word, part, metal, el, at: [], w: 0, h: 0 };
  });
  // three hidden layouts of the sentence, only there to be measured
  const layouts = [0, 1, 2].map((i) => {
    const scene = document.createElement("div");
    scene.innerHTML = `<div class="up"><p></p></div><div class="dn"><p></p></div>`;
    const [up, dn] = scene.querySelectorAll("p");
    const groups = [0, 1, 2].map((c) => {
      const e = document.createElement("span");
      e.className = "cl";
      (c <= i ? up : dn).append(e, " ");
      return e;
    });
    plans.append(scene);
    return phrases.map((q, k) => {
      if (q.metal && q.part === i) return null;
      const e = spell(q.word, settings[k]);
      groups[q.part].append(e, " ");
      return e;
    });
  });
  const measure = () => {
    const o = pin.getBoundingClientRect();
    for (const q of phrases) {
      q.w = q.el.offsetWidth;
      q.h = q.el.offsetHeight;
    }
    layouts.forEach((spans, i) =>
      phrases.forEach((q, k) => {
        const r = spans[k]?.getBoundingClientRect();
        q.at[i] = r ? { x: r.left - o.left, y: r.top - o.top, o: 1 } : { x: o.width / 2 - q.w / 2, y: o.height / 2 - q.h / 2, o: 0 };
      }),
    );
  };

  const nav = $("nav");
  const tabs = [...nav.querySelectorAll("a")];
  let button: HTMLElement | null = null;
  for (const b of document.querySelectorAll<HTMLElement>(".btn")) {
    const on = () => (button = b);
    const off = () => (button = null);
    b.addEventListener("pointerenter", on, { signal });
    b.addEventListener("focus", on, { signal });
    b.addEventListener("pointerleave", off, { signal });
    b.addEventListener("blur", off, { signal });
  }

  let progress = -1; // through the story
  let glide: number | null = null;
  let near = false; // the story is what's on screen
  let shown = 0; // seconds since the GitHub number came into view
  let arrived = 0; // seconds since the page came alive

  // ---- the story: what's missing gets filled, what's broken heals, what works stands still
  function story(dt: number) {
    const st = $("story").getBoundingClientRect();
    const W = innerWidth;
    const H = innerHeight;
    near = st.top < H * 0.5 && st.bottom > H * 0.5;
    const raw = -st.top / (st.height - H);
    glide = glide === null || M!.still || Math.abs(raw - glide) > 0.5 ? raw : glide + (raw - glide) * follow(dt, 10);
    const p = (progress = glide);
    M!.pinned = raw > 0 && raw < 1;
    if (st.top > H * 1.5 || st.bottom < 0) {
      nav.style.background = "";
      for (const e of tabs) e.style.color = "";
      return;
    }

    // the dark opens from the middle and closes again, and each word changes colour as its edge passes
    const rad = (Math.hypot(W, H) / 2 + 40) * (M!.still ? +(p > 0.37 && p < 0.69) : smooth(0.29, 0.43, p) * (1 - smooth(0.62, 0.76, p)));
    dark.style.clipPath = `circle(${rad.toFixed(1)}px at 50% 50%)`;
    const ink = (e: HTMLElement, x: number, y: number, now: number) => {
      const inDark = smooth(-26, 26, rad - Math.hypot(x - W / 2, y - H / 2));
      const onWhite = [205, 207, 212].map((v, i) => mix(v, [23, 24, 27][i], now));
      const onDark = [84, 87, 96].map((v) => mix(v, 255, now));
      e.style.color = rgb(onWhite, onDark, inDark);
    };
    nav.style.background = near ? "transparent" : "";
    for (const e of tabs) {
      if (!near) {
        e.style.color = "";
        continue;
      }
      const r = e.getBoundingClientRect();
      ink(e, r.x + r.width / 2, r.y + r.height / 2, 1);
    }

    if (phrases[0].at.length) {
      const A = M!.still ? +(p > 0.37) : smooth(0.27, 0.41, p);
      const B = M!.still ? +(p > 0.69) : smooth(0.6, 0.74, p);
      phrases.forEach((q, k) => {
        const [a, b, c] = q.at;
        const now = q.part === 0 ? 1 - A : q.part === 1 ? A * (1 - B) : B;
        let x: number;
        let y: number;
        let o: number;
        if (q.metal) {
          // a phrase moves as one piece; its key word is the metal while it's on, so it only fades where it stands
          const [f, g, u] = q.part === 0 ? ([b, c, B] as const) : q.part === 1 ? (B > 0 ? ([c, c, 0] as const) : ([a, a, 0] as const)) : ([a, b, A] as const);
          x = mix(f.x, g.x, u);
          y = mix(f.y, g.y, u);
          if (q.part < 2 && !(q.part === 1 && !B)) {
            const before = phrases[k - 1] as Phrase & Place;
            const [, e, h] = before.at;
            x += before.x - (q.part === 0 ? mix(e.x, h.x, B) : h.x);
            y += before.y - (q.part === 0 ? mix(e.y, h.y, B) : h.y);
          }
          o = q.part === 0 ? smooth(0.55, 1, A) : q.part === 1 ? (B > 0 ? smooth(0.55, 1, B) : 1 - smooth(0, 0.18, A)) : 1 - smooth(0, 0.18, B);
        } else {
          x = mix(mix(a.x, b.x, A), c.x, B);
          y = mix(mix(a.y, b.y, A), c.y, B);
          const u = q.part === 1 ? A : q.part === 2 ? B : 0;
          o = 1 - 0.75 * Math.sin(Math.PI * u) ** 2;
        }
        Object.assign(q, { x, y });
        q.el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
        q.el.style.opacity = String(o);
        ink(q.el, x + q.w / 2, y + q.h / 2, now);
      });
    }

    for (const g of [missing, broken, works]) {
      g.r = pageRect(g.el);
      M!.layout(g);
    }
    const leave = 1 - smooth(0.27, 0.36, p);
    const fill = smooth(0.05, 0.17, p);
    for (const l of missing.letters) l.grow = (l.ch === "i" ? fill : smooth(-0.13, -0.01, p)) * leave;
    const cracked = 1 - smooth(0.46, 0.6, p);
    const there = smooth(0.34, 0.43, p) * (1 - smooth(0.62, 0.7, p));
    broken.letters.forEach((l, i) => {
      l.oy = [-0.09, 0.13, -0.15, 0.08, -0.07, 0.15][i] * cracked;
      l.grow = there * (1 - cracked * [0.24, 0.2, 0.15, 0.22, 0.2, 0.2][i]);
    });
    for (const l of works.letters) l.grow = smooth(0.68, 0.78, p);

    // between words the metal travels as drops
    const travel = (A: Word, B: Word, u: number) =>
      carry.forEach((d, i) => {
        const from = A.letters[Math.min(A.letters.length - 1, i)];
        const to = B.letters[Math.min(B.letters.length - 1, Math.floor((i * B.letters.length) / carry.length))];
        const v = clamp(u * 1.35 - i * 0.05);
        const e = v * v * (3 - 2 * v);
        const [x0, y0] = middle(from, A);
        const [x1, y1] = middle(to, B);
        d.x = mix(x0, x1, e);
        d.y = mix(y0, y1, e) + Math.sin(e * Math.PI) * A.em * (i % 2 ? 0.3 : -0.22);
        d.r = A.em * 0.13 * Math.sin(Math.PI * v);
      });
    if (p > 0.25 && p < 0.46) travel(missing, broken, (p - 0.26) / 0.18);
    else if (p > 0.6 && p < 0.81) travel(broken, works, (p - 0.61) / 0.18);
    else for (const d of carry) d.r = 0;
    bits.forEach((d, i) => {
      const [x, y] = middle(broken.letters[i % 6], broken);
      const k = cracked * smooth(0.38, 0.46, p);
      const a = i * 2.4;
      d.x = x + Math.cos(a) * broken.em * 0.34 * k;
      d.y = y + Math.sin(a) * broken.em * (Math.sin(a) < 0 ? 0.3 : 0.42 + 0.1 * (i % 3)) * k;
      d.r = broken.em * (0.018 + 0.012 * (i % 4)) * k;
    });
  }

  // ---- the number is poured by the busy months, and melts into a month's own count when you point at it
  const months = [...document.querySelectorAll<HTMLElement>("#months [data-n]")].reverse();
  function github(dt: number) {
    if (!num) return;
    num.r = pageRect(num.el);
    if (M!.still) shown = 9;
    else if (shown || scrollY + innerHeight * 0.7 > num.r.y + num.r.h / 2) shown += dt;
    if (shown) $("months").dataset.on = "";
    const want = num.el.dataset.want ?? "";
    num.letters.forEach((l, i) => {
      const c = want[i];
      const up = c && shown > 0.55 + i * 0.1 ? 1 : 0;
      l.k += ((c || shown < 0.6 ? 1 : 0) - l.k) * (M!.still ? 1 : follow(dt, 11));
      l.grow = M!.still ? up : l.grow + Math.max(-dt * 4, Math.min(dt * 2.2, up - l.grow));
      if (c && c !== (l.cb ?? l.ch) && l.t >= 1) {
        M!.redraw(l, c);
        if (M!.still) l.t = 1;
        else M!.hit(l.x + (l.w * num.em) / 2, l.y - num.em * 0.35 - M!.sy, num.em * 0.16, 0.8);
      }
    });
    M!.layout(num);
    pour.forEach((d, i) => {
      const u = (shown - 0.05 - i * 0.05) / 0.6;
      if (M!.still || u <= 0 || u >= 1 || !months.length) {
        d.r = 0;
        return;
      }
      const r = pageRect(months[i % months.length]);
      const [X, Y] = middle(num.letters[i % num.letters.length], num);
      const e = u * u * (3 - 2 * u);
      const { x, y } = d;
      d.x = mix(r.x + r.w / 2, X, e);
      d.y = mix(r.y + r.h * 0.4, Y, e) - Math.sin(u * Math.PI) * num.em * 0.12;
      const speed = u > 0.1 ? 0.6 / Math.max(dt, 0.004) : 0;
      d.vx = (d.x - x) * speed;
      d.vy = (d.y - y) * speed;
      d.r = num.em * (0.03 + 0.012 * (i % 3)) * Math.sqrt(Math.sin(Math.PI * u));
    });
  }

  // ---- the projects: metal around the open one's picture, which follows its name down the list
  const list = $("projects");
  const pic = $("rows-pic");
  const pourPic = slab(M, 15);
  let listed = false; // the list is what's on screen
  let picY: number | null = null;
  function projects(dt: number, t: number) {
    const all = list.getBoundingClientRect();
    const H = innerHeight;
    listed = all.top < H * 0.5 && all.bottom > H * 0.5;
    const seen = pic.offsetWidth > 0 && all.top < H * 0.6 && all.bottom > H * 0.3;
    if (seen) {
      const row = list.querySelector("[data-on]")!.getBoundingClientRect();
      const top = pic.offsetTop;
      const h = pic.offsetHeight;
      const to = Math.max(0, Math.min(all.height - h - 24, row.top - all.top + row.height / 2 - h / 2) - top);
      picY = picY === null || M!.still ? to : picY + (to - picY) * follow(dt, 9);
      pic.style.transform = `translateY(${picY}px)`;
    }
    pourPic(seen ? $("cover") : null, dt, t);
  }

  // ---- where the two drops belong right now: x, y, radius
  function homes(t: number): [number, number, number][] {
    if (near) {
      const p = progress;
      if (p < 0.33) {
        const f = smooth(0.03, 0.12, p);
        return missing.letters.filter((l) => l.ch === "i").map((l) => [l.dot!.x, l.dot!.y + (1 - f) * missing.em * 0.34, l.dot!.r * (1.25 - 0.25 * f)]);
      }
      if (p < 0.66) {
        const h = smooth(0.46, 0.6, p);
        const first = broken.letters[0];
        const last = broken.letters[5];
        const { em } = broken;
        return [
          [first.x + em * (0.1 - 0.3 * (1 - h)), first.y - em * (0.3 + 0.2 * (1 - h)), em * 0.066 * (1 - h * 0.7)],
          [last.x + last.w * em + em * (-0.1 + 0.32 * (1 - h)), last.y - em * (0.22 + 0.4 * (1 - h)), em * 0.066 * (1 - h * 0.7)],
        ];
      }
      // the full stop
      const l = works.letters[works.letters.length - 1];
      const { em } = works;
      const x = l.x + l.w * em + em * 0.13;
      const y = l.y - em * 0.085;
      const g = smooth(0.76, 0.88, p);
      return [
        [x + em * 0.13 * (1 - g), y - em * 0.2 * (1 - g), em * 0.085],
        [x, y, em * 0.085 * (1 - g * 0.4)],
      ];
    }
    if (listed) {
      // beside the open project's name. A phone has no picture to mark, so there they shrink away
      const r = pageRect(list.querySelector("[data-on]")!);
      return [0, 1].map((i) => [r.x - 46 + i * 26, r.y + r.h / 2, wide ? 7 : 0]);
    }
    if (button?.matches(":hover,:focus-visible")) {
      const r = pageRect(button);
      const y = r.y + r.h / 2;
      return [[r.x + 32, y, 10], [r.x + 64, y, 10]];
    }
    if (scrollY > innerHeight * 0.45) {
      const well = $("well");
      const r = pageRect(well);
      const x = r.x + r.w / 2;
      const y = r.y + r.h / 2;
      if (well.dataset.state === "wait") {
        const q = 15 + 5 * Math.sin(t * 3);
        return [0, Math.PI].map((o) => [x + Math.cos(t * 5.2 + o) * q, y + Math.sin(t * 5.2 + o) * q, 10.5]);
      }
      return [[x - 17, y, 10.5], [x + 17, y, 10.5]];
    }
    return jots.map((l) => [l.dot!.x, l.dot!.y, l.dot!.r]);
  }

  const alive = () => {
    arrived = 1e-3;
    root.classList.remove("pre");
  };
  const intro = root.classList.contains("pre") && !M.still ? opening({ M, hero, pair, tail, signal, onDone: () => (alive(), remember()) }) : null;
  if (!intro) alive();
  const fast = [false, false];

  function step(dt: number, t: number) {
    if (!arrived && !intro!(t, dt)) return;
    story(dt);
    github(dt);
    projects(dt, t);
    const T = steps.map((run) => run(dt, t)).find((at) => at) ?? homes(t);
    if (M!.still) {
      T.forEach(([x, y, r], k) => Object.assign(pair[k], { x, y, r }));
      return;
    }
    arrived += dt;
    // a returning visitor skips the opening: the letters just pour in
    if (!intro) hero.letters.forEach((l, i) => (l.grow = smooth(i * 0.035, i * 0.035 + 0.55, arrived)));

    const sx = M!.pointer.x;
    const sY = M!.pointer.y + M!.sy;
    // Going to sit side by side (a button, the field), they travel as one: same pace, round, nothing trailing.
    // At a pace of their own they run into each other on the way, stick, and come apart again.
    const calm = sideBySide(T);
    pair.forEach((d, k) => {
      const [hx, hy, r] = T[k];
      d.calm = calm;
      let tx = hx;
      let ty = hy;
      if (d.x < -400) Object.assign(d, { x: tx, y: ty });
      // on the first screen they lean towards the pointer
      const away = Math.hypot(sx - tx, sY - ty);
      if (away < 440 && !button && !near && scrollY < innerHeight * 0.6 && document.activeElement?.tagName !== "TEXTAREA") {
        const pull = Math.min(1, (r * 0.8) / away) * 0.4 * (1 - away / 440);
        tx += (sx - tx) * pull;
        ty += (sY - ty) * pull;
      }
      const s = near ? 260 : calm ? 150 : k ? 120 : 165;
      const c = near ? 26 : calm ? 21 : (k ? 13.5 : 15.5) * (listed ? 1.4 : 1);
      d.vx += ((tx - d.x) * s - d.vx * c) * dt;
      d.vy += ((ty - d.y) * s - d.vy * c) * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.r += (r - d.r) * follow(dt, 7);
      for (const j of [0, 1]) {
        const q = tail[k * 2 + j];
        const lead = j ? tail[k * 2] : d;
        const { x, y } = q;
        q.x += (lead.x - q.x) * follow(dt, j ? 13 : 17);
        q.y += (lead.y - q.y) * follow(dt, j ? 13 : 17);
        q.vx = ((q.x - x) / dt) * 0.5;
        q.vy = ((q.y - y) / dt) * 0.5;
        q.r = calm ? q.r * (1 - follow(dt, 30)) : d.r * (j ? 0.5 : 0.72) * Math.min(1, Math.hypot(q.x - d.x, q.y - d.y) / (d.r * 0.8));
      }
      const v = Math.hypot(d.vx, d.vy);
      if (fast[k] && v < 500 && Math.hypot(tx - d.x, ty - d.y) < d.r) M!.hit(d.x, d.y - M!.sy, d.r * 1.6, 0.3);
      fast[k] = v > 520;
    });
    for (const b of beads) {
      const hx = b.hx * innerWidth + Math.sin(t * 0.27 + b.phase) * 16;
      const hy = hero.r.y + b.hy * hero.r.h + Math.cos(t * 0.33 + b.phase) * 9;
      b.vx += ((hx - b.x) * 4.2 - b.vx * 2.7) * dt;
      b.vy += ((hy - b.y) * 4.2 - b.vy * 2.7) * dt;
      const dx = sx - b.x;
      const dy = sY - b.y;
      const l = Math.hypot(dx, dy);
      if (l < 240 && l > 1) {
        b.vx += (dx / l) * (240 - l) * 7 * dt;
        b.vy += (dy / l) * (240 - l) * 7 * dt;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.r += (b.full - b.r) * follow(dt, 3);
    }
  }

  M.onSize = () => {
    measure();
    for (const b of beads) {
      b.full = b.k * M.em;
      if (M.still) Object.assign(b, { x: b.hx * innerWidth, y: hero.r.y + b.hy * hero.r.h, r: b.full });
      else if (b.x < -400) Object.assign(b, { x: innerWidth / 2, y: hero.r.y + hero.r.h / 2 });
    }
  };
  M.onPress = (x, y, g) => {
    if (g !== hero) return;
    for (const b of beads) {
      const a = Math.random() * 6.28;
      const s = 600 + Math.random() * 800;
      Object.assign(b, { x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s });
    }
  };
  document.fonts.ready.then(() => !signal.aborted && measure());
  signal.addEventListener("abort", () => {
    live.textContent = "";
    plans.textContent = "";
  });
  M.start();
}

function remember() {
  try {
    localStorage.setItem("hg-opened", "1");
  } catch {}
}
