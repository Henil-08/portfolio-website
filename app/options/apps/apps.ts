import { tools } from "@/content/tools";

/** His icons again, big enough for these pages, cut to their edge. */
const file = (src: string) => src.match(/(\w+)\.\w+$/)![1];
export const apps = tools.map((t) => ({ name: t.name, id: file(t.src), src: `/options/icons/${file(t.src)}.webp` }));
/** How far each one leans until you point at it, in degrees. */
export const LEAN = [-3, 2, -1, 3, -2, 1, -3];
export const TITLE = "Apps I use every day";
