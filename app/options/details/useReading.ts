import { useEffect, useState } from "react";

/** Which of these you're reading, by id. Near the end of the page the last ones get their turn too. */
export function useReading(ids: string[], line: number) {
  const [at, setAt] = useState(ids[0]);
  useEffect(() => {
    const see = () => {
      const H = innerHeight;
      const left = document.documentElement.scrollHeight - H - scrollY;
      const y = H * line + Math.max(0, H * (1 - line) * (1 - left / (H * 0.5)));
      setAt(ids.findLast((id) => document.getElementById(id)!.getBoundingClientRect().top < y) ?? ids[0]);
    };
    see();
    addEventListener("scroll", see, { passive: true });
    addEventListener("resize", see);
    return () => {
      removeEventListener("scroll", see);
      removeEventListener("resize", see);
    };
  }, [ids, line]);
  return at;
}
