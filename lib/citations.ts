// Live citation counts for my papers, from OpenAlex (free, open, no key). Counted by DOI, refreshed
// at most once a day through Next's fetch cache. OpenAlex counts differ a little from Google
// Scholar's, so the page says where the number comes from and links to my Scholar profile.
// If OpenAlex is down, this returns null and the page shows the papers without counts.
import "server-only";
import { papers } from "@/content/publications";

export type Citations = {
  total: number;
  byDoi: Record<string, number>;
  source: "OpenAlex";
  /** ISO time the counts were fetched. */
  checkedAt: string;
};

const DAY = 60 * 60 * 24;

export async function getCitations(): Promise<Citations | null> {
  const dois = papers.map((p) => p.doi).filter((d): d is string => !!d);
  if (!dois.length) return null;
  const url = `https://api.openalex.org/works?filter=doi:${dois.join("|")}&select=doi,cited_by_count&per-page=50`;
  try {
    const res = await fetch(url, { next: { revalidate: DAY, tags: ["citations"] }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const data = (await res.json()) as { results?: { doi: string | null; cited_by_count: number }[] };
    const byDoi: Record<string, number> = {};
    for (const w of data.results ?? []) {
      if (!w.doi) continue;
      byDoi[w.doi.replace(/^https?:\/\/doi\.org\//i, "").toLowerCase()] = w.cited_by_count;
    }
    const total = Object.values(byDoi).reduce((a, b) => a + b, 0);
    return { total, byDoi, source: "OpenAlex", checkedAt: new Date().toISOString() };
  } catch {
    return null;
  }
}

/** The count for one paper, or null if OpenAlex has no record of it (yet). */
export const citesFor = (c: Citations | null, doi?: string) => (c && doi ? (c.byDoi[doi.toLowerCase()] ?? null) : null);
