// My citations, straight from my Google Scholar profile, at most once a day through Next's fetch cache.
// Scholar sometimes turns servers away: then the page shows the last ones saved, content/scholar.json
// (node scripts/scholar.mjs saves them again). Only the numbers go on the page, never where they're from.
import "server-only";
import { profile } from "@/content/profile";
import saved from "@/content/scholar.json";
import { type Citations, readScholar } from "./scholar";

export async function getCitations(): Promise<Citations> {
  try {
    const res = await fetch(`${profile.links.scholar}&pagesize=100`, { next: { revalidate: 60 * 60 * 24, tags: ["citations"] }, signal: AbortSignal.timeout(8000) });
    const live = res.ok ? readScholar(await res.text()) : null;
    if (live) return live;
  } catch {}
  return { ...saved, years: saved.years as Citations["years"] };
}
