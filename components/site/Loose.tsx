"use client";

import { anySetting, settingsFor } from "@/lib/loose";

/** A headline in loose letters. A letter glides to a new shape (.v in globals.css) when the pointer crosses it. Screen readers get the plain text. */
export default function Loose({ text }: { text: string }) {
  const settings = settingsFor(text);
  const words = text.split(" ").map((word, i, all) => ({ word, from: all.slice(0, i).join(" ").length + (i ? 1 : 0) }));
  return (
    <>
      <span className="sr">{text}</span>
      <span aria-hidden="true">
        {words.map(({ word, from }) => (
          <span key={from}>
            {from ? " " : ""}
            <span className="v">
              {[...word].map((c, i) => (
                <span key={i} style={{ fontVariationSettings: settings[from + i] }} onPointerEnter={change}>
                  {c}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </>
  );
}

// not for a finger: on a phone a wider letter can push its word to the next line
const change = (e: React.PointerEvent<HTMLElement>) => {
  if (e.pointerType !== "touch" && !matchMedia("(prefers-reduced-motion: reduce)").matches) e.currentTarget.style.fontVariationSettings = anySetting();
};
