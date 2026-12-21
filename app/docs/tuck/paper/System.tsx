"use client";

// Colour, type, paper and motion: the parts of the system that aren't a character or a component.
import { useState } from "react";
import { Hood } from "./Marks";
import { Label, Pin, Scrap, Stamp, Tape } from "./Paper";
import Puppet from "./Puppet";
import { chipClip, tilt, tornClip } from "./craft";

/* ------------------------------------------------------------ colour */

const INKS = [
  { id: "bond", name: "Bond", hex: "#F2EDE3", role: "The paper. Every light surface starts here.", on: "Carbon 14.8:1", dark: false },
  { id: "carbon", name: "Carbon", hex: "#1B1A1F", role: "The black. Words, Tuck's window, his legs.", on: "on Bond 14.8:1", dark: true },
  { id: "baltic", name: "Baltic", hex: "#0B6FB8", role: "Riso ink one. Tuck, links, the main chips.", on: "on Bond 4.5:1, AA", dark: true },
  { id: "gum", name: "Gum", hex: "#FF4D9D", role: "Riso ink two. The scarf, the tassel, anything live.", on: "never text on Bond", dark: false },
  { id: "bruise", name: "Bruise", hex: "#0B2271", role: "What Baltic and Gum make when they overprint.", on: "Bond on it 12.2:1", dark: true },
  { id: "chip", name: "Chipboard", hex: "#BDB3A2", role: "Backing board. Secondary surfaces.", on: "Carbon 8.4:1", dark: false },
  { id: "brass", name: "Brass", hex: "#C49A3E", role: "Pins. Never a fill, never text.", on: "decorative", dark: false },
];

export function Colour({ lights, setLights }: { lights: "on" | "off"; setLights: (l: "on" | "off") => void }) {
  return (
    <div className="tp-colour">
      <ul className="tp-chips">
        {INKS.map((c, i) => (
          <li key={c.id} className={`tp-chip ${c.dark ? "is-dark" : ""}`} style={{ rotate: `${tilt(1600 + i, 1.6)}deg` }} data-ledge={c.name}>
            <div className="tp-chip-paper" style={{ background: c.hex, clipPath: tornClip(1610 + i, [true, false, false, false], 2, 14) }}>
              <b>{c.name}</b>
              <code>{c.hex}</code>
            </div>
            <p>{c.role}</p>
            <span className="tp-chip-on">{c.on}</span>
          </li>
        ))}
      </ul>

      <div className="tp-over">
        <div className="tp-over-art" aria-hidden>
          <span className="tp-over-a" />
          <span className="tp-over-b" />
          <Pin size={18} className="tp-over-pin" />
        </div>
        <div>
          <h3 className="tp-h3">The free colour</h3>
          <p className="tp-body">
            Riso prints one ink at a time. Lay Gum over Baltic and the drum gives you Bruise, a deep blue-violet, for nothing. It is the only dark that isn&apos;t
            Carbon, and it only ever appears where the two inks actually cross.
          </p>
        </div>
      </div>

      <div className="tp-contrast">
        <h3 className="tp-h3">Contrast</h3>
        <table>
          <thead>
            <tr>
              <th>Text</th>
              <th>On</th>
              <th>Ratio</th>
              <th>Use</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["Carbon", "Bond", "14.8", "Everything you read"],
              ["Baltic", "Bond", "4.5", "Links and chips, body size up"],
              ["Carbon", "Gum", "5.6", "Text on anything pink"],
              ["Bond", "Bruise", "12.2", "Text on the overprint"],
              ["Baltic Lit #5AA9E6", "Night", "7.2", "Links after dark"],
              ["Gum", "Bond", "2.6", "Never. Shapes only."],
            ].map((r) => (
              <tr key={r[0] + r[1]} className={r[2] === "2.6" ? "is-no" : ""}>
                {r.map((c, i) => (
                  <td key={i}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="tp-lightsdemo">
        <div className="tp-ld tp-ld-light">
          <Hood size={64} label="" />
          <p>Lights on: Bond paper, Carbon ink, Baltic links.</p>
          <a href="#colour" className="tp-link">A link</a>
        </div>
        <div className="tp-ld tp-ld-dark">
          <Hood size={64} tone="onCarbon" label="" />
          <p>Lights off: Night #15141A, Ink #ECE6DA, Baltic Lit links. Gum stays Gum.</p>
          <a href="#colour" className="tp-link">A link</a>
        </div>
        <button type="button" className="tp-btn tp-btn-bond" style={{ ["--clip" as string]: chipClip(61, 2) }} onClick={() => setLights(lights === "on" ? "off" : "on")}>
          {lights === "on" ? "Turn the whole page off" : "Turn the lights back on"}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ type */

export function Type() {
  const [txt, setTxt] = useState("Agents that do real work");
  return (
    <div className="tp-type">
      <div className="tp-type-plate">
        <span className="tp-type-aa" aria-hidden>
          Aa
        </span>
        <div>
          <h3 className="tp-type-name">Big Shoulders Stencil</h3>
          <p>The stencil plate. Letters cut out of card with the bridges left in so the middles don&apos;t fall out. 800 weight, optical size 72. Heads and numbers only.</p>
        </div>
      </div>
      <div className="tp-type-plate tp-type-press">
        <span className="tp-type-aa tp-type-aa-press" aria-hidden>
          Aa
        </span>
        <div>
          <h3 className="tp-type-name tp-type-name-press">Besley</h3>
          <p>The press. A sturdy Clarendon with ink traps you can feel. Everything you read. Its italic is Tuck&apos;s voice.</p>
        </div>
      </div>

      <label className="tp-type-try">
        <span>Set your own</span>
        <input value={txt} onChange={(e) => setTxt(e.target.value)} maxLength={40} />
      </label>

      <ol className="tp-scale">
        <li>
          <span className="tp-scale-k">Plate XL · 168/0.84</span>
          <span className="tp-s-xl">{txt}</span>
        </li>
        <li>
          <span className="tp-scale-k">Plate L · 112/0.86</span>
          <span className="tp-s-l">{txt}</span>
        </li>
        <li>
          <span className="tp-scale-k">Plate M · 64/0.9</span>
          <span className="tp-s-m">50h→11h</span>
        </li>
        <li>
          <span className="tp-scale-k">Lead · Besley 500 24/1.4</span>
          <span className="tp-s-lead">I build AI that does real work in messy systems.</span>
        </li>
        <li>
          <span className="tp-scale-k">Body · Besley 18/1.55</span>
          <span className="tp-s-body">Built a 7-agent LangGraph system that plans, writes and runs SystemVerilog tests for chip designs, end to end.</span>
        </li>
        <li>
          <span className="tp-scale-k">Tuck · Besley italic 20/1.35</span>
          <span className="tp-s-tuck">I wasn&apos;t asleep. I was resting my tip.</span>
        </li>
        <li>
          <span className="tp-scale-k">Tape · Stencil 700 caps</span>
          <span>
            <Label>PUT ME DOWN. POLITELY.</Label>
          </span>
        </li>
      </ol>
      <ul className="tp-type-rules">
        <li>Stencil at 28px and up. Never a paragraph.</li>
        <li>One two-ink headline per screen.</li>
        <li>Caps and tracking live on label tape only.</li>
        <li>Numbers that matter go in the stencil, their source under them.</li>
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------ layout and texture */

export function Layout() {
  const [grid, setGrid] = useState(false);
  return (
    <div className="tp-layout">
      <div className={`tp-gridbox ${grid ? "is-on" : ""}`}>
        <div className="tp-gridbox-cols" aria-hidden>
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} />
          ))}
        </div>
        <div className="tp-gridbox-demo">
          <Scrap seed={1701} className="tp-gb-a" edges={[false, false, true, false]}>
            <b>Lay it down</b>
            <span>12 columns, 24px gutters, 1240 wide. Bands run full bleed.</span>
          </Scrap>
          <Scrap seed={1702} className="tp-gb-b" edges={[true, false, false, false]} rot={1.6}>
            <b>Overlap a little</b>
            <span>Pieces cross by up to 16px and sit up to 2° off. Text stays straight.</span>
          </Scrap>
          <Tape style={{ left: "47%", top: 30, width: 80, height: 24, rotate: "-8deg" }} />
        </div>
        <button type="button" className="tp-btn tp-btn-bond tp-gridbox-btn" style={{ ["--clip" as string]: chipClip(71, 2) }} onClick={() => setGrid(!grid)} aria-pressed={grid}>
          {grid ? "Hide the grid" : "Show the grid"}
        </button>
      </div>

      <div className="tp-space">
        <h3 className="tp-h3">Spacing</h3>
        <ol>
          {[4, 8, 12, 16, 24, 32, 48, 72, 112].map((s) => (
            <li key={s}>
              <span style={{ width: s, height: s }} />
              <b>{s}</b>
            </li>
          ))}
        </ol>
        <p className="tp-caption">Base unit 8. Everything is a multiple, except the 4 that holds a pin to its paper.</p>
      </div>

      <div className="tp-textures">
        <h3 className="tp-h3">Surfaces and textures</h3>
        <ul>
          <li className="tp-tx tp-tx-bond">
            <span />
            <b>Bond</b> the page, with fibre grain
          </li>
          <li className="tp-tx tp-tx-chip">
            <span />
            <b>Chipboard</b> backing, flecked
          </li>
          <li className="tp-tx tp-tx-baltic">
            <span />
            <b>Riso fill</b> slightly uneven, grain shows through
          </li>
          <li className="tp-tx tp-tx-torn">
            <span style={{ clipPath: tornClip(1801, [true, true, true, true], 4, 18) }} />
            <b>Torn edge</b> with the white core showing
          </li>
          <li className="tp-tx tp-tx-cut">
            <span style={{ ["--clip" as string]: chipClip(1802, 6) }} />
            <b>Scissor cut</b> straight, never ruler straight
          </li>
          <li className="tp-tx tp-tx-dots">
            <span />
            <b>Halftone</b> for shade, never gradients
          </li>
          <li className="tp-tx tp-tx-tape">
            <span>
              <Tape style={{ left: 10, top: 22, width: 90, height: 30, rotate: "-7deg" }} />
            </span>
            <b>Matte tape</b> fixes loose things
          </li>
          <li className="tp-tx tp-tx-pin">
            <span>
              <Pin size={34} />
            </span>
            <b>Brass pin</b> at every joint
          </li>
          <li className="tp-tx tp-tx-stamp">
            <span>
              <Stamp kind="proof" ink="gum" size={88} rot={-10} />
            </span>
            <b>Rubber stamp</b> for anything approved
          </li>
          <li className="tp-tx tp-tx-mis">
            <span>
              <b className="tp-mis" data-t="Off">
                Off
              </b>
            </span>
            <b>Misregister</b> the second ink lands a hair off
          </li>
        </ul>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ motion */

export function Motion() {
  const [n, setN] = useState(0);
  const [boil, setBoil] = useState(true);
  const [peel, setPeel] = useState(false);
  return (
    <div className="tp-motion">
      <table className="tp-tokens">
        <thead>
          <tr>
            <th>Token</th>
            <th>Value</th>
            <th>Use</th>
          </tr>
        </thead>
        <tbody>
          {[
            ["--tp-frame", "83ms · 12 fps", "The only clock"],
            ["--tp-step", "steps(1, end)", "No in-betweens"],
            ["--tp-thunk", "140ms · (.2,.9,.25,1.25)", "Stamps, drops"],
            ["--tp-peel", "320ms · (.55,0,.3,1)", "Tape, sheets lifting"],
            ["boil", "±0.08u · ±0.8° · per frame", "Paper re-laid each picture"],
            ["lift", "shadow 1 → 5px · 2 frames", "Hover on what you can pick up"],
          ].map((r) => (
            <tr key={r[0]}>
              <td>
                <code>{r[0]}</code>
              </td>
              <td>{r[1]}</td>
              <td>{r[2]}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="tp-demos">
        <figure className="tp-demo">
          <div className="tp-demo-stage">
            <button type="button" className="tp-pad" onClick={() => setN((k) => k + 1)} aria-label="Stamp">
              {Array.from({ length: Math.min(n, 6) }, (_, i) => (
                <Stamp key={i} kind={i % 2 ? "proof" : "ok"} ink={i % 3 === 2 ? "baltic" : "gum"} size={92} rot={tilt(1900 + i, 16)} className="tp-stamped" style={{ left: `${10 + ((i * 37) % 60)}%`, top: `${10 + ((i * 23) % 45)}%` }} />
              ))}
              {n === 0 ? <span className="tp-pad-hint">Click to stamp</span> : null}
            </button>
          </div>
          <figcaption>
            <b>Thunk.</b> 140ms, overshoot, then still. Ink is never quite even.
          </figcaption>
        </figure>

        <figure className="tp-demo">
          <div className="tp-demo-stage">
            <button type="button" className={`tp-peelbox ${peel ? "is-peeled" : ""}`} onClick={() => setPeel(!peel)} aria-pressed={peel}>
              <span className="tp-peel-under">50h→11h</span>
              <span className="tp-peel-sheet" style={{ clipPath: tornClip(1950, [false, true, true, false], 2) }}>
                Peel
              </span>
              <Tape className="tp-peel-tape" style={{ width: 70, height: 22 }} />
            </button>
          </div>
          <figcaption>
            <b>Peel.</b> 320ms. The sheet lifts from one corner, the tape lets go last.
          </figcaption>
        </figure>

        <figure className="tp-demo">
          <div className="tp-demo-stage tp-demo-boil">
            <Puppet anim="idle" scale={4.2} w={30} h={40} fx={15} fy={37} boil={boil} />
            <button type="button" className="tp-btn tp-btn-bond" style={{ ["--clip" as string]: chipClip(81, 2) }} onClick={() => setBoil(!boil)}>
              {boil ? "Twelve a second" : "Still"}
            </button>
          </div>
          <figcaption>
            <b>Boil.</b> Each picture re-lays the paper a hair off. It&apos;s how you know it&apos;s real.
          </figcaption>
        </figure>

        <figure className="tp-demo">
          <div className="tp-demo-stage">
            <div className="tp-liftcard" tabIndex={0}>
              <b>Lift</b>
              <span>Hover me</span>
            </div>
          </div>
          <figcaption>
            <b>Lift.</b> Two frames: the shadow grows, the card rises 3px and tips half a degree.
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
