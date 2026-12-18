"use client";
import Link from "next/link";
import { useState } from "react";
import { chatStore, leadStore, resetDemoData, updateLead, useHydrated, type Chat, type Lead, type Status } from "../lib/store";

const STATUS: { id: Status; label: string; dot: string }[] = [
  { id: "new", label: "New", dot: "bg-alert" },
  { id: "replied", label: "Replied", dot: "bg-accent" },
  { id: "booked", label: "Booked", dot: "bg-ink" },
];
const DAY = 86_400_000;

function ago(t: number) {
  const m = Math.round((Date.now() - t) / 60_000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return `${d} ${d === 1 ? "day" : "days"} ago`;
}
const median = (a: number[]) => {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)];
};

export function Dashboard() {
  const hydrated = useHydrated();
  const leads = leadStore.use();
  const chats = chatStore.use();
  const [tab, setTab] = useState<"leads" | "chats">("leads");
  const [filter, setFilter] = useState<Status | "all">("all");
  const [sel, setSel] = useState<string | null>(null);
  const [now] = useState(Date.now);

  if (!hydrated) return <Skeleton />;

  const week = leads.filter((l) => now - l.createdAt < 7 * DAY);
  const booked = leads.filter((l) => l.status === "booked").length;
  const shown = leads.filter((l) => filter === "all" || l.status === filter);
  const lead = leads.find((l) => l.id === sel) ?? (sel === null ? shown[0] : undefined);
  const chat = chats.find((c) => c.id === sel) ?? (sel === null ? chats[0] : undefined);
  const days = Array.from({ length: 7 }, (_, i) => {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const from = start.getTime() - (6 - i) * DAY;
    return { label: new Date(from).toLocaleDateString("en", { weekday: "short" }), n: leads.filter((l) => l.createdAt >= from && l.createdAt < from + DAY).length };
  });
  const max = Math.max(1, ...days.map((d) => d.n));

  return (
    <div className="mx-auto max-w-[1200px] px-6 py-10 md:px-12 md:py-16">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="label">Front desk</p>
          <h1 className="mt-2 text-[36px] leading-10 md:text-[48px] md:leading-[52px]">Leads and conversations</h1>
        </div>
        <p className="max-w-sm text-sm text-muted">Sample data plus anything you send. It lives in this browser only. <button onClick={resetDemoData} className="font-semibold text-accent underline underline-offset-4">Reset demo data</button></p>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-12">
        <dl className="grid grid-cols-2 gap-4 md:col-span-7 md:grid-cols-4 lg:col-span-8">
          {[
            [String(week.length), "Leads, last 7 days"],
            [`${median(leads.map((l) => l.responseSec))} s`, "Median time to reply"],
            [`${leads.length ? Math.round((booked / leads.length) * 100) : 0}%`, "Booked"],
            [String(chats.length), "Chat conversations"],
          ].map(([v, k]) => (
            <div key={k} className="rounded-[12px] border border-line bg-surface p-5">
              <dd className="font-serif text-[36px] leading-10 tnum">{v}</dd>
              <dt className="mt-1 text-sm leading-5 text-muted">{k}</dt>
            </div>
          ))}
        </dl>
        <figure className="rounded-[12px] border border-line bg-surface p-5 md:col-span-5 lg:col-span-4">
          <figcaption className="label">Leads per day</figcaption>
          <svg viewBox="0 0 196 72" className="mt-3 h-[72px] w-full" role="img" aria-label={`Leads per day, last 7 days: ${days.map((d) => `${d.label} ${d.n}`).join(", ")}`}>
            {days.map((d, i) => {
              const h = Math.max(2, (d.n / max) * 56);
              return <rect key={i} x={i * 28 + 4} y={60 - h} width="20" height={h} rx="2" fill={i === 6 ? "#2F6A52" : "#16231F"} opacity={d.n ? 1 : 0.15} />;
            })}
            {days.map((d, i) => <text key={i} x={i * 28 + 14} y="71" textAnchor="middle" fontSize="8" fill="#5B6862">{d.label[0]}</text>)}
          </svg>
        </figure>
      </div>

      <div role="tablist" aria-label="Dashboard view" className="mt-12 flex gap-6 border-b border-line">
        {(["leads", "chats"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => { setTab(t); setSel(null); }}
            className={`-mb-px border-b-2 pb-3 font-semibold capitalize transition-colors ${tab === t ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"}`}
          >
            {t} <span className="tnum font-normal text-muted">{t === "leads" ? leads.length : chats.length}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className={`lg:col-span-5 ${sel ? "hidden lg:block" : ""}`}>
          {tab === "leads" && (
            <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
              {(["all", ...STATUS.map((s) => s.id)] as const).map((f) => (
                <button key={f} aria-pressed={filter === f} onClick={() => { setFilter(f); setSel(null); }}
                  className={`rounded-full border px-3 py-1.5 text-sm font-semibold capitalize transition-colors ${filter === f ? "border-ink bg-ink text-paper" : "border-line text-ink-2 hover:border-ink"}`}>
                  {f}
                </button>
              ))}
            </div>
          )}
          {tab === "leads" ? (
            shown.length ? (
              <ul className="overflow-hidden rounded-[12px] border border-line bg-surface">
                {shown.map((l) => <LeadRow key={l.id} l={l} active={lead?.id === l.id} onClick={() => setSel(l.id)} />)}
              </ul>
            ) : <Empty title="No leads here" body="Send a request from the clinic page and it shows up in this list within a second." />
          ) : chats.length ? (
            <ul className="overflow-hidden rounded-[12px] border border-line bg-surface">
              {chats.map((c) => (
                <li key={c.id} className="border-t border-line first:border-t-0">
                  <button onClick={() => setSel(c.id)} aria-current={chat?.id === c.id} className={`w-full px-5 py-4 text-left transition-colors hover:bg-paper ${chat?.id === c.id ? "bg-paper" : ""}`}>
                    <span className="flex justify-between gap-3 text-xs text-muted"><span>{c.seeded ? "Sample chat" : "Your chat"}</span><span>{ago(c.startedAt)}</span></span>
                    <span className="mt-1 block truncate font-semibold">{c.messages.find((m) => m.role === "user")?.content}</span>
                    <span className="block text-sm text-muted tnum">{c.messages.length} messages</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : <Empty title="No chats yet" body="Open the receptionist chat on any page and ask a question. The transcript appears here." />}
        </div>

        <div className={`lg:col-span-7 ${sel ? "" : "hidden lg:block"}`}>
          <button onClick={() => setSel(null)} className="mb-4 flex items-center gap-2 text-sm font-semibold text-accent lg:hidden">
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
            Back to list
          </button>
          {tab === "leads" ? (lead ? <LeadDetail l={lead} /> : <Empty title="Select a lead" body="Pick one on the left to see the message and the reply the AI wrote." />) : chat ? <ChatDetail c={chat} /> : <Empty title="Select a chat" body="Pick one on the left to read the transcript." />}
        </div>
      </div>
    </div>
  );
}

function LeadRow({ l, active, onClick }: { l: Lead; active: boolean; onClick: () => void }) {
  const s = STATUS.find((x) => x.id === l.status)!;
  return (
    <li className="border-t border-line first:border-t-0">
      <button onClick={onClick} aria-current={active} className={`w-full px-5 py-4 text-left transition-colors hover:bg-paper ${active ? "bg-paper" : ""}`}>
        <span className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 font-semibold">
            <span className={`h-2 w-2 rounded-full ${s.dot}`} aria-hidden="true" />
            {l.name}
            {l.mine && <span className="chip">You</span>}
          </span>
          <span className="shrink-0 text-xs text-muted">{ago(l.createdAt)}</span>
        </span>
        <span className="mt-1 block truncate text-sm text-ink-2">{l.service}</span>
        <span className="mt-0.5 flex justify-between text-xs text-muted"><span>{s.label}, via {l.source}</span><span className="tnum">replied in {l.responseSec} s</span></span>
      </button>
    </li>
  );
}

function LeadDetail({ l }: { l: Lead }) {
  const [copied, setCopied] = useState(false);
  return (
    <article className="rounded-[12px] border border-line bg-surface">
      <header className="flex flex-col gap-4 border-b border-line p-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-[28px] leading-9">{l.name}</h2>
          <p className="mt-1 text-sm text-muted">{l.email}{l.phone && `  ·  ${l.phone}`}</p>
        </div>
        <div role="group" aria-label="Status" className="flex shrink-0 rounded border border-line bg-paper p-1">
          {STATUS.map((s) => (
            <button key={s.id} aria-pressed={l.status === s.id} onClick={() => updateLead(l.id, { status: s.id })}
              className={`rounded-[3px] px-3 py-1.5 text-sm font-semibold transition-colors ${l.status === s.id ? "bg-ink text-paper" : "text-ink-2 hover:text-ink"}`}>
              {s.label}
            </button>
          ))}
        </div>
      </header>
      <dl className="grid gap-5 p-6 sm:grid-cols-2">
        <div><dt className="label">Wants</dt><dd className="mt-1 font-semibold">{l.service}</dd></div>
        <div><dt className="label">Best time</dt><dd className="mt-1 font-semibold">{l.preferred || "Not given"}</dd></div>
        <div className="sm:col-span-2"><dt className="label">Message</dt><dd className="mt-1 text-ink-2">{l.message || "No message."}</dd></div>
      </dl>
      <div className="border-t border-line p-6">
        <div className="flex items-center justify-between gap-4">
          <p className="label">AI reply draft</p>
          <p className="chip tnum">Written in {l.responseSec} s</p>
        </div>
        <div className="mt-3 rounded-[8px] border border-line bg-paper p-5">
          <p className="text-sm text-muted">To {l.email}</p>
          <p className="mt-1 font-semibold">{l.reply.subject}</p>
          <p className="mt-4 whitespace-pre-line text-[15px] leading-6 text-ink-2">{l.reply.body}</p>
        </div>
        <button
          className="btn btn-ghost mt-4 !h-10 !px-4 !text-sm"
          onClick={() => { navigator.clipboard?.writeText(`Subject: ${l.reply.subject}\n\n${l.reply.body}`); setCopied(true); setTimeout(() => setCopied(false), 1800); }}
        >
          {copied ? "Copied" : "Copy reply"}
        </button>
      </div>
    </article>
  );
}

function ChatDetail({ c }: { c: Chat }) {
  return (
    <article className="rounded-[12px] border border-line bg-surface p-6">
      <p className="label">Transcript, {ago(c.startedAt)}</p>
      <div className="mt-4 space-y-3">
        {c.messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : ""}`}>
            <p className={`max-w-[85%] rounded-[12px] px-4 py-3 text-[15px] leading-6 ${m.role === "user" ? "rounded-br-[4px] bg-ink text-paper" : "rounded-bl-[4px] border border-line bg-paper"}`}>{m.content}</p>
          </div>
        ))}
      </div>
    </article>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-[12px] border border-dashed border-line px-6 py-12 text-center">
      <p className="font-serif text-2xl">{title}</p>
      <p className="mx-auto mt-2 max-w-xs text-sm text-muted">{body}</p>
      <Link href="/#book" className="mt-4 inline-block text-sm font-semibold text-accent underline underline-offset-4">Go to the request form</Link>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-16 md:px-12" aria-busy="true" aria-label="Loading dashboard">
      <div className="h-12 w-72 rounded bg-paper-2" />
      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-28 rounded-[12px] bg-paper-2" />)}</div>
    </div>
  );
}
