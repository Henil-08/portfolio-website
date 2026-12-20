import Image from "next/image";
import Link from "next/link";
import "./index.css";

// The four design languages side by side. A is parked (liked); B, C and D are new.
const LANGS = [
  { id: "A", name: "Dot", href: "/docs/language", line: "Calm surface, one live thing.", note: "Geist · Volt · mascot · liked, parked", img: "/languages/dot.webp" },
  { id: "B", name: "Margin", href: "/docs/languages/margin", line: "Show your working.", note: "Editorial notebook · red pencil", img: "/languages/margin.webp" },
  { id: "C", name: "Scope", href: "/docs/languages/scope", line: "Every claim is a measurement.", note: "Signal · amber · dark first", img: "/languages/scope.webp" },
  { id: "D", name: "Cub", href: "/docs/languages/cub", line: "Serious work, friendly face.", note: "Warm · tactile · lion cub mascot", img: "/languages/cub.webp" },
];

export default function Languages() {
  return (
    <main className="li-root" data-cursor="none">
      <header>
        <h1>Design languages</h1>
        <p>Four complete systems, same sections, same templates. Open one and flip Dark in its sidebar. A and D have a mascot; B and C don&apos;t.</p>
      </header>
      <div className="li-grid">
        {LANGS.map((l, i) => (
          <Link key={l.id} href={l.href} className="li-card">
            <div className="li-shot">
              <Image src={l.img} alt={`${l.name} design language`} fill sizes="(max-width: 900px) 100vw, 50vw" loading={i < 2 ? "eager" : "lazy"} />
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
        ))}
      </div>
    </main>
  );
}
