"use client";

// Route B for the interface (docs/BRAND.md 2026-12-20, /docs/brand/evolve): `?ui=b` turns it on,
// `?ui=current` back off, remembered in this browser under `hg-ui` like the look switches
// (components/world/look.ts). The head script in app/layout.tsx sets <html data-ui="b"> before the
// first paint, so the CSS half (globals.css, `html[data-ui=b]`) is right from the first frame;
// components read it through `useUiB`, which is false on the server and in the first client
// render (no hydration mismatch) and true from the next one.
//
// What B changes:
//  - Motion: four primitives instead of ten. Draw (panels), Wipe (bars and rows), Rise (every
//    text: titles, codes and labels fade up 6 px, no scrambled glyphs) and Count (figures). The
//    stepped flicker, the scan line and the overshooting pop are gone; nothing moves in steps.
//  - Codes: the place codes (Z05, P03 ...) leave the headers a visitor reads; HG-08 stays as the
//    one part number. The codes stay in the data and on the map grid, where they help.
import { useSyncExternalStore } from "react";

/** Runs in <head> before the first paint: reads ?ui and the kept choice, sets html[data-ui]. */
export const UI_B_SCRIPT = `(function(){try{var q=new URLSearchParams(location.search).get("ui");if(q==="b"||q==="current"){localStorage.setItem("hg-ui",q)}var v=q||localStorage.getItem("hg-ui");if(v==="b")document.documentElement.dataset.ui="b"}catch(e){}})();`;

const subscribe = () => () => {};
const read = () => document.documentElement.dataset.ui === "b";

/** Route B's interface is on (`?ui=b`). False on the server and while hydrating. */
export function useUiB() {
  return useSyncExternalStore(subscribe, read, () => false);
}
