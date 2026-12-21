import type { Metadata } from "next";
import { Alegreya, Pixelify_Sans } from "next/font/google";
import "./mix.css";

// Two faces for two states of a thing. Alegreya, a calligraphic book face that hits the paper like
// wood type at 900, for anything printed. Pixelify Sans for anything still digital: Tuck's voice,
// live states, numbers before they are pressed.
const print = Alegreya({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], variable: "--tm-font-print" });
const pixel = Pixelify_Sans({ subsets: ["latin"], variable: "--tm-font-pixel" });

export const metadata: Metadata = {
  title: "Tuck · Squared · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function MixLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; mix.css gives the native one back.
    <div data-cursor="none" className={`tm-root ${print.variable} ${pixel.variable}`}>
      {children}
    </div>
  );
}
