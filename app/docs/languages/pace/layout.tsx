import type { Metadata } from "next";
import { Anybody, Martian_Mono, Mona_Sans } from "next/font/google";
import "./pace.css";

// Three cuts with three jobs. Anybody carries the display line and the wordmark: its width axis
// (50 to 150) is what stretches with speed. Mona Sans is the text face. Martian Mono sets numbers,
// splits and labels.
const display = Anybody({ subsets: ["latin"], style: ["normal", "italic"], axes: ["wdth"], variable: "--pc-display" });
const text = Mona_Sans({ subsets: ["latin"], variable: "--pc-text" });
const mono = Martian_Mono({ subsets: ["latin"], variable: "--pc-mono" });

export const metadata: Metadata = {
  title: "Pace · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function PaceLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; pace.css gives the native one back.
    <div data-cursor="none" className={`pc-root ${display.variable} ${text.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
