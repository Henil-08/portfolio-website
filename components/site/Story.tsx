"use client";

// What I do, in one sentence told as you scroll (between the hero and my intro), built as the mock
// the owner picked (public/_options, sentence option 1). The key word of each phrase stands big in
// pixels at the top of the sheet and breaks off into the next one, the same way the hero's word
// does; the sentence sits under it, the phrase being said on a strip of washi, what's coming
// barely there; Tuck stands on his line at the right; a square per phrase shows how far along. The
// sheet flips between card and iron on every phrase. Plain scrolling moves it on (the stage is
// sticky inside a tall section): no scroll-jacking, no snapping. Under reduced motion it's one still
// sheet with the whole sentence.
import { useEffect, useRef, useState } from "react";
import { Sprite, type Step } from "@/components/squared";
import Cycle from "./Cycle";
import "./story.css";

type Beat = { text: string; word: string; steps: Step[] };

// What I do, in general: no examples, no numbers, nothing from a project (owner's pick, 2026-12-21).
const BEATS: Beat[] = [
  { text: "I build what's missing,", word: "missing", steps: [{ anim: "think", dur: 2 }] },
  { text: "fix what's broken,", word: "broken", steps: [{ anim: "idle", dur: 2 }] },
  { text: "and ship what works.", word: "works", steps: [{ anim: "celebrate", dur: 2 }] },
];
const N = BEATS.length;
const WORDS = BEATS.map((b) => b.word);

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
      <div className="st-stage" data-ink={cur % 2 ? "iron" : "card"}>
        <p className="st-focus" aria-hidden>
          <Cycle words={WORDS} pin={b.word} />
        </p>
        <p className="st-text">
          {BEATS.map((x, i) => (
            <span key={x.text} className="st-phrase" data-at={i < cur ? "past" : i === cur ? "now" : "next"}>
              {x.text}
            </span>
          ))}
        </p>
        <div className="st-scene" aria-hidden>
          <Sprite key={`t${cur}`} steps={b.steps} scale={6} className="st-tuck" />
        </div>
        <ol className="st-cells" aria-hidden>
          {BEATS.map((x, i) => (
            <li key={x.text} data-on={i <= cur ? "1" : undefined} />
          ))}
        </ol>
      </div>
    </section>
  );
}
