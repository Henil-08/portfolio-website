<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Brand

The identity is **Quicksilver**: docs/BRAND.md points to the spec (docs/identity/quicksilver.md) and the code (components/metal/, components/home/). Read it before touching any screen. Work order and status are in docs/ROADMAP.md. Record every new owner approval in BRAND.md's decision log.

# Code map

Only agents read this code. Keep it small, keep one place for each thing, and keep this map true: change it in the same commit as the code.

| Where | What |
|---|---|
| `app/page.tsx` | The home page: sections in order, and `sections`, the names shown in the nav |
| `app/{experience,research,projects/[slug]}/page.tsx` | The pages of their own. Metadata only; the page itself is in components/ |
| `app/api/ask/` | Ask me. Answers from content/ only, through lib/knowledge.ts |
| `app/api/call/`, `app/api/message/` | Booking a call on Cal.com (`CAL_LINK`) and a message to his inbox through Resend (`RESEND_API_KEY`). Without them: sample times in development, and the visitor's own mail app |
| `app/globals.css` | Colours, `.btn` (main button), `.pill` (small one), `.v` (loose word), the nav |
| `components/site/` | Shared by every page: Nav, Title (section name in the nav), Back, Loose, useReading (what you're reading) |
| `components/metal/` | The liquid metal. engine.ts draws; shapes.ts is what it can turn into; atlas.ts draws the letters and swell.ts measures them in workers; rig.ts starts it on pages other than home and has `slab` (around a picture) and `twoDrops`; tube.ts draws bars; Spare.tsx is for pages without a metal word |
| `components/home/` | First screens, and scene.ts, which moves all the metal on the home page. opening.ts is the terminal opening |
| `components/story/` | Experience on the home page (sideways): Path.tsx places it, land.ts is the ground, ride.ts what the drop becomes |
| `components/experience/` | /experience |
| `components/projects/` | List.tsx on the home page; Read.tsx and parts.tsx a project's page |
| `components/research/` | Sentence.tsx on the home page. /research: Wall.tsx (the page), Top.tsx (name, citations, the strip), Film.tsx (a film in a box), Patent.tsx. works.ts is the data of both; objects.ts stands shapes on things |
| `components/apps/` | The dock of apps on the home page |
| `components/contact/` | The end of the home page. Mirror.tsx (the mercury, and the opening in it), Call.tsx (booking; times.ts talks to app/api/call), Write.tsx (a message) |
| `app/options/` | Only what the owner is choosing between now; not there when there's nothing to choose. Not in the nav or the sitemap |
| `content/` | Every fact and word. Nothing is typed in a component if it's a fact. tools.ts waits for its section; intro.ts has approved words that no section uses |
| `lib/schema.ts`, `lib/markdown.ts` | The site for machines: structured data on every page, and /index.md, which "/" answers with when asked for text/markdown. Both built from content/. lib/site.ts makes full addresses |
| `lib/citations.ts`, `lib/scholar.ts` | Citations from my Google Scholar page, once a day. When Scholar says no, content/scholar.json, which `node scripts/scholar.mjs` saves again |
| `lib/places.ts` | Every address in the nav and buttons |
| `scripts/` | shoot.mjs (screenshots), journal.mjs, ask-eval.mjs (checks Ask me's answers), scholar.mjs (saves my citations). `films/`: the 3D films of the papers and the patents, made in Blender. studio.py is the light, the materials and the car; sets.py is one function per film; film.py renders (`only=0.3` for a still); encode.sh writes public/research/ |

Rules the code depends on:
- One `createMetal` per page, one pair of drops, one `M.sheet`. Positions are page coordinates (`getBoundingClientRect` plus `M.sy`).
- A shape or character has to be in some `data-chars` or `data-metal` when the page loads, or the metal can't draw it.
- Heights come from CSS, never from a script after load, or links like `/#research` land in the wrong place.
- Every step handles `M.still` (reduced motion: the finished shape, no movement) and every page reads without the metal (`html.nometal`).
- Every screen has to work in a laptop's window, so look at 1440x700 and 1035x660, not only 1440x900.
- Canvas z-index 5, pictures in metal 6, nav 7, section name 8.

Recipes:
- **A section on the home page:** component in its own folder, `id` on its `<section>`, add it to app/page.tsx and to `sections` there, its address in lib/places.ts. If it moves metal, export a `More` (type in scene.ts) and add it to the list in Stage.tsx. Return null when it isn't the one on screen or its `.btn` is hovered.
- **A page of its own:** copy app/experience/page.tsx. Start with `<Back to="/#section">`, give it an absolute title and a graph in lib/schema.ts, add it to app/sitemap.ts.
- **A shape:** a private-use character and a drawing in shapes.ts, in ems around its middle, standing 0.36 under it. No bar thinner than 0.045.
- **A film:** a function in scripts/films/sets.py that builds its set and returns pose(u), the same at 0 and 1. Look at stills first, then a small preview (`frames=72 size=320x240 samples=8`), then render, one film at a time (5 to 10 minutes each; two at once take far longer), look at every 15th picture and encode.sh. Nothing flat or hand-drawn: he threw that out.
- **Something the owner has to pick:** a page per option under app/options/, deleted once he has picked. It never goes on the live page first, and a pick is not a go-live: wait until he says to put it live. "Design it" counts as something he has to pick.

Before every commit: `npx tsc --noEmit; npx eslint app components lib content`. After adding or removing a page, `npx next typegen` first. For unused code: `npx knip`.

**If localhost is slow:** a page takes about 20ms, so look at the dev server's CPU (`ps -o pcpu -p $(lsof -tnP -iTCP:3100 -sTCP:LISTEN)`). Idle it is near 0. Moving a special file (robots.ts to robots.txt/route.ts) once left both in its cache, and it rewrote one file without end: 400% CPU, 3.5s a page. Fix: move `.next/dev/cache/turbopack` away, save next.config.ts again (the server reloads by itself), then delete the old cache. Check this after moving or renaming anything in app/.

# Journal

The owner will write a "How I built this" page and a brand page from journal/ (local, git-ignored). At the end of every working session run `node scripts/journal.mjs <folder with this session's screenshots>`. Never delete journal/ and never commit it.

# Browser & resource rules
- Only launch a browser when you actually need to verify UI. Prefer unit tests,
  type checks, and curl/HTTP checks first.
- Always run browsers headless, and ALWAYS close the browser (browser.close())
  when a check is done. Never leave a browser process running between steps.
- Reuse a single browser/page per session instead of launching a new one for
  each check.
- Use a small viewport (1280x800) and take screenshots only when needed.
- Disable animations in tests (reducedMotion: 'reduce').
- Run Playwright with --workers=1 unless I ask otherwise.
- Never start tests in watch mode (use `vitest run`, not `vitest`).
- Before starting a dev server, check if one is already running. Don't start
  duplicates. Stop servers you started when the task is finished.
- At the end of a task, check for leftover chrome/node processes you spawned
  and kill them.
- Every browser you launch is muted (`--mute-audio`; scripts/shoot.mjs does this).
- scripts/shoot.mjs reuses one shared headless Chrome (a tab per run, closed after; the browser
  quits itself after 3 idle minutes). Run `node scripts/shoot.mjs --close` when you finish a task.
