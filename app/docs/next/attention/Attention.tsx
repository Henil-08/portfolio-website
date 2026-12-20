"use client";

import { useMemo, useState } from "react";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { Matrix, MatrixCompact, QueryBar, WorkList } from "./Ask";
import { attend, items } from "./engine";
import HeroMap from "./HeroMap";
import Mcp from "./Mcp";
import { Research, Roles, Stats } from "./Proof";
import { Footer, Header, SectionHead, WRAP } from "./ui";

const LINKS = [
  ["GitHub", profile.links.github],
  ["LinkedIn", profile.links.linkedin],
  ["Google Scholar", profile.links.scholar],
  ["Hugging Face", profile.links.huggingface],
  ["Medium", profile.links.medium],
  ["Resume", profile.resume],
] as const;

export default function Attention() {
  const [query, setQuery] = useState("");
  const [temp, setTemp] = useState(1);
  const a = useMemo(() => attend(query, temp), [query, temp]);

  const ask = (q: string) => {
    setQuery(`${q} `);
    document.getElementById("work")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <>
      <Header home />
      <main>
        {/* hero */}
        <section className={`${WRAP} grid grid-cols-12 gap-x-6 gap-y-12 pt-10 pb-20 md:pt-14 lg:pb-28`}>
          <div className="col-span-12 flex flex-col lg:col-span-5">
            <p className="att-label att-rise">
              {profile.role} · {profile.company} · {profile.location}
            </p>
            <h1 className="att-display att-rise mt-6 text-[72px] leading-[0.86] font-semibold tracking-[-0.045em] sm:text-[104px] lg:text-[112px]" style={{ "--d": "60ms" } as React.CSSProperties}>
              {profile.name.split(" ").map((w) => (
                <span key={w} className="block">
                  {w}
                </span>
              ))}
            </h1>
            <p className="att-rise mt-8 max-w-[34ch] text-[19px] leading-[1.45] md:text-[21px]" style={{ "--d": "140ms" } as React.CSSProperties}>
              {profile.oneLiner}
            </p>
            <div className="att-rise mt-8 flex flex-wrap gap-3" style={{ "--d": "200ms" } as React.CSSProperties}>
              <a href="#work" className="bg-[var(--ink)] px-4 py-2.5 text-[14px] font-medium text-[var(--paper)] transition-colors hover:bg-[#333]">
                Ask what I&apos;ve built
              </a>
              <a href="#connect" className="border border-[var(--ink)] px-4 py-2.5 text-[14px] font-medium transition-colors hover:bg-[var(--ink)] hover:text-[var(--paper)]">
                Connect your AI
              </a>
            </div>
            <div className="att-rise mt-12 lg:mt-auto lg:pt-12" style={{ "--d": "260ms" } as React.CSSProperties}>
              <Stats />
            </div>
          </div>
          <div className="col-span-12 lg:col-span-7 lg:pl-6">
            <HeroMap onAsk={ask} />
          </div>
        </section>

        {/* work: query bar, matrix, list */}
        <section className={`${WRAP} pb-24`}>
          <SectionHead id="work" label={`Work · ${projects.length} projects · ${items.length} items`} title="Ask what I've built">
            <p className="mt-4 max-w-[60ch] text-[16px] leading-relaxed text-[var(--graphite)]">
              Every word you type becomes a row. Each row is a softmax over BM25 scores against everything I&apos;ve made, written up or worked on, computed in your browser. The list below re-orders by the total.
            </p>
          </SectionHead>
          <div className="z-20 mt-8 bg-[var(--paper)] pt-3 pb-4 md:sticky md:top-14 md:-mx-10 md:px-10">
            <QueryBar query={query} setQuery={setQuery} temp={temp} setTemp={setTemp} tokens={a.tokens.length} />
          </div>
          <div className="mt-6">
            <Matrix a={a} />
            <MatrixCompact a={a} />
          </div>
          <div className="mt-12">
            <WorkList a={a} temp={temp} />
          </div>
        </section>

        {/* proof */}
        <section className={`${WRAP} pb-24`}>
          <SectionHead id="proof" label="Proof" title="Papers, patents and roles" />
          <div className="mt-10">
            <Research a={a} />
          </div>
          <div className="mt-16">
            <h3 className="att-label mb-3">Roles · {items.filter((x) => x.kind === "role").length}</h3>
            <Roles a={a} />
          </div>
        </section>

        {/* connect */}
        <section className={`${WRAP} pb-8`}>
          <SectionHead id="connect" label="Connect" title="Connect your AI to me" />
          <div className="mt-10">
            <Mcp />
          </div>
          <div className="mt-20 grid grid-cols-12 gap-x-6 gap-y-6 border-t border-[var(--ink)] pt-6">
            <p className="att-label col-span-12 md:col-span-3">Or write to me</p>
            <div className="col-span-12 md:col-span-9">
              <a href={`mailto:${profile.email}`} className="att-display att-link text-[28px] leading-none font-semibold tracking-[-0.02em] break-all sm:text-[44px] md:text-[56px]">
                {profile.email}
              </a>
              <ul className="mt-8 grid grid-cols-2 gap-x-6 sm:grid-cols-3">
                {LINKS.map(([label, href]) => (
                  <li key={label} className="border-t border-[var(--rule)]">
                    <a href={href} target="_blank" rel="noreferrer" className="flex items-center justify-between py-3 text-[15px] font-medium hover:underline">
                      {label}
                      <span aria-hidden className="font-mono text-[12px] text-[var(--graphite)]">
                        ↗
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
