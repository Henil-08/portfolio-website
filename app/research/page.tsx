import type { Metadata } from "next";
import Wall from "@/components/research/Wall";
import { getWorks } from "@/components/research/works";
import Nav from "@/components/site/Nav";
import Schema from "@/components/site/Schema";
import { profile } from "@/content/profile";
import { getCitations } from "@/lib/citations";
import { researchSchema } from "@/lib/schema";

const title = "What Henil Gajjar has published";
const description = "My papers and patents in machine learning and electronics, and how often they're cited.";
const url = "/research";
const image = { url: "/brand/og.jpg", width: 1200, height: 630, alt: title };

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: url },
  openGraph: { type: "article", title, description, url, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export default async function Page() {
  const works = await getWorks();
  return (
    <>
      <Schema graph={researchSchema(works)} />
      <Nav />
      <main>
        <Wall works={works} cites={await getCitations()} scholar={profile.links.scholar} />
      </main>
    </>
  );
}
