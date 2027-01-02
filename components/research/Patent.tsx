"use client";

// A patent, in the same box as the papers: same type, same order. Its film takes the whole top of the box, and
// its name stands on it with the two drops as its full stop. HAEE is a subway, the steering system a cockpit.
import { useState } from "react";
import type { Work } from "./works";
import Loose from "@/components/site/Loose";
import Film from "./Film";

/** The part of the steering film in which hands have the wheel (steering() in scripts/films/sets.py). */
const HELD = [0.5, 0.945];

export default function Patent({ w, on, point }: { w: Work; on: boolean; point: () => void }) {
  const [held, hold] = useState(false);
  const steers = w.id === "solar";
  const name = steers ? (held ? "Hands on" : "Hands off") : "HAEE";
  return (
    <article data-on={on ? "" : undefined} onPointerEnter={point}>
      <div className="pn" data-held={held ? "" : undefined}>
        <Film id={steers ? "steering" : "subway"} at={steers ? (u) => hold(u > HELD[0] && u < HELD[1]) : undefined} />
        <p className="pn-name">
          <Loose key={name} text={name} />
          <i className="pn-stop" />
        </p>
      </div>
      <h3>{w.title}</h3>
      <p>{w.about}</p>
      <p className="rp-facts">{w.where}.</p>
      <div className="wl-end">
        <b>{w.patent}</b>
      </div>
    </article>
  );
}
