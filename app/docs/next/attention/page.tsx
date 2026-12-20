import type { Metadata } from "next";
import Attention from "./Attention";

export const metadata: Metadata = {
  title: { absolute: "Henil Gajjar · AI/ML Software Engineer" },
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Attention />;
}
