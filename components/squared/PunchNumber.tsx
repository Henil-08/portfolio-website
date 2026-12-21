"use client";

// Numbers before and after they're true. A number shows up in the 3 × 5 pixel face; once it is on
// screen and checked, its cells drop out of the paper like punched chads and the printed figure
// (Alegreya 900) is underneath. Under reduced motion it arrives printed.
import { useEffect, useRef, useState } from "react";
import { pixelText } from "./grid";

const hash = (n: number) => {
  let t = (n + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export type PixelNumberProps = {
  /** digits and % / . + < s h K → only (the pixel face's glyphs) */
  value: string;
  /** px per pixel cell, a whole number */
  cell?: number;
  /** cells fall out like chads (each with its own delay, drift and spin) */
  punched?: boolean;
  className?: string;
};

/** A number in the 3 × 5 pixel face. Colour is `currentColor`. */
export function PixelNumber({ value, cell = 5, punched = false, className = "" }: PixelNumberProps) {
  const t = pixelText(value);
  const c = Math.max(1, Math.round(cell));
  return (
    <span className={`sq-pxnum ${className}`} data-punched={punched ? "1" : undefined} style={{ width: t.w * c, height: t.h * c, ["--c" as string]: `${c}px` }} aria-label={value} role="img">
      {t.cells.map((p, i) => (
        <span
          key={i}
          className="sq-px"
          style={{
            ["--x" as string]: p.x,
            ["--y" as string]: p.y,
            ["--d" as string]: `${Math.round(hash(i * 7 + value.length) * 260)}ms`,
            ["--dx" as string]: `${Math.round((hash(i * 13) - 0.5) * 40)}px`,
            ["--r" as string]: `${Math.round((hash(i * 31) - 0.5) * 140)}deg`,
          }}
        />
      ))}
    </span>
  );
}

export type PunchNumberProps = {
  value: string;
  /** px per pixel cell; the printed figure's size is set by CSS on `.sq-punch-ink` */
  cell?: number;
  className?: string;
  /** ms after it's fully on screen before it punches. Default 450. */
  delay?: number;
};

/** Pixels until it's been seen, then printed: the chads drop out and the ink goes down. */
export function PunchNumber({ value, cell = 5, className = "", delay = 450 }: PunchNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [printed, setPrinted] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio > 0.9) {
          timer = window.setTimeout(() => setPrinted(true), delay);
          io.disconnect();
        }
      },
      { threshold: [0, 0.9, 1] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, [delay]);
  return (
    <span ref={ref} className={`sq-punch ${className}`} data-printed={printed ? "1" : undefined}>
      <PixelNumber value={value} cell={cell} punched={printed} className="sq-punch-px" />
      <span className="sq-punch-ink" aria-hidden>
        {value}
      </span>
    </span>
  );
}
