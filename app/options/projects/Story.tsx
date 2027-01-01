"use client";
import { useState } from "react";
import Loose from "@/components/home/Loose";
import type { Project } from "@/content/projects";
import { builtWith, linksOf } from "./rig";

/** A project's words, with its depth behind "How it works". */
export default function Story({ p, children, more: start = false }: { p: Project; children?: React.ReactNode; more?: boolean }) {
  const [more, setMore] = useState(start);
  return (
    <>
      <h3>
        <Loose text={p.short} />
      </h3>
      <p className="a-line">{p.line}</p>
      {more ? (
        <ul className="points">
          {p.points.map((x) => (
            <li key={x}>{x}.</li>
          ))}
        </ul>
      ) : (
        <p className="grey">{builtWith(p)}</p>
      )}
      <div className="row">
        {linksOf(p).map((l, i) => (
          <a key={l.href} className={i ? "pill link" : "pill link on"} href={l.href} target="_blank" rel="noopener">
            {l.label}
          </a>
        ))}
        <button className="pill" onClick={() => setMore(!more)} aria-expanded={more}>
          {more ? "Less" : "How it works"}
        </button>
        {children}
      </div>
    </>
  );
}
