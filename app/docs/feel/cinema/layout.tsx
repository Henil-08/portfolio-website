import type { Metadata } from "next";
import { Archivo, Fragment_Mono } from "next/font/google";
import "./cinema.css";

// Option 5, "Cinema": the home page as a short film the scroll directs. Archivo carries the
// picture (its width axis is scrubbed by the scroll); Fragment Mono is the slate and timecode.
const display = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--cn-display-face",
});
const mono = Fragment_Mono({ subsets: ["latin"], weight: "400", variable: "--cn-mono-face" });

export const metadata: Metadata = {
  title: { absolute: "Cinema · Henil Gajjar" },
  description: "Henil Gajjar, AI/ML Software Engineer, told as a short film you scroll.",
  robots: { index: false, follow: false },
};

export default function CinemaLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; cinema.css gives the native one back.
    <div data-cursor="none" className={`cn-root ${display.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
