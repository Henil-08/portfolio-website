"use client";

// One selection shared by every figure, table and inline reference on the page. Hover previews,
// click pins (so touch and keyboard work), Escape clears. Each view asks resolve() which projects,
// techs and roles are lit, so linking works the same in both directions.
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Domain } from "@/content/projects";
import { experience } from "@/content/experience";
import { BY_SLUG, DOMAIN_LABEL, ROLE_TECH, ROWS, rolesFor, type Row } from "./data";

export type Focus =
  | { t: "project"; slug: string }
  | { t: "tech"; a: string; b?: string }
  | { t: "domain"; d: Domain }
  | { t: "role"; i: number };

export type Lit = { projects: Set<string>; techs: Set<string>; roles: Set<number>; domain?: Domain };

export function resolve(f: Focus | null): Lit | null {
  if (!f) return null;
  if (f.t === "project") {
    const p = BY_SLUG.get(f.slug)!;
    return { projects: new Set([p.slug]), techs: new Set(p.stack), roles: new Set(rolesFor(p.stack)) };
  }
  if (f.t === "tech") {
    const ps = ROWS.filter((r) => r.stack.includes(f.a) && (!f.b || r.stack.includes(f.b)));
    const techs = new Set([f.a, ...(f.b ? [f.b] : [])]);
    const roles = ROLE_TECH.map((ts, i) => (ts.some((t) => techs.has(t)) ? i : -1)).filter((i) => i >= 0);
    return { projects: new Set(ps.map((p) => p.slug)), techs, roles: new Set(roles) };
  }
  if (f.t === "domain") {
    const ps = ROWS.filter((r) => r.domain === f.d);
    return { projects: new Set(ps.map((p) => p.slug)), techs: new Set(ps.flatMap((p) => p.stack)), roles: new Set(), domain: f.d };
  }
  const techs = new Set(ROLE_TECH[f.i]);
  const ps = ROWS.filter((r) => r.stack.some((s) => techs.has(s)));
  return { projects: new Set(ps.map((p) => p.slug)), techs, roles: new Set([f.i]) };
}

const same = (a: Focus | null, b: Focus | null) => JSON.stringify(a) === JSON.stringify(b);

type Ctx = {
  lit: Lit | null;
  focus: Focus | null;
  pinned: Focus | null;
  hover: (f: Focus | null) => void;
  pin: (f: Focus) => void;
  clear: () => void;
  filter: Domain | "all";
  setFilter: (d: Domain | "all") => void;
  pool: Row[];
};
const C = createContext<Ctx | null>(null);

export function useLinked() {
  const c = useContext(C);
  if (!c) throw new Error("useLinked outside <Linked>");
  return c;
}

export function Linked({ children }: { children: ReactNode }) {
  const [hovered, setHovered] = useState<Focus | null>(null);
  const [pinned, setPinned] = useState<Focus | null>(null);
  const [filter, setFilter] = useState<Domain | "all">("all");
  const focus = hovered ?? pinned;
  const lit = useMemo(() => resolve(focus), [focus]);
  const pool = useMemo(() => (filter === "all" ? ROWS : ROWS.filter((r) => r.domain === filter)), [filter]);

  const hover = useCallback((f: Focus | null) => setHovered((h) => (same(h, f) ? h : f)), []);
  const pin = useCallback((f: Focus) => {
    setHovered(null);
    setPinned((p) => (same(p, f) ? null : f));
  }, []);
  const clear = useCallback(() => {
    setHovered(null);
    setPinned(null);
  }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") clear();
    };
    // A printed report shows everything: no filter, no selection.
    const print = () => {
      clear();
      setFilter("all");
    };
    window.addEventListener("keydown", k);
    window.addEventListener("beforeprint", print);
    return () => {
      window.removeEventListener("keydown", k);
      window.removeEventListener("beforeprint", print);
    };
  }, [clear]);

  const value = useMemo(
    () => ({ lit, focus, pinned, hover, pin, clear, filter, setFilter, pool }),
    [lit, focus, pinned, hover, pin, clear, filter, pool],
  );
  return (
    <C.Provider value={value}>
      <div data-linked={lit ? "on" : undefined}>{children}</div>
    </C.Provider>
  );
}

/** Pointer, focus and click handlers for anything that can be selected. */
export function useSelectable(f: Focus) {
  const { hover, pin } = useLinked();
  return {
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") hover(f);
    },
    onPointerLeave: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") hover(null);
    },
    onFocus: () => hover(f),
    onBlur: () => hover(null),
    onClick: () => pin(f),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        pin(f);
      }
    },
  };
}

/** An inline reference in running text: a tech, a domain or a role. */
export function Ref({ f, children }: { f: Focus; children: ReactNode }) {
  const { lit, pinned } = useLinked();
  const h = useSelectable(f);
  const on =
    !!lit &&
    ((f.t === "tech" && lit.techs.has(f.a)) ||
      (f.t === "domain" && lit.domain === f.d) ||
      (f.t === "role" && lit.roles.has(f.i)) ||
      (f.t === "project" && lit.projects.has(f.slug)));
  return (
    <span role="button" tabIndex={0} className="mc-ref" data-on={on || undefined} aria-pressed={same(pinned, f)} {...h}>
      {children}
    </span>
  );
}

function describe(f: Focus) {
  if (f.t === "project") {
    const p = BY_SLUG.get(f.slug)!;
    return `${p.id} ${p.name}`;
  }
  if (f.t === "tech") return f.b ? `${f.a} with ${f.b}` : f.a;
  if (f.t === "domain") return DOMAIN_LABEL[f.d];
  return `${experience[f.i].company}, ${experience[f.i].title}`;
}

/** The live readout: what is selected and what it links to. Sticky at the bottom of the viewport. */
export function Readout() {
  const { focus, lit, pinned, clear } = useLinked();
  const ps = lit ? ROWS.filter((r) => lit.projects.has(r.slug)) : [];
  const single = focus?.t === "project" ? BY_SLUG.get(focus.slug) : ps.length === 1 ? ps[0] : undefined;
  return (
    <div className="mc-readout" data-show={focus ? "" : undefined} aria-live="polite">
      {focus && lit && (
        <div className="mc-readout-in">
          <span className="mc-readout-k">{pinned && same(pinned, focus) ? "Pinned" : "Selected"}</span>
          <span className="mc-readout-v">{describe(focus)}</span>
          <span className="mc-readout-n">
            {ps.length} project{ps.length === 1 ? "" : "s"}
            {lit.roles.size ? ` · ${lit.roles.size} role${lit.roles.size === 1 ? "" : "s"}` : ""}
          </span>
          <span className="mc-readout-list">
            {ps.map((p) => (
              <a key={p.slug} href={`#row-${p.id}`} title={p.name}>
                {p.id}
              </a>
            ))}
          </span>
          {single && (
            <Link href={`/docs/next/modelcard/${single.slug}`} className="mc-readout-go">
              Open {single.id} →
            </Link>
          )}
          {pinned && (
            <button type="button" className="mc-readout-x" onClick={clear}>
              Clear <kbd>Esc</kbd>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
