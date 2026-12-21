"use client";

// Pages 0 to 8: the cover, the idea, and everything about Brad.

import { useRef, type ReactNode } from "react";
import Brad, { BradHead, type ActionName, type BradApi, type FaceName, type PoseName } from "./Brad";
import { Arrow, Mis, Scrap, StampMark, Tape } from "./Paper";
import { CutName } from "./Logo";
import { DOES, LINES, NEVER, QUIRKS, TRAITS } from "./data";

export function Pen({ children, className = "", style }: { children: ReactNode; className?: string; style?: React.CSSProperties }) {
  return (
    <span className={`zn-pen ${className}`} style={style}>
      {children}
    </span>
  );
}

/** A live Brad you can click to make him do the thing. */
export function Actor({ pose, act, face, view = "tq", className = "", grab = false, sil = false, label }: { pose: PoseName; act?: ActionName; face?: FaceName; view?: "front" | "tq" | "side"; className?: string; grab?: boolean; sil?: boolean; label?: string }) {
  const api = useRef<BradApi>(null);
  return (
    <div className={`zn-actor ${className}`} data-nostamp>
      <Brad api={api} pose={pose} face={face} view={view} grab={grab} sil={sil} label={label} onPoke={() => act && api.current?.play(act)} />
    </div>
  );
}

/* ---------------------------------------------------------------- 0 cover */

export function Cover() {
  return (
    <div className="zn-cover">
      <p className="zn-cover-top zn-type">Issue 1. Cut, pinned and printed in two inks.</p>
      <CutName size="19cqw" first="news" last="news" brad={false} className="zn-cover-name" />
      <Scrap seed={4} className="zn-cover-strip" edges={[true, false, true, false]} rot={-2.4}>
        <p className="zn-h s">An identity for an engineer who builds AI that works in the real world.</p>
      </Scrap>
      <div className="zn-cover-sticker" data-nostamp>
        <span>Contains</span>
        <b>1 hare</b>
        <span>do not feed</span>
      </div>
      <p className="zn-cover-foot zn-type">AI/ML Software Engineer · Waters · Boston</p>
      <Pen className="zn-cover-pen">turn the corner →</Pen>
    </div>
  );
}

/* ---------------------------------------------------------------- 1 idea */

export function Idea() {
  return (
    <>
      <Pen className="zn-section">the idea</Pen>
      <Mis as="h2" className="zn-h xl zn-idea-h">Show the seams.</Mis>
      <div className="zn-cols">
        <p className="zn-body zn-drop">
          Most of what I build is invisible. Agents handing work to other agents, evals, the context a model reads before it answers. You never see any of it, only whether it worked.
        </p>
        <p className="zn-body">
          So the identity goes the other way. Paper you could pick up, cut with scissors, held with tape and brass pins, printed in two inks that never quite line up. Every cut shows. Nothing is perfectly straight, and that is on purpose.
        </p>
      </div>
      <Scrap seed={12} className="zn-rules" edges={[true, true, true, true]} amp={1}>
        <ol className="zn-type">
          <li><b>1.</b> Everything is a piece of something. Nothing is drawn if it can be cut.</li>
          <li><b>2.</b> Two inks, printed twice. Black is just both of them.</li>
          <li><b>3.</b> It moves on twelves. Still, still, snap.</li>
        </ol>
        <Tape style={{ left: "-3%", top: "-8%", rotate: "-24deg" }} />
      </Scrap>
      <Pen className="zn-note" style={{ right: "8%", bottom: "6%", rotate: "-4deg" }}>if it looks generated, cut it again.</Pen>
    </>
  );
}

/* ---------------------------------------------------------------- 2 meet Brad */

export function Meet() {
  return (
    <>
      <Pen className="zn-section">the character</Pen>
      <Mis as="h2" className="zn-h l">This is Brad.</Mis>
      <p className="zn-body zn-narrow">
        A hare. Not a bunny. He is held together by thirteen brass split pins, which stationers call brads, so the name was never really up for debate.
      </p>
      <div className="zn-meet" data-point>
        <Actor pose="akimbo" act="wave" view="front" grab className="zn-meet-brad" label="Brad, front view. Click him, or pull a piece off." />
        <Pen className="zn-call" style={{ left: "1%", top: "6%" }}>soot tips</Pen>
        <Arrow className="zn-call-arrow" style={{ left: "12%", top: "11%", width: "18%" }} d="M4,8 C30,6 60,10 94,26" head="M82,26 L94,26 L88,15" />
        <Pen className="zn-call" style={{ right: "0%", top: "34%" }}>brass split pin</Pen>
        <Arrow className="zn-call-arrow" style={{ right: "17%", top: "38%", width: "15%", scale: "-1 1" }} d="M4,8 C30,6 60,12 94,28" head="M82,28 L94,28 L88,16" />
        <Pen className="zn-call" style={{ left: "0%", top: "74%" }}>torn newsprint,<br />his fur</Pen>
        <Pen className="zn-call" style={{ right: "2%", top: "14%" }}>pencil whiskers</Pen>
      </div>
      <Pen className="zn-note" style={{ right: "6%", bottom: "9%", maxWidth: "26%", rotate: "-6deg" }}>go on, pull an ear. he&apos;ll cope.</Pen>
    </>
  );
}

/* ---------------------------------------------------------------- 3 bio */

export function Bio() {
  return (
    <>
      <Pen className="zn-section">who he is</Pen>
      <Mis as="h2" className="zn-h l">Five things about Brad.</Mis>
      <ul className="zn-traits">
        {TRAITS.map(([a, b], i) => (
          <Scrap as="li" key={a} seed={30 + i} edges={[false, true, false, true]} amp={1.1}>
            <b className="zn-h s">{a}</b> <span className="zn-body">{b}</span>
          </Scrap>
        ))}
      </ul>
      <div className="zn-quirks">
        <Pen className="zn-quirks-h">quirks</Pen>
        <ul className="zn-type">
          {QUIRKS.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      </div>
      <div className="zn-bio-head" data-nostamp>
        <BradHead face="smug" label="Brad, looking pleased with himself" />
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- 4 rules + voice */

export function Rules() {
  return (
    <>
      <Pen className="zn-section">how he behaves</Pen>
      <div className="zn-dn">
        <div>
          <Mis as="h3" className="zn-h m">He does</Mis>
          <ul className="zn-body zn-list">
            {DOES.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <StampMark kind="ok" size={64} rot={-8} className="zn-dn-stamp" />
        </div>
        <div>
          <Mis as="h3" className="zn-h m">He never</Mis>
          <ul className="zn-body zn-list is-never">
            {NEVER.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="zn-rules-brad">
        <Actor pose="fold" act="shrug" label="Brad, arms folded" />
        <Pen>arms folded is his resting state</Pen>
      </div>
      <Scrap seed={44} className="zn-voice" edges={[true, false, true, false]} rot={1.2}>
        <Pen className="zn-voice-h">in his own words</Pen>
        <ul className="zn-type">
          {LINES.map((l) => (
            <li key={l}>&ldquo;{l}&rdquo;</li>
          ))}
        </ul>
      </Scrap>
    </>
  );
}

/* ---------------------------------------------------------------- 5 model sheet */

export function Sheet() {
  return (
    <>
      <Pen className="zn-section">model sheet</Pen>
      <Mis as="h2" className="zn-h l">Turnaround.</Mis>
      <div className="zn-sheet" data-point>
        <div className="zn-guides" aria-hidden>
          <i style={{ top: "4%" }}><Pen>ear tips</Pen></i>
          <i style={{ top: "37%" }}><Pen>crown</Pen></i>
          <i style={{ top: "58%" }}><Pen>shoulder</Pen></i>
          <i style={{ top: "84%" }}><Pen>hip</Pen></i>
          <i style={{ top: "99%" }}><Pen>ground</Pen></i>
        </div>
        {(
          [
            ["front", "front"],
            ["tq", "three-quarter"],
            ["side", "side"],
          ] as const
        ).map(([v, l]) => (
          <figure key={v}>
            <Actor pose="stand" act="listen" view={v} label={`Brad, ${l} view`} />
            <figcaption className="zn-type">{l}</figcaption>
          </figure>
        ))}
      </div>
      <p className="zn-body zn-sheet-note">
        Cut-out animation never cheats a turn. Each view is a different set of pieces, cut once and swapped in, the way it&apos;s done under a rostrum camera. Ears stay the same length in every view; that&apos;s how you know it&apos;s him.
      </p>
      <Scrap seed={61} className="zn-build" edges={[true, true, true, true]} amp={0.8}>
        <Pen className="zn-build-h">how he&apos;s built</Pen>
        <dl className="zn-type">
          <dt>Pieces</dt>
          <dd>Coat, head, two haunches, two feet, four arm pieces, four ear pieces. Fourteen, plus fur.</dd>
          <dt>Pins</dt>
          <dd>Thirteen. One is under his chin and you will never see it.</dd>
          <dt>Lines</dt>
          <dd>Only the whiskers. Everything else is an edge.</dd>
          <dt>Light</dt>
          <dd>Top left. The far side of each piece gets halftone.</dd>
        </dl>
      </Scrap>
    </>
  );
}

/* ---------------------------------------------------------------- 6 silhouette + construction */

export function Silhouette() {
  return (
    <>
      <Pen className="zn-section">silhouette test</Pen>
      <Mis as="h2" className="zn-h m">Black him out. Still Brad.</Mis>
      <div className="zn-sils">
        {(["wave", "point", "hop", "sleep"] as const).map((p) => (
          <Actor key={p} pose={p} sil label={`Brad's silhouette, ${p}`} />
        ))}
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- 7 faces */

const FACE_LIST: [FaceName, string][] = [
  ["deadpan", "resting"],
  ["pleased", "pleased"],
  ["smug", "told you"],
  ["surprised", "oh"],
  ["focused", "reading"],
  ["annoyed", "really"],
  ["worried", "hm"],
  ["laughing", "fine, that's funny"],
  ["asleep", "asleep"],
];

export function Faces() {
  return (
    <>
      <Pen className="zn-section">expressions</Pen>
      <Mis as="h2" className="zn-h m">Nine faces.</Mis>
      <div className="zn-faces">
        {FACE_LIST.map(([f, l], i) => (
          <Scrap as="figure" key={f} seed={70 + i} edges={[true, true, true, true]} amp={0.9}>
            <BradHead face={f} label={`Brad, ${l}`} />
            <figcaption className="zn-type">{l}</figcaption>
          </Scrap>
        ))}
      </div>
      <Pen className="zn-note" style={{ right: "7%", bottom: "4.5%" }}>the ears do half the acting</Pen>
    </>
  );
}

/* ---------------------------------------------------------------- 8 poses */

const POSE_LIST: [PoseName, ActionName, string][] = [
  ["wave", "wave", "hello"],
  ["point", "point", "over there"],
  ["shrug", "shrug", "no idea"],
  ["think", "think", "thinking"],
  ["hop", "hop", "off he goes"],
  ["loaf", "groom", "off duty"],
];

export function Poses() {
  return (
    <>
      <Pen className="zn-section">poses and actions</Pen>
      <Mis as="h2" className="zn-h m">Click one. He&apos;ll do it.</Mis>
      <div className="zn-poses">
        {POSE_LIST.map(([p, a, l]) => (
          <figure key={p}>
            <Actor pose={p} act={a} label={`Brad, ${l}. Click to play.`} />
            <figcaption className="zn-type">{l}</figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
