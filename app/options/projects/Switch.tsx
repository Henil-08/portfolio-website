"use client";
import { usePathname } from "next/navigation";

export default function Switch() {
  const at = usePathname();
  return (
    <div className="switch">
      {[["a", "A, Names"], ["b", "B, Results"], ["c", "C, Terminal"]].map(([k, label]) => (
        // a full load, so each option starts its own metal
        <a key={k} href={`/options/projects/${k}`} aria-current={at.endsWith(`/${k}`) ? "page" : undefined}>
          {label}
        </a>
      ))}
    </div>
  );
}
