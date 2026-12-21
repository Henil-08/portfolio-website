"use client";

// Templates: the language applied to real outputs at their real pixel sizes, scaled to fit.
// Each one is set in a different mood, so the four lights are seen doing real work.
import { AppIcon, Halo, Lockup, Photo, Scaled, Wordmark } from "./Logo";
import { Ask, Arrow, Button, Nav, Stat, Tag, WorkCard } from "./Parts";
import { MOOD, paletteOf, stillAura, type MoodId } from "./aura";
import { EMAIL, LINE, LINKS, NAME, ROLE, STATS } from "./data";

function Light({ mood, seed = 0, children, className }: { mood: MoodId; seed?: number; children?: React.ReactNode; className?: string }) {
  return (
    <div className={`au-still ${className ?? ""}`} style={{ background: stillAura(paletteOf(mood), seed), color: MOOD[mood].on }}>
      <span className="au-grain" aria-hidden />
      {children}
    </div>
  );
}

const HOURS: Record<MoodId, number> = { morning: 7.5, day: 13, evening: 19, night: 23.4 };

export function HomeTpl() {
  const p = paletteOf("night");
  return (
    <Scaled w={1440} h={900} className="au-frame">
      <div className="au-tpl theme-dark">
        <Light mood="night" seed={1} className="tpl-home">
          <Nav hour={HOURS.night} palette={p} tone="light" />
          <div className="home-mark">
            <Halo size={360} tone="light" palette={p} glow lean={40} />
          </div>
          <div className="home-copy">
            <Tag tone="live">
              {ROLE} · Boston
            </Tag>
            <h1>
              I build AI that works in <em>the real world.</em>
            </h1>
            <div className="au-row">
              <Button kind="light" size="lg" icon={<Arrow />}>
                See the work
              </Button>
              <Button kind="ghost" size="lg">
                Résumé
              </Button>
            </div>
          </div>
          <div className="home-foot">
            {STATS.slice(0, 3).map((s) => (
              <Stat key={s.label} value={s.value} label={s.label} />
            ))}
            <Ask />
          </div>
        </Light>
      </div>
    </Scaled>
  );
}

export function WorkTpl() {
  const p = paletteOf("day");
  return (
    <Scaled w={1440} h={900} className="au-frame">
      <div className="au-tpl theme-light tpl-work">
        <Nav hour={HOURS.day} palette={p} />
        <div className="work-head">
          <div>
            <h2>Work</h2>
            <p>
              Four things I built and <em>still think about.</em>
            </p>
          </div>
          <div className="au-row">
            <Tag tone="light">All</Tag>
            <Tag>Agents</Tag>
            <Tag>Fine-tuning</Tag>
            <Tag>AI for hardware</Tag>
          </div>
        </div>
        <div className="work-grid">
          {[0, 1, 2, 3].map((i) => (
            <WorkCard key={i} i={i} live={false} />
          ))}
        </div>
      </div>
    </Scaled>
  );
}

export function CaseTpl() {
  const p = paletteOf("evening");
  return (
    <Scaled w={1440} h={900} className="au-frame">
      <div className="au-tpl theme-dark tpl-case">
        <Nav hour={HOURS.evening} palette={p} />
        <div className="case-grid">
          <div className="case-copy">
            <span className="case-crumb">Work / AI for hardware</span>
            <h2>AI in Verification</h2>
            <p className="case-voice">Seven agents that write and run chip tests.</p>
            <p className="case-body">
              A LangGraph system that plans, writes and runs SystemVerilog/UVM tests for RTL designs, end to end. Test plans are grounded in cited passages from the spec sheet. The whole toolchain is an MCP server, so any AI client can verify RTL directly.
            </p>
            <div className="au-row">
              {["LangGraph", "SystemVerilog", "UVM", "Verilator", "MCP"].map((t) => (
                <Tag key={t}>{t}</Tag>
              ))}
            </div>
          </div>
          <div className="case-visual">
            <Light mood="evening" seed={2} className="case-light">
              <Photo label="agent graph" className="case-photo" />
            </Light>
          </div>
        </div>
        <div className="case-metrics">
          <Stat value="7" label="agents" />
          <Stat value="100%" label="functional coverage" />
          <Stat value="43" label="cycles to close" />
          <Stat value="10/10" label="planted bugs caught" big />
        </div>
      </div>
    </Scaled>
  );
}

export function BannerTpl() {
  const p = paletteOf("evening");
  return (
    <Scaled w={1584} h={396} className="au-frame">
      <Light mood="evening" seed={3} className="tpl-banner">
        <span className="banner-photo" />
        <div className="banner-copy">
          <p>
            I build AI that works in <em>the real world.</em>
          </p>
          <span>
            {ROLE} · Boston · {LINKS.github}
          </span>
        </div>
        <div className="banner-mark">
          <Halo size={250} tone="light" palette={p} glow lean={130} />
        </div>
      </Light>
    </Scaled>
  );
}

export function OgTpl() {
  const p = paletteOf("morning");
  return (
    <Scaled w={1200} h={630} className="au-frame">
      <Light mood="morning" seed={0} className="tpl-og">
        <Lockup size={44} />
        <div className="og-copy">
          <h2>{NAME}</h2>
          <p>
            {LINE.replace("the real world.", "")}
            <em>the real world.</em>
          </p>
        </div>
        <div className="og-foot">
          <span>{ROLE}</span>
          <span>{LINKS.github}</span>
        </div>
        <div className="og-mark">
          <Halo size={420} tone="light" palette={p} glow lean={60} />
        </div>
      </Light>
    </Scaled>
  );
}

export function SlideTpl() {
  return (
    <Scaled w={1920} h={1080} className="au-frame">
      <Light mood="night" seed={2} className="tpl-slide">
        <div className="slide-top">
          <Lockup size={36} />
          <span>Verilog Coder · 07 / 18</span>
        </div>
        <p className="slide-kicker">pass@1 on VerilogEval</p>
        <div className="slide-num">
          <span>17.3%</span>
          <Arrow />
          <b>44.9%</b>
        </div>
        <p className="slide-voice">Small models that write better Verilog than big ones.</p>
      </Light>
    </Scaled>
  );
}

export function ResumeTpl() {
  return (
    <Scaled w={1224} h={208} className="au-frame">
      <div className="au-tpl theme-light tpl-resume">
        <span className="resume-light" style={{ background: `linear-gradient(90deg, ${MOOD.morning.stops[0]}, ${MOOD.day.stops[0]}, ${MOOD.evening.stops[0]}, ${MOOD.night.stops[0]})` }} />
        <div className="resume-id">
          <Halo size={58} />
          <div>
            <h2>{NAME}</h2>
            <p>{ROLE} · Boston, MA</p>
          </div>
        </div>
        <div className="resume-links">
          <span>{EMAIL}</span>
          <span>{LINKS.linkedin}</span>
          <span>{LINKS.github}</span>
          <span>{LINKS.hf}</span>
        </div>
      </div>
    </Scaled>
  );
}

export function IconRow() {
  return (
    <div className="au-row au-end">
      {(["morning", "day", "evening", "night"] as MoodId[]).map((m) => (
        <AppIcon key={m} size={88} palette={paletteOf(m)} />
      ))}
    </div>
  );
}

export { Wordmark };
