"use client";

import { useState } from "react";
import { Mark } from "./Bits";
import { DOES, LINES, NEVER, PALETTE, QUIRKS, TRAITS } from "./data";
import MoxLayer from "./MoxLayer";
import MoxView from "./MoxView";
import Parts from "./Parts";
import Signature from "./Signature";
import { send } from "./bus";
import Templates from "./Templates";
import type { Mood } from "./mox";

const MOODS: [Mood, string, string][] = [
  ["calm", "Calm", "Deep coral, lids at half. Most of the time."],
  ["curious", "Curious", "Flushes warm, horns up, pupils open."],
  ["smug", "Smug", "Just got out of something."],
  ["focused", "Focused", "Pupils to a slit. Do not interrupt."],
  ["pleased", "Pleased", "Lower lids up. As close as he gets to a grin."],
  ["startled", "Startled", "Goes pale in a blink, skin goes spiky."],
  ["annoyed", "Annoyed", "Oxblood. Inner corners down."],
  ["bored", "Bored", "Fading into the wall. Not personal."],
  ["asleep", "Asleep", "Curled, dusky, breathing bubbles."],
];

const POSES: [string, string, string][] = [
  ["hello", "Hello", "One arm, unhurried."],
  ["think", "Thinking", "Arm to the chin he doesn't have."],
  ["examine", "Examining", "Brings it right up to one eye."],
  ["juggle", "Juggling", "Unprompted."],
  ["jar", "Escaping", "Squeezes through anything wider than his beak."],
  ["ink", "Inking", "Rush him and he leaves you a cloud."],
  ["camo", "Blending in", "Ignore him long enough and he's gone."],
  ["swim", "Jetting", "Mantle first, arms trailing, in pulses."],
];

const STATES: [string, string, string, string][] = [
  ["loading", "Loading", "Hold on, untangling.", "focused"],
  ["empty", "Empty", "Nothing here yet. I checked under the rock.", "bored"],
  ["error", "Error", "Something slipped. I'm on it.", "annoyed"],
  ["success", "Sent", "Got it. I'll make sure he sees it.", "pleased"],
  ["lost", "404", "This page got out. They do that.", "calm"],
  ["hello", "Hello", "Henil's out. I'm Mox.", "pleased"],
];

export default function Stage() {
  const [take, setTake] = useState(0);

  return (
    <main className="oc-stage">
      <MoxLayer />

      <header className="oc-top">
        <a href="#top" className="oc-top-mark" aria-label="Back to the top">
          <Mark className="oc-mark-s" />
        </a>
        <nav className="oc-nav" aria-label="Sections">
          <a href="#mox">Mox</a>
          <a href="#name">The name</a>
          <a href="#colour">Colour &amp; type</a>
          <a href="#moves">Moves</a>
          <a href="#parts">Parts</a>
          <a href="#out">Out there</a>
        </nav>
      </header>

      {/* ---------- hero ---------- */}
      <section className="oc-hero" id="top">
        <div className="oc-hero-sig">
          <Signature key={take} live className="oc-sig-hero" color="#F2E6D8" weight={5.6} />
        </div>
        <p className="oc-hero-line">
          AI/ML engineer at Waters, in Boston. I make models useful by giving them the right context and the right tools.
        </p>
        <div className="oc-perch oc-perch-hero" data-oc-perch="" data-act="write" data-size="86" data-mood="calm" data-ax="0.5" data-ay="0.42" />
        <p className="oc-hint">
          Get close, he&rsquo;s curious. Hold still near an arm and he&rsquo;ll take hold. Click twice, quickly, and you&rsquo;ll get ink.
        </p>
      </section>

      {/* ---------- why ---------- */}
      <section className="oc-why">
        <h2 className="oc-big">
          Most of an octopus&rsquo;s neurons live in its arms<span className="oc-flush">.</span>
        </h2>
        <div className="oc-why-body">
          <p>
            Each arm can taste, decide and act on its own, and the whole animal still moves as one. It stays calm, it&rsquo;s curious about everything, and it gets out of any jar you put it in.
          </p>
          <p>That&rsquo;s how I want my work to feel. So an octopus is the face of it. His name is Mox.</p>
        </div>
      </section>

      {/* ---------- Mox ---------- */}
      <section className="oc-mox" id="mox">
        <div className="oc-mox-head">
          <h2 className="oc-name">Mox</h2>
          <p className="oc-mox-sub">
            Short for moxie. Common octopus, uncommon nerve. Coral when he&rsquo;s calm, every other colour when he isn&rsquo;t.
          </p>
          <div className="oc-perch oc-perch-mox" data-oc-perch="" data-size="58" data-mood="calm" data-ax="0.5" data-ay="0.5" />
        </div>
        <ul className="oc-traits">
          {TRAITS.map(([t, l]) => (
            <li key={t}>
              <b>{t}</b>
              <span>{l}</span>
            </li>
          ))}
        </ul>
        <div className="oc-quirks">
          <h3>Quirks</h3>
          <ul>
            {QUIRKS.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </div>

        {/* model sheet on paper */}
        <div className="oc-sheet" aria-label="Model sheet">
          <div className="oc-sheet-top">
            <h3>Mox, model sheet</h3>
            <p>Head = 1 unit. Arms 1.9 units. Light from the top left, always. No outlines.</p>
          </div>
          <div className="oc-sheet-row">
            <figure>
              <MoxView script="sheet" mood="calm" size={0.17} at={[0.5, 0.42]} />
              <figcaption>front</figcaption>
            </figure>
            <figure>
              <MoxView script="sheet" mood="calm" yaw={0.55} size={0.17} at={[0.5, 0.42]} seed={2} />
              <figcaption>three-quarter</figcaption>
            </figure>
            <figure>
              <MoxView script="sheet" mood="calm" yaw={0.92} size={0.17} at={[0.5, 0.42]} seed={4} />
              <figcaption>side</figcaption>
            </figure>
            <figure>
              <MoxView script="sheet" mood="calm" size={0.17} at={[0.5, 0.42]} silhouette="#3B2318" seed={5} />
              <figcaption>silhouette: the egg, two horns, eight arms</figcaption>
            </figure>
          </div>
          <div className="oc-build">
            <svg viewBox="0 0 420 300" className="oc-build-svg" aria-label="How Mox is built from shapes" role="img">
              <g fill="none" stroke="#3B2318" strokeWidth="1.4">
                <ellipse cx="210" cy="96" rx="58" ry="74" transform="rotate(-4 210 96)" strokeDasharray="4 4" />
                <ellipse cx="210" cy="168" rx="70" ry="38" />
                <circle cx="160" cy="152" r="26" />
                <circle cx="260" cy="152" r="26" />
                <path d="M150 128 C140 104 132 98 120 96" />
                <path d="M270 128 C280 104 288 98 300 96" />
                <path d="M170 196 C150 240 120 262 92 252 C80 246 84 232 96 234" />
                <path d="M250 196 C270 240 300 262 328 252 C340 246 336 232 324 234" />
                <path d="M40 40 L64 64" strokeDasharray="2 4" />
              </g>
              <g fill="#3B2318" className="oc-build-notes">
                <text x="282" y="38">egg, leaning back</text>
                <text x="306" y="96">horns curl out</text>
                <text x="18" y="152">eyes sit outside the egg</text>
                <text x="210" y="290" textAnchor="middle">arms taper to a point, suckers on the inside of the curl</text>
                <text x="20" y="30">light</text>
              </g>
            </svg>
            <ul className="oc-build-rules">
              <li>Three shapes for the head: an egg, a collar, two eye bulges. The horns are what make the silhouette his.</li>
              <li>Ambergris eyes, slot pupils. They are the only part that is never recoloured.</li>
              <li>The light sits top left. The arms catch it on their upper edge.</li>
              <li>His skin is never flat colour for long: spots ripple down the mantle when he thinks.</li>
            </ul>
          </div>
        </div>

        <div className="oc-faces">
          <h3 className="oc-mid">
            His face does the talking<span className="oc-flush">.</span>
          </h3>
          <p className="oc-lede">No mouth. Lids, horns, pupils and colour carry it.</p>
          <div className="oc-faces-grid">
            {MOODS.map(([m, n, l], i) => (
              <figure key={m} className="oc-face">
                <MoxView script="look" mood={m} size={0.24} at={[0.5, 0.42]} seed={i + 7} />
                <figcaption>
                  <b>{n}</b>
                  <span>{l}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="oc-poses">
          <h3 className="oc-mid">
            Things he does with eight arms<span className="oc-flush">.</span>
          </h3>
          <div className="oc-poses-grid">
            {POSES.map(([s, n, l], i) => (
              <figure key={s} className="oc-pose">
                <MoxView script={s} mood={s === "hello" ? "pleased" : s === "think" || s === "examine" ? "focused" : "calm"} size={0.2} at={[0.5, s === "jar" ? 0.4 : s === "juggle" ? 0.5 : 0.38]} seed={i + 20} />
                <figcaption>
                  <b>{n}</b>
                  <span>{l}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="oc-rules">
          <div>
            <h3 className="oc-mid">He does</h3>
            <ul>
              {DOES.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="oc-mid">He never</h3>
            <ul className="oc-never">
              {NEVER.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="oc-voice">
          <h3 className="oc-mid">
            How he talks<span className="oc-flush">.</span>
          </h3>
          <p className="oc-lede">Dry. Short. First person. He talks about Henil, never as him.</p>
          <div className="oc-quotes">
            {LINES.map(([when, line], i) => (
              <blockquote key={when} className="oc-quote" style={{ ["--r" as string]: `${[-2, 1.5, -1, 2, -1.5, 1][i]}deg` }}>
                <p>{line}</p>
                <cite>when {when === "late" ? "you visit after 11pm" : when === "grabbed" ? "you drag him" : when === "ignored" ? "you ignore him" : when === "ink" ? "you rush him" : when === "jar" ? "you jar him" : "you arrive"}</cite>
              </blockquote>
            ))}
          </div>
        </div>

        <div className="oc-states">
          <h3 className="oc-mid">
            On duty<span className="oc-flush">.</span>
          </h3>
          <p className="oc-lede">The same six moments on every screen.</p>
          <div className="oc-states-grid">
            {STATES.map(([s, n, l, m], i) => (
              <figure key={s} className="oc-state">
                <MoxView script={s} mood={m as Mood} size={0.2} at={[0.5, s === "empty" ? 0.4 : 0.42]} seed={i + 40} />
                <figcaption>
                  <b>{n}</b>
                  <span>{l}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- the name ---------- */}
      <section className="oc-name-sec" id="name">
        <h2 className="oc-big">
          My name, in his ink<span className="oc-flush">.</span>
        </h2>
        <p className="oc-lede">
          A signature, lettered by hand as single strokes, the way a pen moves. On the home page he writes it while you watch.
        </p>
        <div className="oc-logo-main">
          <Signature className="oc-sig-xl" color="#F2E6D8" weight={5} />
          <button type="button" className="oc-btn oc-btn-ghost" onClick={() => {
            setTake((t) => t + 1);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}>
            Ask him to sign it again
          </button>
        </div>
        <div className="oc-logo-set">
          <figure>
            <div className="oc-lockup">
              <Mark className="oc-lockup-mark" />
              <Signature className="oc-lockup-sig" color="#F2E6D8" weight={6} />
            </div>
            <figcaption>
              <b>Lockup</b> The curl and the name. Mark height = the H.
            </figcaption>
          </figure>
          <figure>
            <div className="oc-symbol">
              <Mark className="oc-symbol-mark" />
            </div>
            <figcaption>
              <b>Symbol</b> One arm, curled. For anything smaller than a thumb.
            </figcaption>
          </figure>
          <figure>
            <div className="oc-avatars">
              <div className="oc-avatar oc-avatar-mox">
                <MoxView script="peek" mood="smug" size={0.42} at={[0.5, 0.72]} seed={60} />
              </div>
              <div className="oc-avatar oc-avatar-mark">
                <Mark color="#2B0D2C" sucker="rgba(242,230,216,0.7)" className="oc-avatar-curl" />
              </div>
            </div>
            <figcaption>
              <b>Avatars</b> Mox peeking, for people. The curl, for apps.
            </figcaption>
          </figure>
        </div>
        <div className="oc-grounds">
          <div className="oc-ground" style={{ background: "#2B0D2C" }}>
            <Mark className="oc-ground-mark" color="#F26B3A" />
            <Signature className="oc-ground-sig" color="#F2E6D8" />
          </div>
          <div className="oc-ground" style={{ background: "#F2E6D8" }}>
            <Mark className="oc-ground-mark" color="#B23A2E" sucker="rgba(242,230,216,0.7)" />
            <Signature className="oc-ground-sig" color="#3B2318" />
          </div>
          <div className="oc-ground" style={{ background: "#F26B3A" }}>
            <Mark className="oc-ground-mark" color="#2B0D2C" sucker="rgba(242,230,216,0.6)" />
            <Signature className="oc-ground-sig" color="#2B0D2C" />
          </div>
        </div>
        <h3 className="oc-mid oc-dont-h">Please don&rsquo;t</h3>
        <div className="oc-donts">
          <figure>
            <div className="oc-dont">
              <span className="oc-dont-typed">Henil Gajjar</span>
            </div>
            <figcaption>Set the name in a font. It is always the drawn signature.</figcaption>
          </figure>
          <figure>
            <div className="oc-dont">
              <Signature className="oc-dont-stretch" color="#F2E6D8" />
            </div>
            <figcaption>Stretch, slant or outline it.</figcaption>
          </figure>
          <figure>
            <div className="oc-dont">
              <MoxView script="mouth" mood="pleased" size={0.26} at={[0.5, 0.42]} seed={61} />
            </div>
            <figcaption>Give him a mouth. He doesn&rsquo;t smile, he squints.</figcaption>
          </figure>
          <figure>
            <div className="oc-dont">
              <MoxView script="blue" mood="calm" size={0.26} at={[0.5, 0.42]} seed={62} />
            </div>
            <figcaption>Recolour him outside his moods. No ocean blue.</figcaption>
          </figure>
        </div>
      </section>

      {/* ---------- colour, type, texture ---------- */}
      <section className="oc-colour" id="colour">
        <h2 className="oc-big">
          Every colour here came out of the sea before it went into a paint box<span className="oc-flush">.</span>
        </h2>
        <div className="oc-swatches">
          {PALETTE.map((c, i) => (
            <figure key={c.name} className={`oc-swatch oc-swatch-${i}`}>
              <svg viewBox="0 0 200 160" className="oc-blot" aria-hidden="true">
                <path d={BLOTS[i % BLOTS.length]} fill={c.hex} />
              </svg>
              <figcaption>
                <b>{c.name}</b>
                <code>{c.hex}</code>
                <span>{c.role}</span>
                <em>{c.from}</em>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="oc-ratio">
          On any screen: mostly Tyrian, Nacre for words, one thing in Flush. Noctiluca only where something is alive or in focus.
        </p>

        <div className="oc-type">
          <div className="oc-type-a">
            <p className="oc-type-big">Soft, heavy, a&nbsp;little smug.</p>
            <p className="oc-type-meta">
              <b>Caprasimo</b> for anything said out loud: headlines, names, big numbers. One weight. Never below 24px, never in capitals.
            </p>
          </div>
          <div className="oc-type-b">
            <p className="oc-type-text">
              A model is only as good as the context and tools you give it. Newsreader carries everything you read: project write-ups, notes, the timeline.
            </p>
            <p className="oc-type-voice">&ldquo;And when I talk, it leans.&rdquo;</p>
            <p className="oc-type-meta">
              <b>Newsreader</b> for reading, 17 to 22px. Its italic is Mox&rsquo;s voice. Numbers in it are tabular: <span className="oc-num">17.3 → 44.9%</span>
            </p>
          </div>
          <div className="oc-type-c">
            <Signature className="oc-type-sig" color="#F2E6D8" />
            <p className="oc-type-meta">
              <b>The hand</b> is for one thing only: the name.
            </p>
          </div>
        </div>

        <div className="oc-textures">
          <figure>
            <div className="oc-tex oc-tex-chroma" />
            <figcaption>
              <b>Chromatophores</b> Spots that open and close in waves. His skin, and a background when a page needs to feel alive.
            </figcaption>
          </figure>
          <figure>
            <div className="oc-tex oc-tex-ink">
              <svg viewBox="0 0 200 140" aria-hidden="true">
                <defs>
                  <filter id="oc-bloom">
                    <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="3" />
                    <feDisplacementMap in="SourceGraphic" scale="26" />
                    <feGaussianBlur stdDeviation="2" />
                  </filter>
                </defs>
                <g filter="url(#oc-bloom)">
                  <circle cx="90" cy="70" r="38" fill="#14070F" />
                  <circle cx="130" cy="60" r="22" fill="#14070F" opacity="0.7" />
                  <circle cx="60" cy="88" r="16" fill="#14070F" opacity="0.6" />
                </g>
              </svg>
            </div>
            <figcaption>
              <b>Ink bloom</b> Soft edges that keep moving. For toasts, transitions and the odd mistake.
            </figcaption>
          </figure>
          <figure>
            <div className="oc-tex oc-tex-suckers" />
            <figcaption>
              <b>Suckers</b> Rows of rings, big to small. Bullets, dividers, the timeline.
            </figcaption>
          </figure>
          <figure>
            <div className="oc-tex oc-tex-snow" />
            <figcaption>
              <b>Marine snow</b> Specks drifting up through every page. Barely there.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ---------- moves ---------- */}
      <section className="oc-moves" id="moves">
        <h2 className="oc-big">
          He moves like water with an opinion<span className="oc-flush">.</span>
        </h2>
        <div className="oc-principles">
          <div>
            <b>Jet, don&rsquo;t slide.</b>
            <span>Movement comes in pulses. Squash on the push, stretch on the glide. 750ms between pulses.</span>
          </div>
          <div>
            <b>Arms arrive late.</b>
            <span>The body leads, every arm follows on its own spring. Nothing moves as one rigid piece.</span>
          </div>
          <div>
            <b>Colour first.</b>
            <span>Mood shows in the skin about 250ms before the pose catches up.</span>
          </div>
          <div>
            <b>Never quite still.</b>
            <span>Something is always breathing, curling or rippling. With reduced motion on, he only breathes.</span>
          </div>
        </div>

        <div className="oc-tank">
          <div className="oc-perch oc-perch-tank" data-oc-perch="" data-size="64" data-mood="curious" data-ax="0.5" data-ay="0.42" />
          <div className="oc-tank-ui">
            <h3 className="oc-mid">Play with him</h3>
            <p>He&rsquo;s right here. Try these, or grab him by the head.</p>
            <div className="oc-tank-btns">
              <button type="button" className="oc-btn" onClick={() => send("ink")}>Rush him</button>
              <button type="button" className="oc-btn" onClick={() => send("jar")}>Put him in a jar</button>
              <button type="button" className="oc-btn" onClick={() => send("camo")}>Ignore him</button>
              <button type="button" className="oc-btn" onClick={() => send("sleep")}>Let him nap</button>
            </div>
            <div className="oc-tank-moods">
              {(["curious", "smug", "focused", "pleased", "annoyed", "startled"] as Mood[]).map((m) => (
                <button type="button" key={m} onClick={() => send(`mood:${m}`)}>
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Parts />
      <Templates />

      <footer className="oc-foot">
        <div className="oc-perch oc-perch-foot" data-oc-perch="" data-size="52" data-mood="pleased" data-ax="0.5" data-ay="0.45" />
        <p className="oc-foot-line">That&rsquo;s all of him. Say hello, and Mox will make sure it gets through.</p>
        <a className="oc-foot-mail" href="mailto:henil.gajjar2102@gmail.com">henil.gajjar2102@gmail.com</a>
        <Signature className="oc-foot-sig" color="#F2E6D8" />
      </footer>
    </main>
  );
}

// hand-drawn blot shapes for the swatches
const BLOTS = [
  "M38 30 C70 4 140 8 170 34 C196 58 192 112 160 134 C128 156 62 152 34 128 C8 104 10 52 38 30Z",
  "M30 44 C52 12 118 2 160 26 C196 48 190 98 168 124 C140 156 70 158 38 132 C12 110 12 72 30 44Z",
  "M44 24 C88 10 150 14 176 48 C198 80 180 130 140 144 C96 158 40 146 22 112 C6 80 12 36 44 24Z",
  "M26 58 C30 22 92 6 138 18 C182 30 198 76 178 112 C158 146 96 156 56 140 C20 126 22 90 26 58Z",
];
