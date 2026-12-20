"use client";

// Three fresh identities on one page. Pick one with the tabs or keys 1 2 3; the hash keeps it.
import { useCallback, useEffect, useState } from "react";
import Play from "./Play";
import Proof from "./Proof";
import Signal from "./Signal";

const ROUTES = [
  { id: "signal", name: "Signal", note: "noise to signal", C: Signal },
  { id: "proof", name: "Proof", note: "claims that pass", C: Proof },
  { id: "play", name: "Play", note: "a cartoon of me", C: Play },
] as const;

export default function Identity() {
  const [i, setI] = useState(0);
  const go = useCallback((n: number) => {
    setI(n);
    history.replaceState(null, "", `#${ROUTES[n].id}`);
    window.scrollTo({ top: 0 });
  }, []);
  useEffect(() => {
    const fromHash = () => {
      const k = ROUTES.findIndex((r) => `#${r.id}` === window.location.hash);
      if (k >= 0) setI(k);
    };
    fromHash();
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key) - 1;
      if (n >= 0 && n < ROUTES.length && !(e.target instanceof HTMLInputElement)) go(n);
    };
    window.addEventListener("hashchange", fromHash);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("hashchange", fromHash);
      window.removeEventListener("keydown", onKey);
    };
  }, [go]);
  const R = ROUTES[i].C;
  return (
    <main className={`id-page is-${ROUTES[i].id}`}>
      <nav className="id-nav">
        {ROUTES.map((r, n) => (
          <button key={r.id} className={n === i ? "on" : ""} onClick={() => go(n)}>
            <span className="k">{n + 1}</span>
            {r.name}
            <span className="nt">{r.note}</span>
          </button>
        ))}
      </nav>
      <R key={ROUTES[i].id} />
    </main>
  );
}
