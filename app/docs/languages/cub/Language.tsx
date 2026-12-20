"use client";

// Design language D, "Cub": serious work, friendly face. One reference page: idea, logo, mascot,
// colour, type, layout, motion, components, templates. The theme switch flips every token.
import { useEffect, useState } from "react";
import Gir, { GIR, type Mood } from "./Gir";
import { AppIcon, Lockup, Mark, Rosette, Sticker, Wordmark } from "./Logo";
import { Ask, Arrow, Button, Empty, Loading, Nav, Stat, Tag, Timeline, Toggle, WorkCard } from "./Parts";
import { BannerTpl, CaseTpl, HomeTpl, OgTpl, ResumeTpl, SlideTpl, WorkTpl } from "./Templates";
import { CONTRAST, CREAM, DATA, MARIGOLD, ROLES, SAGE, SIGNAL, TOMATO } from "./tokens";

const SECTIONS = ["Idea", "Logo", "Mascot", "Colour", "Type", "Layout", "Motion", "Components", "Templates"];
const MOODS: Mood[] = ["idle", "focus", "think", "happy", "surprised", "sleep"];
const MOOD_NOTE: Record<Mood, string> = { idle: "waiting", focus: "listening", think: "working", happy: "done", surprised: "found something", sleep: "offline" };
type Stage = "page" | "cream" | "cocoa" | "marigold";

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

function Ramp({ name, steps, brand, dark }: { name: string; steps: readonly (readonly [string, string])[]; brand: string; dark: number }) {
  return (
    <div className="ramp">
      {steps.map(([k, v]) => (
        <div key={k} style={{ background: v, color: Number(k) >= dark ? "#fbf4e8" : "#2b1d14" }} className={k === brand ? "brand" : ""}>
          <b>
            {name} {k}
          </b>
          <span>{v}</span>
        </div>
      ))}
    </div>
  );
}

export default function Language() {
  const [dark, setDark] = useState(false);
  const [mood, setMood] = useState<Mood>("idle");
  const [stage, setStage] = useState<Stage>("page");
  const [replay, setReplay] = useState(0);
  const [active, setActive] = useState("Idea");

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(SECTIONS.find((s) => s.toLowerCase() === e.target.id) ?? "Idea")),
      { rootMargin: "-40% 0px -55% 0px" },
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.toLowerCase());
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <div className={`lg ${dark ? "theme-dark" : "theme-light"}`}>
      <aside className="side">
        <Lockup size={30} />
        <nav>
          {SECTIONS.map((s, i) => (
            <a key={s} href={`#${s.toLowerCase()}`} className={active === s ? "on" : ""}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {s}
            </a>
          ))}
        </nav>
        <div className="side-switches">
          <Toggle on={dark} onChange={setDark} label="Cocoa night" />
        </div>
      </aside>

      <main className="main">
        {/* ---------- cover ---------- */}
        <section className="cover">
          <div className="cover-art">
            <div className="cover-mark">
              <Gir size={250} shadow />
              <Wordmark size={210} />
              <span className="cover-sticker">
                <Sticker value="10/10" label="bugs caught" size={132} tilt={12} />
              </span>
            </div>
          </div>
          <p className="cover-line">Serious work, friendly face.</p>
          <div className="cover-meta">
            <span>Design language D · Cub</span>
            <span>v0.1 · draft for review</span>
          </div>
        </section>

        {/* ---------- 1 idea ---------- */}
        <section className="sec">
          <Head n={1} title="Idea" line="The work is hard and technical. The way in should feel warm." />
          <div className="principles">
            {[
              ["Warm first", "Cream, cocoa and marigold. Every neutral has a little brown in it."],
              ["Press me", "Anything you can use looks pressable, and gives when you press it."],
              ["Number stickers", "The result I'm proudest of on a screen gets the rosette. One per screen."],
              ["Gir has a job", "Gir is my agent's face. It listens, works and answers. It never decorates."],
            ].map(([t, d], i) => (
              <div className="principle" key={t}>
                <span>{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- 2 logo ---------- */}
        <section className="sec">
          <Head n={2} title="Logo" line="Gir's face and a soft serif wordmark. The i wears Gir's mane." />
          <div className="grid g-3">
            <figure className="tile t-wide on-cream">
              <Lockup size={112} />
              <Cap>Primary · on cream</Cap>
            </figure>
            <figure className="tile on-cocoa">
              <Lockup size={58} />
              <Cap>On cocoa</Cap>
            </figure>
            <figure className="tile on-marigold">
              <Lockup size={58} tittle={GIR.ink} />
              <Cap>On marigold · tittle turns cocoa</Cap>
            </figure>
            <figure className="tile on-cream">
              <div className="row gap-l">
                <AppIcon size={104} bg="cream" />
                <AppIcon size={104} bg="cocoa" />
              </div>
              <Cap>App icon</Cap>
            </figure>
            <figure className="tile on-cream">
              <div className="row gap-l end">
                <AppIcon size={48} bg="cocoa" />
                <AppIcon size={32} bg="cocoa" />
                <AppIcon size={16} bg="marigold" glyph="h" />
              </div>
              <Cap>Favicon · 48 · 32 · 16</Cap>
            </figure>
            <figure className="tile t-wide on-cream choice">
              <div className="choice-col">
                <div className="row gap-l end">
                  <Mark size={88} />
                  <Mark size={44} />
                  <Mark size={22} />
                </div>
                <b>Gir · the mark</b>
              </div>
              <div className="choice-col">
                <div className="row gap-l end">
                  <AppIcon size={80} bg="marigold" glyph="h" />
                  <AppIcon size={40} bg="marigold" glyph="h" />
                  <AppIcon size={20} bg="marigold" glyph="h" />
                </div>
                <b>h · below 24px</b>
              </div>
              <Cap>Gir wins: a face sticks. Under 24px it blurs, so the h steps in.</Cap>
            </figure>
            <figure className="tile on-cream">
              <div className="lockup">
                <Mark size={58} />
                <div>
                  <b>Henil Gajjar</b>
                  <span>AI/ML Software Engineer</span>
                </div>
              </div>
              <Cap>Lockup with full name</Cap>
            </figure>
            <figure className="tile t-wide on-cream">
              <div className="clear">
                <span className="clear-box">
                  <Lockup size={72} />
                </span>
              </div>
              <Cap>Clear space = one ear on every side · minimum width 96px</Cap>
            </figure>
            <figure className="tile on-cream">
              <div className="tittle-zoom">
                <span className="tz-i">ı</span>
                <Rosette size={64} className="tz-r" />
              </div>
              <Cap>The tittle is a 12-bump rosette</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 3 mascot ---------- */}
        <section className="sec">
          <Head n={3} title="Mascot" line="Gir, a lion cub. Named after the Gir forest in Gujarat, the only place Asiatic lions live in the wild. I'm from Gujarat." />
          <div className="mascot">
            <figure className={`tile mascot-stage stage-${stage}`}>
              <Gir size={280} mood={mood} shadow />
              <div className="mascot-ctrl">
                <div className="seg">
                  {MOODS.map((m) => (
                    <button key={m} className={m === mood ? "on" : ""} onClick={() => setMood(m)}>
                      {m}
                    </button>
                  ))}
                </div>
                <div className="seg">
                  {(["page", "cream", "cocoa", "marigold"] as Stage[]).map((t) => (
                    <button key={t} className={t === stage ? "on" : ""} onClick={() => setStage(t)}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <Cap>Move the pointer · click Gir</Cap>
            </figure>
            <div className="moods">
              {MOODS.map((m) => (
                <figure className="tile mood" key={m}>
                  <Gir size={104} mood={m} live={m === "idle"} />
                  <Cap>
                    {m} <em>{MOOD_NOTE[m]}</em>
                  </Cap>
                </figure>
              ))}
            </div>
          </div>
          <div className="grid g-3 mascot-more">
            <figure className="tile on-cream build">
              <Construction />
              <Cap>Built from circles · 12-bump mane</Cap>
            </figure>
            <figure className="tile tile-top where">
              <h4>Where Gir lives</h4>
              <ul>
                <li className="yes">Home hero and the Ask field</li>
                <li className="yes">Empty and loading states</li>
                <li className="yes">Banner and link previews</li>
                <li className="no">Case studies, slides, résumé</li>
              </ul>
              <Cap>One Gir per screen</Cap>
            </figure>
            <figure className="tile tile-top where">
              <h4>Rules</h4>
              <ul>
                <li className="yes">React to the visitor: look, listen, work, answer</li>
                <li className="yes">Sit near the thing it reacts to</li>
                <li className="no">No limbs, props, outfits or speech bubbles</li>
                <li className="no">Never recoloured</li>
              </ul>
              <Cap>Face only, always the same palette</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 4 colour ---------- */}
        <section className="sec">
          <Head n={4} title="Colour" line="Cream and cocoa do the work. Marigold is the warm spot. Tomato and sage are rare." />
          <div className="ratio">
            <span style={{ flex: 76 }} className="r-cream">
              Cream 76
            </span>
            <span style={{ flex: 14 }} className="r-cocoa">
              Cocoa 14
            </span>
            <span style={{ flex: 7 }} className="r-marigold">
              Marigold 7
            </span>
            <span style={{ flex: 1.5 }} className="r-tomato" title="Tomato" />
            <span style={{ flex: 1.5 }} className="r-sage" title="Sage" />
          </div>
          <Ramp name="Cream" steps={CREAM} brand="25" dark={500} />
          <Ramp name="Marigold" steps={MARIGOLD} brand="400" dark={700} />
          <div className="ramp-pair">
            <Ramp name="Tomato" steps={TOMATO} brand="400" dark={600} />
            <Ramp name="Sage" steps={SAGE} brand="300" dark={600} />
          </div>
          <div className="grid g-3">
            <figure className="tile tile-top">
              <div className="chips">
                {SIGNAL.map(([n, v, k]) => (
                  <div key={n}>
                    <span style={{ background: v }} />
                    <b>{n}</b>
                    <em>{k}</em>
                  </div>
                ))}
              </div>
              <div className="databar">
                {[38, 26, 20, 16].map((w, i) => (
                  <span key={i} style={{ flex: w, background: DATA[i] }} />
                ))}
              </div>
              <div className="minichart">
                {[
                  ["base", 17.3, "var(--border-2)"],
                  ["tuned", 44.9, "var(--accent)"],
                ].map(([n, v, c]) => (
                  <div key={n as string}>
                    <span>{n}</span>
                    <i style={{ width: `${(Number(v) / 50) * 100}%`, background: c as string }}>{v}%</i>
                  </div>
                ))}
                <em>Verilog Coder · pass@1</em>
              </div>
              <Cap>Signal · data series in order</Cap>
            </figure>
            <figure className="tile tile-top">
              <table className="roles">
                <thead>
                  <tr>
                    <th>Role</th>
                    <th>Light</th>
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
            <figure className="tile tile-top">
              <div className="contrast">
                {CONTRAST.map(([n, fg, bg, r]) => (
                  <div key={n} className={Number(r) < 4.5 ? "fail" : ""}>
                    <span style={{ background: bg, color: fg }}>Aa</span>
                    <b>{n}</b>
                    <em>{r}:1</em>
                  </div>
                ))}
              </div>
              <Cap>Marigold is a fill, never text on cream</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 5 type ---------- */}
        <section className="sec">
          <Head n={5} title="Type" line="Fraunces, soft, for headlines and big numbers. Onest for reading. DM Mono for labels." />
          <div className="type">
            {[
              ["Display", "Fraunces 600 · 104 / 0.95 · SOFT 100 · WONK 1", "t-display", "Friendly face."],
              ["H1", "Fraunces 600 · 64 / 1.0", "t-h1", "Serious work."],
              ["H2", "Fraunces 600 · 40 / 1.1", "t-h2", "Seven agents that test chips"],
              ["H3", "Onest 650 · 22 / 1.3", "t-h3", "Small models that write better Verilog than big ones"],
              ["Body", "Onest 400 · 17 / 1.6", "t-body", "Built a 7-agent LangGraph system that plans, writes and runs SystemVerilog/UVM tests for RTL designs."],
              ["Small", "Onest 400 · 14 / 1.5", "t-small", "Retrieves cited passages from spec sheets via hybrid RAG."],
              ["Number", "Fraunces 600 · 64 · lining", "t-num", "17.3% → 44.9%"],
              ["Label", "DM Mono 500 · 12 · +6%", "t-label", "AGENTS · FINE-TUNING · AI FOR HARDWARE"],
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
        </section>

        {/* ---------- 6 layout ---------- */}
        <section className="sec">
          <Head n={6} title="Layout" line="A 4px base, 12 columns, big round corners, solid edges instead of blur." />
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
              <Cap>Spacing · 4px base</Cap>
            </figure>
            <figure className="tile tile-top">
              <div className="radii">
                {[
                  ["999", "tag"],
                  ["14", "button"],
                  ["22", "card"],
                  ["28", "panel"],
                  ["26%", "icon"],
                ].map(([r, n]) => (
                  <div key={n}>
                    <span style={{ borderRadius: r === "999" ? 999 : r.endsWith("%") ? r : Number(r) }} />
                    <em>
                      {n} {r === "999" ? "pill" : r}
                    </em>
                  </div>
                ))}
              </div>
              <div className="elev">
                {[
                  ["e1", "2"],
                  ["e2", "4"],
                  ["e3", "6"],
                  ["pressed", "1"],
                ].map(([e, px]) => (
                  <span key={e} className={e}>
                    <b>{e}</b>
                    {px}px edge
                  </span>
                ))}
              </div>
              <div className="cols">
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} />
                ))}
              </div>
              <Cap>Radius · edges, not shadows · 12 columns</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 7 motion ---------- */}
        <section className="sec">
          <Head n={7} title="Motion" line="Controls spring. Content settles." />
          <div className="grid g-3" key={replay}>
            <figure className="tile">
              <div className="m-press">
                <Button kind="primary" size="lg" icon={<Arrow />}>
                  See the work
                </Button>
              </div>
              <Cap>Press · 80ms down, spring back</Cap>
            </figure>
            <figure className="tile">
              <div className="m-hop">
                <Gir size={130} shadow live={false} className="gir-hop-loop" />
              </div>
              <Cap>Hop · spring (.34, 1.56, .64, 1)</Cap>
            </figure>
            <figure className="tile">
              <div className="m-count">
                <CountUp to={44.9} />
              </div>
              <Cap>Settle · 420ms ease-out, numbers count</Cap>
            </figure>
          </div>
          <button className="replay" onClick={() => setReplay((r) => r + 1)}>
            Replay
          </button>
        </section>

        {/* ---------- 8 components ---------- */}
        <section className="sec">
          <Head n={8} title="Components" line="Everything on the site is built from these." />
          <div className="comp">
            <div className="comp-block">
              <h4>Buttons</h4>
              <div className="row wrap gap-m">
                <Button kind="primary" icon={<Arrow />}>
                  See the work
                </Button>
                <Button kind="ink">Get in touch</Button>
                <Button kind="secondary">Résumé</Button>
                <Button kind="ghost">GitHub</Button>
              </div>
              <div className="row wrap gap-m">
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
              <h4>Tags</h4>
              <div className="row wrap">
                <Tag>LangGraph</Tag>
                <Tag>MCP</Tag>
                <Tag tone="accent">Featured</Tag>
                <Tag tone="live">Shipped</Tag>
                <Tag tone="wait">Under review</Tag>
              </div>
              <h4>Switch</h4>
              <Toggle on={dark} onChange={setDark} label="Cocoa night" />
            </div>
            <div className="comp-block">
              <h4>Ask</h4>
              <Ask />
              <h4>Stickers</h4>
              <div className="row gap-l">
                <Sticker value="10/10" size={92} tilt={-8} />
                <Sticker value="44.9%" size={92} tilt={6} />
                <Sticker value="+40%" size={92} tilt={-4} fill="#9db89a" />
              </div>
            </div>
            <div className="comp-block comp-wide">
              <h4>Navigation</h4>
              <div className="nav-demo">
                <Nav />
              </div>
            </div>
            <div className="comp-block comp-wide">
              <h4>Stats</h4>
              <div className="stats-demo">
                <Stat value="50h→11h" label="SAP migration, with agents" />
                <Stat value="10/10" label="planted bugs caught" big />
                <Stat value="44.9%" label="pass@1, from 17.3%" />
              </div>
            </div>
            <div className="comp-block comp-wide">
              <h4>Project cards</h4>
              <div className="cards-demo">
                <WorkCard i={0} />
                <WorkCard i={1} />
                <WorkCard i={2} photo={false} />
              </div>
            </div>
            <div className="comp-block">
              <h4>Experience</h4>
              <Timeline />
            </div>
            <div className="comp-block">
              <h4>Empty</h4>
              <Empty title="No talks yet" line="When I give one, it shows up here." />
              <h4>Loading</h4>
              <Loading line="Gir is reading the case study" />
            </div>
          </div>
        </section>

        {/* ---------- 9 templates ---------- */}
        <section className="sec">
          <Head n={9} title="Templates" line="Real sizes. Hatching is where photos and diagrams go." />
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
            <Cap>Case study, cocoa night · 1440 × 900 · no Gir</Cap>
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
          <figure className="tpl-fig tpl-resume-fig">
            <ResumeTpl />
            <Cap>Résumé header · Letter width, shown at 1:1</Cap>
          </figure>
        </section>

        <footer className="foot">
          <Lockup size={36} />
          <span>Design language D · Cub · v0.1</span>
        </footer>
      </main>
    </div>
  );
}

/** Gir as a construction drawing: every shape is a circle. */
function Construction() {
  const s = { fill: "none", stroke: "#9a5507", strokeWidth: 0.8 };
  return (
    <div className="construction">
      <Gir size={230} live={false} mark />
      <svg viewBox="0 0 160 160" width={230} height={230} className="construction-lines" aria-hidden>
        <circle cx="80" cy="86" r="50" {...s} strokeDasharray="2 2" />
        <circle cx="80" cy="90" r="38" {...s} />
        <circle cx="52" cy="58" r="13" {...s} />
        <circle cx="108" cy="58" r="13" {...s} />
        <circle cx="71" cy="103" r="12" {...s} />
        <circle cx="89" cy="103" r="12" {...s} />
        <line x1="80" y1="20" x2="80" y2="150" {...s} strokeDasharray="1 3" />
        <line x1="14" y1="84" x2="146" y2="84" {...s} strokeDasharray="1 3" />
      </svg>
    </div>
  );
}

function CountUp({ to }: { to: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const k = Math.min(1, (now - t0) / 1200);
      setV(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return (
    <>
      <b>{v.toFixed(1)}%</b>
      <span>pass@1, from 17.3%</span>
    </>
  );
}
