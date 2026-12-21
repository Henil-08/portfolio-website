// The shiny things Rook keeps. Brass, ink detail, one white glint. Drawn around (0, 0) so they
// sit in his beak, in the stash, or on a card at any size.
export type ShinyKind = "dot" | "key" | "ring" | "cap" | "lock" | "coin" | "pebble";

function Glint({ x, y, s }: { x: number; y: number; s: number }) {
  return <path className="cw-glint" d={`M${x - s} ${y} L${x + s} ${y} M${x} ${y - s} L${x} ${y + s}`} />;
}

export function ShinyArt({ kind }: { kind: ShinyKind }) {
  switch (kind) {
    case "dot":
      return (
        <g>
          <circle r={10} className="cw-brass" />
          <path d="M-5 -6 A7 7 0 0 1 3 -8" className="cw-shine" />
        </g>
      );
    case "key":
      return (
        <g transform="rotate(-28)">
          <circle cx={-12} r={8} className="cw-brass" />
          <circle cx={-12} r={3.2} className="cw-hole" />
          <rect x={-5} y={-2.4} width={22} height={4.8} rx={1} className="cw-brass" />
          <path d="M10 2 V8 H13 V5 H15 V9 H17 V2 Z" className="cw-brass" />
          <path d="M-16 -4 A5 5 0 0 1 -10 -6" className="cw-shine" />
        </g>
      );
    case "ring":
      return (
        <g>
          <ellipse rx={11} ry={9} className="cw-ring" />
          <path d="M-3 -11 L0 -16 L3 -11 Z" className="cw-gem" />
          <path d="M-8 -3 A9 7 0 0 1 -2 -8" className="cw-shine" />
        </g>
      );
    case "cap":
      return (
        <g>
          <path
            d={Array.from({ length: 21 }, (_, i) => {
              const a = (i / 20) * Math.PI * 2;
              const r = i % 2 ? 9.6 : 11;
              return `${i ? "L" : "M"}${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
            }).join(" ") + "Z"}
            className="cw-brass"
          />
          <circle r={6.6} className="cw-brassdeep" />
          <path d="M-4 -4 A5.5 5.5 0 0 1 2 -6" className="cw-shine" />
        </g>
      );
    case "lock":
      return (
        <g>
          <path d="M-6 -3 V-8 A6 6 0 0 1 6 -8 V-3" className="cw-shackle" />
          <rect x={-9} y={-4} width={18} height={15} rx={3} className="cw-brass" />
          <circle cy={2} r={2.2} className="cw-hole" />
          <path d="M-0.8 3 H0.8 L1.4 7.4 H-1.4 Z" className="cw-hole" />
        </g>
      );
    case "coin":
      return (
        <g>
          <circle r={11} className="cw-brass" />
          <circle r={8.4} className="cw-coinrim" />
          <rect x={-3} y={-3} width={6} height={6} className="cw-hole" />
          <path d="M-7 -5 A9 9 0 0 1 -2 -9" className="cw-shine" />
        </g>
      );
    case "pebble":
      return (
        <g>
          <path d="M-9 2 C-10 -5 -3 -8 3 -7 C9 -6 11 -1 9 4 C7 8 -6 9 -9 2 Z" className="cw-peb" />
          <path d="M-4 -4 C-1 -5 2 -5 4 -4" className="cw-pebhi" />
        </g>
      );
  }
}

export function Shiny({ kind, size = 24, glint = true }: { kind: ShinyKind; size?: number; glint?: boolean }) {
  const k = size / 24;
  return (
    <g transform={`scale(${k})`} className="cw-shiny">
      <ShinyArt kind={kind} />
      {glint && kind !== "pebble" && <Glint x={8} y={-9} s={3} />}
    </g>
  );
}

/** a standalone shiny, as an inline svg */
export function ShinySvg({ kind, size = 48, className }: { kind: ShinyKind; size?: number; className?: string }) {
  return (
    <svg viewBox="-16 -18 32 32" width={size} height={size} className={`cw-shinysvg${className ? ` ${className}` : ""}`} aria-hidden overflow="visible">
      <Shiny kind={kind} size={24} />
    </svg>
  );
}
