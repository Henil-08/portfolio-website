"use client";

// Route 2, "Proof". Dark and quiet, one colour that means "it passed". The design-verification
// side of Henil's work made into the voice: claims arrive as tests and go green. The mark is the
// logic turnstile ⊢ ("proves") with a leg, so it also reads as h.
import { useEffect, useState } from "react";
import Bit, { type Palette } from "./Bit";
import { CARD, CONTACT, NAME, PLACE, PROOF_LINE, ROLE, WINS } from "./data";
import { ProofMark, Scaled } from "./marks";
import Kit from "./Kit";

const C = { bg: "#0b0c0e", panel: "#131519", fg: "#ecede9", mute: "#7d828a", line: "#25282e", pass: "#5cf29a" };
const PHOSPHOR: Palette = { K: "#1e8a52", H: "#2fb06a", S: "#86f6b6", D: "#52d98c", W: "#effff6", N: "#0f3d26", L: "#1d6a42" };
const NOISE = ["#86f6b6", "#1e8a52", "#0f3d26", "#52d98c"];
const SPIN = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";

export function Wordmark({ size = 48 }: { size?: number }) {
  return (
    <span className="pf-word" style={{ fontSize: size }}>
      <ProofMark size={size * 0.9} ink={C.fg} pass={C.pass} />
      <span>henil gajjar</span>
    </span>
  );
}

function useRunner(n: number, run: number) {
  const [done, setDone] = useState(n);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const reset = setTimeout(() => setDone(0), 0);
    const timers = Array.from({ length: n }, (_, i) => setTimeout(() => setDone(i + 1), 700 + i * 650));
    const spin = setInterval(() => setTick((t) => t + 1), 80);
    const stop = setTimeout(() => clearInterval(spin), 700 + n * 650);
    return () => {
      clearTimeout(reset);
      timers.forEach(clearTimeout);
      clearInterval(spin);
      clearTimeout(stop);
    };
  }, [n, run]);
  return { done, spin: SPIN[tick % SPIN.length] };
}

function Runner({ run, compact }: { run: number; compact?: boolean }) {
  const { done, spin } = useRunner(WINS.length, run);
  return (
    <div className={`pf-run ${compact ? "compact" : ""}`}>
      {WINS.map((w, i) => {
        const ok = i < done;
        return (
          <div key={w.label} className={`pf-row ${ok ? "ok" : i === done ? "busy" : "wait"}`}>
            <span className="st">{ok ? "✓" : i === done ? spin : "·"}</span>
            <span className="nm">
              {w.where.toLowerCase()} <i>›</i> {w.label}
            </span>
            <span className="vl">{ok ? w.value : ""}</span>
          </div>
        );
      })}
      <div className="pf-sum">
        {done === WINS.length ? (
          <>
            <b>{WINS.length} passed</b> · 0 failed
          </>
        ) : (
          "running"
        )}
      </div>
    </div>
  );
}

function Hero() {
  const [run, setRun] = useState(0);
  return (
    <section className="pf-hero">
      <div className="pf-copy">
        <h1 className="pf-name">{NAME}</h1>
        <p className="pf-line">
          I build AI, and I <em>prove</em> it works.
        </p>
        <Runner run={run} />
        <button className="pf-again" onClick={() => setRun((r) => r + 1)}>
          ↻ run again
        </button>
      </div>
      <button className="pf-screen" onClick={() => setRun((r) => r + 1)} aria-label="Run again">
        <Bit scale={12} palette={PHOSPHOR} noise={NOISE} run={run} denoise={1500} />
      </button>
    </section>
  );
}

function Card() {
  return (
    <article className="pf-card">
      <div className="pf-card-top">
        <span>{CARD.name}</span>
        <span className="pf-chip">PASS</span>
      </div>
      <p className="pf-card-tag">{CARD.tagline}</p>
      <ul>
        <li>
          <span>✓</span> planted bugs caught <b>{CARD.value}</b>
        </li>
        {CARD.facts.map(([k, v]) => (
          <li key={k}>
            <span>✓</span> {k.toLowerCase()} <b>{v}</b>
          </li>
        ))}
      </ul>
      <div className="pf-card-stack">{CARD.stack.join("  ·  ")}</div>
    </article>
  );
}

function Banner() {
  return (
    <Scaled w={1584} h={396} className="art">
      <div className="pf-banner">
        <div className="pf-banner-copy">
          <div className="pf-banner-name">
            <ProofMark size={54} ink={C.fg} pass={C.pass} /> {NAME}
          </div>
          <div className="pf-banner-line">{PROOF_LINE}</div>
        </div>
        <div className="pf-banner-run">
          {WINS.map((w) => (
            <div key={w.label}>
              <span>✓</span> {w.label} <b>{w.value}</b>
            </div>
          ))}
        </div>
        <span className="photo-safe dark" />
      </div>
    </Scaled>
  );
}

function Resume() {
  return (
    <Scaled w={816} h={150} className="art">
      <div className="pf-resume">
        <ProofMark size={52} ink="#0b0c0e" pass="#14a85a" />
        <div>
          <div className="pf-resume-name">{NAME}</div>
          <div className="pf-resume-role">
            {ROLE} · {PLACE}
          </div>
        </div>
        <div className="pf-resume-contact">
          <span>{CONTACT.email}</span>
          <span>{CONTACT.linkedin}</span>
          <span>{CONTACT.github}</span>
        </div>
      </div>
    </Scaled>
  );
}

export default function Proof() {
  return (
    <div className="route pf">
      <Hero />
      <Kit
        logo={
          <div className="pf-logo">
            <ProofMark size={150} ink={C.fg} pass={C.pass} />
          </div>
        }
        word={<Wordmark size={64} />}
        icons={
          <div className="icons">
            {[112, 56, 28].map((s) => (
              <span key={s} className="pf-app" style={{ width: s, height: s, borderRadius: s * 0.24 }}>
                <ProofMark size={s * 0.6} ink={C.fg} pass={C.pass} />
              </span>
            ))}
            <span className="pf-avatar">
              <Bit scale={6} palette={PHOSPHOR} head denoise={0} />
            </span>
          </div>
        }
        palette={[C.bg, C.panel, C.fg, C.mute, C.pass]}
        type={
          <div className="pf-type">
            <span className="a">Aa</span>
            <span className="b">✓ pass</span>
            <small>Funnel Display · JetBrains Mono</small>
          </div>
        }
        card={<Card />}
        banner={<Banner />}
        resume={<Resume />}
      />
    </div>
  );
}
