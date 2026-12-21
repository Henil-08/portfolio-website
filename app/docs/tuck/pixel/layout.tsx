import type { Metadata } from "next";
import { Fraunces, Tiny5 } from "next/font/google";
import "./pixel.css";

// Two voices. Tiny5, a crisp bitmap face, for headings, numbers, buttons and Tuck's lines.
// Fraunces, soft and a little wonky, for everything you read.
const pixel = Tiny5({ subsets: ["latin"], weight: "400", variable: "--tx-font-pixel" });
const text = Fraunces({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], variable: "--tx-font-text", axes: ["SOFT", "WONK", "opsz"] });

export const metadata: Metadata = {
  title: "Tuck · Pixel · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function PixelLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; pixel.css gives the native one back.
    <div data-cursor="none" className={`tx-root ${pixel.variable} ${text.variable}`}>
      {children}
    </div>
  );
}
