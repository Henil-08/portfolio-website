"use client";

// Every template is built at its real pixel size and scaled to fit the page, so what you see is
// the true ratio and the true layout, just smaller.
import { useEffect, useRef, type ReactNode } from "react";
import { CutMark, PixelMark, StampMark } from "./Mark";
import { PixelNum } from "./Parts";
import Sprite from "./Sprite";
import { EMAIL } from "./data";

function Board({ w, h, name, note, children, tone = "card" }: { w: number; h: number; name: string; note?: string; children: ReactNode; tone?: "card" | "iron" | "chip" | "squared" }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current!;
    const fit = () => el.style.setProperty("--k", String(el.clientWidth / w));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <figure className="tm-board">
      <div className="tm-board-box" ref={box} style={{ aspectRatio: `${w} / ${h}` }}>
        <div className={`tm-board-in tm-tone-${tone}`} style={{ width: w, height: h }}>
          {children}
        </div>
      </div>
      <figcaption>
        <b>{name}</b> {w} × {h}
        {note ? <span> · {note}</span> : null}
      </figcaption>
    </figure>
  );
}

const Prints = ({ n = 8, gap = 26, style }: { n?: number; gap?: number; style?: React.CSSProperties }) => (
  <span className="tm-t-prints" style={style} aria-hidden>
    {Array.from({ length: n }, (_, i) => (
      <i key={i} style={{ left: i * gap, top: i % 2 ? 0 : 7, opacity: 0.15 + (i / n) * 0.7 }} />
    ))}
  </span>
);

export default function Templates() {
  return (
    <div className="tm-boards">
      <Board w={1440} h={900} name="Home hero" note="desktop" tone="squared">
        <div className="tm-t-hero">
          <header className="tm-t-hero-nav">
            <PixelMark size={44} blink={false} />
            <nav>
              <span aria-current="page">Work</span>
              <span>Timeline</span>
              <span>About</span>
              <span>Ask</span>
            </nav>
          </header>
          <div className="tm-t-hero-copy">
            <p className="tm-t-hero-hi">Henil Gajjar · AI/ML Software Engineer at Waters, Boston</p>
            <h2>
              I build AI that
              <br />
              works in the
              <br />
              <span className="tm-t-hero-last">real world.</span>
            </h2>
            <p className="tm-t-hero-sub">These days that mostly means giving models the context and tools they need to actually be useful.</p>
            <div className="tm-t-hero-ctas">
              <span className="tm-btn tm-btn-press">
                <span>See the work</span>
              </span>
              <span className="tm-btn tm-btn-plain">
                <span>Ask me something</span>
              </span>
            </div>
          </div>
          <div className="tm-t-hero-tuck">
            <Sprite anim="sit" flip scale={8} w={26} h={26} oy={2} label="Tuck sitting on the card" />
          </div>
          <Prints n={8} gap={30} style={{ left: 740, top: 760 }} />
          <span className="tm-tape tm-tape-washi" style={{ position: "absolute", right: 120, top: 120, width: 180, height: 34, rotate: "8deg" }} />
          <div className="tm-t-hero-card">
            <PixelNum value="50h→11h" cell={9} />
            <p>SQL updates and validation, Waters</p>
          </div>
        </div>
      </Board>

      <Board w={1440} h={900} name="Project page" tone="card">
        <div className="tm-t-proj">
          <p className="tm-t-crumb">Work / AI in Verification</p>
          <div className="tm-t-proj-num">
            <span className="tm-t-proj-ink">10/10</span>
            <span className="tm-t-chads" aria-hidden>
              {Array.from({ length: 14 }, (_, i) => (
                <i key={i} style={{ left: 20 + ((i * 53) % 520), top: 560 + ((i * 37) % 60), rotate: `${(i * 47) % 90}deg` }} />
              ))}
            </span>
          </div>
          <p className="tm-t-proj-label">planted bugs caught</p>
          <h2>AI in Verification</h2>
          <p className="tm-t-proj-line">Seven agents that plan, write and run chip tests for RTL designs, end to end.</p>
          <ul className="tm-t-proj-points">
            <li>Closed 100% functional coverage on a dual-port RAM in 43 cycles, over 3 iterations.</li>
            <li>The whole toolchain is an MCP server, so Claude Code or any AI client can verify RTL directly.</li>
          </ul>
          <p className="tm-t-proj-stack">LangGraph · SystemVerilog · UVM · Verilator · RAG · MCP</p>
          <div className="tm-t-proj-tuck">
            <Sprite anim="knock" scale={9} w={26} h={24} oy={2} label="Tuck knocking on the number" />
          </div>
        </div>
      </Board>

      <Board w={1584} h={396} name="LinkedIn banner" note="the photo covers the bottom left" tone="chip">
        <div className="tm-t-li">
          <div className="tm-t-li-sheet">
            <p className="tm-t-li-role">AI/ML Software Engineer at Waters</p>
            <p className="tm-t-li-sub">Agents, fine-tuning, and the production parts that make them hold up. Boston.</p>
          </div>
          <div className="tm-t-li-strip" />
          <div className="tm-t-li-tuck">
            <Sprite anim="walk" scale={7} w={26} h={25} oy={2} label="Tuck walking the strip" />
          </div>
          <Prints n={8} gap={30} style={{ left: 940, top: 300 }} />
          <CutMark size={220} className="tm-t-li-mark" />
        </div>
      </Board>

      <Board w={1200} h={630} name="OG image" tone="squared">
        <div className="tm-t-og">
          <CutMark size={330} />
          <div>
            <h2>Henil Gajjar</h2>
            <p>I build AI that works in the real world.</p>
            <p className="tm-t-og-url">AI/ML Software Engineer · Waters · Boston</p>
          </div>
        </div>
      </Board>

      <Board w={1920} h={1080} name="Talk slide" tone="iron">
        <div className="tm-t-slide">
          <p className="tm-t-slide-kick">Agents at Waters · S/4HANA migration</p>
          <div className="tm-t-slide-big">
            <span className="tm-t-slide-from">50h</span>
            <span className="tm-t-slide-arrow">→</span>
            <span className="tm-t-slide-to">11h</span>
          </div>
          <p className="tm-t-slide-what">SQL updates and validation, inside a 96 hour window.</p>
          <div className="tm-t-slide-tuck">
            <Sprite anim="read" scale={12} w={28} h={26} oy={2} label="Tuck reading" />
          </div>
          <div className="tm-t-slide-foot">
            <PixelMark size={56} blink={false} paint={{ E: "#161D33", F: "#F2EDE1" }} />
            <span>Henil Gajjar</span>
          </div>
        </div>
      </Board>

      <Board w={794} h={170} name="Résumé header" note="A4 at 96 dpi" tone="card">
        <div className="tm-t-cv">
          <StampMark size={112} />
          <div>
            <h2>Henil Gajjar</h2>
            <p>AI/ML Software Engineer, Waters Corporation · Boston, MA</p>
            <p className="tm-t-cv-links">
              {EMAIL} · linkedin.com/in/henilgajjar · github.com/Henil-08
            </p>
          </div>
        </div>
      </Board>
    </div>
  );
}
