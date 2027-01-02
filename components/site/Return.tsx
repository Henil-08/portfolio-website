"use client";

// The return key from the opening, as a form's send button. Only for sending something: links and everything else
// stay a .btn. Return on the keyboard pushes it down, and letting go sends. In a textarea that's ⌘ or Ctrl with
// return, unless the textarea says enterKeyHint="send". components/metal/key.ts draws it.
import { useEffect, useRef } from "react";
import { RETURN } from "@/components/metal/key";
import "./return.css";

export default function Return({ children, busy = false }: { children: React.ReactNode; busy?: boolean }) {
  const key = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const b = key.current!;
    const form = b.form!;
    const stop = new AbortController();
    const { signal } = stop;
    let timer = 0;
    const down = (on: boolean) => b.toggleAttribute("data-down", on);
    const send = () => {
      clearTimeout(timer);
      down(false);
      form.requestSubmit(b);
    };
    form.addEventListener(
      "keydown",
      (e) => {
        const at = e.target as HTMLElement;
        if (e.key !== "Enter" || e.isComposing || (at !== b && at.closest("button, a"))) return;
        if (at.tagName === "TEXTAREA" && (e.shiftKey || !(e.metaKey || e.ctrlKey || at.enterKeyHint === "send"))) return;
        e.preventDefault();
        e.stopPropagation();
        if (e.repeat || b.hasAttribute("data-down")) return;
        down(true);
        // a Mac doesn't say when a key is let go while ⌘ is held
        timer = window.setTimeout(send, 320);
      },
      { signal },
    );
    form.addEventListener(
      "keyup",
      (e) => {
        if (e.key !== "Enter" || !b.hasAttribute("data-down")) return;
        clearTimeout(timer);
        timer = window.setTimeout(send, 70);
      },
      { signal },
    );
    b.addEventListener("pointerdown", () => down(true), { signal });
    for (const e of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(e, () => down(false), { signal });
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, []);
  return (
    <button ref={key} className="key" type="submit" aria-disabled={busy || undefined}>
      {children}
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d={RETURN} />
      </svg>
    </button>
  );
}
