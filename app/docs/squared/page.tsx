import Book from "./Book";
import { monthNow } from "@/components/squared/timeline-data";
import { getResearch } from "@/components/site/research-data";

// Rebuilt once a day so the timeline's "now" pin and the citation count keep up.
export const revalidate = 86400;

// The Squared identity book: the system, live. The parts it shows are components/squared.
export default async function SquaredPage() {
  return <Book now={monthNow()} research={await getResearch()} />;
}
