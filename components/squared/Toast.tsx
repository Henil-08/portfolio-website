"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";

export type ToastProps = {
  /** slides up from the bottom edge when true */
  open: boolean;
  children?: ReactNode;
  /** a specimen that sits in the flow instead of the bottom of the window */
  still?: boolean;
  className?: string;
};

/** A receipt slip with a torn top. Start the message with <b>One word.</b> in pixels. Announced politely. */
export function Toast({ open, children, still, className = "" }: ToastProps) {
  return (
    <div className={`sq-toast ${still ? "sq-toast-still" : ""} ${className}`} data-on={open ? "1" : undefined} role={still ? undefined : "status"} aria-live={still ? undefined : "polite"}>
      {open ? children : null}
    </div>
  );
}

/** [open, show]: show() opens the toast for `ms` (default 2.6s, the spec's). */
export function useToast(ms = 2600): [boolean, () => void] {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!at) return;
    const t = setTimeout(() => setAt(0), ms);
    return () => clearTimeout(t);
  }, [at, ms]);
  const show = useCallback(() => setAt(Date.now()), []);
  return [at > 0, show];
}
