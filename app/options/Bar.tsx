"use client";
import { usePathname } from "next/navigation";

const SETS = [
  {
    label: "Title",
    at: "titles",
    all: [
      ["1", "Top"],
      ["2", "Side"],
      ["3", "Nav"],
      ["4", "Corner"],
      ["5", "Metal"],
    ],
  },
  {
    label: "Timeline",
    at: "experience",
    all: [
      ["b", "Line"],
      ["f", "Two lines"],
      ["g", "Down"],
      ["h", "Glass"],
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
