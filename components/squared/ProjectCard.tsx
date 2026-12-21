import Link from "next/link";
import { isInternalHref } from "./Button";
import { PunchNumber } from "./PunchNumber";

export type ProjectCardProps = {
  name: string;
  line: string;
  /** the number, in the pixel face's glyphs. Leave it out when the project has none: the card
   * then goes without a punch number. */
  value?: string;
  /** what the number counts, in italic */
  label?: string;
  tags: string[];
  /** where the card goes. The name becomes the link and the whole card is its hit area. */
  href?: string;
  /** the name's heading level, so the card fits the page's outline. Default h3. */
  heading?: "h2" | "h3";
  /** degrees off square, within ±1 */
  tilt?: number;
  /** ledge name; defaults to the project name */
  ledge?: string;
};

/** A lined index card punched for a ring. The number arrives in pixels and prints once seen. */
export function ProjectCard({ name, line, value, label, tags, href, heading: H = "h3", tilt = 0, ledge }: ProjectCardProps) {
  const A = href && isInternalHref(href) ? Link : "a";
  return (
    <article className={`sq-card ${value ? "" : "sq-card-plain"} ${href ? "sq-card-linked" : ""}`} data-ledge={ledge ?? name} style={{ rotate: `${tilt}deg` }}>
      <span className="sq-card-hole" aria-hidden />
      {value ? <PunchNumber value={value} cell={6} className="sq-card-num" /> : null}
      {value && label ? <p className="sq-card-label">{label}</p> : null}
      <H className="sq-card-name">
        {href ? (
          <A className="sq-card-link" href={href}>
            {name}
          </A>
        ) : (
          name
        )}
      </H>
      <p className="sq-card-line">{line}</p>
      <ul className="sq-tags sq-card-tags">
        {tags.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </article>
  );
}
