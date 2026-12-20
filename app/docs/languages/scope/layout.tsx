import type { Metadata } from "next";
import { Host_Grotesk, JetBrains_Mono } from "next/font/google";
import "./scope.css";

// Two families: Host Grotesk for everything you read, JetBrains Mono for labels, units and readouts.
const sans = Host_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--sc-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--sc-mono" });

export const metadata: Metadata = {
  title: "Design language C · Scope · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function ScopeLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; scope.css gives the native one back.
    <div data-cursor="none" className={`sc-root ${sans.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
