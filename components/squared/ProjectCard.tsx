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
  /** degrees off square, within ±1 */
  tilt?: number;
  /** ledge name; defaults to the project name */
  ledge?: string;
};

/** A lined index card punched for a ring. The number arrives in pixels and prints once seen. */
export function ProjectCard({ name, line, value, label, tags, tilt = 0, ledge }: ProjectCardProps) {
  return (
    <article className={`sq-card ${value ? "" : "sq-card-plain"}`} data-ledge={ledge ?? name} style={{ rotate: `${tilt}deg` }}>
      <span className="sq-card-hole" aria-hidden />
      {value ? <PunchNumber value={value} cell={6} className="sq-card-num" /> : null}
      {value && label ? <p className="sq-card-label">{label}</p> : null}
      <h3>{name}</h3>
      <p className="sq-card-line">{line}</p>
      <ul className="sq-tags sq-card-tags">
        {tags.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    </article>
  );
}
