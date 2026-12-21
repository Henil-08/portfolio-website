import type { Metadata } from "next";
import { Bricolage_Grotesque, Courier_Prime, Piazzolla, Reenie_Beanie } from "next/font/google";
import "./zine.css";

// Four faces, each a different tool on the desk:
// Bricolage Grotesque squeezed to 75% width and 800 weight is what the letters get cut from.
// Piazzolla, a sturdy book face with ink traps built in, is the press: what you read. Courier Prime is the typewriter: captions and
// Brad's lines. Reenie Beanie is the pencil in the margins.
const display = Bricolage_Grotesque({ subsets: ["latin", "latin-ext"], axes: ["wdth", "opsz"], variable: "--zn-display" });
const press = Piazzolla({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], axes: ["opsz"], variable: "--zn-press-face" });
const typed = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"], variable: "--zn-typed" });
const pencil = Reenie_Beanie({ subsets: ["latin"], weight: "400", variable: "--zn-pencil" });

export const metadata: Metadata = {
  title: "Paper Cut · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function ZineLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; zine.css gives the native one back.
    <div data-cursor="none" className={`zn-root ${display.variable} ${press.variable} ${typed.variable} ${pencil.variable}`}>
      {children}
    </div>
  );
}
