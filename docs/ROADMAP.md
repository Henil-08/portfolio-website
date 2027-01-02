# Roadmap

The site is in **Quicksilver** ([docs/identity/quicksilver.md](identity/quicksilver.md)). Decisions are logged in [docs/BRAND.md](BRAND.md).

- Facts come from content/*.ts and nowhere else. content/ is built **only** from his two résumés (Latest, and DV+ML) and his publications list. Never invent a number. Never publish the phone number.
- One page for a visitor in a rush: skim first, depth in place.
- The owner reviews each step before the next one starts.

**Order of work, from the owner on 2027-01-01: finish the whole site first, then the details.** So: Research, About, Apps I use, Contact, then the two pages about the site and the launch checks. Everything marked HIGH PRIORITY below (his full story, photos, the drop's shapes, project identities) comes right after that.

## Done

- [x] Quicksilver agreed (2026-12-30).
- [x] Name, ask and story, and the opening, approved and live in the app. Squared deleted (2026-12-31).
- [x] Projects, approved and live (2026-12-31): all ten as a plain list on the home page (`/#projects`), and a page for each at `/projects/<slug>`. Built with what we know today; the next section is what they still need.

## HIGH PRIORITY: every project gets its own identity and its real story

The list and the pages are finished as a frame. What is in them is a first version: two-letter logos on a colour, and words from the résumé. The owner wants each project to have its own logo, theme, language and design. Work through them one at a time, top of the table first, and get his pick before building.

**For each project, in this order**

1. [ ] **His story, in his words:** why he built it, his role, the steps of the timeline. Ask him; never invent. Goes in `why`, `role` and `timeline` in content/projects.ts. Until then visitors don't see those parts, and on localhost a grey "To write" box marks each place.
2. [ ] **Identity options:** two or three directions for its logo, colours and way of talking, from what the project does. Concept first, his pick, then build. No clichés taken literally.
3. [ ] **Logo:** replaces the two letters. `logo` in content/projects.ts, drawn by `Mark` in components/projects/Cover.tsx. It has to work at 38px in the list and 84px on the page.
4. [ ] **Picture or clip:** a cover at 3:2 for the list (`shots`, the first one leads; `video` for a silent loop of about 10 seconds), and one or two more for the page.
5. [ ] **The page in its theme:** its colours and language inside the same layout. The metal, the menu and the two drops stay Quicksilver, so it is still one site.
6. [ ] **Copy pass:** replace résumé phrasing with plain first person, and say each number once. Today some numbers are in the text and in Results.
7. [ ] **Link preview** with its own logo and picture (`generateMetadata` in app/projects/[slug]/page.tsx).

**What each one has and needs** (all ten need steps 1 to 3)

| # | Project | Logo now | Pictures now | Dates known, from the repo | Still needed, or to check |
|---|---|---|---|---|---|
| 1 | Coverage agent | Cv, teal | 3 screenshots | October 2026 | A recording of a run. A screenshot of mutation testing with all 10 caught (the old one showed 9 of 10, so it is out) |
| 2 | Shopping copilot | Sh, pink | Architecture drawing | November 2024 to January 2026 | Who was on the team of 7 and which parts were his. A screenshot or recording of the chat itself |
| 3 | AppSageAI | As, orange | Start page, architecture | July 2024 to September 2025 | A recording of a résumé being checked |
| 4 | Freemoji | Fm, green | 6 emojis it made | January 2025 to October 2025 | A recording of an emoji being made in WhatsApp |
| 5 | GPT from scratch | Gp, black | **None** | March 2026 | A picture: a translation running, or attention maps |
| 6 | API anomaly detection | An, red | **None** | March 2026 | A picture: a spike being caught on a chart |
| 7 | Kidney tumor classifier | Kt, light blue | 2 screenshots | June 2024 | Nothing more |
| 8 | Solar vehicle | Sv, yellow | Clip of the cone detector on track footage | August 2022 | Confirm Traffic-Cone-Detector is the right repo. A photo of the car. Who was on the team |
| 9 | Frisbee metrics | Fr, violet | **None** | None, no repo linked | Dates, a repo or paper link, a picture |
| 10 | Verilog image filter | Vl, warm grey | **None** | None, no repo linked | Dates, a repo link, a before and after picture |

## Next: the rest of the page

How to add a section is in AGENTS.md.

- [x] Experience and education in full: /experience, words in content/timeline.ts.
- [ ] **HIGH PRIORITY. The shapes the drop takes in my story.** It becomes what each part is about (`PARTS` in components/story/ride.ts, drawings in components/metal/shapes.ts): chip, car, Helios, plane, husky, speech bubble, briefcase, drop. He named the car, the plane, the husky and "something" for Hyperlab; the chip, the bubble and the briefcase are guesses to confirm or swap. Helios is the weakest drawing. Revisit all of them once his full story is in.
- [ ] **HIGH PRIORITY. My story, the rest of it.** It is live on the home page, before Projects, since 2027-01-01 (components/story/Path.tsx, land.ts, ride.ts). Needed from him: **his full story** (he'll share it; it replaces content/story.ts) and photos of Nirma, Boston and the internships, which are grey stand-ins on the live page now. Still open: whether E14 is also the solar car that steered by itself, how many interviews, when he was a TA, which research to name, and whether Hyperlab is fine with its clip and picture of Helios being here.
- [x] A visible title on each section: in the nav beside the Hg, its letters turning over (components/site/Title.tsx). Every new section goes in `sections` in app/page.tsx.
- [x] Research on the home page: the sentence, after Projects (components/research/, words in content/publications.ts).
- [ ] Research, its own page. He liked D (Wall) and G (Patents first) and asked for the two together: boxes of one size, two or three lines on each paper, citations from Google Scholar with its chart, the patents at the end with a design of their own. **Waiting for his pick of how the patents look**: H Metal, I Screens, J Machines or K Identities, at /options/research (he may mix). K is his latest wish: each paper and each patent is a small brand with its own name, typeface, colours and moving interface (app/options/research/ids/). When he picks: move app/options/research/ to components/research/ and app/research/page.tsx (title "What Henil Gajjar has published", its own graph in lib/schema.ts), keep only the picked art, point RESEARCH in lib/places.ts at /research, put the button "See all my research" back at the right of `.st-foot` in Sentence.tsx (its step returns null while the button is hovered, as in Path.tsx), add it to app/sitemap.ts, delete app/options/.
- [ ] From him for Research: whether the numbers in the HAEE paper (speed, cost) may be shown while it is under review (left out now, only the idea is there), whether the eighth paper on his Scholar ("An In-Depth Study of Lane Detection for Autonomous Cars Using Computer Vision Techniques", 2023) goes on the wall, **the certificate of the steering patent**, the full author list of the cricket paper, and whether `plain` and `about` in content/publications.ts say each paper right.
- [ ] About: his approved words are in content/intro.ts.
- [ ] Apps I use: scored 9/10 in Squared, so keep its idea and change only its skin. content/tools.ts.
- [ ] Contact.

## Then: two pages about the site

Both are written from `journal/` (see below), in his words, with real before and after screens.

- [ ] **How I built this.** Reference, not a template: adamperlis.com/how-i-built-this. The messages he sent, what changed, and what got thrown away.
- [ ] **The brand.** Why Hg. The metal, and why all the colour is inside it. The two drops, from the j's in Gajjar. The loose letters, from Dial. The four routes it was made from, and why there is no accent colour.

## Before launch

- [ ] Safari, Firefox and real phones: never tested yet.
- [ ] Keyboard, screen reader and contrast pass.
- [ ] AI and search: done on the page (lib/schema.ts, lib/markdown.ts, app/robots.txt/). On a local production build it scores 86 of 100 for a content site. After the domain is up: run the seo-aeo-geo skill's agent-ready.mjs with `--remote`, add the site to Google Search Console, make sure a cache in front of "/" keeps HTML and markdown apart (Next drops our `Vary: Accept` on the HTML), and link the site from GitHub, LinkedIn and Google Scholar.
- [ ] To ask: may AI companies train on the site? robots.txt says yes to search and to answering, and nothing about training.
- [ ] Domain, SITE_URL, then DEPLOY_ENABLED on GitHub (deploy/DEPLOY.md).
- [ ] Link previews on LinkedIn, Slack and iMessage.

## The journal

`node scripts/journal.mjs [folder of screenshots]` writes `journal/`: every message since the pixel identity ended, word for word, with what came back, the commits, his pictures and screenshots of each round. It isn't in git, so it exists on his Mac only. Run it at the end of every working session.
