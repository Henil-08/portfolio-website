"use client";

// Brings the page to life once it's in the browser: the metal, the drops, the opening (scene.ts).
import { useEffect } from "react";
import "./home.css";
import "./opening.css";

/**
 * Runs before the first paint. The page is served in plain letters (.nometal) for browsers without
 * JavaScript; this takes that off, and hides the page for the opening (.pre) on a first visit only.
 * /?intro always plays it. If the metal never arrives, the plain page comes back.
 */
const FIRST = `(function(d,l){var c=d.classList,seen=1;c.remove("nometal");try{seen=localStorage.getItem("hg-opened")}catch(e){}
if((!seen&&!l.hash||/[?&]intro\\b/.test(l.search))&&!matchMedia("(prefers-reduced-motion: reduce)").matches){c.add("pre");history.scrollRestoration="manual"}
setTimeout(function(){if(!document.querySelector("canvas.metal")){c.remove("pre");c.add("nometal")}},9000)})(document.documentElement,location)`;

export default function Stage() {
  useEffect(() => {
    const stop = new AbortController();
    // arriving from another page of mine, the script below hasn't run
    document.documentElement.classList.remove("nometal");
    Promise.all([import("./scene"), import("@/components/story/Path"), import("@/components/research/Sentence"), import("@/components/apps/Dock"), import("@/components/contact/Mirror")])
      .then(([scene, { path }, { sentence }, { dock }, { mirror }]) => scene.start(stop.signal, [path, sentence, dock, mirror]))
      .catch((e) => {
        if (stop.signal.aborted) return;
        console.error(e);
        document.documentElement.classList.remove("pre", "dip");
        document.documentElement.classList.add("nometal");
      });
    return () => stop.abort();
  }, []);
  return <script dangerouslySetInnerHTML={{ __html: FIRST }} />;
}
