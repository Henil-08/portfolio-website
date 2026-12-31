"use client";

// Projects (S02): a deck of sheets on one compact stage, one project at a time. Each sheet's face
// has the number and what it counts, the name, one line, the stack, the GitHub button and the
// project's own screenshots from its repo (or its specs, when the repo has none). "Details" opens
// what I did in place (only where the pictures take that spot); a flip closes it.
// Flip with the tabs (which also show the ones you've seen), Previous and Next, the arrow keys
// while the deck is on screen, or a swipe (the sheet follows the finger). A flip is a quick paper move (200ms); under reduced
// motion the sheet is simply swapped. /#<slug> opens that project.
import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Paper, PunchNumber, reduced, tuck } from "@/components/squared";
import { projects, type Project } from "@/content/projects";
import Lightbox from "./Lightbox";
import { nudge } from "./nudge";
import { Heading, NextUp, SectionHead } from "./Section";
import "./home.css";

const N = projects.length;
const FLIP_MS = 200;
// Tuck, now and then while you flip
const NUMBER_LINE = "That number's real. I checked.";

type Props = {
  id?: string;
  level?: number;
  next?: { href: string; label: string };
  /** the real page: read and write /#<slug>, and put an anchor per project. Off in the book. */
  deepLinks?: boolean;
};

export default function Projects({ id, level = 2, next, deepLinks = false }: Props) {
  const [cur, setCur] = useState(0);
  const [leaving, setLeaving] = useState<{ i: number; dir: 1 | -1 } | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  const [shown, setShown] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]));
  const [open, setOpen] = useState(false);
  const deck = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const inView = useRef(false);
  const flips = useRef(0);
  const timer = useRef(0);
  const swipe = useRef<{ x: number; y: number; t: number } | null>(null);

  /** Show project `i`. `how` says whether a person flipped (animate, react) or a link opened it. */
  const go = useCallback(
    (i: number, how: "flip" | "link" = "flip") => {
      const to = ((i % N) + N) % N;
      if (to === cur) return;
      const d: 1 | -1 = to > cur ? 1 : -1;
      clearTimeout(timer.current);
      if (how === "flip" && !reduced()) {
        setLeaving({ i: cur, dir: d });
        timer.current = window.setTimeout(() => setLeaving(null), FLIP_MS + 20);
      } else setLeaving(null);
      setDir(d);
      setCur(to);
      setOpen(false);
      setShown((n) => n + 1);
      setSeen((s) => new Set(s).add(to));
      if (deepLinks && how === "flip") history.replaceState(history.state, "", `#${projects[to].slug}`);
      if (how === "flip") {
        flips.current += 1;
        const p = projects[to];
        // the first flip brings him over to the deck; after that, a line now and then
        if (flips.current === 1 && stage.current && innerWidth >= 900 && !reduced()) {
          const r = stage.current.getBoundingClientRect();
          tuck.goto(stage.current, r.right + scrollX - 90, "look");
        } else if (flips.current % 4 === 0 && p.headline) nudge(NUMBER_LINE);
      }
    },
    [cur, deepLinks],
  );

  // /#<slug> opens that project, on arrival and whenever the hash changes
  useEffect(() => {
    if (!deepLinks) return;
    const read = () => {
      const i = projects.findIndex((p) => `#${p.slug}` === location.hash);
      if (i < 0) return;
      go(i, "link");
      // arriving on a link, that project is the only one seen so far
      if (!flips.current) setSeen(new Set([i]));
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, [deepLinks, go]);

  // the arrow keys flip while the deck is the thing on screen
  useEffect(() => {
    const el = deck.current!;
    const io = new IntersectionObserver(([e]) => (inView.current = e.isIntersecting), { rootMargin: "-30% 0px -30% 0px" });
    io.observe(el);
    const key = (e: globalThis.KeyboardEvent) => {
      if (!inView.current || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, select, [contenteditable], [role=tablist], .sq-tl")) return;
      e.preventDefault();
      go(cur + (e.key === "ArrowRight" ? 1 : -1));
    };
    addEventListener("keydown", key);
    return () => {
      io.disconnect();
      removeEventListener("keydown", key);
    };
  }, [cur, go]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // when the tabs run across the top (narrow screens) and scroll, keep the open one in sight; only
  // the strip moves, never the page
  useEffect(() => {
    const t = tabs.current[cur];
    const strip = t?.parentElement;
    if (!t || !strip || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.offsetWidth) / 2, behavior: reduced() ? "auto" : "smooth" });
  }, [cur]);

  // in the tab list, arrows move along the tabs (and open them), Home and End jump to the ends
  const onTabKey = (e: KeyboardEvent) => {
    const k = e.key;
    let to = -1;
    if (k === "ArrowDown" || k === "ArrowRight") to = cur + 1;
    else if (k === "ArrowUp" || k === "ArrowLeft") to = cur - 1;
    else if (k === "Home") to = 0;
    else if (k === "End") to = N - 1;
    if (to === -1) return;
    e.preventDefault();
    const i = ((to % N) + N) % N;
    go(i);
    tabs.current[i]?.focus();
  };

  // a sideways swipe on the sheet flips it; up and down stay the page's own scroll
  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" && !(e.target as Element).closest("dialog")) swipe.current = { x: e.clientX, y: e.clientY, t: performance.now() };
  };
  // the sheet goes with the finger; straight to its style, no render per move
  const sheetOn = () => stage.current?.querySelector<HTMLElement>(".dk-sheet[data-on]") ?? null;
  const onMove = (e: PointerEvent) => {
    const s = swipe.current;
    const el = sheetOn();
    if (!s || !el || reduced()) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - s.y)) el.style.transform = `translateX(${Math.round(dx)}px) rotate(${(dx / 90).toFixed(2)}deg)`;
  };
  /** Let go of the sheet: it's laid back down, or, on a flip, slides away from where it is. */
  const letGo = (flipped: boolean) => {
    swipe.current = null;
    const el = sheetOn();
    const from = el?.style.transform;
    if (!el || !from) return;
    if (flipped) return void window.setTimeout(() => (el.style.transform = ""), FLIP_MS + 20);
    el.style.transform = "";
    el.animate([{ transform: from }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.3,1.5,.5,1)" });
  };
  const onUp = (e: PointerEvent) => {
    const s = swipe.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    const quick = performance.now() - s.t < 300;
    const flips = Math.abs(dx) > (quick ? 40 : 96) && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.5;
    letGo(flips);
    if (flips) go(cur + (dx < 0 ? 1 : -1));
  };

  return (
    <Paper as="section" stock="card" className="site-sheet sec dk-sec" id={id} aria-label="Projects">
      {deepLinks ? projects.map((p) => <span key={p.slug} id={p.slug} className="dk-anchor" aria-hidden />) : null}
      <SectionHead level={level} title="Projects" lede="Things I've built." />

      <div className="dk" ref={deck}>
        <div className="dk-tabs" role="tablist" aria-label="Projects" aria-orientation="vertical" onKeyDown={onTabKey}>
          {projects.map((p, i) => (
            <button
              key={p.slug}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`dk-tab-${p.slug}`}
              aria-selected={i === cur}
              aria-controls={`dk-sheet-${p.slug}`}
              tabIndex={i === cur ? 0 : -1}
              className="dk-tab"
              data-seen={seen.has(i) ? "1" : undefined}
              onClick={() => go(i)}
            >
              <span className="dk-tab-cell" aria-hidden />
              <span className="dk-tab-name">{p.short}</span>
              {seen.has(i) && i !== cur ? <span className="dk-sr">, seen</span> : null}
            </button>
          ))}
        </div>

        <div className="dk-main">
          <div className="dk-stage" ref={stage} data-ledge="the deck" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => letGo(false)}>
            {projects.map((p, i) => {
              const on = i === cur;
              const out = leaving?.i === i;
              return (
                <article
                  key={p.slug}
                  id={`dk-sheet-${p.slug}`}
                  role="tabpanel"
                  aria-labelledby={`dk-tab-${p.slug}`}
                  className="dk-sheet"
                  data-on={on ? "1" : undefined}
                  data-flip={on && leaving ? (dir > 0 ? "in-next" : "in-prev") : out ? (leaving!.dir > 0 ? "out-next" : "out-prev") : undefined}
                  inert={!on}
                >
                  <div className="dk-face" data-shots={p.shots ? "1" : undefined}>
                    <div className="dk-text">
                      <header className="dk-top">
                        {p.headline ? (
                          <div className="dk-num">
                            <PunchNumber key={on ? `on-${shown}` : "off"} value={p.headline.value} cell={7} delay={60} />
                            <p className="dk-num-label">{p.headline.label}</p>
                          </div>
                        ) : null}
                        <p className="dk-count">
                          {i + 1} of {N}
                        </p>
                      </header>
                      <Heading level={level + 1} className="dk-name">{p.name}</Heading>
                      <p className="dk-line">{p.line}</p>
                      <ul className="sq-tags dk-stack" aria-label="Stack">
                        {p.tags.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                      <div className="dk-acts">
                        {p.repo ? (
                          <a className="sq-btn dk-gh" href={p.repo} target="_blank" rel="noopener noreferrer">
                            <GitHubMark />
                            <span>GitHub</span>
                          </a>
                        ) : null}
                        {p.links.map((l) => (
                          <a key={l.href} className="sq-btn sq-btn-plain" href={l.href} target="_blank" rel="noopener noreferrer">
                            <span>{l.label} ↗</span>
                          </a>
                        ))}
                        {p.shots ? (
                          <button type="button" className="sq-btn sq-btn-line dk-more" aria-expanded={open} aria-controls={`dk-story-${p.slug}`} onClick={() => setOpen((o) => !o)}>
                            <span>{open ? "Hide details" : "Details"}</span>
                          </button>
                        ) : null}
                      </div>
                    </div>
                    {p.shots ? (
                      <Shots p={p} />
                    ) : (
                      <div className="dk-face-did">
                        <Heading level={level + 2} className="dk-h">What I did</Heading>
                        <Points points={p.points} />
                      </div>
                    )}
                  </div>
                  {p.shots ? (
                    <div className="dk-story" id={`dk-story-${p.slug}`} hidden={!open}>
                      <Heading level={level + 2} className="dk-h">What I did</Heading>
                      <Points points={p.points} />
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>

          <div className="dk-bar">
            <button type="button" className="sq-btn sq-btn-plain" onClick={() => go(cur - 1)} aria-label={`Previous project: ${projects[(cur - 1 + N) % N].name}`}>
              <span>← Previous</span>
            </button>
            <p className="dk-hint">
              <span className="dk-hint-keys">
                {N} projects. Use <kbd>←</kbd> <kbd>→</kbd> or the tabs.
              </span>
              <span className="dk-hint-touch">{N} projects. Swipe the sheet or tap a tab.</span>
            </p>
            <button type="button" className="sq-btn sq-btn-plain" onClick={() => go(cur + 1)} aria-label={`Next project: ${projects[(cur + 1) % N].name}`}>
              <span>Next →</span>
            </button>
          </div>
        </div>
      </div>

      {next ? <NextUp href={next.href} label={next.label} /> : null}
    </Paper>
  );
}

function Points({ points }: { points: string[] }) {
  return (
    <ul className="dk-points">
      {points.map((x) => (
        <li key={x}>{x}.</li>
      ))}
    </ul>
  );
}

/** The project's pictures from its repo: one screenshot at a time with a row of thumbnails, or, for
 * emoji, a few of them laid on the paper. They're all loaded with
 * the sheet, so a thumbnail swaps at once. A click on a screenshot opens it full size (Lightbox). */
function Shots({ p }: { p: Project }) {
  const [i, setI] = useState(0);
  const [big, setBig] = useState(false);
  const shots = p.shots!;
  if (p.shotStyle === "sticker")
    return (
      <ul className="dk-stickers" aria-label={`Made with ${p.name}`}>
        {shots.map((s) => (
          <li key={s.src}>
            <Image src={s.src} alt={s.alt} width={s.w} height={s.h} sizes="120px" />
          </li>
        ))}
      </ul>
    );
  const s = shots[i];
  return (
    <figure className="dk-shot">
      <button type="button" className="dk-shot-frame" onClick={() => setBig(true)} aria-label={`${s.alt}, full size`}>
        {shots.map((t, k) => (
          <Image key={t.src} src={t.src} alt="" width={t.w} height={t.h} sizes="(max-width: 860px) 90vw, 480px" data-on={k === i ? "1" : undefined} />
        ))}
      </button>
      {big ? <Lightbox shots={shots} at={i} onAt={setI} onClose={() => setBig(false)} /> : null}
      <figcaption className="dk-shot-cap">{s.alt}</figcaption>
      {shots.length > 1 ? (
        <div className="dk-thumbs" role="group" aria-label="Screenshots">
          {shots.map((t, k) => (
            <button key={t.src} type="button" className="dk-thumb" aria-pressed={k === i} aria-label={t.alt} onClick={() => setI(k)}>
              <Image src={t.src} alt="" width={t.w} height={t.h} sizes="80px" />
            </button>
          ))}
        </div>
      ) : null}
    </figure>
  );
}

/** GitHub's mark, so the button reads at a glance. */
function GitHubMark() {
  return (
    <svg className="dk-gh-mark" viewBox="0 0 16 16" width="18" height="18" aria-hidden focusable="false">
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
  );
}
