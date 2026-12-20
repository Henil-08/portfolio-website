// The static pinout for a project's datasheet page: the same pins as the zoomed die, drawn once.
import { HUE, type Cell } from "./floorplan";
import { clip, pinCount, pinsFor } from "./pins";

export default function Pinout({
  cell,
  home,
  compact = false,
}: {
  cell: Cell;
  home: { label: string; href: string };
  compact?: boolean;
}) {
  const p = cell.project;
  const W = compact ? 400 : 720;
  const bw = compact ? 150 : 230;
  const len = compact ? 22 : 34;
  const max = compact ? 11 : 22;
  const bh = Math.max(210, (pinCount(p) + 1) * 30);
  const H = bh + 64;
  const body = { x: (W - bw) / 2, y: 32, w: bw, h: bh };
  const pins = pinsFor(p, body, home);
  return (
    <svg className={compact ? "si-pinout-static si-pinout-compact" : "si-pinout-static si-pinout-wide"} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Pinout of ${p.name}`}>
      <rect className="si-pkg" x={body.x} y={body.y} width={body.w} height={body.h} />
      <circle className="si-pin1" cx={body.x + 14} cy={body.y + 14} r={3.5} />
      <text className="si-pkg-des" x={body.x + body.w / 2} y={body.y + body.h / 2 - 8} textAnchor="middle" fill={HUE[cell.domain]}>
        {cell.des}
      </text>
      <text className="si-pkg-name" x={body.x + body.w / 2} y={body.y + body.h / 2 + 16} textAnchor="middle">
        {clip(p.name, compact ? 16 : 24)}
      </text>
      {pins.map((pin) => {
        const dir = pin.side === "L" ? -1 : 1;
        const x2 = pin.x + dir * len;
        const label = (
          <text
            className={pin.href ? "si-pin-label si-pin-label-link" : "si-pin-label"}
            x={x2 + dir * 12}
            y={pin.y + 4}
            textAnchor={dir < 0 ? "end" : "start"}
          >
            {clip(pin.label, max)}
            {pin.external ? " ↗" : pin.href ? " →" : ""}
          </text>
        );
        return (
          <g key={pin.n}>
            <line className="si-pin" x1={pin.x} y1={pin.y} x2={x2} y2={pin.y} />
            <rect
              className={pin.href ? "si-pad si-pad-link" : pin.shared ? "si-pad si-pad-shared" : "si-pad"}
              x={x2 + (dir < 0 ? -7 : 0)}
              y={pin.y - 3.5}
              width={7}
              height={7}
            />
            <text className="si-pin-n" x={pin.x - dir * 7} y={pin.y + 3.5} textAnchor={dir < 0 ? "start" : "end"}>
              {pin.n}
            </text>
            {pin.href ? (
              <a href={pin.href} target={pin.external ? "_blank" : undefined} rel={pin.external ? "noreferrer" : undefined}>
                {label}
              </a>
            ) : (
              label
            )}
          </g>
        );
      })}
    </svg>
  );
}
