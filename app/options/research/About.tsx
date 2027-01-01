import type { Thing } from "./things";

/** Where it was published, how often it's cited, and the way to read it. */
export default function About({ t }: { t: Thing }) {
  return (
    <p className="rs-about">
      <span>{t.where}.</span>
      {t.cites ? <span>{t.cites === 1 ? "Cited once." : `Cited ${t.cites} times.`}</span> : null}
      {t.href ? (
        <a href={t.href} target="_blank" rel="noopener">
          Read it
        </a>
      ) : null}
    </p>
  );
}
