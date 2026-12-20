"use client";

import { useEffect, useRef, useState } from "react";
import { DOMAINS } from "@/content/projects";
import { experience } from "@/content/experience";
import { DOMAIN_COUNT, LONG_TAIL, MATRIX_TECH, ROWS, timeline, type Bar } from "./data";
import { Ref, useLinked, useSelectable, type Lit } from "./Linked";

function useWidth<T extends HTMLElement>(fallback: number) {
  const ref = useRef<T>(null);
  const [w, setW] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

const dim = (lit: Lit | null, on: boolean) => (lit && !on ? "mc-dim" : undefined);

/* ---------------- Figure 1a: training timeline ---------------- */

function RoleBar({ b, x, y, w, label }: { b: Bar; x: number; y: number; w: number; label: string | null }) {
  const { lit } = useLinked();
  const i = b.role!;
  const h = useSelectable({ t: "role", i });
  const on = !!lit && lit.roles.has(i);
  const r = experience[i];
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${r.company}, ${r.title}, ${r.dates}`}
      className={`mc-bar ${dim(lit, on) ?? ""}`}
      data-on={on || undefined}
      {...h}
    >
      <rect x={x} y={y - 9} width={Math.max(w, 6)} height={22} fill="transparent" />
      <rect className="mc-bar-line" x={x} y={y} width={Math.max(w, 3)} height={5} />
      {b.open && <path className="mc-bar-line" d={`M${x + w} ${y - 2} l5 4.5 l-5 4.5 z`} />}
      {label && (
        <text x={x} y={y - 4} className="mc-svg-label">
          {label}
        </text>
      )}
    </g>
  );
}

export function Timeline({ now }: { now: number }) {
  const [ref, W] = useWidth<HTMLDivElement>(720);
  const { lit } = useLinked();
  const t = timeline(now);
  const gutter = W < 520 ? 0 : 96;
  const right = 14;
  const x = (m: number) => gutter + ((m - t.from) / (t.to - t.from)) * (W - gutter - right);
  const lane = 26;
  const compact = W < 520;
  const schoolLanes = Math.max(...t.school.map((b) => b.lane)) + 1;
  const roleLanes = Math.max(...t.roles.map((b) => b.lane)) + 1;
  const top = 12;
  const groupH = compact ? 18 : 0;
  const ySchool = (l: number) => top + groupH + 14 + l * lane;
  const yRole = (l: number) => ySchool(schoolLanes - 1) + lane + groupH + 6 + l * lane;
  const yOut = yRole(roleLanes - 1) + lane + groupH;
  const H = yOut + 34;
  const years: number[] = [];
  for (let m = t.from; m <= t.to; m += 12) years.push(m);
  const step = compact ? 2 : 1;

  const fit = (b: Bar, list: Bar[], text: string) => {
    const next = list.filter((o) => o.lane === b.lane && o.start > b.start).sort((a, c) => a.start - c.start)[0];
    const room = (next ? x(next.start) : W) - x(b.start) - 8;
    return text.length * 6.2 <= room ? text : null;
  };
  const short = (s: string) => s.replace(/ (Corporation|University|Sportech|Collegiate Club)$/, "").replace(", PBC", "").replace(/^Team /, "");

  return (
    <div ref={ref} className="mc-fig-svg">
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Timeline of education, roles and publications">
        {years.map((m, i) => (
          <g key={m}>
            <line x1={x(m)} x2={x(m)} y1={top - 4} y2={H - 16} className="mc-grid" />
            {i % step === 0 && m < t.to && (
              <text x={x(m) + 3} y={H - 4} className="mc-svg-tick">
                {Math.floor(m / 12)}
              </text>
            )}
          </g>
        ))}
        <line x1={x(now)} x2={x(now)} y1={top - 4} y2={H - 16} className="mc-now" />
        {gutter > 0 ? (
          <>
            <text x={0} y={ySchool(0) + 5} className="mc-svg-group">Education</text>
            <text x={0} y={yRole(0) + 5} className="mc-svg-group">Roles</text>
            <text x={0} y={yOut + 5} className="mc-svg-group">Papers, patent</text>
          </>
        ) : (
          <>
            <text x={0} y={ySchool(0) - 22} className="mc-svg-group">Education</text>
            <text x={0} y={yRole(0) - 22} className="mc-svg-group">Roles</text>
            <text x={0} y={yOut - 12} className="mc-svg-group">Papers, patent</text>
          </>
        )}
        {t.school.map((b) => {
          const w = x(b.end + 1) - x(b.start) - 2;
          const label = fit(b, t.school, short(b.label) + " · " + b.sub.split(",")[0]) ?? fit(b, t.school, short(b.label));
          return (
            <g key={b.key} className={lit ? "mc-dim" : undefined}>
              <title>{`${b.label}, ${b.sub}`}</title>
              <rect className="mc-bar-edu" x={x(b.start)} y={ySchool(b.lane)} width={w} height={5} />
              {label && (
                <text x={x(b.start)} y={ySchool(b.lane) - 4} className="mc-svg-label">
                  {label}
                </text>
              )}
            </g>
          );
        })}
        {t.roles.map((b) => (
          <RoleBar
            key={b.key}
            b={b}
            x={x(b.start)}
            y={yRole(b.lane)}
            w={x(b.end + 1) - x(b.start) - 2}
            label={fit(b, t.roles, short(b.label))}
          />
        ))}
        {t.papers.map((p) => (
          <g key={p.key} className={lit ? "mc-dim" : undefined}>
            <title>{`${p.label} (${p.sub})`}</title>
            <circle cx={x(p.at + 0.5)} cy={yOut + 2.5} r={4} className="mc-pub" />
          </g>
        ))}
        {t.pats.map((p) => (
          <g key={p.key} className={lit ? "mc-dim" : undefined}>
            <title>{`${p.label} (${p.sub})`}</title>
            <rect x={x(p.at + 0.5) - 4} y={yOut - 1.5} width={8} height={8} className="mc-pat" />
          </g>
        ))}
      </svg>
    </div>
  );
}

/* ---------------- Figure 1b: projects by domain ---------------- */

function Cell({ slug }: { slug: string }) {
  const { lit, pool } = useLinked();
  const r = ROWS.find((p) => p.slug === slug)!;
  const h = useSelectable({ t: "project", slug });
  const on = !!lit && lit.projects.has(slug);
  const out = !pool.includes(r);
  return (
    <button
      type="button"
      className="mc-cell"
      data-q={r.specs?.length ? "" : undefined}
      data-feat={r.featured ? "" : undefined}
      data-on={on || undefined}
      data-out={out || undefined}
      data-dim={(lit && !on) || undefined}
      aria-label={`${r.id} ${r.name}: ${r.headline.value} ${r.headline.label}`}
      title={`${r.id} ${r.name}`}
      {...h}
    >
      {r.id.slice(1)}
    </button>
  );
}

export function Domains() {
  const order = (d: string) =>
    ROWS.filter((r) => r.domain === d).sort((a, b) => (b.specs?.length ?? 0) - (a.specs?.length ?? 0) || a.n - b.n);
  return (
    <div className="mc-domains">
      {DOMAINS.map((d) => (
        <div key={d.id} className="mc-domain">
          <div className="mc-domain-label">
            <Ref f={{ t: "domain", d: d.id }}>{d.label}</Ref>
            <span className="mc-domain-n">{DOMAIN_COUNT[d.id]}</span>
          </div>
          <div className="mc-domain-cells">
            {order(d.id).map((r) => (
              <Cell key={r.slug} slug={r.slug} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------------- Figure 2: stack co-occurrence ---------------- */

export function Matrix() {
  const { lit, pool, hover, pin, focus } = useLinked();
  const [ref, avail] = useWidth<HTMLDivElement>(510);
  const n = MATRIX_TECH.length;
  const pad = 4;
  const labelW = avail < 420 ? 92 : 104;
  // cells shrink on narrow screens so the whole matrix fits without sideways scrolling
  const c = Math.max(12, Math.min(20, Math.floor(((avail - pad - labelW) / n) * 2) / 2));
  const W = pad + n * c + labelW;
  const H = pad + n * c + 6;
  const count = (a: string, b: string) => pool.filter((r) => r.stack.includes(a) && r.stack.includes(b)).length;
  const counts = MATRIX_TECH.map((a, i) => MATRIX_TECH.map((b, j) => (j <= i ? count(a, b) : 0)));
  const max = Math.max(1, ...counts.flatMap((row, i) => row.filter((_, j) => j < i)));
  // A selected tool lights its own row and column; anything else lights every pair its projects use.
  const litCell = (a: string, b: string) => {
    if (!lit) return false;
    if (focus?.t === "tech") {
      const pair = [a, b];
      if (!pair.includes(focus.a) || (focus.b && !pair.includes(focus.b))) return false;
    }
    return pool.some((r) => lit.projects.has(r.slug) && r.stack.includes(a) && r.stack.includes(b));
  };

  const fa = focus?.t === "tech" ? MATRIX_TECH.indexOf(focus.a) : -1;
  const fb = focus?.t === "tech" && focus.b ? MATRIX_TECH.indexOf(focus.b) : fa;
  const row = Math.max(fa, fb);
  const col = Math.min(fa, fb);

  const mouse = (f: Parameters<typeof hover>[0]) => ({
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && hover(f),
    onPointerLeave: (e: React.PointerEvent) => e.pointerType === "mouse" && hover(null),
  });

  return (
    <div ref={ref} className="mc-matrix-scroll" data-small={c < 16 || undefined}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="mc-matrix" role="group" aria-label="Stack co-occurrence matrix">
        {row >= 0 && (
          <g className="mc-cross" aria-hidden>
            <rect x={pad} y={pad + row * c} width={(row + 1) * c} height={c} />
            {col !== row && <rect x={pad + col * c} y={pad + col * c} width={c} height={(n - col) * c} />}
            {col === row && <rect x={pad + row * c} y={pad + row * c} width={c} height={(n - row) * c} />}
          </g>
        )}
        {MATRIX_TECH.map((a, i) =>
          MATRIX_TECH.slice(0, i).map((b, j) => {
            const k = counts[i][j];
            const x = pad + j * c;
            const y = pad + i * c;
            const on = k > 0 && litCell(a, b);
            const s = k ? 5 + (c - 9) * Math.sqrt(k / max) : 0;
            return (
              <g key={`${a}|${b}`}>
                <rect x={x + 0.5} y={y + 0.5} width={c - 1} height={c - 1} className="mc-mx-bg" />
                {k > 0 && (
                  <g
                    className={`mc-mx-hit ${dim(lit, on) ?? ""}`}
                    {...mouse({ t: "tech", a, b })}
                    onClick={() => pin({ t: "tech", a, b })}
                  >
                    <title>{`${a} with ${b}: ${k} project${k === 1 ? "" : "s"}`}</title>
                    <rect x={x} y={y} width={c} height={c} fill="transparent" />
                    <rect x={x + (c - s) / 2} y={y + (c - s) / 2} width={s} height={s} className="mc-mx-sq" data-on={on || undefined} />
                  </g>
                )}
              </g>
            );
          }),
        )}
        {MATRIX_TECH.map((a, i) => {
          const k = counts[i][i];
          const on = !!lit && lit.techs.has(a) && k > 0;
          const x = pad + i * c;
          const y = pad + i * c;
          return (
            <g
              key={a}
              role="button"
              tabIndex={0}
              aria-label={`${a}: ${k} project${k === 1 ? "" : "s"}`}
              className={`mc-mx-diag ${dim(lit, on) ?? ""}`}
              data-on={on || undefined}
              data-zero={k === 0 || undefined}
              {...mouse({ t: "tech", a })}
              onFocus={() => hover({ t: "tech", a })}
              onBlur={() => hover(null)}
              onClick={() => pin({ t: "tech", a })}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  pin({ t: "tech", a });
                }
              }}
            >
              <rect x={x} y={y} width={c + labelW} height={c} fill="transparent" />
              <rect x={x + 1.5} y={y + 1.5} width={c - 3} height={c - 3} className="mc-mx-dbox" />
              <text x={x + c / 2} y={y + c / 2 + 3.5} textAnchor="middle" className="mc-mx-dn">
                {k}
              </text>
              <text x={x + c + 6} y={y + c / 2 + 4} className="mc-mx-label">
                {a}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function LongTail() {
  return (
    <p className="mc-tail">
      {LONG_TAIL.map((t, i) => (
        <span key={t}>
          <Ref f={{ t: "tech", a: t }}>{t}</Ref>
          {i < LONG_TAIL.length - 1 ? <span className="mc-tail-sep"> · </span> : null}
        </span>
      ))}
    </p>
  );
}
