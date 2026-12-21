// The design doc, as data. The page renders it in the Spec section and scripts write the same
// words to docs/identity/paper.md, so the two never drift. No imports: plain data only.

export type SpecBlock = {
  id: string;
  title: string;
  lead?: string;
  items?: string[];
  table?: { head: string[]; rows: string[][] };
};

export const SPEC_TITLE = "Tuck · Paper: identity spec";
export const SPEC_INTRO =
  "Henil Gajjar's identity, cut from paper. I build AI that does real work in messy systems, so everything here is made the same way: real stuff, joints you can see, nothing smoother than it is. Tuck, a cut-paper puppet, lives on the page and keeps an eye on it.";

export const SPEC: SpecBlock[] = [
  {
    id: "principles",
    title: "Principles",
    items: [
      "Made, not rendered. Everything on screen is something you could cut, tape, pin or print. If it couldn't sit on a desk, it isn't here.",
      "Show the pins. Joints, sources and numbers stay visible. A number always travels with the project it came from.",
      "Two inks and a black. Baltic and Gum, with Carbon for words. Where the two inks cross they make Bruise; there is no fourth ink.",
      "Twelve pictures a second. Things move in steps, land with a thunk and boil a little while they stand still.",
      "Few words. First person, or Tuck's deadpan. No slogans, no taglines.",
    ],
  },
  {
    id: "logo",
    title: "Logo",
    lead: "The primary logo is a symbol: the Hood. Tuck's hood, cut from one sheet of Baltic with the tip rising off the back and hooking down to a Gum tassel, a Carbon window laid on 2° off true, two punched Bond eyes. No name inside it.",
    items: [
      "Construction: 100-unit square. Dome on circle C (57,55) r33, back pulled in, brim pushed out. Tip: a strip 15 units wide at the root tapering to 8, hooking over circle T (19,21) r10. Window 34 × 33, radius 13. Eyes 6.5 × 14, 12.5 apart. Baseline at 88.",
      "Small cut at 32px and under: tip 18→12 units thick, no tassel, window 39 × 37, eyes 8.5 wide. At 16px it reads as a blue shape with a dark window and two lights.",
      "Clear space: two tassel diameters (11 units) on every side. Minimum size 16px.",
      "Colour: Baltic hood, Carbon window, Bond eyes, Gum tassel. On Baltic the hood turns Bond. On Carbon the hood stays Baltic and the window goes a shade darker. One colour: Carbon with a Bond window.",
      "Above 96px the scissor-rough filter is part of the mark; under 96px the edges are clean.",
      "Motion: it lands like a stamp (two frames, 1.12 to 1.0), the tip curls in three steps, the eyes blink for two frames. Never tweened smoothly.",
      "Secondary: the name lockup, Henil Gajjar set in Besley 600 beside the mark at 0.5× its height. Never bigger than the mark, never on its own as the logo.",
      "Don't: outline it, add a gradient, give it a mouth, mirror it, rotate it more than 3°, make the eyes Gum, put the name inside it, or set it on Gum with a Gum tassel.",
    ],
  },
  {
    id: "palette",
    title: "Palette tokens",
    table: {
      head: ["Token", "Hex", "Role", "Contrast"],
      rows: [
        ["--tp-bond", "#F2EDE3", "Paper. The base of every light surface.", "Carbon on it 14.8:1"],
        ["--tp-core", "#FBF8F1", "The white core of torn paper; raised sheets.", "Carbon on it 16.3:1"],
        ["--tp-carbon", "#1B1A1F", "Ink. Words, Tuck's window and legs.", "14.8:1 on Bond"],
        ["--tp-baltic", "#0B6FB8", "Riso ink one. Tuck's cloak, links, primary chips.", "4.5:1 on Bond (body text OK)"],
        ["--tp-baltic-lit", "#5AA9E6", "Baltic on dark surfaces.", "7.2:1 on Night"],
        ["--tp-gum", "#FF4D9D", "Riso ink two. The scarf, the tassel, stamps, live things.", "Never text on Bond (2.6:1). Carbon on Gum 5.6:1"],
        ["--tp-bruise", "#0B2271", "Where Baltic and Gum overprint (multiply). Deep surfaces.", "Bond on it 12.2:1"],
        ["--tp-chip", "#BDB3A2", "Chipboard. Backing board, secondary surfaces.", "Carbon on it 8.4:1"],
        ["--tp-brass", "#C49A3E", "Brass pins. Never a fill, never text.", "Decorative"],
        ["Night (dark)", "#15141A", "Dark base.", "Ink #ECE6DA on it 14.7:1"],
        ["Sheet (dark)", "#22212A", "Dark raised sheet.", "Ink on it 12.8:1"],
      ],
    },
  },
  {
    id: "type",
    title: "Type scale",
    lead: "Big Shoulders Stencil (800, optical size 72) is the stencil plate: letters cut out of card with the bridges left in. Besley is the press: a sturdy Clarendon to read, with an italic Tuck borrows.",
    table: {
      head: ["Style", "Face", "Size / leading", "Use"],
      rows: [
        ["Plate XL", "Big Shoulders Stencil 800", "168 / 0.84", "One per page: the hero."],
        ["Plate L", "Big Shoulders Stencil 800", "112 / 0.86", "Section heads."],
        ["Plate M", "Big Shoulders Stencil 800", "64 / 0.9", "Metrics, card heads."],
        ["Plate S", "Big Shoulders Stencil 700", "36 / 0.95", "Small heads, numerals."],
        ["Lead", "Besley 500", "24 / 1.4", "Opening lines."],
        ["Body", "Besley 400", "18 / 1.55", "Reading."],
        ["Small", "Besley 400", "15 / 1.5", "Captions, labels."],
        ["Tuck", "Besley 400 italic", "20 / 1.35", "Tuck's voice on the page."],
        ["Tape", "Big Shoulders Stencil 700, caps, +0.06em", "16 / 1", "Label tape only: Tuck's speech, toasts."],
      ],
    },
    items: [
      "Stencil at 28px and up only. Never set a paragraph in it.",
      "A headline may print twice (Carbon, then Gum 0.035em off register) once per screen, not on every head.",
      "Uppercase with tracking happens on label tape and nowhere else.",
      "Numbers that matter are set in the stencil; their source sits under them in Besley.",
    ],
  },
  {
    id: "spacing",
    title: "Spacing and layout",
    items: [
      "Base unit 8px. Scale: 4, 8, 12, 16, 24, 32, 48, 72, 112.",
      "Twelve columns, 24px gutters, 1240px content width. Bands run full bleed and tear into each other.",
      "Pieces may overlap by up to 16px and sit up to 2° off true. Text blocks stay straight.",
      "Every band's top edge is torn and is a ledge Tuck can stand on.",
    ],
  },
  {
    id: "motion",
    title: "Motion tokens",
    table: {
      head: ["Token", "Value", "Use"],
      rows: [
        ["--tp-frame", "83ms (12 fps)", "The only clock. Everything lands on it."],
        ["--tp-step", "steps(1, end)", "Default timing: cut-out animation has no in-betweens."],
        ["--tp-thunk", "140ms, cubic-bezier(.2,.9,.25,1.25)", "Stamps and drops: overshoot, then still."],
        ["--tp-peel", "320ms, cubic-bezier(.55,0,.3,1)", "Tape and sheets lifting off."],
        ["boil", "±0.08 units, ±0.8°, every frame", "Paper re-laid under the camera; Tuck and live marks."],
        ["lift", "shadow 1px → 5px, 2 frames", "Hover on anything you can pick up."],
      ],
    },
    items: ["Reduced motion: no boil, no roaming (Tuck sits on the title), stamps and toasts appear without moving."],
  },
  {
    id: "character",
    title: "Character rules",
    items: [
      "Tuck is a cut-paper puppet pinned at the tip, neck, shoulders, hips and scarf. Pieces only turn at their pins.",
      "Silhouette: a Baltic hood with a curled tip and Bond tassel, a Carbon window with two eyes, a Gum scarf, stubby Carbon legs. No mouth. Never Henil's face.",
      "He acts with his eyes and his tip: curled when calm, up when alert, drooping when tired, streaming when he falls.",
      "He stands on real edges (anything marked data-ledge), climbs what he bumps into, sits with his legs over edges, naps after 28 quiet seconds, carries numbers to their projects on his head.",
      "Picked up by the tip, he swings like a pendulum, objects, and can be thrown.",
      "He speaks on events only, in label tape, six words at most, one line at a time. Deadpan, never cute.",
      "He never covers what you're reading for long and the page works without him.",
    ],
  },
  {
    id: "components",
    title: "Component specs",
    table: {
      head: ["Component", "Spec"],
      rows: [
        ["Button", "A scissor-cut chip, 44px min height, Besley 600 17px. Baltic (primary), Bond (secondary), Gum (Tuck actions). Press: shadow off and down 1px for one frame. Disabled: Chipboard, no shadow."],
        ["Link", "Baltic, 2px underline cut short at both ends; hover drops the underline 2px."],
        ["Nav", "The mark, then torn tabs. The current tab is Bond and sits 4px higher; the rest are Chipboard."],
        ["Project card", "Bond sheet, brass pin top centre, torn bottom edge, ±1.4°. Metric in Plate M; unit and source in Small."],
        ["Ask field", "Label-tape label, Bond field with a 2px Carbon rule. Focus wakes Tuck, who thinks above it. Sends to email."],
        ["Toast", "A strip of label tape, Carbon (or Gum for warnings), caps, 2.6s, enters in two frames."],
        ["Tooltip", "A Bond note taped over the term, opens on hover and focus, max 32ch."],
        ["Timeline", "A printed rule with years, torn chapter bands, then one strip per span on the same month axis: roles Baltic, leadership and teaching Chipboard, degrees Bond, the current role Gum pinned at now. Strips open to their points. Tuck can walk it."],
      ],
    },
  },
  {
    id: "a11y",
    title: "Accessibility",
    items: [
      "Body text is Carbon on Bond (14.8:1). Baltic links pass AA at 4.5:1 and are always underlined.",
      "Gum never carries text on Bond. On Gum, text is Carbon (5.6:1).",
      "Tuck's canvas is aria-hidden; his lines are announced through a polite live region.",
      "Everything Tuck does has a plain button doing the same thing; the page is complete without him.",
      "prefers-reduced-motion: Tuck sits still on the title, nothing boils, nothing slides.",
      "Focus is a 3px Baltic ring offset 3px. Touch targets are at least 44px.",
    ],
  },
];
