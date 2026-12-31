// My GitHub, live: contributions in the last year, month by month, and how many public repos I have.
// Public data only, no token: the calendar is the public fragment GitHub serves for every profile,
// the rest is the REST API. Refreshed at most once a day through Next's fetch cache. If GitHub is
// down or changes its markup, this returns null and the page leaves that part out.
import "server-only";
import { profile } from "@/content/profile";

export type Month = { name: string; n: number };
export type GitHubLive = {
  /** contributions in the last year, as GitHub counts them */
  total: number;
  repos: number;
  /** the last twelve months, oldest first */
  months: Month[];
};

const DAY = 60 * 60 * 24;
const user = profile.links.github.replace(/\/+$/, "").split("/").pop()!;
const init = { next: { revalidate: DAY, tags: ["github"] }, headers: { "User-Agent": "portfolio-site", Accept: "application/vnd.github+json" } };

async function get(url: string) {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res;
}

export async function getGitHub(): Promise<GitHubLive | null> {
  try {
    const [page, me] = await Promise.all([
      get(`https://github.com/users/${user}/contributions`).then((r) => r.text()),
      get(`https://api.github.com/users/${user}`).then((r) => r.json() as Promise<{ public_repos: number }>),
    ]);
    const total = Number(page.match(/([\d,]+)\s*contributions?\s*in the last year/)?.[1]?.replace(/,/g, ""));
    // each day is a cell with its date; its count is only in the tooltip that points at the cell
    const counts = new Map([...page.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*([\d,]+) contributions? on/g)].map((m) => [m[1], Number(m[2].replace(/,/g, ""))]));
    const days = [...page.matchAll(/<td[^>]*\bdata-date="(\d{4}-\d{2})-\d{2}"[^>]*\bid="([^"]+)"/g)];
    if (!Number.isFinite(total) || days.length < 300 || (total && !counts.size)) return null;
    const by = new Map<string, number>();
    for (const [, month, id] of days) by.set(month, (by.get(month) ?? 0) + (counts.get(id) ?? 0));
    const months = [...by]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([month, n]) => ({ name: new Date(`${month}-15T12:00:00Z`).toLocaleDateString("en-US", { month: "long", timeZone: "UTC" }), n }));
    return { total, repos: me.public_repos, months };
  } catch {
    return null;
  }
}
