# Brand: Squared

The identity for the site, the résumé and everything Henil publishes. **Read this before any UI work.**

- **Spec (source of truth):** [docs/identity/squared.md](identity/squared.md)
- **Live reference:** `/docs/squared` (the identity book; every specimen is live)
- **System code:** `components/squared/` (tokens, fonts, Mark, Tuck, PunchNumber, Timeline, paper primitives)
- **Assets:** `public/brand/squared/` (marks, icons, OG, LinkedIn, Tuck sprite sheet)

In one line: Tuck, a pixel creature, lives on real paper. Live things are pixels, settled things are print.
The logo is Tuck's hood as a mark, and the inks are iron, patina and rhodamine on card.

Everything before Squared (the 3D game, the Datasheet brand and the rejected identity rounds) was deleted on 2026-12-21. It is in git history (last present in commit 689f68f).

## Decision log (owner approvals, newest first)

| Date | Decision |
|---|---|
| 2026-12-21 | Owner: "you directly copied all my things from current … IF I DIRECT YOU TO SOMETHING TAKE IT AS INSPIRATION … I WANTED TO PITCH MYSELF." He pointed to joseadrianbuctuanon.dev for its storytelling, loading and playful character animation. **References are inspiration, never a template.** The framer stat row is gone. The home now pitches him in Squared: a **loader** with Tuck carrying the page in, a hero with a **cycling noun** (pixels settling into print) and **three real projects fanned on the desk**, and a **scroll-told story** (one sentence, a prop and a proof number per phrase, card/iron flips). The name stays the headline. |
| 2026-12-21 | Owner: "the projects are only 5 … that don't speak to myself." Projects now hold **every project on both résumés**, the ones commented out of the Latest .tex included (ten). **The coverage agent shows 10/10 bugs caught** (owner's number; the repo's 4-bit adder run). Each project carries **its repo's own screenshots and a GitHub button**. The first view shows **numbers about him** from his old site's first page (years in industry, ML, LLMs, Python and SQL) beside papers and live citations, replacing "What's below". And **no Claude-style sub-lines**: copy says the plain thing ("Things I've built."), never a line explaining the page. |
| 2026-12-21 | Owner on the first home: "my name is not that highlighted, all I see is Tuck's image on the left", and a **HARD NO to | or · for spaces**. Home (S01) now leads with his name as the largest type, with Tuck standing on it. The role, company and city follow, then the pitch and three numbers; the giant mark is gone from home. Separator characters are banned everywhere: items that sit together are separate elements with a gap (`.sq-split`, `.sq-tags`). New rule R11 in the spec. |
| 2026-12-21 | Owner: fresh start. `/docs` shows only Squared; every other route and its files were deleted. Site content comes **only from his two résumés** (Latest, and DV+ML): projects, work, skills, education. Papers and patents come from his old site (henilgajjar.framer.ai/publications), with a **live citation tracker**. Start the base for the site. |
| 2026-12-21 | Owner: delete the old 3D site and start from scratch, with a new roadmap. Finalise /docs/squared as the identity document that lives in the repo, using the old Datasheet language page (/docs/brand/system) as the model for its structure, plus Squared's own parts. Done: 3D site, its URLs (/docs/brand/*, /lab/*, /resume), APIs and assets deleted (5860ed4). `/` is a holding page. New docs/ROADMAP.md. The archived identity options under /docs stay. |
| 2026-12-21 | **Owner chose Squared** (then at /docs/tuck/mix, now /docs/squared) as the identity: "I freaking loved squared. Let's go with it." In Squared, Tuck is a pixel sticker on real paper. The mark is the hood, which works as pixels, as cut paper and as a stamp. The palette is Card / Sticker / Chipboard / Iron / Patina / Rhodamine, set in Alegreya + Pixelify Sans. The timeline is squared paper with taped spans. This supersedes the Datasheet identity and the 2026-12-20 option rounds. Finalised the same day: system in components/squared (b18a291), assets in public/brand/squared (fe58fea), book at /docs/squared. |
| 2026-12-21 | Owner picked the pieces to keep. **Tuck** is the character, recoloured. The palette is new; Tuck's old one is rejected. The logo is a **mark, not his name**. The timeline is **Trace's career timeline**. He liked the Zine craft and palette, Dot's mascot and the Dot and Trace palettes. Three worlds are built for him to choose from on /docs/tuck: Paper, Squared (paper + pixel) and Pixel. Each has a hood mark and a written spec in docs/identity/{paper,mix,pixel}.md. |
| 2026-12-20 | Fresh identity, not route B. The owner liked design language A **Dot** (/docs/language) and B **Margin** (/docs/languages/margin), plus the timeline from the old Trace language. All three are parked, not chosen. He rejected Scope, Cub, the /docs/identity face-based routes and the six /docs/feel home-page prototypes ("I wanted language options, not websites"). Five new language systems are up for review on /docs/languages: Glint, Bitling, Crease, Aura and Pace. |
