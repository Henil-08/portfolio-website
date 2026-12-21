import type { Metadata } from "next";
import { Hanken_Grotesk, Newsreader, Spline_Sans_Mono } from "next/font/google";
import "./aura.css";

// Three voices. Hanken Grotesk carries the interface, light and exact. Newsreader italic is the
// quiet human aside, one phrase per view. Spline Sans Mono keeps time: clocks, numbers, labels.
const sans = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--au-sans-f" });
const serif = Newsreader({ subsets: ["latin"], style: ["italic"], axes: ["opsz"], variable: "--au-serif-f" });
const mono = Spline_Sans_Mono({ subsets: ["latin"], variable: "--au-mono-f" });

export const metadata: Metadata = {
  title: "Aura · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function AuraLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; aura.css gives the native one back.
    <div data-cursor="none" className={`au-root ${sans.variable} ${serif.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
