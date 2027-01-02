// Booking a call with me, on Cal.com (API v2), so the site can show it in its own design. CAL_LINK in .env.local
// says whose calendar and which call, like "henil/30min": what comes after cal.com/. Both calls are open to
// anyone for a public event, so there's no key. Cal.com sends the invites, and its page changes or cancels one.
//   GET  ?from=2027-01-04&to=2027-01-18&tz=America/Chicago   the free times of each day
//   POST {start, name, email, note, tz}                      books one
// Without CAL_LINK, development gets made-up times marked `sample` and books nothing; production says it's closed.
import { clientIp, hit } from "@/lib/ratelimit";

const API = "https://api.cal.com/v2";
const DAY = 86_400_000;
const no = (error: string, status: number) => Response.json({ error }, { status, headers: { "cache-control": "no-store" } });
const LATER = "I can't reach my calendar right now. Write to me instead.";

const link = () => {
  const [user, event] = (process.env.CAL_LINK ?? "").replace(/^(https?:\/\/)?(www\.)?cal\.com\//, "").split("/");
  return user && event ? { username: user, eventTypeSlug: event } : null;
};
const ours = (req: Request) => [null, "same-origin", "none"].includes(req.headers.get("sec-fetch-site"));
const isZone = (tz: string) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
};

type Days = Record<string, string[]>;
type Times = { minutes: number; days: Days; sample?: true };
const kept = new Map<string, { at: number; times: Times }>();

const cal = (path: string, version: string, init?: RequestInit) =>
  fetch(`${API}${path}`, { ...init, headers: { "cal-api-version": version, "content-type": "application/json" }, cache: "no-store", signal: AbortSignal.timeout(12_000) }).catch(() => null);

/** How long the call is. It doesn't change, so it's asked once. */
let length: Promise<number> | null = null;
const minutes = (who: NonNullable<ReturnType<typeof link>>) =>
  (length ??= cal(`/event-types?username=${encodeURIComponent(who.username)}&eventSlug=${encodeURIComponent(who.eventTypeSlug)}`, "2024-06-14")
    .then((r) => (r?.ok ? r.json() : Promise.reject(new Error("no event"))))
    .then((b: { data: { lengthInMinutes: number }[] }) => b.data[0].lengthInMinutes)
    .catch(() => {
      length = null;
      return 30;
    }));

/** Weekdays, ten to four thirty in Boston in winter, with some gone. Never the same as anybody's calendar. */
function sample(from: string, to: string, tz: string): Times {
  const days: Days = {};
  const key = new Intl.DateTimeFormat("en-CA", { timeZone: tz });
  for (let d = Date.parse(from); d <= Date.parse(to); d += DAY) {
    const day = new Date(d);
    if ([0, 6].includes(day.getUTCDay())) continue;
    for (let i = 0; i < 14; i++) {
      const at = new Date(d + (15 + i / 2) * 3_600_000);
      if (+at < Date.now() + 7_200_000 || (day.getUTCDate() * 7 + i * 5) % 4 === 0) continue;
      (days[key.format(at)] ??= []).push(at.toISOString());
    }
  }
  return { minutes: 30, days, sample: true };
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const [from, to, tz] = ["from", "to", "tz"].map((k) => q.get(k) ?? "");
  const span = Date.parse(to) - Date.parse(from);
  if (!/^\d{4}-\d\d-\d\d$/.test(from) || !/^\d{4}-\d\d-\d\d$/.test(to) || !(span >= 0 && span <= 45 * DAY) || !isZone(tz)) return no("Which days?", 400);
  if (!hit(`call:${clientIp(req)}`, 40, 60_000)) return no("Give me a minute, then try again.", 429);
  const who = link();
  if (!who) return process.env.NODE_ENV === "production" ? no(LATER, 503) : Response.json(sample(from, to, tz));

  const id = [from, to, tz].join();
  const old = kept.get(id);
  if (old && Date.now() - old.at < 30_000) return Response.json(old.times);
  const [res, long] = await Promise.all([cal(`/slots?${new URLSearchParams({ ...who, start: from, end: to, timeZone: tz })}`, "2024-09-04"), minutes(who)]);
  const body = (await res?.json().catch(() => null)) as { data?: Record<string, { start: string }[]> } | null;
  if (!res?.ok || !body?.data) {
    console.warn(`call: Cal.com said ${res?.status ?? "nothing"}`);
    return no(LATER, 502);
  }
  const times: Times = { minutes: long, days: Object.fromEntries(Object.entries(body.data).map(([day, all]) => [day, all.map((s) => new Date(s.start).toISOString())])) };
  if (kept.size > 200) kept.clear();
  kept.set(id, { at: Date.now(), times });
  return Response.json(times);
}

export async function POST(req: Request) {
  if (!ours(req)) return no("Book from the page itself.", 403);
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const text = (k: string, max: number) => (typeof b?.[k] === "string" ? (b[k] as string).trim().slice(0, max) : "");
  const [name, email, note, tz, start] = [text("name", 100), text("email", 200), text("note", 1000), text("tz", 60), text("start", 40)];
  // a field people can't see: only a robot fills it
  if (text("website", 10)) return Response.json({ uid: null });
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) return no("I need your name and an email for the invite.", 400);
  if (!(Date.parse(start) > Date.now()) || !isZone(tz)) return no("Pick a time first.", 400);
  const ip = clientIp(req);
  if (!hit(`book:${ip}`, 3, 60_000) || !hit(`book-day:${ip}`, 8, DAY)) return no("That's a lot of calls. Write to me instead.", 429);
  const who = link();
  if (!who) return process.env.NODE_ENV === "production" ? no(LATER, 503) : Response.json({ uid: null, sample: true });

  // the title is a field Cal.com requires, though its own page fills it in by itself
  const res = await cal("/bookings", "2026-02-25", {
    method: "POST",
    body: JSON.stringify({ ...who, start: new Date(start).toISOString(), attendee: { name, email, timeZone: tz, language: "en" }, bookingFieldsResponses: { title: `Call with ${name}`, ...(note ? { notes: note } : {}) } }),
  });
  kept.clear();
  const out = (await res?.json().catch(() => null)) as { data?: { uid?: string }; error?: { message?: string } } | null;
  if (res?.ok && out?.data?.uid) return Response.json({ uid: out.data.uid });
  console.warn(`call: booking said ${res?.status ?? "nothing"} ${out?.error?.message ?? ""}`);
  // a 400 is also what it says to a form it doesn't like, so a time is gone only when it says so
  const gone = res?.status === 409 || (res?.status === 400 && /already has booking|not available|no_available|booking_conflict/i.test(out?.error?.message ?? ""));
  return gone ? no("That time just went. Pick another one.", 409) : no(LATER, 502);
}
