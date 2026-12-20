"use client";

// The signature: "Run a query". The planner (planner.ts) builds the whole run at once, in your
// browser, from content/. This component plays it back on a clock so you can watch it: spans
// start, outputs stream in line by line, the waterfall grows, and the answer is assembled only
// from quoted lines, each citing the tool call it came from.
import Link from "next/link";
import { useEffect, useMemo, useReducer, useRef, useState, type CSSProperties } from "react";
import { plan, schedule, type Run, type Step } from "./planner";
import { SectionHead, wrap } from "./Sections";

const PRESETS = [
  "Has he shipped agents to production?",
  "What has he fine-tuned?",
  "How fast are the systems he builds?",
  "How does he evaluate LLM systems?",
  "Does he publish research?",
  "Can he work close to hardware?",
  "How do I contact him?",
];

type State = { run: Run | null; idx: number; n: number };
type Act = { type: "start"; run: Run; instant: boolean } | { type: "tick"; to: number };

function reducer(s: State, a: Act): State {
  if (a.type === "start") return { run: a.run, idx: a.instant ? Number.MAX_SAFE_INTEGER : 0, n: s.n + 1 };
  return { ...s, idx: a.to };
}

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmtCompute = (x: number) => (x < 0.01 ? "<0.01 ms" : `${x.toFixed(2)} ms`);

export default function Query() {
  const [state, dispatch] = useReducer(reducer, { run: null, idx: 0, n: 0 });
  const [text, setText] = useState("");
  const events = useMemo(() => (state.run ? schedule(state.run) : []), [state.run]);
  const idx = Math.min(state.idx, events.length);
  const box = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const section = useRef<HTMLElement>(null);
  const started = useRef(false);

  const go = (q: string) => {
    const question = q.trim();
    if (!question) return;
    started.current = true;
    pinned.current = true;
    setText(question);
    dispatch({ type: "start", run: plan(question), instant: reduced() });
    if (box.current) box.current.scrollTop = 0;
  };

  // the clock: advance to every event due at the next timestamp
  useEffect(() => {
    if (!state.run || idx >= events.length) return;
    const prevT = idx === 0 ? 0 : events[idx - 1].t;
    const t = events[idx].t;
    let to = idx;
    while (to < events.length && events[to].t <= t) to++;
    const id = window.setTimeout(() => dispatch({ type: "tick", to }), Math.max(0, t - prevT));
    return () => window.clearTimeout(id);
  }, [state.run, idx, events]);

  // keep the newest output in view inside the transcript, unless you scrolled up to read
  useEffect(() => {
    const el = box.current;
    if (el && pinned.current) el.scrollTop = el.scrollHeight;
  }, [idx]);

  // run the first question once, when the section comes into view
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting) && !started.current) {
          started.current = true;
          setText(PRESETS[0]);
          dispatch({ type: "start", run: plan(PRESETS[0]), instant: reduced() });
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // what has happened so far
  const run = state.run;
  const status = (run?.steps ?? []).map(() => ({ started: false, ended: false, lines: 0 }));
  for (let k = 0; k < idx; k++) {
    const e = events[k];
    const st = status[e.step];
    if (e.type === "start") st.started = true;
    else if (e.type === "end") st.ended = true;
    else st.lines++;
  }
  const done = !!run && idx >= events.length;
  const ansIdx = run ? run.steps.length - 1 : -1;
  const quotesShown = ansIdx >= 0 ? status[ansIdx].lines : 0;
  const records = run ? run.steps.slice(1, -1).reduce((n, s, i) => n + (status[i + 1].ended ? s.sources.length : 0), 0) : 0;

  const cite = (sourceId: string) => {
    const el = document.getElementById(`ln-${state.n}-${sourceId}`);
    if (!el) return;
    pinned.current = false;
    el.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" });
    el.classList.remove("flash");
    void el.offsetWidth;
    el.classList.add("flash");
  };

  return (
    <section id="query" ref={section} className="mt-24 scroll-mt-14 border-y hair bg-[var(--sheet)] py-20 md:mt-32 md:py-24">
      <div className={wrap}>
        <SectionHead
          n="02"
          label="Query"
          title="Run a query"
          aside="runs in your browser · no model · no network"
          deck="Ask what you'd ask in a screening call. A small planner searches my work and answers only with lines quoted from it, each one cited."
        />

        <form
          className="q-shell mt-12 flex items-end gap-4 border-b-2 border-[var(--rule)] pb-3 transition-colors"
          onSubmit={(e) => {
            e.preventDefault();
            go(text);
          }}
        >
          <label htmlFor="tr-q" className="sr-only">
            Your question
          </label>
          <span className="mono hidden pb-1.5 text-[13px] text-[var(--mute)] sm:block" aria-hidden>
            ask(
          </span>
          <input
            id="tr-q"
            className="q-input min-w-0 flex-1"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a question about my work"
            autoComplete="off"
            maxLength={160}
          />
          <button type="submit" className="btn btn-solid h-11 shrink-0" disabled={!text.trim()}>
            Run{" "}
            <span className="arr arr-r" aria-hidden>
              →
            </span>
          </button>
        </form>
        <div className="mt-5 flex flex-wrap gap-2" aria-label="Example questions">
          {PRESETS.map((p) => (
            <button key={p} type="button" className="preset" aria-pressed={run?.question === p} onClick={() => go(p)}>
              {p}
            </button>
          ))}
        </div>

        <div className="mt-12 grid grid-cols-12 gap-y-12 lg:gap-x-10">
          <div className="col-span-12 min-w-0 lg:col-span-7">
            {/* status line */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-t hair pt-4" aria-live="polite">
              <span className="mono flex items-center gap-2 text-[12.5px]">
                <span className={`dot ${!run ? "dot-idle" : done ? "dot-done" : "dot-live"}`} aria-hidden />
                {!run ? "idle" : done ? "done" : "running"}
              </span>
              {run ? (
                <>
                  <span className="mono text-[12.5px] text-[var(--mute)]">
                    {status.filter((s) => s.started).length}/{run.steps.length} spans
                  </span>
                  <span className="mono text-[12.5px] text-[var(--mute)]">{records} records read</span>
                  <span className="mono text-[12.5px] text-[var(--mute)]">compute {fmtCompute(run.computeMs)}</span>
                  <span className="mono text-[12.5px] text-[var(--mute)]">
                    played back over {(run.total / 1000).toFixed(1)} s so you can follow it
                  </span>
                </>
              ) : null}
            </div>

            {/* waterfall */}
            <Waterfall key={state.n} run={run} status={status} onPick={(i) => run && cite(`step-${run.steps[i].id}`)} />

            {/* transcript */}
            <div className="mt-10">
              <p className="label">Transcript</p>
              <div
                ref={box}
                onScroll={(e) => {
                  const el = e.currentTarget;
                  pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
                }}
                className="scrollbox mt-3 max-h-[460px] overflow-y-auto border-t hair pr-2 md:max-h-[520px]"
                tabIndex={0}
                aria-label="Trace transcript"
              >
                {run ? (
                  run.steps.map((s, i) =>
                    status[i].started ? (
                      <StepBlock key={`${state.n}-${s.id}`} n={state.n} s={s} i={i} lines={status[i].lines} ended={status[i].ended} />
                    ) : null,
                  )
                ) : (
                  <p className="mono py-6 text-[12.5px] text-[var(--mute)]">Pick a question above to start a run.</p>
                )}
              </div>
            </div>
          </div>
          {/* answer */}
          <div className="col-span-12 lg:col-span-5">
            <div className="lg:sticky lg:top-20">
              <p className="label">Answer</p>
              <div className="mt-3 border hair bg-[var(--paper)] p-6 md:p-8">
                {run ? (
                  <>
                    <p className="serif text-[22px] italic leading-[1.3] text-[var(--ink2)]">{run.question}</p>
                    <p className="mono mt-3 text-[11.5px] text-[var(--mute)]">
                      {run.quotes.length ? `${run.quotes.length} quotes · every line is from my notes, cited` : "no quotes"}
                    </p>
                    <div className="mt-6 border-t hair pt-6">
                      {quotesShown === 0 ? (
                        <p className="mono text-[12.5px] text-[var(--mute)]">{done ? "" : "Waiting for the tool calls to finish."}</p>
                      ) : null}
                      {run.quotes.length === 0 && done ? (
                        <p className="text-[15px] text-[var(--ink2)]">Nothing in my notes matched that. Try one of the questions above.</p>
                      ) : null}
                      <ol className="space-y-6">
                        {run.quotes.slice(0, quotesShown).map((q) => (
                          <li key={q.n} className="rise">
                            <p className="serif text-[18.5px] leading-[1.45]">
                              <span className="text-[var(--mute)]">“</span>
                              {q.source.quote}
                              <span className="text-[var(--mute)]">”</span>
                              <button
                                type="button"
                                className="cite"
                                onClick={() => cite(q.source.id)}
                                aria-label={`Show source ${q.n} in the trace`}
                              >
                                {q.n}
                              </button>
                            </p>
                            <Go
                              href={q.source.href}
                              className="mono mt-1.5 inline-block text-[11.5px] text-[var(--mute)] hover:text-[var(--live)]"
                            >
                              {q.source.from}
                              {q.source.meta ? ` · ${q.source.meta}` : ""}{" "}
                              {q.source.href.startsWith("/") ? (q.source.href.includes("#") ? "↓" : "→") : "↗"}
                            </Go>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </>
                ) : (
                  <p className="mono text-[12.5px] text-[var(--mute)]">No run yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

type Stat = { started: boolean; ended: boolean; lines: number };

/** Same-page hash links stay plain anchors so the browser fires hashchange and the span opens. */
function Go({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return href.includes("#") ? (
    <a href={href} className={className}>
      {children}
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function Waterfall({ run, status, onPick }: { run: Run | null; status: Stat[]; onPick: (i: number) => void }) {
  const total = run?.total ?? 4000;
  const secs = Array.from({ length: Math.floor(total / 1000) + 1 }, (_, i) => i);
  return (
    <div className="mt-6" role="group" aria-label="Waterfall">
      <div className="grid grid-cols-[minmax(0,1fr)_72px] items-end border-b hair pb-1.5 sm:grid-cols-[176px_1fr_76px]">
        <span className="label hidden sm:block">span</span>
        <span className="relative h-4">
          {secs.map((s) => (
            <span
              key={s}
              className="mono tnum absolute bottom-0 text-[10.5px] text-[var(--mute)]"
              style={{ left: `${((s * 1000) / total) * 100}%` }}
            >
              {s}s
            </span>
          ))}
        </span>
        <span className="label text-right">compute</span>
      </div>
      {(run?.steps ?? []).map((s, i) => {
        const st = status[i];
        const running = st.started && !st.ended;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onPick(i)}
            disabled={!st.started}
            className="wf-row grid w-full grid-cols-[minmax(0,1fr)_72px] items-center gap-y-1 border-b hair2 py-2 text-left sm:grid-cols-[176px_1fr_76px] sm:py-0"
          >
            <span className="col-span-2 flex items-center gap-2.5 sm:col-span-1 sm:h-9">
              <span className="mono tnum w-5 text-[11px] text-[var(--mute)]">{String(i + 1).padStart(2, "0")}</span>
              <span className={`dot ${!st.started ? "dot-idle" : running ? "dot-live" : "dot-done"}`} aria-hidden />
              <span className={`mono truncate text-[13px] ${st.started ? "" : "text-[var(--mute)]"}`}>{s.name}</span>
            </span>
            <span
              className="wf-grid relative block h-4 sm:h-9"
              style={{ ["--year" as string]: `${(1000 / total) * 100}%` } as CSSProperties}
            >
              {st.started ? (
                <span
                  className={`bar grow-lin ${s.name === "plan" ? "bar-edu" : running || s.name === "answer" ? "bar-role bar-live" : "bar-role"}`}
                  style={{ left: `${(s.start / total) * 100}%`, width: `${(s.dur / total) * 100}%`, ["--d" as string]: `${s.dur}ms` }}
                >
                  {running ? <span className="shimmer" /> : null}
                </span>
              ) : null}
            </span>
            <span className="mono tnum text-right text-[11.5px] text-[var(--mute)]">
              {st.ended ? fmtCompute(s.computeMs) : running ? "…" : ""}
            </span>
          </button>
        );
      })}
      {!run ? <div className="mono border-b hair2 py-3 text-[12px] text-[var(--mute)]">No spans yet.</div> : null}
    </div>
  );
}

function StepBlock({ n, s, i, lines, ended }: { n: number; s: Step; i: number; lines: number; ended: boolean }) {
  const isAnswer = s.name === "answer";
  return (
    <div id={`ln-${n}-step-${s.id}`} className="rise grid grid-cols-[34px_1fr] gap-x-2 border-b hair2 py-5">
      <span className="mono tnum pt-[2px] text-[11.5px] text-[var(--mute)]">{String(i + 1).padStart(2, "0")}</span>
      <div className="min-w-0">
        <div className="flex items-center gap-2.5">
          <span className={`dot ${ended ? "dot-done" : "dot-live"}`} aria-hidden />
          <span className="mono text-[14px]">{s.name}</span>
          <span className="mono ml-auto text-[11.5px] text-[var(--mute)]">
            {ended ? (isAnswer || s.name === "plan" ? "done" : fmtCompute(s.computeMs)) : "running"}
          </span>
        </div>
        <div className="mt-2.5 grid grid-cols-[34px_1fr] gap-x-2">
          <span className="label pt-[1px]">in</span>
          <code className="mono break-words text-[12.5px] leading-[18px] text-[var(--ink2)]">{s.args}</code>
        </div>
        {lines > 0 ? (
          <div className="mt-3 grid grid-cols-[34px_1fr] gap-x-2">
            <span className="label pt-[3px]">out</span>
            <ol className="space-y-2.5">
              {s.lines.slice(0, lines).map((l, k) => (
                <li
                  key={k}
                  id={l.sourceId && !isAnswer ? `ln-${n}-${l.sourceId}` : undefined}
                  className="rise -mx-2 rounded-[3px] px-2 py-0.5"
                >
                  {isAnswer ? (
                    <p className="mono truncate text-[12.5px] leading-[18px]">
                      <span className="text-[var(--live)]">{l.meta}</span> <span className="text-[var(--mute)]">{l.text}</span>
                    </p>
                  ) : s.name === "plan" ? (
                    <p className="mono text-[12.5px] leading-[18px]">
                      <span className="text-[var(--mute)]">{l.meta}</span> <span>{l.text}</span>
                    </p>
                  ) : (
                    <>
                      <p className={`${isAnswer ? "serif text-[16px]" : "text-[14.5px]"} leading-[1.45]`}>{l.text}</p>
                      {l.meta ? (
                        l.href ? (
                          <Go href={l.href} className="mono mt-0.5 block text-[11.5px] text-[var(--mute)] hover:text-[var(--live)]">
                            {l.meta}
                          </Go>
                        ) : (
                          <p className="mono mt-0.5 text-[11.5px] text-[var(--mute)]">{l.meta}</p>
                        )
                      ) : null}
                    </>
                  )}
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </div>
    </div>
  );
}
