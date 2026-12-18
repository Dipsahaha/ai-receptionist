import { clinic, services } from "../content/clinic";
import type { LeadInput } from "./validate";

export type Reply = { subject: string; body: string; mode: "live" | "template" };

export function templateReply(lead: LeadInput): Reply {
  const first = lead.name.split(/\s+/)[0];
  const svc = services.find((s) => s.name === lead.service);
  const lines = [`Hi ${first},`, "", `Thanks for writing to ${clinic.name}.`];
  if (svc) lines.push(`${svc.name} is ${svc.price} and takes about ${svc.duration}. ${svc.blurb}`);
  if (svc?.id === "new-patient") lines.push("Please arrive 10 minutes early with photo ID and your insurance card if you have one.");
  if (svc?.id === "emergency") lines.push(`If you are in pain now, call ${clinic.phone} before 4 pm and we will fit you in today.`);
  if (lead.preferred) lines.push(`You asked for ${lead.preferred}. The front desk will check it and confirm a time by email.`);
  else lines.push("The front desk will confirm a time by email.");
  lines.push("", `If anything changes, call ${clinic.phone}. We are at ${clinic.address}.`, "", `${clinic.name} front desk`);
  return { subject: svc ? `Your ${svc.name.toLowerCase()} request at ${clinic.name}` : `Your request at ${clinic.name}`, body: lines.join("\n"), mode: "template" };
}
