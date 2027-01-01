import type { Job } from "./jobs";

/** What the chosen piece of a timeline says. */
export default function Say({ j }: { j: Job }) {
  return (
    <div className="line-say" key={j.id} aria-live="polite">
      <div>
        <h3>{j.role}</h3>
        <p>
          {j.name}, {j.dates}
        </p>
      </div>
      <ul>
        {j.lines.slice(0, 3).map((l) => (
          <li key={l}>{l}</li>
        ))}
      </ul>
    </div>
  );
}
