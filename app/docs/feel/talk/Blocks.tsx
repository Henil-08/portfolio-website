"use client";

// The rich blocks an answer builds after its words: cards, a number strip, rows, links, specs.
// Each block rises in on its own beat (--i); prefers-reduced-motion shows them still.
import { useEffect, useState } from "react";
import type { Block, Card, Num, Row } from "./brain";

type Ask = (q: string) => void;

const Arrow = ({ up }: { up?: boolean }) => (
  <svg className="tk-arrow" viewBox="0 0 16 16" width="14" height="14" aria-hidden>
    {up ? <path d="M4.5 11.5 11.5 4.5M6 4.5h5.5V10" /> : <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />}
  </svg>
);

/** Counts the first number in a value up from zero; text around it stays put. */
function Count({ value, delay = 0 }: { value: string; delay?: number }) {
  const m = value.match(/\d+(?:\.\d+)?/);
  const target = m ? parseFloat(m[0]) : 0;
  const dec = m && m[0].includes(".") ? m[0].split(".")[1].length : 0;
  const [v, setV] = useState<number | null>(null);
  useEffect(() => {
    if (!m || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const t0 = performance.now() + delay;
    const step = (t: number) => {
      const k = Math.max(0, Math.min(1, (t - t0) / 900));
      const e = 1 - Math.pow(1 - k, 4);
      setV(target * e);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, delay]);
  if (!m || v === null) return <>{value}</>;
  const i = m.index ?? 0;
  return (
    <>
      {value.slice(0, i)}
      {v.toFixed(dec)}
      {value.slice(i + m[0].length)}
    </>
  );
}

/** "50h → 11h" sets the before small and the after large. */
function Value({ value, delay = 0 }: { value: string; delay?: number }) {
  const parts = value.split(" → ");
  if (parts.length === 2)
    return (
      <span className="tk-val tk-val-delta">
        <span className="tk-val-from">{parts[0]}</span>
        <svg className="tk-val-arrow" viewBox="0 0 40 16" aria-hidden>
          <path d="M1 8h36M31 2.5 37 8l-6 5.5" />
        </svg>
        <span className="tk-val-to">
          <Count value={parts[1]} delay={delay} />
        </span>
      </span>
    );
  return (
    <span className="tk-val">
      <Count value={value} delay={delay} />
    </span>
  );
}

function Cards({ items, ask, base }: { items: Card[]; ask: Ask; base: number }) {
  return (
    <div className="tk-cards">
      {items.map((c, i) => (
        <button key={c.key} type="button" className={`tk-card ${i === 0 ? "is-lead" : ""}`} style={{ "--i": i } as React.CSSProperties} onClick={() => ask(c.ask)}>
          <span className="tk-card-plate">
            <span className="tk-card-n">{String(i + 1).padStart(2, "0")}</span>
            <Value value={c.value} delay={base + i * 70} />
            <span className="tk-card-label">{c.label}</span>
          </span>
          <span className="tk-card-body">
            <span className="tk-card-name">
              {c.name}
              <Arrow />
            </span>
            <span className="tk-card-tag">{c.tagline}</span>
            <span className="tk-card-stack">{c.stack.join(" · ")}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function Numbers({ items, ask, base }: { items: Num[]; ask: Ask; base: number }) {
  return (
    <div className={`tk-nums n-${items.length}`}>
      {items.map((n, i) => {
        const inner = (
          <>
            <Value value={n.value} delay={base + i * 70} />
            <span className="tk-num-label">{n.label}</span>
            {n.ask && (
              <span className="tk-num-go">
                Where from <Arrow />
              </span>
            )}
          </>
        );
        return n.ask ? (
          <button key={n.label} type="button" className="tk-num" style={{ "--i": i } as React.CSSProperties} onClick={() => ask(n.ask!)}>
            {inner}
          </button>
        ) : (
          <div key={n.label} className="tk-num" style={{ "--i": i } as React.CSSProperties}>
            {inner}
          </div>
        );
      })}
    </div>
  );
}

function Rows({ items, title }: { items: Row[]; title?: string }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="tk-rows">
      {title && <div className="tk-block-title">{title}</div>}
      {items.map((r, i) => {
        const can = !!r.more?.length;
        const isOpen = open === i;
        const head = (
          <>
            <span className="tk-row-a">{r.a}</span>
            <span className="tk-row-b">{r.b}</span>
            <span className="tk-row-c">{r.c}</span>
            {can && <span className="tk-row-x" aria-hidden />}
          </>
        );
        return (
          <div key={`${r.b}-${i}`} className={`tk-row ${isOpen ? "is-open" : ""}`} style={{ "--i": i } as React.CSSProperties}>
            {can ? (
              <button type="button" className="tk-row-head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)}>
                {head}
              </button>
            ) : (
              <div className="tk-row-head">{head}</div>
            )}
            {can && (
              <div className="tk-row-more" hidden={!isOpen}>
                <ul>
                  {r.more!.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function BlockView({ block, ask, i }: { block: Block; ask: Ask; i: number }) {
  const style = { "--b": i } as React.CSSProperties;
  switch (block.kind) {
    case "cards":
      return (
        <section className="tk-block" style={style}>
          <Cards items={block.items} ask={ask} base={i * 140 + 120} />
        </section>
      );
    case "numbers":
      return (
        <section className="tk-block" style={style}>
          <Numbers items={block.items} ask={ask} base={i * 140 + 120} />
        </section>
      );
    case "rows":
      return (
        <section className="tk-block" style={style}>
          <Rows items={block.items} title={block.title} />
        </section>
      );
    case "focus":
      return (
        <section className="tk-block" style={style}>
          <div className="tk-focus">
            {block.items.map((f, j) => (
              <button key={f.title} type="button" className="tk-focus-item" style={{ "--i": j } as React.CSSProperties} onClick={() => ask(f.ask)}>
                <span className="tk-focus-n">{String(j + 1).padStart(2, "0")}</span>
                <span className="tk-focus-t">{f.title}</span>
                <span className="tk-focus-b">{f.body}</span>
                <span className="tk-focus-go">
                  {f.ask} <Arrow />
                </span>
              </button>
            ))}
          </div>
        </section>
      );
    case "links":
      return (
        <section className="tk-block" style={style}>
          <div className="tk-links">
            {block.items.map((l, j) => (
              <a key={l.label} className="tk-link" href={l.href} target={l.href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer" style={{ "--i": j } as React.CSSProperties}>
                <span className="tk-link-l">{l.label}</span>
                <span className="tk-link-n">{l.note}</span>
                <Arrow up />
              </a>
            ))}
          </div>
        </section>
      );
    case "specs":
      return (
        <section className="tk-block" style={style}>
          <dl className={`tk-specs n-${block.rows.length}`}>
            {block.rows.map(([k, v], j) => (
              <div key={k} className="tk-spec" style={{ "--i": j } as React.CSSProperties}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      );
    case "points":
      return (
        <section className="tk-block" style={style}>
          <ol className="tk-points">
            {block.items.map((p, j) => (
              <li key={p} style={{ "--i": j } as React.CSSProperties}>
                {p}
              </li>
            ))}
          </ol>
        </section>
      );
    case "tags":
      return (
        <section className="tk-block" style={style}>
          <div className="tk-tags">
            {block.groups.map((g, j) => (
              <div key={g.group} className="tk-tag-row" style={{ "--i": j } as React.CSSProperties}>
                <span className="tk-tag-g">{g.group}</span>
                <span className="tk-tag-items">
                  {g.items.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </span>
              </div>
            ))}
          </div>
        </section>
      );
  }
}
