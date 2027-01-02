"use client";

// B: the apps float in a pool of mercury, which is so heavy that nearly everything does. Point at one and it
// straightens; pick it up, throw it, and it splashes. Waves are a row of springs, and the pool's edge is theirs.
import { useEffect } from "react";
import type { Drop } from "@/components/metal/engine";
import { rig, twoDrops } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import Loose from "@/components/site/Loose";
import { clamp } from "@/lib/math";
import { apps, LEAN, TITLE } from "./apps";

const COLUMNS = 90;
const GRAVITY = 2300;
/** how much of an icon is under the surface at rest */
const SUNK = 0.22;
const NO_HOLES = new Float32Array(48);
const drops = (n: number): Drop[] => Array.from({ length: n }, () => ({ x: -500, y: -500, r: 0, vx: 0, vy: 0 }));

export default function Pool() {
  useEffect(
    () =>
      rig((M) => {
        const pool = document.querySelector<HTMLElement>(".pl")!;
        const stop = document.querySelector<HTMLElement>(".ap-stop")!;
        const all = [...pool.querySelectorAll<HTMLElement>("button")].map((el, i) => ({
          el,
          icon: el.querySelector("img")!,
          name: el.querySelector("span")!,
          lean: (LEAN[i] * 2.4 * Math.PI) / 180,
          x: 0,
          y: -9999,
          vx: 0,
          vy: 0,
          a: 0,
          va: 0,
          wet: false,
          held: false,
          over: false,
        }));
        const h = new Float32Array(COLUMNS);
        const v = new Float32Array(COLUMNS);
        const edge = drops(COLUMNS * 2 - 1); // two to a column, or the surface looks beaded
        const spray = drops(26);
        M.drops.push(...edge, ...spray);
        const pair = twoDrops(M);
        let next = 0;
        let since = 0;
        const hand = { x: 0, y: 0 };
        let px = -999;
        for (const b of all) {
          b.el.onpointerdown = (e) => {
            b.el.setPointerCapture(e.pointerId);
            b.held = true;
            Object.assign(hand, { x: e.clientX, y: e.clientY });
          };
          b.el.onpointermove = (e) => Object.assign(hand, { x: e.clientX, y: e.clientY });
          b.el.onpointerup = b.el.onpointercancel = () => (b.held = false);
          b.el.onpointerenter = () => (b.over = true);
          b.el.onpointerleave = () => (b.over = false);
          b.el.onclick = (e) => {
            // from the keyboard
            if (e.detail === 0) b.vy = -900;
          };
        }
        const splash = (x: number, y: number, speed: number) => {
          const n = Math.min(7, Math.floor(speed / 190));
          for (let i = 0; i < n; i++) {
            const d = spray[next++ % spray.length];
            const s = (Math.random() - 0.5) * 2;
            Object.assign(d, { x: x + s * 50, y: y - 8 + M.sy, vx: s * speed * 0.42, vy: -speed * (0.35 + Math.random() * 0.4), r: 4 + Math.random() * 9 });
          }
        };
        return (frame, t) => {
          const box = pool.getBoundingClientRect();
          const W = innerWidth;
          if (box.bottom < -100 || box.top > innerHeight + 100) {
            M.sheet = null;
            return;
          }
          const size = Math.min(140, W / (W > 820 ? 9.6 : 8));
          const level = box.top + box.height * 0.47;
          const wide = W / (COLUMNS - 1);
          const col = (x: number) => Math.max(1, Math.min(COLUMNS - 2, Math.round(x / wide)));
          if (since || box.top < innerHeight * 0.55) since += frame;
          const dt = Math.min(frame, 0.025) / 2;
          const home = (i: number) => W / 2 + (i - 3) * Math.min(size * 1.42, (W - size * 1.2) / 6);
          for (let pass = 0; pass < 2 && !M.still; pass++) {
            for (let i = 1; i < COLUMNS - 1; i++) v[i] += (2600 * (h[i - 1] + h[i + 1] - 2 * h[i]) - 16 * h[i] - v[i] * 1.15) * dt;
            for (let i = 1; i < COLUMNS - 1; i++) h[i] = Math.max(-90, Math.min(90, h[i] + v[i] * dt));
            h[0] = h[1];
            h[COLUMNS - 1] = h[COLUMNS - 2];
            all.forEach((b, i) => {
              if (since < 0.1 + i * 0.13) return;
              if (b.y < -9000) Object.assign(b, { x: home(i), y: -size, vy: 300, a: b.lean * 4 });
              const c = col(b.x);
              const top = level + h[c];
              const under = clamp((b.y + size / 2 - top) / size);
              if (b.held) {
                b.vx += ((hand.x - b.x) * 260 - b.vx * 24) * dt;
                b.vy += ((hand.y - b.y) * 260 - b.vy * 24) * dt;
              } else {
                b.vy += (GRAVITY * (1 - under / SUNK) - b.vy * under * 7.5) * dt;
                b.vx += ((home(i) - b.x) * (under ? 5 : 0) - b.vx * under * 2.2) * dt;
              }
              if (under > 0 !== b.wet) {
                b.wet = under > 0;
                if (Math.abs(b.vy) > 260) splash(b.x, top, Math.min(1500, Math.abs(b.vy)));
              }
              // it pushes the metal where it goes in, and pulls it where it comes out
              if (under > 0 && under < 1) for (let k = -2; k <= 2; k++) v[Math.max(1, Math.min(COLUMNS - 2, c + k))] += b.vy * 1.9 * dt * (1 - Math.abs(k) * 0.25);
              const slope = Math.atan2(h[c + 1] - h[c - 1], wide * 2);
              const to = b.held ? clamp(Math.abs(b.vx) / 2600) * Math.sign(b.vx) * 0.5 : slope * 0.9 + (b.over ? 0 : b.lean + Math.sin(t * 0.9 + i * 1.7) * 0.035);
              const firm = b.held ? 1 : 0.08 + under;
              b.va += ((to - b.a) * 90 * firm - b.va * 8 * firm) * dt;
              b.a += b.va * dt;
              b.x += b.vx * dt;
              b.y += b.vy * dt;
              if (b.x < size / 2 || b.x > W - size / 2) {
                b.x = Math.max(size / 2, Math.min(W - size / 2, b.x));
                b.vx *= -0.5;
              }
              for (const o of all) {
                if (o === b || o.y < -9000) continue;
                const dx = b.x - o.x;
                const dy = b.y - o.y;
                const gap = Math.hypot(dx, dy) || 1;
                const push = size * 1.08 - gap;
                if (push <= 0) continue;
                const k = b.held ? 0 : push * 130 * dt;
                b.vx += (dx / gap) * k * 2;
                b.vy += (dy / gap) * k;
              }
            });
            for (const d of spray) {
              if (!d.r) continue;
              d.vy += GRAVITY * dt;
              d.x += d.vx * dt;
              d.y += d.vy * dt;
              if (d.vy > 0 && d.y - M.sy > level + 12) {
                v[col(d.x)] += d.r * 14;
                d.r = 0;
              }
            }
          }
          // a pointer that crosses the surface leaves a wake
          const p = M.pointer;
          if (Math.abs(p.y - level) < 70 && px > -900 && !M.still) v[col(p.x)] += Math.min(60, Math.abs(p.x - px)) * 5;
          px = p.x;
          all.forEach((b, i) => {
            if (M.still) Object.assign(b, { x: home(i), y: level + size * (SUNK - 0.5), a: b.lean });
            const x = b.x - box.left - size / 2;
            const y = b.y - box.top - size / 2;
            b.icon.style.width = `${size}px`;
            b.icon.style.transform = `translate3d(${x}px,${y}px,0) rotate(${b.a}rad)`;
            b.name.style.transform = `translate3d(${b.x - box.left}px,${y - size * 0.12}px,0) translate(-50%,-100%)`;
          });
          // so many drops on top of each other add up, and stand this much higher than one would
          const K = M.em * 0.024;
          const swollen = K * Math.log(Math.max(1, Math.sqrt(2 * Math.PI * 46 * K) / (wide / 2)));
          edge.forEach((d, i) => {
            const c = i >> 1;
            const wave = i % 2 ? (h[c] + h[c + 1]) / 2 : h[c];
            d.x = (i * wide) / 2;
            d.y = level + 46 + swollen + wave + M.sy + (M.still ? 0 : Math.sin(t * 0.9 + i * 0.08) * 3);
            d.r = 46;
          });
          const deep = box.bottom - level + 30;
          M.sheet = { x: W / 2, y: level, r: 9999, box: [W / 2, level + 20 + deep / 2, W / 2 + 200, deep / 2 - 60], holes: NO_HOLES, er: 0, t, emb: 0, dk: 0, key: null, bar: null };
          const s = stop.getBoundingClientRect();
          const em = parseFloat(getComputedStyle(stop).fontSize);
          const at: [number, number] = [s.left + em * 0.2, s.bottom - em * 0.3 + M.sy];
          pair([[...at, em * 0.085], [...at, em * 0.05]], frame);
        };
      }),
    [],
  );
  return (
    <section className="ap ap-pool" id="apps">
      <Spare />
      <h2>
        <Loose text={TITLE} />
        <i className="ap-stop" />
      </h2>
      <div className="pl">
        {apps.map((a) => (
          <button key={a.id} type="button" aria-label={a.name}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={a.src} alt="" draggable={false} />
            <span aria-hidden="true">{a.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
