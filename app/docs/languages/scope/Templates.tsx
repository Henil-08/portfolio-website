"use client";

// Templates: the system applied to real outputs at their real pixel sizes, scaled to fit.
import { Grat, Photo, Scaled, Wordmark, hPath, WM, TracePath } from "./Logo";
import { Ask, Arrow, Button, Nav, Readout, Tag, WorkCard } from "./Parts";
import { Settle, Spark, tracePath, useSeen } from "./Trace";
import { CONTACT, LINE, ROLE, STATS } from "./data";

/** A big scope plot of one before → after, with cursors at both levels. */
function Plot({ w, h, from, to, unit = "%", label, big }: { w: number; h: number; from: number; to: number; unit?: string; label?: string; big?: boolean }) {
  const [ref, seen] = useSeen<SVGSVGElement>();
  const pad = 3;
  const y = (v: number) => h - pad - (v / Math.max(from, to)) * (h - pad * 2) * 0.82;
  return (
    <Grat className={`plot ${big ? "plot-big" : ""}`} style={{ width: w, height: h }}>
      <svg ref={ref} viewBox={`0 0 ${w} ${h}`} width={w} height={h} className={`t-accent ${seen ? "draw" : "wait"}`} aria-hidden>
        <line className="cursor" x1="0" x2={w} y1={y(from)} y2={y(from)} />
        <line className="cursor" x1="0" x2={w} y1={y(to)} y2={y(to)} />
        <TracePath d={tracePath({ kind: "step", from, to }, w, h)} sw={big ? 5 : 3} draw={seen} />
      </svg>
      <span className="plot-c" style={{ top: y(from) }}>
        {from}
        {unit}
      </span>
      <span className="plot-c plot-c-hi" style={{ top: y(to) }}>
        {to}
        {unit}
      </span>
      {label && <span className="plot-label">{label}</span>}
    </Grat>
  );
}

export function HomeTpl() {
  return (
    <Scaled w={1440} h={900} className="frame">
      <div className="tpl theme-dark tpl-home">
        <Nav />
        <div className="home-hero">
          <div className="home-copy">
            <Tag ch={1}>{ROLE} · Boston</Tag>
            <h1>{LINE}</h1>
            <p>Agents in production at Waters. Fine-tuned models. AI that tests chips.</p>
            <div className="row">
              <Button kind="solid" size="lg" icon={<Arrow />}>
                See the work
              </Button>
              <Button kind="secondary" size="lg">
                Résumé
              </Button>
            </div>
          </div>
          <div className="home-panel">
            <div className="panel-head">
              <span>Verilog Coder</span>
              <span>pass@1</span>
            </div>
            <Plot w={520} h={250} from={17.3} to={44.9} />
            <Ask />
          </div>
        </div>
        <div className="home-stats">
          {STATS.map((s) => (
            <Readout key={s.label} r={s} />
          ))}
        </div>
      </div>
    </Scaled>
  );
}

export function WorkTpl() {
  return (
    <Scaled w={1440} h={900} className="frame">
      <div className="tpl theme-light tpl-work">
        <Nav />
        <div className="work-head">
          <div>
            <span className="kicker">03 projects</span>
            <h2>Selected work</h2>
          </div>
          <div className="row">
            <Tag tone="on">All</Tag>
            <Tag ch={2}>Agents</Tag>
            <Tag ch={3}>Fine-tuning</Tag>
            <Tag ch={4}>AI for hardware</Tag>
          </div>
        </div>
        <div className="work-grid">
          {[0, 1, 2].map((i) => (
            <WorkCard key={i} i={i} accent={i === 0} />
          ))}
        </div>
        <div className="work-foot">
          <span>3 of 3 shown</span>
          <a>
            More on GitHub <Arrow />
          </a>
        </div>
      </div>
    </Scaled>
  );
}

export function CaseTpl() {
  return (
    <Scaled w={1440} h={900} className="frame">
      <div className="tpl theme-dark tpl-case">
        <Nav />
        <div className="case-crumb">Work / AI for hardware</div>
        <h2 className="case-title">AI in Verification</h2>
        <p className="case-line">Seven agents that write and run chip tests.</p>
        <div className="case-metrics">
          <Readout r={{ label: "Agents", num: 7, note: "in one LangGraph system" }} />
          <Readout r={{ label: "Coverage", num: 100, unit: "%", note: "functional, closed", trace: { kind: "step", from: 0, to: 100 } }} />
          <Readout r={{ label: "Cycles", num: 43, note: "to close, over 3 iterations", trace: { kind: "clock", n: 3 } }} />
          <Readout accent r={{ label: "Planted bugs", num: 10, unit: "/10", note: "caught in mutation tests", trace: { kind: "pulses", n: 10, of: 10 } }} />
        </div>
        <div className="case-body">
          <Photo label="system diagram" className="case-photo" />
          <div className="case-text">
            <h5>What I built</h5>
            <ul>
              <li>A 7-agent LangGraph system that plans, writes and runs SystemVerilog/UVM tests.</li>
              <li>Hybrid RAG over the spec sheets, so every test plan cites its source.</li>
              <li>The whole toolchain as an MCP server, usable from Claude Code.</li>
            </ul>
            <div className="row">
              <Tag>LangGraph</Tag>
              <Tag>UVM</Tag>
              <Tag>Verilator</Tag>
              <Tag>MCP</Tag>
            </div>
          </div>
        </div>
      </div>
    </Scaled>
  );
}

export function BannerTpl() {
  return (
    <Scaled w={1584} h={396} className="frame">
      <div className="tpl theme-dark tpl-banner">
        <div className="banner-copy">
          <Wordmark size={104} />
          <div className="banner-line">{ROLE}</div>
          <div className="banner-sub">Agents · Fine-tuning · AI for chip verification</div>
        </div>
        <div className="banner-plot">
          <Plot w={520} h={236} from={17.3} to={44.9} label="pass@1 · Verilog Coder" />
        </div>
        <span className="photo-safe">
          <em>profile photo</em>
        </span>
      </div>
    </Scaled>
  );
}

export function ResumeTpl() {
  const rule = { ...WM, a: 22, x: 15, sw: 2, lin: 0, w: 12, lout: 736, r: 3 };
  return (
    <Scaled w={816} h={150} className="frame">
      <div className="tpl theme-light tpl-resume">
        <div className="resume-top">
          <div>
            <div className="resume-name">Henil Gajjar</div>
            <div className="resume-role">{ROLE} · Boston, MA</div>
          </div>
          <div className="resume-contact">
            <span>{CONTACT.email}</span>
            <span>{CONTACT.linkedin}</span>
            <span>{CONTACT.github}</span>
          </div>
        </div>
        <svg className="resume-rule t-mono" viewBox="0 -22 748 22" width="748" height="22" aria-hidden>
          <TracePath d={hPath(rule)} sw={2} />
        </svg>
      </div>
    </Scaled>
  );
}

export function OgTpl() {
  return (
    <Scaled w={1200} h={630} className="frame">
      <div className="tpl theme-dark tpl-og">
        <Wordmark size={40} tone="mono" />
        <div className="og-title">AI in Verification</div>
        <div className="og-num">
          <b>
            <Settle to={10} />
            /10
          </b>
          planted bugs caught
        </div>
        <Grat className="og-screen" axes={false}>
          <Spark trace={{ kind: "pulses", n: 10, of: 10 }} tone="accent" w={1072} h={150} />
        </Grat>
      </div>
    </Scaled>
  );
}

export function SlideTpl() {
  return (
    <Scaled w={1920} h={1080} className="frame">
      <div className="tpl theme-dark tpl-slide">
        <div className="slide-top">
          <span>Verilog Coder</span>
          <span>03 / Results</span>
        </div>
        <div className="slide-head">
          <div className="slide-num">
            <Settle to={44.9} dec={1} />
            <small>%</small>
          </div>
          <div className="slide-label">
            pass@1 after fine-tuning, from 17.3%
            <span>19 training runs · 131K modules cleaned · beats a 9x larger model</span>
          </div>
        </div>
        <Plot w={1728} h={500} from={17.3} to={44.9} label="pass@1 · base → tuned" big />
        <div className="slide-foot">
          <Wordmark size={34} tone="mono" />
          <span>Henil Gajjar</span>
        </div>
      </div>
    </Scaled>
  );
}
