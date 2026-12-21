import type { Metadata } from "next";
// The book's own layout. The root layout already wraps every page in SquaredRoot (tokens.css,
// squared.css, the fonts); this adds only the book's desk and book.css.
import "./book.css";

export const metadata: Metadata = {
  title: "Squared",
  robots: { index: false, follow: false },
};

export default function SquaredLayout({ children }: { children: React.ReactNode }) {
  return <div className="tm-root">{children}</div>;
}
