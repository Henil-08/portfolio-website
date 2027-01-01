import { profile } from "@/content/profile";
import Build from "./Build";

/** The first screen: my name in metal, and what I build. */
export default function Hero() {
  return (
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
  );
}
