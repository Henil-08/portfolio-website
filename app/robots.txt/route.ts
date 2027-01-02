import { at } from "@/lib/site";

export const dynamic = "force-static";

// A route and not robots.ts, which can't write Content-Signal: search engines may index the site and AI
// assistants may answer from it. Training isn't mentioned until the owner decides (docs/ROADMAP.md).
export const GET = () =>
  new Response(`User-agent: *\nContent-Signal: search=yes, ai-input=yes\nAllow: /\n\nSitemap: ${at("/sitemap.xml")}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
