import type { Metadata } from "next";
import { DM_Mono, Fraunces, Onest } from "next/font/google";
import "./cub.css";

// Three cuts. Fraunces with its SOFT and WONK axes for headlines and big numbers, Onest for
// everything you read, DM Mono for labels and small figures.
const display = Fraunces({ subsets: ["latin", "latin-ext"], axes: ["SOFT", "WONK", "opsz"], variable: "--cb-display" });
const sans = Onest({ subsets: ["latin", "latin-ext"], variable: "--cb-sans" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--cb-mono" });

export const metadata: Metadata = {
  title: "Design language D · Cub · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function CubLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; cub.css gives the native one back.
    <div data-cursor="none" className={`cb-root ${display.variable} ${sans.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
