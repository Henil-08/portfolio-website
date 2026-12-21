"use client";

// The zine on the desk. You turn it page by page (corners, arrow keys, the wheel, the index tabs
// or a swipe), click any empty spot to rubber-stamp it, and Brad stands at the edge of the desk
// commenting, pointing, sleeping when you stop, and coming apart when you pull him.

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Brad, { type BradApi } from "./Brad";
import { Drag, PaperDefs, STAMPS, StampMark, Tape, type StampKind } from "./Paper";
import { SPREAD_LINES, LINES } from "./data";
import { Bio, Cover, Faces, Idea, Meet, Pen, Poses, Rules, Sheet, Silhouette } from "./PagesA";
import { Inks, Mark, MarkUse, Motion, Play, Screens1, Screens2, Type } from "./PagesB";
import { Back, Colophon, Hero, Parts1, Parts2, Path, ProjectPage, Slide } from "./PagesC";

type Stock = "news" | "pool" | "butter" | "flare" | "blue";
type PageDef = { id: string; stock: Stock; render: () => ReactNode; bleed?: boolean };

const PAGES: PageDef[] = [
  { id: "cover", stock: "flare", render: () => <Cover />, bleed: true },
  { id: "idea", stock: "news", render: () => <Idea /> },
  { id: "meet", stock: "pool", render: () => <Meet /> },
  { id: "bio", stock: "pool", render: () => <Bio /> },
  { id: "rules", stock: "news", render: () => <Rules /> },
  { id: "sheet", stock: "news", render: () => <Sheet /> },
  { id: "silhouette", stock: "pool", render: () => <Silhouette /> },
  { id: "faces", stock: "news", render: () => <Faces /> },
  { id: "poses", stock: "butter", render: () => <Poses /> },
  { id: "screens1", stock: "news", render: () => <Screens1 /> },
  { id: "screens2", stock: "news", render: () => <Screens2 /> },
  { id: "mark", stock: "news", render: () => <Mark /> },
  { id: "markuse", stock: "pool", render: () => <MarkUse /> },
  { id: "inks", stock: "news", render: () => <Inks /> },
  { id: "type", stock: "news", render: () => <Type /> },
  { id: "motion", stock: "butter", render: () => <Motion /> },
  { id: "play", stock: "butter", render: () => <Play /> },
  { id: "parts1", stock: "news", render: () => <Parts1 /> },
  { id: "parts2", stock: "pool", render: () => <Parts2 /> },
  { id: "path", stock: "news", render: () => <Path /> },
  { id: "hero", stock: "news", render: () => <Hero /> },
  { id: "project", stock: "news", render: () => <ProjectPage /> },
  { id: "slide", stock: "news", render: () => <Slide /> },
  { id: "colophon", stock: "news", render: () => <Colophon /> },
  { id: "back", stock: "blue", render: () => <Back />, bleed: true },
];
const TABS = ["Idea", "Brad", "Sheet", "Faces", "Screens", "Mark", "Ink", "Motion", "Parts", "Path", "Work", "End"];
const SPREADS = 13;
const spreadPages = (s: number): [number | null, number | null] => (s === 0 ? [null, 0] : [2 * s - 1, 2 * s < PAGES.length ? 2 * s : null]);
const spreadOf = (p: number) => Math.ceil(p / 2);

type Hit = { x: number; y: number; r: number; kind: StampKind; ink: "flare" | "blue"; id: number };

const narrowQ = "(max-width: 860px)";
const subscribeNarrow = (cb: () => void) => {
  const m = window.matchMedia(narrowQ);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

function PageView({ i, side, marks, onStamp, live }: { i: number | null; side: "l" | "r" | "m"; marks: Hit[]; onStamp?: (i: number, e: React.MouseEvent) => void; live: boolean }) {
  if (i === null) return <div className={`zn-pg is-empty zn-${side}`} aria-hidden />;
  const p = PAGES[i];
  return (
    <section
      className={`zn-pg zn-stock-${p.stock} zn-${side} ${p.bleed ? "is-bleed" : ""}`}
      aria-label={`Page ${i}`}
      inert={!live}
      onClick={onStamp ? (e) => onStamp(i, e) : undefined}
    >
      <div className="zn-pg-in">{p.render()}</div>
      <div className="zn-marks" aria-hidden>
        {marks.map((m) => (
          <StampMark key={m.id} kind={m.kind} ink={m.ink} rot={m.r} size={92} className="zn-mark" style={{ left: `${m.x}%`, top: `${m.y}%` }} />
        ))}
      </div>
      {i > 0 && i < PAGES.length - 1 ? <span className={`zn-folio zn-pen is-${side}`}>{i}</span> : null}
    </section>
  );
}

export default function Zine() {
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(narrowQ).matches, () => false);
  // The first page on view: the left page of a spread, or the only page on a phone.
  const [page, setPage] = useState(0);
  const [flip, setFlip] = useState<{ from: number; to: number; dir: 1 | -1 } | null>(null);
  const [marks, setMarks] = useState<Record<number, Hit[]>>({});
  const [kind, setKind] = useState(0);
  const [ink, setInk] = useState<"flare" | "blue">("flare");
  const [say, setSay] = useState<{ text: string; id: number } | null>(null);
  const [typed, setTyped] = useState(0);
  const [asleep, setAsleep] = useState(false);
  const brad = useRef<BradApi>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const markId = useRef(1);
  const flags = useRef({ stamped: false, last: 0, asleep: false, blownAt: 0, pokes: 0, wheel: 0, wheelLock: 0 });

  const reduce = useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(prefers-reduced-motion: reduce)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  const unit = narrow ? page : spreadOf(page);
  const units = narrow ? PAGES.length : SPREADS;

  const speak = useCallback((text: string) => {
    setSay({ text, id: Date.now() });
    setTyped(0);
  }, []);

  // typewriter reveal for Brad's lines
  useEffect(() => {
    if (!say) return;
    const id = window.setInterval(() => {
      setTyped((n) => {
        if (n >= say.text.length) window.clearInterval(id);
        return Math.min(say.text.length, n + 1);
      });
    }, reduce ? 1 : 34);
    const out = window.setTimeout(() => setSay((s) => (s && s.id === say.id ? null : s)), 4200 + say.text.length * 45);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(out);
    };
  }, [say, reduce]);

  const go = useCallback(
    (to: number) => {
      const max = units - 1;
      const t = Math.max(0, Math.min(max, to));
      if (t === unit || flip) return;
      const toPage = narrow ? t : t === 0 ? 0 : 2 * t - 1;
      if (reduce) {
        setPage(toPage);
        return;
      }
      setFlip({ from: unit, to: t, dir: t > unit ? 1 : -1 });
    },
    [unit, units, flip, narrow, reduce],
  );

  const landed = useCallback(() => {
    if (!flip) return;
    setPage(narrow ? flip.to : flip.to === 0 ? 0 : 2 * flip.to - 1);
    setFlip(null);
  }, [flip, narrow]);

  // When a spread settles, Brad points at what matters on it and says his line.
  useEffect(() => {
    const s = spreadOf(page);
    const t = window.setTimeout(() => {
      const b = brad.current;
      if (!b || flags.current.asleep) return;
      if (s === 0) return;
      const target = bookRef.current?.querySelector<HTMLElement>(".zn-live [data-point]") ?? bookRef.current;
      if (target) {
        const r = target.getBoundingClientRect();
        b.pointAt(r.left + r.width * 0.4, r.top + r.height * 0.45, 22);
      }
      speak(SPREAD_LINES[s] ?? "");
    }, 260);
    return () => window.clearTimeout(t);
  }, [page, speak]);

  // Brad arrives: assembles, waves, says hello.
  useEffect(() => {
    const h = new Date().getHours();
    const t = window.setTimeout(() => {
      brad.current?.play("wave");
      speak(h >= 22 || h < 5 ? "Late one. Me too. I'm Brad." : SPREAD_LINES[0]);
    }, 2300);
    return () => window.clearTimeout(t);
  }, [speak]);

  // keys, wheel, pointer speed (wind), idleness (sleep)
  useEffect(() => {
    const f = flags.current;
    if (!f.last) f.last = Date.now();
    const wake = () => {
      f.last = Date.now();
      if (f.asleep) {
        f.asleep = false;
        setAsleep(false);
        brad.current?.idle("akimbo", "deadpan");
        brad.current?.play("startle");
        speak("I was reading.");
      }
    };
    const key = (e: KeyboardEvent) => {
      wake();
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement).closest("[data-drag]")) return;
      const k = e.key && e.key !== "Unidentified" ? e.key : e.code;
      if (k === "ArrowRight" || k === "PageDown") go(unit + 1);
      else if (k === "ArrowLeft" || k === "PageUp") go(unit - 1);
    };
    const wheel = (e: WheelEvent) => {
      wake();
      if (narrow || (e.target as HTMLElement).closest("textarea")) return;
      const now = Date.now();
      if (now < f.wheelLock) return;
      f.wheel += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(f.wheel) > 110) {
        go(unit + (f.wheel > 0 ? 1 : -1));
        f.wheel = 0;
        f.wheelLock = now + 900;
      }
    };
    let lx = 0;
    let lt = 0;
    let lookAt = 0;
    const move = (e: PointerEvent) => {
      wake();
      const now = performance.now();
      const dt = now - lt;
      if (lt && dt > 0 && dt < 80) {
        const vx = (e.clientX - lx) / dt;
        if (Math.abs(vx) > 2.4) {
          brad.current?.wind(Math.sign(vx) * Math.min(0.6, (Math.abs(vx) - 2) * 0.25));
          if (Date.now() - f.blownAt > 9000 && Math.abs(vx) > 4) {
            f.blownAt = Date.now();
            window.setTimeout(() => speak("I'm paper. Please."), 700);
          }
        }
      }
      if (now - lookAt > 180) {
        lookAt = now;
        brad.current?.lookAt(e.clientX, e.clientY);
      }
      lx = e.clientX;
      lt = now;
    };
    const tick = window.setInterval(() => {
      const idle = Date.now() - f.last;
      const b = brad.current;
      if (!b || f.asleep) return;
      if (idle > 24000) {
        f.asleep = true;
        setAsleep(true);
        b.idle("sleep", "asleep");
        return;
      }
      if (idle > 5000 && !b.busy() && Math.random() < 0.3) {
        const acts = ["listen", "groom", "tap", "akimbo", "hop"] as const;
        b.play(acts[Math.floor(Math.random() * acts.length)]);
      }
    }, 1500);
    window.addEventListener("keydown", key);
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerdown", wake);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("keydown", key);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", wake);
    };
  }, [go, unit, narrow, speak]);

  const stamp = useCallback(
    (i: number, e: React.MouseEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("a, button, input, textarea, label, [data-drag], [data-nostamp], .zn-brad, .zn-corner, figure.zn-tpl")) return;
      const r = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      const m: Hit = { x, y, r: Math.round((Math.random() - 0.5) * 30), kind: STAMPS[kind], ink, id: markId.current++ };
      setMarks((all) => {
        const list = [...(all[i] ?? []), m].slice(-14);
        const n = list.length;
        const f = flags.current;
        if (!f.stamped) {
          f.stamped = true;
          window.setTimeout(() => speak("Oh. You found the stamp."), 0);
        } else if (n === 9) window.setTimeout(() => speak("It's a zine, not a passport."), 0);
        return { ...all, [i]: list };
      });
      brad.current?.play("stamp");
    },
    [kind, ink, speak],
  );

  const pulled = (part: string) => {
    const lines: Record<string, string> = {
      earL: "I'll need that ear back.",
      earR: "That's my good ear.",
      head: "Head's on a pin for a reason.",
      armL: "That's my pointing arm.",
      armR: "That's my pointing arm.",
      legL: "Hares need both of those.",
      legR: "Hares need both of those.",
    };
    speak(lines[part] ?? "Fine. Keep it.");
  };
  const poke = () => {
    const f = flags.current;
    f.pokes++;
    const acts = ["hop", "shrug", "listen", "cheer", "groom"] as const;
    brad.current?.play(acts[f.pokes % acts.length]);
    speak(LINES[f.pokes % LINES.length]);
  };

  // swipe on phones
  const sw = useRef<{ x: number; y: number } | null>(null);

  /* ---------- what's on the desk right now */
  let base: [number | null, number | null];
  let leaf: { front: number | null; back: number | null; cls: string } | null = null;
  if (narrow) {
    if (flip) {
      base = flip.dir > 0 ? [null, flip.to] : [null, flip.from];
      leaf = flip.dir > 0 ? { front: flip.from, back: null, cls: "m-fwd" } : { front: flip.to, back: null, cls: "m-back" };
    } else base = [null, page];
  } else if (flip) {
    const a = spreadPages(flip.from);
    const b = spreadPages(flip.to);
    if (flip.dir > 0) {
      base = [a[0], b[1]];
      leaf = { front: a[1], back: b[0], cls: "fwd" };
    } else {
      base = [b[0], a[1]];
      leaf = { front: a[0], back: b[1], cls: "back" };
    }
  } else base = spreadPages(spreadOf(page));

  const shownSpread = narrow ? -1 : flip ? flip.to : spreadOf(page);
  const closed = !narrow && shownSpread === 0;
  const pm = (i: number | null) => (i === null ? [] : marks[i] ?? []);

  return (
    <main className={`zn-desk ${narrow ? "is-narrow" : ""}`}>
      <PaperDefs />
      <header className="zn-top">
        <Link href="/docs/languages" className="zn-pen zn-back-link">
          ← all languages
        </Link>
        <div className="zn-title">
          <Tape className="zn-title-tape" />
          <span className="zn-type">Paper Cut. Henil Gajjar&apos;s identity, issue 1.</span>
        </div>
      </header>

      <div className={`zn-book ${closed ? "is-closed" : ""} ${narrow ? "is-single" : ""}`} ref={bookRef}
        onPointerDown={(e) => (sw.current = narrow ? { x: e.clientX, y: e.clientY } : null)}
        onPointerUp={(e) => {
          const s = sw.current;
          sw.current = null;
          if (!s) return;
          const dx = e.clientX - s.x;
          if (Math.abs(dx) > 60 && Math.abs(e.clientY - s.y) < 50) go(unit + (dx < 0 ? 1 : -1));
        }}
      >
        <div className="zn-spread zn-live">
          {narrow ? null : <PageView i={base[0]} side="l" marks={pm(base[0])} onStamp={stamp} live={!flip} />}
          <PageView i={base[1]} side={narrow ? "m" : "r"} marks={pm(base[1])} onStamp={stamp} live={!flip} />
          {!narrow && base[0] !== null && base[1] !== null ? (
            <div className="zn-gutter" aria-hidden>
              <i />
              <i />
            </div>
          ) : null}
        </div>
        {leaf ? (
          <div className={`zn-leaf ${leaf.cls}`} onAnimationEnd={landed}>
            <div className="zn-leaf-face is-front">
              <PageView i={leaf.front} side={narrow ? "m" : leaf.cls === "fwd" ? "r" : "l"} marks={pm(leaf.front)} live={false} />
            </div>
            {narrow ? null : (
              <div className="zn-leaf-face is-back">
                <PageView i={leaf.back} side={leaf.cls === "fwd" ? "l" : "r"} marks={pm(leaf.back)} live={false} />
              </div>
            )}
          </div>
        ) : null}
        {!flip && unit > 0 ? (
          <button type="button" className="zn-corner is-prev" onClick={() => go(unit - 1)} aria-label="Previous page">
            <span />
          </button>
        ) : null}
        {!flip && unit < units - 1 ? (
          <button type="button" className="zn-corner is-next" onClick={() => go(unit + 1)} aria-label="Next page">
            <span />
          </button>
        ) : null}
        {narrow ? null : (
          <nav className="zn-tabs" aria-label="Sections">
            {TABS.map((t, i) => (
              <button key={t} type="button" className={`zn-tab t${i % 3} ${shownSpread === i + 1 ? "is-on" : ""}`} onClick={() => go(i + 1)}>
                <span className="zn-display">{t}</span>
              </button>
            ))}
          </nav>
        )}
      </div>

      <aside className="zn-brad-desk" data-asleep={asleep || undefined}>
        {say ? (
          <div className="zn-say" key={say.id} role="status" aria-live="polite">
            <span className="zn-type">{say.text.slice(0, typed)}</span>
            <span className="zn-say-sr">{say.text}</span>
          </div>
        ) : null}
        {asleep ? (
          <div className="zn-zzz" aria-hidden>
            <i>z</i>
            <i>z</i>
            <i>Z</i>
          </div>
        ) : null}
        <Brad api={brad} enter pose="akimbo" view="tq" grab onPulled={pulled} onPoke={poke} label="Brad, the zine's hare. Click him, or pull a piece off." />
      </aside>

      {narrow ? null : (
        <aside className="zn-tools" aria-label="Stamp">
          <button type="button" className="zn-stamptool" onClick={() => setKind((k) => (k + 1) % STAMPS.length)} aria-label="Change stamp">
            <span className="zn-stamptool-handle" />
            <StampMark kind={STAMPS[kind]} ink={ink} size={86} />
          </button>
          <button type="button" className={`zn-pad is-${ink}`} onClick={() => setInk((v) => (v === "flare" ? "blue" : "flare"))} aria-label="Change ink">
            <span />
          </button>
          <Pen className="zn-tools-pen">your stamp. click it to swap, the pad for ink, then any empty spot on a page.</Pen>
        </aside>
      )}

      {narrow ? null : (
        <div className="zn-desk-loose">
          <Drag x={1.2} y={12} seed={901} label="Loose clipping: 10 out of 10 bugs caught">
            <div className="zn-sticker is-round">
              <b className="zn-display">10/10</b>
              <span className="zn-type">bugs caught</span>
            </div>
          </Drag>
          <Drag x={88.5} y={30} seed={902} label="Loose clipping: 50 hours to 11">
            <div className="zn-sticker is-ticket">
              <b className="zn-display">50h→11h</b>
              <span className="zn-type">SQL, Waters</span>
            </div>
          </Drag>
        </div>
      )}

      <footer className="zn-foot">
        {narrow ? (
          <div className="zn-mnav">
            <button type="button" className="zn-btn is-blue" onClick={() => go(unit - 1)} disabled={unit === 0}>
              Back
            </button>
            <span className="zn-pen">
              page {unit + 1} of {units}
            </span>
            <button type="button" className="zn-btn" onClick={() => go(unit + 1)} disabled={unit === units - 1}>
              Turn
            </button>
          </div>
        ) : (
          <Pen>arrow keys, the corners, the wheel or the tabs turn pages · pull Brad apart, he&apos;ll cope</Pen>
        )}
      </footer>
    </main>
  );
}
