# Brand: Datasheet

The approved identity for the site, the world's UI and the resume. **Read this before any UI work.**
Live reference: `/docs/brand/system` (app/docs/brand/system/System.tsx). If this file and that page
disagree, the page is what the owner approved; fix this file.

## Decision log (owner approvals, newest first)

| Date | Decision |
|---|---|
| 2026-12-21 | Owner picked the pieces to keep. **Tuck** is the character, recoloured. The palette is new; Tuck's old one is rejected. The logo is a **mark, not his name**. The timeline is **Trace's career timeline**. He liked the Zine craft and palette, Dot's mascot and the Dot and Trace palettes. Three worlds are built for him to choose from on /docs/tuck: Paper, Squared (paper + pixel) and Pixel. Each has a hood mark and a written spec in docs/identity/{paper,mix,pixel}.md. |
| 2026-12-20 | Fresh identity, not route B. The owner liked design language A **Dot** (/docs/language) and B **Margin** (/docs/languages/margin), plus the timeline from the old Trace language. All three are parked, not chosen. He rejected Scope, Cub, the /docs/identity face-based routes and the six /docs/feel home-page prototypes ("I wanted language options, not websites"). Five new language systems are up for review on /docs/languages: Glint, Bitling, Crease, Aura and Pace. |
| 2026-12-20 | Owner chose **route B: evolve the design language** (over polish only), after a review that found the world one grey value, mixed modelling styles, sizes off, and the interface's stepped motion reading as choppy. Supersedes the 2026-11-07 "no new art direction" for this work; the identity itself (paper, ink, one orange, Plex, the mark, R01–R06, the models) stays. B adds rules for the 3D (key and fill, value bands, warm light and cool shade, a saturation budget, haze, a blue night), four motion primitives (Draw, Wipe, Rise, Count) and fewer codes, plus a scale table and a modelling grammar as proposals. Built behind `?look=b` (components/world/look.ts `LOOK_B`, Effects.tsx `SCENES_B`, lookWorld.tsx `LookGrade`) and `?ui=b` (components/brand/ui.ts); review page /docs/brand/evolve. Not the default yet: the owner approves each part there. |
| 2026-11-09 | Owner approved a rendering polish pass that keeps the identity (same palette, models, UI): filmic tone mapping, re-lighting with CC0 HDRI reflections, real materials (roughness variety, clearcoat cars, CC0 micro-textures tinted to the palette), better AA, contact shadows, and Blender-baked lighting/AO for the static world. Built behind `?look=next` for side-by-side review; the lower cinematic camera and the quieter driving HUD come as separate switches (`?cam=next`, `?hud=next`). Tools approved: Blender (Homebrew), Poly Haven / ambientCG CC0 assets, KTX2. |
| 2026-11-07 | Owner: keep the existing identity, no new art direction (the four directions on /docs/brand/direction are rejected; reference only). Work now = polish that identity, smooth performance on every browser, and no bugs. Teardown room is designed in the current look. |
| 2026-11-07 | Garage experience: owner picked **02 Teardown** (project on a drawing-table turntable, exploded into labelled parts, reassembles to the next). Not ready yet: must be stable, the room around it (walls) must be designed, overall polish. Mock at /docs/brand/world#garage until approved for the game. |
| 2026-11-05 | In the world the garage is a quick picker, never the boot's garage again (owner: "When already inside the world and we select/change vehicle, why does the entire animation play? Make it simple."). G, the HUD's Garage tab or Settings' "Open the garage" opens a compact sheet over the running game where the place sheets open (`HG-08 / GARAGE · Swap`, the code and name decoding, the four cards two by two, the livery swatches, the stats; three across on a phone). ← → choose; Esc, Enter or G close; another sheet or modal closes it. A pick, there or in Settings, swaps the vehicle in place where the car stands in under half a second: orange corner brackets round its footprint rise from the ground through a faint orange plane, and the new vehicle is there below them, part by part (bloom/swap.tsx; the turntable's scan line at the car's size). The camera stays on the chase view and nothing else changes. The garage select, align and bloom run once, from the boot. Replaces "G reopens the garage, Esc there goes back to driving" (2026-10-26). |
| 2026-11-05 | Model fidelity pass accepted ("good enough"); docs/research/model-fidelity.md holds the per-model table. Next: bug round (proportions, collisions, boot, vehicle swap, garage interior). |
| 2026-11-05 | Garage floor edge to edge, and the drive button at its own size (owner): the dot floor fills the whole screen in the boot and the garage, round and behind the compact box, with no empty band at the top. In the garage the floor runs flat to 30 m round the turntable, bends up and rises as a dotted studio wall (bloom/view.ts `SWEEP`), so there is no horizon; the boot draws the same floor and wall from the same camera, and the wall folds down into the floor as the bloom starts. PRESS ENTER TO DRIVE is the mock's button again, at its natural width in the middle of its cell (the cell stays the spec column's width). |
| 2026-11-05 | Garage experience approved ("Go ahead with the animation of garage. I approve.") and in the game: Cockpit + pit wall. Opening a garage (Z05–Z09) sends a stand-in of your vehicle, in your livery, from where you parked into the bay, wheels turning; one camera move follows it in to the driver's eye. The back wall is a pit wall of datasheet screens (one per project: code, name, figure in orange, stack chips); the one on the stage lights and steps out in an orange frame; ← →, the card footer or a click on a screen slide the stage and move the frame in step; the datasheet card is the sheet beside it. Esc backs out to where you were. Replaces the dolly-in and plinth carousel. Code: components/world/garage; mock at /docs/brand/world#garage. |
| 2026-11-05 | Owner: "Go ahead with the models. I loved them." The concept-matched code models replace the old ones in the world as they are finished (nature, street, park, buildings, trackside). Meshy 3D models (monuments, driver) still go on /docs/brand/models first. |
| 2026-11-05 | Meshy concept images approved as the design for every world model ("I loved every single concept model, colors, shape, everything"): contact monuments C01–C07 (Email lies horizontal), driver, trophy, Mercury, trees, bushes, grasses, rocks, town blocks, landmark tower, pit building, the four sector buildings (Ahmedabad kept), grandstand, gantry, marshal post, street furniture, boat, pier, goal, podium. Changes asked (second pass): floodlight tall in proportion with a big wide head on top; TecPro black and white with exactly one orange block; pit wall = four separate booths (one per vehicle) facing the track over the wall; cricket three tall slender stumps with orange bails. Concepts: public/models/concepts, list in components/world/meshy/catalog.ts. Garage: options 01 Cockpit and 03 Pit wall screens chosen, to be combined into one; 02 and 04 dropped. |
| 2026-10-26 | Garage studio and the vehicle in Settings (owner): the garage is a plain studio, the proposal's turntable light (white sky fill over a concrete bounce, a paper-white key from a fixed side) under a paper sky and paper fog, the turntable turning slowly on the dot floor; no sun arc, time of day or weather. The world's own light, time and weather ease in from Enter through the bloom's first seconds (bloom/state.ts `studio`). Settings has a Vehicle section in the garage's own pieces (the four cards with their icons, the livery swatches, the stat bars, components/ui/garageParts.tsx): a card swaps the vehicle in place where the car stands, and "Open the garage" (G, or the Garage tab in the HUD) runs the full garage flow. It replaces the old Settings livery picker. |
| 2026-10-26 | Garage select is a compact box (owner: "too big ... the normal small size and the box in the background"): at most 1100 x 640, centred, 2 px ink border and the 4 px sticker shadow, the dotted floor and the turntable's surroundings visible all round it; the turntable is framed in the box's left cell. The drive prompt under the spec column is exactly that column's width and shares its left border. Below 768 px wide the box fills the screen inside a 12 px margin and stacks (cell, spec row, cards two by two, a full-width Drive button on touch). On Enter the chrome slides off and the align and bloom run full screen. The boot's background is the same perspective dot floor from the garage camera (bloom/view.ts `drawFloor`), so boot to garage is one picture. |
| 2026-10-26 | Boot, garage and Bloom are one space (owner): the boot's background is the bloom's dotted paper floor (paper #ebe9e3, a #b9b6ab square in each cell), the garage turntable stands on that same floor in the real world at the car's start spot, and on Enter the align morphs it into the bloom's first frame (the floor rises to just under the vehicle, the plinth sinks as the world blooms). The old boot still image is gone. In the game: G reopens the garage, Esc there goes back to driving. |
| 2026-10-26 | Powers are hold-to-use (owner), replacing the tap that used all the charge: hold Shift (or the touch Power button) to run the vehicle's power; it starts from 10%, drains the meter while held (a full bar lasts OVERTAKE 2.5 s, SEND IT 2 s, SKYLINE 3.5 s, SPLIT 3 s), ends on release or an empty bar, and the meter refills 0 to 100% in 5 s when not in use. The charge it starts with sets its size. In the game (components/world/powers/*, Shift replaces boost): OVERTAKE surges along the track with DRS open and a light trail, easing off on release; SEND IT jumps (held, lift carries 45% of its weight; released, it falls) and lands with a squash and dust; SKYLINE climbs to a 3.7 to 6 m hover (the mock's 5.5 to 9 m at the game's vehicle scale) and descends under control on release; SPLIT turns ghost and passes through knock-about props, and a prop still inside it when it turns solid stays ghost until they're apart. The vehicle keeps going from where the power leaves it. The HUD meter is the mock's sticker, shared code. |
| 2026-10-26 | Road redesign (owner: "Road / track should be black. I hate the current starry one."): plain near-black matte asphalt (#2b2c2f in the game, whose brighter sun renders it like the proposal's #3a3b3e), no speckle or texture; a solid paper edge line 0.3 m in from both edges the whole lap; W05 ink/paper kerbs (1 m wide, 0.9 m stripes) in the bends only; a plain gravel trap straight behind the kerb on the outside of tight corners (the lighter paved strip is gone); pit entry/exit with paper lines on both edges only where they leave the track; start line in ink and paper squares. Night keeps the tarmac as lit as before. |
| 2026-10-26 | The whole world follows this design language. Where the approved proposal has no model for something, design one in Concrete & Ink (concrete, ink, paper, glass, muted grass, one orange accent per object, hard faceted forms); nothing stays in the old toy look. The boot loading bar is the power-meter sticker: BOOT key chip, stage label, percent, ink fill with an orange head. |
| 2026-10-26 | World approved ("Everything looks good"): Concrete & Ink palette and models W02–W10, the four vehicles and five liveries (they replace W01), the start sequence and powers. Build order in ROADMAP step 11. |
| 2026-10-26 | Select to build is one continuous shot, no black wipe. On Enter (0.9 s) the garage chrome slides off (header up, spec column right, cards down), the turntable turns the vehicle to its grid heading, the camera glides onto the bloom's first frame and the dotted paper floor fades in. The build scene starts on that exact frame with the same plinth under the car, which sinks into the ground as the world blooms. In the select view the 3D spans the whole mock under the chrome; a camera view offset keeps the vehicle framed in its cell. |
| 2026-10-26 | Tyres must read solid from the front and back, never hollow: every tyre closes its bore (inner wall at the rim radius plus a web across the middle). |
| 2026-10-26 | True proportion made E14 and Apollo too small. Turntable sizes now sit between true proportion and all-the-same: swept radius TH-18 1.42, Atlas 1.25, E14 1.0, Apollo 0.95. Hover cursor cell 10 px. |
| 2026-10-26 | Vehicles stay in true proportion on the turntable: one scale for all, set so TH-18 (the biggest) fits the plinth's inner circle; E14 and Apollo read small next to it. Replaces "all the same visual size". Hover cursor cell 13 px to 11 px (1.5x the 7 px square). Silver Arrows tail lamps stay orange. Flicker back to the grid slot after a power is for the /docs/brand/world demo only; in the real game the vehicle keeps going from where the power left it. |
| 2026-10-26 | Vehicle touch-ups: TH-18 gets more accent lines (nose strip, accent wing endplates) and an orange rain light low on the diffuser. E14 side and front panels go plain body colour (graphics removed, number plates kept), the yellow TSAL beacon is removed, the HV cables follow the livery accent (no longer always orange). E14 firewall brake light kept. |
| 2026-10-26 | Start sequence mock reworked (owner feedback): vehicles rebuilt (V01 F1 HG-08, V02 E14 Baja space frame, V03 Roadster after the new roadster references with no logo, V04 R-08 sport bike) with new side-profile icons; the world now builds in all around from the real island data (an orange ring expands from the car, the camera arcs over the island and swoops into the chase cam). Special powers on F proposed, owner to pick. |
| 2026-10-26 | **Build-in locked: 03 Bloom** ("I absolutely love it"). Trace and Scan are dropped. |
| 2026-10-26 | Vehicle names: **TH-18** (F1, V01), **E14** (ATV, V02), **Atlas** (roadster, V03), **Apollo** (bike, V04). Liveries, the same five in the same order for every vehicle: Paper, Ink, Graphite, Orange, Silver Arrows (silver with teal). Every vehicle fits inside the plinth's inner circle, all the same visual size. Atlas's rear must be filled in. |
| 2026-10-26 | Special powers on **Shift** (was F): a meter fills over time; the power can fire from 10% upward; after use it refills to full in 5 s. Powers: Atlas **SKYLINE** (thruster flight), TH-18 **OVERTAKE** (boost, DRS, light trail), Apollo **SPLIT** (lane split through props), E14 **SEND IT** (big Baja jump; launch control was too close to OVERTAKE). |
| 2026-10-26 | Cursor picked: border and fill, animated like one cell of the logo (trace round, fill from the left), final size 1.8x. Power meter: bar centred in its box, the 10% marks removed. Smoothness of the start sequence confirmed ("perfect"). |
| 2026-10-26 | Built in the mock: Bloom only (Trace and Scan code deleted); names TH-18/E14/Atlas/Apollo; five liveries in order, with Silver Arrows (#c9ccce metallic, teal #00a19c, black trim); vehicles scaled to the plinth dial's inner edge (`FIT_R` 1.42); Atlas rear closed. Powers on Shift (powers.tsx): the meter refills to 100% in 5 s, fires from 10%, and uses all its charge (more charge, bigger power); OVERTAKE, SPLIT and SEND IT flicker the vehicle back to its grid slot afterwards (agent's choice, owner to confirm). |
| 2026-10-26 | Cursor: all five lab options rejected. Keep the small square; on clickables it animates either to "border and fill" or "flicker". Owner picks one of these two. |
| 2026-10-26 | Cursor redesign: Magnetic rejected; five cursor-only options (Mark, Reticle, Arrow, Caret, Ring) in the I09 lab for the owner to pick. |
| 2026-10-26 | Start sequence mock, round 3 (owner feedback): the build-in ends at the game camera (Rig.tsx offset 10.5/12.5/14, fov 34); the circle is replaced by a dot layout of the real world with three options (01 Trace, 02 Scan, 03 Bloom); E14 rebuilt from the owner's photos (triangular firewall, roll cage, Team livery black/red/white with blue coilovers); Roadster rebuilt with smooth panels; bike touched up; livery swatches per vehicle; one fixed dial plinth; loadout swap (slide off, spin, orange scan reveal). Not approved yet. |
| 2026-10-26 | Cursor: Magnetic chosen; small boxes get the square outside the corner, plain links get brackets (owner). Options D, F, G and their code removed. |
| 2026-10-26 | Start sequence proposal (owner idea), mock in /docs/brand/world section 04: after the boot, a loadout panel to pick a vehicle on a turntable (V01 F1 HG-08, V02 ATV E14 after his SAE e-BAJA car, V03 supercar GT-08, V04 bike R-08), then Enter builds the world in around it (~3.5 s) and drops into the chase cam. Not approved yet. |
| 2026-10-26 | Owner disliked cursor options A/B/C. New lab options (I09, /docs/brand/system): D Tag (context verb tag beside an orange square), E Magnetic (targets lean ≤5 px to the pointer, the square docks in their corner, press throws logo cells), F Trail (logo-weight trail folding into a 2x2 attention map on hover), G Scan (one orange scan across the target, crosshair with its data-code). Default stays "no change". Preview persists via localStorage `hg:cursor-style`. |
| 2026-10-26 | Boot: the bar follows the load in legs (→60% while the world loads, →88% while shaders compile, full when ready); the floor grid shows from the first frame as a still (public/img/boot-floor.jpg) that hands over to the live grid. |
| 2026-10-26 | Boot bar runs on CSS (no jump to 100%), the floor grid waits for the world, cursor 7 px (owner). |
| 2026-10-26 | Step 10 done: every screen (boot, HUD, sheets, garage, map, overlays, prompt, resume, 404, trackside boards) is in this language; the old UI layer and docs/DESIGN.md are deleted. |
| 2026-10-26 | Cursor: no corner brackets on hover, just the square (owner). |
| 2026-10-26 | Custom cursor approved (I09). The brand code moved to components/brand; the old exploration pages are deleted, and /docs/brand/system and /docs/brand/world are kept. Step 10 started. |
| 2026-10-26 | Lockup: next to the name, the visible square is as tall as the name's font size, 0.4× apart (`<Lockup size name />` in mark.tsx). The old 36 px mark beside 20 px text looked too heavy. |
| 2026-10-26 | World proposal "Concrete & Ink" liked ("All of this is nice"). Night lighting needs more work later. The owner expects it to be lighter on memory too: share materials and instance repeated models when it's built. |
| 2026-10-25 | Part number is **HG-08** (08 is the car's number), never HG-26. |
| 2026-10-25 | `/docs/brand/system` approved as the language for every screen ("I loved all the things"). |
| 2026-10-25 | Map must read like a tactical game map (CoD-style), not a plain outline. Done in S04. |
| 2026-10-25 | Decode animation must never wrap text onto a second line mid-animation (fixed in parts.tsx `Hold`/`fit`). |
| 2026-10-25 | Logo: **L10 · A "Draw and fill"**: the 4×4 attention map, animated. |
| 2026-10-25 | Identity direction: **Datasheet**, with motion (`/docs/brand/datasheet`). Owner: "modal / COD games vibe". |
| 2026-10-25 | Project bullets come from the old portfolio (henilgajjar.framer.ai) and the resume, technical and verbatim. |
| 2026-10-25 | World (3D) looks childish next to the new UI; a redesign is open. See "World" below. |

Rejected, so don't bring them back:
- The pit-wall broadcast UI (design A: ink panels, cream hairlines, Racero).
- Three "same layout, new colours" directions: Paddock, Signal and Origin.
- Trace (lime on carbon) and Casebook (serif editorial) as the whole identity.
- Logos the owner found generic or too hardware-only:
  - a chip with pins, a sticker, a timing diagram, a schematic net;
  - L10b (HG spelled in pixels);
  - L12 (`hg` with a cursor);
  - L9 (tokens). The owner liked L9's motion, so the chosen logo's animation borrows it.

## Identity

- **Name block:** Henil Gajjar · `HG-08` · AI/ML engineer. Codes are part of the voice: projects
  `P01…`, zones `Z01…`, achievements `A01…`, rules `R01…`, screens `S01…`, error `E404`.
- **Logo** (app/docs/brand/mark.tsx, `<Mark size motion />`):
  - A 4×4 grid of squares in a 64-unit box: each cell 12.5 with a 2 gap, starting at 4.
  - Each cell is filled ink at an attention weight. Rows:
    `1 .25 .1 .1 / .45 1 .2 .1 / .15 .4 1 .25 / .1 .2 .5 ●`
  - The bottom-right cell ● is solid orange.
  - On a dark background, the ink cells turn paper. Never recolour the cells and never add anything to the mark.
  - Smallest size 16 px. Clear space is one cell on every side.
  - **Lockup:** the mark beside the name. The visible square equals the name's font size, with a gap of
    0.4 × that size (`<Lockup>`). Stacked (mark above the name, as on the boot screen), the name is set
    about as wide as the mark.
  - **Logo animation:**
    1. Each cell's outline traces itself (0.5 s), stepping 45 ms per diagonal.
    2. 170 ms later, the cell fills from the left (0.35 s, `cubic-bezier(.6,0,.2,1)`).
    3. The outline fades.
    4. The orange cell flickers on at 560 ms.
    - Total about 0.8 s. It plays once on the boot and once on first load of the header; everywhere else it is still.
- **Colour:** paper `#f3f2ed` (every background), ink `#111111` (text, rules, frames, fills),
  graphite `#5d5d58` (secondary text), rule `#cfcdc4` (table lines), signal orange `#ff4f00`.
  - Orange is used **only** for: focus brackets, status dots, section/code numbers, the one figure
    that matters, the player on the map, the objective.
  - Orange is never a panel fill.
- **Type:**
  - IBM Plex Sans for everything:
    - display 600 at 44/1.0, −0.02em
    - title 600 at 22
    - body 400 at 15/1.6
    - labels 600 at 13, caps, +0.06em
  - IBM Plex Mono for codes (12) and figures (600, tabular).
  - Loaded with next/font as `--b-plex` / `--b-plex-mono`; the app layout will take this over in step 10.
- **Rules:**
  - R01 Hard edges: no rounded corners, blur, glow or gradients. Shadows are solid ink, offset 3 px.
  - R02 Number everything.
  - R03 Units on every claim.
  - R04 One orange.
  - R05 Motion builds, then stops.
  - R06 Readable first: body in sentence case at 15 px or more; caps only for short labels.

## Motion (classes in app/docs/brand/datasheet/parts.tsx `CSS`)

A block wrapped in `<Stage motion>` gets `data-anim` while it waits and `data-run` once it is on
screen. The `dsa-*` classes animate with a per-element delay `--d` (helper `d(ms)`). Order inside a
panel: frame, bars, text, figures, details.

| Code | Name | Class / component | Timing | Used for |
|---|---|---|---|---|
| M00 | Mark | `<Mark motion>` | ≈.8s | boot, header once |
| M01 | Draw | `.dsa-frame` | clip top→bottom .6s cubic(.6,0,.2,1) | panels, cards opening |
| M02 | Wipe | `.dsa-x` / `.dsa-wipe` | .5s / .45s | header bars, rules, rows |
| M03 | Decode | `<Decode text run delay dur>` | .45s, 3 glyphs ahead | titles, codes, zone names |
| M04 | Count | `<Count value run>` | .7s ease-out cubic | every figure |
| M05 | Stagger | `.dsa-wipe` + `.dsa-pop` | 110 ms apart | bullets, list rows |
| M06 | Pop | `.dsa-pop` | .28s overshoot | dots, pins, numbers |
| M07 | Scan | `.dsa-scan` | 1.2s, once per panel | first open of a panel |
| M08 | Flicker | `.dsa-flicker` | .55s steps | labels in the world, toasts |
| M09 | Loading | the mark's cells pulsing | loops | world or answer loading |

- **Allowed loops (nothing else loops):** the loader, the radio waveform, live status dots, the
  objective ping on the map, and a text cursor.
- `prefers-reduced-motion` jumps every animation to its end.
- **Decode rules:**
  - Scramble glyphs keep the real character's case (no M or W), so the width hardly changes.
  - Text that fits on one line stays on one line while it decodes; text that wraps keeps wrapping
    (`fit()` measures the invisible copy).
- **SVG gotcha:** a CSS animation's `transform` replaces an SVG `transform` attribute. Put the SVG
  transform on an outer `<g>` and the animated class on an inner one.

## Micro-interactions (System.tsx `CSS`)

| Code | Thing | Behaviour |
|---|---|---|
| I01 | Buttons | Primary `x-btn x-primary`: ink fill, orange corner brackets on hover/focus, the arrow nudges 4 px, and on press it sinks 3 px into its shadow. Secondary `x-btn x-secondary`: ink wipes in from the left. Link `x-link`: the underline draws. |
| I02 | Keys | `x-key`: a cap that presses down on the real keydown (E, M, Esc, arrows). Every action shows its key. |
| I03 | Tabs, toggles | An ink block slides under the active tab. Toggles are square and say ON/OFF in words. |
| I04 | Chips | `x-chip` inverts on hover. |
| I05 | Rows | `x-row` inverts and the arrow arrives; figures stay in mono. |
| I06 | Ask | Focused input shows the brackets and an orange caret; the answer decodes in as it streams. |
| I07 | Toast | Flickers on, an ink countdown bar runs, it leaves. One at a time, top centre. |
| I08 | Tooltip, status | Tooltip is a white sticker with a hard shadow. Status dots are the only round thing: orange blinking = live, ink = visited, outline = not yet. |

| I09 | Cursor | **Chosen (owner, 2026-10-26): border and fill, drawn like a logo cell.** Idle: a 7 px ink square with a 1 px paper outline, on the pointer with no lag. Over clickables (`a[href], button, [role=button], summary, label[for], select, [data-cursor=hover]`) it becomes one 10 px logo cell: a paper halo at once, the 1.5 px ink outline traces round in 90 ms, then orange wipes in from the left in 80 ms. Press: scale 0.85, the fill turns ink. I-beam over text, DRAG over `[data-cursor=drag]`, hidden on `[data-cursor=none]`, the end state under reduced motion. Only the cursor reacts; targets keep their own hover CSS. Flicker and the style switch are removed. |

Hover and keyboard focus share one signal, the orange corner brackets (`x-sel` + `<Corners/>`). The cursor itself never shows brackets.

## Screens (S01–S06 in System.tsx; build the real ones from these)

- **S01 Boot (built, components/ui/Boot.tsx):** the bar follows the real load (world/bloom/load.ts)
  in steps, each with its share of the bar: the intro (1.8 s, nothing loads yet), the world's code,
  the island's build (counted in geometries made), the warm-up (counted in materials whose programs
  are ready) and the first frames. The label names the step: Loading the island, Building the
  island, Warming up, Ready. The bar is one animation on the compositor and the script only steers
  its speed: it eases toward the real fraction, creeps on within the step and never passes its end,
  so it keeps moving through long tasks and never jumps or goes back (owner, 2026-11-05: "stuck on
  60"). The percent is the bar's own position. Behind the boot the canvas draws nothing until every
  program the world needs has compiled, so no frame waits on a shader.
- **Boot order** (components/Experience.tsx; `INTRO_MS` in bloom/load.ts): the world isn't imported
  or mounted until the intro has played (1.8 s). Importing it runs heavy module code and building it
  blocks the main thread, which made the mark and the decoding stutter (owner, 2026-10-26). Measured
  on an M4 Pro (Chrome, dev server, 2026-11-05): code 0.6 s (one 0.45 s task, the town's layout
  running as it imports), build 0.9 s, warm-up 0.35 s with no task over 50 ms, first frames 0.2 s;
  the garage opens at about 4.5 s. Before: 5.5 s at best and over 16 s cold, with 0.4 to 5.8 s
  freezes on shader links and the bar parked at 60%.
- **S01 Boot (mock):** paper screen.
  1. The mark builds.
  2. The name decodes, then `HG-08 · role · city`.
  3. "Loading the island" counts to 100% with a bar.
  4. "Press Enter to drive" flickers on.
  - Coordinates sit bottom left and the revision bottom right.
- **S02 Driving HUD:**
  - Radio panel top left: ink bar with an orange waveform, and the line decoding.
  - Tabs top right: Map (M), Controls, Settings, Sound, and Resume in ink with an orange shadow.
  - Toast top centre.
  - Zone sticker bottom centre: E tab, `Z02 · Hyperlab`, and the story title.
  - Speed sticker bottom left.
- **Place sheets (built):** Hud.tsx `Sheet`. On desktop it sits on the right, 440 px wide; on phones
  it's a bottom sheet. The ink bar shows `Zxx · kicker` (Panels.tsx `zoneCode`) and an Esc close; the
  title decodes; bodies use numbered heads (`Head`). Controls and Settings use the same frame as
  centred modals (`Modal`).
  - A garage's sheet is a reading panel (garage/state.ts `garageSheet`, owner 2026-11-05: "too narrow
    to read everything"). On a landscape screen from 640 px wide it stands on the right under the
    tabs, full height, about half the width (48 %, 620 to 820 px, narrower only to leave the bay
    480 px), so the datasheet goes two columns on screens from about 1500 px. Otherwise it's a
    bottom sheet, 70 % of the height on a phone and 58 % on a tablet. The driver's view is framed in
    what it leaves (under the tabs), with a lens that keeps the whole pit wall in view (anim.ts
    `cockpitFov`).
- **S03 Garage (built, 2026-11-07): Teardown** (components/world/garage/teardown). Every bay is a drafting
  studio in the world's own kit materials (a paper-topped concrete table with rulers and a datum ring,
  two lamps, floor tape, three sheets on the back wall). E sends the stand-in in through the rolled-up
  door to park beside the table; the camera rises into the drawing view, fitted to the object. The
  project comes apart along its axes, part by part, then callouts draw in (part number and a
  datasheet line; hover marks the line in the sheet); ← → reassembles it, lowers it through the
  table's hatch and raises the next (about 1.2 s). The wall drawings (general arrangement, exploded
  isometric, parts list) are drawn from the project's own geometry and wiped over on a switch.
  Shut bays show the table with the last project standing. The sheet beside it is the datasheet card:
  ← → step through projects and each one boots in. The card has:
  - header bar `HG-08 / Pxx`
  - 1 Features
  - 2 Key specifications (`specs` from content/projects.ts)
  - 3 Built with (bus diagram)
  - 4 Source
  - prev/next footer
- **S04 Map:** a tactical map built from real world data:
  - coastline (`coastR`), sea and lakes hatched at 45°, river
  - every building (`BUILDINGS`) as an ink block, darker the more floors it has
  - garages; track and pit lane as outlined roads at true width; orange start line
  - 8×8 grid with A–H / 1–8 references; S1–S4 labels; Zxx pins (hover shows the name)
  - objective pinging orange; player arrow with an orange view cone; compass; 25 m scale bar
  - side panel: 1 Position (grid references, distance), 2 Legend, 3 Achievements.
- **Map (built):** `components/brand/TacticalMap.tsx` draws S04 in both the docs page (fixed
  player) and the game (MapMenu.tsx, `player="live"` from carState). The objective is the nearest
  place not opened yet; clicking a pin wipes there. The old top-down render (MapCapture) is gone.
- **Stage trigger:** `useRun` starts on the first visible pixel (rootMargin −8% at the bottom). A
  20% threshold never fired for tall fixed panels.
- **S05 Resume (built):** app/resume/Resume.tsx, the whole resume as a datasheet (DsResume is its
  first-page preview). The print rules in globals.css force every animated element visible and print
  in plain ink.
- **S06 404:** `E404 · Off track`, "Track limits", "You went off the island. Lap time deleted.",
  and a primary button.

## Voice

Short, declarative, units on everything. The radio keeps its warm F1-engineer voice
(content/radio.ts). Never invent facts; content lives in content/*.ts. No AI tells.

## Where things live

- components/brand/mark.tsx: `Mark`, `Lockup`, `ATTENTION` (the logo).
- components/brand/motion.tsx: `Stage`, `Decode`, `Count`, `d`, `useRun`.
- components/brand/sheets.tsx: `DsCard` (project sheet), `DsResume`, `DsLabel`.
- components/brand/tokens.tsx: `DS` colours, `pad`, `LINKS`, `Figures` (server-safe).
- components/brand/Corners.tsx, components/brand/Cursor.tsx.
- app/globals.css: `@theme` tokens (`ink`, `paper`, `graphite`, `rule`, `signal`), the brand
  section (`dsa-*` motion, `hgm-*` mark, `x-*` interactions, `map-*`) and the cursor.
- app/layout.tsx: IBM Plex Sans/Mono as `--font-plex` / `--font-plex-mono`; `font-sans` and
  `font-mono` resolve to them. `--font-geist*` are temporary aliases for the canvas labels.
- app/icon.svg: the favicon (the still mark on paper).
- Reference pages: /docs/brand/system (System.tsx) and /docs/brand/world (World.tsx, models.tsx).
  /docs/brand/evolve (Evolve.tsx) is the route B review: stills, the 3D light and colour rules, the motion
  side by side, codes, scale and modelling proposals.
  /docs/brand redirects to the system page.
- /docs/brand/places (app/docs/brand/places/*): every interactable place (zones, contact medallions,
  timeline, start) for review. One canvas mounts the real world once and draws it into each card's box
  (Scene.tsx, views.ts); the catalogue is places.ts, the sheets are the real Panels.tsx `PanelBody`.

## World (approved 2026-10-26)

The owner says the 3D world now feels childish next to this UI: the car, buildings, fences and colours.
Proposals are at `/docs/brand/world`. Approved 2026-10-26; the swap order is ROADMAP step 11.

**Proposal: "Concrete & Ink"** (approved 2026-10-26; night lighting to be reworked), a modern circuit instead of a toy town.
Code in app/docs/brand/world/models.tsx; the page draws every view through one WebGL canvas
using drei `<View>`.
- **Palette:**
  - concrete `#d9d6ce`, concrete dark `#b8b4a9`, asphalt `#3a3b3e`, gravel `#cdc4b0`
  - grass `#7a8462`, leaf `#5c6a4b` / `#73805c`, water `#3e5a63`
  - ink `#151515`, paper `#f3f2ed`, orange `#ff4f00` (one accent per object), glass `#1f262b`
- **Models:**
  - W01 car HG-08: ink body, paper sidepods and engine cover with 08, an orange nose line
  - W02 garages: a concrete block with five glazed bays Z05–Z09 and a thin ink roof. The bays are
    shut to the car (owner, 2026-11-05: "only when we press Enter can I drive inside"): you stop on
    the apron, and E sends the stand-in in while the bay's glass front rolls up into the header.
  - W03 TecPro barrier blocks (replaces the tyre walls)
  - W04 concrete wall and ink debris fence
  - W05 ink/paper kerbs, a paper edge line and gravel
  - W06 grandstand
  - W07 floodlight with night beams
  - W08 start gantry: LED board and orange start lights
  - W09 concrete town blocks
  - W10 trees: faceted cypresses and round crowns
- **Changes from the old art direction** (it said no painted lines and kept red/white kerbs): this
  proposal adds paper edge lines and ink/paper kerbs.
