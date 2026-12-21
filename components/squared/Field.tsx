"use client";

// One line on lined paper and a press button. While someone types, Tuck sits on the slip and
// thinks (he never answers; Henil does). Submitting opens mail to the real address, or calls
// onSubmit.
import { useEffect, useId, useRef, useState } from "react";
import { tuck } from "./tuck/control";

export type FieldProps = {
  label: string;
  placeholder?: string;
  /** the press button's label */
  action?: string;
  /** open the visitor's mail app with the text as the body */
  mailto?: { to: string; subject?: string };
  /** called with the trimmed text on submit (after mailto, if both) */
  onSubmit?: (text: string) => void;
  /** the note under the line: before typing, while typing, after sending */
  notes?: { idle?: string; typing?: string; sent?: string };
  /** Tuck thinks on the slip while you type. Default on. */
  think?: boolean;
  /** what he says when it's sent */
  sentLine?: string;
  /** name the slip as a ledge Tuck can stand on */
  ledge?: string;
  className?: string;
};

/** The ask / contact slip. */
export function Field({ label, placeholder, action = "Send", mailto, onSubmit, notes = {}, think = true, sentLine, ledge, className = "" }: FieldProps) {
  const id = useId();
  const [q, setQ] = useState("");
  const [sent, setSent] = useState(false);
  const box = useRef<HTMLFormElement>(null);
  const timer = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const onType = (v: string) => {
    setQ(v);
    setSent(false);
    if (!think) return;
    tuck.think(true, box.current);
    if (timer.current) clearTimeout(timer.current);
    timer.current = window.setTimeout(() => tuck.think(false), 1600);
  };
  return (
    <form
      ref={box}
      className={`sq-field ${className}`}
      data-ledge={ledge}
      onSubmit={(e) => {
        e.preventDefault();
        const text = q.trim();
        if (!text) return;
        setSent(true);
        if (think) tuck.think(false);
        if (sentLine) tuck.say(sentLine, 2200);
        if (mailto) window.location.href = `mailto:${mailto.to}?subject=${encodeURIComponent(mailto.subject ?? "")}&body=${encodeURIComponent(text)}`;
        onSubmit?.(text);
      }}
    >
      <label htmlFor={id}>{label}</label>
      <div className="sq-field-line">
        <input id={id} value={q} onChange={(e) => onType(e.target.value)} placeholder={placeholder} autoComplete="off" />
        <button type="submit" className="sq-btn sq-btn-press sq-field-go" disabled={!q.trim()}>
          <span>{action}</span>
        </button>
      </div>
      <p className="sq-field-note">
        {sent ? notes.sent : q ? notes.typing : notes.idle}
      </p>
    </form>
  );
}
