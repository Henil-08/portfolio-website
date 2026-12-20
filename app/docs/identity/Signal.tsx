"use client";

// Route 1, "Signal". Calm paper, ink, and the mint from Henil's photo. The idea is diffusion:
// everything arrives as noise and settles into signal. Bit draws itself in 50 steps, numbers
// resolve, the logo is an "h" on a dot grid. Click anything that moves to run it again.
import { useState } from "react";
import Bit, { type Palette } from "./Bit";
import { CARD, CONTACT, LINE, NAME, PLACE, ROLE, WINS } from "./data";
import { DotH, Resolve, Scaled } from "./marks";
import Kit from "./Kit";

const C = { paper: "#f2f1ec", ink: "#111114", mute: "#77756e", line: "#dcd9d0", mint: "#a6f0d0", deep: "#0c8f5f" };
const NOISE = [C.mint, "#7fd9b3", "#c9c6bc", "#111114", "#e8e6df"];
const BIT: Palette = { K: "#111114", H: "#26262c", S: "#d29a73", D: "#b07552", W: "#fbfaf6", N: "#1b2436", L: "#33415e" };

export function Wordmark({ size = 56, run = 0 }: { size?: number; run?: number }) {
  return (
    <span className="sg-word" style={{ fontSize: size }}>
      <DotH size={size * 0.78} on={C.ink} off={C.ink} run={run} />
      <span>henil</span>
    </span>
  );
}

function Hero() {
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(0);
  return (
    <section className="sg-hero">
      <button className="sg-stage" onClick={() => setRun((r) => r + 1)} aria-label="Redraw Bit">
        <span className="sg-glow" />
        <Bit scale={14} palette={BIT} noise={NOISE} run={run} denoise={1800} onStep={setStep} />
        <span className="sg-step">
          {step < 50 ? "denoising" : "click to redraw"} <b>{String(step).padStart(2, "0")}/50</b>
        </span>
      </button>
      <div className="sg-copy">
        <h1 className="sg-name">{NAME}</h1>
        <p className="sg-line">{LINE}</p>
        <ul className="sg-wins">
          {WINS.map((w, i) => (
            <li key={w.label}>
              <b>
                <Resolve text={w.value} run={run} delay={300 + i * 250} />
              </b>
              <span>{w.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Card() {
  return (
    <article className="sg-card">
      <div className="sg-card-top">
        <span>{CARD.name}</span>
        <span className="sg-dots" aria-label="10 of 10">
          {Array.from({ length: 10 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${i * 90}ms` }} />
          ))}
        </span>
      </div>
      <div className="sg-card-num">{CARD.value}</div>
      <div className="sg-card-label">{CARD.label}</div>
      <p className="sg-card-tag">{CARD.tagline}</p>
      <div className="sg-card-facts">
        {CARD.facts.map(([k, v]) => (
          <span key={k}>
            <b>{v}</b> {k.toLowerCase()}
          </span>
        ))}
      </div>
    </article>
  );
}

function Banner() {
  return (
    <Scaled w={1584} h={396} className="art">
      <div className="sg-banner">
        <div className="sg-banner-copy">
          <div className="sg-banner-name">{NAME}</div>
          <div className="sg-banner-line">{LINE}</div>
          <div className="sg-banner-role">
            {ROLE} · {PLACE}
          </div>
        </div>
        <div className="sg-banner-bit">
          <span className="sg-glow" />
          <Bit scale={12} palette={BIT} noise={NOISE} denoise={0} />
        </div>
        <span className="photo-safe" />
      </div>
    </Scaled>
  );
}

function Resume() {
  return (
    <Scaled w={816} h={150} className="art">
      <div className="sg-resume">
        <div>
          <div className="sg-resume-name">{NAME}</div>
          <div className="sg-resume-role">
            {ROLE} · {PLACE}
          </div>
        </div>
        <div className="sg-resume-contact">
          <span>{CONTACT.email}</span>
          <span>{CONTACT.linkedin}</span>
          <span>{CONTACT.github}</span>
        </div>
        <DotH size={46} on={C.ink} off={C.ink} />
      </div>
    </Scaled>
  );
}

export default function Signal() {
  const [run, setRun] = useState(0);
  return (
    <div className="route sg">
      <Hero />
      <Kit
        logo={
          <button className="sg-logo" onClick={() => setRun((r) => r + 1)} aria-label="Run the logo again">
            <DotH size={150} on={C.ink} off={C.ink} offOpacity={0.12} run={run} />
          </button>
        }
        word={<Wordmark size={84} run={run} />}
        icons={
          <div className="icons">
            {[112, 56, 28].map((s) => (
              <span key={s} className="sg-app" style={{ width: s, height: s, borderRadius: s * 0.24 }}>
                <DotH size={s * 0.56} on={C.mint} off={C.mint} offOpacity={0.16} />
              </span>
            ))}
            <span className="sg-avatar">
              <Bit scale={5} palette={BIT} head denoise={0} />
            </span>
          </div>
        }
        palette={[C.paper, C.ink, C.mint, C.deep, C.line]}
        type={
          <div className="sg-type">
            <span className="a">Aa</span>
            <span className="b">50→11</span>
            <small>Inter Tight · Doto</small>
          </div>
        }
        card={<Card />}
        banner={<Banner />}
        resume={<Resume />}
      />
    </div>
  );
}
