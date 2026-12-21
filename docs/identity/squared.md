# Squared — Henil Gajjar's identity

**Status:** final. Chosen by Henil on 2026-12-21 ("I freaking loved squared. Let's go with it.").
**Live reference:** `/docs/squared` (the identity book, every specimen live).
**Code:** `components/squared/` (the system) and `app/docs/squared/` (the book).
**Assets:** `public/brand/squared/` (see its README).

This file is the source of truth for the identity. If the book and this file disagree, fix whichever is wrong and keep them in step.

---

## 1. The idea

> My work is putting exact things in messy places. Pipelines over 20M records. Models inside a chip test. So here, a pixel creature lives on real paper.

Squared is a pixel creature living on real paper. Anything live or digital is drawn in pixels: Tuck, numbers before they're checked, states that are still happening. Anything settled is paper and print: cut, taped, stamped, pressed.

The show is the moment one becomes the other. A number arrives as a 3 × 5 pixel figure. Once it's on screen and true, its cells drop out like punched chads and the printed figure is underneath.

## 2. Principles

1. **Pixels are live, paper is settled.** A thing is one or the other at any moment. The change from one to the other is the show.
2. **Everything is a stock you could buy.** Card, squared paper, lined paper, sticker sheet, chipboard, tape. No glass, no gradients, no glow.
3. **Paper has weight; pixels don't.** Paper lifts, lays down and casts a short soft shadow. Pixels jump a whole cell at a time and never ease.
4. **Three inks.** Iron for words. Patina for Tuck and the mark. Rhodamine for the one thing to press.
5. **Few words.** Henil speaks in plain first person. Tuck speaks in a few deadpan pixels.
6. **Everything Tuck does is optional.** He is the personality, never the only way to do something.

## 3. Voice

**Henil** (headings, body, captions):

- First person, plain, short. Sentences a person would say out loud.
- Real facts only, from `content/*.ts`. Never invent numbers, employers, availability or opinions.
- No hype words (revolutionary, cutting-edge, passionate, leverage, seamless), no AI tells, no em-dash flourishes, no rhetorical triplets.
- Sentence case everywhere. No letter-spaced capitals.

**Tuck** (speech, UI states, the activity log):

- Pixelify Sans, one line, a few words. Deadpan. Never exclamation marks.
- He has his own opinions and never speaks for Henil.
- Canon lines: "Oh. You scrolled." · "Put me down. Politely." · "That number's real. I checked." · "I wasn't asleep." · "Mind the ink. It's wet." · "Nothing here yet. I looked twice."

## 4. Logo

The logo is a **mark**: Tuck's hood on a 16 × 16 grid, showing the curled tip, the dark face hollow with two eye cells, and the scarf. It is not a name, not the letter h, and not a wordmark.

### Three forms, one drawing

| Form | Where | How |
| --- | --- | --- |
| **Pixel** | Screens, favicon, UI | One square per cell, crisp edges. Whole multiples of 16 only: 16, 32, 48, 64, 128… Never below 16. |
| **Cut** | Big moments, motion, print | Four pieces of paper with real shadows: iron face, patina hood with the face hole, rhodamine scarf and tassel, and two paper chads for eyes. |
| **Stamp** | Print, stickers, seals | One ink with rubber-stamp wear, in iron, patina deep or rhodamine. |

### Rules

- **Clear space:** two cells on every side. **Minimum size:** 16px on screen, 8mm in print.
- **Colourways:**
  - patina on card (primary);
  - on iron, the face is the ground showing through;
  - on patina, one-colour sticker white;
  - on rhodamine, one-colour iron.
- **Secondary lockup:** the mark plus "Henil Gajjar" in Alegreya 800, with the name's cap height equal to the hood's height. Use it only where the name must be said (résumé, slide footer, email signature).
- **Ticket device:** the mark with an H·G monogram on a perforated stamp. For stickers and print only, never as the logo.
- **Motion:** cells stamp in row by row, top to bottom, 55ms a row. The pixels lift away and the cut pieces settle as paper. Then a blink every 4s.
- **Don't:**
  - rotate, round off, stretch or outline it;
  - recolour the face;
  - add gradients, gloss or glow;
  - scale it to a fraction of a cell;
  - set the name as the logo.

### Why the hood

It is Tuck with everything else taken away, so the mark and the character are one thing: you meet him on the page, then see him in the tab. It reads at 16px because it was drawn there first. Each colour is one closed shape, so it cuts, stamps and stitches without redrawing.

**Rejected:**
- The curl, because it reads as an @.
- The hollow, because two eyes in a blob could be anyone's mascot.

## 5. Colour

### Day (default)

| Token | Hex | Role |
| --- | --- | --- |
| Card | `#F2EDE1` | Paper, the default page |
| Sticker | `#FFFDF8` | Top stock, stickers, Tuck's die-cut edge |
| Chipboard | `#D8CFBC` | The desk, backing boards |
| Iron | `#161D33` | Iron-gall ink, blue-black. Text, outlines, Tuck's face |
| Iron 70 | `#4A5068` | Second-level text (6.8:1 on card) |
| Patina | `#0B807A` | Tuck's cloak, the mark, done states |
| Patina deep | `#075C58` | Patina for small text (6.7:1 on card) |
| Rhodamine | `#E5336B` | The one action, "now", the scarf |
| Rhodamine deep | `#AE1F4E` | Rhodamine for small text (5.8:1 on card) |

### Night

| Token | Hex | Role |
| --- | --- | --- |
| Iron | `#161D33` | The night desk |
| Carbon | `#222B45` | Sheets on the night desk |
| Patina lit | `#3CC2B4` | Patina on night (7.6:1 on iron) |
| Rhodamine lit | `#FF6B93` | Rhodamine on night (6.2:1 on iron) |

### Proportion and rules

- Roughly 70% paper (card, sticker, chipboard), 20% iron, 8% patina and 2% rhodamine.
- **One rhodamine action per view.** If two things are pink, one of them is wrong.
- Patina on card is 4.1:1: use it for the mark and large type, never small text (use patina deep).
- Rhodamine is a fill colour. Text on it is iron at 19px bold or larger.

## 6. Type

- **Alegreya** (Huerta Tipográfica) for everything printed. Its 900 weight reads like wood type.
- **Pixelify Sans** for Tuck's voice, live states, and numbers before they print.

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

- Sentence case. No letter-spaced capitals, no tiny mono labels.
- Pixelify Sans is never below 15px, never italic, and never more than one line. Never use it for anything you need to read twice.
- Italic Alegreya is the pencil: notes and captions, never headings.

## 7. Layout and surfaces

- **The square:** one square = 24px. The squared-paper grid is the layout grid.
- **Spacing:** hair 4 · nib 8 · pinch 12 · square 24 · two 48 · three 72 · five 120.
- **Sheets:** 49 squares (1176px) wide, 12 columns, one-square gutters. Sheets may overlap and tilt up to 2°; content inside a sheet stays square to it.
- **Stocks:**
  - card (default);
  - squared (grids, data, the timeline);
  - lined (asks, notes);
  - sticker (things you can pick up);
  - chipboard (the desk);
  - tape (holding things, timeline spans).
- **Heights:**

  | Height | Shadow |
  | --- | --- |
  | Printed | none |
  | Laid | `0 1px 0` + `0 3px 6px` at 18% |
  | Lifted | `0 14px 22px -8px` at 30% |
  | Held | `0 26px 36px -10px` at 28% |

- **Texture:** fine paper grain on stocks. Toned down on dark pieces so it never reads as speckle.

## 8. Motion and interaction

### Tokens

| Token | Value | Use |
| --- | --- | --- |
| frame | `steps(1)`, 10 fps | Tuck and anything made of pixels |
| lay | 320ms `cubic-bezier(.3,1.5,.5,1)` | Paper put down |
| lift | 180ms `cubic-bezier(.2,.8,.2,1)` | Paper picked up |
| press | 90ms in, 260ms out | Buttons |
| punch | 600ms `cubic-bezier(.5,0,.9,.6)`, 0–260ms stagger | Pixels dropping out as chads |
| ink | 420ms ease-out | Print spreading in |
| dry | 7s linear | Footprints fading |
| blink | 120ms every 4s | The mark and Tuck |

### Signature interactions

| Interaction | What happens |
| --- | --- |
| **Punch** | Numbers arrive as 3 × 5 pixel figures. On screen, their cells fall out like chads and the printed Alegreya 900 figure is underneath. |
| **Sticker** | Tuck is a die-cut sticker with a one-cell white edge and a paper shadow. The shadow grows and softens when he's lifted or falling. |
| **Footprints** | His boots leave iron prints that dry and fade over 7s. |
| **Own head** | On the cover, the top of the giant cut mark is a ledge he lands on. Its cells line up exactly with the squared paper. |
| **Press** | The one rhodamine button sinks 2px into the card and its edge disappears. |
| **Tabs** | Index tabs are the nav. The current tab comes to the front and shares the sheet's stock. |
| **Receipt** | Toasts slide up from the bottom edge as a receipt slip with a torn top, for 2.6s. |
| **Walk it** | Tuck walks the timeline's long strip end to end, reading each chapter as he passes. |

### Rules

- Pixels jump whole cells and never tween. Paper eases.
- Nothing fades in from nothing: it's printed, laid down, stamped or punched.
- **Reduced motion:** Tuck sits on the title and stays. Numbers arrive already printed. Nothing lifts, falls or stamps in.

## 9. Tuck

**Who:** a small hooded figure who came with the site and decided to stay. He is the desktop-pet half of the identity.

**Personality:**

| Trait | How it shows |
| --- | --- |
| Tidy | Puts numbers back where they belong. Presses them flat. |
| Curious | Knocks on cards to check they aren't hollow. |
| Deadpan | Unimpressed by hype. Impressed by things that work. |
| Stubborn | Kicks when picked up. Never actually leaves. |

**Look:**
- A pixel sprite, 22 × 24 cells, shown at whole multiples only.
- Patina cloak (`#0B807A`, shade `#075C58`), rhodamine scarf (`#E5336B`, shade `#AE1F4E`), iron face and outline, sticker-white eyes.
- The hood tip curls; it stands up when he's startled and droops when he's tired.
- In this world he's a die-cut sticker: a one-cell sticker-white edge and one soft paper shadow.

**Animations:** idle, blink, walk, climb, sit with legs dangling, fall, land, held, struggle, carry, read, think, wave, cheer, yawn, knock, peek, sleep.

**What he does:**
- Stands on real things: headings, tape strips, cards, buttons. Falls when the floor ends and climbs what he bumps into.
- Can be picked up by the hood and thrown.
- Leaves footprints that dry.
- Carries a number to the project it came from and presses it into print.
- Thinks while you type in the ask field.
- Walks the timeline. Follows you down the page by dropping in or peeking from the side.
- Naps after about half a minute alone and wakes when you come back.
- Changes his greeting with the time of day.

**House rules — he never:**
- covers text you're reading or a button you're about to press. House rule: he only lands, sits or reads where the space above is clear. If scrolling slides words under him, he moves to the nearest clear spot within 0.35s, or steps off;
- talks for Henil;
- sparkles, blushes or does a little heart;
- gets rotated, smoothed or scaled to a fraction of a pixel;
- appears twice on one page.

**UI states:**

| State | Scene |
| --- | --- |
| Hello | waves |
| Loading | carries a chip |
| Empty | knocks on an empty box |
| Error | looks at a torn sheet |
| Success | cheers in falling chads |
| 404 | stands by a blank signpost |

## 10. Components

| Component | Spec |
| --- | --- |
| Button, press | Rhodamine card, iron Alegreya 700 at 19px, 2px iron edge below. Pressed: moves 2px into the card and the edge disappears. One per view. |
| Button, plain | Sticker stock, iron outline, laid shadow. |
| Button, line | Text with a pixel underline. |
| Nav | Index tabs. The current tab is in front, in the sheet's stock. |
| Project card | Lined index card with a ring hole. The number is a punch figure (pixels, then print). Label in italic, name in Alegreya 700, tags in one plain line. |
| Ask / contact | One line on lined paper with a press button. Tuck thinks while you type. Sending opens mail to the real address. |
| Toast | Receipt slip from the bottom edge, torn top, 2.6s. |
| Tooltip | A small taped sticker note above the term. Opens on hover and on focus. |
| Timeline | See below. |

## 11. Timeline

Trace's career timeline, on squared paper:

- One square per month, with a heavy line on each January and years along the top.
- The story's chapters are index tabs: Ahmedabad, Hyperlab, Boston, Waters.
- Each role or degree is a strip of tape cut to its months: patina for jobs, chipboard for leading and teaching, white label for degrees. A rhodamine pin marks now.
- Clicking a strip opens its details below.
- The long "So far" strip is a ledge. "Walk it with Tuck" sends him end to end, leaving footprints and reading each chapter as he passes.
- Data comes from `content/experience.ts` and `content/profile.ts`.

## 12. Applications

| Where | What |
| --- | --- |
| Site favicon / tab | Pixel mark, patina on card, 16/32/48 |
| App icon / apple-touch | Square mark on card (light) or on iron (dark), 180/192/512 |
| Social avatar | Round crop of the square icon |
| Home hero | The giant cut mark with Tuck on its head, the idea line, Tuck's controls |
| Project page | Squared sheet: punch number, what I did, specs, stack, links |
| Link preview (OG) | 1200 × 630 card with mark, line, one punch number |
| LinkedIn banner | 1584 × 396; keeps the left third clear for the profile photo |
| Talk slide | 1920 × 1080 squared sheet, one punch number per slide |
| Résumé header | Secondary lockup, role, contact line (email only, never the phone) |

Every template is drawn at true ratio in the book's Templates section. The finished files are in `public/brand/squared/`.

## 13. Accessibility

- Body text is iron on card (14.3:1). Small coloured text uses the deep tints, all above 5.7:1.
- Rhodamine with iron is 4.0:1, so the press button's label is always 19px bold (large text, AA).
- Tuck's canvas is an image with a plain label. His speech bubble is hidden from screen readers and there is no live region, so he never talks over the page. Every job he does has a plain button that works without him.
- Keyboard focus is visible on every interactive thing. Tooltips open on focus, not just hover.
- Pixel type is never the only carrier of information you need.
- Touch targets are at least 44px, measured. Small controls get an invisible extender, so nothing looks bigger than drawn.
- Focus ring: 3px rhodamine (`--sq-focus`), offset 3px. The Ask field's underline thickens instead.
- No horizontal scroll at 390 or 768. Grids collapse to `minmax(0, 1fr)`, never bare `1fr`.

## 14. Implementation

Everything below is in `components/squared/` and imported from `@/components/squared`. The book at `/docs/squared` uses only these parts (the book's source still sits in `app/docs/tuck/mix/`; the old `/docs/tuck/mix` URL redirects here).

### Setup

```tsx
import { SquaredRoot } from "@/components/squared";

<SquaredRoot>{children}</SquaredRoot>            // day
<SquaredRoot data-sq-theme="night">…</SquaredRoot> // night
```

`SquaredRoot` renders the `.sq` wrapper, loads `tokens.css`, `squared.css` and the two fonts, and renders `MarkDefs`. Nothing is set on `:root`. Every token is a `--sq-*` custom property scoped to `.sq`. Night swaps role tokens only. Keyframes are prefixed `sq-`.

### Files

| File | What's in it |
| --- | --- |
| `tokens.css` / `tokens.ts` | Inks, roles, type steps, space, radius, shadows, motion; `contrast()` and the measured `PAIRS` |
| `fonts.ts` | `printFont` (Alegreya, `--sq-font-print`), `pixelFont` (Pixelify Sans, `--sq-font-pixel`) |
| `squared.css` | All component styles |
| `grid.ts` | Mark grids (`HOOD`, `HOOD_BLINK`), `MARK_INK`, `MARK_HEX`, `cellsOf`, `trace`, `pixelText` |
| `Mark.tsx` | `Mark` and its three forms, `COLOURWAYS` |
| `PunchNumber.tsx` | `PunchNumber`, `PixelNumber` |
| `Timeline.tsx`, `timeline-data.ts` | The timeline and its date helpers (`monthNow`, `spans`, `chapters`) |
| `Paper`, `Tape`, `Sticker`, `Tabs`, `Button`, `Field`, `Toast`, `Tooltip`, `ProjectCard` | Surface and UI primitives |
| `tuck/` | `Tuck.tsx` (engine), `control.ts` (command bus, log, position feed), `sprites.ts`, `draw.ts`, `Sprite.tsx` |

### Main APIs

- **Mark:** `<Mark variant="pixel" size={64} />`, `variant="cut" lift`, `variant="stamp" ink="iron" | "patina-deep" | "rhodamine"`. Pixel sizes round to whole cells; `blink` is on by default.
- **Tuck:** `<Tuck ledgeSelector="[data-ledge]" />`. Mark ledges with `data-ledge`, his start with `data-spawn`, and anything he may ignore with `data-tuck-ignore`. Drive him with `useTuck()`, a `ref` or the `tuck` object: `call`, `wave`, `read`, `nap`, `cheer`, `knock`, `say`, `think`, `carry`, `tour`, `goto`. Read where he is with `useTuckPosition()`; listen to him with `useTuckLog()`. Commands travel on the window event `sq:tuck`.
- **PunchNumber:** `<PunchNumber value="20M+" />` punches once it's 90% visible. `<PixelNumber />` is the static form. Both are labelled images.
- **Timeline:** `<Timeline now={monthNow()} />`. Strips are buttons with `aria-pressed`; "Walk it" calls `tuck.tour`.

### Assets

`node scripts/brand/squared-assets.mjs` regenerates `public/brand/squared/` (41 files, about half a second) from the real grid, tokens and sprites. The files are listed in that folder's `README.md`: mark SVGs (pixel, one-colour, cut, stamp), mark PNGs 16–1024, `favicon.ico`, app icons on card and iron, round avatar, `og.png`, `linkedin-banner.png`, and the Tuck sprite sheet with its JSON. Cover text is outlined from fonts vendored in `scripts/brand/fonts/` (OFL).

Known gaps: the stamp SVGs are clean (the wear is a CSS mask on the site), and the cover grain renders slightly fainter than in Chrome.

### Not yet

The live site still runs the old look. Its favicon and metadata are unchanged until the owner approves applying Squared.

## 15. How we got here

These were explored and rejected between 2026-12-20 and 2026-12-21. Kept here so nobody re-proposes them:

| Round | Verdict |
| --- | --- |
| Datasheet / route B | The old game-era brand: too choppy. |
| /docs/identity | Used his photo as the face of everything. Never again. |
| Margin, Scope, Cub | Résumé-literal themes. Dot and Margin were liked but parked. |
| /docs/feel | Six websites when he asked for languages. |
| Glint, Bitling, Crease, Aura, Pace | Same template; lowercase "henil" with an "h" icon; no character; "looks Claude generated". |
| Rook, Mox, Paper Cut | Real characters. Paper Cut's craft and palette were liked. |
| Tuck | Liked as a character; his old palette wasn't. |
| Paper, Pixel | The two sibling worlds of Squared. |

What carried into Squared:
- Tuck, from the pixel pal round;
- the paper craft, from Paper Cut;
- the timeline, from Trace;
- the restraint of Dot's and Trace's palettes.
