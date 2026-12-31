"use client";

import { useEffect } from "react";
import Loose from "@/components/home/Loose";

export default function Error({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="lost">
      <h1>
        <Loose text="Something broke on my end" />
      </h1>
      <p>Try again in a moment.</p>
      <button className="btn" onClick={() => unstable_retry()}>
        Try again
      </button>
    </main>
  );
}
