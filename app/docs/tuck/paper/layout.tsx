import type { Metadata } from "next";
import { Besley, Big_Shoulders_Stencil } from "next/font/google";
import "./paper.css";

// Two faces, two tools on the bench.
// Big Shoulders Stencil is the stencil plate: letters cut out of card, bridges left in so the
// middles don't fall out. Besley is the press: a sturdy Clarendon for reading, with an italic
// Tuck borrows when he has something to say.
const stencil = Big_Shoulders_Stencil({ subsets: ["latin"], axes: ["opsz"], variable: "--tp-stencil" });
const press = Besley({ subsets: ["latin"], style: ["normal", "italic"], variable: "--tp-press" });

export const metadata: Metadata = {
  title: "Tuck · Paper · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function PaperLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-cursor="none" hides the site's custom cursor here; paper.css gives the native one back.
    <div data-cursor="none" className={`tp-root ${stencil.variable} ${press.variable}`}>
      {children}
    </div>
  );
}
