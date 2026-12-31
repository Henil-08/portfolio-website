import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";

// The web manifest: the mark on white.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: profile.name,
    short_name: profile.short,
    description: `${profile.oneLiner} ${profile.role} at ${profile.company}.`,
    start_url: "/",
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
