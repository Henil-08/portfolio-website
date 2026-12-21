// The Research section's data, on the server: my papers from content/publications.ts, newest first,
// each with its live citation count from OpenAlex (lib/citations.ts). If OpenAlex can't be reached,
// every count is null and the total is null: the page shows the papers without numbers.
import "server-only";
import { papers } from "@/content/publications";
import { citesFor, getCitations } from "@/lib/citations";
import type { PaperRow, Research } from "./Research";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
/** "Dec 2023" as a month count, or -1 when there's no date (yet). */
const month = (d: string) => {
  const m = d.trim().toLowerCase().match(/^([a-z]{3})[a-z]*\s+(\d{4})$/);
  return m ? Number(m[2]) * 12 + MONTHS.indexOf(m[1]) : -1;
};

/** Under review first (it's the newest work and has no date), then by date, newest first. */
export const newestFirst = <T extends { status: string; date: string }>(list: T[]) =>
  [...list].sort((a, b) => Number(b.status === "Under review") - Number(a.status === "Under review") || month(b.date) - month(a.date));

export async function getResearch(): Promise<Research> {
  const c = await getCitations();
  const rows: PaperRow[] = newestFirst(papers).map((p) => ({ ...p, cites: citesFor(c, p.doi) }));
  return { rows, total: c ? c.total : null };
}
