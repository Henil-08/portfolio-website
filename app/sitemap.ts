import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { at } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: at("/"), changeFrequency: "weekly", priority: 1 },
    { url: at("/experience"), changeFrequency: "monthly", priority: 0.9 },
    { url: at("/research"), changeFrequency: "monthly", priority: 0.9 },
    ...projects.map((p) => ({ url: at(`/projects/${p.slug}`), changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
