import Link from "next/link";
import { nav } from "@/lib/places";

export default function Nav() {
  return (
    <nav className="nav" id="nav" aria-label="Main">
      <Link href="/" aria-label="Henil Gajjar, home" className="f mark">
        <b>H</b>
        <i>g</i>
      </Link>
      <div>
        {nav.map(({ label, href }) => (
          <a key={label} href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}
