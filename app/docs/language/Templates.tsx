"use client";

// Templates: the system applied to real outputs at their real pixel sizes, scaled to fit.
import Dot from "./Dot";
import { Photo, Pip, Scaled, Wordmark, useMascot } from "./Logo";
import { Ask, Arrow, Button, Nav, Stat, Tag, WorkCard } from "./Parts";
import { CONTACT, LINE, ROLE, STATS } from "./data";

export function HomeTpl() {
  const on = useMascot();
  return (
    <Scaled w={1440} h={900} className="frame">
      <div className="tpl theme-light tpl-home">
        <Nav />
        <div className="home-hero">
          <div className="home-copy">
            <Tag tone="live">{ROLE} · Boston</Tag>
            <h1>{LINE}</h1>
            <p>Agents in production at Waters. Fine-tuned models. AI that tests chips.</p>
            <div className="row">
              <Button kind="primary" size="lg" icon={<Arrow />}>
                See the work
              </Button>
              <Button kind="secondary" size="lg">
                Résumé
              </Button>
            </div>
          </div>
          <div className="home-dot">
            {on ? <Dot size={300} shadow /> : <Photo label="portrait" className="home-photo" />}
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
  const on = useMascot();
  return (
    <Scaled w={1584} h={396} className="frame">
      <div className="tpl theme-dark tpl-banner">
        <div className="banner-copy">
          <Wordmark size={110} dot="volt" live={false} />
          <div className="banner-line">{ROLE}</div>
          <div className="banner-sub">Agents · Fine-tuning · AI for chip verification</div>
        </div>
        <div className="banner-dot">
          {on ? <Dot size={420} tone="volt" live={false} gaze={{ x: -0.9, y: 0.25 }} /> : <Pip tone="volt" size={330} />}
        </div>
        <span className="photo-safe" />
      </div>
    </Scaled>
  );
}

export function ResumeTpl() {
  const on = useMascot();
  return (
    <Scaled w={816} h={150} className="frame">
      <div className="tpl theme-light tpl-resume">
        <div>
          <div className="resume-name">Henil Gajjar</div>
          <div className="resume-role">{ROLE} · Boston, MA</div>
        </div>
        <div className="resume-contact">
          <span>{CONTACT.email}</span>
          <span>{CONTACT.linkedin}</span>
          <span>{CONTACT.github}</span>
        </div>
        {on ? <Dot size={40} live={false} /> : <Pip tone="ink" size={22} />}
      </div>
    </Scaled>
  );
}

export function OgTpl() {
  const on = useMascot();
  return (
    <Scaled w={1200} h={630} className="frame">
      <div className="tpl tpl-og">
        <Wordmark size={44} live={false} />
        <div className="og-title">AI in Verification</div>
        <div className="og-num">
          <b>10/10</b> planted bugs caught
        </div>
        <div className="og-dot">
          {on ? <Dot size={300} mood="happy" live={false} /> : <Pip tone="ink" size={240} />}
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
          <Wordmark size={40} dot="volt" live={false} />
        </div>
      </div>
    </Scaled>
  );
}
