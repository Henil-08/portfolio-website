# Roadmap

The site is in **Quicksilver** ([docs/identity/quicksilver.md](identity/quicksilver.md)). Decisions are logged in [docs/BRAND.md](BRAND.md).

- Facts come from content/*.ts and nowhere else. content/ is built **only** from his two résumés (Latest, and DV+ML) and his publications list. Never invent a number. Never publish the phone number.
- One page for a visitor in a rush: skim first, depth in place.
- The owner reviews each step before the next one starts.

## Done

- [x] Quicksilver agreed (2026-12-30).
- [x] Name, ask and story, and the opening, approved and live in the app. Squared deleted (2026-12-31).

## Next: the rest of the page

When a section goes up, point its line in `lib/places.ts` at its anchor.

- [ ] Projects: all ten, from content/projects.ts. A minimal list, and a page per project. Up for his pick at /options/projects: six lists (H pictures, I one at a time, J names, K logos, L strips, M list) and three pages (1 read, 2 poster, 3 one screen); any list goes with any page. Build the picked pair into components/, then delete app/options.
- [ ] A logo, colours and a voice for each project (stand-ins in app/options/projects/brands.ts).
- [ ] From him, per project: why he built it, his role, the timeline. Pictures or short recordings for GPT from scratch, API anomaly detection, Frisbee metrics and the Verilog image filter.
- [ ] Experience, education and skills: content/experience.ts, content/skills.ts.
- [ ] Research: content/publications.ts, with live citation counts (lib/citations.ts).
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
- [ ] Domain, SITE_URL, then DEPLOY_ENABLED on GitHub (deploy/DEPLOY.md).
- [ ] Link previews on LinkedIn, Slack and iMessage.

## The journal

`node scripts/journal.mjs [folder of screenshots]` writes `journal/`: every message since the pixel identity ended, word for word, with what came back, the commits, his pictures and screenshots of each round. It isn't in git, so it exists on his Mac only. Run it at the end of every working session.
