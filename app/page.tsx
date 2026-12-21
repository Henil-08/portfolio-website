import type { Metadata } from "next";
import { Mark, SquaredRoot } from "@/components/squared";
import { profile } from "@/content/profile";

export const metadata: Metadata = {
  title: "Henil Gajjar",
  robots: { index: false, follow: true },
};

// A holding page while the site is rebuilt from scratch in Squared (docs/ROADMAP.md).
export default function Home() {
  return (
    <SquaredRoot>
      <main style={{ minHeight: "100svh", display: "grid", placeItems: "center", padding: 24, background: "var(--sq-card)", color: "var(--sq-iron)" }}>
        <div style={{ display: "grid", justifyItems: "start", gap: 24, maxWidth: 520 }}>
          <Mark variant="pixel" size={96} title="Henil Gajjar" />
          <h1 style={{ fontFamily: "var(--sq-print)", fontWeight: 800, fontSize: 44, lineHeight: 1.05, margin: 0 }}>{profile.name}</h1>
          <p style={{ fontFamily: "var(--sq-print)", fontSize: 20, lineHeight: 1.5, margin: 0 }}>
            I&apos;m rebuilding this site from scratch. Until it&apos;s up, the fastest way to reach me is{" "}
            <a href={`mailto:${profile.email}`} style={{ color: "var(--sq-rhod-deep)" }}>{profile.email}</a>.
          </p>
        </div>
      </main>
    </SquaredRoot>
  );
}
