import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import "./attention.css";

// Type for direction A. Instrument Sans carries every word: it is a quiet grotesk with a width axis,
// so the name can set condensed and large while body text stays at normal width, and its figures
// sit well next to a grid. IBM Plex Mono (already loaded by the root layout) stays as the data
// voice: tokens, weights, codes and specs, which keeps a thread back to the logo's datasheet roots.
const sans = Instrument_Sans({
  subsets: ["latin"],
  weight: "variable",
  axes: ["wdth"],
  variable: "--font-att",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Henil Gajjar · AI/ML Software Engineer", template: "%s · Henil Gajjar" },
  description: "Direction A, Attention: a prototype portfolio for review.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={`${sans.variable} att`}>{children}</div>;
}
