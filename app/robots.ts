import type { MetadataRoute } from "next";

// Real pages are open to crawlers. /docs (the identity book) is a working document, not the site.
const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/docs/" },
    sitemap: new URL("/sitemap.xml", site).toString(),
  };
}
