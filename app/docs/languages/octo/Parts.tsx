"use client";

import { useRef, useState } from "react";
import { Mark, PropView, tentacle } from "./Bits";
import { PATH, PROJECTS } from "./data";
import type { PropKind } from "./mox";
import { stage } from "./bus";

const KINDS: PropKind[] = ["jar", "pearl", "hourglass", "bottle", "lantern"];
const TL = tentacle(1160, PATH.length);

export default function Parts() {
  const [active, setActive] = useState(PATH.length - 1);
  const [toast, setToast] = useState<null | "ok" | "empty">(null);
  const [q, setQ] = useState("");
  const pupil = useRef<SVGGElement>(null);
  const timer = useRef<number>(0);

  const pop = (kind: "ok" | "empty") => {
    setToast(kind);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 3200);
  };

  return (
    <section className="oc-parts" id="parts">
      <h2 className="oc-big">
        The parts, made of the same stuff<span className="oc-flush">.</span>
      </h2>

      {/* the shelf: Mox holds the five things, hover one and he brings it up to look */}
      <div className="oc-shelf">
        <div className="oc-perch oc-perch-shelf" data-oc-perch="" data-act="hold" data-size="56" data-mood="calm" data-ax="0.5" data-ay="0.46" />
        <ol className="oc-shelf-list" onPointerLeave={() => (stage.hold = -1)}>
          {PROJECTS.map((p, i) => (
            <li key={p.name}>
              <a
                href="#parts"
                onPointerEnter={() => (stage.hold = i)}
                onFocus={() => (stage.hold = i)}
                onBlur={() => (stage.hold = -1)}
                onClick={(e) => e.preventDefault()}
              >
                <PropView kind={KINDS[i]} className="oc-shelf-prop" />
                <em>{p.object}</em>
                <b>{p.name}</b>
                <span className="oc-shelf-what">{p.what}</span>
                <span className="oc-shelf-num">
                  {p.num} <small>{p.unit}</small>
                </span>
              </a>
            </li>
          ))}
        </ol>
        <p className="oc-shelf-note">Projects list. Each project is an object he keeps. Hover one and he takes a closer look.</p>
      </div>

      <div className="oc-kit">
        {/* project card */}
        <div className="oc-kit-cell oc-kit-card">
          <h3 className="oc-kit-h">Project card</h3>
          <article className="oc-card">
            <PropView kind="jar" className="oc-card-prop" />
            <p className="oc-card-num">10/10</p>
            <p className="oc-card-unit">planted bugs caught</p>
            <h4>AI in Verification</h4>
            <p className="oc-card-what">Seven agents that plan, write and run chip tests, end to end.</p>
            <a href="#parts" className="oc-link" onClick={(e) => e.preventDefault()}>
              Read how
            </a>
          </article>
          <article className="oc-card oc-card-b">
            <PropView kind="hourglass" className="oc-card-prop" />
            <p className="oc-card-num">50h → 11h</p>
            <p className="oc-card-unit">SQL updates and validation</p>
            <h4>Agents at Waters</h4>
            <p className="oc-card-what">An agentic framework for the S/4HANA migration.</p>
            <a href="#parts" className="oc-link" onClick={(e) => e.preventDefault()}>
              Read how
            </a>
          </article>
        </div>

        {/* buttons */}
        <div className="oc-kit-cell">
          <h3 className="oc-kit-h">Buttons</h3>
          <div className="oc-btn-row">
            <button type="button" className="oc-btn oc-btn-primary">
              <i className="oc-sucker" aria-hidden="true" /> Say hello
            </button>
            <button type="button" className="oc-btn">See the work</button>
            <a href="#parts" className="oc-link" onClick={(e) => e.preventDefault()}>
              Résumé
            </a>
          </div>
          <p className="oc-kit-note">One Flush button per screen. Press it and the sucker grips. Blobs, not pills: the corners are never equal.</p>
          <h3 className="oc-kit-h">Nav</h3>
          <nav className="oc-nav oc-nav-demo" aria-label="Example navigation">
            <a href="#parts" onClick={(e) => e.preventDefault()}>
              Work
            </a>
            <a href="#parts" aria-current="page" onClick={(e) => e.preventDefault()}>
              About
            </a>
            <a href="#parts" onClick={(e) => e.preventDefault()}>
              Writing
            </a>
            <a href="#parts" onClick={(e) => e.preventDefault()}>
              Say hello
            </a>
          </nav>
          <p className="oc-kit-note">The current page gets a sucker under it. Hover draws an ink line.</p>
        </div>

        {/* ask */}
        <div className="oc-kit-cell">
          <h3 className="oc-kit-h">Ask</h3>
          <form
            className="oc-ask"
            onSubmit={(e) => {
              e.preventDefault();
              if (!q.trim()) {
                pop("empty");
                return;
              }
              pop("ok");
              stage.say?.("Got it. I'll make sure he sees it.", 3200);
              setQ("");
            }}
          >
            <label htmlFor="oc-ask-in">Ask Mox about Henil&rsquo;s work</label>
            <div className="oc-ask-row">
              <input
                id="oc-ask-in"
                value={q}
                placeholder="What did the seven agents do?"
                onChange={(e) => {
                  setQ(e.target.value);
                  const k = Math.min(1, e.target.value.length / 34);
                  pupil.current?.setAttribute("transform", `translate(${-5 + k * 10} 1)`);
                }}
              />
              <svg viewBox="0 0 40 40" className="oc-ask-eye" aria-hidden="true">
                <circle cx="20" cy="20" r="17" fill="#B23A2E" />
                <circle cx="20" cy="21" r="11" fill="#DCBB72" />
                <g ref={pupil} transform="translate(-5 1)">
                  <rect x="13" y="17.5" width="14" height="5" rx="2.5" fill="#170A0C" />
                </g>
                <path d="M6 18 Q20 11 34 18 L34 3 L6 3 Z" fill="#a33528" />
              </svg>
              <button type="submit" className="oc-btn oc-btn-primary">
                Ask
              </button>
            </div>
          </form>
          <p className="oc-kit-note">He watches what you type. Empty question, he tells you so.</p>
          <h3 className="oc-kit-h">Toast and tooltip</h3>
          <div className="oc-tips">
            <p>
              Verilog Coder lifted{" "}
              <span className="oc-tip" tabIndex={0}>
                pass@1
                <span role="tooltip">The share of problems solved on the first try.</span>
              </span>{" "}
              from 17.3% to 44.9%.
            </p>
            <button type="button" className="oc-btn" onClick={() => pop("ok")}>
              Show a toast
            </button>
          </div>
        </div>
      </div>

      {/* timeline: an arm laid flat */}
      <div className="oc-path">
        <h3 className="oc-mid">
          The path so far<span className="oc-flush">.</span>
        </h3>
        <div className="oc-path-scroll">
          <svg viewBox="0 0 1160 150" className="oc-path-svg" role="img" aria-label="Timeline from 2021 to 2026">
            <path d={TL.d} fill="#B23A2E" />
            {TL.small.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#d98f80" />
            ))}
            {TL.at.map((s, i) => (
              <g key={i} className="oc-stop" data-on={i === active ? "1" : "0"} onPointerEnter={() => setActive(i)} onClick={() => setActive(i)}>
                <circle cx={s.x} cy={s.y} r={s.r + 10} fill="transparent" />
                <circle cx={s.x} cy={s.y} r={s.r} className="oc-stop-ring" />
                <circle cx={s.x} cy={s.y} r={s.r * 0.45} className="oc-stop-pit" />
                <text x={s.x} y={s.y + s.r + 26} textAnchor="middle">
                  {PATH[i].year}
                </text>
              </g>
            ))}
          </svg>
        </div>
        <div className="oc-path-card" aria-live="polite">
          <b>{PATH[active].place}</b>
          <span>{PATH[active].line}</span>
        </div>
      </div>

      <div className={`oc-toast ${toast ? "is-on" : ""}`} role="status">
        <Mark className="oc-toast-mark" color="#F2E6D8" sucker="rgba(43,13,44,0.4)" />
        {toast === "empty" ? "Ask me something first. I can wait." : "Sent. Mox has it."}
      </div>
    </section>
  );
}
