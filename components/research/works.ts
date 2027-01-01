// What I wrote and patented, ready to show: content/publications.ts with each one's shape in metal and
// its live citations. A paper and a patent for the same work are one entry.
import "server-only";
import { BATTERY, BOLT, HOUSE, PAD, SEDAN, STEER, WAVE } from "@/components/metal/shapes";
import { papers, patents } from "@/content/publications";
import { citesFor, getCitations } from "@/lib/citations";

const SHAPE: Record<string, string> = { haee: BOLT, noise: WAVE, lane: SEDAN, m5: HOUSE, atv: BATTERY, "cnn-sim": PAD };

export type Work = {
  id: string;
  shape: string;
  plain: string;
  about: string;
  title: string;
  where: string;
  /** Who I wrote it with. */
  others: string[];
  cites: number | null;
  href?: string;
};

/** The patent is always the last one: the sentence on the home page ends with it. */
export async function getWorks(): Promise<Work[]> {
  const live = await getCitations();
  const solar = patents[1];
  return [
    ...papers.map((p) => ({
      id: p.id,
      shape: SHAPE[p.id],
      plain: p.plain,
      about: p.about,
      title: p.title,
      where: p.status === "Published" ? `${p.venueFull ?? p.venue}, ${p.date}` : `Under review at ${p.venue}, US patent pending`,
      others: (p.authors ?? []).filter((a) => a !== "Henil Gajjar"),
      cites: citesFor(live, p.doi),
      href: p.href ?? (p.doi ? `https://doi.org/${p.doi}` : undefined),
    })),
    { id: "solar", shape: STEER, plain: solar.plain!, about: solar.about!, title: solar.title, where: `Patent in ${solar.office}, number ${solar.number}, ${solar.date}`, others: [], cites: null },
  ];
}
