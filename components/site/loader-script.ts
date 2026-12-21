// Runs inline, right after the loader's markup and before first paint: hides the loader when this
// visit has already seen it or the reader asked for reduced motion. Kept out of Loader.tsx so the
// server page can import the string itself, not a client reference to it.
export const LOADER_KEY = "sq-loaded";

export const LOADER_SCRIPT = `(function(){try{if(sessionStorage.getItem("${LOADER_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)document.getElementById("ld").setAttribute("data-skip","")}catch(e){}})()`;
