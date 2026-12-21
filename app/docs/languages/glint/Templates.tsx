"use client";

// Templates: the language applied to real outputs at their real pixel sizes, scaled to fit.
// Each one has a fixed lamp (data-lx / data-ly), so it reads like a photograph of the same object.
import { CASE, EMAIL, LINE, ROLE, STATS, WORK } from "./data";
import { Flare, Hatch, Mark, Scaled, Wordmark } from "./Logo";
import { Arrow, Ask, Button, Nav, Stat, Tag, WorkCard } from "./Parts";

function Frame({ w, h, theme, lx, ly, className, children }: { w: number; h: number; theme: "dark" | "light"; lx: number; ly: number; className: string; children: React.ReactNode }) {
  return (
    <Scaled w={w} h={h} className="gl-frame">
      <div className={`gl-tpl gl-${theme} ${className}`} data-lamp="" data-lx={lx} data-ly={ly} style={{ "--tlx": `${lx * 100}%`, "--tly": `${ly * 100}%` } as React.CSSProperties}>
        <div className="gl-tpl-glow" aria-hidden />
        <div className="gl-grain" aria-hidden />
        {children}
      </div>
    </Scaled>
  );
}

export function HomeTpl() {
  return (
    <Frame w={1440} h={900} theme="dark" lx={0.8} ly={0.02} className="gl-t-home">
      <Nav />
      <div className="gl-t-home-hero">
        <div className="gl-t-home-copy">
          <Tag tone="live">
            {ROLE} · Boston
          </Tag>
          <h1 className="gl-sheen" data-lit="">
            {LINE}
          </h1>
          <p>Agents in production at Waters. Small models that beat big ones. AI that tests chips.</p>
          <div className="gl-row">
            <Button kind="lamp" size="lg" icon={<Arrow />}>
              See the work
            </Button>
            <Button kind="quiet" size="lg">
              Résumé
            </Button>
          </div>
        </div>
        <div className="gl-t-home-obj">
          <div className="gl-t-plinth" data-lit="">
            <Mark size={300} lit />
          </div>
          <Ask compact />
        </div>
      </div>
      <div className="gl-t-home-stats">
        {STATS.slice(0, 4).map((s) => (
          <Stat key={s.label} value={s.value} label={s.label} />
        ))}
      </div>
    </Frame>
  );
}

export function WorkTpl() {
  return (
    <Frame w={1440} h={900} theme="light" lx={0.15} ly={0.0} className="gl-t-work">
      <Nav initial="Work" />
      <div className="gl-t-work-head">
        <div>
          <span className="gl-label">Selected work · 5</span>
          <h2 className="gl-sheen" data-lit="">
            Things I built that work.
          </h2>
        </div>
        <div className="gl-row">
          <Tag tone="lamp">All</Tag>
          <Tag>Agents</Tag>
          <Tag>Fine-tuning</Tag>
          <Tag>AI for hardware</Tag>
        </div>
      </div>
      <div className="gl-t-work-grid">
        {[0, 1, 2].map((i) => (
          <WorkCard key={i} i={i} />
        ))}
      </div>
    </Frame>
  );
}

export function CaseTpl() {
  return (
    <Frame w={1440} h={900} theme="dark" lx={0.1} ly={0.05} className="gl-t-case">
      <Nav />
      <div className="gl-t-case-top">
        <span className="gl-label">Work / AI for hardware</span>
        <h2 className="gl-sheen" data-lit="">
          {CASE.name}
        </h2>
        <p>{CASE.line}</p>
      </div>
      <div className="gl-t-case-metrics">
        {CASE.metrics.map((m, i) => (
          <Stat key={m.label} value={m.value} label={m.label} big={i === 3} />
        ))}
      </div>
      <div className="gl-t-case-body">
        <ol>
          {CASE.points.map((p, i) => (
            <li key={p}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {p}
            </li>
          ))}
        </ol>
        <div className="gl-t-case-fig" data-lit="">
          <Hatch label="agent graph diagram" />
          <div className="gl-row">
            {CASE.stack.map((s) => (
              <Tag key={s}>{s}</Tag>
            ))}
          </div>
        </div>
      </div>
    </Frame>
  );
}

export function BannerTpl() {
  return (
    <Frame w={1584} h={396} theme="dark" lx={0.92} ly={0.0} className="gl-t-banner">
      <div className="gl-t-banner-photo">
        <span>profile photo</span>
      </div>
      <div className="gl-t-banner-copy">
        <Wordmark size={150} lit />
        <p>
          {LINE}
          <span>{ROLE} · Boston</span>
        </p>
      </div>
    </Frame>
  );
}

export function OgTpl() {
  return (
    <Frame w={1200} h={630} theme="dark" lx={0.86} ly={0.04} className="gl-t-og">
      <Mark size={92} lit />
      <h2 className="gl-sheen" data-lit="">
        Small models that write better Verilog than big ones.
      </h2>
      <div className="gl-t-og-foot">
        <Wordmark size={54} />
        <span>
          <b>44.9%</b> pass@1, up from 17.3%
        </span>
      </div>
    </Frame>
  );
}

export function SlideTpl() {
  return (
    <Frame w={1920} h={1080} theme="dark" lx={0.5} ly={-0.05} className="gl-t-slide">
      <span className="gl-label">Verilog Coder · results</span>
      <h2 className="gl-sheen" data-lit="">
        A small model, tuned well, beat a base model nine times its size.
      </h2>
      <div className="gl-t-slide-num">
        <span>17.3%</span>
        <Arrow />
        <b className="gl-sheen" data-lit="">
          44.9%
        </b>
        <em>pass@1 on VerilogEval</em>
      </div>
      <div className="gl-t-slide-foot">
        <Wordmark size={44} />
        <span>19 training runs · 131K modules cleaned</span>
        <span>07</span>
      </div>
    </Frame>
  );
}

export function ResumeTpl() {
  return (
    <Frame w={1275} h={300} theme="light" lx={0.95} ly={-0.1} className="gl-t-resume">
      <div className="gl-t-resume-name">
        <Mark size={84} />
        <div>
          <h2>Henil Gajjar</h2>
          <p>{ROLE} · Boston, MA</p>
        </div>
      </div>
      <div className="gl-t-resume-contact">
        <span>{EMAIL}</span>
        <span>linkedin.com/in/henilgajjar</span>
        <span>github.com/Henil-08</span>
      </div>
      <div className="gl-t-resume-rule">
        <Flare size={34} />
      </div>
      <p className="gl-t-resume-sum">
        {WORK.length} flagship projects · 4+ years in industry · agents, fine-tuning and AI for hardware
      </p>
    </Frame>
  );
}
