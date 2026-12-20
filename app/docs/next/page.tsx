import type { Metadata } from "next";
import Link from "next/link";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { publications, patents } from "@/content/research";

// The new-portfolio review (2026-12-20): the game is scrapped and four directions are built as
// working prototypes on the real content, each in its own folder under app/docs/next/<slug>.
// This page lines them up so the owner can pick one, or a mix.

export const metadata: Metadata = {
  title: "Next portfolio · four directions",
  description: "Four working design directions for the new portfolio, built on real content.",
  robots: { index: false, follow: false },
};

const DIRECTIONS = [
  {
    slug: "attention",
    n: "A",
    name: "Attention",
    idea: "Your logo is already an attention map. Make attention the whole language: the page is a grid of cells whose weight is attention.",
    signature: "Type a question and watch a real attention matrix form over your projects, papers and roles. The work list re-ranks live; the best match gets the one orange cell.",
    you: "Grows out of the mark you chose. Shows how a model sees, which is your job.",
    risk: "Abstract at first glance; the hero has to name you plainly.",
  },
  {
    slug: "trace",
    n: "B",
    name: "Trace",
    idea: "Your career as an agent's execution trace: spans on a time axis, tool calls, inputs and outputs.",
    signature: "Run a recruiter question. A planner streams a trace (search, read, check metrics) over your real content and answers with citations back to the spans.",
    you: "You build agents. This is how an agent engineer reads the world, made editorial.",
    risk: "Can tip into looking like a dev tool if the type and spacing slip.",
  },
  {
    slug: "modelcard",
    n: "C",
    name: "Model card",
    idea: "You, released like a model: a model card crossed with a technical report, designed as serious print.",
    signature: "Linked live figures: the stack co-occurrence matrix and projects by domain light up the eval tables and back. Prints as a real report PDF.",
    you: "Seven papers and two patents. Speaks the language research leads and hiring managers already read.",
    risk: "The quietest of the four; it wins on rigour, not spectacle.",
  },
  {
    slug: "silicon",
    n: "D",
    name: "Silicon",
    idea: "A chip die floorplan: domains are blocks, projects are cells, shared tech is the routing between them.",
    signature: "Semantic zoom from die to block to a project's datasheet. Hover a technology and its wires light across the die.",
    you: "Electronics degree, chip-verification agents, a patented steering system. Nobody else in AI can own this.",
    risk: "Must read in five seconds to someone who has never seen a chip.",
  },
];

const ANY = [
  ["Add me to your AI", "The MCP server at /mcp is already live. One copy-paste config puts you inside Claude or any MCP client. No other portfolio does this."],
  ["Answers with citations", "Ask anything; every sentence of the answer links to the project, paper or role it came from. Nothing comes from outside content/."],
  ["Fit check", "Paste a job description and get the matching evidence as a table (the /api/fit endpoint exists already)."],
  ["Case studies an engineer would write", "Problem, the system as a diagram, the evals, what failed and what I changed. Five flagship projects, not twenty-six cards."],
  ["Machine-readable you", "/llms.txt and a JSON résumé, so recruiters' AI tools read you correctly."],
  ["Proof that updates itself", "GitHub stars, Hugging Face downloads and citations pulled at build time, never typed by hand."],
  ["A cover image per project", "Open Graph images drawn from each project's real metric, so every shared link looks designed."],
];

const CUT = ["The driving game and the island", "Every 3D model, the garage and the teardown room", "The custom cursor", "Codes nobody can read (Z05, P03)", "The radio voice, unless you want it back as an option"];

export default function Page() {
  const featured = projects.filter((p) => p.featured).length;
  return (
    <main className="min-h-screen bg-[#f6f5f1] text-[#111]">
      <div className="mx-auto max-w-[1200px] px-5 pb-28 pt-14 sm:px-8">
        <p className="font-mono text-[12px] text-[#5d5d58]">New portfolio · review · nothing here is live</p>
        <h1 className="mt-3 max-w-4xl text-[42px] font-semibold leading-[1.04] tracking-[-0.03em] sm:text-[60px]">Four directions. Pick one, or take parts of each.</h1>
        <p className="mt-5 max-w-3xl text-[16.5px] leading-relaxed text-[#45453f]">
          The game is gone. Each direction below is a working site built on your real content ({projects.length} projects, {featured} featured, {publications.length} papers, {patents.length} patents), with its own design language and one
          signature interaction that only an AI engineer would make. Open each one, click around, try it on your phone.
        </p>

        <section className="mt-12 grid gap-5 md:grid-cols-2">
          {DIRECTIONS.map((d) => (
            <article key={d.slug} className="group flex flex-col border border-[#111] bg-white">
              <Link href={`/docs/next/${d.slug}`} className="block overflow-hidden border-b border-[#111] bg-[#e9e7e1]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/next/${d.slug}.webp`} alt={`${d.name} direction, home page`} className="aspect-[8/5] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.015]" loading="lazy" />
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-[13px] text-[#ff4f00]">{d.n}</span>
                  <h2 className="text-[26px] font-semibold tracking-[-0.02em]">{d.name}</h2>
                  <Link href={`/docs/next/${d.slug}`} className="ml-auto font-mono text-[12px] underline decoration-1 underline-offset-4 hover:text-[#ff4f00]">
                    Open /docs/next/{d.slug} →
                  </Link>
                </div>
                <p className="mt-3 text-[15px] leading-relaxed">{d.idea}</p>
                <dl className="mt-4 grid gap-3 text-[14px] leading-relaxed">
                  <div>
                    <dt className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-[#5d5d58]">Signature</dt>
                    <dd className="mt-0.5">{d.signature}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-[#5d5d58]">Why it&apos;s you</dt>
                    <dd className="mt-0.5">{d.you}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-[#5d5d58]">Risk</dt>
                    <dd className="mt-0.5 text-[#45453f]">{d.risk}</dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </section>

        <section className="mt-20 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="text-[26px] font-semibold tracking-[-0.02em]">The AI layer, for whichever you pick</h2>
            <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-[#45453f]">These carry the AI-engineer pitch regardless of the look. Some already exist in the repo and only need a home.</p>
            <ol className="mt-5 divide-y divide-[#d6d3ca] border-y border-[#d6d3ca]">
              {ANY.map(([h, t], i) => (
                <li key={h} className="flex gap-4 py-3.5">
                  <span className="w-6 shrink-0 font-mono text-[12px] text-[#ff4f00]">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[14.5px] leading-relaxed">
                    <span className="font-semibold">{h}.</span> <span className="text-[#45453f]">{t}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="text-[26px] font-semibold tracking-[-0.02em]">What goes</h2>
            <ul className="mt-5 divide-y divide-[#d6d3ca] border-y border-[#d6d3ca]">
              {CUT.map((c) => (
                <li key={c} className="py-3.5 text-[14.5px] text-[#45453f] line-through decoration-[#ff4f00]/60">
                  {c}
                </li>
              ))}
            </ul>
            <h2 className="mt-10 text-[26px] font-semibold tracking-[-0.02em]">What stays</h2>
            <ul className="mt-5 divide-y divide-[#d6d3ca] border-y border-[#d6d3ca] text-[14.5px]">
              <li className="py-3.5">Every fact in content/: the {projects.length} projects, papers, patents, roles, your story</li>
              <li className="py-3.5">The MCP server and the agent and fit endpoints</li>
              <li className="py-3.5">The L10 mark, if you still want it (direction A is built on it)</li>
            </ul>
          </div>
        </section>

        <p className="mt-16 max-w-3xl text-[15px] leading-relaxed text-[#45453f]">
          Next: pick a direction (or say which parts to merge). Then I build it as the real site, {profile.short}: every page, mobile, performance, tests, and the old game removed from the repo.
        </p>
      </div>
    </main>
  );
}
