import type { Metadata } from "next";
import Link from "next/link";
import Loose from "@/components/site/Loose";
import Nav from "@/components/site/Nav";

export const metadata: Metadata = { title: { absolute: "Not here" } };

export default function NotFound() {
  return (
    <>
      <Nav />
      <main className="lost">
        <h1>
          <Loose text="Nothing at this address" />
        </h1>
        <p>This link is old.</p>
        <Link className="btn" href="/">
          Home
        </Link>
      </main>
    </>
  );
}
