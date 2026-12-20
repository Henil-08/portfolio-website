import type { Metadata } from "next";
import Career from "./Career";
import Connect from "./Connect";
import { monthOf } from "./data";
import Query from "./Query";
import { Contact, Hero, Nav, Proof, Work } from "./Sections";

// "now" on the time axis comes from the server; refresh it daily.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: { absolute: "Henil Gajjar · Trace" },
  robots: { index: false, follow: false },
};

export default function Page() {
  const now = monthOf(new Date());
  return (
    <>
      <span id="top" />
      <Nav />
      <main>
        <Hero />
        <Career now={now} />
        <Query />
        <Work />
        <Proof />
        <Connect />
        <Contact />
      </main>
    </>
  );
}
