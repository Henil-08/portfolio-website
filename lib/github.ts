// My GitHub, live: contributions in the last year (and the calendar of them), public repos, and
// when I last pushed. Public data only, no token: the contribution calendar is the public
// fragment GitHub serves for every profile, the rest is the REST API. Refreshed at most once a day
// through Next's fetch cache. If GitHub is down or changes its markup, this returns null and the
// hero leaves the strip out.
import "server-only";
import { profile } from "@/content/profile";

export type GitHubLive = {
  user: string;
  url: string;
  /** contributions in the last year, as GitHub counts them */
  total: number;
  publicRepos: number;
  /** ISO time of my latest push, and the repo it went to */
  lastPush: { at: string; repo: string } | null;
  /** one level (0 to 4) per day, oldest first, weeks of seven from Sunday */
  days: number[];
  /** ISO time this was fetched */
  checkedAt: string;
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
    const [cal, me, repos] = await Promise.all([
      get(`https://github.com/users/${user}/contributions`).then((r) => r.text()),
      get(`https://api.github.com/users/${user}`).then((r) => r.json() as Promise<{ public_repos: number; html_url: string }>),
      get(`https://api.github.com/users/${user}/repos?sort=pushed&per_page=1`).then((r) => r.json() as Promise<{ name: string; pushed_at: string }[]>),
    ]);
    const total = Number(cal.match(/([\d,]+)\s*contributions?\s*in the last year/)?.[1]?.replace(/,/g, ""));
    // cells come row by row (all Sundays, then all Mondays...); put them back in date order
    const cells = [...cal.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"[^>]*?data-level="(\d)"/g)].map((m) => ({ date: m[1], level: Number(m[2]) }));
    cells.sort((a, b) => a.date.localeCompare(b.date));
    if (!Number.isFinite(total) || cells.length < 300) return null;
    return {
      user,
      url: me.html_url,
      total,
      publicRepos: me.public_repos,
      lastPush: repos[0] ? { at: repos[0].pushed_at, repo: repos[0].name } : null,
      days: cells.map((c) => c.level),
      checkedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
