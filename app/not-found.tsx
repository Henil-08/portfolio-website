import type { Metadata } from "next";
import { Button, Paper, Sticker, tuckState } from "@/components/squared";
import Scene from "@/components/site/Scene";

// 404 (S06 in the book): Tuck by a blank signpost, his line, a heading from me, and the way back.
export const metadata: Metadata = { title: { absolute: "Not here" } };

export default function NotFound() {
  return (
    <Paper as="section" stock="card" className="site-sheet lost">
      <div className="lost-art">
        <Scene state="lost" label="A blank signpost" />
      </div>
      <div className="lost-copy">
        <Sticker as="p" tilt={-1}>
          {tuckState("lost").say}
        </Sticker>
        <h1 className="site-h1" data-ledge="Nothing at this address">
          Nothing at this address.
        </h1>
        <p className="site-lede">The link may be old, or the page isn&apos;t built yet.</p>
        <div className="site-ctas">
          <Button href="/">Back to the start</Button>
          <Button kind="plain" href="/research">
            Read my research
          </Button>
        </div>
      </div>
    </Paper>
  );
}
