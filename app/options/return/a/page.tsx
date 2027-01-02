import Ask from "@/components/home/Ask";
import GitHub from "@/components/home/GitHub";
import Hero from "@/components/home/Hero";
import Logos from "@/components/home/Logos";
import Story from "@/components/home/Story";
import List from "@/components/projects/List";
import Sentence from "@/components/research/Sentence";
import { getWorks } from "@/components/research/works";
import Loose from "@/components/site/Loose";
import Return from "@/components/site/Return";
import Path from "@/components/story/Path";
import { profile } from "@/content/profile";
import { getGitHub } from "@/lib/github";
import { CONTACT, places, PROJECTS } from "@/lib/places";
import Alive from "../Alive";

/** The home page as it is, with the return key in Ask me. */
export default async function Page() {
  const [github, works] = await Promise.all([getGitHub(), getWorks()]);
  return (
    <>
      <Alive />
      <Hero />
      <section className="about" id="about">
        <div>
          <Ask places={places} send={<Return>Ask</Return>}>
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
    </>
  );
}
