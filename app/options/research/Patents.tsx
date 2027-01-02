"use client";

// G. Patents first. The two patents open the page, the granted one in a frame of metal. The papers follow,
// one field beside the other.
/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import { drawAgain, slab } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import type { Work } from "@/components/research/works";
import Loose from "@/components/site/Loose";
import { FIELDS, inField, Row, Top } from "./parts";
import { pointed } from "./pointed";
import "./page.css";

export default function Patents({ works, scholar }: { works: Work[]; scholar: string }) {
  const [at, setAt] = useState(works[0].id);
  useEffect(drawAgain, [at]);
  useEffect(
    () =>
      pointed((M) => {
        const pour = slab(M, 16);
        return (dt, t) => {
          const el = document.getElementById("cert")!;
          const b = el.getBoundingClientRect();
          pour(b.bottom > -60 && b.top < innerHeight + 60 ? el : null, dt, t);
        };
      }),
    [],
  );
  const patented = works.filter((w) => w.patent);
  return (
    <section className="rp">
      <Spare shapes={works.map((w) => w.shape).join("")} />
      <Top works={works} scholar={scholar} />
      <div className="pt">
        {patented.map((w) => (
          <article key={w.id}>
            {w.id === "solar" ? (
              // stands in for the certificate. The drawing is on the owner's Mac only
              <div id="cert">
                <img src="/_options/steering.png" alt="My drawing of the steering system, from the filing" />
              </div>
            ) : (
              <div className="pt-dark">
                <p>
                  <Loose text="US patent" />
                  <br />
                  <Loose text="pending" />
                </p>
              </div>
            )}
            <h2>{w.title}</h2>
            <p>{w.about}</p>
            {w.id === "solar" ? (
              <p className="rp-facts">
                {w.patent}. {w.where}.
              </p>
            ) : null}
          </article>
        ))}
      </div>
      <div className="pointed pt-two">
        {FIELDS.map((f) => (
          <div key={f}>
            <h2>
              <Loose text={f} />
            </h2>
            {inField(works, f)
              .filter((w) => w.id !== "solar")
              .map((w) => (
                <Row key={w.id} w={{ ...w, patent: undefined }} on={w.id === at} pick={() => setAt(w.id)} />
              ))}
          </div>
        ))}
      </div>
    </section>
  );
}
