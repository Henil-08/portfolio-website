"use client";

// Projects (S02): a deck of sheets on one compact stage, one project at a time. The skim layer is
// on every sheet at once: the number and what it counts, the name, one line, the stack. "Read the
// story" opens the rest in place (what I did, the specs, the links, a line to write to me), and it
// stays open as you flip, so a reader who wants depth can read every story without scrolling far.
// Flip with the tabs (which also show the ones you've seen), Previous and Next, the arrow keys
// while the deck is on screen, or a swipe. A flip is a quick paper move (200ms); under reduced
// motion the sheet is simply swapped. /#<slug> opens that project.
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Paper, PunchNumber, TextLink, reduced, tuck } from "@/components/squared";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { nudge } from "./nudge";
import { Heading, NextUp, SectionHead } from "./Section";
import "./home.css";

const N = projects.length;
const FLIP_MS = 200;
// Tuck's lines while you flip, in his own voice
const NUMBER_LINE = "That number's real. I checked.";
const LINES = ["Mind the ink. It's wet.", "Flipped it. Gently.", "I read that one already."];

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
        } else if (flips.current % 2 === 0) nudge(p.headline ? NUMBER_LINE : LINES[(flips.current / 2) % LINES.length]);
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

  // on narrow screens the tabs are a sideways row: keep the open one in view (never scrolls the page)
  useEffect(() => {
    const t = tabs.current[cur];
    const row = t?.parentElement;
    if (!t || !row || row.scrollWidth <= row.clientWidth) return;
    row.scrollTo({ left: t.offsetLeft - (row.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
  }, [cur]);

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
    if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY, t: performance.now() };
  };
  const onUp = (e: PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5 && performance.now() - s.t < 700) go(cur + (dx < 0 ? 1 : -1));
  };
  const mail = (name: string) => `mailto:${profile.email}?subject=${encodeURIComponent(name)}`;

  return (
    <Paper as="section" stock="card" className="site-sheet sec dk-sec" id={id} aria-label="Projects">
      {deepLinks ? projects.map((p) => <span key={p.slug} id={p.slug} className="dk-anchor" aria-hidden />) : null}
      <SectionHead level={level} title="Projects" lede="Things I've built, one sheet each. Open any of them for the whole story." />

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
              <span className="dk-tab-name">{p.name}</span>
              {seen.has(i) && i !== cur ? <span className="dk-sr">, seen</span> : null}
            </button>
          ))}
        </div>

        <div className="dk-main">
          <div className="dk-stage" ref={stage} data-ledge="the deck" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => (swipe.current = null)}>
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
                  <header className="dk-top">
                    {p.headline ? (
                      <div className="dk-num">
                        <PunchNumber key={on ? `on-${shown}` : "off"} value={p.headline.value} cell={7} delay={250} />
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
                  <button type="button" className="sq-btn sq-btn-plain dk-more" aria-expanded={open} aria-controls={`dk-story-${p.slug}`} onClick={() => setOpen((o) => !o)}>
                    <span>{open ? "Close the story" : "Read the story"}</span>
                  </button>
                  <div className="dk-story" id={`dk-story-${p.slug}`} hidden={!open}>
                    <div className="dk-did">
                      <Heading level={level + 2} className="dk-h">What I did</Heading>
                      <ul className="dk-points">
                        {p.points.map((x) => (
                          <li key={x}>{x}.</li>
                        ))}
                      </ul>
                    </div>
                    <div className="dk-side">
                      <Heading level={level + 2} className="dk-h">Specs</Heading>
                      <table className="dk-specs">
                        <tbody>
                          {p.specs.map(([k, v]) => (
                            <tr key={k}>
                              <th scope="row">{k}</th>
                              <td>{v}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {p.links.length ? (
                        <>
                          <Heading level={level + 2} className="dk-h">Links</Heading>
                          <ul className="sq-tags dk-links">
                            {p.links.map((l) => (
                              <li key={l.href}>
                                <TextLink href={l.href}>{l.label}</TextLink>
                              </li>
                            ))}
                          </ul>
                        </>
                      ) : null}
                      <a className="sq-btn sq-btn-line dk-write" href={mail(p.name)}>
                        <span>Write to me about this</span>
                      </a>
                    </div>
                  </div>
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
