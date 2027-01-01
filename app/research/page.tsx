import type { Metadata } from "next";
import Papers from "@/components/research/Papers";
import { getWorks } from "@/components/research/works";
import Nav from "@/components/site/Nav";
import { profile } from "@/content/profile";

// Rebuilt at most once a day, so the citation counts keep up.
export const revalidate = 86400;

const title = "What Henil Gajjar has published";
const description = "My papers and patents, what each one is about, and where to read it.";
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
  return (
    <>
      <Nav />
      <main>
        <Papers works={await getWorks()} scholar={profile.links.scholar} />
      </main>
    </>
  );
}
