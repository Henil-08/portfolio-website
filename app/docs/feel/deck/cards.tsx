// Card faces. Each kind has its own layout; sizes are in cqw (the card is a size container), so a
// card reads the same at 312 px on a phone, 368 px on a desk and half size in the spread.
import { useState } from "react";
import { ALSO, LINKS, NUMBERS, ROLES, SCHOOLS, profile, type DeckCard, type WorkCard } from "./data";

const pad = (n: number) => String(n).padStart(2, "0");

/** The mark: a card being dealt off a deck, a lowercase h cut through it, one cobalt pip. */
export function Mark({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg className={`dk-mark ${className}`} width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="4.2" y="5.2" width="15.6" height="21.8" rx="3.2" transform="rotate(-11 12 16)" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <g transform="rotate(7 19 17)">
        <rect x="11" y="5.6" width="15.6" height="21.8" rx="3.2" fill="currentColor" />
        <path d="M15.6 10.4v12.8M15.6 17.2c0-2 1.4-3.1 3.1-3.1s3.1 1.1 3.1 3.1v6" fill="none" stroke="var(--dk-mark-cut, #ecebe7)" strokeWidth="2.1" strokeLinecap="round" />
        <rect x="21.6" y="8" width="2.6" height="3.4" rx="0.8" fill="var(--dk-cobalt)" />
      </g>
    </svg>
  );
}

/** The wordmark: "henil", the dot of the i is a small cobalt card. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`dk-word ${className}`} aria-label="henil" role="img">
      <span aria-hidden="true">
        hen
        <span className="dk-i">
          ı<i />
        </span>
        l
      </span>
    </span>
  );
}

/** Corner index, like a playing card: number and kind top left, the brand pip top right. */
function Index({ n, label }: { n: number; label: string }) {
  return (
    <div className="dk-idx">
      <span>
        <b>{pad(n)}</b>
        {label}
      </span>
      <i className="dk-pip" aria-hidden="true" />
    </div>
  );
}

// Banknote-style guilloche rosette: rings of a lobed curve, each turned a little, so they braid
// into lace. Seeded per card (centre, lobe count), so no two cards share an engraving.
function Guilloche({ seed }: { seed: number }) {
  const cx = [74, 30, 70, 26, 64][seed % 5];
  const cy = [34, 30, 26, 36, 30][seed % 5];
  const lobes = 9 + ((seed * 5) % 8);
  const rings: string[] = [];
  for (let k = 0; k < 30; k++) {
    const R = 14 + k * 1.15;
    const amp = 2.6 + (k % 4) * 0.35;
    const ph = k * 0.23;
    let d = "";
    for (let s = 0; s <= 360; s++) {
      const t = (s / 360) * Math.PI * 2;
      const r = R + amp * Math.sin(lobes * t + ph);
      d += `${s ? "L" : "M"}${(cx + r * Math.cos(t)).toFixed(2)} ${(cy + r * Math.sin(t)).toFixed(2)}`;
    }
    rings.push(d + "Z");
  }
  return (
    <svg className="dk-guil" viewBox="0 0 100 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ ["--gx" as string]: `${cx}%`, ["--gy" as string]: `${(cy / 140) * 100}%` }}>
      {rings.map((d, k) => (
        <path key={k} d={d} fill="none" stroke={k === 9 || k === 21 ? "var(--dk-cobalt)" : "currentColor"} strokeOpacity={k === 9 || k === 21 ? 0.9 : 1} strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

const Out = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a className="dk-out" href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer">
    {children}
    <svg viewBox="0 0 10 10" aria-hidden="true">
      <path d="M3 7l4-4M3.6 3H7v3.4" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  </a>
);

function figureSize(s: string) {
  return `${Math.min(19, 152 / Math.max(5, s.length))}cqw`;
}

function WorkFront({ c, n }: { c: WorkCard; n: number }) {
  return (
    <>
      <Index n={n} label={c.area} />
      <Guilloche seed={c.seed} />
      <div className="dk-work">
        <p className="dk-fig" style={{ fontSize: figureSize(c.figure) }}>
          {c.figure}
        </p>
        <p className="dk-figl">{c.figureLabel}</p>
        <div className="dk-work-foot">
          <h2>{c.name}</h2>
          <p>{c.tagline}</p>
        </div>
      </div>
    </>
  );
}

function WorkBack({ c }: { c: WorkCard }) {
  return (
    <div className="dk-back-in">
      <p className="dk-kick">{c.name}</p>
      <p className="dk-sum">{c.summary}</p>
      <dl className="dk-specs">
        {c.specs.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <ul className="dk-chips" aria-label="Stack">
        {c.stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <div className="dk-links">
        {c.links.length ? c.links.map((l) => <Out key={l.href} href={l.href}>{l.label}</Out>) : <span className="dk-mute">Internal work, no public repo</span>}
      </div>
    </div>
  );
}

export function Front({ card, n }: { card: DeckCard; n: number }) {
  switch (card.kind) {
    case "intro":
      return (
        <>
          <div className="dk-intro-top">
            <Mark size={30} />
            <span className="dk-mono dk-mute">{pad(n)} / 09</span>
          </div>
          <div className="dk-intro">
            <Wordmark />
            <p className="dk-intro-name">{profile.name}</p>
            <p className="dk-intro-line">I build AI that works in the real world.</p>
          </div>
          <div className="dk-intro-foot">
            <span>{profile.role}</span>
            <span className="dk-mono">Waters · Boston</span>
          </div>
        </>
      );
    case "work":
      return <WorkFront c={card} n={n} />;
    case "numbers":
      return (
        <>
          <Index n={n} label="Numbers" />
          <div className="dk-num-hero">
            <b>{NUMBERS[0].value}</b>
            <span>{NUMBERS[0].label}</span>
          </div>
          <ol className="dk-nums">
            {NUMBERS.slice(1).map((x) => (
              <li key={x.label}>
                <b>{x.value}</b>
                <span>{x.label}</span>
              </li>
            ))}
          </ol>
        </>
      );
    case "career":
      return (
        <>
          <Index n={n} label="Career" />
          <ol className="dk-roles">
            {ROLES.map((r, i) => (
              <li key={r.title + r.dates} data-now={i === 0 || undefined}>
                <span className="dk-mono">{r.dates}</span>
                <b>{r.company}</b>
                <em>{r.title}</em>
              </li>
            ))}
          </ol>
        </>
      );
    case "contact":
      return (
        <>
          <Index n={n} label="Contact" />
          <Guilloche seed={9} />
          <div className="dk-contact">
            <p className="dk-hello">Say hello.</p>
            <a className="dk-mail" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </div>
          <div className="dk-contact-foot dk-mono">
            <span>{profile.location}</span>
            <span>{profile.coords}</span>
          </div>
        </>
      );
  }
}

export function Back({ card }: { card: DeckCard }) {
  switch (card.kind) {
    case "intro":
      return (
        <div className="dk-back-in">
          <Mark size={26} />
          <p className="dk-back-lede">{profile.oneLiner.slice(profile.oneLiner.indexOf(". ") + 2)}</p>
          <p className="dk-mute dk-small">
            {profile.role} at {profile.company}. Agents in production, fine-tuned models, LLM evaluation, and AI for chip verification.
          </p>
          <div className="dk-links">
            {LINKS.slice(0, 4).map((l) => (
              <Out key={l.href} href={l.href}>
                {l.label}
              </Out>
            ))}
            <Out href={profile.resume}>Résumé</Out>
          </div>
        </div>
      );
    case "work":
      return <WorkBack c={card} />;
    case "numbers":
      return (
        <div className="dk-back-in">
          <p className="dk-kick">And also</p>
          <div className="dk-also">
            {ALSO.map((a) => (
              <div key={a.label}>
                <b>{a.value}</b>
                <span>{a.label}</span>
                <em>{a.note}</em>
              </div>
            ))}
          </div>
        </div>
      );
    case "career":
      return (
        <div className="dk-back-in">
          <p className="dk-kick">School</p>
          <ul className="dk-school">
            {SCHOOLS.map((s) => (
              <li key={s.degree}>
                <b>{s.school}</b>
                <span>{s.degree}</span>
                <em className="dk-mono">{s.detail}</em>
              </li>
            ))}
          </ul>
          <div className="dk-links">
            <Out href={profile.links.linkedin}>Full history on LinkedIn</Out>
          </div>
        </div>
      );
    case "contact":
      return (
        <div className="dk-back-in">
          <p className="dk-kick">Elsewhere</p>
          <CopyEmail />
          <ul className="dk-list">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Out href={l.href}>{l.label}</Out>
              </li>
            ))}
            <li>
              <Out href={profile.resume}>Résumé</Out>
            </li>
          </ul>
        </div>
      );
  }
}

function CopyEmail() {
  const [done, setDone] = useState(false);
  return (
    <button
      className="dk-copy"
      onClick={() => {
        navigator.clipboard?.writeText(profile.email).then(
          () => {
            setDone(true);
            setTimeout(() => setDone(false), 1600);
          },
          () => {},
        );
      }}
    >
      <span className="dk-mono">{profile.email}</span>
      <b>{done ? "Copied" : "Copy"}</b>
    </button>
  );
}

export const MATERIAL: Record<DeckCard["kind"], string> = {
  intro: "bone",
  work: "graphite",
  numbers: "alu",
  career: "bone",
  contact: "cobalt",
};
