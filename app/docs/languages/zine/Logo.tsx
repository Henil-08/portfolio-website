"use client";

// The mark. "HENIL GAJJAR" in capitals, every letter cut out by hand from Bricolage Grotesque
// squeezed to 75%: no two sit at the same angle, none of them are allowed to be straightened.
// Brad stands on the foot of the L. Without him it is the secondary; as a rubber stamp it is the
// seal; his head alone is the symbol.

import Brad, { BradHead, type PoseName } from "./Brad";

// Fixed by hand, not random: these are the angles the letters were glued at.
const TURN = [-3.2, 1.8, -1.2, 2.6, -2.2, 1.4, -2.8, 2.2, -1.6, 3, -1.8];
const DROP = [0.02, -0.03, 0.01, -0.02, 0.03, -0.01, 0.02, 0.04, -0.02, 0.01, -0.03];

type Tone = "flare" | "blue" | "news" | "soot";

function Word({ text, tone, offset }: { text: string; tone: Tone; offset: number }) {
  return (
    <span className={`zn-word zn-tone-${tone}`}>
      {Array.from(text).map((ch, i) => (
        <span key={i} className="zn-cut" style={{ rotate: `${TURN[(i + offset) % TURN.length]}deg`, translate: `0 ${DROP[(i + offset) % DROP.length]}em` }}>
          {ch}
        </span>
      ))}
    </span>
  );
}

/** The primary lockup. size is any CSS length for the cap size. */
export function CutName({
  size = "10cqw",
  first = "flare",
  last = "blue",
  brad = true,
  pose = "akimbo",
  line = false,
  className = "",
}: {
  size?: string;
  first?: Tone;
  last?: Tone;
  brad?: boolean;
  pose?: PoseName;
  line?: boolean;
  className?: string;
}) {
  return (
    <div className={`zn-name ${line ? "is-line" : ""} ${className}`} style={{ fontSize: size }} role="img" aria-label="Henil Gajjar">
      <span className="zn-name-row">
        <Word text="HENIL" tone={first} offset={0} />
        {brad ? (
          <span className="zn-name-brad" aria-hidden>
            <Brad pose={pose} view="tq" label="" />
          </span>
        ) : null}
      </span>
      <span className="zn-name-row">
        <Word text="GAJJAR" tone={last} offset={5} />
      </span>
    </div>
  );
}

/** The seal: the name as a rubber stamp, for anything signed off. */
export function SealMark({ ink = "blue", className = "" }: { ink?: "blue" | "flare" | "news"; className?: string }) {
  const c = ink === "blue" ? "var(--zn-press)" : ink === "flare" ? "var(--zn-flare)" : "#f6edd8";
  return (
    <svg viewBox="0 0 260 112" className={`zn-seal ${className}`} role="img" aria-label="Henil Gajjar, rubber stamp">
      <g filter="url(#zn-wear)" fill={c} stroke={c}>
        <rect x="5" y="5" width="250" height="102" rx="4" fill="none" strokeWidth="5" />
        <rect x="14" y="14" width="232" height="84" rx="2" fill="none" strokeWidth="1.6" />
        <text x="130" y="66" textAnchor="middle" className="zn-seal-name" stroke="none">HENIL GAJJAR</text>
        <text x="130" y="88" textAnchor="middle" className="zn-seal-sub" stroke="none">AI/ML ENGINEER · BOSTON</text>
        <path d="M30,32 L230,32" strokeWidth="1.4" />
      </g>
    </svg>
  );
}

/** The symbol and avatar: Brad's head on a torn disc. */
export function Avatar({ bg = "flare", shape = "circle", className = "" }: { bg?: "flare" | "news" | "kraft" | "blue"; shape?: "circle" | "square"; className?: string }) {
  return (
    <div className={`zn-avatar zn-av-${bg} zn-av-${shape} ${className}`}>
      <BradHead face="deadpan" />
    </div>
  );
}
