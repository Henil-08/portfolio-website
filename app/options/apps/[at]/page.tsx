import { notFound } from "next/navigation";
import Dock from "../Dock";
import Keys from "../Keys";
import Pool from "../Pool";
import Word from "../Word";
import "../apps.css";

const ALL: Partial<Record<string, React.ComponentType>> = { a: Dock, b: Pool, c: Word, d: Keys };

export default async function Page({ params }: PageProps<"/options/apps/[at]">) {
  const One = ALL[(await params).at];
  if (!One) notFound();
  return <One />;
}
