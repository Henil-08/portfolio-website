import type { Metadata } from "next";
import { Instrument_Sans } from "next/font/google";
import "./silicon.css";

// Direction D, "Silicon". Instrument Sans for reading, the brand's Plex Mono (from the root
// layout) for codes, figures and pin names.
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-si", display: "swap" });

export const metadata: Metadata = {
  title: "Henil Gajjar · AI/ML Software Engineer",
  description: "Henil Gajjar's work, laid out as a chip floorplan.",
  robots: { index: false, follow: false },
};

export default function SiliconLayout({ children }: { children: React.ReactNode }) {
  return <div className={`si ${sans.variable}`}>{children}</div>;
}
