import type { Metadata } from "next";
import { Instrument_Sans, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./margin.css";

// Three voices: Instrument Serif for what you say (display, notes), Instrument Sans for what you
// read, JetBrains Mono for what you can check (figures, labels).
const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin", "latin-ext"], variable: "--mg-serif" });
const sans = Instrument_Sans({ subsets: ["latin", "latin-ext"], variable: "--mg-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--mg-mono" });

export const metadata: Metadata = {
  title: "Design language B, Margin · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function MarginLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; margin.css gives the native one back.
    <div data-cursor="none" className={`mg-root ${serif.variable} ${sans.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
