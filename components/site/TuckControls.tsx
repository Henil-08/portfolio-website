"use client";

// Tuck's controls on the home page, as line buttons. He's optional: the page works without them.
import { Button, tuck } from "@/components/squared";

export default function TuckControls() {
  return (
    <p className="home-ctl">
      <span>Tuck:</span>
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
