"use client";

// Buddy, the flat vector version of the mascot: same face as Bit (side-swept hair, thick brows,
// big smile, navy collar) drawn as shapes. Eyes follow the pointer anywhere on the page, it blinks
// on its own and grins while hovered. `head` crops to the face for icons and avatars.
import { useEffect, useRef, useState } from "react";

export type BuddyColors = { skin: string; shade: string; hair: string; shirt: string; collar: string; line: string; white: string; blush: string };
export const BUDDY: BuddyColors = {
  skin: "#c98d64",
  shade: "#a86f4b",
  hair: "#16161a",
  shirt: "#1d2635",
  collar: "#2e3a52",
  line: "#16161a",
  white: "#fbf8f2",
  blush: "#e2735a",
};

type Props = { size?: number; colors?: BuddyColors; head?: boolean; className?: string; still?: boolean; outline?: string };

export default function Buddy({ size = 200, colors = BUDDY, head, className, still, outline }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [blink, setBlink] = useState(false);
  const [grin, setGrin] = useState(false);

  useEffect(() => {
    if (still) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onMove = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.45);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 400);
      setLook({ x: (dx / d) * k, y: (dy / d) * k });
    };
    window.addEventListener("pointermove", onMove);
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      setBlink(true);
      setTimeout(() => setBlink(false), 120);
      t = setTimeout(tick, 2400 + Math.random() * 2800);
    };
    if (!reduced) t = setTimeout(tick, 1600);
    return () => {
      window.removeEventListener("pointermove", onMove);
      clearTimeout(t);
    };
  }, [still]);

  const c = colors;
  const px = look.x * 3.6;
  const py = look.y * 2.4;
  const vb = head ? "22 14 156 172" : "0 0 200 228";
  const h = head ? size * (172 / 156) : size * (228 / 200);

  return (
    <svg
      ref={ref}
      viewBox={vb}
      width={size}
      height={h}
      className={className}
      role="img"
      aria-label="Buddy, a cartoon of Henil"
      onPointerEnter={() => setGrin(true)}
      onPointerLeave={() => setGrin(false)}
    >
      {outline && <g fill={outline} stroke={outline} strokeWidth="9" strokeLinejoin="round">{base(head, null)}</g>}
      {base(head, c)}
      {/* brows */}
      <path d="M60 97 C68 89 82 88 91 91 L91 98 C82 96 72 97 62 102 Z" fill={c.hair} />
      <path d="M140 97 C132 89 118 88 109 91 L109 98 C118 96 128 97 138 102 Z" fill={c.hair} />
      {/* eyes */}
      <g style={{ transformOrigin: "100px 112px", transform: blink ? "scaleY(0.08)" : "none", transition: "transform 60ms" }}>
        <ellipse cx="76" cy="112" rx="9.5" ry="6.5" fill={c.white} />
        <ellipse cx="124" cy="112" rx="9.5" ry="6.5" fill={c.white} />
        <circle cx={76 + px} cy={112 + py} r="4.6" fill={c.line} />
        <circle cx={124 + px} cy={112 + py} r="4.6" fill={c.line} />
      </g>
      {/* nose */}
      <path d="M101 114 C99 125 96 131 100 135 C103 136 106 135 108 133" fill="none" stroke={c.shade} strokeWidth="3.2" strokeLinecap="round" />
      {/* cheeks */}
      <circle cx="64" cy="136" r="7" fill={c.blush} opacity="0.22" />
      <circle cx="136" cy="136" r="7" fill={c.blush} opacity="0.22" />
      {/* stubble */}
      <path d="M70 150 C78 170 122 170 130 150 C126 166 112 172 100 172 C88 172 74 166 70 150 Z" fill={c.shade} opacity="0.35" />
      {/* smile */}
      {grin ? (
        <>
          <path d="M76 144 C84 168 116 168 124 144 Z" fill="#3a1612" />
          <path d="M79 145 L121 145 C119 151 81 151 79 145 Z" fill={c.white} />
          <path d="M90 160 C96 163 104 163 110 160 C106 156 94 156 90 160 Z" fill="#c8524a" />
        </>
      ) : (
        <>
          <path d="M80 145 C88 161 112 161 120 145 Z" fill="#3a1612" />
          <path d="M83 146 L117 146 C115 151 85 151 83 146 Z" fill={c.white} />
        </>
      )}
    </svg>
  );
}

/** Silhouette shapes: shirt, ears, face, hair. With c = null they draw in the parent's fill (the outline pass). */
function base(head: boolean | undefined, c: BuddyColors | null) {
  const f = (k: keyof BuddyColors) => (c ? c[k] : undefined);
  return (
    <>
      {!head && (
        <>
          <path d="M84 168 h32 v18 h-32z" fill={f("shade")} />
          <path d="M22 228 C26 196 52 180 82 176 L118 176 C148 180 174 196 178 228 Z" fill={f("shirt")} />
          {c && <path d="M82 176 L100 198 L90 210 L72 184 Z" fill={c.collar} />}
          {c && <path d="M118 176 L100 198 L110 210 L128 184 Z" fill={c.collar} />}
          {c && <circle cx="100" cy="214" r="2.6" fill={c.collar} />}
        </>
      )}
      <ellipse cx="43" cy="114" rx="10" ry="14" fill={f("shade")} />
      <ellipse cx="157" cy="114" rx="10" ry="14" fill={f("shade")} />
      <path d="M44 104 C44 62 70 44 100 44 C130 44 156 62 156 104 C156 140 140 172 100 174 C60 172 44 140 44 104 Z" fill={f("skin")} />
      {/* hair: volume on top, swept to one side, a fringe that dips over the forehead */}
      <path
        d="M40 112 C32 70 50 30 96 24 C140 18 172 44 164 108 C160 94 156 84 150 76 C134 86 104 84 84 72 C76 82 60 92 52 98 C48 102 44 106 40 112 Z"
        fill={f("hair")}
      />
      {c && <path d="M60 54 C70 42 86 34 104 32" fill="none" stroke="#34343c" strokeWidth="4" strokeLinecap="round" />}
    </>
  );
}
