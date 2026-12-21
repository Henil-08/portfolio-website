import type { Metadata } from "next";
import { Fragment_Mono, Mona_Sans } from "next/font/google";
import "./glint.css";

// Mona Sans carries everything, and its width axis is part of the voice: the wordmark and display
// sizes run wide (wdth 112–118), reading sizes sit at 100. Fragment Mono is for numbers and labels.
const sans = Mona_Sans({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--gl-font-sans" });
const mono = Fragment_Mono({ subsets: ["latin"], weight: "400", variable: "--gl-font-mono" });

export const metadata: Metadata = {
  title: "Glint · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function GlintLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; glint.css gives the native one back.
    <div data-cursor="none" className={`gl-root ${sans.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
