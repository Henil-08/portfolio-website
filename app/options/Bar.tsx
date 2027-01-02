"use client";
import { usePathname } from "next/navigation";

const SETS = [
  { label: "Apps", at: "apps", all: [["a", "Dock"], ["b", "Pool"], ["c", "Word"], ["d", "Keys"]] },
  { label: "Contact", at: "contact", all: [["e", "Address"], ["f", "Message"], ["g", "Two drops"], ["h", "Mirror"]] },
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
