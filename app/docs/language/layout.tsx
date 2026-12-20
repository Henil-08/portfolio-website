import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./language.css";

// One family, two cuts: Geist for everything you read, Geist Mono for numbers and labels.
// latin-ext is loaded for the dotless ı the wordmark is built on.
const sans = Geist({ subsets: ["latin", "latin-ext"], variable: "--lg-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--lg-mono" });

export const metadata: Metadata = {
  title: "Design language · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function LanguageLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; language.css gives the native one back.
    <div data-cursor="none" className={`lg-root ${sans.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
