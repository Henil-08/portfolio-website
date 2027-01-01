"use client";
import { usePathname } from "next/navigation";

const SETS = [
  {
    label: "Title in the nav",
    at: "flow",
    all: [
      ["a", "Slide"],
      ["b", "Dock"],
      ["c", "Turn"],
      ["d", "Metal"],
    ],
  },
  {
    label: "Story",
    at: "experience",
    all: [
      ["l", "Words"],
    ],
  },
  {
    label: "Full timeline",
    at: "details",
    all: [
      ["m", "Down"],
      ["n", "Across"],
    ],
  },
];

/** For reviewing only. */
export default function Bar() {
  const [, , set, at] = usePathname().split("/");
  return (
    <div className="switch">
      {SETS.map((s) => (
        <div key={s.at}>
          <b>{s.label}</b>
          {s.all.map(([k, label]) => {
            const on = set === s.at && at === k;
            return (
              // a full load, so each option starts its own metal
              <a key={k} href={`/options/${s.at}/${k}`} title={label} aria-current={on ? "page" : undefined}>
                {k.toUpperCase()}
                {on ? ` ${label}` : ""}
              </a>
            );
          })}
        </div>
      ))}
    </div>
  );
}
