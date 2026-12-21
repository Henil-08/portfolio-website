// Two faces for two states of a thing. Alegreya, a calligraphic book face that hits the paper like
// wood type at 900, for anything printed. Pixelify Sans for anything still digital: Tuck's voice,
// live states, numbers before they are pressed. Loaded once here (a font definitions file, per
// next/font) and exposed as CSS variables that tokens.css reads.
import { Alegreya, Pixelify_Sans } from "next/font/google";

export const printFont = Alegreya({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], variable: "--sq-font-print" });
export const pixelFont = Pixelify_Sans({ subsets: ["latin"], variable: "--sq-font-pixel" });

/** Both variable classes, for the element that carries `.sq`. */
export const fontVariables = `${printFont.variable} ${pixelFont.variable}`;
