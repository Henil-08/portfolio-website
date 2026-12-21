"use client";

// Tuck · Paper. One long sheet of work, torn into bands. Each band's torn top edge is a ledge
// Tuck can stand on; everything on the bands is cut, taped, pinned or stamped.
import { useEffect, useRef, useState } from "react";
import { CutSheet } from "./Cut";
import { Curl, HOOD_S, Hood, Lockup, Overprint, Punch, TIP_S } from "./Marks";
import { Label, Mis, PaperDefs, Pin, Scrap, Stamp, Tape, Tear } from "./Paper";
import Roam from "./Roam";
import TuckSection from "./Tuck";
import { Colour, Layout, Motion, Type } from "./System";
import { Ask, Buttons, Cards, Nav, ToastDemo, TooltipDemo } from "./Parts";
import Timeline from "./Timeline";
import Templates from "./Templates";
import Spec from "./Spec";
import { profile } from "./data";
import { chipClip } from "./craft";

const INDEX = [
  ["mark", "Mark"],
  ["tuck", "Tuck"],
  ["colour", "Colour"],
  ["type", "Type"],
  ["paper", "Paper"],
  ["motion", "Motion"],
  ["parts", "Parts"],
  ["timeline", "Timeline"],
  ["sheets", "Sheets"],
  ["tp-spec", "Spec"],
];

export function Band({ id, tone = "bond", seed, children, className = "", ledge }: { id?: string; tone?: "bond" | "core" | "chip" | "baltic" | "carbon" | "gum"; seed: number; children: React.ReactNode; className?: string; ledge?: string }) {
  const fills: Record<string, string> = {
    bond: "var(--tp-bg)",
    core: "var(--tp-sheet)",
    chip: "var(--tp-chip)",
    baltic: "var(--tp-baltic)",
    carbon: "#1b1a1f",
    gum: "var(--tp-gum)",
  };
  return (
    <section id={id} className={`tp-band tp-band-${tone} ${className}`} data-ledge={ledge ?? `the edge of ${id ?? "a band"}`}>
      <Tear seed={seed} fill={fills[tone]} />
      <div className="tp-band-in">{children}</div>
    </section>
  );
}

export function Head({ title, deck, n }: { title: string; deck?: string; n: string }) {
  return (
    <header className="tp-head">
      <span className="tp-head-n" aria-hidden>
        {n}
      </span>
      <Mis as="h2" className="tp-h2" ledge={title}>
        {title}
      </Mis>
      {deck ? <p className="tp-deck">{deck}</p> : null}
    </header>
  );
}

export default function Book() {
  const [lights, setLights] = useState<"on" | "off">("on");
  return (
    <div className="tp-book" data-lights={lights}>
      <LightsSync lights={lights} />
      <PaperDefs />
      <Roam />

      <header className="tp-top">
        <a href="#top" className="tp-top-mark" aria-label="Top">
          <Hood size={44} label="" />
        </a>
        <nav aria-label="Sections">
          <ul>
            {INDEX.map(([id, name]) => (
              <li key={id}>
                <a href={`#${id}`}>{name}</a>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className="tp-lights" onClick={() => setLights(lights === "on" ? "off" : "on")} aria-pressed={lights === "off"}>
          {lights === "on" ? "Lights off" : "Lights on"}
        </button>
      </header>

      {/* ------------------------------------------------ 1. idea */}
      <section id="top" className="tp-hero">
        <div className="tp-hero-sheet" data-ledge="the blue sheet" data-spawn>
          <CutSheet lines={["HENIL", "GAJJAR"]} w={1200} h={560} size={262} lengths={[700, 1010]} label="Henil Gajjar" />
          <Pin size={22} className="tp-hero-pin" />
          <Stamp kind="boston" ink="carbon" size={150} rot={-8} className="tp-hero-stamp" />
        </div>
        <div className="tp-hero-idea">
          <p className="tp-lead" data-ledge="the idea">
            I build AI that does real work in messy systems: agents at Waters, evals, small models that beat big ones.
          </p>
          <p className="tp-body">
            So this identity is made the same way. Real paper, two inks, a pin at every joint, nothing smoother than it is. Tuck lives on it.
          </p>
          <div className="tp-hero-tapes">
            <Label>PICK HIM UP BY THE TIP</Label>
            <Label tone="baltic">THROW HIM IF YOU MUST</Label>
            <Label tone="gum">LEAVE HIM AND HE NAPS</Label>
          </div>
        </div>
        <Scrap seed={61} className="tp-hero-who" edges={[false, true, false, true]} ledge="the name tag">
          <span>AI/ML Software Engineer</span>
          <b>Waters · Boston · 4+ years</b>
        </Scrap>
      </section>

      {/* ------------------------------------------------ 2. mark */}
      <Band id="mark" tone="core" seed={101}>
        <Head n="01" title="The mark" deck="It's my hood. I'd like it back. — Tuck" />
        <MarkSection />
      </Band>

      <Band id="tuck" tone="chip" seed={202}>
        <Head n="02" title="Tuck" deck="Cut from four sheets, held together by seven brass pins. He walks on whatever you're reading." />
        <TuckSection />
      </Band>

      <Band id="colour" tone="bond" seed={303}>
        <Head n="03" title="Ink" deck="Two riso inks and a black, on bond. Where the inks cross, a third colour turns up for free." />
        <Colour lights={lights} setLights={setLights} />
      </Band>

      <Band id="type" tone="baltic" seed={404} className="tp-band-dark">
        <Head n="04" title="Type" deck="A stencil plate for the loud parts, a Clarendon for reading." />
        <Type />
      </Band>

      <Band id="paper" tone="bond" seed={505}>
        <Head n="05" title="Paper" deck="Layout is laying things down. Texture is what they're made of." />
        <Layout />
      </Band>

      <Band id="motion" tone="chip" seed={606}>
        <Head n="06" title="Motion" deck="Twelve pictures a second. Nothing glides." />
        <Motion />
      </Band>

      <Band id="parts" tone="core" seed={707}>
        <Head n="07" title="Parts" deck="Everything is a piece of paper that does something when you touch it." />
        <div className="tp-parts">
          <div className="tp-part tp-part-wide">
            <h3 className="tp-h3">Buttons</h3>
            <Buttons />
          </div>
          <div className="tp-part tp-part-wide">
            <h3 className="tp-h3">Nav</h3>
            <Nav />
          </div>
          <div className="tp-part tp-part-full">
            <h3 className="tp-h3">Project cards, and the loose numbers</h3>
            <Cards />
          </div>
          <div className="tp-part">
            <h3 className="tp-h3">Ask</h3>
            <Ask />
          </div>
          <div className="tp-part">
            <h3 className="tp-h3">Toast</h3>
            <ToastDemo />
            <h3 className="tp-h3 tp-mt">Tooltip</h3>
            <TooltipDemo />
          </div>
        </div>
      </Band>

      <Band id="timeline" tone="carbon" seed={808} className="tp-band-dark">
        <Head n="08" title="Timeline" deck="The career on one month axis, the way Trace laid it out. Here it's cut and pinned." />
        <Timeline />
      </Band>

      <Band id="sheets" tone="chip" seed={909}>
        <Head n="09" title="Sheets" deck="Templates at their true sizes, scaled to fit." />
        <Templates />
      </Band>

      <Band id="tp-spec" tone="core" seed={1010}>
        <Head n="10" title="Spec" deck="The written rules. The same words live in docs/identity/paper.md." />
        <Spec />
      </Band>

      <Band tone="baltic" seed={1111} className="tp-band-dark tp-end" ledge="the last sheet">
        <div className="tp-end-in">
          <Hood size={140} tone="onBaltic" rough live label="" />
          <div>
            <p className="tp-end-big">Write to me.</p>
            <a className="tp-end-mail" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <p className="tp-end-tuck">Tuck will be here. Probably asleep.</p>
          </div>
        </div>
      </Band>
    </div>
  );
}

/** The lights live on the root so the page background behind the bands follows. */
function LightsSync({ lights }: { lights: "on" | "off" }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const root = ref.current?.closest(".tp-root") as HTMLElement | null;
    if (root) root.dataset.lights = lights;
  }, [lights]);
  return <span ref={ref} hidden />;
}

/* ------------------------------------------------------------ the mark */

const EXPLORE = [
  { id: "hood", name: "The Hood", line: "His hood from one sheet, the tip hooking off the back, a dark window, two punched eyes.", Mark: Hood, primary: true },
  { id: "curl", name: "The Curl", line: "The tip alone, curling forever. Pretty, but it could belong to anyone.", Mark: Curl },
  { id: "punch", name: "The Punch", line: "His face as a carbon tab. Strong at 16px, but it's a face without a body.", Mark: Punch },
  { id: "over", name: "The Overprint", line: "Two inks, one pin. Says how things are made, not who made them.", Mark: Overprint },
];

function MarkSection() {
  const [grid, setGrid] = useState(false);
  const [stamp, setStamp] = useState(0);
  return (
    <div className="tp-mark">
      <ol className="tp-explore">
        {EXPLORE.map(({ id, name, line, Mark, primary }, i) => (
          <li key={id} className={`tp-explore-card ${primary ? "is-primary" : ""}`} style={{ rotate: `${[-1.2, 0.8, -0.6, 1.1][i]}deg` }} data-ledge={name}>
            <Tape style={{ top: -10, left: "40%", width: 70, height: 20, rotate: `${[-4, 6, -8, 3][i]}deg` }} />
            <div className="tp-explore-art">
              <Mark size={128} />
            </div>
            <h3>{name}</h3>
            <p>{line}</p>
            {primary ? <Stamp kind="ok" ink="gum" size={110} rot={-12} className="tp-explore-ok" /> : null}
          </li>
        ))}
      </ol>

      <div className="tp-primary">
        <div className="tp-primary-art" data-ledge="the big mark">
          <Hood size="100%" rough={!grid} grid={grid} live />
        </div>
        <div className="tp-primary-why">
          <h3 className="tp-h3">Why the Hood won</h3>
          <ul className="tp-why">
            <li>It is Tuck, so the mark and the character are one thing. You meet him on the page and then see him in the tab.</li>
            <li>The hooked tip is the part nobody else has. Take away the face and you still know it.</li>
            <li>It&apos;s cut, not drawn: one sheet for the hood and tip, one for the window, two punches. A printer could make it with scissors.</li>
            <li>At 16px it is a blue shape with a dark window and two lights. Still him.</li>
          </ul>
          <div className="tp-row">
            <button type="button" className="tp-btn tp-btn-bond" style={{ ["--clip" as string]: chipClip(41, 2) }} onClick={() => setGrid(!grid)} aria-pressed={grid}>
              {grid ? "Hide the construction" : "Show the construction"}
            </button>
          </div>
          {grid ? (
            <p className="tp-caption">100-unit square. Dome on circle C (57,55) r33. Tip on circle T (19,21) r10, 15 units wide at the root, 8 at the tassel. Window 34 × 33, r13, laid 2° off true. Eyes on the dashed axes.</p>
          ) : null}
        </div>
      </div>

      <div className="tp-mark-grid">
        <div className="tp-mark-cell tp-sizes">
          <h3 className="tp-h3">Sizes</h3>
          <div className="tp-ladder">
            {[160, 96, 64, 32, 24, 16].map((s) => (
              <figure key={s}>
                <Hood size={s} rough={s > 96} label="" />
                <figcaption>{s}</figcaption>
              </figure>
            ))}
            <figure className="tp-px">
              <Px16 />
              <figcaption>16, real pixels</figcaption>
            </figure>
          </div>
          <p className="tp-caption">From 32px down the small cut takes over: a thicker tip, no tassel, a bigger window.</p>
        </div>

        <div className="tp-mark-cell">
          <h3 className="tp-h3">Avatars</h3>
          <div className="tp-avatars">
            <figure>
              <span className="tp-app">
                <Hood size={96} tone="onBaltic" label="" />
              </span>
              <figcaption>App icon</figcaption>
            </figure>
            <figure>
              <span className="tp-social">
                <Hood size={96} label="" />
              </span>
              <figcaption>Social</figcaption>
            </figure>
            <figure className="tp-tabfig">
              <span className="tp-tabbar">
                <span className="tp-tabbar-tab">
                  <Hood size={16} label="" /> Henil Gajjar
                </span>
              </span>
              <figcaption>Favicon</figcaption>
            </figure>
          </div>
        </div>

        <div className="tp-mark-cell tp-mark-cell-wide">
          <h3 className="tp-h3">On every paper</h3>
          <div className="tp-grounds">
            {(
              [
                ["bond", "color", "Bond"],
                ["chip", "color", "Chipboard"],
                ["baltic", "onBaltic", "Baltic"],
                ["carbon", "onCarbon", "Carbon"],
                ["gum", "onGum", "Gum"],
                ["bruise", "onBaltic", "Bruise"],
                ["bond", "carbon", "One colour"],
              ] as const
            ).map(([bg, tone, name], i) => (
              <figure key={name + i} className={`tp-ground tp-bg-${bg}`}>
                <Hood size={84} tone={tone} label="" />
                <figcaption>{name}</figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="tp-mark-cell tp-mark-cell-wide">
          <h3 className="tp-h3">How it moves</h3>
          <div className="tp-mark-motion">
            <figure>
              <button type="button" className="tp-stampbox" onClick={() => setStamp((n) => n + 1)} aria-label="Stamp the mark again">
                <Hood key={stamp} size={110} className="tp-stamp-in" label="" />
              </button>
              <figcaption>Lands like a stamp. Two frames. Click it.</figcaption>
            </figure>
            <figure>
              <Hood size={110} className="tp-curling" label="" />
              <figcaption>The tip curls in three steps.</figcaption>
            </figure>
            <figure>
              <Hood size={110} className="tp-blinking" label="" />
              <figcaption>Blinks for two frames, now and then.</figcaption>
            </figure>
          </div>
        </div>

        <div className="tp-mark-cell tp-mark-cell-wide">
          <h3 className="tp-h3">Don&apos;t</h3>
          <div className="tp-donts">
            <figure>
              <Hood size={84} className="tp-dont-outline" label="" />
              <figcaption>Outline it</figcaption>
            </figure>
            <figure>
              <Hood size={84} className="tp-dont-grad" label="" />
              <figcaption>Gradient it</figcaption>
            </figure>
            <figure>
              <span className="tp-dont-mouth">
                <Hood size={84} label="" />
                <i />
              </span>
              <figcaption>Give it a mouth</figcaption>
            </figure>
            <figure>
              <Hood size={84} style={{ rotate: "22deg" }} label="" />
              <figcaption>Tilt it past 3°</figcaption>
            </figure>
            <figure>
              <Hood size={84} className="tp-dont-gumeyes" label="" />
              <figcaption>Pink eyes</figcaption>
            </figure>
            <figure>
              <span className="tp-dont-name">
                <Hood size={84} label="" />
                <b>HG</b>
              </span>
              <figcaption>Write in it</figcaption>
            </figure>
          </div>
        </div>

        <div className="tp-mark-cell tp-mark-cell-wide tp-lockups">
          <h3 className="tp-h3">The name, if it has to come along</h3>
          <p className="tp-caption">Secondary only. The mark leads; the name sits beside it at half its height and never grows past it.</p>
          <div className="tp-row tp-row-wrap">
            <Lockup />
            <span className="tp-lockup-dark">
              <Lockup tone="onCarbon" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The 16px mark rasterised for real, then blown up so you can count the pixels. */
function Px16() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    c.width = c.height = 16;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="16" height="16"><path d="${TIP_S}" fill="#0B6FB8"/><path d="${HOOD_S}" fill="#0B6FB8"/><rect x="47" y="40" width="39" height="37" rx="13" fill="#1B1A1F"/><rect x="55" y="49" width="8.5" height="17" rx="4.25" fill="#F2EDE3"/><rect x="70" y="49" width="8.5" height="17" rx="4.25" fill="#F2EDE3"/></svg>`;
    const img = new Image();
    img.onload = () => {
      const g = c.getContext("2d")!;
      g.clearRect(0, 0, 16, 16);
      g.drawImage(img, 0, 0, 16, 16);
    };
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }, []);
  return <canvas ref={ref} className="tp-px16" aria-label="The mark at 16 pixels, enlarged" role="img" />;
}
