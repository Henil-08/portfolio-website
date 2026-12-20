import type { Metadata } from "next";
import { DM_Mono, Newsreader } from "next/font/google";
import "./modelcard.css";

// Direction C, "Model card". Newsreader carries the report: it has an optical-size axis, so the
// same family reads like a book face at 17 px and like a display face at 72 px. DM Mono carries
// numbers, IDs, code and labels: low contrast, open shapes, quiet next to a serif.
const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--mc-serif",
  display: "swap",
});
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--mc-mono", display: "swap" });

export const metadata: Metadata = {
  title: "Henil Gajjar · Model card",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  // data-cursor="none" hides the site's custom cursor here; modelcard.css gives the native one back.
  return (
    <div className={`mc ${serif.variable} ${mono.variable}`} data-cursor="none">
      {children}
    </div>
  );
}
