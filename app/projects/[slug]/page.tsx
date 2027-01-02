import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Nav from "@/components/site/Nav";
import Schema from "@/components/site/Schema";
import { projectSchema } from "@/lib/schema";
import Read from "@/components/projects/Read";
import { projects } from "@/content/projects";
import "@/components/projects/projects.css";

// One page per project, all built ahead of time. Everything on it comes from content/projects.ts.
export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

const find = (slug: string) => projects.find((p) => p.slug === slug);

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const p = find((await params).slug);
  if (!p) return {};
  const url = `/projects/${p.slug}`;
  const shot = p.shotStyle === "sticker" ? undefined : p.shots?.[0];
  const image = shot ? { url: shot.src, width: shot.w, height: shot.h, alt: shot.alt } : { url: "/brand/og.jpg", width: 1200, height: 630, alt: p.short };
  return {
    title: p.short,
    description: p.line,
    alternates: { canonical: url },
    openGraph: { type: "article", title: p.short, description: p.line, url, images: [image] },
    twitter: { card: "summary_large_image", title: p.short, description: p.line, images: [image] },
  };
}

export default async function Page({ params }: PageProps<"/projects/[slug]">) {
  const p = find((await params).slug);
  if (!p) notFound();
  return (
    <>
      <Schema graph={projectSchema(p)} />
      <Nav />
      <main>
        <Read key={p.slug} p={p} />
      </main>
    </>
  );
}
