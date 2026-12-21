import type { Metadata } from "next";
import { Besley, Jersey_10 } from "next/font/google";
import "./pal.css";

// Two voices. Jersey 10, a chunky pixel face, for headings, numbers and Tuck's lines.
// Besley, a Clarendon with some swagger, for everything you read.
const pixel = Jersey_10({ subsets: ["latin"], weight: "400", variable: "--pl-font-pixel" });
const text = Besley({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], variable: "--pl-font-text" });

export const metadata: Metadata = {
  title: "Tuck · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function PalLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; pal.css gives the native one back.
    <div data-cursor="none" className={`pl-root ${pixel.variable} ${text.variable}`}>
      {children}
    </div>
  );
}
