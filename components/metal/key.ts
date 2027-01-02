// The return key, in metal: pale and frosted, with a thread of mercury for a rim. It only shows on a sheet, so
// whoever draws it gives it mercury to stand on (Sheet.pool).
import type { Metal, Sheet } from "./engine";

export const RETURN = "M20 5v6a3 3 0 0 1-3 3H4.5M9 9l-5 5 5 5";

/** Follows a <Return> on the page: where it is, how far it's pushed, and whether it's pointed at. */
export function returnKey(M: Metal) {
  let press = 0;
  let pressing = 0;
  let glow = 0;
  let was = false;
  return (b: Element | null | undefined, dt: number): Sheet["key"] => {
    const r = b?.getBoundingClientRect();
    if (!b || !r?.width) {
      press = pressing = glow = 0;
      was = false;
      return null;
    }
    const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
    const down = b.matches("[data-down], [aria-disabled=true]");
    if (down && !was && !M.still) M.hit(x, y, 110, 0.7);
    was = down;
    const step = Math.min(dt, 0.02);
    pressing += ((+down - press) * 520 - pressing * 24) * step;
    press = M.still ? +down : press + pressing * step;
    glow += (+b.matches(":hover") - glow) * (1 - Math.exp(-dt * 10));
    return { x, y, w: (r.width / 2) * (1 + 0.02 * glow), h: (r.height / 2) * (1 + 0.03 * glow), press: Math.max(0, press), hover: glow };
  };
}
