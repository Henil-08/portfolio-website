import type { Metadata } from "next";
import Timeline from "@/components/experience/Timeline";
import Nav from "@/components/site/Nav";
import Schema from "@/components/site/Schema";
import { experienceSchema } from "@/lib/schema";

const title = "Where Henil Gajjar has worked";
const description = "Every job I've had and what I did there, and what I studied.";
const url = "/experience";
const image = { url: "/brand/og.jpg", width: 1200, height: 630, alt: title };

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  openGraph: { type: "article", title, description, url, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default function Page() {
  return (
    <>
      <Schema graph={experienceSchema()} />
      <Nav />
      <main>
        <Timeline />
      </main>
    </>
  );
}
