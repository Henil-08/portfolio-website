"use client";

// A. Ten names fill the screen. The one you point at swells open, and the metal pours itself around
// its picture. Press it and the list makes room for the whole story, in place.
import { useEffect, useRef, useState } from "react";
import { settingsFor } from "@/lib/loose";
import Media from "../Media";
import { builtWith, calm, linksOf, projects, rig, slab, twoDrops } from "../rig";

export default function Names() {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const [shot, setShot] = useState(0);
  const touched = useRef(false);
  const now = useRef({ at: 0, open: false });
  useEffect(() => {
    now.current = { at, open };
  }, [at, open]);

  useEffect(
    () =>
      rig("spare", (M) => {
        const pour = slab(M, 19);
        const drops = twoDrops(M);
        let last = -1;
        return (dt, t) => {
          const el = document.getElementById("a-media");
          pour(el, dt, t, { dk: el && "dark" in el.dataset ? 1 : 0 });
          if (last !== now.current.at && el) {
            last = now.current.at;
            const r = el.getBoundingClientRect();
            M.hit(r.left + r.width * 0.3, r.top + r.height * 0.5, 130, 1.1);
          }
          const name = [...document.querySelectorAll(now.current.open ? ".a-title .v" : ".a-list [data-on] .a-name")].pop();
          if (!name) return;
          const r = name.getBoundingClientRect();
          const small = innerWidth <= 820;
          const y = r.top + r.height * 0.56 + M.sy;
          drops(
            [0, 1].map((i) => [r.right + (small ? 14 + i * 20 : 24 + i * 30), y, small ? 6.5 : 9.5]),
            dt,
          );
        };
      }),
    [],
  );
  // until someone points at a name, they take turns
  useEffect(() => {
    if (calm()) return;
    const id = setInterval(() => !touched.current && !document.hidden && setAt((i) => (i + 1) % projects.length), 2800);
    return () => clearInterval(id);
  }, []);

  const p = projects[at];
  const pick = (i: number) => {
    touched.current = true;
    if (i !== at) {
      setAt(i);
      setShot(0);
    }
  };
  const media = <Media p={p} at={shot} id="a-media" />;
  return (
    <section className={open ? "a open" : "a"}>
      <div id="spare" data-metal="o" />
      <h2 className="sr">Projects</h2>
      <div className="a-left">
        {open ? (
          <article key={p.slug} className="a-story">
            <h3 className="a-title">
              {(() => {
                const s = settingsFor(p.short);
                let n = 0;
                return p.short.split(" ").map((w) => {
                  const from = n;
                  n += w.length + 1;
                  return (
                    <span key={from}>
                      {from ? " " : ""}
                      <span className="v">
                        {[...w].map((c, i) => (
                          <span key={i} style={{ fontVariationSettings: s[from + i] }}>
                            {c}
                          </span>
                        ))}
                      </span>
                    </span>
                  );
                });
              })()}
            </h3>
            <p className="a-line">{p.line}</p>
            <ul className="points">
              {p.points.map((x) => (
                <li key={x}>{x}.</li>
              ))}
            </ul>
            <div className="row">
              <button className="btn l" onClick={() => setOpen(false)}>
                All projects
              </button>
              <button
                className="btn l"
                onClick={() => {
                  pick((at + 1) % projects.length);
                }}
              >
                Next
              </button>
              {linksOf(p).map((l, i) => (
                <a key={l.href} className={i ? "btn l" : "btn"} href={l.href} target="_blank" rel="noopener">
                  {l.label}
                </a>
              ))}
            </div>
          </article>
        ) : (
          <ol className="a-list">
            {projects.map((q, i) => (
              <li key={q.slug} data-on={i === at ? "" : undefined}>
                <button
                  onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
                  onFocus={() => pick(i)}
                  onClick={() => {
                    pick(i);
                    setOpen(true);
                  }}
                >
                  <span className="a-name" aria-hidden="true">
                    {[...q.short].map((c, k) => (
                      <span key={k} style={{ "--f": settingsFor(q.short)[k], "--n": k } as React.CSSProperties}>
                        {c === " " ? "\u00a0" : c}
                      </span>
                    ))}
                  </span>
                  <span className="sr">{q.short}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
      <div className="a-right">
        <div className="a-frame">{media}</div>
        {open ? (
          (p.shots?.length ?? 0) > 1 && p.shotStyle !== "sticker" ? (
            <div className="row">
              {p.shots!.map((s, i) => (
                <button key={s.src} className="pill" aria-pressed={i === shot} onClick={() => setShot(i)}>
                  Picture {i + 1}
                </button>
              ))}
            </div>
          ) : null
        ) : (
          <p className="a-line">{p.line}</p>
        )}
        <p className="grey">{builtWith(p)}</p>
      </div>
    </section>
  );
}
