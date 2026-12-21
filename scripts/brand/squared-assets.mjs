#!/usr/bin/env node
// Squared brand files, rendered from the same data the site draws with: the 16 × 16 mark grid
// (components/squared/grid.ts), the inks (tokens.ts) and Tuck's frames (tuck/sprites.ts). Change
// the drawing there, run this again, and every file follows.
//
//   node scripts/brand/squared-assets.mjs
//
// Writes public/brand/squared/, plus app/favicon.ico, app/icon.png and app/apple-icon.png (Next's
// metadata file conventions). Cover text comes from content/profile.ts and is turned into outlines
// with the fonts in scripts/brand/fonts (static Alegreya and Pixelify Sans, OFL), so the SVGs look
// the same anywhere.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire, registerHooks } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = join(ROOT, "public/brand/squared");
const FONTS = join(ROOT, "scripts/brand/fonts");
const require = createRequire(join(ROOT, "package.json"));
const sharp = require("sharp");
const opentype = require("opentype.js");

// The component sources import each other without extensions ("./tokens"), the way the bundler
// likes. Node strips the types itself; this only adds the ".ts" it looks for.
registerHooks({
  resolve(spec, ctx, next) {
    let out;
    try {
      out = next(spec, ctx);
    } catch (err) {
      if (!spec.startsWith(".") || /\.[cm]?[jt]sx?$/.test(spec)) throw err;
      out = next(`${spec}.ts`, ctx);
    }
    // they are ES modules; saying so spares Node a failed CommonJS parse and a warning
    return out.url.endsWith(".ts") ? { ...out, format: "module-typescript" } : out;
  },
});

const src = (p) => join(ROOT, "components/squared", p);
const { INK } = await import(src("tokens.ts"));
const { HOOD, MARK_HEX, cellsOf, trace } = await import(src("grid.ts"));
const { ANIM, VIEWS, PAL, renderCells } = await import(src("tuck/sprites.ts"));
const { edge, AXIS } = await import(src("tuck/draw.ts"));
// the words on the covers: name, role, company, city and the one-liner, as on the site
const { profile } = await import(join(ROOT, "content/profile.ts"));
const COMPANY = profile.company.replace(" Corporation", "");
const CITY = profile.location.split(",")[0];

mkdirSync(OUT, { recursive: true });
const written = [];
const save = (name, data, what) => {
  writeFileSync(join(OUT, name), data);
  written.push([name, what]);
};
const png = (svg, w, h = w) => sharp(Buffer.from(svg)).resize(w, h, { kernel: "nearest" }).png({ compressionLevel: 9 }).toBuffer();

/* ------------------------------------------------------------------ the mark */

const CELLS = cellsOf(HOOD);
const N = HOOD.length; // 16
const STAMP_INK = { iron: INK.iron, "patina-deep": INK.patinaDeep, rhodamine: INK.rhod };
const ONE_INK = { iron: INK.iron, "patina-deep": INK.patinaDeep, rhodamine: INK.rhod, sticker: INK.sticker };

/** The pixel mark as rects in grid units, at (ox, oy) cells, `u` px a cell. */
function pixelRects({ u = 1, ox = 0, oy = 0, ink = MARK_HEX, keys = "HFEST" } = {}) {
  // one path per ink, so there are no hairline seams between neighbouring cells
  const byInk = new Map();
  for (const c of CELLS) {
    if (!keys.includes(c.k)) continue;
    const col = ink[c.k];
    const x = ox + c.x * u;
    const y = oy + c.y * u;
    byInk.set(col, (byInk.get(col) ?? "") + `M${x} ${y}h${u}v${u}h${-u}z`);
  }
  return [...byInk].map(([col, d]) => `<path fill="${col}" d="${d}"/>`).join("");
}

const svgDoc = (w, h, body, { title, viewBox = `0 0 ${w} ${h}`, crisp = false } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${viewBox}"${crisp ? ' shape-rendering="crispEdges"' : ""}${title ? ` role="img" aria-label="${title}"` : ""}>${title ? `<title>${title}</title>` : ""}${body}</svg>\n`;

const markPixel = (opts = {}) => svgDoc(N, N, pixelRects(opts), { title: "Tuck's hood, the Squared mark", crisp: true });

// full colour: patina hood, iron face, sticker eyes, rhodamine scarf and tassel
save("mark-pixel.svg", markPixel(), "Pixel mark, full colour, transparent ground. 16 × 16 cells.");
save(
  "mark-pixel-on-card.svg",
  svgDoc(N, N, `<rect width="${N}" height="${N}" fill="${INK.card}"/>${pixelRects()}`, { title: "Tuck's hood on card", crisp: true }),
  "Pixel mark, full colour, on card.",
);
// one colour: hood, scarf, tassel and eyes in the ink, the face cut out to the ground
for (const [name, col] of Object.entries(ONE_INK)) {
  const ink = { H: col, S: col, T: col, E: col };
  save(`mark-pixel-${name}.svg`, markPixel({ ink, keys: "HEST" }), `Pixel mark, one colour, ${name}; the face is the ground.`);
}

// cut paper, flat: the same pieces CutMark lays down, without the grain and shadow filters
const HOOD_PATH = trace(HOOD, "H");
const FACE_PATH = trace(HOOD, "FE");
const SCARF_PATH = trace(HOOD, "S");
const TASSEL_PATH = trace(HOOD, "T");
const STAMP_PATH = trace(HOOD, "HSTE");
const EYES = CELLS.filter((c) => c.k === "E" && c.y === 8);

// the scarf is laid a little crooked and the tassel hangs off true, as in squared.css
// (.sq-piece-scarf, .sq-piece-tassel: transform-box fill-box, origin at the piece's centre)
const centre = (keys) => {
  const cs = CELLS.filter((c) => keys.includes(c.k));
  const xs = cs.map((c) => c.x);
  const ys = cs.map((c) => c.y);
  return [(Math.min(...xs) + Math.max(...xs) + 1) / 2, (Math.min(...ys) + Math.max(...ys) + 1) / 2];
};
const turn = ([cx, cy], deg, dx = 0, dy = 0) => `translate(${cx} ${cy}) rotate(${deg}) translate(${dx} ${dy}) translate(${-cx} ${-cy})`;
const SCARF_TURN = turn(centre("S"), -2.5, 0.05, 0.1);
const TASSEL_TURN = turn(centre("T"), 6);

function cutPieces({ grain = false } = {}) {
  const f = (id) => (grain ? ` filter="url(#${id})"` : "");
  return [
    `<g${f("sq-piece-dark")}><path d="${FACE_PATH}" fill="${INK.iron}" stroke="${INK.iron}" stroke-width="0.5" stroke-linejoin="miter"/></g>`,
    `<g${f("sq-piece")}><path d="${HOOD_PATH}" fill="${INK.patina}" fill-rule="evenodd"/></g>`,
    `<g${f("sq-piece-sm")}>${EYES.map((e) => `<rect x="${e.x + 0.06}" y="${e.y + 0.04}" width="0.88" height="1.9" fill="${INK.sticker}"/>`).join("")}</g>`,
    `<g${f("sq-piece")}><path d="${SCARF_PATH}" fill="${INK.rhod}" transform="${SCARF_TURN}"/></g>`,
    `<g${f("sq-piece-sm")}><path d="${TASSEL_PATH}" fill="${INK.rhod}" transform="${TASSEL_TURN}"/></g>`,
  ].join("");
}

// the paper filters, as in Mark.tsx MarkDefs (the face's grain is toned down to a third)
const PIECE_DEFS = `<defs>
<filter id="sq-piece" x="-15%" y="-15%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="9" numOctaves="2" seed="5" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.09  0 0 0 0 0.11  0 0 0 0 0.2  0 0 0 -0.9 0.42" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="grain"/><feMerge result="tex"><feMergeNode in="SourceGraphic"/><feMergeNode in="grain"/></feMerge><feDropShadow in="tex" dx="0.16" dy="0.28" stdDeviation="0.2" flood-color="#161D33" flood-opacity="0.34"/></filter>
<filter id="sq-piece-dark" x="-15%" y="-15%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="9" numOctaves="2" seed="5" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.09  0 0 0 0 0.11  0 0 0 0 0.2  0 0 0 -0.3 0.14" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="grain"/><feMerge result="tex"><feMergeNode in="SourceGraphic"/><feMergeNode in="grain"/></feMerge><feDropShadow in="tex" dx="0.16" dy="0.28" stdDeviation="0.2" flood-color="#161D33" flood-opacity="0.34"/></filter>
<filter id="sq-piece-sm" x="-30%" y="-30%" width="180%" height="180%"><feDropShadow dx="0.08" dy="0.14" stdDeviation="0.08" flood-color="#161D33" flood-opacity="0.4"/></filter>
</defs>`;

save("mark-cut.svg", svgDoc(18, 18, cutPieces(), { title: "Tuck's hood, cut from paper", viewBox: "-1 -1 18 18" }), "Cut-paper mark, flat: the pieces (face, hood, two eye chads, scarf, tassel) as laid, crooked scarf included; no grain or shadow.");
for (const [name, col] of Object.entries(STAMP_INK))
  save(
    `mark-stamp-${name}.svg`,
    svgDoc(18, 18, `<path d="${STAMP_PATH}" fill="${col}" fill-rule="evenodd"/>`, { title: "Tuck's hood, stamped", viewBox: "-1 -1 18 18" }),
    `Stamp mark, one ink (${name}), clean; the wear comes from the real stamp.`,
  );

/* ------------------------------------------------------------------ PNG sizes */

// Multiples of 16 keep every cell on whole pixels. 180 (Apple touch) is not one: 11 px cells
// (176) centred, with 2 px clear around.
for (const s of [16, 32, 48, 64, 128, 192, 512, 1024]) save(`mark-${s}.png`, await png(markPixel(), s), `Pixel mark, ${s} × ${s}, ${s / 16} px a cell, transparent.`);
{
  const svg = svgDoc(180, 180, pixelRects({ u: 11, ox: 2, oy: 2 }), { crisp: true });
  save("mark-180.png", await png(svg, 180), "Pixel mark, 180 × 180: 11 px cells (176) centred, 2 px clear margin, transparent.");
}

// favicon.ico: the 16, 32 and 48 PNGs inside one ICO (PNG entries, read by every current browser)
{
  const imgs = await Promise.all([16, 32, 48].map(async (s) => [s, await png(markPixel(), s)]));
  const head = Buffer.alloc(6 + 16 * imgs.length);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(imgs.length, 4);
  let offset = head.length;
  imgs.forEach(([s, buf], i) => {
    const o = 6 + i * 16;
    head.writeUInt8(s, o);
    head.writeUInt8(s, o + 1);
    head.writeUInt8(0, o + 2);
    head.writeUInt8(0, o + 3);
    head.writeUInt16LE(1, o + 4);
    head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(buf.length, o + 8);
    head.writeUInt32LE(offset, o + 12);
    offset += buf.length;
  });
  save("favicon.ico", Buffer.concat([head, ...imgs.map(([, b]) => b)]), "favicon.ico with 16, 32 and 48 px PNG entries. Copied to app/favicon.ico.");
}

/* ------------------------------------------------------------------ app icons, avatar */

// The book's avatars: the 16-cell frame at about 64% of the tile, centred as drawn (the frame,
// not the ink, so the hood keeps the air the grid gives it). Full bleed: platforms round corners.
function tile(size, ground, { round = false } = {}) {
  const u = Math.floor((size * 0.64) / N);
  const o = Math.round((size - u * N) / 2);
  const bg = round ? `<circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="${ground}"/>` : `<rect width="${size}" height="${size}" fill="${ground}"/>`;
  return svgDoc(size, size, bg + pixelRects({ u, ox: o, oy: o }), { title: "Tuck's hood", crisp: !round });
}
for (const [name, ground] of [
  ["card", INK.card],
  ["iron", INK.iron],
]) {
  save(`app-icon-${name}.svg`, tile(1024, ground), `App icon on ${name}, full bleed (the platform rounds the corners). On iron the face is the ground.`);
  for (const s of [180, 192, 512, 1024]) save(`app-icon-${name}-${s}.png`, await png(tile(s, ground), s), `App icon on ${name}, ${s} × ${s}.`);
}
save("avatar-round.svg", tile(1024, INK.card, { round: true }), "Round avatar: the mark on a card disc, transparent corners.");
for (const s of [400, 1024]) save(`avatar-round-${s}.png`, await png(tile(s, INK.card, { round: true }), s), `Round avatar, ${s} × ${s}.`);

/* ------------------------------------------------------------------ type, as outlines */

const font = (f) => opentype.parse(readFileSync(join(FONTS, f)).buffer.slice(0));
const FACE = {
  regular: font("Alegreya-Regular.woff"),
  italic: font("Alegreya-Italic.woff"),
  extrabold: font("Alegreya-ExtraBold.woff"),
  black: font("Alegreya-Black.woff"),
};

/** Glyph-by-glyph so letter-spacing and kerning both apply, the way the browser sets it. */
function setLine(f, text, x, baseline, size, tracking = 0) {
  const k = size / f.unitsPerEm;
  const glyphs = f.stringToGlyphs(text, { features: { liga: true, rlig: true } });
  let d = "";
  let pen = x;
  glyphs.forEach((g, i) => {
    d += g.getPath(pen, baseline, size).toPathData(2);
    pen += g.advanceWidth * k + tracking * size;
    if (glyphs[i + 1]) pen += f.getKerningValue(g, glyphs[i + 1]) * k;
  });
  return { d, width: pen - x };
}
const widthOf = (f, text, size, tracking = 0) => setLine(f, text, 0, 0, size, tracking).width;

/** Short items on one line, set apart by a gap (never by separator characters), like .sq-split. */
function splitLine(f, items, { x, top, size, lh, fill, gap = 0.9 }) {
  const asc = f.tables.hhea.ascender / f.unitsPerEm;
  const desc = -f.tables.hhea.descender / f.unitsPerEm;
  const L = size * lh;
  const base = top + (L - (asc + desc) * size) / 2 + asc * size;
  let pen = x;
  let d = "";
  for (const t of items) {
    const r = setLine(f, t, pen, base, size);
    d += r.d;
    pen += r.width + gap * size;
  }
  return { svg: `<path fill="${fill}" d="${d}"/>`, height: L };
}

/** Words into lines no wider than `max`. */
function wrap(f, text, size, max, tracking = 0) {
  const lines = [];
  let line = "";
  for (const w of text.split(" ")) {
    const next = line ? `${line} ${w}` : w;
    if (line && widthOf(f, next, size, tracking) > max) {
      lines.push(line);
      line = w;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** A block of text with CSS line boxes: half-leading above and below, baseline from hhea. */
function block(f, lines, { x, top, size, lh, fill, tracking = 0 }) {
  const asc = f.tables.hhea.ascender / f.unitsPerEm;
  const desc = -f.tables.hhea.descender / f.unitsPerEm;
  const L = size * lh;
  const lead = (L - (asc + desc) * size) / 2;
  const paths = lines.map((t, i) => setLine(f, t, x, top + i * L + lead + asc * size, size, tracking).d).join("");
  return { svg: `<path fill="${fill}" d="${paths}"/>`, height: lines.length * L };
}

/* ------------------------------------------------------------------ Tuck, as rects */

const STICKER = INK.sticker;
function tuckRects(frame, { s, ox, oy, sticker = true }) {
  const list = renderCells(frame);
  const byInk = new Map();
  const put = (c, col) => {
    if (!col) return;
    byInk.set(col, (byInk.get(col) ?? "") + `M${ox + c.x * s} ${oy + c.y * s}h${s}v${s}h${-s}z`);
  };
  if (sticker) edge(list).forEach((c) => put(c, STICKER));
  list.forEach((c) => put(c, PAL[c.k]));
  return [...byInk].map(([col, d]) => `<path fill="${col}" d="${d}"/>`).join("");
}

/* ------------------------------------------------------------------ OG, 1200 × 630 */

const SHADOW_DEFS = `<filter id="lifted" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="11"/></filter><filter id="laid" x="-5%" y="-50%" width="110%" height="300%"><feGaussianBlur stdDeviation="3"/></filter>`;

{
  const W = 1200;
  const H = 630;
  // squared paper: a line every 24 px, heavier every 96
  let grid = "";
  for (let p = 0; p < Math.max(W, H); p += 24) {
    const col = p % 96 === 0 ? "rgba(11,128,122,0.26)" : "rgba(11,128,122,0.13)";
    if (p < W) grid += `<rect x="${p}" y="0" width="1" height="${H}" fill="${col}"/>`;
    if (p < H) grid += `<rect x="0" y="${p}" width="${W}" height="1" fill="${col}"/>`;
  }
  // the book's template: padding 90, mark 330, gap 56, text centred on the mark
  const x = 90 + 330 + 56;
  const name = { f: FACE.black, size: 96, lh: 0.92, tracking: -0.03 };
  const line = { f: FACE.regular, size: 30, lh: 1.5, max: 18 * FACE.regular.charToGlyph("0").advanceWidth * (30 / FACE.regular.unitsPerEm) };
  const role = { f: FACE.italic, size: 22, lh: 1.5 };
  const lineLines = wrap(line.f, profile.oneLiner, line.size, line.max);
  const total = name.size * name.lh + 20 + lineLines.length * line.size * line.lh + 20 + role.size * role.lh;
  const top = (H - total) / 2;
  const a = block(name.f, [profile.name], { x, top, size: name.size, lh: name.lh, fill: INK.iron, tracking: name.tracking });
  const b = block(line.f, lineLines, { x, top: top + a.height + 20, size: line.size, lh: line.lh, fill: INK.iron });
  const c = splitLine(role.f, [profile.role, COMPANY, CITY], { x, top: top + a.height + 20 + b.height + 20, size: role.size, lh: role.lh, fill: INK.iron70, gap: 1.8 });
  const markU = 330 / 18;
  const svg = svgDoc(
    W,
    H,
    `${PIECE_DEFS}<rect width="${W}" height="${H}" fill="${INK.card}"/>${grid}<g transform="translate(${90 + markU} ${(H - 330) / 2 + markU}) scale(${markU})">${cutPieces({ grain: true })}</g>${a.svg}${b.svg}${c.svg}`,
    { title: `${profile.name}: ${profile.oneLiner}` },
  );
  save("og.svg", svg, "Open Graph cover, 1200 × 630, squared paper. Text is outlined.");
  save("og.png", await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer(), "Open Graph cover, 1200 × 630 PNG.");
}

/* ------------------------------------------------------------------ LinkedIn, 1584 × 396 */

{
  const W = 1584;
  const H = 396;
  // chipboard: the fibre texture from tokens.css, tiled
  const fibre = `<filter id="fibre" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" seed="4" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .32  0 0 0 0 .26  0 0 0 0 .18  2.6 0 0 0 -1.55"/></filter><pattern id="chip" width="260" height="260" patternUnits="userSpaceOnUse"><rect width="260" height="260" filter="url(#fibre)"/></pattern>`;
  // the sheet: 640 wide, padding 30 / 36, turned a degree, lifted
  const sx = 520;
  const sy = 64;
  const sw = 640;
  const inner = sw - 72;
  // one line if it fits; otherwise break before "at", so the company doesn't sit alone
  const roleLine = `${profile.role} at ${COMPANY}`;
  const roleLines = widthOf(FACE.extrabold, roleLine, 44) <= inner ? [roleLine] : [profile.role, `at ${COMPANY}`];
  const subLines = wrap(FACE.regular, `Agents and the production parts that make them hold up. ${CITY}.`, 22, inner);
  const r = block(FACE.extrabold, roleLines, { x: sx + 36, top: sy + 30, size: 44, lh: 1.05, fill: INK.iron });
  const s = block(FACE.regular, subLines, { x: sx + 36, top: sy + 30 + r.height + 10, size: 22, lh: 1.5, fill: INK.iron70 });
  const sh = 30 + r.height + 10 + s.height + 30;
  const cx = sx + sw / 2;
  const cy = sy + sh / 2;
  const sheet = `<g transform="rotate(-1 ${cx} ${cy})"><rect x="${sx + 8}" y="${sy + 14 + 8}" width="${sw - 16}" height="${sh - 16}" fill="rgba(22,29,51,0.3)" filter="url(#lifted)"/><rect x="${sx}" y="${sy + 1}" width="${sw}" height="${sh}" fill="rgba(22,29,51,0.06)"/><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="${INK.card}"/>${r.svg}${s.svg}</g>`;
  // the strip Tuck walks, patina with sticker ticks
  let ticks = "";
  for (let x = 420; x < W; x += 12) ticks += `<rect x="${x}" y="310" width="6" height="26" fill="rgba(255,253,248,0.16)"/>`;
  const strip = `<rect x="421" y="312" width="${W - 422}" height="26" fill="rgba(22,29,51,0.18)" filter="url(#laid)"/><rect x="420" y="311" width="${W - 420}" height="26" fill="rgba(22,29,51,0.08)"/><rect x="420" y="310" width="${W - 420}" height="26" fill="${INK.patina}"/>${ticks}`;
  // his prints behind him, fading in
  const prints = Array.from({ length: 8 }, (_, i) => `<rect x="${940 + i * 30}" y="${300 + (i % 2 ? 0 : 7)}" width="12" height="6" fill="${INK.iron}" opacity="${(0.15 + (i / 8) * 0.7).toFixed(3)}"/>`).join("");
  // Tuck: walk, first frame, 7 px a cell, as the Sprite in the template (ox 2, oy 2 cells)
  const tk = `<g shape-rendering="crispEdges">${tuckRects(ANIM.walk.frames[0], { s: 7, ox: 1172 + 14, oy: 150 + 14 })}</g>`;
  const markU = 220 / 18;
  const mark = `<g transform="translate(${W - 34 - 220 + markU} ${52 + markU}) scale(${markU})">${cutPieces({ grain: true })}</g>`;
  const svg = svgDoc(
    W,
    H,
    `<defs>${fibre}${SHADOW_DEFS}</defs>${PIECE_DEFS}<rect width="${W}" height="${H}" fill="${INK.chip}"/><rect width="${W}" height="${H}" fill="url(#chip)"/>${sheet}${strip}${prints}${tk}${mark}`,
    { title: `${profile.name}, ${profile.role} at ${COMPANY}` },
  );
  save("linkedin-banner.svg", svg, "LinkedIn banner, 1584 × 396, chipboard. The photo covers the bottom left, so that corner stays empty.");
  save("linkedin-banner.png", await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toBuffer(), "LinkedIn banner, 1584 × 396 PNG.");
}

/* ------------------------------------------------------------------ Tuck sprite sheet */

{
  // one row per animation (plus the model-sheet views), one column per frame, every frame in the
  // same box so the feet line up. Drawn as on the site: facing right, with the die-cut sticker edge.
  const rows = [...Object.entries(ANIM).map(([name, a]) => ({ name, fps: a.fps, loop: a.loop !== false, frames: a.frames })), { name: "views", fps: 0, loop: false, frames: VIEWS.map((v) => v.frame), labels: VIEWS.map((v) => v.id) }];
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const r of rows)
    for (const f of r.frames) {
      const list = renderCells(f);
      for (const c of [...list, ...edge(list)]) {
        x0 = Math.min(x0, c.x);
        y0 = Math.min(y0, c.y);
        x1 = Math.max(x1, c.x);
        y1 = Math.max(y1, c.y);
      }
    }
  const cw = x1 - x0 + 1;
  const ch = y1 - y0 + 1;
  const cols = Math.max(...rows.map((r) => r.frames.length));
  const sheet = (s) => {
    let body = "";
    rows.forEach((r, ri) => r.frames.forEach((f, fi) => (body += tuckRects(f, { s, ox: (fi * cw - x0) * s, oy: (ri * ch - y0) * s }))));
    return svgDoc(cols * cw * s, rows.length * ch * s, body, { crisp: true });
  };
  save("tuck-sheet.png", await png(sheet(1), cols * cw, rows.length * ch), `Tuck sprite sheet, 1 px a cell: ${rows.length} rows × up to ${cols} frames, each frame ${cw} × ${ch}.`);
  save("tuck-sheet@4x.png", await png(sheet(4), cols * cw * 4, rows.length * ch * 4), "The same sheet at 4 px a cell. Scale with nearest neighbour only.");
  const map = {
    image: "tuck-sheet.png",
    image4x: "tuck-sheet@4x.png",
    frame: { w: cw, h: ch },
    // where the sprite's own cell (0, 0) sits inside each frame box
    origin: { x: -x0, y: -y0 },
    // to face left, mirror each frame about this sprite x (cells); his feet sit on half of it
    mirrorAxis: AXIS,
    facing: "right",
    stickerEdge: true,
    rows: rows.map((r, ri) => ({
      name: r.name,
      fps: r.fps,
      loop: r.loop,
      y: ri * ch,
      frames: r.frames.map((_, fi) => ({ x: fi * cw, y: ri * ch, w: cw, h: ch, ...(r.labels ? { label: r.labels[fi] } : {}) })),
    })),
    palette: { ...PAL, sticker: STICKER },
  };
  save("tuck-sheet.json", `${JSON.stringify(map, null, 2)}\n`, "Frame map for the sheet: rows, fps, loop, frame rects (1× px), origin, mirror axis, palette.");
}

/* ------------------------------------------------------------------ README */

{
  const lines = [
    "# Squared brand files",
    "",
    "Generated by `node scripts/brand/squared-assets.mjs` from the mark grid (`components/squared/grid.ts`), the inks (`components/squared/tokens.ts`) and Tuck's frames (`components/squared/tuck/sprites.ts`). Don't edit these by hand: change the source and run the script again.",
    "",
    "The site uses `favicon.ico`, `app-icon-card-192.png` and `app-icon-card-180.png` (copied into `app/` as favicon.ico, icon.png and apple-icon.png), `app-icon-card-512.png` in the web manifest, and `og.png` as the link preview.",
    "",
    "Rules that travel with the files: the mark is a mark, never a name. Pixel versions scale by whole pixels only (multiples of 16, nearest neighbour). Nothing below 16 px. Never recolour the face.",
    "",
    "| File | What it is |",
    "| --- | --- |",
    ...written.map(([n, w]) => `| \`${n}\` | ${w} |`),
    "| `README.md` | This list. |",
    "",
  ];
  writeFileSync(join(OUT, "README.md"), lines.join("\n"));
}

/* ------------------------------------------------------------------ the site's icons */

// Next's metadata file conventions read these from app/: the favicon, the tab icon, the apple-touch icon
for (const [from, to] of [
  ["favicon.ico", "favicon.ico"],
  ["app-icon-card-192.png", "icon.png"],
  ["app-icon-card-180.png", "apple-icon.png"],
])
  copyFileSync(join(OUT, from), join(ROOT, "app", to));

console.log(`wrote ${written.length + 1} files to ${OUT.replace(`${ROOT}/`, "")}, and 3 icons to app/`);
