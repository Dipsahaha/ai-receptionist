"use client";
import { addLead, type Lead } from "./store";
import type { LeadInput } from "./validate";

export type SubmitResult = { ok: true; lead: Lead; forwarded: boolean } | { ok: false; error: string };

// Sends the lead to the server for the AI reply, then keeps it in this browser only.
export async function submitLead(input: LeadInput): Promise<SubmitResult> {
  try {
    const res = await fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(input) });
    const data = await res.json();
    if (!res.ok) return { ok: false, error: data.error ?? "Something went wrong. Please try again." };
    const lead: Lead = {
      id: `me-${Date.now()}`,
      ...input,
      createdAt: Date.now(),
      status: "replied",
      reply: { subject: data.reply.subject, body: data.reply.body },
      responseSec: Math.max(1, Math.round(data.ms / 1000)),
      mine: true,
    };
    addLead(lead);
    return { ok: true, lead, forwarded: Boolean(data.forwarded) };
  } catch {
    return { ok: false, error: "Could not reach the server. Check your connection and try again." };
  }
}
