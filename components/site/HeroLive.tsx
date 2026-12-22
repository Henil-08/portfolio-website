"use client";

// The hero's live half: the pitch (its word keeps changing, by pixels) and a card beside it with two
// index tabs; Tuck stands on the card, right of the tabs. "Hiring for" lets a recruiter say what they're hiring for: the pitch word changes to
// match, the tools I'd bring for that role drop in, and the button goes to the projects that fit.
// "Ask me" answers the questions a recruiter has, typed out in my voice. Every tool comes from
// content/skills.ts and every answer from my résumés; no results of projects or jobs here.
import { useEffect, useRef, useState } from "react";
import { Button, reduced } from "@/components/squared";
import { profile } from "@/content/profile";
import Cycle from "./Cycle";
import type { SectionLinks } from "./nav";

const WORDS = ["agents", "copilots", "models", "pipelines"];

const ROLES = [
  { id: "ai", label: "AI engineer", word: "agents", button: "See my AI projects", to: "shopping-copilot", tools: ["LangGraph", "LangChain", "CrewAI", "MCP", "LangSmith", "DeepEval", "RAGAS", "FastAPI", "Docker", "GCP"] },
  { id: "ml", label: "ML engineer", word: "models", button: "See my ML projects", to: "gpt-from-scratch", tools: ["PyTorch", "Transformers", "Hugging Face", "DeepSpeed ZeRO", "PyTorch FSDP", "LoRA", "QLoRA", "vLLM", "Int8 quantization", "MLflow"] },
  { id: "ds", label: "Data scientist", word: "pipelines", button: "See my data projects", to: "api-anomaly", tools: ["Python", "SQL", "Pandas", "NumPy", "XGBoost", "Bayesian", "Spark", "Airflow", "PostgreSQL", "W&B"] },
  { id: "hw", label: "Hardware + ML", word: "models", button: "See my hardware projects", to: "coverage-agent", tools: ["SystemVerilog", "VHDL", "Embedded C", "Quartus", "ModelSim", "STM32", "KiCad", "PyTorch", "OpenCV"] },
] as const;

const QA: { q: string; a: string; mail?: boolean }[] = [
  { q: "What do you build?", a: "AI that works in the real world: agents, copilots, models, and the pipelines around them." },
  { q: "Where do you work?", a: "At Waters, as a software engineer on AI/ML." },
  { q: "Where are you based?", a: "Boston, MA. I'm open to relocation." },
  { q: "What's your stack?", a: "Python and PyTorch. LangGraph and LangChain for agents. FastAPI, Docker, GCP and AWS to ship them." },
  { q: "Where did you study?", a: "MS in Data Science at Northeastern. Before that, a B.Tech in Electronics and Communication at Nirma." },
  { q: "How do I reach you?", a: `Email works best: ${profile.email}`, mail: true },
];

type Role = (typeof ROLES)[number];

export default function HeroLive({ links, spawn = true }: { links: SectionLinks; spawn?: boolean }) {
  const [tab, setTab] = useState<"hire" | "ask">("hire");
  // AI engineer is picked from the start; the pitch keeps cycling until a visitor picks a role
  const [role, setRole] = useState<Role>(ROLES[0]);
  const [picked, setPicked] = useState(false);
  const shownRole = role;

  return (
    <>
      <div className="hero-pitch">
        <p className="hero-line">
          <span>
            I build <Cycle words={WORDS} pin={picked ? role.word : null} />
          </span>{" "}
          <span>that work in the real world.</span>
        </p>
        <div className="site-ctas">
          <Button href={links.projects}>See my projects</Button>
          <Button kind="plain" href={`mailto:${profile.email}`}>
            Email me
          </Button>
        </div>
        <ul className="hero-links" aria-label="Profiles">
          {[
            ["GitHub", profile.links.github],
            ["LinkedIn", profile.links.linkedin],
            ["Google Scholar", profile.links.scholar],
          ].map(([name, href]) => (
            <li key={name}>
              <a className="sq-btn sq-btn-plain hero-link" href={href} target="_blank" rel="noopener noreferrer">
                <span>{name} ↗</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <aside className="hero-card" aria-label="For recruiters">
        <div className="hc-tabs" role="tablist" aria-label="For recruiters">
          {(
            [
              ["hire", "Hiring for"],
              ["ask", "Ask me"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`hc-tab-${id}`}
              aria-controls={`hc-panel-${id}`}
              aria-selected={tab === id}
              tabIndex={tab === id ? 0 : -1}
              onClick={() => setTab(id)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                  const next = tab === "hire" ? "ask" : "hire";
                  setTab(next);
                  document.getElementById(`hc-tab-${next}`)?.focus();
                }
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tuck lands on the card, right of the tabs */}
        <div className="hc-body">
          <span className="hc-perch" data-ledge="the recruiters' card" data-spawn={spawn ? "" : undefined} aria-hidden />
          {tab === "hire" ? (
            <div role="tabpanel" id="hc-panel-hire" aria-labelledby="hc-tab-hire">
              <h2 className="hc-title">What are you hiring for?</h2>
              <div className="hc-roles">
                {ROLES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    aria-pressed={role.id === r.id}
                    onClick={() => {
                      setRole(r);
                      setPicked(true);
                    }}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <p className="hc-kicker">What I&apos;d bring</p>
              <ul className="hc-tools" key={shownRole.id} aria-label={`Tools for ${shownRole.label}`}>
                {shownRole.tools.map((t, i) => (
                  <li key={t} style={{ animationDelay: `${i * 35}ms` }}>
                    {t}
                  </li>
                ))}
              </ul>
              <Button href={`#${shownRole.to}`}>{shownRole.button}</Button>
            </div>
          ) : (
            <Ask />
          )}
        </div>
      </aside>
    </>
  );
}

function Ask() {
  const [at, setAt] = useState<number | null>(null);
  const [typed, setTyped] = useState("Ask me something.");
  const [done, setDone] = useState(true);
  const timer = useRef(0);

  useEffect(() => () => clearInterval(timer.current), []);

  const ask = (i: number) => {
    setAt(i);
    clearInterval(timer.current);
    const full = QA[i].a;
    if (reduced()) {
      setTyped(full);
      setDone(true);
      return;
    }
    let n = 0;
    setDone(false);
    timer.current = window.setInterval(() => {
      n = Math.min(full.length, n + 2);
      setTyped(full.slice(0, n));
      if (n >= full.length) {
        clearInterval(timer.current);
        setDone(true);
      }
    }, 24);
  };

  const qa = at === null ? null : QA[at];
  return (
    <div role="tabpanel" id="hc-panel-ask" aria-labelledby="hc-tab-ask">
      <h2 className="hc-title">Ask me</h2>
      <p className="hc-slip" aria-live="polite">
        {qa?.mail && done ? (
          <>
            Email works best: <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </>
        ) : (
          typed
        )}
        {done ? null : <span className="hc-caret" aria-hidden />}
      </p>
      <div className="hc-qs">
        {QA.map((x, i) => (
          <button key={x.q} type="button" aria-pressed={at === i} onClick={() => ask(i)}>
            {x.q}
          </button>
        ))}
      </div>
    </div>
  );
}
