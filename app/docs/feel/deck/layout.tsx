import type { Metadata } from "next";
import { Bricolage_Grotesque, Martian_Mono } from "next/font/google";
import "./deck.css";

// Option 6, "Deck": the work is a stack of well-made cards on a calm table. Two voices:
// Bricolage Grotesque for everything you read, Martian Mono for figures and card indices
// (the embossed-digits voice of a real card).
const sans = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  axes: ["opsz", "wdth"],
  variable: "--dk-sans-face",
});
const mono = Martian_Mono({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--dk-mono-face",
});

export const metadata: Metadata = {
  title: "Deck · Henil Gajjar",
  description: "Henil Gajjar, AI/ML Software Engineer. His work as a deck of cards: deal, flip, spread.",
  robots: { index: false, follow: false },
};

export default function DeckLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; deck.css gives the native one back.
    <div data-cursor="none" className={`dk-root ${sans.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
