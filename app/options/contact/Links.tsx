"use client";

// What every contact option has: write, copy, and the three places I'm on.
import { useState } from "react";
import Logos from "@/components/home/Logos";
import { profile } from "@/content/profile";

/** Copies the address, and says so for two seconds. */
export function useCopy() {
  const [copied, setCopied] = useState(false);
  const copy = () =>
    navigator.clipboard.writeText(profile.email).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
      () => (location.href = `mailto:${profile.email}`),
    );
  return { copied, copy };
}

export default function Links({ copied, copy, write = true }: { copied: boolean; copy: () => void; write?: boolean }) {
  return (
    <div className="ct-links">
      {write ? (
        <a className="btn" href={`mailto:${profile.email}`}>
          Email me
        </a>
      ) : null}
      <button className="btn l ct-copy" type="button" onClick={copy} aria-live="polite">
        {copied ? "Copied" : "Copy my email"}
      </button>
      <Logos />
    </div>
  );
}

/** Where the two drops go while a main button is pointed at: inside it. */
export const inButton = (sy: number): [number, number, number][] | null => {
  const b = document.querySelector(".ct .btn:hover, .ct .btn:focus-visible")?.getBoundingClientRect();
  return b ? [32, 64].map((x) => [b.left + x, b.top + b.height / 2 + sy, 10]) : null;
};
