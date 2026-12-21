"use client";

// Pages 9 to 16: Brad on screens, the mark, ink, type, motion and the play page.

import { Actor, Pen } from "./PagesA";
import { useState } from "react";
import Brad, { BradHead } from "./Brad";
import { Drag, Mis, Scrap, StampMark, Tape } from "./Paper";
import { Avatar, CutName, SealMark } from "./Logo";
import { INK, STOCK, UI_STATES, WORK } from "./data";

/* ---------------------------------------------------------------- 9, 10 Brad in the UI */

function Screen({ i }: { i: number }) {
  const s = UI_STATES[i];
  return (
    <Scrap as="figure" seed={90 + i} className={`zn-screen is-${s.k}`} edges={[false, true, true, false]} amp={1}>
      <div className="zn-screen-top">
        <span className="zn-type">{s.t}</span>
        <i />
        <i />
      </div>
      <div className="zn-screen-body">
        <Actor pose={s.pose} face={s.face} act={s.k === "hello" ? "wave" : s.k === "success" ? "stamp" : s.k === "404" ? "shrug" : "listen"} label={`Brad, ${s.t} state`} />
        <div className="zn-screen-say">
          <p className="zn-type">{s.line}</p>
          {s.k === "loading" ? (
            <div className="zn-cutbar" aria-hidden>
              <span className="zn-cutbar-done" />
              <svg className="zn-cutbar-scissors" viewBox="0 0 24 16" aria-hidden>
                <circle cx="4" cy="4" r="3" />
                <circle cx="4" cy="12" r="3" />
                <path d="M6.5,5.5 L23,13 M6.5,10.5 L23,3" />
              </svg>
            </div>
          ) : null}
          {s.k === "success" ? <StampMark kind="ok" size={52} rot={-10} className="zn-screen-stamp" /> : null}
          {s.k === "404" ? <span className="zn-h m zn-404">404</span> : null}
          {s.k === "error" ? <span className="zn-ear-loose" aria-hidden /> : null}
        </div>
      </div>
    </Scrap>
  );
}

export function Screens1() {
  return (
    <>
      <Pen className="zn-section">Brad on screens</Pen>
      <Mis as="h2" className="zn-h m">He works the quiet shifts.</Mis>
      <div className="zn-screens">
        <Screen i={0} />
        <Screen i={1} />
        <Screen i={2} />
      </div>
    </>
  );
}

export function Screens2() {
  return (
    <>
      <div className="zn-screens is-right">
        <Screen i={3} />
        <Screen i={4} />
        <Screen i={5} />
      </div>
      <Pen className="zn-note" style={{ left: "8%", bottom: "4%" }}>one line, his voice, then out of the way</Pen>
    </>
  );
}

/* ---------------------------------------------------------------- 11 the mark */

export function Mark() {
  return (
    <>
      <Pen className="zn-section">the mark</Pen>
      <div className="zn-mark-primary" data-point>
        <CutName size="20cqw" />
        <Pen className="zn-call" style={{ right: "2%", top: "-6%" }}>he stands on the L</Pen>
      </div>
      <p className="zn-body zn-narrow">
        The full name in capitals, every letter cut out by hand from one squeezed grotesque. No two sit at the same angle, and nobody is allowed to straighten them. Brad stands on the foot of the L.
      </p>
      <div className="zn-mark-row">
        <figure>
          <CutName size="5.6cqw" brad={false} />
          <figcaption className="zn-type">secondary, no hare</figcaption>
        </figure>
        <figure>
          <SealMark />
          <figcaption className="zn-type">the seal, for signing off</figcaption>
        </figure>
        <figure>
          <div className="zn-mark-symbol">
            <BradHead face="deadpan" />
          </div>
          <figcaption className="zn-type">symbol</figcaption>
        </figure>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- 12 mark in use */

export function MarkUse() {
  return (
    <>
      <Pen className="zn-section">avatars and grounds</Pen>
      <div className="zn-avs">
        <Avatar bg="flare" />
        <Avatar bg="blue" shape="square" />
        <Avatar bg="news" />
        <div className="zn-av-small">
          <Avatar bg="flare" />
          <Avatar bg="flare" />
        </div>
      </div>
      <div className="zn-grounds">
        <div className="zn-ground is-flare">
          <CutName size="5cqw" first="news" last="blue" pose="stand" />
        </div>
        <div className="zn-ground is-blue">
          <CutName size="5cqw" first="flare" last="news" pose="stand" />
        </div>
        <div className="zn-ground is-kraft">
          <SealMark ink="blue" />
        </div>
      </div>
      <Pen className="zn-dont-h">don&apos;t</Pen>
      <div className="zn-donts">
        <figure>
          <div className="zn-dont-tile">
            <span className="zn-dont-straight">HENIL GAJJAR</span>
          </div>
          <figcaption className="zn-type">Straighten the letters.</figcaption>
        </figure>
        <figure>
          <div className="zn-dont-tile">
            <span className="zn-dont-lower">henil gajjar</span>
          </div>
          <figcaption className="zn-type">Go lowercase, or reset it in another face.</figcaption>
        </figure>
        <figure>
          <div className="zn-dont-tile is-gloss">
            <BradHead face="pleased" />
          </div>
          <figcaption className="zn-type">Gloss him, glow him, gradient him.</figcaption>
        </figure>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- 13 ink + paper */

export function Inks() {
  return (
    <>
      <Pen className="zn-section">ink and paper</Pen>
      <Mis as="h2" className="zn-h m">Two inks. One desk.</Mis>
      <div className="zn-inks">
        {INK.map((k, i) => (
          <div key={k.name} className="zn-ink">
            <div className={`zn-ink-chip ink-${i}`} />
            <div>
              <b className="zn-h s">{k.name}</b> <span className="zn-type">{k.hex}</span>
              <p className="zn-body">{k.role}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="zn-over" aria-hidden>
        <i className="a" />
        <i className="b" />
        <Pen className="zn-over-pen">overprint</Pen>
      </div>
      <div className="zn-stocks">
        {STOCK.map((s) => (
          <Scrap key={s.name} seed={s.hex.length * 7 + s.name.length} className="zn-stock" edges={[true, false, false, false]} style={{ background: "transparent" }}>
            <div style={{ background: s.hex }} className="zn-stock-fill">
              <b className="zn-type">{s.name}</b>
              <span className="zn-type">{s.hex}</span>
            </div>
            <p className="zn-type zn-stock-role">{s.role}</p>
          </Scrap>
        ))}
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- 14 type */

export function Type() {
  return (
    <>
      <Pen className="zn-section">type</Pen>
      <div className="zn-spec">
        <div className="zn-spec-row">
          <p className="zn-spec-big zn-display">SEVEN AGENTS, TEN BUGS</p>
          <p className="zn-type">Bricolage Grotesque, 800, squeezed to 75%. The letters we cut out. Headlines and numbers, always in capitals or sentence case, never spaced out.</p>
        </div>
        <div className="zn-spec-row">
          <p className="zn-spec-mid zn-body">I fine-tuned a small model until it wrote better Verilog than one nine times its size.</p>
          <p className="zn-type">Piazzolla. The press: anything you read for longer than a breath. Sturdy at small sizes, a little rough at the edges.</p>
        </div>
        <div className="zn-spec-row">
          <p className="zn-spec-mid zn-type">Cutting it to size.</p>
          <p className="zn-type">Courier Prime. The typewriter: captions, Brad&apos;s lines, anything that was typed onto a strip and glued down.</p>
        </div>
        <div className="zn-spec-row">
          <p className="zn-spec-pen zn-pen">ears do half the acting</p>
          <p className="zn-type">Reenie Beanie. The pencil. Margin notes only, never a heading, never a button.</p>
        </div>
      </div>
      <Pen className="zn-note" style={{ right: "6%", bottom: "4%" }}>no tracking. no micro labels. no mono for show.</Pen>
    </>
  );
}

/* ---------------------------------------------------------------- 15 motion */

function Rebuild() {
  const [k, setK] = useState(0);
  return (
    <div className="zn-rebuild" data-nostamp>
      <div className="zn-rebuild-stage">
        <Brad key={k} enter pose="akimbo" view="tq" label="Brad putting himself together" />
      </div>
      <div className="zn-rebuild-copy">
        <p className="zn-type">How he arrives: eight pieces fly in, each brass pin pops as its piece lands. Twenty-six frames, about two seconds.</p>
        <button type="button" className="zn-btn" onClick={() => setK((v) => v + 1)}>
          Take him apart
        </button>
      </div>
    </div>
  );
}

export function Motion() {
  return (
    <>
      <Pen className="zn-section">motion</Pen>
      <Mis as="h2" className="zn-h m">Twelve frames a second.</Mis>
      <div className="zn-mo">
        <div className="zn-mo-row">
          <span className="zn-type">sixty, smooth</span>
          <div className="zn-track">
            <i className="zn-runner is-smooth" />
          </div>
        </div>
        <div className="zn-mo-row">
          <span className="zn-type">twelve, ours</span>
          <div className="zn-track">
            <i className="zn-runner is-steps" />
          </div>
        </div>
        <p className="zn-body">
          Everything moves on twelves: a pose, held, then the next pose. Between frames each piece is laid down again and lands a hair off. Animators call that boil. It&apos;s why the page feels alive when nothing is happening.
        </p>
        <div className="zn-mo-demos">
          <figure>
            <div className="zn-boil">
              <span>B</span>
            </div>
            <figcaption className="zn-type">boil, always on</figcaption>
          </figure>
          <figure>
            <div className="zn-liftcard" tabIndex={0}>
              <span className="zn-type">hover me</span>
            </div>
            <figcaption className="zn-type">paper lifts, shadow grows</figcaption>
          </figure>
          <figure>
            <button className="zn-btn" type="button">
              Press
            </button>
            <figcaption className="zn-type">and flattens when pressed</figcaption>
          </figure>
        </div>
        <Rebuild />
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- 16 play */

export function Play() {
  return (
    <>
      <Pen className="zn-section">the play page</Pen>
      <Mis as="h2" className="zn-h m">Pick these up.</Mis>
      <p className="zn-type zn-narrow">They stick where you drop them, with fresh tape. Click anywhere empty to stamp it. Swipe fast past Brad and watch his ears.</p>
      <div className="zn-board">
        {WORK.map((w, i) => (
          <Drag key={w.name} x={6 + (i % 2) * 46} y={6 + Math.floor(i / 2) * 44} seed={160 + i} label={w.name}>
            <Scrap seed={160 + i} edges={[true, true, true, true]} amp={1} className={`zn-clip tone-${i % 3}`}>
              <b className="zn-display zn-clip-stat">{w.stat}</b>
              <span className="zn-type">{w.name}</span>
            </Scrap>
          </Drag>
        ))}
        <Drag x={60} y={80} seed={170} label="A stamp">
          <StampMark kind="hare" size={80} ink="blue" />
        </Drag>
        <Tape style={{ left: "40%", top: "-3%", rotate: "4deg" }} />
      </div>
    </>
  );
}
