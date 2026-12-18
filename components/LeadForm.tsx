"use client";
import Link from "next/link";
import { useId, useState } from "react";
import { clinic, services } from "../content/clinic";
import { submitLead } from "../lib/client";
import type { Lead } from "../lib/store";
import { MAX_INPUT, validateLead } from "../lib/validate";

type Props = { compact?: boolean; source?: "form" | "chat"; defaultMessage?: string; onDone?: (l: Lead) => void };

export function LeadForm({ compact, source = "form", defaultMessage = "", onDone }: Props) {
  const uid = useId();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Lead | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const input = { ...f, source };
    const v = validateLead(input);
    const next: Record<string, string> = {};
    if (!v.ok) {
      if (/name/i.test(v.error)) next.name = v.error;
      else if (/email/i.test(v.error)) next.email = v.error;
      else if (/phone/i.test(v.error)) next.phone = v.error;
      else next.message = v.error;
    }
    setErrors(next);
    setFormError("");
    if (!v.ok) {
      (e.currentTarget.querySelector(`[name="${Object.keys(next)[0]}"]`) as HTMLElement | null)?.focus();
      return;
    }
    setBusy(true);
    const r = await submitLead(v.value);
    setBusy(false);
    if (!r.ok) return setFormError(r.error);
    setDone(r.lead);
    onDone?.(r.lead);
  }

  if (done) return <Sent lead={done} compact={compact} />;

  const id = (n: string) => `${uid}-${n}`;
  const err = (n: string) => errors[n] && (
    <p id={id(`${n}-err`)} className="mt-1 flex items-center gap-1 text-sm text-alert" role="alert">
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M7 4v3.5M7 9.5v.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
      {errors[n]}
    </p>
  );
  const aria = (n: string) => ({ "aria-invalid": errors[n] ? true : undefined, "aria-describedby": errors[n] ? id(`${n}-err`) : undefined });

  return (
    <form onSubmit={onSubmit} noValidate className={compact ? "grid gap-3" : "grid gap-5 sm:grid-cols-2"}>
      <div>
        <label htmlFor={id("name")} className="text-sm font-semibold">Full name</label>
        <input id={id("name")} name="name" autoComplete="name" required className="field mt-1" {...aria("name")} />
        {err("name")}
      </div>
      <div>
        <label htmlFor={id("email")} className="text-sm font-semibold">Email</label>
        <input id={id("email")} name="email" type="email" autoComplete="email" required className="field mt-1" {...aria("email")} />
        {err("email")}
      </div>
      {!compact && (
        <div>
          <label htmlFor={id("phone")} className="text-sm font-semibold">Phone <span className="font-normal text-muted">(optional)</span></label>
          <input id={id("phone")} name="phone" type="tel" autoComplete="tel" className="field mt-1" {...aria("phone")} />
          {err("phone")}
        </div>
      )}
      <div>
        <label htmlFor={id("service")} className="text-sm font-semibold">What do you need?</label>
        <select id={id("service")} name="service" className="field mt-1" defaultValue={services[0].name}>
          {services.map((s) => <option key={s.id}>{s.name}</option>)}
        </select>
      </div>
      <div className={compact ? "" : "sm:col-span-2"}>
        <label htmlFor={id("preferred")} className="text-sm font-semibold">Best day or time <span className="font-normal text-muted">(optional)</span></label>
        <input id={id("preferred")} name="preferred" placeholder="Thursday after 5 pm" className="field mt-1" />
      </div>
      {!compact && (
        <div className="sm:col-span-2">
          <label htmlFor={id("message")} className="text-sm font-semibold">Anything we should know?</label>
          <textarea id={id("message")} name="message" maxLength={MAX_INPUT} defaultValue={defaultMessage} className="field mt-1" {...aria("message")} />
          {err("message")}
        </div>
      )}
      <div className={compact ? "" : "sm:col-span-2"}>
        {formError && (
          <p role="alert" className="mb-3 rounded bg-alert-soft px-4 py-3 text-sm text-alert">{formError} Or call us on {clinic.phone}.</p>
        )}
        <button type="submit" disabled={busy} className="btn btn-primary w-full sm:w-auto">
          {busy ? "Writing your reply..." : "Send request"}
        </button>
        <p className="mt-3 text-sm text-muted">Demo only. Your details stay in this browser and are used once to write the reply below.</p>
      </div>
    </form>
  );
}

function Sent({ lead, compact }: { lead: Lead; compact?: boolean }) {
  return (
    <div className="rise" aria-live="polite">
      <p className="flex items-center gap-2 font-semibold text-accent-deep">
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#DCE8DF" /><path d="M6 10.5l2.7 2.7L14 7.8" stroke="#214B3A" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        Request received in {lead.responseSec} {lead.responseSec === 1 ? "second" : "seconds"}
      </p>
      <p className="mt-1 text-sm text-ink-2">This is the email the receptionist wrote to {lead.email}. It is also in your dashboard.</p>
      <div className={`mt-4 rounded-[12px] border border-line bg-surface ${compact ? "p-4" : "p-6"}`}>
        <p className="label">Subject</p>
        <p className="font-semibold">{lead.reply.subject}</p>
        <hr className="my-3 border-line" />
        <p className="whitespace-pre-line text-[15px] leading-6 text-ink-2">{lead.reply.body}</p>
      </div>
      <Link href="/dashboard" className="btn btn-ghost mt-4 w-full sm:w-auto">See it in the dashboard</Link>
    </div>
  );
}
