import type { Metadata } from "next";
import { Inter_Tight, Martian_Mono } from "next/font/google";
import "./resolve.css";

// Resolve: everything arrives as coarse pixels and comes into focus. Inter Tight carries the
// voice; Martian Mono, set small, carries the measurements.
const sans = Inter_Tight({ subsets: ["latin"], variable: "--rs-sans-face" });
const mono = Martian_Mono({ subsets: ["latin"], variable: "--rs-mono-face" });

export const metadata: Metadata = {
  title: { absolute: "Resolve · Henil Gajjar" },
  description: "Henil Gajjar, AI/ML Software Engineer. A portfolio that comes into focus.",
  robots: { index: false, follow: false },
};

export default function ResolveLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; resolve.css gives the native one back.
    <div data-cursor="none" className={`rs-root ${sans.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
