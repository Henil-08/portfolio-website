"use client";

// Gir, the lion cub. Named after the Gir forest in Gujarat. Built from circles: a scalloped mane,
// a round head, two round ears, a two-pad muzzle, a soft nose and two dot eyes. On the site Gir is
// the face of the agent that answers questions about my work, so the moods are agent states:
// idle, focus (listening), think (working), happy (done), surprised, sleep.
// Gir watches the pointer, blinks, twitches an ear now and then and hops when clicked.
import { useEffect, useRef, useState } from "react";

export type Mood = "idle" | "focus" | "think" | "happy" | "surprised" | "sleep";

export const GIR = {
  mane: "#c8711a",
  maneDeep: "#a65a12",
  fur: "#ffb23f",
  furDeep: "#f29a1f",
  ear: "#ffe2ad",
  muzzle: "#fff3dc",
  ink: "#2b1d14",
  blush: "#f2542d",
};

/** A ring of round bumps: the mane, and the rosette stickers. */
export function scallop(cx: number, cy: number, R: number, n: number, bump: number) {
  let d = "";
  for (let i = 0; i <= n; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const x = (cx + R * Math.cos(a)).toFixed(2);
    const y = (cy + R * Math.sin(a)).toFixed(2);
    d += i === 0 ? `M${x} ${y}` : `A${bump} ${bump} 0 0 1 ${x} ${y}`;
  }
  return d + "Z";
}

const MANE = scallop(80, 86, 50, 12, 14);
const EYES = [65, 95];
const EY = 84;

type Props = {
  size?: number | string;
  mood?: Mood;
  /** follow the pointer, blink, twitch */
  live?: boolean;
  shadow?: boolean;
  /** fixed gaze, -1..1, for still artwork */
  gaze?: { x: number; y: number };
  /** the logo cut: no blush, no brows, no mouth detail */
  mark?: boolean;
  className?: string;
  label?: string;
};

export default function Gir({ size = 160, mood = "idle", live = true, shadow = false, gaze, mark = false, className, label = "Gir, the lion cub" }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);
  const [twitch, setTwitch] = useState(0);
  const [hop, setHop] = useState(0);

  useEffect(() => {
    if (!live || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let px = 0;
    let py = 0;
    const onMove = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = ref.current?.getBoundingClientRect();
        if (!r || r.width === 0) return;
        const dx = px - (r.left + r.width / 2);
        const dy = py - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.min(1, d / 360);
        setLook({ x: (dx / d) * k, y: (dy / d) * k });
      });
    };
    window.addEventListener("pointermove", onMove);
    const timers: ReturnType<typeof setTimeout>[] = [];
    let tb: ReturnType<typeof setTimeout>;
    let te: ReturnType<typeof setTimeout>;
    const blinkTick = () => {
      setBlink(true);
      timers.push(setTimeout(() => setBlink(false), 120));
      tb = setTimeout(blinkTick, 2400 + Math.random() * 3400);
    };
    const earTick = () => {
      setTwitch(Math.random() < 0.5 ? 1 : 2);
      timers.push(setTimeout(() => setTwitch(0), 420));
      te = setTimeout(earTick, 4200 + Math.random() * 5000);
    };
    tb = setTimeout(blinkTick, 1200 + Math.random() * 1500);
    te = setTimeout(earTick, 2600 + Math.random() * 3000);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      clearTimeout(tb);
      clearTimeout(te);
      timers.forEach(clearTimeout);
    };
  }, [live]);

  const g = mood === "think" ? { x: 0.6, y: -0.8 } : mood === "sleep" ? { x: 0, y: 0.2 } : gaze ?? look;
  const ex = g.x * 4.5;
  const ey = g.y * 3.5;
  const shut = blink && (mood === "idle" || mood === "focus");
  const C = GIR;

  const eye = (cx: number, i: number) => {
    const x = cx + ex;
    const y = EY + ey;
    if (mood === "happy") return <path key={i} d={`M${x - 5.5} ${y + 2} Q${x} ${y - 6} ${x + 5.5} ${y + 2}`} fill="none" stroke={C.ink} strokeWidth="3.6" strokeLinecap="round" />;
    if (mood === "sleep") return <path key={i} d={`M${x - 5.5} ${y - 1} Q${x} ${y + 4.5} ${x + 5.5} ${y - 1}`} fill="none" stroke={C.ink} strokeWidth="3.2" strokeLinecap="round" />;
    const r = mood === "surprised" ? 6.4 : mood === "focus" ? 5.6 : 5;
    return (
      <g key={i} className="gir-eye" style={{ transform: shut ? "scaleY(0.12)" : "none" }}>
        <circle cx={x} cy={y} r={r} fill={C.ink} />
        {!mark && <circle cx={x + r * 0.35} cy={y - r * 0.4} r={r * 0.3} fill="#fff" />}
      </g>
    );
  };

  const brows = () => {
    if (mark) return null;
    const s = { fill: "none", stroke: C.ink, strokeWidth: 3, strokeLinecap: "round" as const, opacity: 0.85 };
    if (mood === "think")
      return (
        <>
          <path d="M58 71 Q65 66 72 69" {...s} />
          <path d="M88 72 L102 72" {...s} />
        </>
      );
    if (mood === "surprised")
      return (
        <>
          <path d="M58 70 Q65 63 72 69" {...s} />
          <path d="M88 69 Q95 63 102 70" {...s} />
        </>
      );
    if (mood === "focus")
      return (
        <>
          <path d="M59 73 Q65 70 71 72" {...s} />
          <path d="M89 72 Q95 70 101 73" {...s} />
        </>
      );
    return null;
  };

  const mouth = () => {
    const s = { fill: "none", stroke: C.ink, strokeWidth: 2.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
    if (mood === "happy")
      return (
        <g>
          <path d="M71 104 Q80 119 89 104 Z" fill={C.ink} stroke={C.ink} strokeWidth="2" strokeLinejoin="round" />
          <path d="M75.5 110.5 Q80 108 84.5 110.5 Q80 116 75.5 110.5Z" fill={C.blush} />
        </g>
      );
    if (mood === "surprised") return <ellipse cx="80" cy="108" rx="3.6" ry="4.6" fill={C.ink} />;
    if (mood === "think") return <path d="M77 107 Q81 105 86 107" {...s} />;
    if (mood === "sleep") return <path d="M77 106 Q80 108 83 106" {...s} />;
    return <path d="M80 100 V103 M72.5 104 Q76.5 108 80 103 Q83.5 108 87.5 104" {...s} />;
  };

  const earL = mood === "focus" || mood === "surprised" ? "rotate(-14deg) translateY(-2px)" : mood === "sleep" ? "rotate(18deg) translateY(3px)" : twitch === 1 ? "rotate(-16deg)" : "none";
  const earR = mood === "focus" || mood === "surprised" ? "rotate(14deg) translateY(-2px)" : mood === "sleep" ? "rotate(-18deg) translateY(3px)" : twitch === 2 ? "rotate(16deg)" : "none";
  const tilt = mood === "focus" ? -6 : mood === "sleep" ? 4 : g.x * 5;

  return (
    <svg
      ref={ref}
      viewBox="0 0 160 160"
      width={size}
      height={size}
      className={`gir ${live ? "gir-live" : ""} ${className ?? ""}`}
      role="img"
      aria-label={label}
      onClick={live ? () => setHop((h) => h + 1) : undefined}
    >
      {shadow && <ellipse className="gir-shadow" cx="80" cy="152" rx="40" ry="5" />}
      <g key={hop} className={hop ? "gir-hop" : ""}>
        <g className="gir-head" style={{ transform: `rotate(${tilt}deg) translateY(${mood === "sleep" ? 3 : 0}px)` }}>
          <g className={`gir-mane ${mood === "think" ? "spin" : ""}`}>
            <path d={MANE} fill={C.mane} />
            {!mark && <circle cx="80" cy="86" r="43" fill={C.maneDeep} opacity="0.35" />}
          </g>
          <g className="gir-ear" style={{ transform: earL }}>
            <circle cx="52" cy="58" r="13" fill={C.fur} />
            <circle cx="52" cy="58" r="6.5" fill={C.ear} />
          </g>
          <g className="gir-ear" style={{ transform: earR }}>
            <circle cx="108" cy="58" r="13" fill={C.fur} />
            <circle cx="108" cy="58" r="6.5" fill={C.ear} />
          </g>
          <circle cx="80" cy="90" r="38" fill={C.fur} />
          {!mark && (
            <>
              <ellipse cx="55" cy="100" rx="6.5" ry="4" fill={C.blush} opacity={mood === "happy" ? 0.45 : 0.25} />
              <ellipse cx="105" cy="100" rx="6.5" ry="4" fill={C.blush} opacity={mood === "happy" ? 0.45 : 0.25} />
            </>
          )}
          <g style={{ transform: `translate(${g.x * 1.6}px, ${g.y * 1.2}px)`, transition: "transform 0.3s" }}>
            <circle cx="71" cy="103" r="12" fill={C.muzzle} />
            <circle cx="89" cy="103" r="12" fill={C.muzzle} />
            {mouth()}
            <path d="M72.5 94.5 Q80 91 87.5 94.5 Q89 96 87 98.2 L82 102 Q80 103.4 78 102 L73 98.2 Q71 96 72.5 94.5Z" fill={C.ink} />
          </g>
          {brows()}
          <g style={{ transition: "transform 0.25s" }}>{EYES.map(eye)}</g>
        </g>
        {mood === "sleep" && !mark && (
          <text x="122" y="36" className="gir-z" fill="currentColor">
            z
          </text>
        )}
        {mood === "think" && !mark && (
          <g className="gir-dots" fill="currentColor">
            <circle cx="126" cy="32" r="3.2" />
            <circle cx="136" cy="26" r="3.2" />
            <circle cx="146" cy="20" r="3.2" />
          </g>
        )}
      </g>
    </svg>
  );
}
