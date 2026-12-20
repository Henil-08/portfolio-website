"use client";

// Home: the career as a root span with child spans on a real time axis (dates from
// content/experience.ts). Rows open to show the span's points; a #span-<id> hash opens one.
import Link from "next/link";
import { useState, useSyncExternalStore, type CSSProperties } from "react";
import { projects } from "@/content/projects";
import { careerSpans, chapters, fmtDuration, fmtMonth, placedSlugs, yearOf, type Span } from "./data";
import { SectionHead, wrap } from "./Sections";

const subHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

export default function Career({ now }: { now: number }) {
  const spans = careerSpans();
  const start = Math.min(...spans.map((s) => s.start));
  const x0 = yearOf(start) * 12; // axis from January of the first year
  const x1 = now + 5; // a little room after "now" for the live head
  const W = x1 - x0;
  const pct = (m: number) => `${((m - x0) / W) * 100}%`;
  const wid = (a: number, b: number) => `${((b - a) / W) * 100}%`;
  const years: number[] = [];
  for (let y = yearOf(x0); y * 12 <= x1; y++) years.push(y);

  const hash = useSyncExternalStore(
    subHash,
    () => window.location.hash,
    () => "",
  );
  const [manual, setManual] = useState<Record<string, boolean>>({});
  const isOpen = (id: string) => manual[id] ?? hash === `#span-${id}`;
  const toggle = (id: string) => setManual((m) => ({ ...m, [id]: !isOpen(id) }));

  const grid: CSSProperties = { ["--year" as string]: `${(12 / W) * 100}%`, ["--x0" as string]: "0" };
  const caps = chapters(now);
  const unplaced = projects.length - placedSlugs.size;

  return (
    <section id="career" className={`${wrap} scroll-mt-16 pt-20 md:pt-28`}>
      <SectionHead
        n="01"
        label="Career"
        mono
        title="henil.run()"
        aside={`${fmtMonth(start)} → now`}
        deck="Every role and degree I've had, on one time axis. Open a span to see what happened inside it."
      />

      <div className="mt-12 border-y hair" role="list" aria-label="Career spans">
        {/* axis */}
        <Row
          label={<span className="label">time</span>}
          grid={grid}
          track={
            <>
              {years.map((y) => (
                <span
                  key={y}
                  className="mono tnum absolute top-1/2 -translate-y-1/2 pl-1.5 text-[11px] text-[var(--mute)]"
                  style={{ left: pct(y * 12) }}
                >
                  <span className="hidden sm:inline">{y}</span>
                  <span className="sm:hidden">{y % 2 ? "" : `’${String(y).slice(2)}`}</span>
                </span>
              ))}
              <NowLine at={pct(now)} label />
            </>
          }
          h="h-10"
        />

        {/* story chapters on the same axis */}
        <Row
          label={<span className="label">story</span>}
          grid={grid}
          track={
            <>
              {caps.map((c, i) => {
                const end = caps[i + 1]?.start ?? x1;
                return (
                  <span
                    key={c.lap}
                    title={`${c.years}: ${c.title}`}
                    className="absolute inset-y-2 overflow-hidden border-l border-[var(--ink)] pl-1.5"
                    style={{ left: pct(c.start), width: `calc(${wid(c.start, end)} - 2px)` }}
                  >
                    <span className="mono block truncate text-[11px] leading-[14px] text-[var(--ink2)]">
                      <span className="mute">{String(c.lap).padStart(2, "0")}</span> <span className="hidden sm:inline">{c.place}</span>
                    </span>
                    <span className="hidden truncate text-[11.5px] leading-[14px] text-[var(--mute)] lg:block">{c.title}</span>
                  </span>
                );
              })}
              <NowLine at={pct(now)} />
            </>
          }
          h="h-12"
        />

        {/* root span */}
        <Row
          grid={grid}
          h="h-14"
          label={
            <div className="min-w-0">
              <div className="mono text-[14.5px]">henil.run()</div>
              <div className="mono text-[11.5px] text-[var(--mute)]">root · {fmtDuration(start, now)}</div>
            </div>
          }
          track={
            <>
              <span className="bar bar-root grow" style={{ left: pct(start), width: wid(start, now), ["--d" as string]: "1400ms" }} />
              <span className="head" style={{ left: pct(now) }} />
              <NowLine at={pct(now)} />
            </>
          }
        />

        {spans.map((s, i) => (
          <SpanRow
            key={s.id}
            last={s.kind !== "project" && !spans.slice(i + 1).some((x) => x.kind !== "project")}
            lastChild={s.kind === "project" && spans[i + 1]?.kind !== "project"}
            s={s}
            i={i}
            now={now}
            pct={pct}
            wid={wid}
            rightFrom={x0 + W * 0.72}
            grid={grid}
            open={isOpen(s.id)}
            onToggle={() => toggle(s.id)}
          />
        ))}
      </div>
      <p className="mono mt-4 text-[12px] text-[var(--mute)]">
        {placedSlugs.size} projects sit under the role they came from. The other {unplaced} have no dates in my notes, so they are not on
        this axis.{" "}
        <a href="#work" className="ul text-[var(--ink2)]">
          See them under Work
        </a>
        .
      </p>
    </section>
  );
}

function NowLine({ at, label }: { at: string; label?: boolean }) {
  return (
    <span className="pointer-events-none absolute inset-y-0 w-px bg-[var(--live)]" style={{ left: at }} aria-hidden>
      {label ? (
        <span className="mono absolute right-1.5 top-1/2 hidden -translate-y-1/2 text-[11px] text-[var(--live)] sm:block">now</span>
      ) : null}
    </span>
  );
}

/** Tree connectors: the root's line on the left, a second level for projects under a role. */
function Tree({ kind, last, lastChild }: { kind: Span["kind"]; last: boolean; lastChild: boolean }) {
  const line = "absolute w-px bg-[var(--rule)]";
  const tick = "absolute top-1/2 h-px bg-[var(--rule)]";
  return (
    <span className="hidden sm:block" aria-hidden>
      <span className={`${line} left-1.5 top-0 ${last ? "h-1/2" : "bottom-0"}`} />
      {kind === "project" ? (
        <>
          <span className={`${line} top-0 ${lastChild ? "h-1/2" : "bottom-0"}`} style={{ left: 22 }} />
          <span className={tick} style={{ left: 22, width: 8 }} />
        </>
      ) : (
        <span className={tick} style={{ left: 6, width: 8 }} />
      )}
    </span>
  );
}

function Row({ label, track, grid, h = "h-[52px]" }: { label: React.ReactNode; track: React.ReactNode; grid: CSSProperties; h?: string }) {
  return (
    <div
      role="listitem"
      className="grid grid-cols-1 border-b hair2 last:border-b-0 sm:grid-cols-[minmax(0,300px)_1fr] lg:grid-cols-[minmax(0,340px)_1fr]"
    >
      <div className="flex items-center px-1 pt-3 sm:pt-0">{label}</div>
      <div className={`wf-grid relative ${h}`} style={grid}>
        {track}
      </div>
    </div>
  );
}

function SpanRow({
  s,
  i,
  now,
  pct,
  wid,
  rightFrom,
  grid,
  open,
  onToggle,
  last,
  lastChild,
}: {
  s: Span;
  last: boolean;
  lastChild: boolean;
  i: number;
  now: number;
  pct: (m: number) => string;
  wid: (a: number, b: number) => string;
  rightFrom: number;
  grid: CSSProperties;
  open: boolean;
  onToggle: () => void;
}) {
  const end = s.end ?? now;
  const live = s.end === null;
  const left = pct(s.start);
  const width = wid(s.start, end + 1);
  const rightHeavy = end > rightFrom;
  const indent = s.kind === "project" ? "pl-8" : "pl-4";
  const barClass = s.kind === "edu" ? "bar-edu" : s.kind === "project" ? "bar-project" : live ? "bar-role bar-live" : "bar-role";
  const panelId = `panel-${s.id}`;

  return (
    <div id={`span-${s.id}`} role="listitem" className="scroll-mt-20 border-b hair2 last:border-b-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className="wf-row grid w-full grid-cols-1 text-left sm:grid-cols-[minmax(0,300px)_1fr] lg:grid-cols-[minmax(0,340px)_1fr]"
      >
        <span className={`relative flex min-w-0 items-center gap-3 pr-3 pt-3 sm:pt-0 ${indent}`}>
          <Tree kind={s.kind} last={last} lastChild={lastChild} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] leading-[20px]">{s.kind === "project" ? s.title : s.org}</span>
            <span className="mono block truncate text-[11.5px] leading-[16px] text-[var(--mute)]">
              {s.op} · {fmtDuration(s.start, end)}
            </span>
          </span>
          <span className={`mono shrink-0 text-[13px] text-[var(--mute)] transition-transform ${open ? "rotate-45" : ""}`} aria-hidden>
            +
          </span>
        </span>
        <span className="wf-grid relative block h-9 sm:h-[52px]" style={grid}>
          <span
            className={`bar ${barClass} grow`}
            style={{ left, width, ["--d" as string]: "900ms", ["--delay" as string]: `${200 + i * 45}ms` }}
          >
            {live ? <span className="shimmer" /> : null}
          </span>
          {live ? <span className="head" style={{ left: pct(now) }} /> : null}
          <span
            className={`absolute top-1/2 hidden -translate-y-1/2 whitespace-nowrap text-[12.5px] text-[var(--ink2)] md:block ${rightHeavy ? "pr-2.5" : "pl-2.5"}`}
            style={rightHeavy ? { right: `calc(100% - ${left})` } : { left: `calc(${left} + ${width})` }}
          >
            {s.kind === "project" ? "placed by role" : s.title}
          </span>
          <NowLine at={pct(now)} />
        </span>
      </button>
      {open ? (
        <div
          id={panelId}
          className="rise grid grid-cols-1 gap-x-6 gap-y-5 bg-[var(--sheet)] px-4 py-7 sm:grid-cols-[minmax(0,300px)_1fr] sm:px-0 lg:grid-cols-[minmax(0,340px)_1fr]"
        >
          <div className="sm:pl-4">
            <p className="serif text-[22px] leading-[1.2]">{s.title}</p>
            <p className="ink2 mt-1 text-[14.5px]">{s.org}</p>
            <p className="mono mt-3 text-[12px] text-[var(--mute)]">
              {s.kind === "project" ? `placed under ${s.placedBy}` : s.tag} · {fmtMonth(s.start)} → {live ? "now" : fmtMonth(end)}
            </p>
            {s.href ? (
              <Link href={s.href} className="btn btn-line mt-5 h-9 px-4 text-[13.5px]">
                Open project <span className="arr arr-r">→</span>
              </Link>
            ) : null}
          </div>
          <div className="sm:pr-6">
            <ol className="space-y-2.5">
              {s.points.map((p, k) => (
                <li key={k} className="grid grid-cols-[30px_1fr] text-[15px] leading-[1.5]">
                  <span className="mono tnum pt-[3px] text-[11.5px] text-[var(--mute)]">{String(k + 1).padStart(2, "0")}</span>
                  <span>{p}</span>
                </li>
              ))}
            </ol>
            {s.tags.length ? (
              <div className="mt-5 flex flex-wrap gap-1.5">
                {s.tags.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
