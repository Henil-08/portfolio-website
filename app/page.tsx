import type { Metadata } from "next";
import Ask from "@/components/home/Ask";
import Build from "@/components/home/Build";
import GitHub from "@/components/home/GitHub";
import Logos from "@/components/home/Logos";
import Loose from "@/components/home/Loose";
import Nav from "@/components/home/Nav";
import Stage from "@/components/home/Stage";
import List from "@/components/projects/List";
import { profile } from "@/content/profile";
import { getGitHub } from "@/lib/github";
import { CONTACT, places, PROJECTS } from "@/lib/places";

// In Quicksilver: my name, ask me (with my GitHub), one sentence about what I do, and my projects.
// [data-metal] is what the liquid metal draws (components/metal). Rebuilt at most once a day, so the
// GitHub count keeps up.
export const revalidate = 86400;

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const github = await getGitHub();
  return (
    <>
      <Stage />
      <Nav />
      <main>
        <section className="hero">
          <h1 id="name" data-metal={profile.name} data-word={profile.name} data-deep="">
            <span className="sr">{profile.name}</span>
          </h1>
          <p className="pitch">
            <span className="sr">{profile.oneLiner}</span>
            <span aria-hidden="true">
              I build <Build /> <br />
              that work in the real world.
            </span>
          </p>
        </section>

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

        <section className="story" id="story">
          <p className="sr">I build what&apos;s missing, fix what&apos;s broken, and ship what works.</p>
          <div className="pin" id="pin" aria-hidden="true">
            <div className="dark" id="dark" />
            <div className="metal-word" id="w1" data-metal="missing" data-deep="" />
            <div className="metal-word" id="w2" data-metal="broken" data-set="4,5,0,4,5,4" />
            <div className="metal-word" id="w3" data-metal="works" data-set="5" />
            <div className="plans" id="plans" />
            <div className="live" id="live" />
          </div>
        </section>

        <List />
      </main>
    </>
  );
}
