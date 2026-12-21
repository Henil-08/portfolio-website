"use client";

// Templates: the system applied to real outputs at their real pixel sizes, scaled to fit.
import { Mark, Photo, Scaled, Wordmark } from "./Logo";
import { MiuraSVG, StaticFold } from "./Fold";
import { Arrow, Button, Nav, Stat, Tag, WorkCard } from "./Parts";
import { CONTACT, LINE, ROLE, STATS } from "./data";

export function HomeTpl() {
  return (
    <Scaled w={1440} h={900} className="cr-frame">
      <div className="cr-tpl theme-light cr-tpl-home">
        <Nav />
        <div className="cr-home-hero">
          <div className="cr-home-copy">
            <span className="cr-label">{ROLE} · Boston</span>
            <h1>{LINE}</h1>
            <p>Agents in production at Waters. Small models that beat big ones. AI that tests chips.</p>
            <div className="cr-row">
              <Button kind="primary" size="lg" icon={<Arrow />}>
                See the work
              </Button>
              <Button kind="secondary" size="lg">
                Résumé
              </Button>
            </div>
          </div>
          <div className="cr-home-sheet">
            <div className="cr-home-under">
              <b>10/10</b>
              <span>planted bugs caught</span>
            </div>
            <StaticFold w={520} h={540} c={[520, 540]} p={[170, 250]} fill="#faf8f3">
              <div className="cr-home-sheet-in">
                <Mark size={260} tone="ink" />
              </div>
            </StaticFold>
          </div>
        </div>
        <div className="cr-home-stats">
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
    <Scaled w={1440} h={900} className="cr-frame">
      <div className="cr-tpl theme-light cr-tpl-work">
        <Nav />
        <div className="cr-work-head">
          <h2>Selected work</h2>
          <div className="cr-row">
            <Tag tone="ink">All</Tag>
            <Tag>Agents</Tag>
            <Tag>Fine-tuning</Tag>
            <Tag>AI for hardware</Tag>
          </div>
        </div>
        <div className="cr-work-grid">
          <WorkCard i={0} open />
          <WorkCard i={1} />
          <WorkCard i={2} />
        </div>
      </div>
    </Scaled>
  );
}

export function CaseTpl() {
  return (
    <Scaled w={1440} h={900} className="cr-frame">
      <div className="cr-tpl theme-dark cr-tpl-case">
        <Nav active="Work" dark />
        <div className="cr-case-grid">
          <div className="cr-case-main">
            <span className="cr-label">Case study · AI for hardware</span>
            <h1>Seven agents that write and run chip tests</h1>
            <p>
              I built a LangGraph system that plans, writes and runs SystemVerilog/UVM tests for RTL designs, end to end. It grounds every test plan in
              cited passages from the spec sheet, then checks itself by planting bugs.
            </p>
            <Photo label="agent graph diagram" className="cr-case-photo" />
          </div>
          <aside className="cr-case-side">
            <Stat value="10/10" label="planted bugs caught" big />
            <Stat value="100%" label="functional coverage" />
            <Stat value="43" label="cycles to close, 3 iterations" />
            <div className="cr-case-tags">
              {["LangGraph", "SystemVerilog", "UVM", "Verilator", "RAG", "MCP"].map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </Scaled>
  );
}

export function BannerTpl() {
  return (
    <Scaled w={1584} h={396} className="cr-frame">
      <div className="cr-tpl cr-tpl-banner">
        <div className="cr-banner-miura">
          <MiuraSVG w={760} h={520} m={12} n={9} theta={0.95} zoom={1.15} />
        </div>
        <div className="cr-banner-photo" />
        <div className="cr-banner-copy">
          <Wordmark size={64} tone="paper" />
          <p>{LINE}</p>
          <span className="cr-label">{ROLE} · Boston</span>
        </div>
      </div>
    </Scaled>
  );
}

export function OgTpl() {
  return (
    <Scaled w={1200} h={630} className="cr-frame">
      <div className="cr-tpl theme-light cr-tpl-og">
        <div className="cr-og-under">
          <b>44.9%</b>
          <span>pass@1</span>
        </div>
        <StaticFold w={1200} h={630} c={[1200, 0]} p={[740, 340]} fill="#faf8f3">
          <div className="cr-og-in">
            <Wordmark size={74} tone="ink" />
            <h2>Small models that write better Verilog than big ones</h2>
            <span className="cr-label">henil · work · verilog coder</span>
          </div>
        </StaticFold>
      </div>
    </Scaled>
  );
}

export function SlideTpl() {
  return (
    <Scaled w={1920} h={1080} className="cr-frame">
      <div className="cr-tpl cr-tpl-slide">
        <div className="cr-slide-miura">
          <MiuraSVG w={900} h={1000} m={10} n={11} theta={0.85} zoom={1.05} />
        </div>
        <div className="cr-slide-copy">
          <span className="cr-label">Verilog Coder · result</span>
          <b>44.9%</b>
          <p>pass@1 after fine-tuning, up from 17.3%. It beat a 14B base model nine times its size.</p>
        </div>
        <div className="cr-slide-foot">
          <Wordmark size={34} tone="paper" />
          <span>07 / 18</span>
        </div>
      </div>
    </Scaled>
  );
}

export function ResumeTpl() {
  return (
    <Scaled w={1275} h={300} className="cr-frame">
      <div className="cr-tpl theme-light cr-tpl-resume">
        <div className="cr-resume-name">
          <Mark size={96} tone="ink" />
          <div>
            <h1>Henil Gajjar</h1>
            <span>{ROLE} · Boston, MA</span>
          </div>
        </div>
        <div className="cr-resume-contact">
          <span>{CONTACT.email}</span>
          <span>{CONTACT.linkedin}</span>
          <span>{CONTACT.github}</span>
        </div>
        <i className="cr-resume-corner" />
      </div>
    </Scaled>
  );
}

