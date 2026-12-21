import Book from "../tuck/mix/Book";
import { monthNow } from "@/components/squared/timeline-data";

// The Squared identity book: the system, live. The parts it shows are components/squared.
export default function SquaredPage() {
  return <Book now={monthNow()} />;
}
