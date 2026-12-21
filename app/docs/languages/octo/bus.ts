// The page talks to the live Mox through this one object. No React state: it is read every frame.
import type { Mood } from "./mox";

export type Cmd = "ink" | "jar" | "camo" | "sleep" | "wake" | `mood:${Mood}`;

export const stage = {
  write: { on: false, x: 0, y: 0 },
  hold: -1,
  cmds: [] as Cmd[],
  say: null as null | ((text: string, ms?: number) => void),
};

export const send = (c: Cmd) => {
  stage.cmds.push(c);
};
