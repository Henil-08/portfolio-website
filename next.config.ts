import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // A stray lockfile in a parent folder confuses root detection.
  turbopack: { root: process.cwd() },
  // Addresses of the old site.
  async redirects() {
    return [
      { source: "/work", destination: "/#projects", permanent: true },
      { source: "/work/:slug", destination: "/#:slug", permanent: true },
    ];
  },
  // An AI agent that asks for markdown gets the site as text (app/index.md)
  async rewrites() {
    return { beforeFiles: [{ source: "/", has: [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }], destination: "/index.md" }], afterFiles: [], fallback: [] };
  },
  async headers() {
    return [
      {
        source: "/",
        headers: [
          { key: "Link", value: '</index.md>; rel="describedby"; type="text/markdown"' },
          { key: "Vary", value: "Accept" },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
