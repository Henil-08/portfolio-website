"use client";

// The root layout itself failed, so this page brings its own <html> and <body>, still in Squared.
// There's no site shell here and no loose Tuck, so the scene draws him by the torn sheet.
import { useEffect } from "react";
import { Button, Paper, SquaredRoot, Sticker, tuckState } from "@/components/squared";
import Scene from "@/components/site/Scene";
import "@/components/site/site.css";
import { profile } from "@/content/profile";
import "./globals.css";

export default function GlobalError({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <html lang="en">
      <SquaredRoot as="body">
        <title>{`Something broke · ${profile.name}`}</title>
        <div className="site">
          <main id="main" className="site-main">
            <Paper as="section" stock="card" className="site-sheet lost">
              <div className="lost-art">
                <Scene state="error" figure label="Tuck, looking at a torn sheet of paper" />
              </div>
              <div className="lost-copy">
                <Sticker as="p" tilt={-1}>
                  {tuckState("error").say}
                </Sticker>
                <h1 className="site-h1">Something broke on my end.</h1>
                <p className="site-lede">Try again in a moment.</p>
                <div className="site-ctas">
                  <Button onClick={() => unstable_retry()}>Try again</Button>
                </div>
              </div>
            </Paper>
          </main>
        </div>
      </SquaredRoot>
    </html>
  );
}
