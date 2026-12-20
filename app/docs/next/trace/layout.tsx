import type { Metadata } from "next";
import { DM_Mono, Instrument_Sans, Newsreader } from "next/font/google";
import "./trace.css";

// Direction B, "Trace": the portfolio read as an agent's execution trace, typeset like print.
// Three voices: Newsreader for the human parts (name, project names, quoted answers), Instrument
// Sans for reading, DM Mono for the machine parts (spans, timings, tool calls).
const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--tr-serif-face",
});
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--tr-sans-face" });
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--tr-mono-face" });

export const metadata: Metadata = {
  title: { default: "Henil Gajjar · Trace", template: "%s · Henil Gajjar" },
  description: "Henil Gajjar, AI/ML Software Engineer. Career, projects and research laid out as an execution trace.",
  robots: { index: false, follow: false },
};

export default function TraceLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; trace.css gives the native one back.
    <div data-cursor="none" className={`tr-root ${serif.variable} ${sans.variable} ${mono.variable}`}>
      {children}
    </div>
  );
}
