import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { profile } from "@/content/profile";
import "./globals.css";

// Quicksilver (docs/identity/quicksilver.md). One typeface with two axes: the loose letters and the
// metal both use its widths as well as its weights.
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const title = `${profile.name}, ${profile.role}`;
const description = `${profile.name} is an ${profile.role} at ${profile.company} in ${profile.location}. AI agents, machine learning projects, papers and patents.`;
const image = { url: "/brand/og.jpg", width: 1200, height: 630, alt: `${profile.name}. ${profile.oneLiner}` };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { template: `%s by ${profile.name}`, default: title },
  description,
  applicationName: profile.name,
  authors: [{ name: profile.name }],
  openGraph: { type: "website", siteName: profile.name, title, description, url: "/", images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // .nometal is the page without JavaScript or WebGL; components/home/Stage.tsx takes it off
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${archivo.variable} nometal`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
