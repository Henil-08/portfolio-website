import Image from "next/image";
import Link from "next/link";
import "./index.css";

// Design languages. Dot and Margin are parked (liked); the five below are new.
const PARKED = [
  { id: "A", name: "Dot", href: "/docs/language", line: "Calm surface, one live thing.", note: "parked · mascot", img: "/languages/dot.webp" },
  { id: "B", name: "Margin", href: "/docs/languages/margin", line: "Show your working.", note: "parked", img: "/languages/margin.webp" },
];
const LANGS = [
  { id: "1", name: "Glint", href: "/docs/languages/glint", line: "Quiet surfaces. One light. Every edge exact.", note: "Mona Sans · lamp gold · dark first", img: "/languages/glint.webp" },
  { id: "2", name: "Bitling", href: "/docs/languages/bitling", line: "Pixels until you look closer.", note: "Bitcount · cobalt · mascot: Bit", img: "/languages/bitling.webp" },
  { id: "3", name: "Crease", href: "/docs/languages/crease", line: "One sheet. Exact folds. Colour on the inside.", note: "Archivo wide · jade", img: "/languages/crease.webp" },
  { id: "4", name: "Aura", href: "/docs/languages/aura", line: "Calm on the surface. Alive underneath.", note: "Hanken Grotesk · four moods of light", img: "/languages/aura.webp" },
  { id: "5", name: "Pace", href: "/docs/languages/pace", line: "Quiet at rest. Quick when you move.", note: "Anybody italic · surge pink", img: "/languages/pace.webp" },
];

type Lang = (typeof LANGS)[number];

function Card({ l, eager }: { l: Lang; eager: boolean }) {
  return (
    <Link href={l.href} className="li-card">
      <div className="li-shot">
        <Image src={l.img} alt={`${l.name} design language`} fill sizes="(max-width: 900px) 100vw, 50vw" loading={eager ? "eager" : "lazy"} />
      </div>
      <div className="li-meta">
        <span className="li-id">{l.id}</span>
        <div>
          <h2>{l.name}</h2>
          <p>{l.line}</p>
        </div>
        <span className="li-note">{l.note}</span>
      </div>
    </Link>
  );
}

export default function Languages() {
  return (
    <main className="li-root" data-cursor="none">
      <header>
        <h1>Design languages</h1>
        <p>Five new identity systems, each with the same sections as Dot: idea, logo, colour, type, layout, motion, components and templates. Open one, play with it, and flip its theme in the sidebar.</p>
      </header>
      <div className="li-grid">
        {LANGS.map((l, i) => (
          <Card key={l.id} l={l} eager={i < 2} />
        ))}
      </div>
      <h3 className="li-sub">Parked</h3>
      <div className="li-grid li-parked">
        {PARKED.map((l) => (
          <Card key={l.id} l={l} eager={false} />
        ))}
      </div>
    </main>
  );
}
