"use client";

// My GitHub, set in type: the last year's contributions as one metal number, and the months under
// it, a busy one wide and heavy, a quiet one thin. Point at a month and the number melts into its count.
import { useState } from "react";
import type { Month } from "@/lib/github";

const count = (n: number) => n.toLocaleString("en-US");

export default function GitHub({ total, months }: { total: number; months: Month[] }) {
  const [at, setAt] = useState<number | null>(null);
  const most = Math.max(...months.map((m) => m.n), 1);
  const picked = at === null ? null : months[at];
  const shown = count(picked ? picked.n : total);
  return (
    <>
      <div className="g">
        <div id="num" role="img" aria-label={shown} data-metal={count(total)} data-word={shown} data-want={shown} data-chars="0123456789" />
        <p id="cap" aria-live="polite">
          {picked ? `contributions in ${picked.name}` : "contributions on GitHub in the last year"}
        </p>
      </div>
      <ol className={picked ? "mon pick" : "mon"} id="months">
        {months.map((m, i) => {
          const f = Math.sqrt(m.n / most);
          const style = {
            "--n": i,
            "--f": `"wdth" ${m.n ? Math.round(64 + 61 * f) : 62},"wght" ${m.n ? Math.round(300 + 600 * f) : 190}`,
          } as React.CSSProperties;
          const short = m.name.slice(0, 3);
          if (!m.n)
            return (
              <li key={m.name} style={style}>
                {short}
              </li>
            );
          const on = () => setAt(i);
          const off = () => setAt(null);
          return (
            <li
              key={m.name}
              className={at === i ? "a p" : "a"}
              style={style}
              data-n={m.n}
              tabIndex={0}
              role="button"
              aria-label={`${m.name}: ${m.n} contributions`}
              onPointerEnter={on}
              onPointerLeave={off}
              onFocus={on}
              onBlur={off}
            >
              {short}
            </li>
          );
        })}
      </ol>
    </>
  );
}
