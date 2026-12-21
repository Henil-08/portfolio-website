import type { MetadataRoute } from "next";
import { NAV } from "@/components/site/nav";

// The site's real pages: home, and one entry per built tab (components/site/nav.ts). Never /docs.
const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: new URL("/", site).toString(), changeFrequency: "monthly", priority: 1 },
    ...NAV.map((t) => ({ url: new URL(t.href, site).toString(), changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
