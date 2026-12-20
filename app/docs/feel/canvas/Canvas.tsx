"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BOUNDS, BY_ID, CLUSTERS, CLUSTER_CENTRES, OBJECTS, PATH, RELATIONS, SPEC, type Obj } from "./data";
import { createEngine, type Callbacks, type Engine } from "./engine";
import { Mark, Wordmark } from "./Logo";

const Corners = () => (
  <span className="cv-focus" aria-hidden>
    <i className="cv-c cv-c-tl" />
    <i className="cv-c cv-c-tr" />
    <i className="cv-c cv-c-bl" />
    <i className="cv-c cv-c-br" />
  </span>
);

const Arrow = () => (
  <svg className="cv-arrow" viewBox="0 0 12 12" aria-hidden>
    <path d="M3 9 9 3M4.2 3H9v4.8" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** figures use a drawn arrow so it matches the type, whatever the font ships */
const Fig = ({ v }: { v: string }) => {
  const [a, b] = v.split("→").map((s) => s.trim());
  if (b === undefined) return <>{v}</>;
  return (
    <>
      {a}
      <svg className="cv-to" viewBox="0 0 20 12" aria-label="to">
        <path d="M1 6h17M13 1.5 18 6l-5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {b}
    </>
  );
};

const ORDER = ["home", "numbers", "work", "path", "contact"] as const;
const MINI_W = 176;
const MINI_PAD = 0.18;
const bw = BOUNDS.x1 - BOUNDS.x0;
const bh = BOUNDS.y1 - BOUNDS.y0;
const MINI_H = Math.round((MINI_W * bh * (1 + MINI_PAD * 2)) / (bw * (1 + MINI_PAD * 2)));
const mini = (o: Obj) => ({
  left: `${((o.x - (BOUNDS.x0 - bw * MINI_PAD)) / (bw * (1 + MINI_PAD * 2))) * 100}%`,
  top: `${((o.y - (BOUNDS.y0 - bh * MINI_PAD)) / (bh * (1 + MINI_PAD * 2))) * 100}%`,
  width: `${(o.w / (bw * (1 + MINI_PAD * 2))) * 100}%`,
  height: `${(o.h / (bh * (1 + MINI_PAD * 2))) * 100}%`,
});

export default function Canvas() {
  const rootRef = useRef<HTMLDivElement>(null);
  const vpRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
  const minorRef = useRef<HTMLDivElement>(null);
  const majorRef = useRef<HTMLDivElement>(null);
  const miniViewRef = useRef<HTMLSpanElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);
  const zoomRef = useRef<HTMLSpanElement>(null);
  const eng = useRef<Engine | null>(null);
  const prevCam = useRef<{ x: number; y: number; z: number } | null>(null);
  const quiet = useRef(false);
  const openRef = useRef<string | null>(null);
  const specRef = useRef(false);

  const [openId, setOpenId] = useState<string | null>(null);
  const [spec, setSpec] = useState(false);

  const cbs = useRef<Callbacks>({ background() {}, escape() {}, closeQuiet() {} });

  useEffect(() => {
    openRef.current = openId;
    specRef.current = spec;
  }, [openId, spec]);

  // engine + intro
  useEffect(() => {
    const root = rootRef.current!;
    const e = createEngine(
      {
        root,
        vp: vpRef.current!,
        world: worldRef.current!,
        minor: minorRef.current!,
        major: majorRef.current!,
        miniView: miniViewRef.current,
        readout: readoutRef.current,
        zoomText: zoomRef.current,
      },
      cbs,
    );
    eng.current = e;
    const home = e.home();
    let t = 0;
    if (e.reduced) {
      e.set(home);
      root.setAttribute("data-ready", "");
    } else {
      // land close on the name, then pull back to show the space around it
      const near = e.fit({ x: -430, y: -165, w: 860, h: 330 }, 0.62, 1.2);
      e.set(near);
      root.setAttribute("data-ready", "");
      root.setAttribute("data-intro", "");
      t = window.setTimeout(() => e.flyTo(home, e.narrow ? 900 : 1500), 650);
    }
    const hint = window.setTimeout(() => e.touch(), 9000);
    return () => {
      clearTimeout(t);
      clearTimeout(hint);
      e.destroy();
      eng.current = null;
    };
  }, []);

  // callbacks the engine calls into; they only touch refs and setState
  useEffect(() => {
    cbs.current = {
      background: () => {
        if (openRef.current) setOpenId(null);
      },
      escape: () => {
        if (specRef.current) return setSpec(false);
        if (openRef.current) return setOpenId(null);
        const e = eng.current;
        if (e) e.flyTo(e.home());
      },
      closeQuiet: () => {
        if (openRef.current) {
          quiet.current = true;
          prevCam.current = null;
          setOpenId(null);
        }
      },
    };
  }, []);

  // open in place: grow the card to fit its detail column, then glide to frame it
  useEffect(() => {
    const world = worldRef.current;
    const e = eng.current;
    if (!world || !e) return;
    world.querySelectorAll<HTMLElement>(".cv-obj").forEach((el) => {
      if (el.dataset.id !== openId) el.style.height = "";
    });
    if (!openId) {
      if (prevCam.current && !quiet.current) e.flyTo(prevCam.current);
      prevCam.current = null;
      quiet.current = false;
      return;
    }
    const o = BY_ID[openId];
    const el = world.querySelector<HTMLElement>(`[data-id="${openId}"]`);
    const inner = el?.querySelector<HTMLElement>(".cv-detail-in");
    if (!el || !inner) return;
    const narrow = e.narrow;
    const dh = inner.scrollHeight;
    const h = narrow ? o.h + dh : Math.max(o.h, dh);
    const w = narrow ? o.w : o.w + o.dw;
    el.style.height = `${h}px`;
    e.flyTo(e.fit({ x: o.x, y: o.y, w, h }, narrow ? 0.94 : 0.86, narrow ? 1.1 : 1.15));
    const hit = el.querySelector<HTMLElement>(".cv-hit");
    if (hit && document.activeElement !== hit && !el.contains(document.activeElement)) hit.focus({ preventScroll: true });
  }, [openId]);

  const open = (id: string) => {
    const e = eng.current;
    if (!e) return;
    e.touch();
    if (openId === id) return setOpenId(null);
    if (!openId) prevCam.current = e.cam;
    setOpenId(id);
  };

  const peek = (o: Obj) => {
    // keyboard focus: bring the object into view without opening it
    const e = eng.current;
    if (!e) return;
    if (openId && openId !== o.id) {
      quiet.current = true;
      prevCam.current = null;
      setOpenId(null);
    }
    if (openId === o.id) return;
    e.flyTo(e.fit({ x: o.x, y: o.y, w: o.w, h: o.h }, 0.62, 1));
  };

  const goCluster = (id: string) => {
    const e = eng.current;
    if (!e) return;
    e.touch();
    if (openId) {
      quiet.current = true;
      prevCam.current = null;
      setOpenId(null);
    }
    const b = CLUSTER_CENTRES[id];
    e.flyTo(e.fit({ x: b.x0, y: b.y0, w: b.x1 - b.x0, h: b.y1 - b.y0 }, 0.9, 0.95));
  };

  const goHome = () => {
    const e = eng.current;
    if (!e) return;
    if (openId) {
      quiet.current = true;
      prevCam.current = null;
      setOpenId(null);
    }
    e.flyTo(e.home());
  };

  const hot = (id: string | null) => {
    const r = rootRef.current;
    if (!r) return;
    if (id) r.dataset.hot = id;
    else if (!openId) delete r.dataset.hot;
    else r.dataset.hot = openId;
  };

  const onMini = (ev: React.PointerEvent<HTMLDivElement>) => {
    const box = ev.currentTarget.getBoundingClientRect();
    const fx = (ev.clientX - box.left) / box.width;
    const fy = (ev.clientY - box.top) / box.height;
    if (ev.type === "pointerdown") {
      ev.currentTarget.setPointerCapture(ev.pointerId);
      eng.current?.touch();
      eng.current?.miniTo(fx, fy, true);
    } else if (ev.buttons) eng.current?.miniTo(fx, fy, false);
  };

  const groups = ORDER.map((c) => ({ c, label: CLUSTERS.find((k) => k.id === c), objs: OBJECTS.filter((o) => o.cluster === c) }));

  return (
    <div
      ref={rootRef}
      className="cv-root"
      data-cursor="none"
      data-lod="far"
      data-has-open={openId ? "" : undefined}
      data-hot={openId ?? undefined}
    >
      <div ref={minorRef} className="cv-grid cv-grid-minor" aria-hidden />
      <div ref={majorRef} className="cv-grid cv-grid-major" aria-hidden />

      <div ref={vpRef} className="cv-vp" role="application" aria-label="Henil Gajjar's work, laid out on a canvas. Tab through objects; Enter opens one.">
        <div ref={worldRef} className="cv-world">
          <svg className="cv-lines" width="1" height="1" aria-hidden>
            <polyline className="cv-path" points={PATH.map((p) => p.join(",")).join(" ")} />
            {PATH.map(([x, y], i) => (
              <circle key={i} className="cv-path-dot" cx={x} cy={y} r={4} />
            ))}
            {RELATIONS.map((r) => {
              const [ax, ay] = r.a;
              const [bx, by] = r.b;
              const my = Math.min(ay, by) + Math.abs(by - ay) * 0.5;
              return <path key={r.from} data-from={r.from} className="cv-rel" d={`M${ax},${ay} C${ax},${my + 120} ${bx},${my - 120} ${bx},${by}`} />;
            })}
          </svg>

          {groups.map(({ c, label, objs }) => (
            <div key={c} className="cv-group" data-cluster={c}>
              {label && (
                <button
                  type="button"
                  tabIndex={-1}
                  className="cv-label"
                  style={{ left: label.x, top: label.y }}
                  onClick={() => goCluster(c)}
                >
                  <span className="cv-label-n">{label.n}</span>
                  <span>{label.label}</span>
                  <span className="cv-label-c">{objs.length}</span>
                </button>
              )}
              {objs.map((o) => (
                <Thing
                  key={o.id}
                  o={o}
                  open={openId === o.id}
                  onToggle={() => open(o.id)}
                  onPeek={() => peek(o)}
                  onHot={hot}
                  onGo={(id) => open(id)}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* chrome */}
      <header className="cv-top">
        <button type="button" className="cv-brand" onClick={goHome} aria-label="Henil Gajjar, back to the start">
          <Wordmark />
        </button>
        <nav className="cv-nav" aria-label="Clusters">
          {CLUSTERS.map((c) => (
            <button key={c.id} type="button" data-c={c.id} onClick={() => goCluster(c.id)}>
              {c.label}
            </button>
          ))}
        </nav>
        <div className="cv-zoom" role="group" aria-label="Zoom">
          <button type="button" aria-label="Zoom out" onClick={() => eng.current?.zoomBy(1 / 1.5)}>
            <svg viewBox="0 0 14 14" aria-hidden>
              <path d="M3 7h8" />
            </svg>
          </button>
          <button type="button" className="cv-zoom-v" aria-label="Show everything" onClick={() => { cbs.current.closeQuiet(); const e = eng.current; if (e) e.flyTo(e.overview()); }}>
            <span ref={zoomRef}>40%</span>
          </button>
          <button type="button" aria-label="Zoom in" onClick={() => eng.current?.zoomBy(1.5)}>
            <svg viewBox="0 0 14 14" aria-hidden>
              <path d="M3 7h8M7 3v8" />
            </svg>
          </button>
        </div>
      </header>

      <div className="cv-mini" aria-hidden>
        <div className="cv-mini-map" style={{ width: MINI_W, height: MINI_H }} onPointerDown={onMini} onPointerMove={onMini}>
          {OBJECTS.map((o) => (
            <span key={o.id} className="cv-mini-o" data-c={o.cluster} data-id={o.id} style={mini(o)} />
          ))}
          <span ref={miniViewRef} className="cv-mini-view" />
        </div>
        <div className="cv-mini-meta">
          <span className="cv-here">
            {ORDER.map((c) => (
              <b key={c} data-c={c}>
                {c === "home" ? "Start" : CLUSTERS.find((k) => k.id === c)?.label}
              </b>
            ))}
          </span>
          <span ref={readoutRef} className="cv-xy">
            0, 0
          </span>
        </div>
      </div>

      <p className="cv-hint" aria-hidden>
        <span className="cv-hint-fine">
          <kbd>Drag</kbd> to move <i /> <kbd>Scroll</kbd> to zoom <i /> <kbd>Click</kbd> anything to open
        </span>
        <span className="cv-hint-touch">
          <kbd>Drag</kbd> <i /> <kbd>Pinch</kbd> <i /> <kbd>Tap</kbd> to open
        </span>
      </p>

      <SpecPanel open={spec} onToggle={() => setSpec((s) => !s)} />
    </div>
  );
}

function Thing({
  o,
  open,
  onToggle,
  onPeek,
  onHot,
  onGo,
}: {
  o: Obj;
  open: boolean;
  onToggle: () => void;
  onPeek: () => void;
  onHot: (id: string | null) => void;
  onGo: (id: string) => void;
}) {
  const style = {
    left: o.x,
    top: o.y,
    "--fw": `${o.w}px`,
    "--fh": `${o.h}px`,
    "--dw": `${o.dw}px`,
    "--d": `${Math.round(120 + Math.hypot(o.x + o.w / 2, o.y + o.h / 2) * 0.32)}ms`,
  } as CSSProperties;

  let face: ReactNode = null;
  let far: ReactNode = null;
  let detail: ReactNode = null;

  if (o.kind === "name") {
    face = (
      <>
        <Wordmark className="cv-wm-xl" />
        <p className="cv-name-role">{o.role}</p>
        <p className="cv-name-line cv-lod-mid">{o.line}</p>
      </>
    );
    detail = (
      <>
        <p className="cv-d-kicker">In short</p>
        <dl className="cv-facts">
          {o.facts.map(([v, l]) => (
            <div key={l}>
              <dt>{v}</dt>
              <dd>{l}</dd>
            </div>
          ))}
        </dl>
        <button type="button" className="cv-btn" onClick={() => onGo("contact")}>
          Say hi <Arrow />
        </button>
      </>
    );
  } else if (o.kind === "project") {
    face = (
      <>
        <p className="cv-eyebrow">{o.eyebrow}</p>
        <h3 className="cv-title">{o.title}</h3>
        <p className="cv-tag">{o.tagline}</p>
        <div className="cv-figure">
          <span className="cv-fig-v"><Fig v={o.value} /></span>
          <span className="cv-fig-l">{o.valueLabel}</span>
        </div>
        <ul className="cv-chips cv-lod-near">
          {o.stack.slice(0, 4).map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </>
    );
    far = (
      <>
        <span className="cv-far-e">{o.eyebrow}</span>
        <span className="cv-far-t">{o.title}</span>
      </>
    );
    detail = (
      <>
        <p className="cv-d-kicker">What I did</p>
        <ul className="cv-points">
          {o.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        {o.specs.length > 0 && (
          <dl className="cv-specs">
            {o.specs.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}
        {o.links.length > 0 && (
          <div className="cv-links">
            {o.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                {l.label} <Arrow />
              </a>
            ))}
          </div>
        )}
      </>
    );
  } else if (o.kind === "number") {
    face = (
      <>
        <span className="cv-num-v"><Fig v={o.value} /></span>
        <span className="cv-num-l">{o.label}</span>
      </>
    );
    detail = (
      <>
        <p className="cv-num-ctx">{o.context}</p>
        <button type="button" className="cv-btn" onClick={() => onGo(o.target)}>
          {o.go} <Arrow />
        </button>
      </>
    );
  } else if (o.kind === "role") {
    face = (
      <>
        <p className="cv-dates">{o.dates}</p>
        <h3 className="cv-co">{o.company}</h3>
        <p className="cv-role-t">{o.role}</p>
      </>
    );
    far = (
      <>
        <span className="cv-far-t">{o.company}</span>
        <span className="cv-far-y">{o.dates.split(" to ")[0].replace(/^\w+ /, "")}</span>
      </>
    );
    detail = (
      <>
        <p className="cv-d-kicker">What I did</p>
        <ul className="cv-points">
          {o.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <ul className="cv-chips">
          {o.tags.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
      </>
    );
  } else if (o.kind === "contact") {
    face = (
      <>
        <p className="cv-eyebrow cv-lod-mid">Say hi</p>
        <a className="cv-email" href={`mailto:${o.email}`}>
          {o.email}
        </a>
        <p className="cv-place cv-lod-mid">{o.place}</p>
      </>
    );
    detail = (
      <>
        <p className="cv-d-kicker">Elsewhere</p>
        <div className="cv-elsewhere">
          {o.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
              <span>{l.label}</span> <Arrow />
            </a>
          ))}
        </div>
      </>
    );
  }

  return (
    <article
      className={`cv-obj cv-${o.kind}`}
      data-id={o.id}
      data-open={open ? "" : undefined}
      style={style}
      onPointerEnter={() => onHot(o.id)}
      onPointerLeave={() => onHot(null)}
    >
      <button
        type="button"
        className="cv-hit"
        aria-expanded={open}
        aria-label={open ? `Close ${o.title}` : `Open ${o.title}`}
        onClick={onToggle}
        onFocus={(ev) => {
          onHot(o.id);
          if (ev.currentTarget.matches(":focus-visible")) onPeek();
        }}
        onBlur={() => onHot(null)}
      />
      <div className="cv-face">{face}</div>
      {far && (
        <div className="cv-far" aria-hidden>
          {far}
        </div>
      )}
      <div className="cv-detail" inert={!open}>
        <div className="cv-detail-in">{detail}</div>
      </div>
      <Corners />
    </article>
  );
}

function SpecPanel({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <div className="cv-spec" data-open={open ? "" : undefined}>
      <button type="button" className="cv-spec-btn" aria-expanded={open} onClick={onToggle}>
        <Mark />
        <span>{open ? "Close" : "Spec"}</span>
      </button>
      <section className="cv-spec-panel" aria-label="Design language" inert={!open}>
        <header>
          <p className="cv-spec-k">Canvas · design language</p>
          <Wordmark className="cv-wm-spec" />
        </header>
        <div className="cv-spec-sec">
          <p className="cv-spec-h">Palette</p>
          <ul className="cv-swatches">
            {SPEC.palette.map(([n, hex, use]) => (
              <li key={n}>
                <span className="cv-sw" style={{ background: hex }} />
                <span className="cv-sw-n">{n}</span>
                <span className="cv-sw-x">{hex}</span>
                <span className="cv-sw-u">{use}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="cv-spec-sec">
          <p className="cv-spec-h">Type</p>
          <ul className="cv-fonts">
            {SPEC.fonts.map(([n, use], i) => (
              <li key={n} data-f={i}>
                <span className="cv-font-n">{n}</span>
                <span className="cv-font-u">{use}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="cv-spec-sec">
          <p className="cv-spec-h">Interaction</p>
          <dl className="cv-rules">
            {SPEC.rules.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="cv-spec-sec">
          <p className="cv-spec-h">Motion</p>
          <dl className="cv-rules">
            {SPEC.motion.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
