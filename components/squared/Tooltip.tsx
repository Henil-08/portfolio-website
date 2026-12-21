"use client";

import { useId, type ReactNode } from "react";

/** A small sticker note, taped above the term. Opens on hover and keyboard focus. */
export function Tooltip({ term, children }: { term: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <span className="sq-tip" tabIndex={0} aria-describedby={id}>
      {term}
      <span className="sq-tip-note" role="tooltip" id={id}>
        {children}
      </span>
    </span>
  );
}
