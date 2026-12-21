"use client";

// The pitch, told as you scroll (between the hero and the projects). One sentence builds up a
// phrase at a time; each phrase brings its proof: a pixel prop, Tuck doing something with it, and a
// number punched into print. The sheet flips between card and iron on every beat. Plain scrolling
// moves it on (the stage is sticky inside a tall section): no scroll-jacking, no snapping. Under
// reduced motion it's one still sheet: the whole sentence and every number at once.
import { useEffect, useRef, useState } from "react";
import { PunchNumber, Sprite, type Step } from "@/components/squared";
import PixelIcon, { type IconName } from "./PixelIcon";
import "./story.css";

type Beat = { text: string; icon: IconName; steps: Step[]; num?: string; label?: string; ink: "card" | "iron" };

const S = {
  read: [{ anim: "read", dur: 6 }],
  carry: [{ anim: "carry", dur: 4 }],
  knock: [
    { anim: "knock", dur: 1.4 },
    { anim: "idle", expr: "curious", dur: 1.4 },
  ],
  think: [
    { anim: "think", dur: 2.2 },
    { anim: "idle", expr: "happy", dur: 1.2 },
  ],
  wave: [
    { anim: "wave", dur: 2.4 },
    { anim: "idle", dur: 1.2 },
  ],
  cheer: [
    { anim: "celebrate", dur: 2 },
    { anim: "idle", expr: "happy", dur: 1.2 },
  ],
} satisfies Record<string, Step[]>;

// Every number is on a résumé line (content/experience.ts, content/projects.ts).
const BEATS: Beat[] = [
  { text: "Most AI never leaves the notebook.", icon: "notebook", steps: S.read, ink: "card" },
  { text: "Mine goes where the work is:", icon: "notebook", steps: S.carry, ink: "iron" },
  { text: "a company-wide SAP migration,", icon: "database", steps: S.knock, num: "50h→11h", label: "SQL validation, in a 96-hour window", ink: "card" },
  { text: "a chip's testbench,", icon: "chip", steps: S.think, num: "10/10", label: "planted bugs caught by my agents", ink: "iron" },
  { text: "a sports app 50K+ people downloaded,", icon: "phone", steps: S.wave, num: "50K+", label: "downloads, and a Shark Tank deal", ink: "card" },
  { text: "and customer onboarding.", icon: "calendar", steps: S.cheer, num: "500+", label: "days saved a year", ink: "iron" },
];
const N = BEATS.length;

export default function Story({ id }: { id?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [cur, setCur] = useState(0);

  useEffect(() => {
    const el = ref.current!;
    let raf = 0;
    const read = () => {
      raf = 0;
      const stage = el.firstElementChild as HTMLElement;
      const r = el.getBoundingClientRect();
      const run = r.height - stage.offsetHeight;
      if (run <= 0) return setCur(N - 1); // reduced motion: one still sheet
      const p = Math.min(1, Math.max(0, -r.top / run));
      setCur(Math.min(N - 1, Math.floor(p * N)));
    };
    const on = () => (raf ||= requestAnimationFrame(read));
    read();
    // while the story is on screen, its Tuck is the Tuck: the loose one steps out and comes back after
    const root = document.documentElement;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? root.setAttribute("data-story", "") : root.removeAttribute("data-story")), {
      rootMargin: "-25% 0px -25% 0px",
    });
    io.observe(el);
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => {
      io.disconnect();
      root.removeAttribute("data-story");
      cancelAnimationFrame(raf);
      removeEventListener("scroll", on);
      removeEventListener("resize", on);
    };
  }, []);

  const b = BEATS[cur];
  return (
    <section ref={ref} className="st" id={id} aria-label="What I do" style={{ ["--n" as string]: N }}>
      <div className="st-stage" data-ink={b.ink}>
        <p className="st-text">
          {BEATS.map((x, i) => (
            <span key={x.text} className="st-phrase" data-at={i < cur ? "past" : i === cur ? "now" : "next"}>
              {x.text}{" "}
            </span>
          ))}
        </p>

        <div className="st-scene" aria-hidden>
          <div className="st-props">
            <span className="st-prop" key={`p${cur}`}>
              <PixelIcon name={b.icon} cell={11} />
            </span>
            <Sprite key={`t${cur}`} steps={b.steps} scale={6} className="st-tuck" />
          </div>
          <div className="st-num" key={`n${cur}`}>
            {b.num ? (
              <>
                <PunchNumber value={b.num} cell={9} delay={260} />
                <p className="st-label">{b.label}</p>
              </>
            ) : null}
          </div>
        </div>

        {/* every number at once: for screen readers always, and on screen under reduced motion */}
        <ul className="st-all">
          {BEATS.filter((x) => x.num).map((x) => (
            <li key={x.num}>
              <PixelIcon name={x.icon} cell={4} />
              <strong>{x.num}</strong> <span>{x.label}</span>
            </li>
          ))}
        </ul>

        <ol className="st-cells" aria-hidden>
          {BEATS.map((x, i) => (
            <li key={x.text} data-on={i <= cur ? "1" : undefined} />
          ))}
        </ol>
      </div>
    </section>
  );
}
