// In-memory limits. Fine for the one container this runs in; a second one would need shared storage.
type Bucket = { count: number; reset: number };
const buckets = new Map<string, Bucket>();

/** Count one hit on `key`; false once it's had `limit` of them in the last `windowMs`. */
export function hit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (buckets.size > 5000) for (const [k, b] of buckets) if (b.reset < now) buckets.delete(k);
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (b.count >= limit) return false;
  b.count++;
  return true;
}

export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "anon";
