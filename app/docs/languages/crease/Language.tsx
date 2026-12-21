"use client";

// Crease: the design language as one reference page. Idea, logo, colour, type, layout, motion,
// components, templates. The theme switch flips every role, so each part is seen light and dark.
import { useEffect, useState } from "react";
import { CornerSheet, Miura, useFoldReadout } from "./Fold";
import { AppIcon, FoldMark, H_FOLD, H_LEG, H_STEM, Mark, Wordmark } from "./Logo";
import { Arrow, Ask, Button, Nav, Stat, Tag, Timeline, Tip, Toggle, WorkCard, useToast } from "./Parts";
import { BannerTpl, CaseTpl, HomeTpl, OgTpl, ResumeTpl, SlideTpl, WorkTpl } from "./Templates";
import { DATA, FACETS, FOLD, MOTION, PAPER, ROLES, SIGNAL } from "./tokens";

const SECTIONS = ["Idea", "Logo", "Colour", "Type", "Layout", "Motion", "Components", "Templates"];

function Head({ n, title, line }: { n: number; title: string; line: string }) {
  return (
    <header className="cr-head" id={title.toLowerCase()}>
      <span className="cr-head-n">{String(n).padStart(2, "0")}</span>
      <h2>{title}</h2>
      <p>{line}</p>
    </header>
  );
}

function Cap({ children }: { children: React.ReactNode }) {
  return <figcaption className="cr-cap">{children}</figcaption>;
}

export default function Language() {
  const [dark, setDark] = useState(false);
  const [active, setActive] = useState("Idea");

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          const id = e.target.querySelector(".cr-head")?.id;
          if (e.isIntersecting && id) setActive(SECTIONS.find((s) => s.toLowerCase() === id) ?? "Idea");
        }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.toLowerCase())?.closest("section");
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <div className={`cr ${dark ? "theme-dark" : "theme-light"}`}>
      <aside className="cr-side">
        <Wordmark size={26} />
        <nav>
          {SECTIONS.map((s, i) => (
            <a key={s} href={`#${s.toLowerCase()}`} className={active === s ? "on" : ""}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {s}
            </a>
          ))}
        </nav>
        <div className="cr-side-foot">
          <Toggle on={dark} onChange={setDark} label="Dark" />
          <span className="cr-label">Crease · v0.1</span>
        </div>
      </aside>

      <main className="cr-main">
        <IdeaSection />
        <LogoSection />
        <ColourSection />
        <TypeSection />
        <LayoutSection />
        <MotionSection />
        <ComponentsSection dark={dark} setDark={setDark} />
        <TemplatesSection />
        <footer className="cr-foot">
          <Wordmark size={34} />
          <span className="cr-label">Crease · design language v0.1 · draft for review</span>
        </footer>
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ 01 idea */

function CreasePattern() {
  // The crease pattern printed faintly on the sheet: mountains dashed, valleys dot-dashed.
  return (
    <svg className="cr-cp" viewBox="0 0 100 56" preserveAspectRatio="none" aria-hidden>
      <path d="M0 0 L56 56 M44 0 L100 56 M100 0 L44 56 M56 0 L0 56" className="m" />
      <path d="M0 28 L100 28 M28 0 L28 56 M72 0 L72 56" className="v" />
    </svg>
  );
}

const HERO_FOLD: [number, number] = [-0.36, -0.49];

function IdeaSection() {
  return (
    <section className="cr-sec cr-idea">
      <Head n={1} title="Idea" line="One flat sheet. A few exact folds. Colour on the inside." />
      <CornerSheet
        className="cr-hero"
        inset={22}
        peek={false}
        initial={HERO_FOLD}
        under={
          <div className="cr-hero-under">
            <div className="u-tl">
              <span className="cr-label">Boston</span>
              <b>4+ years</b>
              <span>in industry</span>
            </div>
            <div className="u-tr">
              <b>17.3 → 44.9%</b>
              <span>pass@1, a small model fine-tuned</span>
            </div>
            <div className="u-bl">
              <p>I build AI that works in the real world.</p>
              <span className="cr-label">Henil Gajjar · AI/ML Software Engineer</span>
            </div>
            <div className="u-br">
              <b>10/10</b>
              <span>planted bugs caught</span>
            </div>
          </div>
        }
      >
        <div className="cr-hero-face">
          <CreasePattern />
          <div className="cr-hero-top">
            <span className="cr-label">Crease · a design language for Henil Gajjar</span>
            <span className="cr-label">v0.1</span>
          </div>
          <div className="cr-hero-mark">
            <Wordmark size={250} tone="ink" />
          </div>
          <div className="cr-hero-bottom">
            <span className="cr-hero-hint">
              <i /> Pick up any corner
            </span>
            <span className="cr-label">Something is written under each one</span>
          </div>
        </div>
      </CornerSheet>
      <div className="cr-idea-grid">
        <div className="cr-idea-lines">
          <p>I like things that are simple on the outside and exact on the inside.</p>
          <p>
            So the system is one sheet of paper. Plain side out, a single colour inside. Every surface opens along a crease, and the colour only shows where
            something has been opened.
          </p>
        </div>
        <div className="cr-principles">
          {[
            ["Fold, don't decorate", "No gradients for show, no glow. Shape comes from folds, depth from real light."],
            ["Every angle is 22.5°", "Cuts and creases use 22.5°, 45°, 67.5° and 90°. Nothing else."],
            ["Colour lives inside", "Fold green is the back of the sheet. You see it when something opens."],
            ["Exact, then playful", "Strict grid and type. The play is in picking things up."],
          ].map(([t, d], i) => (
            <div className="cr-principle" key={t}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 02 logo */

const P = (p: [number, number][]) => p.map((x) => x.join(",")).join(" ");

function Construction() {
  return (
    <svg className="cr-construct" viewBox="-1.4 -0.9 7.6 9" aria-hidden>
      {Array.from({ length: 9 }, (_, i) => (
        <line key={`h${i}`} x1={-0.6} x2={4.4} y1={i - 0.5 + 0.5} y2={i - 0.5 + 0.5} className="g" />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <line key={`v${i}`} y1={-0.4} y2={7.6} x1={i * 0.8 - 0.2} x2={i * 0.8 - 0.2} className="g g2" />
      ))}
      <polygon points={P(H_STEM)} className="ink" />
      <polygon points={P(H_LEG)} className="ink" />
      <polygon points={P(H_FOLD)} className="fold" />
      <polygon points="2.6,0.4 3.6,0.4 3.6,3 2.6,2" className="ghost" />
      <line x1={2.1} y1={1.5} x2={4.1} y2={3.5} className="crease" />
      <line x1={-0.5} y1={-0.5} x2={1.5} y2={1.5} className="crease" />
      <path d="M2.62 0.4 C 1.6 0.6, 1.1 1.2, 1.05 1.9" className="arc" markerEnd="url(#cr-ah)" />
      <defs>
        <marker id="cr-ah" viewBox="0 0 4 4" refX="2" refY="2" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0 0 L4 2 L0 4 z" className="arrowhead" />
        </marker>
      </defs>
      <text x={4.6} y={3.6} className="t">45°</text>
      <text x={-1.35} y={4.65} className="t">5</text>
      <text x={4.6} y={7.05} className="t">7</text>
      <text x={0.15} y={7.85} className="t">1</text>
    </svg>
  );
}

function LogoSection() {
  const [run, setRun] = useState(0);
  return (
    <section className="cr-sec">
      <Head n={2} title="Logo" line="Five letters cut from one strip width. The h is the leg folded over, so its shoulder shows the inside." />
      <div className="cr-grid g-3">
        <figure className="cr-tile t-wide on-paper cr-logo-primary">
          <Wordmark size={150} tone="ink" />
          <Cap>Primary wordmark · on paper</Cap>
        </figure>
        <figure className="cr-tile on-paper cr-logo-fold" onClick={() => setRun((r) => r + 1)}>
          <FoldMark size={230} run={run} tone="ink" />
          <Cap>The fold · click to fold it again</Cap>
        </figure>
        <figure className="cr-tile on-paper">
          <Construction />
          <Cap>Construction · stroke 1 · x-height 5 · ascender 7 · every cut 45°</Cap>
        </figure>
        <figure className="cr-tile on-ink">
          <Mark size={190} tone="paper" />
          <Cap>Symbol · on ink</Cap>
        </figure>
        <figure className="cr-tile on-fold">
          <Mark size={190} tone="onfold" />
          <Cap>Symbol · on fold. The inside turns paper.</Cap>
        </figure>
        <figure className="cr-tile t-wide on-ink">
          <Wordmark size={110} tone="paper" />
          <Cap>Wordmark · on ink</Cap>
        </figure>
        <figure className="cr-tile on-fold">
          <Wordmark size={68} tone="onfold" />
          <Cap>Wordmark · on fold</Cap>
        </figure>
        <figure className="cr-tile t-wide on-paper">
          <div className="cr-lockups">
            <div className="cr-lockup-h">
              <Mark size={74} tone="ink" />
              <div>
                <b>Henil Gajjar</b>
                <span>AI/ML Software Engineer</span>
              </div>
            </div>
            <div className="cr-lockup-v">
              <Mark size={84} tone="ink" />
              <b>Henil Gajjar</b>
              <span>AI/ML Software Engineer</span>
            </div>
          </div>
          <Cap>Lockups · horizontal and stacked · the name is always Archivo Expanded 800</Cap>
        </figure>
        <figure className="cr-tile on-paper">
          <div className="cr-icons">
            <AppIcon size={112} bg="ink" />
            <div className="cr-icons-small">
              <AppIcon size={64} bg="fold" />
              <AppIcon size={40} bg="paper" />
              <AppIcon size={24} bg="ink" />
              <AppIcon size={16} bg="ink" />
            </div>
          </div>
          <Cap>App icon · 112 · 64 · 40 · 24 · 16. One corner cut.</Cap>
        </figure>
        <figure className="cr-tile t-wide on-paper">
          <div className="cr-clear">
            <div className="cr-clear-box">
              <Wordmark size={92} tone="ink" />
              <i className="c tl" />
              <i className="c tr" />
              <i className="c bl" />
              <i className="c br" />
            </div>
            <div className="cr-min">
              <div>
                <Wordmark size={14} tone="ink" />
                <span>min 32px wide</span>
              </div>
              <div>
                <Mark size={16} tone="ink" />
                <span>symbol min 16px tall</span>
              </div>
            </div>
          </div>
          <Cap>Clear space = the h&apos;s shoulder width (1.6 strokes) on every side</Cap>
        </figure>
        <figure className="cr-tile on-paper">
          <div className="cr-donts">
            <div>
              <svg viewBox="-0.4 -0.4 4.4 7.8" height="84">
                <g fill="#191816" stroke="#191816" strokeWidth="0.7" strokeLinejoin="round">
                  <polygon points={P(H_STEM)} />
                  <polygon points={P(H_LEG)} />
                </g>
                <polygon points={P(H_FOLD)} fill="#00a67c" stroke="#00a67c" strokeWidth="0.7" strokeLinejoin="round" />
              </svg>
              <span>No rounding</span>
            </div>
            <div>
              <svg viewBox="-0.1 -0.1 3.8 7.2" height="84">
                <polygon points={P(H_STEM)} fill="#191816" />
                <polygon points={P(H_LEG)} fill="#191816" />
                <polygon points={P(H_FOLD)} fill="#7c5cff" />
              </svg>
              <span>No new colour</span>
            </div>
            <div>
              <svg viewBox="-0.1 -0.1 3.8 7.2" height="84" width="70" preserveAspectRatio="none">
                <polygon points={P(H_STEM)} fill="#191816" />
                <polygon points={P(H_LEG)} fill="#191816" />
                <polygon points={P(H_FOLD)} fill="#00a67c" />
              </svg>
              <span>No stretching</span>
            </div>
            <div>
              <svg viewBox="-0.2 -0.2 4 7.4" height="84">
                <g fill="none" stroke="#191816" strokeWidth="0.12">
                  <polygon points={P(H_STEM)} />
                  <polygon points={P(H_LEG)} />
                  <polygon points={P(H_FOLD)} />
                </g>
              </svg>
              <span>No outlines</span>
            </div>
          </div>
          <Cap>Don&apos;t</Cap>
        </figure>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 04 colour */

function Facets() {
  // A strip pleated four times under one light: each face takes one of the four facet tones.
  const xs = [0, 90, 180, 270, 360];
  const tops = [40, 0, 40, 0, 40];
  return (
    <svg className="cr-facets" viewBox="0 0 360 200" aria-hidden>
      {FACETS.map(([n, hex], i) => (
        <g key={n}>
          <polygon points={`${xs[i]},${tops[i]} ${xs[i + 1]},${tops[i + 1]} ${xs[i + 1]},${tops[i + 1] + 120} ${xs[i]},${tops[i] + 120}`} fill={hex} />
        </g>
      ))}
    </svg>
  );
}

function ColourSection() {
  return (
    <section className="cr-sec">
      <Head n={3} title="Colour" line="Paper and ink carry the screen. Fold green is the inside of the sheet, seen only where something opens." />
      <div className="cr-ratio">
        <span style={{ flex: 80 }} className="r-paper">
          Paper 80
        </span>
        <span style={{ flex: 14 }} className="r-ink">
          Ink 14
        </span>
        <span style={{ flex: 6 }} className="r-fold">
          Fold 6
        </span>
      </div>
      <div className="cr-ramp">
        {PAPER.map(([k, v]) => (
          <div key={k} style={{ background: v, color: Number(k) >= 500 ? "#f3f0e9" : "#191816" }}>
            <b>{k === "50" ? "Paper" : k === "900" ? "Ink" : k}</b>
            <span>{v}</span>
          </div>
        ))}
      </div>
      <div className="cr-ramp">
        {FOLD.map(([k, v]) => (
          <div key={k} style={{ background: v, color: Number(k) >= 500 ? "#f3f0e9" : "#00362a" }} className={k === "500" ? "brand" : ""}>
            <b>{k === "500" ? "Fold 500" : `Fold ${k}`}</b>
            <span>{v}</span>
          </div>
        ))}
      </div>
      <div className="cr-grid g-2">
        <figure className="cr-tile tile-top">
          <div className="cr-facets-wrap">
            <Facets />
            <div className="cr-facets-key">
              {FACETS.map(([n, hex, note]) => (
                <div key={n}>
                  <i style={{ background: hex }} />
                  <b>{n}</b>
                  <span>{hex}</span>
                  <em>{note}</em>
                </div>
              ))}
            </div>
          </div>
          <Cap>Facets · one light, upper left. A folded surface only ever uses these four tones.</Cap>
        </figure>
        <figure className="cr-tile tile-top">
          <table className="cr-roles">
            <thead>
              <tr>
                <th>Role</th>
                <th>Light</th>
                <th>Dark</th>
              </tr>
            </thead>
            <tbody>
              {ROLES.map(([n, l, d]) => (
                <tr key={n}>
                  <td>{n}</td>
                  <td>
                    <i style={{ background: l }} />
                    {l}
                  </td>
                  <td>
                    <i style={{ background: d }} />
                    {d}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Cap>Components use roles, never raw hex</Cap>
        </figure>
        <figure className="cr-tile tile-top">
          <div className="cr-chips">
            {SIGNAL.map(([n, v]) => (
              <div key={n}>
                <span style={{ background: v }} />
                <b>{n}</b>
                <em>{v}</em>
              </div>
            ))}
          </div>
          <div className="cr-databar">
            {[34, 26, 18, 13, 9].map((w, i) => (
              <span key={i} style={{ flex: w, background: DATA[i] }} />
            ))}
          </div>
          <div className="cr-databars">
            {[62, 44, 81, 30, 55, 70, 38].map((v, i) => (
              <span key={i} style={{ height: `${v}%`, background: i === 2 ? DATA[0] : "var(--line-2)" }} />
            ))}
          </div>
          <Cap>Signal · data series in order. In a chart, Fold marks the one bar that matters.</Cap>
        </figure>
        <figure className="cr-tile tile-top">
          <div className="cr-contrast">
            {[
              ["Ink on Paper", "#191816", "#f3f0e9", "15.6 : 1", "AAA"],
              ["Ink on Fold 500", "#111110", "#00a67c", "6.1 : 1", "AA"],
              ["Fold 700 on Paper", "#006d53", "#f3f0e9", "5.6 : 1", "AA"],
              ["Paper on Fold 500", "#f3f0e9", "#00a67c", "2.7 : 1", "graphics only"],
              ["Fold 300 on Ink", "#4fcda6", "#111110", "9.6 : 1", "AAA"],
            ].map(([n, fg, bg, r, g]) => (
              <div key={n}>
                <span className="cr-contrast-sw" style={{ color: fg, background: bg }}>
                  Aa
                </span>
                <b>{n}</b>
                <em>{r}</em>
                <i>{g}</i>
              </div>
            ))}
          </div>
          <Cap>Contrast · text on Fold is Ink, never white. Fold text on paper uses 700.</Cap>
        </figure>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 05 type */

function TypeSection() {
  return (
    <section className="cr-sec">
      <Head n={4} title="Type" line="One family stretched two ways. Archivo Expanded to be seen, Archivo to be read, Martian Mono to be checked." />
      <div className="cr-faces">
        <div className="cr-face f-x">
          <b>Aa</b>
          <span>Archivo Expanded</span>
          <em>width 125 · 600–800 · display, numbers</em>
        </div>
        <div className="cr-face f-s">
          <b>Aa</b>
          <span>Archivo</span>
          <em>width 100 · 400–600 · everything you read</em>
        </div>
        <div className="cr-face f-m">
          <b>Aa</b>
          <span>Martian Mono</span>
          <em>width 87.5 · 400 · labels, specs, units</em>
        </div>
      </div>
      <div className="cr-type">
        {[
          ["Display", "Expanded 800 · 104 / 0.92 · −4%", "t-display", "Fold it once."],
          ["H1", "Expanded 760 · 64 / 0.98 · −3%", "t-h1", "Simple outside, exact inside."],
          ["H2", "Expanded 700 · 40 / 1.05 · −2%", "t-h2", "Seven agents that write chip tests"],
          ["H3", "Archivo 600 · 24 / 1.25 · −1%", "t-h3", "Small models that write better Verilog than big ones"],
          ["Body", "Archivo 400 · 17 / 1.6", "t-body", "I fine-tuned Qwen2.5-Coder across 19 LoRA, QLoRA and full runs, and built the data pipeline over 131K Verilog modules."],
          ["Small", "Archivo 400 · 14 / 1.5", "t-small", "Evaluated with Verilator differential testing and VerilogEval."],
          ["Number", "Expanded 800 · 64 · tabular", "t-num", "17.3% → 44.9%"],
          ["Label", "Mono 11 · +6% · caps", "t-label", "Agents · Fine-tuning · AI for hardware"],
        ].map(([n, spec, cls, s]) => (
          <div className="cr-type-row" key={n}>
            <div className="cr-type-meta">
              <b>{n}</b>
              <span>{spec}</span>
            </div>
            <div className={cls}>{s}</div>
          </div>
        ))}
      </div>
      <div className="cr-rules">
        <p>
          <b>Do</b> set headlines expanded and tight. Width is the voice; weight stays at 700–800.
        </p>
        <p>
          <b>Do</b> put every number in Expanded with tabular figures, and its unit in Mono.
        </p>
        <p>
          <b>Don&apos;t</b> use italics, all-caps headlines, or Mono for sentences.
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 06 layout */

function LayoutSection() {
  return (
    <section className="cr-sec">
      <Head n={5} title="Layout" line="A 4px base, twelve columns, corners cut not rounded, and four angles." />
      <div className="cr-grid g-2">
        <figure className="cr-tile tile-top">
          <div className="cr-cols">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} />
            ))}
            <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
              <path d="M0 40 L40 0 M30 40 L70 0 M60 40 L100 0" />
            </svg>
          </div>
          <div className="cr-space">
            {[4, 8, 12, 16, 24, 32, 48, 64, 96].map((s) => (
              <div key={s}>
                <span>{s}</span>
                <i style={{ width: s * 2.6 }} />
              </div>
            ))}
          </div>
          <Cap>Grid · 12 columns, 24 gutter, 64 margin · spacing on 4</Cap>
        </figure>
        <figure className="cr-tile tile-top">
          <div className="cr-cuts">
            {[
              [0, "line"],
              [4, "tag"],
              [8, "button"],
              [14, "card"],
              [24, "panel"],
            ].map(([c, n]) => (
              <div key={n}>
                <span style={{ ["--c" as string]: `${c}px` }} />
                <em>
                  {n} · {c}
                </em>
              </div>
            ))}
          </div>
          <div className="cr-angles">
            <svg viewBox="-14 -122 228 130" aria-hidden>
              <path d="M0 0 H200" className="base" />
              {[22.5, 45, 67.5, 90].map((a) => {
                const r = (a * Math.PI) / 180;
                return (
                  <g key={a}>
                    <path d={`M100 0 L${100 + Math.cos(r) * 100} ${-Math.sin(r) * 100}`} className={a === 45 ? "key" : ""} />
                    <text x={100 + Math.cos(r) * 108} y={-Math.sin(r) * 108} className="t">
                      {a}°
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <Cap>Cuts · one corner, 45°, never a radius · the only four angles</Cap>
        </figure>
        <figure className="cr-tile t-span">
          <div className="cr-lift">
            {[
              ["Lift 0", "flat on the sheet"],
              ["Lift 1", "a tag, a field"],
              ["Lift 2", "a card, a menu"],
              ["Lift 3", "a flap mid-fold, a dialog"],
            ].map(([n, d], i) => (
              <div key={n} className={`l${i}`}>
                <b>{n}</b>
                <span>{d}</span>
              </div>
            ))}
          </div>
          <Cap>Lift · shadows fall down-right from the same upper-left light that shades the facets</Cap>
        </figure>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 07 motion */

function Curve({ c }: { c: readonly number[] }) {
  const [x1, y1, x2, y2] = c;
  const s = 64;
  return (
    <svg className="cr-curve" viewBox="-6 -14 76 84" aria-hidden>
      <rect x={0} y={0} width={s} height={s} className="box" />
      <path d={`M0 ${s} C ${x1 * s} ${s - y1 * s}, ${x2 * s} ${s - y2 * s}, ${s} 0`} className="c" />
      <line x1={0} y1={s} x2={x1 * s} y2={s - y1 * s} className="h" />
      <line x1={s} y1={0} x2={x2 * s} y2={s - y2 * s} className="h" />
    </svg>
  );
}

function Unfold({ run }: { run: number }) {
  return (
    <div className="cr-unfold" key={run}>
      {["Ten bugs", "planted.", "Ten caught."].map((l, i) => (
        <span key={l} style={{ animationDelay: `${i * 110}ms` }} className={i % 2 ? "dn" : "up"}>
          {l}
        </span>
      ))}
    </div>
  );
}

function MotionSection() {
  const [run, setRun] = useState(0);
  const [side, setSide] = useState<"fold" | "paper">("fold");
  const [deg, onTheta] = useFoldReadout();
  return (
    <section className="cr-sec">
      <Head n={6} title="Motion" line="Nothing slides or fades in. It folds: out of rest slowly, into place exactly." />
      <div className="cr-motion">
        <figure className="cr-tile cr-miura-tile">
          <Miura side={side} onTheta={onTheta} />
          <div className="cr-miura-hud">
            <span className="cr-label">Miura fold · one motion opens the whole sheet</span>
            <b>{String(deg).padStart(2, "0")}°</b>
          </div>
          <div className="cr-seg cr-miura-seg">
            {(["fold", "paper"] as const).map((s) => (
              <button key={s} className={s === side ? "on" : ""} onClick={() => setSide(s)} type="button">
                {s === "fold" ? "Inside" : "Outside"}
              </button>
            ))}
          </div>
          <Cap>Drag sideways to fold it · move the pointer to move the light</Cap>
        </figure>
        <div className="cr-tokens">
          {MOTION.map(([n, d, e, note, c]) => (
            <div key={n} className="cr-token">
              <Curve c={c} />
              <div>
                <b>{n}</b>
                <span>
                  {d} · {e}
                </span>
                <em>{note}</em>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="cr-grid g-3">
        <figure className="cr-tile cr-click" onClick={() => setRun((r) => r + 1)}>
          <FoldMark size={190} run={run} tone="auto" />
          <Cap>Fold · 560ms · the logo makes itself</Cap>
        </figure>
        <figure className="cr-tile cr-click" onClick={() => setRun((r) => r + 1)}>
          <Unfold run={run} />
          <Cap>Unfold · 720ms, 110ms apart · how text arrives</Cap>
        </figure>
        <figure className="cr-tile">
          <div className="cr-press">
            <button type="button" className="cr-press-sheet">
              <span>Press and hold</span>
              <i className="a" />
              <i className="b" />
            </button>
          </div>
          <Cap>Crease · 120ms · what a press does to a surface</Cap>
        </figure>
      </div>
      <div className="cr-motion-foot">
        <button className="cr-replay" onClick={() => setRun((r) => r + 1)} type="button">
          Replay the folds
        </button>
        <span className="cr-label">Reduced motion: every fold jumps to its end state; drags still work</span>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 08 components */

function ComponentsSection({ dark, setDark }: { dark: boolean; setDark: (v: boolean) => void }) {
  const [toast, fire] = useToast();
  const [notify, setNotify] = useState(true);
  return (
    <section className="cr-sec">
      <Head n={7} title="Components" line="Everything on the site is built from these. Point at them; most of them open." />
      <div className="cr-comp">
        <div className="cr-comp-block comp-wide">
          <h4>Buttons</h4>
          <div className="cr-btn-matrix">
            <span />
            {["Rest", "Hover", "Press", "Focus", "Disabled"].map((s) => (
              <span key={s} className="cr-label">
                {s}
              </span>
            ))}
            {(["primary", "fold", "secondary", "ghost"] as const).map((k) => (
              <Row key={k} k={k} />
            ))}
          </div>
          <div className="cr-row wrap">
            <Button kind="primary" size="sm">
              Small
            </Button>
            <Button kind="primary" size="md" icon={<Arrow />}>
              Medium
            </Button>
            <Button kind="primary" size="lg" icon={<Arrow />}>
              Large
            </Button>
          </div>
        </div>
        <div className="cr-comp-block comp-wide">
          <h4>Navigation</h4>
          <div className="cr-nav-demo">
            <Nav />
          </div>
        </div>
        <div className="cr-comp-block">
          <h4>Tags</h4>
          <div className="cr-row wrap">
            <Tag>LangGraph</Tag>
            <Tag>MCP</Tag>
            <Tag tone="ink">Featured</Tag>
            <Tag tone="fold">Open source</Tag>
            <Tag tone="live">Shipped</Tag>
            <Tag tone="wait">Under review</Tag>
          </div>
          <h4>Switch</h4>
          <div className="cr-row wrap">
            <Toggle on={dark} onChange={setDark} label="Dark theme" />
            <Toggle on={notify} onChange={setNotify} label="Email me replies" />
          </div>
          <h4>Tooltip and toast</h4>
          <div className="cr-row wrap cr-tip-row">
            <Tip tip="Pass rate on the first try" show>
              <span className="cr-tip-target">pass@1</span>
            </Tip>
            <Tip tip="Model Context Protocol">
              <span className="cr-tip-target">MCP</span>
            </Tip>
            <Button kind="secondary" size="sm" onClick={fire}>
              Copy email
            </Button>
          </div>
        </div>
        <div className="cr-comp-block">
          <h4>Ask</h4>
          <Ask />
        </div>
        <div className="cr-comp-block comp-wide">
          <h4>Stats</h4>
          <div className="cr-stats-demo">
            <Stat value="50h→11h" label="SQL updates and validation, with agents" />
            <Stat value="10/10" label="planted bugs caught" big />
            <Stat value="+40%" label="inference speed, Freemoji" />
          </div>
        </div>
        <div className="cr-comp-block comp-wide">
          <h4>Project cards · click one to open it</h4>
          <div className="cr-cards-demo">
            <WorkCard i={0} />
            <WorkCard i={1} />
            <WorkCard i={3} photo={false} />
          </div>
        </div>
        <div className="cr-comp-block comp-wide">
          <h4>Experience · a pleated strip, point at a role to pull it flat</h4>
          <Timeline />
        </div>
      </div>
      {toast}
    </section>
  );
}

function Row({ k }: { k: "primary" | "fold" | "secondary" | "ghost" }) {
  const name = { primary: "Primary", fold: "Fold", secondary: "Secondary", ghost: "Ghost" }[k];
  return (
    <>
      <span className="cr-label">{name}</span>
      <Button kind={k}>See the work</Button>
      <Button kind={k} state="hover">
        See the work
      </Button>
      <Button kind={k} state="press">
        See the work
      </Button>
      <Button kind={k} state="focus">
        See the work
      </Button>
      <Button kind={k} disabled>
        See the work
      </Button>
    </>
  );
}

/* ------------------------------------------------------------------ 09 templates */

function TemplatesSection() {
  return (
    <section className="cr-sec">
      <Head n={8} title="Templates" line="Real sizes. Grey hatching is where photos and diagrams go." />
      <figure className="cr-tpl-fig">
        <HomeTpl />
        <Cap>Home · 1440 × 900</Cap>
      </figure>
      <figure className="cr-tpl-fig">
        <WorkTpl />
        <Cap>Work index · 1440 × 900 · first card opened</Cap>
      </figure>
      <figure className="cr-tpl-fig">
        <CaseTpl />
        <Cap>Case study, dark · 1440 × 900</Cap>
      </figure>
      <figure className="cr-tpl-fig">
        <BannerTpl />
        <Cap>LinkedIn banner · 1584 × 396 · the cut-out at left is where the profile photo sits</Cap>
      </figure>
      <div className="cr-grid g-2">
        <figure className="cr-tpl-fig">
          <OgTpl />
          <Cap>Link preview · 1200 × 630</Cap>
        </figure>
        <figure className="cr-tpl-fig">
          <SlideTpl />
          <Cap>Talk slide · 1920 × 1080</Cap>
        </figure>
      </div>
      <figure className="cr-tpl-fig">
        <ResumeTpl />
        <Cap>Résumé header · Letter width at 150 dpi</Cap>
      </figure>
    </section>
  );
}
