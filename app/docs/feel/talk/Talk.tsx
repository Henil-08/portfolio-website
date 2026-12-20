"use client";

// Option 1, "Talk". The home page is a conversation with my agent. It opens almost empty: the
// name, one line, Dot and an input. Each question adds a section to the page: the answer streams
// in as words, then builds its blocks (cards, numbers, rows, links). The visitor assembles the
// page by asking. Answers come from brain.ts, a local matcher over content/*.ts, never a model.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LayoutGroup, MotionConfig, motion } from "framer-motion";
import Dot, { type Mood } from "@/app/docs/language/Dot";
import { profile } from "@/content/profile";
import { answer, peek, PROMPTS, type Answer } from "./brain";
import { BlockView } from "./Blocks";
import Wordmark from "./Wordmark";
import Spec from "./Spec";

type Exchange = { id: number; q: string; a: Answer; instant: boolean };
type Phase = "think" | "stream" | "blocks" | "done";

const EXTRA = ["Papers and patents?", "What do you use?", "Where did you study?", "Outside work?", "Contact"];
const RM = "(prefers-reduced-motion: reduce)";
const subscribeRM = (cb: () => void) => {
  const m = window.matchMedia(RM);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const SPRING = { type: "spring", stiffness: 420, damping: 38, mass: 0.9 } as const;

function useReduced() {
  return useSyncExternalStore(subscribeRM, () => window.matchMedia(RM).matches, () => false);
}

/** One section of the page: the question, the streamed lead, then the blocks. */
function Section({ ex, n, onDone, ask }: { ex: Exchange; n: number; onDone: () => void; ask: (q: string) => void }) {
  const words = ex.a.lead.split(" ");
  const [phase, setPhase] = useState<Phase>(ex.instant ? "done" : "think");
  const [shown, setShown] = useState(ex.instant ? words.length : 0);
  const [ms, setMs] = useState<number | null>(ex.instant ? 0 : null);
  const t0 = useRef(0);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (phase === "think") {
      t0.current = performance.now();
      const t = setTimeout(() => setPhase("stream"), 560);
      return () => clearTimeout(t);
    }
    if (phase === "stream") {
      let i = 0;
      const t = setInterval(() => {
        i += 1;
        setShown(i);
        if (i >= words.length) {
          clearInterval(t);
          setPhase("blocks");
        }
      }, 34);
      return () => clearInterval(t);
    }
    if (phase === "blocks") {
      const t = setTimeout(() => {
        setMs(Math.round(performance.now() - t0.current));
        setPhase("done");
        done.current();
      }, 260 + ex.a.blocks.length * 160);
      return () => clearTimeout(t);
    }
  }, [phase, words.length, ex.a.blocks.length]);

  const built = phase === "blocks" || phase === "done";
  const src = ex.a.sources;
  return (
    <article id={`tk-s-${ex.id}`} className={`tk-sec phase-${phase} ${ex.instant ? "is-still" : ""}`} aria-busy={phase !== "done"}>
      <div className="tk-sec-rule" aria-hidden />
      <div className="tk-sec-gutter">
        <span className="tk-sec-n">{String(n).padStart(2, "0")}</span>
        <span className="tk-sec-topic">{ex.a.topic}</span>
      </div>
      <div className="tk-sec-main">
        <p className="tk-sec-q">
          <span className="tk-sec-you">You asked</span>
          {ex.q}
        </p>
        <h2 className="tk-lead" aria-live="polite">
          {words.slice(0, shown).join(" ")}
          {phase !== "done" && <span className="tk-caret" aria-hidden />}
        </h2>
        {built && (
          <div className="tk-blocks">
            {ex.a.blocks.map((b, i) => (
              <BlockView key={i} block={b} ask={ask} i={i} />
            ))}
            {ex.a.follow.length > 0 && (
              <div className="tk-follow" style={{ "--b": ex.a.blocks.length } as React.CSSProperties}>
                {ex.a.follow.map((f) => (
                  <button key={f} type="button" onClick={() => ask(f)}>
                    <span className="tk-follow-dash" aria-hidden />
                    {f}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <aside className="tk-sec-trace" aria-label="How this was answered">
        <span className="tk-tr-k">{phase === "think" ? "Reading" : "Read"}</span>
        {src.length ? src.map((s) => <span key={s}>content/{s}</span>) : <span>nothing to read</span>}
        {ex.a.intent === "none" && <span className="tk-tr-miss">no match</span>}
        {ms !== null && !ex.instant && <span className="tk-tr-ms">{(ms / 1000).toFixed(2)}s</span>}
      </aside>
    </article>
  );
}

export default function Talk() {
  const reduced = useReduced();
  const [thread, setThread] = useState<Exchange[]>([]);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [focused, setFocused] = useState(false);
  const [glad, setGlad] = useState(false);
  const [asleep, setAsleep] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);
  const lastQ = useRef("");
  const started = thread.length > 0;

  const ask = useCallback(
    (raw: string, fromKeys = false) => {
      const q = raw.trim();
      if (!q || busy) return;
      lastQ.current = q;
      const id = nextId.current++;
      setThread((t) => [...t, { id, q, a: answer(q), instant: reduced }]);
      setText("");
      setBusy(!reduced);
      setGlad(false);
      setAsleep(false);
      // the composer moves to the dock; keep typing where you were
      if (fromKeys) setTimeout(() => input.current?.focus(), 30);
      // the first question also folds the hero away; wait for that before scrolling
      setTimeout(
        () => document.getElementById(`tk-s-${id}`)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }),
        reduced ? 0 : started ? 80 : 640,
      );
    },
    [busy, reduced, started],
  );

  const onDone = useCallback(() => {
    setBusy(false);
    setGlad(true);
    setTimeout(() => setGlad(false), 1700);
  }, []);

  // Dot dozes off after 40s without anyone around; any input wakes it.
  useEffect(() => {
    let t = setTimeout(() => setAsleep(true), 40000);
    const wake = () => {
      clearTimeout(t);
      setAsleep(false);
      t = setTimeout(() => setAsleep(true), 40000);
    };
    window.addEventListener("pointermove", wake, { passive: true });
    window.addEventListener("keydown", wake);
    window.addEventListener("touchstart", wake, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("pointermove", wake);
      window.removeEventListener("keydown", wake);
      window.removeEventListener("touchstart", wake);
    };
  }, []);

  // "/" jumps to the input from anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === "/" && !/INPUT|TEXTAREA/.test(el.tagName)) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const mood: Mood = busy ? "think" : glad ? "happy" : focused ? "focus" : asleep ? "sleep" : "idle";
  const hint = text.trim() ? peek(text) : null;
  const asked = new Set(thread.map((t) => t.q));
  const chips = [...PROMPTS, ...EXTRA].filter((p) => !asked.has(p)).slice(0, started ? 4 : 5);

  const composer = (
    <motion.form
      layoutId="tk-composer"
      transition={SPRING}
      className={`tk-composer ${focused ? "is-focus" : ""} ${busy ? "is-busy" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        ask(text, true);
      }}
    >
      {started && (
        <motion.span layoutId="tk-dot" transition={SPRING} className="tk-c-dot">
          <Dot size={38} mood={mood} tone="ink" label="Dot, Henil's agent" />
        </motion.span>
      )}
      <label className="tk-sr" htmlFor="tk-input">
        Ask about my work
      </label>
      <input
        id="tk-input"
        ref={input}
        value={text}
        autoComplete="off"
        spellCheck={false}
        placeholder={busy ? "Writing…" : started ? "Ask a follow-up" : "Ask about my work"}
        onChange={(e) => setText(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" && !text && lastQ.current) {
            e.preventDefault();
            setText(lastQ.current);
          }
          if (e.key === "Escape") input.current?.blur();
        }}
      />
      <span className={`tk-hint ${text.trim() ? "is-on" : ""} ${hint ? "" : "is-miss"}`} aria-hidden>
        {text.trim() ? (hint ? hint : "no match yet") : ""}
      </span>
      <button type="submit" className="tk-send" aria-label="Ask" disabled={!text.trim() || busy}>
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden>
          <path d="M10 15.5v-11M5 9l5-4.5L15 9" />
        </svg>
      </button>
    </motion.form>
  );

  const chipRow = (
    <div className="tk-chips" role="group" aria-label="Suggested questions">
      {chips.map((c, i) => (
        <button key={c} type="button" style={{ "--i": i } as React.CSSProperties} onClick={() => ask(c)} disabled={busy}>
          {c}
        </button>
      ))}
    </div>
  );

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        <div className={`tk-page ${started ? "is-started" : "is-empty"}`}>
          <header className={`tk-top ${scrolled ? "is-scrolled" : ""}`}>
            <button
              type="button"
              className="tk-home"
              onClick={() => {
                setThread([]);
                setBusy(false);
                window.scrollTo({ top: 0 });
              }}
              aria-label="Henil Gajjar, start over"
            >
              <Wordmark live={busy} />
              <span className="tk-top-full">Henil Gajjar</span>
            </button>
            <nav className="tk-top-nav">
              {started && <span className="tk-top-count">{thread.length === 1 ? "1 section" : `${thread.length} sections`}</span>}
              <a href={profile.resume} target="_blank" rel="noreferrer">
                Résumé
              </a>
              <a href={`mailto:${profile.email}`}>Email</a>
            </nav>
          </header>

          <section className="tk-hero" aria-label="Introduction">
            <div className="tk-hero-gutter">
              {!started && (
                <motion.span layoutId="tk-dot" transition={SPRING} className="tk-hero-dot">
                  <Dot size={96} mood={mood} tone="ink" shadow label="Dot, Henil's agent" />
                </motion.span>
              )}
            </div>
            <div className="tk-hero-main">
              <p className="tk-kicker">
                <span>{profile.name}</span>
                <span>{profile.role}</span>
                <span>Waters · Boston</span>
              </p>
              <h1 className="tk-h1">
                I build AI that works <br className="tk-br" />
                in the real world.
              </h1>
              {!started && (
                <>
                  <p className="tk-sub">Ask me anything about my work. The page builds itself from your questions.</p>
                  {composer}
                  {chipRow}
                </>
              )}
            </div>
          </section>

          <main className="tk-thread">
            {thread.map((ex, i) => (
              <Section key={ex.id} ex={ex} n={i + 1} onDone={onDone} ask={ask} />
            ))}
          </main>

          {started && (
            <div className="tk-dock">
              {chipRow}
              {composer}
            </div>
          )}

          {!started && <p className="tk-honest">Answers come from what I&apos;ve written here. No model, no guessing.</p>}
          <Spec />
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}
