"use client";

// Surfaces and textures, motion, and the components.
import { useState } from "react";
import { Button, Paper, PunchNumber, Sprite, Tape, TextLink, Timeline, Tooltip } from "@/components/squared";
import { Ask, Card, CopyEmail, Folio, Press, SiteNav, ToastSample } from "./Parts";
import { WORK, project } from "./data";

const SOLAR = project("solar-vehicle");
const FREEMOJI = project("freemoji");

/* ------------------------------------------------------------ surface */

const SPACE = [
  { n: "hair", v: 4 },
  { n: "nib", v: 8 },
  { n: "pinch", v: 12 },
  { n: "square", v: 24 },
  { n: "two", v: 48 },
  { n: "three", v: 72 },
  { n: "five", v: 120 },
];

const SURFACES = [
  { k: "card", n: "Card", d: "The default page. Fine grain." },
  { k: "squared", n: "Squared", d: "24px squares. Where things get built: the mark, the timeline." },
  { k: "lined", n: "Lined", d: "For reading and writing: type, forms, the ask slip." },
  { k: "sticker", n: "Sticker", d: "White stock, die-cut edge, lifted. Tuck, chips, anything you can pick up." },
  { k: "chip", n: "Chipboard", d: "The desk. Backing boards. Never for long text." },
  { k: "tape", n: "Tape", d: "Clear tape holds things down. Washi marks what matters." },
  { k: "holes", n: "Punched", d: "Ring-binder holes on cards that belong to a set." },
  { k: "ink", n: "Stamp ink", d: "One-colour marks, worn where the rubber missed." },
];

export function SurfaceSheet() {
  return (
    <Paper as="section" id="surface" stock="card" tilt={-0.25} className="tm-sheet tm-sec">
      <header className="tm-head">
        <h2 className="tm-h2" data-ledge="Surface">
            <Folio id="surface" />
          Everything is a piece of paper.
        </h2>
        <p className="tm-lede">The grid is the squared paper, the spacing is counted in its squares, and every surface is a stock you could buy.</p>
      </header>

      <div className="tm-layout">
        <div className="tm-layout-demo" aria-hidden>
          <div className="tm-layout-cols">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} />
            ))}
          </div>
          <div className="tm-layout-blocks">
            <span className="tm-lb tm-lb-a">Title, 7 columns</span>
            <span className="tm-lb tm-lb-b">Sticker, 4</span>
            <span className="tm-lb tm-lb-c">Body, 6</span>
            <span className="tm-lb tm-lb-d">Card, 3</span>
            <span className="tm-lb tm-lb-e">Card, 3</span>
          </div>
        </div>
        <div className="tm-layout-text">
          <h3 className="tm-h3">Grid</h3>
          <p>One square is 24px. Sheets are 49 squares wide (1176px) with 12 columns and a one-square gutter. Everything snaps to a square or half of one, so a sticker&apos;s edge always lands on a line.</p>
          <p>Sheets overlap a little and sit a degree or two off. Content inside a sheet never does.</p>
          <h3 className="tm-h3">Spacing</h3>
          <div className="tm-space">
            {SPACE.map((s) => (
              <p key={s.n}>
                <span style={{ width: s.v, height: s.v }} />
                <b>{s.n}</b> {s.v}
              </p>
            ))}
          </div>
        </div>
      </div>

      <h3 className="tm-h3">Surfaces and textures</h3>
      <div className="tm-surfaces">
        {SURFACES.map((s) => (
          <figure key={s.k} className={`tm-surf tm-surf-${s.k}`}>
            <span className="tm-surf-sw">
              {s.k === "tape" ? (
                <>
                  <Tape kind="clear" className="tm-surf-t1" />
                  <Tape kind="washi" className="tm-surf-t2" />
                </>
              ) : null}
              {s.k === "holes" ? (
                <>
                  <i />
                  <i />
                  <i />
                </>
              ) : null}
              {s.k === "ink" ? <b>Pressed.</b> : null}
            </span>
            <figcaption>
              <b>{s.n}.</b> {s.d}
            </figcaption>
          </figure>
        ))}
      </div>

      <h3 className="tm-h3">Heights</h3>
      <div className="tm-heights">
        <span className="tm-ht tm-ht-flat">Printed: no shadow</span>
        <span className="tm-ht tm-ht-laid">Laid: a sheet on a sheet</span>
        <span className="tm-ht tm-ht-lift">Lifted: hover, a sticker</span>
        <span className="tm-ht tm-ht-held">Held: being dragged</span>
      </div>
    </Paper>
  );
}

/* ------------------------------------------------------------ motion */

const TOKENS = [
  ["frame", "steps(1), 10 fps", "Tuck and anything made of pixels. Whole frames, whole pixels."],
  ["lay", "320ms cubic-bezier(.3, 1.5, .5, 1)", "Paper put down. A small overshoot, then flat."],
  ["lift", "180ms cubic-bezier(.2, .8, .2, 1)", "Paper picked up. The shadow grows and softens."],
  ["press-in", "90ms in, 260ms out", "Buttons. Pushed into the card, then back."],
  ["punch-time", "600ms cubic-bezier(.5, 0, .9, .6), 0 to 260ms stagger", "Pixels falling out as chads. Gravity in, no bounce."],
  ["ink-time", "420ms ease-out", "The printed version spreading into the paper."],
  ["dry-time", "7s linear", "Footprints, from wet iron to gone."],
  ["blink-time", "120ms, every 4s", "The mark and Tuck. Never in sync."],
];

export function MotionSheet() {
  const [punch, setPunch] = useState(0);
  const [held, setHeld] = useState(false);
  return (
    <Paper as="section" id="motion" stock="squared" sheet className="tm-sheet tm-sec">
      <header className="tm-head">
        <h2 className="tm-h2" data-ledge="Motion">
            <Folio id="motion" />
          Pixels move in steps. Paper moves in arcs.
        </h2>
        <p className="tm-lede">Two physics on one page. Anything digital jumps a whole pixel at a time. Anything paper has weight, lifts, and casts a shadow.</p>
      </header>

      <div className="tm-demos">
        <figure className="tm-demo">
          <div className="tm-demo-stage" key={punch}>
            <PunchNumber value="+40%" cell={9} />
          </div>
          <figcaption>
            <b>Punch.</b>{" "}A number shows up as pixels; once it&apos;s on screen and true, its cells drop out like chads and the print is underneath.
          </figcaption>
          <Button kind="line" onClick={() => setPunch((p) => p + 1)}>
            Again
          </Button>
        </figure>
        <figure className="tm-demo">
          <div className="tm-demo-stage">
            <button
              type="button"
              className={`tm-slip ${held ? "tm-slip-held" : ""}`}
              onPointerDown={() => setHeld(true)}
              onPointerUp={() => setHeld(false)}
              onPointerLeave={() => setHeld(false)}
              onKeyDown={(e) => (e.key === " " || e.key === "Enter") && !e.repeat && setHeld(true)}
              onKeyUp={() => setHeld(false)}
              onBlur={() => setHeld(false)}
            >
              Hold me
            </button>
          </div>
          <figcaption>
            <b>Lift and lay.</b> Hover lifts, holding lifts higher, letting go lays it back down with a small overshoot.
          </figcaption>
        </figure>
        <figure className="tm-demo">
          <div className="tm-demo-stage">
            <Button>Press this</Button>
          </div>
          <figcaption>
            <b>Press.</b> The button goes into the card. Rhodamine is only ever on the one thing to press.
          </figcaption>
        </figure>
        <figure className="tm-demo">
          <div className="tm-demo-stage tm-demo-dry" aria-hidden>
            {Array.from({ length: 7 }, (_, i) => (
              <i key={i} style={{ left: 16 + i * 22, top: i % 2 ? 128 : 134, opacity: 0.06 + (i / 6) * 0.74 }} />
            ))}
            <span className="tm-demo-walker">
              <Sprite anim="walk" scale={3} w={26} h={26} ox={2} oy={2} />
            </span>
          </div>
          <figcaption>
            <b>Dry.</b>{" "}Tuck&apos;s boots print in iron. Wet for half a second, then they soak in and fade over seven. Watch him walk.
          </figcaption>
        </figure>
      </div>

      <table className="tm-tokens">
        <thead>
          <tr>
            <th>Token</th>
            <th>Value</th>
            <th>Use</th>
          </tr>
        </thead>
        <tbody>
          {TOKENS.map(([n, v, u]) => (
            <tr key={n}>
              <td>
                <code>--sq-{n}</code>
              </td>
              <td>{v}</td>
              <td>{u}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="tm-small">With reduced motion: Tuck sits on the title and stays, numbers arrive printed, nothing lifts or falls. Shadows stay; they aren&apos;t motion.</p>
    </Paper>
  );
}

/* ------------------------------------------------------------ parts */

export function PartsSheet({ now }: { now: number }) {
  return (
    <Paper as="section" id="parts" stock="card" tilt={-0.25} className="tm-sheet tm-sec">
      <header className="tm-head">
        <h2 className="tm-h2" data-ledge="Parts">
            <Folio id="parts" />
          Parts, cut and printed.
        </h2>
        <p className="tm-lede">The components, live. Most of them are ledges; Tuck will stand on them.</p>
      </header>

      <div className="tm-parts-top">
        <div className="tm-part">
          <h3 className="tm-h4">Buttons</h3>
          <div className="tm-btns">
            <Button ledge="the press button">Press</Button>
            <Button kind="plain">Plain</Button>
            <Button kind="line">Line</Button>
            <TextLink href="#parts">A link, underlined in pixels</TextLink>
          </div>
        </div>
        <div className="tm-part">
          <h3 className="tm-h4">Navigation</h3>
          <SiteNav />
          <p className="tm-small">Index tabs. The open page is the tab in front, same stock as the sheet.</p>
        </div>
      </div>

      <h3 className="tm-h4">Project cards</h3>
      <div className="tm-cards">
        {WORK.map((w, i) => (
          <Card key={w.id} w={w} tilt={[-0.8, 0.6, -0.3, 0.9, -0.6][i]} />
        ))}
      </div>
      <p className="tm-small">Index cards, punched for a ring. The number arrives in pixels and prints once you&apos;ve seen it.</p>

      <h3 className="tm-h4" data-ledge="The press">
        The press: Tuck files the numbers
      </h3>
      <Press />

      <div className="tm-parts-mid">
        <div className="tm-part">
          <h3 className="tm-h4">Ask</h3>
          <Ask />
        </div>
        <div className="tm-part">
          <h3 className="tm-h4">Toast and tooltip</h3>
          <div className="tm-toastdemo">
            <CopyEmail />
            <ToastSample />
          </div>
          <p className="tm-tipdemo">
            My solar car reached an <Tooltip term="mAP">Mean average precision: how well it finds and labels the cones, from 0 to 1.</Tooltip> of {SOLAR.specs.find(([k]) => k === "mAP")![1]}, and Freemoji got <Tooltip term={FREEMOJI.headline!.value}>Faster inference, from GPU-accelerated serving and Int8 quantization.</Tooltip> on {FREEMOJI.headline!.label}.
          </p>
        </div>
      </div>

      <h3 className="tm-h4" data-ledge="Timeline">
        Timeline
      </h3>
      <Timeline now={now} />
    </Paper>
  );
}
