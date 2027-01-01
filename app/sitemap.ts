import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";

const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: new URL("/", site).toString(), changeFrequency: "weekly", priority: 1 },
    { url: new URL("/experience", site).toString(), changeFrequency: "monthly", priority: 0.9 },
    { url: new URL("/research", site).toString(), changeFrequency: "monthly", priority: 0.8 },
    ...projects.map((p) => ({ url: new URL(`/projects/${p.slug}`, site).toString(), changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
