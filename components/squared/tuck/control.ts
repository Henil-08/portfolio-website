"use client";

// How the page talks to Tuck, and how Tuck talks back. There is only ever one Tuck on a page, so
// commands go over a window event and anything can drive him without a ref: a button, a form, the
// timeline. He answers with a log line per thing he does, and a position feed.
import { useEffect, useState, useSyncExternalStore } from "react";

export type TuckAct = "wave" | "read" | "sleep" | "celebrate" | "yawn" | "knock";

export type TuckCommand =
  | { type: "call"; el?: Element | null }
  | { type: "goto"; el: Element; x: number; then?: "wave" | "knock" | "look"; done?: () => void }
  | { type: "fetch"; item: HTMLElement; slot: HTMLElement; ledge: Element; done?: () => void }
  | { type: "act"; name: TuckAct }
  | { type: "think"; on: boolean; el?: Element | null }
  | { type: "say"; text: string; ms?: number }
  | { type: "tour"; el: Element; stops: { x: number; text: string }[]; done?: () => void };

export const TUCK_CMD = "sq:tuck";
export const TUCK_LOG = "sq:tuck-log";

/** Low level: send Tuck one command. Prefer the `tuck` controls. */
export const tellTuck = (cmd: TuckCommand) => {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent<TuckCommand>(TUCK_CMD, { detail: cmd }));
};

/** What Tuck can be asked to do. Every one of these also has to work as a plain button without him. */
export type TuckControls = {
  /** drop in from the top of the window, onto `el`'s ledge if given, else somewhere clear */
  call: (el?: Element | null) => void;
  wave: () => void;
  /** walk to the end of what he's standing on and sit down with a book */
  read: () => void;
  /** yawn, then sleep until the pointer comes near */
  nap: () => void;
  cheer: () => void;
  knock: () => void;
  /** pick up `item` (standing on `ledge`), carry it to `slot`, press it in. `done` when filed. */
  carry: (item: HTMLElement, slot: HTMLElement, ledge: Element, done?: () => void) => void;
  /** walk the length of `el` (a ledge), saying each stop's text as he passes its x (document px) */
  tour: (el: Element, stops: { x: number; text: string }[], done?: () => void) => void;
  /** walk to x (document px) on `el`'s ledge, then do `then` */
  goto: (el: Element, x: number, then?: "wave" | "knock" | "look", done?: () => void) => void;
  /** sit and think on (or near) `el` while someone types; `on: false` stops */
  think: (on: boolean, el?: Element | null) => void;
  /** a few words in his speech slip */
  say: (text: string, ms?: number) => void;
};

export const tuck: TuckControls = {
  call: (el) => tellTuck({ type: "call", el }),
  wave: () => tellTuck({ type: "act", name: "wave" }),
  read: () => tellTuck({ type: "act", name: "read" }),
  nap: () => tellTuck({ type: "act", name: "sleep" }),
  cheer: () => tellTuck({ type: "act", name: "celebrate" }),
  knock: () => tellTuck({ type: "act", name: "knock" }),
  carry: (item, slot, ledge, done) => tellTuck({ type: "fetch", item, slot, ledge, done }),
  tour: (el, stops, done) => tellTuck({ type: "tour", el, stops, done }),
  goto: (el, x, then, done) => tellTuck({ type: "goto", el, x, then, done }),
  think: (on, el) => tellTuck({ type: "think", on, el }),
  say: (text, ms) => tellTuck({ type: "say", text, ms }),
};

/** The controls, for components. Stable across renders. */
export const useTuck = (): TuckControls => tuck;

/* ------------------------------------------------------------ log */

/** Write a line to Tuck's log (what the receipt roll shows). */
export const logTuck = (text: string) => {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent<string>(TUCK_LOG, { detail: text }));
};

/** Every log line as it happens. Returns an unsubscribe. */
export const onTuckLog = (fn: (line: string) => void) => {
  const h = (e: Event) => fn((e as CustomEvent<string>).detail);
  window.addEventListener(TUCK_LOG, h);
  return () => window.removeEventListener(TUCK_LOG, h);
};

/** The last `n` log lines, newest first. */
export function useTuckLog(n = 4, first = "Waiting for Tuck.") {
  const [lines, setLines] = useState<string[]>([first]);
  useEffect(() => onTuckLog((l) => setLines((ls) => [l, ...ls].slice(0, n))), [n]);
  return lines;
}

/* ------------------------------------------------------------ position */

export type TuckPosition = {
  /** feet, in document px */
  x: number;
  y: number;
  /** feet, in viewport px */
  clientX: number;
  clientY: number;
  /** what he's doing: walk, sit, fall, carried, sleep... */
  mode: string;
  dir: 1 | -1;
  /** what he's standing on: a ledge's data-ledge name, "floor", or null in the air */
  on: string | null;
  visible: boolean;
};

let pos: TuckPosition | null = null;
const subs = new Set<() => void>();

/** Engine side: publish a new position. */
export const publishTuckPosition = (p: TuckPosition | null) => {
  pos = p;
  subs.forEach((f) => f());
};

/** Subscribe to position changes (called at most once a frame). Returns an unsubscribe. */
export const subscribeTuckPosition = (fn: () => void) => {
  subs.add(fn);
  return () => {
    subs.delete(fn);
  };
};
export const getTuckPosition = () => pos;

/** Where Tuck is, re-rendering when he moves. Null until he arrives. */
export const useTuckPosition = () => useSyncExternalStore(subscribeTuckPosition, getTuckPosition, () => null);
