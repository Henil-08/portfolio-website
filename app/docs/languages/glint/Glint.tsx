"use client";

// Glint, the design language as one reference page: idea, logo, colour, type, layout, motion,
// components, templates. One lamp lights the whole page (Light.tsx). The switch flips every token.
import { useEffect, useRef, useState } from "react";
import { useLamp } from "./Light";
import { AppIcon, Flare, H_PATH, Lockup, Mark, Wordmark } from "./Logo";
import { Curves, LampStage, Settle, Sweep, Tilt } from "./Motion";
import { Arrow, Ask, Button, Nav, Stat, Tag, Timeline, ToastDemo, Toggle, WorkCard } from "./Parts";
import { BannerTpl, CaseTpl, HomeTpl, OgTpl, ResumeTpl, SlideTpl, WorkTpl } from "./Templates";
import { CONTRAST, DATA, DURATIONS, GRAPHITE, LAMP, ROLES, SIGNAL } from "./tokens";

const SECTIONS = ["Idea", "Logo", "Colour", "Type", "Layout", "Motion", "Components", "Templates"];

function Head({ n, title, line }: { n: number; title: string; line: string }) {
  return (
    <header className="gl-head" id={title.toLowerCase()}>
      <span className="gl-head-n">{String(n).padStart(2, "0")}</span>
      <h2 className="gl-sheen" data-lit="">
        {title}
      </h2>
      <p>{line}</p>
    </header>
  );
}

function Cap({ children }: { children: React.ReactNode }) {
  return <figcaption className="gl-cap">{children}</figcaption>;
}

export default function Glint() {
  const root = useRef<HTMLDivElement>(null);
  const [dark, setDark] = useState(true);
  const [active, setActive] = useState("Idea");
  const [wdth, setWdth] = useState(116);
  const [wght, setWght] = useState(560);
  useLamp(root);

  useEffect(() => {
    // The section whose head has passed 40% of the view is the one being read.
    const onScroll = () => {
      const line = innerHeight * 0.4;
      let cur = "Idea";
      for (const s of SECTIONS) {
        const el = document.getElementById(s.toLowerCase());
        if (el && el.getBoundingClientRect().top < line) cur = s;
      }
      setActive(cur);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div ref={root} className={`gl ${dark ? "gl-dark" : "gl-light"}`}>
      <div className="gl-lampglow" aria-hidden />
      <div className="gl-grain gl-grain-fixed" aria-hidden />

      <aside className="gl-side" data-lit="">
        <a href="#idea" className="gl-side-brand" aria-label="Top">
          <Wordmark size={30} />
        </a>
        <span className="gl-side-sub">Glint · design language</span>
        <nav>
          {SECTIONS.map((s, i) => (
            <a key={s} href={`#${s.toLowerCase()}`} className={active === s ? "on" : ""} data-lit={active === s ? "" : undefined}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {s}
            </a>
          ))}
        </nav>
        <div className="gl-side-foot">
          <Toggle on={dark} onChange={setDark} label="Dark" />
          <span>v0.1 · for review</span>
        </div>
      </aside>

      <main className="gl-main">
        {/* ---------- 1 idea ---------- */}
        <section className="gl-cover" id="idea" data-lit="">
          <div className="gl-cover-top">
            <span>Glint</span>
            <span>A design language for Henil Gajjar</span>
            <span>v0.1</span>
          </div>
          <div className="gl-cover-mark">
            <Wordmark size={300} lit />
          </div>
          <div className="gl-cover-foot">
            <p>
              Quiet surfaces. One light.
              <br />
              Every edge exact.
            </p>
            <span className="gl-cover-hint">
              <Flare size={18} /> Move the pointer. The lamp follows you.
            </span>
          </div>
        </section>

        <section className="gl-sec">
          <div className="gl-idea">
            <p className="gl-idea-lead">
              The page is a calm, well-made object on a dark desk. A single warm lamp follows you around it, and wherever the light lands, edges catch.
            </p>
            <div className="gl-principles">
              {[
                ["One lamp", "Everything is lit from the same place, so a screen reads as one object, not a pile of cards."],
                ["Exact edges", "Hairlines, true radii, no blur. Light needs a precise edge to catch on."],
                ["Quiet until near", "Nothing moves by itself except the light. Things answer when you come close."],
              ].map(([t, d]) => (
                <div className="gl-principle" key={t} data-lit="">
                  <Flare size={26} />
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- 2 logo ---------- */}
        <section className="gl-sec">
          <Head n={2} title="Logo" line="Light catches the highest edge first. In the wordmark that is the top of the l; in the symbol, a cut facet on the h." />
          <div className="gl-grid gl-g3">
            <figure className="gl-tile gl-span2 gl-dark gl-tile-xl" data-lit="">
              <Wordmark size={170} lit />
              <Cap>Primary wordmark, lit · Mona Sans 620, width 116, tracked −3%, redrawn glint</Cap>
            </figure>
            <figure className="gl-tile gl-dark gl-tile-xl" data-lit="">
              <Mark size={190} lit />
              <Cap>Symbol · the h with its facet</Cap>
            </figure>
            <figure className="gl-tile gl-tile-plain gl-construct" data-lit="">
              <svg viewBox="-8 -8 116 116" className="gl-construct-svg" aria-hidden>
                {Array.from({ length: 11 }, (_, i) => (
                  <g key={i}>
                    <line x1={i * 10} y1="0" x2={i * 10} y2="100" />
                    <line x1="0" y1={i * 10} x2="100" y2={i * 10} />
                  </g>
                ))}
                <rect x="0" y="0" width="100" height="100" className="gl-c-frame" />
                <path d={H_PATH} className="gl-c-h" />
                <line x1="0" y1="35" x2="100" y2="35" className="gl-c-guide" />
                <line x1="0" y1="90" x2="100" y2="90" className="gl-c-guide" />
                <circle cx="56.5" cy="60.5" r="25.5" className="gl-c-arc" />
                <path d="M27.7 10.7 35.3 18.3" className="gl-c-facet" />
                <text x="102" y="36.5">x</text>
                <text x="102" y="91.5">base</text>
                <text x="18" y="97">stem 18</text>
                <text x="40" y="31">shoulder 16</text>
                <text x="38" y="9">45° facet</text>
              </svg>
              <Cap>Construction · 100 grid, x-height 55, the facet faces the light</Cap>
            </figure>
            <figure className="gl-tile gl-tile-plain gl-locks" data-lit="">
              <Lockup />
              <Lockup stacked />
              <Cap>Lockups · horizontal and stacked</Cap>
            </figure>
            <figure className="gl-tile gl-tile-plain" data-lit="">
              <div className="gl-icons">
                <AppIcon size={132} />
                <div className="gl-icons-col">
                  <AppIcon size={72} bg="porcelain" />
                  <AppIcon size={72} bg="lamp" />
                </div>
              </div>
              <div className="gl-icons-sizes">
                {[64, 40, 32, 20, 16].map((s) => (
                  <span key={s}>
                    <AppIcon size={s} />
                    <em>{s}</em>
                  </span>
                ))}
              </div>
              <Cap>App icon · graphite is the default · below 24px the glint drops, the facet stays</Cap>
            </figure>
            <figure className="gl-tile gl-span3 gl-tile-plain" data-lit="">
              <div className="gl-clear">
                <div className="gl-clear-box">
                  <span className="gl-clear-m t" />
                  <span className="gl-clear-m r" />
                  <span className="gl-clear-m b" />
                  <span className="gl-clear-m l" />
                  <Wordmark size={110} />
                </div>
                <div className="gl-min">
                  <div>
                    <Wordmark size={22} />
                    <em>72px wide minimum</em>
                  </div>
                  <div>
                    <Mark size={16} flare={false} />
                    <em>16px symbol, no glint</em>
                  </div>
                </div>
              </div>
              <Cap>Clear space = the x-height of the wordmark on every side</Cap>
            </figure>
            <figure className="gl-tile gl-light gl-tile-on">
              <Wordmark size={64} />
              <Cap>On porcelain</Cap>
            </figure>
            <figure className="gl-tile gl-dark gl-tile-on">
              <Wordmark size={64} />
              <Cap>On graphite</Cap>
            </figure>
            <figure className="gl-tile gl-light gl-tile-on gl-tile-lamp">
              <Wordmark size={64} />
              <Cap>On lamp</Cap>
            </figure>
          </div>
          <div className="gl-donts">
            {[
              ["Don't paint the letters lamp", "gl-dont-paint"],
              ["Don't move the glint off its edge", "gl-dont-move"],
              ["Don't add a glow or blur behind", "gl-dont-glow"],
              ["Don't stretch, outline or tilt", "gl-dont-stretch"],
            ].map(([t, c]) => (
              <figure className={`gl-dont ${c}`} key={t}>
                <div>
                  <Wordmark size={46} />
                </div>
                <Cap>
                  <i aria-hidden>×</i>
                  {t}
                </Cap>
              </figure>
            ))}
          </div>
        </section>

        {/* ---------- 3 colour ---------- */}
        <section className="gl-sec">
          <Head n={3} title="Colour" line="Graphite does the work. Lamp is the only colour, and it is always light, never paint." />
          <div className="gl-ratio">
            <span style={{ flex: 90 }} className="r-g">
              Graphite 90
            </span>
            <span style={{ flex: 7 }} className="r-p">
              Porcelain 7
            </span>
            <span style={{ flex: 3 }} className="r-l" title="Lamp 3" />
          </div>
          <div className="gl-ramp">
            {GRAPHITE.map(([k, v]) => (
              <div key={k} style={{ background: v, color: Number(k) >= 400 ? "#E8E8E4" : "#131417" }}>
                <b>{k}</b>
                <span>{v}</span>
              </div>
            ))}
          </div>
          <div className="gl-ramp gl-ramp-lamp">
            {LAMP.map(([k, v]) => (
              <div key={k} style={{ background: v, color: Number(k) >= 700 ? "#FFF8EC" : "#131417" }} className={k === "400" ? "brand" : ""}>
                <b>Lamp {k}</b>
                <span>{v}</span>
              </div>
            ))}
          </div>
          <div className="gl-grid gl-g2">
            <figure className="gl-tile gl-tile-top" data-lit="">
              <table className="gl-roles">
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Light</th>
                    <th>Dark</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {ROLES.map(([n, l, d, u]) => (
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
                      <td>{u}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Cap>Components use roles, never raw hex</Cap>
            </figure>
            <div className="gl-stack">
              <figure className="gl-tile gl-tile-top" data-lit="">
                <div className="gl-signals">
                  {SIGNAL.map(([role, name, d, l]) => (
                    <div key={role}>
                      <span className="gl-sig">
                        <i style={{ background: d, boxShadow: `0 0 14px ${d}88` }} />
                        <i style={{ background: l }} />
                      </span>
                      <b>{role}</b>
                      <em>
                        {name} · {d} / {l}
                      </em>
                    </div>
                  ))}
                </div>
                <div className="gl-databar">
                  {DATA.map(([n, v], i) => (
                    <span key={n} style={{ flex: [34, 24, 18, 14, 10][i], background: v }}>
                      <em>{n}</em>
                    </span>
                  ))}
                </div>
                <Cap>Signals are lights too: a lamp hue on dark, a deeper ink on light · data series in this order</Cap>
              </figure>
              <figure className="gl-tile gl-tile-top" data-lit="">
                <table className="gl-roles gl-contrast">
                  <thead>
                    <tr>
                      <th>Pair</th>
                      <th>Light</th>
                      <th>Dark</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CONTRAST.map(([p, l, d]) => (
                      <tr key={p}>
                        <td>{p}</td>
                        <td>{l} : 1</td>
                        <td>{d} : 1</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <Cap>Contrast · text-3 is for labels only, never for sentences</Cap>
              </figure>
            </div>
          </div>
        </section>

        {/* ---------- 4 type ---------- */}
        <section className="gl-sec">
          <Head n={4} title="Type" line="Mona Sans for everything you read, its width axis for voice. Fragment Mono for numbers and labels." />
          <div className="gl-grid gl-g2">
            <figure className="gl-tile gl-tile-top gl-specimen" data-lit="">
              <div className="gl-spec-big" style={{ fontVariationSettings: `"wdth" ${wdth}`, fontWeight: wght }}>
                Aa
              </div>
              <div className="gl-spec-ctl">
                <label className="gl-slider">
                  <span>Width</span>
                  <input type="range" min={75} max={125} value={wdth} onChange={(e) => setWdth(Number(e.target.value))} />
                  <em>{wdth}</em>
                </label>
                <label className="gl-slider">
                  <span>Weight</span>
                  <input type="range" min={300} max={800} step={10} value={wght} onChange={(e) => setWght(Number(e.target.value))} />
                  <em>{wght}</em>
                </label>
              </div>
              <Cap>Mona Sans · variable, width 75–125, weight 200–900</Cap>
            </figure>
            <figure className="gl-tile gl-tile-top gl-specimen-mono" data-lit="">
              <div className="gl-spec-mono">
                <span>0123456789</span>
                <span>17.3% → 44.9%</span>
                <span>pass@1 · p99 · 50h → 11h</span>
              </div>
              <div className="gl-pairing">
                <p>
                  <b>Wide</b> for names, headlines, numbers that matter.
                </p>
                <p>
                  <b>Normal</b> for reading. Never both widths in one line.
                </p>
                <p>
                  <b>Mono</b> for labels, specs and small figures. Uppercase only here.
                </p>
              </div>
              <Cap>Fragment Mono · one weight, on purpose</Cap>
            </figure>
          </div>
          <div className="gl-type">
            {[
              ["Display", "112 / 0.92 · wdth 118 · 580 · −3.5%", "t-display", "Exact edges."],
              ["H1", "72 / 0.98 · wdth 114 · 560 · −3%", "t-h1", "I build AI that works."],
              ["H2", "44 / 1.05 · wdth 110 · 540 · −2%", "t-h2", "Seven agents, one test plan"],
              ["H3", "24 / 1.25 · wdth 104 · 560 · −1%", "t-h3", "Small models that write better Verilog than big ones"],
              ["Body", "17 / 1.6 · wdth 100 · 400", "t-body", "A LangGraph system that plans, writes and runs SystemVerilog/UVM tests for RTL designs, grounded in the spec sheet."],
              ["Small", "14 / 1.5 · wdth 100 · 420", "t-small", "Mutation testing caught all ten bugs I planted."],
              ["Number", "64 / 1 · wdth 112 · 500", "t-num", "50h → 11h"],
              ["Label", "Mono 11 · uppercase · +8%", "t-label", "Agents · Fine-tuning · AI for hardware"],
            ].map(([n, spec, cls, s]) => (
              <div className="gl-type-row" key={n}>
                <div className="gl-type-meta">
                  <b>{n}</b>
                  <span>{spec}</span>
                </div>
                <div className={cls}>{s}</div>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- 5 layout ---------- */}
        <section className="gl-sec">
          <Head n={5} title="Layout" line="A 4px base, a 12-column grid, generous radii, and surfaces that stack like real panels." />
          <div className="gl-grid gl-g2">
            <figure className="gl-tile gl-tile-top" data-lit="">
              <div className="gl-cols">
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} />
                ))}
              </div>
              <div className="gl-cols-legend">
                <span>max 1240</span>
                <span>12 columns · 24 gutter · 48 margin</span>
              </div>
              <div className="gl-space">
                {[4, 8, 12, 16, 24, 32, 48, 64, 96, 128].map((s) => (
                  <div key={s}>
                    <span>{s}</span>
                    <i style={{ width: s * 2 }} />
                  </div>
                ))}
              </div>
              <Cap>Grid · spacing on a 4px base</Cap>
            </figure>
            <figure className="gl-tile gl-tile-top" data-lit="">
              <div className="gl-radii">
                {[
                  [8, "tag"],
                  [12, "button"],
                  [18, "card"],
                  [28, "panel"],
                  [40, "stage"],
                  [999, "pill"],
                ].map(([r, n]) => (
                  <div key={n}>
                    <span style={{ borderRadius: Math.min(Number(r), 40) }} data-lit="" />
                    <b>{n}</b>
                    <em>{r === 999 ? "full" : r}</em>
                  </div>
                ))}
              </div>
              <div className="gl-surfaces">
                {[
                  ["room", "bg"],
                  ["panel", "surface · e1"],
                  ["raised", "surface-2 · e2"],
                  ["float", "surface · e3"],
                ].map(([n, d], i) => (
                  <span key={n} className={`gl-surf s${i}`} data-lit="">
                    <b>{n}</b>
                    <em>{d}</em>
                  </span>
                ))}
              </div>
              <Cap>Radii · surfaces stack, each lit at its rim, each shadow falls away from the lamp</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 6 motion ---------- */}
        <section className="gl-sec">
          <Head n={6} title="Motion" line="Nothing moves by itself except the light. Everything else settles." />
          <LampStage />
          <div className="gl-grid gl-g3 gl-mt">
            <figure className="gl-tile" data-lit="">
              <Tilt />
              <Cap>Turn · hover and move · highlight runs opposite</Cap>
            </figure>
            <figure className="gl-tile" data-lit="">
              <Sweep />
              <Cap>Glint · 1400ms glide · once, on arrival</Cap>
            </figure>
            <figure className="gl-tile" data-lit="">
              <Settle />
              <Cap>Settle · 480ms · rise 12px, blur 6 → 0</Cap>
            </figure>
          </div>
          <Curves />
          <div className="gl-durations">
            {DURATIONS.map(([n, ms]) => (
              <div key={n}>
                <i style={{ width: `${Math.max(4, (Number(ms) / 1400) * 100)}%` }} />
                <b>{n}</b>
                <em>{ms}ms</em>
              </div>
            ))}
            <p>Reduced motion: the lamp stops trailing and parks at the top right, glints and settles become plain fades, tilt is off.</p>
          </div>
        </section>

        {/* ---------- 7 components ---------- */}
        <section className="gl-sec">
          <Head n={7} title="Components" line="Everything on the site is built from these. All of them are live." />
          <div className="gl-comp">
            <div className="gl-block gl-wide" data-lit="">
              <h4>Buttons</h4>
              <div className="gl-states">
                <span />
                {["Default", "Hover", "Pressed", "Focus", "Disabled"].map((s) => (
                  <em key={s}>{s}</em>
                ))}
                {(["primary", "lamp", "quiet", "ghost"] as const).map((k) => (
                  <div className="gl-states-row" key={k}>
                    <b>{k}</b>
                    <Button kind={k} icon={k === "primary" ? <Arrow /> : undefined}>
                      {k === "lamp" ? "Get in touch" : k === "primary" ? "See the work" : k === "quiet" ? "Résumé" : "GitHub"}
                    </Button>
                    {(["hover", "press", "focus", "disabled"] as const).map((s) => (
                      <Button kind={k} state={s} key={s} icon={k === "primary" ? <Arrow /> : undefined}>
                        {k === "lamp" ? "Get in touch" : k === "primary" ? "See the work" : k === "quiet" ? "Résumé" : "GitHub"}
                      </Button>
                    ))}
                  </div>
                ))}
              </div>
              <p className="gl-note">Lamp is the one action per screen. Primary is everything else that matters.</p>
            </div>
            <div className="gl-block gl-wide" data-lit="">
              <h4>Navigation</h4>
              <Nav />
            </div>
            <div className="gl-block" data-lit="">
              <h4>Tags</h4>
              <div className="gl-row gl-wrap">
                <Tag>LangGraph</Tag>
                <Tag>MCP</Tag>
                <Tag>LoRA</Tag>
                <Tag tone="lamp">Featured</Tag>
                <Tag tone="live">Shipped</Tag>
                <Tag tone="quiet">Archive</Tag>
              </div>
              <h4>Switch</h4>
              <div className="gl-row">
                <Toggle on={dark} onChange={setDark} label="Dark theme" />
              </div>
              <h4>Toast &amp; tooltip</h4>
              <ToastDemo />
            </div>
            <div className="gl-block" data-lit="">
              <h4>Ask</h4>
              <Ask />
              <h4>Thinking · a glint runs the edge until the answer lands</h4>
              <Ask compact thinking />
            </div>
            <div className="gl-block gl-wide" data-lit="">
              <h4>Stats</h4>
              <div className="gl-stats">
                <Stat value="50h→11h" label="SQL updates and validation, with agents" />
                <Stat value="10/10" label="planted bugs caught" />
                <Stat value="44.9%" label="pass@1, up from 17.3%" from={17.3} to={44.9} />
                <Stat value="+40%" label="inference speed" />
              </div>
            </div>
            <div className="gl-block gl-wide" data-lit="">
              <h4>Project cards</h4>
              <div className="gl-cards">
                <WorkCard i={0} />
                <WorkCard i={1} />
                <WorkCard i={3} image={false} />
              </div>
            </div>
            <div className="gl-block gl-wide" data-lit="">
              <h4>Experience · drag the light through time</h4>
              <Timeline />
            </div>
          </div>
        </section>

        {/* ---------- 8 templates ---------- */}
        <section className="gl-sec">
          <Head n={8} title="Templates" line="Real sizes, each lit by a fixed lamp. Hatching is where photos and diagrams go." />
          <figure className="gl-tplfig">
            <HomeTpl />
            <Cap>Home · 1440 × 900 · dark</Cap>
          </figure>
          <figure className="gl-tplfig">
            <WorkTpl />
            <Cap>Work · 1440 × 900 · light</Cap>
          </figure>
          <figure className="gl-tplfig">
            <CaseTpl />
            <Cap>Case study · 1440 × 900 · dark</Cap>
          </figure>
          <figure className="gl-tplfig">
            <BannerTpl />
            <Cap>LinkedIn banner · 1584 × 396 · the hatched circle is where the profile photo sits</Cap>
          </figure>
          <div className="gl-grid gl-g2">
            <figure className="gl-tplfig">
              <OgTpl />
              <Cap>Link preview · 1200 × 630</Cap>
            </figure>
            <figure className="gl-tplfig">
              <SlideTpl />
              <Cap>Talk slide · 1920 × 1080</Cap>
            </figure>
          </div>
          <figure className="gl-tplfig">
            <ResumeTpl />
            <Cap>Résumé header · 1275 × 300 (Letter width at 150dpi)</Cap>
          </figure>
        </section>

        <footer className="gl-foot">
          <Wordmark size={40} />
          <span>Glint · design language v0.1</span>
        </footer>
      </main>
    </div>
  );
}
