"use client";

import { Frame, Mark } from "./Bits";
import { EMAIL } from "./data";
import MoxView from "./MoxView";
import Signature from "./Signature";

export default function Templates() {
  return (
    <section className="oc-out" id="out">
      <h2 className="oc-big">
        Out in the world<span className="oc-flush">.</span>
      </h2>
      <p className="oc-lede">Every one is live and at its true size, scaled down to fit here.</p>

      <div className="oc-frames">
        <div className="oc-frames-wide">
          <Frame w={1440} h={900} label="Home">
            <div className="tp tp-home">
              <div className="tp-bar">
                <Mark className="tp-bar-mark" />
                <span>Work</span>
                <span>About</span>
                <span>Writing</span>
                <span className="tp-bar-hi">Say hello</span>
              </div>
              <Signature className="tp-home-sig" color="#F2E6D8" weight={5.4} />
              <p className="tp-home-line">AI/ML engineer at Waters, in Boston. I make models useful by giving them the right context and the right tools.</p>
              <div className="tp-home-btns">
                <span className="oc-btn oc-btn-primary">
                  <i className="oc-sucker" aria-hidden="true" /> See the work
                </span>
                <span className="oc-btn">Say hello</span>
              </div>
              <div className="tp-home-mox">
                <MoxView script="hello" mood="pleased" size={0.17} at={[0.5, 0.42]} seed={70} />
              </div>
              <p className="tp-home-say">Henil&rsquo;s out. I&rsquo;m Mox. I&rsquo;ll show you around.</p>
            </div>
          </Frame>
        </div>

        <div className="oc-frames-wide">
          <Frame w={1440} h={900} label="Project page">
            <div className="tp tp-proj">
              <p className="tp-proj-back">← All work</p>
              <h4 className="tp-proj-title">AI in Verification</h4>
              <p className="tp-proj-tag">Seven agents that write and run chip tests.</p>
              <div className="tp-proj-num">
                10/10 <small>planted bugs caught</small>
              </div>
              <dl className="tp-proj-specs">
                <div>
                  <dt>Agents</dt>
                  <dd>7</dd>
                </div>
                <div>
                  <dt>Functional coverage</dt>
                  <dd>100%</dd>
                </div>
                <div>
                  <dt>Cycles to close</dt>
                  <dd>43</dd>
                </div>
                <div>
                  <dt>Iterations</dt>
                  <dd>3</dd>
                </div>
              </dl>
              <p className="tp-proj-body">
                A 7-agent LangGraph system that plans, writes and runs SystemVerilog/UVM tests for RTL designs. It pulls cited passages from the spec sheet to ground the test plan, then proves itself with mutation testing.
              </p>
              <p className="tp-proj-stack">LangGraph · SystemVerilog · UVM · Verilator · RAG · MCP</p>
              <div className="tp-proj-mox">
                <MoxView script="examineJar" mood="focused" size={0.16} at={[0.42, 0.42]} seed={71} />
              </div>
            </div>
          </Frame>
        </div>

        <div className="oc-frames-wide">
          <Frame w={1584} h={396} label="LinkedIn banner">
            <div className="tp tp-li">
              <Signature className="tp-li-sig" color="#F2E6D8" weight={5.6} />
              <p className="tp-li-line">
                AI/ML Software Engineer at Waters
                <br />
                Agents, fine-tuning, and the boring parts that make them hold up.
              </p>
              <div className="tp-li-mox">
                <MoxView script="hold5" mood="calm" size={0.17} at={[0.5, 0.42]} seed={72} />
              </div>
            </div>
          </Frame>
        </div>

        <Frame w={1200} h={630} label="Link preview (OG)">
          <div className="tp tp-og">
            <Signature className="tp-og-sig" color="#2B0D2C" weight={6} />
            <p className="tp-og-line">AI/ML engineer. Boston.</p>
            <div className="tp-og-mox">
              <MoxView script="peek" mood="smug" size={0.3} at={[0.5, 0.8]} seed={73} />
            </div>
          </div>
        </Frame>

        <Frame w={816} h={240} label="Résumé header">
          <div className="tp tp-cv">
            <Signature className="tp-cv-sig" color="#3B2318" weight={6} />
            <div className="tp-cv-meta">
              <p>AI/ML Software Engineer, Waters Corporation</p>
              <p>Boston, MA · {EMAIL}</p>
              <p>github.com/Henil-08 · linkedin.com/in/henilgajjar</p>
            </div>
            <Mark className="tp-cv-mark" color="#B23A2E" sucker="rgba(242,230,216,0.7)" />
          </div>
        </Frame>

        <div className="oc-frames-wide">
          <Frame w={1920} h={1080} label="Talk slide">
            <div className="tp tp-slide">
              <p className="tp-slide-q">A model is only as good as the context and tools you give it.</p>
              <div className="tp-slide-mox">
                <MoxView script="think" mood="focused" size={0.17} at={[0.45, 0.4]} seed={74} />
              </div>
              <div className="tp-slide-foot">
                <Signature className="tp-slide-sig" color="#F2E6D8" weight={7} />
                <span>07</span>
              </div>
            </div>
          </Frame>
        </div>
      </div>
    </section>
  );
}
