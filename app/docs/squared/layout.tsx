import type { Metadata } from "next";
import { SquaredRoot } from "@/components/squared/SquaredRoot";
// the book's own layout, after the system's CSS (SquaredRoot brings tokens.css and squared.css)
import "./book.css";

export const metadata: Metadata = {
  title: "Squared · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function SquaredLayout({ children }: { children: React.ReactNode }) {
  return <SquaredRoot className="tm-root">{children}</SquaredRoot>;
}
