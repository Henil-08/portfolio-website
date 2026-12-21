// The design doc, readable on the page. Same data as docs/identity/paper.md.
import { SPEC, SPEC_INTRO } from "./specdata";

export default function Spec() {
  return (
    <article className="tp-spec">
      <p className="tp-spec-intro">{SPEC_INTRO}</p>
      {SPEC.map((b, i) => (
        <section key={b.id} className="tp-spec-block" id={`spec-${b.id}`}>
          <h3>
            <span>{String(i + 1).padStart(2, "0")}</span> {b.title}
          </h3>
          {b.lead ? <p className="tp-spec-lead">{b.lead}</p> : null}
          {b.table ? (
            <div className="tp-spec-table">
              <table>
                <thead>
                  <tr>
                    {b.table.head.map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.table.rows.map((r) => (
                    <tr key={r[0]}>
                      {r.map((c, k) => (
                        <td key={k}>{k === 0 || /^#[0-9A-F]{6}$/.test(c) ? <code>{c}</code> : c}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          {b.items ? (
            <ul>
              {b.items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}
    </article>
  );
}
