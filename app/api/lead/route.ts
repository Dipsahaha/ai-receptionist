import { clientIp, createLimiter } from "../../../lib/ratelimit";
import { makeReply } from "../../../lib/reply";
import { validateLead } from "../../../lib/validate";

export const runtime = "nodejs";
const limit = createLimiter(5, 10 * 60_000);

const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...headers } });

async function forward(payload: unknown) {
  const url = process.env.N8N_WEBHOOK_URL;
  if (!url || !/^https?:\/\//.test(url)) return false;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  const rl = limit(clientIp(req));
  if (!rl.ok) return json({ error: "Too many requests from this address. Please try again later." }, 429, { "retry-after": String(rl.retryAfter) });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json({ error: "Bad request." }, 400);
  }
  const v = validateLead(body);
  if (!v.ok) return json({ error: v.error }, 400);

  const started = Date.now();
  const reply = await makeReply(v.value);
  const forwarded = await forward({ lead: v.value, reply, receivedAt: new Date(started).toISOString() });
  return json({ reply, forwarded, ms: Date.now() - started });
}
