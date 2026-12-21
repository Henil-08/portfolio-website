"use client";

// The portfolio, screen by screen (S01…). The site is one page, so S01 to S05 are its sections, and
// each frame renders the real section from components/site with the real content: the blueprint and
// the page can't drift. Each frame is a container, so a section lays itself out for the width it's
// given: desktop in a wide frame, phone in a phone. The tabs and the "Next" links inside the frames
// jump between the frames, the way they move down the real page. S06 (404) and S07 (résumé header)
// are drawn here.
import { useState, type ReactNode } from "react";
import { Button, Paper, PixelMark, Sprite, Sticker, Tabs, tuckState } from "@/components/squared";
import Hero from "@/components/site/Hero";
import Projects from "@/components/site/Projects";
import Experience from "@/components/site/Experience";
import ResearchSection from "@/components/site/ResearchSection";
import Contact from "@/components/site/Contact";
import { SECTIONS, type SectionLinks } from "@/components/site/nav";
import type { Research } from "@/components/site/Research";
import { profile } from "@/content/profile";
import { Folio } from "./Parts";
import { EMAIL, SCREENS } from "./data";

// inside the book, each section's link is its frame
const LINKS: SectionLinks = { top: "#s01", projects: "#s02", experience: "#s03", research: "#s04", contact: "#s05" };
const NAV = SECTIONS.map((s) => ({ id: s.id, label: s.label, href: LINKS[s.id] }));

/** The site chrome: the desk and the index tabs, with the section you're reading in front. */
function Site({ current, children }: { current: string; children: ReactNode }) {
  return (
    <div className="tm-site">
      <Tabs tabs={NAV} current={current} currentAs="location" home={<PixelMark size={32} blink={false} title="Back to the top" />} homeHref={LINKS.top} homeCurrent={current === "top"} label="Site navigation (example)" />
      <div className="tm-s-real">{children}</div>
    </div>
  );
}

/** One screen: its code, name and note, a Replay, and the screen itself in a frame. */
function Screen({ code, doc, children }: { code: string; doc?: boolean; children: ReactNode }) {
  const s = SCREENS.find((x) => x.code === code)!;
  const [take, setTake] = useState(0);
  return (
    <figure className="tm-scr" id={code.toLowerCase()}>
      <figcaption className="tm-scr-cap">
        <p>
          <span className="tm-code">{s.code}</span> <b>{s.name}.</b> {s.note}
        </p>
        <Button kind="line" onClick={() => setTake((t) => t + 1)} aria-label={`Replay ${s.name}`}>
          Replay
        </Button>
      </figcaption>
      <div className={`tm-scr-frame ${doc ? "tm-scr-doc" : ""}`}>
        <p className="tm-scr-bar" aria-hidden>
          <span>{s.path}</span>
        </p>
        <div className="tm-scr-view" key={take}>
          {children}
        </div>
      </div>
    </figure>
  );
}

const LOST = tuckState("lost");

export default function Screens({ now, research }: { now: number; research: Research }) {
  return (
    <Paper as="section" id="portfolio" stock="card" tilt={0.2} className="tm-sheet tm-sec">
      <header className="tm-head">
        <h2 className="tm-h2" data-ledge="The portfolio">
          <Folio id="portfolio" />
          The portfolio, screen by screen.
        </h2>
        <p className="tm-lede">The real site is one page. Each frame below is one of its sections, rendered from the same code, with the real content.</p>
      </header>

      <div className="tm-scrs">
        <Screen code="S01">
          <Site current="top">
            <Hero links={LINKS} total={research.total} level={3} spawn={false} />
          </Site>
        </Screen>

        <Screen code="S02">
          <Site current="projects">
            <Projects level={3} next={{ href: LINKS.experience, label: "Next: Experience" }} />
          </Site>
        </Screen>

        <Screen code="S03">
          <Site current="experience">
            <Experience now={now} level={3} next={{ href: LINKS.research, label: "Next: Research" }} />
          </Site>
        </Screen>

        <Screen code="S04">
          <Site current="research">
            <ResearchSection research={research} level={3} next={{ href: LINKS.contact, label: "Next: Contact" }} />
          </Site>
        </Screen>

        <Screen code="S05">
          <Site current="contact">
            <Contact level={3} top={LINKS.top} />
          </Site>
        </Screen>

        {/* S06 404 */}
        <Screen code="S06">
          <Site current="">
            <Paper stock="card" className="tm-s-sheet tm-s6">
              <div className="tm-s6-art">
                <Sprite steps={LOST.steps} props={LOST.props} scale={6} w={30} h={26} ox={4} oy={3} label="Tuck, standing by a blank signpost" />
              </div>
              <div className="tm-s6-copy">
                <Sticker as="p" tilt={-1}>
                  {LOST.say}
                </Sticker>
                <h3 className="tm-s-h">Nothing at this address.</h3>
                <p className="tm-s-lede">The link may be old. Everything I&apos;ve built is on the start page now.</p>
                <div className="tm-s-ctas">
                  <Button href={LINKS.top}>Back to the start</Button>
                  <Button kind="plain" href={LINKS.projects}>
                    See my projects
                  </Button>
                </div>
              </div>
            </Paper>
          </Site>
        </Screen>

        {/* S07 résumé header */}
        <Screen code="S07" doc>
          <div className="tm-s7">
            <span className="tm-lock">
              <PixelMark size={48} blink={false} />
              <b>{profile.name}</b>
            </span>
            <div className="tm-s7-meta">
              <p>{profile.role}</p>
              <ul className="tm-s7-where">
                <li>{profile.company}</li>
                <li>{profile.location}</li>
              </ul>
              <p>
                <a className="sq-link" href={`mailto:${EMAIL}`}>
                  {EMAIL}
                </a>
              </p>
            </div>
          </div>
        </Screen>
      </div>
    </Paper>
  );
}
