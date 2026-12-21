"use client";

// Pace: the design language as one reference page. Idea, logo, colour, type, layout, motion,
// components, templates. Scroll fast anywhere and the display type stretches: that is the system.
import { useCallback, useEffect, useRef, useState } from "react";
import { AppIcon, Lockup, Symbol, Wordmark } from "./Logo";
import { Count, Flick, Streaks, bezier, useMomentum } from "./Momentum";
import { Arrow, Ask, Button, HoldButton, Nav, Splits, Stat, Tag, Tip, Toast, Toggle, WorkCard, type BtnState } from "./Parts";
import { Delta, Laps, Ring, SegRing, TimeRing } from "./Rings";
import { BannerTpl, CaseTpl, HomeTpl, OgTpl, ResumeTpl, SlideTpl, WorkTpl } from "./Templates";
import { CARBON, DATA, DURATIONS, EASES, ROLES, SIGNAL, SURGE } from "./tokens";

const SECTIONS = ["Idea", "Logo", "Colour", "Type", "Layout", "Motion", "Components", "Templates"];

function Head({ n, title, line }: { n: number; title: string; line: string }) {
  return (
    <header className="pc-head" id={title.toLowerCase()}>
      <span className="pc-head-n">
        {String(n).padStart(2, "0")}
        <i />
        {String(SECTIONS.length).padStart(2, "0")}
      </span>
      <h2 className="pc-d pc-live">{title}</h2>
      <p>{line}</p>
    </header>
  );
}

function Cap({ children }: { children: React.ReactNode }) {
  return <figcaption className="pc-cap">{children}</figcaption>;
}

// WCAG contrast, so the notes below are measured, not guessed.
function lum(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const PAIRS: [string, string, string, string][] = [
  ["Bone on Carbon", "#eeebe4", "#0a0a0b", "body, both themes"],
  ["Carbon 300 on Carbon", "#a8a49b", "#0a0a0b", "secondary text, dark"],
  ["Surge on Carbon", "#ff2d6b", "#0a0a0b", "numbers, marks, 18px+"],
  ["Carbon on Surge", "#0a0a0b", "#ff2d6b", "accent buttons"],
  ["Surge 700 on Bone", "#b20c3e", "#eeebe4", "accent text, light"],
  ["Surge on Bone", "#ff2d6b", "#eeebe4", "fills and rings only"],
];

export default function Language() {
  const root = useRef<HTMLDivElement>(null);
  const [dark, setDark] = useState(true);
  const [active, setActive] = useState("Idea");
  const [replay, setReplay] = useState(0);
  const [toast, setToast] = useState<null | { title: string; line: string; id: number }>(null);
  const [wdth, setWdth] = useState(66);
  const [wght, setWght] = useState(900);
  const [on, setOn] = useState(true);
  useMomentum(root);

  // Page progress for the sidebar bar, written straight to a CSS variable.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const f = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      el.style.setProperty("--pc-progress", String(max > 0 ? window.scrollY / max : 0));
      let cur = SECTIONS[0];
      for (const s of SECTIONS) {
        const h = document.getElementById(s.toLowerCase());
        if (h && h.getBoundingClientRect().top < window.innerHeight * 0.4) cur = s;
      }
      setActive(cur);
    };
    const r = requestAnimationFrame(f);
    window.addEventListener("scroll", f, { passive: true });
    return () => {
      cancelAnimationFrame(r);
      window.removeEventListener("scroll", f);
    };
  }, []);

  const fire = useCallback((title: string, line: string) => setToast({ title, line, id: Date.now() }), []);
  const clear = useCallback(() => setToast(null), []);
  const ai = SECTIONS.indexOf(active);

  return (
    <div ref={root} className={`pc ${dark ? "pc-dark" : "pc-light"}`}>
      <aside className="pc-side">
        <div className="pc-side-brand">
          <Symbol size={44} />
          <div>
            <b>Pace</b>
            <span>Language v0.1</span>
          </div>
        </div>
        <nav className="pc-side-nav" style={{ "--i": ai } as React.CSSProperties}>
          <i className="pc-side-mark" aria-hidden />
          {SECTIONS.map((s, i) => (
            <a key={s} href={`#${s.toLowerCase()}`} className={active === s ? "on" : ""}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {s}
            </a>
          ))}
        </nav>
        <div className="pc-side-meter">
          <div className="pc-side-read">
            <span>Pace</span>
            <b data-pc-read="pace">0.00</b>
          </div>
          <div className="pc-side-bar">
            <i />
          </div>
          <div className="pc-side-read pc-side-read-2">
            <span>wdth</span>
            <b data-pc-read="wdth">66</b>
            <span>peak</span>
            <b data-pc-read="peak">0.00</b>
          </div>
        </div>
        <div className="pc-side-progress" aria-hidden>
          <i />
        </div>
        <Toggle on={!dark} onChange={(v) => setDark(!v)} label="Light" />
      </aside>

      <main className="pc-main">
        {/* ---------- 1 idea ---------- */}
        <section className="pc-sec pc-sec-idea" id="idea">
          <div className="pc-hero">
            <Streaks />
            <div className="pc-hero-top">
              <span>Pace</span>
              <span>A design language for Henil Gajjar</span>
              <span>v0.1 · for review</span>
            </div>
            <div className="pc-hero-mark">
              <Wordmark size={300} live />
            </div>
            <div className="pc-hero-foot">
              <div className="pc-hero-copy">
                <h1 className="pc-d">
                  Quiet at rest.
                  <br />
                  Quick when you move.
                </h1>
                <p>Type widens with your speed, numbers sprint to where they land, and one electric colour marks whatever is moving.</p>
              </div>
              <div className="pc-hero-read">
                <div className="pc-hero-gauge">
                  <i />
                </div>
                <div className="pc-hero-nums">
                  <span>
                    pace <b data-pc-read="pace">0.00</b>
                  </span>
                  <span>
                    wdth <b data-pc-read="wdth">66</b>
                  </span>
                </div>
                <em>Scroll fast, or drag across this panel.</em>
              </div>
            </div>
          </div>
          <div className="pc-principles">
            {[
              ["Rest is the default", "Carbon, bone and space. Nothing moves until you do."],
              ["Speed shows", "Go fast and the type widens and streaks trail. Stop and it snaps back."],
              ["Numbers finish the sentence", "Every claim ends on a figure. Figures arrive on a sprint."],
              ["One colour, spent once", "Surge marks the moving thing or the number that matters."],
            ].map(([t, d], i) => (
              <div className="pc-principle" key={t}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- 2 logo ---------- */}
        <section className="pc-sec">
          <Head n={2} title="Logo" line="The Split. One cut through the x-height, the lower half a step ahead, a pace line running into the cut." />
          <div className="pc-grid pc-g3">
            <figure className="pc-tile pc-t-wide pc-on-carbon pc-tile-hero">
              <Wordmark size={170} />
              <Cap>Primary · on carbon</Cap>
            </figure>
            <figure className="pc-tile pc-on-carbon">
              <div className="pc-sym-big">
                <Symbol size={210} />
              </div>
              <Cap>Symbol</Cap>
            </figure>
            <figure className="pc-tile pc-on-bone">
              <Wordmark size={96} />
              <Cap>On bone</Cap>
            </figure>
            <figure className="pc-tile pc-on-surge">
              <Wordmark size={96} />
              <Cap>On surge · line turns carbon</Cap>
            </figure>
            <figure className="pc-tile pc-on-carbon">
              <div className="pc-anat">
                <Wordmark size={92} />
                <i className="pc-anat-x" />
                <i className="pc-anat-cut" />
                <span className="pc-anat-lab pc-anat-l2">cut 53% · step 0.05em</span>
                <span className="pc-anat-lab pc-anat-l3">pace line · 0.75em</span>
              </div>
              <Cap>Construction · Anybody Black Italic, wdth 66</Cap>
            </figure>
            <figure className="pc-tile pc-t-wide pc-on-carbon">
              <div className="pc-lockups">
                <Lockup />
                <Lockup stacked />
              </div>
              <Cap>Lockups · horizontal and stacked</Cap>
            </figure>
            <figure className="pc-tile pc-on-carbon">
              <div className="pc-sym-grid">
                <svg viewBox="0 0 100 100" aria-hidden>
                  {Array.from({ length: 11 }, (_, i) => (
                    <g key={i}>
                      <line x1={i * 10} y1="0" x2={i * 10} y2="100" />
                      <line x1="0" y1={i * 10} x2="100" y2={i * 10} />
                    </g>
                  ))}
                  <line x1="11.7" y1="100" x2="33" y2="0" className="pc-sym-lean" />
                  <line x1="0" y1="58.5" x2="100" y2="58.5" className="pc-sym-cut" />
                  <line x1="0" y1="63.5" x2="100" y2="63.5" className="pc-sym-cut" />
                </svg>
                <Symbol size={190} />
              </div>
              <Cap>Symbol on its 100 grid · 12° lean · cut at 58.5</Cap>
            </figure>
            <figure className="pc-tile pc-t-wide pc-on-bone">
              <div className="pc-icons">
                <AppIcon size={132} bg="carbon" />
                <AppIcon size={132} bg="surge" />
                <AppIcon size={132} bg="bone" />
                <div className="pc-icon-sizes">
                  <AppIcon size={64} />
                  <AppIcon size={48} />
                  <AppIcon size={32} />
                  <AppIcon size={24} />
                  <AppIcon size={16} />
                </div>
              </div>
              <Cap>App icon · 132 · 64 · 48 · 32 · 24 · 16 · under 28px the cut widens and the line drops</Cap>
            </figure>
            <figure className="pc-tile pc-on-carbon">
              <div className="pc-clear">
                <span className="pc-clear-box">
                  <Wordmark size={60} />
                </span>
              </div>
              <Cap>Clear space = the cap height of the h, every side · min 72px wide, symbol 16px</Cap>
            </figure>
          </div>
          <h4 className="pc-sub">Don&apos;t</h4>
          <div className="pc-grid pc-g4">
            <figure className="pc-tile pc-dont">
              <span className="pc-wm-dont pc-dont-strike">
                <Wordmark size={64} line={false} />
                <i />
              </span>
              <Cap>Run the line through the letters. It reads as struck out.</Cap>
            </figure>
            <figure className="pc-tile pc-dont">
              <span className="pc-dont-upright">
                <Wordmark size={64} />
              </span>
              <Cap>Stand it upright. The lean is the logo.</Cap>
            </figure>
            <figure className="pc-tile pc-dont">
              <span className="pc-dont-two">
                <Wordmark size={64} />
              </span>
              <Cap>Colour the halves apart. It&apos;s one word, cut once.</Cap>
            </figure>
            <figure className="pc-tile pc-dont">
              <span className="pc-dont-glow">
                <Wordmark size={64} />
              </span>
              <Cap>Add glow, gradient or outline. Speed is shown by motion, not effects.</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 3 colour ---------- */}
        <section className="pc-sec">
          <Head n={3} title="Colour" line="Carbon and bone do the work. Surge is spent once a screen, on what moves or what matters." />
          <div className="pc-ratio">
            <span style={{ flex: 82 }} className="pc-r-carbon">
              Carbon 82
            </span>
            <span style={{ flex: 14 }} className="pc-r-bone">
              Bone 14
            </span>
            <span style={{ flex: 4 }} className="pc-r-surge" title="Surge 4" />
          </div>
          <div className="pc-ramp">
            {CARBON.map(([k, v]) => (
              <div key={k} style={{ background: v, color: Number(k) >= 400 ? "#eeebe4" : "#0a0a0b" }} className={k === "950" || k === "50" ? "pc-key" : ""}>
                <b>{k}</b>
                <span>{v}</span>
              </div>
            ))}
          </div>
          <div className="pc-ramp pc-ramp-surge">
            {SURGE.map(([k, v]) => (
              <div key={k} style={{ background: v, color: Number(k) >= 500 ? (Number(k) >= 700 ? "#eeebe4" : "#0a0a0b") : "#0a0a0b" }} className={k === "500" ? "pc-key" : ""}>
                <b>Surge {k}</b>
                <span>{v}</span>
              </div>
            ))}
          </div>
          <div className="pc-grid pc-g2">
            <figure className="pc-tile pc-tile-top">
              <table className="pc-roles">
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Dark (default)</th>
                    <th>Light</th>
                  </tr>
                </thead>
                <tbody>
                  {ROLES.map(([n, d, l]) => (
                    <tr key={n}>
                      <td>{n}</td>
                      <td>
                        <i style={{ background: d }} />
                        {d}
                      </td>
                      <td>
                        <i style={{ background: l }} />
                        {l}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Cap>Components use roles, never raw hex</Cap>
            </figure>
            <figure className="pc-tile pc-tile-top">
              <div className="pc-chips">
                {SIGNAL.map(([n, v]) => (
                  <div key={n}>
                    <span style={{ background: v }} />
                    <b>{n}</b>
                    <em>{v}</em>
                  </div>
                ))}
              </div>
              <div className="pc-datachart">
                {[
                  ["Base", 17.3, 3],
                  ["Tuned", 44.9, 0],
                ].map(([n, v, c]) => (
                  <div key={n as string} className="pc-dc-row">
                    <span>{n}</span>
                    <i style={{ width: `${(Number(v) / 50) * 100}%`, background: DATA[c as number][1] }} />
                    <b>{v}%</b>
                  </div>
                ))}
              </div>
              <div className="pc-databar">
                {DATA.map(([n, v], i) => (
                  <span key={n} style={{ flex: [40, 26, 20, 14][i], background: v }}>
                    {n}
                  </span>
                ))}
              </div>
              <Cap>Signal · data series in order: Surge is always the series that matters</Cap>
            </figure>
            <figure className="pc-tile pc-tile-top pc-t-full">
              <div className="pc-contrast">
                {PAIRS.map(([n, fg, bg, use]) => {
                  const r = contrast(fg, bg);
                  return (
                    <div key={n} style={{ background: bg, color: fg }}>
                      <b>{r.toFixed(1)}</b>
                      <span>{n}</span>
                      <em>
                        {r >= 7 ? "AAA" : r >= 4.5 ? "AA" : r >= 3 ? "AA large" : "non-text"} · {use}
                      </em>
                    </div>
                  );
                })}
              </div>
              <Cap>Contrast, measured. Surge on bone is too light for text: light mode sets accent text in Surge 700.</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 4 type ---------- */}
        <section className="pc-sec">
          <Head n={4} title="Type" line="One face that can run, one that reads, one that keeps time." />
          <figure className="pc-tile pc-axis">
            <div className="pc-axis-stage">
              <span className="pc-d" style={{ fontVariationSettings: `"wdth" ${wdth}`, fontWeight: wght }}>
                Keep pace
              </span>
            </div>
            <div className="pc-axis-ctrl">
              <label>
                <span>
                  wdth <b>{wdth}</b>
                </span>
                <input type="range" min={50} max={150} value={wdth} onChange={(e) => setWdth(Number(e.target.value))} aria-label="Width axis" />
              </label>
              <label>
                <span>
                  wght <b>{wght}</b>
                </span>
                <input type="range" min={300} max={900} step={10} value={wght} onChange={(e) => setWght(Number(e.target.value))} aria-label="Weight axis" />
              </label>
              <div className="pc-axis-stops">
                {[
                  [50, "flat out"],
                  [66, "rest"],
                  [100, "wide"],
                  [120, "max live"],
                ].map(([v, n]) => (
                  <button key={v} type="button" className={wdth === v ? "on" : ""} onClick={() => setWdth(Number(v))}>
                    {v} <em>{n}</em>
                  </button>
                ))}
              </div>
            </div>
            <Cap>Anybody&apos;s width axis runs 50 to 150. The system lives between 66 at rest and 120 flat out.</Cap>
          </figure>
          <div className="pc-grid pc-g3 pc-faces">
            <figure className="pc-tile pc-tile-top">
              <span className="pc-face-tag">Display</span>
              <b className="pc-d pc-face-a">Anybody</b>
              <p>Black Italic, condensed. Headlines, numbers that matter, the wordmark. Never under 24px.</p>
              <Cap>wdth 50–150 · wght 100–900 · italic</Cap>
            </figure>
            <figure className="pc-tile pc-tile-top">
              <span className="pc-face-tag">Text</span>
              <b className="pc-face-b">Mona Sans</b>
              <p>Everything you read: paragraphs, buttons, nav. Upright, calm, 400 and 600.</p>
              <Cap>wght 400 · 600 · tracking −1% over 20px</Cap>
            </figure>
            <figure className="pc-tile pc-tile-top">
              <span className="pc-face-tag">Data</span>
              <b className="pc-face-c">Martian Mono</b>
              <p>Splits, labels, units, timestamps. Wide where the display is narrow.</p>
              <Cap>wght 400 · 500 · tabular · caps +6%</Cap>
            </figure>
          </div>
          <div className="pc-type">
            {[
              ["Display XL", "Anybody 900i · 160 / 0.84 · wdth 66", "pc-t-xl", "44.9%"],
              ["Display", "Anybody 900i · 96 / 0.88 · wdth 66", "pc-t-display", "Quick when you move."],
              ["H1", "Anybody 800i · 56 / 0.95 · wdth 72", "pc-t-h1", "Seven agents that write chip tests"],
              ["H2", "Mona Sans 600 · 32 / 1.1 · −2%", "pc-t-h2", "Small models that beat big ones"],
              ["H3", "Mona Sans 600 · 22 / 1.25 · −1%", "pc-t-h3", "An agentic framework for a company-wide migration"],
              ["Body", "Mona Sans 400 · 17 / 1.55", "pc-t-body", "Built a 7-agent LangGraph system that plans, writes and runs SystemVerilog/UVM tests for RTL designs, end to end."],
              ["Number", "Martian Mono 500 · 40 · tabular", "pc-t-num", "17.3 → 44.9"],
              ["Label", "Martian Mono 500 · 11 · caps +6%", "pc-t-label", "Lap 06 · Waters · Jan 2026 — now"],
            ].map(([n, spec, cls, s]) => (
              <div className="pc-type-row" key={n}>
                <div className="pc-type-meta">
                  <b>{n}</b>
                  <span>{spec}</span>
                </div>
                <div className={cls}>{s}</div>
              </div>
            ))}
          </div>
          <div className="pc-rules">
            <p>
              <b>Display leans, text stands.</b> Anybody is always italic. Mona Sans and Martian Mono are never slanted.
            </p>
            <p>
              <b>Stretch is earned.</b> Only display type with momentum stretches, and only while something is moving. At rest it sits at 66.
            </p>
            <p>
              <b>Units go small.</b> In a headline number, the unit or symbol drops to mono at a third of the size.
            </p>
          </div>
        </section>

        {/* ---------- 5 layout ---------- */}
        <section className="pc-sec">
          <Head n={5} title="Layout" line="A track, not a grid of boxes: 12 lanes, a 4px base, hard edges, few radii." />
          <div className="pc-grid pc-g2">
            <figure className="pc-tile pc-tile-top">
              <div className="pc-lanes">
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} style={{ gridColumn: i + 1 }}>
                    <em>{i + 1}</em>
                  </span>
                ))}
                <b style={{ gridColumn: "1 / 8" }}>Display · 7 lanes</b>
                <b style={{ gridColumn: "8 / 13" }} className="pc-lane-acc">
                  Meters · 5
                </b>
                <b style={{ gridColumn: "1 / 5" }}>Card</b>
                <b style={{ gridColumn: "5 / 9" }}>Card</b>
                <b style={{ gridColumn: "9 / 13" }}>Card</b>
              </div>
              <Cap>12 lanes · 24px gutter · 1440 max, 64px margins · 20px on mobile with 4 lanes</Cap>
            </figure>
            <figure className="pc-tile pc-tile-top">
              <div className="pc-space">
                {[4, 8, 12, 16, 24, 32, 48, 64, 96, 128].map((s) => (
                  <div key={s}>
                    <span>{s}</span>
                    <i style={{ width: s * 2.2 }} />
                  </div>
                ))}
              </div>
              <Cap>Spacing · 4px base · sections sit 128 apart</Cap>
            </figure>
            <figure className="pc-tile pc-tile-top">
              <div className="pc-radii">
                {[
                  [2, "tag"],
                  [8, "field"],
                  [14, "card"],
                  [22, "panel"],
                  [999, "button"],
                ].map(([r, n]) => (
                  <div key={n}>
                    <span style={{ borderRadius: Math.min(Number(r), 40) }} />
                    <em>
                      {n} · {r === 999 ? "full" : r}
                    </em>
                  </div>
                ))}
              </div>
              <Cap>Radius · buttons are pills, everything else stays square-ish</Cap>
            </figure>
            <figure className="pc-tile pc-tile-top">
              <div className="pc-elev">
                {[
                  ["bg", "Carbon 950"],
                  ["surface", "Carbon 900 + line"],
                  ["raised", "Carbon 850 + line"],
                  ["float", "Carbon 800 + one shadow"],
                ].map(([n, d], i) => (
                  <span key={n} className={`pc-el-${i}`}>
                    <b>{n}</b>
                    <em>{d}</em>
                  </span>
                ))}
              </div>
              <Cap>Elevation is lightness, not shadow. Only floating things (toast, tip) cast one.</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 6 motion ---------- */}
        <section className="pc-sec">
          <Head n={6} title="Motion" line="Momentum: things respond to how fast you go, then snap back to rest." />
          <figure className="pc-tile pc-tile-flick">
            <Flick word="pace" />
            <Cap>Grab the word and throw it. It widens with your speed, streaks behind, springs home and snaps condensed.</Cap>
          </figure>
          <div className="pc-grid pc-g3" key={replay}>
            <figure className="pc-tile">
              <div className="pc-m-count">
                <Count to={44.9} decimals={1} suffix="%" dur={1400} className="pc-d" />
                <span>pass@1 · sprint 1400ms</span>
              </div>
              <Cap>Sprint · numbers leave fast and lean into the finish</Cap>
            </figure>
            <figure className="pc-tile">
              <div className="pc-m-rings">
                <Ring value={0.449} ghost={0.173} size={140} stroke={12}>
                  <b>44.9</b>
                </Ring>
                <SegRing n={10} k={10} size={140} stroke={12}>
                  <b>10/10</b>
                </SegRing>
              </div>
              <Cap>Snap · rings run past their value once and lock</Cap>
            </figure>
            <figure className="pc-tile">
              <div className="pc-m-bars">
                {[0.92, 0.64, 0.38].map((v, i) => (
                  <span key={i}>
                    <i style={{ "--v": v, animationDelay: `${i * 90}ms` } as React.CSSProperties} />
                  </span>
                ))}
              </div>
              <Cap>Fill · bars sprint in, staggered 90ms</Cap>
            </figure>
          </div>
          <button type="button" className="pc-replay" onClick={() => setReplay((r) => r + 1)}>
            <Arrow /> Run it again
          </button>
          <div className="pc-grid pc-g4 pc-eases">
            {EASES.map((e) => (
              <Ease key={e.name} {...e} />
            ))}
          </div>
          <div className="pc-durs">
            {DURATIONS.map(([n, ms, use]) => (
              <div key={n}>
                <b>{n}</b>
                <span className="pc-dur-bar">
                  <i style={{ width: `${(ms / 1400) * 100}%` }} />
                </span>
                <em>{ms}ms</em>
                <span>{use}</span>
              </div>
            ))}
          </div>
          <div className="pc-rules">
            <p>
              <b>Respond, then rest.</b> Nothing loops on its own. Every motion starts with the visitor and ends at rest.
            </p>
            <p>
              <b>Reduced motion.</b> Stretch, streaks and the flick turn off. Numbers show their final value. Rings appear filled.
            </p>
          </div>
        </section>

        {/* ---------- 7 components ---------- */}
        <section className="pc-sec">
          <Head n={7} title="Components" line="Everything on the site is built from these." />
          <div className="pc-comp">
            <div className="pc-block pc-block-wide">
              <h4>Buttons</h4>
              <div className="pc-row pc-wrap">
                <Button kind="accent" arrow>
                  See the work
                </Button>
                <Button kind="primary">Get in touch</Button>
                <Button kind="secondary">Résumé</Button>
                <Button kind="ghost">GitHub</Button>
                <HoldButton onDone={() => fire("Email copied", "henil.gajjar2102@gmail.com")} />
              </div>
              <div className="pc-states">
                {([undefined, "hover", "press", "focus", "disabled", "loading"] as (BtnState | undefined)[]).map((s) => (
                  <div key={s ?? "default"}>
                    <Button kind="accent" state={s} arrow={s !== "loading"}>
                      {s === "loading" ? "Sending" : "See the work"}
                    </Button>
                    <em>{s ?? "default"}</em>
                  </div>
                ))}
              </div>
              <div className="pc-row pc-wrap pc-end">
                <Button kind="primary" size="sm">
                  Small
                </Button>
                <Button kind="primary" size="md">
                  Medium
                </Button>
                <Button kind="primary" size="lg" arrow>
                  Large
                </Button>
              </div>
            </div>
            <div className="pc-block pc-block-wide">
              <h4>Navigation</h4>
              <div className="pc-nav-demo">
                <Nav />
              </div>
            </div>
            <div className="pc-block pc-block-wide">
              <h4>Meters</h4>
              <div className="pc-meters">
                <div className="pc-meter">
                  <Tip tip="up from 17.3% before tuning">
                    <Ring value={0.449} ghost={0.173} size={168} stroke={14}>
                      <Count to={44.9} decimals={1} className="pc-d" />
                      <small>%</small>
                    </Ring>
                  </Tip>
                  <b>pass@1</b>
                  <em>Ring · value over a ghost</em>
                </div>
                <div className="pc-meter">
                  <Tip tip="stuck-at, inversion, swap, off-by-one">
                    <SegRing n={10} k={10} size={168} stroke={14}>
                      <Count to={10} className="pc-d" />
                      <small>/10</small>
                    </SegRing>
                  </Tip>
                  <b>planted bugs caught</b>
                  <em>Segments · whole counts</em>
                </div>
                <div className="pc-meter">
                  <Tip tip="dashed arc is the 39 hours cut">
                    <TimeRing from={50} to={11} size={168} stroke={14}>
                      <Count to={11} from={50} className="pc-d" />
                      <small>h</small>
                    </TimeRing>
                  </Tip>
                  <b>SQL updates and validation</b>
                  <em>Time · after against before</em>
                </div>
                <div className="pc-meter">
                  <Tip tip="one ring per year, inner ring is this one">
                    <Laps n={4} size={168} stroke={8}>
                      <Count to={4} className="pc-d" />
                      <small>+</small>
                    </Laps>
                  </Tip>
                  <b>years in industry</b>
                  <em>Laps · time served</em>
                </div>
                <div className="pc-meter pc-meter-delta">
                  <div className="pc-meter-dv">
                    <Count to={40} prefix="+" className="pc-d" />
                    <small>%</small>
                  </div>
                  <Delta gain={0.4} />
                  <b>inference speed, Freemoji</b>
                  <em>Delta · gain past a baseline</em>
                </div>
              </div>
            </div>
            <div className="pc-block">
              <h4>Tags</h4>
              <div className="pc-row pc-wrap">
                <Tag>LangGraph</Tag>
                <Tag>MCP</Tag>
                <Tag tone="accent">Featured</Tag>
                <Tag tone="solid">All</Tag>
                <Tag tone="live">Shipped</Tag>
                <Tag tone="wait">Under review</Tag>
              </div>
              <h4>Stats</h4>
              <div className="pc-stats">
                <Stat value="50h→11h" label="SQL updates and validation" note="with agents" accent />
                <Stat value="4+" label="years in industry" />
              </div>
            </div>
            <div className="pc-block">
              <h4>Ask</h4>
              <Ask onSend={() => fire("Sent", "Demo only. On the site, my agent answers here.")} />
              <p className="pc-hint">The Surge bar under the field is your typing pace.</p>
              <h4>Switch</h4>
              <div className="pc-row">
                <Toggle on={on} onChange={setOn} label="Sound" />
                <Toggle on={!dark} onChange={(v) => setDark(!v)} label="Light theme" />
              </div>
              <h4>Toast and tip</h4>
              <div className="pc-row pc-wrap">
                <Button kind="secondary" size="sm" onClick={() => fire("Link copied", "Paste it anywhere.")}>
                  Fire a toast
                </Button>
                <Tip tip="pass@1 = solved on the first try">
                  <span className="pc-tip-demo">Hover me</span>
                </Tip>
              </div>
            </div>
            <div className="pc-block pc-block-wide">
              <h4>Project cards</h4>
              <div className="pc-cards">
                <WorkCard i={0} />
                <WorkCard i={1} />
                <WorkCard i={2} photo={false} />
              </div>
            </div>
            <div className="pc-block pc-block-wide">
              <h4>Experience · splits</h4>
              <Splits />
            </div>
          </div>
          <div className="pc-toasts">{toast && <Toast key={toast.id} title={toast.title} line={toast.line} onDone={clear} />}</div>
        </section>

        {/* ---------- 8 templates ---------- */}
        <section className="pc-sec">
          <Head n={8} title="Templates" line="Real sizes, scaled to fit. Hatching is where photos and diagrams go." />
          <figure className="pc-tpl-fig">
            <HomeTpl />
            <Cap>Home · 1440 × 900</Cap>
          </figure>
          <figure className="pc-tpl-fig">
            <WorkTpl />
            <Cap>Work index · 1440 × 900</Cap>
          </figure>
          <figure className="pc-tpl-fig">
            <CaseTpl />
            <Cap>Case study, light · 1440 × 900</Cap>
          </figure>
          <figure className="pc-tpl-fig">
            <BannerTpl />
            <Cap>LinkedIn banner · 1584 × 396 · dashed circle is where the profile photo sits</Cap>
          </figure>
          <div className="pc-grid pc-g2">
            <figure className="pc-tpl-fig">
              <OgTpl />
              <Cap>Link preview · 1200 × 630</Cap>
            </figure>
            <figure className="pc-tpl-fig">
              <SlideTpl />
              <Cap>Talk slide · 1920 × 1080</Cap>
            </figure>
          </div>
          <figure className="pc-tpl-fig">
            <ResumeTpl />
            <Cap>Résumé header · Letter width, 816px</Cap>
          </figure>
        </section>

        <footer className="pc-foot">
          <Wordmark size={56} live />
          <span>Pace · design language v0.1</span>
        </footer>
      </main>
    </div>
  );
}

/** An easing token, drawn. Hover to run a marker along it in real time. */
function Ease({ name, curve, use }: { name: string; curve: readonly [number, number, number, number]; use: string }) {
  const [x1, y1, x2, y2] = curve;
  const f = bezier(x1, y1, x2, y2);
  const pts = Array.from({ length: 41 }, (_, i) => {
    const x = i / 40;
    return `${8 + x * 104},${100 - f(x) * 70}`;
  }).join(" ");
  return (
    <figure className="pc-tile pc-ease" tabIndex={0} style={{ "--ease": `cubic-bezier(${curve.join(",")})` } as React.CSSProperties}>
      <svg viewBox="0 0 120 120" aria-hidden>
        <line x1="8" y1="100" x2="112" y2="100" className="pc-ease-axis" />
        <line x1="8" y1="30" x2="112" y2="30" className="pc-ease-axis pc-ease-dash" />
        <polyline points={pts} className="pc-ease-line" />
      </svg>
      <div className="pc-ease-run">
        <i />
      </div>
      <b>{name}</b>
      <code>{`(${curve.join(", ")})`}</code>
      <p>{use}</p>
    </figure>
  );
}
