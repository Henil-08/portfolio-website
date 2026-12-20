"use client";

// The logo at page scale. Four questions (rows) attend over the four featured projects (columns),
// computed live by the same engine as the query bar. The columns are ordered so the strongest
// match of each row sits on the diagonal, which is why it reads like the mark; the single best
// cell turns orange. A row is a button: it asks that question in the query bar below.
import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import { attend, indexOf, items } from "./engine";
import { ink } from "./ui";

const COLS = ["appsage", "freemoji", "verilog-coder", "rtl-coverage-agents"];
export const HERO_QUERIES = ["RAG chat", "diffusion LoRA", "fine-tune verilog", "agents that test chips"];
const TEMP = 1;

export default function HeroMap({ onAsk }: { onAsk: (q: string) => void }) {
  const cols = useMemo(() => COLS.map((s) => indexOf(`p:${s}`)), []);
  const grid = useMemo(() => HERO_QUERIES.map((q) => attend(`${q} `, TEMP, cols).weights), [cols]);
  const best = useMemo(() => {
    let b = [0, 0];
    grid.forEach((row, r) => row.forEach((w, c) => w > grid[b[0]][b[1]] && (b = [r, c])));
    return b;
  }, [grid]);
  const [hover, setHover] = useState<[number, number] | null>(null);
  const [hr, hc] = hover ?? best;

  return (
    <figure className="w-full">
      <div className="grid gap-[6px] [grid-template-columns:5.5rem_repeat(4,minmax(0,1fr))] sm:[grid-template-columns:8.5rem_repeat(4,minmax(0,1fr))]">
        <div className="att-label self-end pb-2 text-[10px]">query \ work</div>
        {cols.map((i, c) => {
          const p = items[i].project!;
          return (
            <Link
              key={p.slug}
              href={items[i].href}
              className={`att-rise group flex flex-col justify-end border-t pt-2 pb-2 transition-colors ${hc === c ? "border-[var(--ink)]" : "border-[var(--rule)]"}`}
              style={{ "--d": `${120 + c * 60}ms` } as CSSProperties}
            >
              <span className="font-mono text-[11px] text-[var(--graphite)] sm:text-[10px]">0{c + 1}</span>
              <span className="hidden text-[14px] leading-[1.15] font-semibold group-hover:underline sm:block">{p.name}</span>
              <span className="mt-1 hidden font-mono text-[12px] leading-tight sm:block">{p.headline.value}</span>
              <span className="hidden text-[11px] leading-tight text-[var(--graphite)] lg:block">{p.headline.label}</span>
            </Link>
          );
        })}
        {HERO_QUERIES.map((q, r) => (
          <Row key={q} r={r} q={q} weights={grid[r]} best={best} active={hr === r} onAsk={onAsk} setHover={setHover} />
        ))}
      </div>
      <figcaption className="mt-3 grid gap-x-6 gap-y-1 border-t border-[var(--rule)] pt-2 font-mono text-[11px] text-[var(--graphite)] [grid-template-columns:5.5rem_1fr] sm:[grid-template-columns:8.5rem_1fr]">
        <span>w {grid[hr][hc].toFixed(2)}</span>
        <span className="truncate text-[var(--ink)]" aria-live="polite">
          &ldquo;{HERO_QUERIES[hr]}&rdquo; → {items[cols[hc]].title}
        </span>
        <span>T {TEMP}</span>
        <span>Live attention over my featured work. Click a question to ask it.</span>
      </figcaption>
      <ol className="mt-6 border-t border-[var(--ink)] sm:hidden">
        {cols.map((i, c) => {
          const p = items[i].project!;
          return (
            <li key={p.slug} className="border-b border-[var(--rule)]">
              <Link href={items[i].href} className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-baseline gap-x-2 py-3">
                <span className="font-mono text-[11px] text-[var(--graphite)]">0{c + 1}</span>
                <span className="min-w-0">
                  <span className="block truncate text-[16px] font-semibold">{p.name}</span>
                  <span className="block truncate text-[13px] text-[var(--graphite)]">{p.tagline}</span>
                </span>
                <span className="font-mono text-[12px]">{p.headline.value}</span>
              </Link>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}

function Row({
  r,
  q,
  weights,
  best,
  active,
  onAsk,
  setHover,
}: {
  r: number;
  q: string;
  weights: number[];
  best: number[];
  active: boolean;
  onAsk: (q: string) => void;
  setHover: (v: [number, number] | null) => void;
}) {
  return (
    <>
      <button
        type="button"
        onClick={() => onAsk(q)}
        onFocus={() => setHover([r, weights.indexOf(Math.max(...weights))])}
        onBlur={() => setHover(null)}
        className={`flex items-center pr-1 text-left text-[12px] leading-[1.2] transition-colors sm:text-[14px] ${active ? "text-[var(--ink)]" : "text-[var(--graphite)]"} hover:text-[var(--ink)]`}
      >
        <span>
          {q}
          <span aria-hidden className="font-mono text-[11px]">&nbsp;↓</span>
        </span>
      </button>
      {weights.map((w, c) => {
        const isBest = best[0] === r && best[1] === c;
        return (
          <div
            key={c}
            aria-hidden
            data-cursor="hover"
            onClick={() => onAsk(q)}
            onPointerEnter={() => setHover([r, c])}
            onPointerLeave={() => setHover(null)}
            className="relative aspect-square"
          >
            <span
              data-best={isBest ? "" : undefined}
              className="att-cell att-draw absolute inset-0"
              style={{ opacity: isBest ? 1 : ink(w), "--d": `${300 + (r + c) * 60 + (isBest ? 360 : 0)}ms` } as CSSProperties}
            />
          </div>
        );
      })}
    </>
  );
}
