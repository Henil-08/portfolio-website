import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tuck · Henil Gajjar",
  robots: { index: false },
};

export default function TuckLayout({ children }: { children: React.ReactNode }) {
  return children;
}
