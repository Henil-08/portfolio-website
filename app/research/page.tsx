import type { Metadata } from "next";
import { Button, Paper } from "@/components/squared";
import { CiteTotal, PaperList, PatentList } from "@/components/site/Research";
import { getResearch } from "@/components/site/research-data";
import { profile } from "@/content/profile";

// Research (S08 in the book): papers newest first, the patents, and the citation count, live from
// OpenAlex. The page is rebuilt at most once a day, the same as the count's fetch cache; if OpenAlex
// can't be reached, the papers show without numbers.
export const revalidate = 86400;

export const metadata: Metadata = {
  title: "Research",
  description: "My papers and patents, with citation counts from OpenAlex.",
  alternates: { canonical: "/research" },
};

export default async function ResearchPage() {
  const { rows, total } = await getResearch();
  return (
    <Paper as="section" stock="card" className="site-sheet research">
      <div className="research-head">
        <div>
          <h1 className="site-h1" data-ledge="Research" data-spawn>
            Papers and patents
          </h1>
          <p className="site-lede">What I&apos;ve published, what&apos;s still under review, and my patents.</p>
        </div>
        <CiteTotal total={total} />
      </div>

      <h2 className="site-h2" data-ledge="Papers">
        Papers
      </h2>
      <PaperList rows={rows} />

      <h2 className="site-h2" data-ledge="Patents">
        Patents
      </h2>
      <PatentList />

      <div className="site-ctas research-cta">
        <Button href={`mailto:${profile.email}?subject=${encodeURIComponent("About your paper")}`}>Email me about a paper</Button>
      </div>
    </Paper>
  );
}
