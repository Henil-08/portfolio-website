// Each paper speaks in a typeface of its own. None is preloaded: a page without them never asks for them.
import { Alfa_Slab_One, Fredoka, Inter_Tight, Overpass, Racing_Sans_One, Saira_Stencil_One, Unbounded, Young_Serif } from "next/font/google";

const transit = Inter_Tight({ subsets: ["latin"], weight: "800", preload: false });
const jersey = Alfa_Slab_One({ subsets: ["latin"], weight: "400", preload: false });
const soft = Fredoka({ subsets: ["latin"], weight: "600", preload: false });
const highway = Overpass({ subsets: ["latin"], weight: "800", preload: false });
const race = Racing_Sans_One({ subsets: ["latin"], weight: "400", preload: false });
const warm = Young_Serif({ subsets: ["latin"], weight: "400", preload: false });
const stencil = Saira_Stencil_One({ subsets: ["latin"], weight: "400", preload: false });
const sun = Unbounded({ subsets: ["latin"], weight: "800", preload: false });

/** What each one is called on its box, and its typeface. */
export const ID: Record<string, { name: string; face: string }> = {
  haee: { name: "HAEE", face: transit.className },
  cricket: { name: "Cricket", face: jersey.className },
  noise: { name: "Noise", face: soft.className },
  lane: { name: "Lanes", face: highway.className },
  "cnn-sim": { name: "Simulator", face: race.className },
  m5: { name: "Smart home", face: warm.className },
  atv: { name: "Electric ATV", face: stencil.className },
  solar: { name: "Hands off", face: sun.className },
};
