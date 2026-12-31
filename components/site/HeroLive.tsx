"use client";

// The hero's live half: the pitch (its word keeps changing, by pixels) and a card beside it with two
// index tabs; Tuck lives on the card, right of the tabs (HeroTuck). "Hiring for" lets a recruiter say what they're hiring for: the pitch word changes to
// match, the tools I'd bring for that role drop in, and the button goes to the projects that fit.
// "Ask me" takes any question, or a job post, and an AI answers from content/*.ts (app/api/ask);
// the ready questions are typed out without it. Every tool comes from content/skills.ts.
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, reduced } from "@/components/squared";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import Cycle from "./Cycle";
import HeroTuck from "./HeroTuck";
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

export default function HeroLive({ links }: { links: SectionLinks }) {
  const [tab, setTab] = useState<"hire" | "ask">("hire");
  // AI engineer is picked from the start; the pitch keeps cycling until a visitor picks a role
  const [role, setRole] = useState<Role>(ROLES[0]);
  const [picked, setPicked] = useState(false);
  const [thinking, setThinking] = useState(false);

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
        <div className="hc-head">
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
        {/* Tuck lives on the card, right of the tabs */}
        <HeroTuck thinking={thinking} />
        </div>

        <div className="hc-body">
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
              <ul className="hc-tools" key={role.id} aria-label={`Tools for ${role.label}`}>
                {role.tools.map((t, i) => (
                  <li key={t} style={{ animationDelay: `${i * 35}ms` }}>
                    {t}
                  </li>
                ))}
              </ul>
              <Button kind="plain" href={`#${role.to}`}>{role.button}</Button>
            </div>
          ) : (
            <Ask onThinking={setThinking} />
          )}
        </div>
      </aside>
    </>
  );
}

type Answer = { text: string; asked?: string; refs: string[]; meta?: { model: string; ms: number }; mail?: boolean; state: "idle" | "wait" | "typing" | "done" };
const START: Answer = { text: "Ask me something.", refs: [], state: "idle" };

/** What a source button says, and that it's a place on this page. */
const refLabel = (r: string) => projects.find((p) => p.slug === r)?.short ?? r[0].toUpperCase() + r.slice(1);

/** Ask me: type a question (or paste a job post) and an AI answers from content/*.ts, streamed from
 * /api/ask; or press one of the ready questions, answered right here without it. Under an AI answer
 * are the places on the page it came from. Up top, that it was an AI and how long it took. */
function Ask({ onThinking }: { onThinking: (on: boolean) => void }) {
  const [at, setAt] = useState<number | null>(null);
  const [q, setQ] = useState("");
  const [a, setA] = useState<Answer>(START);
  const timer = useRef(0);
  const call = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    clearInterval(timer.current);
    call.current?.abort();
    call.current = null;
    onThinking(false);
  }, [onThinking]);
  useEffect(() => stop, [stop]);

  const ready = (i: number) => {
    stop();
    setAt(i);
    const { a: full, mail } = QA[i];
    if (reduced()) return setA({ text: full, refs: [], mail, state: "done" });
    let n = 0;
    timer.current = window.setInterval(() => {
      n = Math.min(full.length, n + 3);
      const done = n >= full.length;
      setA({ text: full.slice(0, n), refs: [], mail, state: done ? "done" : "typing" });
      if (done) clearInterval(timer.current);
    }, 20);
  };

  const ask = async () => {
    const text = q.trim();
    if (text.length < 2 || a.state === "wait") return;
    stop();
    setAt(null);
    setQ("");
    setA({ text: "", asked: text, refs: [], state: "wait" });
    onThinking(true);
    const ctl = new AbortController();
    call.current = ctl;
    const got: Answer = { text: "", asked: text, refs: [], state: "typing" };
    const take = (line: string) => {
      if (!line.trim()) return;
      const m = JSON.parse(line) as { t?: string; refs?: string[]; meta?: Answer["meta"]; error?: string };
      if (m.t) got.text += m.t;
      if (m.refs) got.refs = m.refs;
      if (m.meta) got.meta = m.meta;
      if (m.error) got.text = m.error;
    };
    try {
      const res = await fetch("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q: text }), signal: ctl.signal });
      const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += value;
        const lines = buf.split("\n");
        buf = lines.pop()!;
        lines.forEach(take);
        if (got.text) {
          onThinking(false);
          setA({ ...got });
        }
      }
      take(buf);
      if (!got.text) throw new Error("empty");
      setA({ ...got, state: "done" });
    } catch {
      if (ctl.signal.aborted) return;
      setQ(text); // so it can be sent again
      setA({ text: "I can't answer right now. Email works best.", refs: [], state: "done" });
    }
    onThinking(false);
  };

  const ai = a.state === "done" && !!a.meta;
  return (
    <div role="tabpanel" id="hc-panel-ask" aria-labelledby="hc-tab-ask" className="hc-ask">
      <div className="hc-ask-head">
        <h2 className="hc-title">Ask me</h2>
        {ai ? (
          <ul className="sq-tags" aria-label="How this was answered">
            <li>AI answer</li>
            <li className="hc-model">{a.meta!.model}</li>
            <li>{(a.meta!.ms / 1000).toFixed(1)}s</li>
          </ul>
        ) : null}
      </div>
      <form
        className="hc-form"
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
      >
        <textarea
          rows={1}
          value={q}
          maxLength={6000}
          placeholder="Ask, or paste a job post"
          aria-label="Ask me a question, or paste a job post"
          enterKeyHint="send"
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            ask();
          }}
        />
        <button type="submit" disabled={q.trim().length < 2 || a.state === "wait"}>
          Ask
        </button>
      </form>
      <p className="hc-slip" aria-live="polite" aria-busy={a.state === "wait" || a.state === "typing"}>
        {a.asked ? <span className="hc-asked">{a.asked}</span> : null}
        {a.mail && a.state === "done" ? (
          <>
            Email works best: <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </>
        ) : (
          a.text
        )}
        {a.state === "wait" || a.state === "typing" ? <span className="hc-caret" aria-hidden /> : null}
      </p>
      {ai ? (
        <div className="hc-qs">
          {a.refs.slice(0, 2).map((r) => (
            <a key={r} href={r === "contact" ? `mailto:${profile.email}` : `#${r}`}>
              {r === "contact" ? "Email me" : refLabel(r)}
            </a>
          ))}
          <button type="button" className="hc-again" onClick={() => setA(START)}>
            Back
          </button>
        </div>
      ) : (
        <div className="hc-qs">
          {QA.map((x, i) => (
            <button key={x.q} type="button" aria-pressed={at === i} onClick={() => ready(i)}>
              {x.q}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
