"use client";

// F: write to me right here. What it's about sets the subject and the first question. Sending folds the letter
// into a drop, which leaves through the top of the page, and your own mail app opens with it written.
import { useEffect, useRef, useState } from "react";
import { rig, slab, twoDrops } from "@/components/metal/rig";
import { Spare } from "@/components/metal/Spare";
import Loose from "@/components/site/Loose";
import { profile } from "@/content/profile";
import Links, { inButton, useCopy } from "./Links";

const TOPICS = [
  { name: "A role", subject: "A role for you", ask: "What's the team, and what would I build?" },
  { name: "A project", subject: "A project", ask: "What needs building?" },
  { name: "Research", subject: "Your research", ask: "Which paper, and what about it?" },
  { name: "Just hi", subject: "Hi", ask: "Hi yourself." },
];

export default function Message() {
  const { copied, copy } = useCopy();
  const [at, setAt] = useState(0);
  const [text, setText] = useState("");
  const [sent, setSent] = useState<"" | "going" | "gone">("");
  const box = useRef<HTMLTextAreaElement>(null);
  const topic = TOPICS[at];
  useEffect(
    () =>
      rig((M) => {
        const card = document.querySelector<HTMLElement>(".ms-card")!;
        const send = card.querySelector(".ms-send")!;
        const pour = slab(M, 15);
        const drops = twoDrops(M);
        let left = 0;
        return (dt, t) => {
          const going = card.dataset.sent !== "";
          left = going ? left + dt : 0;
          pour(going ? null : card, dt, t);
          const c = card.getBoundingClientRect();
          const s = send.getBoundingClientRect();
          const mid: [number, number] = [c.left + c.width / 2, c.top + c.height / 2 + M.sy];
          const button = inButton(M.sy);
          // the letter is one drop, its other half behind it: out through the top
          if (going && left < 1.3) return drops(left < 0.55 ? [[...mid, 46], [...mid, 30]] : [[mid[0] + 60, M.sy - 260, 30], [mid[0] + 40, M.sy - 260, 20]], dt);
          if (going) return drops([[mid[0] - 18, c.top + c.height * 0.27 + M.sy, 9], [mid[0] + 18, c.top + c.height * 0.27 + M.sy, 9]], dt);
          drops(button ?? [[s.left - 42, s.top + s.height / 2 + M.sy, 8], [s.left - 18, s.top + s.height / 2 + M.sy, 8]], dt);
        };
      }),
    [],
  );
  const send = () => {
    if (sent) return;
    setSent("going");
    setTimeout(() => {
      setSent("gone");
      location.href = `mailto:${profile.email}?subject=${encodeURIComponent(topic.subject)}&body=${encodeURIComponent(text)}`;
    }, 1250);
  };
  return (
    <section className="ct ms" id="contact">
      <Spare />
      <div className="ms-say">
        <h2>
          <Loose text="Write to me" />
        </h2>
        <p>{profile.email}</p>
        <Links copied={copied} copy={copy} write={false} />
      </div>
      <form
        className="ms-card"
        data-sent={sent}
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <div className="ms-in" inert={!!sent}>
          <div className="ms-topics" role="group" aria-label="What is it about?">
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
          <textarea
            ref={box}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey)) return;
              e.preventDefault();
              send();
            }}
            placeholder={topic.ask}
            aria-label={topic.ask}
          />
          <div className="ms-foot">
            <span>To Henil</span>
            <button className="btn ms-send" type="submit">
              Send
            </button>
          </div>
        </div>
        {sent === "gone" ? (
          <div className="ms-done" role="status">
            <p>It&apos;s in your mail app. Press send there and it&apos;s on its way.</p>
            <button className="pill" type="button" onClick={() => setSent("")}>
              Back to my message
            </button>
          </div>
        ) : null}
      </form>
    </section>
  );
}
