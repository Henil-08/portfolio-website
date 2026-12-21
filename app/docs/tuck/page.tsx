import Image from "next/image";
import Link from "next/link";
import "./index.css";

// Three worlds for the same identity: Tuck, a new palette, a mark (not a name), Trace's timeline.
const OPTIONS = [
  { n: "1", name: "Paper", href: "/docs/tuck/paper", line: "Tuck as a cut-paper puppet in a hand-made zine.", how: "Baltic blue · Gum pink · stencil type", img: "/tuck/paper.webp" },
  { n: "2", name: "Squared", href: "/docs/tuck/mix", line: "Pixel Tuck as a sticker living on real paper.", how: "Patina · Rhodamine · Alegreya + pixel", img: "/tuck/mix.webp" },
  { n: "3", name: "Pixel", href: "/docs/tuck/pixel", line: "Tuck's pixel world, done properly, on one grid.", how: "Iris · Lamp · Tiny5 + Fraunces", img: "/tuck/pixel.webp" },
];

export default function TuckIndex() {
  return (
    <main className="tu-root" data-cursor="none">
      <header>
        <h1>Tuck, three ways</h1>
        <p>Same character, a hood mark instead of a name, Trace&apos;s timeline, a new palette each. Each one has a written spec in docs/identity.</p>
      </header>
      <div className="tu-grid">
        {OPTIONS.map((o) => (
          <Link key={o.n} href={o.href} className="tu-card">
            <div className="tu-shot">
              <Image src={o.img} alt={`${o.name} option`} fill sizes="(max-width: 900px) 100vw, 33vw" loading="eager" />
            </div>
            <div className="tu-meta">
              <span className="tu-n">{o.n}</span>
              <div>
                <h2>{o.name}</h2>
                <p>{o.line}</p>
                <span className="tu-how">{o.how}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
