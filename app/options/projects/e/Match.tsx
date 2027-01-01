"use client";

// E. What a visitor came for, in metal. Pick a tool, or paste a job post, and the projects that fit
// swell up, the closest ones most. Press a name for its story.
import { useEffect, useMemo, useRef, useState } from "react";
import { projects as content } from "@/content/projects";
import Media from "../Media";
import { calm, fit, projects, rig, slab, twoDrops } from "../rig";
import Story from "../Story";

const ROW = ["PyTorch", "LangGraph", "FastAPI", "MLflow", "FAISS", "Airflow", "MCP", "OpenCV", "Verilog"];
// everything a pasted job post is checked against: my own tags, nothing else
const KNOWN = [...new Set([...ROW, ...content.flatMap((p) => p.tags)])];
const SLOTS = 9;
const has = (post: string, tool: string) =>
  new RegExp(`(^|[^a-z0-9])${tool.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`).test(post.toLowerCase());

export default function Match() {
  const [tool, setTool] = useState(ROW[0]);
  const [post, setPost] = useState<string[] | null>(null);
  const [draft, setDraft] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const touched = useRef(false);
  const now = useRef({ want: ROW[0], open: false });
  useEffect(() => {
    now.current = { want: tool, open: open !== null };
  }, [tool, open]);

  // it goes through them by itself until someone picks; after a job post, through what the post asks for
  useEffect(() => {
    if (calm()) return;
    const id = setInterval(() => {
      if (document.hidden || now.current.open || (touched.current && !post)) return;
      const list = post ? post.filter((t) => t.length <= SLOTS) : ROW;
      if (list.length) setTool((t) => list[(list.indexOf(t) + 1) % list.length]);
    }, 2600);
    return () => clearInterval(id);
  }, [post]);

  useEffect(
    () =>
      rig("e-word", (M) => {
        const pour = slab(M, 19);
        const drops = twoDrops(M);
        const word = M.words[0];
        word.letters.forEach((l, i) => Object.assign(l, { dur: 0.6, k: i < now.current.want.length ? 1 : 0, grow: 0 }));
        return (dt, t) => {
          const { want, open } = now.current;
          const r = word.el.getBoundingClientRect();
          word.r = { x: r.left, y: r.top + M.sy, w: r.width, h: r.height };
          word.letters.forEach((l, i) => {
            const c = want[i];
            l.k += ((c ? 1 : 0) - l.k) * (M.still ? 1 : 1 - Math.exp(-dt * 10));
            const up = c && !open ? 1 : 0;
            l.grow = M.still ? up : l.grow + Math.max(-dt * 5, Math.min(dt * 3, up - l.grow));
            if (c && c !== (l.cb ?? l.ch) && l.t >= 1) {
              M.redraw(l, c);
              if (M.still) l.t = 1;
              else M.hit(l.x + (l.w * word.em) / 2, l.y - word.em * 0.35 - M.sy, word.em * 0.18, 0.8);
            }
          });
          M.layout(word);
          pour(open ? document.querySelector(".e-pic .media") : null, dt, t, { dk: document.querySelector(".e-pic [data-dark]") ? 1 : 0 });
          const well = document.querySelector(".e .d")!.getBoundingClientRect();
          drops(
            [-16, 16].map((o) => [well.left + well.width / 2 + o, well.top + well.height / 2 + M.sy, open ? 0 : 10]),
            dt,
          );
        };
      }),
    [],
  );

  const want = useMemo(() => post ?? [tool], [post, tool]);
  const fits = useMemo(() => projects.map((p) => fit(p, want)), [want]);
  const most = Math.max(...fits, 1);
  const p = open === null ? null : projects[open];
  const check = () => {
    if (draft.trim().length < 2) return;
    const found = KNOWN.filter((t) => has(draft, t));
    touched.current = true;
    setPost(found);
    const first = found.find((t) => t.length <= SLOTS);
    if (first) setTool(first);
    setDraft("");
  };
  return (
    <section className={p ? "e open" : "e"}>
      <h2 className="sr">Projects</h2>
      <div className="e-left">
        <p className="e-head">{post ? (post.length ? "Your job post asks for" : "No tool of mine in that post") : "Things I've built with"}</p>
        <div
          id="e-word"
          role="img"
          aria-label={tool}
          data-metal={"o".repeat(SLOTS)}
          data-chars={[
            ...new Set(
              KNOWN.filter((t) => t.length <= SLOTS)
                .join("")
                .replace(/ /g, ""),
            ),
          ].join("")}
          data-deep=""
        />
        <form
          className="ask"
          onSubmit={(e) => {
            e.preventDefault();
            check();
          }}
        >
          <textarea
            rows={1}
            maxLength={6000}
            placeholder="Paste a job post"
            aria-label="Paste a job post"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || e.shiftKey) return;
              e.preventDefault();
              check();
            }}
          />
          <span className="d" style={{ height: 52, overflow: "visible" }} />
          <button>Match</button>
        </form>
        {p ? (
          <div className="e-pic">
            <Media p={p} key={p.slug} />
          </div>
        ) : null}
      </div>
      {p ? (
        <article className="e-story" key={p.slug}>
          <Story p={p}>
            <button className="pill" onClick={() => setOpen(null)}>
              All projects
            </button>
          </Story>
        </article>
      ) : (
        <ol className="e-names">
          {projects.map((q, i) => {
            const f = fits[i] / most;
            return (
              <li key={q.slug}>
                <button
                  className={fits[i] ? "fit" : ""}
                  style={{ "--n": i, "--f": `"wdth" ${Math.round(72 + 28 * f)},"wght" ${Math.round(440 + 440 * f)}` } as React.CSSProperties}
                  onClick={() => setOpen(i)}
                >
                  {q.short}
                </button>
              </li>
            );
          })}
        </ol>
      )}
      <ul className="e-tools">
        {ROW.map((t) => {
          const n = projects.filter((q) => fit(q, [t])).length;
          const f = (n - 1) / 4;
          return (
            <li key={t}>
              <button
                aria-pressed={want.includes(t)}
                aria-label={`${t}, in ${n} ${n === 1 ? "project" : "projects"}`}
                style={{ "--f": `"wdth" ${Math.round(70 + 55 * Math.min(1, f))},"wght" ${Math.round(360 + 520 * Math.min(1, f))}` } as React.CSSProperties}
                onClick={() => {
                  touched.current = true;
                  setPost(null);
                  setOpen(null);
                  setTool(t);
                }}
              >
                {t}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
