"use client";

// Templates: the system applied to real outputs at their real pixel sizes, scaled to fit.
import { Lockup, Mark, Photo, Scaled, Wordmark } from "./Logo";
import { Arrow, Ask, Button, Nav, Stat, Tag, WorkCard } from "./Parts";
import { CONTACT, LINE, ROLE, STATS } from "./data";

export function HomeTpl() {
  return (
    <Scaled w={1440} h={900} className="bt-frame">
      <div className="bt-tpl bt-theme-light bt-tpl-home" data-theme="light">
        <Nav />
        <div className="bt-home">
          <div className="bt-home-copy">
            <Tag tone="live">{ROLE} · Boston</Tag>
            <h1 className="bt-pixel">
              I build AI that works in the{" "}
              <span className="bt-home-sel">
                <span>real world.</span>
              </span>
            </h1>
            <p>Agents in production at Waters. Small models fine-tuned to beat big ones. AI that tests chips.</p>
            <div className="bt-row">
              <Button kind="primary" size="lg" icon={<Arrow />}>
                See the work
              </Button>
              <Button kind="secondary" size="lg">
                Résumé
              </Button>
            </div>
          </div>
          <div className="bt-home-side">
            <Mark cell={20} />
            <Ask />
          </div>
        </div>
        <div className="bt-home-stats">
          {STATS.map((s, i) => (
            <Stat key={s.label} value={s.value} label={s.label} big={i === 3} />
          ))}
        </div>
      </div>
    </Scaled>
  );
}

export function WorkTpl() {
  return (
    <Scaled w={1440} h={900} className="bt-frame">
      <div className="bt-tpl bt-theme-light bt-tpl-work" data-theme="light">
        <Nav />
        <div className="bt-work-head">
          <h2 className="bt-pixel">Selected work</h2>
          <div className="bt-row">
            <Tag tone="accent">All</Tag>
            <Tag>Agents</Tag>
            <Tag>Fine-tuning</Tag>
            <Tag>AI for hardware</Tag>
          </div>
        </div>
        <div className="bt-work-grid">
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
    <Scaled w={1440} h={900} className="bt-frame">
      <div className="bt-tpl bt-theme-dark bt-tpl-case" data-theme="dark">
        <Nav />
        <div className="bt-case">
          <div className="bt-case-crumb">Work / AI for hardware</div>
          <h2 className="bt-pixel">AI in Verification</h2>
          <p className="bt-case-line">Seven agents that write and run chip tests, end to end.</p>
          <div className="bt-case-metrics">
            <Stat value="7" label="agents" />
            <Stat value="100%" label="functional coverage" />
            <Stat value="43" label="cycles to close" />
            <Stat value="10/10" label="planted bugs caught" big />
          </div>
          <div className="bt-case-body">
            <Photo label="agent graph diagram" className="bt-case-fig" />
            <div className="bt-case-text">
              <h4>What it does</h4>
              <p>A LangGraph system plans, writes and runs SystemVerilog/UVM tests for an RTL design. It pulls cited passages from the spec sheet to ground the test plan.</p>
              <p>To check the tests themselves, I planted bugs with mutation testing. The agents caught all ten.</p>
              <div className="bt-row">
                <Tag>LangGraph</Tag>
                <Tag>UVM</Tag>
                <Tag>Verilator</Tag>
                <Tag>MCP</Tag>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Scaled>
  );
}

export function BannerTpl() {
  return (
    <Scaled w={1584} h={396} className="bt-frame">
      <div className="bt-tpl bt-theme-light bt-tpl-banner" data-theme="light">
        <span className="bt-banner-photo">profile photo</span>
        <div className="bt-banner-copy">
          <p className="bt-pixel">I build AI that works in the real world.</p>
          <span>
            {ROLE} · Waters · Boston
          </span>
        </div>
        <div className="bt-banner-bit">
          <Mark cell={16} />
        </div>
      </div>
    </Scaled>
  );
}

export function OgTpl() {
  return (
    <Scaled w={1200} h={630} className="bt-frame">
      <div className="bt-tpl bt-theme-light bt-tpl-og" data-theme="light">
        <Lockup cell={5} />
        <div className="bt-og-bit">
          <Mark cell={20} />
        </div>
        <p className="bt-pixel">Small models that write better Verilog than big ones.</p>
        <div className="bt-og-foot">
          <div className="bt-og-num">
            <b className="bt-pixel">44.9%</b>
            <span>pass@1, up from 17.3%</span>
          </div>
          <span className="bt-og-url">github.com/Henil-08/verilog-coder-ft</span>
        </div>
      </div>
    </Scaled>
  );
}

export function SlideTpl() {
  return (
    <Scaled w={1920} h={1080} className="bt-frame">
      <div className="bt-tpl bt-theme-dark bt-tpl-slide" data-theme="dark">
        <div className="bt-slide-top">
          <span>Verilog Coder</span>
          <span>07 / 18</span>
        </div>
        <div className="bt-slide-main">
          <span className="bt-slide-kicker">pass@1 on VerilogEval</span>
          <p className="bt-pixel bt-slide-num">
            <s>17.3%</s> 44.9%
          </p>
          <p className="bt-slide-note">Fine-tuned Qwen2.5-Coder beat a base model nine times its size.</p>
        </div>
        <div className="bt-slide-foot">
          <Lockup cell={4} ink="var(--bt-text)" />
          <span>{CONTACT.github}</span>
        </div>
      </div>
    </Scaled>
  );
}

export function ResumeTpl() {
  return (
    <Scaled w={816} h={150} className="bt-frame">
      <div className="bt-tpl bt-theme-light bt-tpl-resume" data-theme="light">
        <Mark cell={6} />
        <div className="bt-resume-name">
          <b>Henil Gajjar</b>
          <span>{ROLE} · Boston, MA</span>
        </div>
        <div className="bt-resume-contact">
          <span>{CONTACT.email}</span>
          <span>{CONTACT.linkedin}</span>
          <span>{CONTACT.github}</span>
        </div>
        <Wordmark cell={2} className="bt-resume-wm" />
      </div>
    </Scaled>
  );
}

export { LINE };
