import Loose from "@/components/home/Loose";
import type { Full } from "./full";

/** One job or school, with everything in it. */
export default function Entry({ j }: { j: Full }) {
  return (
    <article className={j.school ? "en study" : "en"} id={j.id}>
      <header>
        <h3>
          <Loose text={j.name} />
        </h3>
        <p>
          <b>{j.role}</b>
        </p>
        <p>{j.dates}</p>
        <p>{j.place}</p>
      </header>
      <div>
        <dl className="en-kpis">
          {j.kpis.map(([value, label]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <Loose text={value} />
              </dd>
            </div>
          ))}
        </dl>
        <ul>
          {j.did.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
        {j.with ? <p className="en-with">Built with {j.with}.</p> : null}
      </div>
    </article>
  );
}

export const Top = () => (
  <a className="skip" href="/options/experience/l#experience">
    Back to my story
  </a>
);
