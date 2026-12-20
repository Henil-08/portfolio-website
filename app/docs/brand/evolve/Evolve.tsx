"use client";

// Route B review (docs/BRAND.md 2026-12-20): the Datasheet language evolved, for the owner to
// judge. What is built is live behind two switches, `?look=b` (components/world/look.ts LOOK_B,
// Effects.tsx SCENES_B, lookWorld.tsx LookGrade) and `?ui=b` (components/brand/ui.ts); the stills
// come from scripts/look/compare.mjs (LOOKS=current,next,b PUBLIC=1). Sections marked
// "Proposal" are rules and numbers for the owner to approve before they are built.
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { Lockup } from "@/components/brand/mark";
import { Count, Decode, Stage, d } from "@/components/brand/motion";
import { pad } from "@/components/brand/tokens";

/* ------------------------------------------------------------------ data */

const CONDS = [
  { id: "day", name: "Day" },
  { id: "dusk", name: "Dusk" },
  { id: "night", name: "Night" },
  { id: "rain", name: "Rain" },
] as const;
type Cond = (typeof CONDS)[number]["id"];

const POSES = [
  { id: "chase", name: "Chase start" },
  { id: "town", name: "Town" },
  { id: "straight", name: "Main straight" },
  { id: "waterfront", name: "Waterfront" },
  { id: "garage", name: "Garage bay, outside" },
  { id: "teardown", name: "Teardown, inside" },
  { id: "top", name: "Top view" },
];

const SWITCHES = [
  ["/?look=b&ui=b", "the whole of route B: the world's light and the interface"],
  ["/?look=b", "the world's light only"],
  ["/?ui=b", "the interface only: four motion primitives, fewer codes"],
  ["/?look=current&ui=current", "back to today's site"],
] as const;

const STAYS = ["Paper, ink and one orange", "IBM Plex Sans and Mono", "The L10 mark and its animation", "Hard edges, solid shadows (R01)", "Every approved model and vehicle", "The datasheet sheets, the map, the HUD layout"];

const CHANGES = [
  { code: "01", title: "Light with a direction", body: "A warmer, stronger sun over a cooler, lower fill: about 7:1 on the ground by day, against 4:1 in look=next. Every form gets a lit side and a shade side.", built: true },
  { code: "02", title: "Colour with a budget", body: "A grade after the tone map: shade leans cool, light leans warm, and only the mid-saturated colours (grass, leaves, water, sky) are lifted. Paper, concrete, ink and the orange do not move.", built: true },
  { code: "03", title: "Depth and a blue night", body: "Sky cool overhead, warm paper haze at the horizon, fog in the horizon's colour, so distance reads. Night is blue, not black: roofs, trees and the car keep their outline.", built: true },
  { code: "04", title: "Four motion primitives", body: "Draw, Wipe, Rise, Count. The scrambled decode, the stepped flicker, the scan line and the overshooting pop are gone. Nothing on screen moves in steps.", built: true },
  { code: "05", title: "Fewer codes", body: "Place codes (Z05, P03, A01) leave what a visitor reads. HG-08 stays as the one part number. The codes stay in the data and on the map grid.", built: "part" as const },
  { code: "06", title: "One modelling grammar and a scale table", body: "One way of building every model, and the sizes that look wrong (the name, the floodlights) brought back to a written table.", built: false },
] as const;

/* ------------------------------------------------------------------ bits */

function Bar({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 bg-ink px-3 py-2 font-mono text-[12px] text-white">
      <span>{children}</span>
      {right && <span className="ml-auto text-white/70">{right}</span>}
    </div>
  );
}

function Head({ n, title, tag, children }: { n: number; title: string; tag?: "Built" | "Proposal" | "Part built"; children?: ReactNode }) {
  return (
    <div className="mb-4 mt-20 max-w-3xl">
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-[13px] text-signal">{pad(n)}</span>
        <h2 className="text-[28px] font-semibold tracking-[-0.02em]">{title}</h2>
        {tag && <span className={`ml-1 border px-1.5 py-0.5 font-mono text-[11px] ${tag === "Proposal" ? "border-graphite text-graphite" : "border-ink bg-ink text-white"}`}>{tag}</span>}
      </div>
      {children && <div className="mt-2 text-[15px] leading-relaxed text-graphite">{children}</div>}
    </div>
  );
}

function Swatch({ c, label, sub }: { c: string; label: string; sub?: string }) {
  return (
    <div className="min-w-0">
      <div className="h-14 border-2 border-ink" style={{ background: c }} />
      <p className="mt-1 truncate text-[12.5px] font-semibold">{label}</p>
      <p className="truncate font-mono text-[11px] text-graphite">{sub ?? c}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ world stills */

function Stills() {
  const [cond, setCond] = useState<Cond>("day");
  const [base, setBase] = useState<"current" | "next">("current");
  const condName = CONDS.find((c) => c.id === cond)!.name;
  // its own box, so the toolbar is sticky only while the stills are on screen
  return (
    <div>
      <div className="sticky top-[42px] z-20 -mx-4 flex flex-wrap items-center gap-2 border-b-2 border-ink bg-paper px-4 py-3">
        <span className="mr-1 font-mono text-[12px] text-graphite">Condition</span>
        {CONDS.map((c) => (
          <button key={c.id} onClick={() => setCond(c.id)} className={`ds-tab ${cond === c.id ? "bg-ink text-white" : ""}`} aria-pressed={cond === c.id}>
            {c.name}
          </button>
        ))}
        <span className="ml-auto mr-1 font-mono text-[12px] text-graphite">Left</span>
        {(["current", "next"] as const).map((b) => (
          <button key={b} onClick={() => setBase(b)} className={`ds-tab ${base === b ? "bg-ink text-white" : ""}`} aria-pressed={base === b}>
            {b === "current" ? "Today" : "look=next"}
          </button>
        ))}
      </div>
      {POSES.map((p, i) => (
        <section key={p.id} className="mt-8">
          <div className="mb-3 flex items-baseline gap-3">
            <span className="font-mono text-[13px] text-signal">{pad(i + 1)}</span>
            <h3 className="text-[20px] font-semibold tracking-[-0.02em]">{p.name}</h3>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {([base, "b"] as const).map((l) => (
              <figure key={l} className="border-2 border-ink bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/look/${p.id}-${cond}-${l}.webp`} alt={`${p.name}, ${condName}, ${l}`} loading="lazy" className="aspect-[8/5] w-full object-cover" />
                <figcaption className="flex border-t-2 border-ink px-2 py-1.5 font-mono text-[12px]">
                  <span>{l === "b" ? "Route B · ?look=b" : l === "current" ? "Today" : "?look=next"}</span>
                  <span className="ml-auto text-graphite">{condName}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ light and colour rules */

const KEYS = [
  { t: "Day", now: ["3.1", "0.33", "4:1"], b: ["3.5", "0.21", "7:1"], sun: ["#fff3e6", "#ffeedb"], fill: ["#dde6f0", "#c3d4e6"] },
  { t: "Dusk", now: ["2.7", "0.31", "3.7:1"], b: ["3.0", "0.22", "5.8:1"], sun: ["#ffcfa3", "#ffb979"], fill: ["#e4e2ea", "#c8cde4"] },
  { t: "Night", now: ["0.55", "0.23", "1:1"], b: ["0.9", "0.34", "1.1:1"], sun: ["#9db4d8", "#88aee6"], fill: ["#3a475a", "#3c5680"] },
];

function LightRules() {
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <div className="border-2 border-ink bg-white">
        <Bar right="Effects.tsx SCENES_B">L01 · Key and fill</Bar>
        <table className="w-full text-[13.5px]">
          <thead>
            <tr className="border-b-2 border-ink text-left font-mono text-[11.5px] text-graphite">
              <th className="px-3 py-2 font-normal">Time</th>
              <th className="px-3 py-2 font-normal">Key</th>
              <th className="px-3 py-2 font-normal">Fill</th>
              <th className="px-3 py-2 font-normal">Ratio, next → B</th>
              <th className="px-3 py-2 font-normal">Colours, next → B</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {KEYS.map((k) => (
              <tr key={k.t}>
                <td className="px-3 py-2 font-semibold">{k.t}</td>
                <td className="px-3 py-2 font-mono">
                  {k.now[0]} → <b>{k.b[0]}</b>
                </td>
                <td className="px-3 py-2 font-mono">
                  {k.now[1]} → <b>{k.b[1]}</b>
                </td>
                <td className="px-3 py-2 font-mono">
                  {k.now[2]} → <b>{k.b[2]}</b>
                </td>
                <td className="px-3 py-2">
                  <span className="flex items-center gap-1">
                    {[k.sun[0], k.fill[0]].map((c) => (
                      <span key={c} className="h-4 w-4 border border-ink" style={{ background: c }} />
                    ))}
                    <span className="mx-1 text-graphite">→</span>
                    {[k.sun[1], k.fill[1]].map((c) => (
                      <span key={c} className="h-4 w-4 border border-ink" style={{ background: c }} />
                    ))}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="border-t border-rule px-3 py-2 text-[12.5px] leading-relaxed text-graphite">
          Fill is the hemisphere plus the HDRI (env × 1.28, its measured radiance). Ratios are for flat ground under a high sun; walls facing away get more. Night keeps a low ratio on purpose: it is lit by the sky, the lamps and the
          orange.
        </p>
      </div>

      <div className="border-2 border-ink bg-white">
        <Bar right="what sits next to what">L02 · Value bands</Bar>
        <div className="grid grid-cols-5 gap-2 p-3">
          <Swatch c="#ebe4d6" label="1 Haze" sub="sky, horizon" />
          <Swatch c="#d9d6ce" label="2 Light" sub="paper, concrete" />
          <Swatch c="#7a8462" label="3 Mid" sub="grass, water" />
          <Swatch c="#3a3b3e" label="4 Dark" sub="asphalt, glass" />
          <Swatch c="#151515" label="5 Ink" sub="roofs, frames" />
        </div>
        <p className="border-t border-rule px-3 py-2 text-[13.5px] leading-relaxed">
          Two things that touch sit at least one band apart, or one is in light and the other in shade. A building is never the same value as the ground it stands on. The orange is outside the bands: one per object, as now.
        </p>
      </div>

      <div className="border-2 border-ink bg-white">
        <Bar right="lookWorld.tsx LookGrade">L03 · Warm light, cool shade</Bar>
        <div className="grid grid-cols-2 gap-3 p-3">
          <div>
            <p className="mb-1 font-mono text-[11.5px] text-graphite">Concrete in light → in shade</p>
            <div className="flex h-14 border-2 border-ink">
              <span className="flex-1" style={{ background: "#e4d9c6" }} />
              <span className="flex-1" style={{ background: "#9aa3ab" }} />
            </div>
          </div>
          <div>
            <p className="mb-1 font-mono text-[11.5px] text-graphite">Grass in light → in shade</p>
            <div className="flex h-14 border-2 border-ink">
              <span className="flex-1" style={{ background: "#8a9258" }} />
              <span className="flex-1" style={{ background: "#4b5d55" }} />
            </div>
          </div>
        </div>
        <p className="border-t border-rule px-3 py-2 text-[13.5px] leading-relaxed">Shade takes the sky&apos;s blue, light takes the sun&apos;s warmth. Never a black shadow, never a grey one.</p>
      </div>

      <div className="border-2 border-ink bg-white">
        <Bar right="lookWorld.tsx LookGrade">L04 · Saturation budget</Bar>
        <ul className="divide-y divide-rule text-[13.5px]">
          {[
            ["Neutral", "under 0.12, or warm", "paper, concrete, sand, ink, asphalt, glass", "untouched", "#d9d6ce"],
            ["Natural", "0.22 to 0.55, green or blue", "grass, leaves, water, the sky", "lifted 35%", "#6f8a4e"],
            ["Signal", "over 0.8", "the orange, the start lights", "untouched", "#ff4f00"],
          ].map(([n, r, w, k, c]) => (
            <li key={n} className="flex items-center gap-3 px-3 py-2">
              <span className="h-6 w-6 shrink-0 border-2 border-ink" style={{ background: c }} />
              <span className="w-16 font-semibold">{n}</span>
              <span className="w-36 font-mono text-[12px] text-graphite">{r}</span>
              <span className="min-w-0 flex-1 truncate">{w}</span>
              <span className="font-mono text-[12px]">{k}</span>
            </li>
          ))}
        </ul>
        <p className="border-t border-rule px-3 py-2 text-[12.5px] leading-relaxed text-graphite">Saturation measured on the screen colour (perceptual), so the grade can&apos;t tint concrete or push the orange.</p>
      </div>

      <div className="border-2 border-ink bg-white">
        <Bar right="Effects.tsx SCENES_B">L05 · Distance is haze</Bar>
        <div className="p-3">
          <div className="flex h-16 border-2 border-ink">
            {["#b4c6d2", "#c9d1d2", "#dcdbd3", "#ebe4d6", "#e3d8c5"].map((c) => (
              <span key={c} className="flex-1" style={{ background: c }} />
            ))}
          </div>
          <div className="mt-1 flex justify-between font-mono text-[11px] text-graphite">
            <span>overhead #b4c6d2</span>
            <span>horizon #ebe4d6</span>
            <span>below #e3d8c5</span>
          </div>
        </div>
        <p className="border-t border-rule px-3 py-2 text-[13.5px] leading-relaxed">
          The sky is cool overhead and warm paper at the horizon; the fog takes the horizon&apos;s colour, so far things fade into warm paper. Drawn in steps here because R01 still holds in the interface; the 3D sky blends.
        </p>
      </div>

      <div className="border-2 border-ink bg-white">
        <Bar right="Effects.tsx SCENES_B">L06 · Night is blue</Bar>
        <div className="grid grid-cols-4 gap-2 p-3">
          <Swatch c="#0b0d10" label="Sky, today" />
          <Swatch c="#16213a" label="Sky, B" />
          <Swatch c="#1a1c20" label="Ground fill, today" />
          <Swatch c="#3c5680" label="Sky fill, B" />
        </div>
        <p className="border-t border-rule px-3 py-2 text-[13.5px] leading-relaxed">
          A stronger cool moon over a blue sky, opened up by the exposure. Roofs, trees and the car keep their outline against the sky. Lamps, floodlights and the orange still carry the picture.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ scale */

const SCALE = [
  { what: "TH-18, height", now: 0.95, b: 0.95, note: "the reference; unchanged" },
  { what: "Person", now: 1.75, b: 1.75, note: "for reading the rest" },
  { what: "HENIL GAJJAR letters", now: 2.8, b: 1.8, note: "layout.ts LETTERS.scale 1.2 → 0.78: a person's height, not three cars" },
  { what: "Town block, 3 storeys", now: 9.9, b: 9.9, note: "scale.ts STOREY 3.3 m; unchanged" },
  { what: "Town block, 6 storeys", now: 19.8, b: 19.8, note: "unchanged" },
  { what: "Floodlight", now: 26, b: 21, note: "builtTrackside.tsx FLOODLIGHT.h 26 → 21: one storey over the tallest block" },
];

function ScaleTable() {
  const max = 26;
  return (
    <div className="border-2 border-ink bg-white">
      <Bar right="real metres; the world is built at 2/3 (scale.ts)">S01 · Scale table</Bar>
      <ul className="divide-y divide-rule">
        {SCALE.map((r) => (
          <li key={r.what} className="grid gap-2 px-3 py-2.5 text-[13.5px] md:grid-cols-[220px_1fr_260px] md:items-center">
            <span className="font-semibold">{r.what}</span>
            <span className="flex flex-col gap-1">
              <span className="flex items-center gap-2">
                <span className="h-2.5 bg-rule" style={{ width: `${(r.now / max) * 100}%` }} />
                <span className="font-mono text-[11.5px] text-graphite">{r.now} m</span>
              </span>
              <span className="flex items-center gap-2">
                <span className={`h-2.5 ${r.b !== r.now ? "bg-signal" : "bg-ink"}`} style={{ width: `${(r.b / max) * 100}%` }} />
                <span className="font-mono text-[11.5px]">{r.b} m</span>
              </span>
            </span>
            <span className="text-[12.5px] text-graphite">{r.note}</span>
          </li>
        ))}
      </ul>
      <p className="border-t border-rule px-3 py-2 text-[12.5px] text-graphite">Grey bar: today. Ink or orange bar: route B (orange where it changes).</p>
    </div>
  );
}

/* ------------------------------------------------------------------ modelling grammar */

const GRAMMAR = [
  ["G01", "One grammar", "Every model is chamfered boxes, extrusions and faceted solids from the kit (components/world/kit). Flat faces, a 0.08 m chamfer at real size, no sculpted surfaces."],
  ["G02", "No sculpture beside facets", "Meshy models that arrive smooth and detailed (the Ahmedabad dome and arches, the contact statues) are rebuilt in the kit or decimated to facets before they stand next to kit models."],
  ["G03", "One tree family", "Cypress and round crowns at two facet counts, near and far. No smooth crowns and no geodesic ball beside a low-poly cone."],
  ["G04", "No twin in view", "A town block never repeats inside one view: three massings × three façades × two roofs, picked by position."],
  ["G05", "Rooms are dressed", "An interior has a floor finish, a wall finish and one object that says what the room is for. Empty grey walls read as unfinished (today's teardown room)."],
  ["G06", "Props are objects, not icons", "A project's prop is the thing it is about (a chip, a robot arm, a document scanner), never a flat symbol like a shield with a lock."],
];

/* ------------------------------------------------------------------ motion demo */

function MiniSheet({ mode }: { mode: "current" | "b" }) {
  const p = projects[0];
  return (
    <div className={mode === "b" ? "ui-b" : "ui-current"}>
      <Stage motion>
        {(run) => (
          <aside className="dsa-frame relative overflow-hidden border-2 border-ink bg-white shadow-[4px_4px_0_var(--color-ink)]" style={d(0)}>
            <span className="dsa-scan absolute inset-x-0 z-10 h-[2px] bg-signal shadow-[0_0_12px_#ff4f00]" style={d(250)} />
            <div className="relative flex items-center gap-3 px-4 py-2 font-mono text-[12px] text-white">
              <span className="dsa-x absolute inset-0 bg-ink" style={d(80)} />
              <span className="relative">
                <Decode mode={mode} text={mode === "b" ? "Garage · Agents" : "Z05 · Garage · Agents"} run={run} delay={200} />
              </span>
              <span className="relative ml-auto">Esc Close</span>
            </div>
            <div className="px-4 pb-4 pt-3">
              <h3 className="text-[22px] font-semibold leading-tight tracking-tight">
                <Decode mode={mode} text={p.name} run={run} delay={300} />
              </h3>
              <p className="dsa-flicker mt-1 text-[14px] text-graphite" style={d(420)}>
                {p.tagline}
              </p>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="dsa-pop inline-block h-2 w-2 rounded-full bg-signal" style={d(520)} />
                <span className="font-mono text-[28px] font-semibold text-signal">
                  <Count value={p.headline.value} run={run} delay={560} />
                </span>
                <span className="text-[13px] text-graphite">{p.headline.label}</span>
              </div>
              <ul className="mt-3 divide-y divide-rule border-y border-rule">
                {(p.specs ?? []).slice(0, 4).map(([k, v], i) => (
                  <li key={k} className="dsa-wipe flex justify-between py-1.5 text-[13px]" style={d(640 + i * 110)}>
                    <span>{k}</span>
                    <span className="font-mono font-semibold">{v}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.stack.slice(0, 5).map((s, i) => (
                  <span key={s} className="dsa-pop x-chip" style={d(1100 + i * 60)}>
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        )}
      </Stage>
    </div>
  );
}

function MotionDemo() {
  const [k, setK] = useState(0);
  return (
    <>
      <div className="mb-3 flex items-center gap-3">
        <button className="x-btn x-primary" onClick={() => setK((n) => n + 1)}>
          Replay both <span className="x-arrow">↻</span>
        </button>
        <span className="font-mono text-[12px] text-graphite">the same sheet, the same delays; only the primitives differ</span>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {(["current", "b"] as const).map((m) => (
          <div key={m}>
            <p className="mb-2 font-mono text-[12px] text-graphite">{m === "b" ? "Route B · 4 primitives" : "Today · 10 primitives"}</p>
            <MiniSheet key={`${m}-${k}`} mode={m} />
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        <div className="border-2 border-ink bg-white">
          <Bar>Kept</Bar>
          <ul className="divide-y divide-rule text-[13.5px]">
            {[
              ["M01", "Draw", "panels and cards open top to bottom, .6 s"],
              ["M02", "Wipe", "bars, rules and rows, .45 s, 110 ms apart"],
              ["new", "Rise", "every text: fades up 6 px, .26 to .42 s, once"],
              ["M04", "Count", "every figure, .7 s"],
            ].map(([c, n, t]) => (
              <li key={n} className="flex gap-3 px-3 py-2">
                <span className="w-9 font-mono text-[12px] text-signal">{c}</span>
                <span className="w-14 font-semibold">{n}</span>
                <span className="text-graphite">{t}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="border-2 border-ink bg-white">
          <Bar>Gone</Bar>
          <ul className="divide-y divide-rule text-[13.5px]">
            {[
              ["M03", "Decode", "random glyphs read as noise and re-render text every frame"],
              ["M06", "Pop", "the overshoot is the only bounce in a hard-edged language"],
              ["M07", "Scan", "an orange line with a glow: breaks R01 and R04"],
              ["M08", "Flicker", "steps(1): moves in jumps, the main source of choppy"],
            ].map(([c, n, t]) => (
              <li key={n} className="flex gap-3 px-3 py-2">
                <span className="w-9 font-mono text-[12px] text-graphite">{c}</span>
                <span className="w-14 font-semibold">{n}</span>
                <span className="text-graphite">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-3 text-[13.5px] text-graphite">Unchanged: the mark&apos;s animation (M00), the loader (M09), and the allowed loops (live dots, the radio waveform, the map ping, a text cursor).</p>
    </>
  );
}

/* ------------------------------------------------------------------ codes */

const CODES = [
  ["Place sheet bar", "Z05 · Garage · Agents", "Garage · Agents", "Built"],
  ["Driving HUD, zone sticker", "E · Z02 · Hyperlab", "E · Hyperlab", "Proposal"],
  ["Label on a place, in the world", "● Z01", "● Ahmedabad", "Proposal"],
  ["Project sheet bar", "HG-08 / P03", "HG-08 · 3 of " + projects.length, "Proposal"],
  ["Map, achievements", "A01 First lap", "First lap", "Proposal"],
  ["Map grid", "C4 · Z07", "C4 · Z07", "Kept: a grid reference is a real use"],
  ["404", "E404 · Off track", "E404 · Off track", "Kept: the joke needs the code"],
] as const;

/* ------------------------------------------------------------------ page */

export default function Evolve() {
  return (
    <main className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b-2 border-ink bg-paper">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-4 px-4 py-3">
          <Lockup size={16} name={profile.name} />
          <span className="font-mono text-[12px] text-graphite">HG-08 · Route B</span>
          <nav className="ml-auto flex gap-4 font-mono text-[12px] text-graphite">
            <Link href="/docs/brand/system" className="hover:text-ink">
              System
            </Link>
            <Link href="/docs/brand/look" className="hover:text-ink">
              Look
            </Link>
            <Link href="/docs/brand/world" className="hover:text-ink">
              World
            </Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-[1400px] px-4 pb-28">
        <p className="mt-12 font-mono text-[12px] text-graphite">HG-08 · Route B · for review, nothing here is the default yet</p>
        <h1 className="mt-3 max-w-4xl text-[44px] font-semibold leading-[1.02] tracking-[-0.03em] sm:text-[64px]">
          Same language, a world with light in it<span className="text-signal">.</span>
        </h1>
        <p className="mt-4 max-w-3xl text-[16px] leading-relaxed text-graphite">
          The Datasheet identity is good at the interface and bad at the 3D: its rules were written for paper, so the world came out one grey value with nothing in front of anything. Route B keeps the identity and adds what the world
          was missing, light, colour and scale rules, and it calms the interface&apos;s motion so nothing moves in steps.
        </p>

        <section className="mt-10 grid gap-3 lg:grid-cols-[1.2fr_1fr]">
          <div className="border-2 border-ink bg-white">
            <Bar right="remembered in this browser">Try it in the world</Bar>
            <ul className="divide-y divide-rule font-mono text-[13px]">
              {SWITCHES.map(([href, what]) => (
                <li key={href} className="flex flex-wrap items-baseline gap-x-3 px-3 py-2.5">
                  <Link href={href} className="x-link font-semibold">
                    {href}
                  </Link>
                  <span className="text-graphite">{what}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="border-2 border-ink bg-white">
            <Bar>What stays</Bar>
            <ul className="grid grid-cols-1 gap-x-4 px-3 py-2 text-[13.5px] sm:grid-cols-2">
              {STAYS.map((s) => (
                <li key={s} className="flex gap-2 py-1">
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 bg-ink" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {CHANGES.map((c) => (
            <div key={c.code} className="border-2 border-ink bg-white p-4">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-[12px] text-signal">{c.code}</span>
                <h3 className="text-[17px] font-semibold">{c.title}</h3>
                <span className={`ml-auto font-mono text-[11px] ${c.built === true ? "text-ink" : "text-graphite"}`}>{c.built === true ? "Built" : c.built === "part" ? "Part built" : "Proposal"}</span>
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-graphite">{c.body}</p>
            </div>
          ))}
        </section>

        <Head n={1} title="The world, lit with a direction" tag="Built">
          The same poses at the same moment, shot from the real site. Left: today, or look=next (the polish pass B builds on). Right: route B. Palette, models and camera are the same in both.
        </Head>
        <Stills />

        <Head n={2} title="Light and colour rules for the 3D" tag="Built">
          The new chapter BRAND.md is missing. The interface rules (R01 to R06) stay as they are; these six are for the world only.
        </Head>
        <LightRules />

        <Head n={3} title="Motion: four primitives" tag="Built">
          Press replay and watch the two sheets open. Today&apos;s plays seven kinds of motion at once; route B plays four, and none of them jumps. In the world it is <span className="font-mono text-[13px]">?ui=b</span>.
        </Head>
        <MotionDemo />

        <Head n={4} title="Fewer codes" tag="Part built">
          Codes were meant to make the site feel like a datasheet. For a recruiter they are jargon to decode before the content. B keeps HG-08 as the one part number and a code only where it does work.
        </Head>
        <div className="border-2 border-ink bg-white">
          <div className="grid grid-cols-[1.1fr_1fr_1fr_auto] gap-3 border-b-2 border-ink px-3 py-2 font-mono text-[11.5px] text-graphite">
            <span>Where</span>
            <span>Today</span>
            <span>Route B</span>
            <span>Status</span>
          </div>
          <ul className="divide-y divide-rule">
            {CODES.map(([w, a, b, s]) => (
              <li key={w} className="grid grid-cols-[1.1fr_1fr_1fr_auto] items-center gap-3 px-3 py-2 text-[13.5px]">
                <span className="font-semibold">{w}</span>
                <span className="font-mono text-[12.5px] text-graphite">{a}</span>
                <span className="font-mono text-[12.5px]">{b}</span>
                <span className={`font-mono text-[11px] ${s === "Built" ? "text-ink" : "text-graphite"}`}>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <Head n={5} title="Scale, written down" tag="Proposal">
          Two sizes break the picture today: the name is three cars tall, and the floodlights tower over the town. Real metres, before the world&apos;s 2/3.
        </Head>
        <ScaleTable />

        <Head n={6} title="One modelling grammar" tag="Proposal">
          The renders mix three ways of building: sculpted Meshy pieces, faceted kit models and plain boxes. That mix, more than the colours, is what reads as unfinished.
        </Head>
        <div className="border-2 border-ink bg-white">
          <Bar right="components/world/kit">Modelling rules</Bar>
          <ol className="divide-y divide-rule">
            {GRAMMAR.map(([c, h, t]) => (
              <li key={c} className="flex gap-3 px-3 py-2.5 text-[14px]">
                <span className="w-9 shrink-0 font-mono text-[12px] text-signal">{c}</span>
                <span>
                  <span className="font-semibold">{h}.</span> <span className="text-graphite">{t}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <Head n={7} title="What you decide" />
        <div className="border-2 border-ink bg-white">
          <ol className="divide-y divide-rule text-[14.5px]">
            {[
              "Light and colour (01 to 03): keep as built, or tune. Approved, look=b becomes the default for every visitor and look=current and look=next go away.",
              "Motion (04): approve the four primitives, and the decode and flicker code is deleted.",
              "Codes (05): approve, and the three proposals in the table get built.",
              "Scale and grammar (06): approve the numbers and the rules, and the letters, floodlights, town façades, Meshy pieces and the teardown room get rebuilt to them, one at a time, on /docs/brand/models first.",
            ].map((t, i) => (
              <li key={i} className="flex gap-3 px-3 py-2.5">
                <span className="font-mono text-[12px] text-signal">{pad(i + 1)}</span>
                <span>{t}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </main>
  );
}
