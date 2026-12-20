import type { Metadata } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import "./physical.css";

// Feel option 3, "Physical": every piece of the home page has weight.
// Archivo's width axis does the work: wide and heavy for the name, condensed for numbers.
const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--ph-sans-face" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--ph-mono-face" });

export const metadata: Metadata = {
  title: { absolute: "Physical · Henil Gajjar" },
  description: "Henil Gajjar, AI/ML Software Engineer. A home page you can pick up.",
  robots: { index: false, follow: false },
};

export default function PhysicalLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; physical.css gives the native one back.
    <div data-cursor="none" className={`ph-root ${archivo.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
