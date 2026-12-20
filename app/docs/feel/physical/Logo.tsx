// The identity. The mark is a lowercase h built from three blocks that actually stand up
// (the beam's weight sits over the leg), with one blaze block resting on top, so it also reads "hi".
// The wordmark swaps every tittle for that same blaze block, set at a slight angle, as if it landed.

export function Mark({ size = 30 }: { size?: number }) {
  return (
    <svg className="ph-mark" width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <rect x="3" y="3" width="10" height="35" rx="1.5" fill="currentColor" />
      <rect x="14" y="17" width="23" height="8" rx="1.5" fill="currentColor" />
      <rect x="25" y="26" width="12" height="12" rx="1.5" fill="currentColor" />
      <rect x="26.5" y="6.5" width="9" height="9" rx="1.5" fill="var(--blaze)" transform="rotate(9 31 11)" />
    </svg>
  );
}

const Dotless = ({ ch, tilt }: { ch: string; tilt: number }) => (
  <span className="ph-dl">
    {ch}
    <i data-tittle={tilt === 8 ? "" : undefined} className="ph-tittle" style={{ rotate: `${tilt}deg` }} />
  </span>
);

export function Wordmark() {
  return (
    <span className="ph-wm" aria-hidden>
      hen
      <Dotless ch={"\u0131"} tilt={8} />l
      <span className="ph-wm-gap" />
      ga
      <Dotless ch={"\u0237"} tilt={-6} />
      <Dotless ch={"\u0237"} tilt={14} />
      ar
    </span>
  );
}
