"use client";

// The book. Spreads slide sideways like pages; a telephone wire across the top is the contents,
// and Rook lives across all of it. Arrow keys, the page corners, the wire, or a swipe.
import { useCallback, useEffect, useRef, useState } from "react";
import Rook from "./Rook";
import { Back, Behaviour, Cover, Faces, Meet, Path, Pitcher, Sheet, StashSpread } from "./Spreads";
import { MarkSpread } from "./MarkSpread";
import { InkSpread } from "./InkSpread";
import { Things } from "./Parts";
import { Templates } from "./Templates";

const SPREADS = [
  { id: "cover", name: "Cover", dark: false, C: Cover },
  { id: "rook", name: "This is Rook", dark: false, C: Meet },
  { id: "sheet", name: "Model sheet", dark: false, C: Sheet },
  { id: "faces", name: "Faces and moves", dark: false, C: Faces },
  { id: "manners", name: "How he behaves", dark: false, C: Behaviour },
  { id: "stash", name: "The stash", dark: true, C: StashSpread },
  { id: "pitcher", name: "The pitcher", dark: false, C: Pitcher },
  { id: "path", name: "The way here", dark: false, C: Path },
  { id: "mark", name: "The mark", dark: false, C: MarkSpread },
  { id: "ink", name: "Ink and paper", dark: false, C: InkSpread },
  { id: "things", name: "His things", dark: false, C: Things },
  { id: "templates", name: "Out in the world", dark: false, C: Templates },
  { id: "back", name: "Back cover", dark: true, C: Back },
] as const;

function Wire({ at, go }: { at: number; go: (n: number) => void }) {
  const n = SPREADS.length;
  const xs = SPREADS.map((_, k) => 6 + (k * 88) / (n - 1));
  const y = (x: number) => 14 + 16 * (1 - Math.pow((x - 50) / 50, 2));
  return (
    <nav className="cw-wire" aria-label="Chapters">
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
        <path d={`M0 14 Q50 46 100 14`} className="cw-wireline" vectorEffect="non-scaling-stroke" />
      </svg>
      {SPREADS.map((s, k) => (
        <button
          key={s.id}
          type="button"
          className={`cw-bead${k === at ? " is-on" : ""}`}
          style={{ left: `${xs[k]}%`, top: `${y(xs[k])}px` }}
          onClick={() => go(k)}
          aria-current={k === at ? "page" : undefined}
        >
          <span className="cw-beadknot" />
          <span className="cw-beadname">{s.name}</span>
        </button>
      ))}
    </nav>
  );
}

export default function Book() {
  const [at, setAt] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const n = SPREADS.length;

  const go = useCallback(
    (k: number) => {
      const next = Math.max(0, Math.min(n - 1, k));
      setAt(next);
      history.replaceState(null, "", next ? `#${SPREADS[next].id}` : location.pathname);
    },
    [n],
  );

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const k = SPREADS.findIndex((s) => `#${s.id}` === location.hash);
      if (k > 0) setAt(k);
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, [contenteditable]")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        setAt((a) => {
          const k = Math.min(n - 1, a + 1);
          history.replaceState(null, "", `#${SPREADS[k].id}`);
          return k;
        });
      }
      if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        setAt((a) => {
          const k = Math.max(0, a - 1);
          history.replaceState(null, "", k ? `#${SPREADS[k].id}` : location.pathname);
          return k;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [n]);

  return (
    <div className={`cw-book${SPREADS[at].dark ? " is-dark" : ""}`}>
      <Wire at={at} go={go} />
      <div
        className="cw-track"
        style={{ transform: `translate3d(${-at * 100}vw,0,0)` }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse") touch.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          const t = touch.current;
          touch.current = null;
          if (!t) return;
          const dx = e.clientX - t.x;
          if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(e.clientY - t.y) * 1.4) go(at + (dx < 0 ? 1 : -1));
        }}
      >
        {SPREADS.map((S, k) => (
          <section key={S.id} className="cw-spread" data-cw-spread={k} aria-label={S.name} inert={k !== at}>
            <S.C folio={k * 2} go={go} />
          </section>
        ))}
      </div>
      {at > 0 && (
        <button type="button" className="cw-corner is-prev" onClick={() => go(at - 1)} aria-label={`Back to ${SPREADS[at - 1].name}`}>
          <span>{SPREADS[at - 1].name}</span>
        </button>
      )}
      {at < n - 1 && (
        <button type="button" className="cw-corner is-next" onClick={() => go(at + 1)} aria-label={`On to ${SPREADS[at + 1].name}`}>
          <span>{SPREADS[at + 1].name}</span>
        </button>
      )}
      <Rook spread={at} />
    </div>
  );
}
