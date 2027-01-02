"use client";

// Booking a call, in the opening in the mirror: a sentence that fills itself in as you answer. An element with
// [data-drops] is where the two drops go (Mirror.tsx).
import { useState } from "react";
import Loose from "@/components/site/Loose";
import { book, type Booked, clock, dayKey, dayOf, longDay, place, plus, say, type Times, useTimes, type Who, zone } from "./times";

/** What's picked so far, and what happens when it's sent. */
function useCall() {
  const [day, setDay] = useState<string | null>(null);
  const [start, setStart] = useState<string | null>(null);
  const [who, setWho] = useState<Who>({ name: "", email: "", note: "", website: "" });
  const [state, setState] = useState<"picking" | "sending" | Booked>("picking");
  const [error, setError] = useState("");
  const send = async (again: () => void) => {
    if (!start || state === "sending") return;
    setState("sending");
    setError("");
    const out = await book(start, who);
    if (!out.error) return setState(out);
    setState("picking");
    setError(out.error);
    if (out.gone) {
      setStart(null);
      again();
    }
  };
  return {
    day,
    start,
    who,
    state,
    error,
    send,
    pickDay: (d: string | null) => (setDay(d), setStart(null), setError("")),
    pickStart: (s: string | null) => (setStart(s), setError("")),
    set: (k: keyof Who) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setWho((w) => ({ ...w, [k]: e.target.value })),
  };
}
type State = ReturnType<typeof useCall>;

const Wait = () => (
  <div className="cl-wait" role="status">
    <i data-drops="wait" />
    <span className="sr">Looking at my calendar</span>
  </div>
);
const Sample = ({ times }: { times?: Times }) => (times?.sample ? <p className="cl-sample">Sample times. My Cal.com isn&apos;t connected yet, so nothing gets booked.</p> : null);
/** People don't see it, so only a robot fills it in. */
const Trap = ({ c }: { c: State }) => <input className="sr" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={c.who.website} onChange={c.set("website")} />;

function Done({ c, out }: { c: State; out: Booked }) {
  return (
    <div className="cl-done" role="status">
      <i data-drops="pair" />
      <h3>
        <Loose text="We're talking" />
      </h3>
      <p>
        {longDay(c.day!)} at {clock(c.start!)}, {place(zone())} time.
      </p>
      <p className="cl-soft">{out.sample ? "This was a sample, so nothing was booked." : `The invite is on its way to ${c.who.email}.`}</p>
      {out.uid ? (
        <a className="pill" href={`https://cal.com/booking/${out.uid}`} target="_blank" rel="noopener">
          Change or cancel
        </a>
      ) : null}
    </div>
  );
}

function Hours({ c, free }: { c: State; free: string[] }) {
  return (
    <div className="cl-hours" role="group" aria-label="Times">
      {free.map((s) => (
        <button key={s} type="button" className={s === c.start ? "pill on" : "pill"} aria-pressed={s === c.start} onClick={() => c.pickStart(s)}>
          {clock(s)}
        </button>
      ))}
    </div>
  );
}

export default function Call() {
  const c = useCall();
  const [weeks, setWeeks] = useState(0);
  const [today] = useState(() => new Date());
  const { times, error, waiting, again } = useTimes(dayKey(plus(today, weeks * 14)), dayKey(plus(today, weeks * 14 + 13)));
  if (typeof c.state === "object") return <Done c={c} out={c.state} />;
  const days = Object.keys(times?.days ?? {})
    .filter((k) => times!.days[k].length)
    .sort();
  const step = !c.day ? "day" : !c.start ? "time" : "who";
  const blank = <i className="cl-blank" data-drops="pair" />;
  return (
    <form
      className="cl"
      onSubmit={(e) => {
        e.preventDefault();
        c.send(again);
      }}
    >
      <p className="cl-say">
        Let&apos;s talk for {times?.minutes ?? 30} minutes on{" "}
        {c.day ? (
          <button type="button" onClick={() => c.pickDay(null)} aria-label={`${longDay(c.day)}, change the day`}>
            {longDay(c.day)}
          </button>
        ) : waiting ? null : (
          blank
        )}
        {c.day ? (
          <>
            {" "}
            at{" "}
            {c.start ? (
              <button type="button" onClick={() => c.pickStart(null)} aria-label={`${clock(c.start)}, change the time`}>
                {clock(c.start)}
              </button>
            ) : waiting ? null : (
              blank
            )}
          </>
        ) : null}
        {step === "who" ? (
          <>
            . I&apos;m{" "}
            <input value={c.who.name} onChange={c.set("name")} placeholder="your name" aria-label="Your name" autoComplete="name" required autoFocus maxLength={100} /> and the invite goes to{" "}
            <input type="email" value={c.who.email} onChange={c.set("email")} placeholder="your email" aria-label="Your email" autoComplete="email" required maxLength={200} />.
          </>
        ) : null}
      </p>
      <div className="cl-pick" key={waiting ? "wait" : step}>
        {waiting || c.state === "sending" ? (
          <Wait />
        ) : error ? (
          <p className="cl-soft">{error}</p>
        ) : step === "day" ? (
          <>
            <div className="cl-days" role="group" aria-label="Days">
              {days.slice(0, 10).map((k) => (
                <button key={k} type="button" onClick={() => c.pickDay(k)} aria-label={longDay(k)}>
                  <span>{say(dayOf(k), { weekday: "short" })}</span>
                  <b>{dayOf(k).getDate()}</b>
                  <span>{say(dayOf(k), { month: "short" })}</span>
                </button>
              ))}
            </div>
            {days.length ? null : <p className="cl-soft">Nothing free in these two weeks.</p>}
          </>
        ) : step === "time" ? (
          <Hours c={c} free={times!.days[c.day!] ?? []} />
        ) : (
          <textarea value={c.who.note} onChange={c.set("note")} placeholder="What should we talk about? You can leave this out." aria-label="What should we talk about?" maxLength={1000} />
        )}
      </div>
      <div className="cl-foot">
        <p role="alert">{c.error}</p>
        {error ? null : step === "day" ? (
          <>
            {weeks ? (
              <button type="button" className="pill" onClick={() => setWeeks(weeks - 1)}>
                Sooner
              </button>
            ) : null}
            {weeks < 3 ? (
              <button type="button" className="pill" onClick={() => setWeeks(weeks + 1)}>
                Later
              </button>
            ) : null}
          </>
        ) : step === "time" ? (
          <span>Times are for {place(zone())}.</span>
        ) : (
          <button className="btn" type="submit" disabled={c.state === "sending"}>
            Book it
          </button>
        )}
      </div>
      <Trap c={c} />
      <Sample times={times} />
    </form>
  );
}
