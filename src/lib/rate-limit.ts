const WINDOW_MS = 10 * 60 * 1000;
// Generous on purpose: a whole class may share one school IP address.
const MAX_REQUESTS = 60;

const hits = new Map<string, number[]>();

/** Best-effort, per-instance protection of the paid API key. */
export function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  const limited = recent.length >= MAX_REQUESTS;
  if (!limited) recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(key, recent);
  return limited;
}
