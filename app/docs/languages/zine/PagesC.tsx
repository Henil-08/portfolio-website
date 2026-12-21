"use client";

// Pages 17 to 24: components, the path, templates at true size, and the back cover.

import { useState } from "react";
import { Actor, Pen } from "./PagesA";
import Brad from "./Brad";
import { Fit, Mis, Scrap, StampMark, Tape } from "./Paper";
import { Avatar, CutName, SealMark } from "./Logo";
import { EMAIL, PATH, VERIFY, WORK } from "./data";
import { profile } from "@/content/profile";

/* ---------------------------------------------------------------- 17 parts, one */

function StampButton() {
  const [n, setN] = useState(0);
  return (
    <button type="button" className={`zn-stampbtn ${n ? "is-inked" : ""}`} onClick={() => setN((v) => v + 1)}>
      <span className="zn-type">Approve</span>
      {n ? <StampMark key={n} kind="ok" size={70} rot={-12 + (n % 3) * 9} className="zn-stampbtn-mark" /> : null}
    </button>
  );
}

function Toast() {
  const [on, setOn] = useState(1);
  return (
    <div className="zn-toastdemo">
      <button type="button" className="zn-btn is-blue" onClick={() => setOn((v) => v + 1)}>
        Copy email
      </button>
      {on ? (
        <div key={on} className="zn-toast" role="status">
          <Tape style={{ left: "30%", top: "-14%", rotate: "-6deg" }} />
          <span className="zn-type">Copied. It&apos;s on your clipboard, not on the fridge.</span>
        </div>
      ) : null}
    </div>
  );
}

export function Parts1() {
  const [at, setAt] = useState(0);
  const nav = ["Work", "Path", "Writing", "Ask"];
  return (
    <>
      <Pen className="zn-section">components</Pen>
      <Mis as="h2" className="zn-h m">Buttons press like paper.</Mis>
      <div className="zn-btns">
        <button type="button" className="zn-btn">
          See the work
        </button>
        <button type="button" className="zn-btn is-blue">
          Résumé
        </button>
        <StampButton />
        <a className="zn-link zn-body" href={profile.links.github} target="_blank" rel="noreferrer">
          GitHub, in pencil
        </a>
      </div>
      <Pen className="zn-sub">navigation: labels torn off a strip</Pen>
      <nav className="zn-nav" aria-label="Example navigation">
        {nav.map((n, i) => (
          <button key={n} type="button" className={`zn-navitem ${at === i ? "is-on" : ""}`} onClick={() => setAt(i)} style={{ rotate: `${[-2, 1.5, -1, 2][i]}deg` }}>
            <span className="zn-type">{n}</span>
            {at === i ? (
              <svg viewBox="0 0 100 40" className="zn-circle" aria-hidden>
                <path d="M8,22 C8,6 88,2 93,18 C97,34 22,40 10,28 C4,22 20,8 52,7" />
              </svg>
            ) : null}
          </button>
        ))}
      </nav>
      <Pen className="zn-sub">tooltip and toast</Pen>
      <div className="zn-tips">
        <p className="zn-body">
          Pass over <span className="zn-tip" tabIndex={0}>pass@1<span className="zn-tip-label zn-type">first try, no retries</span></span> and a strip of tape explains it.
        </p>
        <Toast />
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- 18 parts, two */

function Ask() {
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const send = () => {
    if (!text.trim()) return;
    setSent(true);
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent("Hello from the zine")}&body=${encodeURIComponent(text)}`;
  };
  return (
    <form
      className="zn-ask"
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <label className="zn-pen zn-ask-label" htmlFor="zn-ask">
        leave him a note
      </label>
      <textarea id="zn-ask" className="zn-type" rows={3} value={text} placeholder="Type here. It goes to his inbox." onChange={(e) => setText(e.target.value)} />
      <button type="submit" className="zn-stampbtn is-send" disabled={!text.trim()}>
        <span className="zn-type">Send</span>
        {sent ? <StampMark kind="date" size={86} rot={-9} className="zn-stampbtn-mark" /> : null}
      </button>
    </form>
  );
}

export function Parts2() {
  const w = WORK[0];
  return (
    <>
      <Pen className="zn-section">a project, a note</Pen>
      <div className="zn-cards">
        <article className="zn-pcard" tabIndex={0}>
          <Scrap seed={181} edges={[true, false, true, false]} amp={1.2} className="zn-pcard-paper">
            <Mis className="zn-pcard-stat">{w.stat}</Mis>
            <h3 className="zn-h s">{w.name}</h3>
            <p className="zn-body">Seven agents that write and run chip tests. Then I planted ten bugs to check them.</p>
            <p className="zn-type zn-pcard-stack">LangGraph · UVM · Verilator · MCP</p>
          </Scrap>
          <Tape style={{ left: "-4%", top: "2%", rotate: "-38deg" }} />
          <Tape style={{ right: "-4%", bottom: "6%", rotate: "-32deg" }} />
        </article>
        <article className="zn-pcard is-small" tabIndex={0}>
          <Scrap seed={182} edges={[false, true, false, true]} amp={1} className="zn-pcard-paper is-blue">
            <Mis className="zn-pcard-stat">{WORK[1].stat}</Mis>
            <h3 className="zn-h s">{WORK[1].name}</h3>
            <p className="zn-body">{WORK[1].what}.</p>
          </Scrap>
          <Tape style={{ left: "34%", top: "-5%", rotate: "4deg" }} />
        </article>
      </div>
      <Ask />
      <div className="zn-ask-brad">
        <Pen>he reads them first</Pen>
        <Actor pose="point" act="listen" label="Brad pointing at the note" />
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- 19 the path */

export function Path() {
  return (
    <>
      <Pen className="zn-section">the path</Pen>
      <Mis as="h2" className="zn-h m">Six stubs.</Mis>
      <ol className="zn-path" data-point>
        {PATH.map((p, i) => (
          <li key={p.y + p.place} className="zn-stub" style={{ marginLeft: `${[0, 10, 4, 14, 6, 12][i]}%`, rotate: `${[-1.4, 1.1, -0.6, 1.6, -1.2, 0.8][i]}deg` }}>
            <span className="zn-stub-y zn-display">{p.y}</span>
            <span className="zn-stub-body">
              <b className="zn-h s">{p.place}</b>
              <span className="zn-body">{p.what}</span>
            </span>
            <span className="zn-stub-tag zn-type">{p.tag}</span>
          </li>
        ))}
      </ol>
      <Pen className="zn-note" style={{ right: "6%", bottom: "3%" }}>torn off one at a time</Pen>
    </>
  );
}

/* ---------------------------------------------------------------- templates */

function HeroTpl() {
  return (
    <div className="zt zt-hero">
      <header className="zt-nav">
        <span className="zt-nav-name">Henil Gajjar</span>
        <span className="zt-nav-links">
          <span className="is-on">Work</span>
          <span>Path</span>
          <span>Writing</span>
          <span>Ask</span>
        </span>
      </header>
      <div className="zt-hero-name">
        <CutName size="200px" />
      </div>
      <div className="zt-hero-copy">
        <p className="zt-serif">{profile.oneLiner}</p>
        <p className="zt-typed">AI/ML Software Engineer at Waters · Boston</p>
      </div>
      <div className="zt-hero-clips">
        {WORK.map((w, i) => (
          <div key={w.name} className={`zt-clip tone-${i % 3}`} style={{ rotate: `${[-3, 2, -1.5, 2.5][i]}deg` }}>
            <b>{w.stat}</b>
            <span>{w.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResumeTpl() {
  return (
    <div className="zt zt-resume">
      <CutName size="54px" brad={false} />
      <div className="zt-resume-right">
        <p className="zt-typed">{profile.role}, {profile.company}</p>
        <p className="zt-typed">{EMAIL} · {profile.location}</p>
        <p className="zt-typed">github.com/Henil-08 · linkedin.com/in/henilgajjar</p>
      </div>
      <i className="zt-resume-rule" />
    </div>
  );
}

function ProjectTpl() {
  return (
    <div className="zt zt-project">
      <header className="zt-nav">
        <span className="zt-nav-name">Henil Gajjar</span>
        <span className="zt-nav-links">
          <span className="is-on">Work</span>
          <span>Path</span>
          <span>Writing</span>
          <span>Ask</span>
        </span>
      </header>
      <div className="zt-project-head">
        <p className="zt-typed">Project · Agents for chip verification</p>
        <h3 className="zt-display zt-mis" data-t="AI IN VERIFICATION">AI IN VERIFICATION</h3>
        <p className="zt-serif">{VERIFY.line}</p>
      </div>
      <div className="zt-project-big">
        <span className="zt-display zt-mis" data-t="10/10">10/10</span>
        <span className="zt-typed">planted bugs caught</span>
      </div>
      <div className="zt-receipt">
        {VERIFY.specs.map(([k, v]) => (
          <p key={k} className="zt-typed">
            <span>{k}</span>
            <i />
            <b>{v}</b>
          </p>
        ))}
      </div>
      <ul className="zt-points">
        {VERIFY.points.map((p) => (
          <li key={p} className="zt-serif">
            {p}
          </li>
        ))}
      </ul>
      <div className="zt-stack">
        {VERIFY.stack.map((s, i) => (
          <span key={s} className="zt-typed" style={{ rotate: `${[-2, 1, -1, 2, -1.5, 1][i]}deg` }}>
            {s}
          </span>
        ))}
      </div>
      <div className="zt-project-brad">
        <Brad pose="point" view="tq" label="Brad pointing at the number" />
      </div>
    </div>
  );
}

function SlideTpl() {
  return (
    <div className="zt zt-slide">
      <p className="zt-typed">AI in Verification · Henil Gajjar</p>
      <h3 className="zt-display zt-mis" data-t="SEVEN AGENTS.">SEVEN AGENTS.</h3>
      <h3 className="zt-display zt-mis is-flare" data-t="TEN PLANTED BUGS.">TEN PLANTED BUGS.</h3>
      <p className="zt-serif">All ten caught, by tests the agents wrote themselves.</p>
      <div className="zt-slide-brad">
        <Brad pose="cheer" view="front" label="Brad cheering" />
      </div>
      <span className="zt-slide-n zt-typed">04</span>
    </div>
  );
}

function OgTpl() {
  return (
    <div className="zt zt-og">
      <CutName size="150px" first="news" last="blue" />
      <p className="zt-typed">AI/ML engineer · Boston · agents that do real work</p>
    </div>
  );
}

function LinkedInTpl() {
  return (
    <div className="zt zt-li">
      <div className="zt-li-strip" />
      <div className="zt-li-name">
        <CutName size="104px" pose="wave" />
      </div>
      <div className="zt-li-side">
        <p className="zt-typed">AI/ML Software Engineer · Waters</p>
        <p className="zt-serif">Agents, evals, fine-tuning, and the boring parts that make them hold up.</p>
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <>
      <Pen className="zn-section">templates, at true size</Pen>
      <figure className="zn-tpl">
        <Fit w={1440} h={900} label="Home hero template">
          <HeroTpl />
        </Fit>
        <figcaption className="zn-type">Home hero · 1440 × 900</figcaption>
      </figure>
      <figure className="zn-tpl">
        <Fit w={816} h={200} label="Résumé header template">
          <ResumeTpl />
        </Fit>
        <figcaption className="zn-type">Résumé header · US letter width</figcaption>
      </figure>
    </>
  );
}

export function ProjectPage() {
  return (
    <>
      <figure className="zn-tpl is-top">
        <Fit w={1440} h={900} label="Project page template">
          <ProjectTpl />
        </Fit>
        <figcaption className="zn-type">Project page · 1440 × 900</figcaption>
      </figure>
      <figure className="zn-tpl">
        <Fit w={1200} h={630} label="Open Graph image template">
          <OgTpl />
        </Fit>
        <figcaption className="zn-type">OG image · 1200 × 630</figcaption>
      </figure>
    </>
  );
}

export function Slide() {
  return (
    <>
      <Pen className="zn-section">for talks and links</Pen>
      <figure className="zn-tpl">
        <Fit w={1920} h={1080} label="Talk slide template">
          <SlideTpl />
        </Fit>
        <figcaption className="zn-type">Talk slide · 1920 × 1080</figcaption>
      </figure>
      <figure className="zn-tpl">
        <Fit w={1584} h={396} label="LinkedIn banner template">
          <LinkedInTpl />
        </Fit>
        <figcaption className="zn-type">LinkedIn banner · 1584 × 396 (his photo sits bottom left, so nothing lives there)</figcaption>
      </figure>
    </>
  );
}

/* ---------------------------------------------------------------- 23 colophon */

export function Colophon() {
  return (
    <>
      <Pen className="zn-section">colophon</Pen>
      <Mis as="h2" className="zn-h m">How this was made.</Mis>
      <dl className="zn-colo zn-type">
        <dt>Type</dt>
        <dd>Bricolage Grotesque, cut. Piazzolla, pressed. Courier Prime, typed. Reenie Beanie, pencilled.</dd>
        <dt>Ink</dt>
        <dd>Flare #FF5B2E and Press Blue #2B3D8F, printed twice, a hair out of register.</dd>
        <dt>Paper</dt>
        <dd>Newsprint, Pool and Butter stocks on a kraft desk.</dd>
        <dt>Motion</dt>
        <dd>Twelve frames a second. Boil on twos.</dd>
        <dt>Cast</dt>
        <dd>Brad, thirteen brads, no glue.</dd>
      </dl>
      <div className="zn-colo-seal">
        <SealMark ink="flare" />
      </div>
      <div className="zn-colo-avs">
        <Avatar bg="blue" />
        <Pen>the avatar, everywhere he has a face</Pen>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- 24 back cover */

export function Back() {
  return (
    <div className="zn-back">
      <Pen className="zn-back-pen">that&apos;s the issue.</Pen>
      <p className="zn-h l zn-back-h">Write to me.</p>
      <a className="zn-back-mail" href={`mailto:${EMAIL}`}>
        {EMAIL}
      </a>
      <ul className="zn-back-links zn-type">
        <li>
          <a href={profile.links.github} target="_blank" rel="noreferrer">GitHub</a>
        </li>
        <li>
          <a href={profile.links.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
        </li>
        <li>
          <a href={profile.links.scholar} target="_blank" rel="noreferrer">Scholar</a>
        </li>
        <li>
          <a href="/docs/languages">All languages</a>
        </li>
      </ul>
      <div className="zn-back-brad">
        <Actor pose="wave" act="wave" face="deadpan" label="Brad, seeing you out" />
      </div>
      <SealMark ink="news" className="zn-back-seal" />
    </div>
  );
}
