import type { Metadata } from "next";
import { Gloock, Just_Another_Hand, Newsreader } from "next/font/google";
import "./crow.css";

// Gloock for the name and the big words: sharp wedge serifs, like a beak. Newsreader for reading,
// and its italic is Rook's voice. Just Another Hand only for the illustrator's pencil notes.
const display = Gloock({ subsets: ["latin"], weight: "400", variable: "--cw-display" });
const text = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--cw-text" });
const hand = Just_Another_Hand({ subsets: ["latin"], weight: "400", variable: "--cw-hand" });

export const metadata: Metadata = {
  title: "Rook · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function CrowLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor; crow.css gives the native one back.
    <div data-cursor="none" className={`cw-root ${display.variable} ${text.variable} ${hand.variable}`}>
      {children}
    </div>
  );
}
