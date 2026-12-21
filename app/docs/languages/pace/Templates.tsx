"use client";

// Templates: the system applied to real outputs at real pixel sizes, scaled to fit.
import { Photo, Scaled, Symbol, Wordmark } from "./Logo";
import { Ask, Arrow, Button, Nav, Stat, Tag, WorkCard } from "./Parts";
import { Laps, Ring, SegRing, TimeRing } from "./Rings";
import { CASE, EMAIL, LINE, ROLE, WORK } from "./data";

export function HomeTpl() {
  return (
    <Scaled w={1440} h={900} className="pc-frame">
      <div className="pc-tpl pc-dark pc-tpl-home">
        <Nav />
        <div className="pc-home">
          <div className="pc-home-copy">
            <Tag tone="live">{ROLE} · Boston</Tag>
            <h1 className="pc-d">
              I build AI that works in the <em>real world.</em>
            </h1>
            <p>Agents in production at Waters. Small models that beat big ones. AI that tests chips.</p>
            <div className="pc-row">
              <Button kind="accent" size="lg" arrow>
                See the work
              </Button>
              <Button kind="secondary" size="lg">
                Résumé
              </Button>
            </div>
          </div>
          <div className="pc-home-meters">
            <div className="pc-home-m pc-home-m-big">
              <Ring value={0.449} ghost={0.173} size={300} stroke={20}>
                <b>44.9%</b>
                <span>pass@1</span>
              </Ring>
            </div>
            <div className="pc-home-m">
              <SegRing n={10} k={10} size={150} stroke={12}>
                <b>10/10</b>
              </SegRing>
              <span>planted bugs caught</span>
            </div>
            <div className="pc-home-m">
              <TimeRing from={50} to={11} size={150} stroke={12}>
                <b>11h</b>
                <em>from 50h</em>
              </TimeRing>
              <span>SQL validation, with agents</span>
            </div>
          </div>
        </div>
        <div className="pc-home-foot">
          <Ask compact />
          <span className="pc-home-cue">
            Scroll <Arrow />
          </span>
        </div>
      </div>
    </Scaled>
  );
}

export function WorkTpl() {
  return (
    <Scaled w={1440} h={900} className="pc-frame">
      <div className="pc-tpl pc-dark pc-tpl-work">
        <Nav />
        <div className="pc-work-head">
          <h2 className="pc-d">Work</h2>
          <span className="pc-work-count">05 projects · 2022 — now</span>
          <div className="pc-row">
            <Tag tone="solid">All</Tag>
            <Tag>Agents</Tag>
            <Tag>Fine-tuning</Tag>
            <Tag>AI for hardware</Tag>
          </div>
        </div>
        <div className="pc-work-grid">
          {[0, 1, 2].map((i) => (
            <WorkCard key={i} i={i} />
          ))}
        </div>
        <div className="pc-work-list">
          {[3, 4].map((i) => (
            <div key={i} className="pc-work-row">
              <span>{String(i + 1).padStart(2, "0")}</span>
              <b className="pc-d">{WORK[i].name}</b>
              <em>{WORK[i].line}</em>
              <strong>{WORK[i].value}</strong>
              <Arrow />
            </div>
          ))}
        </div>
      </div>
    </Scaled>
  );
}

export function CaseTpl() {
  return (
    <Scaled w={1440} h={900} className="pc-frame">
      <div className="pc-tpl pc-light pc-tpl-case">
        <Nav />
        <div className="pc-case">
          <div className="pc-case-l">
            <span className="pc-case-crumb">Work / AI for hardware / 01</span>
            <h2 className="pc-d">{CASE.name}</h2>
            <p>{CASE.line}</p>
            <div className="pc-case-specs">
              {CASE.specs.map(([k, v]) => (
                <div key={k}>
                  <b>{v}</b>
                  <span>{k}</span>
                </div>
              ))}
            </div>
            <div className="pc-row pc-wrap">
              {CASE.stack.map((s) => (
                <Tag key={s}>{s}</Tag>
              ))}
            </div>
          </div>
          <div className="pc-case-r">
            <div className="pc-case-hero">
              <SegRing n={10} k={10} size={260} stroke={18}>
                <b>10/10</b>
                <span>planted bugs caught</span>
              </SegRing>
              <p>I planted ten bugs by mutation: stuck-at, inversion, swap, off-by-one. The tests the agents wrote caught all ten.</p>
            </div>
            <Photo label="agent graph diagram" className="pc-case-photo" />
          </div>
        </div>
      </div>
    </Scaled>
  );
}

export function BannerTpl() {
  return (
    <Scaled w={1584} h={396} className="pc-frame">
      <div className="pc-tpl pc-dark pc-tpl-banner">
        <i className="pc-banner-line" />
        <div className="pc-banner-photo">profile photo</div>
        <div className="pc-banner-mark">
          <Wordmark size={210} line={false} />
        </div>
        <div className="pc-banner-meta">
          <span>{ROLE}</span>
          <span>Waters · Boston</span>
        </div>
        <div className="pc-banner-stats">
          <Stat value="50h→11h" label="SQL validation, with agents" accent />
          <Stat value="44.9%" label="pass@1, from 17.3%" />
          <Stat value="10/10" label="planted bugs caught" />
        </div>
      </div>
    </Scaled>
  );
}

export function OgTpl() {
  return (
    <Scaled w={1200} h={630} className="pc-frame">
      <div className="pc-tpl pc-tpl-og">
        <div className="pc-og-top">
          <Symbol size={84} fg="#0a0a0b" line="#0a0a0b" />
          <span>Boston · 2026</span>
        </div>
        <h2 className="pc-d">{LINE}</h2>
        <div className="pc-og-foot">
          <span>Henil Gajjar</span>
          <span>{ROLE}</span>
        </div>
      </div>
    </Scaled>
  );
}

export function ResumeTpl() {
  return (
    <Scaled w={816} h={196} className="pc-frame">
      <div className="pc-tpl pc-light pc-tpl-resume">
        <div className="pc-res-l">
          <Wordmark size={66} text="henil gajjar" />
          <span>{ROLE} · Boston, MA</span>
        </div>
        <div className="pc-res-r">
          <span>{EMAIL}</span>
          <span>linkedin.com/in/henilgajjar</span>
          <span>github.com/Henil-08</span>
        </div>
        <div className="pc-res-rule">
          <span>Experience</span>
        </div>
      </div>
    </Scaled>
  );
}

export function SlideTpl() {
  return (
    <Scaled w={1920} h={1080} className="pc-frame">
      <div className="pc-tpl pc-dark pc-tpl-slide">
        <div className="pc-slide-top">
          <span>Verilog Coder</span>
          <span>04 / 12</span>
        </div>
        <div className="pc-slide-body">
          <Ring value={0.449} ghost={0.173} size={560} stroke={36}>
            <b>44.9%</b>
            <span>pass@1</span>
          </Ring>
          <div className="pc-slide-copy">
            <h2 className="pc-d">A small tuned model beat a base model nine times its size.</h2>
            <p>pass@1 on VerilogEval went from 17.3% to 44.9% after 19 training runs.</p>
          </div>
        </div>
        <div className="pc-slide-foot">
          <Wordmark size={44} />
          <Laps n={4} size={64} stroke={3} />
        </div>
      </div>
    </Scaled>
  );
}

