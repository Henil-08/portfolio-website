"use client";

// Tuck's sticker sheet, the paint chips, the type specimen.
import { ANIM, Paper, PixelNumber, Sprite, Sticker, TUCK_NIGHT, Tape, VIEWS, contrast, type Cell } from "@/components/squared";
import { DEEP, DOES, INKS, LINES, NEVER, NIGHT, TRAITS } from "./data";
import { Folio } from "./Parts";

/* ------------------------------------------------------------ props for the little stages */

const line = (): Cell[] => Array.from({ length: 32 }, (_, i) => ({ x: i - 3, y: 20, k: "k" }));
const grid = (rows: string[], dx: number, dy: number): Cell[] => rows.flatMap((r, y) => [...r].flatMap((k, x) => (k === "." ? [] : [{ x: x + dx, y: y + dy, k }])));
const GROUND = (): Cell[] => line();
const BOX = (): Cell[] => grid(["kk.......kk", ".kk.....kk.", "..kkkkkkk..", "..kyyyyyk..", "..kyyyyyk..", "..kyyyyyk..", "..kyyyyyk..", "..kkkkkkk.."], 16, 12).concat(line());
const SIGN = (): Cell[] => grid(["kkkkkkkkk", "kyyyyyyyk", "kyrrryyyk", "kkkkkkkkk", "...kkk...", "...kyk...", "...kyk...", "...kyk...", "...kyk...", "...kyk...", "...kyk..."], 18, 9).concat(line());
const TORN = (): Cell[] => grid(["kkkkk.......", "kyyyyk..kkk.", "kyyyyyk.kyk.", "kyyyyyykkyyk", "kkkkkkkkkkkk"], 16, 15).concat(line());
const DOTS = (t: number): Cell[] => {
  const off = Math.floor(t * 10) % 5;
  return Array.from({ length: 8 }, (_, i) => ({ x: i * 5 - off - 1, y: 22, k: "k" })).concat(line());
};
const CHIP = (): Cell[] => grid(["kkkkkkkk", "kyyyyyyk", "kyrryrrk", "kyyyyyyk", "kkkkkkkk"], 7, -7);
const CHADS = (t: number): Cell[] => Array.from({ length: 12 }, (_, i) => ({ x: ((i * 7 + 2) % 26) - 2, y: Math.floor((t * 12 + i * 9) % 30) - 8, k: ["r", "w", "y", "k"][i % 4] }));

export const STAGES = [
  { id: "hello", name: "Hello", say: "Morning.", steps: [{ anim: "wave", expr: "happy", dur: 2.4 }, { anim: "idle", dur: 1.6 }], props: GROUND },
  { id: "loading", name: "Loading", say: "Fetching. Don't watch.", steps: [{ anim: "carry", dur: 4 }], props: DOTS, over: CHIP },
  { id: "empty", name: "Empty", say: "Nothing here yet. I looked twice.", steps: [{ anim: "knock", dur: 1.4 }, { anim: "idle", expr: "down", dur: 1.4 }, { anim: "idle", expr: "flat", dur: 1.8 }], props: BOX },
  { id: "error", name: "Error", say: "Something tore. Not me.", steps: [{ anim: "idle", expr: "back", dur: 1.2 }, { anim: "idle", expr: "flat", dur: 2.4 }, { anim: "idle", expr: "blink", dur: 0.15 }, { anim: "idle", expr: "flat", dur: 1 }], props: TORN },
  { id: "success", name: "Success", say: "Pressed. Done.", steps: [{ anim: "celebrate", dur: 2 }, { anim: "idle", expr: "happy", dur: 1.2 }], props: GROUND, over: CHADS },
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

const HEAD_CROP = 12;
const NIGHT_TUCK = TUCK_NIGHT;

export function CharacterSheet() {
  return (
    <Paper as="section" id="tuck" stock="sticker" tilt={-0.35} className="tm-sec tm-stickers">
      <header className="tm-head">
        <h2 className="tm-h2" data-ledge="Tuck">
            <Folio id="tuck" />
          Tuck, now on paper.
        </h2>
        <p className="tm-lede">Same pixels, same habits, new inks. In this world he&apos;s a die-cut sticker who peeled himself off the sheet and kept going.</p>
      </header>

      <div className="tm-traits">
        {TRAITS.map((t, i) => (
          <p key={t.t} className="tm-trait" style={{ rotate: `${[-1.5, 1, -0.6, 1.4][i]}deg` }}>
            <b>{t.t}.</b> {t.q}
          </p>
        ))}
      </div>

      <h3 className="tm-h3" data-ledge="Model sheet">
        Model sheet
      </h3>
      <div className="tm-model">
        {VIEWS.map((v) => (
          <figure key={v.id} className="tm-kiss">
            <Sprite frame={v.frame} scale={7} w={26} h={27} ox={2} oy={5} blink={false} label={`Tuck, ${v.label}`} />
            <figcaption>{v.label}</figcaption>
          </figure>
        ))}
        <figure className="tm-kiss">
          <Sprite frame={ANIM.idle.frames[0]} scale={7} w={26} h={27} ox={2} oy={5} mono="#161D33" blink={false} label="Tuck, silhouette" />
          <figcaption>Silhouette</figcaption>
        </figure>
      </div>
      <p className="tm-small tm-model-note">22 cells wide, 24 tall. Drawn at 1×, shown at whole multiples only. The white edge is one cell, always.</p>

      <h3 className="tm-h3">Faces</h3>
      <div className="tm-faces">
        {FACES.map(([e, n]) => (
          <figure key={e}>
            <Sprite frame={ANIM.idle.frames[0]} expr={e} crop={HEAD_CROP} scale={5} w={24} h={14} ox={0} oy={1} blink={false} label={`Tuck, ${n}`} />
            <figcaption>{n}</figcaption>
          </figure>
        ))}
      </div>
      <p className="tm-small">Two eye cells do almost all of it. The tip of his hood does the rest: curled when calm, straight up when something happens, drooping when he&apos;s tired.</p>

      <h3 className="tm-h3">Moves</h3>
      <div className="tm-moves">
        {MOVES.map(([a, n]) => (
          <figure key={a} className="tm-move">
            <span className="tm-move-win">
              <Sprite anim={a} scale={4} w={28} h={30} ox={3} oy={6} label={`Tuck, ${n}`} />
            </span>
            <figcaption>
              {n} <i>{ANIM[a].frames.length}f · {ANIM[a].fps}fps</i>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="tm-rules">
        <div className="tm-rule-card">
          <h3>He does</h3>
          <ul>
            {DOES.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
        <div className="tm-rule-card tm-rule-never">
          <h3>He never</h3>
          <ul>
            {NEVER.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
        <div className="tm-lines">
          <h3>What he says</h3>
          {LINES.map((l, i) => (
            <Sticker key={l} as="p" className="tm-line" tilt={[-1, 0.8, -0.4, 1.2, -1.4, 0.5][i]}>
              {l}
            </Sticker>
          ))}
          <p className="tm-small">Pixel type, a few words, deadpan. He reacts; he doesn&apos;t explain.</p>
        </div>
      </div>

      <h3 className="tm-h3" data-ledge="UI states">
        UI states
      </h3>
      <div className="tm-states">
        {STAGES.map((s) => (
          <figure key={s.id} className={`tm-state tm-state-${s.id}`}>
            <span className="tm-state-name">{s.name}</span>
            <Sprite steps={s.steps} props={s.props} over={s.over} scale={5} w={30} h={26} ox={4} oy={3} label={`Tuck, ${s.name} state`} />
            <figcaption>{s.say}</figcaption>
          </figure>
        ))}
      </div>
    </Paper>
  );
}

/* ------------------------------------------------------------ colour */

export function ColourSheet() {
  const card = "#F2EDE1";
  const iron = "#161D33";
  return (
    <Paper as="section" id="colour" stock="chip" tilt={0.3} className="tm-sheet tm-sec">
      <header className="tm-head">
        <h2 className="tm-h2" data-ledge="Colour">
            <Folio id="colour" />
          Three inks on card.
        </h2>
        <p className="tm-lede">Iron for words, patina for Tuck, rhodamine for the one thing you should press. Everything else is paper.</p>
      </header>
      <div className="tm-chips">
        {INKS.map((c, i) => (
          <figure key={c.id} className={`tm-chip tm-chip-${c.id}`} style={{ rotate: `${[-1.2, 0.6, -0.4, 1, -0.8, 0.9][i]}deg` }}>
            <Tape kind={i % 3 === 2 ? "washi" : "clear"} className="tm-chip-tape" />
            <span className="tm-chip-swatch" style={{ background: c.hex, color: c.on }}>
              <b>{c.name}</b>
              <span>{c.hex}</span>
            </span>
            <figcaption>
              <p>{c.role}</p>
              <p className="tm-chip-ratio">
                {c.hex === card ? `Iron on it ${contrast(iron, card)}:1` : c.hex === iron ? `Card on it ${contrast(card, iron)}:1` : `On card ${contrast(c.hex, card)}:1 · with iron ${contrast(c.hex, iron)}:1`}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="tm-col2">
        <div className="tm-deep">
          <h3 className="tm-h3">For small text on paper</h3>
          {DEEP.map((d) => (
            <p key={d.name} className="tm-deep-row">
              <span className="tm-deep-sw" style={{ background: d.hex }} />
              <b style={{ color: d.hex }}>{d.name}</b> <code>{d.hex}</code> <i>{contrast(d.hex, card)}:1 on card</i>
              <span>{d.role}</span>
            </p>
          ))}
        </div>
        <div className="tm-night">
          <h3 className="tm-h3">At night</h3>
          <div className="tm-night-sheet">
            <span className="tm-night-tuck">
              <Sprite anim="read" scale={4} w={28} h={24} oy={1} paint={NIGHT_TUCK} label="Tuck at night, lifted inks" />
            </span>
            {NIGHT.map((n) => (
              <p key={n.name}>
                <span style={{ background: n.hex }} />
                <b>{n.name}</b> <code>{n.hex}</code>
                <i>{n.role}</i>
              </p>
            ))}
            <p className="tm-night-sample">
              Night swaps the paper for iron. Patina and rhodamine are lifted so they keep their contrast: {contrast("#3CC2B4", iron)}:1 and {contrast("#FF6B93", iron)}:1.
            </p>
          </div>
        </div>
      </div>

      <div className="tm-ratio">
        <h3 className="tm-h3">Proportion</h3>
        <div className="tm-ratio-bar" aria-hidden>
          <span style={{ flex: 62, background: "#F2EDE1" }} />
          <span style={{ flex: 14, background: "#D8CFBC" }} />
          <span style={{ flex: 14, background: "#161D33" }} />
          <span style={{ flex: 7, background: "#0B807A" }} />
          <span style={{ flex: 3, background: "#E5336B" }} />
        </div>
        <p className="tm-small">Roughly what a page should look like from across the room. If rhodamine is more than a sliver, something is shouting.</p>
      </div>
    </Paper>
  );
}

/* ------------------------------------------------------------ type */

const SCALE = [
  { n: "Poster", f: "print", size: 120, lh: 0.9, w: 900, s: "Squared." },
  { n: "Title", f: "print", size: 64, lh: 1, w: 800, s: "The mark is his hood." },
  { n: "Head", f: "print", size: 40, lh: 1.05, w: 800, s: "Four ideas, one kept" },
  { n: "Sub", f: "print", size: 24, lh: 1.25, w: 700, s: "Agents at Waters" },
  { n: "Body", f: "print", size: 19, lh: 1.5, w: 400, s: "I build agents that do real work: an agentic framework that took SQL validation from 50 hours to 11." },
  { n: "Note", f: "print", size: 15, lh: 1.45, w: 400, s: "Each square is a month. Each strip is a job, cut to length.", i: true },
  { n: "Pixel", f: "pixel", size: 22, lh: 1, w: 500, s: "Put me down. Politely." },
  { n: "Pixel small", f: "pixel", size: 15, lh: 1.1, w: 500, s: "Fetching. Don't watch." },
];

export function TypeSheet() {
  return (
    <Paper as="section" id="type" stock="lined" sheet className="tm-sheet tm-sec">
      <header className="tm-head">
        <h2 className="tm-h2" data-ledge="Type">
            <Folio id="type" />
          Printed, and not yet printed.
        </h2>
        <p className="tm-lede">Two faces for two states of a thing. If it&apos;s settled, it&apos;s Alegreya. If it&apos;s digital, live, or Tuck talking, it&apos;s Pixelify Sans.</p>
      </header>
      <div className="tm-specimens">
        <div className="tm-spec-a">
          <p className="tm-spec-big">Aa</p>
          <p className="tm-spec-name">Alegreya</p>
          <p>Juan Pablo del Peral, Huerta Tipográfica. A calligraphic book face with a pulse; at 900 it hits the paper like wood type. Text, headings, numbers once they are printed.</p>
          <p className="tm-spec-glyphs">
            ABCDEFGHIJKLMNOPQRSTUVWXYZ
            <br />
            abcdefghijklmnopqrstuvwxyz
            <br />
            <span className="tm-onum">0123456789</span> &amp; <i>italic, for notes</i>
          </p>
        </div>
        <div className="tm-spec-b">
          <p className="tm-spec-big tm-spec-px">Aa</p>
          <p className="tm-spec-name">Pixelify Sans</p>
          <p>Stefie Justprince. Drawn on a pixel grid, but with real weight. Tuck&apos;s voice, live states, numbers before they settle.</p>
          <p className="tm-spec-glyphs tm-px-text">
            ABCDEFGHIJKLMNOPQRSTUVWXYZ
            <br />
            abcdefghijklmnopqrstuvwxyz 0123456789
          </p>
          <div className="tm-spec-num">
            <PixelNumber value="44.9%" cell={7} />
            <span className="tm-spec-arrow">becomes</span>
            <span className="tm-spec-ink">44.9%</span>
          </div>
        </div>
      </div>

      <div className="tm-scale">
        {SCALE.map((r) => (
          <div key={r.n} className="tm-scale-row">
            <p className="tm-scale-meta">
              <b>{r.n}</b> {r.size}/{Math.round(r.size * r.lh)} · {r.f === "print" ? "Alegreya" : "Pixelify"} {r.w}
            </p>
            <p className={`tm-scale-s ${r.f === "pixel" ? "tm-px-text" : ""}`} style={{ fontSize: `min(${r.size}px, ${(r.size / 9).toFixed(1)}vw + 12px)`, lineHeight: r.lh, fontWeight: r.w, fontStyle: r.i ? "italic" : undefined }}>
              {r.s}
            </p>
          </div>
        ))}
      </div>
      <ul className="tm-type-rules">
        <li>Sentence case everywhere. No letter-spaced capitals.</li>
        <li>Numbers are pixels until they are true and checked; then they are printed in Alegreya 900, lining figures.</li>
        <li>Pixelify never below 15px, never italic, never for more than one line.</li>
        <li>Italic Alegreya is the pencil: notes, captions, asides. Never a heading.</li>
      </ul>
    </Paper>
  );
}
