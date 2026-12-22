"use client";

// My intro, right after the sentence (the owner's pick, intro option 4 in public/_options): who I
// am in a few lines of my own voice, India to the US, each part with its own label, then a way to
// reach me. Tuck celebrates on his line beside it (the loose one steps out while it's on screen).
// Facts from my résumés, content/ and my old framer page only; no results of projects or jobs.
import { useEffect, useRef } from "react";
import { Button, Paper, Sprite } from "@/components/squared";
import { profile } from "@/content/profile";

export default function Intro({ id }: { id?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const io = new IntersectionObserver(
      ([e]) =>
        e.isIntersecting
          ? root.setAttribute("data-intro", "")
          : root.removeAttribute("data-intro"),
      {
        rootMargin: "-25% 0px -25% 0px",
      },
    );
    io.observe(ref.current!);
    return () => {
      io.disconnect();
      root.removeAttribute("data-intro");
    };
  }, []);

  return (
    <Paper
      as="section"
      className="site-sheet ab"
      id={id}
      aria-labelledby="ab-h"
    >
      <div className="ab-in" ref={ref}>
        <div className="ab-copy">
          <p className="ab-k">About me</p>
          <h2 className="ab-h" id="ab-h">
            Two countries, one thread
          </h2>
          <p className="ab-t">
            <span className="ab-lbl">India</span>I studied electronics at Nirma
            in Ahmedabad and captained our student team&apos;s autonomous
            electric car, which is how I found <mark>machine learning</mark>.
            Then I joined <b>Hyperlab</b> in Gandhinagar as its founding ML
            engineer; our sports app made it onto Shark Tank India.
          </p>
          <p className="ab-t">
            <span className="ab-lbl">USA</span>I moved to Boston in 2023 for a
            master&apos;s in data science at Northeastern, interned at Waters
            and Edlight, and stayed at <b>Waters</b> as a software engineer on
            AI/ML.
          </p>
          <p className="ab-t">
            <span className="ab-lbl">Next</span>Whatever needs building. If
            that&apos;s yours, <mark>let&apos;s talk</mark>.
          </p>
          <div className="ab-end">
            <Button href={`mailto:${profile.email}`}>Email me</Button>
          </div>
        </div>
        <div className="ab-scene" aria-hidden>
          <Sprite anim="celebrate" scale={5} className="ab-tuck" />
        </div>
      </div>
    </Paper>
  );
}
