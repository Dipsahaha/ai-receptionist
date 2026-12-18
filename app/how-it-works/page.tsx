import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const metadata: Metadata = { title: "How it works | Harbor Dental" };

const flow = readFileSync(join(process.cwd(), "n8n", "receptionist-flow.json"), "utf8");

const Arrow = () => (
  <svg className="mx-auto my-3 shrink-0 rotate-90 text-line lg:my-0 lg:rotate-0" width="40" height="24" viewBox="0 0 40 24" fill="none" aria-hidden="true">
    <path d="M2 12h34M28 5l8 7-8 7" stroke="#2F6A52" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function Node({ tag, title, children, dark }: { tag: string; title: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <div className={`rounded-[12px] border p-5 ${dark ? "on-dark border-ink bg-ink text-paper" : "border-line bg-surface"}`}>
      <p className={`label ${dark ? "!text-paper/65" : ""}`}>{tag}</p>
      <h3 className="mt-1 text-xl leading-7">{title}</h3>
      <div className={`mt-2 text-sm leading-6 ${dark ? "text-paper/80" : "text-ink-2"}`}>{children}</div>
    </div>
  );
}

const rails = [
  ["Key stays on the server", "GEMINI_API_KEY is read only inside route handlers. The browser never sees it."],
  ["500 character cap", "Checked in the browser and again on the server. Longer input is rejected, not trimmed."],
  ["Rate limit per IP", "12 chat messages a minute, 5 requests in 10 minutes for the form."],
  ["Gate before the model", "Off topic and prompt injection questions are refused by code, so the model never sees them."],
  ["Grounded answers only", "The model gets the matching lines of the clinic file and nothing else. No match means a plain I do not know with the phone number."],
  ["Low temperature", "0.2, so the same question gets the same answer."],
  ["No server storage", "Leads and chats are saved in the visitor's own browser. There is no database to leak."],
];

export default function HowItWorks() {
  return (
    <div className="mx-auto max-w-[1200px] px-6 py-12 md:px-12 md:py-20">
      <p className="label">How it works</p>
      <h1 className="mt-3 max-w-3xl text-[40px] leading-[44px] md:text-[56px] md:leading-[58px]">One clinic file, three jobs.</h1>
      <p className="mt-6 max-w-2xl text-lg leading-7 text-ink-2">
        The website, the chatbot and the reply emails all read the same file, content/clinic.ts. Change a price there and the page, the answers and the emails change together.
      </p>

      <div className="mt-14 grid items-center gap-0 lg:grid-cols-[1fr_auto_1fr_auto_1fr]">
        <div className="grid gap-4">
          <Node tag="1. Visitor" title="Website and chat">Next.js pages. A streaming chat panel and a booking form.</Node>
          <Node tag="Content" title="content/clinic.ts">Hours, prices, team, FAQ. One file, one truth.</Node>
        </div>
        <Arrow />
        <div className="grid gap-4">
          <Node tag="2. Server" title="Route handlers" dark>
            Validate input, rate limit, then the gate: refuse off topic, find the matching lines, call Gemini with only those.
          </Node>
          <Node tag="Model" title="Gemini 2.5 Flash">Writes the answer and the reply email. Falls back to the clinic file text if no key is set.</Node>
        </div>
        <Arrow />
        <div className="grid gap-4">
          <Node tag="3a. Browser" title="Dashboard">Leads, reply drafts, chat transcripts and stats, stored in localStorage.</Node>
          <Node tag="3b. Optional" title="n8n workflow">The lead is posted to a webhook. Log to Google Sheets, email the owner, email the reply.</Node>
        </div>
      </div>

      <section className="mt-24 grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <p className="label">Guardrails</p>
          <h2 className="mt-3 text-[32px] leading-10 md:text-[40px] md:leading-[46px]">Why it is safe to put on a real site.</h2>
        </div>
        <ul className="lg:col-span-8">
          {rails.map(([t, d]) => (
            <li key={t} className="grid gap-1 border-t border-line py-5 last:border-b md:grid-cols-[220px_1fr] md:gap-6">
              <h3 className="font-sans text-base font-semibold leading-6 tracking-normal">{t}</h3>
              <p className="text-ink-2">{d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-24 grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <p className="label">Automation</p>
          <h2 className="mt-3 text-[32px] leading-10 md:text-[40px] md:leading-[46px]">The n8n workflow.</h2>
          <p className="mt-4 text-ink-2">
            Import n8n/receptionist-flow.json into n8n, connect your own Google and Gmail credentials, then set N8N_WEBHOOK_URL. The file has no credentials in it.
          </p>
        </div>
        <details className="group lg:col-span-8">
          <summary className="btn btn-ghost w-fit cursor-pointer list-none [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Show workflow JSON</span>
            <span className="hidden group-open:inline">Hide workflow JSON</span>
          </summary>
          <pre tabIndex={0} className="on-dark mt-4 max-h-[420px] overflow-auto rounded-[12px] bg-ink p-5 text-[13px] leading-5 text-paper/90">{flow}</pre>
        </details>
      </section>
    </div>
  );
}
