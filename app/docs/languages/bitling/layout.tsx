import type { Metadata } from "next";
import { Bitcount_Prop_Single, Fragment_Mono, Funnel_Sans } from "next/font/google";
import "./bitling.css";

// Three voices. Bitcount, a variable pixel face set to square cells, for display and numbers.
// Funnel Sans for everything you read. Fragment Mono for specs, hex values and code.
const pixel = Bitcount_Prop_Single({ subsets: ["latin"], axes: ["ELSH"], variable: "--bt-font-pixel" });
const sans = Funnel_Sans({ subsets: ["latin", "latin-ext"], variable: "--bt-font-sans" });
const mono = Fragment_Mono({ subsets: ["latin"], weight: "400", variable: "--bt-font-mono" });

export const metadata: Metadata = {
  title: "Bitling · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function BitlingLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; bitling.css gives the native one back.
    <div data-cursor="none" className={`bt-root ${pixel.variable} ${sans.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
