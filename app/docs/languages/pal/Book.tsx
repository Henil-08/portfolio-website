"use client";

// Tuck: a field guide. Laid out like the booklet that came in the box with a game: one colour
// per spread, big pixel heads, a folio at the foot of each page. Tuck himself is loose on top
// of all of it (Pal.tsx) and every heading, card and button is something he can stand on.
import Pal from "./Pal";
import Sprite from "./Sprite";
import { Lockup, Wordmark } from "./Logo";
import { Ask, Btn, Card, Commands, CopyEmail, Log, Nav, Path, Shelf, Tip } from "./Parts";
import Templates from "./Templates";
import { DOES, EMAIL, LINES, NEVER, QUIRKS, TRAITS, WORK } from "./data";
import { ANIM, VIEWS, type Cell } from "./sprites";

/* ------------------------------------------------------------ props for the little stages */

const line = (): Cell[] => Array.from({ length: 32 }, (_, i) => ({ x: i - 3, y: 20, k: "k" }));
const GROUND = (): Cell[] => line();
const BOX = (): Cell[] =>
  [
    "kk.......kk",
    ".kk.....kk.",
    "..kkkkkkk..",
    "..krrrrrk..",
    "..krdrrrk..",
    "..krrrrrk..",
    "..krrrrdk..",
    "..kkkkkkk..",
  ].flatMap((r, y) => [...r].flatMap((k, x) => (k === "." ? [] : [{ x: x + 16, y: y + 12, k }]))).concat(line());
const SIGN = (): Cell[] =>
  [
    "kkkkkkkkk",
    "kyyyyyyyk",
    "kyyyyyyyk",
    "kkkkkkkkk",
    "...kkk...",
    "...kyk...",
    "...kyk...",
    "...kyk...",
    "...kyk...",
    "...kyk...",
    "...kyk...",
  ].flatMap((r, y) => [...r].flatMap((k, x) => (k === "." ? [] : [{ x: x + 18, y: y + 9, k }]))).concat(line());
const BROKEN = (): Cell[] =>
  [
    "kkkkk.......",
    "kyyyyk..kkk.",
    "kyyyyyk.kyk.",
    "kyyyyyykkyyk",
    "kkkkkkkkkkkk",
  ].flatMap((r, y) => [...r].flatMap((k, x) => (k === "." ? [] : [{ x: x + 16, y: y + 15, k }]))).concat(line());
const DOTS = (t: number): Cell[] => {
  const off = Math.floor(t * 10) % 5;
  return Array.from({ length: 8 }, (_, i) => ({ x: i * 5 - off - 1, y: 22, k: "k" })).concat(line());
};
const CRATE = (): Cell[] =>
  ["kkkkkkkk", "krrrrrrk", "krdrrdrk", "krrrrrrk", "kkkkkkkk"].flatMap((r, y) => [...r].flatMap((k, x) => (k === "." ? [] : [{ x: x + 7, y: y - 7, k }])));
const CONFETTI = (t: number): Cell[] =>
  Array.from({ length: 12 }, (_, i) => ({ x: (i * 7 + 2) % 26 - 2, y: Math.floor((t * 12 + i * 9) % 30) - 8, k: ["r", "e", "y", "m"][i % 4] }));

const STAGES = [
  { id: "hello", name: "Hello", say: "Morning.", steps: [{ anim: "wave", expr: "happy", dur: 2.4 }, { anim: "idle", dur: 1.6 }], props: GROUND },
  { id: "loading", name: "Loading", say: "Fetching. Don't watch.", steps: [{ anim: "carry", dur: 4 }], props: DOTS, over: CRATE },
  { id: "empty", name: "Empty", say: "Nothing here yet. I looked twice.", steps: [{ anim: "knock", dur: 1.4 }, { anim: "idle", expr: "down", dur: 1.4 }, { anim: "idle", expr: "flat", dur: 1.8 }], props: BOX },
  { id: "error", name: "Error", say: "Something broke. Not me.", steps: [{ anim: "idle", expr: "back", dur: 1.2 }, { anim: "idle", expr: "flat", dur: 2.4 }, { anim: "idle", expr: "blink", dur: 0.15 }, { anim: "idle", expr: "flat", dur: 1 }], props: BROKEN },
  { id: "success", name: "Success", say: "Done. Obviously.", steps: [{ anim: "celebrate", dur: 2 }, { anim: "idle", expr: "happy", dur: 1.2 }], props: GROUND, over: CONFETTI },
  { id: "lost", name: "404", say: "I walked the whole page. It isn't here.", steps: [{ anim: "idle", expr: "back", dur: 1 }, { anim: "idle", expr: "right", dur: 1 }, { anim: "idle", expr: "up", dur: 1.2 }, { anim: "idle", expr: "flat", dur: 1.6 }], props: SIGN },
];

const FACES: [string, string][] = [
  ["calm", "Listening"],
  ["blink", "Blink"],
  ["up", "Looking up"],
  ["back", "Over his shoulder"],
  ["down", "Reading"],
  ["curious", "Curious"],
  ["shock", "Startled"],
  ["flat", "Unimpressed"],
  ["happy", "Pleased"],
  ["sleepy", "Fading"],
  ["struggle", "Objecting"],
  ["sleep", "Out"],
];

const MOVES: [string, string][] = [
  ["idle", "Idle"],
  ["walk", "Walk"],
  ["climb", "Climb"],
  ["sit", "Sit, legs out"],
  ["fall", "Fall"],
  ["land", "Land"],
  ["carried", "Held by the hood"],
  ["struggle", "Struggle"],
  ["carry", "Carry"],
  ["read", "Read"],
  ["think", "Think"],
  ["wave", "Wave"],
  ["celebrate", "Cheer"],
  ["yawn", "Yawn"],
  ["knock", "Knock"],
  ["sleep", "Sleep"],
];

const PAINT = [
  { name: "Ember", hex: "#E4572E", role: "Tuck. The one loud colour on any screen: if it's ember, it's him or it's the next thing to press.", ink: "bone" },
  { name: "Ink", hex: "#16122A", role: "Outlines and words. Never pure black.", ink: "bone" },
  { name: "Bone", hex: "#F2E8D5", role: "Paper, and his eyes.", ink: "ink" },
  { name: "Mustard", hex: "#F5C344", role: "His scarf. Numbers worth stopping for.", ink: "ink" },
  { name: "Moss", hex: "#2E6A4F", role: "Ground. Things that are done.", ink: "bone" },
  { name: "Indigo", hex: "#2B2558", role: "Night, and the title screen.", ink: "bone" },
];

const RECOLOUR = { w: "#3E6DD8", s: "#2A4C9E" };
const HEAD = { ...ANIM.idle.frames[0], cells: ANIM.idle.frames[0].cells.filter((c) => c.y <= 12) };

function Folio({ n }: { n: number }) {
  return <p className="pl-folio">{n}</p>;
}

export default function Book() {
  return (
    <main className="pl-book">
      <Pal />

      {/* ---------------------------------------------------- title */}
      <section className="pl-spread pl-indigo pl-title">
        <div className="pl-title-inner">
          <p className="pl-title-kicker">A field guide to Tuck, who lives on my pages</p>
          <h1 className="pl-title-name">
            <span className="pl-ledge-line" data-ledge="HENIL">
              <Wordmark text="HENIL" fit="GAJJAR" max={21} label="Henil" />
            </span>
            <span className="pl-ledge-line" data-ledge="GAJJAR" data-spawn>
              <Wordmark text="GAJJAR" fit="GAJJAR" max={21} label="Gajjar" />
            </span>
          </h1>
          <div className="pl-title-how">
            <p>
              <b>Drag</b> to pick him up by the hood.
            </p>
            <p>
              <b>Throw</b> him, if you must.
            </p>
            <p>
              <b>Leave</b>&nbsp;him alone and he&apos;ll nap.
            </p>
          </div>
        </div>
        <div className="pl-grass" data-ledge="the grass" />
      </section>

      {/* ---------------------------------------------------- why */}
      <section className="pl-spread pl-bone pl-why">
        <h2 className="pl-h" data-ledge="the question">
          Why is there a creature on my site?
        </h2>
        <div className="pl-why-body">
          <p className="pl-big">
            Most of what I build is software that gets on with a job by itself. Agents that plan the work, do it, and try again when a step fails.
          </p>
          <p className="pl-big">
            Tuck is that idea with a scarf on. He walks the page, looks at what&apos;s there, carries things to where they belong, and naps when nobody needs him.
          </p>
          <p className="pl-sign">
            Henil Gajjar · {"AI/ML Software Engineer at Waters"} · Boston
          </p>
        </div>
        <Folio n={2} />
      </section>

      {/* ---------------------------------------------------- meet */}
      <section className="pl-spread pl-mustard pl-meet">
        <h2 className="pl-h" data-ledge="Meet Tuck">
          Meet Tuck
        </h2>
        <div className="pl-meet-grid">
          <div className="pl-sheet" data-ledge="the model sheet">
            {VIEWS.map((v) => (
              <figure key={v.id}>
                <Sprite frame={v.frame} scale={6} w={24} h={28} oy={5} ox={1} label={`Tuck, ${v.label.toLowerCase()} view`} />
                <figcaption>{v.label}</figcaption>
              </figure>
            ))}
            <div className="pl-sheet-ruler" aria-hidden>
              <span>20 px, hood up</span>
            </div>
          </div>
          <div className="pl-shadows">
            <p className="pl-shadows-head">Silhouette test</p>
            <div className="pl-shadows-row">
              {VIEWS.map((v) => (
                <Sprite key={v.id} frame={v.frame} scale={3} w={24} h={28} oy={5} ox={1} mono="#16122A" blink={false} />
              ))}
              {(["fall", "sit", "carried", "read"] as const).map((a) => (
                <Sprite key={a} frame={ANIM[a].frames[0]} scale={3} w={26} h={30} oy={6} mono="#16122A" blink={false} />
              ))}
            </div>
            <p>Every pose reads in solid black. The curl of the hood is the giveaway: nobody else has it.</p>
          </div>
          <div className="pl-bio">
            <p className="pl-bio-lede">
              Small, ember, hooded, and quietly sure of himself. Twenty pixels tall with the hood up. He came with the site and decided to stay.
            </p>
            <dl>
              {TRAITS.map((t) => (
                <div key={t.t}>
                  <dt>{t.t}</dt>
                  <dd>{t.q}</dd>
                </div>
              ))}
            </dl>
            <ul className="pl-quirks">
              {QUIRKS.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
            <p className="pl-build">
              Built from three shapes: a dome with a curl, a bell, two boots. One ink outline. Light from the front right, so his back is always in shade.
            </p>
          </div>
        </div>
        <Folio n={3} />
      </section>

      {/* ---------------------------------------------------- faces + moves */}
      <section className="pl-spread pl-bone pl-faces">
        <h2 className="pl-h" data-ledge="Faces">
          Faces
        </h2>
        <p className="pl-intro">Two eyes, two pixels each, in the shadow of the hood. That&apos;s all the acting he gets, and it&apos;s plenty.</p>
        <div className="pl-face-grid">
          {FACES.map(([e, n]) => (
            <figure key={e} className="pl-face">
              <Sprite frame={HEAD} expr={e} scale={8} w={21} h={14} oy={1} ox={0} blink={false} />
              <figcaption>{n}</figcaption>
            </figure>
          ))}
        </div>
        <Folio n={4} />
      </section>

      <section className="pl-spread pl-indigo pl-moves">
        <h2 className="pl-h" data-ledge="Moves">
          Moves
        </h2>
        <p className="pl-intro">Every frame is placed by hand on the same grid. Nothing is tweened, rotated or smoothed: when he moves, he moves a whole pixel.</p>
        <div className="pl-move-grid">
          {MOVES.map(([a, n]) => (
            <figure key={a} className="pl-move" data-ledge={n}>
              <Sprite anim={a} scale={4} w={28} h={31} oy={7} ox={3} over={a === "carry" ? CRATE : undefined} />
              <figcaption>
                <b>{n}</b> {ANIM[a].frames.length} frames · {ANIM[a].fps} fps
              </figcaption>
            </figure>
          ))}
        </div>
        <Folio n={5} />
      </section>

      {/* ---------------------------------------------------- rules + states */}
      <section className="pl-spread pl-moss pl-rules">
        <h2 className="pl-h" data-ledge="House rules">
          House rules
        </h2>
        <div className="pl-rules-grid">
          <div>
            <h3>He does</h3>
            <ul>
              {DOES.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>He never</h3>
            <ul className="pl-never">
              {NEVER.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
          <div className="pl-lines">
            <h3>In his own words</h3>
            {LINES.map((l, i) => (
              <p key={l} className="pl-bubble" style={{ ["--i" as string]: i }}>
                {l}
              </p>
            ))}
          </div>
        </div>
        <h3 className="pl-states-head" data-ledge="Where he shows up">
          Where he shows up
        </h3>
        <div className="pl-states">
          {STAGES.map((s) => (
            <figure key={s.id} className="pl-state">
              <div className="pl-state-stage">
                <p className="pl-state-say">{s.say}</p>
                <Sprite steps={s.steps} props={s.props} over={s.over} scale={5} w={32} h={25} oy={3} ox={5} />
              </div>
              <figcaption>{s.name}</figcaption>
            </figure>
          ))}
        </div>
        <Folio n={6} />
      </section>

      {/* ---------------------------------------------------- the title (logo) */}
      <section className="pl-spread pl-indigo pl-logo">
        <h2 className="pl-h" data-ledge="The title">
          The title
        </h2>
        <p className="pl-intro">
          My whole name, in capitals we drew ourselves, on an eight-row grid. The two J&apos;s hang below the line like legs off a ledge. Tuck stands in the gap the short first line leaves.
        </p>
        <div className="pl-logo-primary" data-ledge="the primary lockup">
          <Lockup kind="stacked" theme="indigo" cell={5} />
          <p>Primary</p>
        </div>
        <div className="pl-logo-row">
          <div className="pl-logo-second pl-tile-bone">
            <Lockup kind="line" theme="bone" cell={3} />
            <p>Secondary, for one line</p>
          </div>
          <div className="pl-logo-symbol">
            <div className="pl-avatars">
              <span className="pl-av pl-av-mustard">
                <Lockup kind="symbol" theme="mustard" cell={6} />
              </span>
              <span className="pl-av pl-av-round pl-av-bone">
                <Lockup kind="symbol" theme="bone" cell={4} />
              </span>
              <span className="pl-av pl-av-small pl-av-indigo">
                <Lockup kind="symbol" theme="indigo" cell={2} />
              </span>
            </div>
            <p>Symbol and avatars. His head, nothing else.</p>
          </div>
        </div>
        <div className="pl-logo-grounds">
          {(["bone", "ember", "moss", "mustard"] as const).map((t) => (
            <div key={t} className={`pl-ground pl-tile-${t}`}>
              <Lockup kind="stacked" theme={t} cell={2} live={false} />
            </div>
          ))}
        </div>
        <h3 className="pl-donts-head">Please don&apos;t</h3>
        <div className="pl-donts">
          <figure>
            <div className="pl-dont-art">
              <span className="pl-dont-lower">henil</span>
            </div>
            <figcaption>Type it in lowercase. It&apos;s drawn, in capitals.</figcaption>
          </figure>
          <figure>
            <div className="pl-dont-art">
              <Sprite anim="idle" paint={RECOLOUR} scale={4} w={24} h={26} oy={4} ox={1} />
            </div>
            <figcaption>Recolour him. He&apos;s ember.</figcaption>
          </figure>
          <figure>
            <div className="pl-dont-art pl-dont-blur">
              <Sprite anim="idle" scale={4} w={24} h={26} oy={4} ox={1} />
            </div>
            <figcaption>Smooth him. Pixels or nothing.</figcaption>
          </figure>
          <figure>
            <div className="pl-dont-art pl-dont-tilt">
              <Sprite anim="idle" scale={4} w={24} h={26} oy={4} ox={1} />
            </div>
            <figcaption>Tilt him. He falls over on his own.</figcaption>
          </figure>
        </div>
        <Folio n={7} />
      </section>

      {/* ---------------------------------------------------- paint + letters */}
      <section className="pl-spread pl-bone pl-paint">
        <h2 className="pl-h" data-ledge="Paint">
          Paint
        </h2>
        <div className="pl-swatches">
          {PAINT.map((p) => (
            <div key={p.name} className={`pl-swatch pl-ink-${p.ink}`} style={{ background: p.hex }} data-ledge={p.name}>
              <p className="pl-swatch-name">{p.name}</p>
              <p className="pl-swatch-hex">{p.hex}</p>
              <p className="pl-swatch-role">{p.role}</p>
            </div>
          ))}
        </div>
        <div className="pl-textures">
          <div className="pl-tex pl-tex-dither">
            <span>Dither, for shade</span>
          </div>
          <div className="pl-tex pl-tex-crenel">
            <span>Crenel, where pages meet</span>
          </div>
          <div className="pl-tex pl-tex-grass">
            <span>Grass, for the floor</span>
          </div>
        </div>
        <h2 className="pl-h pl-h-letters" data-ledge="Letters">
          Letters
        </h2>
        <div className="pl-type">
          <div className="pl-type-a">
            <p className="pl-type-tag">Jersey 10 · headings, numbers, Tuck&apos;s lines</p>
            <p className="pl-type-jersey">Tuck has opinions. 10/10. 44.9%.</p>
          </div>
          <div className="pl-type-b">
            <p className="pl-type-tag">Besley · everything you read</p>
            <p className="pl-type-besley">
              A Clarendon with a bit of swagger. It sits next to pixels like a printed manual sits next to a cartridge: warm, a little old-fashioned, easy to read at length. <em>Italics for asides.</em>
            </p>
          </div>
          <div className="pl-type-c">
            <p className="pl-type-tag">The title capitals · drawn, not typed. Nine letters exist; that&apos;s on purpose.</p>
            <div className="pl-type-word">
              <Wordmark text="HENIL GAJJAR" max={9} theme="bone" />
            </div>
          </div>
        </div>
        <Folio n={8} />
      </section>

      {/* ---------------------------------------------------- controls */}
      <section className="pl-spread pl-mustard pl-play">
        <h2 className="pl-h" data-ledge="Controls">
          Controls
        </h2>
        <p className="pl-intro">He has a mind of his own, but he takes requests. Everything below talks to the real Tuck, wherever he is on the page.</p>
        <div className="pl-play-grid">
          <div className="pl-play-shelf">
            <h3>Errands</h3>
            <Shelf />
          </div>
          <div className="pl-play-side">
            <h3>Requests</h3>
            <Commands />
            <Log />
          </div>
        </div>
        <div className="pl-play-notes">
          <p>
            <b>Scroll hard</b> and he grabs the ledge. Harder, and he comes off it.
          </p>
          <p>
            <b>Click near him</b> and he looks, sometimes walks over.
          </p>
          <p>
            <b>Scroll away</b> and he follows, eventually: drops in from above, or peeks in from the side.
          </p>
          <p>
            <b>The time</b> decides his hello. After midnight he says he was asleep.
          </p>
        </div>
        <Folio n={9} />
      </section>

      {/* ---------------------------------------------------- components */}
      <section className="pl-spread pl-bone pl-parts">
        <h2 className="pl-h" data-ledge="Things he stands on">
          Things he stands on
        </h2>
        <p className="pl-intro">Components, in this world. Each one has a flat, solid top, because sooner or later he&apos;ll be standing on it.</p>
        <div className="pl-parts-nav">
          <Nav />
        </div>
        <div className="pl-parts-grid">
          <div className="pl-part pl-part-btns">
            <h3>Buttons</h3>
            <div className="pl-btn-row">
              <Btn kind="go" ledge="a button">
                See the work
              </Btn>
              <Btn kind="plain">Read the write-up</Btn>
              <Btn kind="ghost">Later</Btn>
            </div>
            <p className="pl-note">They sink three pixels when pressed. The ember one is the only one that matters.</p>
          </div>
          <div className="pl-part pl-part-copy">
            <h3>Toast and tooltip</h3>
            <CopyEmail />
            <p className="pl-note">
              Tooltips are speech bubbles too: <Tip term="pass@1">The share of problems a model solves on its first try.</Tip> from 17.3% to 44.9%.
            </p>
          </div>
          <div className="pl-part pl-part-cards">
            <h3>Project cards</h3>
            <div className="pl-cards">
              <Card w={WORK[0]} tone="mustard" />
              <Card w={WORK[1]} tone="bone" />
              <Card w={WORK[2]} tone="indigo" />
            </div>
          </div>
          <div className="pl-part pl-part-ask">
            <Ask />
          </div>
          <div className="pl-part pl-part-path">
            <h3>The path so far</h3>
            <Path />
          </div>
        </div>
        <Folio n={10} />
      </section>

      {/* ---------------------------------------------------- templates */}
      <section className="pl-spread pl-indigo pl-out">
        <h2 className="pl-h" data-ledge="Out in the world">
          Out in the world
        </h2>
        <p className="pl-intro">At their real sizes, shrunk to fit. On a live page Tuck is loose; on anything printed or posted he holds still.</p>
        <Templates />
        <Folio n={11} />
      </section>

      {/* ---------------------------------------------------- end */}
      <footer className="pl-spread pl-moss pl-end">
        <p className="pl-end-big" data-ledge="the last line">
          That&apos;s the book. Tuck stays.
        </p>
        <p>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a> · <a href="/docs/languages">All design languages</a>
        </p>
        <div className="pl-grass" data-ledge="the last of the grass" />
      </footer>
    </main>
  );
}
