// Reads a Google Scholar profile page. Plain code with no imports, so scripts/scholar.mjs can use it too.

export type Citations = {
  /** Scholar's own total. It can be a little more than the years add up to. */
  total: number;
  /** Citations in each year, oldest first: Scholar's chart. */
  years: [year: number, count: number][];
  /** By title, as titleKey writes it. */
  papers: Record<string, number>;
};

/** A title without what Scholar writes differently: case, punctuation, spaces. */
export const titleKey = (title: string) => title.toLowerCase().replace(/[^a-z0-9]/g, "");

const all = (html: string, what: RegExp) => [...html.matchAll(what)].map((m) => m[1]);

/** Null when it isn't a profile, such as the page that asks if you're a robot. */
export function readScholar(html: string): Citations | null {
  const total = Number(all(html, /class="gsc_rsb_std">(\d+)</g)[0]);
  const papers: Citations["papers"] = {};
  for (const row of all(html, /<tr class="gsc_a_tr">([\s\S]*?)<\/tr>/g)) {
    const title = all(row, /class="gsc_a_at">([\s\S]*?)<\/a>/g)[0];
    if (title) papers[titleKey(title.replace(/<[^>]+>|&[#\w]+;/g, ""))] = Number(all(row, /class="gsc_a_ac[^>]*>(\d*)</g)[0] ?? 0);
  }
  // a year without citations has no bar, so a bar says which year it is by counting from the last (z-index 1)
  const names = all(html, /class="gsc_g_t"[^>]*>(\d{4})</g).map(Number);
  const years = [...html.matchAll(/class="gsc_g_a"[^>]*z-index:(\d+)[^>]*><span class="gsc_g_al">(\d+)</g)];
  const count = new Map(years.map((m) => [names[names.length - Number(m[1])], Number(m[2])]));
  if (!total || !Object.keys(papers).length || !names.length) return null;
  return { total, years: names.map((y) => [y, count.get(y) ?? 0]), papers };
}
