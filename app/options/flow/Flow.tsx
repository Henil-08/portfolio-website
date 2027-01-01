"use client";

// The title in the nav, in the real flow of the page: my name, the sentence that ends on "works.",
// Projects, then Experience. All of it runs on the home page's own scene. It opens at "works.".
import { useEffect } from "react";
import "@/components/home/home.css";
import Hero from "@/components/home/Hero";
import { start } from "@/components/home/scene";
import Story from "@/components/home/Story";
import List from "@/components/projects/List";
import Words, { wordsStep } from "../story/Words";
import MetalTitle, { titleStep } from "./MetalTitle";
import SectionTitle, { type Named } from "./SectionTitle";

const sections: Named[] = [
  { id: "projects", name: "Projects" },
  { id: "experience", name: "Experience" },
];

export default function Flow({ v }: { v: "a" | "b" | "c" | "d" }) {
  useEffect(() => {
    const stop = new AbortController();
    const root = document.documentElement;
    root.classList.remove("nometal");
    history.scrollRestoration = "manual";
    const story = document.getElementById("story")!;
    scrollTo({ top: story.offsetTop + (story.offsetHeight - innerHeight) * 0.92, behavior: "instant" });
    start(stop.signal, (M) => {
      const tale = wordsStep(M);
      const title = v === "d" ? titleStep(M) : null;
      const list = document.getElementById("projects")!;
      return (dt) => {
        const homes = tale(dt);
        title?.(dt);
        const H = innerHeight;
        if (list.getBoundingClientRect().bottom < H * 0.45) return homes;
        if (list.getBoundingClientRect().top < H * 0.5 || story.getBoundingClientRect().bottom > H * 0.5) return null;
        // between the two: already on their way to the open project
        const r = list.querySelector("[data-on]")!.getBoundingClientRect();
        return [0, 1].map((i) => [r.left - 46 + i * 26, r.top + r.height / 2 + M.sy, innerWidth > 820 ? 7 : 0]);
      };
    });
    return () => {
      stop.abort();
      root.classList.remove("mt-on");
    };
  }, [v]);
  return (
    <>
      {v === "d" ? <MetalTitle /> : <SectionTitle v={v} sections={sections} />}
      <Hero />
      <div id="well" hidden />
      <Story />
      {v === "b" ? <div className="flow-gap" id="gap-projects" /> : null}
      <List />
      {v === "b" ? <div className="flow-gap" id="gap-experience" /> : null}
      <Words />
    </>
  );
}
