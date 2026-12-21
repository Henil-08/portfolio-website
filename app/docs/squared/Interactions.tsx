"use client";

// The micro-interactions, as a coded catalogue (I01…). Each panel is the real part from
// components/squared, live: hover it, press it, tab to it. The notes come from data.ts, which the
// spec (doc.ts and docs/identity/squared.md) reads too.
import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { Button, CutMark, Paper, PixelMark, PunchNumber, Sprite, Sticker, Tabs, TextLink, Timeline, Tooltip, chapters, spans, tuck } from "@/components/squared";
import { Ask, CopyEmail, Folio } from "./Parts";
import { NUMBERED, ix } from "./data";

// I05 punches the first project number in content/projects.ts
const PUNCH = NUMBERED[0];

/** One catalogue entry: the live thing on sticker stock, then its code, name and how it behaves. */
function Panel({ code, wide, span2, stage = "", children }: { code: string; wide?: boolean; span2?: boolean; stage?: string; children: ReactNode }) {
  const i = ix(code);
  return (
    <figure className={`tm-ix ${wide ? "tm-ix-wide" : ""} ${span2 ? "tm-ix-span2" : ""}`}>
      <div className={`tm-ix-stage ${stage}`}>{children}</div>
      <figcaption>
        <span className="tm-code">{i.code}</span> <b>{i.name}.</b> {i.note}
      </figcaption>
    </figure>
  );
}

export default function Interactions({ now }: { now: number }) {
  const [tab, setTab] = useState("projects");
  const [punch, setPunch] = useState(0);
  return (
    <Paper as="section" id="interactions" stock="squared" tilt={-0.2} className="tm-sheet tm-sec">
      <header className="tm-head">
        <h2 className="tm-h2" data-ledge="Interactions">
          <Folio id="interactions" />
          Small moves, all of them live.
        </h2>
        <p className="tm-lede">Every interaction on the site, with a code. Hover them, press them, tab through them. Under reduced motion they still work; they just don&apos;t move.</p>
      </header>

      <div className="tm-ixs">
        <Panel code="I01">
          <Button>Press this</Button>
        </Panel>

        <Panel code="I02">
          <div className="tm-btns tm-ix-row">
            <Button kind="plain" onClick={() => tuck.call()}>
              Call him here
            </Button>
            <Button kind="plain" onClick={tuck.wave}>
              Wave
            </Button>
          </div>
        </Panel>

        <Panel code="I03">
          <div className="tm-ix-col">
            <TextLink href="#parts">The parts, further down</TextLink>
            <Button kind="line" onClick={tuck.read}>
              Ask him to read
            </Button>
          </div>
        </Panel>

        <Panel code="I04" stage="tm-ix-stage-tabs">
          <Tabs
            tabs={[
              { id: "projects", label: "Projects" },
              { id: "experience", label: "Experience" },
              { id: "research", label: "Research" },
              { id: "contact", label: "Contact" },
            ]}
            current={tab}
            onSelect={setTab}
            home={<PixelMark size={32} blink={false} title="Home" />}
            label="Example tabs"
          />
          <div className="tm-ix-tabsheet" aria-live="polite">
            {`${tab[0].toUpperCase()}${tab.slice(1)} is in front.`}
          </div>
        </Panel>

        <Panel code="I05">
          <div className="tm-ix-punch" key={punch}>
            <PunchNumber value={PUNCH.value} cell={8} />
            <p>{PUNCH.label}</p>
          </div>
          <Button kind="line" className="tm-ix-again" onClick={() => setPunch((p) => p + 1)}>
            Again
          </Button>
        </Panel>

        <Panel code="I06" stage="tm-ix-stage-grid">
          <LiftDrop />
        </Panel>

        <Panel code="I07" stage="tm-ix-stage-prints">
          <Footprints />
        </Panel>

        <Panel code="I08">
          <CopyEmail />
        </Panel>

        <Panel code="I09">
          <p className="tm-ix-tip">
            My Edlight chatbot answered in 180ms <Tooltip term="p95 TTFT">Time to first token, for 95 of every 100 replies.</Tooltip>.
          </p>
        </Panel>

        <Panel code="I10" span2 stage="tm-ix-stage-ask">
          <Ask />
        </Panel>

        <Panel code="I11">
          <GrabSpot />
        </Panel>

        <Panel code="I12">
          <div className="tm-ix-marks">
            <PixelMark size={64} title="The pixel mark, blinking" />
            <CutMark size={112} lift title="The cut mark: hover it" />
          </div>
        </Panel>

        <Panel code="I13">
          <div className="tm-ix-col">
            <span className="sq-btn sq-btn-plain tm-ix-ring" aria-hidden>
              <span>Focused</span>
            </span>
            <p className="tm-ix-small">Drawn on here. Press Tab to see it on the real ones.</p>
          </div>
        </Panel>

        <Panel code="I14">
          <div className="tm-ix-cursors">
            <a href="#interactions" className="tm-ix-cur">
              Pointer
            </a>
            <input className="tm-ix-cur tm-ix-cur-text" aria-label="Text cursor, type here" placeholder="I-beam" />
            <span className="tm-ix-cur tm-ix-cur-grab" aria-hidden>
              <Sprite anim="idle" crop={12} scale={2} w={24} h={14} ox={0} oy={1} label="" />
              Grab
            </span>
          </div>
        </Panel>

        <figure className="tm-ix tm-ix-wide">
          <div className="tm-ix-stage tm-ix-stage-tl">
            <Timeline now={now} spans={RECENT} chapters={chapters(now).filter((c) => c.end >= FROM)} month={24} initial="r0" />
          </div>
          <figcaption className="tm-ix-two">
            <span>
              <span className="tm-code">I15</span> <b>{ix("I15").name}.</b> {ix("I15").note}
            </span>
            <span>
              <span className="tm-code">I16</span> <b>{ix("I16").name}.</b> {ix("I16").note}
            </span>
          </figcaption>
        </figure>
      </div>
      <p className="tm-small">I15 and I16 share one stage: the timeline from 2024 on, at a bigger square. The whole one is in Parts and on S04.</p>
    </Paper>
  );
}

// a short stretch of the timeline, at a bigger square: every strip that starts in 2024 or later
const FROM = 2024 * 12;
const RECENT = spans().filter((s) => s.start >= FROM);

/* ------------------------------------------------------------ I06: a sticker you can pick up */

const SQ = 24;

function LiftDrop() {
  const stage = useRef<HTMLDivElement>(null);
  const me = useRef<HTMLButtonElement>(null);
  const grab = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [held, setHeld] = useState(false);
  const [dragging, setDragging] = useState(false);

  // keep it on the stage: half the stage minus half the sticker, each way
  const clamp = (x: number, y: number) => {
    const s = stage.current?.getBoundingClientRect();
    const m = me.current?.getBoundingClientRect();
    if (!s || !m) return { x, y };
    const mx = Math.max(0, (s.width - m.width) / 2 - 12);
    const my = Math.max(0, (s.height - m.height) / 2 - 12);
    return { x: Math.max(-mx, Math.min(mx, x)), y: Math.max(-my, Math.min(my, y)) };
  };
  const snap = (p: { x: number; y: number }) => clamp(Math.round(p.x / SQ) * SQ, Math.round(p.y / SQ) * SQ);

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { px: e.clientX, py: e.clientY, x: pos.x, y: pos.y };
    setHeld(true);
    setDragging(true);
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const g = grab.current;
    if (!g) return;
    setPos(clamp(g.x + e.clientX - g.px, g.y + e.clientY - g.py));
  };
  const up = () => {
    if (!grab.current) return;
    grab.current = null;
    setDragging(false);
    setHeld(false);
    setPos((p) => snap(p));
  };
  const key = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (!e.repeat) setHeld((h) => !h);
      return;
    }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    setHeld(true);
    setPos((p) => snap({ x: p.x + d[0] * SQ, y: p.y + d[1] * SQ }));
  };

  return (
    <div className="tm-lift" ref={stage}>
      <button
        ref={me}
        type="button"
        className={`tm-lift-me ${held ? "tm-lift-held" : ""} ${dragging ? "tm-lift-drag" : ""}`}
        style={{ translate: `${pos.x}px ${pos.y}px` }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={key}
        onBlur={() => setHeld(false)}
        aria-pressed={held}
        aria-label="A sticker. Drag it, or press space to pick it up and the arrow keys to move it."
      >
        <Sticker>Put me down. Politely.</Sticker>
      </button>
    </div>
  );
}

/* ------------------------------------------------------------ I07: footprints that dry */

const STEPS = 10;
const WALK = 3.2;

function Footprints() {
  const [take, setTake] = useState(0);
  return (
    <>
      <div className={`tm-prints ${take ? "tm-prints-go" : ""}`} key={take} aria-hidden>
        {Array.from({ length: STEPS }, (_, i) => (
          <i
            key={i}
            style={{
              left: `calc(8px + (100% - 104px) * ${i / (STEPS - 1)} + 30px)`,
              top: i % 2 ? 112 : 118,
              opacity: 0.08 + (i / (STEPS - 1)) * 0.7,
              animationDelay: `${(i / STEPS) * WALK}s`,
            }}
          />
        ))}
        <span className="tm-prints-walker" style={{ animationDuration: `${WALK}s` }}>
          <Sprite anim="walk" scale={3} w={26} h={26} ox={2} oy={2} />
        </span>
      </div>
      <Button kind="line" className="tm-ix-again" onClick={() => setTake((t) => t + 1)}>
        Walk him across
      </Button>
    </>
  );
}

/* ------------------------------------------------------------ I11: pick him up */

function GrabSpot() {
  const plank = useRef<HTMLDivElement>(null);
  return (
    <div className="tm-grab">
      <div className="tm-grab-plank" ref={plank} data-ledge="the grab panel" />
      <Button kind="plain" onClick={() => tuck.call(plank.current)}>
        Bring him here
      </Button>
    </div>
  );
}
