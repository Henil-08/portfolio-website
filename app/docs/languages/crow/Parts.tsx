"use client";

// The interface, as things that exist in Rook's world: pebbles you press, a wire you walk along,
// luggage tags on the things he's stolen, notes weighed down with a stone.
import { useRef, useState } from "react";
import Crow from "./Crow";
import { Page, Perch, type SpreadProps } from "./Spreads";
import { ShinySvg } from "./Things";
import { EMAIL, PATH, STASH } from "./data";

function MiniWire() {
  const items = ["Work", "The way here", "Writing", "Say hello"];
  const [on, setOn] = useState(0);
  return (
    <nav className="cw-mininav" aria-label="Example navigation" style={{ "--on": on, "--n": items.length } as React.CSSProperties}>
      <span className="cw-mininavline" aria-hidden />
      <span className="cw-mininavcrow" aria-hidden>
        <Crow expr="smug" />
      </span>
      {items.map((t, i) => (
        <button key={t} type="button" className={i === on ? "is-on" : ""} onClick={() => setOn(i)}>
          {t}
        </button>
      ))}
    </nav>
  );
}

function Ask() {
  const [q, setQ] = useState("");
  const [sent, setSent] = useState(false);
  const typing = useRef(0);
  const [tilt, setTilt] = useState(false);
  return (
    <form
      className={`cw-ask${tilt ? " is-listening" : ""}`}
      onSubmit={(e) => {
        e.preventDefault();
        if (!q.trim()) return;
        setSent(true);
      }}
    >
      <span className="cw-askcrow" aria-hidden>
        <Crow expr={sent ? "pleased" : tilt ? "curious" : "smug"} />
      </span>
      <label className="cw-asklabel" htmlFor="cw-ask">
        Ask about my work
      </label>
      <div className="cw-askrow">
        <input
          id="cw-ask"
          value={q}
          placeholder="What did the seven agents do?"
          onChange={(e) => {
            setQ(e.target.value);
            setSent(false);
            setTilt(true);
            window.clearTimeout(typing.current);
            typing.current = window.setTimeout(() => setTilt(false), 900);
          }}
        />
        <button type="submit" className="cw-pebble is-brass">
          Caw
        </button>
      </div>
      {sent && (
        <p className="cw-say is-reply">
          He&apos;ll take it to Henil.{" "}
          <a href={`mailto:${EMAIL}?subject=${encodeURIComponent("A question from the crow")}&body=${encodeURIComponent(q)}`}>Send it</a>
        </p>
      )}
    </form>
  );
}

function Toast() {
  const [n, setN] = useState(0);
  return (
    <div className="cw-toastdemo">
      <button
        type="button"
        className="cw-pebble"
        onClick={() => {
          navigator.clipboard?.writeText(EMAIL).catch(() => {});
          setN((k) => k + 1);
        }}
      >
        Copy my email
      </button>
      {n > 0 && (
        <div className="cw-toast" key={n} role="status">
          <span className="cw-toaststone" aria-hidden />
          Copied. He&apos;s guarding it.
        </div>
      )}
    </div>
  );
}

export function Things({ folio }: SpreadProps) {
  const card = STASH[0];
  return (
    <>
      <Page side="l" ground="bone" folio={folio} scroll>
        <h2 className="cw-h2">
          <Perch>His things</Perch>
        </h2>
        <section className="cw-part">
          <h3 className="cw-h3">Pebbles, for pressing</h3>
          <div className="cw-try">
            <button type="button" className="cw-pebble">
              See the work
            </button>
            <button type="button" className="cw-pebble is-brass">
              Leave something shiny
            </button>
            <button type="button" className="cw-pebble" disabled>
              He&apos;s sitting on it
            </button>
            <a className="cw-link" href="#stash">
              Read the tag
            </a>
          </div>
          <p className="cw-cap">Ink pebble for everything. Brass for the one thing that matters on a page. Press and it sinks.</p>
        </section>
        <section className="cw-part">
          <h3 className="cw-h3">The wire, for getting around</h3>
          <MiniWire />
          <p className="cw-cap">Rook sits above wherever you are, and hops along when you move.</p>
        </section>
        <section className="cw-part">
          <h3 className="cw-h3">A note, for news</h3>
          <Toast />
          <p className="cw-cap">
            A slip of paper with a stone on it. And a tooltip is just him <span className="cw-tip" tabIndex={0} data-tip="Like this.">talking</span>.
          </p>
        </section>
      </Page>
      <Page side="r" ground="lichen" folio={folio + 1} scroll>
        <section className="cw-part">
          <h3 className="cw-h3">A tag, for a project</h3>
          <article className="cw-tag is-card">
            <span className="cw-tagstring" aria-hidden />
            <span className="cw-taghole" aria-hidden />
            <ShinySvg kind={card.kind} size={56} />
            <h4 className="cw-tagname">{card.name}</h4>
            <p className="cw-tagline">{card.line}</p>
            <p className="cw-tagnum">
              {card.value}
              <span>{card.label}</span>
            </p>
          </article>
        </section>
        <section className="cw-part">
          <h3 className="cw-h3">A question, for him to carry</h3>
          <Ask />
        </section>
        <section className="cw-part">
          <h3 className="cw-h3">The path, short</h3>
          <ol className="cw-minipath">
            {PATH.map((p) => (
              <li key={p.year + p.place}>
                <span className="cw-minyear">{p.year}</span>
                <span>
                  <b>{p.place}.</b> {p.title}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </Page>
    </>
  );
}
