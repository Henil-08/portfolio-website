// The design doc, typed up on sticker stock. Same words as docs/identity/squared.md.
import { SPEC } from "./doc";
import { Tape } from "@/components/squared";
import { Folio } from "./Parts";

export default function Spec() {
  return (
    <section id="spec" className="tm-sec tm-spec-wrap">
      <article className="tm-spec">
        <Tape kind="clear" className="tm-spec-tape-a" />
        <Tape kind="clear" className="tm-spec-tape-b" />
        <header>
          <h2 className="tm-h2" data-ledge="The spec">
            <Folio id="spec" />
            The spec
          </h2>
          <p className="tm-lede">Everything above, written down. Also in the repo at docs/identity/squared.md.</p>
        </header>
        <div className="tm-spec-cols">
          {SPEC.map((b) => (
            <section key={b.h} className="tm-spec-block">
              <h3>{b.h}</h3>
              {b.p?.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {b.table ? (
                <table className={b.wrap ? "tm-spec-t-wrap" : undefined}>
                  <thead>
                    <tr>
                      {b.table[0].map((c) => (
                        <th key={c}>{c}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.table.slice(1).map((r) => (
                      <tr key={r[0]}>
                        {r.map((c, i) => (
                          <td key={i}>{i === 1 && c.startsWith("#") ? <><i className="tm-spec-sw" style={{ background: c }} />{c}</> : c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : null}
              {b.li ? (
                <ul>
                  {b.li.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>
      </article>
    </section>
  );
}
