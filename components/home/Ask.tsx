"use client";

// Ask me: the answer (app/api/ask, from content/ only) streams into the title's place, and Back
// brings the title back. The two drops live in the field and circle while it thinks.
import { useEffect, useRef, useState } from "react";

export type Place = { label: string; href: string };
type State = "idle" | "wait" | "type" | "done";
type Answer = { q: string; text: string; refs: string[]; ms: number | null };
type Line = { t?: string; refs?: string[]; meta?: { ms: number }; error?: string };

const NONE: Answer = { q: "", text: "", refs: [], ms: null };
const DOWN = "I can't answer right now. Email works best.";
const PROMPT = "Ask me anything, or paste a job post";

export default function Ask({ places, children, send = <button>Ask</button> }: { places: Record<string, Place>; children: React.ReactNode; send?: React.ReactNode }) {
  const [state, setState] = useState<State>("idle");
  const [answer, setAnswer] = useState(NONE);
  const [draft, setDraft] = useState("");
  const running = useRef<AbortController | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    // the full line doesn't fit a phone
    if (innerWidth <= 820) field.current!.placeholder = "Ask me anything";
    return () => running.current?.abort();
  }, []);

  const back = () => {
    running.current?.abort();
    setState("idle");
  };

  const ask = async () => {
    const q = draft.trim();
    if (q.length < 2 || state === "wait") return;
    running.current?.abort();
    const me = (running.current = new AbortController());
    let got: Answer = { ...NONE, q };
    const add = (more: Partial<Answer>) => setAnswer((got = { ...got, ...more }));
    const take = (line: string) => {
      if (!line.trim()) return;
      const m = JSON.parse(line) as Line;
      if (m.t) {
        add({ text: got.text + m.t });
        setState("type");
      }
      if (m.refs) add({ refs: m.refs });
      if (m.meta) add({ ms: m.meta.ms });
      if (m.error) add({ text: m.error });
    };
    add({});
    setDraft("");
    setState("wait");
    try {
      const res = await fetch("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q }), signal: me.signal });
      const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        const lines = (buf + value).split("\n");
        buf = lines.pop()!;
        lines.forEach(take);
      }
      take(buf);
      if (!got.text) throw new Error("no answer");
    } catch {
      if (me.signal.aborted) return;
      add({ text: DOWN });
      setDraft(q);
    }
    setState("done");
  };

  const links = answer.refs.map((r) => places[r]).filter(Boolean).slice(0, 2);
  return (
    <>
      <div className={state === "idle" ? "say" : "say talk"}>
        <div className="p0">{children}</div>
        <div className="ans" aria-live="polite" aria-busy={state === "wait" || state === "type"}>
          {state === "idle" ? null : (
            <>
              <p className="q">{answer.q}</p>
              <p>{answer.text}</p>
              {state === "done" ? (
                <div className="r">
                  {links.map((l) => (
                    <a key={l.href} href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}>
                      {l.label}
                    </a>
                  ))}
                  <button type="button" onClick={back}>
                    Back
                  </button>
                  {answer.ms === null ? null : <span>Answered by AI in {(answer.ms / 1000).toFixed(1)}s</span>}
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
      <form
        className="ask"
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
      >
        <textarea
          ref={field}
          rows={1}
          maxLength={6000}
          placeholder={PROMPT}
          aria-label={PROMPT}
          enterKeyHint="send"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            ask();
          }}
        />
        <span className="d" id="well" data-state={state} />
        {send}
      </form>
    </>
  );
}
