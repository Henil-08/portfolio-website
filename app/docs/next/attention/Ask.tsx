"use client";

// The signature interaction: the query bar, the attention matrix (rows are query tokens, columns
// are every project, paper, patent and role) and the work list that re-orders by attention.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { DOMAINS, projects } from "@/content/projects";
import { explain, items, projectWeights, type Attention } from "./engine";
import { Cell } from "./ui";

export const SUGGESTIONS = ["RAG", "chips", "vision", "fine-tuning", "MCP", "latency", "evaluation", "patents"];
export const TEMPS = [0.5, 1, 2] as const;

const SHORT_GROUP: Record<string, string> = Object.fromEntries([
  ...DOMAINS.map((d) => [d.label, { agents: "agents", genai: "genai", hardware: "hardware", vision: "vision", ml: "ml" }[d.id]]),
  ["Papers", "papers"],
  ["Patents", "patents"],
  ["Roles", "roles"],
]);

// column groups in matrix order
const GROUPS = items.reduce<{ label: string; n: number }[]>((acc, it) => {
  const last = acc[acc.length - 1];
  if (last && last.label === it.group) last.n++;
  else acc.push({ label: it.group, n: 1 });
  return acc;
}, []);

// ---------------------------------------------------------------- query bar

export function QueryBar({
  query,
  setQuery,
  temp,
  setTemp,
  tokens,
}: {
  query: string;
  setQuery: (q: string) => void;
  temp: number;
  setTemp: (t: number) => void;
  tokens: number;
}) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(t.tagName)) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div>
      <div className="flex items-stretch border-2 border-[var(--ink)] bg-[#fbfaf7]">
        <label htmlFor="att-q" className="sr-only">
          Ask what I&apos;ve built
        </label>
        <span aria-hidden className="hidden items-center pl-4 font-mono text-[13px] text-[var(--graphite)] sm:flex">
          q
        </span>
        <input
          ref={input}
          id="att-q"
          type="text"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && setQuery("")}
          placeholder="Ask what I've built with RAG, chips, vision..."
          className="min-w-0 flex-1 bg-transparent px-3 py-3 text-[17px] outline-none sm:py-4 sm:text-[22px]"
        />
        {query ? (
          <button type="button" onClick={() => setQuery("")} className="px-3 font-mono text-[11px] text-[var(--graphite)] hover:text-[var(--ink)]" aria-label="Clear the query">
            esc
          </button>
        ) : (
          <kbd aria-hidden className="hidden items-center px-4 font-mono text-[11px] text-[var(--graphite)] sm:flex">
            /
          </kbd>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setQuery(`${s} `)}
            aria-pressed={query.trim().toLowerCase() === s.toLowerCase()}
            className="border border-[var(--rule)] px-2.5 py-1 text-[13px] transition-colors hover:border-[var(--ink)] aria-pressed:border-[var(--ink)] aria-pressed:bg-[var(--ink)] aria-pressed:text-[var(--paper)]"
          >
            {s}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-3">
          <span className="font-mono text-[11px] text-[var(--graphite)]" aria-live="polite">
            {tokens} {tokens === 1 ? "token" : "tokens"}
          </span>
          <div role="radiogroup" aria-label="Softmax temperature" className="flex items-center border border-[var(--rule)]">
            <span className="px-2 font-mono text-[11px] text-[var(--graphite)]">T</span>
            {TEMPS.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={temp === t}
                onClick={() => setTemp(t)}
                className="px-2 py-1 font-mono text-[11px] transition-colors aria-checked:bg-[var(--ink)] aria-checked:text-[var(--paper)]"
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- matrix

type Pos = { r: number; c: number };

export function Matrix({ a }: { a: Attention }) {
  const router = useRouter();
  const [hover, setHover] = useState<Pos | null>(null);
  const [focus, setFocus] = useState<Pos>({ r: 0, c: 0 });
  const [focused, setFocused] = useState(false);
  const cells = useRef(new Map<string, HTMLDivElement>());

  const rowsN = a.tokens.length + 1; // + the summed row
  const sumRow = a.tokens.length;
  const fr = Math.min(focus.r, rowsN - 1);
  const fc = Math.min(focus.c, items.length - 1);
  const live = hover ?? (focused ? { r: fr, c: fc } : a.best >= 0 ? { r: sumRow, c: a.best } : null);
  const empty = a.tokens.length === 0;

  const move = (e: KeyboardEvent) => {
    const d: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], Home: [0, -999], End: [0, 999] };
    if (e.key === "Enter") {
      const it = items[fc];
      if (it) router.push(it.href);
      return;
    }
    const step = d[e.key];
    if (!step) return;
    e.preventDefault();
    const r = Math.max(0, Math.min(rowsN - 1, fr + step[0]));
    const c = Math.max(0, Math.min(items.length - 1, fc + step[1]));
    setFocus({ r, c });
    cells.current.get(`${r}:${c}`)?.focus();
  };

  return (
    <div className="hidden md:block">
      <div
        role="grid"
        aria-label="Attention of each query token over every project, paper, patent and role"
        aria-rowcount={rowsN + 1}
        className="grid gap-[2px] [grid-template-columns:7.5rem_repeat(var(--n),minmax(0,1fr))]"
        style={{ "--n": items.length } as React.CSSProperties}
        onKeyDown={move}
        onPointerLeave={() => setHover(null)}
      >
        {/* group bands */}
        <div role="presentation" />
        {GROUPS.map((g) => (
          <div key={g.label} role="presentation" title={g.label} className="overflow-hidden border-t border-[var(--ink)] pt-1 font-mono text-[10px] whitespace-nowrap text-[var(--graphite)]" style={{ gridColumn: `span ${g.n}` }}>
            {SHORT_GROUP[g.label]}
          </div>
        ))}
        {/* column labels, read bottom to top */}
        <div role="row" className="contents">
          <div role="columnheader" className="att-label self-end pb-1 text-[10px]">
            token \ item
          </div>
          {items.map((it, c) => {
            const on = live?.c === c;
            return (
              <div key={it.id} role="columnheader" className="relative h-[136px] overflow-hidden">
                <span
                  className={`absolute bottom-1 left-1/2 max-h-[132px] -translate-x-1/2 truncate text-[11px] leading-none [writing-mode:vertical-rl] rotate-180 transition-colors ${
                    on || c === a.best ? "font-semibold text-[var(--ink)]" : "text-[var(--graphite)]"
                  }`}
                >
                  {it.label}
                </span>
              </div>
            );
          })}
        </div>
        {/* rows: one per token, then the summed row */}
        {Array.from({ length: empty ? 1 : rowsN }, (_, r) => {
          const isSum = !empty && r === sumRow;
          const t = a.tokens[r];
          const ws = empty ? null : isSum ? a.weights : a.rows[r];
          return (
            <div role="row" key={isSum ? "sum" : t ? t.key : "empty"} className="contents">
              <div role="rowheader" className={`flex h-7 items-center truncate pr-2 font-mono text-[12px] ${isSum ? "mt-2 border-t border-[var(--ink)] font-semibold" : ""}`}>
                {empty ? <span className="text-[var(--graphite)]">∅</span> : isSum ? "Σ all tokens" : `${t.raw}${t.partial ? "…" : ""}`}
              </div>
              {items.map((it, c) => {
                const w = ws ? ws[c] : 0;
                const shade = Math.pow(w, 0.6);
                const best = isSum && c === a.best;
                const tabbable = !empty && r === fr && c === fc;
                return (
                  <div
                    key={it.id}
                    role="gridcell"
                    ref={(el) => {
                      if (el) cells.current.set(`${r}:${c}`, el);
                      else cells.current.delete(`${r}:${c}`);
                    }}
                    tabIndex={empty ? undefined : tabbable ? 0 : -1}
                    aria-label={empty ? undefined : `${isSum ? "All tokens" : t.raw} to ${it.title}: ${w.toFixed(2)}`}
                    data-cursor="hover"
                    onPointerEnter={() => !empty && setHover({ r, c })}
                    onFocus={() => {
                      setFocused(true);
                      setFocus({ r, c });
                    }}
                    onBlur={() => setFocused(false)}
                    onClick={() => !empty && router.push(it.href)}
                    className={`h-7 ${isSum ? "mt-2" : ""} ${live && live.c === c && !empty ? "bg-[#e6e4dc]" : ""}`}
                  >
                    <Cell w={empty ? 0 : shade} best={best} className="h-full w-full" />
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      <Inspector a={a} pos={empty ? null : live} />
    </div>
  );
}

function Inspector({ a, pos }: { a: Attention; pos: Pos | null }) {
  const sumRow = a.tokens.length;
  let head = "";
  let detail = "";
  let w = "";
  if (!a.tokens.length) {
    detail = "Type, or pick a suggestion. Each word becomes a row.";
  } else if (!a.matched) {
    detail = "Nothing matched. Try a suggestion.";
  } else if (pos) {
    const it = items[pos.c];
    if (pos.r === sumRow) {
      head = `Σ → ${it.title}`;
      w = a.weights[pos.c].toFixed(3);
      const parts = a.tokens.map((t, r) => `${t.raw} ${a.scores[r][pos.c].toFixed(2)}`);
      detail = `BM25 per token: ${parts.join(" · ")}`;
    } else {
      const t = a.tokens[pos.r];
      head = `${t.raw} → ${it.title}`;
      w = a.rows[pos.r][pos.c].toFixed(3);
      const m = explain(t, pos.c);
      detail = m.length
        ? `matched ${m.map((x) => `${x.forms.map(([f, n]) => (n > 1 ? `${f} ×${n}` : f)).join(", ")}${x.via === "exact" ? "" : ` (${x.via})`}`).join(" · ")}`
        : "no matching words here";
    }
  }
  return (
    <div className="mt-3 grid min-h-[48px] grid-cols-[7.5rem_1fr] gap-x-[2px] border-t border-[var(--rule)] pt-2 font-mono text-[12px]" aria-live="polite">
      <span className="text-[var(--graphite)]">{w ? `w ${w}` : "inspect"}</span>
      <span>
        {head && <span className="block truncate font-semibold">{head}</span>}
        <span className="block truncate text-[var(--graphite)]">{detail}</span>
      </span>
    </div>
  );
}

/** Small screens: the matrix turned on its side, top items as rows and tokens as columns. */
export function MatrixCompact({ a }: { a: Attention }) {
  const [pick, setPick] = useState<Pos | null>(null);
  const empty = a.tokens.length === 0;
  const top = useMemo(
    () =>
      a.matched
        ? a.weights
            .map((w, i) => [w, i] as const)
            .sort((x, y) => y[0] - x[0])
            .slice(0, 8)
            .map(([, i]) => i)
        : [],
    [a],
  );
  if (empty || !a.matched) {
    return (
      <p className="border-t border-[var(--rule)] pt-3 font-mono text-[12px] text-[var(--graphite)] md:hidden">
        {empty ? "Type, or pick a suggestion. Each word becomes a column." : "Nothing matched. Try a suggestion."}
      </p>
    );
  }
  const cols = a.tokens.length + 1;
  const live = pick ?? { r: a.tokens.length, c: a.best };
  return (
    <div className="md:hidden">
      <div className="grid gap-[2px]" style={{ gridTemplateColumns: `minmax(0,1fr) repeat(${cols}, 30px)` }}>
        <span className="att-label self-end pb-1 text-[10px]">top items</span>
        {a.tokens.map((t) => (
          <span key={t.key} className="h-16 overflow-hidden">
            <span className="mx-auto block max-h-16 truncate font-mono text-[11px] [writing-mode:vertical-rl] rotate-180">{t.raw}</span>
          </span>
        ))}
        <span className="h-16 overflow-hidden">
          <span className="flex h-full items-end justify-center pb-1 font-mono text-[12px] font-semibold">Σ</span>
        </span>
        {top.map((i) => (
          <div key={items[i].id} className="contents">
            <Link href={items[i].href} className={`truncate pr-2 text-[13px] leading-[30px] ${i === a.best ? "font-semibold" : ""}`}>
              {items[i].label}
            </Link>
            {a.tokens.map((t, r) => (
              <button key={t.key} type="button" aria-label={`${t.raw} to ${items[i].title}: ${a.rows[r][i].toFixed(2)}`} onClick={() => setPick({ r, c: i })} className="h-[30px]">
                <Cell w={a.rows[r][i]} className="h-full w-full" />
              </button>
            ))}
            <button type="button" aria-label={`All tokens to ${items[i].title}: ${a.weights[i].toFixed(2)}`} onClick={() => setPick({ r: a.tokens.length, c: i })} className="h-[30px]">
              <Cell w={a.weights[i]} best={i === a.best} className="h-full w-full" />
            </button>
          </div>
        ))}
      </div>
      <InspectorCompact a={a} pos={live} />
    </div>
  );
}

function InspectorCompact({ a, pos }: { a: Attention; pos: Pos }) {
  const it = items[pos.c];
  const isSum = pos.r === a.tokens.length;
  const t = a.tokens[pos.r];
  const w = isSum ? a.weights[pos.c] : a.rows[pos.r][pos.c];
  const m = isSum ? [] : explain(t, pos.c);
  return (
    <div className="mt-3 border-t border-[var(--rule)] pt-2 font-mono text-[12px]" aria-live="polite">
      <span className="block font-semibold">
        {isSum ? "Σ" : t.raw} → {it.title}
      </span>
      <span className="block text-[var(--graphite)]">
        w {w.toFixed(3)}
        {!isSum && (m.length ? ` · matched ${m.map((x) => x.forms.map(([f]) => f).join(", ")).join(" · ")}` : " · no matching words")}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------- work list

const domainLabel = (id: string) => DOMAINS.find((d) => d.id === id)?.label ?? id;

export function WorkList({ a, temp }: { a: Attention; temp: number }) {
  const reduce = useReducedMotion();
  const active = a.tokens.length > 0 && a.matched;
  const rows = useMemo(() => {
    const pw = projectWeights(a, temp);
    const base = projects.map((p, order) => {
      const i = items.findIndex((x) => x.id === `p:${p.slug}`);
      return { p, i, order, w: active ? (pw.get(i) ?? 0) : 0 };
    });
    const max = Math.max(...base.map((b) => b.w), 1e-9);
    const sorted = active
      ? [...base].sort((x, y) => y.w - x.w || x.order - y.order)
      : [...base].sort((x, y) => Number(!!y.p.featured) - Number(!!x.p.featured) || x.order - y.order);
    return sorted.map((b) => ({ ...b, rel: active ? b.w / max : b.p.featured ? 1 : 0.12 }));
  }, [a, active, temp]);

  return (
    <ol className="border-t border-[var(--ink)]">
      <li aria-hidden className="hidden grid-cols-[20px_36px_minmax(0,1fr)_200px_170px_56px] items-end gap-x-4 border-b border-[var(--rule)] py-2 md:grid">
        <span />
        <span className="att-label text-[10px]">#</span>
        <span className="att-label text-[10px]">project</span>
        <span className="att-label text-[10px]">headline</span>
        <span className="att-label text-[10px]">domain</span>
        <span className="att-label text-right text-[10px]">w</span>
      </li>
      {rows.map((row, rank) => {
        const best = active && row.i === a.best;
        return (
          <motion.li
            key={row.p.slug}
            layout={reduce ? false : "position"}
            transition={{ type: "spring", stiffness: 520, damping: 44, mass: 0.8 }}
            className="border-b border-[var(--rule)]"
          >
            <Link
              href={items[row.i].href}
              className="group grid grid-cols-[16px_minmax(0,1fr)_auto] items-center gap-x-3 py-3 transition-colors hover:bg-[#ebe9e2] md:grid-cols-[20px_36px_minmax(0,1fr)_200px_170px_56px] md:gap-x-4"
            >
              <Cell w={row.rel} best={best} className="h-4 w-4 md:h-5 md:w-5" />
              <span className="hidden font-mono text-[12px] text-[var(--graphite)] md:block">{String(rank + 1).padStart(2, "0")}</span>
              <span className="min-w-0">
                <span className={`block truncate text-[16px] leading-tight md:text-[17px] ${row.rel > 0.5 ? "font-semibold" : "font-medium"}`}>
                  {row.p.name}
                  {!active && row.p.featured && <span className="ml-2 align-middle font-mono text-[10px] font-normal text-[var(--graphite)] uppercase">featured</span>}
                </span>
                <span className="block truncate text-[14px] text-[var(--graphite)]">{row.p.tagline}</span>
                <span className="mt-1 block truncate font-mono text-[12px] md:hidden">
                  {row.p.headline.value} <span className="text-[var(--graphite)]">{row.p.headline.label}</span>
                </span>
              </span>
              <span className="hidden min-w-0 md:block">
                <span className="block truncate font-mono text-[14px]">{row.p.headline.value}</span>
                <span className="block truncate text-[12px] text-[var(--graphite)]">{row.p.headline.label}</span>
              </span>
              <span className="hidden truncate text-[13px] text-[var(--graphite)] md:block">{domainLabel(row.p.domain)}</span>
              <span className="text-right font-mono text-[12px] text-[var(--graphite)]">{active ? row.w.toFixed(2) : "→"}</span>
            </Link>
          </motion.li>
        );
      })}
    </ol>
  );
}
