import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Lockup } from "@/components/brand/mark";
import { profile } from "@/content/profile";
import { BASE } from "./engine";

export const WRAP = "mx-auto w-full max-w-[1280px] px-5 md:px-10";

/** cell opacity from a weight, rounded so server and client render the same string */
export const ink = (w: number) => Math.round((0.07 + 0.93 * Math.min(1, Math.max(0, w))) * 1000) / 1000;

/** One attention cell: ink at its weight, orange when it is the best match. */
export function Cell({ w, best, className = "", style }: { w: number; best?: boolean; className?: string; style?: CSSProperties }) {
  return (
    <span
      aria-hidden
      data-best={best ? "" : undefined}
      className={`att-cell block ${className}`}
      style={{ opacity: best ? 1 : ink(w), ...style }}
    />
  );
}

export function Header({ home = false }: { home?: boolean }) {
  const nav = [
    ["Work", "#work"],
    ["Proof", "#proof"],
    ["Connect", "#connect"],
  ] as const;
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--rule)] bg-[var(--paper)]/92 backdrop-blur-md">
      <div className={`${WRAP} flex h-14 items-center justify-between gap-4`}>
        <Link href={BASE} aria-label={`${profile.name}, home`} className="-m-1 p-1">
          <Lockup size={16} name={profile.name} />
        </Link>
        <nav aria-label="Sections" className="flex items-center gap-4 text-[14px] font-medium md:gap-7">
          {nav.map(([label, hash]) => (
            <Link key={label} href={home ? hash : `${BASE}${hash}`} className="att-link hidden sm:inline">
              {label}
            </Link>
          ))}
          <a href={`mailto:${profile.email}`} className="bg-[var(--ink)] px-3 py-1.5 text-[13px] text-[var(--paper)] transition-colors hover:bg-[#333]">
            Email me
          </a>
        </nav>
      </div>
    </header>
  );
}

export function SectionHead({ id, label, title, children }: { id?: string; label: string; title: string; children?: ReactNode }) {
  return (
    <div id={id} className="scroll-mt-20 grid grid-cols-12 gap-x-6 gap-y-3 border-t border-[var(--ink)] pt-4">
      <p className="att-label col-span-12 md:col-span-3">{label}</p>
      <div className="col-span-12 md:col-span-9">
        <h2 className="att-display text-[34px] leading-[1] font-semibold tracking-[-0.025em] md:text-[48px]">{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-[var(--rule)]">
      <div className={`${WRAP} flex flex-col gap-2 py-8 text-[13px] text-[var(--graphite)] sm:flex-row sm:items-center sm:justify-between`}>
        <Lockup size={13} name={profile.name} />
        <span className="font-mono text-[11px]">
          {profile.location} · {profile.coords}
        </span>
      </div>
    </footer>
  );
}
