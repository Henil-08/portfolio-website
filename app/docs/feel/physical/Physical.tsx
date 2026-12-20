"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CHIPS, EMAIL, LINE, MAIL, NUMS, PLACE, ROLE, WORK, type Piece } from "./data";
import { Stage } from "./engine";
import { Mark, Wordmark } from "./Logo";
import Spec from "./Spec";

type Open = { id: string; w: number; h: number; s0: number };

function PieceView({ p }: { p: Piece }) {
  const common = { "data-piece": p.id, "data-kind": p.kind, tabIndex: 0 } as const;
  switch (p.kind) {
    case "word":
      return (
        <div {...common} className="ph-piece ph-word" role="img" aria-label="Henil Gajjar">
          <Wordmark />
          <div className="ph-word-meta">
            <span>{ROLE}</span>
            <span>{PLACE}</span>
          </div>
        </div>
      );
    case "line":
      return (
        <div {...common} className="ph-piece ph-line">
          <p>{p.text}</p>
        </div>
      );
    case "mail":
      return (
        <div {...common} className="ph-piece ph-mail">
          <span className="ph-mail-k">Say hello</span>
          <a data-nodrag href={p.href} className="ph-mail-a">
            {p.text}
            <svg viewBox="0 0 16 16" aria-hidden>
              <path d="M3 13 13 3M5.5 3H13v7.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </a>
        </div>
      );
    case "num":
      return (
        <div {...common} className={`ph-piece ph-num tone-${p.tone}`} role="group" aria-label={`${p.from ? `${p.from} to ` : ""}${p.value}, ${p.label}`}>
          <div className="ph-num-v">
            {p.from && (
              <span className="ph-num-from">
                {p.from}
                <svg viewBox="0 0 20 12" aria-hidden>
                  <path d="M0 6h17M12 1l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
              </span>
            )}
            {p.value}
          </div>
          <div className="ph-num-l">
            <span>{p.label}</span>
            <span className="ph-num-s">{p.source}</span>
          </div>
        </div>
      );
    case "work":
      return (
        <div {...common} className="ph-piece ph-work" role="button" aria-label={`${p.name}. Press Enter to open.`}>
          <div className="ph-work-top">
            <span className="ph-idx">{p.index}</span>
            <span className="ph-tag">{p.tag}</span>
          </div>
          <div className="ph-work-name">{p.name}</div>
          <div className="ph-work-line">{p.tagline}</div>
          <span className="ph-open" data-nodrag data-open aria-hidden>
            <svg viewBox="0 0 12 12">
              <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </span>
        </div>
      );
    case "chip":
      return (
        <div {...common} className={`ph-piece ph-chip tone-${p.tone}`}>
          <span data-label>{p.text}</span>
        </div>
      );
  }
}

const PIECES: Piece[] = [...WORK, { kind: "word", id: "word" }, ...NUMS, LINE, MAIL, ...CHIPS];

export default function Physical() {
  const stageRef = useRef<HTMLDivElement>(null);
  const engine = useRef<Stage | null>(null);
  const [open, setOpen] = useState<Open | null>(null);
  const [closing, setClosing] = useState(false);
  const [spec, setSpec] = useState(false);
  const [awake, setAwake] = useState<{ n: number; total: number } | null>(null);
  const openRef = useRef<Open | null>(null);
  const closingRef = useRef(false);

  useEffect(() => {
    openRef.current = open;
    closingRef.current = closing;
  }, [open, closing]);

  useEffect(() => {
    const root = stageRef.current;
    if (!root) return;
    let alive = true;
    let stage: Stage | null = null;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.fonts.ready.then(() => {
      if (!alive) return;
      stage = new Stage(
        root,
        {
          onAwake: (n, total) => setAwake({ n, total }),
          onLift: (id, from) => setOpen({ id, ...from, s0: Math.min(0.9, (from.w * 1.3) / Math.min(640, window.innerWidth - 32)) }),
        },
        still,
      );
      engine.current = stage;
      stage.start();
    });
    let t = 0;
    const onResize = () => {
      clearTimeout(t);
      t = window.setTimeout(() => stage?.resize(), 160);
    };
    window.addEventListener("resize", onResize);
    return () => {
      alive = false;
      clearTimeout(t);
      window.removeEventListener("resize", onResize);
      stage?.destroy();
      engine.current = null;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const st = engine.current;
      if (!st) return;
      if (e.key === "Escape") {
        if (openRef.current && !closingRef.current) setClosing(true);
        else setSpec(false);
        return;
      }
      if (openRef.current) return;
      const focused = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>("[data-piece]");
      if (focused) {
        const id = focused.dataset.piece!;
        const dir = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up" }[e.key] as "left" | "right" | "up" | undefined;
        if (dir) {
          e.preventDefault();
          st.push(id, dir);
          return;
        }
        if ((e.key === "Enter" || e.key === " ") && focused.dataset.kind === "work") {
          e.preventDefault();
          st.lift(id);
          return;
        }
      }
      if ((e.target as HTMLElement).closest("input, textarea")) return;
      if (e.key === "t" || e.key === "T") st.tidy();
      if (e.key === "s" || e.key === "S") st.shake();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const card = open ? WORK.find((w) => w.id === open.id)?.card : null;

  const finishClose = () => {
    setOpen(null);
    setClosing(false);
    engine.current?.drop();
    const el = stageRef.current?.querySelector<HTMLElement>(`[data-piece="${openRef.current?.id}"]`);
    el?.focus({ preventScroll: true });
  };

  return (
    <div className="ph-page">
      <header className="ph-top">
        <a className="ph-brand" href="#" aria-label="Henil Gajjar" onClick={(e) => e.preventDefault()}>
          <Mark />
          <span className="ph-brand-t">
            <b>Henil Gajjar</b>
            <span>{ROLE}</span>
          </span>
        </a>
        <nav className="ph-actions" aria-label="Page">
          <button type="button" className="ph-btn" onClick={() => engine.current?.tidy()}>
            Tidy <kbd>T</kbd>
          </button>
          <button type="button" className="ph-btn" onClick={() => engine.current?.shake()}>
            Shake <kbd>S</kbd>
          </button>
          <a className="ph-btn is-solid" href={`mailto:${EMAIL}`}>
            Email
          </a>
        </nav>
      </header>

      <div ref={stageRef} className="ph-stage" data-ready="0">
        <div className="ph-floor" aria-hidden />
        {PIECES.map((p) => (
          <PieceView key={p.id} p={p} />
        ))}
      </div>

      <footer className="ph-bottom">
        <p className="ph-hint">
          <span className="ph-hint-full">Grab, throw, stack. Double-click a project to open it.</span>
          <span className="ph-hint-touch">Drag to throw. Tap a project.</span>
          <span className="ph-hint-still">Open a project with a double-click or Enter.</span>
        </p>
        <p className="ph-rest" aria-live="off">
          {awake ? (
            awake.n === 0 ? (
              <>
                <i className="is-still" /> {awake.total} pieces at rest
              </>
            ) : (
              <>
                <i /> {awake.n} of {awake.total} moving
              </>
            )
          ) : (
            <>&nbsp;</>
          )}
        </p>
        <button type="button" className="ph-spec-btn" aria-expanded={spec} onClick={() => setSpec((v) => !v)}>
          Spec
        </button>
      </footer>

      {spec && <Spec onClose={() => setSpec(false)} />}

      {open && card && (
        <div
          className={`ph-scrim${closing ? " is-closing" : ""}`}
          onClick={() => !closing && setClosing(true)}
          onAnimationEnd={(e) => {
            if (closing && e.target === e.currentTarget) finishClose();
          }}
        >
          <article
            className="ph-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ph-card-title"
            onClick={(e) => e.stopPropagation()}
            style={{ "--s0": open.s0 } as CSSProperties}
          >
            <header className="ph-card-head">
              <span className="ph-card-k">{card.kicker}</span>
              <button type="button" className="ph-card-x" onClick={() => setClosing(true)} autoFocus aria-label="Close and drop it back">
                <svg viewBox="0 0 12 12" aria-hidden>
                  <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </button>
            </header>
            <h2 id="ph-card-title">{card.name}</h2>
            <p className="ph-card-line">{card.tagline}</p>
            {card.figures.length > 0 && (
              <dl className="ph-figs">
                {card.figures.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            <ul className="ph-points">
              {card.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
            <footer className="ph-card-foot">
              <ul className="ph-stack">
                {card.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              {card.links.length > 0 && (
                <div className="ph-links">
                  {card.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                      {l.label}
                      <svg viewBox="0 0 16 16" aria-hidden>
                        <path d="M4 12 12 4M6 4h6v6" fill="none" stroke="currentColor" strokeWidth="1.6" />
                      </svg>
                    </a>
                  ))}
                </div>
              )}
            </footer>
          </article>
        </div>
      )}
    </div>
  );
}
