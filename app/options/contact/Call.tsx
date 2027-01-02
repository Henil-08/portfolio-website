"use client";

// Booking a call, in the opening in the mirror. Two ways to ask for the same four things: I, a sentence that
// fills itself in as you answer, and J, a month with its times beside it. An element with [data-drops] is where
// the two drops go (Mirror.tsx).
import { useState } from "react";
import Loose from "@/components/site/Loose";
import { book, type Booked, clock, dayKey, dayOf, longDay, place, plus, say, type Times, useTimes, type Who, zone } from "./times";

export type Kind = "sentence" | "month";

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

// ---- I, the sentence

function Sentence() {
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

// ---- J, the month

function Month() {
  const c = useCall();
  const [today] = useState(() => new Date());
  const [ahead, setAhead] = useState(0);
  const first = new Date(today.getFullYear(), today.getMonth() + ahead, 1, 12);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0, 12);
  const { times, error, waiting, again } = useTimes(dayKey(ahead ? first : today), dayKey(last));
  if (typeof c.state === "object") return <Done c={c} out={c.state} />;
  const free = (k: string) => times?.days[k]?.length ?? 0;
  const turn = (by: number) => {
    setAhead(ahead + by);
    c.pickDay(null);
  };
  return (
    <form
      className="cl cm"
      onSubmit={(e) => {
        e.preventDefault();
        c.send(again);
      }}
    >
      <div className="cm-what">
        <h3>
          <Loose text={`${times?.minutes ?? 30} minutes`} />
        </h3>
        <p>{c.day ? longDay(c.day) : "Pick a day."}</p>
        {c.start ? (
          <p>
            {clock(c.start)}, {place(zone())} time
          </p>
        ) : c.day ? (
          <p>Now a time. They&apos;re for {place(zone())}.</p>
        ) : null}
        {waiting || c.state === "sending" ? <i data-drops="wait" /> : <i data-drops="pair" />}
      </div>
      {c.start ? (
        <div className="cm-who">
          <input value={c.who.name} onChange={c.set("name")} placeholder="Your name" aria-label="Your name" autoComplete="name" required autoFocus maxLength={100} />
          <input type="email" value={c.who.email} onChange={c.set("email")} placeholder="Your email, for the invite" aria-label="Your email" autoComplete="email" required maxLength={200} />
          <textarea value={c.who.note} onChange={c.set("note")} placeholder="What should we talk about? You can leave this out." aria-label="What should we talk about?" maxLength={1000} />
          <div>
            <button type="button" className="pill" onClick={() => c.pickStart(null)}>
              Another time
            </button>
            <button className="btn" type="submit" disabled={c.state === "sending"}>
              Book it
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="cm-month" aria-busy={waiting}>
            <div className="cm-top">
              <b>{say(first, { month: "long", year: "numeric" })}</b>
              <button type="button" className="pill" onClick={() => turn(-1)} disabled={!ahead} aria-label="The month before">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button type="button" className="pill" onClick={() => turn(1)} disabled={ahead > 3} aria-label="The next month">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
            <div className="cm-days" role="group" aria-label="Days">
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                <span key={i} aria-hidden="true">
                  {d}
                </span>
              ))}
              {Array.from({ length: last.getDate() }, (_, i) => {
                const k = dayKey(plus(first, i));
                return (
                  <button
                    key={k}
                    type="button"
                    disabled={!free(k)}
                    aria-pressed={k === c.day}
                    aria-label={longDay(k)}
                    style={i ? undefined : { gridColumnStart: first.getDay() + 1 }}
                    onClick={() => c.pickDay(k)}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="cm-hours">{error ? <p className="cl-soft">{error}</p> : c.day ? <Hours key={c.day} c={c} free={times?.days[c.day] ?? []} /> : null}</div>
        </>
      )}
      {c.error ? (
        <p className="cm-error" role="alert">
          {c.error}
        </p>
      ) : null}
      <Trap c={c} />
      <Sample times={times} />
    </form>
  );
}

export default function Call({ kind }: { kind: Kind }) {
  return kind === "sentence" ? <Sentence /> : <Month />;
}
