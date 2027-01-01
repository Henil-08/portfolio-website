"use client";
import { usePathname } from "next/navigation";

const LISTS = [
  ["h", "Pictures"],
  ["i", "One"],
  ["j", "Names"],
  ["k", "Logos"],
  ["l", "Strips"],
  ["m", "List"],
];
const PAGES = [
  ["1", "Read"],
  ["2", "Poster"],
  ["3", "One screen"],
];

/** For reviewing only: the six lists, or on a project's page, its three layouts. */
export default function Switch() {
  const parts = usePathname().split("/");
  const page = parts[3] === "p";
  return (
    <div className="switch">
      {(page ? PAGES : LISTS).map(([k, label]) => (
        // a full load, so each option starts its own metal
        <a
          key={k}
          href={page ? `/options/projects/p/${k}/${parts[5]}` : `/options/projects/${k}`}
          aria-current={(page ? parts[4] : parts[3]) === k ? "page" : undefined}
        >
          {page ? `Page ${k}` : k.toUpperCase()}
          <span>, {label}</span>
        </a>
      ))}
    </div>
  );
}
