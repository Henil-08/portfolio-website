import type { Metadata } from "next";
import { monthNow } from "@/components/squared/timeline-data";
import Hero from "@/components/site/Hero";
import Loader from "@/components/site/Loader";
import { LOADER_SCRIPT } from "@/components/site/loader-script";
import Story from "@/components/site/Story";
import Intro from "@/components/site/Intro";
import Tools from "@/components/site/Tools";
import Projects from "@/components/site/Projects";
import Experience from "@/components/site/Experience";
import ResearchSection from "@/components/site/ResearchSection";
import Contact from "@/components/site/Contact";
import { linksFrom } from "@/components/site/nav";
import { getResearch } from "@/components/site/research-data";
import { getGitHub } from "@/lib/github";

// The whole site, one page (S01 to S05 in the book): who I am, then projects, experience, research
// and contact, each a sheet on the desk with its own anchor. Every section has a skim layer a
// visitor in a hurry can read in seconds, and opens its depth in place. Rebuilt at most once a day,
// so the citation counts (OpenAlex), my GitHub and the timeline's "now" keep up.
export const revalidate = 86400;

export const metadata: Metadata = { alternates: { canonical: "/" } };

const links = linksFrom("");

export default async function Home() {
  const [research, github] = await Promise.all([getResearch(), getGitHub()]);
  return (
    <div className="home">
      <Loader />
      <script dangerouslySetInnerHTML={{ __html: LOADER_SCRIPT }} />
      <Hero id="top" links={links} github={github} />
      <Story id="story" />
      <Intro id="about" />
      <Tools />
      <Projects id="projects" deepLinks next={{ href: links.experience, label: "Next: Experience" }} />
      <Experience id="experience" now={monthNow()} next={{ href: links.research, label: "Next: Research" }} />
      <ResearchSection id="research" research={research} next={{ href: links.contact, label: "Next: Contact" }} />
      <Contact id="contact" top={links.top} />
    </div>
  );
}
