import type { MetadataRoute } from "next";
import { INK } from "@/components/squared/tokens";
import { profile } from "@/content/profile";

// The web manifest: the mark on card for the home screen, card for the theme.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: profile.name,
    short_name: profile.short,
    description: `${profile.oneLiner} ${profile.role} at ${profile.company}.`,
    start_url: "/",
    display: "browser",
    background_color: INK.card,
    theme_color: INK.card,
    icons: [
      { src: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { src: "/brand/squared/app-icon-card-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/squared/app-icon-card-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
