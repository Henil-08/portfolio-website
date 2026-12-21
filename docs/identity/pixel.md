# Tuck · Pixel: identity spec

Live book: `/docs/tuck/pixel` (code in `app/docs/tuck/pixel/`).

> I like small things that do real work without a fuss. Tuck is that, in a hood.
> Every pixel on this page sits on one grid, because the exact part is the part I care about.

The world is Tuck's pixel world done properly: one pixel size for everything (the character, the
mark, borders, notches, shadows, dither), a quiet ground, one colour that points and one used like
salt.

## Principles

1. **One pixel.** Everything sits on `--u`. If it can't be drawn in whole cells, it doesn't ship.
2. **Quiet ground, one pointer.** Chalk and Pitch carry the page. Iris marks the next action.
   Lamp appears once per screen, at most twice.
3. **Earn the character.** Tuck does real jobs (carries numbers to their projects, walks the
   timeline, thinks while you type). He never decorates.
4. **Few words.** Henil in plain first person, Tuck in four words or fewer.

## Logo

The primary logo is a mark, not a name: **the hood**. Tuck's head in three-quarter view on a
16×16 grid, the tip flopped back with a Lamp tassel, the hollow of the hood in Pitch with two
Chalk eyes, two rows of Lamp scarf underneath.

Explorations (all on the same 16×16 grid, shown in the book):

| Mark | Verdict | Why |
| --- | --- | --- |
| The hood | **Chosen** | Survives 16px (silhouette + two eyes), can blink, nobody else's hood has the curl. |
| The curl | Parked | The tip and tassel alone read as a question mark before they read as Tuck. |
| The hollow | Parked | The face square on. Tidy, but it could belong to any robot on any app store. |
| The ledge | Kept as a device | Two legs over an edge. Too thin for a favicon; used hanging off the corner of a card. |

Construction (cells on the 16 grid):

- Tip: one pixel thick, arches back from the peak and falls two rows to a Lamp tassel.
- Hollow: 8×6, corners clipped one pixel. Always Pitch.
- Eyes: 1×2 each, two pixels apart. The only part that moves on its own.
- Shade: one pixel of Iris Deep down the back of the hood, never more.
- Scarf: two rows of Lamp, one knot pixel of Lamp Deep.

Rules:

- Scale by whole numbers only: 16, 32, 48, 64, 128, 256 px. Minimum 16px; below that, use nothing.
- Clear space: four cells on every side.
- Grounds: Chalk (default) · Pitch (the hollow becomes a hole) · Iris (hood turns Chalk) · Lamp
  (scarf turns Pitch) · one colour (hollow cut out, eyes in ink) and its reverse.
- Avatars: app icon is the Chalk hood on Iris with a stepped pixel rounded square; social avatar is
  the hood on Lamp in a round crop; dark mode on Pitch.
- Motion: blink (one frame, every 3.7–6.7 s), look (eyes move one pixel toward the pointer, or
  toward Tuck when the pointer is still), startle (tip stands up when something happens nearby),
  pleased (only after a finished action: a send, a copy). Nothing else.
- Secondary lockup: mark plus "Henil Gajjar" in the pixel face. The mark comes first and is never
  smaller than three times the name's cap height.
- Don't: rotate it, scale it by a fraction (smoothing), stretch it, recolour the hood (Iris, Chalk
  or ink only), add glows/gradients/drop shadows, or lock it to a lowercase name.

## Palette tokens: Iris & Lamp

| Token | Hex | Role |
| --- | --- | --- |
| `--chalk` | `#ECEAE4` | The ground. Paper on light; Tuck's eyes everywhere. |
| `--putty` | `#D3D0C6` | Rules, dither partner, things that are switched off. |
| `--pitch` | `#131318` | Words, outlines, the hollow of the hood, the dark ground. |
| `--lead` | `#22222A` | Raised surfaces on the dark ground. |
| `--pewter` | `#5E5E68` | Quiet words on Chalk. |
| `--fog` | `#A2A2AB` | Quiet words on Pitch. |
| `--iris` | `#4B34F0` | The decisive colour. Tuck, the mark, the next thing to press. |
| `--iris-deep` | `#2C1EA8` | Iris in shade. Pressed buttons, visited links. |
| `--iris-light` | `#8E80FF` | Iris for words on the dark ground. |
| `--lamp` | `#FFE04A` | The second colour, used like salt: the scarf, the now, a number worth stopping for. |
| `--lamp-deep` | `#D99A16` | Pixel art only: the scarf in shade. |

Light: Pitch on Chalk, links Iris, primary button Iris with Chalk words.
Dark: Chalk on Pitch, surfaces Lead, quiet text Fog, links Iris Light, primary button still Iris.

Contrast (WCAG 2):

| Pair | Ratio | Passes |
| --- | --- | --- |
| Pitch on Chalk | 15.39 | AAA |
| Pewter on Chalk | 5.33 | AA |
| Iris on Chalk | 5.73 | AA |
| Chalk on Iris | 5.73 | AA |
| Pitch on Lamp | 14.12 | AAA |
| Chalk on Pitch | 15.39 | AAA |
| Fog on Pitch | 7.31 | AAA |
| Iris Light on Pitch | 5.89 | AA |
| Lamp on Pitch | 14.12 | AAA |
| Iris on Pitch | 2.69 | Art only |

## Type scale

Two voices: **Tiny5** (a small bitmap face on a square grid) for headings, numbers, buttons and
Tuck's lines; **Fraunces** (soft, slightly wonky, optical sizes; `SOFT 100`, `WONK 1` on display
sizes) for everything you read.

| Step | Face | Size / line height |
| --- | --- | --- |
| Display | Tiny5 | 112 / 0.9 |
| Head | Tiny5 | 64 / 1 |
| Number | Tiny5 | 48 / 1 |
| Lead | Fraunces | 28 / 1.3 |
| Body | Fraunces | 19 / 1.55 |
| Small | Fraunces | 15 / 1.45 |
| Label | Tiny5 | 16 / 1 |

Phones: Display 64, Head 40, Number 36, Lead 22, Body 17.

Rules: pixel sizes are multiples of 8; sentence case everywhere, no letter-spaced capitals;
numbers are always the pixel face; one pixel heading per screen.

## Spacing and layout

- `--u` is 4px above 1100px, 3px above 640px, 2px below. Tuck is drawn at the same size.
- Space in multiples of `--u`: 1, 2, 3, 4, 6, 8, 12, 16, 24, 32.
- Sections get 32u of air on top; cards 6u of padding; buttons 3u by 5u.
- Twelve columns, 1200px at most, 24px gutters.
- Surfaces: corners notched one pixel, a one-pixel Pitch border, a one-pixel shadow down and right
  (lost when pressed). Sheet `#F6F5F1` on Chalk, Lead on Pitch.
- Texture: ordered Bayer dither, five steps, one pixel per dot. Used for shade, for the edge
  between Chalk and Pitch grounds, and to mean "partly" (internships on the timeline). Never as
  wallpaper.

## Motion tokens

| Token | Value | Use |
| --- | --- | --- |
| `step` | `steps(1)` · 100ms | Anything pixel: sprites, the mark, notches. Never eased between cells. |
| `press` | 60ms · `steps(1)` | Buttons drop one pixel into their shadow and stay down while held. |
| `snap` | 140ms · `cubic-bezier(.3,1.4,.5,1)` | Panels, toasts and tooltips arriving. Small overshoot, then still. |
| `settle` | 240ms · `cubic-bezier(.2,.8,.1,1)` | Layout that moves: the timeline opening, a card lifting. |
| `walk` | 10 fps · 46 px/s at 3× | Tuck's walk. Nothing on the page outruns him. |
| `blink` | 120ms every 3.7–6.7 s | The mark and Tuck blink on their own clocks, never in sync. |

## Character rules (Tuck)

- Same silhouette, personality and behaviours as before; recoloured. Cloak Iris, shade Iris
  Deep, scarf and tassel Lamp (shade Lamp Deep), outline and hollow Pitch, eyes Chalk.
- Drawn at the page pixel, facing right, mirrored for left. Never rotated, smoothed or resized by
  a fraction.
- One Tuck per page. He drops onto the first heading and waves, walks real DOM ledges (headings,
  cards, buttons, the timeline rail, the bottom of the window), sits with his legs out, falls when
  the floor ends, climbs what he bumps into, can be picked up by the hood (he struggles) and thrown,
  carries numbers to their projects, thinks while you type, follows you down the page, and naps
  after 28 seconds alone ("I wasn't asleep.").
- Lines are short, deadpan and his own: "Rude." · "Put me down. Politely." · "That number's
  real. I checked." · "Nothing here yet. I looked twice."
- He never covers text being read or a button about to be pressed, never speaks for Henil, never
  sparkles, blushes or does a little heart.
- UI states: hello (waves, "Morning."), loading (carries a crate, "Fetching. Don't watch."), empty
  (knocks on an empty box), error ("Something broke. Not me."), success (cheers, "Done.
  Obviously."), 404 ("I walked the whole page. It isn't here.").

## Component specs

- **Button.** 1u Pitch border, notched corners, 1u shadow. Go: Iris with Chalk words. Plain:
  Chalk. Quiet: no box, a 1u Lamp underline. Press drops 1u into the shadow. Disabled: Putty,
  already pressed.
- **Nav.** A sheet bar with the mark at 2×. The current item sits on a 1u Lamp underline.
- **Project card.** Number first in the pixel face (Iris), its label, the name, one line, tags.
  Lifts 1u on hover with a deeper shadow. The ledge device (two legs) may hang off one card per page.
- **Ask.** A Chalk well with a 1u inset border; Iris border on focus; a Lamp underline on error.
  Tuck walks over and thinks while it has focus. Goes to email (profile.email).
- **Toast.** Pitch with Chalk words and a Lamp 1u offset; snaps in, holds 2.8 s.
- **Tooltip.** Pitch bubble, 260px, snaps in on hover or focus; the term has a dotted Iris underline.
- **Errands (shelf).** Lamp number chips; click one and Tuck carries it to its project's slot.
- **Timeline.** Trace's idea as a pixel track: career spans from `content/experience.ts` on one
  month axis, years on top, story chapters under them, one bar per role or degree. Solid Iris = full
  time or founding; Iris dither = internship; Pitch = led a team; Pitch dither = research; Putty =
  teaching; hollow = study; a blinking Lamp head marks what's still going. A rail on top is a ledge:
  "Walk me through it" sends Tuck along it and a Lamp line follows his feet through every row,
  lighting the spans and chapter he's passing. Pointing at the track does the same. Rows open to
  show the first two points.

## Templates (true ratio)

Home hero 1440×900 · project page 1440×900 · LinkedIn 1584×396 (left third clear for the photo) ·
OG 1200×630 (Iris ground, Chalk hood, one fact) · slide 1920×1080 (one idea; Tuck gets a corner,
never the middle) · résumé header 816×168 (one colour plus Iris, mark at small whole-number scale).

## Accessibility

- Body pairs are AAA or AA (table above). Iris on Pitch is art only; links on dark use Iris Light.
- Reduced motion: Tuck sits still on the first heading, the mark stops watching, demos show one
  frame, CSS animations and transitions are off.
- Every canvas has a text label or is hidden from assistive tech. Tuck's lines go to a polite live
  region.
- Focus: a 1u Lamp outline outside a 1u Pitch ring, visible on every ground.
- Tuck is drawn on a layer that ignores the pointer except his own body, so he never blocks a target.
