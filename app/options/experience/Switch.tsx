"use client";
import { usePathname } from "next/navigation";

const ALL = [
  ["a", "Names"],
  ["b", "Line"],
  ["c", "Wide"],
  ["d", "Results"],
  ["e", "Years"],
];

/** For reviewing only. */
export default function Switch() {
  const at = usePathname().split("/")[3];
  return (
    <div className="switch">
      {ALL.map(([k, label]) => (
        // a full load, so each option starts its own metal
        <a key={k} href={`/options/experience/${k}`} aria-current={at === k ? "page" : undefined}>
          {k.toUpperCase()}
          <span>, {label}</span>
        </a>
      ))}
    </div>
  );
}
