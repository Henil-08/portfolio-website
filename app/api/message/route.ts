// A message from the site to my inbox, through Resend. RESEND_API_KEY in .env.local belongs to an account under
// my own address, and until the site has a domain Resend sends to that address only, which is all this needs.
// Without a key it answers {mail: true}, and the page opens the visitor's own mail app instead.
import { profile } from "@/content/profile";
import { clientIp, hit } from "@/lib/ratelimit";

const DAY = 86_400_000;
const no = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return no("Write to me from the page itself.", 403);
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const text = (k: string, max: number) => (typeof b?.[k] === "string" ? (b[k] as string).trim().slice(0, max) : "");
  const [about, message, email] = [text("about", 60).replace(/\s+/g, " "), text("message", 5000), text("email", 200)];
  // a field people can't see: only a robot fills it
  if (text("website", 10)) return Response.json({ sent: true });
  if (message.length < 2) return no("Write something first.", 400);
  const key = process.env.RESEND_API_KEY;
  if (!key) return Response.json({ mail: true });
  if (!/^\S+@\S+\.\S+$/.test(email)) return no("I need your email to answer.", 400);
  const ip = clientIp(req);
  if (!hit(`message:${ip}`, 3, 60_000) || !hit(`message-day:${ip}`, 10, DAY) || !hit("message-day", 90, DAY)) return Response.json({ mail: true });

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({ from: "Portfolio <onboarding@resend.dev>", to: [profile.email], reply_to: email, subject: `${about || "Hi"}, from ${email}`, text: message }),
    signal: AbortSignal.timeout(12_000),
  }).catch(() => null);
  if (res?.ok) return Response.json({ sent: true });
  console.warn(`message: Resend said ${res?.status ?? "nothing"}`);
  return Response.json({ mail: true });
}
