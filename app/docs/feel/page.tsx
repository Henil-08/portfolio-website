import Image from "next/image";
import Link from "next/link";
import "./index.css";

// Six identity options, each led by how the site behaves. Open one and use it.
const OPTIONS = [
  { n: "1", name: "Talk", href: "/docs/feel/talk", line: "Ask, and the page builds itself.", how: "type or tap a prompt", img: "/feel/talk.webp" },
  { n: "2", name: "Canvas", href: "/docs/feel/canvas", line: "All the work in one calm space.", how: "drag · zoom · click to open", img: "/feel/canvas.webp" },
  { n: "3", name: "Physical", href: "/docs/feel/physical", line: "Everything has weight.", how: "grab · throw · stack", img: "/feel/physical.webp" },
  { n: "4", name: "Resolve", href: "/docs/feel/resolve", line: "Pixels sharpen where you look.", how: "move · scroll", img: "/feel/resolve.webp" },
  { n: "5", name: "Cinema", href: "/docs/feel/cinema", line: "A short film you scroll.", how: "scroll · space", img: "/feel/cinema.webp" },
  { n: "6", name: "Deck", href: "/docs/feel/deck", line: "A stack of cards you flip through.", how: "swipe · flip · spread", img: "/feel/deck.webp" },
];

export default function Feel() {
  return (
    <main className="fl-root" data-cursor="none">
      <header>
        <h1>Six ways the site could feel</h1>
        <p>Each is a working home page with its own look. Open one and play with it.</p>
      </header>
      <div className="fl-grid">
        {OPTIONS.map((o, i) => (
          <Link key={o.n} href={o.href} className="fl-card">
            <div className="fl-shot">
              <Image src={o.img} alt={`${o.name} option`} fill sizes="(max-width: 900px) 100vw, 33vw" loading={i < 3 ? "eager" : "lazy"} />
            </div>
            <div className="fl-meta">
              <span className="fl-n">{o.n}</span>
              <div>
                <h2>{o.name}</h2>
                <p>{o.line}</p>
                <span className="fl-how">{o.how}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
