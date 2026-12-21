"use client";

// Design language "Bitling": precise pixel craft. One reference page: idea, logo, mascot, colour,
// type, layout, motion, components, templates. The theme switch flips every token.
import { useEffect, useRef, useState } from "react";
import Bit, { STATES, type BitState } from "./Bit";
import { AppIcon, Lockup, Mark, NameLockup, Px, Stacked, Wordmark } from "./Logo";
import { Arrow, Ask, Button, EmptyState, Nav, Stat, Tag, Timeline, ToastDemo, Toggle, WorkCard } from "./Parts";
import { Assemble, CursorZone, Flap, Resolve } from "./Resolve";
import { BannerTpl, CaseTpl, HomeTpl, OgTpl, ResumeTpl, SlideTpl, WorkTpl } from "./Templates";
import { BIT, LOCKUP } from "./sprites";
import { COBALT, CONTRAST, DATA, FLARE, PAPER, ROLES, SIGNAL } from "./tokens";

const SECTIONS = ["Idea", "Logo", "Mascot", "Colour", "Type", "Layout", "Motion", "Components", "Templates"];
type Way = "dither" | "flip" | "travel";
const COVER_CELL = 22;

function Head({ n, title, line }: { n: number; title: string; line: string }) {
  return (
    <header className="bt-sec-head" id={title.toLowerCase()}>
      <span className="bt-sec-n">{String(n).padStart(2, "0")}</span>
      <h2>{title}</h2>
      <p>{line}</p>
    </header>
  );
}

function Cap({ children }: { children: React.ReactNode }) {
  return <figcaption className="bt-cap">{children}</figcaption>;
}

const ROUND = BIT; // drawn with circles in the don't
const MANY_HOT = BIT.map((r, y) => (y === 5 || y === 7 ? r.replace("##", "@@") : r));

export default function Language() {
  const [dark, setDark] = useState(false);
  const [active, setActive] = useState("Idea");
  const [bit, setBit] = useState<BitState>("idle");
  const [way, setWay] = useState<Way>("travel");
  const [run, setRun] = useState(0);
  const [coverRun, setCoverRun] = useState(0);
  const [coverDone, setCoverDone] = useState(false);
  const [coverCell, setCoverCell] = useState(COVER_CELL);
  const coverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = coverRef.current;
    if (!el) return;
    // The logo only renders at whole-pixel cells: pick the biggest one that fits.
    const ro = new ResizeObserver(() => setCoverCell(Math.max(4, Math.min(COVER_CELL, Math.floor(el.clientWidth / LOCKUP.w)))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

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
    <div className={`bt ${dark ? "bt-theme-dark" : "bt-theme-light"}`} data-theme={dark ? "dark" : "light"}>
      <aside className="bt-side">
        <Lockup cell={2} />
        <nav>
          {SECTIONS.map((s, i) => (
            <a key={s} href={`#${s.toLowerCase()}`} className={active === s ? "on" : ""}>
              <span className="bt-side-n">{String(i + 1).padStart(2, "0")}</span>
              {s}
              {active === s && <Mark cell={1} className="bt-side-bit" />}
            </a>
          ))}
        </nav>
        <div className="bt-side-foot">
          <Toggle on={dark} onChange={setDark} label="Dark" />
          <span>Bitling · v0.1</span>
        </div>
      </aside>

      <main className="bt-main">
        {/* ---------- cover ---------- */}
        <section className="bt-cover" ref={coverRef}>
          <div className="bt-cover-art">
            <button onClick={() => setCoverRun((r) => r + 1)} aria-label="Replay the logo assembling">
              <Assemble way="travel" run={coverRun} cell={coverCell} onDone={setCoverDone} />
            </button>
            {coverDone && (
              <div className="bt-cover-bit" style={{ left: -3 * coverCell, top: -coverCell }}>
                <Bit state="idle" cell={coverCell} follow label="Bit" />
              </div>
            )}
          </div>
          <div className="bt-cover-meta">
            <span>Design language · Bitling</span>
            <span>Pixels until you look closer</span>
            <span>v0.1 · draft for review</span>
          </div>
        </section>

        {/* ---------- 1 idea ---------- */}
        <section className="bt-sec">
          <Head n={1} title="Idea" line="Pixels until you look closer." />
          <figure className="bt-tile bt-idea">
            <Resolve lines={["I build AI that", "works in the", "real world."]} className="bt-idea-text" ratio={14} mode="lens" />
            <div className="bt-idea-bit">
              <Bit state="idle" cell={6} follow />
            </div>
            <Cap>Move the pointer over the line. Under the marquee it is vector; around it, it steps back to pixels.</Cap>
          </figure>
          <div className="bt-principles">
            {[
              ["One strict grid", "Everything lands on 4px. Corners step, they never round."],
              ["Pixel first, vector on a look", "Things arrive as pixels and sharpen when you point at them."],
              ["One hot pixel", "Flare orange is a single cell: Bit's eye, or the one live thing."],
              ["Calm around it", "Paper, ink and a clean sans do 95% of the work."],
            ].map(([t, d], i) => (
              <div className="bt-principle" key={t}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- 2 logo ---------- */}
        <section className="bt-sec">
          <Head n={2} title="Logo" line="Bit stands in front of a pixel-drawn henil. Its tail drops below the line like a descender." />
          <div className="bt-grid bt-g-3">
            <figure className="bt-tile bt-t-wide bt-on-paper bt-tile-hero">
              <Lockup cell={9} />
              <Cap>Primary lockup</Cap>
            </figure>
            <figure className="bt-tile bt-on-ink">
              <Lockup cell={5} ink="#efeee9" />
              <Cap>On ink</Cap>
            </figure>
            <figure className="bt-tile bt-on-cobalt">
              <Lockup cell={5} ink="#ffffff" />
              <Cap>On cobalt</Cap>
            </figure>
            <figure className="bt-tile bt-on-paper">
              <div className="bt-construct">
                <Bit state="idle" cell={14} grid label="Bit on its grid" />
                <span className="bt-construct-a">hot pixel</span>
                <span className="bt-construct-b">tail</span>
              </div>
              <Cap>Symbol · 9 × 13 cells</Cap>
            </figure>
            <figure className="bt-tile bt-on-paper">
              <div className="bt-row bt-gap-l">
                <AppIcon size={112} tone="cobalt" />
                <AppIcon size={112} tone="ink" />
              </div>
              <Cap>App icon · stepped corners</Cap>
            </figure>
            <figure className="bt-tile bt-t-wide bt-on-paper">
              <div className="bt-stack-row">
                <Wordmark cell={7} />
                <Stacked cell={4} />
              </div>
              <Cap>Wordmark alone · stacked lockup. Stems two cells, bars one: contrast, not chunk.</Cap>
            </figure>
            <figure className="bt-tile bt-on-paper">
              <div className="bt-row bt-gap-l bt-end">
                <AppIcon size={64} tone="cobalt" />
                <AppIcon size={48} tone="paper" />
                <AppIcon size={32} tone="cobalt" />
                <AppIcon size={16} tone="cobalt" />
              </div>
              <Cap>64 · 48 · 32 · 16. At 16, one cell is one pixel.</Cap>
            </figure>
            <figure className="bt-tile bt-on-paper">
              <NameLockup cell={3} />
              <Cap>With the full name</Cap>
            </figure>
            <figure className="bt-tile bt-on-paper">
              <div className="bt-clear">
                <span className="bt-clear-box" style={{ ["--cl" as string]: "16px" }}>
                  <Lockup cell={4} />
                </span>
              </div>
              <Cap>Clear space: four cells a side · min 2px cells</Cap>
            </figure>
            <figure className="bt-tile bt-on-paper">
              <div className="bt-scales">
                {[1, 2, 3, 4, 6].map((c) => (
                  <span key={c}>
                    <Mark cell={c} />
                    <em>{c}px</em>
                  </span>
                ))}
              </div>
              <Cap>Whole-pixel cells only · symbol min 1px cells</Cap>
            </figure>
          </div>
          <div className="bt-donts">
            <figure className="bt-tile bt-dont">
              <Lockup cell={3} className="bt-dont-blur" />
              <Cap>Don&apos;t smooth or blur it</Cap>
            </figure>
            <figure className="bt-tile bt-dont">
              <RoundBit />
              <Cap>Don&apos;t round the cells</Cap>
            </figure>
            <figure className="bt-tile bt-dont">
              <Px rows={MANY_HOT} cell={6} />
              <Cap>Don&apos;t add hot pixels. There is one.</Cap>
            </figure>
            <figure className="bt-tile bt-dont">
              <Lockup cell={3} className="bt-dont-glow" />
              <Cap>Don&apos;t bevel, glow or go 8-bit</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 3 mascot ---------- */}
        <section className="bt-sec">
          <Head n={3} title="Mascot" line="Bit is a pointer with a mind of its own. It rebuilds itself into whatever the screen needs to say." />
          <div className="bt-mascot">
            <figure className="bt-tile bt-mascot-stage">
              <div className="bt-mascot-bit">
                <Bit state={bit} cell={22} follow label={`Bit, ${bit}`} />
              </div>
              <div className="bt-seg" role="tablist" aria-label="Bit's state">
                {STATES.map((s) => (
                  <button key={s.id} className={s.id === bit ? "on" : ""} onClick={() => setBit(s.id)} role="tab" aria-selected={s.id === bit}>
                    {s.label}
                  </button>
                ))}
              </div>
              <Cap>Pick a state and watch the cells travel. Move the pointer: Bit looks. Click it: it hops.</Cap>
            </figure>
            <div className="bt-moods">
              {STATES.map((s) => (
                <figure className="bt-tile bt-mood" key={s.id}>
                  <Bit state={s.id} cell={5} label={s.label} />
                  <Cap>
                    {s.label} <em>{s.note}</em>
                  </Cap>
                </figure>
              ))}
            </div>
          </div>
          <h4 className="bt-sub">In the interface</h4>
          <div className="bt-grid bt-g-3">
            <figure className="bt-tile bt-tile-top">
              <ToastDemo />
              <Cap>Toast · tooltip</Cap>
            </figure>
            <figure className="bt-tile bt-tile-top">
              <EmptyState />
              <Cap>Empty state</Cap>
            </figure>
            <figure className="bt-tile bt-tile-top">
              <div className="bt-load-demo">
                <Button kind="primary" busy>
                  Running 7 agents
                </Button>
                <Ask compact />
              </div>
              <Cap>Busy button · ask field</Cap>
            </figure>
            <figure className="bt-tile bt-t-wide3 bt-404">
              <Bit state="lost" cell={12} label="Lost" />
              <div>
                <span className="bt-404-code bt-pixel">404</span>
                <h3>This page moved, or never was.</h3>
                <p>Bit looked everywhere. The work is still one click away.</p>
                <div className="bt-row">
                  <Button kind="primary" icon={<Arrow />}>
                    See the work
                  </Button>
                  <Button kind="ghost">Go home</Button>
                </div>
              </div>
            </figure>
          </div>
          <div className="bt-rules">
            <p>
              <b>Do</b> keep one Bit per screen, next to the thing it is reacting to.
            </p>
            <p>
              <b>Do</b> rebuild, never swap. Cells travel to the next state; the hot pixel goes to the hot pixel.
            </p>
            <p>
              <b>Don&apos;t</b> give it a mouth, limbs or a speech bubble. One eye and good timing carry it.
            </p>
          </div>
        </section>

        {/* ---------- 4 colour ---------- */}
        <section className="bt-sec">
          <Head n={4} title="Colour" line="Paper and ink do the work. Cobalt is the thing you can press. Flare is one pixel." />
          <div className="bt-ratio">
            <span style={{ flex: 84 }} className="r-paper">
              Paper 84
            </span>
            <span style={{ flex: 12 }} className="r-ink">
              Ink 12
            </span>
            <span style={{ flex: 3.4 }} className="r-cobalt">
              Cobalt
            </span>
            <span style={{ flex: 0.6 }} className="r-flare" title="Flare 0.6" />
          </div>
          <Ramp name="Paper" ramp={PAPER} darkFrom={400} brand="25" />
          <Ramp name="Cobalt" ramp={COBALT} darkFrom={400} brand="500" />
          <div className="bt-ramp bt-ramp-flare">
            {FLARE.map(([k, v]) => (
              <div key={k} style={{ background: v, color: Number(k) >= 600 ? "#fff" : "#0e0e0d" }} className={k === "500" ? "brand" : ""}>
                <b>Flare {k}</b>
                <span>{v}</span>
              </div>
            ))}
            <div className="bt-ramp-note">
              <b>Flare is one cell.</b>
              <span>Bit&apos;s eye, a live dot, the one outlier in a chart. Never text, never a fill. 2.9:1 on paper, so it never carries meaning alone.</span>
            </div>
          </div>
          <div className="bt-grid bt-g-2">
            <figure className="bt-tile bt-tile-top">
              <div className="bt-chips">
                {SIGNAL.map(([n, v]) => (
                  <div key={n}>
                    <span style={{ background: v }} />
                    <b>{n}</b>
                    <em>{v}</em>
                  </div>
                ))}
              </div>
              <div className="bt-databar">
                {[34, 24, 18, 14, 4].map((w, i) => (
                  <span key={i} style={{ flex: w, background: DATA[i] }} />
                ))}
              </div>
              <div className="bt-contrast">
                {CONTRAST.map(([p, r, g]) => (
                  <div key={p}>
                    <b>{r}</b>
                    <span>{p}</span>
                    <em className={g === "pixels only" ? "warn" : ""}>{g}</em>
                  </div>
                ))}
              </div>
              <Cap>Signal · data series in order · measured contrast (WCAG 2.x)</Cap>
            </figure>
            <figure className="bt-tile bt-tile-top">
              <table className="bt-roles">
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
          </div>
        </section>

        {/* ---------- 5 type ---------- */}
        <section className="bt-sec">
          <Head n={5} title="Type" line="Bitcount for display and numbers, Funnel Sans for reading, Fragment Mono for specs." />
          <div className="bt-pair">
            <figure className="bt-tile">
              <span className="bt-pair-px bt-pixel">Aa</span>
              <Cap>Bitcount Prop Single · square cells (ELSH 55)</Cap>
            </figure>
            <figure className="bt-tile">
              <span className="bt-pair-vec">Aa</span>
              <Cap>Funnel Sans · 400–700</Cap>
            </figure>
            <figure className="bt-tile">
              <span className="bt-pair-mono">Aa</span>
              <Cap>Fragment Mono · 400</Cap>
            </figure>
          </div>
          <div className="bt-type">
            {[
              ["Display", "Bitcount 112 / 1.0 · −1%", "t-display", "Look closer."],
              ["H1", "Bitcount 64 / 1.05", "t-h1", "Pixels first."],
              ["H2", "Funnel 600 · 40 / 1.1 · −2.5%", "t-h2", "Small models that write better Verilog"],
              ["H3", "Funnel 500 · 24 / 1.3 · −1.5%", "t-h3", "Seven agents that write and run chip tests"],
              ["Body", "Funnel 400 · 17 / 1.6", "t-body", "Built a 7-agent LangGraph system that plans, writes and runs SystemVerilog/UVM tests for RTL designs, end to end."],
              ["Small", "Funnel 400 · 14 / 1.5", "t-small", "Retrieves cited passages from spec sheets via hybrid RAG."],
              ["Number", "Bitcount 56 · flaps in", "t-num", "17.3% → 44.9%"],
              ["Label", "Fragment Mono 12 · +4% · caps", "t-label", "Agents · fine-tuning · AI for hardware"],
            ].map(([n, spec, cls, s]) => (
              <div className="bt-type-row" key={n}>
                <div className="bt-type-meta">
                  <b>{n}</b>
                  <span>{spec}</span>
                </div>
                <div className={`bt-${cls}`}>{n === "Number" ? <Flap value={s} /> : s}</div>
              </div>
            ))}
          </div>
          <div className="bt-rules">
            <p>
              <b>Pixel</b> for display and numbers, 32px and up, set on whole multiples so cells stay crisp.
            </p>
            <p>
              <b>Sans</b> for anything you read for more than a second. Headlines in sans can resolve from pixels.
            </p>
            <p>
              <b>Never</b> pixel type in paragraphs, and never two pixel sizes in one line.
            </p>
          </div>
        </section>

        {/* ---------- 6 layout ---------- */}
        <section className="bt-sec">
          <Head n={6} title="Layout" line="A 4px cell under everything. Corners step instead of rounding. Shadows are dithered." />
          <div className="bt-grid bt-g-2">
            <figure className="bt-tile bt-tile-top">
              <div className="bt-space">
                {[4, 8, 12, 16, 24, 32, 48, 64, 96].map((s) => (
                  <div key={s}>
                    <span>{s}</span>
                    <i style={{ width: s * 2.5 }} />
                    <em>{s / 4} cells</em>
                  </div>
                ))}
              </div>
              <Cap>Spacing · every value is whole cells</Cap>
            </figure>
            <figure className="bt-tile bt-tile-top">
              <div className="bt-cols">
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i} />
                ))}
              </div>
              <Cap>12 columns · 24 gutter · 64 margin at 1440 · all on the 4px cell</Cap>
              <div className="bt-corners">
                {[
                  ["n0", "square", "data · tables"],
                  ["n1", "1 step · 2px", "tags · inputs"],
                  ["n2", "2 steps · 2px", "buttons · cards"],
                  ["n3", "3 steps · 4px", "panels · icons"],
                ].map(([k, n, use]) => (
                  <div key={k}>
                    <span className={`bt-corner bt-${k}`} />
                    <b>{n}</b>
                    <em>{use}</em>
                  </div>
                ))}
              </div>
              <Cap>Stepped corners replace border-radius</Cap>
            </figure>
          </div>
          <div className="bt-elev">
            {[
              ["e0", "Flat · 1px line"],
              ["e1", "Lifted · hard 2px step"],
              ["e2", "Floating · 50% dither shadow"],
            ].map(([k, n]) => (
              <div key={k} className={`bt-elev-${k}`}>
                <span>{k}</span>
                <em>{n}</em>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- 7 motion ---------- */}
        <section className="bt-sec">
          <Head n={7} title="Motion" line="Things arrive as cells, resolve on a look, and Bit moves on twelves. Everything here is live." />
          <div className="bt-grid bt-g-2">
            <figure className="bt-tile bt-m-resolve">
              <Resolve lines={["Seven agents", "that write and", "run chip tests."]} className="bt-m-resolve-text" ratio={12} mode="hover" />
              <Cap>Resolve · hover it · cell = size ÷ 12, then ½, ¼, vector · 70ms a step</Cap>
            </figure>
            <figure className="bt-tile bt-m-assemble">
              <div className="bt-m-assemble-art">
                <Assemble way={way} run={run} cell={7} />
              </div>
              <div className="bt-seg">
                {(["dither", "flip", "travel"] as Way[]).map((w) => (
                  <button
                    key={w}
                    className={w === way ? "on" : ""}
                    onClick={() => {
                      setWay(w);
                      setRun((r) => r + 1);
                    }}
                  >
                    {w}
                  </button>
                ))}
                <button onClick={() => setRun((r) => r + 1)}>replay</button>
              </div>
              <Cap>Assemble · three ways cells arrive</Cap>
            </figure>
            <figure className="bt-tile bt-t-span2 bt-m-cursor">
              <CursorZone />
              <Cap>Bit is the pointer · hover each thing, click Run · it snaps to a 3px cell and rebuilds as it goes</Cap>
            </figure>
            <figure className="bt-tile bt-m-flap">
              <div className="bt-m-flaps">
                <Flap value="44.9%" className="bt-pixel" />
                <Flap value="10/10" className="bt-pixel" />
              </div>
              <Cap>Flap · numbers shuffle, then land left to right · hover to rerun</Cap>
            </figure>
            <figure className="bt-tile bt-tile-top bt-m-tokens">
              <Curves />
              <Cap>Motion tokens</Cap>
            </figure>
          </div>
          <div className="bt-rules">
            <p>
              <b>Stepped</b> for anything made of cells: steps(4) and sprite frames at 12 fps.
            </p>
            <p>
              <b>Smooth</b> for the interface around them: snap curve, 160–320ms.
            </p>
            <p>
              <b>Reduced motion</b> skips the travel and the flaps; everything lands resolved.
            </p>
          </div>
        </section>

        {/* ---------- 8 components ---------- */}
        <section className="bt-sec">
          <Head n={8} title="Components" line="Everything on the site is built from these. All of them work." />
          <div className="bt-comp">
            <div className="bt-comp-block bt-comp-wide">
              <h4 className="bt-comp-h">Buttons</h4>
              <div className="bt-btn-states">
                {[
                  ["Default", ""],
                  ["Hover", "is-hover"],
                  ["Pressed", "is-press"],
                  ["Focus", "is-focus"],
                ].map(([n, cls]) => (
                  <div key={n}>
                    <em>{n}</em>
                    <button className={`bt-btn bt-btn-primary bt-btn-md ${cls}`}>
                      <span>See the work</span>
                      <Arrow />
                    </button>
                    <button className={`bt-btn bt-btn-accent bt-btn-md ${cls}`}>
                      <span>Get in touch</span>
                    </button>
                    <button className={`bt-btn bt-btn-secondary bt-btn-md ${cls}`}>
                      <span>Résumé</span>
                    </button>
                  </div>
                ))}
                <div>
                  <em>Disabled</em>
                  <Button kind="primary" disabled>
                    See the work
                  </Button>
                  <Button kind="accent" disabled>
                    Get in touch
                  </Button>
                  <Button kind="secondary" disabled>
                    Résumé
                  </Button>
                </div>
                <div>
                  <em>Busy</em>
                  <Button kind="primary" busy>
                    Thinking
                  </Button>
                  <Button kind="accent" busy>
                    Sending
                  </Button>
                  <Button kind="ghost" icon={<Arrow ne />}>
                    GitHub
                  </Button>
                </div>
              </div>
              <div className="bt-row bt-wrap">
                <Button kind="primary" size="sm">
                  Small
                </Button>
                <Button kind="primary" size="md">
                  Medium
                </Button>
                <Button kind="primary" size="lg" icon={<Arrow />}>
                  Large
                </Button>
              </div>
            </div>
            <div className="bt-comp-block">
              <h4 className="bt-comp-h">Tags</h4>
              <div className="bt-row bt-wrap">
                <Tag>LangGraph</Tag>
                <Tag>MCP</Tag>
                <Tag tone="accent">Featured</Tag>
                <Tag tone="live">Shipped</Tag>
                <Tag tone="wait">Under review</Tag>
              </div>
              <h4 className="bt-comp-h">Ask</h4>
              <Ask />
              <h4 className="bt-comp-h">Switch</h4>
              <Toggle on={dark} onChange={setDark} label="Dark theme" />
            </div>
            <div className="bt-comp-block">
              <h4 className="bt-comp-h">Toast · tooltip</h4>
              <ToastDemo />
            </div>
            <div className="bt-comp-block bt-comp-wide">
              <h4 className="bt-comp-h">Navigation</h4>
              <div className="bt-nav-demo">
                <Nav />
              </div>
            </div>
            <div className="bt-comp-block bt-comp-wide">
              <h4 className="bt-comp-h">Stats</h4>
              <div className="bt-stats-demo">
                <Stat value="50h→11h" label="SQL updates and validation, with agents" />
                <Stat value="10/10" label="planted bugs caught" big />
                <Stat value="44.9%" label="pass@1, from 17.3%" />
                <Stat value="+40%" label="inference speed, Freemoji" />
              </div>
            </div>
            <div className="bt-comp-block bt-comp-wide">
              <h4 className="bt-comp-h">Project cards</h4>
              <div className="bt-cards-demo">
                <WorkCard i={0} />
                <WorkCard i={1} />
                <WorkCard i={3} photo={false} />
              </div>
            </div>
            <div className="bt-comp-block bt-comp-wide">
              <h4 className="bt-comp-h">Experience</h4>
              <Timeline />
            </div>
          </div>
        </section>

        {/* ---------- 9 templates ---------- */}
        <section className="bt-sec">
          <Head n={9} title="Templates" line="Real sizes, scaled to fit. Stepped hatching is where photos and diagrams go." />
          <figure className="bt-tpl-fig">
            <HomeTpl />
            <Cap>Home · 1440 × 900 · the marquee marks the words that resolve first</Cap>
          </figure>
          <figure className="bt-tpl-fig">
            <WorkTpl />
            <Cap>Work index · 1440 × 900</Cap>
          </figure>
          <figure className="bt-tpl-fig">
            <CaseTpl />
            <Cap>Case study, dark · 1440 × 900</Cap>
          </figure>
          <figure className="bt-tpl-fig">
            <BannerTpl />
            <Cap>LinkedIn banner · 1584 × 396 · dashed circle is where the profile photo sits</Cap>
          </figure>
          <div className="bt-grid bt-g-2">
            <figure className="bt-tpl-fig">
              <OgTpl />
              <Cap>Link preview · 1200 × 630</Cap>
            </figure>
            <figure className="bt-tpl-fig">
              <SlideTpl />
              <Cap>Slide · 1920 × 1080</Cap>
            </figure>
          </div>
          <figure className="bt-tpl-fig bt-tpl-true">
            <ResumeTpl />
            <Cap>Résumé header · Letter width, shown at 100%</Cap>
          </figure>
        </section>

        <footer className="bt-foot">
          <Lockup cell={3} />
          <span>Bitling · design language v0.1</span>
        </footer>
      </main>
    </div>
  );
}

function Ramp({ name, ramp, darkFrom, brand }: { name: string; ramp: readonly (readonly [string, string])[]; darkFrom: number; brand: string }) {
  return (
    <div className="bt-ramp">
      {ramp.map(([k, v]) => (
        <div key={k} style={{ background: v, color: Number(k) >= darkFrom ? "#fff" : "#0e0e0d" }} className={k === brand ? "brand" : ""}>
          <b>
            {name} {k}
          </b>
          <span>{v}</span>
        </div>
      ))}
    </div>
  );
}

/** The don't: Bit with round cells. */
function RoundBit() {
  const c = 6;
  return (
    <svg width={9 * c} height={13 * c} viewBox="0 0 9 13" aria-hidden>
      {ROUND.flatMap((r, y) => [...r].map((ch, x) => (ch === "." ? null : <circle key={`${x}-${y}`} cx={x + 0.5} cy={y + 0.5} r={0.5} fill={ch === "@" ? "var(--bt-hot)" : "currentColor"} />)))}
    </svg>
  );
}

/** Easing and timing tokens, plotted. */
function Curves() {
  const P = 64;
  const plot = (f: (t: number) => number) =>
    Array.from({ length: 41 }, (_, i) => {
      const t = i / 40;
      return `${(t * P).toFixed(1)},${(P - f(t) * P).toFixed(1)}`;
    }).join(" ");
  const bez = (t: number) => 1 - Math.pow(1 - t, 3.2);
  const step4 = (t: number) => Math.min(1, Math.floor(t * 4) / 4 + (t >= 1 ? 0 : 0));
  const sprite = (t: number) => Math.floor(t * 12) / 12;
  const rows: [string, string, string, (t: number) => number][] = [
    ["--bt-snap", "cubic-bezier(.2, 0, 0, 1)", "UI · 160–320ms", bez],
    ["--bt-step", "steps(4, end)", "resolve · 280ms", step4],
    ["--bt-sprite", "12 fps · 83ms a frame", "Bit, loops", sprite],
  ];
  return (
    <div className="bt-curves">
      {rows.map(([n, v, u, f]) => (
        <div key={n}>
          <svg viewBox={`-2 -2 ${P + 4} ${P + 4}`} width={P} height={P} aria-hidden>
            <rect x={0} y={0} width={P} height={P} className="bt-curve-box" />
            <polyline points={plot(f)} className="bt-curve" />
          </svg>
          <span>
            <b>{n}</b>
            <code>{v}</code>
            <em>{u}</em>
          </span>
        </div>
      ))}
      <dl>
        {[
          ["tick", "83ms"],
          ["flip", "160ms"],
          ["resolve", "280ms"],
          ["morph", "620ms"],
          ["assemble", "900ms"],
        ].map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

