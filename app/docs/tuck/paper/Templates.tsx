"use client";

// Templates at their true pixel sizes, scaled down to fit the column. Each is built at 1:1 and
// only the wrapper scales, so type sizes inside are the real ones.
import { CutSheet } from "./Cut";
import { Hood } from "./Marks";
import { Fit, Label, Tape } from "./Paper";
import Puppet from "./Puppet";
import { WORK, profile } from "./data";
import { tornClip } from "./craft";

const T = [
  { id: "home", name: "Home hero", w: 1440, h: 900 },
  { id: "project", name: "Project page", w: 1440, h: 900 },
  { id: "linkedin", name: "LinkedIn banner", w: 1584, h: 396 },
  { id: "og", name: "Open Graph card", w: 1200, h: 630 },
  { id: "slide", name: "Slide", w: 1920, h: 1080 },
  { id: "resume", name: "Résumé header", w: 816, h: 200 },
] as const;

export default function Templates() {
  return (
    <div className="tp-tpls">
      {T.map((t) => (
        <figure key={t.id} className={`tp-tpl tp-tpl-${t.id}`}>
          <Fit w={t.w} h={t.h} label={`${t.name} template, ${t.w} by ${t.h}`}>
            {t.id === "home" ? <Home /> : t.id === "project" ? <Project /> : t.id === "linkedin" ? <LinkedIn /> : t.id === "og" ? <OG /> : t.id === "slide" ? <Slide /> : <Resume />}
          </Fit>
          <figcaption>
            <b>{t.name}</b> {t.w} × {t.h}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function Home() {
  return (
    <div className="tp-t tp-t-home">
      <header className="tp-t-nav">
        <Hood size={56} label="" />
        <span>Work</span>
        <span>Timeline</span>
        <span>Writing</span>
        <span>About</span>
        <span className="tp-t-nav-cta">Ask me</span>
      </header>
      <div className="tp-t-home-sheet">
        <CutSheet lines={["HENIL", "GAJJAR"]} w={1200} h={560} size={262} lengths={[700, 1000]} seed={21} />
        <div className="tp-t-home-tuck">
          <Puppet anim="sit" scale={6} w={30} h={40} fx={12} fy={34} />
        </div>
      </div>
      <p className="tp-t-home-lead">I build AI that does real work. These days that means agents at Waters, in Boston, that take a 50-hour job down to 11.</p>
    </div>
  );
}

function Project() {
  return (
    <div className="tp-t tp-t-project">
      <p className="tp-t-crumb">Work / AI for hardware</p>
      <h3 className="tp-t-title">Verilog Coder</h3>
      <p className="tp-t-tag">Small models that write better Verilog than big ones.</p>
      <div className="tp-t-proj-grid">
        <div className="tp-t-metric" style={{ clipPath: tornClip(41, [false, false, true, false], 1.2) }}>
          <b>17.3→44.9%</b>
          <span>pass@1 on VerilogEval, beating a 9x larger base model</span>
        </div>
        <ul className="tp-t-points">
          <li>19 LoRA, QLoRA and full fine-tuning runs on Qwen2.5-Coder, 1.5B to 7B.</li>
          <li>131K OpenRTLSet modules cleaned; 54K fuzzer rows removed.</li>
          <li>4-bit quantization: 3.5x faster decode.</li>
        </ul>
      </div>
      <div className="tp-t-proj-tuck">
        <Puppet anim="sit" scale={4.4} w={30} h={42} fx={12} fy={36} />
      </div>
    </div>
  );
}

function LinkedIn() {
  return (
    <div className="tp-t tp-t-li">
      <div className="tp-t-li-strip" style={{ clipPath: tornClip(51, [true, false, true, false], 2.2, 40) }}>
        <Hood size={120} tone="color" label="" />
        <div>
          <b>AI/ML Software Engineer</b>
          <span>Agents that do real work · Waters · Boston</span>
        </div>
      </div>
      <div className="tp-t-li-tuck">
        <Puppet anim="walk" scale={3.8} w={30} h={42} fx={15} fy={38} />
      </div>
      <Tape style={{ left: 500, top: 136, width: 110, height: 32, rotate: "-9deg" }} />
    </div>
  );
}

function OG() {
  return (
    <div className="tp-t tp-t-og">
      <Hood size={300} rough label="" />
      <div>
        <h3>Henil Gajjar</h3>
        <p>AI/ML Software Engineer at Waters. Agents, evals, fine-tuning.</p>
        <Label tone="carbon">4+ YEARS · BOSTON</Label>
      </div>
    </div>
  );
}

function Slide() {
  const w = WORK[4];
  return (
    <div className="tp-t tp-t-slide">
      <p className="tp-t-slide-k">Agents at Waters</p>
      <b className="tp-t-slide-big" data-t={w.value}>
        {w.value}
      </b>
      <p className="tp-t-slide-u">of SQL updates and validation, inside a 96-hour migration window.</p>
      <div className="tp-t-slide-tuck">
        <Puppet anim="sit" scale={6.5} w={30} h={42} fx={12} fy={36} />
      </div>
      <Hood size={64} className="tp-t-slide-mark" label="" />
    </div>
  );
}

function Resume() {
  return (
    <div className="tp-t tp-t-resume">
      <Hood size={92} label="" />
      <div>
        <h3>Henil Gajjar</h3>
        <p>AI/ML Software Engineer · Waters Corporation · Boston, MA</p>
      </div>
      <p className="tp-t-resume-c">{profile.email}</p>
    </div>
  );
}
