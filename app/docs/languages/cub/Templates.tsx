"use client";

// Templates: the system applied to real outputs at their real pixel sizes, scaled to fit.
// Gir shows up where it adds life (home, banner, link preview) and stays off the serious pages.
import Gir from "./Gir";
import { Lockup, Mark, Photo, Rosette, Scaled, Sticker, Wordmark } from "./Logo";
import { Ask, Arrow, Button, Nav, Stat, Tag, WorkCard } from "./Parts";
import { CONTACT, ROLE, STATS } from "./data";

export function HomeTpl() {
  return (
    <Scaled w={1440} h={900} className="frame">
      <div className="tpl theme-light tpl-home">
        <Nav />
        <div className="home-hero">
          <div className="home-copy">
            <Tag tone="live">{ROLE} · Boston</Tag>
            <h1>
              I build AI that works in the <span className="hl">real world.</span>
            </h1>
            <p>Agents in production at Waters. Fine-tuned models. AI that tests chips.</p>
            <div className="row gap-m">
              <Button kind="primary" size="lg" icon={<Arrow />}>
                See the work
              </Button>
              <Button kind="secondary" size="lg">
                Résumé
              </Button>
            </div>
          </div>
          <div className="home-gir">
            <div className="home-stage">
              <Rosette size={420} fill="var(--surface-2)" className="home-halo" />
              <Gir size={300} shadow />
            </div>
            <Ask />
          </div>
        </div>
        <div className="home-stats">
          {STATS.map((s, i) => (
            <Stat key={s.label} value={s.value} label={s.label} big={i === 2} />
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
          <h2>Selected work</h2>
          <div className="row">
            <Tag tone="accent">All</Tag>
            <Tag>Agents</Tag>
            <Tag>Fine-tuning</Tag>
            <Tag>AI for hardware</Tag>
          </div>
        </div>
        <div className="work-grid">
          {[0, 1, 2].map((i) => (
            <WorkCard key={i} i={i} />
          ))}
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
          <Stat value="7" label="agents" />
          <Stat value="100%" label="functional coverage" />
          <Stat value="43" label="cycles to close" />
          <Stat value="10/10" label="planted bugs caught" big />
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
          <Wordmark size={112} />
          <div className="banner-line">{ROLE}</div>
          <div className="row">
            <Tag>Agents</Tag>
            <Tag>Fine-tuning</Tag>
            <Tag>AI for chip verification</Tag>
          </div>
        </div>
        <div className="banner-gir">
          <Rosette size={560} fill="#36271d" className="banner-halo" />
          <Gir size={360} live={false} gaze={{ x: -0.8, y: 0.1 }} />
        </div>
        <span className="photo-safe" />
      </div>
    </Scaled>
  );
}

export function ResumeTpl() {
  return (
    <Scaled w={816} h={150} className="frame">
      <div className="tpl theme-light tpl-resume">
        <Mark size={64} />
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
    </Scaled>
  );
}

export function OgTpl() {
  return (
    <Scaled w={1200} h={630} className="frame">
      <div className="tpl theme-light tpl-og">
        <Lockup size={40} />
        <div className="og-title">AI in Verification</div>
        <div className="og-line">Seven agents that write and run chip tests.</div>
        <div className="og-art">
          <Rosette size={500} fill="#ffb23f" className="og-halo" />
          <Gir size={300} mood="happy" live={false} />
          <span className="og-sticker">
            <Sticker value="10/10" label="bugs caught" size={170} tilt={10} fill="#fffcf6" />
          </span>
        </div>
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
        <div className="slide-num">
          17.3% <span>→</span> <b>44.9%</b>
        </div>
        <div className="slide-label">pass@1 after fine-tuning · 19 training runs · 131K modules cleaned</div>
        <div className="slide-foot">
          <Lockup size={40} />
        </div>
      </div>
    </Scaled>
  );
}
