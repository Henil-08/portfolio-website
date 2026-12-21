import type { Metadata } from "next";
import { Caprasimo, Newsreader } from "next/font/google";
import "./octo.css";

// Two voices and a hand. Caprasimo, soft and heavy, for anything said out loud. Newsreader for
// reading, and its italic for Mox when he talks. The hand is the signature, drawn, never typed.
const display = Caprasimo({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--oc-font-display" });
const text = Newsreader({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], axes: ["opsz"], variable: "--oc-font-text" });

export const metadata: Metadata = {
  title: "Mox · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function OctoLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; octo.css gives the native one back.
    <div data-cursor="none" className={`oc-root ${display.variable} ${text.variable}`}>
      {children}
    </div>
  );
}
