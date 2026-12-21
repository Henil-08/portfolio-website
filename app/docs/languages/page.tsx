import Image from "next/image";
import Link from "next/link";
import "./index.css";

// Identities. The four character-led ones are current; Dot and Margin are parked.
const PARKED = [
  { id: "A", name: "Dot", href: "/docs/language", line: "Calm surface, one live thing.", note: "parked · mascot", img: "/languages/dot.webp" },
  { id: "B", name: "Margin", href: "/docs/languages/margin", line: "Show your working.", note: "parked", img: "/languages/margin.webp" },
];
const LANGS = [
  { id: "1", name: "Rook", href: "/docs/languages/crow", line: "A crow who keeps the shiny things. He stole the dot off the i.", note: "picture book · Gloock · persimmon", img: "/languages/crow.webp" },
  { id: "2", name: "Mox", href: "/docs/languages/octo", line: "An octopus who signs my name, grabs your cursor and keeps the work.", note: "deep water · Caprasimo · coral", img: "/languages/octo.webp" },
  { id: "3", name: "Tuck", href: "/docs/languages/pal", line: "A pixel pet who lives on the page, carries numbers and naps.", note: "field guide · pixel capitals · ember", img: "/languages/pal.webp" },
  { id: "4", name: "Zine", href: "/docs/languages/zine", line: "Cut paper, tape and stamps, with a paper character on pins.", note: "riso zine · stop-motion", img: "/languages/zine.webp" },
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
        <p>Four identities, each built around a character and shown in its own format. Each one covers the character, logo, colour, type, motion, components and templates. Open one and play with it: they react to you.</p>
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
