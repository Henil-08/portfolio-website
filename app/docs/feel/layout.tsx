import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Feel · Henil Gajjar",
  robots: { index: false, follow: false },
};

export default function FeelLayout({ children }: { children: React.ReactNode }) {
  return children;
}
