"use client";

// I. My story from 2019, told by the scroll. One stream of metal flows down the page from photo to
// photo, opens around the one you're at, and ends by filling the name of where I work now.
import Loose from "@/components/home/Loose";
import { clamp, mix, smooth } from "@/components/home/math";
import type { Drop, Metal } from "@/components/metal/engine";
import { chapters, now } from "./chapters";
import "./story.css";

const go = (id: string) => document.getElementById(id)!.scrollIntoView({ block: "center", behavior: "smooth" });

export default function Story() {
  return (
    <section className="tale" id="experience">
      <h2 className="sr">Experience</h2>
      <nav className="tale-years" aria-label="Years">
        {chapters.map((c) => (
          <button key={c.id} data-to={`c-${c.id}`} onClick={() => go(`c-${c.id}`)}>
            {c.year}
          </button>
        ))}
        <button data-to="tale-now" onClick={() => go("tale-now")}>
          Now
        </button>
      </nav>
      <ol>
        {chapters.map((c) => (
          <li key={c.id} className="tale-part" id={`c-${c.id}`}>
            <div className="tale-photo">
              {c.video ? (
                <video src={c.video.src} poster={c.video.poster} aria-label={c.video.alt} autoPlay muted loop playsInline />
              ) : (
                <p>Photo: {c.photo}</p>
              )}
            </div>
            <div className="tale-text">
              {/^\d/.test(c.year) ? <b>{c.year}</b> : null}
              <h3>
                <Loose text={c.title} />
              </h3>
              <p>{c.text}</p>
              {c.ask ? <p className="tale-ask">{c.ask}</p> : null}
            </div>
          </li>
        ))}
      </ol>
      <div className="tale-now" id="tale-now">
        <div id="tale-end" role="img" aria-label="Waters" data-metal="Waters" data-word="Waters" />
        <h3>{now.title}</h3>
        {now.lines.map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>
    </section>
  );
}

const BEADS = 260;
const THICK = 12;

/** One frame of it: draws the stream as far as you've read, and says where the metal frame and the two
 *  drops belong. */
export function storyStep(M: Metal) {
  const el = document.getElementById("experience")!;
  const parts = [...el.querySelectorAll<HTMLElement>(".tale-part")];
  const photos = parts.map((p) => p.querySelector<HTMLElement>(".tale-photo")!);
  const end = M.words.find((w) => w.el.id === "tale-end")!;
  const years = [...el.querySelectorAll<HTMLElement>(".tale-years button")];
  const beads: Drop[] = Array.from({ length: BEADS }, () => ({ x: 0, y: 0, r: 0, vx: 0, vy: 0 }));
  M.drops.push(...beads);
  el.dataset.live = "";
  for (const l of end.letters) l.grow = 0;
  let head: number | null = null;

  return (dt: number, t: number) => {
    const H = innerHeight;
    const wide = innerWidth > 820;
    const box = el.getBoundingClientRect();
    const sy = M.sy;
    const left = document.documentElement.scrollHeight - H - sy;
    // as far as it has flowed: to where you're reading, and all the way at the end of the page
    const to = sy + H * (0.6 + 0.4 * clamp(1 - left / (H * 0.4)));
    head = head === null || M.still || Math.abs(to - head) > H * 2 ? to : head + (to - head) * (1 - Math.exp(-dt * 6));
    const top = box.top + sy;

    // from under each photo to the top of the next, and last into the name
    const spots = photos.map((p) => {
      const r = p.getBoundingClientRect();
      return { el: p, x: r.left + r.width / 2, a: r.top + sy, b: r.bottom + sy };
    });
    const w = end.el.getBoundingClientRect();
    const last = { x: w.left + w.width / 2, a: w.top + sy + w.height * 0.3 };
    const runs = [...spots, last].map((s, i) => {
      const from = i ? { x: spots[i - 1].x, y: spots[i - 1].b - 20 } : { x: innerWidth * 0.5, y: top };
      // on a phone it keeps to the left edge, clear of the words
      return wide ? { x0: from.x, y0: from.y, x1: s.x, y1: s.a + 20 } : { x0: 20, y0: i ? spots[i - 1].a : top, x1: i === spots.length ? s.x : 20, y1: s.a };
    });
    const xAt = (y: number) => {
      const r = runs.find((q) => y <= q.y1) ?? runs[runs.length - 1];
      return mix(r.x0, r.x1, smooth(0, 1, (y - r.y0) / (r.y1 - r.y0)));
    };

    // beads along it, closer together where it runs sideways
    let n = 0;
    const until = Math.min(head, last.a);
    for (const r of runs) {
      const from = Math.max(r.y0, sy - 60);
      const stop = Math.min(r.y1, until, sy + H + 60);
      for (let y = from; y < stop && n < BEADS; ) {
        const d = beads[n++];
        const u = (y - r.y0) / (r.y1 - r.y0);
        const slope = ((r.x1 - r.x0) * 6 * u * (1 - u)) / (r.y1 - r.y0);
        d.x = xAt(y) + (M.still ? 0 : Math.sin(y * 0.011 - t * 1.2) * 5);
        d.y = y;
        // thin where it begins, a heavy bulb where it ends
        d.r = THICK * (wide ? 1 : 0.6) * smooth(0, 160, y - top) * (1 + 0.16 * Math.sin(y * 0.017 - t * 2.1) + 0.9 * smooth(70, 0, until - y));
        y += 7.5 / Math.hypot(1, slope);
      }
    }
    for (let i = n; i < BEADS; i++) beads[i].r = 0;

    // what it has reached
    let photo: HTMLElement | null = null;
    let now = 0;
    spots.forEach((s, i) => {
      const on = head! > s.a - H * 0.06;
      parts[i].toggleAttribute("data-on", on);
      s.el.style.setProperty("--in", String(M.still ? 1 : smooth(0, 1, (head! - s.a) / ((s.b - s.a) * 0.55))));
      if (on) now = i;
      if (head! > s.a && head! < s.b + 60) photo = s.el;
    });
    const filled = (head - last.a) / (H * 0.3);
    if (filled > 0) now = spots.length;
    end.el.parentElement!.toggleAttribute("data-on", filled > 0);
    years.forEach((b, i) => b.toggleAttribute("aria-current", i === now));
    // the name fills from its middle, where the stream comes in
    const mid = (end.letters.length - 1) / 2;
    end.letters.forEach((l, i) => {
      const want = filled > Math.abs(i - mid) * 0.12 ? 1 : 0;
      l.grow = M.still ? want : l.grow + Math.max(-dt * 3, Math.min(dt * 1.9, want - l.grow));
    });
    end.r = { x: w.left, y: w.top + sy, w: w.width, h: w.height };
    M.layout(end);

    const z = end.letters[end.letters.length - 1];
    const stop: [number, number] = [z.x + z.w * end.em + end.em * 0.07, z.y - end.em * 0.07];
    const homes: [number, number, number][] =
      filled > 0.5
        ? [[...stop, end.em * 0.07], [...stop, end.em * 0.05]]
        : [26, 50].map((ahead, i) => [xAt(head! + ahead), head! + ahead, head! > top ? (i ? 5.5 : 8) * (wide ? 1 : 0.7) : 0]);
    return { photo: box.top < H ? photo : null, homes };
  };
}
