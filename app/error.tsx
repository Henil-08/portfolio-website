"use client";

// Something threw while a page rendered: Tuck's error state (a torn sheet), a line from me, and two
// ways on. The site's chrome stays; only the page is replaced.
import { useEffect } from "react";
import { Button, Paper, Sticker, tuckState } from "@/components/squared";
import Scene from "@/components/site/Scene";

export default function Error({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <Paper as="section" stock="card" className="site-sheet lost">
      <div className="lost-art">
        <Scene state="error" label="A torn sheet of paper" />
      </div>
      <div className="lost-copy">
        <Sticker as="p" tilt={-1}>
          {tuckState("error").say}
        </Sticker>
        <h1 className="site-h1" data-ledge="Something broke">
          Something broke on my end.
        </h1>
        <p className="site-lede">Try again. If it keeps happening, the start page still works.</p>
        <div className="site-ctas">
          <Button onClick={() => unstable_retry()}>Try again</Button>
          <Button kind="plain" href="/">
            Back to the start
          </Button>
        </div>
      </div>
    </Paper>
  );
}
