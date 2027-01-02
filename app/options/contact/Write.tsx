"use client";

// A message to me. What it's about sets the subject and the first question. It goes straight to my inbox
// (app/api/message), or opens in the visitor's own mail app when that can't be.
import { useRef, useState } from "react";
import Loose from "@/components/site/Loose";
import { profile } from "@/content/profile";

const TOPICS = [
  { name: "A role", subject: "A role for you", ask: "What's the team, and what would I build?" },
  { name: "A project", subject: "A project", ask: "What needs building?" },
  { name: "Research", subject: "Your research", ask: "Which paper, and what about it?" },
  { name: "Just hi", subject: "Hi", ask: "Hi yourself." },
];

export default function Write() {
  const [at, setAt] = useState(0);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"writing" | "sending" | "sent" | "mail">("writing");
  const [error, setError] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  const topic = TOPICS[at];
  const send = async () => {
    if (state === "sending") return;
    setState("sending");
    setError("");
    const out = await fetch("/api/message", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ about: topic.subject, message, email, website }) })
      .then((r) => r.json())
      .catch(() => ({ mail: true }));
    if (out.error) {
      setError(out.error);
      return setState("writing");
    }
    setState(out.sent ? "sent" : "mail");
    if (out.mail) location.href = `mailto:${profile.email}?subject=${encodeURIComponent(topic.subject)}&body=${encodeURIComponent(message)}`;
  };
  if (state === "sent" || state === "mail")
    return (
      <div className="cl-done" role="status">
        <i data-drops="pair" />
        <h3>
          <Loose text={state === "sent" ? "Got it" : "Almost there"} />
        </h3>
        <p>{state === "sent" ? `I'll answer at ${email}.` : "Your message is in your mail app. Press send there."}</p>
        {state === "mail" ? (
          <button className="pill" type="button" onClick={() => setState("writing")}>
            Back to my message
          </button>
        ) : null}
      </div>
    );
  return (
    <form
      className="cl wr"
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <div className="wr-topics" role="group" aria-label="What is it about?">
        {TOPICS.map((x, i) => (
          <button
            key={x.name}
            type="button"
            className={i === at ? "pill on" : "pill"}
            aria-pressed={i === at}
            onClick={() => {
              setAt(i);
              box.current?.focus();
            }}
          >
            {x.name}
          </button>
        ))}
      </div>
      {state === "sending" ? (
        <div className="cl-wait" role="status">
          <i data-drops="wait" />
          <span className="sr">Sending</span>
        </div>
      ) : (
        <textarea ref={box} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={topic.ask} aria-label={topic.ask} required autoFocus maxLength={5000} />
      )}
      <div className="wr-foot">
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email, so I can answer" aria-label="Your email" autoComplete="email" required maxLength={200} />
        <p role="alert">{error}</p>
        <button className="btn" type="submit" disabled={state === "sending"}>
          Send
        </button>
      </div>
      <input className="sr" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} />
    </form>
  );
}
