import { notFound } from "next/navigation";
import { projects } from "@/content/projects";
import Poster from "../../Poster";
import Read from "../../Read";
import Single from "../../Single";

const PAGES = { "1": Read, "2": Poster, "3": Single };

export default async function Page({ params }: PageProps<"/options/projects/p/[v]/[slug]">) {
  const { v, slug } = await params;
  const found = projects.find((q) => q.slug === slug);
  const View = PAGES[v as keyof typeof PAGES];
  if (!found || !View) notFound();
  // the screenshot of another design (9 of 10 caught) stays out next to 10/10, as in rig.ts
  return <View p={{ ...found, shots: found.shots?.filter((s) => !s.src.includes("mutants")) }} />;
}
