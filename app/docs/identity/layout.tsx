import type { Metadata } from "next";
import { Bricolage_Grotesque, Doto, Funnel_Display, Inter_Tight, JetBrains_Mono } from "next/font/google";
import "./identity.css";

// Identity exploration: three fresh identities, each applied to the same five things.
// Doto (dot matrix) and Inter Tight for Signal, Funnel Display and JetBrains Mono for Proof,
// Bricolage Grotesque (wide and condensed) for Play.
const doto = Doto({ subsets: ["latin"], axes: ["ROND"], variable: "--id-doto" });
const inter = Inter_Tight({ subsets: ["latin"], variable: "--id-inter" });
const funnel = Funnel_Display({ subsets: ["latin"], variable: "--id-funnel" });
const jet = JetBrains_Mono({ subsets: ["latin"], variable: "--id-jet" });
const brico = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz", "wdth"], variable: "--id-brico" });

export const metadata: Metadata = {
  title: "Identity · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function IdentityLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; identity.css gives the native one back.
    <div data-cursor="none" className={`id-root ${doto.variable} ${inter.variable} ${funnel.variable} ${jet.variable} ${brico.variable}`}>
      {children}
    </div>
  );
}
