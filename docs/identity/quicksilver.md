# Quicksilver

The identity since 2026-12-30. Henil Gajjar's initials are Hg, the symbol for mercury, so his name is made of it.

It should read as a serious AI engineer in five seconds: precise, calm, premium. One crafted moment per screen, everything around it quiet.

## Rules

1. **Metal is the moment.** One piece of metal type per screen, big (letters about 100px tall or more). At small sizes the metal gets noisy: use the flat mark.
2. **All the colour is in the metal.** The palette has none, and there is no accent. Graphite marks what you can press and what's on.
3. **Loose for names and headlines, exact for reading.** Each letter in a loose word has its own width and weight. Body copy, labels, answers and buttons are always straight.
4. **Two drops do the work.** They are the dots of the two j's in Gajjar. They leave the name and become whatever is needed: the switch, thinking, a full stop, the mark at the open project, your place on a page. There is only ever one pair.
5. **The metal is the word, not a picture of it.** When a sentence has a metal word in it, the rest of the sentence runs above and below. Never repeat the word in the text.
6. **It flows.** Metal melts, joins, splits and swings back. It never fades or snaps. Reduced motion shows the finished shape, still.
7. **One thing per screen.** The first screen is the nav, his name and the pitch, nothing else.
8. **Data is set in type.** Loose letters carry numbers too: more is wider and heavier. No charts made of dots or squares.
9. No mascot, no paper, no pixels.

## Colour

| Name | Hex | Use |
|---|---|---|
| White | #FFFFFF | The page |
| Silver | #ECECEE (light surfaces), #E7E8EA (swatch) | Fields, second buttons, the picked option |
| Grey | #6B6E75 | Second-level text |
| Graphite | #17181B | Text, main button |
| Night | #101114 | A dark screen, used rarely |

**The metal:** neutral silver. Shadows go slate and indigo, whites a touch lavender. Light splits where a reflection turns: blue and violet, plus a thin amber edge coming out of the dark. Guide, by area of the name: about 70% neutral, 25% cool, 5% warm. Yellow never fills a surface.

## Type

Archivo variable (width 62 to 125, weight 100 to 900). Loose letters pick from six settings, listed in `LOOSE` in lib/loose.ts. Reading text: width 100, weight 400 to 600.

## Mark

Hg, with a wide heavy H (125, 880) and a narrower g (75, 480). Flat in graphite, white or grey. In metal only when it's big.

## Copy

As before: short, plain, first person, no invented facts, no separator glyphs, project results only in Projects and Experience.

## The opening

A drop lands and becomes a slab of dark metal with three Mac dots and a terminal. It types `claude "build me a portfolio website. make no mistakes."` and waits, for as long as it takes, for return or the Run button. Then Claude answers, the slab floods the page into a mirror, the name rises in it, and the metal tears and pulls back into the letters.

- It never starts by itself, and there is no Skip or Play again. Escape skips it quietly.
- First visit only. `/?intro` always plays it.
- Reduced motion goes straight to the finished page.

## Where it lives

- `components/metal/`: the engine (WebGL2). It draws every `[data-metal]` element. `atlas.ts` measures the letters, `shaders.ts` pours and lights them, `engine.ts` runs it.
- `components/home/`: the home page. `scene.ts` says where the metal and the two drops go, `opening.ts` is the opening.
- `components/projects/`: the list on the home page (`List.tsx`) and a project's page (`Read.tsx`, `parts.tsx`). `components/metal/rig.ts` pours metal around a picture.
- Without WebGL or JavaScript the same words show in plain letters (`html.nometal`).
- The first language page and all four routes that led here (Mercury, Double J, Dial, Corpus) are in `journal/previews/brand/`, on the owner's Mac only.
