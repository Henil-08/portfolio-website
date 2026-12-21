import type { MetadataRoute } from "next";

// The site is one page: every section, project and paper lives on /. Never /docs.
const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: new URL("/", site).toString(), changeFrequency: "weekly", priority: 1 }];
}
