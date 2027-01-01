// What I wrote and patented, each with a shape for the metal and what it's about in plain words.
// The words are our reading of each title: he should check them.
import "server-only";
import { BATTERY, BOLT, HOUSE, PAD, SEDAN, STEER, WAVE } from "@/components/metal/shapes";
import { papers, patents } from "@/content/publications";
import { citesFor, getCitations } from "@/lib/citations";

const MORE: Record<string, [shape: string, plain: string]> = {
  haee: [BOLT, "making RAG answer faster"],
  noise: [WAVE, "cutting out noise"],
  lane: [SEDAN, "cars that keep to their lane"],
  m5: [HOUSE, "smart homes"],
  atv: [BATTERY, "the low-voltage side of electric ATVs"],
  "cnn-sim": [PAD, "self-driving cars in a simulator"],
};

export type Thing = { id: string; shape: string; plain: string; title: string; where: string; cites: number | null; href?: string };

export async function getThings(): Promise<Thing[]> {
  const live = await getCitations();
  const mine: Thing[] = papers.map((p) => ({
    id: p.id,
    shape: MORE[p.id][0],
    plain: MORE[p.id][1],
    title: p.title,
    where: p.status === "Published" ? `${p.venueFull ?? p.venue}, ${p.date}` : `Under review at ${p.venue}, US patent pending`,
    cites: citesFor(live, p.doi),
    href: p.href ?? (p.doi ? `https://doi.org/${p.doi}` : undefined),
  }));
  const solar = patents[1];
  return [...mine, { id: "solar", shape: STEER, plain: "how a solar car steers", title: solar.title, where: `Patent in ${solar.office}, number ${solar.number}, ${solar.date}`, cites: null }];
}
