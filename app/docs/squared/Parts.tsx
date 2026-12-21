"use client";

// The book's live demos, built from the system's parts (components/squared). Anything digital
// arrives as pixels; anything settled is printed. A few give Tuck a job: the press, the ask slip.
import { useRef, useState } from "react";
import { Button, Field, PixelMark, PixelNumber, ProjectCard, Tabs, Toast, logTuck, tuck, useToast, useTuckLog } from "@/components/squared";
import { EMAIL, NUMBERED, WORK, num, type SectionId } from "./data";

/** The section number, printed in front of a sheet's heading. Numbers come from SECTIONS. */
export function Folio({ id }: { id: SectionId }) {
  return <span className="tm-folio">{num(id)}</span>;
}

/* ------------------------------------------------------------ nav */

const NAV = ["Work", "Timeline", "About", "Ask"].map((l) => ({ id: l, label: l }));

export function SiteNav() {
  const [on, setOn] = useState("Work");
  return <Tabs tabs={NAV} current={on} onSelect={setOn} home={<PixelMark size={32} blink={false} title="Home" />} label="Example navigation" ledge="the nav" />;
}

/* ------------------------------------------------------------ project card */

export function Card({ w, tilt = 0 }: { w: (typeof WORK)[number]; tilt?: number }) {
  return <ProjectCard name={w.name} line={w.line} value={w.value} label={w.label} tags={w.tags} tilt={tilt} />;
}

/* ------------------------------------------------------------ the press */

// every project that has a number to press
const PRESS = NUMBERED;
const COUNT = ["None", "One", "Both", "All three", "All four", "All five", "All six"];

/** Loose pixel numbers on a plank. Click one: Tuck carries it to its project and presses it. */
export function Press() {
  const plank = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const send = (id: string) => {
    if (busy || done.includes(id)) return;
    const item = row.current!.querySelector<HTMLElement>(`[data-token="${id}"]`)!;
    const slot = row.current!.querySelector<HTMLElement>(`[data-slot="${id}"]`)!;
    setBusy(true);
    tuck.carry(item, slot, plank.current!, () => {
      setBusy(false);
      setDone((d) => [...d, id]);
    });
  };
  const reset = () => {
    row.current!.querySelectorAll<HTMLElement>("[data-token]").forEach((t) => {
      t.style.transform = "";
      t.dataset.filed = "";
      t.dataset.carried = "";
    });
    row.current!.querySelectorAll<HTMLElement>("[data-slot]").forEach((t) => (t.dataset.filled = ""));
    setDone([]);
    setBusy(false);
  };
  return (
    <div className="tm-press">
      <div className="tm-press-row" ref={row}>
        <div className="tm-press-tokens">
          {PRESS.map((w) => (
            <button key={w.id} type="button" className="tm-token" data-token={w.id} data-label={w.value} disabled={done.includes(w.id)} onClick={() => send(w.id)} aria-label={`Send ${w.value} to ${w.name}`}>
              <PixelNumber value={w.value} cell={3} punched={done.includes(w.id)} />
            </button>
          ))}
        </div>
        <div className="tm-press-slots">
          {PRESS.map((w) => (
            <div key={w.id} className="tm-slot" data-slot={w.id} data-label={w.name}>
              <span className="tm-slot-bed">{done.includes(w.id) ? <span className="tm-slot-ink">{w.value}</span> : null}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="tm-plank" ref={plank} data-ledge="the press">
        <span className="tm-plank-left">Loose pixels</span>
        <span className="tm-plank-names">
          {PRESS.map((w) => (
            <span key={w.id}>{w.name}</span>
          ))}
        </span>
      </div>
      <div className="tm-press-foot">
        <p>{done.length === PRESS.length ? `${COUNT[PRESS.length] ?? "All"} printed. He'd like that noted.` : busy ? "He's on it." : "Click a number. He carries it to the work it came from and presses it into print."}</p>
        {done.length > 0 ? (
          <Button kind="line" onClick={reset}>
            Put them back
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ ask */

export function Ask() {
  return (
    <Field
      label="Ask me something"
      placeholder="What are you building at Waters?"
      action="Send"
      mailto={{ to: EMAIL, subject: "From your site" }}
      notes={{ idle: `Goes straight to ${EMAIL}.`, typing: "Tuck is thinking about it. He won't answer; I will.", sent: "Opening your mail app." }}
      sentLine="Sent. He reads these."
      ledge="the ask slip"
    />
  );
}

/* ------------------------------------------------------------ toast */

export function CopyEmail() {
  const [open, show] = useToast();
  return (
    <>
      <Button
        kind="plain"
        onClick={() => {
          navigator.clipboard?.writeText(EMAIL).catch(() => {});
          show();
          logTuck("Copied the email.");
        }}
      >
        Copy my email
      </Button>
      <Toast open={open}>
        <b>Copied.</b> {EMAIL}
      </Toast>
    </>
  );
}

export function ToastSample() {
  return (
    <Toast open still>
      <b>Copied.</b> {EMAIL}
    </Toast>
  );
}

/* ------------------------------------------------------------ log */

/** What Tuck is up to, typed out on a receipt roll. */
export function Log() {
  const lines = useTuckLog(4);
  return (
    <div className="tm-log" aria-live="off">
      {lines.map((l, i) => (
        <p key={`${i}-${l}`} style={{ opacity: 1 - i * 0.22 }}>
          {l}
        </p>
      ))}
    </div>
  );
}

/** Buttons that ask Tuck to do things. */
export function Commands() {
  return (
    <div className="tm-cmds">
      <Button kind="plain" onClick={() => tuck.call()}>
        Call him here
      </Button>
      <Button kind="plain" onClick={tuck.wave}>
        Wave
      </Button>
      <Button kind="plain" onClick={tuck.read}>
        Read
      </Button>
      <Button kind="plain" onClick={tuck.nap}>
        Nap
      </Button>
      <Button kind="plain" onClick={tuck.cheer}>
        Cheer
      </Button>
    </div>
  );
}
