import { rig, twoDrops } from "@/components/metal/rig";
import { objects } from "@/components/research/objects";

/** The metal for D, F and G: a shape on every [data-shape] in `.pointed`, and the two drops on the ground
 *  beside the one you point at. */
export const pointed = (and?: Parameters<typeof rig>[0]) =>
  rig((M) => {
    const box = document.querySelector(".pointed")!;
    const stand = objects(M, [...box.querySelectorAll<HTMLElement>("[data-shape]")], (el, on) => parseFloat(getComputedStyle(el).fontSize) * (on ? 1.14 : 1));
    const drops = twoDrops(M, 1.2);
    const more = and?.(M);
    return (dt, t) => {
      stand(dt);
      more?.(dt, t);
      const i = box.querySelector("[data-on] [data-shape]")!;
      const r = i.getBoundingClientRect();
      const on = box.getBoundingClientRect();
      const em = parseFloat(getComputedStyle(i).fontSize);
      const k = Math.max(0.55, Math.min(1, em / 170));
      drops([[r.right + 20 * k, r.bottom - 9 * k + M.sy, 9 * k], [r.right + 50 * k, r.bottom - 6 * k + M.sy, 6 * k]], dt, [on.left, on.top + M.sy]);
    };
  });
