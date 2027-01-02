// What I wrote and patented, ready to show: content/publications.ts with each one's shape in metal and
// its live citations. A paper and a patent for the same work are one entry.
import "server-only";
import { BAT, BATTERY, BOLT, HOUSE, PAD, SEDAN, STEER, WAVE } from "@/components/metal/shapes";
import { type Field, papers, patents } from "@/content/publications";
import { getCitations } from "@/lib/citations";
import { titleKey } from "@/lib/scholar";

const SHAPE: Record<string, string> = { haee: BOLT, cricket: BAT, noise: WAVE, lane: SEDAN, m5: HOUSE, atv: BATTERY, "cnn-sim": PAD };

export type Work = {
  id: string;
  field: Field;
  shape: string;
  plain: string;
  about: string;
  title: string;
  where: string;
  /** Who I wrote it with. */
  others: string[];
  /** What to say about its patent, if it has one. */
  patent?: string;
  cites: number | null;
  href?: string;
};

/** The patent is always the last one: the sentence on the home page ends with it. */
export async function getWorks(): Promise<Work[]> {
  const live = await getCitations();
  const [haee, solar] = patents;
  return [
    ...papers.map((p) => ({
      id: p.id,
      field: p.field,
      shape: SHAPE[p.id],
      plain: p.plain,
      about: p.about,
      title: p.title,
      where: p.status === "Published" ? `${p.venueFull ?? p.venue}, ${p.date}` : `${p.status === "Submitted" ? "Submitted to" : "Under review at"} ${p.venue}`,
      others: (p.authors ?? []).filter((a) => a !== "Henil Gajjar"),
      patent: p.title === haee.title ? haee.says : undefined,
      cites: live.papers[titleKey(p.title)] ?? null,
      href: p.href ?? (p.doi ? `https://doi.org/${p.doi}` : undefined),
    })),
    { id: "solar", field: solar.field, shape: STEER, plain: solar.plain!, about: solar.about!, title: solar.title, where: `Number ${solar.number}, ${solar.date}`, others: [], patent: solar.says, cites: null },
  ];
}
