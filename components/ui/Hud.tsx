"use client";

// The in-world HUD in the brand language (docs/BRAND.md S02): tabs top right, place sheets
// on the right, toast top centre, hints and speed along the bottom, touch controls.

import { openLink } from "@/components/world/social";
import Link from "next/link";
import dynamic from "next/dynamic";
import { toggleGarage } from "@/components/world/bloom/state";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { closeZone, getState, openZone, setState, useWorld } from "@/components/world/store";
import { input } from "@/components/world/input";
import { powerName } from "@/components/world/powers/meter";
import { powerReading } from "@/components/world/powers/state";
import PowerMeter from "./PowerMeter";
import { pop } from "@/components/world/sound";
import { PanelBody, ProjectItem, useSheetBox, zoneCode, zoneMeta } from "./Panels";
import { Decode, Stage, d } from "@/components/brand/motion";
import { useUiB } from "@/components/brand/ui";
import { projects } from "@/content/projects";
import Ask from "./Ask";
import MapMenu from "./MapMenu";
import AutopilotHud from "./AutopilotHud";
import FitPanel, { LapChip } from "./FitPanel";
import RadioMessages from "./RadioMessages";
import EasterEggs from "./EasterEggs";
import { quality, useQuality, type QualityMode } from "@/components/world/quality";
import { HUD_NEXT } from "@/components/world/look";
import { quietFade, useQuietHud } from "./quiet";

// the vehicle section and the quick garage load the vehicles' data (and their models) with the world, not before
const VehicleSettings = dynamic(() => import("./garageParts").then((m) => m.VehicleSettings), { ssr: false });
const GaragePicker = dynamic(() => import("./garageParts").then((m) => m.GaragePicker), { ssr: false });

export default function Hud() {
  const phase = useWorld((s) => s.phase);
  if (phase !== "world") return null;
  return (
    <>
      <TopBar />
      <InteractKey />
      <ZoneCard />
      <PicksCard />
      <AutopilotHud />
      <FitPanel />
      <LapChip />
      <RadioMessages />
      <EasterEggs />
      <Toast />
      <Hints />
      <Power />
      <Joystick />
      <Ask />
      <MapMenu />
      <Controls />
      <Settings />
      <GaragePicker />
    </>
  );
}

// Tabs top right (S02): white stickers with a hard shadow and their key; Resume is the ink
// one. They lift off the screen while a modal is open.
function TopBar() {
  const muted = useWorld((s) => s.muted);
  const modal = useWorld((s) => s.menuOpen || s.controlsOpen || s.settingsOpen);
  // ?hud=next: the tabs fade out while driving (quiet.ts)
  const quiet = useQuietHud();
  return (
    <motion.nav
      initial={{ y: -60 }}
      animate={{ y: modal ? -90 : 0 }}
      transition={modal ? { duration: 0.15 } : { delay: 0.15, duration: 0.3, ease: [0.4, 1.6, 0.65, 1] }}
      className={`pointer-events-auto fixed right-3 top-3 z-30 flex gap-2 sm:right-5 sm:top-5 ${quietFade(quiet)}`}
      aria-label="World controls"
    >
      <Tab label="Map" k="M" onClick={() => setState((s) => ({ menuOpen: !s.menuOpen }))}>
        <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14" />
      </Tab>
      <Tab label="Garage" k="G" onClick={() => toggleGarage()}>
        <path d="M3 20V9l9-5 9 5v11M7 20v-7h10v7M7 16h10" />
      </Tab>
      {/* the keys sheet is for keyboards; on touch the bar keeps room for the garage */}
      <Tab label="Controls" className="pointer-coarse:hidden" onClick={() => setState((s) => ({ controlsOpen: !s.controlsOpen }))}>
        <path d="M3 7h18v10H3zM7 11h.01M11 11h.01M15 11h.01M7 14h10" />
      </Tab>
      <Tab label="Settings" onClick={() => setState((s) => ({ settingsOpen: !s.settingsOpen }))}>
        <path d="M4 6h10m4 0h2M4 12h4m4 0h8M4 18h12m4 0h0M14 4v4m-6 2v4m8 2v4" />
      </Tab>
      <Tab label={muted ? "Sound off" : "Sound"} onClick={() => setState((s) => ({ muted: !s.muted }))}>
        {muted ? <path d="M11 5 6 9H3v6h3l5 4V5Zm6 4 4 4m0-4-4 4" /> : <path d="M11 5 6 9H3v6h3l5 4V5Zm5 3a5 5 0 0 1 0 8m2.5-10.5a8.5 8.5 0 0 1 0 13" />}
      </Tab>
      <Link href="/resume" className="ds-tab bg-ink text-white shadow-[3px_3px_0_var(--color-signal)] hover:bg-white hover:text-ink">
        Resume ↗
      </Link>
    </motion.nav>
  );
}

function Tab({ label, k, onClick, className = "", children }: { label: string; k?: string; onClick: () => void; className?: string; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className={`ds-tab ${className}`}>
      {k && <span className="hidden bg-ink px-1.5 font-mono text-[11px] text-white sm:inline">{k}</span>}
      <svg viewBox="0 0 24 24" className="h-4 w-4 sm:hidden" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
        {children}
      </svg>
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

/**
 * The frame every place opens in (S02/S03): it draws in, an ink bar wipes across with the
 * place's code and an Esc close, the title decodes. Right side on desktop, a bottom sheet on phones.
 * A `box` (the garage's reading panel, Panels.tsx `useSheetBox`) places it exactly, full height.
 */
function Sheet({ code, kicker, title, onClose, box, children }: { code: string; kicker: string; title: string; onClose: () => void; box?: CSSProperties | null; children: React.ReactNode }) {
  // route B (components/brand/ui.ts): the place code leaves the header, the kicker names it
  const uiB = useUiB();
  const sheet = (
    <Stage motion className={box ? "flex min-h-0 flex-1 flex-col" : "fixed inset-x-3 bottom-3 z-30 flex max-h-[62svh] flex-col sm:inset-x-auto sm:bottom-auto sm:right-5 sm:top-[4.5rem] sm:max-h-[calc(100svh-11rem)] sm:w-[440px]"}>
      {(run) => (
        <aside className={`dsa-frame flex min-h-0 flex-col border-2 border-ink bg-white shadow-[4px_4px_0_var(--color-ink)] ${box ? "flex-1" : ""}`} style={d(0)}>
          <div className="relative flex items-center gap-3 px-4 py-2 font-mono text-[12px] text-white">
            <span className="dsa-x absolute inset-0 bg-ink" style={d(80)} />
            <span className="relative min-w-0 truncate">
              <Decode text={uiB ? kicker : `${code} · ${kicker}`} run={run} delay={200} />
            </span>
            <button onClick={onClose} aria-label="Close" className="relative ml-auto flex shrink-0 items-center gap-1.5 transition hover:text-signal">
              <span className="bg-white px-1.5 text-ink pointer-coarse:hidden">Esc</span> Close
            </button>
          </div>
          <div className={`no-scrollbar min-h-0 overflow-y-auto ${box ? "overscroll-contain px-4 pb-6 pt-4 sm:px-6 sm:pt-5" : "px-5 pb-5 pt-4"}`}>
            <h2 className="mb-4 text-[24px] font-semibold leading-tight tracking-tight">
              <Decode text={title} run={run} delay={300} dur={450} />
            </h2>
            {children}
          </div>
        </aside>
      )}
    </Stage>
  );
  return box ? (
    <div className="fixed z-30 flex flex-col" style={box}>
      {sheet}
    </div>
  ) : (
    sheet
  );
}

function ZoneCard() {
  const zone = useWorld((s) => s.zone);
  const box = useSheetBox(zone);
  useEffect(() => {
    if (zone) pop();
  }, [zone]);
  if (!zone) return null;
  return (
    <Sheet key={zone} code={zoneCode(zone)} kicker={zoneMeta[zone].kicker} title={zoneMeta[zone].title} onClose={closeZone} box={box}>
      <PanelBody zone={zone} />
    </Sheet>
  );
}

/** The vehicle's power in words: "Skyline". */
const powerWord = (code: string) => powerName(code).charAt(0) + powerName(code).slice(1).toLowerCase();

const CONTROLS: [string, string][] = [
  ["W A S D / arrows", "Drive"],
  ["Shift (hold)", "Power"], // the label names the vehicle's power (Controls)
  ["Space", "Brake"],
  ["E", "Look at the place you're parked at"],
  ["V (hold)", "Talk to your race engineer"],
  ["R", "Reset the car"],
  ["H", "Honk"],
  ["Esc", "Close a card"],
];

/** A centred modal in the brand frame (Controls, Settings): draws in, bar with Esc close. */
function Modal({ open, close, title, wide, children }: { open: boolean; close: () => void; title: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-40 grid place-items-center bg-ink/30 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={close}>
          <Stage motion className={`w-full ${wide ? "max-w-md" : "max-w-sm"}`}>
            {(run) => (
              <div className="dsa-frame border-2 border-ink bg-white shadow-[4px_4px_0_var(--color-ink)]" style={d(0)} onClick={(e) => e.stopPropagation()}>
                <div className="relative flex items-center px-4 py-2 font-mono text-[12px] text-white">
                  <span className="dsa-x absolute inset-0 bg-ink" style={d(80)} />
                  <span className="relative">
                    <Decode text={`HG-08 / ${title}`} run={run} delay={200} />
                  </span>
                  <button onClick={close} aria-label="Close" className="relative ml-auto flex items-center gap-1.5 transition hover:text-signal">
                    <span className="bg-white px-1.5 text-ink pointer-coarse:hidden">Esc</span> Close
                  </button>
                </div>
                <div className="p-5">{children}</div>
              </div>
            )}
          </Stage>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Controls() {
  const open = useWorld((s) => s.controlsOpen);
  const vehicle = useWorld((s) => s.vehicle);
  return (
    <Modal open={open} close={() => setState({ controlsOpen: false })} title="Controls">
      <p className="mb-2 flex items-baseline gap-3 border-b border-ink pb-1.5 text-[12.5px] font-semibold uppercase tracking-[0.06em]">
        <span className="font-mono text-signal">1</span>Keys
      </p>
      {CONTROLS.map(([k, label]) => (
        <div key={k} className="flex items-center justify-between gap-4 border-b border-rule py-2">
          <Key k={k} />
          <span className="text-right text-[13.5px]">{k === "Shift (hold)" ? powerWord(vehicle) : label}</span>
        </div>
      ))}
      <p className="mt-3 text-[12.5px] text-graphite">On a phone: thumb stick to steer, gas and brake on the right. A few keys are secret.</p>
    </Modal>
  );
}

// Settings: sound, the engineer's voice, and the vehicle in the garage's own pieces (garageParts.tsx).
function Settings() {
  const open = useWorld((s) => s.settingsOpen);
  const muted = useWorld((s) => s.muted);
  const voice = useWorld((s) => s.voice);
  return (
    <Modal open={open} close={() => setState({ settingsOpen: false })} title="Settings" wide>
      <p className="mb-1 flex items-baseline gap-3 border-b border-ink pb-1.5 text-[12.5px] font-semibold uppercase tracking-[0.06em]">
        <span className="font-mono text-signal">1</span>Audio
      </p>
      <Toggle label="Sound" on={!muted} set={(v) => setState({ muted: !v })} />
      <Toggle label="Engineer's voice" on={voice} set={(v) => setState({ voice: v })} />
      <QualitySettings n={2} />
      <VehicleSettings n={3} />
    </Modal>
  );
}

const QUALITY: { mode: QualityMode; label: string }[] = [
  { mode: "auto", label: "Auto" },
  { mode: "high", label: "High" },
  { mode: "balanced", label: "Balanced" },
  { mode: "low", label: "Low" },
];

/** I03 tabs: Auto follows the frame rate (world/quality.ts); the others pin a tier. */
function QualitySettings({ n }: { n: number }) {
  const mode = useQuality((s) => s.mode);
  const tier = useQuality((s) => s.tier);
  const i = QUALITY.findIndex((q) => q.mode === mode);
  return (
    <div className="pt-4">
      <p className="mb-2 flex items-baseline gap-3 border-b border-ink pb-1.5 text-[12.5px] font-semibold uppercase tracking-[0.06em]">
        <span className="font-mono text-signal">{n}</span>Quality
      </p>
      <div role="radiogroup" aria-label="Quality" className="relative grid grid-cols-4 border-2 border-ink bg-white">
        <span className="absolute inset-y-0 w-1/4 bg-ink transition-transform duration-200 ease-[cubic-bezier(.6,0,.2,1)]" style={{ transform: `translateX(${i * 100}%)` }} />
        {QUALITY.map((q) => (
          <button key={q.mode} type="button" role="radio" aria-checked={q.mode === mode} onClick={() => quality.setMode(q.mode)} className={`relative px-1 py-2 font-mono text-[12px] uppercase tracking-[0.06em] transition-colors ${q.mode === mode ? "text-white" : "text-ink"}`}>
            {q.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[12.5px] text-graphite">{mode === "auto" ? `Follows the frame rate. Running ${tier[0].toUpperCase() + tier.slice(1)} now.` : "Lower it if the island stutters."}</p>
    </div>
  );
}

/** I03: a square switch that says ON or OFF in words. */
function Toggle({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <button onClick={() => set(!on)} aria-pressed={on} className="flex w-full items-center gap-3 border-b border-rule py-2.5 text-left">
      <span className="flex-1 text-[14px]">{label}</span>
      <span className="relative h-6 w-12 border-2 border-ink bg-white">
        <span className={`absolute top-[2px] h-4 w-4 transition-all duration-200 ease-[cubic-bezier(.3,1.6,.5,1)] ${on ? "left-[26px] bg-ink" : "left-[2px] bg-rule"}`} />
      </span>
      <span className={`w-7 font-mono text-[12px] ${on ? "" : "text-graphite"}`}>{on ? "ON" : "OFF"}</span>
    </button>
  );
}

// Projects the race engineer pinned for the visitor, in the same sheet as a place.
function PicksCard() {
  const picks = useWorld((s) => s.picks);
  const zone = useWorld((s) => s.zone);
  const list = picks ? projects.filter((p) => picks.slugs.includes(p.slug)) : [];
  if (!picks || zone || !list.length) return null;
  return (
    <Sheet key={picks.title} code="PIN" kicker="Pinned by your engineer" title={picks.title} onClose={() => setState({ picks: null })}>
      <div className="space-y-3">
        {list.map((p) => (
          <ProjectItem key={p.slug} p={p} />
        ))}
      </div>
    </Sheet>
  );
}

// E (or Enter) opens the place you're parked at; M toggles the map; Escape closes either.
function InteractKey() {
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      const s = getState();
      // not under the map, Settings, Controls or the quick garage: E there opened the place behind them
      const over = s.menuOpen || s.settingsOpen || s.controlsOpen || s.garageOpen;
      if ((e.code === "KeyE" || e.code === "Enter") && s.nearLink && !s.zone && !over) openLink(s.nearLink);
      else if ((e.code === "KeyE" || e.code === "Enter") && s.near && !s.zone && !over) openZone(s.near);
      if (e.code === "Escape" && s.zone) closeZone();
      // garage open: the arrow keys switch the project on the stage (world/garage/GarageShow.tsx)
      if (s.zone?.startsWith("garage-") && (e.code === "ArrowRight" || e.code === "ArrowLeft")) {
        const n = projects.filter((p) => `garage-${p.domain}` === s.zone).length;
        setState({ garageSel: (s.garageSel + (e.code === "ArrowRight" ? 1 : -1) + n) % n });
      }
      if (e.code === "KeyM" && s.phase === "world") setState((w) => ({ menuOpen: !w.menuOpen }));
      if (e.code === "Escape" && (s.menuOpen || s.controlsOpen || s.settingsOpen)) setState({ menuOpen: false, controlsOpen: false, settingsOpen: false });
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  return null;
}

// One toast at a time, top centre (I07): drops in with folio-2025's curve, a sticker with a
// hard shadow, an ink bar counting down its time (store.ts toast: 2.6 s). The tone sets the
// mark on the left: orange for wins, ink otherwise.
function Toast() {
  const t = useWorld((s) => s.toast);
  return (
    <AnimatePresence>
      {t && (
        <motion.div
          key={t.id}
          initial={{ y: "calc(-100% - 20px)" }}
          animate={{ y: 0, scale: 1, transition: { duration: 0.6, ease: [0.4, 1.6, 0.65, 1] } }}
          exit={{ y: "calc(-100% + 20px)", scale: 0, transition: { duration: 0.45, ease: [0.42, 0, 0.47, -0.55] } }}
          className="pointer-events-none fixed left-1/2 top-4 z-40 w-max max-w-[calc(100%-40px)] -translate-x-1/2"
        >
          <div className="border-2 border-ink bg-white shadow-[3px_3px_0_var(--color-ink)]">
            <div className="flex items-center gap-2.5 px-3 py-2">
              <span className={`h-3 w-3 shrink-0 ${t.tone === "red" ? "bg-signal" : "bg-ink"}`} />
              <span className="text-[15px] font-semibold leading-tight">{t.text}</span>
            </div>
            <motion.span className="block h-[3px] origin-left bg-ink" initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: 2.6, ease: "linear" }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Hints() {
  const [show, setShow] = useState(true);
  const quiet = useQuietHud();
  const speed = useWorld((s) => s.speed);
  const vehicle = useWorld((s) => s.vehicle);
  useEffect(() => {
    const t = setTimeout(() => setShow(false), 14000);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      <AnimatePresence>
        {show && !quiet && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ delay: 1.6 }}
            className="pointer-events-none fixed bottom-5 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 border-2 border-ink bg-white px-3 py-2 text-[13px] shadow-[3px_3px_0_var(--color-ink)] [@media(pointer:fine)]:flex"
          >
            <Key k="W A S D" /> <span className="mr-3">Drive</span>
            <Key k="Shift" /> <span className="mr-3">{powerWord(vehicle)}</span>
            <Key k="Space" /> <span className="mr-3">Brake</span>
            <Key k="R" /> <span className="mr-3">Reset</span>
            <Key k="H" /> Honk
          </motion.div>
        )}
      </AnimatePresence>
      {/* ?hud=next: a hairline frame, no shadow (the hard shadow is for sheets and modals) */}
      <div className={`pointer-events-none fixed bottom-5 right-5 z-20 hidden px-3 py-2 sm:block ${HUD_NEXT ? "border border-ink bg-white/90" : "border-2 border-ink bg-white shadow-[3px_3px_0_var(--color-ink)]"}`}>
        <p className="w-[3ch] text-right font-mono text-[34px] font-semibold leading-none tabular-nums">{speed}</p>
        <p className="mt-1 font-mono text-[11px] text-graphite">km/h</p>
      </div>
    </>
  );
}

// The power meter (docs/BRAND.md 2026-10-26): top left on a desktop, above the pedals on touch.
function Power() {
  const vehicle = useWorld((s) => s.vehicle);
  const zone = useWorld((s) => s.zone);
  return (
    <div className={`pointer-events-none fixed left-5 top-5 z-20 [@media(pointer:coarse)]:bottom-[124px] [@media(pointer:coarse)]:left-auto [@media(pointer:coarse)]:right-6 [@media(pointer:coarse)]:top-auto ${zone ? "[@media(pointer:coarse)]:hidden" : ""}`}>
      <PowerMeter label={powerName(vehicle)} read={powerReading} quiet={HUD_NEXT} />
    </div>
  );
}

function Key({ k }: { k: string }) {
  return <kbd className="x-key">{k}</kbd>;
}

// Touch: a thumb stick on the left, gas and brake on the right.
function Joystick() {
  const zone = useWorld((s) => s.zone);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const origin = useRef<{ x: number; y: number; id: number } | null>(null);
  const R = 46;

  const move = (cx: number, cy: number) => {
    const o = origin.current;
    if (!o) return;
    let dx = cx - o.x;
    let dy = cy - o.y;
    const d = Math.hypot(dx, dy);
    if (d > R) {
      dx = (dx / d) * R;
      dy = (dy / d) * R;
    }
    setKnob({ x: dx, y: dy });
    input.steer = Math.abs(dx) > 6 ? dx / R : 0;
  };

  const pedal = (k: "forward" | "back", v: number) => () => {
    input[k] = v;
  };

  return (
    <div className={`[@media(pointer:fine)]:hidden ${zone ? "hidden" : ""}`}>
      <div
        className="fixed bottom-6 left-6 z-20 h-32 w-32 touch-none rounded-full border-2 border-ink bg-white/60"
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          origin.current = { x: r.left + r.width / 2, y: r.top + r.height / 2, id: e.pointerId };
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => origin.current?.id === e.pointerId && move(e.clientX, e.clientY)}
        onPointerUp={() => {
          origin.current = null;
          setKnob({ x: 0, y: 0 });
          input.steer = 0;
        }}
        onPointerCancel={() => {
          origin.current = null;
          setKnob({ x: 0, y: 0 });
          input.steer = 0;
        }}
      >
        <span
          className="absolute left-1/2 top-1/2 h-14 w-14 rounded-full bg-ink"
          style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
        />
      </div>
      <div className="fixed bottom-6 right-6 z-20 flex touch-none items-end gap-3">
        <button
          aria-label="Power"
          className="grid h-16 w-16 place-items-center border-2 border-ink bg-white font-mono text-[11px] font-semibold shadow-[3px_3px_0_var(--color-signal)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
          onPointerDown={() => {
            input.power = input.powerPress = true;
          }}
          onPointerUp={() => {
            input.power = false;
          }}
          onPointerLeave={() => {
            input.power = false;
          }}
          onPointerCancel={() => {
            input.power = false;
          }}
        >
          Power
        </button>
        <button
          className="grid h-16 w-16 place-items-center border-2 border-ink bg-white font-mono text-[12px] font-semibold shadow-[3px_3px_0_var(--color-ink)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
          onPointerDown={pedal("back", 1)}
          onPointerUp={pedal("back", 0)}
          onPointerLeave={pedal("back", 0)}
        >
          Brake
        </button>
        <button
          className="grid h-20 w-20 place-items-center border-2 border-ink bg-ink font-mono text-[12px] font-semibold text-white shadow-[3px_3px_0_var(--color-signal)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
          onPointerDown={pedal("forward", 1)}
          onPointerUp={pedal("forward", 0)}
          onPointerLeave={pedal("forward", 0)}
        >
          Gas
        </button>
      </div>
    </div>
  );
}
