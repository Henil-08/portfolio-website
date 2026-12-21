"use client";

// Tuck's pixel world, the identity book. One pixel (--u) rules the page: 4px on a laptop, 3 on a
// tablet, 2 on a phone, the same size Tuck is drawn at. He is loose on top of all of it
// (Tuck.tsx) and every heading, card and button is something he can stand on.
import Mark from "./Mark";
import Sprite from "./Sprite";
import Templates from "./Templates";
import Timeline from "./Timeline";
import Tuck from "./Tuck";
import { Ask, Btn, Card, Commands, CopyEmail, Log, Nav, Shelf, Tip } from "./Parts";
import { contrast, DOES, EMAIL, hexOf, LINES, MOTION, NEVER, PAIRS, PALETTE, WORK } from "./data";
import { ANIM, VIEWS, type Cell } from "./sprites";

/* ------------------------------------------------------------ little stages */

const ground = (): Cell[] => Array.from({ length: 34 }, (_, i) => ({ x: i - 4, y: 20, k: "k" }));
const art = (rows: string[], ox: number, oy: number): Cell[] => rows.flatMap((r, y) => [...r].flatMap((k, x) => (k === "." ? [] : [{ x: x + ox, y: y + oy, k }])));
const BOX = () => art(["kk.......kk", ".kk.....kk.", "..kkkkkkk..", "..kmmmmmk..", "..kmkmmmk..", "..kmmmmmk..", "..kmmmmkk..", "..kkkkkkk.."], 16, 12).concat(ground());
const SIGN = () => art(["kkkkkkkkk", "kyyyyyyyk", "kykykykyk", "kkkkkkkkk", "...kkk...", "...kmk...", "...kmk...", "...kmk...", "...kmk...", "...kmk...", "...kmk..."], 18, 9).concat(ground());
const BROKEN = () => art(["kkkkk.......", "kmmmmk..kkk.", "kmmmmmk.kmk.", "kmmmmmmkkmmk", "kkkkkkkkkkkk"], 16, 15).concat(ground());
const DOTS = (t: number): Cell[] => {
  const off = Math.floor(t * 10) % 5;
  return Array.from({ length: 8 }, (_, i) => ({ x: i * 5 - off - 1, y: 22, k: "k" })).concat(ground());
};
const CRATE = () => art(["kkkkkkkk", "kyyyyyyk", "kydyydyk", "kyyyyyyk", "kkkkkkkk"], 7, -7);
const CONFETTI = (t: number): Cell[] => Array.from({ length: 12 }, (_, i) => ({ x: ((i * 7 + 2) % 26) - 2, y: Math.floor((t * 12 + i * 9) % 30) - 8, k: ["r", "w", "y", "k"][i % 4] }));

const STAGES = [
  { id: "hello", name: "Hello", say: "Morning.", steps: [{ anim: "wave", expr: "happy", dur: 2.4 }, { anim: "idle", dur: 1.6 }], props: ground },
  { id: "loading", name: "Loading", say: "Fetching. Don't watch.", steps: [{ anim: "carry", dur: 4 }], props: DOTS, over: CRATE },
  { id: "empty", name: "Empty", say: "Nothing here yet. I looked twice.", steps: [{ anim: "knock", dur: 1.4 }, { anim: "idle", expr: "down", dur: 1.4 }, { anim: "idle", expr: "flat", dur: 1.8 }], props: BOX },
  { id: "error", name: "Error", say: "Something broke. Not me.", steps: [{ anim: "idle", expr: "back", dur: 1.2 }, { anim: "idle", expr: "flat", dur: 2.4 }, { anim: "idle", expr: "blink", dur: 0.15 }, { anim: "idle", expr: "flat", dur: 1 }], props: BROKEN },
  { id: "success", name: "Success", say: "Done. Obviously.", steps: [{ anim: "celebrate", dur: 2 }, { anim: "idle", expr: "happy", dur: 1.2 }], props: ground, over: CONFETTI },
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

const EXPLORE = [
  { name: "hood" as const, title: "The hood", verdict: "Chosen", note: "His head, three-quarter, the tip flopped back. It survives 16px, it can blink, and nobody else's hood has that curl." },
  { name: "curl" as const, title: "The curl", verdict: "Parked", note: "Only the tip and its tassel. Reads as a question mark before it reads as Tuck." },
  { name: "peep" as const, title: "The hollow", verdict: "Parked", note: "The face, square on. Tidy, and it could belong to any robot on any app store." },
  { name: "legs" as const, title: "The ledge", verdict: "Kept as a device", note: "Two legs over an edge. Too thin for a favicon, perfect hanging off the corner of a card." },
];

const HEAD = { ...ANIM.idle.frames[0], cells: ANIM.idle.frames[0].cells.filter((c) => c.y <= 12) };

function Head({ title, deck, id, ledge }: { title: string; deck: string; id: string; ledge?: string }) {
  return (
    <header className="tx-head" id={id}>
      <h2 className="tx-h" data-ledge={ledge ?? title}>
        {title}
      </h2>
      <p className="tx-deck">{deck}</p>
    </header>
  );
}

export default function Book() {
  return (
    <main className="tx-book">
      <Tuck />

      {/* ---------------------------------------------------- hero */}
      <section className="tx-sec tx-hero">
        <nav className="tx-top" aria-label="Sections">
          <Mark cell={2} theme="chalk" label="Henil Gajjar" />
          <ul>
            {[
              ["mark", "Mark"],
              ["tuck", "Tuck"],
              ["colour", "Colour"],
              ["type", "Type"],
              ["grid", "Grid"],
              ["motion", "Motion"],
              ["parts", "Parts"],
              ["world", "Out there"],
              ["spec", "Spec"],
            ].map(([id, l]) => (
              <li key={id}>
                <a href={`#${id}`}>{l}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="tx-hero-grid">
          <div className="tx-hero-mark">
            <Mark cell={20} theme="chalk" live label="The mark: Tuck's hood, watching you" />
            {/* the top of the hood is a ledge: he lands on his own logo */}
            <div className="tx-perch" data-ledge="the top of the logo" data-spawn />
          </div>
          <div className="tx-hero-text">
            <p className="tx-hero-kicker">Henil Gajjar · AI/ML Software Engineer at Waters · Boston</p>
            <h1 className="tx-hero-line" data-ledge="the idea">
              I like small things that do real work without a fuss. <span className="tx-iris">Tuck</span> is that, in a hood.
            </h1>
            <p className="tx-hero-sub">Every pixel on this page sits on one grid, because the exact part is the part I care about.</p>
            <ul className="tx-hero-how">
              <li>
                <b>Drag</b> him by the hood.
              </li>
              <li>
                <b>Throw</b> him, if you must.
              </li>
              <li>
                <b>Leave</b> him and he naps.
              </li>
            </ul>
          </div>
        </div>
        <div className="tx-floorline" data-ledge="the first floor" />
      </section>

      {/* ---------------------------------------------------- the mark */}
      <section className="tx-sec">
        <Head id="mark" title="The mark" deck="His hood on a sixteen-pixel grid. It has to work at the size of a fingernail, so that is where it was drawn first." />

        <div className="tx-explore">
          {EXPLORE.map((e) => (
            <figure key={e.name} className="tx-explore-item" data-pick={e.verdict === "Chosen" ? "1" : undefined}>
              <div className="tx-explore-art">
                <Mark name={e.name} cell={7} theme="chalk" label={e.title} />
                <Mark name={e.name} cell={1} theme="chalk" label="" className="tx-explore-tiny" />
              </div>
              <figcaption>
                <span className="tx-verdict">{e.verdict}</span>
                <b>{e.title}</b>
                <span>{e.note}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="tx-build">
          <div className="tx-build-art">
            <Mark cell={22} theme="chalk" grid label="The mark on its construction grid" />
            <ol className="tx-build-notes">
              <li>
                <b>Tip.</b> One pixel thick, two rows of fall, a lamp tassel.
              </li>
              <li>
                <b>Hollow.</b> 8×6, corners clipped one pixel. Always Pitch.
              </li>
              <li>
                <b>Eyes.</b> 1×2 each, two pixels apart. The only part that moves on its own.
              </li>
              <li>
                <b>Scarf.</b> Two rows of Lamp, one knot of shade.
              </li>
              <li>
                <b>Shade.</b> One pixel of Iris Deep down the back, never more.
              </li>
            </ol>
          </div>
          <div className="tx-build-side">
            <h3 className="tx-h3">Sizes</h3>
            <p className="tx-small">Whole-number scales of the same 16 pixels. Below 16 it isn&apos;t the mark any more; use nothing.</p>
            <div className="tx-sizes">
              {[8, 4, 2].map((c) => (
                <figure key={c}>
                  <Mark cell={c} theme="chalk" label="" />
                  <figcaption>{c * 16}px</figcaption>
                </figure>
              ))}
              <figure>
                <Mark cell={1} theme="chalk" label="" className="tx-true" />
                <figcaption>16px, actual</figcaption>
              </figure>
            </div>
            <div className="tx-tab" aria-label="The mark as a favicon in a browser tab">
              <span className="tx-tab-dots" />
              <span className="tx-tab-on">
                <Mark cell={1} theme="chalk" label="" className="tx-true" />
                Henil Gajjar
              </span>
              <span className="tx-tab-off">Inbox (3)</span>
            </div>
            <h3 className="tx-h3">Avatars</h3>
            <div className="tx-avatars">
              <figure>
                <div className="tx-app">
                  <Mark cell={6} theme="iris" tile pad={2} label="" />
                </div>
                <figcaption>App icon</figcaption>
              </figure>
              <figure>
                <div className="tx-round">
                  <Mark cell={6} theme="lamp" tile pad={3} look="left" label="" />
                </div>
                <figcaption>Social, round crop</figcaption>
              </figure>
              <figure>
                <div className="tx-round">
                  <Mark cell={6} theme="pitch" tile pad={3} label="" />
                </div>
                <figcaption>Dark mode</figcaption>
              </figure>
            </div>
          </div>
        </div>

        <div className="tx-grounds">
          {(
            [
              ["chalk", "On Chalk. The default."],
              ["pitch", "On Pitch. The hollow becomes a hole."],
              ["iris", "On Iris, the hood turns Chalk."],
              ["lamp", "On Lamp, the scarf turns Pitch."],
              ["one", "One colour. The hollow is cut out."],
              ["oneLight", "One colour, reversed."],
            ] as const
          ).map(([t, l]) => (
            <figure key={t} className="tx-ground">
              <Mark cell={5} theme={t} tile pad={4} label="" />
              <figcaption>{l}</figcaption>
            </figure>
          ))}
        </div>

        <div className="tx-mark-motion">
          <h3 className="tx-h3">How it moves</h3>
          <div className="tx-mm">
            {(
              [
                ["blink", "Blinks", "On its own clock, 3.7 to 6.7 seconds. One frame."],
                ["look", "Looks", "Eyes move one pixel toward the pointer, or toward Tuck."],
                ["tip", "Startles", "The tip stands up when something happens nearby."],
                ["nod", "Is pleased", "Only after you finish something: a send, a copy."],
              ] as const
            ).map(([l, n, d]) => (
              <figure key={l}>
                <Mark cell={6} theme="chalk" loop={l} label="" />
                <figcaption>
                  <b>{n}</b> {d}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="tx-donts">
          <h3 className="tx-h3">Please don&apos;t</h3>
          <div className="tx-dont-row">
            <figure>
              <div className="tx-dont-art tx-dont-rot">
                <Mark cell={5} theme="chalk" label="" />
              </div>
              <figcaption>Rotate it. Pixels only come in right angles.</figcaption>
            </figure>
            <figure>
              <div className="tx-dont-art tx-dont-blur">
                <Mark cell={5} theme="chalk" label="" />
              </div>
              <figcaption>Scale it by a fraction. Smoothing turns it to soup.</figcaption>
            </figure>
            <figure>
              <div className="tx-dont-art tx-dont-squash">
                <Mark cell={5} theme="chalk" label="" />
              </div>
              <figcaption>Stretch it. Cells are square.</figcaption>
            </figure>
            <figure>
              <div className="tx-dont-art tx-dont-hue">
                <Mark cell={5} theme="chalk" label="" />
              </div>
              <figcaption>Recolour the hood. It is Iris, Chalk or ink.</figcaption>
            </figure>
            <figure>
              <div className="tx-dont-art tx-dont-glow">
                <Mark cell={5} theme="pitch" tile pad={1} label="" />
              </div>
              <figcaption>Add glows, gradients or a drop shadow.</figcaption>
            </figure>
            <figure>
              <div className="tx-dont-art tx-dont-name">
                <Mark cell={4} theme="chalk" label="" />
                <span>henil</span>
              </div>
              <figcaption>Lock it to a lowercase name. The mark works alone.</figcaption>
            </figure>
          </div>
        </div>

        <div className="tx-lockup-row">
          <div className="tx-lockup">
            <Mark cell={4} theme="chalk" label="" />
            <span className="tx-lockup-name">Henil Gajjar</span>
          </div>
          <p className="tx-small">
            <b>Secondary lockup.</b>{" "}Mark plus name in the pixel face, cap height matched to the hood&apos;s hollow. For the résumé, slides and anywhere the mark hasn&apos;t met people yet. The mark always comes first and the name never gets bigger than it.
          </p>
        </div>
      </section>

      <div className="tx-dither tx-dither-down" aria-hidden />

      {/* ---------------------------------------------------- Tuck */}
      <section className="tx-sec tx-dark">
        <Head id="tuck" title="Tuck" deck="Same Tuck, new coat. Iris cloak, Lamp scarf, the same opinions." ledge="Tuck's heading" />

        <div className="tx-sheet" data-ledge="the model sheet">
          {VIEWS.map((v) => (
            <figure key={v.id}>
              <Sprite frame={v.frame} scale={6} w={24} h={24} ox={1} oy={2} blink={false} label={`Tuck, ${v.label.toLowerCase()}`} />
              <figcaption>{v.label}</figcaption>
            </figure>
          ))}
          <figure>
            <Sprite frame={VIEWS[1].frame} scale={6} w={24} h={24} ox={1} oy={2} mono="#ECEAE4" blink={false} label="Tuck, silhouette" />
            <figcaption>Silhouette</figcaption>
          </figure>
        </div>

        <div className="tx-tuck-cols">
          <div>
            <h3 className="tx-h3">Faces</h3>
            <p className="tx-small tx-on-dark">Two pixels per eye do all the acting. Nothing else on his face moves.</p>
            <div className="tx-faces">
              {FACES.map(([e, n]) => (
                <figure key={e}>
                  <Sprite frame={HEAD} expr={e} scale={4} w={22} h={14} ox={0} oy={0} blink={false} label={`Tuck, ${n.toLowerCase()}`} />
                  <figcaption>{n}</figcaption>
                </figure>
              ))}
            </div>
            <div className="tx-lines">
              {LINES.map((l) => (
                <p key={l} className="tx-bubble">
                  {l}
                </p>
              ))}
            </div>
          </div>
          <div>
            <h3 className="tx-h3">House rules</h3>
            <div className="tx-rules">
              <div>
                <p className="tx-rules-h">He does</p>
                <ul>
                  {DOES.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="tx-rules-h">He never</p>
                <ul>
                  {NEVER.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <h3 className="tx-h3">Every move, live</h3>
        <div className="tx-moves">
          {MOVES.map(([a, n]) => (
            <figure key={a} className="tx-move" data-ledge={n}>
              <Sprite anim={a} scale={3} w={26} h={30} ox={2} oy={6} label={`Tuck: ${n}`} />
              <figcaption>
                {n} <span>{ANIM[a].frames.length}f · {ANIM[a].fps}fps</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <h3 className="tx-h3">Where he shows up</h3>
        <div className="tx-states">
          {STAGES.map((s) => (
            <figure key={s.id} className="tx-state" data-ledge={`the ${s.name} card`}>
              <p className="tx-state-name">{s.name}</p>
              <Sprite steps={s.steps} props={s.props} over={s.over} scale={4} w={30} h={26} ox={3} oy={2} label={`Tuck, ${s.name} state`} />
              <p className="tx-state-say">{s.say}</p>
            </figure>
          ))}
        </div>

        <div className="tx-play">
          <div>
            <h3 className="tx-h3">Boss him around</h3>
            <p className="tx-small tx-on-dark">He listens. He doesn&apos;t always hurry.</p>
            <Commands />
          </div>
          <Log />
        </div>
      </section>

      <div className="tx-dither tx-dither-up" aria-hidden />

      {/* ---------------------------------------------------- colour */}
      <section className="tx-sec">
        <Head id="colour" title="Colour" deck="Chalk and Pitch do the work. Iris points at things. Lamp is used like salt." />
        <div className="tx-swatches">
          {PALETTE.map((p) => (
            <div key={p.name} className={`tx-swatch tx-sw-${p.group}`} style={{ background: p.hex, color: p.on }} data-ledge={p.name}>
              <b>{p.name}</b>
              <code>{p.hex}</code>
              <span>{p.role}</span>
            </div>
          ))}
        </div>

        <div className="tx-modes">
          <div className="tx-mode tx-mode-light">
            <p className="tx-mode-h">Light</p>
            <p>
              Words in Pitch on Chalk. <a href="#colour">A link in Iris.</a> A <mark>number worth stopping for</mark>.
            </p>
            <span className="tx-btn tx-btn-go">
              <span>Primary</span>
            </span>
          </div>
          <div className="tx-mode tx-mode-dark">
            <p className="tx-mode-h">Dark</p>
            <p>
              Words in Chalk on Pitch. <a href="#colour">A link in Iris Light.</a> A <mark>number worth stopping for</mark>.
            </p>
            <span className="tx-btn tx-btn-go">
              <span>Primary</span>
            </span>
          </div>
        </div>

        <table className="tx-contrast">
          <caption>Contrast, measured (WCAG 2)</caption>
          <thead>
            <tr>
              <th scope="col">Pair</th>
              <th scope="col">Use</th>
              <th scope="col">Ratio</th>
              <th scope="col">Passes</th>
            </tr>
          </thead>
          <tbody>
            {PAIRS.map(([f, b, use]) => {
              const r = contrast(hexOf(f), hexOf(b));
              return (
                <tr key={f + b}>
                  <td>
                    <span className="tx-pair" style={{ background: hexOf(b), color: hexOf(f) }}>
                      Aa
                    </span>
                    {f} on {b}
                  </td>
                  <td>{use}</td>
                  <td className="tx-num">{r.toFixed(2)}</td>
                  <td>{r >= 7 ? "AAA" : r >= 4.5 ? "AA" : r >= 3 ? "Large text, art" : "Art only"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* ---------------------------------------------------- type */}
      <section className="tx-sec">
        <Head id="type" title="Type" deck="Pixels for the loud bits, a soft serif for everything you actually read." />
        <div className="tx-type">
          <div className="tx-type-spec tx-type-pixel">
            <p className="tx-type-big" data-ledge="the pixel face">
              10/10 Aa
            </p>
            <p className="tx-type-name">
              <b>Tiny5</b>{" "}A small bitmap face on a square grid, open and a little condensed. Headings, numbers, buttons and Tuck&apos;s lines. Never below 16px, never for a paragraph.
            </p>
          </div>
          <div className="tx-type-spec tx-type-text">
            <p className="tx-type-big">Aa Gg &amp;</p>
            <p className="tx-type-name">
              <b>Fraunces</b> soft and slightly wonky, at optical size. Everything you read: sentences, captions, notes. Italic for asides only.
            </p>
          </div>
        </div>
        <ol className="tx-scale">
          {[
            ["Display", "pixel · 112/0.9", "tx-s-d", "Out there"],
            ["Head", "pixel · 64/1", "tx-s-h", "The mark"],
            ["Number", "pixel · 48/1", "tx-s-n", "50h→11h"],
            ["Lead", "serif · 28/1.3", "tx-s-l", "I build AI that works in the real world."],
            ["Body", "serif · 19/1.55", "tx-s-b", "These days that mostly means giving models the context and tools they need to actually be useful."],
            ["Small", "serif · 15/1.45", "tx-s-s", "Fourteen pixels is too small for this face. Fifteen is the floor."],
            ["Label", "pixel · 16/1", "tx-s-lab", "Walk me through it"],
          ].map(([n, spec, cls, sample]) => (
            <li key={n}>
              <span className="tx-scale-n">
                {n} <small>{spec}</small>
              </span>
              <span className={cls}>{sample}</span>
            </li>
          ))}
        </ol>
        <ul className="tx-type-rules">
          <li>Pixel sizes are multiples of 8 so the elements land on whole device pixels.</li>
          <li>Sentence case everywhere. No letter-spaced capitals.</li>
          <li>Numbers are always the pixel face. Units ride along at the same size.</li>
          <li>One pixel heading per screen. If two are fighting, one becomes serif.</li>
        </ul>
      </section>

      {/* ---------------------------------------------------- grid + texture */}
      <section className="tx-sec">
        <Head id="grid" title="Grid and grain" deck="One pixel rules everything: 4px on a laptop, 3 on a tablet, 2 on a phone. Tuck is drawn at the same size." />
        <div className="tx-grid-demo">
          <div className="tx-cols" aria-hidden>
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i}>{i + 1}</span>
            ))}
          </div>
          <p className="tx-small">Twelve columns, 1200px at most, 24px gutters. Spacing comes from the pixel: 1, 2, 3, 4, 6, 8, 12, 16, 24 and 32 of them.</p>
          <div className="tx-space">
            {[1, 2, 3, 4, 6, 8, 12, 16, 24, 32].map((n) => (
              <span key={n} style={{ width: `calc(var(--u) * ${n})`, height: `calc(var(--u) * ${n})` }} title={`${n}u`}>
                <i>{n}</i>
              </span>
            ))}
          </div>
        </div>

        <div className="tx-grain">
          <figure>
            <div className="tx-ramp" aria-hidden>
              {[0, 1, 2, 3, 4].map((i) => (
                <span key={i} className={`tx-d${i}`} />
              ))}
            </div>
            <figcaption>
              <b>Dither.</b>{" "}Five steps of an ordered Bayer pattern, one pixel per dot. Used for shade, for edges between grounds and to mean &ldquo;partly&rdquo;. Never as wallpaper.
            </figcaption>
          </figure>
          <figure>
            <div className="tx-surface-row" aria-hidden>
              <span className="tx-surf tx-surf-sheet">Sheet</span>
              <span className="tx-surf tx-surf-putty">Well</span>
              <span className="tx-surf tx-surf-lead">Night</span>
            </div>
            <figcaption>
              <b>Surfaces.</b> Corners are clipped one pixel. Borders are one pixel of Pitch. A raised thing gets a one-pixel shadow down and right, and loses it when pressed.
            </figcaption>
          </figure>
          <figure>
            <div className="tx-notch-zoom" aria-hidden>
              {Array.from({ length: 64 }, (_, i) => {
                const x = i % 8;
                const y = Math.floor(i / 8);
                const corner = (x === 0 && y === 0) || (x === 7 && y === 0) || (x === 0 && y === 7) || (x === 7 && y === 7);
                const edge = x === 0 || y === 0 || x === 7 || y === 7;
                return <span key={i} data-k={corner ? "" : edge ? "k" : "c"} />;
              })}
            </div>
            <figcaption>
              <b>The notch.</b> Every box is drawn this way, from a button to a template. Zoomed eight times.
            </figcaption>
          </figure>
        </div>
      </section>

      <div className="tx-dither tx-dither-down" aria-hidden />

      {/* ---------------------------------------------------- motion */}
      <section className="tx-sec tx-dark">
        <Head id="motion" title="Motion" deck="Things move a whole pixel at a time. Nothing glides, nothing fades through mush." ledge="the motion heading" />
        <div className="tx-motion">
          <table className="tx-tokens">
            <thead>
              <tr>
                <th scope="col">Token</th>
                <th scope="col">Value</th>
                <th scope="col">Use</th>
              </tr>
            </thead>
            <tbody>
              {MOTION.map((m) => (
                <tr key={m.name}>
                  <td>
                    <code>{m.name}</code>
                  </td>
                  <td>{m.value}</td>
                  <td>{m.use}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="tx-motion-demos">
            <figure>
              <div className="tx-race" aria-hidden>
                <span className="tx-race-step" />
                <span className="tx-race-ease" />
              </div>
              <figcaption>
                <b>Step, not ease.</b>{" "}Top: 12 frames, a pixel per frame. Bottom, crossed out: the tween we don&apos;t use.
              </figcaption>
            </figure>
            <figure>
              <div className="tx-press-demo">
                <Btn kind="go">Hold me down</Btn>
              </div>
              <figcaption>
                <b>Press.</b> The button falls one pixel into its own shadow and stays there while you hold.
              </figcaption>
            </figure>
            <figure>
              <div className="tx-snap-demo" aria-hidden>
                <span />
              </div>
              <figcaption>
                <b>Snap.</b> Panels arrive in 140ms with one pixel of overshoot.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <div className="tx-dither tx-dither-up" aria-hidden />

      {/* ---------------------------------------------------- parts */}
      <section className="tx-sec">
        <Head id="parts" title="Parts" deck="Everything here holds his weight. Some of it gives him a job." />

        <div className="tx-parts">
          <div className="tx-part">
            <p className="tx-part-h">Buttons</p>
            <div className="tx-btns">
              <Btn kind="go">See the work</Btn>
              <Btn kind="plain">Say hello</Btn>
              <Btn kind="quiet">Not now</Btn>
              <Btn kind="go" disabled>
                Sending
              </Btn>
            </div>
          </div>
          <div className="tx-part">
            <p className="tx-part-h">Nav</p>
            <Nav />
          </div>
        </div>

        <p className="tx-part-h">Project cards</p>
        <div className="tx-cards">
          <Card w={WORK[0]} />
          <Card w={WORK[1]} legs />
          <Card w={WORK[4]} />
        </div>

        <div className="tx-parts">
          <div className="tx-part">
            <p className="tx-part-h">Ask</p>
            <Ask />
          </div>
          <div className="tx-part">
            <p className="tx-part-h">Toast and tooltip</p>
            <CopyEmail />
            <p className="tx-tip-demo">
              Freemoji is <Tip term="Flux.1-dev">An open image model. I fine-tuned it with LoRA on 1,646 WhatsApp emojis.</Tip>{" "}
              taught to draw in WhatsApp&apos;s style.
            </p>
          </div>
        </div>

        <p className="tx-part-h">Errands</p>
        <Shelf />

        <p className="tx-part-h" id="path">
          The timeline
        </p>
        <Timeline />
      </section>

      <div className="tx-dither tx-dither-down" aria-hidden />

      {/* ---------------------------------------------------- templates */}
      <section className="tx-sec tx-dark">
        <Head id="world" title="Out there" deck="True sizes, scaled down to fit this column. Pixels stay square on the way down." ledge="the templates heading" />
        <Templates />
      </section>

      <div className="tx-dither tx-dither-up" aria-hidden />

      {/* ---------------------------------------------------- spec */}
      <section className="tx-sec tx-spec-sec">
        <Head id="spec" title="The spec" deck="The same rules, written down. Also in the repo at docs/identity/pixel.md." />
        <div className="tx-spec">
          <article>
            <h3>Principles</h3>
            <ol>
              <li>
                <b>One pixel.</b>{" "}Everything sits on --u. If it can&apos;t be drawn in whole cells, it doesn&apos;t ship.
              </li>
              <li>
                <b>Quiet ground, one pointer.</b> Chalk and Pitch carry the page. Iris marks the next action. Lamp appears once per screen, at most twice.
              </li>
              <li>
                <b>Earn the character.</b> Tuck does real jobs (carries numbers, walks the timeline, thinks while you type). He never decorates.
              </li>
              <li>
                <b>Few words.</b> Henil in plain first person, Tuck in four words or fewer.
              </li>
            </ol>
          </article>
          <article>
            <h3>Logo</h3>
            <ul>
              <li>The mark is the hood on a 16×16 grid. Scale by whole numbers only: 16, 32, 48, 64, 128, 256.</li>
              <li>Clear space: four cells on every side. Minimum size: 16px. Below that, use nothing.</li>
              <li>Grounds: Chalk (default), Pitch, Iris (hood turns Chalk), Lamp (scarf turns Pitch), and one-colour with the hollow cut out.</li>
              <li>Motion: blink (one frame), look (one pixel), tip up (startle), pleased (after a finished action). Nothing else.</li>
              <li>The name lockup is secondary. The mark comes first and is never smaller than the name&apos;s cap height × 3.</li>
            </ul>
          </article>
          <article>
            <h3>Palette tokens</h3>
            <table className="tx-spec-table">
              <tbody>
                {PALETTE.map((p) => (
                  <tr key={p.name}>
                    <td>
                      <span className="tx-dot" style={{ background: p.hex }} />
                      <code>--{p.name.toLowerCase().replace(" ", "-")}</code>
                    </td>
                    <td className="tx-num">{p.hex}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </article>
          <article>
            <h3>Type scale</h3>
            <table className="tx-spec-table">
              <tbody>
                {[
                  ["Display", "Tiny5 112 / 0.9"],
                  ["Head", "Tiny5 64 / 1"],
                  ["Number", "Tiny5 48 / 1"],
                  ["Lead", "Fraunces 28 / 1.3"],
                  ["Body", "Fraunces 19 / 1.55"],
                  ["Small", "Fraunces 15 / 1.45"],
                  ["Label", "Tiny5 16 / 1"],
                ].map(([a, b]) => (
                  <tr key={a}>
                    <td>{a}</td>
                    <td>{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="tx-small">Phones: Display 64, Head 40, Number 36, Lead 22, Body 17.</p>
          </article>
          <article>
            <h3>Spacing</h3>
            <p>--u is 4px above 1100px, 3px above 640px, 2px below. Space in multiples of it: 1, 2, 3, 4, 6, 8, 12, 16, 24, 32. Sections get 32u of air; cards 6u of padding; buttons 3u by 6u.</p>
          </article>
          <article>
            <h3>Motion tokens</h3>
            <ul>
              {MOTION.map((m) => (
                <li key={m.name}>
                  <code>{m.name}</code> {m.value}. {m.use}
                </li>
              ))}
            </ul>
          </article>
          <article>
            <h3>Character</h3>
            <ul>
              <li>Drawn at the page pixel (--u), facing right, mirrored for left. Never rotated, smoothed or resized by a fraction.</li>
              <li>Colours: cloak Iris, shade Iris Deep, scarf and tassel Lamp, outline and hollow Pitch, eyes Chalk.</li>
              <li>One Tuck per page. He arrives on the first heading, follows you down the page and naps after 28 seconds alone.</li>
              <li>Lines are short, deadpan and his own: &ldquo;Rude.&rdquo; &ldquo;I wasn&apos;t asleep.&rdquo; &ldquo;That number&apos;s real. I checked.&rdquo;</li>
              <li>He never covers text being read or a button about to be pressed, and never speaks for Henil.</li>
            </ul>
          </article>
          <article>
            <h3>Components</h3>
            <ul>
              <li>
                <b>Button.</b> 1u Pitch border, notched corners, 1u shadow. Go is Iris with Chalk words; plain is Chalk; quiet has no box. Press drops 1u.
              </li>
              <li>
                <b>Nav.</b> A Chalk bar with the mark at 2×. The current item sits on a Lamp underline 1u thick.
              </li>
              <li>
                <b>Project card.</b> Number first, in the pixel face; the name; one line; tags. Corners notched, 1u shadow.
              </li>
              <li>
                <b>Ask.</b> A Chalk well with a 1u inset border. Tuck walks over and thinks while it has focus.
              </li>
              <li>
                <b>Toast and tooltip.</b> Pitch with Chalk words, snap in, hold 2.8s.
              </li>
              <li>
                <b>Timeline.</b>{" "}Month axis, years on top, chapters, one bar per role. Dither means &ldquo;part time&rdquo;. A rail on top that Tuck walks; a Lamp line follows him.
              </li>
            </ul>
          </article>
          <article>
            <h3>Accessibility</h3>
            <ul>
              <li>Body text pairs are AAA or AA (table above). Iris on Pitch is art only; on dark, links use Iris Light.</li>
              <li>Reduced motion: Tuck sits still on the first heading, the mark stops watching, demos show one frame.</li>
              <li>Every canvas has a text label or is hidden from assistive tech. Tuck&apos;s lines go to a polite live region.</li>
              <li>Focus is a 1u Lamp ring outside a 1u Pitch ring, so it shows on every ground.</li>
              <li>Tuck never blocks a pointer target: he is drawn on a layer that ignores the pointer except his own body.</li>
            </ul>
          </article>
        </div>
      </section>

      {/* ---------------------------------------------------- end */}
      <footer className="tx-end tx-dark">
        <div className="tx-end-in">
          <Mark cell={6} theme="pitch" live label="The mark" />
          <div>
            <p className="tx-end-big" data-ledge="the last line">
              Write to me.
            </p>
            <p className="tx-end-mail">
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </p>
          </div>
        </div>
        <div className="tx-floorline tx-floorline-dark" data-ledge="the very bottom" />
      </footer>
    </main>
  );
}
