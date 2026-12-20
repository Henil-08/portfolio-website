import type { Metadata } from "next";
import { Fragment_Mono, Schibsted_Grotesk } from "next/font/google";
import "./talk.css";

// Option 1, "Talk": the site is a conversation. Schibsted Grotesk carries every word you read,
// Fragment Mono carries the agent's own marks (indices, sources, timings, figures' units).
const sans = Schibsted_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--tk-sans-face" });
const mono = Fragment_Mono({ subsets: ["latin"], weight: "400", variable: "--tk-mono-face" });

export const metadata: Metadata = {
  title: "Talk · Henil Gajjar",
  description: "Henil Gajjar, AI/ML Software Engineer. Ask, and the page builds itself.",
  robots: { index: false, follow: false },
};

export default function TalkLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; talk.css gives the native one back.
    <div data-cursor="none" className={`tk-root ${sans.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
