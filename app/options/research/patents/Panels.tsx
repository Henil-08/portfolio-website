"use client";

// The two patents, in the same box as the papers: same type, same buttons, same order. Only the drawing is
// their own. HAEE is a subway, the steering system the cockpit of a solar racer. The two drops are the full
// stop of the name of the one you point at.
import { type ReactNode, useState } from "react";
import type { Work } from "@/components/research/works";
import Loose from "@/components/site/Loose";
import Hands from "./Hands";
import Transit from "./Transit";
import { useWheel } from "./wheel";
import "./patents.css";

type Patent = { w: Work; on: boolean; point: () => void };

const Box = ({ w, on, point, name, art, mine, children }: Patent & { name: string; art: ReactNode; mine?: boolean; children: ReactNode }) => (
  <article data-on={on ? "" : undefined} onPointerEnter={point}>
    <div className={`pn pn-${w.id}`} data-mine={mine ? "" : undefined}>
      {art}
      <p className="pn-name">
        <Loose key={name} text={name} />
        <i className="pn-stop" />
      </p>
    </div>
    <h3>{w.title}</h3>
    <p>{w.about}</p>
    <p className="rp-facts">{w.where}.</p>
    <div className="wl-end">
      {children}
      <b>{w.patent}</b>
    </div>
  </article>
);

export function HaeePatent(p: Patent) {
  const [asked, ask] = useState<{ hard: boolean } | null>(null);
  return (
    <Box {...p} name="HAEE" art={<Transit asked={asked} />}>
      <button className="pill on" onClick={() => ask({ hard: false })}>
        Ask an easy one
      </button>
      <button className="pill on" onClick={() => ask({ hard: true })}>
        Ask a hard one
      </button>
    </Box>
  );
}

export function SteerPatent(p: Patent) {
  const { mine, hold, press } = useWheel();
  return (
    <Box {...p} name={mine ? "Hands on" : "Hands off"} mine={mine} art={<Hands {...hold} />}>
      <button className="pill on" {...press} />
    </Box>
  );
}
