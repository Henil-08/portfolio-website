"use client";

// Templates: the system applied to real outputs at their real pixel sizes, scaled to fit.
import { Lockup, Mark, Photo, Scaled, Wordmark } from "./Logo";
import { Ask, Arrow, Button, Nav, Stat, Tag, WorkCard } from "./Parts";
import { Circled, Fn, Note, Under } from "./Pencil";
import { CONTACT, ROLE, STATS } from "./data";

export function HomeTpl() {
  return (
    <Scaled w={1440} h={900} className="frame">
      <div className="tpl theme-light tpl-home">
        <Nav active="" />
        <div className="home">
          <div className="home-copy">
            <span className="label">{ROLE} · Boston</span>
            <h1>
              I build AI that works in the <Under seed={14} delay={300}>real world.</Under>
            </h1>
            <p>Agents in production at Waters. Fine-tuned models. AI that tests chips.</p>
            <div className="row">
              <Button kind="primary" size="lg" icon={<Arrow />}>
                See the work
              </Button>
              <Button kind="link" size="lg">
                Résumé
              </Button>
            </div>
            <Ask />
          </div>
          <aside className="home-margin">
            {STATS.map((s, i) => (
              <Stat key={s.label} n={i + 1} value={s.value} label={s.label} mark={i === 2} fn={s.src ? i : undefined} />
            ))}
            <Note arrow="up" seed={19} delay={900} className="home-note">
              sources at the foot
            </Note>
          </aside>
        </div>
        <ol className="home-fns">
          {STATS.filter((s) => s.src).map((s, i) => (
            <li key={s.label}>
              <sup>{i + 1}</sup> {s.src}
            </li>
          ))}
        </ol>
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
            <span className="label">Selected work</span>
            <h2>Results you can check.</h2>
          </div>
          <div className="row">
            <Tag tone="key">All</Tag>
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
        <div className="case">
          <aside className="case-margin">
            <span className="label">Case 01</span>
            <span className="label">AI for hardware</span>
            <Note arrow="right" seed={51} delay={600} className="case-n1">
              cites the spec
            </Note>
          </aside>
          <div className="case-main">
            <h2 className="case-title">AI in Verification</h2>
            <p className="case-line">Seven agents that write and run chip tests.</p>
            <div className="case-metrics">
              <Stat n={1} value="7" label="agents" />
              <Stat n={2} value="100%" label="functional coverage" />
              <Stat n={3} value="43" label="cycles to close" />
              <Stat n={4} value="10/10" label="planted bugs caught" mark fn={1} />
            </div>
            <div className="case-body">
              <ul>
                <li>A 7-agent LangGraph system that plans, writes and runs SystemVerilog/UVM tests.</li>
                <li>
                  Hybrid RAG over the spec sheets, so <Under seed={52} delay={500}>every test plan cites its source.</Under>
                </li>
                <li>The whole toolchain as an MCP server, usable from Claude Code.</li>
              </ul>
              <Photo label="system diagram" className="case-photo" />
            </div>
            <div className="case-foot">
              <span>
                <sup>1</sup> Mutation testing: stuck-at, inversion, swap, off-by-one.
              </span>
              <div className="row">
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
    <Scaled w={1584} h={396} className="frame">
      <div className="tpl theme-light tpl-banner">
        <span className="photo-safe" />
        <div className="banner-copy">
          <Wordmark size={104} />
          <div className="banner-line">{ROLE}</div>
          <div className="banner-sub">
            Agents, fine-tuning and <Under seed={61} delay={400}>AI for chip verification</Under>
          </div>
        </div>
        <div className="banner-mark">
          <Mark size={250} seed={62} />
        </div>
        <span className="banner-margin" />
      </div>
    </Scaled>
  );
}

export function ResumeTpl() {
  return (
    <Scaled w={816} h={150} className="frame">
      <div className="tpl theme-light tpl-resume">
        <Mark size={78} seed={71} />
        <div className="resume-id">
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
        <div className="og-top">
          <Lockup size={30} />
          <span className="label">Case 01 · AI for hardware</span>
        </div>
        <div className="og-title">AI in Verification</div>
        <div className="og-num">
          <b>
            <Circled seed={81} delay={200}>
              10/10
            </Circled>
          </b>
          <Note arrow="left" seed={82} delay={800}>
            planted bugs, all caught
          </Note>
        </div>
        <div className="og-foot">
          <span>Seven agents that write and run chip tests</span>
          <span>github.com/Henil-08</span>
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
          17.3% <span>→</span>{" "}
          <b>
            <Circled seed={91} delay={300}>
              44.9%
            </Circled>
            <Fn n={1} />
          </b>
        </div>
        <Note arrow="up" seed={92} delay={1000} className="slide-note">
          beat a 9× larger base model
        </Note>
        <div className="slide-foot">
          <span>
            <sup>1</sup> pass@1 on VerilogEval · 19 training runs · 131K modules cleaned
          </span>
          <Lockup size={34} />
        </div>
      </div>
    </Scaled>
  );
}
