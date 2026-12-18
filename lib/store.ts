"use client";
import { useSyncExternalStore } from "react";
import { clinic } from "../content/clinic";
import { templateReply } from "./template";

export type Status = "new" | "replied" | "booked";
export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  preferred: string;
  message: string;
  source: "form" | "chat";
  createdAt: number;
  status: Status;
  reply: { subject: string; body: string };
  responseSec: number;
  mine?: boolean;
};
export type Chat = { id: string; startedAt: number; messages: { role: "user" | "assistant"; content: string }[]; seeded?: boolean };

// Everything lives in the visitor's own browser. Nothing is sent to a database.
function makeStore<T>(key: string, seed: () => T[]) {
  let raw: string | null = null;
  let cache: T[] = [];
  const listeners = new Set<() => void>();
  const read = () => {
    const now = localStorage.getItem(key);
    if (now === null) {
      const s = seed();
      localStorage.setItem(key, JSON.stringify(s));
      raw = localStorage.getItem(key);
      cache = s;
    } else if (now !== raw) {
      raw = now;
      try {
        cache = JSON.parse(now);
      } catch {
        cache = [];
      }
    }
    return cache;
  };
  const empty: T[] = [];
  return {
    use: () =>
      useSyncExternalStore(
        (cb) => {
          listeners.add(cb);
          window.addEventListener("storage", cb);
          return () => {
            listeners.delete(cb);
            window.removeEventListener("storage", cb);
          };
        },
        read,
        () => empty,
      ),
    set(next: T[]) {
      localStorage.setItem(key, JSON.stringify(next));
      listeners.forEach((l) => l());
    },
    get: read,
    reset() {
      localStorage.removeItem(key);
      listeners.forEach((l) => l());
    },
  };
}

const MIN = 60_000;
const seedLeads = (): Lead[] => {
  const now = Date.now();
  const rows: [string, string, string, string, string, string, "form" | "chat", number, Status, number][] = [
    ["Amara Okonkwo", "amara.okonkwo@example.com", "(555) 010-2381", "New patient exam with X-rays", "Thursday evening", "We moved here last month. I need a dentist for me and a check for my two kids.", "chat", 38, "new", 41],
    ["Daniel Reyes", "daniel.reyes@example.com", "(555) 010-7712", "Emergency visit", "Today", "Cracked a back tooth on an olive pit. Sharp edge and it hurts with cold drinks.", "form", 74, "replied", 19],
    ["Sofia Marchetti", "sofia.marchetti@example.com", "", "Whitening", "Two weeks before 14 March", "Getting married in March. Would like whitening done in good time.", "form", 26 * 60, "booked", 33],
    ["Tom Whitaker", "tom.whitaker@example.com", "(555) 010-4490", "Clear aligner consultation", "Saturday morning", "I had braces as a teenager and my front teeth have moved back. Curious what the options cost.", "chat", 3 * 60 + 12, "new", 52],
    ["Lena Fischer", "lena.fischer@example.com", "(555) 010-3027", "Check-up and clean", "Next week, after 4 pm", "Do you bill my plan directly? I have a PPO through work.", "chat", 2 * 24 * 60 + 90, "replied", 27],
    ["Jamal Ortiz", "jamal.ortiz@example.com", "(555) 010-5568", "Root canal", "As soon as possible", "My own dentist referred me. Throbbing pain in a lower molar for three days.", "form", 4 * 24 * 60 + 300, "booked", 22],
  ];
  return rows.map(([name, email, phone, service, preferred, message, source, ago, status, responseSec], i) => {
    const input = { name, email, phone, service, preferred, message, source };
    const { subject, body } = templateReply(input);
    return { id: `seed-${i + 1}`, ...input, createdAt: now - ago * MIN, status, reply: { subject, body }, responseSec };
  });
};

const seedChats = (): Chat[] => {
  const now = Date.now();
  return [
    {
      id: "seed-chat-1", seeded: true, startedAt: now - 38 * MIN,
      messages: [
        { role: "user", content: "Hi, we just moved to Marlow Bay. Do you see kids?" },
        { role: "assistant", content: "Yes, from age 3. Child check-ups are $85 and last 30 minutes. A parent stays in the room." },
        { role: "user", content: "Great. Can I book for me and my two kids?" },
        { role: "assistant", content: "Happy to take a booking request. Fill in the short form below and the front desk will confirm a time." },
      ],
    },
    {
      id: "seed-chat-2", seeded: true, startedAt: now - 2 * 24 * 60 * MIN,
      messages: [
        { role: "user", content: "Do you take PPO insurance?" },
        { role: "assistant", content: "We bill most major PPO plans directly and you pay only your share on the day. We do not take HMO plans." },
        { role: "user", content: "What's the best pizza near you?" },
        { role: "assistant", content: `I can only help with questions about ${clinic.name}: hours, prices, services, insurance and booking. For anything else I am the wrong place to ask.` },
      ],
    },
    {
      id: "seed-chat-3", seeded: true, startedAt: now - 3 * 24 * 60 * MIN,
      messages: [
        { role: "user", content: "Are you open on Sunday?" },
        { role: "assistant", content: "Opening hours: Monday to Wednesday 8:00 am to 5:00 pm; Thursday 8:00 am to 7:00 pm; Friday 8:00 am to 3:00 pm; Saturday 9:00 am to 1:00 pm; Sunday Closed." },
      ],
    },
  ];
};

export const leadStore = makeStore<Lead>("harbor.leads.v1", seedLeads);
export const chatStore = makeStore<Chat>("harbor.chats.v1", seedChats);

export const addLead = (l: Lead) => leadStore.set([l, ...leadStore.get()]);
export const updateLead = (id: string, patch: Partial<Lead>) =>
  leadStore.set(leadStore.get().map((l) => (l.id === id ? { ...l, ...patch } : l)));
export const saveChat = (c: Chat) => {
  const rest = chatStore.get().filter((x) => x.id !== c.id);
  chatStore.set([c, ...rest].slice(0, 30));
};
export const resetDemoData = () => {
  leadStore.reset();
  chatStore.reset();
};

export const useHydrated = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
