"use client";

// Design language B, "Margin": the reference page. Idea, logo, annotation, colour, type, layout,
// motion, components, templates. The Dark switch flips every role token ("night notebook").
import { useEffect, useState } from "react";
import { AppIcon, Lockup, Mark, Wordmark } from "./Logo";
import { Ask, Arrow, Button, Nav, Stat, Tag, Timeline, Toggle, WorkCard } from "./Parts";
import { Circled, Fn, Note, PenArrow, Tick, Under, loop } from "./Pencil";
import { BannerTpl, CaseTpl, HomeTpl, OgTpl, ResumeTpl, SlideTpl, WorkTpl } from "./Templates";
import { DATA, PAPER, RED, ROLES, SIGNAL } from "./tokens";
import { STATS } from "./data";

const SECTIONS = ["Idea", "Logo", "Annotation", "Colour", "Type", "Layout", "Motion", "Components", "Templates"];

function Sec({ n, title, line, note, children }: { n: number; title: string; line: React.ReactNode; note?: string; children: React.ReactNode }) {
  return (
    <section className="sec" id={title.toLowerCase()}>
      <div className="sec-margin">
        <span className="sec-n">§ {String(n).padStart(2, "0")}</span>
        {note && (
          <Note arrow="right" seed={n * 3} delay={500} className="sec-note">
            {note}
          </Note>
        )}
      </div>
      <div className="sec-body">
        <header className="sec-head">
          <h2>{title}</h2>
          <p>{line}</p>
        </header>
        {children}
      </div>
    </section>
  );
}

function Cap({ children }: { children: React.ReactNode }) {
  return <figcaption className="cap">{children}</figcaption>;
}

export default function Language() {
  const [dark, setDark] = useState(false);
  const [replay, setReplay] = useState(0);
  const [kit, setKit] = useState(0);
  const [active, setActive] = useState("Idea");

  useEffect(() => {
    const nav = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(SECTIONS.find((s) => s.toLowerCase() === e.target.id) ?? "Idea")),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    // Pencil marks draw once, when their section is first seen.
    const seen = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("seen");
          seen.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    document.querySelectorAll(".mg-root .sec, .mg-root .cover").forEach((el) => seen.observe(el));
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.toLowerCase());
      if (el) nav.observe(el);
    });
    return () => {
      nav.disconnect();
      seen.disconnect();
    };
  }, []);

  return (
    <div className={`lg ${dark ? "theme-dark" : "theme-light"}`}>
      <aside className="side live">
        <Lockup size={21} />
        <div className="side-label">
          <span>Design language B</span>
          <span>Margin · v0.1</span>
        </div>
        <nav>
          {SECTIONS.map((s, i) => (
            <a key={s} href={`#${s.toLowerCase()}`} className={active === s ? "on" : ""}>
              <span className="side-n">
                {String(i + 1).padStart(2, "0")}
                {active === s && (
                  <svg className="side-loop" viewBox="0 0 40 26" aria-hidden>
                    <path className="pen" pathLength={1} d={loop(20, 13, 15, 9.5, { seed: i + 2 })} />
                  </svg>
                )}
              </span>
              <span className="side-t">{s}</span>
            </a>
          ))}
        </nav>
        <div className="side-switches">
          <Toggle on={dark} onChange={setDark} label="Dark" />
        </div>
      </aside>

      <main className="main">
        {/* ---------- cover ---------- */}
        <section className="cover">
          <div className="cover-meta">
            <span>Design language B — Margin</span>
            <span>v0.1 · draft for review</span>
          </div>
          <div className="cover-body">
            <div className="cover-margin">
              <Note arrow="right" seed={3} delay={1500} className="sec-note">
                the whole idea
              </Note>
            </div>
            <div>
              <Mark size={168} seed={1} className="cover-mark" />
              <Wordmark size={148} className="cover-wm" />
              <p className="cover-line">
                Show your <Under seed={4} delay={900} double>working.</Under>
              </p>
            </div>
          </div>
          <div className="cover-meta cover-foot">
            <span>Paper · ink · one red pencil</span>
            <span>Instrument Serif · Instrument Sans · JetBrains Mono</span>
          </div>
        </section>

        {/* ---------- 1 idea ---------- */}
        <Sec n={1} title="Idea" line="A page of working, not a pitch. The red pencil marks what's worth checking." note="read this first">
          <figure className="tile specimen">
            <div className="spec-k">
              <span className="label">Verilog Coder · pass@1</span>
              <div className="spec-num">
                <span>17.3%</span>
                <span className="spec-arrow">→</span>
                <b>
                  <Circled seed={11} delay={300}>
                    44.9%
                  </Circled>
                  <Fn n={1} />
                </b>
              </div>
              <Note arrow="up" seed={12} delay={1100} className="spec-note">
                beat a 9× larger base model
              </Note>
            </div>
            <p className="spec-src">
              <sup>1</sup> VerilogEval, after 19 fine-tuning runs on 131K cleaned modules.
            </p>
            <Cap>Worked example · a claim, its number, its source</Cap>
          </figure>
          <ol className="principles">
            {[
              ["Show your working", "Every claim comes with the number and where it came from."],
              ["Paper first", "Ink on paper, hairlines, almost no shadow. Quiet enough to read."],
              ["One red pencil", "Red marks what matters: a circle, an underline, a note. Never decoration."],
              ["Still page, live margin", "The text sits still. Only the pencil moves, and only once."],
            ].map(([t, d], i) => (
              <li className="principle" key={t}>
                <span>Rule {i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </Sec>

        {/* ---------- 2 logo ---------- */}
        <Sec n={2} title="Logo" line="Hg, circled once in red pencil. The loop you draw around the answer." note="one stroke, never closed">
          <div className="grid g-3">
            <figure className="tile t-wide on-paper">
              <Lockup size={60} />
              <Cap>Primary · on paper</Cap>
            </figure>
            <figure className="tile on-ink">
              <Lockup size={34} />
              <Cap>On ink</Cap>
            </figure>
            <figure className="tile on-red">
              <Lockup size={34} />
              <Cap>On red · the loop turns paper</Cap>
            </figure>
            <figure className="tile t-wide on-paper construct">
              <div className="construct-art">
                <svg viewBox="0 0 100 100" className="construct-guide" aria-hidden>
                  <ellipse cx="50" cy="53" rx="43" ry="34" transform="rotate(-5.2 50 53)" />
                  <line x1="50" y1="8" x2="50" y2="98" />
                  <line x1="2" y1="53" x2="98" y2="53" />
                </svg>
                <Mark size={230} seed={4} />
                <span className="c-pin c-start">
                  <i>start</i>
                </span>
                <span className="c-pin c-end">
                  <i>end, 47° on</i>
                </span>
              </div>
              <ul className="construct-spec">
                <li>
                  <b>One stroke</b> counter-clockwise from the upper right
                </li>
                <li>
                  <b>Overshoot</b> 47°, finishing outside the start
                </li>
                <li>
                  <b>Tilt</b> −5°, the way a right hand circles
                </li>
                <li>
                  <b>Line</b> 1.3–4px, round caps
                </li>
                <li>
                  <b>Hg</b> H upright, g italic. Also mercury, no. 80
                </li>
              </ul>
              <Cap>Construction</Cap>
            </figure>
            <figure className="tile on-paper">
              <div className="row gap-l">
                <AppIcon size={104} bg="paper" />
                <AppIcon size={104} bg="ink" />
              </div>
              <Cap>App icon</Cap>
            </figure>
            <figure className="tile on-paper">
              <div className="row gap-l end">
                <AppIcon size={48} bg="red" />
                <AppIcon size={32} bg="ink" />
                <AppIcon size={16} bg="paper" />
                <AppIcon size={16} bg="ink" />
              </div>
              <Cap>Favicon · 48 · 32 · 16</Cap>
            </figure>
            <figure className="tile on-paper">
              <Lockup size={30} sub="AI/ML Software Engineer" />
              <Cap>Lockup with role</Cap>
            </figure>
            <figure className="tile t-wide on-paper">
              <div className="clear">
                <span className="clear-box">
                  <Lockup size={40} />
                  <i className="clear-h" />
                  <i className="clear-h r" />
                </span>
              </div>
              <Cap>Clear space = the height of the H on every side</Cap>
            </figure>
            <figure className="tile on-paper">
              <div className="mins">
                <div>
                  <Mark size={16} />
                  <em>16px</em>
                </div>
                <div>
                  <Lockup size={11} />
                  <em>120px</em>
                </div>
              </div>
              <Cap>Smallest sizes</Cap>
            </figure>
          </div>
        </Sec>

        {/* ---------- 3 annotation ---------- */}
        <Sec n={3} title="Annotation" line="Four marks, one pencil. They're the only playful thing in the system, so they have to earn it." note="the signature">
          <div className="grid g-2 kit" key={kit}>
            <figure className="tile kit-tile">
              <p className="kit-demo">
                SAP migration: 50h to <Circled seed={13}>11h</Circled>
              </p>
              <Cap>Circle · the one number that matters</Cap>
            </figure>
            <figure className="tile kit-tile">
              <p className="kit-demo">
                Every test plan <Under seed={17}>cites its source.</Under>
              </p>
              <Cap>Underline · the phrase to remember. Double for a result</Cap>
            </figure>
            <figure className="tile kit-tile">
              <p className="kit-demo kit-note">
                <span>10/10 bugs caught</span>
                <Note arrow="left" seed={23} delay={200}>
                  mutation tested
                </Note>
              </p>
              <Cap>Margin note · under five words, lower case, no full stop</Cap>
            </figure>
            <figure className="tile kit-tile">
              <div className="kit-marks">
                <div>
                  <PenArrow seed={29} />
                  <span>Arrow</span>
                </div>
                <div>
                  <Tick size={30} seed={31} delay={200} />
                  <span>Tick</span>
                </div>
                <div>
                  <span className="kit-fn">
                    44.9%<Fn n={1} />
                  </span>
                  <span>Footnote</span>
                </div>
              </div>
              <Cap>Arrow, tick, footnote · connect, confirm, cite</Cap>
            </figure>
            <figure className="tile kit-tile kit-dont">
              <p className="kit-demo">
                <Circled seed={41}>Seven</Circled> <Under seed={42}>agents</Under> that <Circled seed={43}>write</Circled> and <Under seed={44}>run</Under> tests
              </p>
              <span className="kit-x">Don&apos;t</span>
              <Cap>Four marks fight and none of them wins</Cap>
            </figure>
            <figure className="tile kit-tile kit-spec">
              <dl>
                <div>
                  <dt>Colour</dt>
                  <dd>Red 500 on paper, Red 400 at night</dd>
                </div>
                <div>
                  <dt>Line</dt>
                  <dd>1.3–4px, round caps, never filled</dd>
                </div>
                <div>
                  <dt>Draw</dt>
                  <dd>700ms, once, when it scrolls into view</dd>
                </div>
                <div>
                  <dt>Note</dt>
                  <dd>Instrument Serif italic, 0.9× body</dd>
                </div>
              </dl>
              <Cap>Spec</Cap>
            </figure>
          </div>
          <div className="rules">
            <p>
              <b>Do</b> one circle per view, on the number you want remembered.
            </p>
            <p>
              <b>Do</b> point notes at evidence: a figure, a source, a test.
            </p>
            <p>
              <b>Don&apos;t</b> mark headings, logos or decoration. Red is never just colour.
            </p>
          </div>
          <button className="replay" onClick={() => setKit((r) => r + 1)}>
            Draw again
          </button>
        </Sec>

        {/* ---------- 4 colour ---------- */}
        <Sec n={4} title="Colour" line="Paper and graphite do the work. Red pencil only marks." note="red is earned">
          <div className="ratio">
            <span style={{ flex: 86 }} className="r-paper">
              Paper 86
            </span>
            <span style={{ flex: 10 }} className="r-ink">
              Ink 10
            </span>
            <span style={{ flex: 4 }} className="r-red" title="Red pencil 4" />
          </div>
          <div className="ramp ramp-13">
            {PAPER.map(([k, v]) => (
              <div key={k} style={{ background: v, color: Number(k) >= 500 ? "#f3efe6" : "#1b1916" }} className={k === "50" || k === "900" ? "brand" : ""}>
                <b>{k === "50" ? "Paper" : k === "900" ? "Ink" : k}</b>
                <span>{v}</span>
              </div>
            ))}
          </div>
          <div className="ramp">
            {RED.map(([k, v]) => (
              <div key={k} style={{ background: v, color: Number(k) >= 400 ? "#fbf9f4" : "#1b1916" }} className={k === "500" ? "brand" : ""}>
                <b>{k === "500" ? "Red pencil" : `Red ${k}`}</b>
                <span>{v}</span>
              </div>
            ))}
          </div>
          <div className="grid g-2">
            <figure className="tile tile-top">
              <div className="chips">
                {SIGNAL.map(([n, v]) => (
                  <div key={n}>
                    <span style={{ background: v }} />
                    <b>{n}</b>
                    <em>{v}</em>
                  </div>
                ))}
              </div>
              <div className="databar">
                {[38, 26, 20, 16].map((w, i) => (
                  <span key={i} style={{ flex: w, background: DATA[i] }} />
                ))}
              </div>
              <Cap>Signal · chart series in order</Cap>
            </figure>
            <figure className="tile tile-top">
              <table className="roles">
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Paper</th>
                    <th>Night</th>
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
              <Cap>Components use roles, never raw colours</Cap>
            </figure>
          </div>
        </Sec>

        {/* ---------- 5 type ---------- */}
        <Sec n={5} title="Type" line="A serif for what you say, a sans for what you read, mono for what you can check." note="three voices">
          <div className="type">
            {[
              ["Display", "Serif 112 / 0.92 · −2%", "t-display", "Show your working."],
              ["H1", "Serif 72 / 1.0 · −1.5%", "t-h1", "Results you can check."],
              ["H2", "Serif 44 / 1.05", "t-h2", "Seven agents that write and run chip tests"],
              ["H3", "Sans 600 21 / 1.3", "t-h3", "Hybrid RAG over the spec sheets"],
              ["Body", "Sans 17 / 1.6", "t-body", "Built a 7-agent LangGraph system that plans, writes and runs SystemVerilog/UVM tests for RTL designs."],
              ["Number", "Mono 52 · tabular", "t-num", "17.3% → 44.9%"],
              ["Label", "Mono 11 · +8% · caps", "t-label", "Agents · Fine-tuning · AI for hardware"],
              ["Note", "Serif italic 20 · red", "t-note", "beat a 9× larger base model"],
            ].map(([n, spec, cls, s]) => (
              <div className="type-row" key={n}>
                <div className="type-meta">
                  <b>{n}</b>
                  <span>{spec}</span>
                </div>
                <div className={cls}>{s}</div>
              </div>
            ))}
          </div>
        </Sec>

        {/* ---------- 6 layout ---------- */}
        <Sec n={6} title="Layout" line="A text column and a margin. Hairlines instead of boxes. Corners barely rounded." note="notes live here">
          <div className="grid g-2">
            <figure className="tile tile-top">
              <div className="pagegrid">
                <div className="pg-margin">
                  <span>margin</span>
                  <i />
                  <i />
                </div>
                <div className="pg-cols">
                  {Array.from({ length: 8 }, (_, i) => (
                    <span key={i} />
                  ))}
                </div>
              </div>
              <Cap>Margin 2 · text 8 · red rule between</Cap>
            </figure>
            <figure className="tile tile-top">
              <div className="space">
                {[4, 8, 12, 16, 24, 32, 48, 64, 96].map((s) => (
                  <div key={s}>
                    <span>{s}</span>
                    <i style={{ width: s * 2.6 }} />
                  </div>
                ))}
              </div>
              <Cap>Spacing · 4px base</Cap>
            </figure>
            <figure className="tile tile-top">
              <div className="radii">
                {[
                  [0, "page"],
                  [2, "tag"],
                  [4, "card"],
                ].map(([r, n]) => (
                  <div key={n}>
                    <span style={{ borderRadius: Number(r) * 4 }} />
                    <em>
                      {r}px · {n}
                    </em>
                  </div>
                ))}
              </div>
              <div className="row radii-real">
                <Button kind="primary" size="sm">
                  Button
                </Button>
                <Tag>Tag</Tag>
                <span className="radii-card">Card</span>
              </div>
              <Cap>Radius · drawn at 4×, then real size</Cap>
            </figure>
            <figure className="tile tile-top">
              <div className="rulers">
                <div>
                  <i className="ru-hair" />
                  <span>Hairline · 1px rule · default</span>
                </div>
                <div>
                  <i className="ru-ink" />
                  <span>Ink · 1.5px text · tables</span>
                </div>
                <div>
                  <i className="ru-double" />
                  <span>Double · totals, ledger ends</span>
                </div>
                <div>
                  <i className="ru-dash" />
                  <span>Dashed · guides, safe areas</span>
                </div>
                <div>
                  <span className="ru-lift">Lift</span>
                  <span>The one shadow, for menus that float</span>
                </div>
              </div>
              <Cap>Rules instead of shadows</Cap>
            </figure>
          </div>
        </Sec>

        {/* ---------- 7 motion ---------- */}
        <Sec n={7} title="Motion" line="The page settles. The pencil draws. Nothing else moves." note="text first, then marks">
          <div className="grid g-2" key={replay}>
            <figure className="tile">
              <div className="m-settle">
                <span />
                <span />
                <span />
              </div>
              <Cap>Settle · 480ms · ease-out, 6px up</Cap>
            </figure>
            <figure className="tile">
              <div className="m-draw">
                <svg viewBox="0 0 200 120" aria-hidden>
                  <path className="pen" pathLength={1} d={loop(100, 60, 80, 42, { seed: 9 })} />
                </svg>
                <b>11h</b>
              </div>
              <Cap>Draw · 700ms · slow in, quick out, once</Cap>
            </figure>
            <figure className="tile">
              <div className="m-count">
                <CountUp to={44.9} />
              </div>
              <Cap>Count · numbers arrive, then get marked</Cap>
            </figure>
            <figure className="tile tile-top">
              <div className="m-order">
                {[
                  ["Text", 0, 480],
                  ["Figures", 120, 600],
                  ["Circle", 600, 700],
                  ["Note", 900, 600],
                ].map(([n, s, d]) => (
                  <div key={n as string}>
                    <span>{n}</span>
                    <div>
                      <i style={{ left: `${(Number(s) / 1600) * 100}%`, width: `${(Number(d) / 1600) * 100}%` }} className={Number(s) >= 600 ? "red" : ""} />
                    </div>
                  </div>
                ))}
                <div className="m-scale">
                  <span />
                  <div>
                    <em>0</em>
                    <em>400</em>
                    <em>800</em>
                    <em>1200</em>
                    <em>1600ms</em>
                  </div>
                </div>
              </div>
              <Cap>Order · ink settles, then the pencil</Cap>
            </figure>
          </div>
          <button className="replay" onClick={() => setReplay((r) => r + 1)}>
            Replay
          </button>
        </Sec>

        {/* ---------- 8 components ---------- */}
        <Sec n={8} title="Components" line="Everything on the site is built from these." note="ink, paper, pencil">
          <div className="comp">
            <div className="comp-block">
              <h4>Buttons</h4>
              <div className="row wrap">
                <Button kind="primary" icon={<Arrow />}>
                  See the work
                </Button>
                <Button kind="secondary">Résumé</Button>
                <Button kind="link">GitHub</Button>
              </div>
              <div className="row wrap">
                <Button kind="primary" hover icon={<Arrow />}>
                  Hover
                </Button>
                <Button kind="secondary" hover>
                  Hover
                </Button>
                <Button kind="link" hover>
                  Hover
                </Button>
              </div>
              <div className="row wrap">
                <Button kind="primary" size="sm">
                  Small
                </Button>
                <Button kind="primary" size="md">
                  Medium
                </Button>
                <Button kind="primary" size="lg">
                  Large
                </Button>
              </div>
            </div>
            <div className="comp-block">
              <h4>Labels</h4>
              <div className="row wrap">
                <Tag>LangGraph</Tag>
                <Tag>MCP</Tag>
                <Tag tone="key">Featured</Tag>
                <Tag tone="done">Shipped</Tag>
                <Tag tone="open">Under review</Tag>
              </div>
              <h4>Ask</h4>
              <Ask />
              <h4>Switch</h4>
              <Toggle on={dark} onChange={setDark} label="Dark theme" />
            </div>
            <div className="comp-block comp-wide">
              <h4>Navigation</h4>
              <div className="nav-demo">
                <Nav />
              </div>
            </div>
            <div className="comp-block comp-wide">
              <h4>Figures</h4>
              <div className="stats-demo">
                {STATS.slice(1).map((s, i) => (
                  <Stat key={s.label} n={i + 1} value={s.value} label={s.label} mark={i === 1} fn={i + 1} />
                ))}
              </div>
              <ol className="fns">
                {STATS.slice(1).map((s, i) => (
                  <li key={s.label}>
                    <sup>{i + 1}</sup> {s.src}
                  </li>
                ))}
              </ol>
            </div>
            <div className="comp-block comp-wide">
              <h4>Project cards</h4>
              <div className="cards-demo">
                <WorkCard i={0} />
                <WorkCard i={1} />
                <WorkCard i={2} photo={false} />
              </div>
            </div>
            <div className="comp-block comp-wide">
              <h4>Experience</h4>
              <Timeline />
            </div>
          </div>
        </Sec>

        {/* ---------- 9 templates ---------- */}
        <Sec n={9} title="Templates" line="Real sizes. Pencil hatching is where photos and diagrams go." note="all at real size">
          <figure className="tpl-fig">
            <HomeTpl />
            <Cap>Home · 1440 × 900</Cap>
          </figure>
          <figure className="tpl-fig">
            <WorkTpl />
            <Cap>Work index · 1440 × 900</Cap>
          </figure>
          <figure className="tpl-fig">
            <CaseTpl />
            <Cap>Case study, night · 1440 × 900</Cap>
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
            <Cap>Résumé header · Letter width</Cap>
          </figure>
        </Sec>

        <footer className="foot live">
          <Lockup size={26} />
          <span>Design language B · Margin · v0.1</span>
        </footer>
      </main>
    </div>
  );
}

function CountUp({ to }: { to: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const loopFn = (now: number) => {
      const k = Math.min(1, (now - t0) / 1200);
      setV(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(loopFn);
    };
    raf = requestAnimationFrame(loopFn);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return (
    <>
      <b>
        {v >= to ? (
          <Circled seed={15}>{v.toFixed(1)}%</Circled>
        ) : (
          `${v.toFixed(1)}%`
        )}
      </b>
      <span className="m-count-l">pass@1</span>
    </>
  );
}
