import type { Metadata } from "next";
import Mirror from "@/components/contact/Mirror";
import Dock from "@/components/apps/Dock";
import Ask from "@/components/home/Ask";
import GitHub from "@/components/home/GitHub";
import Hero from "@/components/home/Hero";
import Logos from "@/components/home/Logos";
import Loose from "@/components/site/Loose";
import Nav from "@/components/site/Nav";
import Stage from "@/components/home/Stage";
import Story from "@/components/home/Story";
import Schema from "@/components/site/Schema";
import Title, { type Named } from "@/components/site/Title";
import List from "@/components/projects/List";
import Path from "@/components/story/Path";
import Sentence from "@/components/research/Sentence";
import { getWorks } from "@/components/research/works";
import { profile } from "@/content/profile";
import { getGitHub } from "@/lib/github";
import { homeSchema } from "@/lib/schema";
import { CONTACT, places, PROJECTS } from "@/lib/places";

// In Quicksilver: my name, ask me (with my GitHub), one sentence about what I do, my story,
// my projects, my research, the apps I use and how to reach me.
// [data-metal] is what the liquid metal draws (components/metal). Rebuilt at most once a day, so the
// GitHub count keeps up.
export const revalidate = 86400;

/** The ones that say their name in the nav. */
const sections: Named[] = [
  { id: "experience", name: "Experience" },
  { id: "projects", name: "Projects" },
  { id: "research", name: "Research" },
  { id: "apps", name: "Apps" },
  { id: "contact", name: "Contact" },
];

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [github, works] = await Promise.all([getGitHub(), getWorks()]);
  return (
    <>
      <Stage />
      <Schema graph={homeSchema(works)} />
      <Nav />
      <Title sections={sections} />
      <main>
        <Hero />

        <section className="about" id="about">
          <div>
            <Ask places={places}>
              <h2>
                <Loose text={`${profile.role} at Waters`} />
              </h2>
              <p>
                {profile.location}. {profile.relocation}.
              </p>
            </Ask>
            <div className="me">
              <div className="cta">
                <a className="btn" href={PROJECTS}>
                  See my projects
                </a>
                <a className="btn l" href={CONTACT}>
                  Email me
                </a>
              </div>
              <Logos repos={github?.repos} />
            </div>
          </div>
          {github ? <GitHub total={github.total} months={github.months} /> : null}
        </section>

        <Story />

        <Path />

        <List />

        <Sentence works={works} />

        <Dock />

        <Mirror />
      </main>
    </>
  );
}
