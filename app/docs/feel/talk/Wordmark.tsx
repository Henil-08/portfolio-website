// The wordmark: "henil" where the i is a text cursor. It rests half-lit, and blinks while the
// agent is writing, so the name itself shows when the site is talking.
export default function Wordmark({ live = false, size, className }: { live?: boolean; size?: number; className?: string }) {
  return (
    <span className={`tk-wm ${live ? "is-live" : ""} ${className ?? ""}`} style={size ? { fontSize: size } : undefined} aria-label="henil" role="img">
      <span aria-hidden>hen</span>
      <span className="tk-wm-i" aria-hidden />
      <span aria-hidden>l</span>
    </span>
  );
}
