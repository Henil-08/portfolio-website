import type { Metadata } from "next";
import { Archivo, Martian_Mono } from "next/font/google";
import "./crease.css";

// One family stretched two ways: Archivo Expanded for what you see first (display, numbers),
// Archivo at normal width for what you read. Martian Mono, narrowed, for labels and specs.
const sans = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--cr-sans" });
const mono = Martian_Mono({ subsets: ["latin"], axes: ["wdth"], variable: "--cr-mono" });

export const metadata: Metadata = {
  title: "Crease · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function CreaseLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; crease.css gives the native one back.
    <div data-cursor="none" className={`cr-root ${sans.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
