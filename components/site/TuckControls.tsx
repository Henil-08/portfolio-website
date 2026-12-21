"use client";

// Tuck's controls, as line buttons. He's optional: the page works without them.
import { Button, tuck } from "@/components/squared";

export default function TuckControls() {
  return (
    <p className="site-tuck">
      <span>Tuck</span>
      <Button kind="line" onClick={() => tuck.call()}>
        Call him
      </Button>
      <Button kind="line" onClick={tuck.wave}>
        Wave
      </Button>
      <Button kind="line" onClick={tuck.nap}>
        Nap
      </Button>
    </p>
  );
}
