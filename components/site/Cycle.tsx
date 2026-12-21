"use client";

// One word that keeps changing: each new word arrives in pixels (live) and settles into print a
// moment later, the system's rule in small. Screen readers get the first word only. Still under
// reduced motion.
import { useEffect, useState } from "react";
import { reduced } from "@/components/squared";

export default function Cycle({ words, every = 2600 }: { words: string[]; every?: number }) {
  const [i, setI] = useState(0);
  const [px, setPx] = useState(false);
  useEffect(() => {
    if (reduced()) return;
    let settle = 0;
    const tick = window.setInterval(() => {
      setI((n) => (n + 1) % words.length);
      setPx(true);
      settle = window.setTimeout(() => setPx(false), 420);
    }, every);
    return () => {
      clearInterval(tick);
      clearTimeout(settle);
    };
  }, [words.length, every]);
  return (
    <span className="cy">
      <span className="vh">{words[0]}</span>
      <span className="cy-word" data-px={px ? "1" : undefined} aria-hidden key={i}>
        {words[i]}
      </span>
    </span>
  );
}
