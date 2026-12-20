import type { Metadata } from "next";
import { Fragment_Mono, Funnel_Display, Funnel_Sans } from "next/font/google";
import "./canvas.css";

// Funnel Display carries the wordmark, titles and figures; Funnel Sans everything you read;
// Fragment Mono the quiet machine parts (coordinates, dates, labels).
const display = Funnel_Display({ subsets: ["latin"], variable: "--cv-display-face" });
const sans = Funnel_Sans({ subsets: ["latin"], variable: "--cv-sans-face" });
const mono = Fragment_Mono({ subsets: ["latin"], weight: "400", variable: "--cv-mono-face" });

export const metadata: Metadata = {
  title: "Canvas · Henil Gajjar",
  description: "Henil Gajjar, AI/ML Software Engineer. All the work on one calm canvas.",
  robots: { index: false, follow: false },
};

export default function CanvasLayout({ children }: { children: React.ReactNode }) {
  return <div className={`cv-fonts-root ${display.variable} ${sans.variable} ${mono.variable}`}>{children}</div>;
}
