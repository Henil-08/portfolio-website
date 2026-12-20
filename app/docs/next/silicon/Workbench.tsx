"use client";

// The signature interaction: a semantic zoom over the die. The URL hash is the state
// (#agents = a block, #agents/appsage = a project's datasheet), so links, the back button and
// sharing all work. A camera (scale + translate) is eased in log space and written straight to
// the SVG each frame; labels live in screen space and fade in as their cell grows big enough to
// hold them. Hovering a tool lights its copper net across the whole die.
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Domain } from "@/content/projects";
import {
  BASE,
  DIE,
  HUE,
  blockByDomain,
  blocks,
  cellBySlug,
  cells,
  hashFor,
  nets,
  type Cell,
  type Rect,
} from "./floorplan";
import { clip, pinCount, pinsFor } from "./pins";

type View = { level: "die" } | { level: "block"; domain: Domain } | { level: "project"; domain: Domain; slug: string };
type Cam = { s: number; tx: number; ty: number };
type Size = { w: number; h: number };

function parse(hash: string): View {
  const [d, s] = decodeURIComponent(hash.replace(/^#/, "")).split("/");
  const b = blocks.find((x) => x.domain === d);
  if (!b) return { level: "die" };
  const c = s ? cellBySlug[s] : undefined;
  if (c && c.domain === b.domain) return { level: "project", domain: b.domain, slug: c.slug };
  return { level: "block", domain: b.domain };
}
const keyOf = (v: View) => (v.level === "die" ? "die" : v.level === "block" ? v.domain : `${v.domain}/${v.slug}`);

const onHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  window.addEventListener("popstate", cb);
  return () => {
    window.removeEventListener("hashchange", cb);
    window.removeEventListener("popstate", cb);
  };
};
const onMotion = (cb: () => void) => {
  const m = window.matchMedia("(prefers-reduced-motion: reduce)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

function go(hash: string) {
  if (hash) {
    window.location.hash = hash;
    return;
  }
  history.pushState(null, "", window.location.pathname + window.location.search);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function fit(r: Rect, box: Rect): Cam {
  const s = Math.min(box.w / r.w, box.h / r.h);
  return { s, tx: box.x + (box.w - r.w * s) / 2 - r.x * s, ty: box.y + (box.h - r.h * s) / 2 - r.y * s };
}

function bodyBox(size: Size, c: Cell): Rect {
  const narrow = size.w < 560;
  const w = narrow ? Math.round(size.w * 0.4) : Math.round(Math.min(250, size.w * 0.36));
  const h = Math.max(Math.round(w * 0.96), (pinCount(c.project) + 1) * (narrow ? 22 : 28));
  return { x: Math.round((size.w - w) / 2), y: Math.round((size.h - h) / 2), w, h };
}

function target(v: View, size: Size): Cam {
  const pad = size.w < 560 ? 10 : 22;
  const stage = { x: pad, y: pad + 26, w: size.w - pad * 2, h: size.h - pad * 2 - 26 };
  if (v.level === "die") return fit(DIE, stage);
  if (v.level === "block") {
    const r = blockByDomain[v.domain].rect;
    return fit({ x: r.x - 10, y: r.y - 10, w: r.w + 20, h: r.h + 20 }, stage);
  }
  return fit(cellBySlug[v.slug].rect, bodyBox(size, cellBySlug[v.slug]));
}

const rows = (r: Rect) => {
  let d = "";
  for (let y = r.y + 8; y < r.y + r.h - 4; y += 9) d += `M${r.x + 4} ${y}H${r.x + r.w - 4}`;
  return d;
};

type Labels = {
  g: SVGGElement | null;
  a: SVGElement | null;
  b: SVGElement | null;
  c: SVGElement | null;
  wa?: number;
  wb?: number;
  d?: SVGElement | null;
  wc?: number;
  wd?: number;
  e?: SVGElement | null;
  we?: number;
};

export default function Workbench({ hero }: { hero: React.ReactNode }) {
  const hash = useSyncExternalStore(onHash, () => window.location.hash, () => "");
  const reduced = useSyncExternalStore(
    onMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const view = useMemo(() => parse(hash), [hash]);
  const key = keyOf(view);

  const stage = useRef<HTMLDivElement>(null);
  const geo = useRef<SVGGElement>(null);
  const cellLab = useRef<Record<string, Labels>>({});
  const blockLab = useRef<Record<string, Labels>>({});
  const cam = useRef<Cam>({ s: 1, tx: 0, ty: 0 });
  const raf = useRef(0);
  const last = useRef<string | null>(null);

  const [size, setSize] = useState<Size | null>(null);
  const [arrived, setArrived] = useState("");
  const [hoverNet, setHoverNet] = useState<string | null>(null);
  const [lockNet, setLockNet] = useState<string | null>(null);
  const [hoverBlock, setHoverBlock] = useState<Domain | null>(null);
  const net = view.level === "project" ? null : (hoverNet ?? lockNet);
  const lit = useMemo(() => new Set(net ? nets.find((n) => n.tech === net)?.slugs : []), [net]);

  const apply = useCallback((c: Cam, rest = false) => {
    cam.current = c;
    const { s, tx, ty } = c;
    // Mid-flight, labels fade continuously with size; at rest they snap fully on or off.
    const op = (v: number) => String(rest ? (v >= 0.5 ? 1 : 0) : v);
    geo.current?.setAttribute("transform", `matrix(${s} 0 0 ${s} ${tx} ${ty})`);
    for (const cell of cells) {
      const L = cellLab.current[cell.slug];
      if (!L?.g || !L.a || !L.b || !L.c || !L.d) continue;
      const r = cell.rect;
      const sw = r.w * s;
      const sh = r.h * s;
      L.g.setAttribute("transform", `translate(${r.x * s + tx + 7} ${r.y * s + ty + 6})`);
      const nameW = (L.wb ?? Math.max(...cell.lines.map((l) => l.length)) * 6) + 10;
      const nameH = 31 + cell.lines.length * 14;
      const valH = nameH + 18;
      const tagH = valH + 8 + cell.tag.length * 14;
      const des = clamp01((sw - 26) / 10) * clamp01((sh - 22) / 8);
      const name = clamp01((sw - nameW) / 10) * clamp01((sh - nameH) / 8);
      const val = name * clamp01((sw - (L.wc ?? cell.project.headline.value.length * 6.8) - 12) / 10) * clamp01((sh - valH) / 8);
      const tag = val * clamp01((sw - (L.wd ?? 160) - 12) / 10) * clamp01((sh - tagH) / 8);
      // Too narrow for the name on two lines: fall back to a tighter wrap, name only.
      const nw = (L.we ?? 60) + 10;
      const nh = 31 + cell.narrow.length * 14;
      const alt = (1 - name) * clamp01((sw - nw) / 10) * clamp01((sh - nh) / 8);
      L.a.style.opacity = op(des);
      L.b.style.opacity = op(name);
      L.c.style.opacity = op(val);
      L.d.style.opacity = op(tag);
      if (L.e) L.e.style.opacity = op(alt);
    }
    for (const b of blocks) {
      const L = blockLab.current[b.domain];
      if (!L?.g || !L.a || !L.b) continue;
      const r = b.rect;
      const sw = r.w * s;
      L.g.setAttribute("transform", `translate(${r.x * s + tx + 10} ${r.y * s + ty + Math.min(22, 44 * s * 0.5 + 4)})`);
      const full = (L.wa ?? b.label.length * 7 + 40) + 14;
      const short = (L.wb ?? b.domain.length * 7 + 40) + 12;
      const f = clamp01((sw - full) / 12);
      L.a.style.opacity = op(f);
      L.b.style.opacity = op(clamp01((sw - short) / 12) * (1 - f));
    }
  }, []);

  // Find the label nodes once; the camera writes to them directly.
  useEffect(() => {
    const root = stage.current;
    if (!root) return;
    const pick = (g: SVGGElement): Labels => ({
      g,
      a: g.querySelector<SVGElement>('[data-k="a"]'),
      b: g.querySelector<SVGElement>('[data-k="b"]'),
      c: g.querySelector<SVGElement>('[data-k="c"]'),
      d: g.querySelector<SVGElement>('[data-k="d"]'),
      e: g.querySelector<SVGElement>('[data-k="e"]'),
    });
    root.querySelectorAll<SVGGElement>("[data-cl]").forEach((g) => (cellLab.current[g.dataset.cl!] = pick(g)));
    root.querySelectorAll<SVGGElement>("[data-bl]").forEach((g) => (blockLab.current[g.dataset.bl!] = pick(g)));
    // Measure the real text once the fonts are in, so a label shows the moment it fits.
    let live = true;
    const measure = () => {
      if (!live) return;
      const w = (el?: SVGElement | null) => (el ? (el as SVGGraphicsElement).getBBox().width : undefined);
      for (const L of [...Object.values(cellLab.current), ...Object.values(blockLab.current)]) {
        L.wa = w(L.a);
        L.wb = w(L.b);
        L.wc = w(L.c);
        L.wd = w(L.d);
        L.we = w(L.e);
      }
      apply(cam.current, true);
    };
    document.fonts.ready.then(measure);
    return () => {
      live = false;
    };
  }, [apply]);

  // Measure the stage.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width);
      const h = Math.round(e.contentRect.height);
      setSize((p) => (p && p.w === w && p.h === h ? p : { w, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Fly the camera to the view.
  useEffect(() => {
    if (!size) return;
    const to = target(view, size);
    const from = cam.current;
    const prev = last.current;
    last.current = key;
    const fromProject = prev?.includes("/") || key.includes("/");
    const dur = prev === null || prev === key || reduced ? 0 : fromProject ? 950 : 820;
    cancelAnimationFrame(raf.current);

    if (prev !== null && prev !== key) {
      const el = stage.current;
      const top = el?.getBoundingClientRect().top ?? 0;
      if (el && (top < -el.offsetHeight * 0.35 || top > window.innerHeight * 0.55)) {
        el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      }
    }

    const W2 = size.w / 2;
    const H2 = size.h / 2;
    const c0 = { x: (W2 - from.tx) / from.s, y: (H2 - from.ty) / from.s };
    const c1 = { x: (W2 - to.tx) / to.s, y: (H2 - to.ty) / to.s };
    const t0 = performance.now();
    const step = (now: number) => {
      const t = dur ? Math.min(1, (now - t0) / dur) : 1;
      const e = ease(t);
      const s = Math.exp(Math.log(from.s) + (Math.log(to.s) - Math.log(from.s)) * e);
      // Move the centre in step with the visible window, so the zoom reads as one straight dolly.
      const u = Math.abs(to.s - from.s) < 1e-6 ? e : (1 / from.s - 1 / s) / (1 / from.s - 1 / to.s);
      const cx = c0.x + (c1.x - c0.x) * u;
      const cy = c0.y + (c1.y - c0.y) * u;
      apply({ s, tx: W2 - cx * s, ty: H2 - cy * s }, t >= 1);
      if (t < 1) raf.current = requestAnimationFrame(step);
      else setArrived(key);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [view, key, size, reduced, apply]);

  // A wire sits on top of the cells; a click on it goes to whatever is underneath.
  const clickThrough = useCallback(
    (e: React.MouseEvent) => {
      const box = stage.current?.getBoundingClientRect();
      if (!box) return;
      const { s, tx, ty } = cam.current;
      const x = (e.clientX - box.left - tx) / s;
      const y = (e.clientY - box.top - ty) / s;
      const inside = (r: Rect) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
      const b = blocks.find((k) => inside(k.rect));
      if (!b) return;
      const c = b.cells.find((k) => inside(k.rect));
      if (view.level === "block" && view.domain === b.domain && c) go(hashFor(c));
      else if (!(view.level === "block" && view.domain === b.domain)) go(`#${b.domain}`);
    },
    [view],
  );

  const up = useCallback(() => {
    if (view.level === "project") go(`#${view.domain}`);
    else if (view.level === "block") go("");
  }, [view]);

  // Esc zooms out a level. Arrows step through a block's projects.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t?.closest?.("input, textarea, select, [contenteditable='true']")) return;
      if (e.key === "Escape" && view.level !== "die") {
        e.preventDefault();
        up();
      }
      if (view.level === "project" && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        const list = blockByDomain[view.domain].cells;
        const i = list.findIndex((c) => c.slug === view.slug);
        const n = list[(i + (e.key === "ArrowRight" ? 1 : -1) + list.length) % list.length];
        go(hashFor(n));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, up]);

  const focus = view.level === "die" ? null : view.domain;
  const active = view.level === "project" ? view.slug : null;
  const here = arrived === key;
  const projCell = active ? cellBySlug[active] : null;
  const body = size && projCell ? bodyBox(size, projCell) : null;
  const narrow = (size?.w ?? 800) < 560;
  const pins = body && projCell ? pinsFor(projCell.project, body, { label: "Datasheet", href: `${BASE}/${projCell.slug}` }) : [];

  return (
    <section className="si-bench si-wrap" aria-label="Floorplan of my work">
      <div className="si-bench-hero">{hero}</div>

      <div className="si-bench-stage">
        <div
          ref={stage}
          className="si-stage"
          data-level={view.level}
          data-here={here ? "" : undefined}
          data-net={net ? "" : undefined}
          data-ready={size ? "" : undefined}
        >
          <svg
            className="si-die"
            width="100%"
            height="100%"
            viewBox={size ? `0 0 ${size.w} ${size.h}` : `${DIE.x - 30} ${DIE.y - 60} ${DIE.w + 60} ${DIE.h + 90}`}
            role="group"
            aria-label="Chip floorplan. Blocks are areas of work, cells are projects."
          >
            <rect className="si-bg" x="-5000" y="-5000" width="10000" height="10000" onClick={up} />
            <g ref={geo} className="si-geo">
              <rect className="si-substrate" x={DIE.x} y={DIE.y} width={DIE.w} height={DIE.h} onClick={up} />
              <rect className="si-seal" x={16} y={16} width={968} height={968} />
              <rect className="si-seal si-seal-2" x={22} y={22} width={956} height={956} />
              <Pads />
              <text className="si-etch" x={940} y={958} textAnchor="end">
                HG
              </text>

              {blocks.map((b) => {
                const isFocus = focus === b.domain;
                const frame = (
                  <rect
                    className="si-block-frame"
                    x={b.rect.x}
                    y={b.rect.y}
                    width={b.rect.w}
                    height={b.rect.h}
                    style={{ stroke: HUE[b.domain] }}
                  />
                );
                return (
                  <g
                    key={b.domain}
                    className="si-block"
                    data-focus={isFocus ? "" : undefined}
                    data-hover={hoverBlock === b.domain ? "" : undefined}
                    data-away={focus && !isFocus ? "" : undefined}
                  >
                    {isFocus ? (
                      frame
                    ) : (
                      <a
                        href={`#${b.domain}`}
                        aria-label={`${b.label}, ${b.cells.length} projects. Zoom in.`}
                        tabIndex={view.level === "project" ? -1 : 0}
                        onPointerEnter={() => setHoverBlock(b.domain)}
                        onPointerLeave={() => setHoverBlock(null)}
                        onFocus={() => setHoverBlock(b.domain)}
                        onBlur={() => setHoverBlock(null)}
                      >
                        {frame}
                      </a>
                    )}
                    {b.cells.map((c) => {
                      const shape = (
                        <>
                          <rect
                            className="si-cell-body"
                            x={c.rect.x}
                            y={c.rect.y}
                            width={c.rect.w}
                            height={c.rect.h}
                            style={{ fill: HUE[c.domain], stroke: HUE[c.domain] }}
                          />
                          <path className="si-rows" d={rows(c.rect)} />
                        </>
                      );
                      const attrs = {
                        className: "si-cell",
                        "data-d": c.domain,
                        "data-featured": c.project.featured ? "" : undefined,
                        "data-lit": lit.has(c.slug) ? "" : undefined,
                        "data-active": active === c.slug ? "" : undefined,
                      };
                      return isFocus && view.level === "block" ? (
                        <a
                          key={c.slug}
                          {...attrs}
                          href={hashFor(c)}
                          aria-label={`${c.des}, ${c.project.name}: ${c.project.tagline}. Open datasheet.`}
                        >
                          {shape}
                        </a>
                      ) : (
                        <g key={c.slug} {...attrs}>
                          {shape}
                        </g>
                      );
                    })}
                  </g>
                );
              })}

              <g className="si-nets" aria-hidden>
                {nets.map((n) => (
                  <g key={n.tech} className="si-net" data-lit={net === n.tech ? "" : undefined}>
                    <path className="si-wire" d={n.d} />
                    {n.vias.map((v, i) => (
                      <rect key={i} className="si-via" x={v.x - 3.5} y={v.y - 3.5} width={7} height={7} />
                    ))}
                  </g>
                ))}
              </g>
              <g className="si-net-hits" aria-hidden>
                {nets.map((n) => (
                  <path
                    key={n.tech}
                    d={n.d}
                    onPointerEnter={() => setHoverNet(n.tech)}
                    onPointerLeave={() => setHoverNet(null)}
                    onClick={clickThrough}
                  />
                ))}
              </g>
            </g>

            {/* screen-space labels, placed by the camera each frame */}
            <g className="si-labels" aria-hidden>
              {blocks.map((b) => (
                <g key={b.domain} data-bl={b.domain}>
                  <text className="si-blabel" data-k="a">
                    <tspan fill={HUE[b.domain]}>■ </tspan>
                    {b.label.toUpperCase()}
                    <tspan className="si-blabel-n"> · {b.cells.length}</tspan>
                  </text>
                  <text className="si-blabel" data-k="b">
                    <tspan fill={HUE[b.domain]}>■ </tspan>
                    {b.domain.toUpperCase()}
                    <tspan className="si-blabel-n"> · {b.cells.length}</tspan>
                  </text>
                </g>
              ))}
              {cells.map((c) => (
                <g key={c.slug} data-cl={c.slug} data-lit={lit.has(c.slug) ? "" : undefined}>
                  <text data-k="a" className="si-des" y={10} fill={HUE[c.domain]}>
                    {c.des}
                  </text>
                  <text data-k="b" className="si-name" y={26}>
                    {c.lines.map((l, i) => (
                      <tspan key={i} x={0} dy={i ? 14 : 0}>
                        {l}
                      </tspan>
                    ))}
                  </text>
                  <text data-k="e" className="si-name si-name-n" y={26}>
                    {c.narrow.map((l, i) => (
                      <tspan key={i} x={0} dy={i ? 14 : 0}>
                        {l}
                      </tspan>
                    ))}
                  </text>
                  <text data-k="c" className="si-val" y={26 + c.lines.length * 14 + 5}>
                    {c.project.headline.value}
                  </text>
                  <text data-k="d" className="si-tag" y={26 + c.lines.length * 14 + 26}>
                    {c.tag.map((l, i) => (
                      <tspan key={i} x={0} dy={i ? 14 : 0}>
                        {l}
                      </tspan>
                    ))}
                  </text>
                </g>
              ))}
            </g>

            {/* the pinout, once the camera has landed on a cell */}
            {body && projCell && (
              <g className="si-pinout" data-in={here ? "" : undefined}>
                <rect className="si-pkg" x={body.x} y={body.y} width={body.w} height={body.h} />
                <circle className="si-pin1" cx={body.x + 12} cy={body.y + 12} r={3} />
                {pins.map((p, i) => {
                  const len = narrow ? 16 : 30;
                  const dir = p.side === "L" ? -1 : 1;
                  const x2 = p.x + dir * len;
                  const label = clip(p.label, narrow ? 12 : 22);
                  const inner = (
                    <>
                      <line className="si-pin" x1={p.x} y1={p.y} x2={x2} y2={p.y} />
                      <rect
                        className={p.href ? "si-pad si-pad-link" : p.shared ? "si-pad si-pad-shared" : "si-pad"}
                        x={x2 + (dir < 0 ? -7 : 0)}
                        y={p.y - 3.5}
                        width={7}
                        height={7}
                      />
                      <text className="si-pin-n" x={p.x - dir * 6} y={p.y + 3.5} textAnchor={dir < 0 ? "start" : "end"}>
                        {p.n}
                      </text>
                      <text
                        className={p.href ? "si-pin-label si-pin-label-link" : "si-pin-label"}
                        x={x2 + dir * 12}
                        y={p.y + 4}
                        textAnchor={dir < 0 ? "end" : "start"}
                      >
                        {label}
                        {p.external ? " ↗" : p.href ? " →" : ""}
                      </text>
                    </>
                  );
                  return (
                    <g key={p.n} className="si-pin-g" style={{ transitionDelay: here && !reduced ? `${120 + i * 35}ms` : "0ms" }} data-side={p.side}>
                      {p.href ? (
                        <a
                          href={p.href}
                          target={p.external ? "_blank" : undefined}
                          rel={p.external ? "noreferrer" : undefined}
                          aria-label={`Pin ${p.n}, ${p.label}${p.external ? ", opens in a new tab" : ""}`}
                          tabIndex={here ? 0 : -1}
                        >
                          <rect className="si-pin-hit" x={Math.min(p.x, x2) - (dir < 0 ? 130 : 0)} y={p.y - 11} width={len + 130} height={22} />
                          {inner}
                        </a>
                      ) : (
                        inner
                      )}
                    </g>
                  );
                })}
              </g>
            )}
          </svg>

          {body && projCell && (
            <div
              className="si-body"
              data-in={here ? "" : undefined}
              style={{ left: body.x, top: body.y, width: body.w, height: body.h }}
            >
              <span className="si-body-des">
                {projCell.des} · {projCell.domain.toUpperCase()}
              </span>
              <strong className="si-body-name">{projCell.project.name}</strong>
              <span className="si-body-val">{projCell.project.headline.value}</span>
              <span className="si-body-lab">{projCell.project.headline.label}</span>
            </div>
          )}

          <div className="si-bar" aria-hidden />
          <nav className="si-crumbs" aria-label="Zoom level">
            <button type="button" onClick={() => go("")} aria-current={view.level === "die" ? "true" : undefined}>
              Die
            </button>
            {view.level !== "die" && (
              <>
                <span aria-hidden>/</span>
                <button
                  type="button"
                  onClick={() => go(`#${view.domain}`)}
                  aria-current={view.level === "block" ? "true" : undefined}
                >
                  {narrow ? view.domain : blockByDomain[view.domain].label}
                </button>
              </>
            )}
            {projCell && (
              <>
                <span aria-hidden>/</span>
                <span aria-current="true">{narrow ? projCell.des : projCell.project.name}</span>
              </>
            )}
          </nav>
          <p className="si-hint" aria-hidden>
            {view.level === "die" ? "Click a block" : view.level === "block" ? "Click a cell · Esc out" : "← → step · Esc out"}
          </p>
        </div>
        <p className="si-caption">
          <span className="si-mono">Fig. 1</span> Floorplan. {cells.length} projects in {blocks.length} blocks, {nets.length}{" "}
          tools shared between them.
        </p>
      </div>

      <div className="si-bench-read" aria-live="polite">
        <div key={key} className="si-fade">
          {view.level === "die" && (
            <DieReadout net={net} lockNet={lockNet} setHoverNet={setHoverNet} setLockNet={setLockNet} />
          )}
          {view.level === "block" && <BlockReadout domain={view.domain} />}
          {view.level === "project" && <ProjectReadout slug={view.slug} />}
        </div>
      </div>
    </section>
  );
}

function Pads() {
  const out: React.ReactNode[] = [];
  const n = 18;
  for (let i = 0; i < n; i++) {
    const t = 80 + ((1000 - 160) * (i + 0.5)) / n - 6;
    out.push(
      <rect key={`t${i}`} className="si-padring" x={t} y={36} width={12} height={16} />,
      <rect key={`b${i}`} className="si-padring" x={t} y={948} width={12} height={16} />,
      <rect key={`l${i}`} className="si-padring" x={36} y={t} width={16} height={12} />,
      <rect key={`r${i}`} className="si-padring" x={948} y={t} width={16} height={12} />,
    );
  }
  return <g aria-hidden>{out}</g>;
}

function DieReadout({
  net,
  lockNet,
  setHoverNet,
  setLockNet,
}: {
  net: string | null;
  lockNet: string | null;
  setHoverNet: (t: string | null) => void;
  setLockNet: (t: string | null) => void;
}) {
  const on = net ? nets.find((n) => n.tech === net) : null;
  return (
    <div className="si-read">
      <ul className="si-legend">
        <li>
          <i className="si-sw si-sw-block" aria-hidden />
          Blocks are the areas I work in, sized by how many projects each one holds.
        </li>
        <li>
          <i className="si-sw si-sw-cell" aria-hidden />
          Cells are projects. Click a block to zoom in, then a cell to open its datasheet.
        </li>
        <li>
          <i className="si-sw si-sw-wire" aria-hidden />
          Copper wires join projects that use the same tool. Hover a tool to trace it.
        </li>
      </ul>
      <h2 className="si-cap si-read-h">
        Shared tools <span className="si-mute">{nets.length}</span>
      </h2>
      <div className="si-chips" onPointerLeave={() => setHoverNet(null)}>
        {nets.map((n) => (
          <button
            key={n.tech}
            type="button"
            className="si-chip"
            aria-pressed={lockNet === n.tech}
            data-lit={net === n.tech ? "" : undefined}
            onPointerEnter={(e) => e.pointerType !== "touch" && setHoverNet(n.tech)}
            onFocus={() => setHoverNet(n.tech)}
            onBlur={() => setHoverNet(null)}
            onClick={() => setLockNet(lockNet === n.tech ? null : n.tech)}
          >
            {n.tech}
            <span className="si-chip-n">{n.slugs.length}</span>
          </button>
        ))}
      </div>
      <p className="si-net-read" aria-live="polite">
        {on ? (
          <>
            <span className="si-mono" style={{ color: "var(--si-copper-ink)" }}>
              {on.tech}
            </span>{" "}
            →{" "}
            {on.slugs.map((s, i) => (
              <span key={s}>
                {i ? ", " : ""}
                <a className="si-link" href={hashFor(cellBySlug[s])}>
                  {cellBySlug[s].project.name}
                </a>
              </span>
            ))}
          </>
        ) : (
          <span className="si-mute">Hover or tap a tool.</span>
        )}
      </p>
    </div>
  );
}

function BlockReadout({ domain }: { domain: Domain }) {
  const b = blockByDomain[domain];
  return (
    <div className="si-read">
      <p className="si-cap">
        <i className="si-dot" style={{ background: HUE[domain] }} aria-hidden /> Block {b.cells[0].des[0]} · {b.cells.length} projects
      </p>
      <h2 className="si-read-title">{b.label}</h2>
      <ol className="si-list">
        {b.cells.map((c) => (
          <li key={c.slug}>
            <a href={hashFor(c)} className="si-row">
              <span className="si-mono si-row-des">{c.des}</span>
              <span className="si-row-name">
                {c.project.name}
                <span className="si-row-tag">{c.project.tagline}</span>
              </span>
              <span className="si-mono si-row-val">{c.project.headline.value}</span>
            </a>
          </li>
        ))}
      </ol>
      <button type="button" className="si-btn" onClick={() => go("")}>
        ← Full die
      </button>
    </div>
  );
}

function ProjectReadout({ slug }: { slug: string }) {
  const c = cellBySlug[slug];
  const p = c.project;
  const list = blockByDomain[c.domain].cells;
  const i = list.findIndex((x) => x.slug === slug);
  const prev = list[(i - 1 + list.length) % list.length];
  const next = list[(i + 1) % list.length];
  const specs = p.specs?.length ? p.specs : [[p.headline.label, p.headline.value] as [string, string]];
  const pins = pinsFor(p, { x: 0, y: 0, w: 1, h: 1 }, { label: "Datasheet", href: `${BASE}/${slug}` }).sort((a, b) => a.n - b.n);
  return (
    <article className="si-read">
      <p className="si-cap">
        <i className="si-dot" style={{ background: HUE[c.domain] }} aria-hidden /> {c.des} · {blockByDomain[c.domain].label}
      </p>
      <h2 className="si-read-title">{p.name}</h2>
      <p className="si-read-tag">{p.tagline}</p>
      <div className="si-headline">
        <span className="si-headline-v">{p.headline.value}</span>
        <span className="si-headline-l">{p.headline.label}</span>
      </div>

      <h3 className="si-cap si-read-h">Electrical characteristics</h3>
      <table className="si-table">
        <thead>
          <tr>
            <th scope="col">Parameter</th>
            <th scope="col">Value</th>
          </tr>
        </thead>
        <tbody>
          {specs.map(([k, v]) => (
            <tr key={k}>
              <td>{k}</td>
              <td className="si-mono">{v}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 className="si-cap si-read-h">Pin descriptions</h3>
      <table className="si-table">
        <thead>
          <tr>
            <th scope="col">Pin</th>
            <th scope="col">Name</th>
            <th scope="col">Type</th>
          </tr>
        </thead>
        <tbody>
          {pins.map((pin) => (
            <tr key={pin.n}>
              <td className="si-mono">{pin.n}</td>
              <td>
                {pin.href ? (
                  pin.external ? (
                    <a className="si-link" href={pin.href} target="_blank" rel="noreferrer">
                      {pin.label} ↗
                    </a>
                  ) : (
                    <Link className="si-link" href={pin.href}>
                      {pin.label}
                    </Link>
                  )
                ) : (
                  pin.label
                )}
              </td>
              <td className="si-mute">{pin.href ? (pin.external ? "Link" : "Page") : "Interface"}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3 className="si-cap si-read-h">Functional description</h3>
      <ul className="si-points">
        {p.points.map((pt) => (
          <li key={pt}>{pt}</li>
        ))}
      </ul>

      <div className="si-read-foot">
        <Link className="si-btn si-btn-ink" href={`${BASE}/${slug}`}>
          Full datasheet →
        </Link>
        <span className="si-read-step">
          <a className="si-btn" href={hashFor(prev)} aria-label={`Previous: ${prev.project.name}`}>
            ← {prev.des}
          </a>
          <a className="si-btn" href={hashFor(next)} aria-label={`Next: ${next.project.name}`}>
            {next.des} →
          </a>
        </span>
      </div>
    </article>
  );
}
