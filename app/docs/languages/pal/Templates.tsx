"use client";

// Templates at their real pixel sizes, scaled down to fit the page. Nothing is redrawn smaller:
// the whole artboard is built at size and shrunk as one piece.
import { useEffect, useRef } from "react";
import { Lockup } from "./Logo";
import Sprite from "./Sprite";
import { EMAIL, WORK } from "./data";

function Board({ w, h, name, children, tone }: { w: number; h: number; name: string; children: React.ReactNode; tone: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const o = outer.current!;
    const i = inner.current!;
    const fitIt = () => (i.style.transform = `scale(${o.clientWidth / w})`);
    fitIt();
    const ro = new ResizeObserver(fitIt);
    ro.observe(o);
    return () => ro.disconnect();
  }, [w]);
  return (
    <figure className="pl-board">
      <div className="pl-board-frame" ref={outer} style={{ aspectRatio: `${w} / ${h}` }}>
        <div className={`pl-art pl-art-${tone}`} ref={inner} style={{ width: w, height: h }}>
          {children}
        </div>
      </div>
      <figcaption>
        <b>{name}</b> {w} × {h}
      </figcaption>
    </figure>
  );
}

export default function Templates() {
  const v = WORK[0];
  return (
    <div className="pl-boards">
      <Board w={1440} h={900} name="Home" tone="indigo">
        <div className="pl-t-home">
          <div className="pl-t-nav">
            <span>Work</span>
            <span>Path</span>
            <span>Writing</span>
            <span className="pl-t-ask">Ask me</span>
          </div>
          <div className="pl-t-home-title">
            <Lockup kind="stacked" theme="indigo" cell={6} live={false} />
          </div>
          <p className="pl-t-home-line">I build AI that works in the real world. AI/ML Software Engineer at Waters, in Boston.</p>
          <div className="pl-t-home-cta">
            <span className="pl-btn pl-btn-go">
              <span>See the work</span>
            </span>
            <span className="pl-btn pl-btn-ghost pl-on-dark">
              <span>Ask me something</span>
            </span>
          </div>
          <div className="pl-t-ground" />
        </div>
      </Board>

      <Board w={1440} h={900} name="Project page" tone="mustard">
        <div className="pl-t-proj">
          <p className="pl-t-crumb">Work / AI for hardware</p>
          <h4>{v.name}</h4>
          <p className="pl-t-proj-line">{v.line}</p>
          <div className="pl-t-proj-num">
            <span>{v.value}</span>
            <small>{v.label}</small>
          </div>
          <div className="pl-t-proj-tuck">
            <Sprite anim="carry" scale={8} w={24} h={30} oy={8} label="Tuck carrying the number" />
          </div>
          <div className="pl-t-proj-body">
            <p>A 7-agent LangGraph system that plans, writes and runs SystemVerilog/UVM tests for RTL designs, end to end.</p>
            <p>It closed 100% functional coverage on a dual-port RAM in 43 cycles, and caught 10 of 10 planted bugs under mutation testing.</p>
          </div>
        </div>
      </Board>

      <Board w={1584} h={396} name="LinkedIn banner" tone="indigo">
        <div className="pl-t-li">
          <div className="pl-t-li-mark">
            <Lockup kind="line" theme="indigo" cell={3} live={false} />
          </div>
          <p className="pl-t-li-role">
            AI/ML Software Engineer
            <br />
            Waters · Boston
          </p>
          <div className="pl-t-ground" />
        </div>
      </Board>

      <Board w={1200} h={630} name="OG image" tone="bone">
        <div className="pl-t-og">
          <Lockup kind="stacked" theme="bone" cell={4} live={false} />
          <p>Agents, fine-tuning, and the boring parts that make them hold up.</p>
        </div>
      </Board>

      <Board w={1920} h={1080} name="Talk slide" tone="ember">
        <div className="pl-t-slide">
          <p className="pl-t-slide-kick">AI in Verification</p>
          <h4>
            Seven agents.
            <br />
            Ten planted bugs.
            <br />
            Ten caught.
          </h4>
          <div className="pl-t-slide-tuck">
            <Sprite anim="knock" scale={12} w={26} h={24} oy={2} label="Tuck knocking" />
          </div>
          <div className="pl-t-slide-foot">
            <Lockup kind="line" theme="ember" cell={2} live={false} />
          </div>
        </div>
      </Board>

      <Board w={794} h={190} name="Résumé header" tone="paper">
        <div className="pl-t-cv">
          <Lockup kind="line" theme="bone" cell={1} live={false} />
          <p>
            AI/ML Software Engineer, Waters · Boston
            <br />
            {EMAIL} · linkedin.com/in/henilgajjar · github.com/Henil-08
          </p>
        </div>
      </Board>
    </div>
  );
}
