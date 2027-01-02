"use client";

// The two patents. Each has a panel to itself with its own typeface, colours and interface: HAEE is a
// subway, the steering system the cockpit of a solar racer. The two drops are the full stop of the name of
// the one you point at.
import { Inter_Tight, Unbounded } from "next/font/google";
import type { Work } from "@/components/research/works";
import Hands from "./Hands";
import Transit from "./Transit";
import { useWheel } from "./wheel";
import "./patents.css";

// not preloaded: they are far down the page
const transit = Inter_Tight({ subsets: ["latin"], weight: "800", preload: false });
const sun = Unbounded({ subsets: ["latin"], weight: "800", preload: false });

type Panel = { w: Work; on: boolean; point: () => void };

export const HaeePanel = ({ w, on, point }: Panel) => (
  <article className="pn pn-haee" data-on={on ? "" : undefined} onPointerEnter={point}>
    <div className={`pn-say ${transit.className}`}>
      <p className="pn-name">
        HAEE
        <i className="pn-stop" />
      </p>
      <h3>{w.title.replace("HAEE: ", "")}</h3>
      <p>{w.about}</p>
      <p className="pn-sign">{w.patent}</p>
    </div>
    <Transit />
  </article>
);

export function SteerPanel({ w, on, point }: Panel) {
  const all = useWheel();
  return (
    <article className="pn pn-steer" data-on={on ? "" : undefined} data-mine={all.mine ? "" : undefined} onPointerEnter={point}>
      <div className="pn-say">
        <p className={`pn-name ${sun.className}`}>
          Hands <span key={String(all.mine)}>{all.mine ? "on" : "off"}</span>
          <i className="pn-stop" />
        </p>
        <h3>{w.title}</h3>
        <p>{w.about}</p>
        <p className={`pn-plate ${sun.className}`}>
          <b>{w.patent}</b>
          <span>{w.where}</span>
        </p>
      </div>
      <Hands {...all} />
    </article>
  );
}
