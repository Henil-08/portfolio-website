"use client";

// The free times in my calendar, and booking one (app/api/call).
import { useCallback, useEffect, useState } from "react";

export type Times = { minutes: number; days: Record<string, string[]>; sample?: boolean };
export type Who = { name: string; email: string; note: string; website: string };

export const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
/** "America/New_York" is New York to people. */
export const place = (tz: string) => tz.split("/").pop()!.replaceAll("_", " ");

/** A day as Cal.com writes it, 2027-01-05. It has no time zone: it's that day wherever you are. */
export const dayKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const dayOf = (key: string) => new Date(`${key}T12:00:00`);
export const plus = (d: Date, days: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days, 12);
export const say = (d: Date, how: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", how).format(d);
export const clock = (iso: string) => say(new Date(iso), { hour: "numeric", minute: "2-digit" }).replace(/\s?([AP])M/, (_, x: string) => ` ${x.toLowerCase()}m`);
export const longDay = (key: string) => say(dayOf(key), { weekday: "long", month: "long", day: "numeric" });

/** What's free from one day to another. `again` asks once more. */
export function useTimes(from: string, to: string) {
  const [got, setGot] = useState<{ id: string; times?: Times; error?: string } | null>(null);
  const [turn, setTurn] = useState(0);
  const id = `${from} ${to} ${turn}`;
  useEffect(() => {
    const stop = new AbortController();
    fetch(`/api/call?${new URLSearchParams({ from, to, tz: zone() })}`, { signal: stop.signal })
      .then(async (r) => {
        const body = await r.json();
        setGot(r.ok ? { id, times: body } : { id, error: body.error });
      })
      .catch(() => !stop.signal.aborted && setGot({ id, error: "I can't reach my calendar right now. Write to me instead." }));
    return () => stop.abort();
  }, [from, to, id]);
  const now = got?.id === id ? got : null;
  return { times: now?.times, error: now?.error, waiting: !now, again: useCallback(() => setTurn((n) => n + 1), []) };
}

export type Booked = { uid: string | null; sample?: boolean };

export async function book(start: string, who: Who): Promise<Booked & { error?: string; gone?: boolean }> {
  try {
    const r = await fetch("/api/call", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ start, tz: zone(), ...who }) });
    const body = await r.json();
    return r.ok ? body : { uid: null, error: body.error, gone: r.status === 409 };
  } catch {
    return { uid: null, error: "That didn't go through. Try once more." };
  }
}
