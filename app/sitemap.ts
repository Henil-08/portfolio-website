import type { MetadataRoute } from "next";
import { NAV } from "@/components/site/nav";
import { projects } from "@/content/projects";

// The site's real pages: home, one entry per built tab (components/site/nav.ts) and one per
// project page. Never /docs.
const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: new URL("/", site).toString(), changeFrequency: "monthly", priority: 1 },
    ...NAV.map((t) => ({ url: new URL(t.href, site).toString(), changeFrequency: "weekly" as const, priority: 0.8 })),
    ...projects.map((p) => ({ url: new URL(`/work/${p.slug}`, site).toString(), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
}
