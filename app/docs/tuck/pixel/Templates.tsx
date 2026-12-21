"use client";

// Templates at their true pixel sizes, scaled down to the column with a CSS transform (the scale
// is written straight onto the element, so resizing never re-renders React).
import { useEffect, useRef } from "react";
import Mark from "./Mark";
import Sprite from "./Sprite";
import { EMAIL, WORK } from "./data";

function Frame({ w, h, name, note, children }: { w: number; h: number; name: string; note: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(() => el.style.setProperty("--k", String(el.clientWidth / w)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <figure className="tx-tpl">
      <div className="tx-tpl-box" ref={box} style={{ aspectRatio: `${w} / ${h}` }}>
        <div className="tx-tpl-in" style={{ width: w, height: h }}>
          {children}
        </div>
      </div>
      <figcaption>
        <b>{name}</b> {w}×{h}. {note}
      </figcaption>
    </figure>
  );
}

const verif = WORK[0];
const verilog = WORK[1];

export default function Templates() {
  return (
    <div className="tx-tpls">
      <Frame w={1440} h={900} name="Home hero" note="Tuck drops onto the headline and stays near it.">
        <div className="tx-t tx-t-home">
          <div className="tx-t-nav">
            <Mark cell={3} theme="chalk" label="" />
            <span>Work</span>
            <span>Path</span>
            <span>Writing</span>
            <span>Ask</span>
          </div>
          <p className="tx-t-kicker">Henil Gajjar · AI/ML engineer · Boston</p>
          <h1 className="tx-t-h1">
            I build AI that works in the real world.
          </h1>
          <p className="tx-t-lead">These days that mostly means giving models the context and tools they need to actually be useful.</p>
          <div className="tx-t-cta">
            <span className="tx-t-btn">See the work</span>
            <span className="tx-t-btn tx-t-btn-plain">Say hello</span>
          </div>
          <div className="tx-t-home-tuck">
            <Sprite anim="sit" scale={7} w={26} h={26} ox={2} oy={2} label="" />
          </div>
          <div className="tx-t-ground" />
        </div>
      </Frame>

      <Frame w={1440} h={900} name="Project page" note="One number, in Lamp. Everything else is quiet.">
        <div className="tx-t tx-t-proj">
          <p className="tx-t-crumb">Work / Agents and hardware</p>
          <div className="tx-t-proj-grid">
            <div>
              <h1 className="tx-t-h2">{verif.name}</h1>
              <p className="tx-t-lead">{verif.line} A LangGraph system that reads the spec, writes SystemVerilog tests, runs them and checks itself with mutation testing.</p>
              <ul className="tx-t-tags">
                {["LangGraph", "SystemVerilog", "UVM", "Verilator", "RAG", "MCP"].map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
            <div className="tx-t-proj-num">
              <span className="tx-t-big">{verif.value}</span>
              <span>{verif.label}</span>
              <div className="tx-t-proj-tuck">
                <Sprite anim="read" scale={6} w={26} h={26} ox={2} oy={2} label="" />
              </div>
            </div>
          </div>
        </div>
      </Frame>

      <div className="tx-tpls-pair">
        <Frame w={1584} h={396} name="LinkedIn banner" note="Left third stays clear for the photo.">
          <div className="tx-t tx-t-li">
            <div className="tx-t-li-text">
              <p className="tx-t-li-name">Henil Gajjar</p>
              <p>AI/ML Software Engineer at Waters · Boston</p>
            </div>
            <div className="tx-t-li-mark">
              <Mark cell={16} theme="pitch" look="left" label="" />
            </div>
            <div className="tx-t-li-tuck">
              <Sprite anim="sit" scale={6} w={26} h={26} ox={2} oy={2} flip label="" />
            </div>
          </div>
        </Frame>
        <Frame w={1200} h={630} name="OG image" note="Iris ground, chalk hood, one fact.">
          <div className="tx-t tx-t-og">
            <Mark cell={12} theme="iris" label="" />
            <div>
              <p className="tx-t-og-k">{verilog.name}</p>
              <p className="tx-t-og-h">
                pass@1, <s>17.3%</s> → <mark>44.9%</mark>
              </p>
              <p className="tx-t-og-s">Henil Gajjar · small models, better Verilog</p>
            </div>
          </div>
        </Frame>
      </div>

      <Frame w={1920} h={1080} name="Slide" note="One idea per slide. Tuck gets a corner, never the middle.">
        <div className="tx-t tx-t-slide">
          <p className="tx-t-kicker">AI in Verification</p>
          <p className="tx-t-slide-big">10/10</p>
          <p className="tx-t-slide-line">planted bugs caught by seven agents that write their own chip tests.</p>
          <div className="tx-t-slide-foot">
            <Mark cell={4} theme="chalk" label="" />
            <span>Henil Gajjar</span>
            <span>04</span>
          </div>
          <div className="tx-t-slide-tuck">
            <Sprite anim="idle" expr="right" scale={8} w={26} h={26} ox={2} oy={2} label="" />
          </div>
        </div>
      </Frame>

      <Frame w={816} h={168} name="Résumé header" note="The mark at 4px a cell, the name in the pixel face, nothing else.">
        <div className="tx-t tx-t-cv">
          <Mark cell={4} theme="chalk" label="" />
          <div>
            <p className="tx-t-cv-name">Henil Gajjar</p>
            <p>AI/ML Software Engineer · Boston, MA</p>
          </div>
          <p className="tx-t-cv-r">
            {EMAIL}
            <br />
            github.com/Henil-08
            <br />
            linkedin.com/in/henilgajjar
          </p>
        </div>
      </Frame>
    </div>
  );
}
