# Squared: Tuck on paper and pixels

> **Superseded.** This was the option write-up. The final spec is [squared.md](squared.md), and the live book is now `/docs/squared`. Kept as history.

Identity option `mix` for Henil Gajjar. Live book: `/docs/tuck/mix` (code in `app/docs/tuck/mix/`).
The page's Spec section and this file carry the same words; the page typesets `app/docs/tuck/mix/doc.ts`.

> My work is putting exact things in messy places. Pipelines over 20M records. Models inside a chip test. So here, a pixel creature lives on real paper.

## Idea

Squared puts a pixel creature on real paper. The digital layer (Tuck, numbers before they're checked, anything live) is drawn in pixels. Everything settled is paper and print: cut, taped, stamped, pressed.

The meeting point is the signature: things arrive as pixels and get printed. A number shows up as a 3 × 5 pixel figure; once it's true and on screen its cells drop out like punched chads and the printed figure is underneath.

## Principles

- Pixels are live, paper is settled. A thing is one or the other at any moment; the change from one to the other is the show.
- Everything is a stock you could buy: card, squared, lined, sticker, chipboard, tape.
- Paper has weight. It lifts, lays down and casts a soft short shadow. Pixels don't; they jump whole cells.
- Three inks. Iron for words, patina for Tuck and the mark, rhodamine for the one thing to press.
- Few words. First person for Henil, deadpan pixels for Tuck.

## Logo

The logo is a mark: Tuck's hood, drawn on a 16 × 16 grid. It is not a name, not a letter h, not a lowercase wordmark.

- Pixel version for screens: one rect per cell, crisp edges. Sizes are whole multiples of 16 (16, 32, 48, 64, 128...). Never below 16.
- Cut version for print, motion and big moments: four pieces of paper (iron face, patina hood with the face hole, rhodamine scarf and tassel, two paper chads for eyes) with real shadows.
- Printed version: one ink, rubber-stamp wear. Iron, patina deep or rhodamine.
- Clear space: two cells on every side. Minimum: 16px on screen, 8mm in print.
- On iron the face is the ground. On patina use one-colour sticker white; on rhodamine, one-colour iron.
- Secondary lockup: mark plus Henil Gajjar in Alegreya 800, name cap height equal to the hood's height. Only where the name must be said.
- Don't rotate, round off, stretch, outline, recolour the face, or add gradients or gloss.
- Motion: cells stamp in row by row, top to bottom, 55ms a row; the pixels lift away and the cut pieces settle as paper; then a blink every 4s.

## Palette tokens

| Token | Hex | Role |
| --- | --- | --- |
| `--tm-card` | `#F2EDE1` | Paper. The default page. |
| `--tm-sticker` | `#FFFDF8` | Top stock, stickers, Tuck's die-cut edge. |
| `--tm-chip` | `#D8CFBC` | Chipboard desk, backing boards. |
| `--tm-iron` | `#161D33` | Text, outlines, Tuck's face. Night paper. |
| `--tm-iron-70` | `#4A5068` | Second-level text (6.8:1 on card). |
| `--tm-patina` | `#0B807A` | Tuck's cloak, the mark, done states. |
| `--tm-patina-deep` | `#075C58` | Patina for small text (6.7:1 on card). |
| `--tm-rhod` | `#E5336B` | The one action, now, the scarf. |
| `--tm-rhod-deep` | `#AE1F4E` | Rhodamine for small text (5.8:1 on card). |
| Night: --tm-carbon | `#222B45` | Sheets on the night desk. |
| Night: patina lit | `#3CC2B4` | 7.6:1 on iron. |
| Night: rhodamine lit | `#FF6B93` | 6.2:1 on iron. |

## Type scale

Alegreya (Huerta Tipográfica) for everything printed. Pixelify Sans for Tuck's voice, live states and numbers before they print.

| Step | Size / line | Face |
| --- | --- | --- |
| Poster | 120 / 108 | Alegreya 900 |
| Title | 64 / 64 | Alegreya 800 |
| Head | 40 / 42 | Alegreya 800 |
| Sub | 24 / 30 | Alegreya 700 |
| Body | 19 / 28.5 | Alegreya 400 |
| Note | 15 / 22 | Alegreya 400 italic |
| Pixel | 22 / 22 | Pixelify Sans 500 |
| Pixel small | 15 / 16.5 | Pixelify Sans 500 |

- Sentence case. No letter-spaced capitals.
- Pixelify never below 15px, never italic, never more than one line.
- Italic Alegreya is the pencil: notes and captions, never headings.

## Spacing and layout

- One square = 24px. Spacing tokens: hair 4, nib 8, pinch 12, square 24, two 48, three 72, five 120.
- Sheets are 49 squares (1176px) wide, 12 columns, one-square gutters.
- Sheets may overlap and tilt up to 2°. Content inside a sheet stays square to it.
- Heights: printed (no shadow), laid (0 1px 0 + 0 3px 6px at 18%), lifted (0 14px 22px -8px at 30%), held (0 26px 36px -10px at 28%).

## Motion tokens

| Token | Value | Use |
| --- | --- | --- |
| `--tm-frame` | steps(1), 10 fps | Tuck and anything made of pixels |
| `--tm-lay` | 320ms cubic-bezier(.3,1.5,.5,1) | Paper put down |
| `--tm-lift` | 180ms cubic-bezier(.2,.8,.2,1) | Paper picked up |
| `--tm-press` | 90ms in, 260ms out | Buttons |
| `--tm-punch` | 600ms cubic-bezier(.5,0,.9,.6), 0–260ms stagger | Pixels dropping out as chads |
| `--tm-ink` | 420ms ease-out | Print spreading in |
| `--tm-dry` | 7s linear | Footprints fading |
| `--tm-blink` | 120ms every 4s | The mark and Tuck |

## Character rules

- Tuck is a pixel sprite, 22 × 24 cells, shown at whole multiples only. Never rotated, smoothed or scaled to a fraction.
- In this world he is a die-cut sticker: one cell of sticker white around his outline and one soft paper shadow. Lifted, the shadow moves out and softens.
- Inks: patina cloak (#0B807A, shade #075C58), rhodamine scarf (#E5336B, shade #AE1F4E), iron face and outline, sticker-white eyes.
- He stands on real edges (headings, cards, tape strips, buttons), falls when they end, climbs what he bumps into, can be picked up and thrown.
- He leaves iron footprints that dry in 7 seconds. He carries numbers to their projects and presses them into print. He can walk the timeline end to end.
- He speaks in Pixelify, a few words, deadpan. He never speaks for Henil, never covers what you're reading, never sparkles or blushes, never appears twice.
- UI states: hello (wave), loading (carries a chip), empty (knocks on an empty box), error (looks at a torn sheet), success (cheers in falling chads), 404 (by a blank signpost).

## Component specs

- Button, press: rhodamine card, iron Alegreya 700 at 19px, 2px iron edge below. Pressed: moves 2px into the card and the edge disappears. One per view.
- Button, plain: sticker stock, iron outline, laid shadow. Line: text with a pixel underline.
- Nav: index tabs. The current tab is in front and shares the sheet's stock.
- Project card: lined index card with a ring hole, the number as a punch figure (pixels, then print), label in italic, name in Alegreya 700, tags in a plain line.
- Ask: one line on lined paper, a press button, and Tuck thinking while you type. It opens mail to the real address.
- Toast: a receipt slip that slides up from the bottom edge with a torn top. 2.6s.
- Tooltip: a small sticker note, taped, above the term. Opens on hover and focus.
- Timeline: squared paper, one square per month, heavy line on each January, the story's chapters as index tabs, each role or degree a strip of tape cut to its months (patina for jobs, chipboard for leading and teaching, white label for degrees), a rhodamine pin for now. The long strip is a ledge Tuck walks end to end.

## Accessibility

- Body text is iron on card, 14.3:1. Small coloured text uses the deep tints (all above 5.7:1).
- Rhodamine with iron is 4.0:1, so the press button's label is 19px bold (large text, AA).
- Patina on card is 4.1:1: fine for the mark and large type, not for small text.
- Everything Tuck does is decoration: the canvas is aria-hidden, his lines go to a polite live region, and every job he does has a plain button that works without him.
- Reduced motion: Tuck sits on the title and stays, numbers arrive printed, nothing lifts, falls or stamps in.
- Pixel type is never used for anything you need to read twice.

## Mark explorations

| Idea | Verdict |
| --- | --- |
| Hood | Kept. Tuck's hood, tip, face hollow, two eye cells and scarf on 16 × 16. Reads at 16px because it was drawn there; each colour is one closed shape, so it cuts, stamps and stitches. |
| Curl | Out. The hood tip alone reads as an @ at small sizes. |
| Hollow | Out. Two eyes in a dark blob could be anyone's mascot. |
| Ticket | Kept as a device only: the mark plus an H·G monogram on a perforated stamp, for stickers and print. Never the logo. |

## Files

- `grid.ts`: the mark as cells, the outline tracer for the cut version, the 3 × 5 pixel numerals.
- `Mark.tsx`: pixel, cut-paper and stamped marks, shared SVG filters.
- `sprites.ts`, `draw.ts`, `Sprite.tsx`: Tuck's sprite sheet (recoloured) and the sticker renderer.
- `Tuck.tsx`: Tuck loose on the page: ledges, physics, jobs, footprints, the timeline walk.
- `Timeline.tsx`: the career on squared paper (data from `content/experience.ts` and `content/profile.ts`).
- `Parts.tsx`, `SheetsA.tsx`, `SheetsB.tsx`, `Templates.tsx`, `Spec.tsx`: the book.
