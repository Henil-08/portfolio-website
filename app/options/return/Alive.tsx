"use client";

// Brings a copy of the home page to life with the return key in Ask me (components/home/Stage.tsx without the opening).
import { useEffect } from "react";
import type { More } from "@/components/home/scene";
import { returnKey } from "@/components/metal/key";
import "@/components/home/home.css";
import "./return.css";

const NO_HOLES = new Float32Array(48);

/** The end of the field is mercury, and the key stands on it. */
const askKey: More = (M) => {
  const form = document.querySelector(".ask")!;
  const key = returnKey(M);
  return (dt, t) => {
    const b = form.querySelector(".key")!;
    const r = form.getBoundingClientRect();
    if (M.sheet || r.bottom < -40 || r.top > innerHeight + 40) return null;
    const left = b.getBoundingClientRect().left - 7;
    M.sheet = {
      x: 0,
      y: 0,
      r: -9999,
      box: [0, 0, 0, 0],
      pool: [(left + r.right) / 2, r.top + r.height / 2, (r.right - left) / 2, r.height / 2],
      holes: NO_HOLES,
      er: 0,
      t,
      emb: 0,
      dk: 1,
      key: key(b, dt),
      bar: null,
    };
    return null;
  };
};

export default function Alive() {
  useEffect(() => {
    const stop = new AbortController();
    document.documentElement.classList.remove("nometal");
    Promise.all([import("@/components/home/scene"), import("@/components/story/Path"), import("@/components/research/Sentence")]).then(([scene, { path }, { sentence }]) => scene.start(stop.signal, [path, sentence, askKey]));
    return () => stop.abort();
  }, []);
  return null;
}
