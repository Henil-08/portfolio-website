"use client";

// My GitHub at the fold of the hero, live (lib/github.ts, refreshed daily): contributions in the
// last year, public repos, how long since I last pushed, and the year's calendar drawn as squares on
// the squared paper. Today's square blinks. Numbers about me as a whole, never a project's result.
import { useEffect, useState } from "react";
import type { GitHubLive } from "@/lib/github";

function since(iso: string, now: number) {
  const h = Math.max(0, (now - Date.parse(iso)) / 36e5);
  if (h < 1) return { short: "now", long: "just now" };
  if (h < 24) return { short: `${Math.round(h)}h`, long: `${Math.round(h)} hours ago` };
  const d = Math.round(h / 24);
  return { short: `${d}d`, long: d === 1 ? "yesterday" : `${d} days ago` };
}

export default function GitHubStrip({ gh }: { gh: GitHubLive }) {
  // the server's clock first (so the markup matches), then the visitor's
  const [now, setNow] = useState(() => Date.parse(gh.checkedAt));
  useEffect(() => {
    const id = window.setTimeout(() => setNow(Date.now()), 0);
    return () => clearTimeout(id);
  }, []);
  const push = gh.lastPush ? since(gh.lastPush.at, now) : null;
  return (
    <div className="hero-gh">
      <p className="gh-kicker">On GitHub, live</p>
      <dl className="gh-nums">
        <div>
          <dt>contributions this year</dt>
          <dd>{gh.total.toLocaleString("en-US")}</dd>
        </div>
        <div>
          <dt>public repos</dt>
          <dd>{gh.publicRepos}</dd>
        </div>
        {push ? (
          <div title={`${gh.lastPush!.repo}, ${push.long}`}>
            <dt>since my last push</dt>
            <dd>{push.short}</dd>
          </div>
        ) : null}
      </dl>
      <div className="gh-cal" role="img" aria-label={`${gh.total} contributions in the last year`}>
        {gh.days.map((l, i) => (
          <i key={i} data-l={l} data-today={i === gh.days.length - 1 ? "" : undefined} />
        ))}
      </div>
      <a className="sq-btn sq-btn-plain hero-link" href={gh.url} target="_blank" rel="noopener noreferrer">
        <span>{gh.user} ↗</span>
      </a>
    </div>
  );
}
