# Squared — Henil Gajjar's identity

**Status:** final. Chosen by Henil on 2026-12-21 ("I freaking loved squared. Let's go with it.").
**Live reference:** `/docs/squared` (the identity book, every specimen live).
**Code:** `components/squared/` (the system) and `app/docs/squared/` (the book).
**Assets:** `public/brand/squared/` (see its README).

This file is the source of truth for the identity. If the book and this file disagree, fix whichever is wrong and keep them in step.

---

## 1. The idea

> My work is putting exact things in messy places. Pipelines over 20M+ records. Models inside a chip test. So here, a pixel creature lives on real paper.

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
- Canon lines:
  - "Oh. You scrolled."
  - "Put me down. Politely."
  - "That number's real. I checked."
  - "I wasn't asleep."
  - "Mind the ink. It's wet."
  - "Nothing here yet. I looked twice."

**The two voices side by side:**

| | Henil | Tuck |
| --- | --- | --- |
| Who | Me. Headings, body, captions. | Tuck. Speech, UI states, the log. |
| Face | Alegreya. Italic only for notes and captions. | Pixelify Sans, one line, never below 15px. |
| Person | First person, sentence case. | His own. He never speaks for me. |
| Length | Short sentences I'd say out loud. | A few words. Never a paragraph. |
| Tone | Plain, with the real number. | Deadpan. No exclamation marks. |
| Sounds like | "I took SQL validation from 50 hours to 11." | "That number's real. I checked." |
| Never | Hype words, AI tells, em-dash flourishes, lines that explain the page to the reader. | Sparkles, hearts, pep talks. |

**Write this, not that.** The number goes first, with its unit and what it counts. Every figure on the left is in `content/*.ts`.

| Write | Not |
| --- | --- |
| SQL updates and validation, 50h to 11h. | Massively faster migrations. |
| 10 of 10 planted bugs caught. | Catches every bug. |
| Things I've built. | Things I've built, one sheet each. Open any of them for the whole story. |
| 180ms p95 TTFT. | Blazing-fast responses. |
| Mentored 3+ ML/AI interns. | Passionate about mentoring. |
| Waters brought me back full time in January 2026. | Excited to announce my next chapter! |
| Nothing here yet. I looked twice. (Tuck) | Oops! Nothing to see here! |

### Rules

Every screen is checked against these.

| Code | Rule | What it means |
| --- | --- | --- |
| R01 | Pixels are live, paper is settled | A thing is one or the other at any moment. The change from one to the other is the show. |
| R02 | One rhodamine per view | If two things on screen are pink, one of them is wrong. |
| R03 | Units on claims | Every figure carries its unit and its label: 180ms p95 TTFT, never "fast". |
| R04 | Real numbers only | Every figure comes from `content/*.ts`. Nothing rounded up, nothing typed in by hand. |
| R05 | Tuck never rests on text | He lands where the space above is clear and steps off when words slide under him. |
| R06 | Tuck is optional | Every job he does has a plain button that works without him. |
| R07 | Whole cells | Pixel things sit at whole multiples and jump a cell at a time. Paper eases. |
| R08 | Nothing fades in from nothing | It's printed, laid down, stamped or punched. |
| R09 | Sentence case | No letter-spaced capitals, no tiny mono labels. |
| R10 | Reachable | 44px targets, a visible focus ring, and no sideways scroll at 390. |
| R11 | Components, not separators | Items that sit together are separate components, never joined by a · or a |, and never left as bare space standing in for one. A list of labels (tags, courses, skills, places) is a row of chips (`.sq-tags`). A fact and its qualifiers (a place and a date) put the qualifiers in chips (`.sq-split`). Links in a row are buttons. A role and its company read as a sentence ("Software Engineer, AI/ML at Waters"). |

- **Do:** put the number first, then what it counts. Say where it happened: Waters, Edlight, Hyperlab. Leave paper showing; most of a page is card. Use the deep tints for small coloured text. Let Tuck react and let Henil explain.
- **Don't:** gradients, glow, glass or rounded blobs. Two pink things in one view. Availability, opinions or numbers Henil hasn't given. His photo or his phone number. Résumé facts turned into a theme.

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
- **Ticket device:** the mark with an HG monogram on a perforated stamp. For stickers and print only, never as the logo.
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
- **Spacing:** hair 4, nib 8, pinch 12, square 24, two 48, three 72, five 120.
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

- **Texture:** fine paper grain on stocks, faint enough that Card still reads as `#F2EDE1` and small type stays clean. Toned down on dark pieces so it never reads as speckle.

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

### Interactions

Every interaction has a code. The book's Interactions section shows each one live, in this order, using the real part from `components/squared`.

| Code | Interaction | What happens |
| --- | --- | --- |
| I01 | Press button | The one rhodamine thing in a view. Pressed, it sinks into the card and its edge disappears; let go and it comes back with a small overshoot. |
| I02 | Plain button | Sticker stock with an iron outline. Hover lifts it a pixel, pressing lays it flat. These two ask Tuck to do things. |
| I03 | Line link | Text with a pixel underline: dashes at rest, solid on hover. The line button tightens its dashes instead. |
| I04 | Index tabs | The nav. The tabs are filed behind the sheet: each runs on under its top edge and is cut off there, so a tab pulled up on hover never comes loose and no gap ever shows. The section you're reading is the tab in front, in the same stock as the sheet. |
| I05 | Punch number | Arrives as a 3 × 5 pixel figure. Once it's fully on screen, the cells fall out like chads and the print is underneath. |
| I06 | Sticker, lift and drop | Hover lifts it, holding lifts it higher and tilts it, letting go lays it down on the nearest square. Space picks it up, arrows move it. |
| I07 | Footprints | Tuck's boots print in iron. Each print is wet for a moment, then dries into the paper over 7 seconds. |
| I08 | Receipt toast | Slides up from the bottom edge as a slip with a torn top, stays 2.6 seconds, and goes back down. Screen readers hear it once. |
| I09 | Taped tooltip | A sticker note taped above the term. Opens on hover and on keyboard focus. |
| I10 | Ask field | One line on lined paper. Tuck sits on the slip and thinks while you type. Send opens your mail app. On the site (S01, Ask me) an AI answers from `content/*.ts` instead, in my voice and labelled "AI answer"; Tuck thinks while it works. He never answers. |
| I11 | Pick him up | Drag Tuck by the hood. He kicks, then drops onto the nearest clear floor. The button brings him here if he's wandered off. |
| I12 | The mark, live | The pixel mark blinks every 4 seconds. Hover the cut mark and the scarf lifts off the card. |
| I13 | Focus ring | A 3px rhodamine ring, 3px off the edge, on everything Tab can reach. The Ask line thickens instead. |
| I14 | Cursor | The system cursor, always. A hand on things you can press, an I-beam in fields, an open hand over Tuck. Nothing follows the mouse. |
| I15 | Timeline strip | Every strip of tape is a button. Pick one and it rises; its dates and what I did there open on the slip below. |
| I16 | Walk it | Tuck walks the long strip end to end, leaving prints and reading each chapter out as he passes it. |

Two more moments belong to Tuck rather than to a part:

- **Own head:** on the book's cover, the top of the giant cut mark is a ledge he lands on. Its cells line up exactly with the squared paper. On the home screen (S01) he stands on my name instead.
- **Sticker:** Tuck himself is a die-cut sticker with a one-cell white edge and a paper shadow. The shadow grows and softens when he's lifted or falling.

The codes are kept in one list (`app/docs/squared/data.ts`), which the book's sheet and its typed spec both read.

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
| Nav | Index tabs on a desk strip that stays at the top of the window: the pixel mark (back to the top), then one tab per section of the page. The section you're reading is the tab in front, in the sheet's stock, with `aria-current="location"`. |
| Project card | Lined index card with a ring hole. The number is a punch figure (pixels, then print). Label in italic, name in Alegreya 700, tags in one plain line. Given an `href`, the name is the link and the whole card is its hit area; the focus ring goes round the card. |
| Ask / contact | One line on lined paper with a press button. Tuck thinks while you type. Sending opens mail to the real address. |
| Toast | Receipt slip from the bottom edge, torn top, 2.6s. |
| Tooltip | A small taped sticker note above the term. Opens on hover and on focus. |
| Projects deck | One compact stage with one project sheet on it at a time and the rest of the pile peeking out underneath. Tabs down the side (across the top below 860px) name every project and mark the ones you've seen. Flip with the tabs, Previous and Next, the arrow keys or a swipe; a flip is 200ms of paper (the sheet slides off under the pile, the next is laid on top), no flip under reduced motion. Each sheet carries the project's own screenshots from its repo and a dark GitHub button. "Details" opens what I did in place on sheets with pictures (the others show it on the face); a flip closes it. No figure is repeated on a sheet. |
| Research list | One row per paper, newest first. The citation count sits in front of the paper, printed. "Under review" and "Patent pending" are pixel stickers, because they're still happening. The total is a punch number, counted by OpenAlex and refreshed daily, with a link to Google Scholar (its numbers differ). |
| Timeline | See below. |

## 11. Timeline

Trace's career timeline, on squared paper:

- One square per month, with a heavy line on each January and years along the top.
- The story's chapters are index tabs: Ahmedabad, Hyperlab, Boston, Waters.
- Each role or degree is a strip of tape cut to its months: patina for jobs, white label for degrees. A rhodamine pin marks now.
- Clicking a strip opens its details below.
- The long "So far" strip is a ledge. "Walk it with Tuck" sends him end to end, leaving footprints and reading each chapter as he passes.
- Data comes from `content/experience.ts` and `content/profile.ts`.

## 12. Applications

| Where | What |
| --- | --- |
| Site favicon / tab | Pixel mark, patina on card, 16/32/48 |
| App icon / apple-touch | Square mark on card (light) or on iron (dark), 180/192/512 |
| Social avatar | Round crop of the square icon |
| Home | The whole site on one page: the loader, my name with Tuck on it, the pitch, the recruiters' card and my GitHub, the scroll sentence, my intro, and my apps (S01), then projects, experience, research and contact (S02 to S05) |
| Link preview (OG) | 1200 × 630 card with mark, line, one punch number |
| LinkedIn banner | 1584 × 396; keeps the left third clear for the profile photo |
| Talk slide | 1920 × 1080 squared sheet, one punch number per slide |
| Résumé header | Secondary lockup, role, contact line: email only, never the phone (S07) |

The site's own screens (S01 to S07) are in the next section. The off-site templates (LinkedIn banner, link preview, talk slide) are drawn at true ratio in the book's Templates section. The finished files are in `public/brand/squared/`.

## 13. Screens

The portfolio, screen by screen. The site is one page: S01 to S05 are its sections, top to bottom, and the book renders each frame from the real section in `components/site/`, so the blueprint and the page can't drift. S06 and S07 are the 404 and the résumé header. The build order is in `docs/ROADMAP.md`.

- Built only from `components/squared` parts, with real content from `content/*.ts`.
- One page, five sheets on the chipboard desk, each with an anchor (`#top`, `#projects`, `#experience`, `#research`, `#contact`). The index tabs (Projects, Experience, Research, Contact, with the pixel mark as "back to the top") stay at the top of the window; the tab in front follows the section you're reading. Each section ends with a quiet "Next" link to the one below. Jumps glide; under reduced motion they're instant. No scroll-jacking, no snapping.
- Two layers everywhere: a skim layer a visitor in a hurry reads in seconds, and depth that opens in place, without leaving the page or losing their place.
- The old addresses are permanent redirects: `/work` to `/#projects`, `/work/<slug>` to `/#<slug>` (which opens that project in the deck), `/research` to `/#research`.
- Each section lays itself out for the width of its container (the page's main column, or a frame in the book), never the window. The same code shows the desktop layout in a wide frame and the phone layout on a phone. Below 760px, columns stack.
- One rhodamine action per view.
- The page is rebuilt at most once a day, for the live citation counts and the timeline's "now".

| Code | Screen | Where | What's on it |
| --- | --- | --- | --- |
| S01 | Home | `/` (`#top`) | **Loader**, first visit only (sessionStorage), never under reduced motion, and it becomes the page: on squared paper my name builds itself out of pixel cells, roughly left to right, as soon as the fonts are in (never under 0.65s, and never waiting for pictures), while Tuck walks along the top of it carrying the next cell; a pixel percentage under it. Complete, the cells punch out like chads over the printed name, Tuck cheers, the paper fades and the name flies to the hero's headline, where the real one takes over. A click or key skips to the end; an inline script hides it before paint when unwanted; without scripts it goes at 5s. **Hero**: my name (Alegreya 900, the largest type on the site, across the whole sheet). Under it on the left: "Software Engineer, AI/ML at Waters"; chips for Boston, MA and Open to relocation; the pitch, "I build *agents* / that work in the real world.", where the noun cycles (agents, copilots, models, pipelines) by **pixel breaking**: the printed word breaks into cells that fall away like chads, the next word gathers out of loose cells, and once every cell is home the print fades in under them in place. The cells are laid on the word's own box (its ascent line and baseline), so the pixels and the type line up (`components/site/Cycle.tsx`, `components/squared/pixel-text.ts`). "See my projects", "Email me", then GitHub, LinkedIn and Google Scholar as small buttons. On the right, level with the role, **a card for recruiters with two index tabs, and Tuck living on it right of the tabs** (`components/site/HeroTuck.tsx`, his own sprite, not the loose Tuck, who steps out while the hero is on screen). On a loop he waves "Hi!", walks to the tabs and knocks on Ask me ("Knock knock."), yawns, sits with his legs over the card's edge, thinks, peeks off the right edge and jumps; a click makes him jump and say a short line. Under reduced motion he stands still and only answers clicks. The card is square to the sheet (no tilt). *Hiring for* (AI engineer picked by default; ML engineer, Data scientist, Hardware + ML; picking one pins the pitch word to match, drops in the tools I'd bring from content/skills.ts and points the button at the projects that fit; until a visitor picks, the pitch keeps cycling) and *Ask me* (type a question or paste a job post, and an AI answers from `content/*.ts` only, streamed in pixels on an iron slip: `app/api/ask`, `lib/knowledge.ts`, Groq's free tier. When it's done: chips saying it was an AI, which model and how long to the first word, and up to two buttons to the places on the page it came from. What isn't in the facts, it says so and points to email. Six ready questions are typed out without the AI). `scripts/ask-eval.mjs` checks the answers. The card's own button is plain, so "See my projects" is the one rhodamine thing (R02). Along the fold, **my GitHub, live** (lib/github.ts, refreshed daily): contributions in the last year, public repos, time since my last push, and the year's calendar as squares, today's blinking. **Scroll story** after the hero, built as the picked mock: the key word big in pixels at the top left (missing, broken, works), breaking off into the next one; under it "I build what's missing, fix what's broken, and ship what works.", the phrase being said on a strip of washi, what's coming barely there; Tuck on his line at the right; a square per phrase; the sheet flipping card and iron. No props. Under reduced motion one still sheet. **Intro** after the story, the picked mock: "About me", "Two countries, one thread", three paragraphs labelled India, USA and Next, "Email me", Tuck celebrating on his line. **Laid on the paper:** the hero's edges and line boxes are whole squares from the sheet's corner (padding 3 squares; on a full sheet the left column 23 squares, the gutter 2, the card 18; the card's tabs a square and a half so its body starts on a line), and every gap is on the spacing scale. The story and intro sheets follow the same scale. **Never on the home page outside Projects and Experience: results of a single project or job, or any figure shown elsewhere on the page.** **Apps I use every day**: VS Code, Claude, Gemini, Ardia, Notion, Jira, Spotify, their own icons stuck on chipboard. |
| S02 | Projects | `/#projects` | The heading and "Things I've built.", then the deck: every project on my two résumés (ten), one sheet at a time on a compact stage. A sheet's face has the punch number and its label (only when the project has one), the name, the one line, the stack, then the buttons: GitHub (ink, with its mark, when there's a repo), any other link (Medium, Live app, Patent) as a plain button, and "Details" as a line button. On the right sit the repo's own pictures: a screenshot in a white mount, square to the sheet (click for full size, in place: `Lightbox.tsx`) with thumbnails to switch, or for Freemoji six of its emoji laid on the paper. A project with no pictures shows "What I did" there instead. "Details" (only on sheets with pictures) opens what I did; a flip closes it. No numbers table: every figure appears once, in the headline or the points. Tabs carry each project's short name and mark the ones you've seen; Previous and Next sit under the stage. The arrow keys flip while the deck is on screen; on touch the sheet follows the finger and a sideways swipe flips it. Every sheet starts at the same line, so nothing jumps on a flip. `/#<slug>` opens that project. Tuck comes over on the first flip and says one line now and then. |
| S03 | Experience | `/#experience` | A heading and one line from me, the timeline with "Walk it with Tuck" (its press button), then three index tabs on a sticker sheet: Roles (default: company, title, place and dates as separate items, the first point, and "All of it" for the rest), Education (school, degree, place, dates, GPA, courses) and Skills (the groups from `content/skills.ts`, each as `.sq-tags`). |
| S04 | Research | `/#research` | A heading and one line from me with the citation total beside it as a punch number ("Counted by OpenAlex, refreshed daily" and a link to Google Scholar). Every paper from `content/publications.ts`, newest first, one tight row each: its own count (or "Under review", or "Not cited yet"), venue and date, title. "Authors, links and my 2 patents" opens the full venues, authors with my name in bold, DOIs, and the patents. If OpenAlex can't be reached, the papers show without counts; a number is never typed in. |
| S05 | Contact | `/#contact` | Where the page ends: a heading and one line from me, my email large (a link), the press button "Write to me" (opens mail), "Copy my email" (receipt toast), and line links to GitHub, LinkedIn and Google Scholar. "Back to the top" closes the page. When it comes into view Tuck drops onto the heading and waves. |
| S06 | 404 | any unknown path | Tuck by a blank signpost ("I walked the whole page. Not here."), a heading from me, "Back to the start" as the press button and "See my projects" (`/#projects`) as a plain one. |
| S07 | Résumé header | the résumé, A4 | The secondary lockup, my role and company with the city, and one contact line: email only, never the phone. |

## 14. Accessibility

- Body text is iron on card (14.3:1). Small coloured text uses the deep tints, all above 5.7:1.
- Rhodamine with iron is 4.0:1, so the press button's label is always 19px bold (large text, AA).
- Tuck's canvas is an image with a plain label. His speech bubble is hidden from screen readers and there is no live region, so he never talks over the page. Every job he does has a plain button that works without him.
- Keyboard focus is visible on every interactive thing. Tooltips open on focus, not just hover.
- Pixel type is never the only carrier of information you need.
- Touch targets are at least 44px, measured. Small controls get an invisible extender, so nothing looks bigger than drawn.
- Focus ring: 3px rhodamine (`--sq-focus`), offset 3px. The Ask field's underline thickens instead.
- The cursor is the system's own. There is no custom cursor: a hand on things you can press, an I-beam in fields, an open hand over Tuck and a closed one while he's held.
- No horizontal scroll at 390 or 768. Grids collapse to `minmax(0, 1fr)`, never bare `1fr`.

## 15. Implementation

Everything below is in `components/squared/` and imported from `@/components/squared`. The book at `/docs/squared` uses only these parts. Its source is `app/docs/squared/`.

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
| `tuck/` | `Tuck.tsx` (engine), `control.ts` (command bus, log, position feed), `sprites.ts`, `draw.ts`, `Sprite.tsx`, `states.ts` (the UI states and their props: signpost, torn sheet, box) |

### The book

| File | What's in it |
| --- | --- |
| `layout.tsx`, `page.tsx` | The route: the book's desk plus `book.css` (the root layout already brings `SquaredRoot`); the page passes `monthNow()` and the research data (with live citations) down |
| `Book.tsx` | The tabs, the cover (01), the mark sheet (02), the templates and the footer |
| `SheetsA.tsx` | Tuck (03), Colour (04), Type (05) |
| `Voice.tsx` | Voice and rules (06) |
| `SheetsB.tsx` | Surface (07), Motion (08), Parts (10) |
| `Interactions.tsx` | The coded catalogue, I01 to I16 (09) |
| `Screens.tsx` | The portfolio, S01 to S07 (11). S01 to S05 render the real sections from `components/site/` (Hero, Projects, Experience, ResearchSection, Contact) |
| `Templates.tsx` | Banner, link preview, talk slide at true size (12) |
| `Spec.tsx`, `doc.ts` | This spec, typeset (13) |
| `Parts.tsx` | Small live demos shared by the sheets (the press, the ask slip, the email toast, Tuck's commands) and `Folio`, the section number |
| `data.ts` | The book's copy and lists: `SECTIONS` (tab order and numbers), work, Tuck's lines, inks, voice, rules, `INTERACTIONS`, `SCREENS` |
| `book.css` | The book's layout only, prefixed `tm-`; every part's look is in `components/squared/squared.css` |

Section numbers come from the order of `SECTIONS`, so moving a section renumbers the tabs and headings together.

### Main APIs

- **Mark:** `<Mark variant="pixel" size={64} />`, `variant="cut" lift`, `variant="stamp" ink="iron" | "patina-deep" | "rhodamine"`. Pixel sizes round to whole cells; `blink` is on by default.
- **Tuck:** `<Tuck ledgeSelector="[data-ledge]" />`. Mark ledges with `data-ledge` (an inline ledge, such as a span inside a heading that wraps, is its first line), his start with `data-spawn`, and anything he may ignore with `data-tuck-ignore`. Drive him with `useTuck()`, a `ref` or the `tuck` object: `call`, `wave`, `read`, `nap`, `cheer`, `knock`, `say`, `think`, `carry`, `tour`, `goto`. Read where he is with `useTuckPosition()`; listen to him with `useTuckLog()`. Commands travel on the window event `sq:tuck`.
- **PunchNumber:** `<PunchNumber value="20M+" />` punches once it's 90% visible. `<PixelNumber />` is the static form. Both are labelled images.
- **Timeline:** `<Timeline now={monthNow()} />`. Strips are buttons with `aria-pressed`; "Walk it" calls `tuck.tour`.

### Assets

`node scripts/brand/squared-assets.mjs` regenerates `public/brand/squared/` (41 files, about half a second) from the real grid, tokens and sprites. The files are listed in that folder's `README.md`: mark SVGs (pixel, one-colour, cut, stamp), mark PNGs 16–1024, `favicon.ico`, app icons on card and iron, round avatar, `og.png`, `linkedin-banner.png`, and the Tuck sprite sheet with its JSON. Cover text (name, role, company, city and the one-liner) is read from `content/profile.ts` and outlined from fonts vendored in `scripts/brand/fonts/` (OFL). The script also copies the favicon and two icons into `app/` for Next's metadata file conventions.

Known gaps: the stamp SVGs are clean (the wear is a CSS mask on the site), and the cover grain renders slightly fainter than in Chrome.

### The site

The real site is built on the same parts. The root layout (`app/layout.tsx`) makes `<body>` the `SquaredRoot`, so every page is in the `.sq` scope with Alegreya and Pixelify Sans, and `app/globals.css` holds only a reset. The site is one page (`app/page.tsx`), its five sections in `components/site/` (`Hero`, `Projects`, `Experience`, `ResearchSection`, `Contact`, laid out by `home.css`). The chrome is there too (`SiteShell`, `Footer`): the skip link, the index tabs that stay at the top and follow the section you're reading, the footer with Tuck's controls, and the one Tuck. The old pages redirect to their sections (`next.config.ts`). `/docs/*` gets none of the chrome; the book brings its own tabs and its own Tuck, so he never appears twice.

The favicon, icons and OG image come from `public/brand/squared/` (the asset script also writes `app/favicon.ico`, `app/icon.png` and `app/apple-icon.png`). Real pages are indexable; `/docs/*` is not. The pages are built in the order in `docs/ROADMAP.md`.

## 16. How we got here

These were explored and rejected between 2026-12-20 and 2026-12-21. Their pages were deleted on 2026-12-21 (they are in git history before that date). Listed here so nobody re-proposes them:

| Round | Verdict |
| --- | --- |
| Datasheet / route B | The old game-era brand: too choppy. |
| Signal / Proof / Play (photo round) | Used his photo as the face of everything. Never again. |
| Margin, Scope, Cub | Résumé-literal themes. Dot and Margin were liked but parked. |
| Feel (six prototypes) | Six websites when he asked for languages. |
| Glint, Bitling, Crease, Aura, Pace | Same template; lowercase "henil" with an "h" icon; no character; "looks Claude generated". |
| Rook, Mox, Paper Cut | Real characters. Paper Cut's craft and palette were liked. |
| Tuck | Liked as a character; his old palette wasn't. |
| Paper, Pixel | The two sibling worlds of Squared. |

What carried into Squared:
- Tuck, from the pixel pal round;
- the paper craft, from Paper Cut;
- the timeline, from Trace;
- the restraint of Dot's and Trace's palettes.
