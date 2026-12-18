import { chunks, clinic } from "../../../content/clinic";
import { BOOK_MARKER, classify, systemPrompt } from "../../../lib/ground";
import { hasKey, streamAnswer } from "../../../lib/gemini";
import { clientIp, createLimiter } from "../../../lib/ratelimit";
import { validateChat } from "../../../lib/validate";

export const runtime = "nodejs";
const limit = createLimiter(12, 60_000);

const text = (body: ReadableStream | string, headers: Record<string, string> = {}, status = 200) =>
  new Response(body, {
    status,
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", ...headers },
  });

const json = (error: string, status: number, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify({ error }), { status, headers: { "content-type": "application/json", ...extra } });

// Stream a fixed string in small pieces so the demo path feels like the live one.
function fakeStream(s: string) {
  const enc = new TextEncoder();
  const words = s.split(/(\s+)/);
  return new ReadableStream({
    async start(c) {
      for (const w of words) {
        c.enqueue(enc.encode(w));
        await new Promise((r) => setTimeout(r, 18));
      }
      c.close();
    },
  });
}

export function GET() {
  return new Response(JSON.stringify({ live: hasKey() }), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
}

export async function POST(req: Request) {
  const rl = limit(clientIp(req));
  if (!rl.ok) return json("You are sending messages quickly. Try again in a moment.", 429, { "retry-after": String(rl.retryAfter) });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json("Bad request.", 400);
  }
  const v = validateChat(body);
  if (!v.ok) return json(v.error, 400);

  const turns = v.value.slice(-8);
  const question = turns[turns.length - 1].content;
  const intent = classify(question);
  const live = hasKey();
  const mode = live ? "live" : "demo";

  // Refusals, greetings and unknowns never reach the model.
  if (intent.kind !== "grounded") {
    const marker = intent.kind === "booking" ? `\n${BOOK_MARKER}` : "";
    return text(fakeStream(intent.text + marker), { "x-mode": mode, "x-kind": intent.kind, "x-sources": "" });
  }

  const sources = intent.sources.map((s) => s.chunk.id);
  const headers = { "x-mode": mode, "x-kind": "grounded", "x-sources": sources.join(",") };
  const tail = intent.wantsBooking ? `\n${BOOK_MARKER}` : "";

  if (!live) return text(fakeStream(intent.text + tail), headers);

  const context = [...intent.sources.map((s) => s.chunk), chunks.find((c) => c.id === "contact")!];
  const enc = new TextEncoder();
  try {
    const iter = streamAnswer(systemPrompt(context), turns);
    const first = await iter.next(); // fail before streaming if the key or quota is bad
    const out = new ReadableStream({
      async start(c) {
        try {
          if (!first.done) c.enqueue(enc.encode(first.value));
          for await (const piece of { [Symbol.asyncIterator]: () => iter }) c.enqueue(enc.encode(piece));
          c.enqueue(enc.encode(tail));
        } catch {
          c.enqueue(enc.encode(`\nI lost the connection. Please call ${clinic.phone}.`));
        }
        c.close();
      },
    });
    return text(out, headers);
  } catch {
    // Model unavailable: fall back to the grounded text so the visitor still gets an answer.
    return text(fakeStream(intent.text + tail), { ...headers, "x-mode": "fallback" });
  }
}
