"use client";

// C. The slab from the opening comes back, bigger, and stays: Claude is asked for each project, and
// the answer lands on the metal. Same frosted bar, same metal-rimmed key.
import { useEffect, useRef, useState } from "react";
import Loose from "@/components/home/Loose";
import Media from "../Media";
import { builtWith, calm, linksOf, projects, rig, slab } from "../rig";

const PROMPTS: Record<string, string> = {
  "coverage-agent": "find the bugs in my chip. all of them.",
  "shopping-copilot": "help me shop. i have no taste.",
  appsage: "read my résumé. be nice.",
  freemoji: "draw a squirrel holding an iphone.",
  "gpt-from-scratch": "explain transformers. by building one.",
  "api-anomaly": "why is the api slow again?",
  "kidney-tumor": "look at this scan. take your time.",
  "solar-vehicle": "drive. and don't hit the cones.",
  "frisbee-metrics": "who's actually good at frisbee?",
  "verilog-image": "sharpen this image. in hardware.",
};

export default function Terminal() {
  const [at, setAt] = useState(0);
  const [typed, setTyped] = useState(0);
  const [more, setMore] = useState(false);
  const p = projects[at];
  const prompt = PROMPTS[p.slug];
  const done = typed >= prompt.length;
  const keyAt = useRef({ down: 0, over: 0 });
  const go = (i: number) => {
    setAt((i + projects.length) % projects.length);
    setTyped(calm() ? 999 : 0);
    setMore(false);
  };
  useEffect(() => {
    if (done) return;
    const id = setTimeout(() => setTyped(calm() ? 999 : typed + 1), prompt.slice(0, typed).endsWith(". ") ? 260 : 17 + 17 * Math.abs(Math.sin(typed * 7.3)));
    return () => clearTimeout(id);
  }, [typed, done, prompt]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(at + 1);
      if (e.key === "ArrowLeft") go(at - 1);
    };
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  });

  useEffect(
    () =>
      rig("spare", (M) => {
        const pour = slab(M, 0);
        let press = 0;
        let over = 0;
        const box = (e: Element) => {
          const r = e.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width / 2, h: r.height / 2 };
        };
        let since = 0;
        return (dt, t) => {
          since += dt;
          const e = M.still ? 1 : 1 - Math.exp(-dt * 16);
          press += (keyAt.current.down - press) * e;
          over += (keyAt.current.over - over) * e;
          const on = M.still ? 1 : Math.max(0, Math.min(1, (since - 0.7) / 0.4));
          document.querySelector(".c-slab")!.toggleAttribute("data-in", on > 0);
          pour(document.querySelector(".c-slab"), dt, t, {
            dk: 1,
            key: on > 0.05 ? { ...box(document.querySelector(".c-key")!), press, hover: over } : null,
            bar: { ...box(document.querySelector(".c-bar")!), on },
          });
        };
      }),
    [],
  );

  return (
    <section className="c">
      <div id="spare" data-metal="o" />
      <h2 className="sr">Projects</h2>
      <div className="c-slab">
        <div className="c-top">
          <div className="dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <p className="dim">henil ~/projects</p>
          <p aria-hidden="true">
            $ claude &quot;{prompt.slice(0, typed)}
            {done ? '"' : ""}
            <span className="cur" />
          </p>
        </div>
        <ul className="c-names">
          {projects.map((q, i) => (
            <li key={q.slug}>
              <button aria-pressed={i === at} onClick={() => go(i)}>
                {q.short}
              </button>
            </li>
          ))}
        </ul>
        <article className={done ? "c-out on" : "c-out"} key={p.slug}>
          <div>
            <h3>
              <Loose text={p.short} />
            </h3>
            <p className="c-line">{p.line}</p>
            <p className="dim2">{builtWith(p)}</p>
            <button className="c-more" onClick={() => setMore(!more)} aria-expanded={more}>
              {more ? "Show the picture" : "How it works"}
            </button>
          </div>
          {more ? (
            <ul className="points">
              {p.points.map((x) => (
                <li key={x}>{x}.</li>
              ))}
            </ul>
          ) : (
            <Media p={p} />
          )}
        </article>
        <div className="c-bar">
          <span className="c-hint">
            Press <kbd>←</kbd> <kbd>→</kbd> to look around
          </span>
          <span className="row">
            {linksOf(p).map((l) => (
              <a key={l.href} className="c-link" href={l.href} target="_blank" rel="noopener">
                {l.label}
              </a>
            ))}
            <button
              className="c-key"
              onClick={() => go(at + 1)}
              onPointerDown={() => (keyAt.current.down = 1)}
              onPointerUp={() => (keyAt.current.down = 0)}
              onPointerEnter={() => (keyAt.current.over = 1)}
              onPointerLeave={() => (keyAt.current = { down: 0, over: 0 })}
            >
              Next
            </button>
          </span>
        </div>
      </div>
    </section>
  );
}
