// Saves my citations from Google Scholar to content/scholar.json, which the site falls back on.
import { writeFileSync } from "node:fs";
import { profile } from "../content/profile.ts";
import { readScholar } from "../lib/scholar.ts";

const res = await fetch(`${profile.links.scholar}&pagesize=100`);
const now = res.ok ? readScholar(await res.text()) : null;
if (!now) throw new Error(`Scholar answered ${res.status} with something else than the profile. Nothing saved.`);
writeFileSync(new URL("../content/scholar.json", import.meta.url), `${JSON.stringify(now, null, 2)}\n`);
console.log(now);
