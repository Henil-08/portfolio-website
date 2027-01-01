"use client";

// A. Object. The thing each one is about stands beside the text, big and in metal,
// and turns into the next one as you read on. On a phone each one has its own, above its title.
import { useEffect, useMemo } from "react";
import { drawAgain, rig } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import { useReading } from "@/components/site/useReading";
import { objects } from "@/components/research/objects";
import type { Work } from "@/components/research/works";
import { big } from "./big";
import { Facts, Top } from "./parts";
import "./page.css";

export default function ObjectPage({ works, scholar }: { works: Work[]; scholar: string }) {
  const ids = useMemo(() => works.map((w) => w.id), [works]);
  const [at] = useReading(ids, 0.5);
  useEffect(drawAgain, [at]);
  useEffect(
    () =>
      rig((M) => {
        const one = big(M, () => document.querySelector<HTMLElement>(".rp-stage")!);
        const each = objects(M, [...document.querySelectorAll<HTMLElement>(".rp-list [data-shape]")], (el) => parseFloat(getComputedStyle(el).fontSize));
        return (dt) => {
          one(dt);
          each(dt);
        };
      }),
    [],
  );
  return (
    <section className="rp">
      <Spare shapes={works.map((w) => w.shape).join("")} />
      <Top works={works} scholar={scholar} />
      <div className="rp-body">
        <div className="rp-side">
          <div className="rp-stage" data-want={works.find((w) => w.id === at)!.shape} />
        </div>
        <div className="rp-list">
          {works.map((w) => (
            <article key={w.id} id={w.id} data-at={w.id === at ? "" : undefined}>
              <i data-shape={w.shape} />
              <h2>{w.title}</h2>
              <p>{w.about}</p>
              <Facts w={w} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
