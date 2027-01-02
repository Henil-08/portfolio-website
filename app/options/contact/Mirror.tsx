"use client";

// The page ends the way it opened. Mercury rises from the bottom as you scroll until it fills the window, and the
// last words come up through it in white. Press "Book a call" or "Write to me" and the mercury opens where you
// pressed: the form is on the page underneath.
import { useEffect, useRef, useState } from "react";
import Logos from "@/components/home/Logos";
import type { More } from "@/components/home/scene";
import { returnKey } from "@/components/metal/key";
import { rig, twoDrops } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import Loose from "@/components/site/Loose";
import { profile } from "@/content/profile";
import { mix, smooth } from "@/lib/math";
import Call from "./Call";
import Write from "./Write";

const NO_HOLES = new Float32Array(48);

export default function Mirror() {
  const [open, setOpen] = useState<"" | "call" | "write">("");
  const [copied, setCopied] = useState(false);
  const from = useRef<HTMLButtonElement | null>(null);
  useEffect(
    () =>
      rig((M) => {
        const run = mirror(M);
        const drops = twoDrops(M, 1.2);
        return (dt, t) => drops(run(dt, t) ?? [[innerWidth / 2, M.sy - 200, 0], [innerWidth / 2, M.sy - 200, 0]], dt);
      }),
    [],
  );
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen("");
      from.current?.focus();
    };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);
  const show = (what: "call" | "write", b: HTMLButtonElement) => {
    from.current = b;
    setOpen(open === what ? "" : what);
  };
  const copy = () =>
    navigator.clipboard.writeText(profile.email).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
      () => (location.href = `mailto:${profile.email}`),
    );
  return (
    <>
      <section className="mr-before" aria-hidden="true">
        <p>Scroll. This stands in for the section before it.</p>
      </section>
      <section className="mr" id="contact">
        <Spare />
        <div className="mr-pin" data-open={open || undefined}>
          <h2>
            <Loose text="Let's talk" />
          </h2>
          {open ? (
            <div className="mr-in" key={open} role="dialog" aria-label={open === "call" ? "Book a call" : "Write to me"}>
              {open === "call" ? <Call /> : <Write />}
              <div className="mr-out">
                <button className="pill" type="button" onClick={() => setOpen(open === "call" ? "write" : "call")}>
                  {open === "call" ? "Write instead" : "Book a call instead"}
                </button>
                <button
                  className="pill"
                  type="button"
                  aria-label="Close"
                  onClick={() => {
                    setOpen("");
                    from.current?.focus();
                  }}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
            </div>
          ) : null}
          <div className="mr-foot">
            <p>{profile.email}</p>
            <div>
              <button className="btn" type="button" onClick={(e) => show("call", e.currentTarget)} aria-expanded={open === "call"}>
                Book a call
              </button>
              <button className="btn" type="button" onClick={(e) => show("write", e.currentTarget)} aria-expanded={open === "write"}>
                Write to me
              </button>
              <button className="btn l" type="button" onClick={copy} aria-live="polite">
                {copied ? "Copied" : "Copy my email"}
              </button>
              <Logos />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/** Its step: the mercury, the opening in it, and where the two drops go inside that. */
const mirror: More = (M) => {
  const nav = document.getElementById("nav")!;
  const all = document.querySelector<HTMLElement>(".mr")!;
  const pin = all.querySelector<HTMLElement>(".mr-pin")!;
  const cut = { x: 0, y: 0, w: 0, h: 0 };
  const v = { x: 0, y: 0, w: 0, h: 0 };
  const press = { x: innerWidth / 2, y: innerHeight * 0.8 };
  pin.addEventListener("click", (e) => {
    const b = (e.target as Element).closest(".mr-foot .btn")?.getBoundingClientRect();
    if (b) Object.assign(press, { x: b.left + b.width / 2, y: b.top + b.height / 2 });
  });
  // a bay of mercury comes into the corner of the form, to hold the return key
  const keyOf = returnKey(M);
  const bay = { x: 0, y: 0, in: 0, v: 0 };
  let glide: number | null = null;
  return (dt, t) => {
    const b = all.getBoundingClientRect();
    const W = innerWidth;
    const H = innerHeight;
    const raw = 1 - b.top / H; // 0 as it comes in at the bottom, 1 when it fills the window
    glide = glide === null || M.still ? raw : glide + (raw - glide) * (1 - Math.exp(-dt * 11));
    M.pinned = b.top < 0 && b.bottom > H;
    const up = smooth(0.02, 1.25, glide);
    const top = H * (1 - up) - 90 * up + 40 * (1 - up);
    nav.toggleAttribute("data-mirror", top < 30);
    pin.toggleAttribute("data-on", glide > 1.12);
    if (glide <= 0.01) {
      M.sheet = null;
      return null;
    }
    // it opens from the button, and closes into it
    const inside = pin.querySelector(".mr-in");
    const r = inside?.getBoundingClientRect();
    const pad = W > 820 ? 20 : 4;
    const to = r ? { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width / 2 + pad, h: r.height / 2 + pad } : { ...press, w: -12, h: -12 };
    const step = Math.min(dt, 0.02);
    for (const k of ["x", "y", "w", "h"] as const) {
      if (M.still) cut[k] = to[k];
      else if (r && cut.w < 1 && (k === "x" || k === "y")) cut[k] = press[k];
      v[k] += ((to[k] - cut[k]) * (r ? 150 : 230) - v[k] * (r ? 19 : 28)) * step;
      cut[k] += v[k] * step;
    }
    const sends = inside?.querySelector(".key");
    const k = sends?.getBoundingClientRect();
    if (k) Object.assign(bay, { x: k.left - 26, y: k.top - 22 });
    bay.v += ((+!!k - bay.in) * 170 - bay.v * 21) * step;
    bay.in = M.still ? +!!k : bay.in + bay.v * step;
    const [right, bottom] = [cut.x + cut.w, cut.y + cut.h];
    const [left, above] = [mix(right + 60, bay.x, bay.in), mix(bottom + 60, bay.y, bay.in)];
    const half = (H + 260 - top) / 2;
    M.sheet = {
      x: W / 2,
      y: H / 2,
      r: 9999,
      box: [W / 2, top + half, W / 2 + 220, half - 60],
      cut: cut.w > 2 && cut.h > 2 ? [cut.x, cut.y, cut.w, cut.h] : undefined,
      pool: bay.in > 0.02 && cut.w > 2 ? [(left + right + 80) / 2, (above + bottom + 80) / 2, (right + 80 - left) / 2, (bottom + 80 - above) / 2] : undefined,
      holes: NO_HOLES,
      er: 0,
      t,
      emb: 0,
      dk: smooth(0.25, 0.95, glide),
      key: keyOf(sends, dt),
      bar: null,
    };
    const spot = inside?.querySelector<HTMLElement>("[data-drops]");
    if (!spot) return [0, 1].map(() => [cut.x, cut.y + M.sy, 0]);
    const s = spot.getBoundingClientRect();
    const x = s.left + s.width / 2;
    const y = s.top + s.height / 2 + M.sy;
    if (spot.dataset.drops === "wait" && !M.still) {
      const q = 17 + 5 * Math.sin(t * 3);
      return [0, Math.PI].map((o) => [x + Math.cos(t * 5.2 + o) * q, y + Math.sin(t * 5.2 + o) * q, 10.5]);
    }
    const size = Math.min(11, s.height * 0.5);
    return [-1, 1].map((d, i) => [x + d * size * 1.7, y - (M.still ? 0 : Math.max(0, Math.sin(t * 3.4 - i * 0.7)) ** 3 * size * 0.5), size]);
  };
};
