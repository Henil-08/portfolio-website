"use client";

// K. Identities. Each paper has a name, a typeface, colours and a small moving interface of its own, in the
// corner of its box. Each patent has a whole panel to itself. The two drops are the full stop of the name
// you point at.
import type { Work } from "@/components/research/works";
import { useWheel } from "../art/wheel";
import { ID } from "./fonts";
import Hands from "./Hands";
import Transit from "./Transit";
import "./ids.css";

export const Name = ({ id }: { id: string }) => (
  <p className={`id-name ${ID[id].face}`}>
    {ID[id].name}
    <i className="id-stop" />
  </p>
);

type Panel = { w: Work; on: boolean; point: () => void };

export const HaeePanel = ({ w, on, point }: Panel) => (
  <article className="pn pn-haee" data-on={on ? "" : undefined} onPointerEnter={point}>
    <div className={`pn-say ${ID.haee.face}`}>
      <Name id="haee" />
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
        <p className={`id-name ${ID.solar.face}`}>
          Hands <span key={String(all.mine)}>{all.mine ? "on" : "off"}</span>
          <i className="id-stop" />
        </p>
        <h3>{w.title}</h3>
        <p>{w.about}</p>
        <p className={`pn-plate ${ID.solar.face}`}>
          <b>{w.patent}</b>
          <span>{w.where}</span>
        </p>
      </div>
      <Hands {...all} />
    </article>
  );
}
