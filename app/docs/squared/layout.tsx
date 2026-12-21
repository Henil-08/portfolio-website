import type { Metadata } from "next";
import { SquaredRoot } from "@/components/squared/SquaredRoot";
// the book's own layout, after the system's CSS (SquaredRoot brings tokens.css and squared.css)
import "../tuck/mix/mix.css";

export const metadata: Metadata = {
  title: "Squared · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function SquaredLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; mix.css gives the native one back.
    <SquaredRoot data-cursor="none" className="tm-root">
      {children}
    </SquaredRoot>
  );
}
