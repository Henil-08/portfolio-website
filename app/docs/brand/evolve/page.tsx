import type { Metadata } from "next";
import Evolve from "./Evolve";

export const metadata: Metadata = {
  title: "Route B · Henil Gajjar",
  description: "Route B: the Datasheet language evolved. Light with a direction in the world, four motion primitives, fewer codes. Live switches and stills for review.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Evolve />;
}
