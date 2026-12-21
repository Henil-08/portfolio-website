import type { Metadata, Viewport } from "next";
import { SquaredRoot } from "@/components/squared";
import { INK } from "@/components/squared/tokens";
import SiteShell from "@/components/site/SiteShell";
import Footer from "@/components/site/Footer";
import { profile } from "@/content/profile";
import "./globals.css";

// Every page is in Squared (docs/identity/squared.md): <body> is the .sq root, with Alegreya and
// Pixelify Sans and the system's CSS. The site's chrome and the one Tuck live in SiteShell; the
// book under /docs/squared brings its own.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const description = `${profile.oneLiner} ${profile.role} at ${profile.company}, ${profile.location}.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { template: `%s by ${profile.name}`, default: profile.name },
  description,
  applicationName: profile.name,
  authors: [{ name: profile.name }],
  openGraph: {
    type: "website",
    siteName: profile.name,
    title: profile.name,
    description,
    url: "/",
    images: [{ url: "/brand/squared/og.png", width: 1200, height: 630, alt: `${profile.name}. ${profile.oneLiner}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: profile.name,
    description,
    images: [{ url: "/brand/squared/og.png", width: 1200, height: 630, alt: `${profile.name}. ${profile.oneLiner}` }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: INK.card,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <SquaredRoot as="body">
        <SiteShell footer={<Footer />}>{children}</SiteShell>
      </SquaredRoot>
    </html>
  );
}
