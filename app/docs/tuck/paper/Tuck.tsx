"use client";

// Tuck in this world: the model sheet, his faces, his moves, the rules he lives by, and where he
// turns up in the product.
import { useEffect, useRef, useState } from "react";
import Puppet from "./Puppet";
import { Label, Pin, Scrap, Tape } from "./Paper";
import { LOG, tell } from "./Roam";
import { ANIM, VIEWS } from "./rig";
import { chipClip, tilt } from "./craft";

const FACES: [string, string][] = [
  ["calm", "Calm"],
  ["blink", "Blink"],
  ["up", "Looking up"],
  ["right", "Looking ahead"],
  ["curious", "Curious"],
  ["happy", "Pleased"],
  ["flat", "Unimpressed"],
  ["shock", "Startled"],
  ["struggle", "Objecting"],
  ["sleepy", "Sleepy"],
  ["sleep", "Asleep"],
  ["squint", "Suspicious"],
];

const MOVES: [string, string][] = [
  ["idle", "Stands, breathes"],
  ["walk", "Walks a ledge"],
  ["climb", "Climbs"],
  ["fall", "Falls"],
  ["land", "Lands"],
  ["sit", "Sits, legs over"],
  ["carried", "Held by the tip"],
  ["struggle", "Objects"],
  ["carry", "Carries a number"],
  ["read", "Reads"],
  ["yawn", "Yawns"],
  ["sleep", "Naps"],
  ["wave", "Waves"],
  ["think", "Thinks"],
  ["celebrate", "Celebrates"],
  ["knock", "Knocks"],
];

const RULES = [
  "He stands on real edges. Anything marked as a ledge, he can walk, sit on, or step off.",
  "He climbs what he bumps into and drops when the floor ends.",
  "Pick him up by the tip of his hood. He swings, he objects, he can be thrown.",
  "Leave the page alone for 28 seconds and he yawns, then naps. Move near him and he denies it.",
  "He carries numbers to the project they came from, on his head.",
  "He speaks on events only, in label tape, six words at most. Never cute.",
  "Scroll away and he follows, or peeks back in from the side.",
];

const LINES = ["I WASN'T ASLEEP.", "PUT ME DOWN. POLITELY.", "THAT ONE'S REAL. I CHECKED.", "CREASED.", "I'LL ALLOW IT.", "FILED."];

const STATES: { id: string; name: string; anim: string; expr?: string; line: string; ui: string }[] = [
  { id: "hello", name: "Hello", anim: "wave", line: "Morning.", ui: "First visit of the day" },
  { id: "loading", name: "Loading", anim: "carry", line: "Bringing it.", ui: "Fetching the projects" },
  { id: "empty", name: "Empty", anim: "read", line: "Nothing here yet. I'm reading.", ui: "No results for that search" },
  { id: "error", name: "Error", anim: "shrug", line: "That one's on the server.", ui: "Couldn't reach the API" },
  { id: "success", name: "Sent", anim: "celebrate", line: "Delivered. I watched.", ui: "Message sent" },
  { id: "404", name: "404", anim: "sit", line: "This page was cut out.", ui: "Not found" },
];

export default function TuckSection() {
  return (
    <div className="tp-tuck">
      {/* model sheet */}
      <div className="tp-sheet" data-ledge="the model sheet">
        <Pin className="tp-sheet-pin tp-sheet-pin-l" size={18} />
        <Pin className="tp-sheet-pin tp-sheet-pin-r" size={18} />
        <div className="tp-sheet-row">
          {VIEWS.map((v) => (
            <figure key={v.id} className="tp-view">
              <Puppet view={v.id} pose={v.pose} expr={v.expr} scale={5.6} w={30} h={40} fx={15} fy={36} blink={v.id !== "back"} />
              <figcaption>{v.label}</figcaption>
            </figure>
          ))}
          <figure className="tp-view">
            <Puppet mono="#1b1a1f" pose={{}} scale={5.6} w={30} h={40} fx={15} fy={36} blink={false} />
            <figcaption>Silhouette</figcaption>
          </figure>
        </div>
        <div className="tp-sheet-notes">
          <p>
            <b>Four sheets.</b> Baltic for the hood, tip and cloak, Carbon for the window and legs, Gum for the scarf, Bond for the eyes and tassel.
          </p>
          <p>
            <b>Seven pins.</b> Tip, neck, two shoulders, two hips, scarf. A piece only turns at its pin.
          </p>
          <p>
            <b>Height.</b> 28 units to the top of the hood: 90px on a desktop page, 64px on a phone.
          </p>
        </div>
      </div>

      {/* faces */}
      <div className="tp-faces">
        <h3 className="tp-h3">Faces</h3>
        <p className="tp-caption">Two chips of Bond do all the acting. No mouth, ever.</p>
        <ul>
          {FACES.map(([e, name], i) => (
            <li key={e} style={{ rotate: `${tilt(1200 + i, 1.5)}deg` }}>
              <Puppet pose={{ expr: e }} scale={7} w={20} h={17} fx={9.5} fy={31.5} blink={false} />
              <span>{name}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* moves */}
      <div className="tp-moves">
        <h3 className="tp-h3">The animation set</h3>
        <p className="tp-caption">Every move is live, at twelve pictures a second with the paper boiling. The number is how many poses it has.</p>
        <ul>
          {MOVES.map(([a, name]) => (
            <li key={a} data-ledge={name}>
              <Puppet anim={a} scale={3.6} w={30} h={42} fx={15} fy={37} />
              <b>{name}</b>
              <span>
                {ANIM[a].frames.length} poses · {ANIM[a].fps} fps{ANIM[a].loop === false ? " · once" : ""}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* rules and lines */}
      <div className="tp-rules">
        <Scrap seed={1301} className="tp-rules-sheet" edges={[true, false, true, false]} ledge="the house rules">
          <h3 className="tp-h3">How he behaves</h3>
          <ol>
            {RULES.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ol>
        </Scrap>
        <div className="tp-lines">
          <h3 className="tp-h3">How he talks</h3>
          <div className="tp-lines-tapes">
            {LINES.map((l, i) => (
              <Label key={l} tone={i === 2 ? "gum" : i === 4 ? "baltic" : "carbon"} style={{ rotate: `${tilt(1400 + i, 3)}deg` }}>
                {l}
              </Label>
            ))}
          </div>
          <Controls />
        </div>
      </div>

      {/* UI states */}
      <div className="tp-states">
        <h3 className="tp-h3">Where he turns up</h3>
        <ul>
          {STATES.map((s, i) => (
            <li key={s.id} className={`tp-state tp-state-${s.id}`} style={{ rotate: `${tilt(1500 + i, 1)}deg` }} data-ledge={`the ${s.name} card`}>
              <Tape style={{ top: -9, left: 22, width: 54, height: 18, rotate: `${tilt(1510 + i, 9)}deg` }} />
              <span className="tp-state-k">{s.name}</span>
              <div className="tp-state-stage">
                {s.id === "404" ? <span className="tp-state-torn" aria-hidden /> : null}
                {s.id === "loading" ? <span className="tp-state-chip">44.9%</span> : null}
                <Puppet anim={s.anim} expr={s.expr} scale={3.4} w={34} h={42} fx={s.id === "404" ? 12 : 17} fy={s.id === "404" ? 30 : 38} />
              </div>
              <p className="tp-state-say">{s.line}</p>
              <p className="tp-state-ui">{s.ui}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Controls() {
  const here = useRef<HTMLDivElement>(null);
  const [lines, setLines] = useState<{ s: string; k: number }[]>([]);
  useEffect(() => {
    let k = 0;
    const on = (e: Event) => {
      const s = (e as CustomEvent<string>).detail;
      setLines((l) => [{ s, k: k++ }, ...l].slice(0, 5));
    };
    window.addEventListener(LOG, on);
    return () => window.removeEventListener(LOG, on);
  }, []);
  return (
    <div className="tp-controls" ref={here}>
      <div className="tp-row tp-row-wrap">
        <button type="button" className="tp-btn tp-btn-gum" style={{ ["--clip" as string]: chipClip(51, 2) }} onClick={() => tell({ type: "call", el: here.current?.closest(".tp-tuck")?.querySelector("[data-ledge]") })}>
          Call him here
        </button>
        {(["wave", "read", "sleep", "celebrate"] as const).map((a, i) => (
          <button key={a} type="button" className="tp-btn tp-btn-bond" style={{ ["--clip" as string]: chipClip(52 + i, 2) }} onClick={() => tell({ type: "act", name: a })}>
            {a === "sleep" ? "Nap" : a[0].toUpperCase() + a.slice(1)}
          </button>
        ))}
      </div>
      <ol className="tp-log" aria-label="What Tuck is doing">
        {lines.length ? lines.map((l) => <li key={l.k}>{l.s}</li>) : <li>Waiting for him to do something.</li>}
      </ol>
    </div>
  );
}
