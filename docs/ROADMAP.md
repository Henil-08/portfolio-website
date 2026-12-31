# Roadmap: the Squared site

> **2026-12-30: the identity is now Quicksilver** (docs/identity/quicksilver.md). What's below is the Squared site that is still live. Next, in order:
>
> - [x] Language agreed with the owner.
> - [ ] First two pages (name, sentence) as a preview, for his review.
> - [ ] The other sections in Quicksilver. "Apps I use" scored 9/10: keep its idea and change only its skin.
> - [ ] Build it into the app: metal engine as a component, Squared and Tuck removed, Safari, Firefox and real phones checked.

Started 2026-12-21. The old 3D game site is gone (commit 5860ed4) and this site is being built from scratch in **Squared**.

- The spec is docs/identity/squared.md. The live reference is /docs/squared and the system code is components/squared/. Decisions are logged in docs/BRAND.md.
- Each screen has a blueprint on /docs/squared under "The portfolio" (S01…). Build the real page to match it, using only components/squared parts.
- Facts come from content/*.ts and nowhere else. content/ is built **only** from his two résumés (Latest, and DV+ML) and his publications list (henilgajjar.framer.ai/publications). Never invent a number. Never publish the phone number.
- The owner reviews each step before the next one starts. Record his approvals in BRAND.md.
- Mark items with the commit hash when they're done.

## Done

- [x] Identity chosen: Squared (2026-12-21). The rejected rounds are listed in the spec under "How we got here".
- [x] (b18a291) System extracted to components/squared/, with fixes.
- [x] (fe58fea) Brand assets in public/brand/squared/, from scripts/brand/squared-assets.mjs.
- [x] (4baea9b) Fresh start: /docs shows only Squared; every other identity round deleted.
- [x] (65ea6a9) content/ rebuilt from the two résumés and the publications list; live citation counts from OpenAlex (lib/citations.ts).
- [x] (5860ed4) Old 3D site deleted: world, HUD, garage, Datasheet brand, /lab, /resume, the Groq APIs, MCP route, models, audio and three.js. `/` is a holding page.

## 1. Identity site

- [x] (cba9e2f) /docs/squared finalised as the permanent identity document. Its source moves into app/docs/squared/. It gets numbered sections, a coded micro-interactions catalogue (I01…) and the portfolio screens (S01…). The old Datasheet page is the model for its structure.
- [x] (cba9e2f) The spec and the page say the same thing.

## 2. Foundation

- [x] (14ff98b) Root layout in Squared: fonts, `.sq` scope, colours, base type. Plex and the old tokens removed.
- [x] (14ff98b) Favicon, app icons and the OG image from public/brand/squared/. Metadata, robots and sitemap. Real pages are indexable; /docs is not.
- [x] (14ff98b) Site chrome: index-tab nav, footer with the email, the one-rhodamine-action-per-view rule.
- [x] (14ff98b) Tuck on every page: ledges, the never-on-text rule and reduced motion.
- [x] (14ff98b) 404 and error pages (S06).
- [x] (14ff98b) Home (S01) replaces the holding page: the giant cut mark with Tuck on its head, the idea line, one way in.
- [x] (14ff98b) Research (S08): papers, patents and the live citation tracker.

## 3. The page

The site is one page for a visitor in a rush (owner, 2026-12-21): skim first, depth on demand in place, no page loads. Separate Work pages were tried (3329c72) and rejected.

- [x] (6605c9b) Hero (S01): name first, the pitch, and the numbers.
- [x] (6605c9b) Projects (S02): a flip deck, with "Details" opening in place and /#slug deep links.
- [x] (6605c9b) Experience (S03): the timeline, compact roles with "All of it", education and skills.
- [x] (6605c9b) Research (S04) and Contact (S05). Section tabs follow the scroll; old URLs redirect.
- [x] Ten projects with repo screenshots and GitHub buttons, hero numbers, plain copy (owner, 2026-12-21).
- [x] Home pitches me: loader, cycling pitch, projects on the desk, the scroll story (owner, 2026-12-21).
- [x] Pitch home, round 2: name-building loader, pixel-swapped pitch, proof sheet, manifesto story, daily apps, chips instead of gaps (owner, 2026-12-21).
- [x] Home without work examples: four numbers about me, story removed (owner, 2026-12-21).
- [x] Story restored: disliking the sentence never meant deleting it (owner, 2026-12-21).
- [x] Story tells my path in facts; the rejected sentence is gone (owner, 2026-12-21).
- [x] First page: recruiters' card (Hiring for, Ask me tabs), GitHub live at the fold, pixel morph, the picked sentence (owner, 2026-12-21).
- [x] Story built as the picked mock; pixel breaking back with the hand-off fixed; Tuck on the recruiters' card; intro option 4 (owner, 2026-12-21).
- [x] Speed and polish pass; Ask me answered by an AI over content/ (owner, 2026-12-30). His review is still open.
- [ ] Résumé (S07): a print-ready sheet with the secondary lockup, email only.
- [ ] Owner review of the one page; tune from his notes.

## 4. Quality

- [ ] Phones at 390 and 768, tablet, desktop: no overflow and no clipped type.
- [ ] Accessibility pass: keyboard, focus, contrast, screen reader, 44px targets.
- [ ] Reduced motion: nothing moves and everything is still usable.
- [ ] Performance budget: fast first paint on a mid phone, fonts subset, no layout shift. Tuck's canvas idles when off screen.
- [ ] Copy pass in my voice. Fact-check every number against content/.

## 5. Launch

- [ ] Deploy notes refreshed (deploy/DEPLOY.md). Domain, SITE_URL, then DEPLOY_ENABLED on GitHub.
- [ ] Check link previews (OG) on LinkedIn, Slack and iMessage.
- [ ] Owner uploads the LinkedIn banner and avatar from public/brand/squared/.

## Parked (only if the owner asks)

- Night theme switch (the tokens already exist).
- More Tuck jobs and easter eggs.
