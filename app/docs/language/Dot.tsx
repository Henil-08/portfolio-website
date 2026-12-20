"use client";

// Dot, the mascot (working name). A small glossy sphere with two eyes: the tittle of the i in the
// wordmark, come alive. On the site it is the face of the agent that answers questions about the
// work, so its moods are agent states: idle, focus (listening), think (working), happy (done),
// surprised, sleep. It watches the pointer, blinks on its own and hops when clicked.
import { useEffect, useId, useRef, useState } from "react";

export type Mood = "idle" | "focus" | "think" | "happy" | "surprised" | "sleep";
export type Tone = "ink" | "volt" | "paper";

const TONES: Record<Tone, { stops: [string, string, string]; eye: string; rim?: string }> = {
  ink: { stops: ["#4a4e5a", "#17191e", "#0b0c0f"], eye: "#c6f432", rim: "rgba(255,255,255,0.07)" },
  volt: { stops: ["#f4ffc9", "#c6f432", "#93b812"], eye: "#0b0c0f" },
  paper: { stops: ["#ffffff", "#f1f1ee", "#d6d6d1"], eye: "#0b0c0f" },
};

type Props = {
  size?: number | string;
  mood?: Mood;
  tone?: Tone;
  /** follow the pointer and blink */
  live?: boolean;
  shadow?: boolean;
  /** fixed gaze, -1..1, for still artwork */
  gaze?: { x: number; y: number };
  className?: string;
  label?: string;
};

const EYES = [47, 73];
const EY = 56;

export default function Dot({ size = 120, mood = "idle", tone = "ink", live = true, shadow = false, gaze, className, label = "Dot, the mascot" }: Props) {
  const id = useId().replace(/:/g, "");
  const ref = useRef<SVGSVGElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);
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
        const k = Math.min(1, d / 320);
        setLook({ x: (dx / d) * k, y: (dy / d) * k });
      });
    };
    window.addEventListener("pointermove", onMove);
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      setBlink(true);
      setTimeout(() => setBlink(false), 110);
      t = setTimeout(tick, 2200 + Math.random() * 3200);
    };
    t = setTimeout(tick, 1200 + Math.random() * 1500);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, [live]);

  const c = TONES[tone];
  const g = mood === "think" ? { x: 0.55, y: -0.7 } : mood === "sleep" ? { x: 0, y: 0.3 } : gaze ?? look;
  const ex = g.x * 7;
  const ey = g.y * 5;
  const shut = blink && (mood === "idle" || mood === "focus");

  const eye = (cx: number, i: number) => {
    const x = cx + ex;
    const y = EY + ey;
    if (mood === "happy") return <path key={i} d={`M${x - 6.5} ${y + 3} Q${x} ${y - 7} ${x + 6.5} ${y + 3}`} fill="none" stroke={c.eye} strokeWidth="4.2" strokeLinecap="round" />;
    if (mood === "surprised") return <circle key={i} cx={x} cy={y} r="6.8" fill={c.eye} />;
    if (mood === "sleep") return <rect key={i} x={x - 5.5} y={y - 1.3} width="11" height="2.6" rx="1.3" fill={c.eye} />;
    const h = shut ? 2.6 : mood === "focus" ? 7 : 18;
    return <rect key={i} x={x - 4.6} y={y - h / 2} width="9.2" height={h} rx="4.6" fill={c.eye} className="dot-eye" />;
  };

  return (
    <svg
      ref={ref}
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={`dot ${className ?? ""}`}
      role="img"
      aria-label={label}
      onClick={() => setHop((h) => h + 1)}
    >
      <defs>
        <radialGradient id={`dg${id}`} cx="0.36" cy="0.3" r="0.78">
          <stop offset="0" stopColor={c.stops[0]} />
          <stop offset="0.55" stopColor={c.stops[1]} />
          <stop offset="1" stopColor={c.stops[2]} />
        </radialGradient>
      </defs>
      {shadow && <ellipse className="dot-shadow" cx="60" cy="112" rx="30" ry="4.5" />}
      <g key={hop} className={hop ? "dot-hop" : ""}>
        <g style={{ transform: `rotate(${g.x * 7}deg)`, transformOrigin: "60px 60px", transition: "transform 0.5s cubic-bezier(.2,.8,.1,1)" }}>
          <circle cx="60" cy="60" r="46" fill={`url(#dg${id})`} />
          {c.rim && <circle cx="60" cy="60" r="45.5" fill="none" stroke={c.rim} />}
          <ellipse cx="43" cy="37" rx="12" ry="6.5" fill="#fff" opacity={tone === "paper" ? 0.9 : 0.2} transform="rotate(-32 43 37)" />
          <g style={{ transition: "transform 0.25s" }}>{EYES.map(eye)}</g>
        </g>
        {mood === "think" && <circle className="dot-orbit" cx="60" cy="60" r="54" fill="none" stroke={tone === "volt" ? "#0b0c0f" : "#c6f432"} strokeWidth="3.4" strokeLinecap="round" strokeDasharray="44 300" />}
        {mood === "sleep" && (
          <text x="88" y="26" className="dot-z" fill={tone === "volt" ? "#0b0c0f" : "currentColor"}>
            z
          </text>
        )}
      </g>
    </svg>
  );
}
