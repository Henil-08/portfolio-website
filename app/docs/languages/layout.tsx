import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Design languages · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function LanguagesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
