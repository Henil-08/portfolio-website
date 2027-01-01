"use client";

// L. The story as sentences, each with one giant word. The words wait in silver type; the metal pours
// down from one into the next and becomes it, and the one it left is type again.
import { LOOSE, settingsFor } from "@/lib/loose";
import type { Metal, Word } from "@/components/metal/engine";
import { clamp, type Homes, mix, newDrops, reader, smooth } from "./metal";
import Picture from "./Picture";
import { moments, today } from "./tale";
import "./story.css";

const index = (text: string) => settingsFor(text).map((s) => LOOSE.findIndex(([w, g]) => s === `"wdth" ${w},"wght" ${g}`));
// letters that hang under the line need room there
const deep = (w: string) => (/[gjpqy]/.test(w) ? { "data-deep": "" } : {});

const Key = ({ w, id }: { w: string; id: string }) => (
  <div className="wd-word" id={id} role="img" aria-label={w} data-metal={w} data-set={index(w).join()} {...deep(w)}>
    {[...w].map((c, i) => (
      <span key={i} aria-hidden="true" style={{ fontVariationSettings: settingsFor(w)[i] }}>
        {c}
      </span>
    ))}
  </div>
);

export default function Words() {
  return (
    <section className="tl wd" id="experience">
      <h2 className="sr">Experience</h2>
      {moments.map((m, i) => (
        <div className="wd-one" key={m.id}>
          <p>{m.before}</p>
          <Key w={m.word} id={`w-${m.id}`} />
          <div className="wd-foot">
            <div>
              <p>{m.after}</p>
              {i ? null : (
                <a className="skip" href="#w-today" style={{ marginTop: 26 }}>
                  Skip to today
                </a>
              )}
            </div>
            <div className="wd-photo">
              <Picture m={m} />
            </div>
          </div>
        </div>
      ))}
      <div className="wd-one">
        <p>{today.before}</p>
        <Key w={today.word} id="w-today" />
        <div className="wd-foot">
          <p>{today.after}</p>
        </div>
      </div>
    </section>
  );
}

const N = 22;
const mid = (l: Word["letters"][number], em: number): [number, number] => [l.x + (l.w * em) / 2, l.y - em * 0.3];

export function wordsStep(M: Metal) {
  const el = document.getElementById("experience")!;
  const words = [...el.querySelectorAll<HTMLElement>(".wd-word")].map((e) => M.words.find((w) => w.el === e)!);
  const photos = [...el.querySelectorAll<HTMLElement>(".wd-photo")];
  const drops = newDrops(M, N);
  const read = reader(M, 0.5);
  const was = words.map(() => "");
  for (const w of words) for (const l of w.letters) l.grow = 0;
  let begun = M.still ? 1 : 0;

  return (dt: number): Homes => {
    const H = innerHeight;
    const wide = innerWidth > 820;
    const R = read(dt);
    const sy = M.sy;
    words.forEach((w, i) => {
      const b = w.el.getBoundingClientRect();
      w.r = { x: b.left, y: b.top + sy, w: b.width, h: b.height };
      M.layout(w);
      // a short word starts at the left, as the sentence does
      w.r.w = Math.min(b.width, w.letters.reduce((n, l) => n + l.w, 0) * w.em + 1);
      M.layout(w);
      // the type sits exactly where the metal will
      const key = `${b.left} ${b.width} ${b.height}`;
      if (key === was[i]) return;
      was[i] = key;
      w.el.dataset.setIn = "";
      w.el.style.fontSize = `${w.em}px`;
      w.letters.forEach((l, k) => {
        const s = w.el.children[k] as HTMLElement;
        s.style.left = `${l.x - b.left}px`;
        s.style.top = `${l.y - w.r.y - w.em * 0.834}px`;
      });
    });
    const c = words.map((w) => w.r.y + w.r.h / 2);
    if (c[0] < R + H * 0.3) begun = Math.min(1, begun + dt * 0.9);
    // which pour we're in, and how far along it is
    let i = 0;
    while (i < words.length - 1 && R > c[i + 1]) i++;
    const A = words[i];
    const B = words[i + 1];
    const u = B ? clamp((R - c[i] - H * 0.04) / (c[i + 1] - c[i] - H * 0.2)) : 0;
    words.forEach((w, k) => {
      const n = w.letters.length;
      w.letters.forEach((l, j) => {
        const far = n > 1 ? j / (n - 1) : 0;
        // it leaves from the left and arrives from the right, where the stream comes down
        if (k === i) l.grow = (i ? 1 : smooth(far * 0.4, far * 0.4 + 0.6, begun)) * (1 - smooth(far * 0.1, far * 0.1 + 0.16, u));
        else if (k === i + 1) l.grow = smooth(0.62 + (1 - far) * 0.16, 0.84 + (1 - far) * 0.16, u);
        else l.grow = 0;
        // no silver behind the metal
        (w.el.children[j] as HTMLElement).style.opacity = String(1 - smooth(0.35, 0.8, l.grow));
      });
    });
    // in between it runs together into one heavy drop and falls, between the words and the picture
    const lane = innerWidth * (wide ? 0.565 : 0.955);
    drops.forEach((d, j) => {
      if (!B || u <= 0 || u >= 1) {
        d.r = 0;
        return;
      }
      const f = j / (N - 1);
      const from = A.letters[Math.round(f * (A.letters.length - 1))];
      const into = B.letters[Math.round(f * (B.letters.length - 1))];
      const v = clamp((u - 0.04 - f * (wide ? 0.1 : 0.04)) / 0.84);
      const [x0, y0] = mid(from, A.em);
      const [x1, y1] = mid(into, B.em);
      const gather = smooth(0, 0.36, v);
      const spread = smooth(0.66, 1, v);
      const fall = v < 0.18 ? 0 : clamp((v - 0.18) / 0.72) ** 1.5;
      const { x, y } = d;
      // a round head and what it pulls behind it
      d.x = mix(mix(x0, lane, gather), x1, spread);
      d.y = mix(y0, y1, fall) - f * (wide ? 54 : 36) * gather * (1 - spread);
      d.vx = dt ? ((d.x - x) / dt) * 0.35 : 0;
      d.vy = dt ? ((d.y - y) / dt) * 0.35 : 0;
      d.r = mix(mix(A.em * 0.1, (wide ? 30 : 12) * (1 - f * 0.78), gather), B.em * 0.1, spread) * Math.min(1, Math.sin(Math.PI * clamp(v)) * 2.6);
    });
    photos.forEach((p) => {
      const r = p.getBoundingClientRect();
      p.style.setProperty("--in", String(M.still ? 1 : smooth(0.98, 0.78, r.top / H)));
    });
    // the two drops are the full stop of the word that's on
    const on = u < 0.5 ? A : B;
    const z = on.letters[on.letters.length - 1];
    const full = z.grow;
    const em = Math.min(on.em, H * 0.5);
    const at: [number, number] = [z.x + z.w * on.em + em * 0.08, z.y - em * 0.06];
    return u > 0.12 && u < 0.86
      ? [[lane - 8, drops[0].y - 104, wide ? 8 : 0], [lane + 9, drops[0].y - 138, wide ? 5.5 : 0]]
      : [[...at, em * 0.062 * full], [...at, em * 0.05 * full]];
  };
}
