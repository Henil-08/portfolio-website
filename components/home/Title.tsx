"use client";

// The name of the section you're in, beside the Hg. Its letters turn over one by one, like a departures
// board, once the section before has gone under the nav. A screen reader has the sections' own headings.
import { useEffect, useState } from "react";
import { settingsFor } from "@/lib/loose";
import "./title.css";

export type Named = { id: string; name: string };

export default function Title({ sections }: { sections: Named[] }) {
  const [at, setAt] = useState(-1);
  useEffect(() => {
    const see = () => setAt(sections.findLastIndex((s) => document.getElementById(s.id)!.getBoundingClientRect().top < innerHeight * 0.36));
    see();
    addEventListener("scroll", see, { passive: true });
    addEventListener("resize", see);
    return () => {
      removeEventListener("scroll", see);
      removeEventListener("resize", see);
    };
  }, [sections]);
  return (
    <div className="at" aria-hidden="true">
      {sections.map((s, i) => {
        const set = settingsFor(s.name);
        return (
          <span key={s.id} data-is={i === at ? "on" : i < at ? "past" : "next"}>
            {[...s.name].map((c, k) => (
              <span key={k} style={{ fontVariationSettings: set[k], "--k": k } as React.CSSProperties}>
                {c}
              </span>
            ))}
          </span>
        );
      })}
    </div>
  );
}
