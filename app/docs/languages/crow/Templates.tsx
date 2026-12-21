"use client";

// Templates at their true ratios. Everything inside is sized in container units, so each one is
// the real layout scaled down, not a sketch of it.
import Crow from "./Crow";
import Wordmark from "./Mark";
import { Page, Perch, type SpreadProps } from "./Spreads";
import { ShinySvg } from "./Things";
import { EMAIL, STASH } from "./data";

function Frame({ w, h, name, children, className }: { w: number; h: number; name: string; children: React.ReactNode; className?: string }) {
  return (
    <figure className="cw-tplfig">
      <div className={`cw-tpl${className ? ` ${className}` : ""}`} style={{ aspectRatio: `${w} / ${h}` }}>
        {children}
      </div>
      <figcaption>
        {name} <span>{w} × {h}</span>
      </figcaption>
    </figure>
  );
}

export function Templates({ folio }: SpreadProps) {
  const p = STASH[0];
  return (
    <Page side="full" ground="bone" folio={folio} scroll className="cw-tpls">
      <h2 className="cw-h2">
        <Perch>Out in the world</Perch>
      </h2>
      <div className="cw-tplgrid">
        <Frame w={1440} h={900} name="Home" className="t-home g-persimmon">
          <div className="t-homewire">
            <span>Work</span>
            <span>The way here</span>
            <span>Writing</span>
            <span>Say hello</span>
          </div>
          <Wordmark className="t-homeword" />
          <p className="t-homeline">Crows solve puzzles, use tools and keep the shiny things. So do I.</p>
          <span className="t-pebble">See the stash</span>
        </Frame>
        <Frame w={1440} h={1800} name="Project page" className="t-proj g-bone">
          <span className="t-projback">The stash</span>
          <div className="t-projhead">
            <div className="t-projtag">
              <ShinySvg kind={p.kind} size={90} />
            </div>
            <div>
              <h3>{p.name}</h3>
              <p>{p.line}</p>
            </div>
          </div>
          <div className="t-projnum">
            <span className="t-projperch">
              <Crow expr="pleased" carry="key" carrySize={26} />
            </span>
            {p.value}
            <small>{p.label}</small>
          </div>
          <div className="t-projbody">
            <p>Built a 7-agent LangGraph system that plans, writes and runs SystemVerilog/UVM tests for RTL chip designs, end to end.</p>
            <p>Validated the AI-written testbenches with mutation testing: stuck-at, inversion, swap, off-by-one. 10 of 10 planted bugs caught.</p>
            <p>Exposed the toolchain as an MCP server, so Claude Code or any other client can verify RTL directly.</p>
          </div>
          <div className="t-projstack">LangGraph · SystemVerilog · UVM · Verilator · RAG · MCP</div>
        </Frame>
        <Frame w={1584} h={396} name="LinkedIn banner" className="t-li g-roost">
          <Wordmark className="t-liword" ink="var(--cw-bone)" />
          <p className="t-liline">AI/ML Software Engineer at Waters · Boston</p>
        </Frame>
        <Frame w={1200} h={630} name="Link preview" className="t-og g-sky">
          <div className="t-ogcrow">
            <Crow expr="smug" carry="dot" carrySize={34} />
          </div>
          <div className="t-ogtext">
            <Wordmark crow={false} className="t-ogword" />
            <p>Crows keep the shiny things. So do I.</p>
          </div>
        </Frame>
        <Frame w={1920} h={1080} name="Talk slide" className="t-slide g-bone">
          <p className="t-slidekick">Verilog Coder</p>
          <p className="t-slidenum">
            17.3 <span>→</span> 44.9%
          </p>
          <p className="t-slidesub">pass@1, after nineteen pebbles</p>
          <div className="t-slidecrow">
            <Crow expr="pleased" carry="pebble" carrySize={24} />
          </div>
          <span className="t-slidefoot">Henil Gajjar</span>
        </Frame>
        <Frame w={2550} h={460} name="Résumé header" className="t-cv">
          <Wordmark className="t-cvword" />
          <div className="t-cvmeta">
            <b>AI/ML Software Engineer, Waters Corporation</b>
            <span>Boston, MA · {EMAIL}</span>
            <span>github.com/Henil-08 · linkedin.com/in/henilgajjar</span>
          </div>
        </Frame>
      </div>
    </Page>
  );
}
