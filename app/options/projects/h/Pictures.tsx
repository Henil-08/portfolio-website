"use client";

// H. The wall, calm: pictures and names, nothing else. Everything about a project is on its page.
import { useEffect, useRef } from "react";
import Loose from "@/components/home/Loose";
import { Cover, Open } from "../Brand";
import { projects, rig, slab } from "../rig";

const FIRST = ["coverage-agent", "solar-vehicle", "appsage", "freemoji"];
const order = [...FIRST.map((s) => projects.find((p) => p.slug === s)!), ...projects.filter((p) => !FIRST.includes(p.slug))];

export default function Pictures() {
  const over = useRef<Element | null>(null);
  useEffect(
    () =>
      rig("spare", (M) => {
        const pour = slab(M, 14);
        const all = [...document.querySelectorAll(".ph .cv")];
        const off = (e: Element) => {
          const r = e.getBoundingClientRect();
          return Math.abs(r.top + r.height / 2 - innerHeight / 2);
        };
        return (dt, t) => {
          let el = over.current;
          if (!el || off(el) > innerHeight * 0.7) el = all.reduce((a, b) => (off(b) < off(a) - 1 ? b : a));
          pour(el, dt, t);
        };
      }),
    [],
  );
  return (
    <section className="ph scrolls">
      <h2 className="sr">Projects</h2>
      <div id="spare" data-metal="o" />
      {order.map((p) => (
        <Open
          key={p.slug}
          p={p}
          from="h"
          page={1}
          onPointerEnter={(e) => (over.current = e.currentTarget.querySelector(".cv"))}
          onFocus={(e) => (over.current = e.currentTarget.querySelector(".cv"))}
        >
          <Cover p={p} />
          <h3>
            <Loose text={p.short} />
          </h3>
        </Open>
      ))}
    </section>
  );
}
