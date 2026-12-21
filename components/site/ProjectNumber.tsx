"use client";

// A project's headline number on its page (S03): the punch number and what it counts. The number is
// a ledge, and once it has printed Tuck comes over and knocks on it, to check it isn't hollow.
// Under reduced motion he stays where he is and the number arrives printed.
import { useEffect, useRef } from "react";
import { PunchNumber, reduced, tuck } from "@/components/squared";

export default function ProjectNumber({ value, label }: { value: string; label: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (reduced()) return;
    const el = ref.current!;
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio < 0.9) return;
        io.disconnect();
        // after the punch (450ms) and the ink (about 700ms more)
        timer = window.setTimeout(() => {
          const r = el.getBoundingClientRect();
          tuck.goto(el, r.left + scrollX + r.width / 2, "knock");
        }, 1800);
      },
      { threshold: [0, 0.9, 1] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, []);
  return (
    <div className="project-num">
      <span ref={ref} className="project-punch" data-ledge={`the number ${value}`}>
        <PunchNumber value={value} cell={9} />
      </span>
      <p className="project-num-label">{label}</p>
    </div>
  );
}
