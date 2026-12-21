// Rook, drawn. One rulebook for every view:
//   head = one circle, body = one teardrop, wing = one leaf, tail = one wedge,
//   beak = two wedges hinged at the gape, legs = one 4px stroke, eye = bone disc + ink pupil.
//   Ink everywhere. Detail is cut out of the ink with hairlines in the page colour (--cw-ground),
//   never drawn on top. The only colour on him is the oil-slick sheen (three slivers, max) and
//   whatever shiny thing he is holding. One stray crown feather that never lies flat.
// Side view faces right. Flip the wrapper to face left.
import { useId } from "react";
import { Shiny, type ShinyKind } from "./Things";

export type Expr = {
  /** top lid, 0 open .. 1 shut */
  lid: number;
  /** lid slant in degrees, + slopes down towards the beak (suspicious) */
  tilt: number;
  /** lower lid, 0 .. 1 (pleased squint) */
  low: number;
  /** head rotation, + = beak down */
  head: number;
  /** jaw open, degrees */
  jaw: number;
  px: number;
  py: number;
  /** throat hackles, 0 .. 1 */
  ruff: number;
  /** eye size multiplier */
  eye: number;
};

const BASE: Expr = { lid: 0.42, tilt: 10, low: 0, head: -4, jaw: 0, px: 1.4, py: 0.3, ruff: 0, eye: 1 };

export const EXPRS = {
  smug: BASE,
  curious: { ...BASE, lid: 0.05, tilt: 0, head: 16, px: 1.8, py: 1.2 },
  surprised: { ...BASE, lid: 0, tilt: 0, head: -12, jaw: 6, ruff: 1, eye: 1.25, px: 0, py: 0 },
  suspicious: { ...BASE, lid: 0.58, tilt: 24, head: 8, px: 2, py: 0.6 },
  caw: { ...BASE, lid: 0.3, tilt: 14, head: -18, jaw: 24, ruff: 1, px: 1, py: -0.5 },
  pleased: { ...BASE, lid: 0.25, tilt: 4, low: 0.42, head: -8, px: 0.8, py: 0 },
  bored: { ...BASE, lid: 0.62, tilt: -4, head: 10, px: -1.6, py: 1.4 },
  asleep: { ...BASE, lid: 1, tilt: 0, head: 22, px: 0, py: 0 },
} satisfies Record<string, Expr>;

export type ExprName = keyof typeof EXPRS;

/* ---------- side view geometry (viewBox 0 0 240 200, feet on y = 190) ---------- */
export const SIDE = {
  feet: { x: 132, y: 190 },
  neck: { x: 160, y: 86 },
  gape: { x: 184, y: 79 },
  shoulder: { x: 152, y: 94 },
  eye: { x: 177, y: 57, r: 5 },
  bill: { x: 222, y: 80 },
  tail: "M90 134 L104 148 L54 193 L34 182 Z",
  legs: "M124 150 L121 188 L136 189 M121 188 L131 184 M121 188 L112 190 M138 148 L142 188 L157 189 M142 188 L152 184 M142 188 L133 190",
  body: "M40 0 C40 26 22 42 0 42 C-30 42 -60 20 -78 4 L-78 -4 C-60 -18 -30 -36 0 -36 C22 -36 40 -24 40 0 Z",
  bodyAt: "translate(134 116) rotate(-36)",
  head: { cx: 167, cy: 62, r: 23 },
  crest: "M158 42 C157 34 153 27 146 22 C156 24 163 31 166 40 Z",
  upper: "M166 39 C186 40 206 52 224 75 C221 77 219 76 217 75 C206 76 194 76 184 75 L172 70 Z",
  lower: "M184 75 C198 76 208 76 218 77 C208 85 196 87 182 86 Z",
  ruff: "M170 80 L176 96 L180 86 L186 98 L188 86 L184 80 Z",
  wing: "M156 88 C146 80 120 86 102 102 C84 118 66 146 50 172 C60 170 72 162 84 156 C108 146 132 136 146 124 C158 112 162 98 156 88 Z",
  wingCut: "M157 90 C146 82 120 88 103 103 C86 118 70 142 56 164 M62 164 C74 156 86 150 98 144 M74 162 C88 154 100 148 112 142",
  wingOpen:
    "M154 96 C146 74 136 50 122 30 L104 16 L110 28 L90 14 L96 28 L74 16 L82 32 L60 24 L72 40 L52 38 C78 62 104 84 128 108 Z",
  wingOpenCut: "M120 34 C110 52 100 64 88 74 M104 24 C96 40 86 52 74 60",
  sheen: [
    "M150 93 C138 90 120 96 108 108 C96 120 84 136 74 150 C90 132 106 116 122 106 C132 99 142 95 150 93 Z",
    "M155 47 C150 53 149 62 152 71 C153 62 156 55 161 50 Z",
    "M124 126 C112 134 100 142 88 150 C102 144 116 138 128 130 Z",
  ],
} as const;

type Props = {
  view?: "side" | "three" | "front" | "fly";
  expr?: ExprName | Expr;
  /** solid shape only: no eyes, no cuts, no sheen */
  silhouette?: boolean;
  /** item in the beak */
  carry?: ShinyKind | null;
  carrySize?: number;
  className?: string;
  title?: string;
  /** the live controller drives parts by data-part; turns off the CSS idle loop */
  live?: boolean;
  /** draw the pencil construction underneath (model sheet) */
  construct?: boolean;
};

const resolve = (e: Props["expr"]): Expr => (typeof e === "string" ? EXPRS[e] : (e ?? BASE));

function Eye({ cx, cy, r, e, clip, part = true }: { cx: number; cy: number; r: number; e: Expr; clip: string; part?: boolean }) {
  const R = r * e.eye;
  const lidY = cy - R + 2 * R * e.lid - 14;
  const lowY = cy + R - 2 * R * e.low;
  return (
    <g className="cw-eye">
      <clipPath id={clip}>
        <circle cx={cx} cy={cy} r={R + 0.6} />
      </clipPath>
      <circle cx={cx} cy={cy} r={R} fill="var(--cw-bone)" />
      <g clipPath={`url(#${clip})`}>
        <g data-part={part ? "pupil" : undefined} transform={`translate(${e.px} ${e.py})`}>
          <circle cx={cx} cy={cy} r={R * 0.6} fill="var(--cw-ink)" />
          <circle cx={cx + R * 0.22} cy={cy - R * 0.2} r={R * 0.18} fill="#fff" />
        </g>
        <rect
          data-part={part ? "lid" : undefined}
          x={cx - 12}
          y={lidY}
          width={24}
          height={14}
          fill="var(--cw-ink)"
          transform={`rotate(${e.tilt} ${cx} ${cy})`}
        />
        <rect data-part={part ? "low" : undefined} x={cx - 12} y={lowY} width={24} height={14} fill="var(--cw-ink)" />
      </g>
      <path
        data-part={part ? "shut" : undefined}
        className="cw-shut"
        d={`M${cx - R * 0.85} ${cy + R * 0.05} Q${cx} ${cy + R * 0.75} ${cx + R * 0.85} ${cy + R * 0.05}`}
        style={{ opacity: e.lid > 0.9 ? 1 : 0 }}
      />
    </g>
  );
}

function Construction() {
  // non-photo blue pencil: the primitives Rook is built from
  return (
    <g className="cw-pencil" fill="none">
      <circle cx={167} cy={62} r={23} />
      <ellipse cx={119} cy={116} rx={49} ry={35} transform="rotate(-36 119 116)" />
      <path d="M166 39 L224 75 L182 86" />
      <path d="M90 134 L34 182" />
      <path d="M0 190 H240" />
      <path d="M132 24 V196" strokeDasharray="3 4" />
      <circle cx={177} cy={57} r={8} />
    </g>
  );
}

function Side({ e, ids, silhouette, carry, carrySize = 18, construct }: { e: Expr; ids: string; silhouette?: boolean; carry?: ShinyKind | null; carrySize?: number; construct?: boolean }) {
  const s = SIDE;
  return (
    <>
      {construct && <Construction />}
      <g data-part="all">
        <g data-part="breathe">
          <path className="cw-ink" d={s.tail} />
          <path className="cw-legs" data-part="legs" d={s.legs} />
          <g className="cw-ink">
            <ellipse cx={127} cy={148} rx={11} ry={9} />
            <ellipse cx={139} cy={146} rx={10} ry={9} />
            <path d={s.body} transform={s.bodyAt} />
            <ellipse cx={163} cy={84} rx={22} ry={24} transform="rotate(-20 163 84)" />
          </g>
          {/* folded wing */}
          <g data-part="wing" className="cw-wing">
            <path className="cw-ink" d={s.wing} />
            {!silhouette && (
              <>
                <path className="cw-cut" d={s.wingCut} />
                <path className="cw-sheen" d={s.sheen[0]} />
                <path className="cw-sheen" d={s.sheen[2]} />
              </>
            )}
          </g>
          {/* open wing, shown while flapping */}
          <g data-part="wingopen" className="cw-wingopen" style={{ transformOrigin: `${s.shoulder.x}px ${s.shoulder.y}px` }}>
            <path className="cw-ink" d={s.wingOpen} />
            {!silhouette && <path className="cw-cut" d={s.wingOpenCut} />}
          </g>
          <g data-part="head" transform={`rotate(${e.head} ${s.neck.x} ${s.neck.y})`}>
            <path className="cw-ink" d={s.crest} data-part="crest" />
            <circle className="cw-ink" cx={s.head.cx} cy={s.head.cy} r={s.head.r} />
            <path className="cw-ink" d={s.upper} />
            <g data-part="jaw" transform={`rotate(${e.jaw} ${s.gape.x} ${s.gape.y})`}>
              <path className="cw-ink" d={s.lower} />
            </g>
            <path className="cw-ink" data-part="ruff" d={s.ruff} style={{ opacity: e.ruff }} />
            {!silhouette && (
              <>
                <path className="cw-sheen" d={s.sheen[1]} />
                <Eye cx={s.eye.x} cy={s.eye.y} r={s.eye.r} e={e} clip={`${ids}e`} />
              </>
            )}
            <g data-part="carry" transform={`translate(${s.bill.x} ${s.bill.y})`}>
              {carry && <Shiny kind={carry} size={carrySize} />}
            </g>
          </g>
        </g>
      </g>
    </>
  );
}

function Front({ e, ids, silhouette }: { e: Expr; ids: string; silhouette?: boolean }) {
  return (
    <g data-part="all">
      <path className="cw-ink" d="M106 150 L134 150 L144 193 L96 193 Z" />
      <path className="cw-legs" d="M110 160 L108 189 L98 192 M108 189 L109 194 M108 189 L117 192 M130 160 L132 189 L142 192 M132 189 L131 194 M132 189 L123 192" />
      <g className="cw-ink">
        <ellipse cx={120} cy={128} rx={41} ry={45} />
        <ellipse cx={120} cy={95} rx={27} ry={20} />
      </g>
      <path className="cw-ink" d="M84 104 C74 124 76 152 90 176 C94 156 96 132 100 108 Z" />
      <path className="cw-ink" d="M156 104 C166 124 164 152 150 176 C146 156 144 132 140 108 Z" />
      {!silhouette && (
        <>
          <path className="cw-cut" d="M99 110 C96 132 94 154 90 174 M141 110 C144 132 146 154 150 174" />
          <path className="cw-sheen" d="M86 112 C80 128 80 146 86 162 C84 144 86 128 92 114 Z" />
          <path className="cw-sheen" d="M154 112 C160 128 160 146 154 162 C156 144 154 128 148 114 Z" />
        </>
      )}
      <g data-part="head">
        <path className="cw-ink" d="M117 42 C117 33 114 26 108 20 C118 23 124 31 125 41 Z" />
        <circle className="cw-ink" cx={120} cy={64} r={25} />
        <path className="cw-ink cw-billfront" d="M106 63 C112 56 128 56 134 63 L121.3 90 C120.7 91.4 119.3 91.4 118.7 90 Z" />
        {!silhouette && (
          <>
            <path className="cw-cut" d="M108 67 L119 88 M132 67 L121 88" />
            <path className="cw-sheen" d="M104 46 C99 52 97 60 98 68 C100 60 103 54 108 49 Z" />
            <Eye cx={102} cy={57} r={4} e={{ ...e, tilt: -e.tilt, px: 0.5, py: 0.3 }} clip={`${ids}l`} part={false} />
            <Eye cx={138} cy={57} r={4} e={{ ...e, px: -0.5, py: 0.3 }} clip={`${ids}r`} part={false} />
          </>
        )}
      </g>
    </g>
  );
}

function Three({ e, ids, silhouette }: { e: Expr; ids: string; silhouette?: boolean }) {
  return (
    <g data-part="all">
      <path className="cw-ink" d="M92 140 L108 152 L74 193 L58 186 Z" />
      <path className="cw-legs" d="M112 158 L108 189 L121 191 M108 189 L117 186 M108 189 L100 191 M130 158 L134 189 L147 191 M134 189 L143 186 M134 189 L126 191" />
      <g className="cw-ink">
        <ellipse cx={120} cy={124} rx={42} ry={44} transform="rotate(-18 120 124)" />
        <ellipse cx={140} cy={90} rx={24} ry={22} />
      </g>
      <path className="cw-ink" d="M100 92 C86 108 76 134 68 172 C82 162 100 146 112 124 C118 110 112 96 100 92 Z" />
      {!silhouette && (
        <>
          <path className="cw-cut" d="M102 93 C88 110 78 136 72 166 M80 160 C90 150 98 142 104 132" />
          <path className="cw-sheen" d="M100 98 C90 112 82 130 76 152 C86 134 96 118 108 104 Z" />
        </>
      )}
      <g data-part="head">
        <path className="cw-ink" d="M133 43 C132 34 128 27 121 22 C131 24 138 32 141 41 Z" />
        <circle className="cw-ink" cx={140} cy={64} r={24} />
        <path className="cw-ink" d="M146 44 C166 48 182 62 196 84 C186 84 172 82 160 80 L148 74 Z" />
        <g transform={`rotate(${e.jaw * 0.8} 160 80)`}>
          <path className="cw-ink" d="M160 80 C172 82 184 84 194 85 C184 92 170 94 156 90 Z" />
        </g>
        {!silhouette && (
          <>
            <path className="cw-sheen" d="M124 50 C119 57 118 66 121 75 C122 66 125 58 130 53 Z" />
            <Eye cx={127} cy={61} r={3.4} e={{ ...e, px: 1, py: 0.3 }} clip={`${ids}f`} part={false} />
            <Eye cx={157} cy={59} r={5} e={e} clip={`${ids}n`} part={false} />
          </>
        )}
      </g>
    </g>
  );
}

function Fly({ silhouette, ids }: { silhouette?: boolean; ids: string }) {
  // in the air: wings up, legs tucked, tail fanned
  return (
    <g data-part="all" transform="rotate(-8 120 110)">
      <path className="cw-ink cw-far" d="M146 96 C140 70 134 46 128 22 L114 8 L118 20 L100 4 L104 18 L86 6 L92 22 L72 16 L82 32 L64 30 C88 56 110 80 126 104 Z" />
      <path className="cw-ink" d="M92 128 L102 142 L40 170 L30 160 L36 150 Z" />
      <path className="cw-legs" d="M120 146 L108 160 L100 158 M128 146 L118 162 L110 162" />
      <path className="cw-ink" transform={`translate(4 6) ${SIDE.bodyAt}`} d={SIDE.body} />
      <ellipse className="cw-ink" cx={166} cy={92} rx={22} ry={22} />
      <circle className="cw-ink" cx={172} cy={70} r={22} />
      <path className="cw-ink" d="M170 48 C190 50 210 62 226 84 C212 86 198 86 186 84 L176 78 Z" />
      <path className="cw-ink" d="M186 84 C198 86 210 86 222 86 C210 93 198 95 184 93 Z" />
      <path className="cw-ink" d={SIDE.wingOpen} transform="translate(2 4)" />
      {!silhouette && (
        <>
          <path className="cw-cut" d={SIDE.wingOpenCut} transform="translate(2 4)" />
          <path className="cw-sheen" d="M146 98 C138 78 128 58 116 40 C122 60 130 80 138 100 Z" />
          <Eye cx={181} cy={66} r={5} e={EXPRS.surprised} clip={`${ids}y`} part={false} />
        </>
      )}
    </g>
  );
}

export default function Crow({ view = "side", expr, silhouette, carry, carrySize, className, title, live, construct }: Props) {
  const ids = useId().replace(/:/g, "");
  const e = resolve(expr);
  return (
    <svg
      viewBox="0 0 240 200"
      className={`cw-crow${silhouette ? " is-sil" : ""}${live ? " is-live" : ""}${className ? ` ${className}` : ""}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      overflow="visible"
    >
      {view === "side" && <Side e={e} ids={ids} silhouette={silhouette} carry={carry} carrySize={carrySize} construct={construct} />}
      {view === "front" && <Front e={e} ids={ids} silhouette={silhouette} />}
      {view === "three" && <Three e={e} ids={ids} silhouette={silhouette} />}
      {view === "fly" && <Fly ids={ids} silhouette={silhouette} />}
    </svg>
  );
}
