// Props for the story, drawn on the same 1-cell grid as Tuck: things in the live (pixel) world.
// Each map is rows of characters: # iron, p patina, r rhodamine, w sticker white, . empty.
// Rendered as one SVG of rects, crisp at any whole-number cell size, with the sticker shadow.

const INKS: Record<string, string> = { "#": "#161D33", p: "#0B807A", r: "#E5336B", w: "#FFFDF8" };

export const ICONS = {
  notebook: [
    "..#########.",
    "..#wwwwwww#.",
    ".r#w#####w#.",
    "..#wwwwwww#.",
    ".r#w####ww#.",
    "..#wwwwwww#.",
    ".r#w#####w#.",
    "..#wwwwwww#.",
    ".r#w###www#.",
    "..#wwwwwww#.",
    "..#########.",
  ],
  database: [
    "..########..",
    ".#pppppppp#.",
    "#pppppppppp#",
    "#wppppppppw#",
    "#ww######ww#",
    "#wwwwwwwwww#",
    "#ww######ww#",
    "#wwwwwwwwww#",
    "#ww######ww#",
    "#wwwwwwwwww#",
    ".#wwwwwwww#.",
    "..########..",
  ],
  chip: [
    "..#.#.#.#...",
    ".#########..",
    "##ppppppp##.",
    ".#p#####p#..",
    "##p#www#p##.",
    ".#p#wrw#p#..",
    "##p#www#p##.",
    ".#p#####p#..",
    "##ppppppp##.",
    ".#########..",
    "..#.#.#.#...",
  ],
  phone: [
    "..#######...",
    ".#ppppppp#..",
    ".#wwwwwww#..",
    ".#wrrwwpw#..",
    ".#wrrwwpw#..",
    ".#wwwwwww#..",
    ".#wpppppw#..",
    ".#wwwwwww#..",
    ".#wpppwww#..",
    ".#wwwwwww#..",
    ".#ppp#ppp#..",
    "..#######...",
  ],
  calendar: [
    "..r.....r...",
    ".#########..",
    ".#rrrrrrr#..",
    ".#########..",
    ".#w#w#w#w#..",
    ".#wwwwwww#..",
    ".#w#w#p#w#..",
    ".#wwwwwww#..",
    ".#w#w#w#w#..",
    ".#wwwwwww#..",
    ".#########..",
  ],
  rocket: [
    "....##......",
    "...#ww#.....",
    "..#wwww#....",
    "..#wppw#....",
    "..#wppw#....",
    "..#wwww#....",
    ".##wwww##...",
    "#r#wwww#r#..",
    "#r##ww##r#..",
    "...#rr#.....",
    "....rr......",
    "....r.......",
  ],
  plane: [
    "............",
    ".....##.....",
    ".....#w#....",
    "#....#ww#...",
    "##...#ww#...",
    "#w#########.",
    "#wwwwwwwwpw#",
    ".##########.",
    ".....#ww#...",
    ".....#w#....",
    ".....##.....",
  ],
  laptop: [
    "............",
    ".##########.",
    ".#pppppppp#.",
    ".#pwwwwwwp#.",
    ".#pwrwwwwp#.",
    ".#pwwwwwwp#.",
    ".#pppppppp#.",
    ".##########.",
    "############",
    "#wwwwwwwwww#",
    "############",
  ],
} as const;

export type IconName = keyof typeof ICONS;

export default function PixelIcon({ name, cell = 10, className = "" }: { name: IconName; cell?: number; className?: string }) {
  const rows = ICONS[name];
  const w = Math.max(...rows.map((r) => r.length));
  const h = rows.length;
  const rects: React.ReactNode[] = [];
  rows.forEach((row, y) =>
    [...row].forEach((k, x) => {
      if (INKS[k]) rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={INKS[k]} />);
    }),
  );
  return (
    <svg className={`px-icon ${className}`} viewBox={`0 0 ${w} ${h}`} width={w * cell} height={h * cell} shapeRendering="crispEdges" aria-hidden focusable="false">
      {rects}
    </svg>
  );
}
