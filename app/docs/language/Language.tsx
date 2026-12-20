"use client";

// The design language, as one reference page: idea, logo, mascot, colour, type, layout, motion,
// components, templates. The theme switch flips every token, so each part is seen light and dark.
import { useEffect, useState } from "react";
import Dot, { type Mood, type Tone } from "./Dot";
import { AppIcon, MascotOn, Pip, Wordmark } from "./Logo";
import { Ask, Arrow, Button, Nav, Stat, Tag, Timeline, Toggle, WorkCard } from "./Parts";
import { BannerTpl, CaseTpl, HomeTpl, OgTpl, ResumeTpl, SlideTpl, WorkTpl } from "./Templates";
import { DATA, INK, ROLES, SIGNAL, VOLT } from "./tokens";

const SECTIONS = ["Idea", "Logo", "Mascot", "Colour", "Type", "Layout", "Motion", "Components", "Templates"];
const MOODS: Mood[] = ["idle", "focus", "think", "happy", "surprised", "sleep"];
const MOOD_NOTE: Record<Mood, string> = { idle: "waiting", focus: "listening", think: "working", happy: "done", surprised: "found something", sleep: "offline" };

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

export default function Language() {
  const [dark, setDark] = useState(false);
  const [mascot, setMascot] = useState(false);
  const [mood, setMood] = useState<Mood>("idle");
  const [tone, setTone] = useState<Tone>("ink");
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
    <MascotOn.Provider value={mascot}>
    <div className={`lg ${dark ? "theme-dark" : "theme-light"}`}>
      <aside className="side">
        <Wordmark size={28} />
        <nav>
          {SECTIONS.map((s, i) => (
            <a key={s} href={`#${s.toLowerCase()}`} className={active === s ? "on" : ""}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {s}
            </a>
          ))}
        </nav>
        <div className="side-switches">
          <Toggle on={mascot} onChange={setMascot} label="Mascot" />
          <Toggle on={dark} onChange={setDark} label="Dark" />
        </div>
      </aside>

      <main className="main">
        {/* ---------- cover ---------- */}
        <section className="cover">
          <div className="cover-mark">
            <Wordmark size={220} />
          </div>
          <div className="cover-meta">
            <span>Design language</span>
            <span>v0.1 · draft for review</span>
          </div>
        </section>

        {/* ---------- 1 idea ---------- */}
        <section className="sec">
          <Head n={1} title="Idea" line="Calm surface, one live thing." />
          <div className="principles">
            {[
              ["Calm by default", "Neutrals, space and one typeface. Nothing moves unless it means something."],
              ["One live thing", "Every screen gets one moment: Dot, a number or an action. Volt marks it."],
              ["Show the number", "Results before adjectives. Every claim has a figure behind it."],
              ["Sharp, then playful", "Strict grid and type. The play lives in Dot, nowhere else."],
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
          <Head n={2} title="Logo" line="A lowercase wordmark with a round, raised dot. With the mascot on, the dot wakes up." />
          <div className="grid g-3">
            <figure className="tile t-wide on-paper">
              <Wordmark size={120} />
              <Cap>Primary · on paper</Cap>
            </figure>
            <figure className="tile on-ink">
              <Wordmark size={84} dot="volt" />
              <Cap>On ink</Cap>
            </figure>
            <figure className="tile on-volt">
              <Wordmark size={84} />
              <Cap>On volt</Cap>
            </figure>
            <figure className="tile on-paper">
              <div className="row gap-l">
                <AppIcon size={112} bg="volt" />
                <AppIcon size={112} bg="ink" />
              </div>
              <Cap>App icon</Cap>
            </figure>
            <figure className="tile on-paper">
              <div className="row gap-l end">
                <AppIcon size={48} bg="volt" />
                <AppIcon size={32} bg="ink" />
                <AppIcon size={16} bg="volt" />
              </div>
              <Cap>Favicon · 48 · 32 · 16</Cap>
            </figure>
            <figure className="tile t-wide on-paper">
              <div className="clear">
                <span className="clear-box">
                  <Wordmark size={88} live={false} />
                </span>
              </div>
              <Cap>Clear space = one dot on every side · minimum width 64px</Cap>
            </figure>
            <figure className="tile on-paper">
              <div className="row gap-l">
                <div className="lockup">
                  {mascot ? <Dot size={44} live={false} /> : <Pip tone="ink" size={26} />}
                  <div>
                    <b>Henil Gajjar</b>
                    <span>{"AI/ML Software Engineer"}</span>
                  </div>
                </div>
              </div>
              <Cap>Lockup with full name</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 3 mascot ---------- */}
        <section className="sec">
          <Head n={3} title="Mascot" line="Optional. Dot is the face of my agent, so its moods are agent states. Switch it on in the sidebar to see it across the system." />
          <div className="mascot">
            <figure className="tile mascot-stage">
              <Dot size={260} mood={mood} tone={tone} shadow />
              <div className="mascot-ctrl">
                <div className="seg">
                  {MOODS.map((m) => (
                    <button key={m} className={m === mood ? "on" : ""} onClick={() => setMood(m)}>
                      {m}
                    </button>
                  ))}
                </div>
                <div className="seg">
                  {(["ink", "volt", "paper"] as Tone[]).map((t) => (
                    <button key={t} className={t === tone ? "on" : ""} onClick={() => setTone(t)}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <Cap>Move the pointer · click Dot</Cap>
            </figure>
            <div className="moods">
              {MOODS.map((m) => (
                <figure className="tile mood" key={m}>
                  <Dot size={88} mood={m} live={m === "idle"} />
                  <Cap>
                    {m} <em>{MOOD_NOTE[m]}</em>
                  </Cap>
                </figure>
              ))}
            </div>
          </div>
          <div className="rules">
            <p>
              <b>Do</b> one Dot per screen, near the thing it is reacting to.
            </p>
            <p>
              <b>Do</b> let it react to the visitor: look, listen, think, answer.
            </p>
            <p>
              <b>Don&apos;t</b> give it limbs, clothes or text. Two eyes carry everything.
            </p>
          </div>
        </section>

        {/* ---------- 4 colour ---------- */}
        <section className="sec">
          <Head n={4} title="Colour" line="Neutrals do the work. Volt is spent once per screen." />
          <div className="ratio">
            <span style={{ flex: 88 }} className="r-paper">
              Neutral 88
            </span>
            <span style={{ flex: 9 }} className="r-ink">
              Ink 9
            </span>
            <span style={{ flex: 3 }} className="r-volt" title="Volt 3" />
          </div>
          <div className="ramp">
            {INK.map(([k, v]) => (
              <div key={k} style={{ background: v, color: Number(k) >= 500 ? "#fff" : "#0b0c0f" }}>
                <b>Ink {k}</b>
                <span>{v}</span>
              </div>
            ))}
          </div>
          <div className="ramp">
            {VOLT.map(([k, v]) => (
              <div key={k} style={{ background: v, color: Number(k) >= 600 ? "#fff" : "#0b0c0f" }} className={k === "400" ? "brand" : ""}>
                <b>Volt {k}</b>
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
              <Cap>Signal · data series in order</Cap>
            </figure>
            <figure className="tile tile-top">
              <table className="roles">
                <thead>
                  <tr>
                    <th>Token</th>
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
              <Cap>Components use roles, never raw colours</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 5 type ---------- */}
        <section className="sec">
          <Head n={5} title="Type" line="Geist for everything you read. Geist Mono for numbers and labels." />
          <div className="type">
            {[
              ["Display", "96 / 0.95 · −5%", "t-display", "Calm surface."],
              ["H1", "64 / 1.0 · −4%", "t-h1", "One live thing."],
              ["H2", "40 / 1.1 · −3%", "t-h2", "Show the number"],
              ["H3", "24 / 1.25 · −2%", "t-h3", "Seven agents that write and run chip tests"],
              ["Body", "17 / 1.55", "t-body", "Built a 7-agent LangGraph system that plans, writes and runs SystemVerilog/UVM tests for RTL designs."],
              ["Small", "14 / 1.5", "t-small", "Retrieves cited passages from spec sheets via hybrid RAG."],
              ["Number", "Mono 56 · tabular", "t-num", "17.3% → 44.9%"],
              ["Label", "Mono 12 · +2%", "t-label", "AGENTS · FINE-TUNING · AI FOR HARDWARE"],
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
          <Head n={6} title="Layout" line="A 4px base, a 12-column grid, five radii, three shadows." />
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
                  [6, "tag"],
                  [10, "button"],
                  [16, "card"],
                  [24, "panel"],
                  [999, "pill"],
                ].map(([r, n]) => (
                  <div key={n}>
                    <span style={{ borderRadius: Math.min(Number(r), 28) }} />
                    <em>
                      {n} {r === 999 ? "full" : r}
                    </em>
                  </div>
                ))}
              </div>
              <div className="elev">
                {["e1", "e2", "e3"].map((e) => (
                  <span key={e} className={e}>
                    {e}
                  </span>
                ))}
              </div>
              <Cap>Grid · radius · elevation</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 7 motion ---------- */}
        <section className="sec">
          <Head n={7} title="Motion" line="The interface settles. Only Dot bounces." />
          <div className="grid g-3" key={replay}>
            <figure className="tile">
              <div className="m-settle">
                <span />
                <span />
                <span />
              </div>
              <Cap>Settle · 480ms · ease-out (.2, .8, .1, 1)</Cap>
            </figure>
            <figure className="tile">
              <div className="m-hop">
                <Dot size={110} shadow live={false} className="dot-hop-loop" />
              </div>
              <Cap>Hop · spring, Dot only</Cap>
            </figure>
            <figure className="tile">
              <div className="m-count">
                <CountUp to={44.9} />
              </div>
              <Cap>Count · numbers arrive, never pop</Cap>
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
              <div className="row wrap">
                <Button kind="primary" icon={<Arrow />}>
                  See the work
                </Button>
                <Button kind="accent">Get in touch</Button>
                <Button kind="secondary">Résumé</Button>
                <Button kind="ghost">GitHub</Button>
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
              <h4>Tags</h4>
              <div className="row wrap">
                <Tag>LangGraph</Tag>
                <Tag>MCP</Tag>
                <Tag tone="accent">Featured</Tag>
                <Tag tone="live">Shipped</Tag>
                <Tag tone="wait">Under review</Tag>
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
            <div className="comp-block comp-wide">
              <h4>Experience</h4>
              <Timeline />
            </div>
          </div>
        </section>

        {/* ---------- 9 templates ---------- */}
        <section className="sec">
          <Head n={9} title="Templates" line="Real sizes. Grey hatching is where photos and diagrams go." />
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
            <Cap>Case study, dark · 1440 × 900</Cap>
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
        </section>

        <footer className="foot">
          <Wordmark size={40} />
          <span>Design language v0.1</span>
        </footer>
      </main>
    </div>
    </MascotOn.Provider>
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
      <span>pass@1</span>
    </>
  );
}
