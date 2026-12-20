"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DOMAINS, type Domain } from "@/content/projects";
import { DOMAIN_COUNT, DOMAIN_LABEL, ROWS, type Row } from "./data";
import { useLinked, useSelectable } from "./Linked";

type Key = "id" | "name" | "domain" | "metrics";
const VALUE: Record<Key, (r: Row) => string | number> = {
  id: (r) => r.n,
  name: (r) => r.name.toLowerCase(),
  domain: (r) => DOMAINS.findIndex((d) => d.id === r.domain) * 100 + r.n,
  metrics: (r) => r.specs?.length ?? 0,
};

function TR({ r }: { r: Row }) {
  const { lit, pinned } = useLinked();
  const h = useSelectable({ t: "project", slug: r.slug });
  const on = !!lit && lit.projects.has(r.slug);
  return (
    <tr
      id={`row-${r.id}`}
      className="mc-tr"
      data-on={on || undefined}
      data-dim={(lit && !on) || undefined}
      aria-selected={pinned?.t === "project" && pinned.slug === r.slug}
      {...h}
      onKeyDown={undefined}
    >
      <td className="mc-td-id">{r.id}</td>
      <td className="mc-td-name">
        <Link
          href={`/docs/next/modelcard/${r.slug}`}
          onClick={(e) => e.stopPropagation()}
        >
          {r.name}
        </Link>
        {r.featured && (
          <span className="mc-feat" title="Featured">
            Featured
          </span>
        )}
        <span className="mc-td-tag">{r.tagline}</span>
        <span className="mc-td-domain">{DOMAIN_LABEL[r.domain]}</span>
      </td>
      <td className="mc-td-head">
        <span className="mc-td-hv">{r.headline.value}</span>
        <span className="mc-td-hl">{r.headline.label}</span>
      </td>
      <td className="mc-td-specs">
        {r.specs?.length ? (
          <dl>
            {r.specs.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <span className="mc-none">None reported</span>
        )}
      </td>
    </tr>
  );
}

export function EvalTable() {
  const { filter, setFilter, pool } = useLinked();
  const [sort, setSort] = useState<{ k: Key; dir: 1 | -1 }>({
    k: "id",
    dir: 1,
  });
  const [featured, setFeatured] = useState(false);
  useEffect(() => {
    const all = () => setFeatured(false);
    window.addEventListener("beforeprint", all);
    return () => window.removeEventListener("beforeprint", all);
  }, []);
  const rows = useMemo(() => {
    const v = VALUE[sort.k];
    return pool
      .filter((r) => !featured || r.featured)
      .slice()
      .sort((a, b) => {
        const x = v(a);
        const y = v(b);
        return (x < y ? -1 : x > y ? 1 : a.n - b.n) * sort.dir;
      });
  }, [pool, sort, featured]);

  const sortBtn = (k: Key, label: string) => {
    const active = sort.k === k;
    return (
      <>
        <span className="mc-print">{label}</span>
        <button
          type="button"
          className="mc-sort"
          aria-label={`Sort by ${label}${active ? (sort.dir === 1 ? ", ascending" : ", descending") : ""}`}
          onClick={() =>
            setSort((s) => ({
              k,
              dir: s.k === k ? (-s.dir as 1 | -1) : k === "metrics" ? -1 : 1,
            }))
          }
        >
          {label}
          <span
            className="mc-sort-i"
            aria-hidden
            data-active={active || undefined}
          >
            {active ? (sort.dir === 1 ? "↑" : "↓") : "↕"}
          </span>
        </button>
      </>
    );
  };
  const ariaSort = (...ks: Key[]) =>
    ks.includes(sort.k)
      ? sort.dir === 1
        ? "ascending"
        : "descending"
      : ("none" as const);

  const chips: (Domain | "all")[] = ["all", ...DOMAINS.map((d) => d.id)];
  return (
    <div className="mc-eval">
      <div
        className="mc-filters"
        role="toolbar"
        aria-label="Filter projects by domain"
      >
        {chips.map((d) => (
          <button
            key={d}
            type="button"
            className="mc-chip"
            aria-pressed={filter === d}
            onClick={() => setFilter(d)}
          >
            {d === "all" ? "All" : DOMAIN_LABEL[d]}
            <span>{d === "all" ? ROWS.length : DOMAIN_COUNT[d]}</span>
          </button>
        ))}
        <button
          type="button"
          className="mc-chip mc-chip-feat"
          aria-pressed={featured}
          onClick={() => setFeatured((f) => !f)}
        >
          Featured only
        </button>
      </div>
      <div className="mc-table-wrap">
        <table className="mc-table">
          <caption className="mc-sr">
            Project evaluations. Rows are selectable and link to the figures.
          </caption>
          <thead>
            <tr>
              <th scope="col" aria-sort={ariaSort("id")}>
                {sortBtn("id", "ID")}
              </th>
              <th scope="col" aria-sort={ariaSort("name", "domain")}>
                <span className="mc-th-sorts">
                  {sortBtn("name", "Project")}
                  {sortBtn("domain", "Domain")}
                </span>
              </th>
              <th scope="col">Headline result</th>
              <th scope="col" aria-sort={ariaSort("metrics")}>
                {sortBtn("metrics", "Reported metrics")}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <TR key={r.slug} r={r} />
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="mc-none mc-empty">
            No featured projects in this domain.
          </p>
        )}
      </div>
      <p className="mc-table-n">
        Showing {rows.length} of {ROWS.length}
      </p>
    </div>
  );
}
