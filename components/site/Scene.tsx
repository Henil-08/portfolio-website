"use client";

// A UI-state scene from components/squared/tuck/states.ts, drawn at a whole-number scale. On a site
// page the live Tuck is already loose, so by default the scene is drawn without him: just the props
// (the signpost, the torn sheet) and a ledge on the ground beside them, where he can stand.
import { Sprite, tuckState } from "@/components/squared";

export default function Scene({ state, figure = false, label }: { state: "lost" | "error"; figure?: boolean; label: string }) {
  const s = tuckState(state);
  return (
    <span className="scene">
      <Sprite steps={s.steps} props={s.props} over={s.over} figure={figure} scale={6} w={30} h={26} ox={4} oy={3} label={label} />
      {/* the ground line is cell row 20 (+3 offset) at 6px a cell; the props stand on its right half */}
      {figure ? null : <span className="scene-floor" data-ledge="the ground" data-spawn aria-hidden />}
    </span>
  );
}
