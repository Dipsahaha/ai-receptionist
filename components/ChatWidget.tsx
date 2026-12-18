"use client";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { chunks, clinic, suggestedQuestions } from "../content/clinic";
import { saveChat, type Chat } from "../lib/store";
import { MAX_INPUT } from "../lib/validate";
import { LeadForm } from "./LeadForm";

type Msg = { role: "user" | "assistant"; content: string; sources?: string[]; book?: boolean; error?: boolean };
const GREETING: Msg = { role: "assistant", content: `Hello, I am the ${clinic.name} receptionist. Ask me about hours, prices, insurance or booking.` };
const MARKER = "[[BOOK]]";
const title = (id: string) => chunks.find((c) => c.id === id)?.title ?? id;

export const OPEN_EVENT = "harbor:open-chat";
export const openChat = (prompt?: string) => window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: { prompt } }));

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState<boolean | null>(null);
  const path = usePathname();
  const [heroSeen, setHeroSeen] = useState(false);
  const chatId = useRef(`chat-${Date.now()}`);
  const started = useRef(Date.now());
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const msgsRef = useRef(msgs);
  msgsRef.current = msgs;

  const send = useCallback(async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    setInput("");
    setBusy(true);
    const history = [...msgsRef.current.filter((m) => !m.error), { role: "user" as const, content }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    const patch = (p: Partial<Msg>) => setMsgs((m) => [...m.slice(0, -1), { ...m[m.length - 1], ...p }]);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-8).map(({ role, content }) => ({ role, content })) }),
      });
      if (!res.ok || !res.body) {
        const e = await res.json().catch(() => ({}));
        patch({ content: e.error ?? "Something went wrong. Please try again.", error: true });
        return;
      }
      setLive(res.headers.get("x-mode") === "live");
      const sources = (res.headers.get("x-sources") ?? "").split(",").filter(Boolean);
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        patch({ content: acc.replace(MARKER, "").trim(), sources, book: acc.includes(MARKER) });
      }
      const final: Msg[] = [...history, { role: "assistant", content: acc.replace(MARKER, "").trim(), sources, book: acc.includes(MARKER) }];
      const chat: Chat = { id: chatId.current, startedAt: started.current, messages: final.map(({ role, content }) => ({ role, content })) };
      saveChat(chat);
    } catch {
      patch({ content: `I could not reach the server. Please try again or call ${clinic.phone}.`, error: true });
    } finally {
      setBusy(false);
    }
  }, [busy]);

  useEffect(() => {
    const h = (e: Event) => {
      setOpen(true);
      const p = (e as CustomEvent).detail?.prompt as string | undefined;
      if (p) setTimeout(() => send(p), 250);
    };
    window.addEventListener(OPEN_EVENT, h);
    return () => window.removeEventListener(OPEN_EVENT, h);
  }, [send]);

  // Hide the launcher while the hero example is on screen so the two never overlap.
  useEffect(() => {
    const el = document.getElementById("hero-chat");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setHeroSeen(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [path]);

  useEffect(() => {
    if (!open) return;
    fetch("/api/chat").then((r) => r.json()).then((d) => setLive(d.live)).catch(() => {});
    inputRef.current?.focus();
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        launcher.current?.focus();
      }
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [msgs, busy]);

  return (
    <>
      {!open && !(heroSeen && path === "/") && path !== "/dashboard" && (
        <button
          ref={launcher}
          onClick={() => setOpen(true)}
          className="fixed bottom-4 right-4 z-40 flex h-14 items-center gap-3 rounded-full bg-ink pl-5 pr-6 font-semibold text-paper shadow-[0_8px_24px_rgba(22,35,31,0.25)] ring-1 ring-paper/40 transition-colors hover:bg-accent-deep md:bottom-6 md:right-6 on-dark"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 4.5A1.5 1.5 0 014.5 3h11A1.5 1.5 0 0117 4.5v7a1.5 1.5 0 01-1.5 1.5H9l-4 3.5V13h-.5A1.5 1.5 0 013 11.5v-7z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
          Ask the receptionist
        </button>
      )}
      {open && (
        <section
          role="dialog"
          aria-label={`${clinic.name} receptionist chat`}
          className="rise fixed inset-0 z-50 flex flex-col bg-surface md:inset-auto md:bottom-6 md:right-6 md:h-[640px] md:max-h-[calc(100vh-48px)] md:w-[420px] md:rounded-[12px] md:border md:border-line md:shadow-[0_24px_64px_rgba(22,35,31,0.22)]"
        >
          <header className="on-dark flex items-start justify-between gap-4 bg-ink px-5 py-4 text-paper md:rounded-t-[12px]">
            <div>
              <p className="font-serif text-lg leading-6">Receptionist</p>
              <p className="mt-0.5 flex items-center gap-2 text-[13px] leading-5 text-paper/75">
                <span className="h-2 w-2 rounded-full bg-[#7fc4a3]" aria-hidden="true" />
                {clinic.name}, answers from the clinic file
              </p>
            </div>
            <button onClick={() => { setOpen(false); launcher.current?.focus(); }} aria-label="Close chat" className="-mr-2 flex h-10 w-10 items-center justify-center rounded text-paper/80 hover:text-paper">
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </header>

          {live === false && (
            <p className="border-b border-line bg-alert-soft px-5 py-3 text-[13px] leading-5 text-alert" role="status">
              <strong>Demo key missing.</strong> No Gemini key is set on this server, so answers come straight from the clinic file without the model.
            </p>
          )}

          <div ref={logRef} role="log" aria-live="polite" aria-label="Conversation" className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            {msgs.map((m, i) => (
              <Bubble key={i} m={m} last={i === msgs.length - 1} busy={busy} />
            ))}
            {msgs.length === 1 && (
              <div className="pt-2">
                <p className="label mb-2">Try asking</p>
                <div className="flex flex-wrap gap-2">
                  {suggestedQuestions.map((q) => (
                    <button key={q} onClick={() => send(q)} className="rounded-full border border-line bg-paper px-3 py-2 text-left text-sm font-medium text-ink-2 transition-colors hover:border-accent hover:text-accent-deep">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="border-t border-line bg-paper px-4 py-3 md:rounded-b-[12px]"
          >
            <div className="flex items-end gap-2">
              <label htmlFor="chat-input" className="sr-only">Your message</label>
              <textarea
                id="chat-input"
                ref={inputRef}
                value={input}
                rows={1}
                maxLength={MAX_INPUT}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                placeholder="Ask about hours, prices, booking"
                className="field !h-12 !min-h-0 flex-1 resize-none overflow-hidden !py-[11px]"
              />
              <button type="submit" disabled={busy || !input.trim()} className="btn btn-primary !px-4" aria-label="Send message">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M2 9h13M10 4l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </button>
            </div>
            {input.length > 400 && <p className="mt-1 text-xs text-muted tnum">{input.length} / {MAX_INPUT}</p>}
          </form>
        </section>
      )}
    </>
  );
}

function Bubble({ m, last, busy }: { m: Msg; last: boolean; busy: boolean }) {
  const mine = m.role === "user";
  const typing = last && busy && !m.content;
  return (
    <div className={`rise flex flex-col ${mine ? "items-end" : "items-start"}`}>
      <div
        className={`max-w-[88%] rounded-[12px] px-4 py-3 text-[15px] leading-6 ${
          mine ? "rounded-br-[4px] bg-ink text-paper" : m.error ? "rounded-bl-[4px] border border-alert/40 bg-alert-soft text-alert" : "rounded-bl-[4px] border border-line bg-paper text-ink"
        }`}
      >
        {typing ? (
          <span className="dots flex gap-1 py-1.5" role="status" aria-label="Receptionist is typing">
            <span className="h-1.5 w-1.5 rounded-full bg-muted" /><span className="h-1.5 w-1.5 rounded-full bg-muted" /><span className="h-1.5 w-1.5 rounded-full bg-muted" />
          </span>
        ) : (
          m.content
        )}
      </div>
      {!mine && m.sources && m.sources.length > 0 && !(last && busy) && (
        <p className="mt-2 flex max-w-[88%] flex-wrap items-center gap-1.5 text-xs text-muted">
          <span>From</span>
          {m.sources.map((s) => <span key={s} className="chip">{title(s)}</span>)}
        </p>
      )}
      {m.book && !(last && busy) && (
        <div className="mt-3 w-full rounded-[12px] border border-line bg-surface p-4">
          <p className="label mb-3">Booking request</p>
          <LeadForm compact source="chat" />
        </div>
      )}
    </div>
  );
}
