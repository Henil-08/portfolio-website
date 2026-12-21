import Book from "./Book";

export default function MixPage() {
  const d = new Date();
  return <Book now={d.getFullYear() * 12 + d.getMonth()} />;
}
