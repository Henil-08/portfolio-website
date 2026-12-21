import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // A stray lockfile in a parent folder confuses root detection.
  turbopack: { root: process.cwd() },
  // The site is one page now. The old separate pages land on their section of it.
  async redirects() {
    return [
      { source: "/work", destination: "/#projects", permanent: true },
      { source: "/work/:slug", destination: "/#:slug", permanent: true },
      { source: "/research", destination: "/#research", permanent: true },
    ];
  },
  async headers() {
    return [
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
