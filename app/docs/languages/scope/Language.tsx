"use client";

// Design language C, Scope: the reference page. Idea, logo, signal, colour, type, layout, motion,
// components, templates. Dark is the default; the switch flips every role token to the bench theme.
import { useEffect, useState } from "react";
import { AppIcon, Grat, Mark, TracePath, WM, Wordmark, hPath } from "./Logo";
import { Ask, Arrow, Button, Nav, Readout, Tag, Timeline, Toggle, WorkCard } from "./Parts";
import { Settle, Spark, stepResponse, tracePath } from "./Trace";
import { BannerTpl, CaseTpl, HomeTpl, OgTpl, ResumeTpl, SlideTpl, WorkTpl } from "./Templates";
import { CHANNELS, GRAPHITE, PHOSPHOR, ROLES, SIGNAL } from "./tokens";
import { STATS } from "./data";

const SECTIONS = ["Idea", "Logo", "Signal", "Colour", "Type", "Layout", "Motion", "Components", "Templates"];

function Head({ n, title, line }: { n: number; title: string; line: string }) {
  return (
    <header className="sec-head" id={title.toLowerCase()}>
      <span className="sec-n">{String(n).padStart(2, "0")}</span>
      <h2>{title}</h2>
      <p>{line}</p>
    </header>
  );
}

function Cap({ children }: { children: React.ReactNode }) {
  return <figcaption className="cap">{children}</figcaption>;
}

/** The trace-h drawn large with its guides: baseline, x-height, ascender, and the vertices. */
function Construction() {
  const g = WM;
  const k = 2.3;
  const W = g.lin + g.w + g.lout;
  const pts: [number, number][] = [
    [0, -g.sw / 2],
    [g.lin, -g.sw / 2],
    [g.lin, -g.a],
    [g.lin, -g.x + g.sw / 2],
    [g.lin + g.w, -g.x + g.sw / 2],
    [g.lin + g.w, -g.sw / 2],
    [W, -g.sw / 2],
  ];
  return (
    <svg className="constr t-mono" viewBox={`-96 -88 ${W + 192} 100`} width={(W + 192) * k} height={100 * k} aria-hidden>
      {[
        [0, "baseline"],
        [-g.x, "x-height"],
        [-g.a, "ascender"],
      ].map(([y, n]) => (
        <g key={n}>
          <line className="guide" x1={-96} x2={W + 96} y1={y} y2={y} />
          <text x={-96} y={(y as number) - 3}>
            {n}
          </text>
        </g>
      ))}
      <TracePath d={hPath(g)} sw={g.sw} />
      <path className="spine" d={hPath({ ...g, sw: 0 })} />
      {pts.map(([x, y], i) => (
        <rect key={i} className="node" x={x - 1.6} y={y - 1.6} width={3.2} height={3.2} />
      ))}
    </svg>
  );
}

export default function Language() {
  const [dark, setDark] = useState(true);
  const [replay, setReplay] = useState(0);
  const [draw, setDraw] = useState(0);
  const [active, setActive] = useState("Idea");

  // The active link is the last section whose heading has passed 40% of the viewport.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      let on = SECTIONS[0];
      for (const s of SECTIONS) {
        const el = document.getElementById(s.toLowerCase());
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) on = s;
      }
      setActive(on);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className={`lg ${dark ? "theme-dark" : "theme-light"}`}>
      <aside className="side">
        <Wordmark size={30} draw />
        <nav>
          {SECTIONS.map((s, i) => (
            <a key={s} href={`#${s.toLowerCase()}`} className={active === s ? "on" : ""}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {s}
            </a>
          ))}
        </nav>
        <div className="side-switches">
          <Toggle on={dark} onChange={setDark} label="Dark" />
          <span className="side-ver">Language C · Scope · v0.1</span>
        </div>
      </aside>

      <main className="main">
        {/* ---------- cover ---------- */}
        <section className="cover">
          <Grat className="cover-screen">
            <span className="corner tl" />
            <span className="corner tr" />
            <span className="corner bl" />
            <span className="corner br" />
            <div className="cover-mark" key={draw} onClick={() => setDraw((d) => d + 1)}>
              <Wordmark size={232} draw />
            </div>
            <div className="cover-read">
              <span>Every claim is a measurement.</span>
            </div>
          </Grat>
          <div className="cover-meta">
            <span>Design language C · Scope</span>
            <span>v0.1 · draft for review</span>
          </div>
        </section>

        {/* ---------- 1 idea ---------- */}
        <section className="sec">
          <Head n={1} title="Idea" line="The bench of someone who verifies chips and trains models. Quiet, exact, and every number has a trace behind it." />
          <div className="principles">
            {[
              ["Measured, not claimed", "A value, a unit and where it came from. No adjectives where a number fits."],
              ["A quiet instrument", "Graphite, thin lines, mono labels. The panel waits for you."],
              ["One trace in amber", "Amber marks the one signal on a screen that matters."],
              ["Draw, then settle", "Things arrive left to right and settle with a small overshoot."],
            ].map(([t, d], i) => (
              <div className="principle" key={t}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- 2 logo ---------- */}
        <section className="sec">
          <Head n={2} title="Logo" line="The h is one continuous signal trace: up the stem, back to x-height, across, down. A letter and a pulse." />
          <div className="grid g-3">
            <figure className="tile t-wide on-dark" onClick={() => setDraw((d) => d + 1)}>
              <span key={draw} className="tile-draw">
                <Wordmark size={136} draw />
              </span>
              <Cap>Primary · on graphite · click to redraw</Cap>
            </figure>
            <figure className="tile on-bench">
              <Wordmark size={84} />
              <Cap>On bench</Cap>
            </figure>
            <figure className="tile on-amber">
              <Wordmark size={84} tone="mono" />
              <Cap>On amber · one colour</Cap>
            </figure>
            <figure className="tile t-wide tile-flat">
              <Construction />
              <Cap>Construction · stroke = Host Grotesk stem · ascender 0.73 · x-height 0.52</Cap>
            </figure>
            <figure className="tile on-bench">
              <div className="row gap-l">
                <AppIcon size={104} bg="dark" />
                <AppIcon size={104} bg="amber" />
              </div>
              <Cap>App icon</Cap>
            </figure>
            <figure className="tile on-bench">
              <div className="row gap-l end">
                <AppIcon size={48} />
                <AppIcon size={32} />
                <AppIcon size={16} />
                <AppIcon size={16} bg="amber" />
              </div>
              <Cap>Favicon · 48 · 32 · 16</Cap>
            </figure>
            <figure className="tile on-dark">
              <div className="lockup">
                <Mark size={40} />
                <div>
                  <b>Henil Gajjar</b>
                  <span>AI/ML Software Engineer</span>
                </div>
              </div>
              <Cap>Lockup with full name</Cap>
            </figure>
            <figure className="tile t-wide on-bench">
              <div className="clear">
                <span className="clear-box">
                  <Wordmark size={88} />
                </span>
              </div>
              <Cap>Clear space = x-height on every side · minimum width 72px</Cap>
            </figure>
            <figure className="tile on-bench misuse">
              <div className="misuse-grid">
                <span>
                  <Wordmark size={36} className="mis-stretch" />
                  <em>stretch</em>
                </span>
                <span>
                  <Wordmark size={36} className="mis-glow" />
                  <em>glow</em>
                </span>
                <span>
                  <Wordmark size={36} className="mis-round" />
                  <em>reshape</em>
                </span>
                <span>
                  <Wordmark size={36} className="mis-colour" />
                  <em>recolour</em>
                </span>
              </div>
              <Cap>Don&apos;t</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 3 signal ---------- */}
        <section className="sec">
          <Head n={3} title="Signal" line="The trace is the signature. It draws only from a real number." />
          <div className="grid g-2" key={`sig${replay}`}>
            <figure className="tile on-dark sig-draw" onClick={() => setDraw((d) => d + 1)}>
              <Grat className="sig-screen">
                <span key={draw}>
                  <Mark size={150} weight={3.2} draw />
                </span>
              </Grat>
              <Cap>Draw-on · 900ms · the beam head fades as it lands</Cap>
            </figure>
            <figure className="tile tile-top">
              <div className="kit">
                {[
                  ["Before → after", "step", { kind: "step", from: 17.3, to: 44.9 }, "17.3 → 44.9%"],
                  ["n of n", "pulses", { kind: "pulses", n: 10, of: 10 }, "10 / 10"],
                  ["Time", "clock", { kind: "clock", n: 4, open: true }, "4+ years"],
                ].map(([k, n, t, v], i) => (
                  <div className="kit-row" key={n as string}>
                    <span className="kit-k">
                      <b>{k as string}</b>
                      <em>{n as string}</em>
                    </span>
                    <Spark trace={t as never} tone={i === 0 ? "accent" : "muted"} h={40} />
                    <span className="kit-v">{v as string}</span>
                  </div>
                ))}
              </div>
              <Cap>Readout kit · the kind of claim picks the trace</Cap>
            </figure>
            <figure className="tile">
              <TimingRule />
              <Cap>Timing rule · time runs right · high while it ran · a bus carries a name</Cap>
            </figure>
            <figure className="tile tile-flat">
              <Grat className="grat-spec">
                <span className="gs-lab" style={{ left: "10%" }}>
                  1 div
                </span>
                <Spark trace={{ kind: "step", from: 17.3, to: 44.9 }} tone="accent" h={130} className="gs-trace" />
              </Grat>
              <Cap>Graticule · 10 × 8 divisions · behind data, never behind body text</Cap>
            </figure>
          </div>
          <div className="dd">
            <figure className="dd-tile do">
              <svg viewBox="0 0 200 70" className="t-accent">
                <TracePath d={tracePath({ kind: "step", from: 17.3, to: 44.9 }, 200, 70, 6)} sw={2} />
              </svg>
              <Cap>
                <b>Do</b> trace a real before and after
              </Cap>
            </figure>
            <figure className="dd-tile dont">
              <svg viewBox="0 0 200 70" className="t-accent glow">
                <path className="tr" d={noise()} strokeWidth={2} />
              </svg>
              <Cap>
                <b>Don&apos;t</b> draw noise for decoration
              </Cap>
            </figure>
            <figure className="dd-tile do">
              <svg viewBox="0 0 200 70">
                <g className="t-muted">
                  <TracePath d={tracePath({ kind: "step", from: 30, to: 22 }, 200, 70, 6)} sw={1.5} />
                </g>
                <g className="t-ch2">
                  <TracePath d={tracePath({ kind: "step", from: 12, to: 18 }, 200, 70, 6)} sw={1.5} />
                </g>
                <g className="t-accent">
                  <TracePath d={tracePath({ kind: "step", from: 17.3, to: 44.9 }, 200, 70, 6)} sw={2} />
                </g>
              </svg>
              <Cap>
                <b>Do</b> one amber trace, the rest quiet
              </Cap>
            </figure>
            <figure className="dd-tile dont">
              <svg viewBox="0 0 200 70" className="t-accent glow">
                <TracePath d={tracePath({ kind: "step", from: 30, to: 22 }, 200, 70, 6)} sw={2} />
                <TracePath d={tracePath({ kind: "step", from: 12, to: 18 }, 200, 70, 6)} sw={2} />
                <TracePath d={tracePath({ kind: "step", from: 17.3, to: 44.9 }, 200, 70, 6)} sw={2} />
              </svg>
              <Cap>
                <b>Don&apos;t</b> make everything loud
              </Cap>
            </figure>
          </div>
          <div className="rules">
            <p>
              <b>Do</b> label every trace with its value and unit.
            </p>
            <p>
              <b>Do</b> draw left to right, once, when it comes into view.
            </p>
            <p>
              <b>Don&apos;t</b> add scanlines, glitches or a CRT look. This is a lab, not a film set.
            </p>
          </div>
        </section>

        {/* ---------- 4 colour ---------- */}
        <section className="sec">
          <Head n={4} title="Colour" line="Graphite does the work. Phosphor amber is spent once per screen." />
          <div className="ratio">
            <span style={{ flex: 90 }} className="r-g">
              Graphite 90
            </span>
            <span style={{ flex: 8 }} className="r-t">
              Text 8
            </span>
            <span style={{ flex: 2 }} className="r-a" title="Amber 2" />
          </div>
          <div className="ramp">
            {GRAPHITE.map(([k, v]) => (
              <div key={k} style={{ background: v, color: Number(k) >= 400 ? "#eceae4" : "#0e1015" }}>
                <b>{k}</b>
                <span>{v}</span>
              </div>
            ))}
          </div>
          <div className="ramp">
            {PHOSPHOR.map(([k, v]) => (
              <div key={k} style={{ background: v, color: Number(k) >= 700 ? "#fff8e6" : "#07080b" }} className={k === "500" ? "brand" : ""}>
                <b>{k === "500" ? "Phosphor 500" : k}</b>
                <span>{v}</span>
              </div>
            ))}
          </div>
          <div className="grid g-2">
            <figure className="tile tile-top">
              <div className="chans">
                {CHANNELS.map(([n, d, l], i) => (
                  <div key={n}>
                    <svg viewBox="0 0 120 28" preserveAspectRatio="none">
                      <path d={tracePath({ kind: "step", from: [17, 30, 12, 22][i], to: [45, 22, 18, 26][i] }, 120, 28)} stroke={dark ? d : l} fill="none" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
                    </svg>
                    <b>{n}</b>
                    <em>{dark ? d : l}</em>
                  </div>
                ))}
              </div>
              <div className="chips">
                {SIGNAL.map(([n, v]) => (
                  <div key={n}>
                    <span style={{ background: v }} />
                    <b>{n}</b>
                    <em>{v}</em>
                  </div>
                ))}
              </div>
              <Cap>Channels in order · CH1 is always the one that matters · status</Cap>
            </figure>
            <figure className="tile tile-top">
              <table className="roles">
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Dark</th>
                    <th>Bench</th>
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
              <Cap>Components use roles, never raw colours</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 5 type ---------- */}
        <section className="sec">
          <Head n={5} title="Type" line="Host Grotesk for what you read. JetBrains Mono for labels, units and readouts." />
          <div className="type">
            {[
              ["Display", "Host Grotesk 600 · 96 / 0.95 · −4%", "t-display", "Every claim is measured."],
              ["H1", "600 · 64 / 1.0 · −3.5%", "t-h1", "Seven agents, one testbench."],
              ["H2", "600 · 40 / 1.1 · −2.5%", "t-h2", "Small models, better Verilog"],
              ["H3", "500 · 24 / 1.25 · −1.5%", "t-h3", "Seven agents that write and run chip tests"],
              ["Body", "400 · 17 / 1.55", "t-body", "Built a 7-agent LangGraph system that plans, writes and runs SystemVerilog/UVM tests for RTL designs."],
              ["Readout", "JetBrains Mono 500 · 56 · tabular", "t-num", "44.9|%"],
              ["Label", "Mono 500 · 11 · +8% · caps", "t-label", "CH1 · PASS@1 · BASE → TUNED"],
              ["Code", "Mono 400 · 14", "t-code", "› ask about my work"],
            ].map(([n, spec, cls, s]) => (
              <div className="type-row" key={n}>
                <div className="type-meta">
                  <b>{n}</b>
                  <span>{spec}</span>
                </div>
                <div className={cls}>
                  {cls === "t-num" ? (
                    <>
                      {s.split("|")[0]}
                      <small>{s.split("|")[1]}</small>
                    </>
                  ) : (
                    s
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- 6 layout ---------- */}
        <section className="sec">
          <Head n={6} title="Layout" line="A 4px base, a 12-column grid, four small radii. Depth comes from levels, not shadows." />
          <div className="grid g-2">
            <figure className="tile tile-top">
              <div className="space">
                {[4, 8, 12, 16, 24, 32, 48, 64, 96].map((s) => (
                  <div key={s}>
                    <span>{s}</span>
                    <i style={{ width: s * 2.4 }} />
                  </div>
                ))}
              </div>
              <Cap>Spacing</Cap>
            </figure>
            <figure className="tile tile-top">
              <div className="cols">
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} />
                ))}
              </div>
              <div className="radii">
                {[
                  [2, "kbd · tick"],
                  [4, "tag · input"],
                  [6, "button · card"],
                  [10, "panel"],
                ].map(([r, n]) => (
                  <div key={n}>
                    <span style={{ borderRadius: Number(r) }} />
                    <em>
                      {r} · {n}
                    </em>
                  </div>
                ))}
              </div>
              <div className="elev">
                {["L0 bg", "L1 surface", "L2 raised", "L3 overlay"].map((e, i) => (
                  <span key={e} className={`lv${i}`}>
                    {e}
                  </span>
                ))}
              </div>
              <Cap>Grid · radius · levels</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 7 motion ---------- */}
        <section className="sec">
          <Head n={7} title="Motion" line="Traces draw left to right. Numbers settle like a step response. Everything else stays still." />
          <div className="grid g-3" key={replay}>
            <figure className="tile">
              <div className="m-draw">
                <Spark trace={{ kind: "step", from: 17.3, to: 44.9 }} tone="accent" h={90} />
              </div>
              <Cap>Draw · 900ms · ease (.45, 0, .2, 1)</Cap>
            </figure>
            <figure className="tile">
              <div className="m-count">
                <b>
                  <Settle to={44.9} dec={1} ms={1400} />
                  <small>%</small>
                </b>
                <svg viewBox="0 0 200 40" className="t-muted">
                  <line className="cursor" x1="0" x2="200" y1="10" y2="10" />
                  <path className="tr" strokeWidth={1.5} d={Array.from({ length: 60 }, (_, i) => `${i ? "L" : "M"}${Math.round((i / 59) * 2000) / 10} ${Math.round(360 - 260 * stepResponse((i / 59) * 9, 0.62)) / 10}`).join("")} />
                </svg>
              </div>
              <Cap>Settle · 4% overshoot · damping 0.62</Cap>
            </figure>
            <figure className="tile">
              <div className="m-fade">
                <span />
                <span />
                <span />
              </div>
              <Cap>Fade · 200ms · moves 8px at most</Cap>
            </figure>
          </div>
          <button className="replay" onClick={() => setReplay((r) => r + 1)}>
            ↻ Replay
          </button>
        </section>

        {/* ---------- 8 components ---------- */}
        <section className="sec">
          <Head n={8} title="Components" line="Everything on the site is built from these." />
          <div className="comp">
            <div className="comp-block">
              <h4>Buttons</h4>
              <div className="row wrap">
                <Button kind="primary" icon={<Arrow />} kbd="↵">
                  See the work
                </Button>
                <Button kind="solid">Get in touch</Button>
                <Button kind="secondary">Résumé</Button>
                <Button kind="ghost">GitHub</Button>
              </div>
              <div className="row wrap">
                <Button kind="secondary" size="sm">
                  Small
                </Button>
                <Button kind="secondary" size="md">
                  Medium
                </Button>
                <Button kind="secondary" size="lg">
                  Large
                </Button>
              </div>
              <h4>Switch</h4>
              <div className="row gap-l">
                <Toggle on={dark} onChange={setDark} label="Dark theme" />
              </div>
              <h4>Keys</h4>
              <div className="row wrap keys">
                <kbd>/</kbd>
                <span>ask</span>
                <kbd>G</kbd>
                <kbd>W</kbd>
                <span>work</span>
                <kbd>↵</kbd>
                <span>send</span>
              </div>
            </div>
            <div className="comp-block">
              <h4>Tags</h4>
              <div className="row wrap">
                <Tag ch={1}>Featured</Tag>
                <Tag ch={2}>Agents</Tag>
                <Tag ch={3}>Fine-tuning</Tag>
                <Tag ch={4}>Hardware</Tag>
                <Tag>LangGraph</Tag>
                <Tag tone="pass">Shipped</Tag>
                <Tag tone="wait">In review</Tag>
              </div>
              <h4>Ask</h4>
              <Ask />
              <h4>Link</h4>
              <a className="link">
                Read the case study <Arrow />
              </a>
            </div>
            <div className="comp-block comp-wide">
              <h4>Navigation</h4>
              <div className="nav-demo">
                <Nav />
              </div>
            </div>
            <div className="comp-block comp-wide">
              <h4>Readouts</h4>
              <div className="stats-demo">
                {STATS.map((s, i) => (
                  <Readout key={s.label} r={s} accent={i === 3} />
                ))}
              </div>
            </div>
            <div className="comp-block comp-wide">
              <h4>Project cards</h4>
              <div className="cards-demo">
                <WorkCard i={0} accent />
                <WorkCard i={1} />
                <WorkCard i={2} photo />
              </div>
            </div>
            <div className="comp-block comp-wide">
              <h4>Experience · timing diagram</h4>
              <Timeline />
            </div>
          </div>
        </section>

        {/* ---------- 9 templates ---------- */}
        <section className="sec">
          <Head n={9} title="Templates" line="Real sizes. Hatching is where photos and diagrams go." />
          <figure className="tpl-fig">
            <HomeTpl />
            <Cap>Home · dark · 1440 × 900</Cap>
          </figure>
          <figure className="tpl-fig">
            <WorkTpl />
            <Cap>Work index · bench · 1440 × 900</Cap>
          </figure>
          <figure className="tpl-fig">
            <CaseTpl />
            <Cap>Case study · 1440 × 900</Cap>
          </figure>
          <figure className="tpl-fig">
            <BannerTpl />
            <Cap>LinkedIn banner · 1584 × 396 · dashed circle is where the profile photo sits</Cap>
          </figure>
          <div className="grid g-2">
            <figure className="tpl-fig">
              <OgTpl />
              <Cap>Link preview · 1200 × 630</Cap>
            </figure>
            <figure className="tpl-fig">
              <SlideTpl />
              <Cap>Slide · 1920 × 1080</Cap>
            </figure>
          </div>
          <figure className="tpl-fig">
            <ResumeTpl />
            <Cap>Résumé header · Letter width · prints in one ink</Cap>
          </figure>
        </section>

        <footer className="foot">
          <Wordmark size={36} />
          <span>Design language C · Scope · v0.1</span>
        </footer>
      </main>
    </div>
  );
}

/** The timing rule as a schematic: a clock, a signal that is high while it runs, a bus that carries a name. */
function TimingRule() {
  const W = 520;
  const rows = 3;
  const clk = Array.from({ length: 10 }, (_, i) => `H${i * 52 + 13}V6H${i * 52 + 39}V26`).join("");
  return (
    <svg className="trule" viewBox={`-70 0 ${W + 70} ${rows * 56}`} aria-hidden>
      {["clock", "signal", "bus"].map((n, i) => (
        <text key={n} x={-70} y={i * 56 + 20}>
          {n}
        </text>
      ))}
      <path className="tr t-line" d={`M0 26${clk}H${W}`} />
      <path className="tr t-sig" d={`M0 82H130V62H338V82H${W}`} />
      <path className="t-bus-idle" d={`M0 128H130M338 128H${W}`} />
      <path className="t-bus" d={`M130 128L138 118H330L338 128L330 138H138Z`} />
      <text className="t-bus-n" x={152} y={132}>
        Waters
      </text>
      <line className="t-edge" x1={130} x2={130} y1={0} y2={150} />
      <line className="t-edge" x1={338} x2={338} y1={0} y2={150} />
      <text className="t-note" x={136} y={160}>
        rise
      </text>
      <text className="t-note" x={344} y={160}>
        fall
      </text>
    </svg>
  );
}

/** A made-up squiggle, only for the Don't tile. Deterministic so server and client agree. */
function noise() {
  let d = "M0 35";
  for (let i = 1; i <= 50; i++) {
    const x = i * 4;
    const y = 35 + Math.sin(i * 1.7) * 14 + Math.sin(i * 0.53) * 9 + Math.cos(i * 3.1) * 6;
    d += `L${x} ${Math.round(y * 10) / 10}`;
  }
  return d;
}
