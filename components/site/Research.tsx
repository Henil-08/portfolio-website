// The research list (S04): papers, patents and the citation total. Shared by the real page's
// Research section and its blueprint in the book, so the two can't drift. Data comes in as props from
// components/site/research-data.ts (server only); this file has no state and runs anywhere.
// Settled things are printed. Things still happening (under review, patent pending) are pixels.
import { PunchNumber, Sticker, TextLink } from "@/components/squared";
import { profile } from "@/content/profile";
import { patents, type Paper } from "@/content/publications";
import "./research.css";

export type PaperRow = Paper & { cites: number | null };
export type Research = { rows: PaperRow[]; total: number | null };

/** The total as a punch number, and where it comes from. Without a total, only the Scholar link. */
export function CiteTotal({ total, cell = 10 }: { total: number | null; cell?: number }) {
  return (
    <div className="rs-total" data-ledge={total === null ? undefined : "the citation count"}>
      {total === null ? null : (
        <p className="rs-total-num">
          <PunchNumber value={String(total)} cell={cell} />
          <span className="rs-total-label">citations</span>
        </p>
      )}
      <p className="rs-total-note">
        {total === null ? "Citation counts are on " : "Counted by OpenAlex, refreshed daily. Google Scholar counts a little differently: see "}
        <TextLink href={profile.links.scholar}>my Google Scholar profile</TextLink>.
      </p>
    </div>
  );
}

function Authors({ names }: { names: string[] }) {
  return (
    <p className="rs-authors">
      {names.map((n, i) => (
        <span key={n}>
          {i ? ", " : null}
          {n === profile.name ? <b>{n}</b> : n}
        </span>
      ))}
    </p>
  );
}

/** compact: the skim layer, one tight row per paper (count, venue, date, title); the full venue, the
 * authors and the link are left for the full list. */
export function PaperList({ rows, compact = false }: { rows: PaperRow[]; compact?: boolean }) {
  return (
    <ol className={`rs-list ${compact ? "rs-compact" : ""}`}>
      {rows.map((p) => (
        <li key={p.id} className="rs-row" data-ledge={p.venue}>
          <div className="rs-side">
            {p.status === "Under review" ? (
              <Sticker tilt={-1}>Under review</Sticker>
            ) : p.cites === 0 ? (
              <p className="rs-cites rs-cites-none">
                <i>Not cited yet</i>
              </p>
            ) : p.cites !== null ? (
              <p className="rs-cites">
                <b>{p.cites}</b> <i>{p.cites === 1 ? "citation" : "citations"}</i>
              </p>
            ) : null}
          </div>
          <div className="rs-body">
            <p className="rs-meta">
              <b>{p.venue}</b>
              {p.date ? <span>{p.date}</span> : null}
            </p>
            <h3 className="rs-title">{p.title}</h3>
            {p.venueFull && !compact ? <p className="rs-venue">{p.venueFull}</p> : null}
            {p.authors?.length && !compact ? <Authors names={p.authors} /> : null}
            {(p.doi || p.href) && !compact ? (
              <p className="rs-link">
                <TextLink href={p.doi ? `https://doi.org/${p.doi}` : p.href!}>{p.doi ? `DOI ${p.doi}` : "Read it"}</TextLink>
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function PatentList() {
  return (
    <ol className="rs-list">
      {patents.map((p) => (
        <li key={p.number} className="rs-row" data-ledge="a patent">
          <div className="rs-side">{p.status ? <Sticker tilt={1}>{p.status}</Sticker> : null}</div>
          <div className="rs-body">
            <p className="rs-meta">
              <b>{p.office === "US" ? "US patent" : `${p.office} patent`}</b>
              <span>{p.number}</span>
              {p.date ? <span>{p.date}</span> : null}
            </p>
            <h3 className="rs-title">{p.title}</h3>
          </div>
        </li>
      ))}
    </ol>
  );
}
