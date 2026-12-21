"use client";

// Squared: Tuck's identity on paper. The book is a stack of real stock on a chipboard desk:
// squared paper, card, a sticker sheet, paint chips, a typed spec. Tuck is loose on top of all of
// it (components/squared/tuck), and every heading, strip and card edge is something he can stand on.
// Every part shown here is the real one from components/squared.
import { useState } from "react";
import { Button, CURL, CutMark, HOLLOW, HOOD, Paper, PathMark, PixelMark, StampMark, Sticker, Tape, Tuck, trace } from "@/components/squared";
import { Commands, Folio, Log } from "./Parts";
import { SECTIONS } from "./data";
import Interactions from "./Interactions";
import Screens from "./Screens";
import VoiceSheet from "./Voice";
import { CharacterSheet, ColourSheet, TypeSheet } from "./SheetsA";
import { MotionSheet, PartsSheet, SurfaceSheet } from "./SheetsB";
import Templates from "./Templates";
import type { Research } from "@/components/site/Research";
import Spec from "./Spec";

export default function Book({ now, research }: { now: number; research: Research }) {
  return (
    <main className="tm-desk">
      <Tuck />

      <nav className="tm-tabs" aria-label="Sections">
        <a className="tm-tabs-home" href="#idea" aria-label="Back to the top">
          <PixelMark size={24} blink={false} title="Top" />
        </a>
        <ul>
          {SECTIONS.map(([id, label]) => (
            <li key={id}>
              <a href={`#${id}`}>{label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <Cover />
      <MarkSheet />
      <CharacterSheet />
      <ColourSheet />
      <TypeSheet />
      <VoiceSheet />
      <SurfaceSheet />
      <MotionSheet />
      <Interactions now={now} />
      <PartsSheet now={now} />
      <Screens now={now} research={research} />

      <Paper as="section" id="templates" stock="chip" tilt={0.3} className="tm-sheet tm-sec">
        <header className="tm-head">
          <h2 className="tm-h2" data-ledge="Templates">
            <Folio id="templates" />
            At true size, shrunk to fit.
          </h2>
          <p className="tm-lede">Where the identity goes outside the site. Built at real pixel sizes: same paper, same rules, same one sticker.</p>
        </header>
        <Templates />
      </Paper>

      <Spec />

      <footer className="tm-end">
        <StampMark size={64} ink="patina-deep" />
        <p>
          Squared is Henil Gajjar&apos;s identity, chosen on 21 December 2026. The spec is docs/identity/squared.md; the parts are components/squared.
        </p>
      </footer>
    </main>
  );
}

/* ------------------------------------------------------------ cover */

function Cover() {
  return (
    <section id="idea" className="tm-cover">
      <Paper stock="squared" height="lifted" className="tm-cover-sheet">
        <Tape kind="clear" className="tm-cover-tape-a" />
        <Tape kind="washi" className="tm-cover-tape-b" />
        <div className="tm-cover-mark">
          <CutMark size={432} lift title="The mark: Tuck's hood, cut from paper" />
          {/* the top of the hood is a ledge: he lands on his own head */}
          <span className="tm-crown" data-ledge="his own head" data-spawn aria-hidden />
        </div>
        <div className="tm-cover-copy">
          <p className="tm-cover-kick">
            <Folio id="idea" />
            Henil Gajjar&apos;s identity
          </p>
          <h1 className="tm-cover-title" data-ledge="the title">
            Squared<span className="tm-dot" aria-hidden />
          </h1>
          <p className="tm-cover-idea">
            My work is putting exact things in messy places. Pipelines over 20M+ records. Models inside a chip test. So here, a pixel creature lives on real paper.
          </p>
          <p className="tm-cover-say">
            <Sticker>Drag me by the hood. Or don&apos;t.</Sticker>
          </p>
          <div className="tm-cover-tools">
            <Commands />
            <Log />
          </div>
        </div>
      </Paper>
    </section>
  );
}

/* ------------------------------------------------------------ mark */

const OUTLINE = trace(HOOD, "HFST");

const DONTS: { k: string; what: string }[] = [
  { k: "rot", what: "Rotate it. Pixels sit on the grid or nowhere." },
  { k: "round", what: "Round it off. The steps are the scissor line." },
  { k: "stretch", what: "Stretch it. Squares stay square." },
  { k: "outline", what: "Draw it as an outline. It's a piece of paper, not a wire." },
  { k: "face", what: "Recolour the face. The hollow is always the darkest thing." },
  { k: "grad", what: "Give it a gradient or a gloss. Ink is flat." },
];

function MarkSheet() {
  const [run, setRun] = useState(0);
  const [craft, setCraft] = useState<"pixel" | "cut" | "print">("pixel");
  return (
    <Paper as="section" id="mark" stock="squared" tilt={0.2} className="tm-sheet tm-sec">
      <header className="tm-head">
        <h2 className="tm-h2" data-ledge="The mark">
            <Folio id="mark" />
          The mark is his hood.
        </h2>
        <p className="tm-lede">Sixteen squares by sixteen. At favicon size it is the drawing, not a shrunk copy of one.</p>
      </header>

      <div className="tm-mk-build">
        <div className="tm-mk-big">
          <PixelMark size={416} lines />
          <span className="tm-note tm-note-tip">The tip curls back. It&apos;s his tell.</span>
          <span className="tm-note tm-note-eyes">Two cells per eye do all the acting.</span>
          <span className="tm-note tm-note-scarf">The scarf: the only rhodamine.</span>
          <span className="tm-note tm-note-grid">Heavy line every 4 squares.</span>
        </div>
        <div className="tm-mk-why">
          <h3>Why the hood won</h3>
          <ul>
            <li>It is Tuck with everything else taken away. Nobody else has that curl.</li>
            <li>It reads at 16px because it was drawn at 16px.</li>
            <li>Each colour is one closed shape, so it cuts from paper, prints in one ink, or stitches.</li>
            <li>The face is a hole. On dark grounds the ground shows through it, which is exactly right.</li>
          </ul>
          <div className="tm-crafts" role="group" aria-label="Show the mark as">
            {(["pixel", "cut", "print"] as const).map((c) => (
              <button key={c} type="button" aria-pressed={craft === c} onClick={() => setCraft(c)}>
                {c === "pixel" ? "Pixels" : c === "cut" ? "Cut paper" : "Printed"}
              </button>
            ))}
          </div>
          <div className="tm-craft-stage" data-craft={craft}>
            {craft === "pixel" ? <PixelMark size={200} /> : craft === "cut" ? <CutMark size={220} /> : <StampMark size={220} ink="rhodamine" />}
            <p>
              {craft === "pixel"
                ? "On screens. One rect per cell, crisp edges, never smoothed."
                : craft === "cut"
                  ? "On paper and in motion: four pieces, layered, with real shadows."
                  : "One ink, rubber stamp. Envelopes, stickers, the back of a card."}
            </p>
          </div>
        </div>
      </div>

      <h3 className="tm-h3" data-ledge="Explorations">
        Four ideas, one kept
      </h3>
      <div className="tm-explore">
        <figure className="tm-ex tm-ex-won">
          <PixelMark grid={HOOD} size={112} blink={false} />
          <figcaption>
            <b>Hood.</b> Kept. All of Tuck in 141 cells.
          </figcaption>
          <span className="tm-stamp tm-ex-ok" aria-hidden>
            Kept
          </span>
        </figure>
        <figure className="tm-ex">
          <PixelMark grid={CURL} size={112} blink={false} />
          <figcaption>
            <b>Curl.</b> Just the tip. At 16px it reads as an @. Out.
          </figcaption>
        </figure>
        <figure className="tm-ex">
          <PixelMark grid={HOLLOW} size={112} blink={false} />
          <figcaption>
            <b>Hollow.</b>{" "}Two eyes in a blob could be anyone&apos;s mascot. Out.
          </figcaption>
        </figure>
        <figure className="tm-ex">
          <span className="tm-ticket-wrap">
            <span className="tm-ticket">
              <PixelMark size={64} blink={false} />
              <span className="tm-ticket-hg">H·G</span>
            </span>
          </span>
          <figcaption>
            <b>Ticket.</b> Mark plus monogram on a perforated stamp. A device for stickers and print, never the logo.
          </figcaption>
        </figure>
      </div>

      <div className="tm-mk-grid2">
        <div>
          <h3 className="tm-h3">Sizes</h3>
          <div className="tm-sizes">
            {[128, 64, 48, 32, 16].map((s) => (
              <figure key={s}>
                <PixelMark size={s} blink={false} />
                <figcaption>{s}</figcaption>
              </figure>
            ))}
          </div>
          <p className="tm-small">Whole multiples of 16 only, so every cell lands on a whole pixel. Below 16, use nothing.</p>
        </div>
        <div>
          <h3 className="tm-h3">Avatars</h3>
          <div className="tm-avatars">
            <span className="tm-av tm-av-app">
              <PixelMark size={72} blink={false} />
            </span>
            <span className="tm-av tm-av-round">
              <PixelMark size={64} blink={false} />
            </span>
            <span className="tm-av tm-av-sticker">
              <CutMark size={96} />
            </span>
          </div>
          <p className="tm-small">App icon on iron, profile on card, and the die-cut sticker for laptops.</p>
        </div>
      </div>

      <h3 className="tm-h3">Grounds</h3>
      <div className="tm-grounds">
        <span className="tm-gr tm-gr-card">
          <PixelMark size={72} blink={false} />
          <i>Card</i>
        </span>
        <span className="tm-gr tm-gr-chip">
          <PixelMark size={72} blink={false} />
          <i>Chipboard</i>
        </span>
        <span className="tm-gr tm-gr-iron">
          <PixelMark size={72} blink={false} />
          <i>Iron: the face is the ground</i>
        </span>
        <span className="tm-gr tm-gr-patina">
          <PixelMark size={72} blink={false} colourway="patina" />
          <i>Patina: one colour, sticker white</i>
        </span>
        <span className="tm-gr tm-gr-rhod">
          <PixelMark size={72} blink={false} colourway="rhodamine" />
          <i>Rhodamine: one colour, iron</i>
        </span>
      </div>

      <div className="tm-mk-grid2">
        <div>
          <h3 className="tm-h3">Motion</h3>
          <div className="tm-mk-motion">
            <div className="tm-mk-motion-stage" key={run}>
              <PixelMark size={168} build className="tm-mm-px" />
              <CutMark size={190} className="tm-mm-cut" />
            </div>
            <ol>
              <li>Cells stamp in row by row, 55ms a row.</li>
              <li>The pixels lift off and the cut pieces settle as paper.</li>
              <li>He blinks. Every 4 seconds after that.</li>
            </ol>
            <Button kind="line" onClick={() => setRun((r) => r + 1)}>
              Play it again
            </Button>
          </div>
        </div>
        <div>
          <h3 className="tm-h3">Secondary lockup</h3>
          <div className="tm-lockups">
            <span className="tm-lock">
              <PixelMark size={48} blink={false} />
              <b>Henil Gajjar</b>
            </span>
            <span className="tm-lock tm-lock-stack">
              <PixelMark size={64} blink={false} />
              <b>
                Henil
                <br />
                Gajjar
              </b>
            </span>
          </div>
          <p className="tm-small">Only where the name has to be said: résumé, email signature, a talk&apos;s last slide. The mark leads; the name follows at the cap height of the hood.</p>
        </div>
      </div>

      <h3 className="tm-h3">Don&apos;t</h3>
      <div className="tm-donts">
        {DONTS.map((d) => (
          <figure key={d.k} className={`tm-dont tm-dont-${d.k}`}>
            <span className="tm-dont-art">
              {d.k === "outline" ? (
                <svg viewBox="-1 -1 18 18" width={88} height={88} aria-hidden>
                  <path d={OUTLINE} fill="none" stroke="var(--sq-patina)" strokeWidth={0.4} />
                </svg>
              ) : d.k === "face" ? (
                <PixelMark size={88} blink={false} paint={{ F: "var(--sq-rhod)" }} />
              ) : (
                <PathMark size={96} />
              )}
            </span>
            <figcaption>{d.what}</figcaption>
          </figure>
        ))}
      </div>
    </Paper>
  );
}
