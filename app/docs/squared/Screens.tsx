"use client";

// The portfolio, screen by screen (S01…): the blueprint the real pages are built from. Every screen
// uses only components/squared parts and real content from content/*.ts. Each frame is a container,
// so a screen lays itself out for the width it's given: desktop in a wide frame, phone in a phone.
// The tabs inside the frames jump between the screens, the way the real nav will move between pages.
import { useState, type ReactNode } from "react";
import { Button, Paper, PixelMark, ProjectCard, PunchNumber, Sprite, Sticker, Tabs, TextLink, Timeline, tuck, tuckState } from "@/components/squared";
import { CiteTotal, PaperList, PatentList, type Research } from "@/components/site/Research";
import { profile, stats } from "@/content/profile";
import { projects } from "@/content/projects";
import { Ask, CopyEmail, Folio } from "./Parts";
import { EMAIL, NUMBERED, SCREENS, WORK } from "./data";

const NAV = [
  { id: "work", label: "Work", href: "#s02" },
  { id: "research", label: "Research", href: "#s08" },
  { id: "about", label: "About", href: "#s04" },
  { id: "ask", label: "Ask", href: "#s05" },
];

/** The site chrome every page shares: the desk and the index tabs. */
function Site({ current, children }: { current: string; children: ReactNode }) {
  return (
    <div className="tm-site">
      <Tabs tabs={NAV} current={current} home={<PixelMark size={32} blink={false} title="Home" />} homeHref="#s01" label="Site navigation (example)" />
      {children}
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

const PROJECT = projects[0];
const NEXT = projects[1];
// the projects without a headline number go in the plain list under the cards
const REST = WORK.filter((w) => !w.value);
const LOST = tuckState("lost");
const LINKS: [string, string][] = [
  ["GitHub", profile.links.github],
  ["LinkedIn", profile.links.linkedin],
  ["Google Scholar", profile.links.scholar],
];

export default function Screens({ now, research }: { now: number; research: Research }) {
  return (
    <Paper as="section" id="portfolio" stock="card" tilt={0.2} className="tm-sheet tm-sec">
      <header className="tm-head">
        <h2 className="tm-h2" data-ledge="The portfolio">
          <Folio id="portfolio" />
          The portfolio, screen by screen.
        </h2>
        <p className="tm-lede">The real site, built only from the parts above, with the real content. Each screen is the blueprint for its page.</p>
      </header>

      <div className="tm-scrs">
        {/* S01 home */}
        <Screen code="S01">
          <Site current="">
            <Paper stock="squared" className="tm-s-sheet tm-s1">
              <div className="tm-s1-id">
                <h3 className="tm-s1-name">
                  {profile.name}
                  <span className="tm-s1-tuck">
                    <Sprite anim="sit" scale={3} w={26} h={26} oy={2} label="Tuck, sitting on my name" />
                  </span>
                </h3>
                <p className="tm-s1-role">{profile.role}</p>
                <ul className="tm-s1-meta">
                  <li>{profile.company}</li>
                  <li>{profile.location}</li>
                </ul>
              </div>
              <div className="tm-s1-pitch">
                <p className="tm-s1-line">{profile.oneLiner}</p>
                <p className="tm-s1-idea">My work is putting exact things in messy places. Pipelines over 20M+ records. Models inside a chip test.</p>
                <div className="tm-s-ctas">
                  <Button href="#s02">See my work</Button>
                </div>
              </div>
              <ul className="tm-s1-proof">
                {stats.slice(0, 3).map((x) => (
                  <li key={x.label}>
                    <PunchNumber value={x.value} cell={6} />
                    <span>{x.label}</span>
                  </li>
                ))}
              </ul>
              <p className="tm-s1-ctl">
                <span>Tuck:</span>
                <Button kind="line" onClick={() => tuck.call()}>
                  Call him
                </Button>
                <Button kind="line" onClick={tuck.wave}>
                  Wave
                </Button>
                <Button kind="line" onClick={tuck.nap}>
                  Nap
                </Button>
              </p>
            </Paper>
          </Site>
        </Screen>

        {/* S02 work index */}
        <Screen code="S02">
          <Site current="work">
            <Paper stock="card" className="tm-s-sheet">
              <h3 className="tm-s-h">Work</h3>
              <p className="tm-s-lede">Things I&apos;ve built. Each card leads with the number I measured it by.</p>
              <div className="tm-s2-cards">
                {NUMBERED.map((w, i) => (
                  <ProjectCard key={w.id} name={w.name} line={w.line} value={w.value} label={w.label} tags={w.tags} href="#s03" tilt={[-0.6, 0.5, -0.3, 0.7, -0.4][i]} />
                ))}
              </div>
              <h4 className="tm-s-h4">Everything else</h4>
              <ul className="tm-s2-list">
                {REST.map((w) => (
                  <li key={w.id}>
                    <TextLink href="#s03">{w.name}</TextLink>
                    <span>{w.line}</span>
                  </li>
                ))}
              </ul>
            </Paper>
          </Site>
        </Screen>

        {/* S03 project page */}
        <Screen code="S03">
          <Site current="work">
            <Paper stock="squared" className="tm-s-sheet tm-s3">
              <p className="tm-s-crumb">
                <TextLink href="#s02">Back to Work</TextLink>
              </p>
              {PROJECT.headline ? (
                <>
                  <div className="tm-s3-num">
                    <PunchNumber value={PROJECT.headline.value} cell={9} />
                    <span className="tm-s3-knock">
                      <Sprite anim="knock" scale={3} w={26} h={24} oy={2} label="Tuck, knocking on the number" />
                    </span>
                  </div>
                  <p className="tm-s3-label">{PROJECT.headline.label}</p>
                </>
              ) : null}
              <h3 className="tm-s-h tm-s3-name">{PROJECT.name}</h3>
              <p className="tm-s-lede">{PROJECT.line}</p>
              <div className="tm-s3-grid">
                <div>
                  <h4 className="tm-s-h4 tm-s3-first">What I did</h4>
                  <ul className="tm-s3-points">
                    {PROJECT.points.map((p) => (
                      <li key={p}>{p}.</li>
                    ))}
                  </ul>
                  <div className="tm-s-ctas tm-s3-cta">
                    <Button href={`mailto:${EMAIL}?subject=${encodeURIComponent(PROJECT.name)}`}>Write to me about this</Button>
                  </div>
                </div>
                <div className="tm-s3-side">
                  <h4 className="tm-s-h4">Specs</h4>
                  <table className="tm-s3-specs">
                    <tbody>
                      {PROJECT.specs?.map(([k, v]) => (
                        <tr key={k}>
                          <th scope="row">{k}</th>
                          <td>{v}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <h4 className="tm-s-h4">Stack</h4>
                  <ul className="sq-tags tm-s3-stack">
                    {PROJECT.tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  {PROJECT.links.length ? (
                    <>
                      <h4 className="tm-s-h4">Links</h4>
                      <p className="tm-s-links">
                        {PROJECT.links.map((l) => (
                          <TextLink key={l.href} href={l.href}>
                            {l.label}
                          </TextLink>
                        ))}
                      </p>
                    </>
                  ) : null}
                </div>
              </div>
              {NEXT ? (
                <p className="tm-s3-pager">
                  <span>Next project</span>
                  <TextLink href="#s03">{NEXT.name}</TextLink>
                </p>
              ) : null}
            </Paper>
          </Site>
        </Screen>

        {/* S04 about */}
        <Screen code="S04">
          <Site current="about">
            <Paper stock="card" className="tm-s-sheet">
              <h3 className="tm-s-h">About</h3>
              <p className="tm-s-lede">Where I&apos;ve worked and studied, one square a month.</p>
              <ul className="tm-s-stats">
                {stats.map((s) => (
                  <li key={s.label}>
                    <PunchNumber value={s.value} cell={6} />
                    <span>{s.label}</span>
                  </li>
                ))}
              </ul>
              <Timeline now={now} />
            </Paper>
          </Site>
        </Screen>

        {/* S05 ask */}
        <Screen code="S05">
          <Site current="ask">
            <Paper stock="card" className="tm-s-sheet tm-s5">
              <h3 className="tm-s-h">Ask</h3>
              <p className="tm-s-lede">Write one line. Send opens your mail app with it, addressed to me.</p>
              <Ask />
              <div className="tm-s5-else">
                <CopyEmail />
                <p className="tm-s-links">
                  {LINKS.map(([l, h]) => (
                    <TextLink key={l} href={h}>
                      {l}
                    </TextLink>
                  ))}
                </p>
              </div>
            </Paper>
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
                <p className="tm-s-lede">The link may be old. Everything I&apos;ve built is still on the work page.</p>
                <div className="tm-s-ctas">
                  <Button href="#s01">Back to the start</Button>
                  <Button kind="plain" href="#s02">
                    See my work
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

        {/* S08 research */}
        <Screen code="S08">
          <Site current="research">
            <Paper stock="card" className="tm-s-sheet tm-s8">
              <div className="tm-s8-head">
                <div>
                  <h3 className="tm-s-h">Papers and patents</h3>
                  <p className="tm-s-lede">What I&apos;ve published, what&apos;s still under review, and my patents.</p>
                </div>
                <CiteTotal total={research.total} cell={8} />
              </div>
              <h4 className="tm-s-h4">Papers</h4>
              <PaperList rows={research.rows} />
              <h4 className="tm-s-h4">Patents</h4>
              <PatentList />
              <div className="tm-s-ctas tm-s8-cta">
                <Button href={`mailto:${EMAIL}?subject=${encodeURIComponent("About your paper")}`}>Email me about a paper</Button>
              </div>
            </Paper>
          </Site>
        </Screen>
      </div>
    </Paper>
  );
}
