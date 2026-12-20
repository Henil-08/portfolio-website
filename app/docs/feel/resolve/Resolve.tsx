"use client";

import { useEffect, useRef, useState } from "react";
import { resolveElement } from "./engine";
import { BELIEF, HERO, PATH, PROFILE, WORK, type Work } from "./data";
import { Mark, T, placeTittles } from "./Mark";
import { Spec } from "./Spec";
import { STEP_MS, Stage, isStill, type Item } from "./stage";
import { LOOKS } from "./visuals";

// Projects rest at 16 px; on a phone the pictures are smaller, so 8.
const cardIdle = () => (window.innerWidth < 640 ? 8 : 16);
const HERO_IDLE = 8;
const HERO_LENS = 96;

const fmt = (w: Work, v: number) => `${w.count.pre}${v.toFixed(w.count.decimals)}${w.count.post}`;

/** Count a figure in eight even steps (no easing), the number's own version of resolving. */
function countUp(el: HTMLElement, w: Work, reduced: boolean) {
  if (reduced) {
    el.textContent = w.final;
    return () => {};
  }
  let i = 0;
  const steps = 8;
  el.textContent = fmt(w, w.count.from);
  const id = window.setInterval(() => {
    i++;
    if (i >= steps) {
      el.textContent = w.final;
      window.clearInterval(id);
      return;
    }
    el.textContent = fmt(w, w.count.from + ((w.count.to - w.count.from) * i) / steps);
  }, 44);
  return () => window.clearInterval(id);
}

export default function Resolve() {
  const rootRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const heroCanvas = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const heroItem = useRef<Item | null>(null);
  const [stage, setStage] = useState<Stage | null>(null);

  // Boot: the stage, the hero picture, then text resolves (hero now, sections on scroll).
  useEffect(() => {
    const root = rootRef.current!;
    const layer = layerRef.current!;
    const reduced = isStill();
    const s = new Stage();
    s.reduced = reduced;
    stageRef.current = s;
    root.classList.add("rs-live");
    if (reduced) root.classList.add("rs-still");

    const hero = s.add(heroRef.current!, heroCanvas.current!, LOOKS.hero, "hero", {
      base: reduced ? HERO_IDLE : 32,
      target: HERO_IDLE,
      r0: reduced ? HERO_LENS : 0,
      r0Target: HERO_LENS,
      rw: 30,
    });
    heroItem.current = hero;
    s.start();
    // Cards register themselves once the stage exists.
    const raf = requestAnimationFrame(() => setStage(s));

    let io: IntersectionObserver | null = null;
    let cancelled = false;
    const run = (group: Element) => {
      group.querySelectorAll<HTMLElement>("[data-rs]").forEach((el, i) => {
        if (reduced) el.dataset.rsState = "done";
        else resolveElement(el, layer, { delay: i * 60 });
      });
    };
    document.fonts.ready.then(() => {
      if (cancelled) return;
      placeTittles(root);
      const groups = [...root.querySelectorAll("[data-rs-group]")];
      io = new IntersectionObserver(
        (es) => {
          for (const e of es) {
            if (!e.isIntersecting) continue;
            io!.unobserve(e.target);
            run(e.target);
          }
        },
        { threshold: 0.12 },
      );
      groups.forEach((g) => io!.observe(g));
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      io?.disconnect();
      s.destroy();
      stageRef.current = null;
    };
  }, []);

  // Keyboard: arrow keys move the lens across the hero picture.
  const onHeroKey = (e: React.KeyboardEvent) => {
    const it = heroItem.current;
    if (!it) return;
    const d = e.shiftKey ? 64 : 24;
    const m = it.manual ?? { x: it.lens.x, y: it.lens.y };
    const r = it.el.getBoundingClientRect();
    const dx = e.key === "ArrowLeft" ? -d : e.key === "ArrowRight" ? d : 0;
    const dy = e.key === "ArrowUp" ? -d : e.key === "ArrowDown" ? d : 0;
    if (!dx && !dy) return;
    e.preventDefault();
    it.manual = {
      x: Math.max(0, Math.min(r.width, (Number.isFinite(m.x) && m.x > -999 ? m.x : r.width / 2) + dx)),
      y: Math.max(0, Math.min(r.height, (Number.isFinite(m.y) && m.y > -999 ? m.y : r.height / 2) + dy)),
    };
  };

  return (
    <div ref={rootRef} className="rs-page">
      <div ref={layerRef} className="rs-layer" aria-hidden="true" />

      <header className="rs-nav" data-rs-group>
        <a href="#top" className="rs-brand" aria-label="Henil, home" data-rs data-rs-from="16">
          <Mark size={22} />
          <span className="rs-word" aria-hidden="true">
            hen<T ch="i" />l
          </span>
        </a>
        <nav aria-label="Sections">
          <a href="#work">Work</a>
          <a href="#path">Path</a>
          <a href="#contact">Contact</a>
          <a href={PROFILE.resume} target="_blank" rel="noreferrer">
            Résumé <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="rs-hero" data-rs-group aria-labelledby="rs-name">
          <div className="rs-hero-copy">
            <p className="rs-kicker" data-rs data-rs-from="8">
              <span className="rs-nw">{HERO.role}</span> <span className="rs-sep">/</span>{" "}
              <span className="rs-nw">{HERO.place}</span>
            </p>
            <h1 id="rs-name" className="rs-name" data-rs data-rs-from="32">
              <span className="rs-line">
                Hen
                <T ch="i" accent />l
              </span>
              <span className="rs-line">
                Ga
                <T ch="j" />
                <T ch="j" />
                ar
              </span>
            </h1>
            <p className="rs-lede" data-rs data-rs-from="16">
              {HERO.line}
            </p>
            <ul className="rs-facts" data-rs data-rs-from="8">
              {HERO.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>

          <figure className="rs-hero-fig">
            <div
              ref={heroRef}
              className="rs-field"
              tabIndex={0}
              role="img"
              aria-label="A sphere drawn in pixels. It comes into focus wherever you point. Arrow keys move the focus."
              onKeyDown={onHeroKey}
            >
              <canvas ref={heroCanvas} />
            </div>
            <figcaption className="rs-cap">
              <span className="rs-cap-fine">Move to focus</span>
              <span className="rs-cap-touch">Touch to focus</span>
              <span className="rs-cap-dim">1 px at the pointer · 8 px at rest</span>
            </figcaption>
          </figure>
        </section>

        <section id="work" className="rs-work" aria-labelledby="rs-work-h">
          <div className="rs-head" data-rs-group>
            <h2 id="rs-work-h" data-rs>
              Work
            </h2>
            <p className="rs-note" data-rs>
              <span className="rs-cap-fine">Point at a project to bring it into focus.</span>
              <span className="rs-cap-touch">Scroll; the project in the middle comes into focus.</span>
            </p>
          </div>
          <div className="rs-grid">
            {WORK.map((w) => (
              <Card key={w.id} w={w} stage={stage} />
            ))}
          </div>
        </section>

        <section className="rs-belief" data-rs-group aria-labelledby="rs-belief-h">
          <h2 id="rs-belief-h" className="rs-kicker" data-rs>
            How I work
          </h2>
          <p data-rs data-rs-from="16">{BELIEF}</p>
        </section>

        <section id="path" className="rs-path" aria-labelledby="rs-path-h">
          <div className="rs-head" data-rs-group>
            <h2 id="rs-path-h" data-rs>
              Path
            </h2>
          </div>
          <ol data-rs-group>
            {PATH.map((p) => (
              <li key={p.title + p.company} data-rs>
                <span className="rs-yr">{p.years}</span>
                <span className="rs-co">{p.company}</span>
                <span className="rs-ti">{p.title}</span>
              </li>
            ))}
          </ol>
        </section>

        <section id="contact" className="rs-contact" data-rs-group aria-labelledby="rs-contact-h">
          <h2 id="rs-contact-h" className="rs-kicker" data-rs>
            Contact
          </h2>
          <a className="rs-mail" href={`mailto:${PROFILE.email}`} data-rs data-rs-from="16">
            Wr
            <T ch="i" />
            te to me
            <span className="rs-block" data-rs-box aria-hidden="true" />
          </a>
          <ul className="rs-links" data-rs>
            <li>
              <a href={PROFILE.links.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href={PROFILE.links.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={PROFILE.links.scholar} target="_blank" rel="noreferrer">
                Scholar
              </a>
            </li>
            <li>
              <a href={PROFILE.links.huggingface} target="_blank" rel="noreferrer">
                Hugging Face
              </a>
            </li>
          </ul>
        </section>
      </main>

      <footer className="rs-foot">
        <Mark size={14} />
        <span>
          {PROFILE.name}, {PROFILE.location}
        </span>
      </footer>

      <Spec layer={layerRef} />
    </div>
  );
}

function CardBody({ w, numRef }: { w: Work; numRef?: React.Ref<HTMLSpanElement> }) {
  return (
    <div className="rs-card-body">
      <div className="rs-card-row">
        <h3 data-rs>{w.name}</h3>
        <span className="rs-num" data-rs>
          <span ref={numRef} aria-hidden="true">
            {w.final}
          </span>
          <span className="rs-sr">{w.final}</span>
        </span>
      </div>
      <div className="rs-card-row rs-card-sub">
        <p data-rs>{w.line}</p>
        <span className="rs-label" data-rs>
          {w.label}
        </span>
      </div>
      {w.link && (
        <a className="rs-card-link" href={w.link.href} target="_blank" rel="noreferrer" data-rs>
          {w.link.label} <span aria-hidden="true">↗</span>
        </a>
      )}
    </div>
  );
}

function Card({ w, stage }: { w: Work; stage: Stage | null }) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const itemRef = useRef<Item | null>(null);
  const stopCount = useRef<() => void>(() => {});
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!stage) return;
    const idle = cardIdle();
    const it = stage.add(fieldRef.current!, canvasRef.current!, LOOKS[w.look], "card", {
      base: idle,
      target: idle,
      r0: 56,
      r0Target: 56,
      rw: 22,
      onLevel: (L) => {
        if (badgeRef.current) badgeRef.current.textContent = L === 1 ? "1:1" : `${L} px`;
      },
    });
    it.onLevel!(idle);
    itemRef.current = it;
    return () => stage.remove(it);
  }, [stage, w.look]);

  const focus = (yes: boolean) => {
    const it = itemRef.current;
    if (!it) return;
    it.target = yes ? 1 : cardIdle();
    setOn(yes);
    stopCount.current();
    if (yes && numRef.current) stopCount.current = countUp(numRef.current, w, !!stage?.reduced);
  };

  // Touch: the card nearest the middle of the screen is the one in focus.
  useEffect(() => {
    if (!stage || !window.matchMedia("(hover: none)").matches) return;
    let raf = 0;
    let was = false;
    const check = () => {
      raf = 0;
      const el = cardRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const mid = window.innerHeight / 2;
      const yes = r.top < mid && r.bottom > mid;
      if (yes !== was) {
        was = yes;
        const it = itemRef.current;
        if (it) it.target = yes ? 1 : cardIdle();
        setOn(yes);
        stopCount.current();
        if (yes && numRef.current) stopCount.current = countUp(numRef.current, w, stage.reduced);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [stage, w]);

  return (
    <article
      ref={cardRef}
      className={`rs-card${w.wide ? " rs-wide" : ""}${on ? " rs-on" : ""}`}
      data-rs-group
      tabIndex={w.link ? undefined : 0}
      aria-label={w.link ? undefined : w.name}
      onPointerEnter={(e) => e.pointerType === "mouse" && focus(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && focus(false)}
      onFocus={() => focus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) focus(false);
      }}
      style={{ ["--rs-step" as string]: `${STEP_MS}ms` }}
    >
      <div ref={fieldRef} className="rs-field rs-card-field">
        <canvas ref={canvasRef} aria-hidden="true" />
        <span ref={badgeRef} className="rs-res" aria-hidden="true">
          16 px
        </span>
      </div>
      <CardBody w={w} numRef={numRef} />
    </article>
  );
}
