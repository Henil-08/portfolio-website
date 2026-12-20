"use client";

// The spec corner: a small button that opens the language on one card (palette, type, motion,
// rules), so the system is visible without sitting on the page.
import { useEffect, useRef, useState } from "react";
import Wordmark from "./Wordmark";

const SWATCHES = [
  { name: "Mist", hex: "#E8EAEE", role: "page" },
  { name: "White", hex: "#FFFFFF", role: "surface" },
  { name: "Ink", hex: "#0F1218", role: "text, lead card" },
  { name: "Slate", hex: "#4A505E", role: "reading" },
  { name: "Hairline", hex: "#D3D6DD", role: "rules" },
  { name: "Ultramarine", hex: "#2F3CFF", role: "the one accent" },
  { name: "Volt", hex: "#C6F432", role: "Dot's eyes only" },
];

const RULES = [
  "The page starts almost empty. Every question adds a section to it.",
  "Answers stream in as words first, then build their blocks.",
  "Every answer names the files it read. Nothing comes from a model.",
  "No match means it says so and offers prompts. It never guesses.",
  "Dot listens while you type, thinks while it answers, smiles when done, and dozes after 40s.",
];

export default function Spec() {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className={`tk-spec-corner ${open ? "is-open" : ""}`}>
      {open && (
        <div className="tk-spec-panel" role="dialog" aria-label="Design spec">
          <div className="tk-sp-head">
            <Wordmark size={22} />
            <span className="tk-sp-k">Talk · spec</span>
          </div>
          <div className="tk-sp-sec">
            <div className="tk-sp-k">Palette</div>
            <div className="tk-sp-sw">
              {SWATCHES.map((s) => (
                <div key={s.name} className="tk-sp-swatch">
                  <span className="tk-sp-chip" style={{ background: s.hex }} />
                  <span className="tk-sp-name">{s.name}</span>
                  <span className="tk-sp-hex">{s.hex}</span>
                  <span className="tk-sp-role">{s.role}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="tk-sp-sec">
            <div className="tk-sp-k">Type</div>
            <div className="tk-sp-type">
              <span className="tk-sp-aa">Aa</span>
              <span>
                <b>Schibsted Grotesk</b>
                <br />
                Display 600, −3.5% tracking. Reading 400 at 17/1.55.
              </span>
            </div>
            <div className="tk-sp-type">
              <span className="tk-sp-aa mono">01</span>
              <span>
                <b>Fragment Mono</b>
                <br />
                The agent&apos;s own marks: indices, sources, timings.
              </span>
            </div>
          </div>
          <div className="tk-sp-sec">
            <div className="tk-sp-k">Mark</div>
            <p>The i in henil is a text cursor. It rests half lit and blinks while an answer is being written.</p>
          </div>
          <div className="tk-sp-sec">
            <div className="tk-sp-k">Interaction</div>
            <ol>
              {RULES.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ol>
          </div>
          <div className="tk-sp-sec">
            <div className="tk-sp-k">Motion</div>
            <p className="mono">ease cubic-bezier(.16,1,.3,1) · words 22ms · blocks rise 12px, 70ms apart · rules draw 600ms · numbers count 900ms</p>
          </div>
          <div className="tk-sp-sec">
            <div className="tk-sp-k">Keys</div>
            <p className="mono">/ focus · ↵ ask · ↑ last question · esc close</p>
          </div>
        </div>
      )}
      <button ref={btn} type="button" className="tk-spec-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <span className="tk-spec-sq" aria-hidden />
        {open ? "Close" : "Spec"}
      </button>
    </div>
  );
}
