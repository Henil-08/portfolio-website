"use client";

// What I do, in one sentence told as you scroll (between the hero and the projects). The sentence
// builds a phrase at a time; each phrase's key word first fills the sheet in big pixel type, then
// settles into the sentence, and a pixel prop drops in beside Tuck doing something with it. The
// last two phrases bring their number. The sheet flips between card and iron on every beat. Plain
// scrolling moves it on (the stage is sticky inside a tall section): no scroll-jacking, no
// snapping. Under reduced motion it's one still sheet: the whole sentence and its numbers.
import { useEffect, useRef, useState } from "react";
import { PunchNumber, Sprite, reduced, type Step } from "@/components/squared";
import PixelIcon, { type IconName } from "./PixelIcon";
import "./story.css";

type Beat = { text: string; word: string; icon: IconName; steps: Step[]; num?: string; label?: string; ink: "card" | "iron" };

const S = {
  yawn: [
    { anim: "yawn", dur: 2.4 },
    { anim: "idle", expr: "sleepy", dur: 1.6 },
  ],
  carry: [{ anim: "carry", dur: 4 }],
  think: [
    { anim: "think", dur: 2.2 },
    { anim: "idle", expr: "happy", dur: 1.2 },
  ],
  cheer: [
    { anim: "celebrate", dur: 2 },
    { anim: "idle", expr: "happy", dur: 1.2 },
  ],
} satisfies Record<string, Step[]>;

// The numbers are résumé lines (content/projects.ts, content/experience.ts).
const BEATS: Beat[] = [
  { text: "I hand the boring work", word: "boring", icon: "notebook", steps: S.yawn, ink: "card" },
  { text: "to agents,", word: "agents", icon: "notebook", steps: S.carry, ink: "iron" },
  { text: "test them like chips,", word: "chips", icon: "chip", steps: S.think, num: "10/10", label: "planted bugs caught by my coverage agents", ink: "card" },
  { text: "and count the hours they give back.", word: "hours", icon: "calendar", steps: S.cheer, num: "500+", label: "days of onboarding given back a year", ink: "iron" },
];
const N = BEATS.length;

export default function Story({ id }: { id?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [cur, setCur] = useState(0);
  // the first key word waits until the story is on screen
  const [seen, setSeen] = useState(false);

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
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        root.setAttribute("data-story", "");
        setSeen(true);
      } else root.removeAttribute("data-story");
    }, {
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

  // while a beat's key word fills the sheet, the sentence and the scene wait under it
  useEffect(() => {
    if (!seen || reduced()) return;
    const el = ref.current!;
    for (const x of el.querySelectorAll(".st-text, .st-scene"))
      x.animate([{ opacity: 0.12 }, { opacity: 0.12, offset: 0.55 }, { opacity: 1 }], { duration: 1000, easing: "linear" });
  }, [cur, seen]);

  const b = BEATS[cur];
  return (
    <section ref={ref} className="st" id={id} aria-label="What I do" style={{ ["--n" as string]: N }}>
      <div className="st-stage" data-ink={b.ink}>
        {seen ? (
          <span className="st-focus" key={`f${cur}`} aria-hidden>
            {b.word}
          </span>
        ) : null}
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
