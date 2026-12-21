# Roadmap: the Squared site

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

## 3. Pages

Add each page's tab to components/site/nav.ts as it lands.


- [x] (3329c72) Work (S02): project cards with punch numbers, from content/projects.ts.
- [x] (3329c72) Project pages (S03): one squared sheet per project, covering what I did, the numbers with units, stack and links.
- [ ] About (S04): the timeline from content/experience.ts, with "walk it with Tuck".
- [ ] Contact (S05): one line and a press button. It opens mail to profile.email.
- [ ] Résumé (S07): a print-ready sheet with the secondary lockup, email only.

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
- "Ask" answered by an AI over content/ (the Groq agent code is in git history before 5860ed4).
- More Tuck jobs and easter eggs.
