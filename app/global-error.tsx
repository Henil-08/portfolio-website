"use client";

// The root layout itself failed, so this page brings its own <html> and <body>, and system type.
import { useEffect } from "react";
import "./globals.css";

export default function GlobalError({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif" }}>
        <title>Something broke</title>
        <main className="lost">
          <h1>Something broke on my end</h1>
          <p>Try again in a moment.</p>
          <button className="btn" onClick={() => unstable_retry()}>
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
