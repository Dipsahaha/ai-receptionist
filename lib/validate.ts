export const MAX_INPUT = 500;
export const MAX_TURNS = 12;

export type ChatMessage = { role: "user" | "assistant"; content: string };
export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

const clean = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim();

export function validateChat(body: unknown): Result<ChatMessage[]> {
  const raw = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(raw) || raw.length === 0) return { ok: false, error: "Send at least one message." };
  if (raw.length > MAX_TURNS) return { ok: false, error: "This chat is too long. Start a new one." };
  const messages: ChatMessage[] = [];
  for (const m of raw) {
    const role = (m as ChatMessage)?.role;
    const content = (m as ChatMessage)?.content;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") {
      return { ok: false, error: "Messages are not in the right shape." };
    }
    const text = clean(content);
    if (!text) return { ok: false, error: "Empty messages are not allowed." };
    if (text.length > MAX_INPUT) return { ok: false, error: `Keep each message under ${MAX_INPUT} characters.` };
    messages.push({ role, content: text });
  }
  if (messages[messages.length - 1].role !== "user") return { ok: false, error: "The last message must be from you." };
  return { ok: true, value: messages };
}

export type LeadInput = {
  name: string;
  email: string;
  phone: string;
  service: string;
  preferred: string;
  message: string;
  source: "form" | "chat";
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateLead(body: unknown): Result<LeadInput> {
  const b = (body ?? {}) as Record<string, unknown>;
  const str = (k: string, max: number) => (typeof b[k] === "string" ? clean(b[k] as string).slice(0, max) : "");
  const name = str("name", 80);
  const email = str("email", 120);
  const phone = str("phone", 30);
  if (name.length < 2) return { ok: false, error: "Please add your name." };
  if (!EMAIL.test(email)) return { ok: false, error: "That email does not look right." };
  if (phone && !/^[0-9+()\-.\s]{7,20}$/.test(phone)) return { ok: false, error: "That phone number does not look right." };
  const message = str("message", MAX_INPUT);
  if ((b.message as string | undefined)?.length && (b.message as string).length > MAX_INPUT) {
    return { ok: false, error: `Keep your message under ${MAX_INPUT} characters.` };
  }
  return {
    ok: true,
    value: {
      name,
      email,
      phone,
      service: str("service", 80),
      preferred: str("preferred", 80),
      message,
      source: b.source === "chat" ? "chat" : "form",
    },
  };
}
