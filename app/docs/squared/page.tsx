import Book from "./Book";
import { monthNow } from "@/components/squared/timeline-data";

// Rebuilt once a day so the timeline's "now" pin keeps up with the calendar.
export const revalidate = 86400;

// The Squared identity book: the system, live. The parts it shows are components/squared.
export default function SquaredPage() {
  return <Book now={monthNow()} />;
}
