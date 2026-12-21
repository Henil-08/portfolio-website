"use client";

// Aura, as one reference page: idea, logo, colour, type, layout, motion, components, templates.
// One clock drives everything: the field, the mark's light, every component's glow. Scrub it.
import { useEffect, useMemo, useRef, useState } from "react";
import AuraField from "./Field";
import { AppIcon, Halo, HaloLive, haloPath, Lockup, Stacked, Wordmark } from "./Logo";
import { Ask, Arrow, Button, Daylight, MoodChip, MoodSwatch, Nav, Stat, Tag, Tip, Toast, Toggle, WorkCard } from "./Parts";
import { BannerTpl, CaseTpl, HomeTpl, OgTpl, ResumeTpl, SlideTpl, WorkTpl } from "./Templates";
import { clock, contrast, DATA, DURATIONS, EASE, EMBER, MOOD, MOODS, paletteAt, paletteOf, paletteVars, ROLES, SIGNAL, STONE, type MoodId } from "./aura";
import { STATS } from "./data";

const SECTIONS = ["Idea", "Logo", "Colour", "Type", "Layout", "Motion", "Components", "Templates"];
const PEAK: Record<MoodId, number> = { morning: 7.5, day: 13, evening: 19, night: 23.5 };

function Head({ n, title, line }: { n: number; title: string; line: string }) {
  return (
    <header className="au-head" id={title.toLowerCase()}>
      <span>{String(n).padStart(2, "0")}</span>
      <h2>{title}</h2>
      <p>{line}</p>
    </header>
  );
}

function Cap({ children }: { children: React.ReactNode }) {
  return <figcaption className="au-cap">{children}</figcaption>;
}

/** The clock. Drag through the day; the four moods are marked. */
function Scrubber({ hour, setHour, onNow, playing, onPlay, compact }: { hour: number; setHour: (h: number) => void; onNow: () => void; playing: boolean; onPlay: () => void; compact?: boolean }) {
  return (
    <div className={`au-scrub ${compact ? "is-compact" : ""}`} data-nopulse>
      <div className="au-scrub-read">
        <b>{clock(hour)}</b>
        <span>{MOOD[paletteAt(hour).mood].name}</span>
      </div>
      <div className="au-scrub-track">
        <input type="range" min={0} max={23.98} step={0.02} value={hour} onChange={(e) => setHour(Number(e.target.value))} aria-label="Time of day" />
        <div className="au-scrub-marks">
          {MOODS.map((m) => (
            <button key={m.id} style={{ left: `${(PEAK[m.id] / 24) * 100}%` }} onClick={() => setHour(PEAK[m.id])}>
              {m.name}
            </button>
          ))}
        </div>
      </div>
      <div className="au-scrub-btns">
        <button onClick={onNow}>Now</button>
        <button onClick={onPlay} aria-pressed={playing}>
          {playing ? "Pause" : "Play the day"}
        </button>
      </div>
    </div>
  );
}

export default function Language() {
  const [dark, setDark] = useState(true);
  // Server and first paint use evening; the real local time arrives on the next frame.
  const [hour, setHour] = useState(19.2);
  const [playing, setPlaying] = useState(false);
  const [active, setActive] = useState("Idea");
  const [pulse, setPulse] = useState(0);
  const [follow, setFollow] = useState(true);
  const [toast, setToast] = useState(false);
  const [evalState, setEvalState] = useState<"idle" | "run" | "done">("idle");
  const [demoMood, setDemoMood] = useState<MoodId>("evening");
  const pal = useMemo(() => paletteAt(hour), [hour]);
  const toastT = useRef<ReturnType<typeof setTimeout>>(undefined);

  const now = () => {
    const d = new Date();
    return d.getHours() + d.getMinutes() / 60;
  };

  useEffect(() => {
    const id = requestAnimationFrame(() => setHour(now()));
    return () => cancelAnimationFrame(id);
  }, []);

  // Play the day: 24 hours in 32 seconds.
  useEffect(() => {
    if (!playing) return;
    let raf = 0,
      last = performance.now();
    const loop = (t: number) => {
      const dt = t - last;
      last = t;
      setHour((h) => (h + (dt / 32000) * 24) % 24);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          const id = e.target.id === "top" ? "idea" : e.target.querySelector(".au-head")?.id;
          if (e.isIntersecting && id) setActive(SECTIONS.find((s) => s.toLowerCase() === id) ?? "Idea");
        }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.toLowerCase())?.closest("section");
      if (el) io.observe(el);
    });
    const top = document.getElementById("top");
    if (top) io.observe(top);
    return () => io.disconnect();
  }, []);

  const showToast = () => {
    setToast(true);
    clearTimeout(toastT.current);
    toastT.current = setTimeout(() => setToast(false), 3200);
  };

  const runEval = () => {
    if (evalState === "run") return;
    setEvalState("run");
    setTimeout(() => {
      setEvalState("done");
      setPulse((p) => p + 1);
      showToast();
      setTimeout(() => setEvalState("idle"), 2400);
    }, 1400);
  };

  const scrub = {
    hour,
    setHour: (h: number) => {
      setPlaying(false);
      setHour(h);
    },
    onNow: () => {
      setPlaying(false);
      setHour(now());
    },
    playing,
    onPlay: () => setPlaying((p) => !p),
  };

  return (
    <div className={`au ${dark ? "theme-dark" : "theme-light"}`} style={paletteVars(pal)}>
      <aside className="au-side">
        <a href="#top" className="au-side-mark">
          <Lockup size={30} tone="light" palette={pal} />
        </a>
        <span className="au-side-kicker">Aura · design language</span>
        <nav>
          {SECTIONS.map((s, i) => (
            <a key={s} href={s === "Idea" ? "#top" : `#${s.toLowerCase()}`} className={active === s ? "on" : ""}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {s}
            </a>
          ))}
        </nav>
        <div className="au-side-foot">
          <MoodChip hour={hour} palette={pal} />
          <Toggle on={dark} onChange={setDark} label="Dark" />
        </div>
      </aside>

      <main className="au-main">
        {/* ---------- 1 idea ---------- */}
        <section className="au-cover" id="top">
          <AuraField palette={pal} clickPulse pulseKey={pulse} follow={follow} className="au-cover-field">
            <div className="au-cover-top" style={{ color: pal.on }}>
              <span>Aura</span>
              <span>A design language for Henil Gajjar · v0.1</span>
            </div>
            <div className="au-cover-center" style={{ color: pal.on }}>
              <HaloLive size={200} palette={pal} />
              <Wordmark size={168} />
            </div>
            <div className="au-cover-bottom" style={{ color: pal.on }}>
              <p className="au-cover-line">
                Calm on the surface.
                <br />
                <em>Alive underneath.</em>
              </p>
              <Scrubber {...scrub} compact />
            </div>
            <span className="au-cover-hint" style={{ color: pal.on }}>
              Move the pointer · click anywhere
            </span>
          </AuraField>
        </section>

        <section className="au-sec au-idea">
          <Head n={1} title="Idea" line="An identity that is mostly light. It keeps your time, leans toward you, and answers." />
          <div className="au-principles">
            {[
              ["Quiet type, living light", "Everything you read is still and exact. Only the light moves, and it moves slowly."],
              ["The light keeps time", "Four moods follow the visitor's own clock. Apricot at seven, deep teal at midnight."],
              ["Light answers", "Point and it gathers. Finish something and it pulses once. Nothing else animates."],
            ].map(([t, d], i) => (
              <div className="au-principle" key={t}>
                <Halo size={26} tone="light" palette={pal} lean={[30, 90, 150][i]} />
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- 2 logo ---------- */}
        <section className="au-sec">
          <Head n={2} title="Logo" line="The Halo: a ring of light with its weight pooled on one side. Lit, it turns toward you. Flat, it is one shape." />
          <div className="au-grid g-3">
            <figure className="au-tile t-span2 t-tall on-paper">
              <Lockup size={128} tone="light" palette={paletteOf("evening")} />
              <Cap>Primary lockup · lit · Hanken Grotesk 300, −4.5%</Cap>
            </figure>
            <figure className="au-tile on-ink t-tall">
              <HaloLive size={210} palette={pal} />
              <Cap>Symbol, live · turns toward the pointer, breathes with the field</Cap>
            </figure>
            <figure className="au-tile on-paper t-tall">
              <Construction />
              <Cap>Construction · R46 outer · r30 opening · offset 10 · stroke 26 : 6</Cap>
            </figure>
            <figure className="au-tile on-paper">
              <Halo size={150} />
              <Cap>Symbol, flat · one colour, one path</Cap>
            </figure>
            <figure className="au-tile on-paper">
              <Stacked size={34} tone="light" palette={paletteOf("night")} />
              <Cap>Stacked lockup</Cap>
            </figure>
            <figure className="au-tile on-paper t-span2">
              <div className="au-row au-end gap-l">
                {(["morning", "day", "evening", "night"] as MoodId[]).map((m) => (
                  <AppIcon key={m} size={112} palette={paletteOf(m)} />
                ))}
              </div>
              <Cap>App icon · one per mood · the icon on a phone changes with the hour</Cap>
            </figure>
            <figure className="au-tile on-paper">
              <div className="au-row au-end gap-l">
                <AppIcon size={64} palette={pal} />
                <AppIcon size={32} palette={pal} />
                <AppIcon size={16} palette={pal} flat />
              </div>
              <Cap>64 · 32 · 16 · below 24px the icon goes flat</Cap>
            </figure>
            <figure className="au-tile on-paper t-span2">
              <div className="au-clear">
                <span className="au-clear-box">
                  <Lockup size={96} />
                </span>
              </div>
              <Cap>Clear space = half the opening on every side · lockup min 72px wide · symbol min 12px</Cap>
            </figure>
            <figure className="au-tile on-paper">
              <div className="au-mins">
                <Lockup size={20} />
                <Halo size={12} />
              </div>
              <Cap>Minimums, actual size</Cap>
            </figure>
            <figure className="au-tile on-light">
              <Lockup size={60} />
              <Cap>On light · Stone 900</Cap>
            </figure>
            <figure className="au-tile on-dark">
              <Lockup size={60} tone="light" palette={paletteOf("night")} />
              <Cap>On dark · lit by the hour</Cap>
            </figure>
            <figure className="au-tile on-ember">
              <Lockup size={60} />
              <Cap>On Ember 500 · flat, Stone 950</Cap>
            </figure>
          </div>
          <div className="au-grid g-4 au-donts">
            {[
              ["Don't centre the opening. Without its weight it's just a ring.", haloPath(50, 0), {}],
              ["Don't outline it. The halo is a filled shape.", haloPath(50), { fill: "none", stroke: "currentColor", strokeWidth: 2 }],
              ["Don't fill it with gradients outside the four moods.", haloPath(50), { fill: "url(#au-bad-grad)" }],
              ["Don't stretch or squash it.", haloPath(50), { transform: "translate(0 18) scale(1 .64)" }],
            ].map(([t, d, s], i) => (
              <figure className="au-tile au-dont on-paper" key={i}>
                <svg width="120" height="120" viewBox="0 0 100 100" aria-hidden>
                  <defs>
                    <linearGradient id="au-bad-grad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor="#8b5cf6" />
                      <stop offset="1" stopColor="#ec4899" />
                    </linearGradient>
                  </defs>
                  <path d={d as string} fillRule="evenodd" fill="currentColor" {...(s as object)} />
                </svg>
                <span className="au-x" aria-hidden />
                <Cap>{t as string}</Cap>
              </figure>
            ))}
          </div>
        </section>

        {/* ---------- 3 colour ---------- */}
        <section className="au-sec">
          <Head n={3} title="Colour" line="Stone does the work. The light comes from four moods, one per part of the day. Click one." />
          <div className="au-moods">
            {MOODS.map((m) => (
              <MoodSwatch key={m.id} id={m.id} active={pal.mood === m.id} onPick={() => scrub.setHour(PEAK[m.id])} />
            ))}
          </div>
          <div className="au-ratio">
            <span style={{ flex: 82 }} className="r-stone">
              Stone 82
            </span>
            <span style={{ flex: 14, background: `linear-gradient(90deg, ${pal.stops[2]}, ${pal.stops[0]}, ${pal.stops[1]})`, color: pal.on }}>Light 14</span>
            <span style={{ flex: 4 }} className="r-ember" title="Ember 4" />
          </div>
          <div className="au-ramp">
            {STONE.map(([k, v]) => (
              <div key={k} style={{ background: v, color: Number(k) >= 400 ? "#f8f6f2" : "#171615" }}>
                <b>Stone {k}</b>
                <span>{v}</span>
              </div>
            ))}
          </div>
          <div className="au-ramp">
            {EMBER.map(([k, v]) => (
              <div key={k} style={{ background: v, color: Number(k) >= 500 ? "#fdf2ea" : "#3d1c0e" }} className={k === "500" ? "brand" : ""}>
                <b>Ember {k}</b>
                <span>{v}</span>
              </div>
            ))}
          </div>
          <div className="au-grid g-2">
            <figure className="au-tile tile-top">
              <div className="au-chips">
                {SIGNAL.map(([n, v, d]) => (
                  <div key={n}>
                    <span style={{ background: v }} />
                    <b>{n}</b>
                    <em>{v}</em>
                    <i>{d}</i>
                  </div>
                ))}
              </div>
              <div className="au-databar">
                {[34, 26, 18, 13, 9].map((w, i) => (
                  <span key={i} style={{ flex: w, background: DATA[i] }} />
                ))}
              </div>
              <div className="au-chips au-data-key">
                {DATA.map((c, i) => (
                  <div key={c}>
                    <span style={{ background: c }} />
                    <b>Series {i + 1}</b>
                    <em>{c}</em>
                  </div>
                ))}
              </div>
              <Cap>Signal · data series, in order · no series is ever a gradient</Cap>
            </figure>
            <figure className="au-tile tile-top">
              <table className="au-roles">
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
                        <i style={{ background: l.startsWith("#") ? l : pal.key }} />
                        {l}
                      </td>
                      <td>
                        <i style={{ background: d.startsWith("#") ? d : pal.key }} />
                        {d}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Cap>Components use roles, never raw colours · glow is whatever the hour says</Cap>
            </figure>
          </div>
          <figure className="au-tile tile-top au-contrast">
            <div className="au-contrast-grid">
              {[
                ["text on bg", "#171615", "#f1eee8"],
                ["text-2 on bg", "#504d46", "#f1eee8"],
                ["text-3 on bg", "#6b675e", "#f1eee8"],
                ["accent on bg", "#8c3d1b", "#f1eee8"],
                ["text on bg · dark", "#f1eee8", "#0e0e0d"],
                ["text-2 on bg · dark", "#aaa59a", "#0e0e0d"],
                ["text-3 on bg · dark", "#89847a", "#0e0e0d"],
                ["accent on bg · dark", "#ef9a66", "#0e0e0d"],
                ...MOODS.map((m) => [`on · ${m.name}`, m.on, m.base]),
              ].map(([n, f, b]) => {
                const c = contrast(f, b);
                return (
                  <div key={n} style={{ background: b, color: f }}>
                    <b>Aa</b>
                    <span>{n}</span>
                    <em>
                      {c.toFixed(1)} : 1 · {c >= 7 ? "AAA" : c >= 4.5 ? "AA" : c >= 3 ? "AA large" : "fail"}
                    </em>
                  </div>
                );
              })}
            </div>
            <Cap>Contrast, measured · text on the field is set on the mood&apos;s ground, never on a light&apos;s brightest point</Cap>
          </figure>
        </section>

        {/* ---------- 4 type ---------- */}
        <section className="au-sec">
          <Head n={4} title="Type" line="One sans that stays quiet, one italic serif for the human aside, one mono that keeps time." />
          <div className="au-pair">
            <div>
              <span className="au-pair-aa f-sans">Aa</span>
              <b>Hanken Grotesk</b>
              <p>Interface and display. Light weights, tight tracking at size. Precise without being cold.</p>
            </div>
            <div>
              <span className="au-pair-aa f-serif">Aa</span>
              <b>Newsreader Italic</b>
              <p>The voice. One phrase per view, never a whole paragraph. Optical size follows the point size.</p>
            </div>
            <div>
              <span className="au-pair-aa f-mono">09:41</span>
              <b>Spline Sans Mono</b>
              <p>Time, numbers and labels. Small, spaced, the only uppercase in the system.</p>
            </div>
          </div>
          <div className="au-type">
            {[
              ["Display", "Hanken 250 · 112 / 0.95 · −5%", "t-display", "Calm surface."],
              ["H1", "Hanken 300 · 72 / 1.0 · −4%", "t-h1", "Alive underneath."],
              ["H2", "Hanken 350 · 44 / 1.08 · −3%", "t-h2", "Small models, better Verilog"],
              ["H3", "Hanken 450 · 24 / 1.3 · −1.5%", "t-h3", "Seven agents that write and run chip tests"],
              ["Voice", "Newsreader italic 300 · 30 / 1.25", "t-voice", "I build AI that works in the real world."],
              ["Body", "Hanken 400 · 17 / 1.6", "t-body", "Built a 7-agent LangGraph system that plans, writes and runs SystemVerilog/UVM tests for RTL designs, end to end."],
              ["Small", "Hanken 400 · 14 / 1.5", "t-small", "Retrieves cited passages from spec sheets via hybrid RAG."],
              ["Number", "Hanken 200 · 64 · tabular", "t-num", "17.3% → 44.9%"],
              ["Label", "Spline Sans Mono · 11 · +8% · caps", "t-label", "Agents · Fine-tuning · AI for hardware"],
            ].map(([n, spec, cls, s]) => (
              <div className="au-type-row" key={n}>
                <div className="au-type-meta">
                  <b>{n}</b>
                  <span>{spec}</span>
                </div>
                <div className={cls}>{s}</div>
              </div>
            ))}
          </div>
          <div className="au-rules">
            <p>
              <b>Weight goes down as size goes up.</b> Display is 250, body is 400. Nothing is ever bold.
            </p>
            <p>
              <b>One italic phrase per view.</b> The serif is the aside, so it only works if it&apos;s rare.
            </p>
            <p>
              <b>Numbers are light and tabular.</b> A result is the biggest thing on the screen, set thin.
            </p>
          </div>
        </section>

        {/* ---------- 5 layout ---------- */}
        <section className="au-sec">
          <Head n={5} title="Layout" line="A breathing scale, a wide 12-column grid, soft radii, and light as the only elevation that matters." />
          <div className="au-grid g-2">
            <figure className="au-tile tile-top">
              <div className="au-gridviz">
                <div className="au-gridviz-cols">
                  {Array.from({ length: 12 }, (_, i) => (
                    <span key={i} />
                  ))}
                </div>
                <div className="au-gridviz-block b1">Headline · 7 col</div>
                <div className="au-gridviz-block b2">Aside · 4 col</div>
                <div className="au-gridviz-block b3">Card · 4</div>
                <div className="au-gridviz-block b4">Card · 4</div>
                <div className="au-gridviz-block b5">Card · 4</div>
              </div>
              <Cap>12 columns · 1440 frame · 96 margin · 24 gutter · max line 64ch</Cap>
            </figure>
            <figure className="au-tile tile-top">
              <div className="au-space">
                {[4, 8, 12, 20, 32, 52, 84, 136].map((s) => (
                  <div key={s}>
                    <span>{s}</span>
                    <i style={{ width: s * 2.1 }} />
                  </div>
                ))}
              </div>
              <Cap>Spacing · each step ≈ 1.6× the last, so gaps grow like a breath, not a ruler</Cap>
            </figure>
            <figure className="au-tile tile-top">
              <div className="au-radii">
                {[
                  [6, "chip"],
                  [14, "field"],
                  [22, "card"],
                  [34, "panel"],
                  [999, "button · tag"],
                ].map(([rr, n]) => (
                  <div key={n}>
                    <span style={{ borderRadius: Math.min(Number(rr), 40) }} />
                    <em>
                      {n} · {rr === 999 ? "full" : rr}
                    </em>
                  </div>
                ))}
              </div>
              <div className="au-elev">
                {[
                  ["e0", "hairline"],
                  ["e1", "rest"],
                  ["e2", "lifted"],
                  ["glow", "active"],
                ].map(([e, d]) => (
                  <span key={e} className={e}>
                    <b>{e}</b>
                    {d}
                  </span>
                ))}
              </div>
              <Cap>Radius · elevation · shadows are neutral; only an active thing glows</Cap>
            </figure>
            <figure className="au-tile tile-top">
              <div className="au-stack">
                <div className="au-stack-3d">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className={`au-stack-l l${i}`} />
                  ))}
                </div>
                <ol className="au-stack-key">
                  {[
                    ["Content", "type, numbers, controls"],
                    ["Surface", "stone, hairline, radius 22"],
                    ["Veil", "the ground at 0–72%, carries contrast"],
                    ["Light", "the field, behind everything"],
                  ].map(([n, d]) => (
                    <li key={n}>
                      <b>{n}</b>
                      <span>{d}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <Cap>Four layers, always in this order · text never sits on raw light</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 6 motion ---------- */}
        <section className="au-sec">
          <Head n={6} title="Motion" line="Breathes when idle. Gathers where you point. Pulses once when something works. Changes with the hour." />
          <div className="au-stage">
            <AuraField palette={pal} clickPulse pulseKey={pulse} follow={follow} className="au-stage-field">
              <div className="au-stage-top" style={{ color: pal.on }}>
                <span>The field · live</span>
                <span>
                  {pal.stops.map((s) => (
                    <i key={s} style={{ background: s }} title={s} />
                  ))}
                  {pal.stops.join("  ")}
                </span>
              </div>
              <div className="au-stage-mid" style={{ color: pal.on }} data-nopulse>
                <p>
                  {clock(hour)} <em>{MOOD[pal.mood].name.toLowerCase()}</em>
                </p>
              </div>
              <div className="au-stage-ctl" data-nopulse>
                <Scrubber {...scrub} />
                <div className="au-row">
                  <Button kind="light" size="sm" onClick={() => setPulse((p) => p + 1)}>
                    Pulse
                  </Button>
                  <Toggle on={follow} onChange={setFollow} label="Gather" />
                </div>
              </div>
            </AuraField>
          </div>
          <div className="au-grid g-3 au-demos">
            <figure className="au-tile">
              <div className="au-demo-breathe">
                <HaloLive size={120} palette={pal} />
                <div className="au-breath-meter">
                  <span />
                </div>
              </div>
              <Cap>Breathe · 8s · 3.2s in, 4.8s out · sine</Cap>
            </figure>
            <figure className="au-tile">
              <div className="au-demo-pulse">
                <span key={pulse} className={`au-demo-ring ${pulse ? "go" : ""}`} />
                <Button kind={evalState === "done" ? "light" : "primary"} loading={evalState === "run"} onClick={runEval}>
                  {evalState === "run" ? "Running eval" : evalState === "done" ? "10/10 caught" : "Run the eval"}
                </Button>
              </div>
              <Cap>Pulse · 1400ms · once, on success only · press it</Cap>
            </figure>
            <figure className="au-tile">
              <AuraField palette={paletteOf(demoMood)} className="au-demo-mood" follow={false} breath={0.6} seed={2}>
                <div className="au-demo-mood-chips" data-nopulse>
                  {MOODS.map((m) => (
                    <button key={m.id} className={demoMood === m.id ? "on" : ""} onClick={() => setDemoMood(m.id)} style={{ color: MOOD[demoMood].on }}>
                      {m.name}
                    </button>
                  ))}
                </div>
              </AuraField>
              <Cap>Mood · 2400ms crossfade · blended in OKLab, so it never goes grey</Cap>
            </figure>
          </div>
          <div className="au-grid g-4 au-eases">
            {EASE.map((e) => (
              <figure className="au-tile tile-top au-ease" key={e.name} style={{ "--ease": e.css, "--dur": e.dur === "8000ms" ? "4000ms" : e.dur } as React.CSSProperties}>
                <svg viewBox="-6 -26 112 152" aria-hidden>
                  <path d="M0 100 H100 M0 100 V0" className="axis" />
                  <path d={`M0 100 C ${e.p[0] * 100} ${100 - e.p[1] * 100}, ${e.p[2] * 100} ${100 - e.p[3] * 100}, 100 0`} className="curve" />
                  <circle cx={e.p[0] * 100} cy={100 - e.p[1] * 100} r="2.2" className="handle" />
                  <circle cx={e.p[2] * 100} cy={100 - e.p[3] * 100} r="2.2" className="handle" />
                </svg>
                <div className="au-ease-track">
                  <span />
                </div>
                <b>{e.name}</b>
                <code>{e.css}</code>
                <span>{e.use}</span>
              </figure>
            ))}
          </div>
          <div className="au-grid g-2">
            <figure className="au-tile tile-top">
              <table className="au-roles au-durs">
                <tbody>
                  {DURATIONS.map(([n, d, u]) => (
                    <tr key={n}>
                      <td>{n}</td>
                      <td>{d}</td>
                      <td>{u}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Cap>Duration tokens</Cap>
            </figure>
            <figure className="au-tile tile-top">
              <div className="au-rules au-rules-tight">
                <p>
                  <b>Light moves, layout doesn&apos;t.</b> Text and surfaces arrive once (settle, 640ms) and then stay put.
                </p>
                <p>
                  <b>Never fast.</b> The quickest thing is a 120ms press. Nothing bounces, nothing spins except the loading halo.
                </p>
                <p>
                  <b>Reduced motion.</b> The field holds a still frame, the halo stops turning, mood changes become a 200ms fade, and a pulse becomes one steady glow.
                </p>
              </div>
              <Cap>Rules</Cap>
            </figure>
          </div>
        </section>

        {/* ---------- 7 components ---------- */}
        <section className="au-sec">
          <Head n={7} title="Components" line="Stone and hairlines at rest. They borrow the hour's light only when you touch them." />
          <div className="au-comp">
            <div className="au-comp-block au-comp-wide">
              <h4>Buttons</h4>
              <div className="au-btn-matrix">
                <span />
                {["Rest", "Hover", "Focus", "Pressed", "Loading", "Disabled"].map((s) => (
                  <em key={s}>{s}</em>
                ))}
                {(["primary", "light", "secondary", "ghost"] as const).map((k) => (
                  <div className="au-btn-row" key={k}>
                    <em>{k}</em>
                    <Button kind={k}>See the work</Button>
                    <Button kind={k} state="hover">
                      See the work
                    </Button>
                    <Button kind={k} state="focus">
                      See the work
                    </Button>
                    <Button kind={k} state="press">
                      See the work
                    </Button>
                    <Button kind={k} loading>
                      Working
                    </Button>
                    <Button kind={k} disabled>
                      See the work
                    </Button>
                  </div>
                ))}
              </div>
              <div className="au-row wrap">
                <Button kind="primary" size="sm" icon={<Arrow />}>
                  Small
                </Button>
                <Button kind="primary" size="md" icon={<Arrow />}>
                  Medium
                </Button>
                <Button kind="primary" size="lg" icon={<Arrow />}>
                  Large
                </Button>
                <Button kind="light" size="lg" icon={<Arrow />}>
                  Get in touch
                </Button>
              </div>
            </div>
            <div className="au-comp-block au-comp-wide">
              <h4>Navigation</h4>
              <div className="au-nav-demo">
                <Nav hour={hour} palette={pal} />
              </div>
            </div>
            <div className="au-comp-block">
              <h4>Tags</h4>
              <div className="au-row wrap">
                <Tag>LangGraph</Tag>
                <Tag>MCP</Tag>
                <Tag tone="light">Featured</Tag>
                <Tag tone="live">Shipped</Tag>
                <Tag tone="quiet">Archived</Tag>
              </div>
              <h4>Toggle</h4>
              <div className="au-row wrap">
                <Toggle on={dark} onChange={setDark} label="Dark theme" />
                <Toggle on={follow} onChange={setFollow} label="Light follows pointer" />
              </div>
              <h4>Tooltip</h4>
              <p className="au-tip-demo">
                Raised pass@1 from 17.3% to 44.9% on <Tip tip="A Verilog code-generation benchmark. pass@1 is the share solved on the first try.">VerilogEval</Tip>, beating a 9x larger base model.
              </p>
            </div>
            <div className="au-comp-block">
              <h4>Ask</h4>
              <Ask onSent={showToast} />
              <h4>Toast</h4>
              <div className="au-row wrap">
                <Button kind="secondary" size="sm" onClick={() => {
                    showToast();
                    setPulse((p) => p + 1);
                  }}>
                  Show toast
                </Button>
              </div>
              <div className="au-toast-static">
                <Toast show title="Eval passed" body="10 of 10 planted bugs caught" />
              </div>
            </div>
            <div className="au-comp-block au-comp-wide">
              <h4>Stats</h4>
              <div className="au-stats-demo">
                <Stat value={STATS[0].value} label={STATS[0].label} />
                <Stat value={STATS[1].value} label={STATS[1].label} big />
                <Stat value={STATS[2].value} label={STATS[2].label} />
                <Stat value={STATS[4].value} label={STATS[4].label} />
              </div>
            </div>
            <div className="au-comp-block au-comp-wide">
              <h4>Project cards · hover one</h4>
              <div className="au-cards-demo">
                <WorkCard i={0} />
                <WorkCard i={1} />
                <WorkCard i={2} />
              </div>
            </div>
            <div className="au-comp-block au-comp-wide">
              <h4>Timeline · Daylight</h4>
              <Daylight />
            </div>
          </div>
        </section>

        {/* ---------- 8 templates ---------- */}
        <section className="au-sec">
          <Head n={8} title="Templates" line="Real sizes, each in a different hour. Hatching marks where photos and diagrams go." />
          <figure className="au-tpl-fig">
            <HomeTpl />
            <Cap>Home · 1440 × 900 · night</Cap>
          </figure>
          <figure className="au-tpl-fig">
            <WorkTpl />
            <Cap>Work · 1440 × 900 · day, light theme</Cap>
          </figure>
          <figure className="au-tpl-fig">
            <CaseTpl />
            <Cap>Case study · 1440 × 900 · evening</Cap>
          </figure>
          <figure className="au-tpl-fig">
            <BannerTpl />
            <Cap>LinkedIn banner · 1584 × 396 · the dashed circle is where the profile photo sits</Cap>
          </figure>
          <div className="au-grid g-2">
            <figure className="au-tpl-fig">
              <OgTpl />
              <Cap>Link preview · 1200 × 630 · morning</Cap>
            </figure>
            <figure className="au-tpl-fig">
              <SlideTpl />
              <Cap>Talk slide · 1920 × 1080 · night</Cap>
            </figure>
          </div>
          <figure className="au-tpl-fig">
            <ResumeTpl />
            <Cap>Résumé header · Letter width · print, flat mark, the day as a hairline</Cap>
          </figure>
        </section>

        <footer className="au-foot">
          <Lockup size={36} tone="light" palette={pal} />
          <span>Aura · design language v0.1 · {clock(hour)}</span>
        </footer>
      </main>

      <div className="au-toast-dock">
        <Toast show={toast} title="Eval passed" body="10 of 10 planted bugs caught" />
      </div>
    </div>
  );
}

/** The mark's construction, drawn. */
function Construction() {
  const a = (50 * Math.PI) / 180;
  const ix = 50 - 10 * Math.cos(a),
    iy = 50 - 10 * Math.sin(a);
  return (
    <svg viewBox="-8 -8 116 116" className="au-construct" aria-hidden>
      <path d={haloPath(50)} fillRule="evenodd" className="fill" />
      <circle cx="50" cy="50" r="46" className="guide" />
      <circle cx={ix} cy={iy} r="30" className="guide" />
      <line x1="50" y1="50" x2={ix} y2={iy} className="axis" />
      <line x1={50 - 60 * Math.cos(a)} y1={50 - 60 * Math.sin(a)} x2={50 + 60 * Math.cos(a)} y2={50 + 60 * Math.sin(a)} className="axis dash" />
      <circle cx="50" cy="50" r="1.4" className="pt" />
      <circle cx={ix} cy={iy} r="1.4" className="pt" />
      <text x={50 + 33 * Math.cos(a) + 9 * Math.sin(a)} y={50 + 33 * Math.sin(a) - 9 * Math.cos(a)} textAnchor="middle" dominantBaseline="middle">26</text>
      <text x={50 - 43 * Math.cos(a) + 9 * Math.sin(a)} y={50 - 43 * Math.sin(a) - 9 * Math.cos(a)} textAnchor="middle" dominantBaseline="middle">6</text>
    </svg>
  );
}
