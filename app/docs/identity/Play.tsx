"use client";

// Route 3, "Play". Warm cream, navy, the mint from his photo and one loud tomato. Big condensed
// type you could print on a jersey, and Buddy, a cartoon of Henil who watches the cursor. Results
// are stickers you can pick up and throw around.
import { motion } from "framer-motion";
import { useRef } from "react";
import Buddy, { BUDDY } from "./Buddy";
import { CARD, CONTACT, LINE, NAME, PLACE, ROLE, WINS } from "./data";
import { Scaled } from "./marks";
import Kit from "./Kit";

const C = { cream: "#f5eee2", navy: "#16213a", mint: "#a6f0d0", tomato: "#ff5a36", sun: "#ffd166" };
const STICK = [
  { bg: C.tomato, fg: "#fff", rot: -8, x: "6%", y: "18%" },
  { bg: C.mint, fg: C.navy, rot: 6, x: "74%", y: "12%" },
  { bg: C.sun, fg: C.navy, rot: -4, x: "70%", y: "58%" },
];

export function Wordmark({ size = 80 }: { size?: number }) {
  return (
    <span className="pl-word" style={{ fontSize: size }}>
      henil<i>.</i>
    </span>
  );
}

function Hero() {
  const box = useRef<HTMLDivElement>(null);
  return (
    <section className="pl-hero" ref={box}>
      <div className="pl-giant" aria-hidden>
        HENIL
      </div>
      <h1 className="sr-only">{NAME}</h1>
      <div className="pl-buddy">
        <Buddy size={340} outline="#fff" />
      </div>
      {WINS.map((w, i) => (
        <motion.div
          key={w.label}
          className="pl-sticker"
          drag
          dragConstraints={box}
          dragElastic={0.2}
          whileDrag={{ scale: 1.08, rotate: 0 }}
          initial={{ scale: 0, rotate: STICK[i].rot }}
          animate={{ scale: 1, rotate: STICK[i].rot }}
          transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.3 + i * 0.12 }}
          style={{ left: STICK[i].x, top: STICK[i].y, background: STICK[i].bg, color: STICK[i].fg }}
        >
          <b>{w.value}</b>
          <span>{w.label}</span>
        </motion.div>
      ))}
      <div className="pl-foot">
        <p>
          <b>{NAME}</b> · {LINE}
        </p>
        <span>drag the stickers</span>
      </div>
    </section>
  );
}

function Card() {
  return (
    <article className="pl-card">
      <span className="pl-card-stick">
        <b>{CARD.value}</b>
        <small>{CARD.label}</small>
      </span>
      <div className="pl-card-name">{CARD.name}</div>
      <p>{CARD.tagline}</p>
      <div className="pl-chips">
        {CARD.stack.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
    </article>
  );
}

function Banner() {
  return (
    <Scaled w={1584} h={396} className="art">
      <div className="pl-banner">
        <div className="pl-banner-name">HENIL GAJJAR</div>
        <div className="pl-banner-line">{LINE}</div>
        <div className="pl-banner-buddy">
          <Buddy size={300} outline="#fff" still />
        </div>
        <span className="pl-banner-stick" style={{ background: C.tomato, color: "#fff", transform: "rotate(-6deg)" }}>
          <b>{WINS[1].value}</b> {WINS[1].label}
        </span>
        <span className="photo-safe" />
      </div>
    </Scaled>
  );
}

function Resume() {
  return (
    <Scaled w={816} h={150} className="art">
      <div className="pl-resume">
        <div>
          <div className="pl-resume-name">{NAME}</div>
          <div className="pl-resume-role">
            {ROLE} · {PLACE}
          </div>
        </div>
        <div className="pl-resume-contact">
          <span>{CONTACT.email}</span>
          <span>{CONTACT.linkedin}</span>
          <span>{CONTACT.github}</span>
        </div>
        <Buddy size={64} head still />
      </div>
    </Scaled>
  );
}

export default function Play() {
  return (
    <div className="route pl">
      <Hero />
      <Kit
        logo={
          <div className="pl-logo">
            <Buddy size={150} head outline="#fff" />
          </div>
        }
        word={<Wordmark size={110} />}
        icons={
          <div className="icons">
            {[112, 56, 28].map((s, i) => (
              <span key={s} className="pl-app" style={{ width: s, height: s, borderRadius: s * 0.24, background: i === 1 ? C.tomato : C.mint }}>
                <Buddy size={s * 0.8} head still colors={BUDDY} />
              </span>
            ))}
            <span className="pl-avatar">
              <Buddy size={120} head still />
            </span>
          </div>
        }
        palette={[C.cream, C.navy, C.mint, C.tomato, C.sun]}
        type={
          <div className="pl-type">
            <span className="a">AA</span>
            <span className="b">Aa</span>
            <small>Bricolage Grotesque, condensed and normal</small>
          </div>
        }
        card={<Card />}
        banner={<Banner />}
        resume={<Resume />}
      />
    </div>
  );
}
