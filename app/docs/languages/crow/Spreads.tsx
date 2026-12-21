"use client";

import { useEffect, useRef, useState } from "react";
import Crow, { EXPRS, type ExprName } from "./Crow";
import Wordmark from "./Mark";
import { rook, type RookNews } from "./Rook";
import { Shiny, ShinySvg } from "./Things";
import { EMAIL, LINKS, PATH, QUIRKS, SAMPLE_LINES, STASH, TRAITS } from "./data";

export type SpreadProps = { folio: number; go: (n: number) => void };
type Ground = "persimmon" | "sky" | "bone" | "lichen" | "roost";

/** a heading Rook can stand on */
export function Perch({ children, x = 0, face = 1 }: { children: React.ReactNode; x?: number; face?: number }) {
  // he stands on the first capital, looking along the word
  return (
    <span className="cw-onword">
      {children}
      <span className="cw-capline" data-cw-perch data-cw-x={x} data-cw-face={face} data-cw-size="132" data-cw-stay />
    </span>
  );
}

export function Page({ side, ground, folio, children, className, scroll }: { side: "l" | "r" | "full"; ground: Ground; folio?: number; children: React.ReactNode; className?: string; scroll?: boolean }) {
  return (
    <div className={`cw-page cw-${side} g-${ground}${scroll ? " is-scroll" : ""}${className ? ` ${className}` : ""}`}>
      <div className="cw-pagein">{children}</div>
      {folio !== undefined && <span className="cw-folio">{folio}</span>}
    </div>
  );
}

const useNews = (fn: (n: RookNews) => void) => {
  const ref = useRef(fn);
  useEffect(() => {
    ref.current = fn;
  });
  useEffect(() => {
    const on = (e: Event) => ref.current((e as CustomEvent<RookNews>).detail);
    window.addEventListener("cw:news", on);
    return () => window.removeEventListener("cw:news", on);
  }, []);
};

/* ---------------------------------------------------------------- cover */

export function Cover({ go }: SpreadProps) {
  const [dot, setDot] = useState<"none" | "drop">("none");
  useNews((n) => {
    if (n.type === "dot") setDot(n.placed ? "drop" : "none");
  });
  return (
    <Page side="full" ground="persimmon" className="cw-cover">
      <p className="cw-coverkick">A picture book about the work of</p>
      <Wordmark crow={false} room perch dot={dot} className="cw-coverword" />
      <div className="cw-coverfoot">
        <p className="cw-lede">
          Crows solve puzzles, use tools and keep the shiny things.
          <br />
          So do I. This is Rook. He keeps my work.
        </p>
        <p className="cw-coverwho">
          AI/ML Software Engineer at Waters, in Boston.
          <br />
          <button type="button" className="cw-textbtn" onClick={() => go(1)}>
            Turn the page
          </button>
        </p>
      </div>
      <p className="cw-coverhint">He took the dot off the i. Click him.</p>
    </Page>
  );
}

/* ---------------------------------------------------------------- meet */

function WireArt({ className }: { className?: string }) {
  return (
    <svg className={`cw-wireart${className ? ` ${className}` : ""}`} viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden>
      <path d="M0 3 Q50 5 100 3" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Meet({ folio }: SpreadProps) {
  return (
    <>
      <Page side="l" ground="sky" folio={folio} className="cw-meetl">
        <div className="cw-meetstage">
          <WireArt />
          <span className="cw-perchline" data-cw-perch data-cw-x="0.55" data-cw-face="1" data-cw-size="230" />
        </div>
        <ul className="cw-tryme">
          <li>Come closer and he turns to look.</li>
          <li>Hold still and he studies you.</li>
          <li>Move fast and he jumps.</li>
          <li>Click him and he says something.</li>
          <li>Leave him alone. See what happens.</li>
        </ul>
      </Page>
      <Page side="r" ground="bone" folio={folio + 1} scroll>
        <h2 className="cw-h1">This is Rook.</h2>
        <p className="cw-voice">Technically a crow. Answers to Rook. Will not discuss it.</p>
        <dl className="cw-traits">
          {TRAITS.map((t) => (
            <div key={t.t}>
              <dt>{t.t}</dt>
              <dd>{t.d}</dd>
            </div>
          ))}
        </dl>
        <h3 className="cw-h3">Quirks</h3>
        <ul className="cw-quirks">
          {QUIRKS.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      </Page>
    </>
  );
}

/* ---------------------------------------------------------------- model sheet */

function Note({ children, className, style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <span className={`cw-note${className ? ` ${className}` : ""}`} style={style}>
      {children}
    </span>
  );
}

export function Sheet({ folio }: SpreadProps) {
  return (
    <Page side="full" ground="bone" folio={folio} className="cw-sheet" scroll>
      <div className="cw-sheethead">
        <h2 className="cw-h2">
          <Perch>Model sheet</Perch>
        </h2>
        <Note className="is-title">Rook. Turnaround, construction, silhouette.</Note>
      </div>
      <div className="cw-turn">
        <figure>
          <div className="cw-turnart">
            <Crow view="front" />
          </div>
          <figcaption>Front</figcaption>
          <Note style={{ left: "58%", top: "2%" }}>eyes sit on the sides. he looks at you with one.</Note>
        </figure>
        <figure>
          <div className="cw-turnart">
            <Crow view="three" />
          </div>
          <figcaption>Three-quarter</figcaption>
          <Note style={{ left: "6%", top: "6%" }}>far eye: smaller, always shown</Note>
        </figure>
        <figure className="is-big">
          <div className="cw-turnart">
            <Crow view="side" construct />
          </div>
          <figcaption>Side. His best side, he says.</figcaption>
          <Note style={{ left: "70%", top: "-2%" }}>beak = one head long. forehead runs straight into it.</Note>
          <Note style={{ left: "26%", top: "-4%" }}>one feather. never flat. never fixed.</Note>
          <Note style={{ left: "-4%", top: "44%" }}>sheen: 3 slivers max, never flat colour</Note>
          <Note style={{ left: "2%", top: "90%" }}>3 toes forward, 1 back. one 4px line.</Note>
          <Note style={{ left: "84%", top: "34%" }}>lids half down: resting face</Note>
        </figure>
      </div>
      <div className="cw-sil">
        <div className="cw-silrow">
          {(["side", "three", "front", "fly"] as const).map((v) => (
            <Crow key={v} view={v} silhouette />
          ))}
        </div>
        <p className="cw-cap">
          The silhouette test. In solid ink he&apos;s still Rook: the long beak, the square tail, and that one bad feather do the work.
        </p>
      </div>
      <dl className="cw-rules">
        <div>
          <dt>Shapes</dt>
          <dd>A circle head, a teardrop body, a leaf wing, a wedge tail, two wedges for the beak. Nothing else.</dd>
        </div>
        <div>
          <dt>Line</dt>
          <dd>No outlines. Detail is cut out of the ink in the colour of the page.</dd>
        </div>
        <div>
          <dt>Proportion</dt>
          <dd>Head 1, body 2.2, beak 1. Legs never longer than the head is wide.</dd>
        </div>
        <div>
          <dt>Light</dt>
          <dd>From the upper left. The sheen sits on the top edges and moves with you.</dd>
        </div>
      </dl>
    </Page>
  );
}

/* ---------------------------------------------------------------- faces and moves */

const FACES: { e: ExprName; name: string; when: string }[] = [
  { e: "smug", name: "Resting", when: "Default. Half lids. Mildly above it all." },
  { e: "curious", name: "Curious", when: "Something new holds still near him." },
  { e: "surprised", name: "Startled", when: "Fast moves. Lasts half a second." },
  { e: "suspicious", name: "Suspicious", when: "You hovered and didn't click." },
  { e: "caw", name: "Caw", when: "Click him. He talks." },
  { e: "pleased", name: "Pleased", when: "Something worked. Brass in hand." },
  { e: "bored", name: "Bored", when: "Nobody's around. Looks away." },
  { e: "asleep", name: "Asleep", when: "Night where you are." },
];

const POSES = [
  { c: "hop", name: "Hop", when: "Toward you, one step at a time." },
  { c: "flap", name: "Flap", when: "Startled, or leaving." },
  { c: "preen", name: "Preen", when: "Idle for a while." },
  { c: "peck", name: "Pick up", when: "Anything brass." },
  { c: "carry", name: "Carry", when: "Takes it with him." },
  { c: "sleep", name: "Sleep", when: "Breathes slow. Click to wake." },
] as const;

export function Faces({ folio }: SpreadProps) {
  return (
    <>
      <Page side="l" ground="bone" folio={folio} scroll>
        <h2 className="cw-h2">
          <Perch>Faces</Perch>
        </h2>
        <p className="cw-body">Two lids and a beak do all the acting. He never gets eyebrows, cheeks or a smile.</p>
        <div className="cw-faces">
          {FACES.map((f) => (
            <figure key={f.e} onPointerEnter={() => rook({ type: "expr", expr: f.e })} onPointerLeave={() => rook({ type: "expr", expr: null })}>
              <div className="cw-faceart">
                <Crow expr={EXPRS[f.e]} className="is-head" />
              </div>
              <figcaption>
                <b>{f.name}</b> {f.when}
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="cw-cap">Hover a face and the real Rook pulls it too.</p>
      </Page>
      <Page side="r" ground="lichen" folio={folio + 1} scroll>
        <h2 className="cw-h2">Moves</h2>
        <div className="cw-poses">
          {POSES.map((p) => (
            <figure key={p.c} className={`cw-pose is-${p.c}`}>
              <div className="cw-poseart">
                <Crow expr={p.c === "sleep" ? "asleep" : p.c === "flap" ? "surprised" : "smug"} carry={p.c === "carry" ? "coin" : p.c === "peck" ? "key" : null} carrySize={40} />
                {p.c === "hop" && <span className="cw-shadow" />}
              </div>
              <figcaption>
                <b>{p.name}</b> {p.when}
              </figcaption>
            </figure>
          ))}
        </div>
      </Page>
    </>
  );
}

/* ---------------------------------------------------------------- behaviour */

function Bubble({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={`cw-say${className ? ` ${className}` : ""}`}>{children}</p>;
}

function Vignette({ name, line, children, className }: { name: string; line: string; children: React.ReactNode; className?: string }) {
  return (
    <figure className={`cw-vig${className ? ` ${className}` : ""}`}>
      <div className="cw-vigart">
        {children}
        <Bubble>{line}</Bubble>
      </div>
      <figcaption>{name}</figcaption>
    </figure>
  );
}

export function Behaviour({ folio }: SpreadProps) {
  const [night, setNight] = useState(false);
  return (
    <>
      <Page side="l" ground="lichen" folio={folio} scroll>
        <h2 className="cw-h2">
          <Perch>How he behaves</Perch>
        </h2>
        <div className="cw-dodont">
          <div>
            <h3 className="cw-h3">He does</h3>
            <ul>
              <li>Look at what you look at.</li>
              <li>Hop toward you, never run.</li>
              <li>Hold still while you read.</li>
              <li>Pick up anything brass, and give it back when you leave.</li>
              <li>Keep your time. Sleeps at night.</li>
              <li>Talk in seven words or fewer.</li>
            </ul>
          </div>
          <div>
            <h3 className="cw-h3">He never</h3>
            <ul>
              <li>Winks, blushes, smiles or gets hearts.</li>
              <li>Wears a hat, holds a laptop, or plays any role but crow.</li>
              <li>Stands on text you&apos;re reading, or on a button.</li>
              <li>Begs for a click.</li>
              <li>Explains his jokes.</li>
              <li>Says anything about my work that isn&apos;t true.</li>
            </ul>
          </div>
        </div>
        <h3 className="cw-h3">Try him</h3>
        <div className="cw-try">
          <button type="button" className="cw-pebble" onClick={() => rook({ type: "caw" })}>
            Caw
          </button>
          <button type="button" className="cw-pebble" onClick={() => rook({ type: "flap" })}>
            Startle him
          </button>
          <button type="button" className="cw-pebble" onClick={() => rook({ type: "preen" })}>
            Let him preen
          </button>
          <button type="button" className="cw-pebble" onClick={() => rook({ type: "pebble" })}>
            Drop a pebble
          </button>
          <button
            type="button"
            className="cw-pebble is-brass"
            onClick={() => {
              rook({ type: "night", on: !night });
              setNight(!night);
            }}
          >
            {night ? "Wake him" : "Pretend it's 2am"}
          </button>
        </div>
        <h3 className="cw-h3">In his own words</h3>
        <div className="cw-lines">
          {SAMPLE_LINES.map((l) => (
            <Bubble key={l}>{l}</Bubble>
          ))}
        </div>
      </Page>
      <Page side="r" ground="bone" folio={folio + 1} scroll>
        <h2 className="cw-h2">Where he shows up</h2>
        <div className="cw-vigs">
          <Vignette name="Hello" line="I remember faces. Yours is new.">
            <Crow expr="pleased" />
          </Vignette>
          <Vignette name="Loading" line="Hold on." className="is-loading">
            <Crow expr="smug" carry="pebble" carrySize={22} className="cw-pose is-hop" />
            <span className="cw-pebbles" aria-hidden>
              <i />
              <i />
              <i />
            </span>
          </Vignette>
          <Vignette name="Empty" line="Nothing shiny yet." className="is-empty">
            <Crow expr="bored" />
            <Nest small />
          </Vignette>
          <Vignette name="Error" line="I dropped something. One second." className="is-error">
            <Crow expr="suspicious" />
            <svg className="cw-fallen" viewBox="-16 -18 32 32" aria-hidden>
              <g transform="rotate(70)">
                <Shiny kind="key" />
              </g>
            </svg>
          </Vignette>
          <Vignette name="Success" line="Got it." className="is-success">
            <Crow expr="pleased" carry="coin" carrySize={26} />
          </Vignette>
          <Vignette name="404" line="Nothing here. I checked. Twice." className="is-404">
            <Crow expr="curious" className="is-peer" />
            <span className="cw-hole" aria-hidden />
          </Vignette>
        </div>
      </Page>
    </>
  );
}

/* ---------------------------------------------------------------- the stash */

function Nest({ small }: { small?: boolean }) {
  // a bowl of thin bent twigs, crossing each other. Fixed numbers, so server and client agree.
  const n = small ? 22 : 70;
  const twigs = Array.from({ length: n }, (_, i) => {
    const r = (k: number) => ((i * k) % 97) / 97;
    const y = 14 + r(37) * 16;
    const half = 30 + 16 * Math.sin((Math.PI * (y - 10)) / 22);
    const x1 = 50 - half + r(53) * 18;
    const x2 = 50 + half - r(29) * 18;
    const dip = 2 + r(71) * 4;
    const tilt = (r(17) - 0.5) * 6;
    return `M${x1.toFixed(1)} ${(y - tilt).toFixed(1)} Q50 ${(y + dip).toFixed(1)} ${x2.toFixed(1)} ${(y + tilt).toFixed(1)}`;
  }).join(" ");
  return (
    <svg className={`cw-nest${small ? " is-small" : ""}`} viewBox="0 0 100 34" aria-hidden>
      <path d="M8 16 Q50 44 92 16 Q50 26 8 16 Z" className="cw-nestbed" />
      <path d={twigs} className="cw-twigs" />
    </svg>
  );
}

export function StashSpread({ folio }: SpreadProps) {
  const [open, setOpen] = useState<string>(STASH[0].id);
  const [taken, setTaken] = useState<string | null>(null);
  const leave = useRef(0);
  const item = STASH.find((s) => s.id === open);
  return (
    <>
      <Page side="l" ground="roost" folio={folio} className="cw-stashl">
        <h2 className="cw-h1 is-bone">The stash</h2>
        <p className="cw-voice is-bone">Everything here is mine. He just made it.</p>
        <div className="cw-hoard">
          <Nest />
          <span className="cw-nestperch" data-cw-perch data-cw-x="0.12" data-cw-face="1" data-cw-size="170" />
          {STASH.map((s, i) => (
            <button
              key={s.id}
              type="button"
              data-cw-size="170"
              className={`cw-hoarditem is-${i}${open === s.id ? " is-open" : ""}${taken === s.id ? " is-taken" : ""}`}
              onPointerEnter={(e) => {
                window.clearTimeout(leave.current);
                const el = e.currentTarget;
                rook({ type: "inspect", el, kind: s.kind, line: s.rook });
                setTaken(s.id);
              }}
              onPointerLeave={() => {
                leave.current = window.setTimeout(() => {
                  rook({ type: "release" });
                  setTaken(null);
                }, 900);
              }}
              onClick={() => setOpen(s.id)}
            >
              <ShinySvg kind={s.kind} size={64} />
              <span className="cw-hoardval">{s.value}</span>
              <span className="cw-hoardname">{s.name}</span>
            </button>
          ))}
        </div>
      </Page>
      <Page side="r" ground="roost" folio={folio + 1} className="cw-stashr">
        {item && (
          <article className="cw-tag" key={item.id}>
            <span className="cw-tagstring" aria-hidden />
            <span className="cw-taghole" aria-hidden />
            <ShinySvg kind={item.kind} size={72} />
            <h3 className="cw-tagname">{item.name}</h3>
            <p className="cw-tagline">{item.line}</p>
            <p className="cw-tagnum">
              {item.value}
              <span>{item.label}</span>
            </p>
            <p className="cw-tagnote">{item.note}</p>
            {item.href && (
              <a className="cw-link" href={item.href} target="_blank" rel="noreferrer">
                See it on GitHub
              </a>
            )}
          </article>
        )}
        <p className="cw-cap is-bone cw-stashhint">Hover a thing and he comes to get it. Click it to read the tag.</p>
      </Page>
    </>
  );
}

/* ---------------------------------------------------------------- the pitcher */

const RUNS = 19;
const FROM = 17.3;
const TO = 44.9;

export function Pitcher({ folio }: SpreadProps) {
  const [n, setN] = useState(0);
  const [drops, setDrops] = useState<number[]>([]);
  const pass = n >= RUNS ? TO : FROM + ((TO - FROM) * n) / RUNS;
  const level = 0.2 + (pass / 100) * 1.3; // fraction of the pitcher's height
  const drop = () => {
    if (n >= RUNS) return;
    const k = n + 1;
    setN(k);
    setDrops((d) => [...d.slice(-6), k]);
    if (k === RUNS) rook({ type: "caw", line: "Told you." });
    else if (k === 1) rook({ type: "say", line: "Watch." });
  };
  return (
    <>
      <Page side="l" ground="sky" folio={folio} className="cw-pitcherl">
        <div className="cw-pitcher" onClick={drop}>
          <svg viewBox="0 0 200 240" aria-hidden className="cw-pitchsvg">
            <defs>
              <clipPath id="cw-jar">
                <path d="M54 40 C54 70 34 90 34 140 C34 200 60 228 100 228 C140 228 166 200 166 140 C166 90 146 70 146 40 Z" />
              </clipPath>
            </defs>
            <g clipPath="url(#cw-jar)">
              <rect x={0} y={228 - 188 * level} width={200} height={240} className="cw-water" />
              <path d={`M0 ${228 - 188 * level} Q50 ${224 - 188 * level} 100 ${228 - 188 * level} T200 ${228 - 188 * level}`} className="cw-waterline" />
              {Array.from({ length: n }, (_, i) => (
                <ellipse key={i} cx={52 + ((i * 47) % 96)} cy={220 - Math.floor(i / 5) * 9 - ((i * 13) % 5)} rx={10} ry={7} className="cw-stone" />
              ))}
            </g>
            <path d="M54 40 C54 70 34 90 34 140 C34 200 60 228 100 228 C140 228 166 200 166 140 C166 90 146 70 146 40" className="cw-glass" />
            <path d="M146 64 C176 64 186 96 160 120" className="cw-glass" />
            <path d="M48 40 H152" className="cw-rim" />
            <path d="M60 80 C50 110 48 150 56 190" className="cw-glassshine" />
          </svg>
          {drops.map((d) => (
            <span key={d} className="cw-falling" />
          ))}
          <span className="cw-rimperch" data-cw-perch data-cw-x="0.6" data-cw-face="-1" data-cw-size="150" />
        </div>
        <div className="cw-pile" aria-hidden>
          {Array.from({ length: RUNS - n }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      </Page>
      <Page side="r" ground="bone" folio={folio + 1} scroll>
        <h2 className="cw-h1">The pitcher</h2>
        <p className="cw-body">
          Aesop got there first. A thirsty crow finds a pitcher with the water too low to reach, so he drops in pebbles, one at a time, until it rises.
        </p>
        <p className="cw-body">
          Verilog Coder went the same way. A small model wrote Verilog that passed {FROM}% of the time. Nineteen fine-tuning runs later it passed {TO}%, and beat a base model nine times its size.
        </p>
        <div className="cw-meter">
          <span className="cw-meterbig">{pass.toFixed(1)}%</span>
          <span className="cw-metersub">
            pass@1 · run {n} of {RUNS}
          </span>
        </div>
        <div className="cw-try">
          <button type="button" className="cw-pebble is-brass" onClick={drop} disabled={n >= RUNS}>
            {n >= RUNS ? "Full enough" : "Drop a pebble"}
          </button>
          {n > 0 && (
            <button type="button" className="cw-textbtn" onClick={() => setN(0)}>
              Pour it out
            </button>
          )}
        </div>
        <a className="cw-link" href={STASH[1].href} target="_blank" rel="noreferrer">
          Verilog Coder on GitHub
        </a>
      </Page>
    </>
  );
}

/* ---------------------------------------------------------------- the way here */

export function Path({ folio }: SpreadProps) {
  const leave = useRef(0);
  return (
    <Page side="full" ground="persimmon" folio={folio} className="cw-path" scroll>
      <h2 className="cw-h1">The way here</h2>
      <p className="cw-voice">He followed me from Ahmedabad. Says he didn&apos;t.</p>
      <div className="cw-pathwire">
        <WireArt />
        <span className="cw-pathperch" data-cw-perch data-cw-x="0.02" data-cw-face="1" />
        <ol className="cw-stops">
          {PATH.map((p) => (
            <li
              key={p.year + p.place}
              onPointerEnter={(e) => {
                window.clearTimeout(leave.current);
                rook({ type: "inspect", el: e.currentTarget.querySelector(".cw-knot")!, line: p.place === "Boston" ? "Cold. Lots of crows." : undefined });
              }}
              onPointerLeave={() => {
                leave.current = window.setTimeout(() => rook({ type: "release", line: "" }), 1400);
              }}
            >
              <span className="cw-knot" />
              <span className="cw-stopstring" aria-hidden />
              <div className="cw-stoptag">
                <span className="cw-stopyear">{p.year}</span>
                <span className="cw-stopplace">{p.place}</span>
                <b>{p.title}</b>
                <p>{p.line}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Page>
  );
}

/* ---------------------------------------------------------------- back cover */

export function Back({ go }: SpreadProps) {
  return (
    <Page side="full" ground="roost" className="cw-back">
      <svg className="cw-moon" viewBox="0 0 100 100" aria-hidden>
        <circle cx={50} cy={50} r={40} />
        <circle cx={66} cy={40} r={36} className="cw-moonbite" />
      </svg>
      <h2 className="cw-h1 is-bone">Leave something shiny.</h2>
      <p className="cw-voice is-bone">He reads everything first. I answer it.</p>
      <a className="cw-mail" href={`mailto:${EMAIL}`}>
        {EMAIL}
      </a>
      <ul className="cw-backlinks">
        <li>
          <a href={LINKS.github} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </li>
        <li>
          <a href={LINKS.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </li>
        <li>
          <a href={LINKS.scholar} target="_blank" rel="noreferrer">
            Scholar
          </a>
        </li>
        <li>
          <a href={LINKS.huggingface} target="_blank" rel="noreferrer">
            Hugging Face
          </a>
        </li>
      </ul>
      <div className="cw-backwire">
        <WireArt />
        <span className="cw-perchline" data-cw-perch data-cw-x="0.7" data-cw-face="-1" data-cw-size="190" />
      </div>
      <div className="cw-backfoot">
        <Wordmark crow={false} dot="home" className="cw-backword" ink="var(--cw-bone)" />
        <button type="button" className="cw-textbtn is-bone" onClick={() => go(0)}>
          Back to the cover
        </button>
      </div>
    </Page>
  );
}
